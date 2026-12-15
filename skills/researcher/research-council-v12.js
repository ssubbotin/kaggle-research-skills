export const meta = {
  name: 'research-council-v12',
  description: 'Research council v12: coverage census and a trusted local bench as preconditions, generators charged with capability gaps and big steps, a coded gate (coverage first, no hardcoded rules, no variants), premise reads per class with a placebo, a brief that ends with the compute plan',
  whenToUse: 'A campaign needs its next experiments chosen and premise-tested, with the record of past outcomes (families, instrument, populations) deciding what is admitted. Replaces invention-council-workflow.js for campaigns that have a record.',
  phases: [
    { title: 'Frame', detail: 'scouts check the anatomy numbers and which registered populations can see the cost side of each open family' },
    { title: 'Generate', detail: 'a few generators with fixed charges: coverage gap, bottleneck stage, scale lever, independent evidence family, deletion of rules' },
    { title: 'Gate', detail: 'code: family record, calibrated effect in instrument units, resolution, pricing, duplicates' },
    { title: 'Enable', detail: 'premise read on an assigned development population, cost side and downstream stages declared' },
    { title: 'Confirm', detail: 'one frozen-rule read on a sealed population by an agent that did not write the rule' },
    { title: 'Brief', detail: 'decision table in instrument units; premise-only and sub-resolution items filed apart' },
    { title: 'Ledger', detail: 'scribe appends the run with an empty outcome column and writes the updated registries' },
  ],
}

// =====================================================================================================================
// research-council-v12. v11 plus the lessons of a campaign judged on a small public board. What v11 got wrong and
// v12 changes, in code:
//   A. COVERAGE: args.coverage lists the classes of answers the task defines, their share and whether the current
//      system class can output the right answer at all. The run prints the ceiling, and while a class of 10 % or more
//      is unreachable, candidates that open it are read first and refinements of reachable classes rank behind them.
//   B. BENCH: when the deciding instrument is a public board of under 1,000 items, the run refuses to start without
//      args.bench (a local evaluation that mimics the target by deletion, with a leakage audit and a shuffled-input
//      placebo at chance). The bench's paired resolution is the unit; the board only counts.
//   C. CALIBRATION: family factors use reads on the bench or the private set; public-board reads under two board
//      items are ignored (v11 rated lever classes from them and closed two levers that were positive on private).
//   D. CANDIDATES declare stepSize (capability / stage-rebuild / variant: variants are host chores, not council
//      candidates) and hardcodedRule with whyNotLearned (a rule without the reason is dropped).
//   E. CHARGES: coverage gap, bottleneck stage, scale lever, independent evidence family, deletion of rules.
//   F. PREMISE READS report the effect per class and a shuffled-input placebo; an effect whose placebo is not at
//      chance is a shortcut and is filed premise-only.
//   G. THE BRIEF ends with the compute plan (what trains next, GPU hours); the scribe writes numbers only.
// The earlier version (v11) is not part of this repository; the notes on it below still hold where not contradicted above.
//
// v11. Why it existed: an audit of earlier council runs (about a hundred candidates, fifteen survivors,
// one held on the real instrument) and a survey of published auto-research loops. Changes against
// invention-council-workflow.js, each tied to a measured failure:
//   1. A survivor is decided by CODE from declared fields (population, cost side observable, downstream stages not run,
//      effect in the instrument's unit, family calibration), never by the engineer's own verdict word.
//   2. The instrument (unit, noise, reads left) and the per-family offline-to-instrument record are INPUTS; the gate
//      multiplies every predicted effect by its family's realised factor before anything is spent on it.
//   3. Populations live in a registry with read counts; Enable is assigned a development population, the confirming
//      read uses a sealed one once per family, and the script refuses a second sealed read.
//   4. A family with two or more level or negative instrument reads is admitted only with a written new condition
//      that names how its frame now sees the blind spot.
//   5. Fan-out cut: 3 generators (not 7), Characterize merged into the frame scouts, no Assemble, no Prospect (the
//      census runs outside), no nursery plans. Data agents run at most `maxDataAgents` at a time (default 2).
//   6. Missing prices are "unpriced" and rank last (the old script ranked a blank as a free test).
//   7. Outcomes are back-filled (`mode: 'outcomes'`) so the calibration is computed from the record.
// Evaluator discipline from the survey: the score comes from code the candidate's author does not write (a population's
// scoreCommand when one exists), every experiment gets the same budget, one change per experiment, a gain must clear
// the measured noise of the instrument, and the scarce instrument is reached only by a few finalists.
//
// ---- args --------------------------------------------------------------------------------------------------------
// mode          'run' (default) | 'outcomes' | 'selftest'
// today         'YYYY-MM-DD' (scripts cannot read the clock); censusDate 'YYYY-MM-DD' (refused if older than 3 days
//               unless allowStaleCensus: true)
// problem, currentBest, constraints (hard constraints of the user, verbatim), dataAccess (how to reach data and
//               compute, with every resource cap verbatim; it is pasted into each data agent's prompt)
// coverage      REQUIRED: [{ class, share (0..1, best estimate), shareSource, reachable: bool, by (which component
//                 produces the right answer for this class, or what is missing) }]
// bench         { name, howBuilt, unit (resolution of a paired difference on it), strata: [{ id, class, n }],
//                 leakageAudit: bool, placebo: { ran: bool, value, chance, atChance: bool }, calibratedOnProbes: bool, command }
//                 REQUIRED when instrument.kind is 'public-board' and instrument.nItems < 1000
// instrument    { name, kind: 'bench'|'public-board'|'private-like', nItems, unit, privateUnit, repeatability, retrainSD,
//                 boardUnit (one item on the public board, if the unit above is the bench's), hoursPerRead, readsLeft,
//                 deadline, validRulers: [string], invalidRulers: [string] }
//                 unit = smallest step of the metric on that instrument (one item)
// families      [{ name, leverClass, status: 'open'|'suspended'|'closed', blindSpot, closedBy,
//                 reads: [{ arm, predicted, offline, instrument, on: 'bench'|'private'|'board' }] }]   a read without
//                 `on` counts as a board read; board reads under two board items are ignored; the factor is
//                 instrument / forecast, where forecast = predicted (the point prediction filed before the read) or,
//                 if none was filed, the offline delta. One mechanism = one or two reads, never one per re-run.
// populations   [{ id, description, truths: 'blind'|'seen'|'mixed', deploymentFrame: bool, costSides: [string],
//                 scoreCommand, selectionReads: n, sealed: bool, sealedReadsBy: [family] }]
// anatomy       text table: where the deployed artifact loses, each row with its number and source
// lessons       [string] at most 15 curated lessons that every agent reads
// seeds         optional candidates carried over (same shape as a generated candidate)
// knobs         generators 1..5 (3), enableTopK 0..4 (2), enableMinutes (60), confirm (true), maxDataAgents (2),
//               resolveUnits (2: an effect must be expected to reach this many units to earn an instrument read),
//               banTuning (true), scouts 0..2 (2), unknownFactor (0.3: factor of a class without a record), ledgerPath,
//               populationsPath, familiesPath, cheapModel; allowNoCoverage / allowNoBench / allowStaleCensus (false:
//               each lifts one precondition and should be justified in the problem statement)
// outcomes      (mode 'outcomes'; needs only today, families, outcomes and the optional paths)
//               [{ family, arm, predicted, offline, instrument, on: 'bench'|'private'|'board', note }]
// =====================================================================================================================

let A = args
if (typeof A === 'string') { try { A = JSON.parse(A) } catch (e) { A = { problem: A } } }
if (!A || typeof A !== 'object') A = {}
const MODE = A.mode || 'run'
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d)
const int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d)
const str = (v) => (typeof v === 'string' ? v.trim() : '')
const arr = (v) => (Array.isArray(v) ? v : [])

// ---- pure functions (also exercised by mode 'selftest') ---------------------------------------------------------------
function dayNumber(s) {                       // days since a fixed epoch for 'YYYY-MM-DD'; no clock needed
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str(s))
  if (!m) return null
  let y = Number(m[1]); const mo = Number(m[2]); const d = Number(m[3])
  y -= mo <= 2 ? 1 : 0
  const era = Math.floor(y / 400); const yoe = y - era * 400
  const doy = Math.floor((153 * (mo + (mo > 2 ? -3 : 9)) + 2) / 5) + d - 1
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy
  return era * 146097 + doe
}
const TUNING_CLASSES = ['threshold', 'weight', 'gate', 'fusion']       // banned while trailing (re-weighting evidence already in the lists)
const LEVER_CLASSES = ['training-data', 'model', 'independent-evidence', 'candidate-generation', 'rule', 'prior', 'fusion',
  'threshold', 'weight', 'gate', 'instrument', 'other']
