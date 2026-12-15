// Generates one MP3 per English reply in profile.js, spoken by a male neural voice.
// Usage: cd tools && npm install && npm run voices            (all replies)
//        npm run voices -- bio hobbies                         (only the named replies)
// Note: the reply text is sent to Microsoft's online text-to-speech service.
import { readFile, mkdir, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

// en-IN-PrabhatNeural (male, Indian English) is listed but currently fails on this service,
// so a natural male voice that works is used. Change VOICE to try another.
const VOICE = process.env.VOICE ?? 'en-US-AndrewNeural';
const RATE = '-4%';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'audio', 'replies');
const tmpDir = path.join(root, 'tools', '.tmp');

const source = await readFile(path.join(root, 'profile.js'), 'utf8');
const profile = vm.runInNewContext(`${source}; profile`);
const only = process.argv.slice(2);
const topics = Object.entries(profile).filter(
  ([key, reply]) => !reply.lang && (!only.length || only.includes(key)),
);

// Spell out a few terms so the voice reads them naturally.
const speakable = (text) =>
  text
    .replace(/CI\/CD/g, 'C I, C D')
    .replace(/\bVAPT\b/g, 'V A P T')
    .replace(/\bBCA\b/g, 'B C A')
    .replace(/\bMCP\b/g, 'M C P')
    .replace(/\bHRMS\b/g, 'H R M S')
    .replace(/\bCMS\b/g, 'C M S')
    .replace(/\bAPIs\b/g, 'A P Is')
    .replace(/\bAPI\b/g, 'A P I')
    .replace(/\bJWT\b/g, 'J W T')
    .replace(/\bSaaS\b/g, 'sass')
    .replace(/\bYii2\b/g, 'Yii 2');

await mkdir(outDir, { recursive: true });
await mkdir(tmpDir, { recursive: true });
const run = promisify(execFile);

async function synthesize(text, dir) {
  for (let attempt = 1; ; attempt++) {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioFilePath } = await tts.toFile(dir, text, { rate: RATE });
      return audioFilePath;
    } catch (error) {
      if (attempt >= 3) throw error;
    } finally {
      tts.close();
    }
  }
}

for (const [key, reply] of topics) {
  const raw = path.join(tmpDir, key);
  await mkdir(raw, { recursive: true });
  const audioFilePath = await synthesize(speakable(reply.text), raw);
  const out = path.join(outDir, `${key}.mp3`);
  await run(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', audioFilePath,
    '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=7,apad=pad_dur=0.2',
    '-ac', '1', '-ar', '24000', '-b:a', '64k', out,
  ]);
  console.log(`audio/replies/${key}.mp3`);
}
await rm(tmpDir, { recursive: true, force: true });
