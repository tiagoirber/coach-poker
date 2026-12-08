# Poker Coach 90d — Instruções para Claude Code

## Modelos (opusplan)

Configurado via `.claude/settings.local.json`. Troca automática:

| Modo | Modelo |
|------|--------|
| Plan mode (`/plan` ou Shift+Tab 2×) | Claude Opus 4.7 (`claude-opus-4-7`) |
| Padrão (implementação) | Claude Sonnet 4.6 (`claude-sonnet-4-6`) |

```bash
/model        # ver qual está ativo agora
/model opus   # forçar Opus (arquitetura, debug complexo)
/model sonnet # forçar Sonnet
```

---

## 1. Visão geral

Plataforma web de coaching de poker para um currículo estruturado de 90 dias. O usuário estuda teoria, faz consolidação Feynman, responde quizzes progressivos e pratica simulações de mãos. O conteúdo está migrando da geração sob demanda pela API do Claude (Anthropic) para um **banco de lições pré-escrito** (`content/` → Firestore `lessonBank`), sem API — ver §12. Projeto solo em desenvolvimento ativo, deployado publicamente em `https://poker-coach-ia.web.app` (sem usuários reais além do autor por enquanto).

## 2. Stack e comandos exatos

**Stack:**
- Frontend: HTML puro + Tailwind CSS (CDN) + Firebase Client SDK (compat v9)
- Backend: Node.js 22 + Express, servido via Firebase Cloud Functions v2 (timeout 120s)
- Banco: Firestore (sem ORM — SDK direto)
- Conteúdo: **banco de lições** escrito à mão em `content/` (5 variações por pergunta/simulação), validado por `backend/utils/contentBank.js` e gravado em `lessonBank/day_N`; as rotas servem do banco quando o dia existe.
- IA (só para os dias que ainda não estão no banco — transição): `claude-haiku-5-5` (`effort: 'low'`) para teoria, quiz e Feynman; **simulações no `claude-sonnet-5-5`** (`thinking: between_tools`, cache de prompt no bloco estável do system). Um único `callClaude` em `backend/routes/claude.js`, structured outputs em todo JSON, **revisora de fatos** (`reviewFacts`) na teoria e no quiz e checagem de draws contra as cartas reais (`handFacts.js`). Chat removido.
- Hosting: Firebase Hosting → `https://poker-coach-ia.web.app`
- Secrets: Firebase Secret Manager (`CLAUDE_API_KEY`)

**Comandos:**
```bash
# Dev local (Express na porta 3001)
npm run dev                                    # node --watch backend/server.js

# Deploy
npx firebase deploy --only hosting             # só frontend (mais rápido)
npx firebase deploy --only functions           # só backend (Cloud Function)
npx firebase deploy --only functions,hosting   # tudo

# Banco de lições: valida content/ e grava em lessonBank (Firestore de PRODUÇÃO)
node backend/scripts/seedLessonBank.js --days 1-7 --dry-run   # só valida
node backend/scripts/seedLessonBank.js --days 1-7             # grava

npm test                                       # Vitest — backend/**/*.test.js (inclui todo content/)
npm run lint                                   # ESLint flat config v9
# Typecheck: não há (JavaScript puro, sem TypeScript)
```

## 3. Estrutura de pastas

