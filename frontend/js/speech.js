// =============================================================
// speech.js — narração por voz do replay da mão.
//
// Usa a voz do navegador (speechSynthesis): grátis, sem backend. A qualidade
// depende do aparelho; pickVoice escolhe a melhor voz pt-BR disponível.
// A interface do narrador (speak / cancel / setMuted) é mínima de propósito:
// é o ponto de troca para uma voz neural na nuvem, se um dia valer a pena.
//
// Funções puras (toSpeech, pickVoice) não tocam no DOM — testáveis no Node.
// =============================================================

const RANKS = { A: 'Ás', K: 'Rei', Q: 'Dama', J: 'Valete', T: 'Dez', 10: 'Dez' };
const SUITS = { '♠': 'espadas', '♥': 'copas', '♦': 'ouros', '♣': 'paus' };
const POSITIONS = { UTG: 'under the gun', HJ: 'hijack', CO: 'cutoff', BTN: 'botão', SB: 'small blind', BB: 'big blind' };
const BET_WORDS = { 3: 'três', 4: 'quatro', 5: 'cinco' };

const CARD = '(?:10|[AKQJT2-9])[♠♥♦♣]';
const CARD_RUN = new RegExp(`${CARD}(?:\\s*${CARD})*`, 'g');
const ONE_CARD = new RegExp(`(10|[AKQJT2-9])([♠♥♦♣])`, 'g');

const comma = (n) => String(n).replace('.', ',');

// Narração do replay → texto que a voz lê bem (cartas por extenso, "2,5 big blinds"...).
export function toSpeech(text) {
  let s = String(text ?? '');

  // Cartas: "A♠Q♥" → "Ás de espadas, Dama de copas"
  s = s.replace(CARD_RUN, (run) =>
    [...run.matchAll(ONE_CARD)].map(([, r, su]) => `${RANKS[r] ?? r} de ${SUITS[su]}`).join(', '));

  // Valores: "2.5bb" → "2,5 big blinds" (só com número antes; "BB" sozinho é a posição)
  s = s.replace(/(\d+(?:[.,]\d+)?)\s*bb\b/gi, (_, n) => {
    const value = parseFloat(n.replace(',', '.'));
    return `${comma(n.replace(',', '.'))} big blind${value > 1 ? 's' : ''}`;
  });

  s = s.replace(/(\d+(?:[.,]\d+)?)\s*%/g, (_, n) => `${comma(n.replace(',', '.'))} por cento`);

  // Siglas e termos
  s = s.replace(/\+\s*EV\b/g, 'mais E V')
    .replace(/\bEV\b/g, 'E V').replace(/\bGTO\b/g, 'G T O').replace(/\bMDF\b/g, 'M D F')
    .replace(/\bICM\b/g, 'I C M').replace(/\bOESD\b/g, 'O E S D')
    .replace(/\bc-bet\b/gi, 'cê bet')
    .replace(/\b([345])-bet\b/gi, (_, n) => `${BET_WORDS[n]} bet`)
    .replace(/\ball-in\b/gi, 'all in').replace(/\bcheck-raise\b/gi, 'check raise');
  s = s.replace(/\b(UTG|HJ|CO|BTN|SB|BB)\b/g, (_, p) => POSITIONS[p]);

  // Decimais com ponto (até 2 casas) viram vírgula; "1.000" (milhar) fica como está
  s = s.replace(/(\d)\.(\d{1,2})(?!\d)/g, '$1,$2');

  // Emojis e pontuação que a voz lê mal
  s = s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s*\(\s*/g, ', ').replace(/\s*\)\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/,(\s*,)+/g, ',')
    .replace(/,\s*([.!?:;])/g, '$1')
    .replace(/,\s*$/, '');
  return s.trim();
}

const FEMALE = /francisca|luciana|fernanda|vit[oó]ria|thalita|camila|maria|helo[ií]sa|google portugu[eê]s/i;
const MALE = /antonio|ant[oô]nio|daniel|felipe|ricardo|thiago|jorge|donato/i;

