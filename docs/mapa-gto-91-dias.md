# Mapa GTO dos 91 dias

O que cada lição precisa conter. Gerado a partir de `content/mapa-gto.json`; a base é o relatório em `docs/reports/`.
É a especificação das lições, não as lições escritas.

## Premissas

- Formato: MTT 6-max com big blind ante de 1bb (dia 91 é cash).
- Push/fold: boa simplificação até ~10bb; de 10 a 20bb há mistura de min-raise, shove e limp.
- Ranges de abertura: backend/utils/ranges.js, base conservadora de ~100bb.
- Toda pergunta declara: formato, ante, stacks, range do vilão, se a conta é em fichas ou ICM.
- Antes de escrever: conferir no relatório o nível de cada número (exato, aproximação ou só trecho de busca).

## Semana 1

### Dia 1: Pot Odds & Equity

*conta exata.* Decidir um call comparando a equity necessária com a equity da mão.

- **Teoria:** Equity necessária = call ÷ pote final; para uma aposta de s vezes o pote, s/(1+2s); Outs e regra do 2 e do 4 como estimativa; Dinheiro morto melhora o preço; Equity realization: fora de posição a mão realiza menos.
- **Contas:** Aposta de 1/3, 1/2, 3/4 e pot pede 20%, 25%, 30% e 33,3%; Flush draw (9 outs): 19,1% no turn, 19,6% no river, 35,0% vendo as duas; BB contra open de 2x com big blind ante: 18,2%.
- **Fácil:** Calcular a equity necessária. **Médio:** Contar outs limpos e comparar. **Difícil:** BB pré-flop com ante, descontando a realização.
- **Cuidado:** 35% só vale vendo as duas cartas sem pagar de novo; Out que não ganha a mão não conta.

### Dia 2: Ranges Pré-Flop (RFI)

*direção de solver.* Saber o que abrir de cada posição e por que o range cresce até o BTN.

- **Teoria:** RFI: abrir com raise quando todos deram fold; Base do app (~100bb): UTG 17%, HJ 20%, CO 28%, BTN 44%, SB 40%, conservadora; Ante cria dinheiro morto e permite abrir mais, sobretudo CO, BTN e SB; Stack curto encolhe o open e troca mãos especulativas por cartas altas.
- **Contas:** Open de 2,2bb precisa de 46,8% de folds com 2,5bb mortos; sem ante, 59,5%; 1.326 combos: par 6, suited 4, offsuit 12.
- **Fácil:** Abrir ou dar fold com mão clara. **Médio:** A mesma mão em posições diferentes. **Difícil:** Efeito do ante e do stack no range.
- **Cuidado:** CORRIGIR a lição publicada: push/fold até ~10bb, não 15bb; Pergunta de fold no CO, BTN e SB só com mão claramente fora.

### Dia 3: Vantagem de Posição

*direção de solver.* Explicar por que agir por último aumenta o EV e ajustar range e tamanho.

- **Teoria:** Em posição há mais informação, controle do pote e realização de equity; O SB joga sem posição no pós-flop; 3-bet de cerca de 3x o open em posição e 4x fora; A defesa fica perto do MDF em posição e abaixo dele fora.
- **Contas:** Contra open de 2,2bb: 3x são cerca de 6,6bb e 4x cerca de 9bb.
- **Fácil:** Quem tem posição. **Médio:** A mesma mão em posição e fora. **Difícil:** Tamanho de 3-bet contra call.
- **Cuidado:** O tamanho do 3-bet é múltiplo do open, não um número fixo.

### Dia 4: Textura de Board

*direção de solver.* Classificar o board e dizer quem ele favorece.

- **Teoria:** Seco, úmido, pareado, monotone, conectado; Range advantage pede apostar mais vezes; nut advantage pede apostar maior; Ranges e posição pesam antes da textura; Board que já permite straight é o pior para a c-bet.
- **Contas:** Par na mão acerta set ou melhor no flop 11,8% das vezes; Mão suited pega flush draw no flop 10,9% das vezes.
- **Fácil:** Classificar o board. **Médio:** Dizer quem tem nut advantage. **Difícil:** Escolher frequência e tamanho.
- **Cuidado:** 'Favorece o BB' quer dizer que ele tem mais mãos muito fortes, não sempre mais equity.

### Dia 5: Fundamentos da C-Bet

*direção de solver.* Decidir se, quanto e com o quê fazer c-bet.

- **Teoria:** MTT 40bb: BTN aposta ~75% contra o BB e ~50% contra o SB; Fora de posição o agressor desacelera (CO contra BTN, ~25%); Pareado ou desconectado: aposta pequena e frequente; Straight possível ou multiway: apostar menos.
- **Contas:** Bluff puro precisa de s/(1+s) de folds: 1/3 pede 25%, 1/2 pede 33%, pot pede 50%.
- **Fácil:** Folds necessários. **Médio:** A-8-3 contra 7-6-5. **Difícil:** Fora de posição e multiway.
- **Cuidado:** CORRIGIR a lição publicada: os 6 outs de overcards não são limpos; Não ensinar que apostar AK em 7-6-5 é erro.

### Dia 6: Mental Game: Fim do Tilt

*boa prática (sem GTO).* Reconhecer o tilt e ter um protocolo para sair dele.

- **Teoria:** Decisão boa não é o mesmo que resultado bom; Gatilhos: bad beat, injustiça, ego, cansaço; Rotina de reset; Limites e pausas decididos antes da sessão.
- **Contas:** AA contra uma mão qualquer ganha cerca de 85%: perde 1 em cada 7.
- **Fácil:** Identificar o tilt. **Médio:** O que fazer depois de um bad beat. **Difícil:** Decisão de mesa sob emoção, com conta.
- **Cuidado:** Sem GTO aqui; CORRIGIR: na pergunta do QTo, dizer que o chip leader dá shove com 40% a 50% das mãos.

### Dia 7: Revisão Semana 1

*conta exata + direção de solver.* Juntar preço, range, posição e c-bet numa mão inteira.

- **Teoria:** Ordem das perguntas: preço, ranges, posição, board; Revisão dos dias 1 a 5.
- **Contas:** Tabela de equity necessária por tamanho.
- **Fácil:** Uma conta. **Médio:** Duas ideias juntas. **Difícil:** Mão do pré-flop ao flop.
- **Cuidado:** Aplicar os mesmos ajustes dos dias 2 e 5.

## Semana 2

### Dia 8: Mecânica de 3-Bet

*direção de solver.* Montar um 3-bet linear ou polarizado e escolher o tamanho.

- **Teoria:** Linear: das melhores mãos para baixo; polarizado: premiums mais bluffs; Bluffs com blockers, como A5s e K9s; 3x em posição, 4x fora; Stack curto troca call e 3-bet pequeno por shove.
- **Contas:** Um Ás na mão reduz AA de 6 para 3 combos e AK de 16 para 12.
- **Fácil:** Reconhecer o 3-bet de value. **Médio:** Escolher o bluff com blocker. **Difícil:** Posição e stack juntos.
- **Cuidado:** Não há lista pública de solver MTT: ensinar direção, sem frequências.