```
.claude/                  → settings e permissions do Claude Code
backend/
  app.js                  → Express app (montagem de rotas)
  server.js               → entry point local (dev)
  config/firebase.js      → Firebase Admin SDK
  middleware/auth.js      → verificação de token Firebase com checkRevoked (NÃO TOCAR)
  routes/
    claude.js             → /api/claude/lesson, /lesson-exercises, /practice-hand, /feynman (banco primeiro, IA na transição)
    progress.js           → me, complete, attempt, history (?day=N), leaderboard
    users.js              → perfil (/me cria na 1ª vez), CRUD admin, roles, bloqueio, prazo
    flashcards.js         → revisão espaçada no Firestore (list, review, import)
  utils/
    curriculum.js         → parseDay/getTopic sobre frontend/js/curriculum.js (servidor é a fonte)
    lessonSchema.js       → JSON Schemas da IA + validadores (correct no range etc.)
    lessonStats.js        → acertos/erros por lição, pickReviewDay (modo GERAL)
    replay.js             → validateReplay + applyReplay + recomputePots (pote recalculado, ante)
    pokerLanguage.js      → POKER_VOCAB_RULES (regra única) + normalização/validação
    pokerFacts.js         → POKER_FACTS_RULES (outs, pot odds) + applyFixes/applyCorrectFixes da revisora
    extractJson.js        → parse robusto do JSON da IA
    contentBank.js        → monta e valida content/ (5 variações, replay legal, draws reais, range de abertura) → doc do lessonBank
    lessonBank.js         → lê lessonBank/day_N (cache 10 min) e sorteia variações não vistas por aluno (lessonStats.seen)
    ranges.js             → RFI_RANGES canônicos por posição (UTG 17%, HJ 20%, CO 28%, BTN 44%, SB 40%) + opensFrom
    handFacts.js          → draws reais do Hero (flush/gutshot/open-ended/nut) contra o texto
  scripts/seedLessonBank.js → valida tudo e grava lessonBank (nada é gravado se um dia falhar)
content/
  lessons/day_NN.json     → teoria, keyPoints, tip, feynman{explanation, example, checklist}, quiz{easy,medium,hard}[5]
  sims/day_NN.json        → sims{easy,medium,hard}[5] no formato cru (o pipeline recalcula pote e "Conta exata")
  mapa-gto.json           → especificação GTO dos 91 dias (objetivo, teoria, contas, prática por nível, cuidados); não vai para o banco
  tools/                  → método de escrita: validar.mjs (validador por dia + "Conta exata"), equity.mjs (Monte Carlo), BRIEF.md (escritor), REVISAO.md (revisor), exemplo-simulacao.json
docs/
  reports/Teoria GTO para torneios de poker.md → estudo de GTO (base do conteúdo; fontes em docs/research_notes/)
  mapa-gto-91-dias.md     → versão legível de content/mapa-gto.json
frontend/
  index.html              → página de login/auth
  404.html                → redirect automático para /
  manifest.webmanifest    → app instalável (ícone, tema, abre no dashboard)
  icons/                  → icon.svg + PNG 180/192/512 (♠ dourado)
  css/tokens.css          → cores, tipo, alvo de toque, foco e movimento reduzido (usar var(--...), nunca hex novo)
  css/glass.css           → estilos customizados (glassmorphism)
  css/replay.css          → visual da mesa animada (prefixo rp-)
  js/
    curriculum.js         → CURRICULUM (91 dias) + XP_BY_CATEGORY — dados puros, lidos também pelo backend
    config.js             → Firebase init + reexporta curriculum.js + CATEGORY_COLORS
    api.js                → wrapper fetch (userApi, progressApi, claudeApi, flashcardApi)
    auth.js               → guard de autenticação
    lesson.js             → lógica completa da lição (quiz, sim, Feynman, stepper)
    handReplay.js         → player do replay animado 6-max (canReplay, stateAt, mountReplay) + narração por voz
    speech.js             → voz do navegador: toSpeech (cartas/valores falados), pickVoice, getNarrator (mudo e voz salvos no localStorage)
    dashboard.js          → currículo, progresso, XP, streak
    flashcards.js         → revisão de flashcards (dados no servidor; migra o baralho antigo do localStorage)
    glossary.js           → tooltips de termos de poker
    admin.js              → painel admin
  pages/                  → HTMLs das páginas internas
functions/index.js        → entry point da Cloud Function
firebase.json             → config hosting, functions, Firestore (NÃO TOCAR sem avisar)
firestore.rules           → regras de segurança (NÃO TOCAR sem avisar)
.github/workflows/ci.yml  → GitHub Actions CI: lint + npm test em todo push/PR
.gitattributes            → normaliza fim de linha (LF) — evita diffs falsos de CRLF
```

## 4. Funcionalidades críticas (GOLDEN PATHS — não podem regredir)