let BOARD_NOISE = 0                             // two board items; board reads smaller than this are not evidence (set from the inputs)
function readCounts(r) {                        // bench and private reads always count; a board read counts only above the board's noise
  if (!r || typeof r.instrument !== 'number') return false
  if (r.on === 'bench' || r.on === 'private') return true
  return Math.abs(r.instrument) >= BOARD_NOISE
}
function familyStats(f, unit) {                 // a read's forecast = `predicted` (pre-registered point prediction for the instrument), else `offline`
  const fc = (r) => (typeof r.predicted === 'number' ? r.predicted : r.offline)
  const level = typeof unit === 'number' ? unit : 0
  const reads = arr(f.reads).filter(readCounts)
  const paired = reads.filter((r) => typeof fc(r) === 'number' && fc(r) > 0)
  const nonPositive = reads.filter((r) => (level > 0 ? r.instrument < level : r.instrument <= 0)).length   // level (under one unit) or negative
  let factor = null
  if (paired.length) {
    const so = paired.reduce((a, r) => a + fc(r), 0); const sb = paired.reduce((a, r) => a + r.instrument, 0)
    factor = Math.max(0, Math.min(1.2, sb / so))
    if (paired.length >= 2 && sb <= 0) factor = 0
  }
  return { n: reads.length, paired: paired.length, nonPositive, factor }
}
function classFactors(families) {             // mean realised factor per lever class, over families that have one
  const acc = {}
  for (const f of families) {
    const s = familyStats(f)
    if (s.factor === null) continue
    const k = str(f.leverClass) || 'other'
    acc[k] = acc[k] || { sum: 0, n: 0 }
    acc[k].sum += s.factor; acc[k].n += 1
  }
  const out = {}
  for (const k of Object.keys(acc)) out[k] = acc[k].sum / acc[k].n
  return out
}
function factorFor(cand, families, perClass, unknownFactor) {
  const f = families.find((x) => str(x.name).toLowerCase() === str(cand.family).toLowerCase())
  if (f) { const s = familyStats(f); if (s.factor !== null) return { factor: s.factor, source: 'family ' + f.name + ' (n ' + s.paired + ')' } }
  const k = str(cand.leverClass) || 'other'
  if (typeof perClass[k] === 'number') return { factor: perClass[k], source: 'class ' + k }
  return { factor: unknownFactor, source: 'no record (default ' + unknownFactor + ')' }
}
function triple(v) {                           // {low, centre, high} with numbers, or null
  if (!v || typeof v !== 'object') return null
  const lo = num(v.low, null); const c = num(v.centre, null); const hi = num(v.high, null)
  if (lo === null || c === null || hi === null) return null
  return { low: Math.min(lo, c, hi), centre: c, high: Math.max(lo, c, hi) }
}
function gateOne(c, ctx) {                     // returns {admit, status, reasons[], calibrated, factor, priority}
  const reasons = []
  const fam = ctx.families.find((x) => str(x.name).toLowerCase() === str(c.family).toLowerCase()) || null
  const st = fam ? familyStats(fam, ctx.unit) : { n: 0, paired: 0, nonPositive: 0, factor: null }
  const isInstrument = str(c.leverClass) === 'instrument'
  const pred = triple(c.predictedInstrumentEffect)
  const { factor, source } = factorFor(c, ctx.families, ctx.perClass, ctx.unknownFactor)
  const cal = pred ? { low: pred.low * factor, centre: pred.centre * factor, high: pred.high * factor } : null
  let status = 'ADMITTED'
  if (fam && str(fam.status) === 'closed') { status = 'DROPPED'; reasons.push('family closed: ' + (str(fam.closedBy) || 'no reason recorded')) }
  if (status === 'ADMITTED' && st.nonPositive >= 2 && !str(c.newCondition)) {
    status = 'DROPPED'; reasons.push('family has ' + st.nonPositive + ' level or negative instrument reads and the candidate names no new condition (blind spot: ' + (fam ? str(fam.blindSpot) : '') + ')')
  }
  if (status === 'ADMITTED' && ctx.banTuning && TUNING_CLASSES.includes(str(c.leverClass))) {
    status = 'DROPPED'; reasons.push('lever class ' + c.leverClass + ' re-weights evidence already in the lists (banned while trailing)')
  }
  if (status === 'ADMITTED' && c.hardcodedRule === true && !str(c.whyNotLearned)) {
    status = 'DROPPED'; reasons.push('a hardcoded rule (gate, lock, tier, threshold, pin) without the reason why a learned decision cannot do the job')
  }
  if (status === 'ADMITTED' && str(c.stepSize) === 'variant') {
    status = 'HOST_CHORE'; reasons.push('a variant of an existing stage: decided by the host on the bench, not a council candidate')
  }
  if (status === 'ADMITTED' && !isInstrument && !pred) { status = 'DROPPED'; reasons.push('no predicted effect in the instrument metric') }
  if (status === 'ADMITTED' && !isInstrument) {
    const pop = ctx.populations.find((p) => p.id === str(c.requiredFrame && c.requiredFrame.populationId))
    if (!pop) { status = 'NO_FRAME'; reasons.push('names no registered population for its first read') }
  }
  const opensUnreachable = !!ctx.coverageGap && str(c.coverageClass).toLowerCase() === str(ctx.coverageGap.class).toLowerCase()
  // a candidate that opens an unreachable class is not filed by the resolution rule: its family has no record by definition
  if (status === 'ADMITTED' && !isInstrument && !opensUnreachable && cal && cal.high < ctx.resolve) {
    status = 'SUB_RESOLUTION'
    reasons.push('calibrated upper end ' + cal.high.toFixed(4) + ' is under ' + ctx.resolveUnits + ' unit(s) = ' + ctx.resolve.toFixed(4) + ' (factor ' + factor.toFixed(2) + ', ' + source + ')')
  }
  const minutes = num(c.firstTest && c.firstTest.minutes, null); const reads = num(c.firstTest && c.firstTest.instrumentReads, null)
  const unpriced = minutes === null || reads === null
  if (unpriced) reasons.push('unpriced first test (ranked last)')
  const hours = (unpriced ? 1e6 : minutes / 60) + num(c.buildHours, 4)
  const gain = isInstrument ? ctx.resolve / ctx.unit : (cal ? cal.centre / ctx.unit : 0)
  // coverage first: while a class of 10 % or more is unreachable, a candidate that opens it outranks every refinement
  const gap = ctx.coverageGap || null
  const opensGap = !!gap && str(c.coverageClass).toLowerCase() === str(gap.class).toLowerCase()
  if (gap && !opensGap && !isInstrument) reasons.push('ranks behind candidates that open the unreachable class "' + gap.class + '" (' + (gap.share * 100).toFixed(0) + ' % of the target)')
  const priority = gain / Math.max(1, hours) - (unpriced ? 1e3 : 0) - 0.05 * (reads || 0) + (opensGap ? 100 : 0)
  return { admit: status === 'ADMITTED', status, reasons, calibrated: cal, factor, factorSource: source, priority, unpriced, opensGap }
}
function siteKey(c) { return (str(c.family) + '|' + str(c.site)).toLowerCase().replace(/[^a-z0-9|]+/g, ' ').trim() }
function classifyEnable(e, g, ctx) {           // the survivor decision, in code
  if (!e) return { verdict: 'NOT_MEASURED', why: 'no result returned' }
  if (!(num(e.n, 0) > 0)) return { verdict: 'NOT_MEASURED', why: str(e.missingCondition) || 'nothing was measured' }
  const oracleHigh = num(e.oracleInstrumentEffectHigh, null)
  if (oracleHigh !== null && oracleHigh * g.factor < ctx.unit) return { verdict: 'BLOCKED_BY_ARITHMETIC', why: 'even the oracle, calibrated, stays under one unit (' + (oracleHigh * g.factor).toFixed(4) + ')' }
  const eff = triple(e.effectOnPopulation); const pred = triple(e.predictedInstrumentEffect)
  const holds = !!eff && eff.low > 0 && e.controlsPass === true
  if (!holds) return { verdict: 'CONDITION_IDENTIFIED', why: str(e.missingCondition) || 'premise did not hold with its controls' }
  if (e.placeboAtChance !== true) return { verdict: 'PREMISE_ONLY', why: 'the shuffled-input placebo was not run or is not at chance: the effect may not depend on the evidence (' + str(e.placebo) + ')' }
  if (e.costObservable !== true) return { verdict: 'PREMISE_ONLY', why: 'the frame cannot see the cost side: ' + str(e.costObservableWhy) }
  if (arr(e.stagesNotRun).length) return { verdict: 'PREMISE_ONLY', why: 'deployed stages not in the read: ' + arr(e.stagesNotRun).join('; ') }
  if (!pred) return { verdict: 'PREMISE_ONLY', why: 'no effect stated in the instrument metric' }
  const calHigh = pred.high * g.factor; const calLow = pred.low * g.factor
  if (calHigh < ctx.resolve) return { verdict: 'SUB_RESOLUTION', why: 'calibrated effect ' + calLow.toFixed(4) + '..' + calHigh.toFixed(4) + ' under ' + ctx.resolveUnits + ' unit(s)' }
  if (num(e.menuSize, 1) > 1 && e.choiceMadeOutOfSample !== true) return { verdict: 'PREMISE_ONLY', why: 'a variant was chosen from a menu of ' + e.menuSize + ' on the population that scored it' }
  return { verdict: 'TRANSFER_READY', why: 'premise holds with controls, cost side observed, all downstream stages in the read; calibrated ' + calLow.toFixed(4) + '..' + calHigh.toFixed(4) }
}
function limiter(n) {                          // at most n data agents at a time
  let active = 0; const q = []
  const next = () => {
    if (active >= n || !q.length) return
    active++
    const it = q.shift()
    Promise.resolve().then(it.fn).then(it.res, it.rej).then(() => { active--; next() })
  }
  return (fn) => new Promise((res, rej) => { q.push({ fn, res, rej }); next() })
}

