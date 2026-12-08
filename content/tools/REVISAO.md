# Revisão independente das simulações e lições

Você é o revisor. Outra pessoa escreveu as simulações e corrigiu as lições seguindo
`content/tools/BRIEF.md` (na RAIZ do projeto). Leia esse arquivo inteiro primeiro:
ele tem as regras, o formato e as ferramentas (validador e calculadora de equity). Depois leia o relatório
e o mapa que ele indica. Você não viu como o conteúdo foi escrito, e é isso que se quer: confira tudo
como se fosse publicar com o seu nome.

## O que conferir, em cada simulação

1. **Cartas e mesa**: a mão e o board fazem sentido com a narrativa; ninguém tem carta repetida; a ordem
   dos lances e os valores batem com o replay.
2. **Resposta única**: a opção marcada é claramente a melhor para o spot descrito, segundo o relatório
   (equilíbrio, contas, ranges, ICM). Cada alternativa é claramente pior pelo motivo que a explicação dá.
   Spot misto marcado como se tivesse uma única certa é erro.
3. **Números**: recalcule TODA equity citada com a calculadora (e o range usado); todo pote, valor a pagar,
   equity necessária e stack na prosa tem de ser igual à "Conta exata" que o validador imprime. Outs só limpos.
   Frequência de solver só se estiver no relatório como página lida, com a fonte dita.
4. **Premissas declaradas**: fase, ante, stacks, o que se sabe do range do vilão, fichas ou ICM, quando a
   decisão depende disso.
5. **Coerência**: ranges de abertura de `backend/utils/ranges.js`; push/fold só até ~10bb; tamanhos padrão;
   MTT, nunca cash; nível (fácil, médio, difícil) de acordo com o brief; a narrativa não entrega a resposta.
6. **Língua**: português do Brasil claro, termos de poker em inglês, nenhum termo proibido, nenhum `\n` literal.

Na lição do dia (se foi alterada, compare com `git diff -- content/lessons/day_NN.json` na RAIZ): as correções
pedidas foram feitas, sem introduzir erro, e o resto continua igual.

## O que fazer com o que achar

- **Erro objetivo** (conta, carta, número divergente da Conta exata, equity errada, vocabulário, premissa
  faltando, alternativa que na verdade empata com a certa): corrija direto no arquivo, mudando o mínimo.
- **Divergência de estratégia** em que você tem certeza, com base no relatório: corrija e explique.
  Sem certeza: não mude; anote.
- Depois de mexer, rode o validador do dia até terminar em OK.
- Mesmos limites do brief: só os arquivos dos seus dias, sem `npm test`, sem seed, sem commit, sem código.

## O que devolver

Por dia: quantas simulações conferidas, o que corrigiu (uma linha por correção, com o nível e o índice),
o que ficou anotado sem mudar e por quê, e se o validador terminou em OK.
