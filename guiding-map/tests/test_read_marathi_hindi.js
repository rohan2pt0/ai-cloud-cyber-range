// A printed Marathi or Hindi paper is read and understood on the device (owner 2026-12-29, queue read-marathi-papers): the second reading comes only when the
// first is poor and only where it can help; a bill, its amount and its last date are found; a scam message in either language is warned about. All text is made up.
const { JSDOM, VirtualConsole } = require("jsdom"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("FAIL " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 300)))); };
const w = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), { runScripts: "dangerously", url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), pretendToBeVisual: true, beforeParse(w) {
  w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } }).window;
const reader = (eng, dev) => { const asked = []; w.Tesseract = { recognize: (b, l, o) => { asked.push(l); if (o.logger) o.logger({ status: "recognizing text", progress: 0.5 }); const r = l === "eng" ? eng : dev; return r ? Promise.resolve({ data: r }) : Promise.reject(new Error("no file")); } }; return asked; };
setTimeout(async () => {
  try {
    const good = { text: "Bill amount Rs 1,250", confidence: 95 }, poor = { text: "aT AT", confidence: 31 }, dev = { text: "नमुना बिल", confidence: 94 }; let asked = reader(good, dev), seen = 0;
    ok("a clear English paper is read once", await w.gmOcr({}, n => { seen = n; }) === good.text && asked.join() === "eng" && seen === 0.5, asked);
    w.gmAway = () => false; asked = reader(poor, dev); ok("a poor first reading: once more with the Marathi letters", await w.gmOcr({}) === dev.text && asked.join() === "eng,mar+eng", asked);
    asked = reader(poor, { text: "worse", confidence: 12 }); ok("the surer reading is kept", await w.gmOcr({}) === poor.text);
    asked = reader(poor, null); ok("the second file cannot be had: the first reading stands", await w.gmOcr({}) === poor.text);
    w.gmAway = () => true; asked = reader(poor, dev); await w.gmOcr({}); ok("elsewhere, in another language, nothing more is fetched", asked.join() === "eng", asked);
    for (const [n, t] of [["Marathi", "नमुना नगरपालिका पाणीपट्टी बिल बिलाची रक्कम: रु. 1,250 भरण्याची शेवटची तारीख: 15/01/2027"], ["Hindi", "नमूना बिजली बिल की राशि: रु. 1,250 भुगतान की अंतिम तिथि: 15/01/2027"], ["its own digits", "नमुना वीजबिल रक्कम रु. १,२५० तारीख १५/०१/२०२७"]]) {
      const r = w.gmLensRead(t); ok(n + ": a bill, with its amount and its date", r.type === "bill" && r.fields.amount === 1250 && r.fields.due === "2027-01-15" && r.risk.level === "safe", JSON.stringify(r)); }
    ok("a policy", w.gmLensRead("नमुना विमा हप्ता रु. ५,४००").type === "policy"); ok("a card", w.gmLensRead("आधार कार्ड").type === "id");
    for (const t of ["तुमचे बँक खाते आज बंद होईल. तात्काळ केवायसी अपडेट करा आणि ओटीपी सांगा.", "आपका खाता ब्लॉक हो जाएगा, तुरंत ओटीपी बताएं", "लॉटरी लागली आहे, तात्काळ फोन करा"]) ok("a scam is warned about: " + t.slice(0, 24), w.gmLensRead(t).risk.level === "danger" && w.gmRiskScan(t).level === "danger", JSON.stringify(w.gmRiskScan(t)));
    for (const t of ["उद्या आईला फोन करायचा", "बिलकुल ठीक आहे", "बँकेत खाते उघडायचे आहे", "मुलांसाठी वही आणि पेन"]) { const r = w.gmLensRead(t); ok("everyday words raise nothing: " + t.slice(0, 20), r.risk.level === "safe" && r.type === "note", JSON.stringify(r)); }
    ok("English is untouched", w.gmLensRead("Electricity bill Rs 1,250 due 15/01/2027").fields.amount === 1250 && w.gmRiskScan("Your account is blocked, share OTP").level === "danger");
    w.goTab("inbox"); const box = w.document.getElementById("ibText"); if (box) { const t = "नमुना वीजबिल रु. १,२५०"; w.gmScanFill(t); ok("the words kept are the person's own", box.value === t, box.value); }
    const have = fs.readFileSync(path.join(root, "ocr/mar.traineddata.gz")); ok("the file is there, whole", have.length === 1978165 && have[0] === 0x1f && have[1] === 0x8b);
    ok("nothing reads it before it is needed", !/mar\.traineddata/.test(fs.readFileSync(path.join(root, "sw.js"), "utf8")));
  } catch (e) { F++; console.log("FAIL threw " + e.stack); }
  console.log("test_read_marathi_hindi: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1300);
