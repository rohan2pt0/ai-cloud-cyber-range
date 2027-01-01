# The living figures (Life OS, strength guide)

> Since 2026-12-28 the app shows the anatomical figure from `tools/anatomy/`. What is below still makes the file for Apple's room viewer
> (`athlete-*.usdz`), until queue item `figure-in-quicklook`. `view3d.js` here is the live view of the new figure.

A sculpted athlete does each exercise, and the muscles it should be felt in glow. The pictures are in `guiding-map/moves/`.

- **The body** comes from MakeHuman's core model, which is public domain (CC0: https://static.makehumancommunity.org/about/license.html), made
  with the MPFB add-on for Blender. Both run only here, when the pictures are made. Nothing of them ships in the app.
- **No real person** was scanned, filmed or copied.

To make them again, or add a move:

    python3 -m venv v && v/bin/pip install bpy numpy pillow
    # install the MPFB add-on from extensions.blender.org into BLENDER_USER_RESOURCES once (bpy.ops.extensions.package_install_files)
    v/bin/python body.py                          # the body and its skeleton: body0.blend
    v/bin/python shot.py squat a 22 f/squat-a 1.4 10       # 22 frames of one move
    v/bin/python shot.py squat b 22 f/squat-b 1.4 10       # the same from the second camera
    v/bin/python shot.py squat turn 10 f/squat-turn 1.4 10 # the camera walking from one to the other
    v/bin/python pack.py f ../../guiding-map/moves         # the ordinary size, and the sharper one in hi/

A new move is one branch in `pose()` (where the hands, feet and hips are at 0 and at 1), one camera in `CAM`, a second in `SECOND` in `shot.py`, one glow mask in `paint()`,
and one line in `MOVES` in `guiding-map/ops.js`. `ground()` measures that hands, feet and seat touch the floor.

## The live figure

`view3d.js` is the source of `guiding-map/moves/3d/view.js`; its first lines hold the build command. `smooth.js` plays every move through the app's own clock in a real browser and reports the largest step any joint takes between two frames.

**Faces with depth.** `depth.py shade` works out, by sending rays from every point of a person, how much of the sky each point sees; `depth.py face` keeps the middle of the head at the maker's own full size. `depth.py hand` does the same for the hands. Run both after `people.py`; its first lines say how. A person without these files is drawn as before.

**Whole seams.** Last of all, run `seams.py` once: it cuts the threads that tied cuffs to the front of a kurta where the hands had rested on it, and gives stray points back to the body. `seams.py --check` says whether it was run.

**Cuffs.** After `seams.py`, run `cuffs.py` once: it cuts the torn end off each sleeve, draws the sleeve in to the wrist and sews on a cuff, from the points of the cloth it cut away, so no file grows. `cuffs.py --check` says whether all of them are whole.

**Ironed clothes.** After `wardrobe.py`, run `iron.py` once on each file it wrote: it takes out the crumples that look like tears, and keeps the pattern straight. Not twice: each run smooths more.
