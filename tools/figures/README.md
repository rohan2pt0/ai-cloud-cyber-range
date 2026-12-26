# The living figures (Life OS, strength guide)

A sculpted athlete does each exercise, and the muscles it should be felt in glow. The pictures are in `guiding-map/moves/`.

- **The body** comes from MakeHuman's core model, which is public domain (CC0: https://static.makehumancommunity.org/about/license.html), made
  with the MPFB add-on for Blender. Both run only here, when the pictures are made. Nothing of them ships in the app.
- **No real person** was scanned, filmed or copied.

To make them again, or add a move:

    python3 -m venv v && v/bin/pip install bpy numpy pillow
    # install the MPFB add-on from extensions.blender.org into BLENDER_USER_RESOURCES once (bpy.ops.extensions.package_install_files)
    v/bin/python body.py                          # the body and its skeleton: body0.blend
    v/bin/python shot.py squat 22 f/squat 1 24    # 22 frames of one move
    v/bin/python pack.py f ../../guiding-map/moves

A new move is one branch in `pose()` (where the hands, feet and hips are at 0 and at 1), one camera in `CAM`, one glow mask in `paint()`,
and one line in `MOVES` in `guiding-map/ops.js`. `ground()` measures that hands, feet and seat touch the floor.
