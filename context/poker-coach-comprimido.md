# Poker Coach 90d
> Comprimido em: 2026-12-08 | Sessão 9: estudo de GTO + mapa dos 91 dias; piloto da semana 1 (105 simulações com Opus, lições 2-7 corrigidas) gravado em produção; regra de push/fold corrigida para ~10bb e deploy feito; PR #18 aberto

## Objetivo do projeto
Plataforma web de coaching de poker (MTT) com currículo de 91 dias: teoria, Feynman, quiz em 3 níveis, 3 simulações com replay animado, Treino e flashcards. Projeto solo em `https://poker-coach-ia.web.app`. O conteúdo está migrando da API do Claude para um banco pré-escrito.

## Stack e configurações
- **Frontend**: HTML puro + Tailwind CDN 3.4.17 + Firebase compat 9.23 + DOMPurify 3.5.0. App instalável.
- **Backend**: Node 22 + Express (ESM), Cloud Functions v2 `api` (`us-central1`, 256MiB, 120s, `maxInstances: 3`). O Hosting corta em 60s.
- **Banco**: Firestore via Admin SDK, projeto `poker-coach-ia`.
  - `users/{uid}` com `completedLessons`, `lessonStats` (com `seen`) e `flashcards`.
  - `lessons/day_N`: cache antigo da IA.
  - **`lessonBank/day_N`**: o banco pré-escrito (dias 1-7 completos).
- **IA**, só nos dias fora do banco (8-91): Haiku 5.5 em teoria, quiz e Feynman; Sonnet 5.5 nas simulações; secret `CLAUDE_API_KEY`.
- **Testes**: Vitest, 236 testes; lint 0/0; o CI roda lint e testes.

## Estrutura de arquivos relevante
```
content/lessons/day_NN.json  → teoria, keyPoints, tip, feynman, quiz{easy,medium,hard}[5]
content/sims/day_NN.json     → sims{easy,medium,hard}[5], formato cru (dias 1-7 prontos)
content/mapa-gto.json        → especificação GTO dos 91 dias (o que cada lição ensina); legível em docs/mapa-gto-91-dias.md
docs/reports/Teoria GTO para torneios de poker.md → estudo de GTO, base de todo o conteúdo (fontes em docs/research_notes/)
backend/utils/contentBank.js → valida e monta o doc do banco (portão: contentBank.test.js)
backend/utils/lessonBank.js  → getBank (cache 10 min) + sorteio por aluno
backend/utils/ranges.js      → RFI_RANGES canônicos + opensFrom
backend/scripts/seedLessonBank.js → node backend/scripts/seedLessonBank.js --days 1-7 [--dry-run]
backend/routes/claude.js     → rotas (banco primeiro; IA na transição); GTO_RULES na linha 321
```
Ferramentas do piloto, **só no scratchpad da sessão** (somem num reboot): `/private/tmp/claude-501/s/707945909485/scratchpad/piloto/` com `validar.mjs` (validador por dia + "Conta exata"), `equity.mjs` (Monte Carlo), `BRIEF.md` (instruções do escritor), `REVISAO.md` (instruções do revisor), `exemplo-simulacao.json`.

## Decisões tomadas
- **Sem API:** todo o conteúdo é escrito à mão em `content/`, com 5 variações por pergunta e por simulação, gravado por seed e sorteado por aluno.
- **Base GTO:** o estudo em `docs/reports/` e o mapa `content/mapa-gto.json` orientam todas as lições.
- **Push/fold só até ~10bb**; entre 10 e 20bb, mistura de min-raise, shove e limps. Corrigido nas lições, na regra da IA e nas descrições dos dias 22 e 72.
- **Ranges de abertura** (17/20/28/44/40%) ficam como base conservadora, próxima do cash 100bb; em MTT com ante se abre mais.
- **Método da semana 1:**
  - um escritor (Opus) por dia, toda equity calculada, números de pote iguais à "Conta exata";
  - resposta certa claramente melhor (spot misto não vira pergunta de resposta única);
  - revisor independente por par de dias, depois seed.
- **Modelo:** Opus. A reescrita com o Fable foi substituída pelo método da semana 1.
- **Feynman** = gabarito + autoavaliação. **Treino** sorteia entre as 15 simulações do dia. **Chat** removido.
- **Aritmética de poker** sempre do servidor (pote recalculado, "Conta exata").

## Regras e restrições
- Não tocar em `auth.js`, `firestore.rules`, campos de `lessons/` e de progresso, ordem e números do `CURRICULUM`, `NO_REPLAY_DAYS` e `CASH_DAY`.
- `lessonBank` nunca é editado à mão: mude `content/`, rode o teste e depois o seed.
- Conteúdo:
  - MTT, nunca cash (exceto o dia 91);
  - sem frequências de solver inventadas;
  - termos técnicos em inglês;
  - proibidos "trinca", "rio", "virada", "verificar", "reta", "tábua";
  - nas simulações, citar a ação, nunca a letra (na tela as opções não têm letra).
- Plan mode para 3+ arquivos ou golden path; parar a cada marco; não commitar sem pedido.
- O usuário se importa com o consumo. Rodar 7 agentes em paralelo bateu no limite de 5 horas: usar lotes menores e mostrar o custo antes.

## Estado atual
- **No ar:**
  - `lessonBank` com os dias 1-7 completos (teoria, Feynman, 105 perguntas, 105 simulações);
  - functions e hosting publicados **a partir da branch** `feat/piloto-semana1-gto`, com a regra de ~10bb e as descrições novas dos dias 22 e 72.
- **PR #18** aberto (CI passou), não mesclado: a `main` só fica igual à produção depois do merge.
- **Dias 8-91:** tudo pela IA.
- **Custo do piloto:** ~3,3 milhões de tokens de subagentes, sendo ~330 mil por escritor de um dia e ~250 mil por revisor de 2 dias.
- **Untracked que o OneDrive recria** (não commitar): `.github/workflows/deploy.yml`, `.github/workflows/index.html`, `test-api.mjs`, `worker.js`.

## Pendências (em ordem de prioridade)
1. **Usuário:** testar a semana 1 no celular (lição completa, reabrir para ver outras mãos, Treino), aprovar e mesclar o PR #18.
2. **Com a aprovação (só depois):** refazer as semanas 2-13 e o dia 91 nos moldes da semana 1 (teoria, Feynman, quiz e 15 simulações por dia).
   - Antes de rodar, mostrar o custo e propor o ritmo; Workflow só com pedido explícito.
   - No brief, incluir as lições do piloto:
     - o BB defende ~80% contra o BTN com ante;
     - replay com 6+ passos, então first in pré-flop só cabe no BTN e no SB;
     - citar a ação, não a letra;
     - o revisor é indispensável.
   - Depois, passar os textos por `humanizer`/`avoid-ai-writing`.
3. **Pergunta em aberto ao usuário:** copiar as ferramentas do piloto (validador, calculadora, briefs) para o projeto, por exemplo `content/tools/`, antes que o scratchpad seja apagado.
4. **Fase 3:** remover a IA e o secret `CLAUDE_API_KEY`, com confirmação do usuário.
5. Tirar o repositório do OneDrive e rotacionar a chave da service account.
6. **Antigas:** CSP enforcing; logs `[proxy] req.ips` e `trust proxy`; apagar branches mescladas.
