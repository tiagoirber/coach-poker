import { describe, it, expect, vi } from 'vitest';
import { toSpeech, pickVoice, createNarrator } from './speech.js';

describe('toSpeech', () => {
  it('lê cartas por extenso, em sequência', () => {
    expect(toSpeech('Você recebe A♠Q♥ no BTN.')).toBe('Você recebe Ás de espadas, Dama de copas no botão.');
    expect(toSpeech('Flop A♥8♣3♦: board seco.')).toBe('Flop Ás de copas, 8 de paus, 3 de ouros: board seco.');
    expect(toSpeech('T♠ e 10♦')).toBe('Dez de espadas e Dez de ouros');
  });

  it('valores em big blinds: vírgula decimal e singular/plural', () => {
    expect(toSpeech('SB posta 0.5bb.')).toBe('small blind posta 0,5 big blind.');
    expect(toSpeech('CO abre para 2.5bb')).toBe('cutoff abre para 2,5 big blinds');
    expect(toSpeech('Aposta de 1bb')).toBe('Aposta de 1 big blind');
    expect(toSpeech('pote de 12 BB')).toBe('pote de 12 big blinds');
  });

  it('BB sozinho é a posição, não valor', () => {
    expect(toSpeech('BB dá check.')).toBe('big blind dá check.');
  });

  it('posições e siglas', () => {
    expect(toSpeech('UTG desiste, HJ e CO também.')).toBe('under the gun desiste, hijack e cutoff também.');
    expect(toSpeech('Call +EV contra o 3-bet com GTO')).toBe('Call mais E V contra o três bet com G T O');
    expect(toSpeech('c-bet e all-in')).toBe('cê bet e all in');
  });

  it('porcentagem e decimais com ponto; milhar fica', () => {
    expect(toSpeech('precisa de 21.2% de equity')).toBe('precisa de 21,2 por cento de equity');
    expect(toSpeech('stack de 1.000 fichas')).toBe('stack de 1.000 fichas');
  });

  it('tira emojis e troca travessão/parênteses por pausa', () => {
    expect(toSpeech('Boa jogada 🎯 — veja (agora) isso')).toBe('Boa jogada, veja, agora, isso');
  });

  it('texto vazio ou nulo vira string vazia', () => {
    expect(toSpeech('')).toBe('');
    expect(toSpeech(null)).toBe('');
  });
});

const v = (name, lang = 'pt-BR') => ({ name, lang });

describe('pickVoice', () => {
  it('prefere voz Natural/Online feminina a voz comum', () => {
    const list = [v('Google português do Brasil'), v('Microsoft Antonio Online (Natural) - Portuguese (Brazil)'), v('Microsoft Francisca Online (Natural) - Portuguese (Brazil)')];
    expect(pickVoice(list).name).toMatch(/Francisca/);
  });

  it('Premium/Enhanced vence voz comum; Google vence desconhecida', () => {
    expect(pickVoice([v('Luciana'), v('Luciana (Premium)')]).name).toBe('Luciana (Premium)');
    expect(pickVoice([v('Voz X'), v('Google português do Brasil')]).name).toBe('Google português do Brasil');
  });

  it('prefere pt-BR; cai para pt-PT só se não houver pt-BR', () => {
    expect(pickVoice([v('Joana', 'pt-PT'), v('Voz B', 'pt-BR')]).name).toBe('Voz B');
    expect(pickVoice([v('Joana', 'pt-PT')]).name).toBe('Joana');
  });

  it('aceita lang com underscore (Android) e ignora outros idiomas', () => {
    expect(pickVoice([v('Daniel', 'en-US'), v('Maria', 'pt_BR')]).name).toBe('Maria');
    expect(pickVoice([v('Daniel', 'en-US')])).toBeNull();
    expect(pickVoice([])).toBeNull();
  });

  it('respeita a voz salva pelo aluno', () => {
    const list = [v('Microsoft Francisca Online (Natural)'), v('Voz B')];
    expect(pickVoice(list, 'Voz B').name).toBe('Voz B');
    expect(pickVoice(list, 'não existe').name).toMatch(/Francisca/);
  });
});

function fakeSynth(voices) {
  const spoken = [];
  return {
    spoken,
    getVoices: () => voices,
    addEventListener: vi.fn(),
    speak: vi.fn((u) => spoken.push(u)),
    cancel: vi.fn(),
  };
}
class FakeUtterance { constructor(text) { this.text = text; } }
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, x) => m.set(k, x) }; };