// ---- selftest: no agents, checks the pure functions --------------------------------------------------------------------
if (MODE === 'selftest') {
  const fams = [
    { name: 'source prior', leverClass: 'prior', status: 'open', blindSpot: 'offline answers are all well covered by the source', reads: [{ arm: 'a', offline: 0.072, instrument: -0.009 }, { arm: 'b', offline: 0.02, instrument: -0.013 }] },
    { name: 'synthetic training', leverClass: 'training-data', status: 'open', reads: [{ arm: 's1', offline: 0.03, instrument: 0.031 }] },
    { name: 'dead', leverClass: 'rule', status: 'closed', closedBy: 'arithmetic', reads: [] },
  ]
  const ctx = { families: fams, perClass: classFactors(fams), unknownFactor: 0.3, unit: 0.01, resolveUnits: 2, resolve: 0.02, banTuning: true, populations: [{ id: 'dev1' }] }
  const mk = (o) => Object.assign({ family: 'NEW', leverClass: 'model', site: 'x', stepSize: 'capability', hardcodedRule: false, coverageClass: 'none', predictedInstrumentEffect: { low: 0.01, centre: 0.03, high: 0.05 }, requiredFrame: { populationId: 'dev1' }, firstTest: { minutes: 60, instrumentReads: 0 }, buildHours: 3 }, o)
  const ctxGap = Object.assign({}, ctx, { coverageGap: { class: 'unseen', share: 0.4 } })
  const okRead = { n: 200, effectOnPopulation: { low: 0.01, centre: 0.03, high: 0.05 }, controlsPass: true, placeboAtChance: true, costObservable: true, stagesNotRun: [], predictedInstrumentEffect: { low: 0.02, centre: 0.04, high: 0.06 }, menuSize: 1 }
  const tests = {
    days: dayNumber('2026-01-04') - dayNumber('2026-01-01'),
    priorNoCondition: gateOne(mk({ family: 'source prior', leverClass: 'prior' }), ctx).status,
    priorWithCondition: gateOne(mk({ family: 'source prior', leverClass: 'prior', newCondition: 'frame keeps unseen answers' }), ctx).status,
    trainingData: gateOne(mk({ family: 'synthetic training', leverClass: 'training-data' }), ctx).status,
    closed: gateOne(mk({ family: 'dead', leverClass: 'rule' }), ctx).status,
    tuning: gateOne(mk({ leverClass: 'threshold' }), ctx).status,
    noFrame: gateOne(mk({ requiredFrame: { populationId: 'nope' } }), ctx).status,
    small: gateOne(mk({ predictedInstrumentEffect: { low: 0.001, centre: 0.004, high: 0.02 } }), ctx).status,
    unpricedRanksLast: gateOne(mk({ firstTest: {} }), ctx).priority < gateOne(mk({}), ctx).priority,
    factors: ctx.perClass,
    enableReady: classifyEnable(okRead, { factor: 1 }, ctx).verdict,
    enableNoPlacebo: classifyEnable(Object.assign({}, okRead, { placeboAtChance: false, placebo: 'not run' }), { factor: 1 }, ctx).verdict,
    enableNoCost: classifyEnable(Object.assign({}, okRead, { costObservable: false, costObservableWhy: 'the losing cases are not in the frame' }), { factor: 1 }, ctx).verdict,
    enableStages: classifyEnable(Object.assign({}, okRead, { stagesNotRun: ['downstream stage'] }), { factor: 1 }, ctx).verdict,
    enableSmall: classifyEnable(Object.assign({}, okRead, { effectOnPopulation: { low: 0.001, centre: 0.003, high: 0.005 }, predictedInstrumentEffect: { low: 0.001, centre: 0.003, high: 0.005 } }), { factor: 1 }, ctx).verdict,
    enableBlocked: classifyEnable({ n: 200, oracleInstrumentEffectHigh: 0.004 }, { factor: 1 }, ctx).verdict,
    enableMenu: classifyEnable(Object.assign({}, okRead, { menuSize: 4 }), { factor: 1 }, ctx).verdict,
    hardRuleNoReason: gateOne(mk({ hardcodedRule: true }), ctx).status,
    hardRuleWithReason: gateOne(mk({ family: 'synthetic training', leverClass: 'training-data', hardcodedRule: true, whyNotLearned: 'a legal filter, not a ranking decision' }), ctx).status,
    variant: gateOne(mk({ stepSize: 'variant' }), ctx).status,
    coverageFirst: gateOne(mk({ coverageClass: 'unseen', predictedInstrumentEffect: { low: 0.0, centre: 0.02, high: 0.05 } }), ctxGap).priority > gateOne(mk({ predictedInstrumentEffect: { low: 0.02, centre: 0.08, high: 0.1 } }), ctxGap).priority,
  }
  // board reads under the board's noise are not evidence; bench reads are
  BOARD_NOISE = 0.02
  tests.boardNoiseIgnored = familyStats(fams[0], 0.01).n
  tests.benchReadCounts = familyStats({ reads: [{ arm: 'x', predicted: 0.01, instrument: 0.004, on: 'bench' }, { arm: 'y', predicted: 0.01, instrument: -0.004 }] }, 0.01).n
  BOARD_NOISE = 0
  const lim = limiter(2); let peak = 0; let cur = 0
  await Promise.all([1, 2, 3, 4, 5].map((i) => lim(async () => { cur++; peak = Math.max(peak, cur); await Promise.resolve(); cur--; return i })))
  tests.limiterPeak = peak
  const expect = { days: 3, priorNoCondition: 'DROPPED', priorWithCondition: 'SUB_RESOLUTION', trainingData: 'ADMITTED', closed: 'DROPPED', tuning: 'DROPPED', noFrame: 'NO_FRAME', small: 'SUB_RESOLUTION', unpricedRanksLast: true, enableReady: 'TRANSFER_READY', enableNoCost: 'PREMISE_ONLY', enableStages: 'PREMISE_ONLY', enableSmall: 'SUB_RESOLUTION', enableBlocked: 'BLOCKED_BY_ARITHMETIC', enableMenu: 'PREMISE_ONLY', enableNoPlacebo: 'PREMISE_ONLY', hardRuleNoReason: 'DROPPED', hardRuleWithReason: 'ADMITTED', variant: 'HOST_CHORE', coverageFirst: true, boardNoiseIgnored: 0, benchReadCounts: 1 }
  const failed = Object.keys(expect).filter((k) => tests[k] !== expect[k])
  if (!(tests.limiterPeak <= 2)) failed.push('limiterPeak')
  return { selftest: failed.length ? 'FAILED' : 'OK', failed, tests }
}

