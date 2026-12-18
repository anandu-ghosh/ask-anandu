'use strict';

const el = (id) => document.getElementById(id);
const question = el('question');
const statusLine = el('status');
const mic = el('mic');
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let activeAudio;
let activeButton; // the reply's Play/Stop button while its voice is playing
let listening = false;
let consecutiveUnknown = 0;

// Static content lives in data/*.json. Bump DATA_VERSION when it changes so browsers reload it.
const DATA_VERSION = '20261217';
let replies = {};
let terminalJokes = [];

async function loadJSON(path) {
  const response = await fetch(`${path}?v=${DATA_VERSION}`);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

function renderSuggestions(list) {
  const box = el('suggestions');
  box.replaceChildren(
    ...list.map((text) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      return button;
    }),
  );
}

const dataReady = Promise.all([
  loadJSON('data/replies.json'),
  loadJSON('data/suggestions.json'),
  loadJSON('data/terminal-jokes.json'),
])
  .then(([loadedReplies, suggestions, jokes]) => {
    replies = loadedReplies;
    terminalJokes = jokes;
    renderSuggestions(suggestions);
  })
  .catch(() => {
    statusLine.textContent = 'Sorry, the answers could not load. Please refresh the page.';
  });

// Ordered topic rules: the first pattern that matches wins, so specific topics come before general ones.
const topicRules = [
  [
    'boundary',
    /\b(?:fuck\w*|shit\w*|bitch\w*|asshole\w*|idiot\w*|moron\w*|stupid|kill yourself|shut up|piece of trash)\b/,
  ],
  // Whole-message greetings and thanks only, so "hi, what's your name" still reaches the name rule.
  [
    'greeting',
    /^(?:hi+|hello|hey(?: there)?|hai|namaste|good (?:morning|afternoon|evening)|how are you(?: doing)?|how's it going|what's up)(?:,? anandu)?[!,. ]*$/,
  ],
  [
    'thanks',
    /^(?:thanks?(?: a lot)?|thank you(?: so much)?|thx|ok(?:ay)?,? thanks?|bye|good ?bye|see you|cool|nice|great|awesome)(?:,? anandu)?[!,. ]*$/,
  ],
  [
    'privacy',
    /\b(?:home address|private address|residential address|street address|address|phone number|mobile number|contact number|password|salary|ctc|how old|your age|age\?|married|marital|wife|girlfriend|religion|caste|where (?:do you|you) live|where (?:is|s) your home|where's your home)\b/,
  ],
  [
    'hometown',
    /\b(?:where (?:are|were) you (?:originally )?from|where (?:did you grow up|were you born)|(?:your |what(?:'s| is) your )home ?town)\b/,
  ],
  [
    'bot',
    /\b(?:are you (?:a |an )?(?:bot|robot|real|human|ai|chatbot)|am i (?:talking|chatting) (?:to|with))\b/,
  ],
  [
    'site',
    /\b(?:who (?:built|made|created|designed) (?:this|the) (?:site|website|page|portfolio)|how (?:was|is|did you (?:build|make)) (?:this|the) (?:site|website|page|portfolio)|(?:what|why) is this (?:site|website|page)|(?:this|the) (?:site|website|page|portfolio) (?:built|made|created))\b/,
  ],
  ['joke', /\b(?:jokes?|make me laugh|something funny)\b/],
  ['name', /\b(?:your (?:full |first |last )?name|what (?:should|can) (?:i|we) call you)\b/],
  [
    'bio',
    /\b(?:introduce yourself|tell (?:me|us) about yourself|who are you|your (?:bio|story)|about you)\b/,
  ],
  ['pond', /\b(?:pond|bioluminescen\w*|koi)\b/],
  [
    'strengths',
    /\b(?:strengths?|why should (?:we|i) hire|what makes you (?:different|unique|special)|(?:good|best) at|expertise|speciali[sz]\w*)\b/,
  ],
  ['weaknesses', /\b(?:weakness\w*|bad at|need to improve|areas? (?:of|for) improvement)\b/],
  [
    'achievements',
    /\b(?:achievements?|accomplish\w*|proud of|certificat\w*|certified|your awards?)\b/,
  ],
  [
    'hire',
    /\b(?:hire|hiring|available|availability|opportunit\w*|looking for (?:a )?(?:job|change|role|new)|open to|freelanc\w*|notice period|join (?:us|our)|work (?:with|for) (?:us|me|our)|remote\w*|relocat\w*)\b/,
  ],
  [
    'contact',
    /\b(?:contact|reach (?:you|out)|get in touch|e-?mail|linkedin|github(?! copilot)|social media|instagram|twitter)\b/,
  ],
  [
    'languages',
    /\b(?:languages? (?:do|can) you speak|(?:do|can) you speak|speak (?:malayalam|hindi|english|tamil)|mother tongue)\b/,
  ],
  [
    'architecture',
    /\b(?:software architect(?:ure)?|architecture (?:decisions|approach)|your architecture|robust (?:products?|applications?)|(?:product|application|software development) (?:life ?cycle|full cycle)|how (?:do you|you) (?:design|scale) (?:an? |your )?(?:applications?|products?|systems?))\b/,
  ],
  [
    'current',
    /\b(?:where do you (?:currently )?work|where are you working|current(?:ly)? (?:company|employer|role|job|position|working)|which company|what company|who do you work for|evolutionco|designation|job title|where are you based|based (?:in|out of)|which city)\b/,
  ],
  [
    'career',
    /\b(?:(?:previous|past|former|other|earlier) (?:companies|company|employers?|jobs?|roles?)|where (?:have|did) you (?:work|worked)|work history|career (?:history|journey|path)|techversant|rootle|cyberia)\b/,
  ],
  [
    'experience',
    /\b(?:years? of (?:professional )?experience|how many years.*(?:experience|work|software)|how long have you (?:worked|been working|been in)|your (?:professional |software |work )?experience|how many projects)\b/,
  ],
  [
    'interests',
    /\b(?:hobbies|hobby|your interests|what (?:are you interested in|do you do (?:outside (?:of )?work|for fun|in your free time))|(?:do you (?:like|enjoy|do)|are you interested in) (?:film ?making|photography|meditat\w*|travel\w*|spiritual\w*|yoga|reading))\b|\b(?:meditat\w*|spiritual\w*|travel\w*|read|reading|books?|novels?|film ?making|photography)\b/,
  ],
  [
    'billing',
    /\b(?:billing|invoic\w*|pos|point of sale|multi[- ]?store|multiple stores|stores? management)\b/,
  ],
  [
    'cms',
    /\b(?:cms|content management|page sections?|section[- ]wise|asset management|s3 assets?)\b/,
  ],
  ['construction', /\b(?:construction|builder|building management|contractors?)\b/],
  [
    'engagement',
    /\b(?:employee engagement|engagement platform|recognition|intranet|award nominations?|hrms)\b/,
  ],
  ['automotive', /\b(?:automo\w*|car parts|e-?commerce|online store)\b/],
  [
    'education',
    /\b(?:education|educational|qualifications?|degree|studied|where did you study|college|university|school|bca|graduat\w*)\b/,
  ],
  [
    'security',
    /\b(?:security|secure coding|vapt|penetration|pen ?test\w*|vulnerabilit\w*|owasp)\b/,
  ],
  [
    'ai',
    /\b(?:ai|artificial intelligence|mcp|model context protocol|gemini|copilot|chat ?gpt|gpt|openai|claude|codex|llms?|machine learning)\b/,
  ],
  ['databases', /\b(?:databases?|mysql|mongo(?:db)?|redis|sqlite|sql|caching|queries)\b/],
  [
    'quality',
    /\b(?:test(?:s|ing)?|unit tests?|debug\w*|bugs?|performance|optimi[sz]\w*|troubleshoot\w*|code quality)\b/,
  ],
  [
    'cloud',
    /\b(?:cloud|aws|s3|google cloud|gcp|ci ?\/ ?cd|devops|deploy\w*|git|version control|cpanel|hosting)\b/,
  ],
  [
    'leadership',
    /\b(?:mentor\w*|lead(?:er|ership|ing)?|teams?|team ?work|code reviews?|train(?:ed|ing)? (?:developers|juniors|trainees))\b/,
  ],
  ['switchboard', /\b(?:switch ?boards?|configurators?|boq|bill of quantities)\b/],
  [
    'integrations',
    /\b(?:integrations?|integrate[ds]?|third[- ]party|payments?|paypal|metrilo|pim)\b/,
  ],
  [
    'frontend',
    /\b(?:front[ -]?end|react(?:\.?js)?|javascript|scss|css|html|bootstrap|jquery|gulp|webpack)\b/,
  ],
  [
    'backend',
    /\b(?:back[ -]?end|laravel|php|codeigniter|yii2?|coldfusion|nest ?js|node(?:\.?js)?|oauth|jwt|rest(?:ful)? apis?|favou?rite (?:programming )?language)\b/,
  ],
  [
    'othertech',
    /\b(?:python|django|flask|java|spring|kotlin|swift|angular|vue(?:\.?js)?|svelte|next\.?js|typescript|docker|kubernetes|k8s|linux|golang|rust|ruby|rails|wordpress|drupal|magento|shopify|flutter|android|ios|azure|graphql)\b|(?:^|\W)(?:c#|c\+\+|\.net)(?=\W|$)/,
  ],
  [
    'technologies',
    /\b(?:your (?:tech )?stack|skills|(?:what|which) (?:technologies|technology|tech stack|programming languages|languages|frameworks|tools)|frameworks|programming languages|postman|swagger|how (?:do you|you) (?:work with|choose) (?:different )?(?:technologies|technology|tools))\b/,
  ],
  [
    'projects',
    /\b(?:what|which|your|have you|can you|do you|tell|show)\b.*\b(?:apis?|projects?|portfolio|product configurator|built)\b/,
  ],
  [
    'work',
    /\b(?:what kind of work|what do you do(?: for (?:work|a living))?$|your (?:work|job|role|background))\b/,
  ],
];

function classify(text) {
  const normalized = text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[?.!]+$/, '')
    .trim();
  return topicRules.find(([, pattern]) => pattern.test(normalized))?.[0] ?? 'unknown';
}

// Each reply's button reads "Stop reply" while that reply is speaking (Section 508: audio control).
function markPlaying(button) {
  if (activeButton && activeButton !== button) markStopped(activeButton);
  activeButton = button;
  if (button) button.textContent = 'Stop reply';
}

function markStopped(button) {
  if (!button) return;
  button.textContent = 'Play reply';
  if (activeButton === button) activeButton = undefined;
}

function stopVoice() {
  activeAudio?.pause();
  activeAudio = undefined;
  window.speechSynthesis?.cancel();
  markStopped(activeButton);
}

// Known voice names by gender across Windows/Edge, macOS/iOS, Chrome and Android.
const MALE_VOICE =
  /\b(?:male|man|midhun|prabhat|ravi|rishi|daniel|alex|fred|aaron|arthur|david|mark|guy|george|james|thomas|google uk english male)\b/i;
const FEMALE_VOICE =
  /\b(?:female|woman|sobhana|neerja|heera|veena|kalpana|swara|samantha|zira|susan|karen|moira|tessa|fiona|victoria|catherine|hazel|jenny|aria|google uk english female)\b/i;

async function loadVoices() {
  const synthesis = window.speechSynthesis;
  if (!synthesis) return [];
  let voices = synthesis.getVoices();
  if (!voices.length) {
    await new Promise((resolve) => {
      synthesis.addEventListener('voiceschanged', resolve, { once: true });
      setTimeout(resolve, 1000);
    });
    voices = synthesis.getVoices();
  }
  return voices;
}

// Pick a voice for the language, preferring a male voice, then one not known to be female.
async function pickVoice(lang) {
  const [base] = lang.toLowerCase().split('-');
  const voices = (await loadVoices()).filter(
    (voice) => voice.lang.toLowerCase().replace('_', '-').split('-')[0] === base,
  );
  const exact = voices.filter(
    (voice) => voice.lang.toLowerCase().replace('_', '-') === lang.toLowerCase(),
  );
  return (
    exact.find(({ name }) => MALE_VOICE.test(name)) ??
    voices.find(({ name }) => MALE_VOICE.test(name)) ??
    exact.find(({ name }) => !FEMALE_VOICE.test(name)) ??
    voices.find(({ name }) => !FEMALE_VOICE.test(name)) ??
    exact[0] ??
    voices[0]
  );
}

async function playReply(reply, button) {
  stopVoice();
  markPlaying(button);
  if (reply.audio) {
    const audio = new Audio(reply.audio);
    activeAudio = audio;
    audio.addEventListener('ended', () => {
      if (activeAudio === audio) stopVoice();
    });
    try {
      await audio.play();
      return;
    } catch {
      if (activeAudio !== audio) return;
      activeAudio = undefined;
    }
  }

  const synthesis = window.speechSynthesis;
  if (!synthesis) {
    markStopped(button);
    return;
  }
  const lang = reply.lang ?? 'en-IN';
  const voice = await pickVoice(lang);
  if (lang === 'ml-IN' && !voice) {
    statusLine.textContent = 'Malayalam audio needs a Malayalam voice or a recording.';
    markStopped(button);
    return;
  }
  if (activeButton !== button) return; // stopped while the voice list was loading

  const malayalam = lang === 'ml-IN';
  const utterance = new SpeechSynthesisUtterance(
    malayalam ? reply.text.replace(/ {2,}/g, ', ').replace(/…/g, ', ') : reply.text,
  );
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? lang;
  utterance.rate = malayalam ? 0.8 : 0.95;
  utterance.pitch = malayalam ? 0.8 : 0.9;
  utterance.onend = () => {
    if (activeButton === button) markStopped(button);
  };
  synthesis.speak(utterance);
}

function ask(text) {
  if (!replies.unknown) {
    statusLine.textContent = 'Still loading the answers. Please try again in a moment.';
    return;
  }
  const topic = classify(text);
  consecutiveUnknown = topic === 'unknown' ? consecutiveUnknown + 1 : 0;
  // Fall back to the unknown reply so an answer always appears, even if a topic has no reply.
  const reply = replies[consecutiveUnknown === 2 ? 'repeatedUnknown' : topic] ?? replies.unknown;
  const exchange = el('exchange').content.cloneNode(true);
  exchange.querySelector('.visitor p').textContent = text;
  const answer = exchange.querySelector('.assistant p');
  answer.textContent = reply.text;
  if (reply.lang) answer.lang = reply.lang;
  const playButton = exchange.querySelector('.play');
  playButton.onclick = () =>
    activeButton === playButton ? stopVoice() : playReply(reply, playButton);
  const messages = el('messages');
  messages.append(exchange);
  messages.scrollTop = messages.scrollHeight;
  // The suggestion chips sit below the conversation, so bring the new answer into view.
  messages.scrollIntoView({
    block: 'nearest',
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
  question.value = '';
  statusLine.textContent = '';
  playReply(reply, playButton);
}

// Escape stops a reply that is speaking.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activeButton) stopVoice();
});

el('chat-form').onsubmit = (event) => {
  event.preventDefault();
  const text = question.value.trim();
  if (!listening && text) ask(text);
};

el('suggestions').onclick = (event) => {
  const button = event.target.closest('button');
  if (button && !listening) ask(button.textContent.trim());
};

if (Recognition) {
  const recognition = new Recognition();
  recognition.lang = 'en-IN';
  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript.trim().slice(0, question.maxLength);
    if (text) ask(text);
  };
  recognition.onerror = () => {
    statusLine.textContent = 'Microphone unavailable. You can type your question.';
  };
  recognition.onend = () => {
    listening = false;
    el('send').disabled = false;
    mic.textContent = 'Use microphone';
    mic.classList.remove('is-listening');
    if (statusLine.textContent === 'Listening…') statusLine.textContent = '';
  };
  mic.onclick = () => {
    if (listening) {
      recognition.stop();
      return;
    }
    stopVoice();
    try {
      recognition.start();
      listening = true;
      el('send').disabled = true;
      mic.textContent = 'Stop listening';
      mic.classList.add('is-listening');
      statusLine.textContent = 'Listening…';
    } catch {
      statusLine.textContent = 'Microphone unavailable. You can type your question.';
    }
  };
} else {
  mic.disabled = true;
  statusLine.textContent =
    'Voice input is unavailable in this browser. You can type your question.';
}

// Footer terminal: each click types a random joke command and its output (data/terminal-jokes.json).
const termCmd = el('term-cmd');
const termOut = el('term-out');
const termRun = el('term-run');
if (termCmd && termOut && termRun) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let jokeIndex = 0;
  let typing;
  termRun.addEventListener('click', () => {
    if (!terminalJokes.length) return;
    clearInterval(typing);
    jokeIndex =
      (jokeIndex + 1 + Math.floor(Math.random() * (terminalJokes.length - 1))) %
      terminalJokes.length;
    const { command, output } = terminalJokes[jokeIndex];
    termOut.textContent = '';
    if (reduceMotion.matches) {
      termCmd.textContent = command;
      termOut.textContent = output;
      return;
    }
    let shown = 0;
    termCmd.textContent = '';
    typing = setInterval(() => {
      termCmd.textContent = command.slice(0, ++shown);
      if (shown >= command.length) {
        clearInterval(typing);
        typing = setTimeout(() => (termOut.textContent = output), 350);
      }
    }, 45);
  });
}

// Links such as index.html?ask=Tell%20me%20about%20the%20custom%20CMS#chat (from the project
// case-study pages) arrive with that question already asked. The address is then tidied up.
const askedFromLink = new URLSearchParams(location.search).get('ask');
if (askedFromLink) {
  dataReady.then(() => {
    const text = askedFromLink.trim().slice(0, question.maxLength);
    if (text && replies.unknown) ask(text);
    const url = new URL(location.href);
    url.searchParams.delete('ask');
    history.replaceState(null, '', url);
  });
}