### Dia 9: Jogando dos Blinds

*conta exata + direção de solver.* Defender o BB pelo preço e entender o jogo do SB.

- **Teoria:** Com ante o BB paga barato e defende muitas mãos; Suited, conectadas e posição ajudam a realizar equity; Contra UTG o BB defende menos que contra BTN; O SB, em MTT, joga muitas mãos e várias por limp.
- **Contas:** Preço contra 2x: 18,2% com big blind ante e 22,2% sem; Contra 2,2x com ante: 20,3%.
- **Fácil:** Calcular o preço. **Médio:** Contra UTG ou contra BTN. **Difícil:** Call ou 3-bet.
- **Cuidado:** A descrição fala em 'defesa com MDF': pré-flop o que manda é preço mais realização.

### Dia 10: Donk Betting

*direção de solver.* Entender por que quase nunca se lidera e quando faz sentido.

- **Teoria:** O BB que pagou tem menos de 45% de equity na maioria dos flops; Donk bet média de 2%, perto de 7% em flops conectados com straight possível; Concentra-se em flops baixos; Multiway o SB lidera mais, perto de 10%.
- **Contas:** Dados de MTT para o BB; multiway é amostra a 100bb.
- **Fácil:** Quem é o agressor. **Médio:** Em qual flop a donk existe. **Difícil:** Lead ou check-raise.
- **Cuidado:** O padrão é check; não ensinar donk para 'descobrir onde está'.

### Dia 11: Check-Raising no Flop

*direção de solver + conta exata.* Escolher mãos de check-raise para value e semi-bluff.

- **Teoria:** Sets e two pair do BB em boards baixos; Semi-bluff com draws que melhoram quando pagos; Contra c-bet maior há menos raise; Board monotone dá mãos fortes ao BB.
- **Contas:** Pote 100, aposta 60, raise para 200: precisa de 55,6% de folds sem equity.
- **Fácil:** Value ou bluff. **Médio:** Folds necessários no raise. **Difícil:** Qual draw usar.
- **Cuidado:** Sem frequência única: depende do board e do tamanho enfrentado.

### Dia 12: Probes no Turn

*direção de solver.* Decidir quando apostar no turn depois do check do agressor.

- **Teoria:** Check do agressor ainda guarda mãos médias e bluffs; Blanks e turns que completam straight favorecem o BB; o Ás é o pior; Range linear aposta pequeno; Range polarizado pode usar overbet ou check.
- **Contas:** Exemplo em T-7-2: no turn de Ás aparece overbet de ~250% do pote ou check.
- **Fácil:** O que é probe bet. **Médio:** Qual turn é bom. **Difícil:** Tamanho conforme o formato do range.
- **Cuidado:** Fontes são de cash 100bb: dizer isso na lição.

### Dia 13: Implied Odds

*conta exata.* Calcular quanto é preciso ganhar depois para um call valer.

- **Teoria:** Implied odds e reverse implied odds; Dependem do stack atrás; Draw escondido recebe mais; Stack curto quase elimina implied odds.
- **Contas:** Pote 10, aposta 10, 9 outs com uma carta: faltam ganhar ~22bb quando acertar; Set no flop: 11,8%.
- **Fácil:** Reconhecer implied odds. **Médio:** Calcular quanto falta ganhar. **Difícil:** Stack insuficiente ou draw dominado.
- **Cuidado:** Regras do tipo '15 vezes o call' são de bolso, não GTO.

### Dia 14: Revisão Semana 2

*direção de solver + conta exata.* Analisar mãos com 3-bet, check-raise, donk e probe.

- **Teoria:** Revisão dos dias 8 a 13; Quem é o agressor e quem tem posição em cada street.
- **Contas:** Preço, alpha do raise e implied odds.
- **Fácil:** Identificar a linha. **Médio:** Escolher a ação e o motivo. **Difícil:** Mão de três streets.
- **Cuidado:** Respostas devem ter motivo claro, não frequência inventada.

## Semana 3

### Dia 15: Delayed C-Bet

*direção de solver.* Usar o check no flop para apostar melhor no turn.

- **Teoria:** Check protege o range de check; Mãos médias e alguns bluffs seguem no range; Bons turns: os que melhoram o seu range ou dão equity; Delayed c-bet não é desistência.
- **Contas:** Bluff no turn: mesma conta s/(1+s).
- **Fácil:** O que é delayed c-bet. **Médio:** Escolher o turn. **Difícil:** Mão para apostar contra mão para dar check.
- **Cuidado:** Fontes de cash 100bb; sem frequência de MTT.

### Dia 16: Barreling no Turn

*direção de solver + conta exata.* Escolher os turns em que vale continuar apostando.

- **Teoria:** Seguir quando o turn melhora o seu range ou dá equity ao bluff; Frear quando completa os draws do vilão; Quanto mais tarde a street, menor a fração de bluffs; Semi-bluff precisa de menos folds.
- **Contas:** Shove de pot: com 20% de equity precisa de 28,6% de folds; bluff puro, 50%; Três apostas de pot: value de 29,6% no flop, 44,4% no turn, 66,7% no river.
- **Fácil:** Turn bom ou ruim. **Médio:** Folds necessários no semi-bluff. **Difícil:** Planejar flop e turn.
- **Cuidado:** Heurística qualitativa: não há frequência de turn em MTT.

### Dia 17: Blockers e Combinatória

*conta exata.* Contar combos e usar blockers como desempate.

- **Teoria:** Par 6, suited 4, offsuit 12 combos; Cartas conhecidas removem combos; Bom bluff bloqueia os calls e deixa os folds; Bom bluff-catcher bloqueia o value.
- **Contas:** AA cai de 6 para 3 e AK de 16 para 12 com um Ás visto; Com uma carta do par no board, sobram 3 combos de set.
- **Fácil:** Contar combos. **Médio:** Remoção pelo board. **Difícil:** Escolher entre dois bluffs.
- **Cuidado:** Blocker desempata mãos parecidas, não salva ação ruim.

### Dia 18: Value Betting no River

*conta exata + direção de solver.* Extrair valor de mãos que ganham mais da metade quando pagas.

- **Teoria:** No river em posição, apostar vale se ganha mais de 50% quando paga; Tamanho conforme o que o vilão consegue pagar; River que completa straight exige mão mais forte para thin value; Contra range de nuts ou ar, o check pode render mais.
- **Contas:** Ganho da aposta = frequência de call × (2 × equity quando paga − 1) × aposta.
- **Fácil:** Value ou showdown. **Médio:** Thin value em blank. **Difícil:** River que completa draw.
- **Cuidado:** A regra dos 50% supõe que não há raise.

### Dia 19: Bluff Catching

