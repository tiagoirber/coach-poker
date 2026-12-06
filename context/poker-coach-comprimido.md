# Poker Coach 90d
> Comprimido em: 2026-12-06 | Sessão 8: só decisões, sem código — maquete de iPhone em artifact descartada; sim do Dia 1 (IA) auditada com erros de prosa; reescrita de todas as lições com o Fable registrada como pendência (não agora)

## Objetivo do projeto
Plataforma web de coaching de poker (MTT) com currículo de 91 dias: teoria, Feynman, quiz em 3 níveis, 3 simulações com replay animado, Treino e flashcards. Projeto solo em `https://poker-coach-ia.web.app`. O conteúdo está migrando da API do Claude para um banco pré-escrito.

## Stack e configurações
- **Frontend**: HTML puro + Tailwind CDN 3.4.17 + Firebase compat 9.23 + DOMPurify 3.5.0. App instalável (`manifest.webmanifest`, `icons/`).
- **Backend**: Node 22 + Express (ESM), Cloud Functions v2 `api` (`us-central1`, 256MiB, 120s, `maxInstances: 3`). O Hosting corta em 60s.
- **Banco**: Firestore via Admin SDK, projeto `poker-coach-ia`.
  - `users/{uid}` com as subcoleções `completedLessons`, `lessonStats` (com `seen`) e `flashcards`.
  - `lessons/day_N`: cache antigo da IA.
  - **`lessonBank/day_N`**: o banco pré-escrito.
- **IA**, só nos dias fora do banco: Haiku 5.5 (`effort: low`) em teoria, quiz e Feynman; Sonnet 5.5 nas simulações (`thinking: between_tools`, cache de prompt); secret `CLAUDE_API_KEY`.
- **Testes**: Vitest, 236 testes; lint 0/0; o CI roda lint e testes.

## Estrutura de arquivos relevante
```
content/lessons/day_NN.json  → teoria, keyPoints, tip, feynman{explanation,example,checklist}, quiz{easy,medium,hard}[5]
content/sims/day_NN.json     → (Fase 2) sims{easy,medium,hard}[5], formato cru
backend/utils/contentBank.js → valida e monta o doc do banco (portão: contentBank.test.js)
backend/utils/lessonBank.js  → getBank (cache de 10 min) + sorteio por aluno (pickLessonExercises, pickPracticeSim)
backend/utils/ranges.js      → RFI_RANGES canônicos + opensFrom
backend/utils/handFacts.js   → draws reais do Hero contra o texto
backend/scripts/seedLessonBank.js → node backend/scripts/seedLessonBank.js --days 1-7 [--dry-run]
backend/routes/claude.js     → lesson, lesson-exercises, practice-hand, feynman (banco primeiro; IA na transição)
frontend/js/lesson.js        → Feynman com gabarito e autoavaliação (feynmanModelHtml); chat removido
```

## Decisões tomadas
- **Sem API:** todo o conteúdo é escrito à mão em `content/`, com 5 variações por pergunta e por simulação, gravado por seed e sorteado por aluno, sem repetir até esgotar as 5.
- **Feynman:** gabarito + checklist de autoavaliação, sem nota de IA.
- **Chat:** removido.
- **Treino:** vai sortear entre as 15 simulações do dia; o modo GERAL sorteia entre os dias concluídos.
- **Teoria:** 1 versão fixa por dia.
- **Ordem do trabalho:** perguntas primeiro, simulações depois, API desligada por último.
- **Ranges canônicos:** UTG 17%, HJ 20%, CO 28%, BTN 44%, SB 40%; push/fold a partir de cerca de 15bb.
- **Rotas:** mantêm o formato das respostas; só o `/feynman` mudou (`{feynman}`).
- **Aritmética de poker:** sempre do servidor (pote recalculado, "Conta exata").
- **Sem artifact do app (6 dez):** protótipo com moldura de iPhone descartado e apagado (roda isolado, sem Firebase/API/banco). Ajustes de iPhone se fazem no `frontend/` real, com plan mode.

## Regras e restrições
- Não tocar em `auth.js`, `firestore.rules`, campos de `lessons/` e de progresso, `CURRICULUM`, `NO_REPLAY_DAYS` e `CASH_DAY`.
- `lessonBank` nunca é editado à mão: mude `content/`, rode o teste e depois o seed.
- Conteúdo: MTT, nunca cash (exceto o dia 91); sem frequências de solver inventadas; termos técnicos em inglês; nada de "trinca", "rio", "virada", "verificar", "reta".
- Plan mode para 3+ arquivos ou golden path; parar a cada marco para aprovação; não commitar sem pedido.
- O usuário se preocupa com o consumo de uso: em pausa, só deixar terminar o que está rodando.

## Estado atual
- **No ar:** PRs #10 a #16, functions e hosting publicados; `lessonBank` com os dias 1 a 7 (teoria, Feynman, 5/5/5 perguntas).
- **Dias 1 a 7:** teoria, Feynman e quiz vêm do banco; as simulações ainda vêm do Sonnet.
- **Dias 8 a 91:** tudo pela IA.
- **Plano:** `~/.claude/plans/twinkly-wandering-acorn-of-5e3b7e34-9b87-4bd3-b680-8b139eab9f6d.md`.
- **Repositório:** código em `main`; branch `docs/fim-2026-12-03` só com docs. Untracked antigos que o OneDrive recria: `.github/workflows/deploy.yml`, `.github/workflows/index.html`, `test-api.mjs`, `worker.js`.
- **Sessão 8:** nenhum código alterado; o MCP `claude-artifacts` conecta, o `chrome-devtools` deu timeout.

## Pendências (em ordem de prioridade)
1. **Usuário:** testar o Dia 1 no celular (lição completa, depois reabrir para ver perguntas novas) e aprovar o estilo e 4 pontos de estratégia:
   - check com AK em board 7-6-5;
   - push/fold a partir de cerca de 15bb, conferindo se combina com o dia 22;
   - 3-bet do BB contra o BTN de cerca de 10bb;
   - fold por ICM com Q♣T♦ na bolha.
2. Com o OK no Dia 1: propor plano com a ferramenta Workflow (uma etapa por semana, revisor independente, seed por lote) e **mostrar o custo antes de rodar** (só com pedido explícito "use um workflow"); depois passar os textos por `humanizer`/`avoid-ai-writing` sem tocar em números e termos de poker. Cobre semanas 2 a 13 e dia 91.
3. **Fase 2:** simulações (5 por nível × 91 dias), com piloto na semana 1; Treino sorteando do banco.
4. **Fase 3:** remover a IA e o secret `CLAUDE_API_KEY`, com confirmação do usuário.
5. **Reescrever TODAS as lições com o modelo Fable** (teoria, simulações, perguntas, Feynman; dias 1-7 inclusive). Decisão de 6 dez: NÃO agora, só quando o usuário tiver tempo para acompanhar; não propor execução antes. Motivo: simulação do Dia 1 (IA) com erros de prosa (equity "~30%" vs 25.6% na carta, pote 32.4 vs 34.9bb, "quase 60%", `\n` literal, equity de 88 chutada). Ao retomar: encaixar com o item 2 (Workflow semanas 2-13) e definir o modelo exato.
6. Tirar o repositório do OneDrive, onde já houve conflito renomeando `backend/scripts`, e rotacionar a chave da service account.
6. **Antigas:** CSP enforcing; logs `[proxy] req.ips` e `trust proxy`; apagar branches mescladas.
