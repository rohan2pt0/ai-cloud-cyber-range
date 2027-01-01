// The interview (owner 2027-01-01): two people on film across the table. They are invented and made with AI, and the screen says so; no real person's likeness. Nothing here hears, keeps or sends anything.
// panel(stage, asks) answers the few calls the drawn room answers (moves/3d/room.js), so the meeting itself, its clock and its review stay as they are (room.js).
export const PANEL = { interview: {
  name: "The interview", film: true, people: ["The head of the panel", "The technical interviewer"],
  brief: ["Two people have read your résumé. They have half an hour, and four more people to see.", "They want to know three things: can you do it, will you do it, and can they work with you."],
  asks: [
    { who: 0, ask: "Good morning. In one minute: who are you, and why are you here?", hold: ["What you do today, in one sentence", "One result, with a number", "Why this role, now"], model: "I lead a team that keeps a large system safe and running. Last year we cut our recovery time from two days to three hours. I am here because you are about to rebuild yours, and that is the work I do best." },
    { who: 1, ask: "What is the hardest problem you have solved? What did you do yourself?", cut: "You keep saying we. What was your part?", hold: ["The problem, in words a newcomer follows", "What you decided and did: I, not we", "How it ended, with a number"], model: "Our backups looked fine and could not be restored. I found that out by testing one on a quiet Sunday. I wrote the new routine, I persuaded two teams to give up a weekend, and we have restored every month since." },
    { who: 0, ask: "Tell us about a time you were wrong.", hold: ["A real mistake, and that it was yours", "What it cost", "What you do differently now"], model: "I chose a tool because I knew it, not because it fitted. It cost us four months. Now I write down what would prove me wrong before I choose, and someone who disagrees with me reads it first." },
    { who: 1, ask: "You have half the money and half the people. What do you stop doing?", hold: ["What must never stop, first", "What you would stop, by name", "Who you would tell, and the risk they would be taking"], model: "I keep watch, backups and the way people sign in. I stop the custom reports and the second test of low-risk systems. I would put that risk on one page and ask the business to sign it, not hide it." },
    { who: 0, ask: "Someone very senior asks you to skip a safety step, just this once. What do you say?", cut: "And if that person is me?", hold: ["The need behind the request", "A faster safe way, offered at once", "The line you will not cross, said calmly"], model: "I would ask what has to happen by when, because there is usually a quicker safe way, and I would offer it. If there is none, I say no, I say why in one sentence, and I write it down. It is the same answer for you." },
    { who: 1, ask: "Why you, and not the next person through that door?", hold: ["One thing you do that few others do", "Proof of it", "What they get in the first ninety days"], model: "I can sit with engineers in the morning and with a board in the afternoon, and both trust what I say. In ninety days you would have one page that shows your five biggest risks, who owns each, and the first two closed." },
    { who: 0, ask: "Last one. What would you like to ask us?", hold: ["A question only this place can answer", "Something you would act on", "No question about leave or pay yet"], model: "What would have to be true in a year for you to say that hiring me was the best decision you made? And what has stopped it from happening so far?" }
  ] } };
// Who is seen while a question is asked. Where the one who asks was not filmed asking it, the camera stays on the other, who is watching you
const SAID = ["0", "1", "1c", "2", "3", "4c"], DIR = "moves/panel/";
export const shot = (k, cut, who) => { const id = k + (cut ? "c" : ""); return SAID.includes(id) ? id : "hear-" + (who ? 0 : 1); };
export function panel(stage, calm) {
  const host = document.createElement("div"), got = {}; let now = null, gone = false, hear = 0; host.className = "panel-film"; const made = document.createElement("small"); made.textContent = "Made with AI"; host.append(made);
  const get = id => got[id] || (got[id] = fetch(new URL(DIR + id + ".mp4", document.baseURI)).then(r => { if (!r.ok) throw new Error(id); return r.blob(); }).then(b => new Promise((yes, no) => {
    if (gone) return no(new Error("closed")); const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.preload = "auto"; v.loop = id.startsWith("hear"); v.onloadeddata = () => yes(v); v.onerror = () => no(new Error(id)); v.onended = () => show("hear-" + hear); v.src = URL.createObjectURL(b); host.append(v); v.load();
  })).catch(e => { delete got[id]; throw e; }));
  function show(id) { return get(id).then(v => { if (gone || v === now) return; const old = now; now = v; try { v.currentTime = 0; } catch (e) {} v.classList.add("on"); if (!calm) v.play().catch(() => {}); if (old) { old.classList.remove("on"); setTimeout(() => { if (old !== now) old.pause(); }, 400); } }); }
  const none = () => {};
  return { film: true, calm: none, listen: none, level: none, nod: none, bored: none, turn: none, draw: none,
    async load() { stage.prepend(host); await show("hear-0"); get("hear-1").catch(none); get("0").catch(none); },
    talk(who, k, cut) { hear = who; show(shot(k, cut, who)).catch(() => show("hear-" + who).catch(none)); [k + "c", String(k + 1)].filter(x => SAID.includes(x)).forEach(x => get(x).catch(none)); },
    rest(who) { hear = who; show("hear-" + who).catch(none); },
    end() { gone = true; Object.values(got).forEach(p => p.then(v => { v.pause(); URL.revokeObjectURL(v.src); v.removeAttribute("src"); }, none)); host.remove(); } };
}
