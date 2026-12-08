# GTO theory and mathematics for No-Limit Hold'em tournaments (state of knowledge, December 2026)

<!--
Reading guide for the report writer:
- [read] = page content was fetched. [snippet] = taken from a search-result summary only; attribution to the exact page is approximate, verify before quoting.
- Everything under "Inferences" is the researcher's own derivation or reasoning. All arithmetic there was checked by script (formulas, tables, combo counts, toy games).
- Notation: P = pot before the bet, B = bet, s = B/P, C = amount to call.
-->

## Key Question 1: Nash equilibrium, exploitability, what GTO does and does not guarantee, GTO vs exploitative

### Takeaway
"GTO" means a Nash equilibrium strategy. Its strong promise (cannot lose in expectation) holds only in two-player zero-sum play; in a tournament with 3+ players, in multiway pots and under ICM it is a strong baseline with no such guarantee.

### Cited Findings
- A Nash equilibrium exists in every finite game. In two-player zero-sum games, a player using one "is guaranteed to not lose in expectation no matter what the opponent does (as long as one side does not have an intrinsic advantage under the game rules, or the players alternate sides)". — [Brown & Sandholm, Pluribus paper, Science 2019](https://par.nsf.gov/servlets/purl/10119653) [read]
- Against equilibrium Rock-Paper-Scissors (1/3 each) the opponent can at best tie, and the equilibrium player also does not win. The paper adds that in more complex games, if the opponent chooses suboptimal actions, the equilibrium wins in expectation. — [same](https://par.nsf.gov/servlets/purl/10119653) [read]
- With more than two players, each independently computing and playing an equilibrium may produce a combination that is not an equilibrium. Example: Lemonade Stand Game (players pick points on a ring, wanting to be far from the others; infinitely many equilibria, so independent choices need not coordinate). — [same](https://par.nsf.gov/servlets/purl/10119653) [read]
- No polynomial-time algorithm is known for finding a Nash equilibrium even in two-player non-zero-sum games; efficient algorithms are proven only for special classes, chiefly two-player zero-sum. — [same](https://par.nsf.gov/servlets/purl/10119653) [read]
- Exploitability = a strategy profile's average loss to a best response against each of its component strategies; a true equilibrium has exploitability 0. — [Tammelin et al., IJCAI 2015](https://www.ijcai.org/Abstract/15/097) / [CACM](https://cacm.acm.org/research/heads-up-limit-holdem-poker-is-solved) [snippet]
- "Nash distance" (solver jargon): the EV difference between the opponent's current strategy and their maximally exploitative counter-strategy against the solution. — [GTO Wizard, How Solvers Work](https://blog.gtowizard.com/how-solvers-work/) / [Understanding Nash Distance](https://blog.gtowizard.com/understanding-nash-distance/) [snippet]
- ICM makes tournament pots non-zero-sum for the players in the hand: chips moving between two players also move tournament equity for the rest of the field. When stacks move away from the average the two players "leak" equity to the field; when stacks move toward the average they drain it from the field. A folded player can gain $EV with an unchanged stack. — [GTO Wizard, Limitations of Nash Equilibrium in ICM Spots](https://blog.gtowizard.com/the-limitations-of-nash-equilibrium-in-icm-spots/) [read]
- Same article: Nash equilibrium is still well defined under ICM and opponents' mistakes cannot gain $EV against it, but the GTO player can LOSE $EV because of those mistakes (the value goes to the field); in heads-up chip EV this cannot happen. — [same](https://blog.gtowizard.com/the-limitations-of-nash-equilibrium-in-icm-spots/) [read]
- Its worked numbers: in a 1,000-entry river experiment a fixed-GTO BTN lost about $354 against a calling station and gained about $58 against a nit. In a 200-entry bubble example, eliminating/doubling through a player holding $1,212 of equity gave the winner $698; the other $514 went to the field. — [same](https://blog.gtowizard.com/the-limitations-of-nash-equilibrium-in-icm-spots/) [read]
- Its toy game (aggression levels A0-A3, negative-sum): A0/A0 pays 0/0 and is an equilibrium; A3/A3 pays -3/-3 and is also an equilibrium; playing A0 against A3 gets -6. So multiple equilibria with different EVs exist and no minimum EV is guaranteed. — [same](https://blog.gtowizard.com/the-limitations-of-nash-equilibrium-in-icm-spots/) [read]
- Pluribus plays a fixed strategy that does not adapt. The authors note that, except in restricted ways, shifting to an exploitative non-equilibrium strategy opens you to being exploited, and existing opponent-modelling methods needed too many samples to compete with humans outside small games. — [Pluribus paper](https://par.nsf.gov/servlets/purl/10119653) [read]
- Against clear leaks, solver-based coaching itself says to deviate: over-fold against under-bluffers, over-call against over-bluffers. — [GTO Wizard, MDF & Alpha](https://blog.gtowizard.com/mdf-alpha/) [read]

### Inferences
- Precise definition to teach: a Nash equilibrium is a set of strategies where no player can raise their own EV by changing ONLY their own strategy. It says nothing about two opponents deviating at once, nor about your EV when someone else deviates (outside two-player zero-sum).
- Zero-sum heads-up formalisation: if v is the game value of your seat, an equilibrium strategy earns at least v against anything; exploitability of strategy X = v minus X's EV against its best response.
- Correction to a common over-statement (including the loose sentence in the Pluribus paper): GTO does NOT automatically profit from every opponent error. It profits from actions that are strictly worse against the equilibrium (calling with a hand that should fold 100%, using a dominated line). If the opponent gets the frequencies wrong on INDIFFERENT hands (e.g., calls all or none of their bluff-catchers), they lose nothing against a perfect equilibrium; those errors are only punished by an exploitative adjustment.
- GTO is "unexploitable", not "maximum profit". Teaching frame: GTO = defence/baseline; exploit = deliberate deviation sized to confidence in the read, which itself becomes exploitable.
- Where the guarantee applies in an MTT: only the final heads-up with no bounty (with two players left, ICM $EV = 2nd prize + chip share x (1st - 2nd), linear in chips, so chip play is zero-sum). Everywhere else (3+ players preflop, multiway pots, ICM) there is no formal guarantee. A winner-take-all event is linear in chips but still multiplayer.
- A heads-up postflop solve inside a 9-handed hand is a two-player game only GIVEN the assumed input ranges (and, under chip EV, ignoring the field). If the real ranges differ, the "unexploitable" label no longer describes the real spot.
- Rake: a raked pot is negative-sum for the players, so the zero-sum guarantee formally fails for the same structural reason as ICM. In MTTs the rake is normally the entry fee, not taken from pots, so per-hand strategy is solved rake-free.

### Gaps
- No source fetched that treats rake and equilibrium guarantees directly (the rake points above are reasoning).
- Chen & Ankenman (The Mathematics of Poker), Acevedo (Modern Poker Theory) and Brokos (Play Optimal Poker) were not reviewed; nothing here is attributed to them.
- Academic results on when multiplayer self-play does carry guarantees exist (MacQueen & Wright, 2023, "polymatrix decomposability", [arXiv 2310.11518](https://arxiv.org/abs/2310.11518), [snippet]); not shown to apply to NLHE tournaments.

## Key Question 2: Indifference principle, mixed strategies, why solvers mix, EV of mixed actions

### Takeaway
Solvers mix when two or more actions have the same EV for a hand; the exact frequencies are what keep the OPPONENT indifferent, so they protect the strategy rather than add EV to that hand on its own.

### Cited Findings
- In equilibrium, actions mixed by a hand should have equal EV; small EV gaps shown between them in solver output are treated as convergence noise, so read the frequencies rather than picking the marginally higher EV. — [GTO Wizard, Understanding Nash Distance](https://blog.gtowizard.com/understanding-nash-distance/) / [How Solvers Work](https://blog.gtowizard.com/how-solvers-work/) [snippet]
- Indifference is relative to the opponent's alternative, not necessarily to 0 EV: if a bluffing hand earns 1bb by checking, the defender only needs betting to earn 1bb too. Over-defending until the bluff is worth 0 just makes the opponent stop bluffing. — [GTO Wizard, Mathematical Misconceptions](https://blog.gtowizard.com/mathematical-misconceptions-in-poker/) [read]
- In imperfect-information games the best strategy for one situation depends on what you do in every other situation you could be in from the opponent's point of view (e.g., how you play the nuts constrains how you play everything else). — [Pluribus paper](https://par.nsf.gov/servlets/purl/10119653) [read]

### Inferences
- Principle: if an equilibrium strategy takes actions a and b with a hand with positive frequency, EV(a) = EV(b) = V, every unused action has EV <= V, and the EV of the mix p*EV(a) + (1-p)*EV(b) = V for any p. For that single hand p seems not to matter; it matters because changing p changes your RANGE composition and lets the opponent respond profitably.
- Who is made indifferent: your bluff share makes THEIR bluff-catchers indifferent; their calling frequency makes YOUR bluff candidates indifferent.
- Practical rule for a student: taking the "wrong" frequency of a mixed hand costs about nothing against an equilibrium opponent; taking an action with 0% frequency and clearly lower EV is the real mistake. Judge errors by EV loss, not by frequency mismatch. (Mixing by randomiser is optional for most humans.)
- Toy game 1 (the best first lesson). River, pot 10bb. Hero's range is 50% nuts, 50% air; Villain has only bluff-catchers; Hero may bet 10bb or check.
  - Villain calls 50% (= MDF). Air bluffing: 0.5 x 10 - 0.5 x 10 = 0 = EV of giving up. Indifferent.
  - Hero bets all nuts plus half the air, so bluffs are 1/3 of bets. Villain calling: (1/3) x 20 - (2/3) x 10 = 0 = EV of folding. Indifferent.
  - Hero EV: nuts = 0.5 x 20 + 0.5 x 10 = 15; air = 0; total 7.5bb. Villain 2.5bb. Hero has 50% equity but captures 75% of the pot (equity realization 150%).
  - Same game by size (Hero EV): half pot 6.67bb (bluff 1/3 of air); pot 7.5bb (bluff 1/2 of air); 2x pot 8.33bb (bluff 2/3 of air). With a perfectly polarized range against pure bluff-catchers, bigger is better (provided there is enough air to bluff).

### Gaps
- No source fetched for "mixing happens because of blockers/board coverage" as separate causes; formally indifference is the condition for mixing.

## Key Question 3: Core formulas with worked examples (pot odds, required equity, alpha, MDF, bluff:value, geometric sizing)

### Takeaway
Three numbers come from the bet size alone: required equity s/(1+2s), alpha s/(1+s), MDF 1/(1+s). They are exact in the river toy model (bluffs with 0 equity, no raises, two players) and only guides elsewhere.

### Cited Findings
- Alpha = risk / (risk + reward) = fold frequency a pure bluff needs to break even; MDF = 1 - alpha. For a first bet: MDF = pot/(pot+bet), alpha = bet/(pot+bet). Pure-bluff EV = fold% x pot - call% x bet. — [GTO Wizard, MDF & Alpha](https://blog.gtowizard.com/mdf-alpha/) [read]
- The bet/pot shortcut fails against raises; use risk/reward. Pot 100, bet 60, raise to 200: alpha = 200/360 = 55.6%, MDF = 44.4% (article rounds to 55.5/44.5). — [same](https://blog.gtowizard.com/mdf-alpha/) [read]
- A half-pot BET and a half-pot RAISE do not share alpha/MDF: the bet risks 5 to win 10; the raise risks 15 to win 15. — [Mathematical Misconceptions](https://blog.gtowizard.com/mathematical-misconceptions-in-poker/) [read]
- MDF is a shield against over-bluffing, not a quota. Adjustments listed: opponent under-bluffs -> fold more; their bluff candidates have value if checked back (typical when you are OOP on flop/turn) -> defend LESS than MDF; their bluffs keep equity when called (draws, early all-ins on draw-heavy boards, you in position) -> defend MORE; chopped boards -> defend more; only count hands that actually beat a bluff. — [MDF & Alpha](https://blog.gtowizard.com/mdf-alpha/) [read]
- Article examples: pot-size bluff whose checkback is worth 20% of pot -> defender calls only 40% (not 50%); turn bluff with 20% equity when called and same checkback value -> defender calls about 57%. — [same](https://blog.gtowizard.com/mdf-alpha/) [read] (both re-verified)
- Solver data: defence is close to MDF in position and consistently under MDF out of position on average (BB over-folds vs BTN c-bets across sizes; defends near MDF vs SB c-bets). — [Mathematical Misconceptions](https://blog.gtowizard.com/mathematical-misconceptions-in-poker/) [read]
- Pot odds compare against your share of the pot (EV), not raw equity, which assumes check-down and ignores position, equity realization, implied odds and range advantage. — [same](https://blog.gtowizard.com/mathematical-misconceptions-in-poker/) [read]
- The value:bluff ratio is exact only on the river with nut-quality value and 0-equity bluffs. Rough value share guideline: about 1/3 flop, 1/2 turn, 2/3 river, depending on size and polarity; blockers and rake usually argue for slightly more value. — [same](https://blog.gtowizard.com/mathematical-misconceptions-in-poker/) [read]
- Geometric sizing = betting the same fraction of the pot on every remaining street so that the last bet is exactly all-in; optimal for a perfectly polarized range, which is rare in practice. — [GTO Wizard, Hypergeometric Bet](https://blog.gtowizard.com/the-power-of-the-hypergeometric-bet/) [snippet]; [Range Morphology](https://blog.gtowizard.com/range-morphology/) [read]

### Inferences

**Formulas**
- Required equity to call: C / (pot after your call). Facing a first bet: B/(P+2B) = s/(1+2s).
- Alpha = s/(1+s). MDF = 1/(1+s).
- River polarized betting range: bluff share of bets = s/(1+2s) (= caller's required equity); value share = (1+s)/(1+2s); value:bluff = (1+s):s; bluffs per value combo = s/(1+s).

**River table (verified)**

| Bet (% pot) | Caller's required equity = bluff share of bets | Alpha | MDF | Value share | Value : bluff |
|---|---|---|---|---|---|
| 25% | 16.7% | 20.0% | 80.0% | 83.3% | 5 : 1 |
| 33% (exactly 1/3) | 20.0% | 25.0% | 75.0% | 80.0% | 4 : 1 |
| 50% | 25.0% | 33.3% | 66.7% | 75.0% | 3 : 1 |
| 75% | 30.0% | 42.9% | 57.1% | 70.0% | 7 : 3 (2.33 : 1) |
| 100% | 33.3% | 50.0% | 50.0% | 66.7% | 2 : 1 |
| 150% | 37.5% | 60.0% | 40.0% | 62.5% | 5 : 3 (1.67 : 1) |
| 200% | 40.0% | 66.7% | 33.3% | 60.0% | 3 : 2 (1.5 : 1) |

(Using 0.33 instead of 1/3: 19.9% / 24.8% / 75.2%.)

Combo use: pot-size river bet with 12 value combos supports 6 bluff combos; a 75% bet with 14 value combos supports 6.

**Worked examples (chip EV; tournament flavour)**
- Pot 10bb, villain bets 5bb: call 5 to win a final pot of 20 -> need 25%.
- BB facing a BTN 2x open, 1bb big-blind ante: pot = 0.5 + 1 + 1 + 2 = 4.5; call 1 -> 1/5.5 = 18.2%. Without ante: 1/4.5 = 22.2%. Against 2.2x with ante: 1.2/5.9 = 20.3%.
- Realization adjustment (approximation): needed raw equity is roughly pot-odds figure / EQR. At 18.2% and EQR 0.70, about 26%.
- Facing a raise: you bet 60 into 100, villain raises to 200: call 140 into a final pot of 500 -> 28%.
- Semi-bluff: EV = f x P + (1-f) x [e x (P+2B) - B], e = equity when called. Pot 10, shove 10: with e = 35% the called branch is +0.5bb, so no fold equity is needed; with e = 20% it is -4bb and break-even f = 4/14 = 28.6% (vs 50% for a pure bluff).
- Preflop jam, 10bb effective, SB vs BB, 1bb ante, folded to SB: dead money 2.5, SB risks 9.5. Pure-bluff alpha = 9.5/12 = 79%, but with 35% equity when called (final pot 21): called branch = 0.35 x 21 - 9.5 = -2.15, break-even fold = 2.15/4.65 = 46%. Lesson: alpha without equity badly overstates the folds a preflop shove needs. ICM would raise the requirement.
- Draw odds: 9-out flush draw = 19.1% on the turn card (9/47), 19.6% on the river card (9/46), 35.0% by the river from the flop (only if you get to see both, e.g. all-in).

**MDF: when NOT to apply (teaching checklist)**
1. Preflop and flop/turn where bluffs have equity or the bettor has a valuable check. 2. OOP defence (solvers fold more than MDF). 3. Opponent's line is under-bluffed (population read). 4. Your range is so weak or theirs so strong that "bluff" candidates would not exist. 5. ICM spots: calling needs more than chip-EV pot odds, so the caller folds more. 6. Facing raises, use risk/reward. 7. Multiway: the defence burden is shared. Approximation for two symmetric, independent defenders vs a pot bet: each folds at most sqrt(0.5) = 70.7%, i.e. defends about 29% (ignores relative position, card removal and unequal ranges; do not teach as exact).
- Note the opposing pressures: bluff equity when called pushes defence above MDF; bluff checkback value pushes it below. Which dominates depends on the spot.

**Multi-street polarized toy model** (same fraction s each street, 0-equity bluffs, no raises): value share of the betting range = r on the river, r^2 on the turn, r^3 on the flop, r = (1+s)/(1+2s). Bluffs given up on a street are the difference.

| s | flop value share | turn | river |
|---|---|---|---|
| 1/3 | 51.2% | 64.0% | 80.0% |
| 50% | 42.2% | 56.3% | 75.0% |
| 75% | 34.3% | 49.0% | 70.0% |
| 100% | 29.6% | 44.4% | 66.7% |

So the "1/3, 1/2, 2/3" rule of thumb is roughly the pot-size (or 75%) case, not a universal law.

**Geometric sizing**
- With n streets and SPR = effective stack / pot: f = [(1 + 2 x SPR)^(1/n) - 1] / 2. (Each bet-call multiplies the pot by 1+2f; after n streets the pot must equal P x (1 + 2 x SPR).)
- Anchors: SPR 4 over 2 streets = pot, pot. SPR 13 over 3 = pot, pot, pot. SPR 3.5 over 3 = half pot three times.
- MTT example: pot 5.9bb on the flop, 37.8bb behind (SPR 6.4): 3 streets f = 70% (4.13 into 5.9; 9.91 into 14.16; 23.77 into 33.97; final pot 81.5bb). 2 streets f = 136%.
- Why geometric (verified): pot 10, stack 40, bettor range 40% nuts / 60% air vs bluff-catcher. Pot + pot over two streets earns 9.0bb; 50% then 175% earns 8.73bb; one 400% shove (single street) earns 7.2bb.

### Gaps
- No source fetched for multiway MDF.
- The geometric closed-form formula is derived here, not quoted from a source.

## Key Question 4: Range shapes, equity realization, range and nut advantage, blockers, combinatorics

### Takeaway
Who has more equity (range advantage) mostly informs how often to bet; who has more very strong hands (nut advantage) and how polarized the range is informs how big. Blockers and combo counting turn ranges into numbers.

### Cited Findings
- Linear range: strongest hands downward without gaps; typical when there is only one way to continue (raise-or-fold opens, call-or-fold vs a shove), or calling a big bet when raises are rare. — [GTO Wizard, Range Morphology](https://blog.gtowizard.com/range-morphology/) [read]
- Polarized: strong hands and weak hands ("nuts/napkins"), middle checked; mostly river in position with large sizes. Smaller sizes can be right if the opponent holds traps. — [same](https://blog.gtowizard.com/range-morphology/) [read]
- Condensed (depolarized): mostly medium hands, few nuts or air (e.g., SB flat-call vs HJ open). — [same](https://blog.gtowizard.com/range-morphology/) [read]
- Merged: this article treats it as a MIDDLE ground between polar and linear (some bluffs, some nuts, some medium hands with implied odds; e.g., BB check-raise on 992 rainbow vs a 1/3-pot c-bet), used with smaller bets/raises. For 3-bets, smaller sizes and lower rake lean linear; larger sizes and higher rake lean polar. — [same](https://blog.gtowizard.com/range-morphology/) [read]
- Capped = lacks the strongest hands; uncapped = contains them; status changes with board cards. The article's equity buckets: best >75%, middling about 33-75%, trash <33%. — [same](https://blog.gtowizard.com/range-morphology/) [read]
- Equity realization EQR = pot share (EV/pot) divided by raw equity; EV = equity x EQR x pot; above 100% = over-realizes. Position and playability move it. — [GTO Wizard, Equity Realization](https://blog.gtowizard.com/equity-realization/) [snippet]
- Range advantage = which range has more overall equity; it supports betting frequently. Nut advantage = which range holds more very strong combos; it supports larger, polarized bets. They can belong to different players, and turn/river cards can shift them. With both against you, check more. — [Upswing, nut advantage](https://upswingpoker.com/glossary/nut-advantage/), [Upswing module preview](https://upswingpoker.com/sneak-peak-new-lab-module-nut-range-advantage/) [snippet]
- 1,326 starting combos in 169 classes: 6 combos per pair (78 combos in total), 4 per suited hand (312), 12 per offsuit hand (936). The 13x13 grid squares are not equally weighted. — [GTO Wizard, Combinatorics guide](https://blog.gtowizard.com/a-beginners-guide-to-poker-combinatorics/) [read]
- On an A-K-2 rainbow flop (A♠K♥2♦): AA has 3 combos, AK 9 (2 suited, 7 offsuit), AQ 12 (3 suited, 9 offsuit). — [same](https://blog.gtowizard.com/a-beginners-guide-to-poker-combinatorics/) [read] (re-verified)
- River J♠5♥2♠K♦8♠ facing 85% pot: caller needs about 31.5%; in the article only K♠9♥ qualifies among the examples because K♠ blocks value. — [same](https://blog.gtowizard.com/a-beginners-guide-to-poker-combinatorics/) [read]
- Solver "strategic" frequencies ignore card removal; "actual" frequencies differ. Example on Q♠J♠4♥7♦2♠: displayed call 19.8% (1.07 of 5.51 combos) vs actual 13.8% (0.52 of 3.78). EVs are still computed correctly. Preflop bunching also exists but is generally minor. — [same](https://blog.gtowizard.com/a-beginners-guide-to-poker-combinatorics/) [read]

### Inferences
- Terminology conflict to flag to students: many coaches use "linear" and "merged" as synonyms; GTO Wizard's article separates them. The writer should pick one convention and say so.
- Counting rules: unpaired hand = (live cards of rank 1) x (live cards of rank 2); pair = n(n-1)/2. Preflop 16 combos per unpaired hand (4 suited + 12 offsuit). Holding one Ace cuts opponent AA from 6 to 3 and AK from 16 to 12. A set of a board rank has 3 combos. P(dealt AA) = 6/1326 = 0.45% (1 in 221). There are 22,100 flops, 1,755 strategically distinct under suit symmetry (enumerated by script).
- Blocker rule: a good bluff blocks the opponent's calling/value hands and does not block their folding hands; a good bluff-catch blocks value and unblocks bluffs. Blockers mostly decide between hands of similar strength (indifferent ones); they do not rescue a clearly bad action.
- EQR example: pot 10bb, equity 40%, EQR 80% -> EV 3.2bb, not 4bb. Rules of thumb (not quantified here): in position, suitedness, connectivity and nut potential raise EQR; OOP and dominated offsuit hands lower it; short stacks / all-ins push EQR toward 100%.

### Gaps
- No quantitative EQR table by hand class/position/stack depth was collected.
- Range/nut advantage definitions come from search summaries only; they are coaching vocabulary without a single formal definition.

## Key Question 5: How solvers work (CFR), abstractions, accuracy, misreadings, what has been solved

### Takeaway
Solvers run regret-minimising self-play (CFR family) on a simplified game tree and report an approximate equilibrium OF THAT TREE. Only heads-up LIMIT hold'em has been essentially solved; no-limit hold'em has superhuman bots and good approximations, not a solution.

### Cited Findings

**CFR and abstraction**
- CFR is iterative self-play: starts random; after each iteration compares what each alternative action would have earned with what was earned, accumulates "counterfactual regret", and plays high-regret actions more often. In two-player zero-sum games the AVERAGE strategy over all iterations converges to Nash; not guaranteed otherwise. It also eliminates iteratively strictly dominated actions in finite games. — [Pluribus paper](https://par.nsf.gov/servlets/purl/10119653) [read]
- Abstraction: action abstraction limits bet sizes (Pluribus used 1 to 14 per decision point); information abstraction buckets similar hands (e.g., a nine-high and ten-high straight), which can erase important differences. Off-tree first-round bets are rounded to a nearby size or re-searched. — [same](https://par.nsf.gov/servlets/purl/10119653) [read]

**What has been done**
- Cepheus (University of Alberta, Science 2015): heads-up LIMIT hold'em "essentially weakly solved" (a human lifetime of play could not statistically show it is not exact). CFR+, 4,800 CPUs for 68 days, exploitability 0.986 mbb/game; confirms the dealer has an edge. — [IJCAI 2015](https://www.ijcai.org/Abstract/15/097) / [CACM](https://cacm.acm.org/research/heads-up-limit-holdem-poker-is-solved) [snippet]
- Libratus (heads-up NO-limit): January 2017, 120,000 hands vs four top pros, won by 147 mbb/hand (99.98% significance). — [IJCAI 2017](https://www.ijcai.org/proceedings/2017/0772.pdf), [CMU](https://www.cmu.edu/news/stories/archives/2017/january/AI-beats-poker-pros.html) [snippet]. Unit warning: 147 mbb/hand = 14.7bb per 100 hands, NOT "14.7bb per game" as one summary of CMU coverage phrased it.
- Pluribus (six-max NLHE): 5 humans + 1 AI over 10,000 hands, +48 mbb/game (SE 25, p = 0.028, after AIVAT variance reduction); 1 human + 5 AI, 10,000 hands total (two pros, 5,000 each), +32 mbb/game (SE 15, p = 0.014). — [Pluribus paper](https://par.nsf.gov/servlets/purl/10119653) [read]
- Pluribus build: Monte Carlo (Linear) CFR blueprint in 8 days on a 64-core server, 12,400 core-hours, <512GB (about $144 of cloud time); real-time depth-limited search assuming players may switch among 4 continuation strategies; live play on 2 CPUs, <128GB. — [same](https://par.nsf.gov/servlets/purl/10119653) [read]
- Pluribus findings: limping is suboptimal for everyone except the SB; it donk-bets far more often than pros did. — [same](https://par.nsf.gov/servlets/purl/10119653) [read]

**Accuracy**
- 0.3% of a 5.5bb pot means exploitable for at most about 0.017bb per hand in that spot. GTO Wizard states pre-solved accuracy around 0.2-0.3% of pot, rivers re-solved to 0.1%; one post says many pros treat worse than 0.5% as unacceptable (vendor claims). — [Understanding Nash Distance](https://blog.gtowizard.com/understanding-nash-distance/), [How Solvers Work](https://blog.gtowizard.com/how-solvers-work/) [snippet]
- Vendor engine update: flop exploitability from 0.165% to 0.12% of pot. — [GTO Wizard QRE article](https://blog.gtowizard.com/introducing-quantal-response-equilibrium-the-next-evolution-of-gto/) [read]
- Nash solvers converge poorly at rarely reached nodes ("ghost lines"): once a line is irrelevant its responses are only "good enough" and may look erratic. Quantal Response Equilibrium (QRE) assumes mistakes happen with probability falling as their cost rises, giving sensible strategy everywhere. GTO Wizard uses QRE for custom AI solutions; pre-solved libraries remain Nash. — [same](https://blog.gtowizard.com/introducing-quantal-response-equilibrium-the-next-evolution-of-gto/) [read]

**State in 2026 (multiway)**
- February 2026: GTO Wizard launched custom multiway preflop solving (9-max). — [VegasSlotsOnline](https://www.vegasslotsonline.com/news/2026/02/06/what-are-the-consequences-of-gto-wizards-new-multi-way-pre-flop-solver/) [snippet]
- It is a hybrid CFR + neural-network EV estimator producing approximations; the vendor says Nash distance is intractable to compute for multiway preflop. Single-size postflop was added around end of March 2026. — [GTO Wizard, Custom Multiway Solving](https://blog.gtowizard.com/gto-wizard-ai-custom-multiway-solving/) [snippet]
- 21 August 2026: multiway postflop solving with ICM and bounties announced (secondary source only). — [PokerSites](https://www.pokersites.org/blog/gto-wizard-multiway-icm-bounty-solver-2026) [snippet]

### Inferences
- Common misreadings to teach against:
  1. Treating the highest-EV action by 0.01bb as "correct" when the hand is mixing.
  2. Reading one combo instead of the whole range strategy; copying frequencies without knowing which hands are indifferent.
  3. Using output from the wrong stack depth, ante, positions, rake, ICM or bet-size menu. The solution answers only the tree and ranges it was given.
  4. Trusting deep, rarely reached lines.
  5. Confusing displayed (strategic) with actual frequencies because of card removal.
  6. Calling it "perfect": 0.3% of pot is a bound per solved subgame within the abstraction, not proof of optimality in real NLHE; errors in preflop input ranges are not included.
  7. Assuming equilibrium frequencies are the most profitable play against a weak field.
  8. In multiway/ICM spots, treating "the" GTO answer as unique and guaranteed.
- The Pluribus match was a chip-EV, cash-style format (bets from $100 to $10,000, i.e. 100bb), not a tournament: its limp/donk findings must not be transferred to short-stack, ante-based MTT play without a matching solve.
- "Solved" should be reserved for heads-up limit. For NLHE tournaments say "solver approximation".

### Gaps
- Whether modern ante-format MTT solvers use SB (or other) limping at various depths was not verified in this research (widely reported; needs a source before teaching as fact).
- No independent (non-vendor) audit of commercial solver accuracy, including the 2026 multiway products, was found. A 2026 vendor benchmark paper exists ([arXiv 2603.23660](https://arxiv.org/html/2603.23660v1)) but was not read.
- The Libratus Science paper itself was not read; HUNL stack depth and exploitability bounds for it are not reported here.
- The Cepheus article could not be fetched (HTTP 403 / redirect), so its figures rest on search summaries.
