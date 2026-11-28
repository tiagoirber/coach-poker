// =============================================================
// routes/flashcards.js — revisão espaçada guardada no Firestore
// (users/{uid}/flashcards/{day}_{nível}), sincronizada entre aparelhos.
//
// Endpoints:
//   GET  /api/flashcards              → cards vencidos (até 20) + contagens
//   GET  /api/flashcards?all=1        → todos os cards (sessão extra, não mexe na agenda)
//   POST /api/flashcards/:id/review   → aplica a nota (again|hard|good|easy)
//   POST /api/flashcards/import       → migração única do baralho do localStorage
//
// Os cards nascem em /api/progress/attempt quando o aluno responde um quiz
// (upsertQuizCard). O texto vem do cliente e só é exibido para o próprio
// aluno, via textContent.
// =============================================================

import { Router } from 'express';
import { db } from '../config/firebase.js';
import { verifyToken } from '../middleware/auth.js';
import { LEVELS } from '../utils/lessonStats.js';
import { getTopic } from '../utils/curriculum.js';

const router = Router();

const MINUTE = 60 * 1000;
const DAY    = 24 * 60 * MINUTE;
const LIMITS = { question: 600, answer: 300, explanation: 1200 };
const MAX_IMPORT = 500;

const cardsRef = (uid) => db.collection('users').doc(uid).collection('flashcards');
const clip = (s, max) => (typeof s === 'string' ? s.slice(0, max) : '');
const validId = (id) => typeof id === 'string' && /^\d{1,2}_\d$/.test(id);

// Mesma regra que rodava no browser (flashcards.js antigo), agora no servidor.
export function scheduleCard(card, rating, now = Date.now()) {
  const c = { ...card };
  const ease = c.easeFactor || 2.5;
  if (rating === 'again') {
    c.interval = 0;
    c.due = now + MINUTE;
    c.status = 'learning';
  } else if (rating === 'hard') {
    c.interval = Math.max(1, c.interval || 0) * 1.2;
    c.due = now + 10 * MINUTE;
    c.easeFactor = Math.max(1.3, ease - 0.15);
    c.status = 'learning';
  } else if (rating === 'good') {
    c.interval = !c.interval ? 1 : Math.round(c.interval * ease);
    c.due = now + c.interval * DAY;
    c.status = c.interval >= 21 ? 'mastered' : 'learning';
  } else if (rating === 'easy') {
    c.interval = !c.interval ? 3 : Math.round(c.interval * ease * 1.3);
    c.due = now + c.interval * DAY;
    c.easeFactor = Math.min(3.5, ease + 0.1);
    c.status = c.interval >= 21 ? 'mastered' : 'learning';
  }
  return c;
}

// Card de um quiz respondido. Id = dia + índice do nível (mesmo formato do
// baralho antigo do localStorage, que tinha 1 pergunta por nível).
// Errou → vence já; acertou → amanhã. Errar um card existente o traz de volta.
export async function upsertQuizCard(uid, { day, level, correct, question, answer, explanation }) {
  const topic = getTopic(day);
  const id = `${day}_${LEVELS.indexOf(level)}`;
  const ref = cardsRef(uid).doc(id);
  const now = Date.now();
  const content = {
    day,
    category:    topic.category,
    topic:       topic.title,
    question:    clip(question, LIMITS.question),
    answer:      clip(answer, LIMITS.answer),
    explanation: clip(explanation, LIMITS.explanation),
    updatedAt:   now,
  };
  const snap = await ref.get();
  if (!snap.exists) {
    await ref.set({ ...content, interval: 0, easeFactor: 2.5, status: 'new', due: correct ? now + DAY : now });
  } else if (!correct) {
    await ref.set({ ...content, interval: 0, status: 'learning', due: now }, { merge: true });
  } else {
    await ref.set(content, { merge: true });
  }
}

const toCard = (doc) => ({ id: doc.id, ...doc.data() });

router.get('/', verifyToken, async (req, res) => {
  try {
    const snap = await cardsRef(req.user.uid).limit(2000).get();
    const cards = snap.docs.map(toCard);
    const now = Date.now();
    const stats = {
      total:    cards.length,
      new:      cards.filter(c => c.status === 'new').length,
      learning: cards.filter(c => c.status === 'learning').length,
      mastered: cards.filter(c => c.status === 'mastered').length,
    };
    const session = req.query.all === '1'
      ? [...cards].sort((a, b) => a.due - b.due)
      : cards.filter(c => c.due <= now).sort((a, b) => a.due - b.due).slice(0, 20);
    res.json({ cards: session, stats });
  } catch (err) {
    console.error('Erro ao listar flashcards:', err);
    res.status(500).json({ error: 'Erro ao carregar flashcards.' });
  }
});

router.post('/import', verifyToken, async (req, res) => {
  const incoming = Array.isArray(req.body.cards) ? req.body.cards.slice(0, MAX_IMPORT) : null;
  if (!incoming) return res.status(400).json({ error: 'cards deve ser uma lista.' });

  try {
    const existing = new Set((await cardsRef(req.user.uid).select().get()).docs.map(d => d.id));
    const batch = db.batch();
    let imported = 0;
    for (const c of incoming) {
      if (!validId(c?.id) || existing.has(c.id)) continue;
      const topic = getTopic(Number(c.id.split('_')[0]));
      if (!topic) continue;
      batch.set(cardsRef(req.user.uid).doc(c.id), {
        day:         topic.day,
        category:    topic.category,
        topic:       topic.title,
        question:    clip(c.question, LIMITS.question),
        answer:      clip(c.answer, LIMITS.answer),
        explanation: clip(c.explanation, LIMITS.explanation),
        interval:    Number.isFinite(c.interval) ? c.interval : 0,
        easeFactor:  Number.isFinite(c.easeFactor) ? c.easeFactor : 2.5,
        status:      ['new', 'learning', 'mastered'].includes(c.status) ? c.status : 'new',
        due:         Number.isFinite(c.due) ? c.due : Date.now(),
        updatedAt:   Date.now(),
      });
      existing.add(c.id);
      imported++;
    }
    if (imported > 0) await batch.commit();
    res.json({ imported });
  } catch (err) {
    console.error('Erro ao importar flashcards:', err);
    res.status(500).json({ error: 'Erro ao importar flashcards.' });
  }
});

router.post('/:id/review', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { rating } = req.body;
  if (!validId(id)) return res.status(400).json({ error: 'id inválido.' });
  if (!['again', 'hard', 'good', 'easy'].includes(rating)) {
    return res.status(400).json({ error: 'rating deve ser again, hard, good ou easy.' });
  }

  try {
    const ref = cardsRef(req.user.uid).doc(id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Card não encontrado.' });
    const next = scheduleCard(snap.data(), rating);
    const update = { interval: next.interval, due: next.due, easeFactor: next.easeFactor ?? 2.5, status: next.status, updatedAt: Date.now() };
    await ref.set(update, { merge: true });
    res.json({ card: { id, ...snap.data(), ...update } });
  } catch (err) {
    console.error('Erro ao revisar flashcard:', err);
    res.status(500).json({ error: 'Erro ao salvar revisão.' });
  }
});

export default router;
