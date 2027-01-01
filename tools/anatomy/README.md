# The anatomical figure, and the person

Two bodies on one skeleton with one set of moves, and three ways to look at them:

| Who sees it | File | Use |
|---|---|---|
| Everyone, by default | `person.glb` (1.8 MB) | `import { person } from "./person.js"`: skin, hair, eyes that blink, sports clothes; a working muscle glows softly under them |
| Everyone, one tap | the same file | `him.suit(true)`: the same person in a training suit with his muscles drawn on it, the working ones from copper to amber. Clothed and calm, so it needs no warning |
| Doctors, physiotherapists and sports professionals, who asked for it | `figure.glb` (4 MB) | `import { load } from "./figure.js"`: muscles, tendons and bones, without skin |

Both answer to the same calls. **Never show the second one unasked:** say first that it shows the body without skin, as the Life OS does.

## The anatomical figure

A whole body of 75 named muscles on a real skeleton, in one file, for the Life OS and for any other project.

**Use him** (needs only three.js):

```js
import { load } from "./figure.js";
const him = await load(new GLTFLoader(), "figure.glb");
scene.add(him.root);
him.move("squat"); him.time(3.2);            // a move, and the second in it
him.only("lat", "trap_mid"); him.layer("bone");  // one muscle alone, the deep layer, or the skeleton
him.pick(raycaster);                          // the muscle under a finger: name, origin, insertion, action, nerve, effort
```

**The drawing on the suit** is a picture in `person.glb` (the `occlusionTexture`), 1024 dots square: red is the muscle's number in the table (255 none), green is how
far the dot is from the muscle's border, blue is the fibre's direction (five bits) and how much is flesh (three). `person.js` reads it.

Pass `look` as the third argument of `load` for another brand's colours (`LOOK` in `figure.js` lists them).

**Any picture, for any project:** `python still.py out.png squat 3.2 --yaw 40 --size 2400x3000 --only glut_max,vast_lat`
(first `npm i three@0.188.0 esbuild` here). `--sheets DIR` makes the app's picture sheets.

**Build him again** (about a minute, needs Python with `bpy`, numpy and scipy):

1. Fetch `isa_BP3D_4.0_obj_99.zip` from https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/ (136 MB) and unzip it into a folder.
2. `python atlas.py FOLDER` writes the list of names.
3. `PY=python bash build.sh FOLDER ../../guiding-map/moves/3d/athlete-squat.glb figure.glb`
4. After the person is built (below), run step 3 once more with `$WORK/man.npz` in place of `athlete-squat.glb`: the figure then has the person's own head, eyes open, as a sculptor would show it.

**Build the person again** (ten seconds more; needs the MPFB add-on for Blender and MakeHuman's CC0 system assets, both from https://static.makehumancommunity.org):
`WORK=the folder build.sh worked in  bash person.sh ASSETS person.glb`. MPFB itself is GPL and stays in the workshop; only what it makes, which is CC0, is shipped.

| File | What it holds |
|---|---|
| `table.py` | The clinical table: every muscle, its heads, origin, insertion, action, nerve |
| `effort.py` | How hard each muscle works in each move, each number with its study |
| `pieces.py` | The atlas made light; latissimus dorsi and rectus abdominis made whole |
| `rig.py`, `skin.py`, `shade.py` | Joints fitted to the bones, weights, fibre directions, tendon and belly, soft shadow |
| `motion.py` | The five moves, solved from joints and balance |
| `pack.py` | One glTF file, written byte by byte |
| `person.py`, `natural.py`, `wear.py` | The person: his shape, his clothes and which muscles lie under his skin, his picture and file |
| `plain.py` | The last step after `wear.py`, once: no maker's mark on his shoes, the hem of his shorts behind the cloth, their seat bound to the hips, the shirt eased round the arms, nothing coming through it. After any change to him: `python still.py --sheets ../../guiding-map/moves` |
| `person.js` | The person to use, with the same calls as the figure |
| `figure.js`, `studio.js`, `still.py` | The part to use, the bench that takes pictures of him, and its command |

## What was measured, and what was not

- Joint centres are spheres and midpoints fitted to his own bones. Femoral head 22.9 mm, humeral head 21.9 mm radius.
- The shoulder follows Ludewig 2009 (bone pins, 12 people). The squat balances with the segment masses of Winter's table 4.1.
- **Adapted, not measured:** how a muscle's surface slides and bulges in motion. It is carried by the nearest bones, which is a good picture, not a simulation.
- Not shown: multifidus, internal oblique, transversus abdominis (the atlas does not hold them), and nothing about any one person's body.
- He is a guide to movement. He is not a medical device and has not yet been reviewed by a clinician.

Anatomy: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International, adapted. Head: MakeHuman, CC0.
