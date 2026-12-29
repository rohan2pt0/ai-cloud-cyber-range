// Written by tools/stories_to_rooms.py from governance/wargames.json: the range's crises, asked aloud. Change them there, never here.
export const STORIES = {
 "ransomware": {
  "name": "Every screen shows a ransom note",
  "people": [
   "",
   "",
   ""
  ],
  "brief": [
   "Your servers are locked, and the screens ask for money.",
   "The backups are the next thing they want.",
   "Two hours decide how long people go without you."
  ],
  "asks": [
   {
    "who": 1,
    "by": "The security desk",
    "ask": "A dozen servers are locked, and there is a ransom note on every screen. What is the first move?",
    "hold": [
     "Take the machines off the network, but leave them switched on",
     "Declare it, name one person in charge and note the time",
     "Cut the backups off from the network straight away"
    ],
    "miss": [
     "Someone pulled the power, and the key in memory was gone.",
     "Each team fought its own fire.",
     "They reached the backups next."
    ]
   },
   {
    "who": 2,
    "by": "The server team",
    "ask": "The newest backup is locked too. Do we still have a clean copy?",
    "cut": "And if that copy is locked as well?",
    "hold": [
     "Find an older copy they could not reach, and test it on a clean machine",
     "Bring back what people need most first, not what is easiest",
     "Do not pay while a clean copy may exist, and never decide it alone"
    ],
    "miss": [
     "You restored their way in along with your files.",
     "E-mail came back. Payments did not.",
     "The money went. The files did not come back."
    ]
   },
   {
    "who": 0,
    "by": "The staff",
    "ask": "People are asking what happened, and some are posting about it. What may we say?",
    "hold": [
     "Tell every member of staff what happened in one short message",
     "Say plainly what to do now: what not to open, and where to ask",
     "Send every outside question to one person"
    ],
    "miss": [
     "They learned it from social media.",
     "People kept signing in on infected machines.",
     "A screenshot of the ransom note was online by lunch."
    ]
   },
   {
    "who": 1,
    "by": "The response agency",
    "ask": "Your first report is due in six hours, and evidence after that. Who writes it, and what can you tell us already?",
    "hold": [
     "Send a short first report on time: what, when, what you are doing",
     "Keep a copy of the affected machines before you clean them",
     "Give the reporting to someone who is not fixing the systems"
    ],
    "miss": [
     "The report was perfect, and late.",
     "The clean-up wiped the evidence.",
     "Your best engineer spent the afternoon writing."
    ]
   },
   {
    "who": 2,
    "by": "The machine room",
    "ask": "The machine with the plan and the clock on it has just gone down. What do we work from now?",
    "hold": [
     "Carry on from a second copy of the plan, on another machine or on paper",
     "Tell everyone where the working copy now is",
     "Read back the open tasks and deadlines so nothing is dropped"
    ],
    "miss": [
     "The plan was on the machine that died.",
     "Half the team followed the old one.",
     "One deadline was only on the lost screen."
    ]
   },
   {
    "who": 0,
    "by": "The regulator",
    "ask": "Are your customers’ services up? And if not, when will they be?",
    "cut": "I need an hour I can hold you to.",
    "hold": [
     "Say what works now and what does not, service by service",
     "Give the time of your next update, not a promise to be back",
     "Tell customers the same thing at the same time"
    ],
    "miss": [
     "'Mostly working' cost you their trust.",
     "You missed the time you had promised.",
     "Customers heard it from the regulator first."
    ]
   }
  ]
 },
 "payment-fraud": {
  "name": "The money has gone",
  "people": [
   "",
   "",
   ""
  ],
  "brief": [
   "Money has left, and the books do not match.",
   "More payments are waiting to go.",
   "The police, the press and the regulator will all call today."
  ],
  "asks": [
   {
    "who": 1,
    "by": "The security desk",
    "ask": "The settlement account is short, and payments went out that are not in our books. What do we do first?",
    "hold": [
     "Declare it now, on what you know, and name one person in charge",
     "Stop any more payments before you look for the cause",
     "Note the time you found out: every deadline runs from it"
    ],
    "miss": [
     "For an hour everyone thought someone else had it.",
     "Three more payments left while you were still checking.",
     "Nobody could say when the clock started. The regulator noticed."
    ]
   },
   {
    "who": 2,
    "by": "Payments",
    "ask": "More payments are waiting to go in the next window. Who can stop them, and will you?",
    "cut": "The window opens in nine minutes. Yes or no?",
    "hold": [
     "Hold every outward payment, good ones too, until each is checked",
     "Say by name who may stop payments, and who may start them again",
     "Write down the decision, the time and the reason"
    ],
    "miss": [
     "The next batch left on schedule.",
     "Two managers each waited for the other's word.",
     "Later, no one could show who had decided what."
    ]
   },
   {
    "who": 0,
    "by": "The response agency",
    "ask": "We need files from the servers involved within six hours. Who collects them, and how do you keep them untouched?",
    "hold": [
     "Get written permission for the collecting tools first",
     "Take what disappears first: memory and live connections, then the disks",
     "Log who held each copy, from the first minute"
    ],
    "miss": [
     "The team was stopped halfway at the door.",
     "Someone restarted a server and the proof went with it.",
     "The evidence was real, but nobody could prove it was untouched."
    ]
   },
   {
    "who": 1,
    "by": "The other bank",
    "ask": "We may still be able to hold the money, but not on a phone call. What can you send us, and how soon?",
    "hold": [
     "Send the hold request in writing at once, to a contact you already trust",
     "Send the list of payments separately and protected",
     "Get a reply that says it is held, with a name and a time"
    ],
    "miss": [
     "The money moved on while you looked for an address.",
     "Customers' details went out in an open e-mail.",
     "You thought it was frozen. It was still in the queue."
    ]
   },
   {
    "who": 2,
    "by": "A journalist",
    "ask": "We hear your bank has been hacked and customer money is gone. Do you want to comment?",
    "cut": "So you are not denying it?",
    "hold": [
     "One person speaks for the bank; everyone else passes the call on",
     "Say only what is known: you found it, you are acting, when you will speak next",
     "Give no numbers and no blame, and do not say 'no comment'"
    ],
    "miss": [
     "Three people gave three different answers.",
     "A guess became tomorrow's headline.",
     "The first figure was wrong, and it stuck."
    ]
   },
   {
    "who": 0,
    "by": "The staff office",
    "ask": "The one engineer who knows this system is on leave, and the phone is off. Who takes over?",
    "hold": [
     "Call the named deputy, or the supplier you already pay for this",
     "Work from the written steps, not from one person's memory",
     "After this, make sure two people can do every critical job"
    ],
    "miss": [
     "Work stopped until Monday.",
     "The steps were in one head, on a plane.",
     "The next time, the same person was away again."
    ]
   },
   {
    "who": 1,
    "by": "The police",
    "ask": "Here is our notice: records from several of your teams, within three days. Who answers for all of it?",
    "hold": [
     "Give the notice one owner, in legal, and log when it came",
     "Split the list by team, with a name and a time for each part",
     "Keep an exact copy of what you hand over"
    ],
    "miss": [
     "It sat in a shared mailbox for a day.",
     "Everybody sent the same page. Nobody sent the hard one.",
     "You could not say what they had been given."
    ]
   },
   {
    "who": 2,
    "by": "The regulator",
    "ask": "Your first report to us and the evidence for the response agency fall in the same hour. Can you keep both?",
    "cut": "Which of the two will be late?",
    "hold": [
     "Give each deadline its own small team, working side by side",
     "Send what you know on time and say more will follow",
     "Check that both tell the same story before they leave"
    ],
    "miss": [
     "The second one started when the first was done: too late.",
     "You waited for the perfect report and missed the hour.",
     "The two reports disagreed, and both came back with questions."
    ]
   }
  ]
 }
};
