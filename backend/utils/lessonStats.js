// =============================================================
// lessonStats.js — acertos e erros do aluno por lição
// (users/{uid}/lessonStats/day_N). Alimenta:
//  - /progress/complete (exige a simulação difícil respondida e grava o resumo)
//  - o modo GERAL do Treino ∞ (sorteia com peso para dias com mais erros)
// =============================================================

import { db } from '../config/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

export const LEVELS = ['easy', 'medium', 'hard'];

export const statsRef = (uid, day) =>
  db.collection('users').doc(uid).collection('lessonStats').doc(`day_${day}`);

// Vale a PRIMEIRA resposta de cada nível: refazer o quiz não apaga o erro.
export async function recordAttempt(uid, day, { kind, level, correct }) {
  const ref = statsRef(uid, day);
  const now = new Date().toISOString();
  if (kind === 'practice') {
    await ref.set({
      practice: { total: FieldValue.increment(1), right: FieldValue.increment(correct ? 1 : 0) },
      updatedAt: now,
    }, { merge: true });
    return;
  }
  const snap = await ref.get();
  if (snap.exists && snap.data()?.[kind]?.[level]) return;
  await ref.set({ [kind]: { [level]: { correct, at: now } }, updatedAt: now }, { merge: true });
}

export async function recordFeynman(uid, day, { score, verdict }) {
  const now = new Date().toISOString();
  await statsRef(uid, day).set({ feynman: { score, verdict, at: now }, updatedAt: now }, { merge: true });
}

export function summarizeStats(s = {}) {
  const pick = (group) => Object.fromEntries(
    LEVELS.filter(l => s[group]?.[l]).map(l => [l, s[group][l].correct === true])
  );
  return {
    quiz:         pick('quiz'),
    sim:          pick('sim'),
    practice:     { right: s.practice?.right || 0, total: s.practice?.total || 0 },
    feynmanScore: s.feynman?.score ?? null,
  };
}

export function errorRate(s = {}) {
  let answered = 0;
  let wrong = 0;
  for (const group of ['quiz', 'sim']) {
    for (const level of LEVELS) {
      if (!s[group]?.[level]) continue;
      answered++;
      if (!s[group][level].correct) wrong++;
    }
  }
  const total = s.practice?.total || 0;
  answered += total;
  wrong += total - (s.practice?.right || 0);
  return answered ? wrong / answered : 0;
}

// Dia concluído sorteado com peso 1 + 3×(taxa de erro). null se nada concluído.
export async function pickReviewDay(uid, random = Math.random) {
  const userRef = db.collection('users').doc(uid);
  const [done, stats] = await Promise.all([
    userRef.collection('completedLessons').get(),
    userRef.collection('lessonStats').get(),
  ]);
  const days = done.docs.map(d => d.data().day).filter(Number.isInteger);
  if (!days.length) return null;

  const byId = new Map(stats.docs.map(d => [d.id, d.data()]));
  const weights = days.map(day => 1 + 3 * errorRate(byId.get(`day_${day}`)));
  let r = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < days.length; i++) {
    r -= weights[i];
    if (r <= 0) return days[i];
  }
  return days[days.length - 1];
}