*conta exata.* Decidir o call no river com mão que só ganha de bluff.

- **Teoria:** O call vale se a fração de bluffs passa de s/(1+2s); MDF é do range inteiro, não de uma mão; Blockers escolhem quais bluff-catchers pagam; Contra quem blefa pouco, dar mais fold.
- **Contas:** Meio pote pede 25% de bluffs; pot pede 33,3%.
- **Fácil:** Calcular o preço. **Médio:** Estimar combos de bluff. **Difícil:** Escolher o melhor bluff-catcher.
- **Cuidado:** 'Linha inconsistente' é leitura de adversário, não GTO.

### Dia 20: Overbets e Polarização

*conta exata + direção de solver.* Reconhecer quando apostar mais que o pote.

- **Teoria:** Pede range polarizado, nut advantage e vilão capped; Geometric sizing divide o stack em frações iguais; Aposta maior comporta mais bluffs.
- **Contas:** 150% do pote: 37,5% de bluffs e alpha de 60%; 200%: 40% e 66,7%; Jogo de river meio nuts, meio ar: pot rende 7,5 de 10bb; 2x pot, 8,33.
- **Fácil:** Quem está capped. **Médio:** Calcular a proporção de bluffs. **Difícil:** Overbet ou aposta média.
- **Cuidado:** Ótimo para ranges perfeitamente polarizados, que são raros.

### Dia 21: Revisão Semana 3

*conta exata + direção de solver.* Jogar mãos do flop ao river com um plano.

- **Teoria:** Revisão dos dias 15 a 20; Cada street estreita os ranges.
- **Contas:** Proporções de value e bluff por street.
- **Fácil:** Uma street. **Médio:** Plano de duas streets. **Difícil:** Mão completa com blockers.
- **Cuidado:** Declarar stack, posição e range do vilão em cada mão.

## Semana 4

### Dia 22: Estratégia 20-30 BBs

*direção de solver.* Jogar com 20 a 30bb: open pequeno, re-steal e SPR baixo.

- **Teoria:** Não é faixa de push/fold: open de 2 a 2,1bb; Pares pequenos saem das primeiras posições; Re-steal all-in contra open largo; SPR baixo: top pair pesa muito mais.
- **Contas:** SPR no flop com open de 2,3bb e call do BB: 6,2 com 40bb e 2,9 com 20bb.
- **Fácil:** O que muda no open. **Médio:** Quando o re-steal faz sentido. **Difícil:** Pós-flop com SPR ~3.
- **Cuidado:** A descrição 'push/fold intermediário' contradiz a pesquisa: push/fold fica razoável até ~10bb.

### Dia 23: Estratégia de Bolha

*ICM.* Pressionar ou se proteger na bolha conforme o stack.

- **Teoria:** Bubble factor: o que se perde ÷ o que se ganha em dinheiro; O stack médio diante de quem o cobre é quem mais sofre; O líder pressiona, mas também sofre contra o segundo; Stack curto pode precisar arriscar.
- **Contas:** Equity necessária = BF/(BF+1); BF 1,6 pede 61,5% sem dinheiro morto.
- **Fácil:** Quem deve apertar. **Médio:** Converter BF em equity. **Difícil:** Shove ou call com três stacks diferentes.
- **Cuidado:** 'O líder pode tudo' é mito; Dizer prêmios, stacks e range do vilão.

### Dia 24: Introdução ao ICM

*ICM.* Calcular ICM com poucos jogadores e explicar o resultado.

- **Teoria:** Fichas não valem dinheiro de forma linear; Malmuth-Harville: 1º pela fatia das fichas, depois repete; A ficha perdida vale mais que a ganha; O modelo ignora posição, blinds e habilidade.
- **Contas:** Stacks 5.000/2.500/1.500/1.000, prêmios 50/30/20: 37,28 / 27,73 / 20,45 / 14,54.
- **Fácil:** Ler as equities. **Médio:** Calcular a chance de 1º. **Difícil:** Comparar antes e depois de um all-in.
- **Cuidado:** O líder tem 50% das fichas e só 37% do dinheiro.

### Dia 25: Defesa de Blinds com Antes

*conta exata + direção de solver.* Usar o ante para defender mais e melhor.

- **Teoria:** O ante baixa o preço do BB; A defesa fica muito larga, principalmente contra o BTN; Mãos suited e conectadas realizam melhor; Com ~10bb a defesa encolhe.
- **Contas:** 18,2% com ante contra 22,2% sem; Realizando 70%, é preciso cerca de 26% de equity bruta.
- **Fácil:** Preço com e sem ante. **Médio:** Qual mão realiza melhor. **Difícil:** Defesa por stack.
- **Cuidado:** Os percentuais de defesa vêm de fonte sem solver identificado: ensinar a direção.

### Dia 26: Estratégia de Mesa Final

*ICM.* Ajustar a agressão pelo stack relativo e pelos saltos de prêmio.

- **Teoria:** BF muda com o par de jogadores; No pós-flop, apostas grandes viram pequenas e calls marginais viram fold; Quem cobre ganha liberdade; Stack curto tem BF menor.
- **Contas:** Mesa de 8: 2º (37bb) contra líder (41bb) tem BF 2,06 e pede 67%; contra o short, ~53%.
- **Fácil:** Quem sofre mais. **Médio:** Fichas contra dinheiro. **Difícil:** Pós-flop com ICM.
- **Cuidado:** Números de um exemplo específico, não valem para toda mesa final.

### Dia 27: Flatting vs 3-Bet/Jam

*direção de solver.* Escolher entre call, 3-bet e shove pelo stack.

- **Teoria:** Stack curto e ICM reduzem o call; O BB é a exceção por causa do preço; Shove nega a realização do vilão; Fundo, o call em posição volta.
- **Contas:** BTN 15bb contra open early, sem ICM: call 6,6% e shove 8,5%.
- **Fácil:** Qual ação some com stack curto. **Médio:** BB contra SB ou BTN. **Difícil:** Efeito do ICM.
- **Cuidado:** Não há ranges de re-jam publicados que a pesquisa tenha achado.

### Dia 28: Revisão Semana 4

*ICM.* Resolver spots de ICM com premiação declarada.

- **Teoria:** Revisão dos dias 22 a 27; Sempre separar a conta em fichas da conta em dinheiro.
- **Contas:** BF/(BF+1) e exemplo de quatro jogadores.
- **Fácil:** Identificar a pressão. **Médio:** Equity necessária. **Difícil:** Mesa final completa.
- **Cuidado:** Sem prêmios e stacks no enunciado não há resposta única.

## Semana 5

### Dia 29: Player Profiling

*exploração.* Classificar o adversário e escolher o desvio da linha base.

- **Teoria:** Tight ou loose, passivo ou agressivo; GTO é o ponto de partida; Desviar só com evidência; Todo desvio abre um contra-exploit.
- **Contas:** VPIP e PFR descrevem o estilo; amostra pequena engana.
- **Fácil:** Classificar o perfil. **Médio:** Escolher o ajuste. **Difícil:** Ajuste com pouca informação.
- **Cuidado:** Sem amostra, voltar à linha base.