describe('createNarrator', () => {
  it('sem speechSynthesis: não suportado e speak devolve false', () => {
    const n = createNarrator({ synth: undefined, Utterance: undefined, storage: memory() });
    expect(n.supported).toBe(false);
    expect(n.available).toBe(false);
    expect(n.speak('oi')).toBe(false);
  });

  it('sem voz em português: não disponível (botão de voz some)', () => {
    const n = createNarrator({ synth: fakeSynth([v('Daniel', 'en-US')]), Utterance: FakeUtterance, storage: memory() });
    expect(n.supported).toBe(true);
    expect(n.available).toBe(false);
    expect(n.speak('oi')).toBe(false);
  });

  it('fala o texto convertido com a melhor voz e a velocidade pedida', () => {
    const synth = fakeSynth([v('Voz B'), v('Microsoft Francisca Online (Natural)')]);
    const n = createNarrator({ synth, Utterance: FakeUtterance, storage: memory() });
    expect(n.speak('SB posta 0.5bb.', { rate: 2 })).toBe(true);
    const u = synth.spoken[0];
    expect(u.text).toBe('small blind posta 0,5 big blind.');
    expect(u.voice.name).toMatch(/Francisca/);
    expect(u.rate).toBeCloseTo(1.8); // 0,95 × 2 limitado a 1,8
    expect(u.lang).toBe('pt-BR');
  });

  it('onend dispara quando a fala termina, mas não depois de cancel()', () => {
    const synth = fakeSynth([v('Voz B')]);
    const n = createNarrator({ synth, Utterance: FakeUtterance, storage: memory() });
    const onend = vi.fn();
    n.speak('um', { onend });
    n.cancel();
    synth.spoken[0].onend?.();
    expect(onend).not.toHaveBeenCalled();

    n.speak('dois', { onend });
    synth.spoken[1].onend();
    expect(onend).toHaveBeenCalledTimes(1);
  });

  it('uma fala nova invalida o onend da anterior', () => {
    const synth = fakeSynth([v('Voz B')]);
    const n = createNarrator({ synth, Utterance: FakeUtterance, storage: memory() });
    const first = vi.fn();
    n.speak('um', { onend: first });
    n.speak('dois');
    synth.spoken[0].onend?.();
    expect(first).not.toHaveBeenCalled();
  });

  it('onerror recebe o motivo (ex.: not-allowed) e ignora cancelamentos', () => {
    const synth = fakeSynth([v('Voz B')]);
    const n = createNarrator({ synth, Utterance: FakeUtterance, storage: memory() });
    const onerror = vi.fn();
    n.speak('um', { onerror });
    synth.spoken[0].onerror({ error: 'canceled' });
    expect(onerror).not.toHaveBeenCalled();
    synth.spoken[0].onerror({ error: 'not-allowed' });
    expect(onerror).toHaveBeenCalledWith('not-allowed');
  });

  it('mudo: não fala, corta a fala em andamento e fica salvo', () => {
    const synth = fakeSynth([v('Voz B')]);
    const storage = memory();
    const n = createNarrator({ synth, Utterance: FakeUtterance, storage });
    n.speak('um');
    n.setMuted(true);
    expect(synth.cancel).toHaveBeenCalled();
    expect(n.speak('dois')).toBe(false);
    expect(createNarrator({ synth, Utterance: FakeUtterance, storage }).muted).toBe(true);
    n.setMuted(false);
    expect(n.speak('três')).toBe(true);
  });

  it('avisa os ouvintes quando o mudo muda (ícone dos outros replays)', () => {
    const n = createNarrator({ synth: fakeSynth([v('Voz B')]), Utterance: FakeUtterance, storage: memory() });
    const fn = vi.fn();
    n.onChange(fn);
    n.setMuted(true);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('lembra a voz escolhida', () => {
    const synth = fakeSynth([v('Voz A'), v('Voz B')]);
    const storage = memory();
    const n = createNarrator({ synth, Utterance: FakeUtterance, storage });
    n.setVoice('Voz B');
    expect(createNarrator({ synth, Utterance: FakeUtterance, storage }).voiceName).toBe('Voz B');
  });
});
