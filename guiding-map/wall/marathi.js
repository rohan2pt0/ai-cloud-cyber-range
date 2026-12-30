// The day in a minute, in Marathi (owner 2026-12-30: "natural sounding major Indian regional languages"). Every sentence was spoken once by an open voice model (Svara, Apache-2.0) and ships
// with the app, so it needs no voice engine and no connection; a line is a few of them, one after another. Exact numbers stand on the screen, and only what is true of all of them is said.
// Pure: no page, no network. A town whose Marathi name is not known here is not named.
const TOWNS = { Mumbai: "मुंबई", Delhi: "दिल्ली", Kolkata: "कोलकाता", Chennai: "चेन्नई", Bengaluru: "बंगळुरू", Hyderabad: "हैदराबाद", Pune: "पुणे", Ahmedabad: "अहमदाबाद", Dhaka: "ढाका", Karachi: "कराची", Lahore: "लाहोर", Kabul: "काबूल", Kathmandu: "काठमांडू", Colombo: "कोलंबो", Yangon: "यांगोन", Bangkok: "बँकॉक", Hanoi: "हनोई", Singapore: "सिंगापूर", Jakarta: "जकार्ता", Manila: "मनिला", "Hong Kong": "हाँगकाँग", Shanghai: "शांघाय", Beijing: "बीजिंग", Seoul: "सोल", Tokyo: "टोकियो", Perth: "पर्थ", Melbourne: "मेलबर्न", Sydney: "सिडनी", Auckland: "ऑकलंड", Dubai: "दुबई", Muscat: "मस्कत", Tehran: "तेहरान", Baghdad: "बगदाद", Riyadh: "रियाध", Moscow: "मॉस्को", Istanbul: "इस्तंबूल", Cairo: "कैरो", Nairobi: "नैरोबी", "Cape Town": "केप टाऊन", Johannesburg: "जोहान्सबर्ग", Lagos: "लागोस", Dakar: "डकार", Casablanca: "कॅसाब्लांका", Rome: "रोम", Berlin: "बर्लिन", Paris: "पॅरिस", London: "लंडन", Madrid: "माद्रिद", Lisbon: "लिस्बन", "Rio de Janeiro": "रिओ दि जानेरो", "São Paulo": "साओ पाउलो", "Buenos Aires": "ब्युनोस आयर्स", Santiago: "सँटियागो", Lima: "लिमा", Havana: "हवाना", "New York City": "न्यूयॉर्क", Toronto: "टोरंटो", Chicago: "शिकागो", Houston: "ह्युस्टन", "Mexico City": "मेक्सिको सिटी", Denver: "डेन्व्हर", "Los Angeles": "लॉस एंजेलिस", "San Francisco": "सॅन फ्रान्सिस्को", Vancouver: "व्हँकुव्हर", Anchorage: "अँकरेज", Honolulu: "होनोलुलू", Adelaide: "ॲडलेड", Recife: "रेसिफे", Phoenix: "फिनिक्स" };
export const town = n => TOWNS[n] || "", LANG = "mr", VOICE = "mr", SPEAKS = "mr_rasa";   // VOICE: the recordings of the day; SPEAKS: the voice of this machine, for news nobody could record
const DAY = ["रविवार", "सोमवार", "मंगळवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"], MONTH = ["जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून", "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"];
const N = ["बारा", "एक", "दोन", "तीन", "चार", "पाच", "सहा", "सात", "आठ", "नऊ", "दहा", "अकरा"], PART = h => (h < 4 ? "रात्री" : h < 6 ? "पहाटे" : h < 12 ? "सकाळ" : h < 17 ? "दुपार" : h < 20 ? "संध्याकाळ" : "रात्री");
const slug = n => "t-" + n.normalize("NFD").replace(/[^A-Za-z ]/g, "").toLowerCase().replace(/ /g, "-");
const LAST = ["जगाने आणखी एक रात्र पार केली, आणि तुम्हीसुद्धा.", "प्रकाश सगळ्यांपर्यंत पोहोचतो, एकामागून एक. आता तुमची पाळी.", "यातला प्रत्येक दिवा म्हणजे कुणाचं तरी घर. आपल्या घराची आठवण ठेवा.", "एक गोड शब्द खूप लांबपर्यंत जातो.", "आजचा एक तास फक्त स्वतःसाठी ठेवा.", "आज जे पेराल, तेच उद्या उगवेल."];
// Every sentence that is ever said, by its name. tools/figures/tongues.py speaks them; test_marathi.js holds the words and the recordings together
export const CLIPS = Object.fromEntries([
  ...DAY.map((d, i) => ["day-" + i, "नमस्कार! आज " + d + "."]),
  ...Array.from({ length: 24 }, (_, h) => ["hour-" + h, PART(h) + (h % 12 === 1 ? "चा " : "चे ") + N[h % 12] + (h % 12 === 1 ? " वाजून गेला आहे." : " वाजून गेले आहेत.")]),
  ["go", "चला, एका मिनिटात सगळं जग पाहूया."], ...Object.entries(TOWNS).map(([n, m]) => [slug(n), "हे पाहा, " + m + "."]),
  ["up", "इथे आत्ता सूर्य उगवतोय. एक नवा दिवस सुरू होतोय."], ["down", "इथे आत्ता सूर्य मावळतोय. दिवस संपला, आणि माणसं घरी परत चालली आहेत."], ["dark", "इथे आत्ता गडद रात्र आहे. रस्ते शांत आहेत, आणि दूरवर दिवे चमकत आहेत."],
  ["quake-1", "गेल्या चोवीस तासांत जमीन एकदा जोरात हादरली."], ["quake-n", "गेल्या चोवीस तासांत जमीन एकाहून जास्त वेळा जोरात हादरली."], ...[4, 5, 6, 7, 8, 9].map(n => ["mag-" + n, "सगळ्यात मोठ्या धक्क्याची तीव्रता सुमारे " + N[n] + " होती."]),
  ["station", "आणि हे अंतराळ स्थानक, पृथ्वीपासून सुमारे चारशे किलोमीटर वर. तिथे राहणारे लोक दिवसातून जवळपास सोळा सूर्योदय पाहतात."],
  ["moon-full", "आज रात्री चंद्र जवळपास पूर्ण आहे. खिडकीतून नक्की पाहा."], ["moon-new", "आज रात्री चंद्र दिसणार नाही, पण तारे सगळ्यात स्वच्छ दिसतील."], ["moon-more-up", "आज रात्री अर्ध्याहून जास्त चंद्र उजळेल, आणि तो वाढतो आहे."], ["moon-more-down", "आज रात्री अर्ध्याहून जास्त चंद्र उजळेल, आणि तो कमी होतो आहे."], ["moon-less-up", "आज रात्री चंद्राची छोटी कोर दिसेल, आणि ती वाढते आहे."], ["moon-less-down", "आज रात्री चंद्राची छोटी कोर दिसेल, आणि ती कमी होते आहे."],
  ...LAST.map((s, i) => ["last-" + i, s]), ["bye", "बाकीचं सगळं तुमच्या फोनवर आहे. दिवस छान जावो!"]
]);
const line = (k, h, ...clips) => ({ k, h, clips, say: clips.map(c => CLIPS[c]).join(" ") });
export const SAY = {
  hello: d => line(DAY[d.getDay()], d.getDate() + " " + MONTH[d.getMonth()], "day-" + d.getDay(), "hour-" + d.getHours(), "go"),
  up: c => line("सूर्योदय", town(c), slug(c), "up"), down: c => line("सूर्यास्त", town(c), slug(c), "down"), dark: c => line("झोपलेलं शहर", town(c), slug(c), "dark"),
  quake: (n, mag) => line("जमीन हादरली", "तीव्रता " + mag, n === 1 ? "quake-1" : "quake-n", "mag-" + Math.max(4, Math.min(9, Math.round(mag)))),
  station: km => line("अंतराळ स्थानक", km + " किलोमीटर वर", "station"),
  moon: m => line("आजचा चंद्र", Math.round(m.lit * 100) + " टक्के उजळलेला", "moon-" + (m.word === "full" || m.word === "new" ? m.word : (m.lit > 0.5 ? "more-" : "less-") + (m.growing ? "up" : "down"))),
  last: n => line("आता तुमची पाळी", "दिवस छान जावो", "last-" + (n % LAST.length), "bye")
};