| # | Funcionalidade | Como validar manualmente |
|---|---------------|--------------------------|
| 1 | **Login / autenticação Firebase** | Abrir `poker-coach-ia.web.app`, fazer login com Google → deve redirecionar para o dashboard. |
| 2 | **Carregamento da lição** | Dia no banco: teoria e quiz em ~1s, sem IA. Dia fora do banco: teoria em ≤ 20s na 1ª geração (depois do cache em ~1s); quiz e simulações em ≤ 55s (corte do Hosting em 60s), sem erro "formato inválido". |
| 3 | **Banco e cache de lições** | Dia no banco: cada visita sorteia 1 pergunta (e 1 simulação, quando houver) por nível que o aluno ainda não viu; reabrir a lição mostra outras. Dia fora do banco: teoria do cache `lessons/day_X`; exercícios novos a partir da 2ª visita (forceNew). Nenhuma visita exibe erro de rede. |
| 4 | **Progressão vertical bloqueada** | Feynman exige 40+ caracteres em cada resposta; no banco mostra o gabarito + checklist de autoavaliação, fora dele a avaliação da IA (avança sempre); Quiz Fácil bloqueado até Feynman; Quiz Médio até Quiz Fácil; e assim até Treinamento Infinito. |
| 5 | **Marcar lição como concluída** | "Concluir Lição" só aparece depois da Simulação Difícil respondida (o servidor também exige, 409) → salva no Firestore com o resumo de acertos, mostra celebração com XP, atualiza dashboard. |
| 6 | **Dashboard com currículo e progresso** | Acessar dashboard → 90 dias por semana, dias concluídos marcados, XP e streak corretos. |

## 5. Áreas intocáveis sem autorização

- **`backend/middleware/auth.js`** — qualquer bug aqui expõe a API sem autenticação.
- **`firestore.rules`** — regras de segurança do banco.
- **Campos dos documentos Firestore** — coleção `lessons/day_X` e coleção de progresso. Mudar chaves quebra cache e histórico existente.
- **`CURRICULUM` em `frontend/js/curriculum.js`** — alterar ordem ou números dos dias quebra o progresso salvo. Título, categoria e XP do servidor saem daqui.
- **`NO_REPLAY_DAYS` e `CASH_DAY` em `backend/utils/curriculum.js`** — dias 86/87 sem replay; dia 91 é cash.
- **`lessonBank/day_N` no Firestore** — derivado de `content/`; nunca editar à mão: mude o JSON em `content/`, rode o teste e o seed.
- **`RFI_RANGES` em `backend/utils/ranges.js`** — o conteúdo inteiro e o validador dependem dessas listas; mudar exige revisar `content/`.
- **Arquivos `.env`, `.env.local`, `firebase-service-account.json`** — nunca ler em voz alta, nunca commitar, nunca logar conteúdo.

## 6. Convenções de código

- Variáveis e funções em inglês; comentários, commits e este arquivo em português.
- Termos técnicos de poker permanecem em inglês: call, fold, raise, equity, EV, GTO, c-bet, flop, turn, river, etc. — nunca traduzir.
- Comentar só o "porquê" não-óbvio. Nunca o "o quê".
- Seguir o padrão dos arquivos vizinhos antes de inventar (ex: ver como `api.js` expõe funções antes de criar rota nova).
- Preferir sempre a solução mais simples. Sem abstrações que não foram pedidas.
- NÃO refatorar código que não foi pedido para refatorar.

## 7. Workflow obrigatório (anti-regressão)

- Para tarefas que tocam 3+ arquivos ou qualquer golden path: entrar em `/plan` e aguardar aprovação antes de codar.
- Antes de mudanças grandes: verificar se o working tree está limpo. Sugerir `git stash` ou nova branch se houver risco de rollback.
- Não fazer commits automaticamente. O usuário revisa e commita.
- Nunca dar push em main.

### Checklist obrigatório antes de declarar uma tarefa concluída

Claude **não deve** dizer "pronto" nem propor commit sem passar por este checklist:

