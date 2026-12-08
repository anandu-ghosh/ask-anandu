'use strict';

const el = id => document.getElementById(id);
const question = el('question');
const statusLine = el('status');
const mic = el('mic');
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let activeAudio;
let listening = false;
let consecutiveUnknown = 0;

function classify(text) {
  const normalized = text.toLowerCase().replace(/[‘’]/g, "'");
  if (/\b(?:fuck\w*|shit\w*|bitch\w*|asshole\w*|idiot\w*|moron\w*|stupid|kill yourself|shut up|piece of trash)\b/.test(normalized)) {
    return 'boundary';
  }
  if (/\b(?:home address|private address|residential address|street address|address|phone number|personal email|password|where (?:do you|you) live|where (?:is|s) your home|where's your home)\b/.test(normalized)) {
    return 'privacy';
  }
  if (/\b(?:where (?:are|were) you (?:originally )?from|where (?:did you grow up|were you born)|(?:your |what(?:'s| is) your )home ?town)\b/.test(normalized)) {
    return 'hometown';
  }
  if (/\b(?:your name|what (?:should|can) (?:i|we) call you)\b/.test(normalized)) return 'name';
  if (/\b(?:introduce yourself|tell (?:me|us) about yourself|who are you|your (?:bio|story))\b/.test(normalized)) return 'bio';
  if (/\b(?:software architect(?:ure)?|architecture (?:decisions|approach)|your architecture|robust (?:products?|applications?)|(?:product|application|software development) (?:life ?cycle|full cycle)|how (?:do you|you) (?:design|scale) (?:an? |your )?(?:applications?|products?|systems?))\b/.test(normalized)) {
    return 'architecture';
  }
  if (/\b(?:years? of (?:professional )?experience|how many years.*(?:experience|work|software)|how long have you (?:worked|been working|been in)|your (?:professional |software |work )?experience)\b/.test(normalized)) {
    return 'experience';
  }
  if (/\b(?:your (?:hobbies|interests)|what (?:are you interested in|do you do (?:outside (?:of )?work|for fun|in your free time))|(?:do you (?:like|enjoy|do)|are you interested in) (?:film ?making|photography|writing songs))\b/.test(normalized)) {
    return 'interests';
  }
  if (/\b(?:what|which|your|do you|have you)\b.*\b(?:front[ -]?end|react|gulp|webpack)\b/.test(normalized)) return 'frontend';
  if (/\b(?:what|which|your|do you|have you)\b.*\b(?:back[ -]?end (?:stack|technologies|tools)|laravel|php|node(?:\.js)?)\b/.test(normalized)) return 'backend';
  if (/\b(?:your (?:tech )?stack|(?:what|which) (?:technologies|technology|tech stack|programming languages|tools)|how (?:do you|you) (?:work with|choose) (?:different )?(?:technologies|technology|tools))\b/.test(normalized)) {
    return 'technologies';
  }
  if (/\b(?:what|which|your|have you|can you|do you)\b.*\b(?:apis?|projects?|portfolio|product configurator|intranet|integrations?)\b/.test(normalized)) {
    return 'projects';
  }
  if (/\b(?:what kind of work|what do you do(?: for (?:work|a living))?$|your (?:work|job|role|skills|background))\b/.test(normalized.replace(/[?.!]+$/, ''))) {
    return 'work';
  }
  return 'unknown';
}

function stopVoice() {
  activeAudio?.pause();
  activeAudio = undefined;
  window.speechSynthesis?.cancel();
}

async function playReply(reply) {
  stopVoice();
  if (reply.audio) {
    const audio = new Audio(reply.audio);
    activeAudio = audio;
    try {
      await audio.play();
      return;
    } catch {
      if (activeAudio !== audio) return;
      activeAudio = undefined;
    }
  }

  const synthesis = window.speechSynthesis;
  if (reply.lang === 'ml-IN') {
    const voice = synthesis?.getVoices().find(({lang}) => /^ml(?:[-_]|$)/i.test(lang));
    if (!voice) {
      statusLine.textContent = 'Malayalam audio needs a Malayalam voice or a recording.';
      return;
    }

    const utterance = new SpeechSynthesisUtterance(reply.text.replace(/ {2,}/g, ', '));
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.9;
    synthesis.speak(utterance);
  } else if (synthesis) {
    const utterance = new SpeechSynthesisUtterance(reply.text);
    utterance.lang = reply.lang ?? 'en-IN';
    synthesis.speak(utterance);
  }
}

function ask(text) {
  const topic = classify(text);
  consecutiveUnknown = topic === 'unknown' ? consecutiveUnknown + 1 : 0;
  const reply = profile[consecutiveUnknown === 3 ? 'repeatedUnknown' : topic];
  const exchange = el('exchange').content.cloneNode(true);
  exchange.querySelector('.visitor p').textContent = text;
  const answer = exchange.querySelector('.assistant p');
  answer.textContent = reply.text;
  if (reply.lang) answer.lang = reply.lang;
  exchange.querySelector('.play').onclick = () => playReply(reply);
  const messages = el('messages');
  messages.append(exchange);
  messages.scrollTop = messages.scrollHeight;
  question.value = '';
  statusLine.textContent = '';
  playReply(reply);
}

el('chat-form').onsubmit = event => {
  event.preventDefault();
  const text = question.value.trim();
  if (!listening && text) ask(text);
};

el('suggestions').onclick = event => {
  const button = event.target.closest('button');
  if (button && !listening) ask(button.textContent.trim());
};

if (Recognition) {
  const recognition = new Recognition();
  recognition.lang = 'en-IN';
  recognition.onresult = event => {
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
    mic.setAttribute('aria-pressed', 'false');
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
      mic.setAttribute('aria-pressed', 'true');
      statusLine.textContent = 'Listening…';
    } catch {
      statusLine.textContent = 'Microphone unavailable. You can type your question.';
    }
  };
} else {
  mic.disabled = true;
  statusLine.textContent = 'Voice input is unavailable in this browser. You can type your question.';
}