### Dia 30: Exploitando Nits

*exploração + conta exata.* Ganhar dos jogadores muito tight.

- **Teoria:** Roubar mais os blinds deles; Dar mais fold quando agridem; Menos thin value; Bluff funciona mais quando eles dão fold demais.
- **Contas:** Open de 2,2bb lucra por si se o fold passa de 46,8% (com big blind ante).
- **Fácil:** Reconhecer o nit. **Médio:** Quando roubar. **Difícil:** Contra o 3-bet dele.
- **Cuidado:** 3-bet de nit costuma ser forte: não pagar por inércia.

### Dia 31: Exploitando Fish

*exploração.* Ganhar de quem paga demais.

- **Teoria:** Value bet maior e mais fino; Blefar muito menos; Isolar limps com mãos que dominam; Pot grande com mão forte.
- **Contas:** Se o fold dele fica abaixo de s/(1+s), o bluff puro perde.
- **Fácil:** Reconhecer a calling station. **Médio:** Tamanho de value. **Difícil:** Quando ainda vale blefar.
- **Cuidado:** A descrição 'nunca blefar' exagera: blefar muito menos.

### Dia 32: Exploitando Maniacs

*exploração.* Lidar com quem aposta e aumenta demais.

- **Teoria:** Ampliar os bluff-catchers; Dar check com mãos fortes para ele blefar; Blefar menos; Com ICM, a variância custa dinheiro.
- **Contas:** Se ele blefa mais que s/(1+2s), o call lucra.
- **Fácil:** Reconhecer o maniac. **Médio:** Call ou raise. **Difícil:** Maniac na bolha.
- **Cuidado:** Trapping em board com muitos draws entrega cartas de graça.

### Dia 33: Reads e Tells

*boa prática (sem GTO) + exploração.* Usar padrões de aposta e comportamento sem se enganar.

- **Teoria:** Padrão de tamanho informa mais que gestos; Tempo de ação é pista fraca; Confirmar com showdown; Uma pista ajusta, não substitui a conta.
- **Contas:** Sem contas próprias.
- **Fácil:** Reconhecer um padrão. **Médio:** Pesar a pista. **Difícil:** Pista contra preço.
- **Cuidado:** A pesquisa não cobriu tells: sem números.

### Dia 34: Table Selection

*boa prática (sem GTO).* Escolher o torneio certo.

- **Teoria:** Em MTT a mesa é sorteada: escolhe-se o torneio; Field, estrutura de blinds, rake e buy-in; Horário e fadiga; Late registration muda o stack em blinds.
- **Contas:** Rake percentual = taxa ÷ buy-in total.
- **Fácil:** Comparar rake. **Médio:** Comparar estruturas. **Difícil:** Montar a grade.
- **Cuidado:** O título fala em mesa; o conteúdo precisa falar de torneio.

### Dia 35: Revisão Semana 5

*exploração.* Aplicar perfis e ajustes em mãos.

- **Teoria:** Revisão dos dias 29 a 34; Linha base primeiro, desvio depois.
- **Contas:** Folds necessários contra cada perfil.
- **Fácil:** Perfil. **Médio:** Ajuste. **Difícil:** Mão completa contra um perfil.
- **Cuidado:** Dizer no enunciado o que se sabe do vilão.

## Semana 6

### Dia 36: 4-Bet e 5-Bet

*conta exata + direção de solver.* Decidir 4-bet e 5-bet pelo stack e pelos blockers.

- **Teoria:** 4-bet de value e bluffs com blockers, como Ax suited; Em posição o 4-bet pode ser menor; Stack médio transforma o 4-bet em shove; 5-bet quase sempre é all-in.
- **Contas:** Open 2,2, 3-bet do BB para 8, 4-bet para 18: bluff sem equity precisa de 57,5% de folds.
- **Fácil:** Value contra bluff. **Médio:** Folds necessários. **Difícil:** Stack que muda a ação.
- **Cuidado:** Sem fonte de qualidade para ranges de 4-bet: não apresentar lista como GTO.

### Dia 37: Squeeze Play

*conta exata + direção de solver.* Fazer squeeze com tamanho e mãos certos.

- **Teoria:** O caller deixa dinheiro morto; Quem só pagou costuma estar capped; Mais callers, tamanho maior; Stack curto: shove.
- **Contas:** Open 2,2 e um call, BB aumenta para 10bb: precisa de 56,6% de folds sem equity.
- **Fácil:** O que é squeeze. **Médio:** Folds necessários. **Difícil:** Mão e stack certos.
- **Cuidado:** Sem fonte de ranges de squeeze.

### Dia 38: Steals e Resteal

*conta exata + direção de solver.* Roubar blinds e devolver o roubo na hora certa.

- **Teoria:** O ante torna o steal mais lucrativo; Quanto mais perto do BTN, mais steal; Re-steal contra quem abre largo; Blockers ajudam o re-steal.
- **Contas:** Open de 2,2bb: 46,8% de folds com ante, 59,5% sem.
- **Fácil:** Folds necessários. **Médio:** Posição do steal. **Difícil:** Re-steal por stack.
- **Cuidado:** A defesa real do adversário manda mais que a conta mínima.

### Dia 39: Limp-Raise e Limp-Call

*direção de solver.* Saber quando o limp faz parte de uma boa estratégia.

- **Teoria:** No SB de MTT o limp é comum; Com ~14bb um solver usa limp até no UTG, com AA e KK; Range de limp precisa de mãos fortes para se proteger; Limp-raise e limp-call têm mãos diferentes.
- **Contas:** UTG 14bb num estudo: limp 4,6% e min-raise 7,5%.
- **Fácil:** Quando o limp existe. **Médio:** Proteger o range. **Difícil:** Limp-raise ou limp-call.
- **Cuidado:** A conclusão 'limp é ruim fora do SB' é de cash 100bb: não aplicar a stack curto.

### Dia 40: Multi-Way Pré-Flop

*direção de solver + conta exata.* Ajustar o pré-flop quando há vários jogadores.

- **Teoria:** Com 3 ou mais não há garantia GTO; Mãos que fazem nuts sobem de valor; O preço melhora e a realização piora; Squeeze maior.
- **Contas:** BB contra open 2,2 e um call, com ante: 14,8%.
- **Fácil:** Preço multiway. **Médio:** Qual mão ganha valor. **Difícil:** Call, squeeze ou fold.
- **Cuidado:** Preço bom não salva mão dominada.

### Dia 41: Ajustes por Stack Depth

*direção de solver + conta exata.* Mudar a estratégia conforme o stack.

