# Postflop GTO principles and ICM for No-Limit Hold'em MTTs

## Flop: c-bet frequency and sizing, check-raise, donk bet, 3-bet pots, multiway

### Takeaway
Flop strategy is driven first by the preflop ranges and position, then by texture: the raiser bets often and small on boards the caller struggles to hit, checks much more on medium and straight-possible boards and out of position, and shifts to smaller, more frequent bets in shallow 3-bet pots and to lower frequency multiway. Donk betting by the BB is rare (about 2% on average) but not zero.

How to read the source tags: "read" means the page was fetched (summarised by the fetch tool); "excerpt" means only a search-result excerpt was seen, so confidence is lower. Spot setups differ (MTT vs cash, 40bb vs 100bb), so do not mix numbers across spots.

### Cited Findings
Position and ranges (MTT, 40bb, heads-up single-raised pots)
- Preflop range dynamics drive c-bet strategy more than board texture alone. The earlier the raiser's position, the stronger the range, giving "a higher betting frequency and larger bet sizing" vs BB, except on monotone and connected boards — [GTO Wizard, IP c-betting in MTTs (read)](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)
- Against an SB caller, c-betting is "less automatic, even on the best flops" because SB's calling range is stronger than BB's — [same (read)](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)
- BTN c-bets about 75% into a BB caller and about 50% into an SB caller — [GTO Wizard, defending the blinds (read)](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)
- Aggregate report figures: BTN vs BB at 40bb c-bets 75.2% and checks 24.8%; even the most c-bet boards are checked at least ~19% of the time; CO out of position vs BTN c-bets only about 25% — [BBZPoker citing GTO Wizard reports (excerpt)](https://bbzpoker.com/when-they-c-bet-too-much/)

Texture (BTN vs BB, 40bb)
- Good to bet: paired boards ("only two cards to connect with rather than three"), trips boards, disconnected rainbow boards; small bets work best on hard-to-hit boards — [GTO Wizard, IP c-betting (read)](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)
- Worse to bet: medium-card flops "tend to be the worst for continuation betting"; boards where a straight is already possible are the least good, and there the raiser's bets are more polarised and tend to be larger; monotone boards let BB flop strong hands and check-raise — [same (read)](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)
- A83 rainbow in chip EV (BTN 40bb, BB covering with 70bb): BTN bets 100% of hands, mostly small; BTN equity 63% in that article's summary — [GTO Wizard, ICM postflop (read)](https://blog.gtowizard.com/how-icm-impacts-postflop-strategy/)
- Low connected 8-7-5 (BTN vs BB, 100bb): IP c-bets about one third of the time, usually for less than one third pot, and checks back most of the time — [PokerCoaching, c-betting low boards (read)](https://pokercoaching.com/blog/c-betting-low-card-boards/). This conflicts on SIZING with GTO Wizard's "straight-possible boards get larger, more polar bets" ([read](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)); both agree on lower frequency.

Out of position as the raiser
- On 8-7-5 (CO vs BTN call, 100bb) the OOP raiser checks effectively the whole range; facing a small BTN bet, calls about 56% and check-raises about 18% (sets and some overpairs for value; flush and straight draws as bluffs) — [PokerCoaching (read)](https://pokercoaching.com/blog/c-betting-low-card-boards/)
- Three middling cards on the flop are a reason to start with a check; on KQ6 rainbow the early-position raiser holds most strong hands and gains by betting. One 100bb cash-style UTG vs BTN report shows 72% check / 28% c-bet — [GTO Wizard, OOP preflop raiser (excerpt)](https://blog.gtowizard.com/c-betting-as-the-oop-preflop-raiser/)

Donk bet and BB defence (MTT 40bb, BTN open, BB call)
- BB's average donk frequency across all flops is 2%; on straight-possible connected flops it is "barely 7%"; it concentrates on low connected flops (not 432); BB donks even less vs early position. "The Blinds should check to the aggressor on all but the most advantageous flops" — [GTO Wizard, defending the blinds (read)](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)
- BB has under 45% equity on most flops, about 35% on the worst, and on its best flops "barely reaches 50%" — [same (read)](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)
- Larger c-bets produce more folds, fewer raises and smaller raises; raise somewhat more often vs small c-bets. At 20bb BB shoves more strong hands and calls with weaker ones than at 40bb — [same (read)](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)
- MTT antes widen and weaken BB's calling range, one reason BB checks to the raiser; if a BB never donks where it should, the raiser should c-bet less and larger/more polar (with exceptions) — [GTO Wizard, BBs who never donk (excerpt)](https://blog.gtowizard.com/exploiting-bbs-who-never-donk-bet/)

3-bet pots (MTT)
- IP 3-bettor "mostly bets smaller and more often as stack sizes get shallower"; sizes studied 10/25/50/75% pot. On 552r vs CO, BTN c-bets its entire range small at 40bb; on A93r at 40bb it bets 10% pot with more than half its range; at 40bb 50% bets are for "strong but vulnerable" hands (JJ, TT, A2s, AKo); 876 two-tone stays mixed with many medium hands checking — [GTO Wizard, IP 3-bet pots (read)](https://blog.gtowizard.com/c-betting-ip-in-3-bet-pots/)
- OOP 3-bet pots with 50bb starting stacks have flop SPR below 3, so "any top pair is a strong hand", and a tiny c-bet does not cap the 3-bettor's range — [GTO Wizard, 3-bet pots OOP in MTTs (excerpt)](https://blog.gtowizard.com/mastering-three-bet-pots-out-of-position-in-mtts/)

Multiway (100bb, 8-max chip EV, LJ open, SB and BB call; 20-flop subset, an approximation)
- LJ checks 11% more often than heads-up; pot-sized c-bets fall from 18% to 1.3%; SB donks about 9.8% (mostly 33% pot), on low and middle boards that suit it. A-K-9 two-spades was an exception where LJ kept the nut advantage — [GTO Wizard, two callers (read)](https://blog.gtowizard.com/playing-in-position-against-two-callers/)
- Counter-example: in a 3-way solve the solver preferred a LARGER c-bet for BTN on one board (strong but vulnerable value hands, condensed blind ranges) — [GTO Wizard 3-way solving announcement (excerpt)](https://blog.gtowizard.com/now_live_3_way_solving_nodelocking_2_0_and_50k_icm_ft_sims/)

### Inferences
- Teachable order of questions: who has more strong hands and more equity (ranges and positions), then position, then texture, then SPR, then number of players.
- "Low connected board favours BB" is true mainly for NUT advantage; in raw equity even BB's best flops are only around 50% (cited above).
- "Bet bigger on wet boards" is a tendency, not a law: sources disagree on 875-type boards, and ICM and multiway push sizes down.
- Arithmetic (own): a pure bluff of size b into pot P needs folds of b/(P+b): 1/3 pot 25%, 1/2 pot 33.3%, pot 50%. The caller needs equity b/(P+2b): 20%, 25%, 33.3%.

### Gaps
- GTO Wizard's per-texture frequencies are inside chart images; no text figures for most textures, especially monotone and two-tone by position.
- No MTT multiway numbers at 20-40bb with ante, and no ICM multiway data.
- Modern Poker Theory and Upswing were not consulted (search/read budget).

## Turn and river: barreling, delayed c-bet, probe, overbets, polarisation, thin value, bluff catching, blockers, SPR

### Takeaway
After the flop, ranges decide: bet big and polar when you hold the nut advantage, small when your range is linear; choose river bluffs by blockers and lack of showdown value; and treat a checked flop as a normal, uncapped-enough line that creates delayed c-bet and probe spots. Short stacks lower SPR, so sizes shrink and top pair goes up in value.

### Cited Findings
Delayed c-bet and probe
- A flop check by the aggressor does not signal weakness (the checking range keeps medium hands and some bluffs); on later bets the caller should rarely raise and mostly bluff-catch — [GTO Wizard, delayed c-betting (excerpt, cash context)](https://blog.gtowizard.com/delayed-c-betting/)
- Probe study (100bb CASH, BTN vs BB, T72 rainbow, flop checks through): straight-completing turns (9, 8, J, 6) and bricks (4, 5) are good for BB; Ace is by far the worst, King poor, pairing cards below average — [GTO Wizard, turn probe (read)](https://blog.gtowizard.com/the-turn-probe-bet/)
- Same study: when BB's range is linear (most turns) small sizes fit; on an Ace turn BB's range is polarised and uses one overbet of 13.7bb into 5.5bb (about 250% pot) or checks; on a brick it mixes small (thin value, protection) and large — [same (read)](https://blog.gtowizard.com/the-turn-probe-bet/)
- If the opponent c-bets too often, probe spots rarely arise; punish with flop check-raises instead — [same (read)](https://blog.gtowizard.com/the-turn-probe-bet/)

River: polarisation, blockers, bluff catching
- Overbetting polarises: mostly very strong or very weak hands; polar ranges bet a geometric size and pick bluffs by blockers rather than raw hand rank — [GTO Wizard, range morphology (excerpt; the search did not make clear which GTO Wizard river article each quote came from)](https://blog.gtowizard.com/range-morphology/)
- Hands with no showdown value that block the opponent's continuing range (or do not block the folding range) are the bluff candidates; medium hands check for showdown — [GTO Wizard, blockers (excerpt, same caveat)](https://blog.gtowizard.com/understanding-blockers-in-poker/)
- When the opponent is polarised, your marginal made hands play like bluff-catchers — [same set (excerpt)](https://blog.gtowizard.com/range-morphology/)
- Value thresholds move with the runout: higher on straight-completing rivers, lower on blanks — [GTO Wizard, nasty rivers OOP (excerpt)](https://blog.gtowizard.com/navigating-nasty-rivers-out-of-position/)
- When the opponent's river range is nuts-or-air (e.g. after betting flop and turn), checking the nuts can beat betting it — [GTO Wizard, checking the nuts (excerpt)](https://blog.gtowizard.com/when-checking-the-nuts-beats-betting-them/)

SPR and short stacks
- Shallower stacks move 3-bettors to smaller, more frequent bets — [GTO Wizard, IP 3-bet pots (read)](https://blog.gtowizard.com/c-betting-ip-in-3-bet-pots/)
- At 20bb vs 40bb, BB shoves more strong hands on the flop and calls with weaker hands; vs larger c-bets it folds more but also raises more, because the bet is a larger share of the effective stack — [GTO Wizard, defending the blinds (read)](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)

### Inferences
- Arithmetic (own): river bluff share of a balanced bet of size b into P is b/(P+2b): 1/2 pot 25% bluffs, pot 33.3%, 2x pot 40%. Minimum defence frequency is P/(P+b): 66.7%, 50%, 33.3%. MDF is a theoretical anchor, not a rule: blockers, range composition and ICM change it.
- SPR examples (own; BB ante 1bb, open 2.3bb, BB calls, pot 6.1bb): 40bb gives SPR 37.7/6.1 = 6.2; 20bb gives 17.7/6.1 = 2.9. At an SPR of about 3 or less, getting stacks in with top pair is much more often correct and implied-odds draws lose value (a tendency, not a rule; ICM pushes the other way).
- Thin value follows from the opponent's range being condensed/capped; it shrinks when they can raise with a polar range.
- Barreling heuristic to teach: keep betting on turns that improve your range or add equity to your bluffs; slow down on turns that complete the caller's draws or pair their middle cards. This is reasoning from range logic, not a measured frequency.

### Gaps
- No MTT-specific turn barreling or river frequencies were found; the probe and delayed c-bet material is cash 100bb.
- No quantified thin-value or bluff-catch frequencies.

## ICM: mechanics, worked example, bubble factor, risk premium, bubble and final table, stacks, satellites, PKO, limits and FGS

### Takeaway
ICM converts stacks into prize equity; because chips lost are worth more than chips won, calls need more equity than pot odds say. Pressure peaks at the money bubble and final table, hits middle stacks hardest when they face a covering stack, is extreme in satellites, and is offset by bounties in PKOs; ICM itself ignores position, blinds and future play (FGS only partly fixes that).

### Cited Findings
Definitions
- Bubble factor (BF) = $EV lost if you lose the all-in / $EV gained if you win; required equity (no dead money) = BF/(BF+1). Risk premium is the extra equity above the chip-EV requirement — [GTO Wizard, bubble factor (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)
- Toy example: 10-player SNG, 1,000 chips each, payouts $500/$300/$200. SB and BB are all-in on hand one: loser goes from $100 to $0, winner gains only $84.44. BF = 100/84.44 = 1.18, required equity 54% instead of 50% — [same (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/) (arithmetic re-checked, see Inferences)

By stage and stack
- Money bubble: BF about 1.6 for the average stack in a cited Sunday Million chart; final table about 1.7, usually the most extreme; heads-up BF = 1; winner-take-all BF = 1 — [same (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)
- 8-handed final table example (~25bb average): second chip leader (37bb) vs chip leader (41bb) has BF 2.06, needing 67% equity, but about 53% vs the short stack; a 29bb mid stack reaches BF 1.93; the 9bb shortest stack sits at 1.28-1.4; the chip leader's BF is as low as 1.11 but high vs the second stack — [same (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)
- Medium stacks carry the highest BF; short stacks have low BF and should target other short stacks — [same (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)
- Final table example: covered CO (second in chips) has a 17.8% risk premium vs the SB chip leader, whose premium vs CO is 6.6% — [GTO Wizard, IP vs chip leader (excerpt)](https://blog.gtowizard.com/icm-strategy-playing-ip-against-the-chip-leader-on-the-final-table/)

ICM postflop (BB 70bb covering BTN 40bb, A83 rainbow)
- "Downward drift: Big bets become small bets, small bets become checks/calls, checks/calls become folds"; solvers take low-variance lines; the covering player can be more aggressive, more so the larger the coverage — [GTO Wizard, ICM postflop (read)](https://blog.gtowizard.com/how-icm-impacts-postflop-strategy/)
- BTN still c-bets 100% but almost only the smallest size. Facing 25% pot, the covering BB goes from about 42% call / 48% fold / just over 10% raise (chip EV) to folding less, calling more and raising just over 12% (ICM). On a 2h turn BB leads over 25% under ICM and never in chip EV; BTN overbets often become half pot — [same (read)](https://blog.gtowizard.com/how-icm-impacts-postflop-strategy/)

Satellites
- With equal prizes ICM pressure is extreme and folding AA preflop is often correct once a seat is locked, since extra chips add no prize; fold equity becomes the most valuable equity — [GTO Wizard, folding AA (excerpt)](https://blog.gtowizard.com/when-is-it-correct-to-fold-aa-preflop/); [bubble factor article (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)

PKO
- Bounties can push BF below 1: on hand one of a PKO example every player has BF 0.82 (45% equity to call), a negative risk premium — [GTO Wizard, bubble factor (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)
- Bounty power converts the bounty's value into chips and widens ranges; near the bubble it does not fully cancel ICM when your tournament life is at risk — [GTO Wizard, ICM in PKOs (excerpt)](https://blog.gtowizard.com/how-does-icm-impact-pko-strategy/)

Limits and FGS
- ICM looks only at current stacks and payouts: no blind increases, position or future hands, and it assumes equal skill — [ICMIZER on FGS (excerpt)](https://www.icmizer.com/en/blog/how-fgs-future-game-simulation-calculator-works/); [HoldemResources author interview (excerpt)](https://www.pokerstrategy.com/news/content/Interview-with-HoldemResources-Calculator-Inventor-Helmuth-Melcher_65746/)
- FGS simulates a few future hands (Nash-based) before applying ICM; cost grows exponentially with depth; it still assumes near-optimal, equal-skill play; the HRC author cites only about +0.3% ROI over plain ICM in simulations — [ICMIZER (excerpt)](https://www.icmizer.com/en/blog/how-fgs-future-game-simulation-calculator-works/); [interview (excerpt)](https://www.pokerstrategy.com/news/content/Interview-with-HoldemResources-Calculator-Inventor-Helmuth-Melcher_65746/)
- Further situations where ICM breaks down are discussed in — [GTO Wizard, When ICM Breaks Down (excerpt only)](https://blog.gtowizard.com/when-icm-breaks-down/)

### Inferences
Own worked example (Malmuth-Harville method: P(1st) = chip share, then recurse on remaining players; computed with a script). The same script reproduces GTO Wizard's toy figures ($184.44 for the winner, $101.94 for each other player).
- 4 players, 3 paid (50/30/20), stacks A 5,000, B 2,500, C 1,500, D 1,000. Equities: A 37.28, B 27.73, C 20.45, D 14.54 (sum 100). Note A has 50% of chips but 37% of the money.
- A shoves, B calls (blinds ignored): fold = 27.73; win (B has 5,000) = 37.28; lose = 0. B risks 27.73 to gain 9.55: BF = 2.91, required equity 74.4% (risk premium +24.4 points).
- The reverse (B shoves, A calls): A fold 37.28, win 44.66, lose 27.73, BF = 1.29, required 56.4%.
- Short stack D calling A: fold 14.54, win 22.63, lose 0, BF = 1.80, required 64.2%.
- Lesson: same table, same cards, three different thresholds; the middle stack vs the leader pays the most.
- With dead money, a usable approximation is required equity = BF x call / (BF x call + pot before calling).
- PKO approximation (own): when you cover the opponent, add the bounty's chip value to what you can win; when you do not cover, there is no bounty for you in that pot, so no discount.

### Gaps
- No full PKO formula with bounty power from a source.
- No clean sourced comparison of money bubble vs final-table bubble (the excerpt retrieved was self-contradictory and was dropped).
- No ICM data on 3-bet or multiway postflop pots.

## Which heuristics are robust enough to teach, and which popular rules are wrong or oversimplified?

### Takeaway
Teach heuristics as directions ("more often / less often, smaller / bigger") tied to a reason, never as absolutes; the most common false rules are "always c-bet", "never donk", "check means weakness", "the chip leader can do anything" and "ICM only matters on the bubble".

### Cited Findings
- Robust: bet more and smaller on hard-to-hit boards; check more on medium and straight-possible boards — [GTO Wizard, IP c-betting (read)](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)
- Robust: BB checks to the raiser on all but its best flops — [GTO Wizard, defending blinds (read)](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)
- Robust: multiway, c-bet less often and use big sizes rarely — [GTO Wizard, two callers (read)](https://blog.gtowizard.com/playing-in-position-against-two-callers/)
- Robust: under ICM, drift down (smaller bets, more checks, more folds), with the covering player allowed more aggression — [GTO Wizard, ICM postflop (read)](https://blog.gtowizard.com/how-icm-impacts-postflop-strategy/)
- Oversimplified "ICM only matters on the bubble": even hand one of an SNG needs 54% to call a first-hand all-in — [GTO Wizard, bubble factor (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)
- Oversimplified "ICM means never raise": the covering BB check-raises more under ICM — [GTO Wizard, ICM postflop (read)](https://blog.gtowizard.com/how-icm-impacts-postflop-strategy/)
- Oversimplified "short stacks must tighten most on the bubble": medium stacks carry the highest BF; short stacks lower — [GTO Wizard, bubble factor (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)

### Inferences
- Wrong as stated: "the preflop raiser always c-bets" (BTN vs BB still checks about a quarter; CO OOP vs BTN checks about three quarters; 875 OOP checks nearly everything).
- Wrong as stated: "never donk bet" (2% average is rare, not zero; more in multiway and on low connected boards).
- Oversimplified: "dry board = small, wet board = big"; "checking = weakness"; "chip leader risks nothing" (BF vs the second stack is high); "just follow MDF" (blockers and population tendencies matter); "rule of 4" on the flop only applies when seeing both turn and river with no further bet.
- Solver outputs are equilibrium for given ranges and sizes; against real fields, exploit (e.g. bluff less vs players who do not fold). Mixed-frequency hands should not be taught as having a single right answer.

### Gaps
- The MDF, "rule of 4" and exploit remarks above are standard reasoning, not tied to a fetched source.

## App check 1: checking AK on 7-6-5 vs the BB as the main line (content/lessons/day_05.json and day_07.json)

### Takeaway
Checking is a defensible main line and consistent with the sources on low connected boards, but no source gives AK's solver frequency, so it should be taught as "check is a good default" and not as "betting is a mistake". The questions' keyed answers hold up mainly because the distractors give clearly bad reasons.

### Cited Findings
- Straight-possible and medium boards are poor c-bet boards for the IP raiser — [GTO Wizard, IP c-betting (read)](https://blog.gtowizard.com/flop-heuristics-ip-c-betting-in-mtts/)
- On 8-7-5 (BTN vs BB, 100bb) the IP raiser c-bets only about one third of the time, usually under one third pot — [PokerCoaching (read)](https://pokercoaching.com/blog/c-betting-low-card-boards/)
- Even on BB's best flops, BB's equity barely reaches 50% — [GTO Wizard, defending blinds (read)](https://blog.gtowizard.com/flop-heuristics-for-defending-the-blinds-in-mtts/)

### Inferences
- Content located: day_05 has the theory text, the example (K-J check) and a quiz question (30bb, CO vs BB, AhKd on 7s6s5d, keyed "check with frequency"); day_07 has the 40bb version (AcKd on 7h6h5s, keyed "check").
- Own simulation on 7s6s5d. CO = the app's own 27.6% CO range; BB flat range ASSUMED (22-99, A2s-ATs, K2s-KJs, Q4s-QJs, J6s+, T6s+, 95s+, 84s+, 74s+, 63s+, 53s+, 43s, A5o-AJo, K9o-KQo, Q9o+, J9o+, T8o+, 98o, 87o). Results: CO range equity 49.7% (even); AhKd vs BB range 45.3%; two pair or better CO 5.8% vs BB 8.9%; straights CO 1.2% vs BB 5.3%. So BB has the nut advantage, not a clear equity advantage. "BB has many straights" is better phrased as "BB has far more straights than CO" (about 5% of its range).
- Hand facts verified: 98, 84 and 43 are straights on 7-6-5; AhKd on 7s6s5d has only a backdoor diamond draw.
- Suggested wording fixes: (a) "6 outs de overcards" in day_05 should say the outs are not clean (pairing A or K does not beat a straight, set or two pair); (b) the day_05 theory says low connected boards get "bigger and polarised" bets: GTO Wizard supports that, PokerCoaching shows mostly small bets on 875 at 100bb, so add "tendência" or note both sizes exist; (c) add one sentence that betting AK there sometimes is part of mixed strategies and not a blunder (this last point is judgement, unverified by a solver).

### Gaps
- No solver output for AK specifically on 765 at 30-40bb with ante; verifying it needs a solver run (GTO Wizard node CO vs BB, 30bb and 40bb).

## App check 2: folding Q-T offsuit by ICM on the bubble vs a chip-leader shove (content/lessons/day_06.json)

### Takeaway
The fold is mathematically supported for realistic shoving ranges, and clearly so if the BTN shoves about 44% or tighter; only against a near any-two shove does it depend on payouts and stack field. The question is sound but should state or hint at the villain's range.

### Cited Findings
- Required equity rises with BF = $ lost / $ gained; money-bubble BF about 1.6 for the average stack in a large-field example — [GTO Wizard, bubble factor (read)](https://blog.gtowizard.com/what-is-the-bubble-factor-in-poker-tournaments/)

### Inferences
Spot as written: hero 12bb in BB with QcTd, covering BTN shoves, SB folds, bubble, two other players near 2bb. Ante and villain range are not stated.
- Chip EV (own): call 11bb; required equity 11/25.5 = 43.1% with a 1bb BB ante, or 11/24.5 = 44.9% without.
- QcTd equity (own Monte Carlo, 250k trials): vs any two 57.3%; vs the app's BTN range (about 44%) 46.7%; vs a tighter range of about 22% (22+, A2s+, K9s+, Q9s+, J9s+, T9s, A8o+, KTo+, QJo) 37.8%. So the statement "the call is +EV in chips" is true for a 44%+ range but FALSE if the BTN shoves only about 22%.
- Break-even BF (own, with ante, call 11, pot 14.5): vs any two, fold is right only if BF > 1.77; vs the 44% range, fold is right if BF > 1.15 (very easy to exceed on a bubble). With the cited average BF of 1.6, required equity is about 54.8%: fold vs 44% range, marginal call vs any two.
- Own ICM model (Malmuth-Harville, illustrative: 151 left, 150 paid, min cash 2 buy-ins, villain 70bb, BB ante): required equity 60.8% / 63.7% / 67.4% for average stacks of 20 / 30 / 45bb, so a fold even vs any two (57.3%). With a different structure (min cash 1.5 buy-ins, heavier top) required equity was 57.7%, essentially break-even vs any two. These are model figures, not a solved real tournament.
- The two 2bb stacks barely changed the model's result (63.7% with, 63.3% without) because ICM ignores that they are about to be forced in by blinds; in reality that makes folding even more attractive, so the lesson's reasoning is directionally right (an ICM/FGS limitation worth teaching).
- Suggested wording: add "o chip leader está empurrando muitas mãos (cerca de 40-50%)" and keep the answer; this makes both claims (+EV in chips, fold by ICM) true.

### Gaps
- Not checked in ICMIZER or HoldemResources, and no Nash shove range for this spot was computed.
