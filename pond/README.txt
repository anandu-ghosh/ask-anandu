Bioluminescent Pond (3D, time of day)
=====================================
Opens with an aerial view of a pine forest. Click or tap anywhere to zoom into the pond.

NIGHT   Full moon, stars, fireflies. Touch the water for glowing bioluminescent
        ripples with water sounds. Cicadas start at 6 pm. Frog calls.
DAY     Sun, sparkling blue water with sun reflection, lotus plants (roots and
        stones visible under the water), koi fish, betta fish (6 am to 6 pm),
        flying birds, butterflies, blooming flowers, birdsong.
RAIN    Comes by itself or with the Rain button: falling rain over the whole view,
        thunder and lightning.

CONTROLS
  Time slider, Live time, Time-lapse, Rain button (bottom panel)
  Zoom: mouse wheel, pinch, or the + / - buttons (top right)
  Full screen button (right side, below zoom)
  Drag outside the pond to look around
  Touch the water: ripples, splash sound, fish swim away
  Click or tap once to turn the sound on

FILES
  index.html                  the whole pond
  ../audio/water-splash.wav   water-touch sound, shared with the main site

The pond is the last section of the Ask Anandu page, embedded in an iframe.
Serve the whole site folder (not just pond/) so the water sound can load:
  python3 -m http.server 8000   then open http://localhost:8000
If the sound cannot load, a synthesized splash plays instead.

Needs internet (loads three.js from cdnjs).