- **Teoria:** O SPR define quanto uma mão média pode investir; Fundo, suited e conectadas valem mais; Curto, cartas altas e shove; Geometric sizing.
- **Contas:** SPR 4 em duas streets: pot e pot; SPR 6,2 com 40bb e 2,9 com 20bb.
- **Fácil:** Calcular SPR. **Médio:** Que mão sobe ou desce. **Difícil:** Plano de apostas pelo stack.
- **Cuidado:** Não usar o range de 100bb com 20bb.

### Dia 42: Revisão Semana 6

*conta exata + direção de solver.* Revisar o pré-flop avançado.

- **Teoria:** Revisão dos dias 36 a 41; Stack e posição antes da mão.
- **Contas:** Alpha de 4-bet, squeeze e steal.
- **Fácil:** Uma ação. **Médio:** Ação e tamanho. **Difícil:** Mão com stack e posição variáveis.
- **Cuidado:** Sem listas de solver inventadas.

## Semana 7

### Dia 43: C-Bet em Multi-Way

*direção de solver.* Apostar menos e melhor em pote multiway.

- **Teoria:** O agressor dá check mais vezes; Apostas grandes quase somem; A defesa se divide entre os jogadores; Bluff precisa de equity.
- **Contas:** Estudo 100bb: check 11% mais vezes; pot-size cai de 18% para 1,3%.
- **Fácil:** Mais ou menos c-bet. **Médio:** Qual mão aposta. **Difícil:** Board e posição multiway.
- **Cuidado:** Amostra pequena de um estudo; dizer a premissa.

### Dia 44: Range Advantage no Flop

*direção de solver.* Identificar quem tem vantagem de range e de nuts.

- **Teoria:** Range advantage: mais equity no conjunto; Nut advantage: mais mãos muito fortes; Podem estar com jogadores diferentes; Assento do agressor muda a força do range.
- **Contas:** Exemplo 7-6-5 (range de call suposto): CO 49,7% e BB com mais straights.
- **Fácil:** Definir os dois. **Médio:** Quem tem cada um. **Difícil:** Converter em frequência e tamanho.
- **Cuidado:** A simulação usa um range suposto: declarar.

### Dia 45: Tamanhos de Aposta no Flop

*direção de solver + conta exata.* Escolher o tamanho da aposta no flop.

- **Teoria:** Pequeno em board seco ou pareado; Maior e polarizado quando há straight possível, como tendência; Em pote 3-bet em posição os tamanhos caem; Overbet pede nut advantage.
- **Contas:** Alpha e MDF por tamanho.
- **Fácil:** Tamanho em board seco. **Médio:** Pote 3-bet. **Difícil:** Dois tamanhos no mesmo board.
- **Cuidado:** Fontes divergem sobre o tamanho em boards baixos conectados.

### Dia 46: Slow Playing

*direção de solver.* Saber quando o check com mão forte rende mais.

- **Teoria:** Check protege o range de check; Vale quando você bloqueia o que pagaria; Board seco aceita mais slow play; Board com draws pede aposta.
- **Contas:** Compare o EV das duas linhas, não o medo.
- **Fácil:** O que é slow play. **Médio:** Board bom ou ruim. **Difícil:** Slow play contra range polarizado.
- **Cuidado:** Não é regra para toda mão forte.

### Dia 47: Semi-Bluffs no Flop

*conta exata.* Usar draws para pressionar com a conta certa.

- **Teoria:** Semi-bluff ganha pelo fold e pela equity; Quanto mais equity, menos folds precisa; Nem todo draw deve apostar; Blockers e backdoors desempatam.
- **Contas:** Shove de pot: 35% de equity já lucra sem fold; 20% precisa de 28,6%; Flush draw: 35,0% vendo turn e river.
- **Fácil:** Contar outs. **Médio:** Folds necessários. **Difícil:** Apostar, pagar ou desistir.
- **Cuidado:** A conta de shove supõe all-in; com stack atrás muda.

### Dia 48: Board Coverage e Equity

*direção de solver + conta exata.* Ter mãos que acertam boards diferentes.

- **Teoria:** Cobertura evita ficar capped; Suited connectors cobrem boards médios; Cobertura vale mais com stack fundo; Range muito estreito fica previsível.
- **Contas:** Combos por categoria no board.
- **Fácil:** O que é cobertura. **Médio:** Onde o range não acerta. **Difícil:** Ajuste de range.
- **Cuidado:** Direção conceitual, sem frequência medida.

### Dia 49: Revisão Semana 7

*direção de solver.* Revisar flops e frequências.

- **Teoria:** Revisão dos dias 43 a 48; Ranges, posição, board, SPR, jogadores.
- **Contas:** Alpha, MDF e combos.
- **Fácil:** Ler o flop. **Médio:** Frequência e tamanho. **Difícil:** Spot multiway ou 3-bet.
- **Cuidado:** Frequências sempre como aproximação.

## Semana 8

### Dia 50: Turn Card Analysis

*direção de solver.* Classificar o turn e ver quem ele ajuda.

- **Teoria:** Blank, completa draw, pareia, overcard; O turn muda nuts e equity; Sua história no flop limita o range; SPR decide o que ainda cabe.
- **Contas:** Exemplo T-7-2: o Ás é o pior turn para o BB.
- **Fácil:** Classificar o turn. **Médio:** Quem melhorou. **Difícil:** Nova frequência e tamanho.
- **Cuidado:** Exemplo de cash 100bb.

### Dia 51: Second Barrel Strategy

*direção de solver.* Decidir o segundo barrel.

- **Teoria:** Continuar com value forte e bluffs com equity; Dar check com mãos médias; Turn que dá nuts ao vilão freia; Planejar o river antes.
- **Contas:** Proporção de value maior que no flop.
- **Fácil:** Apostar ou dar check. **Médio:** Qual bluff continua. **Difícil:** Plano até o river.
- **Cuidado:** Sem frequência de turn específica de MTT.

### Dia 52: Turn Check-Raise

*direção de solver + conta exata.* Usar o check-raise no turn com o range certo.

- **Teoria:** Range polarizado: nuts e draws fortes; SPR baixo transforma em all-in; Bloquear o value do vilão ajuda; Linha mais rara que no flop.
- **Contas:** Folds necessários = risco ÷ (risco + pote antes do raise).
- **Fácil:** Value ou bluff. **Médio:** Folds necessários. **Difícil:** SPR e blockers.
- **Cuidado:** Sem dado de frequência: dizer que é qualitativo.

### Dia 53: Pot Control no Turn

*direção de solver.* Frear com mãos médias pelo motivo certo.

- **Teoria:** Range condensado prefere check; Showdown value tem valor; Check em posição controla o pote; Check não é rendição.
- **Contas:** Apostar por value só com mais de 50% quando paga, sem raise.
- **Fácil:** Que mão é média. **Médio:** Apostar ou dar check. **Difícil:** Check e decisão no river.
- **Cuidado:** Medo não é critério: comparar o EV.

### Dia 54: Float Play

*conta exata + direção de solver.* Pagar no flop para tomar o pote depois, com plano.

