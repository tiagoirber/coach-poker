# Simulações escritas à mão, baseadas em GTO

Instruções do escritor, usadas no piloto da semana 1 (8 dez 2026). Cobrem as simulações e as correções de lição;
para lições novas (teoria, Feynman, quiz), o modelo é `content/lessons/day_01.json` e o validador é o mesmo.

Projeto: app de coaching de poker (torneios MTT) em
`/Users/tiagoirber/Library/CloudStorage/OneDrive-Pessoal/1) APPs/Claude Code/Poker Coach 90d`
(chamado abaixo de RAIZ; o caminho tem espaços e parênteses: use sempre aspas).

O conteúdo das lições é escrito à mão em `content/` e gravado depois no banco do app. Você vai escrever
as **15 simulações de mão de um dia** (5 fáceis, 5 médias, 5 difíceis) e, em alguns dias, corrigir trechos
da lição já publicada. O aluno vê cada simulação como um replay animado da mesa 6-max, lance a lance,
que para na decisão do Hero; ele escolhe uma opção e lê a análise.

## Leia antes de escrever

1. `RAIZ/docs/reports/Teoria GTO para torneios de poker.md`, linhas 1-213 (a base teórica; o anexo não é preciso).
2. `RAIZ/docs/mapa-gto-91-dias.md`: as premissas no topo e o seu dia (o que a lição ensina e o que cada nível pratica).
3. `RAIZ/content/lessons/day_NN.json` do seu dia: o que o aluno acabou de estudar. As simulações aplicam isso.
4. `RAIZ/backend/routes/claude.js`, linhas 200-349: as regras que a IA seguia para gerar simulações
   (contexto MTT, números honestos, regras do replay, níveis, coerência com GTO). Valem para você.
   Lembrete: **push/fold é uma boa simplificação até cerca de 10bb; entre 10bb e 20bb a estratégia mistura
   min-raise, shove e alguns limps.**
5. `RAIZ/backend/utils/ranges.js`: os ranges de abertura (RFI) do app. O validador recusa o Hero abrindo,
   first in, com mão fora deles.
6. `RAIZ/docs/poker-language-style-guide.md`: vocabulário.
7. Exemplo de uma simulação válida no formato de escrita:
   `RAIZ/content/tools/exemplo-simulacao.json`.

## Formato do arquivo

`RAIZ/content/sims/day_NN.json` (NN com dois dígitos):

```
{ "day": N, "sims": { "easy": [5 simulações], "medium": [5], "hard": [5] } }
```

Cada simulação segue o exemplo: `heroHand, position, villainPosition, board, situation, narrative, question,
options, correct, analysis{explanation, valueReasoning, gto}, streets, table{ante, seats{UTG,HJ,CO,BTN,SB,BB}},
replay[], pot, stack`.

- `board`: as cartas na hora da decisão ("" se a decisão é pré-flop); igual ao board do último passo do replay.
- `position` = assento com `"hero": true`. Os 6 assentos sempre presentes, com stack em bb antes de blinds e ante.
- `table.ante`: 1 (big blind ante de 1bb, pago pelo BB) em mid-stage e depois; 0 só se a mão for early-stage sem ante.
- `replay`: de 6 a 30 passos; os 2 primeiros são os blinds (SB, depois BB); cada fold pré-flop é um passo,
  na ordem real da mesa; o último passo é `decision` do Hero. `amount` = TOTAL do ator na street.
  `all-in`: amount = tudo que o jogador tem (o validador confere). O servidor recalcula `pot` e o `pot`/`stack`
  do topo; escreva-os certos mesmo assim.
- `options`: 3 a 5 ações LEGAIS naquele momento, começando pelo nome da ação. Enfrentando aposta:
  `Fold`, `Call Xbb`, `Raise para Xbb`, `All-in`. Sem aposta: `Check`, `Bet Xbb`, `All-in`.
  Nada de planos ("check-raise", "check e fold"). `correct` = índice 0-based. Varie a posição da certa.
- Texto em parágrafos: quebra de linha real. No arquivo JSON isso é `\n` (UMA barra). `\\n` (duas) aparece
  literal na tela e é erro.
- `analysis.explanation`: 2-3 parágrafos; por que a certa é a melhor e por que CADA outra é pior.
- `analysis.valueReasoning`: de onde vem e para onde vai o valor de cada ação. O servidor põe antes dele uma
  linha "Conta exata" (pote, valor a pagar, equity necessária, stack).
- `analysis.gto`: como um solver tende a jogar o spot, qualitativamente (ação principal, mista ou rara) e por quê.

## Regras de conteúdo (o que separa uma boa simulação de uma ruim)

1. **Torneio MTT 6-max**, nunca cash. Stacks típicos da fase (80-120bb early, 25-60bb mid, 8-20bb late).
2. **A narrativa declara as premissas** de que a decisão depende: fase, ante, stacks efetivos, o que se sabe do
   range do vilão (por exemplo "o BTN abre cerca de 45% das mãos") e se a conta é em fichas ou com ICM.
3. **Uma resposta claramente melhor.** As alternativas são claramente piores, por razões que a explicação dá.
   Não escolha spots em que o solver mistura duas opções com EV parecido e marque uma como "a certa"
   (exemplo: c-bet ou check com AK em 7-6-5; ali o check é defensável, mas apostar não é erro).
   Se o spot é misto, troque as alternativas por ações claramente piores ou troque o spot.
