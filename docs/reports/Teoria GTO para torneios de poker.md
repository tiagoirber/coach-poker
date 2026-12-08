# GTO defende bem, mas não resolve torneios

**GTO é jogar a estratégia de um equilíbrio de Nash, uma situação em que ninguém ganha mais mudando sozinho o próprio jogo.** A promessa forte, a de não perder em média contra nada que o adversário faça, só vale em jogo de dois jogadores e soma zero. Num torneio (MTT), com três ou mais jogadores e premiação em degraus, o que existe é uma boa linha de base, calculada por solvers em versões simplificadas do jogo. Para um currículo, dá para ensinar com segurança um conjunto pequeno de contas exatas (pot odds, alpha, MDF, combinatória, ICM) e um conjunto de direções ("aposte menos vezes", "pague menos"), sempre com as premissas declaradas. A pesquisa não conseguiu, em texto aberto, as listas mão a mão de MTT por posição e stack: a única tabela completa das 169 mãos aqui é a de push/fold heads-up, no anexo. Entre as premissas do app, **a que não se sustenta é "push/fold a partir de ~15bb"** (o apoio fica perto de 10bb); o 3-bet de ~10bb do BB e o check com AK em 7-6-5 funcionam como linha padrão, os ranges de abertura servem como base conservadora, e o fold de QTo na bolha precisa que a pergunta diga quão largo o vilão dá shove.

Os números abaixo não têm todos o mesmo peso, e vale decorar as marcas antes de copiar qualquer um para uma lição.

| Nível | O que significa | Como aparece no texto |
|---|---|---|
| Exato | Decorre das premissas de um modelo declarado (pot odds, combos, jogos de brinquedo, ICM de Malmuth-Harville) | "cálculo próprio" ou a fórmula |
| Aproximação | Saída de solver, simulação ou regra de bolso publicada, quase sempre pelo próprio vendedor da ferramenta | link da fonte, com a página lida, ou "simulação nossa" |
| Trecho | Visto só no resumo de um resultado de busca; a página não foi aberta | link marcado com "· trecho" |
| Raciocínio | Dedução que ninguém mediu | "raciocínio" |

## O equilíbrio só garante resultado no heads-up