- **Teoria:** Float pede posição; Backdoor draws e overcards dão equity; Plano: o que fazer no turn; Em posição a defesa fica perto do MDF.
- **Contas:** Contra 1/3 do pote o MDF é 75%; contra meio pote, 66,7%.
- **Fácil:** O que é float. **Médio:** Escolher a mão. **Difícil:** Turn depois do float.
- **Cuidado:** MDF não é cota por mão.

### Dia 55: Flush e Straight Draws

*conta exata.* Jogar flush e straight draws no turn com preço correto.

- **Teoria:** Contar outs limpos; Pagar pelo preço ou por implied odds; Semi-bluff como alternativa; Draw ao nuts contra draw dominado.
- **Contas:** Com uma carta: 4 outs 8,7%; 8 outs 17,4%; 9 outs 19,6%; 15 outs 32,6% (no river).
- **Fácil:** Contar outs. **Médio:** Preço contra equity. **Difícil:** Draw com board pareado.
- **Cuidado:** Com board pareado há outs que não ganham.

### Dia 56: Revisão Semana 8

*conta exata + direção de solver.* Resolver spots de turn.

- **Teoria:** Revisão dos dias 50 a 55; O turn define o que o river pode ser.
- **Contas:** Preço, semi-bluff e combos.
- **Fácil:** Classificar. **Médio:** Decidir. **Difícil:** Planejar o river.
- **Cuidado:** Declarar SPR e ranges.

## Semana 9

### Dia 57: River Bet Sizing Avançado

*conta exata + direção de solver.* Escolher o tamanho no river pela composição do range.

- **Teoria:** Polarizado aposta grande; Linear ou médio aposta pequeno; Thin value pede tamanho que mãos piores paguem; Geometric sizing planeja desde o flop.
- **Contas:** Tabela de value : bluff por tamanho.
- **Fácil:** Grande ou pequeno. **Médio:** Proporção de bluffs. **Difícil:** Dois tamanhos no mesmo spot.
- **Cuidado:** Convenção: 'linear' é das melhores para baixo.

### Dia 58: Frequência de Blefe no River

*conta exata.* Separar a defesa (MDF) da frequência de bluff.

- **Teoria:** MDF é de quem defende: 1/(1+s); Fração de bluffs é de quem aposta: s/(1+2s); Alpha: folds que o bluff puro precisa; MDF muda com equity e valor de check dos bluffs.
- **Contas:** Meio pote: MDF 66,7% e 25% de bluffs; pot: 50% e 33,3%.
- **Fácil:** Qual número usar. **Médio:** Calcular value : bluff. **Difícil:** Quando o MDF não vale.
- **Cuidado:** A descrição 'a regra do MDF' mistura os dois lados: ajustar o texto.

### Dia 59: River Check-Raise Bluff

*conta exata + direção de solver.* Usar o check-raise de bluff no river com critério.

- **Teoria:** Linha rara; Pede blockers do value do vilão; Sua linha precisa conter value; Contra quem não dá fold, não fazer.
- **Contas:** Pote 100, aposta 60, raise para 200: 55,6% de folds.
- **Fácil:** Folds necessários. **Médio:** Escolher o blocker. **Difícil:** A história é coerente?.
- **Cuidado:** Sem frequência de solver.

### Dia 60: Triple Barrel Bluffs

*conta exata + direção de solver.* Blefar em três streets com história coerente.

- **Teoria:** Mãos sem showdown value; Equity no flop e turn, blocker no river; Mais bluffs cedo, menos no river; Desistir também é plano.
- **Contas:** Apostando pot: value de 29,6%, 44,4% e 66,7% por street.
- **Fácil:** Candidato a bluff. **Médio:** Seguir no turn. **Difícil:** Triple barrel ou desistir.
- **Cuidado:** A regra um terço, metade, dois terços vale só para tamanhos grandes.

### Dia 61: Thin Value no River

*conta exata + direção de solver.* Apostar fino sem se expor.

- **Teoria:** Mais de 50% quando paga; Tamanho pequeno amplia o call; Blank facilita o thin value; Fora de posição o raise pesa.
- **Contas:** Pagam 10 combos: ganhando de 6, aposta vale; de 4, não.
- **Fácil:** Value ou check. **Médio:** Escolher o tamanho. **Difícil:** Thin value fora de posição.
- **Cuidado:** Contar combos que pagam, não os que existem.

### Dia 62: Jam Lines no River

*conta exata + direção de solver.* Saber quando o all-in no river rende mais.

- **Teoria:** Range polarizado e nut advantage; Vilão capped; Bluffs com blockers; O ICM reduz o all-in.
- **Contas:** Pot 10, 40bb atrás, 40% de nuts: pot no turn e pot no river rendem 9,0bb; um shove único, 7,2bb.
- **Fácil:** Quando shovar. **Médio:** Proporção de bluffs. **Difícil:** Shove ou aposta menor.
- **Cuidado:** O exemplo é de um jogo simplificado.

### Dia 63: Revisão Semana 9

*conta exata + direção de solver.* Resolver spots completos de river.

- **Teoria:** Revisão dos dias 57 a 62; Contar combos de value e bluff.
- **Contas:** Tabela de alpha, MDF e value : bluff.
- **Fácil:** Preço. **Médio:** Combos. **Difícil:** Decisão com blockers.
- **Cuidado:** Ranges declarados no enunciado.

## Semana 10

### Dia 64: Introdução ao GTO

*conta exata + direção de solver.* Explicar o que é GTO e o que ele não garante.

- **Teoria:** Equilíbrio de Nash e exploitability; Não perder em média só vale com dois jogadores e soma zero; Em MTT é uma linha base aproximada; Pedra, papel e tesoura como imagem.
- **Contas:** Jogo de river: o vilão paga metade, 1/3 das apostas é bluff e você leva 7,5 de 10bb.
- **Fácil:** Definições. **Médio:** O jogo de river. **Difícil:** Onde a garantia some.
- **Cuidado:** No-limit hold'em não está resolvido.

### Dia 65: Frequency-Based Thinking

*conta exata + direção de solver.* Pensar em range e frequência, não em uma mão.

- **Teoria:** Estratégia é a regra para todas as mãos; Frequências escondem a mão; Alpha e MDF ligam os dois lados; Aleatorizar na prática.
- **Contas:** MDF e alpha somam 100%.
- **Fácil:** Range ou mão. **Médio:** Frequência de defesa. **Difícil:** Montar o range de aposta.
- **Cuidado:** Frequência exata importa menos que a direção.

### Dia 66: Mixed Strategies

*conta exata.* Entender por que o solver mistura ações.

- **Teoria:** Ações misturadas têm o mesmo EV; A mistura deixa o vilão indiferente; O empate é com a alternativa, não com zero; Ação de 0% com EV menor é o erro real.
- **Contas:** Jogo de river: bluff vale o mesmo que desistir; call, o mesmo que fold.
- **Fácil:** Por que misturar. **Médio:** Qual erro custa. **Difícil:** Calcular a indiferença.
- **Cuidado:** GTO não lucra com todo erro do vilão.

