# The morning news on your TV

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Built, and run in a browser with the real feeds (test_newswatch, test_news, test_news_tongues, test_wall_news), in English, Hindi and Marathi; not yet on a real TV, and no native speaker has listened. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

At most five stories, told aloud in about two minutes, and then you are done.

**On the TV:** open your own address and press **OK**. That one press chooses The news, turns on the sound and fills the screen. On a TV you signed in on, no phone is needed; on another TV, scan its
code once. Your private pages stay off the TV until you choose My SecuRAX there. **On the phone:** two buttons, The news and The day in a minute; everything else is under More.

## Who chooses

People who train India's civil servants read the papers all day and pick what matters. Newsrooms say what happened. `intel/newswatch.py` reads ten of them in the morning, at noon and in the evening
(`intel/news-feeds.json`) and counts who agrees.

| Hand | Role |
|---|---|
| [Vajiram & Ravi](https://vajiramandravi.com/current-affairs/upsc-mains-current-affairs/), [Vision IAS](https://visionias.in/current-affairs/news-today/), [Drishti IAS](https://www.drishtiias.com/current-affairs-news-analysis-editorials), [Next IAS](https://www.nextias.com/ca), [ForumIAS](https://forumias.com/blog/), [Insights IAS](https://www.insightsonindia.com/) | picks |
| [The Hindu](https://www.thehindu.com/), [The Indian Express](https://indianexpress.com/section/explained/), [Mint](https://www.livemint.com/economy), [BBC News](https://www.bbc.com/news/world) | reports |

- A story counts when a teacher picked it **or** two newsrooms report it. The more agree, the higher it stands.
- Vision IAS and Drishti IAS publish no current feed, so their open page of the day is read, only for which stories they chose. A story only such a page names is not told.
- At most five, and never more than two of one kind (India, the world, money, science). A quiet day has fewer.
- A story you heard yesterday waits, unless more of them report it today.
- `./securax news why` shows every story that was weighed and its score.

Vision IAS publishes no feed that we could find, so it is not read by the machine.

## Who tells it

An AI says each story again in two sentences: what happened, and why it matters. Code then checks the telling. It is thrown away when it holds a number or a name nobody reported, an address, or
nine words in a row from the maker. After three tries only the headline is said, with its source. No AI at all: headlines only.

The one who tells it stands before the living globe, which flies to the place. The sources stand on the screen the whole time, and the full stories open on the phone at the maker's own page.

## Every morning, by itself

On the phone, below the news, tap **Tell me every morning on this TV**. From then on the TV needs no code, and between 4 and noon it greets you with the news once a day when the page opens.
The TV holds a word of its own that opens a screen and nothing else. It ends after 45 days unused, after half a year, when the phone that kept it is removed, and when you sign out everywhere.

- **A page cannot switch itself on.** A Samsung TV can open its last app at start:
  [Settings, Start Screen Options, Autorun Last App](https://www.samsung.com/au/support/tv-audio-video/use-autorun-start-screen-options-on-your-samsung-tv/). Owners report that it does not
  always work with the browser; then it is one press on the browser's icon.
- **The browser wants one press of OK** before a page may sound. The screen asks for it, and after three quarters of a minute shows the news in written words.

## What you hear

On a phone your own door knows, under the news, open **What you hear** and choose **Less**, **As it is** or **More** for each of four kinds: the world, India, science and technology, money. It counts from the
next news on. More lets three stories of a kind in, Less only one, and a liking moves a story as far as one more newsroom would. What four of them agree on is told to everyone. The door keeps four small numbers: no
story you opened, no time, no person.

## Three questions on Sunday

On Sunday, after the news, the TV asks three questions from your week: why a story mattered, and three headlines to choose from. It waits seven seconds, so the room can call out an answer, and then tells it. There is
nothing to press and no score. Code makes the questions from what was told, in the language of the news, so nothing is made up. A week with fewer than four stories asks nothing.

## In Hindi and Marathi

On the phone, under **More**, tap **समाचार** or **बातम्या**. The TV remembers the language you chose last, for the news and for the day in a minute, and its News button changes with it.

- **Who translates.** Your own machine's AI, from the English telling that was already checked. Code then holds it: the same numbers, only Devanagari letters, about the same length, and really that
  language. A second reading compares the meaning with the English. A story that fails three times is not told in that language; the screen says how many wait in English.
- **Who speaks.** Hindi: a voice of Kokoro. Marathi: [Indic Tiny TTS](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-marathi), made from recordings in Marathi, so it does not speak with a Hindi tongue.
  Both run on your own machine. Only the woman's voice is used in Marathi, because the card of the man's voice does not say that he agreed.
- **Seven more languages.** Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam and Punjabi. Choose one on the TV and **The news** follows it. Hindi and Marathi are always ready; any other language is
  made only once a screen has asked for it in the last 30 days, three at most, because a free AI gives only so many answers a day. The first time, the news is in English and says that yours is being prepared.
  The door remembers a language code and a day, never which screen asked.
- **Their voices** come from the same maker, one small model each, and only one is open at a time. Numbers come from AI4Bharat's [indic-numtowords](https://github.com/AI4Bharat/indic-numtowords);
  our test found that it says eighty-two for eighty-three in Kannada and loses tens after a hundred, so Kannada is put together by our own code.
- **No AI free at that hour?** Then the news is told in English, as before. A free AI is refused more often than not in the morning, so an owner may let a paid one do it: `NEWS_PAID_RUPEES=5` in
  `local/compose/.env` is both the yes and the most it may cost in a day. Only the news job uses it, only public news goes to it, the gateway counts each answer in rupees, a failed one is counted at
  the most it could have cost, and when the day is spent the free AI is asked again. Expect a rupee or two a day.

## Exercise, from the same place

**Exercise** on the TV opens the trainer at once, full screen: the safety question (every 90 days), one press to say you are well and the floor is clear, then five moves in about nine minutes, with a
warm-up and a cool-down. He counts aloud in a recorded voice (`moves/coach`), because a TV's browser has none. OK pauses; closing him leads back to the globe.

## What is not done with the makers' work

Their text is copied nowhere: not shown, not said, not kept in the repository. Only which story they chose is used, with their name and a link to their page. The page is for your own screens: a stranger
at the same address gets nothing. This is for one household. Offering it to others needs each maker's written permission first.

## Not known yet

It has run in a browser with the real feeds of 30 December 2026, not on a real TV. Ten test stories passed the checks in both languages on 30 December 2026; no native speaker has listened yet.
