# The body and immersive engines

Two shared parts, so nothing about a moving body or a 3D scene is written twice.

- **`guiding-map/shared/body.js` (`SXBody`)**: what each exercise needs and loads, who should ask a doctor first, what to check before every workout, when to stop, and one record of what was done.
- **`guiding-map/shared/immersive.js` (`SXImmersive`)**: what a device can show, sound that sits under the person's music, a real 3D model placed in their room, and the hand-over to a headset scene.
- **`governance/immersive.json`**: the open standard behind each link, what each still needs, when to add which open-source part, and the source of every safety rule.

## What is live, and what is ready

| Link | Today | Still needed |
|---|---|---|
| Athlete in your room (iPhone, Android) | live, by the phone's own viewer | nothing |
| Apple Health, Health Connect | every workout is kept, and turns into their exact fields | a native app shell: a web app cannot reach either |
| A clinic | FHIR records with LOINC codes | a consent step and a clinic that accepts them |
| VR and AR headsets | the 3D athlete, his bones by a common standard, and the workout's clock as one plain message | a headset to test on |
| A digital twin of the body | strength days, and when each muscle last worked | measured data and a clinical reviewer |

## Rules that do not bend

1. **Nothing starts before it is safe.** A mat for every floor move, a clear dry floor, feeling well: said by the person each time, never assumed.
2. **A sign sends the person to a doctor.** No button gets past it.
3. **Three cases, always:** worst, average and best. The app starts from the careful one.
4. **A number needs a source.** Without one it is called our own careful default.
5. **Wellness, not medicine.** Medical-grade claims need clinical validation, and in India the Medical Devices Rules 2017 route. Until then the app gives general guidance only.
6. **A library arrives with its need.** Three.js and the others are vetted and listed; none ships until its condition is met.
