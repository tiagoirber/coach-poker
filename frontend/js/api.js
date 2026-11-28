// =============================================================
// api.js — Camada de comunicação com o backend
//
// Centraliza todas as chamadas fetch() em funções nomeadas.
// Vantagens:
//  - Um lugar só para mudar a URL base
//  - Tratamento de erros padronizado
//  - Token de autenticação adicionado automaticamente
// =============================================================

import { API_URL, fbAuth } from './config.js';

// ── apiFetch: wrapper central do fetch ───────────────────────
// Toda chamada à API passa por aqui.
// Adiciona automaticamente o token de autenticação no header.
async function apiFetch(path, options = {}) {
  // Obtém o token atual do usuário logado
  const user  = fbAuth.currentUser;
  const token = user ? await user.getIdToken() : null;

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  // Sempre tenta parsear o JSON da resposta
  const data = await response.json().catch(() => ({}));

  // Se o servidor retornou erro (4xx ou 5xx), lança uma exceção.
  // status e data acompanham o erro para quem precisa distinguir casos (ex.: 409).
  if (!response.ok) {
    const err = new Error(data.error || `Erro ${response.status}`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

// =============================================================
// USUÁRIOS
// =============================================================

export const userApi = {
  // Retorna os dados do usuário logado
  getMe: () => apiFetch('/users/me'),

  // Atualiza nome ou avatar do usuário
  updateMe: (updates) => apiFetch('/users/me', {
    method: 'PUT',
    body:   JSON.stringify(updates),
  }),

  // [Admin] Lista todos os usuários
  listAll: () => apiFetch('/users'),

  // [Admin] Muda o role de um usuário
  changeRole: (uid, role) => apiFetch(`/users/${uid}/role`, {
    method: 'PATCH',
    body:   JSON.stringify({ role }),
  }),

  // [Admin] Remove um usuário
  delete: (uid) => apiFetch(`/users/${uid}`, { method: 'DELETE' }),

  // [Admin] Bloqueia ou desbloqueia um usuário (bloqueio imediato via Firebase Auth)
  setStatus: (uid, disabled) => apiFetch(`/users/${uid}/status`, {
    method: 'PATCH',
    body:   JSON.stringify({ disabled }),
  }),

  // [Admin] Define ou remove o prazo de acesso (ISO string ou null)
  setAccess: (uid, accessExpiresAt) => apiFetch(`/users/${uid}/access`, {
    method: 'PATCH',
    body:   JSON.stringify({ accessExpiresAt }),
  }),
};

// =============================================================
// PROGRESSO
// =============================================================

export const progressApi = {
  // Resumo de progresso do usuário logado
  getMe: () => apiFetch('/progress/me'),

  // Marca uma lição como concluída (categoria, título e XP vêm do servidor)
  complete: (day) => apiFetch('/progress/complete', {
    method: 'POST',
    body:   JSON.stringify({ day }),
  }),

  // Registra acerto/erro: { day, kind: 'quiz'|'sim'|'practice', level?, correct, card? }
  attempt: (payload) => apiFetch('/progress/attempt', {
    method: 'POST',
    body:   JSON.stringify(payload),
  }),

  // Histórico de lições concluídas. Com `day`, retorna só esse dia (1 leitura).
  getHistory: (day) => apiFetch(day ? `/progress/history?day=${day}` : '/progress/history'),

  // Ranking global
  getLeaderboard: () => apiFetch('/progress/leaderboard'),
};

// =============================================================
// CLAUDE IA
// =============================================================

export const claudeApi = {
  // Teoria da lição (fase 1). O servidor tira título/descrição do currículo.
  getLesson: (day) =>
    apiFetch('/claude/lesson', {
      method: 'POST',
      body:   JSON.stringify({ day }),
    }),

  // Quiz e simulações (fase 2). forceNew = gerar exercícios novos (revisita).
  getLessonExercises: (day, forceNew = false) =>
    apiFetch('/claude/lesson-exercises', {
      method: 'POST',
      body:   JSON.stringify({ day, forceNew }),
    }),

  // Avalia a consolidação Feynman
  feynman: (day, explanation, example) =>
    apiFetch('/claude/feynman', {
      method: 'POST',
      body:   JSON.stringify({ day, explanation, example }),
    }),

  // Envia uma mensagem ao coach IA
  chat: (message, context = null) =>
    apiFetch('/claude/chat', {
      method: 'POST',
      body:   JSON.stringify({ message, context }),
    }),

  // Gera UMA mão de prática (Treinamento Infinito) no nível Difícil.
  // mode 'focado' usa o dia atual; 'geral' deixa o servidor sortear entre os
  // dias concluídos (com peso para os de mais erros).
  // Aceita um AbortSignal para cancelar requisições obsoletas
  // (ex: usuário clica FOCADO e GERAL em sequência rápida).
  // level (opcional): gera uma simulação daquele nível — usado pela lição
  // para refazer só a simulação que não veio na fase 2.
  practiceHand: (day, mode = 'focado', signal, level) =>
    apiFetch('/claude/practice-hand', {
      method: 'POST',
      body:   JSON.stringify(mode === 'geral' ? { mode } : { day, level }),
      signal,
    }),
};

// =============================================================
// FLASHCARDS
// =============================================================

export const flashcardApi = {
  // Cards vencidos (all = true → todos, para uma sessão extra)
  list: (all = false) => apiFetch(all ? '/flashcards?all=1' : '/flashcards'),

  review: (id, rating) => apiFetch(`/flashcards/${encodeURIComponent(id)}/review`, {
    method: 'POST',
    body:   JSON.stringify({ rating }),
  }),

  // Migração única do baralho antigo do localStorage
  import: (cards) => apiFetch('/flashcards/import', {
    method: 'POST',
    body:   JSON.stringify({ cards }),
  }),
};
