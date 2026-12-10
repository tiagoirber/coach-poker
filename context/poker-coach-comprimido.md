# Poker Coach 90d
> Comprimido em: 2026-11-28 | Sessão 6: auditoria publicada (PR #6), UX/visual/conteúdo com revisora de fatos (PR #7) e narração por voz no replay (PR #8) — tudo mesclado e no ar

## Objetivo do projeto
Plataforma web de coaching de poker com IA. Currículo de 91 dias (teoria, Feynman avaliado pela IA, quizzes, 3 simulações com replay animado e narração por voz, Treino ∞, flashcards) gerado sob demanda pela API Claude. Projeto solo em `https://poker-coach-ia.web.app`.

## Stack e configurações
- **Frontend**: HTML puro + Tailwind Play CDN 3.4.17 + Firebase compat 9.23 (SRI) + DOMPurify 3.5.0 (SRI); módulos ES em `frontend/js`
- **Backend**: Node 22 + Express (ESM), Cloud Functions v2 `api` (`us-central1`, 256MiB, timeout 120s, `maxInstances: 3`); Hosting reescreve `/api/**` e corta em 60s
- **Banco**: Firestore (Admin SDK). `users/{uid}` + `completedLessons`, `lessonStats`, `flashcards`; `lessons/day_N` (cache global)
- **IA**: `claude-haiku-5-5`, effort low, structured outputs em todo JSON; simulações com `thinking: disabled`; timeout 55s; revisora de fatos (2ª chamada, 10s)
- **Voz**: `speechSynthesis` do navegador (grátis, sem backend)
- **Testes**: Vitest (backend + `frontend/js/**/*.test.js`), 199 testes; lint 0/0; CI roda os dois
- **Deploy**: `npx firebase deploy --only functions,hosting`; repo `tiagoirber/coach-poker`; `gh` instalado em `~/.local/bin`

## Estrutura de arquivos relevante
```
backend/routes/claude.js      → lesson, lesson-exercises, practice-hand, feynman, chat; reviewFacts, generateQuiz (retry), generateSim
backend/utils/pokerFacts.js   → POKER_FACTS_RULES + applyFixes/applyCorrectFixes da revisora
backend/utils/lessonSchema.js → schemas + validadores (inclui FACT_REVIEW_SCHEMA)
backend/utils/replay.js       → checkBetting, recomputePots, decisionMath, optionsProblem, fixCallAmounts
frontend/css/tokens.css       → cores/tipo/toque/foco/movimento (usar var(--...))
frontend/js/speech.js         → toSpeech, pickVoice, getNarrator (mudo/voz no localStorage)
frontend/js/handReplay.js     → replay animado + narração por voz
frontend/js/lesson.js         → lição (teoria em blocos, cartão de situação, atalhos, feedback por acerto)
frontend/js/dashboard.js      → próxima lição em destaque, currículo por semana
```

## Decisões tomadas
- Servidor é a fonte do currículo; cliente manda só `day`. Aritmética de poker é do servidor.
- Cache global `lessons/day_X`: só guarda conteúdo revisado; revisão que falha/estoura/não acha trecho → entrega sem cachear.
- Revisora troca só trechos exatos (`realError`) e corrige o índice da resposta do quiz (`correctFixes`); modelo rápido às vezes inventa erro, por isso os filtros.
- Quiz com nível vazio → tenta de novo uma vez (antes dava 502).
- Visual: refinar a identidade verde+ouro; sem hex novo em `style=""`; texto >= 12px, contraste >= 4,5:1, toque 44px.
- Voz: a fala conduz o ritmo do replay (reserva por temporizador); mudo não para a mão; replay funciona sem voz.
- Teoria em blocos: 1º parágrafo curto = destaque, `Exemplo:` vira cartão (convenção de texto, sem mudar campos do Firestore).

## Regras e restrições
- Golden paths 1-6 não regridem. Não tocar sem avisar: `backend/middleware/auth.js`, `firestore.rules`, `firebase.json`, `package.json`, `.env*`, `firebase-service-account.json`, campos de `lessons/day_X`, `CURRICULUM`, `NO_REPLAY_DAYS`/`CASH_DAY`.
- Sem commit automático fora de pedido; nunca push direto em `main`; sem dependência nova sem perguntar.

## Estado atual
- Produção (functions + hosting) com tudo da sessão 6. Golden paths 31/31 (Chrome headless), Lighthouse mobile 100 em login, dashboard, lição, flashcards, perfil.
- Voz: testada no Chrome do Mac (Luciana); qualidade percebida depende do aparelho e só o usuário avalia.
- Medido: teoria 6-18s na 1ª geração (cache ~1s); fase 2 (quiz + 3 sims) 21-27s.

## Pendências (em ordem de prioridade)
1. Você: testar em produção (login Google, cadastro por e-mail, lição completa, voz no celular); tirar o repo do OneDrive e rotacionar a chave da service account.
2. Logs de produção: `[fatos]`, `[ia] quiz rejeitado`, `[replay] inválido`; `[proxy] req.ips` para ajustar `trust proxy`.
3. CSP Report-Only → enforcing com console limpo; apagar branches mescladas.
4. Futuro: voz neural na nuvem se a do navegador soar robótica; `firebase-admin` 14; build do Tailwind; emulator do Firestore.
