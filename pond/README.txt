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

LIVE WEATHER  The pond finds your city from your IP address (ipwho.is, or geojs.io as
        a fallback) and loads the current weather from Open-Meteo every 15 minutes:
        the city's local time, fog, snow (falling and settling, light to heavy), rain
        (drizzle to downpour), thunderstorms, wind (reeds, water,
        slanted rain) and temperature (cold, warm, or a frozen pond below 0 °C).
        The weather card (top left) shows city, temperature, conditions, wind and
        water. Type a city ("Kochi, India", "London, UK") to see its weather; empty,
        invalid or unknown names show a clear message. The choice is remembered in
        this browser. "My location" goes back to automatic.
        Preview any weather: index.html?weather=snow&temp=-3&wind=20
        (weather: clear, cloudy, fog, drizzle, rain, snow, storm).

CONTROLS
  Time slider, Live time, Time-lapse (bottom panel)
  Weather buttons: Rain, Snow, Wind, Fog, Freeze. Each switches its effect on or off on
    top of the live weather; choosing a city or My location returns to the real weather
  Weather card (top left): city search, My location, Live weather on/off
  Zoom: mouse wheel, pinch, or the + / - buttons (top right)
  Full screen button (right side, below zoom)
  Drag outside the pond to look around
  Touch the water: ripples, splash sound, fish swim away
  Click or tap once to turn the sound on
  The man on the far bank (6 am to 6 pm) fishes with a bamboo rod: he casts,
    the float bobs and nibbles, he strikes and reels in a fish for his basket
    (or misses and casts again). Click him and he cannonballs into the pond,
    wades back and climbs out, his clothes wet until they dry. On a frozen pond
    he slips on the ice. In rain he holds a black umbrella; in snow or freezing
    cold he puts the rod down, wears a towel, hugs himself, shivers and his
    breath shows. He walks home with his catch at 6 pm and returns in the morning.

FILES
  index.html                  the page markup
  pond.css                    styles
  pond.js                     the 3D scene, weather and the man by the pond
  data/weather.json           weather names, icons and strengths
  ../audio/water-splash.wav   water-touch sound, shared with the main site

The pond is the last section of the Ask Anandu page, embedded in an iframe.
Serve the whole site folder (not just pond/) so the water sound can load:
  python3 -m http.server 8000   then open http://localhost:8000
If the sound cannot load, a synthesized splash plays instead.

Needs internet (loads three.js from cdnjs).