### Dia 67: GTO vs Exploitative

*exploração + direção de solver.* Decidir quando sair do equilíbrio.

- **Teoria:** Equilíbrio protege; exploit ganha mais; Desvio pede evidência; Risco de contra-exploit; Com ICM, o erro do vilão pode custar a você.
- **Contas:** Exemplo ICM: GTO perde ~US$ 354 contra calling station e ganha ~US$ 58 contra nit.
- **Fácil:** Seguir ou desviar. **Médio:** Direção do desvio. **Difícil:** Exploit sob ICM.
- **Cuidado:** Número de um experimento específico.

### Dia 68: Usando Solvers

*direção de solver.* Ler a saída de um solver sem se enganar.

- **Teoria:** CFR em linguagem simples; O solver resolve a árvore e os ranges que recebeu; Precisão vale só para o pedaço resolvido; Frequência na tela pode ignorar remoção de cartas.
- **Contas:** 0,3% de um pote de 5,5bb são 0,017bb.
- **Fácil:** O que é uma solução. **Médio:** Erro de leitura. **Difícil:** Solução errada para o spot.
- **Cuidado:** Texto genérico para qualquer solver, não só PioSolver.

### Dia 69: Node Locking

*exploração + direção de solver.* Entender node locking e seus riscos.

- **Teoria:** Travar a frequência do vilão num ponto; O solver responde com o exploit máximo; Travamento errado gera resposta errada; Usar só com amostra.
- **Contas:** Se o vilão dá fold acima do alpha, todo bluff lucra.
- **Fácil:** O que é node locking. **Médio:** Efeito de um travamento. **Difícil:** Quando não confiar.
- **Cuidado:** A pesquisa não leu fonte específica: pesquisar antes de escrever.

### Dia 70: Revisão Semana 10

*conta exata + direção de solver.* Aplicar GTO em spots.

- **Teoria:** Revisão dos dias 64 a 69; Linha base, evidência, desvio.
- **Contas:** Indiferença, MDF, alpha.
- **Fácil:** Conceito. **Médio:** Aplicação. **Difícil:** Exploit justificado.
- **Cuidado:** Não tratar frequência como lei.

## Semana 11

### Dia 71: ICM Avançado

*ICM.* Ver quando chip EV e $EV divergem.

- **Teoria:** Risk premium; BF muda com cada adversário; No pós-flop as apostas encolhem; FGS corrige só em parte.
- **Contas:** Mesa de 4: BF 2,91 pede 74,4%; 1,80 pede 64,2%; 1,29 pede 56,4%.
- **Fácil:** Fichas ou dinheiro. **Médio:** Equity por adversário. **Difícil:** Pós-flop sob ICM.
- **Cuidado:** ICM ignora posição e blinds futuros.

### Dia 72: Nash em Push/Fold

*conta exata.* Usar a tabela Nash de push/fold sabendo o que ela cobre.

- **Teoria:** Equilíbrio do jogo restrito a all-in ou fold; Boa simplificação até ~10bb; Quem shova usa mais mãos que quem paga, de 5bb para cima; Ante alarga os dois ranges.
- **Contas:** 10bb sem ante: SB shova 58,4% e BB paga 37,3%.
- **Fácil:** Ler a tabela. **Médio:** Shove e call. **Difícil:** Quando a tabela não vale.
- **Cuidado:** A tabela livre é heads-up, sem big blind ante e sem ICM; A descrição diz 'abaixo de 15bb': avisar na lição; Conferir a licença antes de publicar a tabela.

### Dia 73: ICM em Satélites

*ICM.* Jogar satélite, onde sobreviver vale a vaga.

- **Teoria:** Prêmios iguais mudam tudo; Acumular depois da vaga garantida quase não paga; Fold de AA pode ser correto; Quem cobre pressiona.
- **Contas:** 3 vagas, 4 jogadores, stacks 5.000/2.500/1.500/1.000, vaga 100: 95,88 / 85,07 / 68,91 / 50,14.
- **Fácil:** O que muda no satélite. **Médio:** Quem deve arriscar. **Difícil:** Fold de mão forte.
- **Cuidado:** Só vale com vaga e stacks declarados.

### Dia 74: Acumulação vs Sobrevivência

*ICM.* Equilibrar acumular e sobreviver sem regra cega.

- **Teoria:** ICM existe desde cedo, pequeno; A pressão cresce perto dos saltos; Stack grande acumula também no final; Stack curto às vezes precisa arriscar.
- **Contas:** Sit-and-go de 10: pagar all-in na primeira mão já pede 54%.
- **Fácil:** Fase do torneio. **Médio:** Equity necessária. **Difícil:** Decisão por stack.
- **Cuidado:** 'Acumule cedo, sobreviva tarde' simplifica demais.

### Dia 75: Bankroll Management

*boa prática (sem GTO).* Proteger o bankroll da variância de torneio.

- **Teoria:** MTT tem variância alta; Bankroll separado do dinheiro da vida; Regra de descer de buy-in; Registrar resultados.
- **Contas:** ROI = (prêmios − buy-ins) ÷ buy-ins.
- **Fácil:** Calcular ROI. **Médio:** Escolher o buy-in. **Difícil:** Downswing e limite.
- **Cuidado:** Número de buy-ins recomendado exige fonte: pesquisar antes de afirmar.

### Dia 76: Deal Making

*ICM.* Negociar um deal sabendo quanto vale o seu stack.

- **Teoria:** Chip chop favorece o líder; ICM chop segue as equities; Quem joga melhor pode recusar; Combinar o que fica para o 1º.
- **Contas:** Prêmios 50/30/20: ICM 37,28 / 27,73 / 20,45 / 14,54; proporcional às fichas 50 / 25 / 15 / 10.
- **Fácil:** Ler uma proposta. **Médio:** Comparar os dois métodos. **Difícil:** Aceitar ou jogar.
- **Cuidado:** Regras de deal variam por casa e site.

### Dia 77: Revisão Semana 11

*ICM.* Resolver spots de ICM avançado.

- **Teoria:** Revisão dos dias 71 a 76; Prêmios, stacks e ranges sempre declarados.
- **Contas:** BF e equities.
- **Fácil:** Fichas ou dinheiro. **Médio:** Equity necessária. **Difícil:** Final com deal ou satélite.
- **Cuidado:** Não misturar chip EV e $EV na mesma resposta.

## Semana 12

### Dia 78: Gestão de Downswings

*boa prática (sem GTO).* Atravessar um downswing sem estragar o jogo.

