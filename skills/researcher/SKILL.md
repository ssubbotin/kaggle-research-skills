---
name: researcher
description: Use when research plateaus despite tuning, requirements appear to contradict each other, or a new scientific mechanism is needed. Also use for TRIZ, inventive problem solving, and combining invention-council research with autoresearch experiment loops.
---

# Researcher: systematic invention for math, ML, and science

A model trained on physics up to 1900 cannot recombine its way to relativity. When the catalog of
known methods is spent, progress comes from operating on the structure of the problem itself: its
contradictions, its hidden assumptions, its unused resources. This skill is TRIZ (Altshuller)
translated to research work, extended with the recurring heuristics of major scientific inventions:
assumption excavation, symmetry arguments, representation change, analogy transplant.

## The method (current)

This section is the working procedure for a research campaign with a measurable target (a competition, a benchmark,
an internal metric). It replaces a stack of dated amendments; the dated amendments behind these rules are not part
of this repository. The lessons behind every rule are in `LEDGER.md`. Several campaigns stand behind it. In the last one
a pipeline was refined for most of the campaign on a small public leaderboard, while the winning system was built
in big steps and judged on a local bench. The rules below are what would have changed that outcome.

### Preconditions: do these before any council, and in this order

1. **Coverage census.** List the classes of answers the task defines (read the task statement, the data
   description and the rules for them). For each class: can our system class output the right answer at all, and
   how large is the class? Estimate shares with weight-free probes on the real instrument (one stage alone, one
   source alone, a prior alone): a scoreboard counts things reliably even when it cannot rank variants. The ceiling
   of the current system is the sum of the reachable shares. A class above about 10 % that is unreachable is the
   first build; no refinement of a reachable class ranks above it.
2. **The bench.** Build the local evaluation that mimics the target by deletion: remove the query's evidence;
   remove the answer from training; remove the answer from every lookup source, by the metric's own identity key.
   Give it strata that match the classes of step 1, a class-mix-weighted headline, a leakage audit, a
   shuffled-input placebo that must read chance, and a paired-bootstrap adoption rule. Calibrate its mix against
   the probes of step 1. Keep development models (never saw the held-out groups) apart from production models
   (trained on everything). From then on the bench decides.
3. **The scoreboard is a census instrument.** Count the items behind the public number. Under about a thousand
   items, a difference of fewer than two items does not predict the hidden set (measured once: sign agreement at
   about chance under one board item; a public gain was worth less than a third of itself on the hidden set). No arm is
   kept, dropped or calibrated on such differences, and no lesson is written from them.
4. **Research sweeps.** Literature of the last five years, public resources with their licences, the winners of
   earlier editions and of similar tasks. Read in the first week, re-read when the coverage census changes.
5. **A compute queue.** Something trains from the first week. An idle accelerator is reported the same day.

### What counts as a candidate

- **Big steps.** A candidate is a capability the system lacks (a class of answers, a kind of evidence, a view of
  the input) or a stage rebuilt at its best (another model class, another scale of training data, a rule replaced
  by a learned decision). Ask of every stage it touches or keeps: could the final answer still be right after it?
  Stages that cap the answer (filters, tiers, gates, shortlists) are audited for what they make unreachable.
- **Variants are chores.** A weight, a second copy of the same recipe, a rule on top of existing evidence: the host
  decides these on the bench without a council.
- **Learned decisions; no shortcut inputs.** A hardcoded rule (gate, lock, tier, threshold, pin) needs a written
  reason why a learned decision cannot do the job. Popularity, source and membership features stay out of learned
  rankers or are ablated inside the loss; the placebo is how they are caught.
- **Independent families.** Evidence of a different kind before another copy of the same kind. A same-recipe twin
  adds nothing.
- **The frontier is a capability shown on a clean judge.** A public score assembled from many small accepted gains
  is a selected number: read its mechanisms, discount its score, never use it as a target, a base or a gauge.
  Never state a ceiling for our own line below what a clean judge has shown possible.
- **The unknown gets at least half of the effort.** Replicating a known mechanism is a means; the questions nobody
  has answered (where every known system scores near zero) are the main target.

### The council (`research-council-v12.js`, same directory)

Run it when the preconditions hold and the next big step has to be chosen or premise-tested. It takes the
campaign's memory as arguments and decides by code.