// ---- inputs ----------------------------------------------------------------------------------------------------------
const problem = str(A.problem)
if (!problem && MODE !== 'outcomes') throw new Error('research-council-v12: args.problem is required')
const currentBest = str(A.currentBest) || '(not stated)'
const constraints = str(A.constraints) || '(none stated)'
const dataAccess = str(A.dataAccess)
const INSTR = A.instrument && typeof A.instrument === 'object' ? A.instrument : {}
if (MODE !== 'outcomes' && !(num(INSTR.unit, 0) > 0)) throw new Error('research-council-v12: args.instrument with a positive unit is required (the smallest step of the deciding metric)')
const FAMILIES = arr(A.families).filter((f) => f && str(f.name))
const POPS = arr(A.populations).filter((p) => p && str(p.id)).map((p) => Object.assign({}, p, { selectionReads: num(p.selectionReads, 0), sealedReadsBy: arr(p.sealedReadsBy).slice() }))
const anatomy = str(A.anatomy) || '(no anatomy table given: the frame scouts must produce one)'
const LESSONS = arr(A.lessons).filter((s) => typeof s === 'string').slice(0, 15)
const SEEDS = arr(A.seeds).filter((c) => c && str(c.name))
const N_GEN = int(A.generators, 1, 5, 3)
const TOP_K = int(A.enableTopK, 0, 4, 2)
const ENABLE_MIN = int(A.enableMinutes, 10, 240, 60)
const CONFIRM = A.confirm !== false
const MAX_DATA = int(A.maxDataAgents, 1, 6, 2)
const RESOLVE_UNITS = num(A.resolveUnits, 2)
const COVERAGE = arr(A.coverage).filter((c) => c && str(c.class)).map((c) => Object.assign({}, c, { share: num(c.share, 0) }))
const BENCH = A.bench && typeof A.bench === 'object' ? A.bench : null
const BOARD_SMALL = str(INSTR.kind) === 'public-board' && num(INSTR.nItems, 0) < 1000
const BENCH_OK = !!BENCH && BENCH.leakageAudit === true && !!BENCH.placebo && BENCH.placebo.ran === true && BENCH.placebo.atChance === true
// the bench's paired resolution is the unit when the instrument is a small public board; the board only counts
const UNIT = BOARD_SMALL && BENCH && num(BENCH.unit, 0) > 0 ? BENCH.unit : INSTR.unit
BOARD_NOISE = 2 * num(INSTR.boardUnit, num(INSTR.unit, 0))
const REACHABLE = COVERAGE.filter((c) => c.reachable === true).reduce((a, c) => a + c.share, 0)
const COVERAGE_GAP = COVERAGE.filter((c) => c.reachable !== true && c.share >= 0.10).sort((a, b) => b.share - a.share)[0] || null
const RESOLVE = RESOLVE_UNITS * UNIT
const BAN_TUNING = A.banTuning !== false
const UNKNOWN_FACTOR = num(A.unknownFactor, 0.3)
const CHEAP = str(A.cheapModel) || undefined
const ledgerPath = str(A.ledgerPath)                 // optional: where the scribe appends the run table; no ledger is written without it
const populationsPath = str(A.populationsPath)
const familiesPath = str(A.familiesPath)
const perClass = classFactors(FAMILIES)
const CTX = { families: FAMILIES, perClass, unknownFactor: UNKNOWN_FACTOR, unit: UNIT, resolveUnits: RESOLVE_UNITS, resolve: RESOLVE, banTuning: BAN_TUNING, populations: POPS, coverageGap: COVERAGE_GAP }
const dataSlot = limiter(MAX_DATA)

const famLine = (f) => {
  const s = familyStats(f, UNIT)
  const reads = arr(f.reads).map((r) => str(r.arm) + ': forecast ' + (typeof r.predicted === 'number' ? r.predicted : (typeof r.offline === 'number' ? r.offline : '-')) + ' -> instrument ' + (typeof r.instrument === 'number' ? r.instrument : '-')).join('; ')
  return '- ' + f.name + ' [' + (str(f.leverClass) || 'other') + ', ' + (str(f.status) || 'open') + '] factor ' + (s.factor === null ? 'none' : s.factor.toFixed(2)) + ', non-positive reads ' + s.nonPositive + (str(f.blindSpot) ? ' | blind spot: ' + f.blindSpot : '') + (str(f.closedBy) ? ' | closed by: ' + f.closedBy : '') + (reads ? ' | reads: ' + reads : '')
}
const popLine = (p) => '- ' + p.id + ': ' + str(p.description) + ' | truths ' + (str(p.truths) || '?') + ' | deployment frame ' + (p.deploymentFrame === true ? 'yes' : 'no') + ' | cost sides visible: ' + (arr(p.costSides).join(', ') || 'none stated') + ' | ' + (p.sealed ? 'SEALED (confirming reads by: ' + (p.sealedReadsBy.join(', ') || 'nobody yet') + ')' : 'development, selection reads so far ' + p.selectionReads) + (str(p.scoreCommand) ? ' | score with: ' + p.scoreCommand : '')
const RECORD = [
  'PROBLEM: ' + problem,
  'CURRENT BEST: ' + currentBest,
  'HARD CONSTRAINTS OF THE USER (binding on every proposal): ' + constraints,
  'COVERAGE OF THE TARGET BY THE CURRENT SYSTEM (classes of answers; can the system output the right answer at all):\n' + (COVERAGE.map((c) => '- ' + c.class + ': share ' + (c.share * 100).toFixed(0) + ' % (' + (str(c.shareSource) || 'source not stated') + '); ' + (c.reachable === true ? 'reachable by ' + str(c.by) : 'UNREACHABLE: ' + str(c.by))).join('\n') || '(not given)') + '\nCeiling of the current system class = ' + (REACHABLE * 100).toFixed(0) + ' % of the target.' + (COVERAGE_GAP ? ' THE COVERAGE GAP: class "' + COVERAGE_GAP.class + '" (' + (COVERAGE_GAP.share * 100).toFixed(0) + ' %) cannot be answered at all; opening it comes before every refinement.' : ''),
  'THE BENCH (the deciding instrument when the board is small): ' + (BENCH ? JSON.stringify(BENCH) : '(none declared)'),
  'THE INSTRUMENT: ' + JSON.stringify(INSTR) + '. One unit of the deciding instrument = ' + UNIT + '. An effect has to be expected to reach ' + RESOLVE_UNITS + ' unit(s) = ' + RESOLVE.toFixed(4) + ' after calibration.' + (BOARD_SMALL ? ' The public board has ' + num(INSTR.nItems, 0) + ' items: it counts (class shares, a stage removed, a probe), it does not judge arms; differences under ' + BOARD_NOISE.toFixed(4) + ' on it are not evidence.' : ''),
  'FAMILIES AND THEIR RECORD (factor = realised effect / forecast, from bench or private reads and from board reads above the board\'s noise only; the gate multiplies your prediction by it):\n' + (FAMILIES.map(famLine).join('\n') || '(no record yet)'),
  'REALISED FACTOR PER LEVER CLASS: ' + JSON.stringify(perClass) + ' ; a class with no record gets ' + UNKNOWN_FACTOR + '.',
  'POPULATION REGISTRY (the only populations a read may use):\n' + (POPS.map(popLine).join('\n') || '(none registered)'),
  'ANATOMY (where the deployed artifact loses):\n' + anatomy,
  LESSONS.length ? 'ACTIVE LESSONS:\n' + LESSONS.map((l, i) => (i + 1) + '. ' + l).join('\n') : '',
].filter(Boolean).join('\n\n')

// ---- mode 'outcomes': back-fill realised reads into the family record ---------------------------------------------------
if (MODE === 'outcomes') {
  const outs = arr(A.outcomes).filter((o) => o && str(o.family) && typeof o.instrument === 'number')
  if (!outs.length) throw new Error('research-council-v12: mode outcomes needs args.outcomes = [{family, arm, predicted, offline, instrument, on, note}]')
  if (!(BOARD_NOISE > 0)) log('No instrument unit was passed: board reads cannot be filtered by the board\'s noise in this back-fill. Pass instrument: { unit, boardUnit } to ignore board reads under two items.')
  const fams = FAMILIES.map((f) => Object.assign({}, f, { reads: arr(f.reads).slice() }))
  for (const o of outs) {
    let f = fams.find((x) => str(x.name).toLowerCase() === str(o.family).toLowerCase())
    if (!f) { f = { name: str(o.family), leverClass: str(o.leverClass) || 'other', status: 'open', blindSpot: '', reads: [] }; fams.push(f) }
    f.reads.push({ arm: str(o.arm), on: str(o.on) || 'board', predicted: typeof o.predicted === 'number' ? o.predicted : null, offline: typeof o.offline === 'number' ? o.offline : null, instrument: o.instrument, note: str(o.note) })
  }
  const table = fams.map((f) => { const s = familyStats(f, UNIT); return { name: f.name, leverClass: f.leverClass, reads: s.n, nonPositive: s.nonPositive, factor: s.factor } })
  phase('Ledger')
  if (familiesPath) {
    await agent('Write the following JSON, exactly as given and nothing else, to the file ' + familiesPath + ' (overwrite it). Then reply with the single word DONE.\n\n' + JSON.stringify(fams, null, 1), { label: 'write families', phase: 'Ledger', model: CHEAP, effort: 'low' })
  }
  if (ledgerPath) await agent('Append to the file ' + ledgerPath + ' a short section headed "## ' + (str(A.today) || 'undated') + ': outcomes back-filled" with one table row per outcome below (family | arm | offline | instrument | note) and one line per family with its new factor. Do not change anything else in the file. Reply DONE.\n\nOUTCOMES: ' + JSON.stringify(outs) + '\n\nFAMILY TABLE: ' + JSON.stringify(table), { label: 'ledger outcomes', phase: 'Ledger', model: CHEAP, effort: 'low' })
  return { families: fams, table, perClass: classFactors(fams) }
}

