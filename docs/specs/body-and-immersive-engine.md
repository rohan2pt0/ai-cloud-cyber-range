# The body and immersive engines

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** The coach, its safety rules, the room view and the estate device contract are built; health apps, a headset, a home hub and the twin wait for their device. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Four shared parts, so nothing about a moving body or a 3D scene is written twice.

- **`guiding-map/shared/body.js` (`SXBody`)**: what each exercise needs and loads, who should ask a doctor first, what to check before every workout, when to stop, and one record of what was done.
- **`guiding-map/shared/immersive.js` (`SXImmersive`)**: what a device can show, sound that sits under the person's music, the athlete standing in their own room (WebXR on Android, inside the app; Apple's viewer on an iPhone), and the hand-over to a headset scene. The athlete on the screen is that same 3D model, drawn afresh for every frame (`tools/figures/view3d.js`), so he moves without a stutter and turns under a finger. It is fetched only when a move is opened; the pictures stand in where 3D cannot run.
- **`guiding-map/shared/rest.js` (`SXRest`)**: sleep and focus sounds made on the device, and the spoken guided rests. The page policy allows sound only from the app itself (`media-src`).
- **`guiding-map/shared/things.js` (`SXThings`)**: one way in and out for any other device: a remote, a mirror, a home hub, a camera that reads a hand, something built at home.
- **`governance/immersive.json`**: the open standard behind each link, what each still needs, when to add which open-source part, and the source of every safety rule.

## What is live, and what is ready

| Link | Today | Still needed |
|---|---|---|
| Athlete in your room (iPhone, Android) | live, by the phone's own viewer | nothing |
| Apple Health, Health Connect | every workout is kept, and turns into their exact fields | a native app shell: a web app cannot reach either |
| A clinic | FHIR records with LOINC codes | a consent step and a clinic that accepts them |
| VR and AR headsets | the 3D athlete, his bones by a common standard, and the workout's clock as one plain message | a headset to test on |
| A TV remote, clicker or pedal | live: pause, next, back | nothing |
| A smart mirror | the app fits its screen; open it as its own page | the mirror |
| Home Assistant, and through it Samsung SmartThings, Matter, Alexa, Google Home | the message that makes the device appear by itself | a small bridge at home, and its threat model |
| Hand gestures, a SixthSense-style device | sure, held gestures become safe actions | a camera device |
| A digital twin of the body | strength days, and when each muscle last worked | measured data and a clinical reviewer |

## The whole estate, not only the workout

`governance/things.json` lists what SecuRAX offers any device: the estate's health (how many things need fixing, never what they are), whether the AI is
running, the workout and the breathing. `./securax things` shows it, and prints the ready message for Home Assistant or the W3C Web of Things.
A device may stop the AI; only a person starts it again. Every feature added from 27 December 2026 must say which thing shows it to a device, or why none
does; a test holds that, so nothing new is built without its way out.

## Rules that do not bend

1. **Nothing starts before it is safe.** A mat for every floor move, a clear dry floor, feeling well: said by the person each time, never assumed.
2. **A sign sends the person to a doctor.** No button gets past it.
3. **Three cases, always:** worst, average and best. The app starts from the careful one.
4. **A number needs a source.** Without one it is called our own careful default.
5. **Wellness, not medicine.** Medical-grade claims need clinical validation, and in India the Medical Devices Rules 2017 route. Until then the app gives general guidance only.
6. **A library arrives with its need.** Three.js and the others are vetted and listed; none ships until its condition is met.
7. **A device assists; the person decides.** It may pause, move on, go back or stop. It never starts a workout or ticks a safety check, and it hears only plain fields: no name, no health answer.
