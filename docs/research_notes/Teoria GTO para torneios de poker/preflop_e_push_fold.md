# Preflop GTO and push/fold in NLHE tournaments (MTT)

Research date: 8 Dec 2026. "BBA" = 1bb big blind ante. "cEV" = chip EV (no ICM). "(excerpt only)" = seen in a search-result excerpt, page not opened, so lower confidence.

## RFI ranges and opening sizes by position and stack depth

### Takeaway
No free text source found gives full per-position hand lists for MTT with ante at 100/40/25/15bb, and published percentages differ a lot. The reliable shape: early position stays near 14-20% at all depths, the button and small blind are far wider than in cash, opens shrink from about 2.3bb deep to a min-raise at 20bb and below, and below about 15bb the strategy mixes min-raise, limp and shove.

### Cited Findings

**GTO Wizard, UTG in MTT cEV solutions (the page does not state table size)** — [GTO Wizard, How Stack Sizes Change Your Range](https://blog.gtowizard.com/how-stack-sizes-change-your-range/)
- UTG open frequency: 100bb 16.5%; 50bb 17.7%; 30bb higher than at 50bb (no number); 20bb tighter again (no number); 17bb 15.8%; 14bb 16%; 8bb strategy "changes considerably"; 5bb 20% (the same article also says "almost 25%"); 2bb about 36.5%.
- The trend is not linear: UTG tightens in two stretches between about 35bb and 8bb.
- Open size: 2.3bb at 100-50bb; 2.1bb at 30bb; 2bb (minimum) at 20bb and below.
- 50bb compared with 100bb: more often A3s, ATo, K8s, KJo, QJo; added KTo, K7s, K6s; removed 76s, 65s; 44, 33, 22 played less.
- 30bb: 33 and 22 are never opened.
- 20bb: weakest opened pair is 66; A3s and K7s played less; A9o added.
- 17bb: A4s and 55 out; 66 mixed.
- 14bb: A4s and 55 are occasional limps; 66 always played (partly as a limp); limps 4.6% of hands (AA and KK among them, as traps); min-raises 7.5%; open-shoving becomes viable with middling pairs, strong offsuit Ax and strong suited broadways.

**GTO Wizard, short stacks (nine-handed models)** — [GTO Wizard, Short-Stacked Play in MTTs](https://blog.gtowizard.com/short-stacked-play-in-mtts/)

| Spot | Model | Open-shove | Min-raise | Note |
|---|---|---|---|---|
| BTN 13bb | cEV, symmetric | 25% | 13.1% | |
| BTN 13bb | ICM, 25% of field left | 20.6% | 18.4% | |
| BTN 10bb | cEV, symmetric | 33.9% | 5.5% | VPIP 60.1% |
| BTN 10bb | ICM, 25% field (SB 21bb, BB 53bb) | 30.2% | 9.7% | VPIP 60.6% |
| UTG 10bb | cEV | 11.4% | 4.2% | |
| UTG 10bb | ICM, 25% field | 8% | 7.1% | |
| UTG 4bb | cEV | 30.3% | - | |
| UTG 4bb | ICM, 25% field | 28.2% | - | |

**RangerPro 8-max percentages (method, solver, ante and open size NOT stated on the page; only 100bb is clearly free)** — [RangerPro 8-max](https://rangerpro.fr/poker-ranges/8-max)

| Stack | UTG | UTG+1 | LJ | HJ | CO | BTN | SB |
|---|---|---|---|---|---|---|---|
| 100bb | 19.2 | 22 | 24.9 | 29.7 | 36.7 | 57.2 | 78.3 |
| 50bb | 20.1 | 22 | 25.8 | 30.3 | 37 | 56 | 74.1 |
| 25bb | 19.3 | 21.4 | 24.7 | 30.8 | 36.8 | 47.8 | 75.6 |
| 20bb* | 18.4 | 21 | 24 | 27.6 | 33.6 | 45.4 | 75.6 |
| 15bb* | 13.6 | 15.4 | 18.1 | 22 | 27.9 | 35.7 | 71.9 |
| 10bb* | 17.5 | 19.3 | 22.5 | 27 | 30.9 | 37.6 | 66.2 |

\* includes all-in hands. SB figures include limps: at 100bb the SB chart has 104 of 169 hand types limping and 41 raising (hand-type counts, not combos).

**Other published figures (excerpt only)**
- 40bb with antes, approximate: UTG 17%, UTG+1 19%, LJ 23%, HJ 28%, CO 36%, BTN 51%; SB about 35-40%. At 100bb the same site puts UTG about 13% and BTN about 42% — [Preflop Wizard](https://www.preflopwizard.app/blog/mtt-preflop-strategy)
- BTN at 100bb MTT about 56%, mostly min-raises — [BeyondGTO](https://beyondgto.com/ranges/rfi-100bb-btn)

**6-max reference (cash, not MTT)**
- 6-max 100bb cash with PokerStars 500z rake: UTG opens 17.1%, BTN 41.5% (the page gives no other positions in text). "At higher rake the solver plays tighter and calls less." — [RangeConverter free charts](https://rangeconverter.com/free-poker-charts)

### Inferences
- For 6-max MTT with BBA, the best available proxy is the 8-max LJ, HJ, CO, BTN, SB seats (same number of players behind and the same 1bb ante). This ignores the small card-removal effect of two extra folds.
- At 14bb UTG, 16% total minus 4.6% limp and 7.5% min-raise leaves roughly 4% open-shove (my subtraction; the article gives no shove figure).
- At BTN 10bb cEV, 60.1% VPIP minus 33.9% shove and 5.5% min-raise leaves about 21% in some other action, presumably limps.
- For lessons, teach ranges as bands, not single numbers: early about 14-20%; CO about 28-37%; BTN about 36-57% depending on depth and source.
- What leaves first as UTG gets shallower: small suited connectors and small pairs. What gains: offsuit and suited high cards (A9o, ATo, KJo).

### Gaps
- No per-position hand lists in readable text for 100/40/25/15bb. RangeConverter's free PDFs (see sources section) are the likely way to get them but were not opened (they are graphical charts).
- No 6-max MTT solver percentages found.
- No 9-max solver percentages with a confirmed source. A search excerpt mentioned 9-handed BTN 38% at 15bb to 52.5% at 70bb and early position 13.9-17%, but I could not tie it to a specific page, so do not use it.
- "Which hands enter first / which are mixed" is only documented for UTG (GTO Wizard above), not for the other seats.

## Defense: BB versus open, small blind, 3-bet and 4-bet

### Takeaway
With antes the big blind defends far more than in raked cash (one solve says 82% versus a button open at 100bb against 41% in cash). The usual sizing rule is about 3x the open in position and about 4x out of position; no solver-grade public source for 4-bet ranges was found.

### Cited Findings

**Big blind (GTO Preflop's own app solves; the solver is not named)** — [GTO Preflop, Big Blind Defense](https://gtopreflop.com/posts/big-blind-defense)

Cash, 100bb, 8-max, 5% rake, 2.5bb open (SB opens 3bb). This is CASH, a lower bound for MTT:

| Opener | Call | 3-bet | Total defence |
|---|---|---|---|
| UTG | 14.6 | 3.6 | 18.3 |
| UTG+1 | 15.9 | 4.1 | 20.0 |
| LJ | 16.8 | 4.5 | 21.4 |
| HJ | 19.6 | 5.9 | 25.6 |
| CO | 23.8 | 7.7 | 31.4 |
| BTN | 29.8 | 11.5 | 41.3 |
| SB | 33.8 | 16.2 | 50.0 |

- Tournament (12.5% ante, opens 2.0-2.3bb), BB defence versus a BTN open: 82.4% at 100bb; low-to-mid 80s from 25bb up; peak 87.2% at 20bb; about 58.4% at 10bb.
- 3-bet examples versus a BTN open: always AA, KK, QQ, JJ, AKs, AKo, AQs; mostly T9s (96%), JTs (93%); blocker hands A5o (87%), A5s (69%), K2s (43%), K3s (31%); A2s-A4s mostly call. Stated size about 12bb over a 2.5bb open (the 2.5bb open suggests this is the cash solve; my reading).
- BB calling a BTN jam (12.5% ante): 3bb 96.4%; 4bb 73.8%; 5bb 55.5%; 6bb 46.0%; 8bb 34.9%.
- Conflict: RangerPro lists BB defence versus a raise at 100bb as only 28.5% (59 of 169 hand types flat, 5 of 169 3-bet; opener, size and ante not stated) — [RangerPro](https://rangerpro.fr/poker-ranges/8-max)

**Short-stack defence** — [GTO Wizard, Short-Stacked Play](https://blog.gtowizard.com/short-stacked-play-in-mtts/)
- BTN 15bb versus an early-position open, cEV: call 6.6%, shove 8.5%. With ICM (25% field): similar shove frequency, virtually no calls, linear shoving range including suited broadways.
- SB 11bb versus a CO raise: cEV calls often; ICM virtually never calls.
- BB 14bb versus a CO raise: cEV calls many suited Ax and broadways; ICM folds more weak offsuit Qx and Jx and shoves more.
- BB with 7bb versus a 2x UTG open: call very wide; with 96s calling beats shoving by more than 1bb — [GTO Wizard, Playing Under 10bb (cEV)](https://blog.gtowizard.com/playing-under-10bb-part-1-cev/)

**Range shape and sizing**
- Open: 2-2.5bb is a solid default. 3-bet about 3x the open in position, closer to 4x out of position. Linear 3-bet range = strong and medium value that plays well against calls; polarised = premiums plus bluffs with blockers (examples A5s, K9s). No 4-bet multiple given (smaller versus aggressive players, larger versus passive). The article does not separate cash from tournaments — [PokerCoaching, preflop bet sizing](https://pokercoaching.com/blog/preflop-strategy-guide-the-ultimate-guide-to-preflop-bet-sizing/)
- At 20bb with ICM, the BB's 3-bet range versus the SB is very polar (excerpt only) — [GTO Wizard, ICM and Blind Battles: BB](https://blog.gtowizard.com/icm-and-blind-battles-the-big-blind/)
- Versus an SB limp the BB's raising range is polarised at all stack depths and includes weak offsuit hands (excerpt only) — [GTO Wizard, Limped Pots as BB](https://blog.gtowizard.com/playing-limped-pots-as-the-bb-in-mtts/)

**Small blind**
- MTT charts show a limp-heavy SB with 66-78% of hands played (table in the first section) — [RangerPro](https://rangerpro.fr/poker-ranges/8-max)
- RangeConverter's 20bb and 10bb MTT sets are solved without limps (raise or fold), which is a simplification of the tree — [RangeConverter](https://rangeconverter.com/free-poker-charts)

### Inferences
- With MTT opens of 2.0-2.3bb, "4x out of position" means roughly 8-9bb, and "3x in position" roughly 6-7bb.
- BB 3-bet versus late opens is neither purely linear nor purely polar in the GTO Preflop examples: premiums, some suited broadway/connectors and blocker bluffs, with many medium hands flatting.
- At about 15bb and below, the re-raise is all-in and the range tends to be linear, especially under ICM.

### Gaps
- No public solver-grade hand lists for 3-bet and 4-bet by position and depth in MTT; no 4-bet sizing numbers; no cold-4-bet or squeeze data.
- No MTT (ante) BB defence by opener position other than BTN.
- No full SB hand-by-hand strategy.

## Push/fold: Nash charts, depth threshold, re-jam

### Takeaway
A free, hand-by-hand heads-up Nash chart exists (HoldemResources: no ante and 10% ante, not BB ante). Multiway free data are approximations or partial. Solvers do not switch to pure push/fold at 15bb: min-raises and limps survive down to roughly 7-10bb, though jam-or-fold is a good practical simplification around 10bb and below.

### Cited Findings

**Depth at which push/fold applies**
- "Playing push-or-fold is typically only recommended up to around 10bb, depending on the situation. Using push-or-fold for >20bb is almost certainly a bad idea." — [HoldemResources HU Nash](https://www.holdemresources.net/hune)
- At 10bb all-in or fold is the standard advice, especially from late position, and cEV largely agrees; under ICM the weakest shoves become min-raise-folds — [GTO Wizard, Short-Stacked Play](https://blog.gtowizard.com/short-stacked-play-in-mtts/)
- UTG in an 8-seat-style model with 0.125bb antes: at 9bb the min-raise range is AA plus a few bluffs; the min-raise range disappears at 7bb and AA then shoves. UTG 9bb shoves 16.3% (LJ calls 9.5%). HJ 3bb shoves 39.2% with symmetric stacks, 47.8% asymmetric — [GTO Wizard, Playing Under 10bb (cEV)](https://blog.gtowizard.com/playing-under-10bb-part-1-cev/)

**Multiway first-in shoves (free dataset, approximation)** — [push-fold-ranges on GitHub](https://github.com/hasuwini77/push-fold-ranges)
- 6-max and 9-max, 169 hands, 1-25bb, push frequencies per seat; chip-EV, **no ante**, no ICM; computed by fictitious play (220 iterations, 6,000 equity samples per matchup); CC BY 4.0; ranges last verified 12 Oct 2026. Published by [RangeMyHand](https://www.rangemyhand.com/push-fold).

**Heads-up Nash, hand by hand** — [HoldemResources HU Nash](https://www.holdemresources.net/hune)

How to read: each value is the LARGEST effective stack (bb, before blinds) at which SB shoves / BB calls. SB can only shove or fold; BB only call or fold. "20+" = at any stack up to 20bb. Format: `HAND push/call (push/call with 10% ante)`; the first pair is no ante. The "10% ante" tab is a classic ante, NOT a 1bb big blind ante. "a-b&<=c" = shove between a and b bb, and also at c bb or less (only 63s, 53s, 43s have such gaps in the chart). The page says the chart simplifies the exact equilibrium (mixed strategies and small gaps omitted) and that other published charts (SNGPT, Mathematics of Poker) differ slightly. Parsed by script from the page HTML, not retyped.

```
Pairs: AA 20+/20+ (20+/20+); KK 20+/20+ (20+/20+); QQ 20+/20+ (20+/20+); JJ 20+/20+ (20+/20+); TT 20+/20+ (20+/20+); 99 20+/20+ (20+/20+); 88 20+/20+ (20+/20+); 77 20+/20+ (20+/20+); 66 20+/20+ (20+/20+); 55 20+/20+ (20+/20+); 44 20+/20+ (20+/20+); 33 20+/20+ (20+/20+); 22 20+/15.0 (20+/16.9)
Ax suited: AKs 20+/20+ (20+/20+); AQs 20+/20+ (20+/20+); AJs 20+/20+ (20+/20+); ATs 20+/20+ (20+/20+); A9s 20+/20+ (20+/20+); A8s 20+/20+ (20+/20+); A7s 20+/20+ (20+/20+); A6s 20+/20+ (20+/20+); A5s 20+/20+ (20+/20+); A4s 20+/20+ (20+/20+); A3s 20+/20+ (20+/20+); A2s 20+/20+ (20+/20+)
Ax offsuit: AKo 20+/20+ (20+/20+); AQo 20+/20+ (20+/20+); AJo 20+/20+ (20+/20+); ATo 20+/20+ (20+/20+); A9o 20+/20+ (20+/20+); A8o 20+/20+ (20+/20+); A7o 20+/20+ (20+/20+); A6o 20+/20+ (20+/20+); A5o 20+/20+ (20+/20+); A4o 20+/18.3 (20+/20+); A3o 20+/16.6 (20+/19.1); A2o 20+/15.8 (20+/18.1)
Kx suited: KQs 20+/20+ (20+/20+); KJs 20+/20+ (20+/20+); KTs 20+/20+ (20+/20+); K9s 20+/20+ (20+/20+); K8s 20+/17.6 (20+/20+); K7s 20+/15.2 (20+/17.4); K6s 20+/14.3 (20+/16.4); K5s 20+/13.2 (20+/15.1); K4s 20+/12.1 (20+/13.9); K3s 19.9/11.4 (20+/12.9); K2s 19.3/10.7 (20+/12.3)
Kx offsuit: KQo 20+/20+ (20+/20+); KJo 20+/20+ (20+/20+); KTo 20+/20+ (20+/20+); K9o 20+/17.1 (20+/19.8); K8o 18.0/13.8 (20+/16.1); K7o 16.1/12.4 (18.3/14.3); K6o 15.1/11.0 (17.4/12.8); K5o 14.2/10.2 (16.4/11.8); K4o 13.1/9.1 (15.0/10.5); K3o 12.2/8.7 (14.3/9.9); K2o 11.6/8.1 (13.3/9.4)
Qx suited: QJs 20+/20+ (20+/20+); QTs 20+/20+ (20+/20+); Q9s 20+/16.1 (20+/18.5); Q8s 20+/13.0 (20+/14.9); Q7s 20+/10.5 (20+/12.0); Q6s 20+/9.9 (20+/11.4); Q5s 20+/8.9 (20+/10.2); Q4s 16.3/8.4 (18.6/9.7); Q3s 13.5/7.8 (15.5/8.8); Q2s 12.7/7.2 (14.5/8.2)
Qx offsuit: QJo 20+/19.5 (20+/20+); QTo 20+/15.3 (20+/17.8); Q9o 20+/11.7 (20+/13.5); Q8o 13.0/9.7 (14.9/11.3); Q7o 10.3/8.0 (11.8/9.2); Q6o 9.6/7.3 (11.3/8.4); Q5o 8.9/6.8 (10.3/7.8); Q4o 7.9/6.2 (9.5/7.1); Q3o 7.5/5.9 (8.6/6.7); Q2o 7.0/5.6 (8.1/6.4)
Jx suited: JTs 20+/18.0 (20+/20+); J9s 20+/13.4 (20+/15.4); J8s 20+/10.6 (20+/12.2); J7s 20+/8.8 (20+/10.0); J6s 18.6/7.0 (20+/8.1); J5s 14.7/6.9 (18.5/7.9); J4s 13.5/6.1 (15.4/7.0); J3s 10.6/5.8 (12.4/6.6); J2s 8.5/5.6 (10.3/6.4)
Jx offsuit: JTo 20+/12.7 (20+/15.1); J9o 20+/9.5 (20+/10.9); J8o 13.3/7.6 (15.4/8.8); J7o 8.5/6.4 (9.7/7.4); J6o 6.5/5.4 (7.5/6.2); J5o 6.0/5.1 (7.1/5.9); J4o 5.4/4.7 (6.4/5.4); J3o 5.0/4.5 (5.8/5.0); J2o 4.6/4.2 (5.5/4.8)
Tx suited: T9s 20+/11.5 (20+/13.0); T8s 20+/9.3 (20+/10.6); T7s 20+/7.4 (20+/8.5); T6s 20+/6.3 (20+/7.2); T5s 11.9/5.2 (13.6/6.0); T4s 10.5/5.2 (12.4/5.9); T3s 7.7/4.8 (8.9/5.5); T2s 6.5/4.5 (7.4/5.1)
Tx offsuit: T9o 20+/8.4 (20+/9.7); T8o 17.5/6.6 (20+/7.7); T7o 9.0/5.5 (10.4/6.5); T6o 5.7/4.6 (6.7/5.2); T5o 4.1/4.0 (4.9/4.5); T4o 3.8/3.8 (4.6/4.3); T3o 3.4/3.6 (4.2/4.2); T2o 2.9/3.5 (3.7/3.9)
9x suited: 98s 20+/8.2 (20+/9.5); 97s 20+/7.0 (20+/8.0); 96s 20+/5.8 (20+/6.7); 95s 14.4/5.0 (16.5/5.6); 94s 6.9/4.3 (8.0/4.8); 93s 4.9/4.1 (6.0/4.6); 92s 3.7/3.9 (4.7/4.3)
9x offsuit: 98o 20+/6.0 (20+/6.9); 97o 10.8/5.0 (12.4/5.7); 96o 5.2/4.2 (6.5/4.9); 95o 3.5/3.7 (4.2/4.1); 94o 2.7/3.3 (3.2/3.7); 93o 2.5/3.1 (3.0/3.6); 92o 2.2/3.0 (2.7/3.4)
8x suited: 87s 20+/6.5 (20+/7.4); 86s 20+/5.6 (20+/6.4); 85s 18.8/4.8 (20+/5.5); 84s 10.1/4.1 (11.8/4.7); 83s 2.7/3.6 (3.3/4.0); 82s 2.5/3.5 (3.0/3.9)
8x offsuit: 87o 14.7/4.7 (16.8/5.4); 86o 7.0/4.1 (8.5/4.6); 85o 3.0/3.6 (3.8/4.0); 84o 2.3/3.2 (2.8/3.5); 83o 1.9/2.9 (2.3/3.2); 82o 1.8/2.8 (2.2/3.1)
7x suited: 76s 20+/5.4 (20+/6.0); 75s 20+/4.8 (20+/5.5); 74s 13.9/4.1 (15.9/4.7); 73s 2.5/3.6 (3.0/4.0); 72s 2.1/3.3 (2.5/3.6)
7x offsuit: 76o 10.7/4.0 (13.5/4.5); 75o 2.6/3.6 (3.3/4.0); 74o 2.1/3.2 (2.6/3.6); 73o 1.8/2.9 (2.2/3.2); 72o 1.6/2.6 (1.9/2.9)
6x suited: 65s 20+/4.9 (20+/5.5); 64s 16.3/4.3 (18.8/4.7); 63s 5.1-7.1&<=2.3/3.8 (4.7-8.9&<=2.8/4.2); 62s 2.0/3.3 (2.4/3.7)
6x offsuit: 65o 2.4/3.7 (3.0/4.1); 64o 2.0/3.3 (2.5/3.7); 63o 1.7/2.9 (2.1/3.3); 62o 1.5/2.7 (1.8/3.0)
5x suited: 54s 20+/4.6 (20+/5.1); 53s 3.8-12.9&<=2.4/4.0 (3.8-15.2&<=2.9/4.5); 52s 2.0/3.6 (2.4/3.9)
5x offsuit: 54o 2.1/3.5 (2.5/3.8); 53o 1.8/3.1 (2.1/3.5); 52o 1.5/2.8 (1.9/3.1)
4x suited: 43s 4.9-10.0&<=2.2/3.8 (4.7-11.5&<=2.6/4.2); 42s 1.8/3.4 (2.2/3.8)
4x offsuit: 43o 1.6/3.0 (2.0/3.3); 42o 1.4/2.7 (1.7/3.0)
3x suited: 32s 1.7/3.3 (2.1/3.6)
3x offsuit: 32o 1.4/2.6 (1.6/2.9)
```

**Re-jam**
- Only one solver figure found: BTN 15bb versus an early-position open jams 8.5% and calls 6.6% (cEV) — [GTO Wizard, Short-Stacked Play](https://blog.gtowizard.com/short-stacked-play-in-mtts/)

### Inferences
Share of all 1,326 combos, computed from the HoldemResources thresholds above (my arithmetic, same source):

| Effective stack | SB push, no ante | BB call, no ante | SB push, 10% ante | BB call, 10% ante |
|---|---|---|---|---|
| 2bb | 89.4% | 100% | 95.5% | 100% |
| 3bb | 77.7% | 91.9% | 83.1% | 98.2% |
| 5bb | 72.2% | 62.3% | 73.8% | 67.7% |
| 8bb | 62.3% | 45.4% | 66.8% | 48.7% |
| 10bb | 58.4% | 37.3% | 61.4% | 41.2% |
| 12bb | 53.2% | 33.0% | 56.9% | 36.3% |
| 15bb | 45.7% | 28.8% | 51.1% | 31.5% |
| 20bb | 40.3% | 21.7% | 43.3% | 24.1% |

- With a 1bb BBA there is more dead money than in either HoldemResources tab, so real shoving and calling ranges should be wider than these. Do not present the HU chart as an MTT BBA chart.
- The HU chart applies to blind-versus-blind (folded to SB) only, and only for the jam-or-fold game; a solver SB with limps available plays differently.

### Gaps
- No free hand-by-hand HU Nash with a 1bb big blind ante found.
- No free multiway push/fold chart with BBA, and no multiway overcall ranges.
- No full re-jam (3-bet shove) charts by position and depth from a free source.
- HoldemResources offers a raw-data download (1-200bb, 0.05bb steps); not downloaded.

## Which 169-hand charts are free, how they were built, where sources disagree

### Takeaway
The only exact-equilibrium free chart found is heads-up push/fold. Free solver-derived MTT BBA charts for 8-max exist (RangeConverter PDFs, seven depths); most other free material is an approximation, undocumented, or gated.

### Cited Findings

| Source | What is free | Type |
|---|---|---|
| [HoldemResources HU Nash](https://www.holdemresources.net/hune) | All 169 hands, push and call, no ante and 10% ante | Nash equilibrium of the HU jam/fold game, simplified into thresholds |
| [RangeConverter free charts](https://rangeconverter.com/free-poker-charts) | 8-max MTT with 1bb BBA at 100, 60, 50, 40, 30, 20, 10bb; PDF, no account; also cash charts | Solver-derived (own solver); hands rounded to nearest 50%; 20bb and 10bb without limps; no 25bb or 15bb |
| [push-fold-ranges](https://github.com/hasuwini77/push-fold-ranges) | 6/9-max first-in shoves 1-25bb, JSON/CSV | Fictitious-play approximation, no ante, no ICM |
| [RangerPro](https://rangerpro.fr/poker-ranges/8-max) | 8-max 100bb opening charts; deeper library paid (79 EUR/year) | Method not stated |
| [PokerCoaching charts](https://pokercoaching.com/tools/downloadable-preflop-charts/) (excerpt only) | Free tournament chart is 100bb "Exploitative"; 9-handed 12.5% ante 40/25/15bb charts need paid access | Mixed; exploitative chart is by definition not GTO |
| [GTO Wizard blog](https://blog.gtowizard.com/how-stack-sizes-change-your-range/) | Articles with selected frequencies; full library is the paid product | Solver-derived |
| [GTO Preflop](https://gtopreflop.com/posts/big-blind-defense) | Selected BB-defence numbers | Own app solves, solver unnamed |
| [Simple GTO](https://simplegto.com/features/tournament-preflop-charts) (excerpt only) | 8-max MTT 5-100bb, trial/paid | Solved |

Main disagreements:
- MTT BTN RFI at 100bb: about 42% ([Preflop Wizard](https://www.preflopwizard.app/blog/mtt-preflop-strategy), excerpt) vs 56% ([BeyondGTO](https://beyondgto.com/ranges/rfi-100bb-btn), excerpt) vs 57.2% ([RangerPro](https://rangerpro.fr/poker-ranges/8-max)).
- MTT UTG at 100bb: about 13% ([Preflop Wizard](https://www.preflopwizard.app/blog/mtt-preflop-strategy), excerpt) vs 16.5% ([GTO Wizard](https://blog.gtowizard.com/how-stack-sizes-change-your-range/)) vs 19.2% ([RangerPro](https://rangerpro.fr/poker-ranges/8-max)).
- SB: 35-40% opening ([Preflop Wizard](https://www.preflopwizard.app/blog/mtt-preflop-strategy), excerpt) vs 66-78% played including limps ([RangerPro](https://rangerpro.fr/poker-ranges/8-max)).
- BB defence at 100bb: 82.4% vs BTN with ante ([GTO Preflop](https://gtopreflop.com/posts/big-blind-defense)) vs 28.5% "vs a raise" ([RangerPro](https://rangerpro.fr/poker-ranges/8-max)).

### Inferences
- Differences come from table size, ante format (BBA vs 12.5% per player vs none), allowed sizes and limps, cEV vs ICM, solver and rounding. Any chart in a lesson should state these assumptions.
- For building app charts, the safest free route is: RangeConverter PDFs for MTT RFI/defence (check their terms of reuse first), HoldemResources for HU push/fold.

### Gaps
- Reuse licence for HoldemResources and RangeConverter charts was not checked (only the GitHub dataset states CC BY 4.0).
- Modern Poker Theory (Acevedo) chart summaries were not researched within the budget.
- Upswing's free charts were not researched within the budget.

## Comparison with the app's current assumptions

### Takeaway
(1) The 6-max RFI numbers fit a raked cash game, not an MTT with BB ante, where late positions are clearly wider. (2) "Push/fold from about 15bb" is a teaching simplification that solvers do not support at 15bb; about 10bb is better supported. (3) A BB 3-bet of about 10bb over a 2.5bb BTN open is supported.

### Cited Findings
- App ranges computed from the code: UTG 17.3% (39 hand classes), HJ 20.1% (46), CO 27.6% (61), BTN 43.9% (91), SB 39.7% (81). The file comment says they are approximations without a solver and that MTT BBA ranges are "a bit wider" — [backend/utils/ranges.js](</Users/tiagoirber/Library/CloudStorage/OneDrive-Pessoal/1) APPs/Claude Code/Poker Coach 90d/backend/utils/ranges.js>)
- 6-max 100bb cash: UTG 17.1%, BTN 41.5% — [RangeConverter](https://rangeconverter.com/free-poker-charts)
- 8-max seats equivalent to 6-max UTG/HJ/CO/BTN/SB (LJ, HJ, CO, BTN, SB): 24.9 / 29.7 / 36.7 / 57.2 / 78.3 at 100bb — [RangerPro](https://rangerpro.fr/poker-ranges/8-max); 23 / 28 / 36 / 51 / 35-40 at 40bb (excerpt) — [Preflop Wizard](https://www.preflopwizard.app/blog/mtt-preflop-strategy)
- Day 3 content states: 3-bet about 4x out of position vs 3x in position; BB 3-bet of about 10bb vs a 2.5bb BTN open at 100bb; with about 11bb the decision is push/fold; the SB opens about 40% — [content/lessons/day_03.json](</Users/tiagoirber/Library/CloudStorage/OneDrive-Pessoal/1) APPs/Claude Code/Poker Coach 90d/content/lessons/day_03.json>)
- About 3x in position, about 4x out of position — [PokerCoaching](https://pokercoaching.com/blog/preflop-strategy-guide-the-ultimate-guide-to-preflop-bet-sizing/); about 12bb over a 2.5bb open out of position in one solve — [GTO Preflop](https://gtopreflop.com/posts/big-blind-defense)
- Push/fold "typically only recommended up to around 10bb" — [HoldemResources](https://www.holdemresources.net/hune); at 13bb BTN cEV still min-raises 13.1% (shoves 25%), at 10bb 5.5% (shoves 33.9%) — [GTO Wizard](https://blog.gtowizard.com/short-stacked-play-in-mtts/); at 14bb UTG limps 4.6% and min-raises 7.5% — [GTO Wizard](https://blog.gtowizard.com/how-stack-sizes-change-your-range/)

### Inferences
- (1) Percentages: **partly supported**. UTG 17% and BTN 44% are close to cash solver values (17.1 / 41.5) and UTG 17% is also near GTO Wizard's MTT UTG 16.5% (a different seat/table size, so not a like-for-like check). For 6-max MTT with BBA, UTG 17, HJ 20, CO 28 and BTN 44 look tight by roughly 6-13 points against the proxy figures (23-25, 28-30, 36-37, 51-57). "A bit wider" in the code comment understates the gap. The exact app hand lists could not be verified hand by hand against any source.
- (1) SB: a 40% raise-or-fold SB is a **simplification**; MTT charts with ante play far more hands, largely by limping.
- Suggested wording for lessons: label the app ranges as "base conservadora (próxima de cash 100bb); em MTT com ante, abra mais, sobretudo CO, BTN e SB". Changing `RFI_RANGES` would require reviewing `content/`, so labelling is the cheaper fix.
- (2) **Not supported as GTO, acceptable as simplification** if labelled. Better: "até cerca de 10bb, push/fold; de 10 a 15-20bb, mistura de min-raise, shove e alguns limps". The day 3 question using 11bb is a simplification: its claim that the hand almost never reaches a postflop decision does not hold exactly for solver strategies that keep min-raises.
- (3) **Supported**: 10bb = 4x of 2.5bb matches the rule of thumb and sits at or below the one solve found (12bb). With the more typical MTT open of 2-2.3bb the equivalent is about 8-9bb.

### Gaps
- No 6-max MTT BBA solver source to settle point (1) directly.
- No solver-verified MTT BB 3-bet size at 100bb with BBA.
