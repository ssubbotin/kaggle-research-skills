---
name: kaggle-campaign
description: Use when running a Kaggle (or similar) modelling competition end to end - planning a campaign, deciding what to build next, judging whether to blend or rebuild, choosing final submissions, or when a competition score has plateaued. Encodes the phase order, the frontier gauge, and the build-versus-verify budget that separate a top finish from a merely strong one.
---

# Kaggle campaign: how to turn a strong finish into a top finish

Derived from three full campaign postmortems and from the write-ups of winning teams; the campaign evidence itself
is not part of this repository. The first campaign finished in the top few percent of its field, with offline scores
that transferred to the private board as well as anyone's and a model class short of the winner's: **its
verification apparatus was first class and its build throughput was not.** The third finished in the bottom third
of its field after six weeks of careful refinement on a small public board: **it never asked whether its system
class could answer the hidden test at all.** Everything below exists to keep building, judging and framing in the
right proportion. Nothing here depends on the domain.

## The one law

> **A competition is decided by the strongest single model you build, and only then by everything
> you do to it.**

Blending, gating, dose tuning, leaderboard probes, risk gates and selection rules move you within a
frame. They cannot move you to a better frame. If your frame is wrong, perfect execution of
everything else lands mid-field.

## The second law

> **Before the strongest model: can your system class produce the right answer for every class of the hidden
> target, and does your judge contain those classes?**

One campaign built a lookup pipeline for a test in which half of the answers were absent from every lookup source,
judged it on populations that always held the answer among the candidates, and decided on a public board of little
more than a hundred items. The winner came from the middle of the public board with a generative stage, several
independent evidence engines and a local bench they trusted over the board; the most-forked public notebook lost a
third of its score on the hidden set. Three rules follow and they come before Phase 0:

1. **Coverage census (day 1).** List the classes of answers the host defines (read the data page and rules for
   them) and, for each, whether our system class can output the right answer at all. A class we cannot reach is a
   hard ceiling, and any class above about 10 % that we cannot reach is the first build, ahead of every refinement
   of what we can reach. Estimate the class mix in week 1 with weight-free board probes (one stage alone, one source
   alone, a prior alone): the board counts things reliably even when it cannot rank arms.