```
Workflow({ scriptPath: "<this skill's directory>/research-council-v12.js",
           args: { today, censusDate, problem, currentBest, constraints, dataAccess,
                   coverage: [{ class, share, shareSource, reachable, by }],
                   bench: { name, howBuilt, unit, strata, leakageAudit, placebo: { ran, value, chance, atChance }, calibratedOnProbes },
                   instrument: { name, kind: 'bench'|'public-board'|'private-like', nItems, unit, readsLeft, deadline },
                   families: [...], populations: [...], anatomy, lessons: [...],
                   generators: 5, enableTopK: 2, enableMinutes: 60, maxDataAgents: 2,
                   ledgerPath, populationsPath, familiesPath } })
// after a decisive read:   args: { mode: 'outcomes', today, families, familiesPath, ledgerPath, instrument: { unit, boardUnit },
//                                   outcomes: [{family, arm, predicted, offline, instrument, on}] }
// after editing the script: args: { mode: 'selftest' }   (no agents; checks the gate and the verdict code)
```

- It refuses to start without `coverage`, and on a public board of under a thousand items without a `bench` that
  has a leakage audit and a placebo that ran and read chance.
- **Registries the host keeps as files:** `families` (every lever family with its reads as forecast and realised
  effect, each tagged with the instrument it was read on; the realised factor multiplies new predictions; board
  reads under two items are ignored), `populations` (what each can and cannot show, how often it was read, sealed
  or not), `instrument`.
- **Generators** are charged with: the coverage gap, the bottleneck stage, the scale lever, an independent evidence
  family, and deletion of rules.
- **The gate, in code:** closed families and families with two or more level or negative reads need a new
  condition; variants become host chores; unexplained hardcoded rules are dropped; candidates that open an
  unreachable class are read first and are exempt from the resolution rule; unpriced tests rank last.
- **A survivor, in code:** the premise holds with both controls (a shuffle null and a delete-the-idea arm), the
  shuffled-input placebo is at chance, the cases where the change can lose were scored, every stage downstream of
  the change was in the read, no variant was picked on the items that scored it, the calibrated effect reaches the
  resolution, and one confirming read on a sealed population passes. Everything short of that is filed by name
  with what is missing.
- **The brief** ends with the compute plan. When nothing is resolvable, its product is the instrument or the
  capability to build next.

For a first contact with a problem that has no record yet, `invention-council-workflow.js` (the TRIZ council
described at the end of this file) is the tool. `AUTORESEARCH.md` describes the experiment loop for work that has a
fixed, trusted scorer, and `research-loop-workflow.js` runs that loop (propose, measure, gate in code); its header
documents its arguments, and its default constants must be checked against the task before use.

### The host's part

After every run the host builds what the brief names, in ranked order, back-fills outcomes with `mode: 'outcomes'`,
keeps the registries current, and keeps the accelerator busy. Grading one's own candidate by hand is the one thing
not to do; follow-through by hand is where most realised gains have come from.

### Records

One line per finished experiment: what changed, bench strata, interval, placebo, verdict. No narrative. Agents
answer questions from code and data. A lesson enters a prompt only with the instrument and the n it was measured
on; long findings files and lesson lists have carried noise forward as fact.

### Final selection

By the bench. The second pick is chosen for disagreement with the first (another mechanism, or what the bench marks
as uncertain): two near-identical picks waste one. A public difference inside the board's noise decides nothing,
in either direction.

### When the user questions a rule with a plain observation

Re-derive the rule from its evidence before defending it. Rules computed on a noisy instrument have overruled
correct plain observations more than once.

## The stance

- The target is a working mechanism. A candidate that fails a test is wounded, and the wound tells
  you where the next contradiction lives. Iterate until it works.
- **The goal is not to falsify theories. It is to change or add the conditions that make them work.**
  A measured miss is a specification for the missing condition, not a verdict. When the signal is
  real and the gap to the bar is small, what remains is engineering: narrow the population, change
  the scale, add the missing witness, re-frame the threshold, compose two half-signals, move the
  mechanism to a different decision site. Reporting an engineering problem as an impossibility
  result is the most expensive error this methodology can make, and it is the easiest to rationalize
  because it looks like rigour. Only a ceiling argument terminates a line of work.
- **A first-build score is a fact about the build, not the method class.** Two false family
  closures in one campaign came from reading one as a verdict (a class recorded dead on its first
  standalone build was later built faithfully at less than half that error). An externally
  documented method gets its
  reference number from the original's report; an ORIGINAL method has no external number, so
  manufacture one: build the ORACLE variant FIRST and evaluate every build iteration against
  the oracle gap. Killing a method class off a legal build with no oracle beside it is the
  replication mistake with nobody's writeup there to catch you.