- **Teoria:** Variância não é prova de erro; Revisar decisões, não resultados; Ajustar volume e buy-in; Saber pedir ajuda.
- **Contas:** Perder 4 coinflips seguidos tem 6,25% de chance.
- **Fácil:** Variância ou erro. **Médio:** Plano de ação. **Difícil:** Decisão sob pressão.
- **Cuidado:** Sem GTO aqui.

### Dia 79: Mindfulness e Flow State

*boa prática (sem GTO).* Manter atenção em sessões longas.

- **Teoria:** Pausas programadas; Respiração e retorno à decisão; Sono e alimentação; Menos mesas quando a atenção cai.
- **Contas:** Sem contas próprias.
- **Fácil:** Reconhecer distração. **Médio:** Escolher a pausa. **Difícil:** Sessão longa na mesa final.
- **Cuidado:** Não prometer 'flow' como técnica garantida.

### Dia 80: Estudo vs Volume

*boa prática (sem GTO).* Dividir o tempo entre estudar e jogar.

- **Teoria:** Objetivo de estudo por semana; Revisar o que se jogou; Um tema por vez; Medir progresso por decisões.
- **Contas:** Sem proporção universal.
- **Fácil:** Montar o plano. **Médio:** Priorizar um leak. **Difícil:** Ajustar o plano.
- **Cuidado:** Qualquer divisão em percentual é sugestão, não regra.

### Dia 81: Hand History Review

*boa prática (sem GTO) + conta exata.* Revisar mãos com um roteiro.

- **Teoria:** Anotar formato, ante, stacks, ranges e fichas ou ICM; Decidir antes de olhar o resultado; Priorizar potes grandes e dúvidas; Comparar com solver quando houver.
- **Contas:** Equity necessária e combos em cada revisão.
- **Fácil:** O que anotar. **Médio:** Achar o erro. **Difícil:** Revisão completa.
- **Cuidado:** Não julgar pela carta que veio.

### Dia 82: Leaks Mais Comuns

*exploração + conta exata.* Identificar os vazamentos mais prováveis.

- **Teoria:** Pagar demais no river; Dar fold demais no BB com ante; C-bet automática em qualquer board; Ignorar stack e ICM.
- **Contas:** Preço do BB: 18,2%; bluff-catch de pot: 33,3%.
- **Fácil:** Reconhecer o leak. **Médio:** Corrigir. **Difícil:** Priorizar entre dois.
- **Cuidado:** Não há ranking medido de leaks: apresentar como checklist.

### Dia 83: Construindo uma Rotina

*boa prática (sem GTO).* Montar uma rotina de dia de poker.

- **Teoria:** Aquecimento, sessão, encerramento; Limites antes de começar; Registro curto; Descanso.
- **Contas:** Sem contas próprias.
- **Fácil:** Ordenar a rotina. **Médio:** Imprevisto. **Difícil:** Ajustar a rotina.
- **Cuidado:** Sem GTO aqui.

### Dia 84: Revisão Semana 12

*boa prática (sem GTO).* Escolher os próprios leaks e um plano.

- **Teoria:** Revisão dos dias 78 a 83; Um leak, uma métrica, um prazo.
- **Contas:** Contas dos temas escolhidos.
- **Fácil:** Nomear o leak. **Médio:** Plano. **Difícil:** Acompanhar.
- **Cuidado:** Autoavaliação, não diagnóstico.

## Semana 13

### Dia 85: Teoria dos Jogos

*conta exata.* Usar melhor resposta, dominância e metagame.

- **Teoria:** Estratégia, payoff e melhor resposta; Dominância; Equilíbrio e exploração; Ajuste e contra-ajuste.
- **Contas:** Pedra, papel e tesoura e o jogo de river.
- **Fácil:** Definições. **Médio:** Melhor resposta. **Difícil:** Ciclo de exploit.
- **Cuidado:** Com 3 ou mais jogadores o equilíbrio não protege.

### Dia 86: Poker Heads-Up

*direção de solver + conta exata.* Jogar heads-up, onde os ranges alargam muito.

- **Teoria:** O SB é o botão: age primeiro pré-flop e por último depois; Ranges muito mais largos; Sem bounty, a garantia do GTO volta no heads-up final; Push/fold Nash com stack curto.
- **Contas:** 10bb sem ante: SB shova 58,4% e BB paga 37,3%.
- **Fácil:** Ordem de ação. **Médio:** Defesa do BB. **Difícil:** Stack curto.
- **Cuidado:** Este dia não tem replay animado.

### Dia 87: Short Deck Hold'em

*conta exata.* Entender o que muda com 36 cartas.

- **Teoria:** Saem as cartas 2 a 5; Equities e outs mudam; Ordem das mãos muda conforme a regra da casa; A-6-7-8-9 pode formar straight.
- **Contas:** 630 combos: 54 de pares, 144 suited, 432 offsuit.
- **Fácil:** Regras. **Médio:** Outs. **Difícil:** Mão forte relativa.
- **Cuidado:** Não pesquisado: confirmar regras e equities antes de escrever; Este dia não tem replay animado.

### Dia 88: Live Poker Adjustments

*boa prática (sem GTO).* Adaptar o jogo ao poker ao vivo.

- **Teoria:** Ritmo mais lento; Mais limps e potes multiway são comuns; Regras de anúncio e fichas; Paciência e imagem de mesa.
- **Contas:** Preço multiway do dia 40.
- **Fácil:** Regras de mesa. **Médio:** Ajuste de range. **Difícil:** Spot multiway ao vivo.
- **Cuidado:** São tendências, sem números.

### Dia 89: Construindo seu Estilo

*exploração + direção de solver.* Juntar linha base e exploração num estilo próprio.

- **Teoria:** Base sólida antes de desviar; Escolher poucos tamanhos; Desvios documentados; Rever periodicamente.
- **Contas:** Contas dos blocos anteriores.
- **Fácil:** Linha base. **Médio:** Desvio justificado. **Difícil:** Mão com duas linhas possíveis.
- **Cuidado:** Estilo não justifica ação claramente pior.

### Dia 90: Mindset de Elite

*boa prática (sem GTO).* Fechar o curso com hábitos que sustentam o jogo.

- **Teoria:** Processo acima de resultado; Honestidade na revisão; Aprendizado contínuo; Cuidado consigo.
- **Contas:** Revisão das contas essenciais.
- **Fácil:** Princípios. **Médio:** Aplicação. **Difícil:** Mão final integradora.
- **Cuidado:** Não afirmar traços de 'elite' sem fonte.

## Semana 14

### Dia 91: Cash Game — Diferenças do Torneio

*conta exata + direção de solver.* Entender o que muda do torneio para o cash.

- **Teoria:** Rake e ausência de ICM; Stacks de 100bb ou mais; Sem ante, o BB defende bem menos; Pode recarregar.
- **Contas:** Solver 6-max 100bb com rake: UTG 17,1% e BTN 41,5%.
- **Fácil:** Diferenças. **Médio:** Preço sem ante. **Difícil:** Mão deep.
- **Cuidado:** Única lição de cash do currículo.
