// The words of "Do it here", fetched just after the app opens so the app itself stays light (ops.js gmHow). Words and links only: it reads nothing, keeps nothing and calls nobody.
(function (root) {
  "use strict";
  /* ── Do it here (owner 2027-01-01, queue do-it-here): a step never only names a place. Under it: what to tap, one button to the official page, and, where the app can do the
     job itself, the job. */
  var QTR = [["CIBIL", "https://www.cibil.com/freecibilscore"], ["Experian", "https://www.experian.in/"], ["Equifax", "https://www.equifax.co.in/"], ["CRIF High Mark", "https://www.crifhighmark.com/"]];
  function list() {
    var apple = /iPhone|iPad|Mac OS/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent), q = Math.floor(new Date().getMonth() / 3), b = QTR[q];
    return [
      [/Bitwarden|password manager/i, ["Install Bitwarden and make one long password you can remember: four or five unrelated words.", "Change your email password first, then your bank’s. Let Bitwarden make each one."], [["Get Bitwarden", "https://bitwarden.com/download/"]]],
      [/2FA via app/i, ["Install Aegis (Android) or use Google Authenticator.", "Open your email’s security page, choose “authenticator app” and scan the code it shows.", "Save the backup codes on paper."], [["Google account", "https://myaccount.google.com/signinoptions/two-step-verification"], ["Microsoft account", "https://account.microsoft.com/security"], ["Find your other sites", "https://2fa.directory/in/"]]],
      [/Windows Defender/i, ["On your computer: Start, type Windows Security, open Virus and threat protection. It should show no action needed.", "Add uBlock Origin to your browser."], [["Get uBlock Origin", "https://ublockorigin.com/"]]],
      [/Separate email/i, ["Make a new address that says nothing about you.", "In each bank, broker and insurer app, change the email to it.", "Never give it to a shop or a form."], []],
      [/^Phone: PIN/i, apple ? ["Settings, Face ID and Passcode: turn both on.", "Settings, General, Software Update, Automatic Updates: all on.", "Install apps only from the App Store."] : ["Settings, Security: set a screen lock and add your fingerprint.", "Settings, System, Software update: turn automatic updates on.", "Settings, Apps, Special app access, Install unknown apps: every app should say Not allowed."], []],
      [/CIBIL checked/i, ["Each bureau gives one full report free every year. Take one each quarter and it costs nothing.", "This quarter it is " + b[0] + ". You need your PAN and phone.", "A loan you never took: raise a dispute with the bureau and the lender, and call 1930."], [["Get this quarter’s free report", b[1]]]],
      [/haveibeenpwned/i, ["Their own site checks an email address free, and a password without it leaving your device.", "Anything found: change that password everywhere you used it."], [["Check a password", "https://haveibeenpwned.com/Passwords"], ["Check an email address", "https://haveibeenpwned.com/"]]],
      // the goal and risk checklists (owner 2027-01-01: everywhere, not one page). What the app already does is used first: its scanner, its reminders, its Remember.
      [/direct-plan account/i, ["Open MF Central, or your broker’s direct-fund app, and finish KYC once.", "When you pick a fund, the name must say Direct. Never Regular."], [["Open MF Central", "https://www.mfcentral.com/"]]],
      [/PPF/i, ["Open or top up PPF in your bank’s app, or at a post office.", "Pay before the 5th: that month’s interest counts.", "The tax deduction counts only under the old tax regime."], [["India Post", "https://www.indiapost.gov.in/"]]],
      [/Content asset/i, ["Pick one subject you already know well.", "Publish one piece a week for a year before judging it."], [["YouTube Studio", "https://studio.youtube.com/"]]],
      [/e-Residency/i, ["Apply on Estonia’s own site, and check today’s fee there.", "It is a company identity, not a visa, and does not lower your Indian tax."], [["Estonia e-Residency", "https://www.e-resident.gov.ee/"]]],
      [/remote-first|remote-first firms/i, ["Set your LinkedIn headline to the work you want, and show one result with a number.", "Apply on each firm’s own careers page. Never pay to apply."], [["LinkedIn", "https://www.linkedin.com/jobs/"], ["GitLab jobs", "https://about.gitlab.com/jobs/"], ["Automattic jobs", "https://automattic.com/work-with-us/"]]],
      [/proposals\/day/i, ["Write about the client’s problem first, then one proof that you solved it before.", "Never pay to get work, and never work outside the platform before you are paid."], [["Upwork", "https://www.upwork.com/"], ["Fiverr", "https://www.fiverr.com/"]]],
      [/subreddits/i, ["Search your field on Reddit and join two active groups.", "Answer before you ask."], [["Find groups", "https://www.reddit.com/search/?type=sr"]]],
      [/UN Online Volunteers/i, ["Make a profile, then apply for one short task you can finish in a week."], [["UN Online Volunteers", "https://www.unv.org/become-online-volunteer"]]],
      [/navalmanack/i, ["It is free to read on the author’s site."], [["Read it free", "https://www.navalmanack.com/"]]],
      [/Measure What Matters/i, ["Your goals in this app already follow its method: set three this quarter, and grade them at the end."], []],
      [/Anki|Nicos Weg/i, ["Do one Nicos Weg lesson, free, from Deutsche Welle.", "Keep each new word in this app’s Remember: it brings the word back just before you forget it."], [["Nicos Weg, free", "https://learngerman.dw.com/en/nicos-weg/c-36519797"]], false, [["Open Remember", "gmRemember"]]],
      [/Nominations aligned/i, ["Check the nominee in each place: bank, demat, mutual funds, provident fund, every policy.", "Write the same name unless you mean otherwise. A will should agree with it."], [["Mutual funds (MF Central)", "https://www.mfcentral.com/"], ["Provident fund (EPFO)", "https://unifiedportal-mem.epfindia.gov.in/memberinterface/"]]],
      [/PUC and driving licence/i, ["Put both dates in Deadlines here, and you are reminded in time.", "Keep the papers in DigiLocker: it is the government’s own and shows them on your phone."], [["DigiLocker", "https://www.digilocker.gov.in/"], ["Parivahan", "https://parivahan.gov.in/"]]],
      [/Claim-day folder|Write one list/i, ["Photograph each paper with this app’s scanner. The pages become one file on your device.", "Tell one person in your family where it is."], [["Scan the papers", "scan.html"]]]
    ];
  }
  root.SXHow = function (step) {
    var g = list().filter(function (x) { return x[0].test(String(step)); })[0];
    if (!g) return "";
    return '<details class="gm-how"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">Do it here</summary><ol style="margin:0 0 8px;padding-inline-start:20px">'
      + g[1].map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ol>"
      + g[2].map(function (l) { return '<a class="gm-inl" href="' + l[1] + '"' + (/^https:/.test(l[1]) ? ' target="_blank" rel="noopener noreferrer"' : "") + ' style="display:inline-flex;align-items:center;min-height:44px;margin-inline-end:16px">' + l[0] + "</a>"; }).join("")
      + (g[4] || []).map(function (a) { return '<button type="button" class="btn-sm" data-gm="' + a[1] + '" style="min-height:44px">' + a[0] + "</button>"; }).join("") + "</details>";
  };
  /* ── What the largest companies learned, for the one layer a person is on (owner 2027-01-02). Same words as governance/giants-stack.json; test_giants_stack.py holds them equal. */
  var GIANT = {
    "L0": ["One door without a second lock let strangers in. Close the small, known gap first.", "Could someone open your email with only a password?", "Turn on a second step for your email today."],
    "L1": ["One half-broken part kept its spare from starting, and millions of payments failed. A spare counts only after it has been tried.", "If you could not work for a month, what would pay the bills?", "Name one thing your family leans on, and try its spare once."],
    "L2": ["One faulty file went to everyone at once. Go in small steps, and say the truth early.", "Which bill or saving still waits for you to remember it?", "Let one bill pay itself, and look at the true total once a month."],
    "L3": ["Sales targets led to two million false accounts. Grow what is real, not what is counted.", "Is your number going up because life is better, or only because you count it?", "Keep one measure that matters to you, and drop one that does not."],
    "L4": ["Saying no too early lost the first iPhone chip. Keep small bets open, and listen before you change what people love.", "What have you said no to only because it is new?", "Give one new idea two hours, with a date to stop or go on."],
    "legacy": ["When people were poisoned, one company pulled every bottle. People remember what you did when it cost you.", "Would your family find what they need without you?", "Write one page: where things are and whom to call. Tell one person."],
    "all": ["Some break their own systems on purpose, and write down each cause without blame.", "What did the last bad week teach you?", "Write one line: what happened, and one thing you changed."]
  };
  root.SXGiant = function (id) {
    var g = GIANT[id];
    return g ? '<details class="gm-how"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">What big companies learned the hard way</summary>'
      + '<p style="margin:0 0 8px">' + g[0] + '</p><p style="margin:0 0 8px"><b>Ask yourself:</b> ' + g[1] + '</p><p style="margin:0 0 8px"><b>Then:</b> ' + g[2] + "</p></details>" : "";
  };
  /* ── Alerts: the one missing step, for this very device (ops.js gmAlertsGap says which). `door` arrives escaped. */
  root.SXAlerts = function (gap, door, here) {
    var go = door && !here ? '<a class="gm-inl" href="' + door + '" style="display:inline-flex;align-items:center;min-height:44px">Open your own SecuRAX address</a>' : "Open your own SecuRAX address";
    var first = here ? [] : [go + (gap === "home" ? " in Safari" : "") + ", and sign in."], T = {
      home: ["Your iPhone or iPad allows alerts only from an app on the Home Screen.", first.concat(["Tap the Share button, then <b>Add to Home Screen</b>.", "Open SecuRAX from its new icon, and sign in once.", "Open the Menu (the three dots) and tap <b>Allow alerts on this device</b>."])],
      join: ["This copy of SecuRAX is not joined to your server yet, so nobody can send it an alert.", (here ? ["Sign in once more: your server did not recognise this device."] : first).concat(["Open the Menu (the three dots) and tap <b>Allow alerts on this device</b>."])],
      blocked: ["Alerts from SecuRAX are switched off in this device\u2019s own settings.", ["Open the settings of your phone or browser, then Notifications.", "Find SecuRAX, or its address, and allow it.", "Come back and tap Allow alerts again."]],
      browser: ["This browser cannot receive alerts.", ["Open SecuRAX in Chrome, Edge or Firefox.", "Open the Menu and tap <b>Allow alerts on this device</b>."]]
    }[gap];
    return T ? '<div class="sx-sheet-t">Get alerts on this device</div><p style="margin:0 0 12px;font-size:16px;line-height:1.5">' + T[0] + '</p><ol style="margin:0 0 16px;padding-inline-start:22px;font-size:16px;line-height:1.5">'
      + T[1].map(function (t) { return '<li style="margin:0 0 10px">' + t + "</li>"; }).join("") + "</ol>"
      + (gap === "join" && here ? '<a class="sx-b-fill" href="/door/" style="display:flex;align-items:center;justify-content:center;min-height:48px;text-decoration:none">Sign in</a>' : "") : "";
  };
})(window);
