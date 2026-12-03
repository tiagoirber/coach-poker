// =============================================================
// lessonBank.js — lê o banco de lições (lessonBank/day_N, montado por
// contentBank.js a partir de content/) e sorteia as variações por aluno.
//
// O que o aluno já viu fica em users/{uid}/lessonStats/day_N.seen
// ({ quiz: ["easy:2", ...], sim: ["hard:0", ...] }): o sorteio evita repetir
// até esgotar as 5 variações daquele nível; aí recomeça.
// =============================================================

import { db } from '../config/firebase.js';
import { statsRef } from './lessonStats.js';
import { BANK_VERSION, LEVELS } from './contentBank.js';

// O conteúdo do banco só muda com um novo seed: cache curto por instância
// evita uma leitura do Firestore a cada carregamento de lição.
const TTL_MS = 10 * 60 * 1000;
const cache = new Map();

export function resetBankCache() {
  cache.clear();
}

// null quando o dia ainda não está no banco (a rota cai na IA durante a transição).
export async function getBank(day) {
  const hit = cache.get(day);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.doc;
  try {
    const snap = await db.collection('lessonBank').doc(`day_${day}`).get();
    const data = snap.exists ? snap.data() : null;
    // Só confia em documentos gravados pelo seed (com a versão do formato)
    if (data?.bankVersion !== BANK_VERSION) return null;
    cache.set(day, { doc: data, at: Date.now() });
    return data;
  } catch (e) {
    console.warn(`[banco] falha ao ler lessonBank/day_${day}:`, e.message);
    return null;
  }
}

// Escolhe uma chave ainda não vista entre `keys`; se todas já foram vistas,
// esquece só essas e recomeça. Devolve a escolha e a lista de vistas atualizada.
export function pickUnseen(keys, seen = [], rand = Math.random) {
  const fresh = keys.filter((k) => !seen.includes(k));
  const pool = fresh.length ? fresh : keys;
  const pick = pool[Math.floor(rand() * pool.length)];
  const base = fresh.length ? seen : seen.filter((k) => !keys.includes(k));
  return { pick, seen: [...base, pick] };
}

const keysOf = (group, level) => (group?.[level] || []).map((_, i) => `${level}:${i}`);
const itemAt = (group, key) => {
  const [level, i] = key.split(':');
  return group[level][Number(i)];
};

async function readSeen(uid, day) {
  try {
    const snap = await statsRef(uid, day).get();
    const seen = snap.exists ? snap.data()?.seen : null;
    return {
      quiz: Array.isArray(seen?.quiz) ? seen.quiz : [],
      sim: Array.isArray(seen?.sim) ? seen.sim : [],
    };
  } catch (e) {
    console.warn('[banco] falha ao ler variações vistas:', e.message);
    return { quiz: [], sim: [] };
  }
}

// Gravar o que foi visto nunca derruba a resposta.
function saveSeen(uid, day, seen) {
  statsRef(uid, day).set({ seen }, { merge: true })
    .catch((e) => console.warn('[banco] falha ao gravar variações vistas:', e.message));
}

// 1 pergunta e 1 simulação por nível, no formato que a lição já usa.
// handSimulations fica null se o dia ainda não tem simulações no banco.
export async function pickLessonExercises(uid, day, bank) {
  const seen = await readSeen(uid, day);
  const quiz = {};
  for (const level of LEVELS) {
    const r = pickUnseen(keysOf(bank.quiz, level), seen.quiz);
    seen.quiz = r.seen;
    quiz[level] = [itemAt(bank.quiz, r.pick)];
  }
  let handSimulations = null;
  if (bank.sims) {
    handSimulations = {};
    for (const level of LEVELS) {
      const r = pickUnseen(keysOf(bank.sims, level), seen.sim);
      seen.sim = r.seen;
      handSimulations[level] = itemAt(bank.sims, r.pick);
    }
  }
  saveSeen(uid, day, seen);
  return { quiz, handSimulations };
}

// Treino: sem level, sorteia entre as 15 simulações do dia (as não vistas primeiro).
export async function pickPracticeSim(uid, day, bank, level = null) {
  const seen = await readSeen(uid, day);
  const keys = level ? keysOf(bank.sims, level) : LEVELS.flatMap((l) => keysOf(bank.sims, l));
  const r = pickUnseen(keys, seen.sim);
  seen.sim = r.seen;
  saveSeen(uid, day, seen);
  const total = LEVELS.reduce((n, l) => n + keysOf(bank.sims, l).length, 0);
  return { sim: itemAt(bank.sims, r.pick), seenCount: new Set(seen.sim).size, total };
}
