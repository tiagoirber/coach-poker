// =============================================================
// routes/progress.js — Rotas de progresso do aluno
//
// Endpoints:
//   GET  /api/progress/me         → resumo do progresso do usuário logado
//   POST /api/progress/complete   → marca uma lição como concluída e dá XP
//   POST /api/progress/attempt    → registra acerto/erro de quiz, simulação ou treino
//   GET  /api/progress/history    → histórico completo de lições concluídas
//   GET  /api/progress/leaderboard → ranking global (top 10 por XP)
// =============================================================

import { Router } from 'express';
import { db } from '../config/firebase.js';
import { verifyToken, requireActiveAccess } from '../middleware/auth.js';
import { XP_BY_CATEGORY, TOTAL_DAYS, parseDay, getTopic } from '../utils/curriculum.js';
import { LEVELS, statsRef, recordAttempt, summarizeStats } from '../utils/lessonStats.js';
import { upsertQuizCard } from './flashcards.js';

const router = Router();

const DAY_MS    = 24 * 60 * 60 * 1000;
const STREAK_TZ = 'America/Sao_Paulo';

// 'YYYY-MM-DD' no fuso do aluno — base da comparação de streak.
function calendarDay(ms) {
  return new Date(ms).toLocaleDateString('en-CA', { timeZone: STREAK_TZ });
}

// ── GET /api/progress/me ──────────────────────────────────────
// Retorna um resumo do progresso do usuário logado:
// dia atual, XP total, streak, % de conclusão.
router.get('/me', verifyToken, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'Perfil não encontrado.' });
    }

    const data = userDoc.data();

    // Conta quantas lições foram concluídas (sub-coleção)
    const completedSnap = await db
      .collection('users').doc(req.user.uid)
      .collection('completedLessons')
      .count()  // Firestore count() — não carrega os documentos, só conta
      .get();

    const completedCount = completedSnap.data().count;
    const totalLessons   = TOTAL_DAYS;

    // O streak só é recalculado ao concluir; sem conclusão hoje nem ontem ele
    // já está quebrado, mesmo que o documento ainda guarde o valor antigo.
    const lastKey = data.lastLoginAt ? calendarDay(Date.parse(data.lastLoginAt)) : null;
    const alive   = lastKey === calendarDay(Date.now()) || lastKey === calendarDay(Date.now() - DAY_MS);
    // Clampamos o numerador para nunca ultrapassar 100% na barra de progresso
    const percentComplete = Math.round((Math.min(completedCount, totalLessons) / totalLessons) * 100);

    res.json({
      progress: {
        currentDay:      data.currentDay      || 1,
        totalXP:         data.totalXP         || 0,
        streak:          alive ? (data.streak || 0) : 0,
        completedLessons: completedCount,
        totalLessons,
        percentComplete,
        lastLoginAt:     data.lastLoginAt,
      },
    });
  } catch (err) {
    console.error('Erro ao buscar progresso:', err);
    res.status(500).json({ error: 'Erro ao buscar progresso.' });
  }
});

// ── POST /api/progress/complete ───────────────────────────────
// Marca uma lição como concluída. Body: { day }.
// Categoria, título e XP vêm do currículo no servidor (antes vinham do cliente,
// que podia escolher a categoria de 30 XP ou mandar day=1.5 para XP infinito).
// Exige a simulação difícil respondida (golden path #4: a progressão é real).
// Atualiza: XP total, dia atual, streak, histórico.
router.post('/complete', verifyToken, requireActiveAccess, async (req, res) => {
  const day = parseDay(req.body.day);
  if (!day) {
    return res.status(400).json({ error: 'day deve ser um inteiro entre 1 e 91.' });
  }
  const { category, title } = getTopic(day);

  const uid       = req.user.uid;
  const userRef   = db.collection('users').doc(uid);
  const lessonRef = userRef.collection('completedLessons').doc(`day_${day}`);
  const stRef     = statsRef(uid, day);

  try {
    // Transação garante idempotência contra cliques duplos / retries de rede:
    // o read de existing + userSnap e os writes acontecem atomicamente, evitando
    // que duas requisições concorrentes ambas passem pelo `existing.exists` e
    // creditem XP em duplicidade.
    const result = await db.runTransaction(async (tx) => {
      const existing = await tx.get(lessonRef);
      if (existing.exists) {
        const err = new Error('ALREADY_COMPLETED');
        err.completedAt = existing.data().completedAt;
        throw err;
      }

      const userSnap = await tx.get(userRef);
      const userData = userSnap.data() || {};

      const statsSnap = await tx.get(stRef);
      const stats = statsSnap.exists ? statsSnap.data() : {};
      if (!stats.sim?.hard) throw new Error('STEPS_INCOMPLETE');

      // Calcula o novo streak comparando dias-calendário no fuso do aluno
      // (a Cloud Function roda em UTC; "ontem" em UTC não é "ontem" no Brasil).
      // Última conclusão hoje → mantém; ontem → incrementa; antes → reseta para 1.
      // lastLoginAt só é escrito aqui e no registro — na prática é "última conclusão".
      const nowMs        = Date.now();
      const todayKey     = calendarDay(nowMs);
      const yesterdayKey = calendarDay(nowMs - DAY_MS);
      const lastKey      = userData.lastLoginAt ? calendarDay(Date.parse(userData.lastLoginAt)) : null;
      const prevStreak   = userData.streak || 0;
      const newStreak    = lastKey === todayKey     ? Math.max(prevStreak, 1)
                         : lastKey === yesterdayKey ? prevStreak + 1
                         : 1;

      const xpGained = XP_BY_CATEGORY[category];
      const now      = new Date().toISOString();

      tx.set(lessonRef, {
        day,
        category,
        title,
        xpGained,
        completedAt: now,
        results:     summarizeStats(stats),
      });

      tx.update(userRef, {
        totalXP:     (userData.totalXP || 0) + xpGained,
        currentDay:  Math.max((userData.currentDay || 1), day + 1),
        streak:      newStreak,
        lastLoginAt: now,
        updatedAt:   now,
      });

      return { xpGained, newStreak, newTotalXP: (userData.totalXP || 0) + xpGained };
    });

    res.json({
      message: `Lição ${day} concluída! +${result.xpGained} XP`,
      xpGained:   result.xpGained,
      newStreak:  result.newStreak,
      newTotalXP: result.newTotalXP,
    });
  } catch (err) {
    if (err.message === 'STEPS_INCOMPLETE') {
      return res.status(409).json({
        error: 'Responda as simulações antes de concluir a lição.',
        stepsIncomplete: true,
      });
    }
    if (err.message === 'ALREADY_COMPLETED') {
      return res.status(409).json({
        error: 'Esta lição já foi concluída.',
        completedAt: err.completedAt,
      });
    }
    console.error('Erro ao salvar progresso:', err);
    res.status(500).json({ error: 'Erro ao salvar progresso.' });
  }
});