4. **Nenhum número inventado.**
   - Equity (mão contra range ou mão contra mão): calcule com a calculadora abaixo e diga contra qual range.
     Se a conta depende de um range suposto, diga que é suposto.
   - Pote, valor a pagar, equity necessária, stack: TODO número desses na prosa tem de ser idêntico à linha
     "Conta exata" que o validador imprime para a simulação. Na dúvida, não repita o número.
   - Frequências de solver: nunca invente. Só cite um número do relatório se lá ele estiver como página lida
     (não use os marcados "· trecho"), e diga de onde vem (por exemplo "numa solução da GTO Wizard").
   - Outs: só os limpos (um out que não ganha a mão não conta). Draws atribuídos ao Hero são conferidos
     contra as cartas pelo validador.
   - Erros que já aconteceram e não podem voltar: equity necessária "~30%" quando a conta dava 25,6%;
     pote de 32,4bb na prosa e 34,9bb na carta; "quase 60% do pote" sem conta; equity de 88 chutada;
     `\n` literal no texto.
5. **Coerência com GTO e com a lição**: ranges de abertura de `ranges.js`; tamanhos padrão (open 2-2,5bb,
   3bb do SB; 3-bet ~3x o open em posição e ~4x fora); push/fold só até ~10bb; o BB defende largo com ante.
   Nada que contradiga o relatório. Nada de cash.
6. **Níveis**: fácil = uma decisão direta do conceito do dia, em uma street (pré-flop ou flop).
   Médio = duas streets, pede pensar no range do vilão. Difícil = três ou quatro streets, pede range, MDF,
   blockers ou cálculo.
7. **Variedade**: 15 mãos do Hero diferentes no dia (o validador exige diferentes dentro do nível e avisa
   repetição entre níveis); posições, boards, stacks e vilões variados; nada de QQ, KK e AA o tempo todo.
8. **Narrativa** (`narrative`): 2-3 parágrafos curtos; contexto e leitura dos ranges até a decisão, sem
   repetir lance a lance e **sem revelar a resposta**. `narration` de cada passo: 1-3 frases.
9. **Língua**: português do Brasil, termos de poker em inglês (call, fold, raise, check, bet, flop, turn,
   river, set, trips, straight, flush, board, range, equity...). Proibidos: "trinca" (use set ou trips),
   "rio", "virada", "fracasso", "verificar", "reta", "tábua", "grande cego", "pequeno cego", "mão cheia",
   "chamar" no sentido de call, "cor" no sentido de flush (lista completa no guia de vocabulário).
   O validador barra os piores.

## Lições do piloto (erros que já aconteceram)

- O BB defende largo com ante: cerca de 80% das mãos contra o open do BTN. Range de defesa inventado estreito
  (um escritor usou ~51%) distorce equity e vantagem de range.
- O replay exige 6 passos ou mais: decisão first in pré-flop só cabe no BTN (6 passos) e no SB (7).
- Na tela as opções das simulações aparecem sem letra: a explicação cita a ação ("Call 4bb é a melhor"),
  nunca "B está certa". O validador barra.
- Quadra não é full house; flush maior só existe se o vilão pode ter duas cartas do naipe; ao contar combos,
  tire TODAS as cartas conhecidas (mão do Hero, flop, turn e river).
- Spot misto (o solver usa duas ações com EV parecido) não vira pergunta de resposta única: tire a ação mista
  das opções ou troque o spot.

## Ferramentas

```
cd "RAIZ"
node content/tools/validar.mjs N
node content/tools/equity.mjs --hero "A♥K♦" --villain "22+, A2s+, KTs+" --board "7♠6♠5♦"
```

- `validar.mjs N`: roda o mesmo validador do app (o que barra a gravação no banco) mais checagens extras,
  e imprime a "Conta exata" de cada simulação. Termina em "DIA N: OK" quando está tudo certo.
- `equity.mjs`: equity por Monte Carlo. `--villain` aceita range ("22+, A2s+, KTo+"), "AK" (s e o),
  mão exata ("K♠Q♦") ou `random`; `--hero-range` em vez de `--hero` para range contra range; `--board` opcional.

## Limites

- Edite só os arquivos do seu dia: `content/sims/day_NN.json` e, se pedido, `content/lessons/day_NN.json`.
- Não rode `npm test` (outros dias estão sendo escritos ao mesmo tempo) nem `seedLessonBank.js`
  (grava no banco de produção). Não faça commit. Não mexa em código.
- Escreva em poucos passos: um nível de cada vez, rodando o validador depois de cada um.
- Na lição: mantenha a estrutura (teoria de 4-6 parágrafos, 1º parágrafo com até 240 caracteres,
  4 keyPoints, checklist de 3-5 itens, 5 perguntas por nível com opções "A) ", "B) "...) e mude só o
  necessário. Não mude a ordem das perguntas.

## O que devolver

Um relatório curto: o validador terminou em OK? Quais spots você escolheu por nível (uma linha cada)?
O que mudou na lição, se mudou? Onde você teve dúvida de estratégia e o que decidiu?
