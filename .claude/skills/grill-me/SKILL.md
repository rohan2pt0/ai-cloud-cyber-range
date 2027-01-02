---
name: grill-me
description: Interview the owner about an idea until it is clear enough to build or drop, before any work starts. Runs only when they type /grill-me.
disable-model-invocation: true
---

# Grill me: settle the idea before anyone builds it

The owner types `/grill-me`, usually with an idea and sometimes with "everything" or nothing at all. While this runs, the standing rule
"decide and recommend, do not ask" is paused: here the questions are the work. Best in a fresh chat, with plan mode off.

## How to run it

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

## Until they say yes

Change no file, open no pull request, send nothing and add nothing to the queue.

## How it ends

It ends when no question is left that would change what gets built. Then say, in ten lines or fewer:
- the idea in one sentence, and who it helps;
- what was decided, and what is out;
- what is still open;
- the smallest first step, and what would prove it worked.

Then ask one question in its own paragraph: build it, keep it for later, or drop it. On "build", hand this summary to the `delegate`
skill as the brief. On "later", write one queue item with a date. On "drop", close any queue item for it and say which.

The idea comes from Matt Pocock's public `/grill-me` (aihero.dev/skills-grill-me); the words and the rules for this estate are our own.