function voiceScore(v) {
  const name = v.name || '';
  let score = 0;
  if (/natural|neural/i.test(name)) score += 50;
  if (/premium|enhanced|aprimorad/i.test(name)) score += 40;
  if (/online/i.test(name)) score += 30;
  if (/google/i.test(name)) score += 20;
  if (FEMALE.test(name)) score += 15;
  if (MALE.test(name)) score -= 15;
  return score;
}

const isPt = (v) => /^pt([-_]|$)/i.test(v.lang || '');
const isPtBr = (v) => /^pt[-_]br$/i.test(v.lang || '');

// Melhor voz pt-BR (ou pt-*) da lista; respeita a escolha salva do aluno.
export function pickVoice(voices, preferredName) {
  const pt = (voices || []).filter(isPt);
  if (!pt.length) return null;
  const saved = preferredName && pt.find(v => v.name === preferredName);
  if (saved) return saved;
  const pool = pt.some(isPtBr) ? pt.filter(isPtBr) : pt;
  return [...pool].sort((a, b) => voiceScore(b) - voiceScore(a))[0];
}

function safeStorage(storage) {
  try { if (storage) return storage; if (typeof localStorage !== 'undefined') return localStorage; } catch { /* privado/bloqueado */ }
  const mem = new Map();
  return { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) };
}

const MUTED_KEY = 'rp_voice_muted';
const VOICE_KEY = 'rp_voice_name';

export function createNarrator({ synth = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance, storage } = {}) {
  const store = safeStorage(storage);
  const read = (k) => { try { return store.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { store.setItem(k, v); } catch { /* sem persistência: segue valendo na sessão */ } };

  const supported = !!synth && !!Utterance;
  let muted = read(MUTED_KEY) === '1';
  let voices = [];
  let voice = null;
  let speaking = 0;           // id da fala atual; cancel() invalida os callbacks antigos
  let current = null;         // referência à fala: o Chrome coleta utterances sem referência e perde o onend
  const listeners = new Set();

  function loadVoices() {
    voices = (synth.getVoices?.() || []).filter(isPt);
    voice = pickVoice(voices, read(VOICE_KEY));
    listeners.forEach(fn => fn());
  }
  if (supported) {
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
  }

  return {
    get supported() { return supported; },
    // Só oferece a voz quando há voz em português instalada
    get available() { return supported && voices.length > 0; },
    get muted() { return muted; },
    get voices() { return voices; },
    get voiceName() { return voice?.name || ''; },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    setMuted(value) {
      muted = !!value;
      write(MUTED_KEY, muted ? '1' : '0');
      if (muted) this.cancel();
      listeners.forEach(fn => fn());   // os outros replays atualizam o ícone
    },
    setVoice(name) {
      write(VOICE_KEY, name);
      voice = pickVoice(voices, name);
      listeners.forEach(fn => fn());
    },

    // Retorna true se começou a falar. onend só dispara se a fala terminou de verdade
    // (nunca por cancel()); onerror recebe o motivo (ex.: 'not-allowed').
    speak(text, { rate = 1, onend, onerror } = {}) {
      if (!this.available || muted) return false;
      const phrase = toSpeech(text);
      if (!phrase) return false;
      this.cancel();
      const id = ++speaking;
      const u = new Utterance(phrase);
      u.lang = voice?.lang || 'pt-BR';
      if (voice) u.voice = voice;
      u.rate = Math.max(0.6, Math.min(1.8, 0.95 * rate));
      u.pitch = 1;
      u.onend = () => { if (id === speaking) { current = null; onend?.(); } };
      u.onerror = (e) => {
        if (id !== speaking || e?.error === 'canceled' || e?.error === 'interrupted') return;
        current = null;
        onerror?.(e?.error || 'error');
      };
      current = u;
      synth.speak(u);
      return true;
    },

    cancel() {
      speaking++;
      if (current) { current.onend = null; current.onerror = null; }
      current = null;
      try { synth?.cancel?.(); } catch { /* nada a cancelar */ }
    },
  };
}

// Um narrador só para a página: vários replays ficam montados ao mesmo tempo
// (3 simulações + treino) e o estado de mudo/voz tem de ser comum a todos.
let shared;
export function getNarrator() {
  shared ||= createNarrator();
  return shared;
}