// ── POST /api/progress/attempt ────────────────────────────────
// Registra a resposta do aluno. Body:
//   { day, kind: 'quiz'|'sim', level: 'easy'|'medium'|'hard', correct, card? }
//   { day, kind: 'practice', correct }
// card (só quiz) = { question, answer, explanation } → vira flashcard.
const ATTEMPT_KINDS = ['quiz', 'sim', 'practice'];

router.post('/attempt', verifyToken, requireActiveAccess, async (req, res) => {
  const day = parseDay(req.body.day);
  const { kind, level, correct, card } = req.body;
  if (!day) return res.status(400).json({ error: 'day deve ser um inteiro entre 1 e 91.' });
  if (!ATTEMPT_KINDS.includes(kind)) return res.status(400).json({ error: 'kind inválido.' });
  if (kind !== 'practice' && !LEVELS.includes(level)) return res.status(400).json({ error: 'level inválido.' });
  if (typeof correct !== 'boolean') return res.status(400).json({ error: 'correct deve ser boolean.' });

  const uid = req.user.uid;
  try {
    await recordAttempt(uid, day, { kind, level, correct });
    if (kind === 'quiz' && card && typeof card.question === 'string' && card.question.trim()) {
      await upsertQuizCard(uid, {
        day, level, correct,
        question: card.question, answer: card.answer, explanation: card.explanation,
      });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Erro ao registrar tentativa:', err);
    res.status(500).json({ error: 'Erro ao registrar resposta.' });
  }
});

// ── GET /api/progress/history ─────────────────────────────────
// Retorna o histórico completo de lições concluídas pelo usuário.
// Com ?day=N retorna só esse dia (1 leitura em vez do histórico inteiro).
router.get('/history', verifyToken, requireActiveAccess, async (req, res) => {
  try {
    const completedRef = db.collection('users').doc(req.user.uid).collection('completedLessons');

    if (req.query.day !== undefined) {
      const day = Number(req.query.day);
      if (!Number.isInteger(day) || day < 1 || day > 91) {
        return res.status(400).json({ error: 'day deve ser um inteiro entre 1 e 91.' });
      }
      const doc = await completedRef.doc(`day_${day}`).get();
      const lessons = doc.exists ? [doc.data()] : [];
      return res.json({ lessons, total: lessons.length });
    }

    const snapshot = await completedRef
      .orderBy('completedAt', 'desc')
      .get();

    const lessons = snapshot.docs.map(doc => doc.data());
    res.json({ lessons, total: lessons.length });
  } catch (err) {
    console.error('Erro ao buscar histórico:', err);
    res.status(500).json({ error: 'Erro ao buscar histórico.' });
  }
});

// ── GET /api/progress/leaderboard ────────────────────────────
// Top 10 usuários por XP total — ranking público.
router.get('/leaderboard', verifyToken, async (req, res) => {
  try {
    const snapshot = await db.collection('users')
      .orderBy('totalXP', 'desc')
      .limit(10)
      .get();

    const ranking = snapshot.docs.map((doc, index) => ({
      position: index + 1,
      uid:      doc.id,
      name:     doc.data().name,
      totalXP:  doc.data().totalXP || 0,
      streak:   doc.data().streak  || 0,
    }));

    res.json({ ranking });
  } catch (err) {
    console.error('Erro ao buscar leaderboard:', err);
    res.status(500).json({ error: 'Erro ao buscar ranking.' });
  }
});

export default router;