// ---- preconditions (enforced, not advised) ------------------------------------------------------------------------------
const dToday = dayNumber(A.today); const dCensus = dayNumber(A.censusDate)
if (dToday === null) throw new Error('research-council-v12: args.today (YYYY-MM-DD) is required; scripts cannot read the clock')
if (A.allowStaleCensus !== true) {
  if (dCensus === null) throw new Error('research-council-v12: args.censusDate (YYYY-MM-DD) is required: a council without a fresh census searches the wrong space. Pass allowStaleCensus: true only when no external frontier exists.')
  if (dToday - dCensus > 3) throw new Error('research-council-v12: the census is ' + (dToday - dCensus) + ' days old (limit 3). Refresh it first, or pass allowStaleCensus: true and say why in the problem statement.')
}
if (!POPS.some((p) => !p.sealed)) throw new Error('research-council-v12: no development population is registered. Register the populations (args.populations) before the council: a premise read on an unregistered population is how over-read populations happen.')
if (!COVERAGE.length && A.allowNoCoverage !== true) throw new Error('research-council-v12: args.coverage is required: list the classes of answers the task defines, their share and whether the current system class can output the right answer at all. A council that does not know what the system cannot answer refines what it can.')
if (BOARD_SMALL && !BENCH_OK && A.allowNoBench !== true) throw new Error('research-council-v12: the instrument is a public board of ' + num(INSTR.nItems, 0) + ' items and no local bench with a leakage audit and a shuffled-input placebo that ran and read chance is declared (args.bench). Build the bench first: a board this small agrees with the private set at chance for differences under two items. The product of this session is the bench, not a council.')
if (COVERAGE.length) log('Coverage: the current system class can answer ' + (REACHABLE * 100).toFixed(0) + ' % of the target' + (COVERAGE_GAP ? '; GAP: class "' + COVERAGE_GAP.class + '" (' + (COVERAGE_GAP.share * 100).toFixed(0) + ' %) is unreachable and comes first' : '; no unreachable class of 10 % or more'))
if (num(INSTR.readsLeft, 1) <= 0) log('The instrument has no reads left: this run can only produce offline decisions.')
const hasSealed = POPS.some((p) => p.sealed)
if (CONFIRM && !hasSealed) log('No sealed population is registered: TRANSFER_READY items will go to the brief unconfirmed, and the brief will say so.')

// ---- Phase 1: Frame ---------------------------------------------------------------------------------------------------
phase('Frame')
const FRAME_SCHEMA = {
  type: 'object',
  properties: {
    facts: { type: 'array', items: { type: 'object', properties: {
      fact: { type: 'string' }, number: { type: 'string' }, population: { type: 'string' }, howMeasured: { type: 'string' } },
      required: ['fact', 'number', 'population', 'howMeasured'] } },
    frames: { type: 'array', items: { type: 'object', properties: {
      family: { type: 'string' }, population: { type: 'string' },
      costObservable: { type: 'boolean', description: 'true only if this population, as it is built, contains the cases where the family LOSES (for example the truth entry kept, truths without a lookup entry present)' },
      how: { type: 'string' }, missing: { type: 'string', description: 'what would have to be built for the cost side to be visible, with its price in hours' } },
      required: ['family', 'population', 'costObservable', 'how', 'missing'] } },
    anatomyCorrections: { type: 'array', items: { type: 'string' } },
    warnings: { type: 'array', items: { type: 'string' } },
  },
  required: ['facts', 'frames', 'anatomyCorrections', 'warnings'],
}
const SCOUT_ANGLES = [
  { key: 'frames', task: 'FRAME VALIDITY. For every family whose status is open or suspended and for every registered population, decide whether a read of that family on that population can see the family\'s COST side (its blind spot), and say what is missing where it cannot. Check it on the data (how the population was built: are the truths\' own entries kept, are the truths of the kind the target holds), do not take the registry on trust. Then verify the registry\'s own claims (truths blind or seen, deployment-size frame) on two populations.' },
  { key: 'anatomy', task: 'ANATOMY CHECK. Recompute the three to five numbers of the anatomy table that the largest loss rows rest on, on a development population, in the deployed frame (all stages of the deployed artifact). Report each with its interval, and state the loss per row in the instrument\'s unit. Add a row the table lacks only if it is worth at least ' + RESOLVE_UNITS + ' unit(s).' },
]
const N_SCOUTS = int(A.scouts, 0, 2, 2)
const scoutOut = dataAccess && N_SCOUTS > 0 ? (await parallel(SCOUT_ANGLES.slice(0, N_SCOUTS).map((s) => () => dataSlot(() => agent(
  'You are a measurement scout of a research council. Measure; do not propose experiments.\n\n' + RECORD +
  '\n\nDATA ACCESS AND RESOURCE CAPS (binding, verbatim):\n' + dataAccess +
  '\n\nYOUR TASK: ' + s.task +
  '\n\nRules: use only registered populations; a development population may be read, a SEALED one may not be read at all in this phase; never let a query\'s truth enter a score; report nulls as plainly as findings; budget about 40 minutes of compute.',
  { label: 'scout:' + s.key, phase: 'Frame', schema: FRAME_SCHEMA }))))).filter(Boolean) : []
const facts = scoutOut.flatMap((r) => arr(r.facts))
const frames = scoutOut.flatMap((r) => arr(r.frames))
const scoutNotes = scoutOut.flatMap((r) => arr(r.anatomyCorrections).concat(arr(r.warnings)))
for (const p of POPS) if (!p.sealed && scoutOut.length) p.selectionReads += 1
log('Frame: ' + facts.length + ' facts, ' + frames.length + ' family-population frames (' + frames.filter((f) => f.costObservable).length + ' can see the cost side)')
const FRAME_BLOCK = (facts.length || frames.length) ? '\n\nSCOUT FACTS (measured this run):\n' + facts.map((f) => '- ' + f.fact + ' = ' + f.number + ' [' + f.population + '; ' + f.howMeasured + ']').join('\n') +
  '\n\nFRAMES (can a read of this family on this population see where it loses?):\n' + frames.map((f) => '- ' + f.family + ' on ' + f.population + ': ' + (f.costObservable ? 'YES, ' + f.how : 'NO; missing: ' + f.missing)).join('\n') +
  (scoutNotes.length ? '\n\nCORRECTIONS AND WARNINGS:\n' + scoutNotes.map((s) => '- ' + s).join('\n') : '') : ''