2. **Bench before pipeline (week 1).** Build the local evaluation that mimics the hidden test by deletion (remove
   the query's evidence; remove the answer from training; remove the answer from every lookup source, by the
   metric's own identity key), with a class-mix-weighted headline, a leakage audit, a shuffled-input placebo that
   must read chance, and a paired-bootstrap adoption rule. Calibrate its mix against the probes of rule 1. From then
   on the bench decides.
3. **The public board is a census instrument, never a judge of arms.** On a board of n items a difference under
   two items is a coin toss on the private set (measured: 16 of 30 sign agreements under one item; a public gain was
   worth less than a third of itself on the private set). No arm is kept, dropped or calibrated on it; no lever
   class is rated from public reads. A public score assembled from many small public gains (most notebook stacks)
   is a selected number: read its mechanisms, discount its score, never treat it as the frontier.

## Phase order (do not reorder)

### Phase 0 — Frame census (first 3 days, before any modelling)
Read every public notebook and every discussion thread, and write down **the representation each
one uses**, not the model name. What is the input tensor? What are its axes? What is the label
space? What is the anchor? Representations, not architectures, are what separates leaderboards.
Output: a short table of distinct frames with a headroom guess for each.

Then pick one frame and build it yourself end to end. Start from its *frame*, and **reuse every
public artefact that serves it**: weights, label tables, auxiliary-model checkpoints,
training code. Rebuilding a published artefact from scratch is admissible only after
plugging the public one in has been tried. Repeat this census of public **artefacts** (not only
frames) every three days through the end: decisive public releases (blends of two frames, a
preprocessing pipeline, shared machine-generated label tables) tend to land in the last two
weeks.

### Phase 1 — Frontier gauge (maintained weekly, forever)
Keep `FRONTIER.md`: every number any competitor states, as **(CV, public, private, frame,
single-model or ensemble)**. Beside it, our own number in the same frame.

Three rules read off this table:

- **The single-model rule.** Until our best *single* model is within ~0.5 metric units of the best
  publicly claimed *single* model, all blending, gating, dose tuning and LB probing is banned.
  Every hour goes to the frame, the capacity, the data, or the augmentation. (The 0.5 is calibrated
  on a metric where the winner's lead over a strong finish was about 2 units; rescale it to the
  spread of your metric.)
  **Compare with REPRODUCIBLE public singles** (notebook plus weights you could re-run), never with
  claims that may be fold ensembles. **When the board leaders are rank blends of different frames, the
  rule lifts**: the gap is then a member gap, and the next build is a decorrelated member and a blend.
  In one campaign our single matched the best reproducible singles while the rule, fed with
  unverifiable claims 0.004-0.009 higher on a 0-1 metric, banned the two-frame blend that the top of
  the board was made of.
- **No ceiling may be declared below the frontier.** A plateau at a number worse than a number
  someone else has publicly reported is a build gap. Ceiling arguments are only admissible at or
  above the best known frame.
- **The frontier is a capability, measured on a clean judge.** Enter public-board numbers of shared
  notebook stacks with an overfitting flag (how many submissions and small accepted steps stand behind
  them). In one campaign the public "frontier" lost about a third of its score on the hidden set, and
  five weeks went into climbing it. What the gauge must list beside each number is the capability it
  stands for (generates unseen answers, number of independent evidence families, data scale, how it
  was validated).

### Phase 2 — Build the frame properly
The frame's own knobs usually outweigh the model:

- **Coordinate system.** What is the anchor, what is the window, what is the resolution? Predict a
  *residual from a cheap deterministic reference* (last known value, a chord, a physics baseline)
  rather than an absolute quantity — it shrinks the label range and buys resolution.
- **Evidence in, summaries out.** Feed the raw evidence field (match costs, posteriors) rather than
  hand-computed summaries; nets lean on plausible summaries and collapse folds.
- **Learn the similarity.** A hand-fixed kernel with a bandwidth near the noise scale destroys the
  signal before the net sees it. If matching is the task, the match must be learned.
- **Whole-object decode.** Emit a distribution per position and decode a globally coherent object
  (path, sequence, mask) rather than reading the argmax per position.

### Phase 3 — Data before architecture
With few training units, the generator is the biggest lever, and it fails in a specific,
**measurable** way.

**Measure the generator's difficulty against real data, never its downstream error alone.**
Top-1 match rate, entropy of the evidence field, confidence calibration. If synthetic is *easier*
than real, it is mis-specified: the net learns over-confidence. The fix is a **measured noise
model** — per-unit gain/offset/drift, missing-data patterns, colour — estimated from the real data,
plus dose annealing. Independent teams have reported exactly this artifact and repaired it; a
campaign that records the same measurement and kills the family instead has thrown the lever away.

A generator that fails is wounded, and the wound names the missing condition. Killing it on a
downstream metric is the single most expensive move available.

### Phase 4 — Cheap variance reduction, in this order
1. **Seeds × folds averaging.** N fold-seeds × K folds, average all N·K checkpoints. Repeatedly
   worth more than any clever combiner and it cannot overfit.
2. **Split-pattern diversity.** Re-draw the group assignment itself, average across patterns.
3. **TTA**, weighted by a confidence statistic rather than uniformly.

### Phase 5 — Combiner ladder
In order, and only after Phase 4:
1. Simplex-constrained **learned per-row gate** (small CNN/BiLSTM over candidate values plus
   disagreement and position features; loss = mixed-prediction error + best-candidate CE).
2. **Posterior-level fusion** (multiply distributions with a uniform floor) when members emit
   distributions — it preserves multimodality that point averaging destroys.
3. Position-banded non-negative least squares when member reliability varies with position.

**Trimmed means are a tail guard, never the combiner.** A trim cannot express a decorrelated
member: it drops it as min-or-max on most rows. If you measure a member with low error correlation
and the combiner refuses it, replace the combiner, not the member.

### Phase 6 — Selection and risk (last two weeks only)
This is where gates belong, and they work: honest OOF over the deployed frame, worst-case veto,
P(regression | resampled board draw), and final picks made on CV alone. Assume the public board is
a small draw and read nothing from it below its own resolution. When public and CV disagree,
investigate once, then trust CV.

**The second pick is chosen for disagreement.** Two near-identical picks waste one: in one competition every
published team that kept two close variants, ours included, lost between three and seven percent of its realised
private score to a run it had set aside. Pick one by the bench, and one that differs in mechanism or in what the
bench says is uncertain.

## Budget rules

- **≥ 3:1 training hours to verification hours** until the single-model gap closes. Invert only
  after Phase 5 begins.
- **A week without a new trained model or a bench-read build while GPU time was available is a stop
  signal.** Re-run the coverage census, the frontier gauge and the artefact census before anything
  else. Receipts, hashes and budgets earn their cost only while they protect a shipping decision.
  (An earlier wording said "without a board submission"; on a small board that rule produced
  dozens of reads and decisions on noise.)
- **The GPU has a queue from day one.** An idle GPU during a campaign is a defect to report the same
  day. In one campaign the queue started on the second-to-last day; the runner-up had trained on tens
  of millions of simulated examples by then.
- **Iterate in big steps.** Test an idea at its best, not at its cheapest shadow, and ask of every
  stage: could the final answer still be right after it? Stages that cap the answer (a filter, a tier,
  a gate, a shortlist) are audited for what they make unreachable before anything is tuned.
- **Refuse hardcoded rules and shortcut features.** A gate, lock, tier or threshold is admitted only
  where a learned decision cannot do the job, and popularity, source and membership features are kept
  out of rankers or ablated explicitly: flexible rankers relearn them and they pay on a
  public-like draw only.
- **Match the ruler to the lever.** A ruler derived from the same source as the training targets
  cannot judge a change to those targets: a move toward the scoring truth reads as harm on it. Judge
  target changes on the truth-side set and on the board.
- **Do not experiment on an insensitive model.** Once a model's sensitivity to anything but its
  teacher is measured small (a distilled student), route changes through the teacher or ship them as
  a new member next to it.
- Cap total evaluations against any one selection set and track the spend; best-of-N is the maximum
  of N noisy draws.
- **Write code fast.** Winners state plainly that agents wrote most of their code. Implementation
  throughput is a competitive variable; treat a slow build as a defect in the campaign, not a fact
  of life.

## Kill discipline

Before recording any family as closed:

1. **Build-parity checklist.** If the method exists in someone's writeup, list every knob the
   original names and verify each is present in our build. First builds of externally described
   methods have scored 2× worse than the original and were then recorded as kills.
2. **Oracle first for original methods.** No external number exists, so manufacture one: build the
   cheating/oracle variant and iterate against the oracle gap.
3. **Name the missing condition.** A kill written as "X does not work" is inadmissible. A kill reads
   "X fails because <mechanism>, and the condition that would fix it is <Y>, which is
   unavailable/measured-not-to-help because <evidence>".

## Rules learned from past campaigns

Distilled from three postmortems in three different domains; the campaign evidence is not part of this
repository.

**About the target and the labels**
1. Read the host's class or case definitions as a build list: each class the host names needs a component that can
   answer it. A class dismissed after one weak build of it is the likeliest place a winner comes from.
2. Census the label sources, not only the frames. When labels are weak (reports, proxies, pseudo-labels), write down
   every possible provenance of the target and attack the assumed one; an independent provenance beats a better
   copy of the same one.
3. Let a capable reader look at the raw evidence. Before running any annotator or model over a summary, ask what
   raw evidence it could see with a bounded tool budget.
4. Use train-only information as privileged signal (an auxiliary head, a teacher); it costs nothing at inference.

**About the judge**
5. Per-class (per-label, per-stratum) error table in every gauge from day one. Macro metrics are won on the weak
   classes.
6. Ration a scarce truth set by effect size; never declare it unusable. It cannot rank tweaks, it can gate large
   construction choices: nested splits, a few pre-registered candidates per round.
7. Validate every ruler early, on an instrument large enough to rank; on a small board use probes that count.
   Within one model family a small public board ranks variants at random while out-of-fold reads predict the hidden
   order.
8. Rigour on a broken instrument is not rigour: pre-registered rules and calibration tables computed from a noisy
   board carry its noise forward as lessons.
9. Absorb a real confounder in training before deciding to correct for it afterwards.

**About building**
10. Several independent evidence families beat variants of one; a second model on the same recipe adds nothing.
11. Point the agent workforce at the task's bottleneck (labelling, data generation, the evaluation), not only at
    deliberation.
12. Price a paid tool against the distance to the next prize line before defaulting to the free local option.
13. For efficiency metrics compute the exchange rate first and spend on accuracy until the next unit costs more
    than it buys.
14. Run the research sweeps (literature, resources and licences, earlier winners) in week 1.

**About process**
15. Numbers, not narratives: one line per finished experiment; agents answer questions from code and data.
16. When the user questions a rule with a plain observation, re-derive the rule before defending it.
17. A leader may come from the middle of the public board. Fear of the public gap pushes toward whatever is fitted
    to it; winners have given up their best public score on principle and been right.

## Standing questions at every weekly review

1. What is our best **single** model's CV, and what is the best publicly claimed single model's CV?
2. If the gap is > 0.5 (rescaled to the metric, see the single-model rule): what are we doing this
   week that is not closing it? Stop that.
3. What fraction of GPU hours last week trained a model versus measured one?
4. Which lever on the frame (coordinates, resolution, window, evidence channels, augmentation) have
   we not yet swept?
5. Is any family recorded as closed whose kill note fails the three tests above?
6. Which public weights, label tables or checkpoints appeared since the last review, and which of them
   have we not plugged in yet?
7. When did we last submit, and which ruler judged each change this week?
8. Which class of hidden answers can our system not produce at all, how large is it by the probes, and what is
   being built for it this week?
9. Which decisions this week were taken on the bench, and which on a public difference under two board items
   (those are void)?
10. How many GPU hours trained a model this week, and was the GPU idle on any day?
11. Which stage of the pipeline is a hardcoded rule, and what does it make unreachable?
