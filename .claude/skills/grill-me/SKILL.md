---
name: grill-me
description: One feature at a time. Interview the owner about an idea, write the project page and its stories, build one story, let them use it, check they understand it, then the next. Runs only when they type /grill-me.
argument-hint: "[an idea | stories | next | check me]"
disable-model-invocation: true
---

# Grill me: one feature at a time, fully understood

The owner's way of working (2027-01-03): **grill the idea → project page → stories → build one → use it 1 to 2 days → fix it → check I
understand it → the next story.** Run `python3 lifecycle/stories.py` first: it says which step they are on. Then do only that step:

| They type | Do |
|---|---|
| `/grill-me` and an idea | Part 1, the questions |
| `/grill-me stories` | Part 2, the project page and the stories |
| `/grill-me next` | Part 3, build the one next story |
| `/grill-me check me` | Part 4, check they understand what was built |
| `/grill-me` alone | The step `stories.py` names; with no project, ask which idea |

While this runs, the standing rule "decide and recommend, do not ask" is paused. Best in a fresh chat, with plan mode off.

## Part 1. Grill the idea

1. **Look before asking.** Anything the repository, the queue or `./securax brief "IDEA"` can answer is not a question. Find it out. A few
   cheap reads, no long research.
2. **Ask in rounds.** A round holds only the questions whose earlier answers are known, four at most, through AskUserQuestion. A question
   that hangs on another waits for the next round. If the owner says "one at a time", do that.
3. **Each question is short, plain and about one decision.** Give two to four real choices with what each costs, your pick first and
   marked as recommended, and say why in a few words. Never ask what has an obvious answer.
4. **Push back.** Name what does not fit together, what nobody would miss, and what the idea would delay. Ask early: who is this for, what
   gets better for them this week, and what happens if we never do it? "Drop it" and "not before the launch" are always fair answers.
5. **Do not accept a row of "agreed".** After two rounds of easy yeses, ask what they would cut if they could keep only half.
6. **Some things cannot be settled by talking** (how a screen should feel). Stop asking, offer a throwaway sketch, and go on from that.
7. **The owner owns the scope.** "I don't know" is an answer: note it as open. "Stop" ends it at once.

### Until they say yes

In Part 1, change no file, open no pull request, send nothing and add nothing to the queue.

### How Part 1 ends

It ends when no question is left that would change what gets built. Then say, in ten lines or fewer:
- the idea in one sentence, and who it helps;
- what was decided, and what is out;
- what is still open;
- the smallest first step, and what would prove it worked.

Then ask one question in its own paragraph: write it up, keep it for later, or drop it. "Later" is one queue item with a date. "Drop"
closes any queue item for it; say which.

## Part 2. The project page and its stories

1. `stories/NAME/PRD.md`, one page: the problem, who it is for, what gets better for them, what is in, **what is out**, how we will know it
   worked, and what is still open. Only what Part 1 settled; invent nothing.
2. `stories/NAME/01-first-thing.md`, `02-…`: each story is ONE thing a person can use by itself, small enough to build in a day. Seven at
   most; the most useful first. Copy `stories/TEMPLATE.md`.
3. Show the list in plain words and ask for a yes before building. The repository is public: no names, no employer, no private figures.

## Part 3. Build one story

1. `python3 lifecycle/stories.py --may-start` must say yes. It says no while another story is being built, used or not yet understood.
   Never work around it; say what is in the way.
2. Set `Status: building`. Build only this story, through the `delegate` skill. An extra idea goes under "Ideas for later" in the PRD.
3. When it is live, set `Status: using` and `Using since: DATE`. Tell them in three lines what to try, where it is, and when to come back.
4. What bothers them in use goes under "Found in use", is fixed in the same story, and is tried again. No new feature slips in as a fix.

## Part 4. Check me

After at least a day of use. Ask **one question at a time**, about five, in plain words, and wait for their own words; no choices to pick from:
what it does and for whom; where its data goes; what happens when it fails or is offline; how to turn it off or undo it; why it was built
this way and not another. Read the code first, so you judge against what it really does.

Say plainly what was right, and for a gap explain it in two lines and ask again later in the same talk. Never say "good" to a wrong answer.
If they cannot explain a part after that, the part is too complicated: offer to simplify or remove it. When they can, write three lines
under "In my words" (their words), set `Status: understood`, and name the next story. Do not start it by yourself.

The idea comes from Matt Pocock's public `/grill-me` (aihero.dev/skills-grill-me); the words and the rules for this estate are our own.