- [ ] **Testes automatizados**: `npm test` passa sem falhas (`backend/**/*.test.js` via Vitest)
- [ ] **Lint**: `npm run lint` sem erros (warns de `no-unused-vars` são aceitáveis; erros de `no-undef` não)
- [ ] **Feature alterada funciona**: testar no browser local (`npm run dev` → `http://localhost:3001`) ou em produção
- [ ] **Golden paths intactos** (checar mentalmente os 6 da seção 4 — qualquer dúvida, testar no browser):
  - Login Google → dashboard
  - Lição: teoria/quiz/simulação em ≤ 15s, sem "formato inválido"
  - Cache: 1ª visita busca Firestore/IA; 2ª visita gera novo conteúdo
  - Progressão bloqueada: Feynman → Quiz Fácil → Quiz Médio → ...
  - Concluir lição → XP + celebração + dashboard atualizado
  - Dashboard: 90 dias, dias marcados, XP e streak corretos
- [ ] **Sem erros no console do browser** nas páginas afetadas

Se `npm` não estiver disponível (computador do trabalho), registrar explicitamente quais itens ficaram pendentes e adicionar à seção de ações pendentes do CLAUDE.md.

## 8. O que NÃO fazer (regras duras de anti-retrocesso)

- **Não remover código aparentemente "não usado"** sem fazer Grep no projeto inteiro. Se houver qualquer referência, não remover.
- **Não alterar assinatura de função pública** (parâmetros, retorno) sem listar todos os callers e mostrar o impacto antes.
- **Não alterar schema de API, formato de resposta JSON, nem nome de campo** sem confirmação.
- **Não remover try/catch, validações, fallbacks ou checagens defensivas** — podem estar lá por bug histórico.
- **Não "simplificar" código que está funcionando** se não foi pedido.
- **Não substituir bibliotecas por equivalentes** sem pedido explícito.
- **Não instalar dependências novas** sem perguntar.
- **Não deletar arquivos** sem confirmação explícita.
- **Não modificar** `firestore.rules`, `firebase.json`, `package.json`, `package-lock.json`, `.env*`, `.firebaserc`, `firebase-service-account.json` — sem avisar antes o que muda e por quê.
- **Não criar README, docs ou arquivos auxiliares** que não foram pedidos.
- **Não logar nem expor** conteúdo de `.env*` ou `firebase-service-account.json`.

## 9. Disciplina de contexto e economia de créditos

- Não releia arquivos já lidos na mesma conversa. Referencie por `caminho:linha`.
- Use Grep/Glob para localizar antes de abrir arquivos grandes na íntegra.
- Prefira `Edit` a `Write` em arquivos existentes. `Write` reescreve o arquivo inteiro — usar só para arquivos novos ou rewrite total intencional.
- Para buscas amplas (3+ rodadas de grep esperadas), use Agent com `subagent_type=Explore` em vez de poluir a conversa principal.
- Para tarefas longas, sugerir `/compact` antes de iniciar tarefa nova não-relacionada.
- Não cole diffs longos no chat após aplicar Edit — o usuário vê o diff na UI.
- Não repita no chat trechos de código que acabou de ler.
- Resumir o final da tarefa em 1-3 linhas. Sem narrativa do passo a passo.

## 10. Plan mode e checkpoints

- Tarefa que toca 3+ arquivos ou golden path: plan mode obrigatório antes de codar.
- Tarefa longa (> 30 min estimados): parar a cada marco lógico e pedir confirmação antes de seguir.
- Se durante a execução o escopo se revelar maior que o esperado: PARAR e avisar antes de expandir.

## 11. Comunicação

- Respostas em português do Brasil, diretas. Sem "claro, vou fazer isso".
- Se encontrar algo inesperado no código, avisar antes de mexer.
- Em dúvida sobre escopo, perguntar. Melhor perguntar do que refazer.

## 12. Estado atual e próximos passos