Comece pelo vocabulário. Uma **estratégia** é a regra completa do que fazer com cada mão em cada situação, incluindo frequências ("com esta mão, aposto 40% das vezes"). O **EV** é o resultado médio se a mesma decisão se repetisse muitas vezes. Um **equilíbrio de Nash** é um conjunto de estratégias em que nenhum jogador aumenta o próprio EV mudando apenas a sua, e todo jogo finito tem pelo menos um ([Brown e Sandholm, artigo do Pluribus](https://par.nsf.gov/servlets/purl/10119653)). A **exploitability** mede quanto uma estratégia perde, em média, para a melhor resposta contra ela; no equilíbrio exato ela é zero ([Tammelin et al. · trecho](https://www.ijcai.org/Abstract/15/097)).

Em jogo de dois jogadores e soma zero, quem joga o equilíbrio **não perde em expectativa, faça o que fizer o adversário**, desde que os dois alternem as posições ([artigo do Pluribus](https://par.nsf.gov/servlets/purl/10119653)). Pense em pedra, papel e tesoura: sortear um terço cada não pode ser batido, mas também não ganha. Com três ou mais jogadores a garantia some, porque cada um calculando o próprio equilíbrio pode produzir uma combinação que já não é equilíbrio ([mesma fonte](https://par.nsf.gov/servlets/purl/10119653)).

O torneio acrescenta um segundo problema. Com premiação em degraus, as fichas que trocam de mão entre dois jogadores mudam também o valor em dinheiro de quem está fora do pote. Num experimento de river com 1.000 inscritos, um BTN preso à estratégia GTO **perdeu cerca de US$ 354 contra uma calling station** e ganhou cerca de US$ 58 contra um nit ([GTO Wizard, limites do Nash com ICM](https://blog.gtowizard.com/the-limitations-of-nash-equilibrium-in-icm-spots/)). Os erros do vilão não o favorecem, mas podem custar dinheiro a você, porque o valor vai para o resto do field. Dentro de um MTT, a garantia formal volta apenas no heads-up final sem bounty, em que o valor em dinheiro é o prêmio de segundo mais a sua fatia das fichas vezes a diferença entre primeiro e segundo (cálculo próprio).

### Solvers misturam porque as ações empatam

Quando o solver manda apostar 40% e dar check 60% com a mesma mão, as duas ações **valem o mesmo EV** para ela; se uma valesse mais, ele a usaria sempre. A frequência existe para deixar o adversário sem resposta vantajosa: a sua proporção de bluffs torna indiferentes os bluff-catchers dele, e a frequência de call dele torna indiferentes os seus candidatos a bluff (raciocínio, ilustrado no jogo de river adiante). Pequenas diferenças de EV na tela costumam ser ruído de convergência ([GTO Wizard, Nash distance · trecho](https://blog.gtowizard.com/understanding-nash-distance/)). E o empate é com a alternativa, não com zero: se dar check com o bluff vale 1bb, a defesa só precisa fazer a aposta valer 1bb também ([GTO Wizard, equívocos matemáticos](https://blog.gtowizard.com/mathematical-misconceptions-in-poker/)).

Disso sai a regra de correção mais útil para um aluno. Errar a frequência de uma mão mista custa quase nada contra um equilíbrio; **escolher uma ação de 0% com EV claramente menor é o erro de verdade**. Sai também o reparo a uma frase comum, a de que GTO lucra com qualquer erro. Ele lucra quando o vilão faz algo estritamente pior, como pagar com mão que deveria sempre dar fold. Se o vilão erra a frequência justamente nas mãos indiferentes, não perde nada contra o equilíbrio, e só um ajuste explorador pune isso (raciocínio). Explorar é desviar de propósito: dar mais fold contra quem blefa pouco e mais call contra quem blefa muito ([GTO Wizard, MDF e alpha](https://blog.gtowizard.com/mdf-alpha/)). O preço é ficar explorável do outro lado ([artigo do Pluribus](https://par.nsf.gov/servlets/purl/10119653)).

## Três números saem do tamanho da aposta

Pot de 10bb, o vilão aposta 5bb. Você paga 5 para disputar um pote final de 20, então o call empata se a sua mão ganha **25%** das vezes. Essa é a equity necessária. Seja *s* a aposta dividida pelo pote: a equity necessária para o call é *s*/(1+2*s*); o **alpha**, fração de folds que um bluff puro precisa para empatar, é *s*/(1+*s*); e o **MDF** (minimum defense frequency), fração do range que deve continuar para o bluff não lucrar, é 1/(1+*s*) ([GTO Wizard, MDF e alpha](https://blog.gtowizard.com/mdf-alpha/)). No river, a fração de bluffs de um range de aposta equilibrado coincide com a equity que o call precisa.

| Aposta (% do pote) | Equity para o call (= bluffs no range de aposta) | Alpha | MDF | Value : bluff |
|---|---|---|---|---|
| 25% | 16,7% | 20,0% | 80,0% | 5 : 1 |
| 33% (um terço) | 20,0% | 25,0% | 75,0% | 4 : 1 |
| 50% | 25,0% | 33,3% | 66,7% | 3 : 1 |
| 75% | 30,0% | 42,9% | 57,1% | 7 : 3 |
| 100% | 33,3% | 50,0% | 50,0% | 2 : 1 |
| 150% | 37,5% | 60,0% | 40,0% | 5 : 3 |
| 200% | 40,0% | 66,7% | 33,3% | 3 : 2 |

*Cálculo próprio, exato no modelo de river com dois jogadores, bluffs sem equity e sem raise.*

### Um jogo de river explica o equilíbrio inteiro

Este é um bom primeiro exemplo para o currículo (cálculo próprio). No river há 10bb no pote; metade do seu range são nuts e metade é ar; o vilão só tem bluff-catchers; você pode apostar 10bb ou dar check. No equilíbrio, o vilão paga metade das vezes e você aposta todos os nuts mais metade do ar, de modo que um terço das suas apostas é bluff. O bluff vale zero (ganha 10 metade das vezes e perde 10 na outra), igual a desistir. O call vale zero (um terço de +20 contra dois terços de −10), igual ao fold. Você tem 50% de equity e **leva 7,5bb dos 10bb**. Com range perfeitamente polarizado, apostar maior rende mais: meio pote dá 6,67bb e duas vezes o pote dá 8,33bb.

Em mais de uma street, o range de aposta carrega mais bluffs quanto mais cedo está. Apostando o pote no flop, turn e river, a parte de value vai de 29,6% para 44,4% e 66,7% (cálculo próprio). A regra de bolso "um terço, metade, dois terços" ([GTO Wizard](https://blog.gtowizard.com/mathematical-misconceptions-in-poker/)) corresponde a esse tamanho grande; com apostas de um terço do pote os valores seriam 51%, 64% e 80%. O **geometric sizing** é apostar a mesma fração do pote em cada street de modo que a última aposta seja exatamente o all-in. Com SPR (stack efetivo dividido pelo pote) e *n* streets, a fração é [(1+2·SPR)^(1/*n*) − 1]/2. SPR 4 em duas streets dá pot e pot; com 5,9bb no flop e 37,8bb atrás, três apostas de 70% somam o stack. Com pot de 10bb, 40bb atrás e 40% de nuts, pot-pot rende 9,0bb, enquanto um único shove rende 7,2bb (cálculo próprio). Esse tamanho é o ótimo para ranges perfeitamente polarizados, que são raros ([GTO Wizard, formatos de range](https://blog.gtowizard.com/range-morphology/)).

### Onde as fórmulas param de valer

**MDF não é cota.** Se os bluffs do vilão já valeriam algo dando check, defende-se menos: contra pot-size, com o check dele valendo 20% do pote, o call cai de 50% para 40%. Se os bluffs mantêm equity quando pagos, defende-se mais: no turn, com 20% de equity e o mesmo valor de check, sobe para cerca de 57% ([GTO Wizard](https://blog.gtowizard.com/mdf-alpha/)). Nos solvers, a defesa fica perto do MDF em posição e abaixo dele fora de posição; o BB defende menos que o MDF contra c-bets do BTN ([GTO Wizard](https://blog.gtowizard.com/mathematical-misconceptions-in-poker/)). Contra raise, use risco sobre risco mais recompensa: pote de 100, aposta de 60 e raise para 200 pedem 55,6% de folds ([GTO Wizard](https://blog.gtowizard.com/mdf-alpha/)). Em pote multiway a obrigação de defender se divide entre os jogadores, e com ICM o call pede mais equity.

Pot odds também assumem que a mão vai até o showdown sem mais apostas. Na prática vale a **equity realization** (EQR): EV = equity × EQR × pote ([GTO Wizard · trecho](https://blog.gtowizard.com/equity-realization/)). No BB contra um open de 2x com big blind ante, o preço é 1 para um pote final de 5,5, ou **18,2%** (22,2% sem ante); realizando só 70%, a mão precisa de uns 26% de equity bruta (cálculo próprio, aproximado). Posição, cartas suited e conectadas ajudam a realizar (raciocínio).

Duas contas completam o básico. No semi-bluff, pot de 10bb e shove de 10bb com 35% de equity quando pago já lucra sem nenhum fold; com 20%, precisa de 28,6% de folds, contra 50% do bluff puro. No shove de 10bb do SB com big blind ante, o alpha puro diria 79% de folds, mas com 35% de equity bastam **46%** (cálculo próprio). Já um flush draw de 9 outs acerta 19,1% no turn, 19,6% no river e 35,0% do flop até o river, este último só para quem vê as duas cartas sem pagar mais nada.

### Combos, blockers e o formato do range

As 169 mãos iniciais representam **1.326 combos**: 6 por par (78 no total), 4 por mão suited (312) e 12 por mão offsuit (936), então os quadrados da grade 13x13 não pesam igual ([GTO Wizard, combinatória](https://blog.gtowizard.com/a-beginners-guide-to-poker-combinatorics/)). AA sai uma vez em 221 mãos. Ter um Ás na mão reduz o AA do vilão de 6 para 3 combos e o AK de 16 para 12 (cálculo próprio). Isso é o **blocker**: um bom bluff bloqueia as mãos que pagariam e deixa livres as que dariam fold; um bom bluff-catcher bloqueia o value. Blockers desempatam mãos de força parecida e não salvam uma ação ruim (raciocínio).

O formato do range diz qual aposta faz sentido. **Linear** é das mãos mais fortes para baixo, sem buracos; **polarizado** junta mãos muito fortes e muito fracas; **condensado** é quase só mão média; **capped** é o range que já não contém as mais fortes ([GTO Wizard, formatos de range](https://blog.gtowizard.com/range-morphology/)). Essa fonte trata "merged" como meio-termo entre linear e polar; muitos professores usam merged como sinônimo de linear, então escolha uma convenção e diga qual. Por fim, **range advantage** (mais equity no conjunto) favorece apostar com frequência, e **nut advantage** (mais mãos muito fortes) favorece apostar grande; podem estar com jogadores diferentes ([Upswing · trecho](https://upswingpoker.com/glossary/nut-advantage/)).

## No pré-flop, ante, assento e stack mudam a resposta

O desenho geral aparece em várias fontes: as primeiras posições ficam entre uns 13% e 20% das mãos, o button e o SB tendem a jogar mais mãos que no cash, e o open encolhe de **2,3bb com stacks de 50bb a 100bb para 2,1bb com 30bb e 2bb com 20bb ou menos** ([GTO Wizard, como o stack muda o range](https://blog.gtowizard.com/how-stack-sizes-change-your-range/)). O ante explica boa parte da largura. Um open de 2,2bb no BTN que enfrenta 2,5bb de dinheiro morto precisa de 46,8% de folds para pagar o próprio risco; sem ante, com 1,5bb no pote, precisa de 59,5% (cálculo próprio).

A tabela mais completa encontrada em texto é de um site 8-max que **não informa solver, método, ante nem tamanho do open**. Trate-a como ordem de grandeza. Numa mesa 6-max, as colunas LJ, HJ, CO, BTN e SB fazem o papel de UTG, HJ, CO, BTN e SB, porque há o mesmo número de jogadores atrás (raciocínio).

| Stack | UTG | UTG+1 | LJ | HJ | CO | BTN | SB |
|---|---|---|---|---|---|---|---|
| 100bb | 19,2% | 22% | 24,9% | 29,7% | 36,7% | 57,2% | 78,3% |
| 50bb | 20,1% | 22% | 25,8% | 30,3% | 37% | 56% | 74,1% |
| 25bb | 19,3% | 21,4% | 24,7% | 30,8% | 36,8% | 47,8% | 75,6% |
| 20bb | 18,4% | 21% | 24% | 27,6% | 33,6% | 45,4% | 75,6% |
| 15bb | 13,6% | 15,4% | 18,1% | 22% | 27,9% | 35,7% | 71,9% |
| 10bb | 17,5% | 19,3% | 22,5% | 27% | 30,9% | 37,6% | 66,2% |

*Fonte: [RangerPro 8-max](https://rangerpro.fr/poker-ranges/8-max). De 20bb para baixo os valores incluem all-ins; os do SB incluem limps.*

As fontes discordam bastante. Para o BTN a 100bb aparecem cerca de 42% ([Preflop Wizard · trecho](https://www.preflopwizard.app/blog/mtt-preflop-strategy)), 56% ([BeyondGTO · trecho](https://beyondgto.com/ranges/rfi-100bb-btn)) e os 57,2% acima; para o UTG, 13% ([Preflop Wizard · trecho](https://www.preflopwizard.app/blog/mtt-preflop-strategy)), 16,5% ([GTO Wizard, mesa não informada](https://blog.gtowizard.com/how-stack-sizes-change-your-range/)) e 19,2%. Mudam o tamanho da mesa, o formato do ante, os tamanhos permitidos, o limp, o solver e o arredondamento (raciocínio). Ensine faixas e declare as premissas.

Quais mãos entram e saem está documentado em texto só para o UTG das soluções da [GTO Wizard](https://blog.gtowizard.com/how-stack-sizes-change-your-range/). De 100bb para 50bb entram KTo, K7s e K6s, crescem A3s, ATo, K8s, KJo e QJo, saem 76s e 65s e os pares 22 a 44 aparecem menos. Com 30bb, 22 e 33 nunca abrem. Com 20bb o menor par aberto é 66 e entra A9o. Com 17bb saem A4s e 55. Com 14bb o jogo se divide: **limp em 4,6% das mãos (inclusive AA e KK), min-raise em 7,5% e abertura total de 16%**, o que deixa algo como 4% para o shove direto (a subtração é nossa). A lição é que stack curto troca mãos especulativas por cartas altas, e a mudança não é uniforme.

### O big blind defende muito com ante

Com ante de 12,5% e opens de 2 a 2,3bb, um conjunto de soluções de um aplicativo (solver não identificado) põe a **defesa do BB contra o BTN em 82,4% a 100bb**, com pico de 87,2% a 20bb e cerca de 58% a 10bb. No cash 8-max com rake, o mesmo site dá 41,3% contra o BTN, 18,3% contra o UTG e 50% contra o SB ([GTO Preflop](https://gtopreflop.com/posts/big-blind-defense)). Outro site publica 28,5% "contra raise" sem dizer de quem nem de que tamanho ([RangerPro](https://rangerpro.fr/poker-ranges/8-max)), número que não dá para comparar.

Para o 3-bet, a regra de bolso é **cerca de 3x o open em posição e 4x fora de posição**, com range linear (value forte e médio) ou polarizado (premiums mais bluffs com blockers, como A5s e K9s) ([PokerCoaching](https://pokercoaching.com/blog/preflop-strategy-guide-the-ultimate-guide-to-preflop-bet-sizing/)). Nos exemplos do BB contra o BTN, aparentemente de cash porque o open é de 2,5bb, AA, KK, QQ, JJ, AKs, AKo e AQs sempre dão 3-bet; T9s e JTs quase sempre; A5o, A5s, K2s e K3s em parte das vezes; A2s a A4s mais dão call ([GTO Preflop](https://gtopreflop.com/posts/big-blind-defense)). **Não apareceu fonte de qualidade para ranges nem tamanhos de 4-bet**, cold 4-bet ou squeeze.

Stack curto e ICM tiram o call da mesa. Com 15bb no BTN contra um open das primeiras posições, em chip EV (sem ICM) o solver paga 6,6% e dá shove 8,5%; com ICM quase não paga. Com 11bb no SB contra o CO, o call praticamente some sob ICM ([GTO Wizard, stack curto](https://blog.gtowizard.com/short-stacked-play-in-mtts/)). O BB é a exceção por causa do preço: com 7bb contra um 2x do UTG ele paga muito, e com 96s o call supera o shove por mais de 1bb ([GTO Wizard, abaixo de 10bb](https://blog.gtowizard.com/playing-under-10bb-part-1-cev/)). O SB, nas tabelas de MTT, joga a maioria das mãos e muitas por limp ([RangerPro](https://rangerpro.fr/poker-ranges/8-max)).

### Push/fold fica razoável perto de 10bb

Push/fold é reduzir a árvore a duas ações, all-in ou fold. A página da tabela Nash mais usada recomenda isso **só até cerca de 10bb** e diz que acima de 20bb é quase certamente má ideia ([HoldemResources](https://www.holdemresources.net/hune)). Os solvers com a árvore completa mostram o motivo.

| Situação (9-max) | Open-shove, chip EV | Min-raise, chip EV | Open-shove, ICM | Min-raise, ICM |
|---|---|---|---|---|
| BTN 13bb | 25% | 13,1% | 20,6% | 18,4% |
| BTN 10bb | 33,9% | 5,5% | 30,2% | 9,7% |
| UTG 10bb | 11,4% | 4,2% | 8% | 7,1% |

*Fonte: [GTO Wizard, stack curto](https://blog.gtowizard.com/short-stacked-play-in-mtts/). O cenário de ICM tem 25% do field restante.*

Mesmo abaixo de 10bb sobra min-raise: noutro modelo, o UTG com 9bb ainda faz min-raise com AA e alguns bluffs, e essa opção desaparece em 7bb ([GTO Wizard](https://blog.gtowizard.com/playing-under-10bb-part-1-cev/)).

Dentro do jogo restrito, a tabela do anexo é um equilíbrio de verdade, simplificado em limiares. Somando os combos de cada limiar, ela mostra quanto o SB empurra e quanto o BB paga (cálculo próprio sobre a [HoldemResources](https://www.holdemresources.net/hune)).

| Stack efetivo | SB shove, sem ante | BB call, sem ante | SB shove, ante 10% | BB call, ante 10% |
|---|---|---|---|---|
| 2bb | 89,4% | 100% | 95,5% | 100% |
| 5bb | 72,2% | 62,3% | 73,8% | 67,7% |
| 8bb | 62,3% | 45,4% | 66,8% | 48,7% |
| 10bb | 58,4% | 37,3% | 61,4% | 41,2% |
| 15bb | 45,7% | 28,8% | 51,1% | 31,5% |
| 20bb | 40,3% | 21,7% | 43,3% | 24,1% |

De 5bb para cima, quem empurra usa mais mãos do que quem paga, porque o shove ganha também quando o outro desiste; nos stacks minúsculos o preço inverte a relação. Com big blind ante há ainda mais dinheiro morto, e os ranges reais devem ser mais largos que os da tabela (raciocínio).

Para ter os ranges completos, há duas portas gratuitas que a pesquisa localizou mas não incorporou: PDFs de solver para MTT 8-max com big blind ante a 100, 60, 50, 40, 30, 20 e 10bb, com mãos arredondadas para 50% e sem limp nos dois menores ([RangeConverter](https://rangeconverter.com/free-poker-charts)), e um conjunto aproximado de first-in shoves 6-max e 9-max de 1 a 25bb, **sem ante e sem ICM**, em licença CC BY 4.0 ([push-fold-ranges](https://github.com/hasuwini77/push-fold-ranges)). Confira os termos de reuso antes de pôr qualquer tabela no app.

## Depois do flop, os ranges mandam antes da textura

Ensine uma ordem de perguntas: quem tem mais equity e mais mãos fortes, quem está em posição, como é o board, qual o SPR e quantos jogadores estão no pote (raciocínio). Em MTT a 40bb, **o BTN faz c-bet cerca de 75% das vezes contra o BB e cerca de 50% contra o SB**, cujo range de call é mais forte ([GTO Wizard, defesa dos blinds](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)). Quanto mais cedo o assento do agressor, mais forte o range e mais frequente e maior a aposta contra o BB, exceto em boards monotone e conectados ([GTO Wizard, c-bet em posição](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)).

A textura ajusta isso. Boards pareados, trips no board e boards desconectados rainbow são bons para apostar, de preferência pequeno quando o vilão dificilmente acertou. Flops de cartas médias estão entre os piores, os que já permitem straight são os menos favoráveis, e os monotone deixam o BB com mãos fortes para o check-raise ([GTO Wizard](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)). Em A-8-3 rainbow, numa solução em chip EV, o BTN aposta **100% das mãos, quase sempre pequeno** ([GTO Wizard, ICM pós-flop](https://blog.gtowizard.com/how-icm-impacts-postflop-strategy/)). Em 8-7-5 a 100bb, outra fonte mostra c-bet em só um terço das vezes e geralmente abaixo de um terço do pote ([PokerCoaching](https://pokercoaching.com/blog/c-betting-low-card-boards/)), enquanto a GTO Wizard diz que boards com straight possível pedem apostas mais polarizadas e maiores. As duas concordam na frequência baixa e divergem no tamanho.

Fora de posição o agressor desacelera. O CO contra um call do BTN faz c-bet em cerca de um quarto das vezes ([BBZPoker · trecho](https://bbzpoker.com/when-they-c-bet-too-much/)) e, num estudo a 100bb em 8-7-5, dá check com praticamente o range inteiro; diante de uma aposta pequena, paga uns 56% e faz check-raise uns 18% ([PokerCoaching](https://pokercoaching.com/blog/c-betting-low-card-boards/)). O BB que só pagou quase nunca sai apostando: **a donk bet média é de 2%**, chega a quase 7% em flops conectados com straight possível e se concentra nos baixos. A razão está na equity, abaixo de 45% na maioria dos flops e mal chegando a 50% nos melhores. Contra c-bets maiores o BB dá mais fold e menos raise ([GTO Wizard](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)).

Em potes 3-bet em posição, quanto mais curto o stack, **menor e mais frequente a aposta**: a 40bb o BTN aposta o range inteiro pequeno em 5-5-2 rainbow contra o CO, usa 10% do pote com mais da metade do range em A-9-3 e joga misto em 8-7-6 two-tone ([GTO Wizard, 3-bet pot](https://blog.gtowizard.com/c-betting-ip-in-3-bet-pots/)). Fora de posição, com stacks iniciais de 50bb, o SPR fica abaixo de 3 e qualquer top pair vira mão forte ([GTO Wizard · trecho](https://blog.gtowizard.com/mastering-three-bet-pots-out-of-position-in-mtts/)). Em pote multiway (100bb, LJ contra os dois blinds, amostra de 20 flops), o agressor dá check 11% mais vezes que no heads-up, as c-bets de pot-size caem de 18% para 1,3% e o SB faz donk bet perto de 10% ([GTO Wizard, dois callers](https://blog.gtowizard.com/playing-in-position-against-two-callers/)).

### No turn e no river, o formato do range decide o tamanho

Um check do agressor no flop não é bandeira branca: o range dele ainda tem mãos médias e alguns bluffs, o que cria a **delayed c-bet** ([GTO Wizard · trecho, cash](https://blog.gtowizard.com/delayed-c-betting/)). Do outro lado está a **probe bet** do BB. Num estudo de cash 100bb em T-7-2 rainbow, os turns que completam straight e os blanks favorecem o BB, e o Ás é de longe o pior para ele. Com range linear ele aposta pequeno; no turn de Ás o range fica polar e usa um overbet de cerca de 250% do pote ou check ([GTO Wizard, probe no turn](https://blog.gtowizard.com/the-turn-probe-bet/)).

No river, ranges polarizados apostam grande e escolhem bluffs pelos blockers; mãos sem showdown value blefam e mãos médias dão check ([GTO Wizard · trecho](https://blog.gtowizard.com/understanding-blockers-in-poker/)). O limite para **thin value** sobe quando o river completa straight e cai em blank ([GTO Wizard · trecho](https://blog.gtowizard.com/navigating-nasty-rivers-out-of-position/)), e contra um range de nuts ou ar o check com os nuts pode render mais que a aposta ([GTO Wizard · trecho](https://blog.gtowizard.com/when-checking-the-nuts-beats-betting-them/)). Para o segundo barrel, a heurística é seguir apostando quando o turn melhora o seu range ou dá equity ao bluff e frear quando completa os draws do vilão (raciocínio, sem frequência medida). A pesquisa **não achou frequências de turn e river específicas de MTT**.

O SPR amarra o capítulo. Com open de 2,3bb, call do BB e big blind ante, o flop tem 6,1bb: a 40bb o SPR é 6,2, a 20bb é 2,9 (cálculo próprio). Perto de 3 ou menos, ir all-in com top pair passa a ser correto muito mais vezes e os draws perdem implied odds, ainda que o ICM puxe para o outro lado (raciocínio).

## No ICM, a ficha perdida vale mais que a ganha

O **ICM** (Independent Chip Model) converte stacks em dinheiro de premiação. No método de Malmuth-Harville, a chance de ser primeiro é a sua fatia das fichas; para o segundo lugar, retira-se o vencedor e repete-se a conta. Com quatro jogadores, prêmios de 50, 30 e 20 e stacks de 5.000, 2.500, 1.500 e 1.000, as equities são 37,28, 27,73, 20,45 e 14,54 (cálculo próprio). O líder tem **metade das fichas e só 37% do dinheiro**.

A razão entre o que se perde e o que se ganha em dinheiro num all-in é o **bubble factor** (BF). A equity necessária, sem dinheiro morto, é BF/(BF+1), e o que passa do exigido em fichas é o **risk premium** ([GTO Wizard, bubble factor](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)). Na mesma mesa de quatro, sem contar blinds, o preço do call muda com quem está envolvido (cálculo próprio).

| Quem paga o shove de quem | BF | Equity necessária (em fichas seria 50%) |
|---|---|---|
| Segundo stack (2.500) paga o líder (5.000) | 2,91 | 74,4% |
| Short stack (1.000) paga o líder | 1,80 | 64,2% |
| Líder paga o segundo stack | 1,29 | 56,4% |

Com dinheiro morto, uma boa aproximação é BF × call dividido por (BF × call + pote antes do call). A pressão existe desde cedo: num sit-and-go de 10 jogadores, pagar um all-in na primeira mão já pede **54%**. Num grande torneio citado, o BF do stack médio é cerca de 1,6 na bolha do dinheiro e 1,7 na mesa final; no heads-up e no winner-take-all é 1. Numa mesa final de oito, o segundo em fichas (37bb) contra o líder (41bb) tem BF 2,06 e precisa de 67%, mas cerca de 53% contra o short stack; o stack de 9bb fica entre 1,28 e 1,4 ([GTO Wizard](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)). **Quem mais sofre é o stack médio diante de quem o cobre**, e o líder também tem BF alto contra o segundo, ao contrário do mito de que ele pode tudo.

O ICM muda o pós-flop. A GTO Wizard resume o efeito como um deslizamento para baixo: apostas grandes viram pequenas, pequenas viram check ou call, e calls marginais viram fold. Em A-8-3 com o BB cobrindo o BTN, o BTN continua fazendo c-bet com tudo, mas quase só no menor tamanho, e os overbets muitas vezes viram meio pote. O jogador que cobre ganha liberdade: o BB passa a dar menos fold, faz check-raise um pouco mais (de pouco acima de 10% para pouco acima de 12%) e, num turn específico, lidera a aposta em mais de 25% das vezes, coisa que em chip EV não faz ([GTO Wizard, ICM pós-flop](https://blog.gtowizard.com/how-icm-impacts-postflop-strategy/)).

Os formatos especiais entortam a conta. Em **satélite**, com prêmios iguais, dar fold com AA pré-flop costuma ser correto quando a vaga já está garantida ([GTO Wizard · trecho](https://blog.gtowizard.com/when-is-it-correct-to-fold-aa-preflop/)). Em **PKO**, o bounty pode levar o BF abaixo de 1 (0,82 na primeira mão de um exemplo, ou 45% para o call) ([GTO Wizard](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)); perto da bolha ele não cancela todo o ICM quando a sua vida no torneio está em jogo ([GTO Wizard · trecho](https://blog.gtowizard.com/how-does-icm-impact-pko-strategy/)). E só há bounty a ganhar de quem você cobre (raciocínio).

O próprio ICM é um modelo limitado: olha apenas stacks e prêmios, ignora posição, blinds que sobem e mãos futuras e supõe habilidade igual. O **FGS** (Future Game Simulation) simula algumas mãos à frente antes de aplicar o ICM, com custo que cresce exponencialmente, e o autor de uma das calculadoras cita ganho de só cerca de 0,3% de ROI nas simulações ([ICMIZER · trecho](https://www.icmizer.com/en/blog/how-fgs-future-game-simulation-calculator-works/); [entrevista · trecho](https://www.pokerstrategy.com/news/content/Interview-with-HoldemResources-Calculator-Inventor-Helmuth-Melcher_65746/)).

## O solver resolve a árvore que recebeu

Quase todo solver usa variações do **CFR** (counterfactual regret minimization): o programa joga contra si mesmo, anota quanto teria ganhado a mais com cada ação que não escolheu e passa a usá-la mais. Em jogo de dois jogadores e soma zero, a média das estratégias converge para o equilíbrio; fora disso não há garantia. Para caber no computador, o jogo é cortado: poucos tamanhos de aposta e mãos parecidas agrupadas, o que pode apagar diferenças importantes ([artigo do Pluribus](https://par.nsf.gov/servlets/purl/10119653)).

**No-limit hold'em não está resolvido.** O que está "essencialmente resolvido" é o heads-up **limit**, pelo programa Cepheus em 2015 ([Tammelin et al. · trecho](https://www.ijcai.org/Abstract/15/097)). No no-limit há máquinas melhores que profissionais: o Libratus ganhou 14,7bb a cada 100 mãos no heads-up em 2017 ([CMU · trecho](https://www.cmu.edu/news/stories/archives/2017/january/AI-beats-poker-pros.html); [IJCAI · trecho](https://www.ijcai.org/proceedings/2017/0772.pdf)), e o Pluribus venceu em 6-max, com margem de +48 mbb por jogo contra cinco humanos. O Pluribus concluiu que limp é ruim para todos menos o SB e fez donk bet bem mais que os profissionais ([artigo](https://par.nsf.gov/servlets/purl/10119653)), mas jogava 100bb em formato de cash, e isso não se transfere para stack curto com ante.

A precisão anunciada pela GTO Wizard é de 0,2% a 0,3% do pote nas soluções prontas ([GTO Wizard · trecho](https://blog.gtowizard.com/how-solvers-work/)), e 0,3% de um pote de 5,5bb são 0,017bb. Esse limite vale para o pedaço resolvido, com os ranges fornecidos; erro nos ranges de entrada fica de fora. Em linhas raramente alcançadas as respostas podem ser erráticas, problema que a empresa trata com outro conceito de equilíbrio, o QRE, nas soluções sob medida ([GTO Wizard, QRE](https://blog.gtowizard.com/introducing-quantal-response-equilibrium-the-next-evolution-of-gto/)). Em 2026 chegaram produtos multiway aproximados, com rede neural, cuja distância do equilíbrio o próprio vendedor diz não conseguir calcular no pré-flop ([GTO Wizard · trecho](https://blog.gtowizard.com/gto-wizard-ai-custom-multiway-solving/)), e em agosto foi anunciada uma versão pós-flop com ICM e bounty ([PokerSites · trecho](https://www.pokersites.org/blog/gto-wizard-multiway-icm-bounty-solver-2026)). **Não apareceu auditoria independente de nenhum deles.**

Os erros de leitura valem uma aula. O aluno trata como certa a ação 0,01bb melhor numa mão mista; copia um combo sem olhar a estratégia do range inteiro; usa solução de outro stack, ante, posição ou sem ICM; confia em linhas profundas que quase nunca acontecem; e supõe que a resposta multiway é única e garantida. Há ainda uma armadilha de tela: a frequência exibida pode ignorar a remoção de cartas, e num exemplo de river o call mostrado era 19,8% quando o real era 13,8% ([GTO Wizard, combinatória](https://blog.gtowizard.com/a-beginners-guide-to-poker-combinatorics/)).

## Nas premissas do app, o limite de 15bb é o que cai

| Premissa | Veredito | O que mudar |
|---|---|---|
| RFI 6-max 17 / 20 / 28 / 44 / 40% | Base conservadora, próxima de cash | Rotular; revisar respostas de fold no CO, BTN e SB |
| Push/fold a partir de ~15bb | Não se sustenta como GTO | "Até ~10bb"; acima disso, estratégia mista |
| 3-bet do BB de ~10bb contra open de 2,5bb do BTN | Apoiado como regra de bolso | Dizer que o tamanho segue o open |
| Check com AK em 7-6-5 contra o BB | Defensável como linha principal | Ajustar o texto sobre outs, vantagem e sizing |
| Fold de QTo na bolha contra shove do chip leader | Fold apoiado contra shove de ~44% ou mais tight | Informar o range do vilão no enunciado |

### Ranges de abertura

O arquivo `backend/utils/ranges.js` dá 17,3% (UTG), 20,1% (HJ), 27,6% (CO), 43,9% (BTN) e 39,7% (SB), e o próprio comentário diz que são aproximações sem solver. UTG e BTN ficam perto do cash 6-max 100bb com rake (17,1% e 41,5%) ([RangeConverter](https://rangeconverter.com/free-poker-charts)). Em tabelas de torneio, as colunas equivalentes a UTG, HJ, CO e BTN dão 24,9, 29,7, 36,7 e 57,2% a 100bb ([RangerPro](https://rangerpro.fr/poker-ranges/8-max)) e 23, 28, 36 e 51% a 40bb ([Preflop Wizard · trecho](https://www.preflopwizard.app/blog/mtt-preflop-strategy)), mas a mesma Preflop Wizard dá só 42% no BTN a 100bb. **A direção (abrir mais com ante) está apoiada pela conta do dinheiro morto; o tamanho da diferença não está medido** por nenhum solver 6-max MTT que a pesquisa tenha achado. O "um pouco mais largos" do comentário pode ser modesto demais.

O risco prático está nas respostas de **fold**, já que um range conservador raramente erra ao mandar abrir (raciocínio). O SB com 40% só de raise é uma simplificação, porque as tabelas de MTT jogam muito mais mãos por limp. E esses ranges são de ~100bb: não os aplique em perguntas de 20bb a 30bb. Rotular é mais barato que mudar `RFI_RANGES`, o que obrigaria a revisar `content/`. Uma frase possível: "base conservadora, próxima do cash 100bb; em MTT com ante, abre-se mais, principalmente no CO, no BTN e no SB".

### Push/fold em 15bb

A regra "com cerca de 15bb ou menos, push/fold" está na teoria, nos pontos-chave, no checklist de Feynman e em explicações do quiz de `content/lessons/day_02.json`. A evidência vai contra: com 13bb o BTN ainda faz min-raise em 13,1% das mãos contra 25% de shove ([GTO Wizard](https://blog.gtowizard.com/short-stacked-play-in-mtts/)), e com 14bb o UTG tem mais limp e min-raise do que shove ([GTO Wizard](https://blog.gtowizard.com/how-stack-sizes-change-your-range/)). Uma explicação do nível difícil generaliza que, com stack curto, abrir para desistir contra o shove desperdiça fichas; sob ICM, os shoves mais fracos viram justamente min-raise com fold ([GTO Wizard](https://blog.gtowizard.com/short-stacked-play-in-mtts/)). A conta de pot odds da pergunta continua certa, e nada na pesquisa contradiz o shove de A9o com 12bb no CO, embora também não haja fonte específica para ele.

Texto sugerido: **"até cerca de 10bb, push/fold é uma boa simplificação; entre 10bb e 20bb, a estratégia mistura min-raise, shove e alguns limps"**. A pergunta de 11bb do dia 3 é aceitável como simplificação. Isso responde também à dúvida de coerência com o dia 22: a descrição em `frontend/js/curriculum.js` promete "push/fold intermediário" para 20bb a 30bb, faixa em que a [HoldemResources](https://www.holdemresources.net/hune) considera push/fold quase certamente má ideia. Dá para falar de re-steal all-in ali, sem rotular o jogo como push/fold. O dia 72 ("tabelas de Nash abaixo de 15 BBs") deve avisar que a tabela livre é heads-up e sem big blind ante.

### 3-bet do big blind

A pergunta do dia 3 (A♥Q♦ no BB, open de 2,5bb do BTN, 3-bet de cerca de 10bb) segue a regra de 4x fora de posição ([PokerCoaching](https://pokercoaching.com/blog/preflop-strategy-guide-the-ultimate-guide-to-preflop-bet-sizing/)). A única solução com tamanho declarado que apareceu usa cerca de 12bb e parece ser de cash ([GTO Preflop](https://gtopreflop.com/posts/big-blind-defense)). Com os opens de 2 a 2,3bb típicos de MTT, os mesmos 4x dão 8bb a 9bb. Mantenha, deixando claro que o número é múltiplo do open.

### Check com AK em 7-6-5

Os dias 5 e 7 põem o CO contra o BB num board que já permite straight (98, 84 e 43), terreno ruim para c-bet em posição ([GTO Wizard](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/); [PokerCoaching](https://pokercoaching.com/blog/c-betting-low-card-boards/)). Uma simulação nossa em 7♠6♠5♦, com o range de CO do app e um range de call do BB **suposto**, deu equity de 49,7% para o range do CO, 45,3% para A♥K♦, two pair ou melhor em 5,8% contra 8,9% e straight em 1,2% contra 5,3%. O BB tem **vantagem de nuts, não uma vantagem clara de equity**.

O check é uma boa linha padrão, e as respostas marcadas se sustentam porque as alternativas dão razões claramente ruins. Três ajustes: os "6 outs de overcards" do dia 5 não são limpos, já que parear não ganha de straight, set ou two pair; "o board favorece o BB" fica mais preciso como "o BB tem mais mãos muito fortes"; e "aposta maior e polarizada" deve ser dita como tendência, apoiada pela GTO Wizard em MTT 40bb e contrariada no tamanho pela PokerCoaching a 100bb. Nenhuma fonte dá a frequência de AK nesse spot, então evite ensinar que apostar é erro.

### Fold de QTo por ICM

No dia 6, você tem 12bb no BB com Q♣T♦, o chip leader dá shove do BTN, é a bolha e há dois stacks de 2bb. Em fichas, o call pede 43,1% com big blind ante. Q♣T♦ tem cerca de 57% contra duas cartas quaisquer, 47% contra um range de 44% (o do BTN no app) e **38% contra um range de 22%** (simulação nossa). Logo a frase "em fichas o call teria EV positivo" é falsa se o vilão for tight. Contra duas cartas quaisquer o fold só se justifica com BF acima de 1,77; contra o range de 44%, basta BF acima de 1,15, fácil de superar numa bolha (cálculo próprio). Com o BF médio de 1,6 citado antes, seriam precisos uns 55%: fold claro contra 44% e call marginal contra qualquer mão. Esse 1,6 é só referência, porque o seu stack é curto e stacks curtos têm BF menor; mesmo com 1,28 a 1,4, os valores do stack de 9bb na mesa final citada, o fold contra 44% continua de pé.

O fold marcado como certo se sustenta contra um shove tight ou médio; a frase sobre as fichas é que exige um range largo. Escrever no enunciado que o chip leader dá shove com cerca de 40% a 50% das mãos torna as duas afirmações verdadeiras. O spot também ensina o limite do modelo: num cálculo ilustrativo, os dois stacks de 2bb quase não mudaram o resultado do ICM, porque ele não enxerga que os blinds vão forçá-los a entrar.

## Conclusão

O currículo pede resposta única, e o GTO só a entrega em parte do terreno. Onde há conta (equity necessária, combos, ICM de um all-in com range dado), a pergunta pode ter gabarito numérico. Onde há solver, o gabarito deve ser uma direção ou uma razão, com alternativas claramente piores, e o enunciado precisa dizer formato, ante, stack, range do vilão e se a conta é em fichas ou ICM. Duas das fragilidades achadas nas lições (o limite de 15bb e o EV de QTo) nascem de premissa omitida ou generalizada, não de conta errada. Esses cinco dados no enunciado servem de roteiro para o revisor independente do conteúdo.

A ordem também merece atenção. A introdução ao GTO está no dia 64, mas o MDF já aparece no quiz do dia 3 e na descrição do dia 9; sem renumerar os dias, o que quebraria o progresso salvo, os textos ainda por escrever podem apresentar a ideia em um parágrafo na primeira vez que a usam. A descrição do dia 58 ("frequência de blefe no river: a regra do MDF") mistura os dois lados: MDF é a frequência de quem defende, e a de bluff de quem aposta é *s*/(1+2*s*). Para fechar o que a web não fechou, o próximo passo útil é rodar alguns nós num solver (RFI 6-max MTT com ante e AK em 7-6-5 a 30bb e 40bb), mais do que continuar buscando. Os livros clássicos de teoria (Chen e Ankenman, Acevedo, Brokos) ficaram fora desta pesquisa e são a outra lacuna a cobrir.

## Anexo: push e call Nash heads-up das 169 mãos

**O que a tabela cobre:** o jogo heads-up em que o SB só pode dar shove ou fold e o BB só pode dar call ou fold, em fichas, sem ante ou com ante clássico de 10%, até 20bb ([HoldemResources](https://www.holdemresources.net/hune)). **O que ela não cobre:** big blind ante, ICM, bounty, limp, min-raise, outras posições, mais de dois jogadores, re-jam depois de um raise e stacks acima de 20bb. Numa mesa cheia, quando todos dão fold até o SB, ela serve só de referência aproximada. A própria página avisa que a solução exata é mais complexa e que outras tabelas publicadas diferem um pouco.

**Como ler:** pares na diagonal, mãos suited acima dela e offsuit abaixo (linha K, coluna A é AKo; linha A, coluna K é AKs). Cada número é o **maior stack efetivo, em bb e antes dos blinds, com que a mão ainda dá shove (ou call)**. "20+" significa qualquer stack até 20bb. Só 63s, 53s e 43s têm buracos: "≤2,3; 5,1–7,1" quer dizer shove até 2,3bb e também entre 5,1bb e 7,1bb. Exemplo da própria página, sem ante: stack efetivo de 6bb, o SB tem T3s (limite 7,7, então shove) e o BB tem Q2o (limite 5,6, então fold).

Os valores foram copiados por script das notas de pesquisa e conferidos um a um com a página original em 8 de dezembro de 2026: **676 valores (169 mãos × 4 tabelas), nenhuma diferença**. A única mudança é de formato (grade, vírgula decimal e notação dos buracos). A licença de reuso da tabela não foi conferida.

### SB dá shove, sem ante

| | A | K | Q | J | T | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **A** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ |
| **K** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 19,9 | 19,3 |
| **Q** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 16,3 | 13,5 | 12,7 |
| **J** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 18,6 | 14,7 | 13,5 | 10,6 | 8,5 |
| **T** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 11,9 | 10,5 | 7,7 | 6,5 |
| **9** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 14,4 | 6,9 | 4,9 | 3,7 |
| **8** | 20+ | 18,0 | 13,0 | 13,3 | 17,5 | 20+ | 20+ | 20+ | 20+ | 18,8 | 10,1 | 2,7 | 2,5 |
| **7** | 20+ | 16,1 | 10,3 | 8,5 | 9,0 | 10,8 | 14,7 | 20+ | 20+ | 20+ | 13,9 | 2,5 | 2,1 |
| **6** | 20+ | 15,1 | 9,6 | 6,5 | 5,7 | 5,2 | 7,0 | 10,7 | 20+ | 20+ | 16,3 | ≤2,3; 5,1–7,1 | 2,0 |
| **5** | 20+ | 14,2 | 8,9 | 6,0 | 4,1 | 3,5 | 3,0 | 2,6 | 2,4 | 20+ | 20+ | ≤2,4; 3,8–12,9 | 2,0 |
| **4** | 20+ | 13,1 | 7,9 | 5,4 | 3,8 | 2,7 | 2,3 | 2,1 | 2,0 | 2,1 | 20+ | ≤2,2; 4,9–10,0 | 1,8 |
| **3** | 20+ | 12,2 | 7,5 | 5,0 | 3,4 | 2,5 | 1,9 | 1,8 | 1,7 | 1,8 | 1,6 | 20+ | 1,7 |
| **2** | 20+ | 11,6 | 7,0 | 4,6 | 2,9 | 2,2 | 1,8 | 1,6 | 1,5 | 1,5 | 1,4 | 1,4 | 20+ |

### BB paga, sem ante

| | A | K | Q | J | T | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **A** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ |
| **K** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 17,6 | 15,2 | 14,3 | 13,2 | 12,1 | 11,4 | 10,7 |
| **Q** | 20+ | 20+ | 20+ | 20+ | 20+ | 16,1 | 13,0 | 10,5 | 9,9 | 8,9 | 8,4 | 7,8 | 7,2 |
| **J** | 20+ | 20+ | 19,5 | 20+ | 18,0 | 13,4 | 10,6 | 8,8 | 7,0 | 6,9 | 6,1 | 5,8 | 5,6 |
| **T** | 20+ | 20+ | 15,3 | 12,7 | 20+ | 11,5 | 9,3 | 7,4 | 6,3 | 5,2 | 5,2 | 4,8 | 4,5 |
| **9** | 20+ | 17,1 | 11,7 | 9,5 | 8,4 | 20+ | 8,2 | 7,0 | 5,8 | 5,0 | 4,3 | 4,1 | 3,9 |
| **8** | 20+ | 13,8 | 9,7 | 7,6 | 6,6 | 6,0 | 20+ | 6,5 | 5,6 | 4,8 | 4,1 | 3,6 | 3,5 |
| **7** | 20+ | 12,4 | 8,0 | 6,4 | 5,5 | 5,0 | 4,7 | 20+ | 5,4 | 4,8 | 4,1 | 3,6 | 3,3 |
| **6** | 20+ | 11,0 | 7,3 | 5,4 | 4,6 | 4,2 | 4,1 | 4,0 | 20+ | 4,9 | 4,3 | 3,8 | 3,3 |
| **5** | 20+ | 10,2 | 6,8 | 5,1 | 4,0 | 3,7 | 3,6 | 3,6 | 3,7 | 20+ | 4,6 | 4,0 | 3,6 |
| **4** | 18,3 | 9,1 | 6,2 | 4,7 | 3,8 | 3,3 | 3,2 | 3,2 | 3,3 | 3,5 | 20+ | 3,8 | 3,4 |
| **3** | 16,6 | 8,7 | 5,9 | 4,5 | 3,6 | 3,1 | 2,9 | 2,9 | 2,9 | 3,1 | 3,0 | 20+ | 3,3 |
| **2** | 15,8 | 8,1 | 5,6 | 4,2 | 3,5 | 3,0 | 2,8 | 2,6 | 2,7 | 2,8 | 2,7 | 2,6 | 15,0 |

### SB dá shove, ante de 10%

| | A | K | Q | J | T | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **A** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ |
| **K** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ |
| **Q** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 18,6 | 15,5 | 14,5 |
| **J** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 18,5 | 15,4 | 12,4 | 10,3 |
| **T** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 13,6 | 12,4 | 8,9 | 7,4 |
| **9** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 16,5 | 8,0 | 6,0 | 4,7 |
| **8** | 20+ | 20+ | 14,9 | 15,4 | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 11,8 | 3,3 | 3,0 |
| **7** | 20+ | 18,3 | 11,8 | 9,7 | 10,4 | 12,4 | 16,8 | 20+ | 20+ | 20+ | 15,9 | 3,0 | 2,5 |
| **6** | 20+ | 17,4 | 11,3 | 7,5 | 6,7 | 6,5 | 8,5 | 13,5 | 20+ | 20+ | 18,8 | ≤2,8; 4,7–8,9 | 2,4 |
| **5** | 20+ | 16,4 | 10,3 | 7,1 | 4,9 | 4,2 | 3,8 | 3,3 | 3,0 | 20+ | 20+ | ≤2,9; 3,8–15,2 | 2,4 |
| **4** | 20+ | 15,0 | 9,5 | 6,4 | 4,6 | 3,2 | 2,8 | 2,6 | 2,5 | 2,5 | 20+ | ≤2,6; 4,7–11,5 | 2,2 |
| **3** | 20+ | 14,3 | 8,6 | 5,8 | 4,2 | 3,0 | 2,3 | 2,2 | 2,1 | 2,1 | 2,0 | 20+ | 2,1 |
| **2** | 20+ | 13,3 | 8,1 | 5,5 | 3,7 | 2,7 | 2,2 | 1,9 | 1,8 | 1,9 | 1,7 | 1,6 | 20+ |

### BB paga, ante de 10%

| | A | K | Q | J | T | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **A** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ |
| **K** | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 20+ | 17,4 | 16,4 | 15,1 | 13,9 | 12,9 | 12,3 |
| **Q** | 20+ | 20+ | 20+ | 20+ | 20+ | 18,5 | 14,9 | 12,0 | 11,4 | 10,2 | 9,7 | 8,8 | 8,2 |
| **J** | 20+ | 20+ | 20+ | 20+ | 20+ | 15,4 | 12,2 | 10,0 | 8,1 | 7,9 | 7,0 | 6,6 | 6,4 |
| **T** | 20+ | 20+ | 17,8 | 15,1 | 20+ | 13,0 | 10,6 | 8,5 | 7,2 | 6,0 | 5,9 | 5,5 | 5,1 |
| **9** | 20+ | 19,8 | 13,5 | 10,9 | 9,7 | 20+ | 9,5 | 8,0 | 6,7 | 5,6 | 4,8 | 4,6 | 4,3 |
| **8** | 20+ | 16,1 | 11,3 | 8,8 | 7,7 | 6,9 | 20+ | 7,4 | 6,4 | 5,5 | 4,7 | 4,0 | 3,9 |
| **7** | 20+ | 14,3 | 9,2 | 7,4 | 6,5 | 5,7 | 5,4 | 20+ | 6,0 | 5,5 | 4,7 | 4,0 | 3,6 |
| **6** | 20+ | 12,8 | 8,4 | 6,2 | 5,2 | 4,9 | 4,6 | 4,5 | 20+ | 5,5 | 4,7 | 4,2 | 3,7 |
| **5** | 20+ | 11,8 | 7,8 | 5,9 | 4,5 | 4,1 | 4,0 | 4,0 | 4,1 | 20+ | 5,1 | 4,5 | 3,9 |
| **4** | 20+ | 10,5 | 7,1 | 5,4 | 4,3 | 3,7 | 3,5 | 3,6 | 3,7 | 3,8 | 20+ | 4,2 | 3,8 |
| **3** | 19,1 | 9,9 | 6,7 | 5,0 | 4,2 | 3,6 | 3,2 | 3,2 | 3,3 | 3,5 | 3,3 | 20+ | 3,6 |
| **2** | 18,1 | 9,4 | 6,4 | 4,8 | 3,9 | 3,4 | 3,1 | 2,9 | 3,0 | 3,1 | 3,0 | 2,9 | 16,9 |
