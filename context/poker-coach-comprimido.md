# Poker Coach 90d
> Comprimido em: 2026-11-28 | Sessão 6: UX, visual e conteúdo (tokens, cartão de decisão, teoria em blocos, dashboard, revisora de fatos) publicada; golden paths 31/31; Lighthouse mobile 100

## Objetivo do projeto
Plataforma web de coaching de poker com IA. Currículo de 91 dias (teoria, Feynman avaliado pela IA, quizzes, 3 simulações com replay animado, Treino ∞, flashcards) gerado sob demanda pela API Claude. Projeto solo em `https://poker-coach-ia.web.app`.

## Stack e configurações
- **Frontend**: HTML puro + Tailwind Play CDN 3.4.17 + Firebase compat 9.23 (app/auth, com SRI) + DOMPurify 3.5.0 (SRI)
- **Backend**: Node 22 + Express (ESM), Cloud Functions v2 `api` (`us-central1`, 256MiB, timeout 120s, `maxInstances: 3`); Hosting reescreve `/api/**` e corta em 60s
- **Banco**: Firestore via Admin SDK. `users/{uid}` + subcoleções `completedLessons`, `lessonStats`, `flashcards`; `lessons/day_N` (cache global)
- **IA**: `claude-haiku-5-5`, `effort: 'low'`, structured outputs (`output_config.format` json_schema) em todo JSON; simulações com `thinking: disabled`; timeout 55s
- **Testes**: Vitest + supertest, 155 testes. Lint 0/0. CI roda lint + testes

## Estrutura relevante
```
backend/
  middleware/auth.js      → verifyIdToken(token, true), requireAdmin, requireActiveAccess
  routes/claude.js        → lesson, lesson-exercises (4 chamadas paralelas), practice-hand ({day,level}|{mode:'geral'}), feynman, chat
  routes/progress.js      → me (streak decai na leitura), complete ({day}; exige sim.hard), attempt, history, leaderboard
  routes/users.js         → /me cria perfil (prazo 7 dias), admin revoga sessão ao bloquear/trocar role/prazo
  routes/flashcards.js    → list, review (agenda no servidor), import (migração do localStorage)
  utils/curriculum.js     → parseDay, getTopic, NO_REPLAY_DAYS {86,87}, CASH_DAY 91
  utils/lessonSchema.js   → schemas + validadores; seatsToArray; normalizeAnalysis (valueReasoning → ev)
  utils/lessonStats.js    → recordAttempt, summarizeStats, pickReviewDay
  utils/replay.js         → validateReplay + checkBetting (legalidade) + recomputePots + decisionMath + optionsProblem
  utils/pokerLanguage.js  → POKER_VOCAB_RULES (regra única) + normalize/validate
frontend/js/curriculum.js → CURRICULUM + XP_BY_CATEGORY (dados puros, lidos pelo backend)
```

## Decisões tomadas
- Cliente manda só `day`; título/categoria/XP vêm do currículo no servidor.
- Teoria sempre do cache global; exercícios novos (forceNew) a partir da 2ª visita do navegador.
- Exercícios só vão ao cache com as 3 simulações válidas e com replay (exceto dias 86/87).
- Aritmética de poker é do servidor: pote recalculado (com `table.ante`), stack do Hero e "Conta exata" prefixada em `analysis.ev`.
- Replay rejeitado se ilegal (bet após check-check, check enfrentando aposta, call com valor errado, board errado); opções conferidas contra a decisão; 1 nova tentativa se houver tempo.
- Sem conteúdo de fallback: sem saldo na Anthropic → 503.
- Conta nova: 7 dias de acesso; admin estende.
- Vocabulário: substantivos técnicos em inglês, verbos em português liberados; set ≠ trips.

## Medições ao vivo (sessão 5)
- Teoria 5-10s; fase 2 15-23s; Treino ∞ 12-23s. Última rodada: 6/6 simulações com replay legal.
- Com raciocínio ligado as simulações passavam de 55s (por isso `noThinking`).

## Pendências (em ordem)
1. Revisar o diff, commitar, PR. Tirar o repo do OneDrive e rotacionar a chave da service account.
2. Testar no browser os golden paths (login Google/email, lição completa, revisita, flashcards, admin, console sem CSP).
3. Deploy; rodar `DELETE /api/users/lessons/cache` uma vez.
4. Logs: `[replay] inválido`, `[ia] opções rejeitadas`, `[ia] nova tentativa`; `[proxy] req.ips` → ajustar `trust proxy`.
5. CSP Report-Only → enforcing com console limpo.
6. Futuro: `firebase-admin` 14 (7 moderadas restantes), build do Tailwind, emulator do Firestore.

## Sessão 6 (resumo)
- `css/tokens.css` único; cartão de situação na decisão; replay com mesa limitada e ticks viram barra no toque; teoria em blocos (`Exemplo:` vira cartão); dashboard com "próxima lição" e semanas em `<details>`; feedback por acerto, atalhos 1-6/Enter.
- `reviewFacts` (claude.js) + `pokerFacts.js`: trechos exatos a trocar (`realError`) e `correctFixes` no quiz; sem revisão → entrega e não cacheia. Teoria 6-18s na 1ª geração.
- Conserto: quiz com nível vazio agora tenta de novo; teoria tinha ficado sem botão para o Feynman desde o #3.
- Pendências: testar em produção, tirar o repo do OneDrive + rotacionar chave, olhar logs `[fatos]`, CSP enforcing, limpar branches.

## Narração por voz (pós-sessão 6)
- `frontend/js/speech.js` (voz do navegador, grátis): `toSpeech` converte cartas/valores/posições para fala; `pickVoice` ranqueia vozes pt-BR; `getNarrator` compartilhado (mudo/voz no localStorage `rp_voice_muted`/`rp_voice_name`).
- `handReplay.js`: a fala conduz o ritmo; reserva por temporizador; 🔊/🔇 e tecla M; cala ao sair da etapa. 199 testes, E2E 31/31, Lighthouse da lição 100.
- Qualidade depende do aparelho (Mac: Luciana; Edge: vozes Natural; Chrome: Google). Troca futura por voz neural = trocar `speak()`.
