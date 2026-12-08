# Ask Anandu

A static voice and text chat about Anandu’s public work and interests. Questions are matched in the page to predefined replies.

## Run locally

Run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory and open <http://localhost:8000>. For deployment, serve the folder over HTTPS.

Scroll to the chat. Type a question and press Send, or choose Use microphone and speak. Voice input submits the recognized question automatically. Speech recognition depends on browser support and may use the browser’s speech service. Replies appear in the conversation and can be replayed.

## Add recordings

Save your recordings in `audio/` and set each reply’s `audio` path in `profile.js`, such as `'audio/work.mp3'`. Keep the reply text aligned with the recording. The page uses browser speech synthesis when a recording is missing or cannot play, where supported.

The matching rules in `app.js` cover work, technologies, projects and APIs, hometown, interests, privacy, abusive language, and unclear questions. Set `hometown.text` in `profile.js` to the place you want to share publicly. The third consecutive unrecognized question plays the configured `repeatedUnknown` reply. Any recognized question resets the count.

The Malayalam reply plays the bundled audio clip. Replace the clip or update `repeatedUnknown.audio` to use your own recording. If the audio file cannot play, the browser uses an available Malayalam voice.