**Banco de lições sem API (sessão 7, 29 nov – 3 dez 2026) — EM ANDAMENTO.** Decisão do usuário: parar de depender da API do Claude. Todo o conteúdo é escrito à mão em `content/lessons/day_NN.json` (teoria, Feynman, quiz) e `content/sims/day_NN.json` (simulações), com 5 variações por pergunta/simulação, validado por `backend/utils/contentBank.js` (o `contentBank.test.js` é o portão), gravado em `lessonBank/day_N` por `node backend/scripts/seedLessonBank.js --days X-Y [--dry-run]` e sorteado por aluno (`users/{uid}/lessonStats/day_N.seen`, sem repetir até esgotar as 5). Rotas servem do banco quando o dia existe; os outros dias continuam na IA (transição). Feynman do banco = gabarito + autoavaliação; chat removido; Treino sorteia entre as 15 sims do dia. Ranges de abertura canônicos em `backend/utils/ranges.js` (UTG 17%, HJ 20%, CO 28%, BTN 44%, SB 40%), base conservadora; push/fold só até ~10bb (corrigido em 8 dez; antes dizia 15bb). Dias fora do banco: simulações no Sonnet 5.5 com cache de prompt. Plano original: `~/.claude/plans/twinkly-wandering-acorn-of-5e3b7e34-9b87-4bd3-b680-8b139eab9f6d.md`. No banco de produção: dias 1-7 completos (teoria, Feynman, 105 perguntas e 105 simulações).
- **Antes do banco, na mesma sessão (PRs #10-#15, no ar)**: mão e posição do Hero sorteadas no servidor e distintas entre as 3 simulações (o Haiku repetia QQ/AQ); "trinca" proibida (set/trips); replay empilhado até 899px; ícone do app (manifest + apple-touch-icon); regra de nuts (nut flush draw só com o Ás do naipe); simulações passaram para o Sonnet 5.5 (custo medido ≈ US$ 0,11 por lição nas 3 sims, ≈ US$ 0,07 com cache quente; Treino ≈ US$ 0,035/mão); `handFacts.js` confere flush draw/gutshot/open-ended/nut citados contra as cartas reais e pede troca só do trecho errado (`fixDrawClaims`).
- **Bugs corrigidos que não devem voltar**: o `\b` do JavaScript não entende acento — `\brio\b` reprovava "necessário"/"adversário" (`pokerLanguage.js` agora usa limites Unicode); a lista de ranges dada aos autores não fechava com as porcentagens (agora `ranges.js` é a fonte única, testada por contagem de combos).
- **Autoria do conteúdo** (método da semana 1): um escritor por dia segue o mapa (`content/mapa-gto.json`) e o estudo de GTO; toda equity sai da calculadora, todo número de pote bate com a "Conta exata", e a resposta certa tem de ser claramente melhor (spot misto não vira pergunta de resposta única); o teste `contentBank.test.js` é obrigatório; um revisor independente (contexto limpo) confere contas, cartas, resposta única e coerência com `ranges.js` antes do seed. Evitar palavras do glossário proibido (verificar, virada, rio, reta, tábua...).

**Piloto GTO da semana 1 (sessão 9, 8 dez 2026) — PR #18 aberto, já no ar.** Estudo de GTO em `docs/reports/Teoria GTO para torneios de poker.md` (fontes em `docs/research_notes/`) e mapa do que cada dia deve ensinar em `content/mapa-gto.json` (legível em `docs/mapa-gto-91-dias.md`). Com base nele: 105 simulações dos dias 1-7 em `content/sims/` (Opus, um escritor por dia, revisor independente por par de dias) e correções nas lições 2-7 (push/fold só até ~10bb, ranges como base conservadora, nut advantage, outs de overcards não limpos, backdoor inexistente no dia 5, range de shove na pergunta do Q♣T♦). Seed dos dias 1-7 gravado em produção. Regra da IA (`GTO_RULES` em `claude.js`) e descrições dos dias 22 e 72 corrigidas para push/fold até ~10bb; deploy de functions e hosting feito **a partir da branch** (a `main` só fica igual à produção quando o PR #18 for mesclado).

**Pendências do banco de lições (em ordem):**
1. **Você**: testar no celular a semana 1 nova (dias 1 a 7: teoria → Feynman → quiz → 3 simulações do banco → concluir; reabrir a lição para ver outras mãos; usar o Treino, que agora sorteia entre as 15 do dia). Aprovar o estilo e a qualidade, e mesclar o PR #18. Os 4 pontos de estratégia que estavam pendentes foram resolvidos pelo estudo (veredito no relatório).
2. **Com a aprovação da semana 1 (só depois dela): refazer todas as semanas (2 a 13 e dia 91) nos moldes da semana 1** (decisão do usuário, 8 dez 2026): teoria, Feynman, quiz e 15 simulações por dia, com `content/mapa-gto.json` como especificação; escritor Opus por dia com brief, validador e calculadora de equity; revisor independente; seed por lote. **Mostrar o custo e propor o ritmo antes de rodar**; Workflow só com pedido explícito ("use um workflow"). Custo medido no piloto: ~330 mil tokens por escritor (só simulações) e ~250 mil por revisor de 2 dias, ~3,3 milhões no total; os dias novos também precisam de teoria e quiz. 7 agentes em paralelo bateram no limite de 5 horas da conta: rodar em lotes menores. Para o brief, lições do piloto: o BB defende largo com ante (~80% contra o BTN), e um escritor usou ~51%; o replay exige 6+ passos, então decisão first in pré-flop só cabe no BTN e no SB; a explicação das simulações cita a ação, nunca a letra (na tela as opções não têm letra); o revisor achou erros que o validador não pega (flush impossível, quadra chamada de full house, combos contados com a carta do turn). Ferramentas e briefs do piloto em `content/tools/` (`node content/tools/validar.mjs N`, `node content/tools/equity.mjs ...`); o `BRIEF.md` já traz essas lições. Depois do conteúdo, passar os textos pelas skills `humanizer`/`avoid-ai-writing` sem tocar em números nem termos de poker.
3. Fase 3: com os 91 dias no banco, remover a IA (código e secret `CLAUDE_API_KEY`) — pedir confirmação antes.
4. Tirar o repositório do OneDrive: em 3 dez o OneDrive renomeou `backend/scripts` para `backend/scripts 2` no meio do trabalho (restaurado do git).
5. A reescrita com o Fable (decisão de 6 dez) foi substituída pelo item 2: em 8 dez o usuário escolheu o Opus para o piloto e pediu para refazer tudo nos moldes da semana 1. As falhas que a motivaram (equity chutada, pote da prosa divergente da carta, `\n` literal) são barradas pelo método do piloto.

**Narração por voz no replay (28 nov 2026, depois da sessão 6)**: `speech.js` usa `speechSynthesis` (grátis, sem backend); escolhe a melhor voz pt-BR (Natural > Premium > Google; feminina), o passo seguinte vem quando a fala termina (temporizador de reserva se o `onend` não vier), botão 🔊/🔇 e tecla M silenciam sem parar a mão, seletor de voz quando há 2+, e a voz cala ao sair da etapa. Sem voz pt-BR/sem suporte/mudo → replay por temporizador como antes. `frontend/js/**/*.test.js` entrou no Vitest. Qualidade da voz depende do aparelho; `speak()` é o ponto de troca por voz neural na nuvem (Google Chirp/ElevenLabs).

**Última sessão (28 nov 2026 — sessão 6): UX, visual e conteúdo, publicada.** PR #6 (auditoria) mesclado e no ar; depois, branch `feat/ux-fundacao` (tudo em um PR). 178 testes, lint 0/0, golden paths 31/31 no browser (Chrome headless), Lighthouse mobile 100/100/100 em login, dashboard, lição, flashcards e perfil (antes 81-89 de acessibilidade, 75-90 de SEO).
- **Fundação**: `css/tokens.css` (cinzas de texto >= 4,5:1, mínimo 12px, alvo de toque 44px, `:focus-visible`, `prefers-reduced-motion` global); `.bot-nav-btn` só em `glass.css`; menu do avatar por clique (`.user-menu`).
- **Decisão da simulação**: cartão `#sim-sit-*` (mão, board, posições, pote, valor a pagar, equity necessária, stack) junto dos botões; lido de `analysis.ev` ("Conta exata", do servidor). Mesa limitada a 560px e narração ao lado a partir de 900px; no toque os ticks do replay viram barra (`handReplay.js`, `coarsePointer`).
- **Lição**: teoria em blocos (1º parágrafo curto = destaque; parágrafo `Exemplo:` vira cartão; prompt pede 4-6 parágrafos curtos), botão "Entendi" fixo, pontos-chave em cartões; retorno por acerto/erro (`fx-correct`/`fx-wrong`), pílula de acertos seguidos, atalhos 1-6 e Enter, stepper com rótulos completos e sombras de rolagem.
- **Dashboard**: cartão "Sua próxima lição" (`renderContinue`), faixa única de estatísticas, currículo agrupado por semana em `<details>` (só a semana atual abre).
- **Revisora de fatos**: `reviewFacts` devolve só trechos exatos a trocar (`fixes` com `realError`) e, no quiz, `correctFixes` (índice da resposta certa); o servidor aplica e revalida. Falha, tempo (10s) ou trecho não encontrado → entrega sem revisão e **não grava no cache global**. Medido: achou erros numéricos em 5 de 5 teorias; teoria 6-18s na 1ª geração; quiz 21-27s. Modelo rápido sem raciocínio às vezes "inventa" erro: por isso `realError`, trecho vazio ignorado e correção só aplicada se o trecho existir.
- **Conserto no ar desde o #3**: a teoria não tinha botão para o Feynman (lição travava); e o quiz dava 502 "formato inválido" quando a IA deixava o nível médio vazio (agora `generateQuiz` tenta de novo uma vez).
- **Limitação**: o cache global só guarda conteúdo revisado; um dia cuja revisão falhar regenera a cada visita até passar.

**Sessão 5 (27–28 nov 2026): auditoria completa + correção de tudo.** Mesclada (PR #6) e publicada. Plano: `~/.claude/plans/linear-mapping-pnueli-of-734d1f93-2af4-4a6a-8641-1784b4369d86.md`.
- **Ambiente**: `.gitattributes` (fim dos 51 arquivos "modificados" por CRLF); `node_modules` reinstalado no Mac (antes era do Windows e os testes não rodavam); `npm audit fix` sem major: produção de 21 vulnerabilidades (2 críticas) para 7 moderadas (`uuid` via `firebase-admin` 12 — só some no major 14); apagados `.github/workflows/index.html`, `deploy.yml`, `worker.js`, `test-api.mjs`; CI roda lint.
- **Segurança**: `verifyIdToken(token, true)` (bloqueio, troca de role e de prazo revogam a sessão na hora via `revokeRefreshTokens`); migração de claims não apaga mais `accessExpiresAt`; conta nova nasce com prazo de 7 dias; `maxInstances: 3`; `/complete` só aceita `day` inteiro (antes `day: 1.5` dava XP infinito) e tira categoria/título/XP do currículo; remoção de usuário com `recursiveDelete`; guardas de tipo no chat; CSP em `firebase.json` como **Report-Only**; SRI no Firebase e no DOMPurify 3.5.0; Tailwind fixado em 3.4.17 (sem SRI: o CDN não manda CORS); Firestore compat removido das páginas.
- **Servidor como fonte**: cliente manda só `{day}` para lesson, lesson-exercises, practice-hand e complete; `frontend/js/curriculum.js` compartilhado.
- **IA**: structured outputs em todo JSON; validadores (`correct` no range, 2-6 opções); fase 2 = 4 chamadas paralelas (quiz + 3 simulações com prompt único `buildSimPrompt`); `getFallbackLesson` removido (sem saldo → 503); timeout 55s (corte do Hosting em 60s).
- **Replay**: legalidade da rodada de apostas (`checkBetting`: nada de bet depois de check-check, check enfrentando aposta, call com valor errado, board com cartas erradas); call do blind em incremento normalizado; pote recalculado + big blind ante (`table.ante`); stack do Hero e "Conta exata" (pote, quanto pagar, equity necessária) calculados no servidor e prefixados em `analysis.ev`; opções conferidas contra a decisão (`optionsProblem`); assentos como objeto de 6 posições no schema; até 30 passos; 1 nova tentativa por simulação se der tempo; dias 86/87 sem replay.
- **Vocabulário**: `POKER_VOCAB_RULES` única (verbos em português liberados; set ≠ trips, sem auto-troca); "reta final" não vira straight; tooltips sem diferenciar maiúscula e definições corrigidas.
- **Produto**: Feynman avaliado pela IA (`/claude/feynman`, 40+ caracteres); acertos/erros em `users/{uid}/lessonStats/day_N` (`/progress/attempt`); Concluir só depois da simulação difícil (servidor exige, 409 `stepsIncomplete`); `results` gravado em `completedLessons`; modo GERAL sorteado no servidor com peso para erros; flashcards no Firestore (`/api/flashcards`) com migração do baralho local; "revisar novamente" não zera mais a agenda; teoria fixa na revisita; streak mostra 0 se quebrou; simulação que falhar pode ser gerada de novo sozinha.

**Medido ao vivo (Haiku 5.5, rotas reais, Firestore simulado)**: teoria ~5-10s; fase 2 15-23s; Treino ∞ 12-23s. Última rodada: 6/6 simulações com replay legal (dias 1 e 26), uma opção ilegal corrigida pela nova tentativa. Com raciocínio ligado as simulações passavam de 55s — por isso `noThinking` nelas.

**Próximos passos (em ordem):**
1. **Você**: testar em produção (login Google e cadastro por e-mail, uma lição completa, dashboard e flashcards no celular); tirar o repositório do OneDrive (`.env` e `firebase-service-account.json` sincronizam) e rotacionar a chave da service account.
2. Nos logs de produção: `[fatos]` (quantas correções, quantos "trechos não encontrados"), `[ia] quiz rejeitado`, `[replay] inválido`, `[ia] opções rejeitadas`; com `CLAUDE_DEBUG=true`, ler `[proxy] req.ips` e trocar `trust proxy` de `true` pelo número de saltos.
3. Com o console limpo, trocar `Content-Security-Policy-Report-Only` por `Content-Security-Policy` em `firebase.json`.
4. Limpeza: apagar branches já mescladas (`feat/hand-replay`, `fix/revisao-nov-2026`, `feat/implementacao-maio-2026`, `fix/auditoria-nov-2026`).
- Melhorias futuras: revisora com raciocínio ligado se a taxa de falso erro incomodar; `firebase-admin` 14 (zera as 7 moderadas), build step do Tailwind (CSP sem `unsafe-inline`, sem FOUC), Firestore emulator para testes de integração, conferir a qualidade de poker dos textos de análise em escala.

**Decisões importantes:**
- O servidor é a fonte da verdade do currículo: o cliente manda só o número do dia.
- Cache: `lessons/day_X` global. Teoria sempre do cache. Exercícios: 1ª visita do navegador usa o cache; depois `forceNew` (gera e não grava). Exercícios só são cacheados com as 3 simulações válidas e com replay (exceto dias 86/87).
- Toda saída JSON da IA passa por structured outputs + validador. Item inválido não vai para a tela nem para o cache.
- A aritmética de poker (pote, valor a pagar, equity necessária, stack) é do servidor, nunca da IA.
- Firestore usa `set({...},{merge:true})` — docs antigos continuam compatíveis. `completedLessons` ganhou `results`; `lessonStats` e `flashcards` são subcoleções novas (cliente não lê direto; `firestore.rules` inalterado).
- Progressão linear e bloqueada; Feynman avança mesmo se a avaliação da IA falhar.
- O replay funciona sem voz (golden path): voz é um acréscimo, nunca condição para avançar.
- Conteúdo pré-escrito > IA: `content/` é a fonte da verdade, versionada no git; `lessonBank` é só o espelho gravado pelo seed (docs com `bankVersion`; sem ele a rota ignora o doc).
- Sorteio por aluno: `lessonStats/day_N.seen` guarda as chaves vistas (`"easy:2"`); só recomeça quando as 5 variações do nível foram vistas.
- Formato das respostas das rotas mantido (frontend quase sem mudança); só `/feynman` mudou (`{feynman}` no banco) e `/chat` saiu.
- Sem artifact/maquete do app (6 dez 2026): protótipo com moldura de iPhone feito pelo plugin de artifacts e descartado (roda isolado, sem Firebase/API/banco, manutenção em dobro). O app real já é responsivo e instalável; ajuste de iPhone se faz no `frontend/`, com plan mode.