// ---- Phase 2: Generate ------------------------------------------------------------------------------------------------
phase('Generate')
const TRIPLE = { type: 'object', properties: { low: { type: 'number' }, centre: { type: 'number' }, high: { type: 'number' } }, required: ['low', 'centre', 'high'] }
const CAND_SCHEMA = {
  type: 'object',
  properties: { candidates: { type: 'array', items: { type: 'object', properties: {
    name: { type: 'string' },
    family: { type: 'string', description: 'the name of an existing family from the record if the candidate belongs to one (be honest: same evidence and same decision site = same family), else a new family name' },
    leverClass: { type: 'string', enum: LEVER_CLASSES },
    site: { type: 'string', description: 'the one place in the deployed artifact that changes' },
    mechanism: { type: 'string', description: 'one sentence: this works because ...' },
    newEvidence: { type: 'string', description: 'what evidence or training signal enters that the deployed artifact does not already hold; "none" if it re-orders what is there' },
    frontierNew: { type: 'string', description: 'what the best external artefact does at this site and why this is not that; "unknown" if you cannot say' },
    newCondition: { type: 'string', description: 'required if the family has two or more level or negative instrument reads: how this candidate\'s frame now sees the family\'s blind spot; else empty' },
    anatomyRow: { type: 'string', description: 'the row of the anatomy table (or the scout fact) this candidate attacks, with its number' },
    affectedShare: { type: 'number', description: 'share of target items the change can touch, 0..1' },
    predictedInstrumentEffect: Object.assign({ description: 'your own prediction of the effect on the deciding metric, uncalibrated: affected share x effect per affected item, with an honest range' }, TRIPLE),
    requiredFrame: { type: 'object', properties: {
      populationId: { type: 'string', description: 'a registered development population on which the first read sees BOTH the gain and the cost' },
      costSide: { type: 'string', description: 'what the change can break, and how this population shows it' },
      stagesAfter: { type: 'array', items: { type: 'string' }, description: 'deployed stages downstream of the site that the read must include' } },
      required: ['populationId', 'costSide', 'stagesAfter'] },
    firstTest: { type: 'object', properties: { what: { type: 'string' }, minutes: { type: 'number' }, instrumentReads: { type: 'number' } }, required: ['what', 'minutes', 'instrumentReads'] },
    buildHours: { type: 'number', description: 'hours from a passed premise to a shippable build, training included' },
    controlArm: { type: 'string', description: 'the control that isolates the idea on the instrument (same change without the idea), or "none needed" with the reason' },
    seedsNeeded: { type: 'number', description: 'trainings needed for the comparison to clear the retrain noise; 0 for a deterministic rule' },
    stepSize: { type: 'string', enum: ['capability', 'stage-rebuild', 'variant'], description: 'capability = the system can do something it could not (a class of answers, a kind of evidence, a view of the input); stage-rebuild = an existing stage rebuilt at its best (other model class, other training data scale, a rule replaced by a learned decision); variant = a weight, a second copy of the same recipe, a rule on top of existing evidence. Be honest: variants are filed as host chores.' },
    coverageClass: { type: 'string', description: 'the class of answers (from the coverage table) that this candidate makes reachable, or "none"' },
    ceilingAfter: { type: 'string', description: 'could the final answer still be right after every stage this candidate touches or keeps? Name any stage that makes right answers unreachable (a filter, a tier, a shortlist, a gate) and the share it cuts off' },
    hardcodedRule: { type: 'boolean', description: 'true if the candidate is or adds a fixed rule: a gate, lock, tier, threshold, pin, hand-set weight' },
    whyNotLearned: { type: 'string', description: 'required if hardcodedRule: why a learned decision over the same evidence cannot do this job; else empty' },
    shortcutRisk: { type: 'string', description: 'which inputs could let a learned part score without the evidence (popularity, source, membership, identity leakage) and how the placebo or an ablation will catch it' },
    gpuHours: { type: 'number', description: 'GPU hours of training or inference the build needs; 0 if none' },
  }, required: ['name', 'family', 'leverClass', 'site', 'mechanism', 'newEvidence', 'frontierNew', 'newCondition', 'anatomyRow', 'affectedShare', 'predictedInstrumentEffect', 'requiredFrame', 'firstTest', 'buildHours', 'controlArm', 'seedsNeeded', 'stepSize', 'coverageClass', 'ceilingAfter', 'hardcodedRule', 'whyNotLearned', 'shortcutRisk', 'gpuHours'] } } },
  required: ['candidates'],
}
const bestClass = Object.keys(perClass).sort((a, b) => perClass[b] - perClass[a])[0] || 'training-data'
const openConditions = FAMILIES.filter((f) => str(f.status) !== 'closed' && str(f.blindSpot)).map((f) => f.name + ': ' + f.blindSpot)
const CHARGES = [
  COVERAGE_GAP
    ? 'THE COVERAGE GAP. The current system cannot output the right answer for class "' + COVERAGE_GAP.class + '" (' + (COVERAGE_GAP.share * 100).toFixed(0) + ' % of the target): ' + str(COVERAGE_GAP.by) + '. Propose the capability that makes that class answerable (how right answers are produced, and how they are ranked against the answers the system already produces without displacing them), at its best, not at its cheapest shadow. State what the strongest known systems do for this class and what you would do differently.'
    : 'THE CEILING. No class of 10 % or more is unreachable by the table. Audit it: walk the deployed pipeline stage by stage and ask of each whether the final answer could still be right after it; propose the rebuild of the stage that cuts off the most right answers.',
  'THE BOTTLENECK STAGE. Among the classes the system can answer, find where the right answer is present and not first (or present upstream and lost downstream), and propose the stage rebuilt at its best: another model class, a learned decision over all the evidence the upstream stages saw, a different direction of prediction. Not a rule on top, not a weight.',
  'THE SCALE LEVER. What would ten to a hundred times more training signal look like here (simulation, self-supervision on unlabelled data, a retrained generator of training data, distillation), what compute does it need, and what is the evidence that the current models are data-limited? Give the GPU plan. The record shows class "' + bestClass + '" has the best realised factor.',
  'AN INDEPENDENT EVIDENCE FAMILY. Evidence of a different kind than the system holds (another kind of signal, the inverse direction of prediction, a generator used as a judge), with the reason its errors should be independent of the existing ones and how that independence will be measured before it is built.',
  'DELETION. Which hardcoded rules, gates, tiers, locks and shortcut features (popularity, source, membership) of the deployed system would a learned decision replace, what does each make unreachable, and which should simply be removed? Families blocked by blind spots, for reference: ' + (openConditions.join(' | ') || '(none recorded)') + '.',
]
const generated = (await parallel(CHARGES.slice(0, N_GEN).map((charge, i) => () => agent(
  'You are one of ' + N_GEN + ' generators of a research council. You propose at most TWO candidate experiments for your charge. You do not run anything.\n\n' + RECORD + FRAME_BLOCK +
  '\n\nYOUR CHARGE: ' + charge +
  '\n\nHow candidates are judged (by code, after you): (1) the family\'s record: a closed family is dropped; a family with two or more level or negative instrument reads is dropped unless you write a new condition that names how the frame now sees its blind spot; (2) your predicted effect is multiplied by the family\'s (or class\'s) realised factor, and the upper end must reach ' + RESOLVE.toFixed(4) + '; (3) lever classes that only re-weight what is already in the lists (' + TUNING_CLASSES.join(', ') + ') are ' + (BAN_TUNING ? 'dropped' : 'allowed') + '; (4) the first read must name a registered development population that can see the cost side; (5) a first test without a price ranks last; (6) a candidate that is a variant of an existing stage is filed as a host chore; (7) a hardcoded rule without the reason why a learned decision cannot do the job is dropped; (8) while a class of 10 % or more is unreachable, candidates that open it are read first and are not filed by the resolution rule. One change per candidate, and a big one: test the idea at its best. Read the code and the data to answer your own questions; documents in the repository are narratives written during the campaign and may carry conclusions drawn from a noisy public board: a statement counts only with the instrument and the n it was measured on.',
  { label: 'generate:' + (i + 1), phase: 'Generate', schema: CAND_SCHEMA })))).filter(Boolean).flatMap((r) => arr(r.candidates).slice(0, 2))
const pool = SEEDS.concat(generated).map((c, i) => Object.assign({}, c, { id: 'C' + String(i + 1).padStart(2, '0') }))
log('Generate: ' + pool.length + ' candidates (' + SEEDS.length + ' carried over)')

// ---- Phase 3: Gate (code) -----------------------------------------------------------------------------------------------
phase('Gate')
const gated = pool.map((c) => ({ c, g: gateOne(c, CTX) }))
const seenSite = {}
for (const x of gated.slice().sort((a, b) => b.g.priority - a.g.priority)) {
  const k = siteKey(x.c)
  if (seenSite[k] && x.g.status === 'ADMITTED') { x.g.status = 'DUPLICATE'; x.g.admit = false; x.g.reasons.push('same family and site as ' + seenSite[k]) }
  else if (x.g.status === 'ADMITTED') seenSite[k] = x.c.id
}
const admitted = gated.filter((x) => x.g.admit).sort((a, b) => b.g.priority - a.g.priority)
// Instruments take at most one premise-read slot while a real candidate is waiting. In one run, two
// instrument proposals took both slots and the two admitted candidates went unread.
const isInstr = (x) => str(x.c.leverClass) === 'instrument'
const realOnes = admitted.filter((x) => !isInstr(x)); const instrOnes = admitted.filter(isInstr)
const realFirst = Math.max(1, TOP_K - 1)
const enableOrder = realOnes.length ? realOnes.slice(0, realFirst).concat(instrOnes.slice(0, 1), realOnes.slice(realFirst), instrOnes.slice(1)) : instrOnes
const picked = []
for (const x of enableOrder) { if (picked.length < TOP_K && !picked.some((p) => str(p.c.family).toLowerCase() === str(x.c.family).toLowerCase())) picked.push(x) }
for (const x of enableOrder) { if (picked.length < TOP_K && !picked.includes(x)) picked.push(x) }
const unread = admitted.filter((x) => !picked.includes(x))
if (unread.length) log('Admitted and NOT read (no slot left): ' + unread.map((x) => x.c.id + ' ' + x.c.name).join('; ') + '. Raise enableTopK or carry them over as seeds.')
const gateLog = gated.map((x) => ({ id: x.c.id, name: x.c.name, family: x.c.family, leverClass: x.c.leverClass, status: x.g.status + (picked.includes(x) ? ' (to Enable)' : ''), factor: x.g.factor, factorSource: x.g.factorSource, calibrated: x.g.calibrated, reasons: x.g.reasons }))
log('Gate: ' + admitted.length + ' admitted of ' + pool.length + '; to Enable: ' + (picked.map((x) => x.c.id).join(', ') || 'none') + '; dropped or filed: ' + gated.filter((x) => !x.g.admit).map((x) => x.c.id + ' ' + x.g.status).join(', '))