- **Never let the resource inventory be closed.** A plateau computed entirely from internal
  resources is a statement about the inventory, not the problem. Two external classes are always
  available and are usually skipped: research methods published since the current approach was
  designed, and the domain's own field practice — including the documented drift, degradation and
  accumulating errors of the *instruments that produced the data*. Measurement artifacts are written
  up in domain literature and almost never modelled by outsiders, yet they are frequently the
  unexplained per-unit variance in the residual. An outside effect with a computable proxy in
  existing columns is the strongest kind of new feature, because it is physically motivated rather
  than mined.
- **Distinguish a VERIFICATION ceiling from a SIGNAL ceiling, because they have opposite remedies.**
  Choosing among candidates on one evaluation set buys optimism, and it grows with how many you
  compare. Measured directly in this methodology: +0.060 of drift for a 14-cell menu, rising +0.0985
  as the menu went from 1 to 14 cells, on a campaign whose real effects were ~0.3 and whose observed
  train-to-deployment attenuation was ~0.2 (about half of it this). Once the optimism approaches the
  size of the effects being chased, the campaign can still *find* signal but can no longer *verify*
  it, and the flattening ladder looks exactly like an exhausted problem. The remedy is not a cleverer
  candidate; it is a population never used for selection. Track the spend (`query_budget.md`), report
  it, and prefer a few well-motivated tests to broad sweeps. A best-of-N is the maximum of N noisy
  draws, not an estimate.
- **Describe the system before proposing mechanisms for it, and treat every useful external article as
  a failure of your own description.** Measured, in one day: three external articles helped this
  methodology and all three were reproducible from data already in hand — a component atlas hidden
  inside an average nobody opened, an evaluation-apparatus fact stated plainly in the rules, and an
  agreement-versus-error cross-tabulation over components already on disk. The data and the tools were
  present; the *question* was absent, because every phase was oriented to proposing and testing
  candidates and none to characterizing the object. So: for each component, how does it behave across
  the error distribution rather than on average? Where do components agree, and is agreement associated
  with being right? How does the measuring apparatus actually work, what is fixed versus resampled, and
  what is its repeatability? Ask those before inventing, and when an outside article helps, log the
  question you failed to ask — the gap will keep costing you on every future question of that shape.
- Exactly two certificates permit stopping: (a) it works; (b) a validated impossibility argument at
  the level of information, math, or physics. Subject every impossibility claim to adversarial
  scrutiny before letting it stop work. A plausible ceiling story that merely explains the plateau
  is the most expensive trap in research; one real campaign lost months to a "measurement-limited"
  verdict that later fell to a feature class the analysis had ignored.
- **No ceiling may be declared below a number someone else has already reported.** Before any
  plateau verdict, put our metric and the best externally claimed metric side by side IN THE SAME
  FRAME (same validation object, same single-model-versus-ensemble status). If theirs is better, the
  plateau is a BUILD gap and the only admissible next action is building their frame. Measured cost
  of skipping this: a campaign declared a verification ceiling and "no candidate above the floor" at
  a cross-validation error about two metric units worse than the single models reported in public
  discussion threads, spent its last weeks on combiner risk-management, and finished with the
  winner two full metric units ahead. It
  had written the winning mechanism into its own findings file weeks earlier and never built
  it. **A correct diagnosis that is not built is worth zero.** When the loop names a concrete method
  class, the next action is a build, not another measurement.
- **Before spending a scarce test, check that the test can resolve the interval you predicted.** The
  enable phase's job is to state the expected effect as an interval; the phase that consumes it must
  compare that interval against the RESOLUTION of the instrument it is about to spend, and refuse the
  test when the interval straddles it. Measured in one run: a candidate's own missing-condition field
  predicted [+0.0008, +0.0020] and said in writing that the interval straddled the decision, because
  the instrument displayed to 0.001. Two scarce submission slots were spent anyway; the two reads came
  back +0.001 and 0.000, whose mean matched the internally predicted +0.00053, and nothing was learned
  that the arithmetic had not already said. Two reads of a half-resolution effect is a coin, not an
  experiment. The remedy is always named in the same field the interval came from: supply the missing
  condition with COMPUTE, which is usually idle, instead of with the scarce instrument. A brief that
  predicts its own irresolvability and is tested anyway is a defect in the reader, not in the brief.
