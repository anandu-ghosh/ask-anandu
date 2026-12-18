# Ask Anandu 🌿

> A weekend experiment. A bit of time pass. A lot of fun.

This isn't a product, a startup, or a serious portfolio framework. It's what happens when a developer has a free evening, a cup of chai, and two AI coding assistants ready to help. The first version took about **15 minutes** with **Codex** and **Claude Code**. The polishing took a little longer, and the coffee took longest of all. ☕

If you're here to read code, welcome. If you're here for the story, read on.

---

## The story so far

### Chapter 1: "What if people could just *ask* me?"

A CV is a wall of text. Nobody reads walls of text. So the idea was simple: a page where you can **ask Anandu questions**, by typing or by voice, and get an answer read back to you.

No backend. No database. No AI model behind the scenes. Just a small set of patterns in [`js/app.js`](js/app.js) that recognize what you're asking ("Where do you work?", "Do you know Laravel?", "What are your hobbies?") and match it to a reply in [`data/replies.json`](data/replies.json). It's honest, it's fast, and it runs anywhere a static file can.

### Chapter 2: Giving it a voice

Text is fine, but a page that *talks back* feels alive. Every answer comes in text **and** voice: each reply has its own recording in `audio/replies/`, made with a male neural voice by a little script in `tools/`. If a recording can't play, the browser's own speech engine steps in. You can also press **Use microphone** and just speak your question.

### Chapter 3: The Malayalam easter egg

Ask two confusing questions in a row and the page loses its patience, in Malayalam. 😄 That reply has its own Malayalam recording (`audio/replay.mp3`). Try it. You've been warned.

### Chapter 4: A pond at the end of the page

Every developer needs somewhere quiet to debug their thoughts. So at the bottom of the page sits a **3D bioluminescent pond** in a pine forest, built with three.js. It follows the real time of day:

- 🌙 **Night:** a full moon, fireflies, and water that glows blue when you touch it
- ☀️ **Day:** clear water, koi and betta fish, lotus plants, birds and butterflies
- 🌧 **Rain:** thunder and lightning roll in on their own

Touch the water and you'll hear a real splash. Drag the time slider to travel through the day.

The pond also follows **your city's live weather**. It finds your city from your IP address (no permission pop-up), then asks Open-Meteo for the current conditions:

- 🕒 **Time** follows that city's local clock, so Tokyo at night glows while New York has sunshine
- 🌫 **Fog** rolls in when it's foggy outside
- ❄️ **Snow** falls (light or heavy, like the real thing), drifts with the wind and slowly covers the ground
- 🌧 **Rain** follows the real rain, from a light drizzle to a downpour, with lightning only in real thunderstorms
- 💨 **Wind** bends the reeds, ruffles the water and slants the rain
- 🌡 **Temperature** changes the water: colder and bluer when it's cold, warmer and greener when it's hot, and **frozen solid** below 0 °C

A weather card in the top-left corner shows the city, temperature, conditions, wind and how the water looks. Type any city there (add the country if the name is shared, like `Kochi, India` or `Portland, USA`). The page explains what went wrong if the name is empty, invalid or can't be found, and it remembers your choice. **My location** switches back to automatic.

Want to play weather god? The panel at the bottom has **🌧 Rain, ❄️ Snow, 💨 Wind, 🌫 Fog and 🧊 Freeze** buttons. Each one switches its effect on or off, on top of the live weather. Choosing a city, pressing **My location** or switching live weather off and on goes back to the real weather.

Want to see snow in Mumbai? Open `pond/index.html?weather=snow&temp=-3&wind=20`. The options are `weather` (clear, cloudy, fog, drizzle, rain, snow or storm), `temp` in °C and `wind` in km/h.

### Chapter 5: The footer that tells jokes

Scroll all the way down and you'll find a tiny terminal. Press **Run another command** and it types something like:

```
$ meditate --duration=10m
Mind cleared. 37 browser tabs still open.
```

There are a dozen of these. Find them all.

### Chapter 6: What's next?

Who knows. That's the fun of free-time projects: no roadmap, no deadlines, just curiosity. Maybe more questions, maybe real voice recordings, maybe a few more fish in the pond. 🐟

---

## What I learned along the way

- **You don't always need a backend.** Simple pattern matching covers a surprising number of real questions.
- **Order matters.** In the matching rules, the first pattern that fits wins, so specific topics ("cloud billing") must come before general ones ("cloud").
- **Browsers are different.** Voices, speech recognition and autoplay all vary by browser and device. Always have a fallback.
- **AI assistants are great pair programmers.** They're quick at the boring parts, so you can spend your time on the fun ones.
- **Small delights matter.** A glowing pond and a joking terminal make people stay longer than a perfect list of skills.

---

## Try it locally

No install, no build step. From this folder, run:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://localhost:8000>. The pond loads three.js from a CDN, so you'll need an internet connection. To put it online, serve the folder from any static host over HTTPS (GitHub Pages, Netlify or Cloudflare Pages).

## Make it your own

| What you want to change | Where to look |
| --- | --- |
| Answers to questions | [`data/replies.json`](data/replies.json) |
| Which questions match which answer | the `topicRules` list in [`js/app.js`](js/app.js) |
| Suggested question buttons | [`data/suggestions.json`](data/suggestions.json) |
| Footer jokes | [`data/terminal-jokes.json`](data/terminal-jokes.json) |
| Project cards | the Projects section in [`index.html`](index.html) |
| Project case-study pages | edit [`data/projects.json`](data/projects.json), then run `cd tools && npm run projects` to rebuild [`projects/`](projects/) and `sitemap.xml` |
| The pond | [`pond/pond.js`](pond/pond.js), [`pond/pond.css`](pond/pond.css) and weather labels in [`pond/data/weather.json`](pond/data/weather.json) (see [`pond/README.txt`](pond/README.txt)) |
| Voice recordings | after changing a reply, run `cd tools && npm install && npm run voices` (or `npm run voices -- bio interests` for just some). This sends the reply text to Microsoft's online text-to-speech service. |

## What's inside

```
index.html     the page: welcome, chat, projects, pond invitation, pond, footer
css/           styles.css: all the styling
js/            app.js: question matching, voice in and out, footer terminal
               banner.js: the pixel portrait animation in the banner
               reveal.js: sections animating in as you scroll
data/          replies, suggested questions, footer jokes and project case studies (JSON)
projects/      one case-study page per project, generated from data/projects.json
audio/         voice replies (audio/replies/), Malayalam easter-egg clip, pond splash
tools/         script that regenerates the voice replies
images/        portrait and project images
pond/          the 3D bioluminescent pond (index.html, pond.css, pond.js, data/weather.json)
```

## A few honest notes

- Speech recognition and speech voices depend on your browser. Chrome and Edge work best.
- Inside the pond, the mouse wheel zooms the pond, not the page. Scroll with the scrollbar or keyboard to leave.
- Personal details such as phone number, address and email are deliberately not answered.
- For live weather, each visitor's browser sends a request to [ipwho.is](https://ipwho.is) (or [geojs.io](https://www.geojs.io) as a fallback), which sees their IP address and estimates their city. The rounded coordinates then go to [Open-Meteo](https://open-meteo.com). Nothing is stored. A city you type is looked up with Open-Meteo's geocoding service and saved only in your own browser. Press **Live weather: off** in the pond to stop using it.

---

Built for fun, in free time, with curiosity, chai, Codex and Claude Code. If it made you smile, it did its job. 🌿