// ---- Phase 4: Enable ----------------------------------------------------------------------------------------------------
phase('Enable')
const ENABLE_SCHEMA = {
  type: 'object',
  properties: {
    population: { type: 'string', description: 'the registered population the read used (must be the assigned one)' },
    truthSeenStatus: { type: 'string', description: 'blind, seen or mixed: whether the models scored here trained on these truths, and whether that matches the claim' },
    n: { type: 'number', description: 'items scored; 0 if nothing was measured' },
    effectOnPopulation: Object.assign({ description: 'paired change of the deciding metric on this population, 95 % interval as low/high' }, TRIPLE),
    controlsPass: { type: 'boolean', description: 'true only if BOTH controls ran and behaved: a shuffle (or random-fire) null near zero, and a delete-the-idea arm that is worse than the candidate' },
    controls: { type: 'string', description: 'the two controls with their numbers' },
    costObservable: { type: 'boolean', description: 'true only if the population, as built, contains the cases where this change can lose, and they were scored' },
    costObservableWhy: { type: 'string' },
    costSide: { type: 'string', description: 'the measured cost on the losing cases, with n' },
    stagesNotRun: { type: 'array', items: { type: 'string' }, description: 'deployed stages downstream of the site that the read did NOT include; empty only if the read ran the full deployed chain after the change' },
    predictedInstrumentEffect: Object.assign({ description: 'the effect to expect on the deciding instrument, uncalibrated: from the measured effect, the affected share on the target and the cost side' }, TRIPLE),
    oracleInstrumentEffectHigh: { type: 'number', description: 'upper end of what the oracle version of this channel could give on the instrument; measure it first' },
    menuSize: { type: 'number', description: 'how many variants, subgroups or settings were looked at before this number; 1 if the rule was fixed before the read' },
    choiceMadeOutOfSample: { type: 'boolean', description: 'true if any choice among variants was made on items other than those that scored it' },
    missingCondition: { type: 'string', description: 'if the premise did not hold or the frame was short: what is missing, quantified' },
    cheapestSupply: { type: 'string', description: 'the cheapest way to supply it, with its price' },
    artifacts: { type: 'string', description: 'paths of the frozen rule, scripts and outputs, so that another agent can re-run the read unchanged' },
    measured: { type: 'string', description: 'the numbers, plainly, nulls included' },
    perClass: { type: 'array', description: 'the paired effect on each class of the coverage table that the population holds (class, n, low, centre, high); an empty array only if the population holds one class', items: { type: 'object', properties: { class: { type: 'string' }, n: { type: 'number' }, low: { type: 'number' }, centre: { type: 'number' }, high: { type: 'number' } }, required: ['class', 'n', 'low', 'centre', 'high'] } },
    placeboAtChance: { type: 'boolean', description: 'true only if the shuffled-input placebo ran (the evidence the candidate reads is shuffled across queries, everything else unchanged) and the candidate\'s score or gain fell to chance' },
    placebo: { type: 'string', description: 'the placebo with its numbers: score with shuffled evidence, the chance level, the share of the gain that survives the shuffle' },
  },
  required: ['population', 'truthSeenStatus', 'n', 'effectOnPopulation', 'controlsPass', 'controls', 'costObservable', 'costObservableWhy', 'costSide', 'stagesNotRun', 'predictedInstrumentEffect', 'oracleInstrumentEffectHigh', 'menuSize', 'choiceMadeOutOfSample', 'missingCondition', 'cheapestSupply', 'artifacts', 'measured', 'perClass', 'placeboAtChance', 'placebo'],
}
const assignPop = (c) => {
  const want = POPS.find((p) => !p.sealed && p.id === str(c.requiredFrame && c.requiredFrame.populationId))
  const seeing = frames.filter((f) => f.costObservable && str(f.family).toLowerCase() === str(c.family).toLowerCase()).map((f) => POPS.find((p) => !p.sealed && p.id === f.population)).filter(Boolean)
  const leastRead = (list) => list.slice().sort((a, b) => a.selectionReads - b.selectionReads)[0]
  // a population the scouts found able to see this family's cost side wins; else the one the candidate named; else the least-read development population
  if (seeing.length) return seeing.includes(want) ? want : leastRead(seeing)
  return want || leastRead(POPS.filter((p) => !p.sealed))
}
const enabled = dataAccess ? (await parallel(picked.map((x) => () => dataSlot(async () => {
  const c = x.c; const pop = assignPop(c)
  pop.selectionReads += 1
  const e = await agent(
    'You are the engineer who measures ONE candidate\'s premise for a research council. You measure; code decides the verdict from the fields you report, so report them exactly.\n\n' + RECORD + FRAME_BLOCK +
    '\n\nDATA ACCESS AND RESOURCE CAPS (binding, verbatim):\n' + dataAccess +
    '\n\nCANDIDATE ' + c.id + ': ' + JSON.stringify(c) +
    '\n\nASSIGNED POPULATION (the only one you may score on): ' + popLine(pop) + (str(pop.scoreCommand) ? '\nScore with the population\'s own command; do not write another scorer.' : '') +
    '\n\nOrder of work, budget about ' + ENABLE_MIN + ' minutes of compute:\n' +
    '0. ORACLE FIRST: the truth-peeking version of the channel, in instrument terms (oracleInstrumentEffectHigh). If even that cannot reach one unit (' + UNIT + '), stop and report it.\n' +
    '1. FREEZE the rule before any scoring read (one rule; if you look at variants, count them in menuSize and make the choice on other items than those that score it).\n' +
    '2. READ in the deployed frame: run every deployed stage downstream of the changed site, or list in stagesNotRun each one you did not run.\n' +
    '3. THE COST SIDE: score the cases where the change can lose (the candidate names them). If the population does not contain them, costObservable is false: say what is missing and what it costs to build. Do not narrow the population to where the mechanism is strongest.\n' +
    '4. CONTROLS, both: a shuffle or random-fire null, and a delete-the-idea arm with the same exposure.\n' +
    '4a. PLACEBO: shuffle across queries the evidence the candidate reads (signals, images, text: whatever the input is) and rerun: the gain must fall to chance. A gain that survives the shuffle comes from a shortcut (popularity, source, membership, leakage), not from the evidence.\n' +
    '4b. PER CLASS: report the effect separately on each class of the coverage table that the population holds, with n; a pooled number alone hides the class the target is made of.\n' +
    '5. Translate to the instrument: predictedInstrumentEffect from the measured effect, the affected share on the target and the cost side.\n' +
    'Never let a truth enter a score. Do not read any SEALED population. Leave the frozen rule and the read script in place and give their paths.',
    { label: 'enable:' + c.id, phase: 'Enable', schema: ENABLE_SCHEMA })
  return { id: c.id, name: c.name, family: c.family, population: pop.id, e, k: classifyEnable(e, x.g, CTX), g: x.g }
})))).filter(Boolean) : []
for (const r of enabled) log('Enable ' + r.id + ' -> ' + r.k.verdict + ' (' + r.k.why + ')')

// ---- Phase 5: Confirm ---------------------------------------------------------------------------------------------------
phase('Confirm')
const CONFIRM_SCHEMA = {
  type: 'object',
  properties: {
    ran: { type: 'boolean', description: 'true if the frozen rule ran unchanged on the sealed population' },
    n: { type: 'number' },
    effect: TRIPLE,
    costSide: { type: 'string' },
    changedAnything: { type: 'boolean', description: 'true if you changed the rule, a constant or the population in any way' },
    notes: { type: 'string' },
  },
  required: ['ran', 'n', 'effect', 'costSide', 'changedAnything', 'notes'],
}
const ready = enabled.filter((r) => r.k.verdict === 'TRANSFER_READY')
const confirmed = (CONFIRM && dataAccess) ? (await parallel(ready.map((r) => () => dataSlot(async () => {
  const fam = str(r.family).toLowerCase()
  const sealed = POPS.filter((p) => p.sealed && !p.sealedReadsBy.map((s) => str(s).toLowerCase()).includes(fam))[0]
  if (!sealed) return { id: r.id, status: 'UNCONFIRMED', why: 'no sealed population is left for this family' }
  sealed.sealedReadsBy.push(r.family)
  const v = await agent(
    'You are a verifier. Another engineer froze a rule and read it on a development population. Run that rule ONCE, unchanged, on a sealed population, and report. You did not write the rule and you do not improve it.\n\n' +
    'DATA ACCESS AND RESOURCE CAPS (binding, verbatim):\n' + dataAccess +
    '\n\nCANDIDATE ' + r.id + ' (' + r.name + '). Artifacts: ' + str(r.e.artifacts) + '\nDevelopment read: ' + str(r.e.measured) +
    '\n\nSEALED POPULATION: ' + popLine(sealed) + (str(sealed.scoreCommand) ? '\nScore with the population\'s own command.' : '') +
    '\n\nOne read. If the artifacts do not run as left, report ran=false and say why; do not repair the rule. Report the paired effect with its 95 % interval and the cost side.',
    { label: 'confirm:' + r.id, phase: 'Confirm', schema: CONFIRM_SCHEMA })
  if (!v || !v.ran || v.changedAnything) return { id: r.id, status: 'UNCONFIRMED', why: v ? 'the frozen rule did not run unchanged: ' + str(v.notes) : 'no result', population: sealed.id }
  const t = triple(v.effect)
  return { id: r.id, status: t && t.low > 0 ? 'CONFIRMED' : 'NOT_CONFIRMED', population: sealed.id, effect: t, costSide: v.costSide, notes: v.notes }
})))).filter(Boolean) : ready.map((r) => ({ id: r.id, status: 'UNCONFIRMED', why: 'confirmation is off or no data access' }))
for (const c of confirmed) log('Confirm ' + c.id + ' -> ' + c.status)

