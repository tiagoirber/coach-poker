// =============================================================
// curriculum.js (backend) — o servidor decide título, categoria e XP
// de cada dia a partir do mesmo arquivo que o frontend usa. O cliente
// só manda o número do dia.
// =============================================================

import { CURRICULUM, XP_BY_CATEGORY } from '../../frontend/js/curriculum.js';

export { CURRICULUM, XP_BY_CATEGORY };

export const TOTAL_DAYS = CURRICULUM.length;
export const CASH_DAY = 91;

// Heads-Up e Short Deck não cabem na mesa 6-max animada: a simulação sai
// sem replay (mesa estática) e pode ser cacheada assim.
export const NO_REPLAY_DAYS = new Set([86, 87]);

// Inteiro dentro do currículo, ou null. Aceita só number — "3" vira null
// (antes "3" concatenava em currentDay: "3" + 1 = "31").
export function parseDay(value) {
  return Number.isInteger(value) && value >= 1 && value <= TOTAL_DAYS ? value : null;
}

export function getTopic(day) {
  return CURRICULUM.find(t => t.day === day) || null;
}

export const isReviewDay = (topic) => /^Revisão Semana/.test(topic.title);

// Os outros dias da mesma semana — dá conteúdo real às lições de revisão.
export function weekTopics(topic) {
  return CURRICULUM.filter(t => t.week === topic.week && t.day !== topic.day);
}