- A stop forced by budget gets recorded as SUSPENDED, with explicit revival conditions. Suspension
  is never evidence of impossibility.
- Judge candidates by one test: can the causal mechanism be named in one sentence. Familiarity and
  wildness are both irrelevant.

## Preflight: run the numbered list in PREFLIGHT.md before trusting anything

`PREFLIGHT.md` (in this skill's directory) is the procedure. Item 0 (coverage and the judge) comes
first and matches the preconditions of the method above; then ten cheap measurements, each from a
specific measured failure, each under an hour. Read it before the loop, not after. Items 9 and 10
are comparison-frame honesty and "a probe is not a trained chain"; they caught two board-sign
inversions in one campaign after items 1-8 were already in force.

They share one shape. **The failures they catch are not estimation errors — they are correct measurements
paired with wrong inferences**, and the usual honesty rules (out-of-fold fitting, nested selection,
partition redraws, delete-the-idea controls) catch none of them. The general guard: for every diagnostic,
write down the two or three processes that could produce the observed signature and the measurement that
separates them, in the same script. Pre-registering a number protects against post-hoc fitting; it does
not protect against a bad inference rule, so pre-register the discriminating control too.

## THE LOOP

Run the steps in order; return to step 2 whenever step 5 exposes a sharper contradiction.

1. **Restate to function, then state the mini-IFR.** Write what must be achieved and how it is
   measured, with the current method deleted from the sentence. Then write the Ideal Final Result:
   "X achieves Y by itself, using only resources already in the system, at zero added cost." The
   IFR is deliberately unreachable; its job is to destroy anchoring on incremental fixes and mark
   the direction of ideality.
2. **Extract THE contradiction.** First the technical form: improving A degrades B (capacity
   improves fit and degrades generalization). Then sharpen to the physical form: X must be P and X
   must be not-P (the alignment must be flexible to track drift AND rigid to reject noise). The
   physical form is the productive one. If you cannot state a contradiction, you do not yet
   understand the plateau; go measure until one crystallizes.
3. **Inventory resources.** List everything already inside the system that is unused or underused:
   data columns nobody models, structure in the residuals, symmetries of the task, the metric's own
   form, pipeline byproducts (OOF predictions, failure cases, discarded intermediate
   representations), time (what exists before/after), space (neighbors, adjacent instances), scale
   (population-level statistics unavailable to any single instance). Strong solutions almost always
   mobilize an existing resource; that is what makes them look obvious in retrospect.
4. **Crank the armory.** Apply each operator family below against the contradiction and the
   resource list. Volume matters at this step: generate many candidates and require each to name
   its mechanism in one sentence ("this works because ...").
5. **Make it work.** Select by mechanism strength x resource fit x cheapness of the first
   end-to-end test. Build the smallest complete version. On failure, diagnose before deciding
   anything: (i) implementation bug, (ii) wrong sub-assumption, (iii) insufficient resource (data,
   compute, or signal too small for the mechanism), (iv) true mechanism failure. Repair (i)-(iii);
   only (iv) sends you back to step 2 carrying a sharper contradiction. Before declaring (iv):
   plant the mechanism in synthetic data where it must succeed. If it works planted, the mechanism
   is alive and the gap is a transfer problem, which is repairable. Change one thing per iteration;
   log (candidate, failure mode, repair) as you go.
6. **Generalize.** When something works, extract the principle it instantiated and record it. The
   armory below is exactly such a record; grow it.

## THE CREATION ENGINE: originating a method class

THE LOOP repairs and extends a method you already have. When the gap to the frontier is
architecture-sized, the unit of invention is a MODEL CLASS, and the measured record says the loop
alone does not produce one: 112 one-shot candidates yielded ~1% while the two organs that worked
(replication at 33%, the deployed-decision audit) are exactly the depth-first ones; four verified
residual structures sat in a campaign's findings for weeks with no stage charged with composing
them, while the frontier shipped the class that contains them; and a method class was twice
recorded dead on a first build later shown to sit far from a faithful one. Creation is the
replication discipline with the external target number replaced by an internal one. Six stages,
in order:

1. **Diagnose.** Exhaustive residual anatomy of the incumbent (Characterize + Scout + the
   preflight). Output: confirmed structures, each with its number. Original wins have come from
   here and only here; a candidate not grounded in a confirmed structure or a measured wrong
   decision starts at the ~1% base rate.
2. **Mechanize.** For each confirmed structure, the generative story that would produce it (what
   latent, what process). A correlation dies silently; a mechanism converts every miss into a
   named missing component.
3. **Assemble.** Ask the question no other stage owns: WHAT SINGLE MODEL CLASS CONTAINS ALL
   CONFIRMED STRUCTURES AT ONCE - each structure a named latent or component, none dropped
   silently. The composed class is the candidate; per-structure correctors are its fallbacks,
   not its rivals. The council's Assemble phase does this; a hand-run must write the class down
   explicitly before generating anything else.
   **THE DELETION TEST, and it is not optional: could this class be fitted and decoded if every
   current model, leg, ensemble member and cached prediction were deleted, leaving only the raw
   data?** If no, it is a wrapper around the incumbent, not an assembly. Measured on the first
   live run: an assembler handed a mature pipeline composed OUR OWN OUTPUTS - its latent was
   "which of our existing predictions is best here" - and its oracle then measured the value of
   re-ranking our artifacts (a negative gain, below its own random null) while saying nothing about any
   model class. Latents must be quantities of the DATA-GENERATING PROCESS: the physical state,
   its per-unit calibration, its dynamics, the observation model, the noise. Existing code may
   implement an inference step over your latents; it may never supply them. The incumbent is a
   baseline to beat and its score is not the reference frame - the class's own oracle is.
4. **Oracle.** Before building the method, build its ORACLE: the truth-peeking variant per the
   class's oracle spec. The oracle number is the internal replacement for a competitor's
   reported score - it proves the class has headroom AND becomes the target every build
   iteration is evaluated against. No original method enters a build loop without one.
5. **Nursery.** The build loop, budgeted: change ONE named component per iteration; evaluate
   each build against the ORACLE GAP (never against the incumbent delta, never against flat);
   log (build, gap, dominant failure, repair). Default budget: 6 iterations, then a mandatory
   continue/suspend decision recorded with revival conditions. Inside the nursery NOTHING
   closes the class except BLOCKED_BY_ARITHMETIC (the oracle itself cannot clear the bar); budget
   exhaustion is SUSPENDED, never CLOSED.
6. **Gate.** Only a graduate - a build within the realized-fraction band of its oracle - meets
   the ship gate. Gating an infant wastes the gate and kills the class for the build's sins.

## THE ARMORY

### A. Contradiction resolvers (separation principles)
Resolve "X must be P and not-P" by separating the two demands:
- **In time**: P during one phase, not-P during another. Curriculum and annealed constraints;
  coarse-to-fine; warm-start rigid then unfreeze; two-stage decode (commit globally, refine
  locally).
- **In space**: P here, not-P there. Mixture of experts; per-regime models; local/global
  decomposition; gating networks.
- **Between scales**: P at component level, not-P at system level. Ensemble members may overfit
  while the ensemble stays regularized; hierarchical partial pooling (flexible per-instance,
  shrunk at fleet level).
- **Upon condition**: P when a trigger fires. Disagreement-gated features; conditional
  computation; fallback ladders.
- **By phase change**: reparameterize the object so the contradiction dissolves (predict the
  generating surface instead of the observed value; predict the residual; predict a distribution
  and decode later).

### B. Assumption excavation (the relativity move)
Relativity was invented by refusing to sacrifice either of two "incompatible" postulates and
instead deleting the hidden assumption (absolute simultaneity) that manufactured the clash.
- **List the axioms you never chose.** Every pipeline inherits assumptions silently: i.i.d.
  sampling, stationarity, gaussian noise, pointwise loss, "CV mirrors the test distribution", "one
  model per task", "features must be causal". Write them down; the invention is often the deletion
  of one.
- **Promote the anomaly to a postulate.** When data stubbornly contradicts the model, take the
  anomaly as an axiom and rebuild around it (Planck's quantum; a favorable test-vs-validation gap
  read as "this model class generalizes better than local validation can see, so push it harder").
- **Refuse the trade-off.** Wherever "everyone knows you can't have both", treat that acceptance
  itself as the suspect assumption and hunt for the separation (family A) that voids it.

### C. Resource operators (waste becomes asset)
- **Use the harm.** Noise becomes augmentation or a regularizer; failure cases become the training
  set of a corrector model; overfitting becomes a memorization probe; an unusable leak becomes a
  template whose structure you simulate.
- **Self-service.** Make the system produce its own supervision: self-distillation, pseudo-labels,
  consistency losses, transduction on the test set's internal structure.
- **Cheap disposables.** Many crude models over one refined model: bagging, model zoos,
  hill-climbing over a heterogeneous pool.
- **Prior action.** Do the work before it is needed: pretraining, amortized inference, precomputed
  dictionaries and priors from adjacent data.
- **Mediator.** When two domains refuse to align directly, introduce a bridging representation (a
  canonical intermediate object, an optimal-transport pivot, a learned shared embedding).
- **The metric is a resource.** Optimize the actual decision rule; exploit the metric's algebra
  (RMSE rewards the conditional mean and per-group shrinkage; ranking metrics reward calibrated
  order).

### D. Representation and symmetry operators
- **Change the space until the problem is flat.** Log, spectral, rank, sorted, residual domains;
  dual formulations (predict the inverse map); coordinates in which the target is nearly constant.
- **Symmetry arguments.** Enumerate transformations that leave the task invariant; enforce them
  (equivariant features, augmentation) or break one deliberately when the symmetry itself is the
  obstacle. Each invariance implies a conserved quantity or constraint you may exploit.
- **Dimensional analysis.** Nondimensionalize; a Buckingham-pi pass over the quantities tells you
  which feature combinations are even allowed to matter.
- **Continuous/discrete flips.** Relax discrete structure to continuous (soft alignment, Gumbel,
  differentiable surrogates) to enable gradients, or quantize continuous structure to enable exact
  search (DP over a lattice, ILP).
- **Inversion.** Swap input and output; replace direct regression with forward-model-plus-scoring
  (generate candidate explanations, score each against the observation).

### E. Ideality and trimming
Ideality = benefits / (costs + harms); inventions raise it, usually by making something free.
- **Trimming.** Delete a component and let an existing resource absorb its function. Any stage
  whose justification is "that is how the pipeline has always looked" is a candidate.
- **IFR-backwards design.** Start from "the answer computes itself" and add the minimum machinery
  that makes it true (the ideal aligner needs no alignment: find the representation where
  alignment is identity).

### F. Evolution lines
Systems evolve along predictable lines; find your method's position, and the next node is a
candidate invention.
- mono -> bi -> poly: single model -> ensemble -> structured committee or mixture with
  specialization.
- rigid -> segmented -> fluid: fixed architecture -> modular blocks -> fully learned structure
  (attention, hypernetworks).
- macro -> micro: whole-signal objective -> pointwise -> element-level with local credit.
- static -> feedback -> self-tuning: fixed hyperparameters -> validation-driven adaptation ->
  online self-correction.
- rhythm coordination: align the time-scales of data arrival, model update, and evaluation.

### G. Cross-domain transplant
- State the problem as a type signature with no domain nouns ("monotone alignment between two
  noisy 1-D sequences with a global smoothness budget").
- Ask which fields own that signature: sequence alignment in computational biology, decoding in
  speech and HMMs, seam carving in vision, assignment and flows in operations research,
  minimum-action paths in physics, state-space filtering in econometrics.
- Transplant the foreign field's decomposition (its state space, its recursion, its slack
  variables); the vocabulary itself carries nothing.

## Heavy sessions: the invention council (empirically grounded)

For a full invention session over a stalled campaign, run the companion workflow. The pipeline:
PROSPECTORS search outside the campaign (recent methods, the domain's own practice and its instrument
flaws), CHARACTERIZERS describe the existing system (component atlas, consensus map, apparatus spec,
unasked questions), SCOUTS measure fresh facts from the real data (and verify the problem statement's
load-bearing numbers), REPLICATORS rebuild the documented external methods you name, BREAKERS attack
the certificates you name, ASSEMBLERS (off by default) compose every confirmed structure into candidate
model classes (each carries a generative story, an oracle spec, and a nursery plan; its test IS its
oracle build, never a first legal build), seven family agents generate candidates that must each state
a DEPLOYMENT-computable load-bearing premise with a threshold, the RANK phase checks the pool against
the tried levers with one agent and orders it by a scripted formula over test cost and evaluation-set
spend (no survival forecast), ENABLE engineers measure the decisive premise with real code on real
data for the top K and for the free lane and try to supply the missing condition, the chairman writes
the brief from empirical survivors (with a NURSERY PLAN section for every surviving assembled class),
and a scribe appends the run record and its cost table to a persistent ledger the next run reads.

Args (same in every host; the script documents each one at the top):

```
problem, currentBest, plateauEvidence, resources, triedLevers,
dataAccess, replicationTargets, certificates, frontier, replicateMinutes,
prospect, characterize, scouts, assemble, perFamily, falsifyTopK,
freeLaneMinutes, freeLaneMax, judgeModel, judgeEffort, ledgerPath
```

`frontier: {external, ours, largestLever, reference}` is the frontier gate: it trips when the best
reproducible external score in our frame exceeds ours by more than twice the largest effect any of our candidates
has realised on the deciding instrument. When it trips, the script runs a two-track run: replication targets are
required (the frontier track) and every generator works under the beyond-the-frontier directive (the unknown
track, which keeps at least half of the effort). Pass it on every call.

**Workflow host.** The workflow files are host-specific JavaScript for the Claude Code Workflow tool:

```
Workflow({ scriptPath: "~/.claude/skills/researcher/invention-council-workflow.js",
           args: { ... } })
```

The path is wherever the skill is installed. A host with a different workflow language needs its own
port of the script; the argument list above stays the same.

**Native-agent host (no Workflow tool):** use the native council adapter in
[AUTORESEARCH.md](AUTORESEARCH.md). Report the selected host and any reduced phase coverage.
The JS file needs its workflow host; invoking it with plain Node does not supply that host.

When the local machine is too weak for the work, `dataAccess` names the remote compute host's
interpreter and scratch directory only, never a local environment.

**Always pass `dataAccess` when the data is reachable.** It is what turns the council from an idea
generator into an experiment machine: without it the Scout and Enable phases are skipped and the
brief is opinions; with it every selected candidate arrives at the brief with its premise already
MEASURED. The verdict vocabulary is deliberately enablement-shaped: `WORKS_AS_STATED`,
`WORKS_UNDER_CONDITION` (you supplied one named condition and it then passed), `CONDITION_IDENTIFIED`
(quantified what is missing and priced the cheapest way to supply it), `INSTRUMENT_REQUIRED` (the
latent has headroom at its oracle but no deployable instrument reads it accurately enough yet),
`BLOCKED_BY_ARITHMETIC` (even the oracle cannot clear the bar; show the arithmetic) and
`NOT_MEASURED`. **Only `BLOCKED_BY_ARITHMETIC` closes anything and only it feeds the next run's
`triedLevers`**; everything else carries a missing condition and a price, which is the next run's
starting point rather than its blacklist. A miss reported without a missing condition is an
unfinished job, not a result.

**Replicate before inventing.** When a documented external method reportedly beats the current best
(a competitor's writeup, a paper, a public kernel), pass `replicationTargets:
[{name, recipe, expected, gate}]` — each gets a heavy replicator agent that builds the recipe
faithfully on the real data and returns REPLICATED_GREEN / REPLICATED_WEAK / NOT_REPRODUCED /
BLOCKED with full gate numbers and the highest-value untested knob. A frontier existence proof
outranks any impossibility certificate built from your own channels; replication is how the council
resolves that tension. `perFamily: 0` gives a replicate-only run.

**Know which organ actually produces wins.** The record behind this workflow is lopsided and you should
allocate accordingly:

| engine | attempts | shipped components | hit rate |
|---|---|---|---|
| 7-family generators | 112 candidates | 1 (and only as a wrapper around a scout fact) | ~1% |
| REPLICATE phase | 6 targets | 2 | 33% |
| SCOUT audit of the deployed artifact's own decisions | ~20 scouts | 1 | high |

So: **audit and replicate first, generate last.** The generator phase is a good contradiction
sharpener and a poor lever finder. Both shipped legs came from building someone else's documented
method or from noticing that our own pipeline was discarding good information.

**Attack your own certificates (`certificates`).** Pass `certificates: [{claim, evidence,
frontierContradiction}]` whenever an external party demonstrably achieved what one of your closure
claims forbids. Each gets a breaker agent that attacks, in order, the PROXY the certificate measured,
its AGGREGATION LEVEL, its IMPLEMENTATION, and its POPULATION, returning CERTIFICATE_BROKEN /
CERTIFICATE_HOLDS / CERTIFICATE_NARROWED / INCONCLUSIVE plus the reopened lever. This phase exists
because the single largest win in this workflow's history was the discovery that a "family closed"
verdict rested on a build missing two documented knobs. A certificate measured from your own channels
is evidence about your channels, not about the problem. CERTIFICATE_NARROWED — true, but only in a
scope it never stated — is the most common and most useful outcome.

Knobs: `perFamily` (default 3; 0 = replicate-only), `scouts` (0 to 7, default 5; the first N angles
run in this order: angle 1 is the DEPLOYED-DECISION AUDIT and should always run, then verify-numbers /
residual-structure / population-facts / the-tail / invariants / cheap-oracles / noise-floor; the
script caps `scouts` at 7, so the eighth angle, noise-floor, does not run under the present cap),
`prospect` (0 to 2 outside-search agents, default 2), `characterize` (0 to 3 describers, default 2),
`assemble` (0 to 3 assemblers; 0 disables and is the script's default; an assembled class competes
for an Enable slot like any other candidate, with no guaranteed slot, and its engineer builds the
ORACLE, never the legal method), `falsifyTopK` (default 3, the number of candidates the Enable phase
takes from the ranked list, allocated across DISTINCT mechanism axes rather than to near-duplicates
of one), `freeLaneMinutes` and `freeLaneMax` (defaults 30 and 2: up to that many zero-query tests of
at most that many minutes run ahead of the ranked list and outside K).
Pass `assemble: 0` explicitly for audit mode and `assemble: 1` or more only for architecture mode.
`ledgerPath` (default `~/.claude/skills/researcher/LEDGER.md`, the calibration ledger; pass it when
the skill is installed anywhere else; the verification-budget log `query_budget.md` is kept in the
same directory). Cost control: `judgeModel`/`judgeEffort` downgrade only the duplicate-check agent,
the budget agent and the scribe; scouts, generators, engineers and the chairman inherit the session
model, since invention quality and code quality live there.

`triedLevers` is the list of approaches already attempted, each with its outcome. It is what stops
the council from re-proposing known nulls; feed it every dead end the campaign has logged. The
result object contains `brief`, the full `ranked` pool with per-candidate `total`, `testMinutes` and
`evaluationQueries`, `falsified` (the Enable verdicts with measured numbers, missing condition and
cheapest supply; the name is kept from the phase's earlier name), `replicated`, `assembled`, and
`survivors` (ids whose premise measured true, as stated or under a supplied condition).

**Enable engineers open with a ceiling test and close with honesty rules**, both retrofitted from
rounds that wasted effort. Step 0 plants the ORACLE version of the candidate's channel and scores it;
`BLOCKED_BY_ARITHMETIC` ends the pass in twenty lines when even perfect knowledge cannot clear the bar.
Then no verdict counts unless every tuned parameter was fitted out-of-fold, any screened menu of
variants was re-tested with the choice itself made out-of-fold, any effect near the bar survived a
re-drawn CV partition, and a control that deletes the candidate's own idea while holding its exposure
fixed came out worse. Each of those four has independently overturned a "win". Three later rules
are in the engineer's brief as well: price your own selection budget (menu size and the
optimism-corrected effect), search the artifact store and the findings record before quoting a build
cost, and group artifacts by what they share when the claim is about diversity.

**When a 0-survivor brief names its own decisive measurement, run that measurement before accepting
the stop.** It is the highest-value action available at that moment — higher than any candidate the
run ranked. In one round a fifteen-second script over four re-seeded partitions converted an
ambiguous "possibly below the metric's resolution floor" suspension into a certificate-grade closure,
and it did so by separating the two noise axes (partition re-draw moves fitted parameters; unit
bootstrap moves which units are scored) and calibrating both against a channel that had already
shipped and held up downstream. Report both axes; a plateau claim that conflates them cannot be
falsified.

**A crashed Generate/Enable phase is not a 0-survivor brief.** Record it SUSPENDED. The ranked pool
that existed before the crash, and every candidate the chairman still named, must be written into
the campaign backlog as numbered items with their named first measurement. Measured in one run:
Generate died on a usage limit, `survivors: []` was an artifact of the crash, and six ranked
candidates sat unmeasured for six days.

**After every council return, the host session writes the backlog.** Every `WORKS_*` /
`CONDITION_IDENTIFIED` survivor, and every ranked-but-untested candidate, becomes a numbered
backlog row with its one-variable first test. A brief that is not exported is a brief that will
not be run.