// ---- decision (code) ----------------------------------------------------------------------------------------------------
const byId = (id) => enabled.find((r) => r.id === id)
const boardCandidates = confirmed.filter((c) => c.status === 'CONFIRMED').map((c) => {
  const r = byId(c.id); const cand = pool.find((p) => p.id === c.id); const pred = triple(r.e.predictedInstrumentEffect)
  return { id: c.id, name: r.name, family: r.family, calibrated: { low: pred.low * r.g.factor, centre: pred.centre * r.g.factor, high: pred.high * r.g.factor }, units: (pred.centre * r.g.factor / UNIT), controlArm: cand ? cand.controlArm : '', seedsNeeded: cand ? cand.seedsNeeded : 0, sealedEffect: c.effect }
})
const slotsNeeded = boardCandidates.reduce((a, b) => a + 1 + (/none needed/i.test(str(b.controlArm)) ? 0 : 1), 0)
const decision = boardCandidates.length ? 'INSTRUMENT_CANDIDATES' : (ready.length ? 'READY_BUT_UNCONFIRMED' : 'NO_RESOLVABLE_CANDIDATE')
const filed = {
  premiseOnly: enabled.filter((r) => r.k.verdict === 'PREMISE_ONLY').map((r) => ({ id: r.id, name: r.name, family: r.family, why: r.k.why, missing: str(r.e && r.e.missingCondition), supply: str(r.e && r.e.cheapestSupply) })),
  subResolution: enabled.filter((r) => r.k.verdict === 'SUB_RESOLUTION').map((r) => ({ id: r.id, name: r.name, why: r.k.why })).concat(gated.filter((x) => x.g.status === 'SUB_RESOLUTION').map((x) => ({ id: x.c.id, name: x.c.name, why: x.g.reasons.join('; ') }))),
  conditions: enabled.filter((r) => r.k.verdict === 'CONDITION_IDENTIFIED' || r.k.verdict === 'NOT_MEASURED').map((r) => ({ id: r.id, name: r.name, family: r.family, why: r.k.why, supply: str(r.e && r.e.cheapestSupply) })),
  blocked: enabled.filter((r) => r.k.verdict === 'BLOCKED_BY_ARITHMETIC').map((r) => ({ id: r.id, name: r.name, family: r.family, why: r.k.why })),
  notConfirmed: confirmed.filter((c) => c.status !== 'CONFIRMED').map((c) => ({ id: c.id, status: c.status, why: str(c.why) || str(c.notes) })),
  instruments: gated.filter((x) => str(x.c.leverClass) === 'instrument').map((x) => ({ id: x.c.id, name: x.c.name, decides: x.c.mechanism, hours: x.c.buildHours })),
  hostChores: gated.filter((x) => x.g.status === 'HOST_CHORE').map((x) => ({ id: x.c.id, name: x.c.name })),
  admittedNotRead: gated.filter((x) => x.g.admit && !picked.includes(x)).map((x) => ({ id: x.c.id, name: x.c.name, stepSize: x.c.stepSize, coverageClass: x.c.coverageClass, gpuHours: x.c.gpuHours, buildHours: x.c.buildHours, firstTest: x.c.firstTest })),
}
const computePlan = gated.filter((x) => x.g.admit).map((x) => ({ id: x.c.id, name: x.c.name, gpuHours: num(x.c.gpuHours, 0), buildHours: num(x.c.buildHours, 0), opensGap: x.g.opensGap === true, read: picked.includes(x) }))

// ---- Phase 6: Brief -----------------------------------------------------------------------------------------------------
phase('Brief')
const brief = await agent(
  'You are the chairman of a research council. Write the brief from the STRUCTURED RESULTS below. Code has already decided every verdict: do not promote or demote anything, and do not call anything a survivor that the results do not.\n\n' + RECORD + FRAME_BLOCK +
  '\n\nDECISION (by code): ' + decision + '. Instrument reads left: ' + num(INSTR.readsLeft, 0) + '; reads the candidates below would need, controls included: ' + slotsNeeded + '.' +
  '\n\nINSTRUMENT CANDIDATES (premise held with controls, cost side observed, full deployed chain, confirmed once on a sealed population): ' + JSON.stringify(boardCandidates) +
  '\n\nFILED: ' + JSON.stringify(filed) +
  '\n\nGATE LOG (every candidate with its status and reasons): ' + JSON.stringify(gateLog) +
  '\n\nENABLE READS: ' + JSON.stringify(enabled.map((r) => ({ id: r.id, population: r.population, verdict: r.k.verdict, why: r.k.why, measured: r.e && r.e.measured, controls: r.e && r.e.controls, costSide: r.e && r.e.costSide, stagesNotRun: r.e && r.e.stagesNotRun, menuSize: r.e && r.e.menuSize }))) +
  '\n\nCOMPUTE PLAN INPUT (admitted candidates with their GPU and build hours): ' + JSON.stringify(computePlan) +
  '\n\nWrite at most 800 words, plain sentences, these sections and no others:\n' +
  '0. Coverage: one or two sentences: the ceiling of the current system class, the unreachable class if any, and which candidates open it.\n' +
  '1. Decision: one paragraph. If there are instrument candidates: a table (candidate | what changes | calibrated effect in units | control arm | seeds | reads needed) and the order to spend reads in, within the reads left. If there are none, say so in the first sentence.\n' +
  '2. What each read showed: one or two lines per enabled candidate, with its numbers, the cost side and the controls.\n' +
  '3. Premise only: each item with the missing frame and the cheapest way to supply it.\n' +
  '4. The instrument to build next: the single population or frame that would make the most valuable filed item decidable, what it would decide, and its price. This section is the main output when section 1 is empty.\n' +
  '5. Closed and dropped: one line each, with the reason code gave. Host chores (variants) in one line.\n' +
  '6. Compute plan: what trains or runs next on the GPU, in order, with hours, starting today; a candidate that opens the coverage gap goes first; say plainly if the plan leaves the GPU idle.\n' +
  'Numbers only: no narrative of how the run went. Do not write plans of many iterations, do not restate the record, do not estimate a ceiling below what a stronger system has shown on a clean judge, do not treat a public-board number of a shared notebook as a target, and do not recommend choosing final submissions on differences under ' + RESOLVE_UNITS + ' unit(s) or on a public board.',
  { label: 'chairman', phase: 'Brief' })

// ---- Phase 7: Ledger ----------------------------------------------------------------------------------------------------
phase('Ledger')
const popsOut = POPS.map((p) => Object.assign({}, p))
const runRows = gateLog.map((g) => {
  const r = byId(g.id); const c = confirmed.find((x) => x.id === g.id)
  return { id: g.id, name: g.name, family: g.family, leverClass: g.leverClass, gate: g.status, enable: r ? r.k.verdict : '', confirm: c ? c.status : '', calibratedCentre: g.calibrated ? Number(g.calibrated.centre.toFixed(4)) : null, outcomeOnInstrument: '' }
})
if (populationsPath) {
  await agent('Write the following JSON, exactly as given and nothing else, to the file ' + populationsPath + ' (overwrite it). Then reply with the single word DONE.\n\n' + JSON.stringify(popsOut, null, 1), { label: 'write populations', phase: 'Ledger', model: CHEAP, effort: 'low' })
}
if (ledgerPath) await agent('Append to the file ' + ledgerPath + ' a section headed "## ' + str(A.today) + ': research-council-v12 run" with: one line stating the decision (' + decision + '), then a table with the columns id | name | family | lever class | gate | enable | confirm | calibrated centre | outcome on the instrument (leave the last column empty: it is filled later by mode outcomes). Rows: ' + JSON.stringify(runRows) + '\nDo not change anything else in the file and add no commentary. Reply DONE.', { label: 'scribe', phase: 'Ledger', model: CHEAP, effort: 'low' })

return { decision, coverage: { reachable: REACHABLE, gap: COVERAGE_GAP }, computePlan, boardCandidates, filed, gateLog, enabled: enabled.map((r) => ({ id: r.id, name: r.name, family: r.family, population: r.population, verdict: r.k.verdict, why: r.k.why, read: r.e })), confirmed, populations: popsOut, facts, frames, brief, slotsNeeded }
