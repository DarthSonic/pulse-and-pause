import { describe, expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

import {
  appUsageOf,
  scheduledTaskOf,
  cacheReadRatio,
  cacheTone,
  contextShare,
  contextTone,
  gaugeSign,
  mergeUsage,
  resetMinute,
  ringSvg,
  usageCounts,
  usageGroups,
  usageModeOf,
  usageTone,
  cacheWriteRatio,
  chunkSummary,
  compactionChange,
  compactionLines,
  hitRate,
  isWarmRead,
  keepWarmBalance,
  missedKeepWarm,
  savingText,
  keepWarmHoursOf,
  keepWarmSpanText,
  keepWarmStep,
  lastResponseFromTranscript,
  lifetimeFromResume,
  median,
  pauseSigns,
  refreshCost,
  remainingMinutes,
  remainingShare,
  resetClock,
  thresholdPercent,
  ttlFromTranscript,
  turnsToCompact,
  usageStopping,
  usageToShow,
  withGrowth,
  answeredOver,
  fillOfCount,
} from '../hooks/logic'
import { agentLabel, agentStateOf, runRows } from '../hooks/pause'

// The context forecast (0.10.0): the median growth of the last five turns, from three turns on.
describe('the context forecast', () => {
  test('the median moves little for one large turn; a shrinking turn adds nothing; five are kept', async () => {
    expect(median([10, 90, 12])).toBe(12)
    expect(median([10, 20])).toBe(15)
    expect(median([])).toBeNull()
    expect(withGrowth([1, 2], -5000)).toEqual([1, 2])
    expect(withGrowth([1, 2, 3, 4, 5], 6)).toEqual([2, 3, 4, 5, 6])
  })

  test('turns until the threshold: none before three turns, at least one', async () => {
    expect(turnsToCompact(130_000, 160_000, [10_000, 10_000])).toBeNull()
    expect(turnsToCompact(130_000, 160_000, [10_000, 10_000, 10_000])).toBe(3)
    // One file read of 60.000 tokens hardly moves it.
    expect(turnsToCompact(130_000, 160_000, [10_000, 60_000, 10_000])).toBe(3)
    expect(turnsToCompact(158_000, 160_000, [10_000, 10_000, 10_000])).toBe(1)
    expect(turnsToCompact(170_000, 160_000, [10_000, 10_000, 10_000])).toBe(1)
    expect(turnsToCompact(null, 160_000, [10_000, 10_000, 10_000])).toBeNull()
  })
})

// The context from one count (1.2.1): a request's, or Claude Code's after a compaction.
describe('the context from a count', () => {
  test('a request counts uncached, written and read tokens; against the compaction window, else the last one', async () => {
    expect(answeredOver({ input_tokens: 2, cache_read_input_tokens: 54_322, cache_creation_input_tokens: 210_476 })).toBe(264_800)
    expect(fillOfCount(264_800, { window: 1_000_000 }, 700_000)).toEqual({ percent: 38, tokens: 264_800, window: 700_000 })
    // No compaction window known: the window measured last.
    expect(fillOfCount(250_000, { window: 1_000_000 }, null)).toEqual({ percent: 25, tokens: 250_000, window: 1_000_000 })
    // Nothing measured yet: the count, no percentage.
    expect(fillOfCount(250_000, null, null)).toEqual({ percent: null, tokens: 250_000, window: 0 })
    // A compaction that gave no count after it: nothing known.
    expect(fillOfCount(null, { window: 700_000 }, 700_000)).toEqual({ percent: null, tokens: null, window: 700_000 })
  })
})

// The status row after a compaction (1.0.0): the change in whole percent, none without both counts.
describe('the last compaction', () => {
  test('the change in percent of what the context held before; none where a count is missing or the first is none', async () => {
    expect(compactionChange(150_000, 30_000)).toBe(-80)
    expect(compactionChange(367_412, 41_230)).toBe(-89)
    expect(compactionChange(100_000, 104_000)).toBe(4)
    expect(compactionChange(100_000, 100_000)).toBe(0)
    expect(compactionChange(null, 30_000)).toBeNull()
    expect(compactionChange(150_000, null)).toBeNull()
    expect(compactionChange(0, 30_000)).toBeNull()
    expect(compactionChange(Number.NaN, 30_000)).toBeNull()
  })
})

// The run rows (1.0.0): up to three runs, one row each, and a row that counts the rest.
describe('the run rows', () => {
  const words = { since: (m: number) => (m < 1 ? 'seit < 1 min' : `seit ${m} min`), queued: 'eingereiht', waiting: 'wartet', more: (n: number) => `+${n} weitere` }
  const T = 1_000_000
  test('each run with its state; a bar where its words carry an estimate; the rest counted in a row of its own', async () => {
    const rows = runRows(
      [
        { label: 'Explore: API-Aufrufe finden', startedAt: T - 3 * 60_000, state: 'running', canTakeEstimate: false },
        { label: 'Testsuite (ca. 10 min)', startedAt: T - 6 * 60_000, state: 'running', canTakeEstimate: true },
        { label: 'Code-Review', startedAt: T, state: 'waiting', canTakeEstimate: false },
        { label: 'Plan', startedAt: T, state: 'queued', canTakeEstimate: false },
        { label: 'Build', startedAt: T, state: 'running', canTakeEstimate: true },
      ],
      T,
      words,
    )
    expect(rows.map(row => row.text)).toEqual([
      '⧗ Explore: API-Aufrufe finden · seit 3 min',
      '▰▰▰▱▱ ~60 % · Testsuite (ca. 10 min)',
      '⧗ Code-Review · wartet',
      '+2 weitere',
    ])
    expect(rows.some(row => row.wantsEstimate)).toBe(false)
  })

  test('a command without an estimate wants one; a subagent never; three runs need no count', async () => {
    const rows = runRows(
      [
        { label: 'Explore: Suche', startedAt: T, state: 'running', canTakeEstimate: false },
        { label: 'npm test', startedAt: T, state: 'running', canTakeEstimate: true },
        { label: 'Plan', startedAt: T, state: 'queued', canTakeEstimate: false },
      ],
      T,
      words,
    )
    expect(rows.map(row => [row.text, row.wantsEstimate])).toEqual([
      ['⧗ Explore: Suche · seit < 1 min', false],
      ['⧗ npm test · seit < 1 min', true],
      ['⋯ Plan · eingereiht', false],
    ])
    expect(runRows([], T, words)).toEqual([])
  })

  test('a subagent is named by its type where the call gives one of its own; its state by $.agent.list()', async () => {
    expect(agentLabel(' API-Aufrufe finden ', 'Explore')).toBe('Explore: API-Aufrufe finden')
    expect(agentLabel('Review', 'general-purpose')).toBe('Review')
    expect(agentLabel('Review', undefined)).toBe('Review')
    expect(agentStateOf('running')).toEqual({ isEnded: false, state: 'running' })
    expect(agentStateOf('pending')).toEqual({ isEnded: false, state: 'queued' })
    expect(agentStateOf('waiting')).toEqual({ isEnded: false, state: 'waiting' })
    expect(agentStateOf('idle')).toEqual({ isEnded: false, state: 'waiting' })
    expect(agentStateOf('something new')).toEqual({ isEnded: false, state: 'running' })
    expect(agentStateOf('completed')).toEqual({ isEnded: true, isDone: true })
    expect(agentStateOf('failed')).toEqual({ isEnded: true, isDone: false })
    expect(agentStateOf('killed')).toEqual({ isEnded: true, isDone: false })
  })
})

// Keep-warm's balance (0.10.0): in input tokens' worth, at each model's cache read price.
describe('keep-warm’s balance', () => {
  test('a cache read costs a tenth of the input, on Opus 5.5 a twentieth, on Fable and Mythos 5.1 a fortieth', async () => {
    expect(cacheReadRatio('claude-sonnet-5-5')).toBe(0.1)
    expect(cacheReadRatio('claude-opus-5-5[1m]')).toBe(0.05)
    expect(cacheReadRatio('claude-fable-5-1')).toBe(0.025)
    expect(cacheReadRatio('claude-mythos-5-1')).toBe(0.025)
    expect(cacheReadRatio('claude-unknown-9')).toBe(0.1)
    expect(cacheReadRatio(null)).toBe(0.1)
    expect(cacheWriteRatio(5)).toBe(1.25)
    expect(cacheWriteRatio(60)).toBe(2)
  })

  test('a refresh costs its read, its fresh input and its answer; the balance sets the refreshes against the rebuild', async () => {
    const warm = { input_tokens: 30, output_tokens: 2, cache_read_input_tokens: 150_000, cache_creation_input_tokens: 0 }
    expect(refreshCost(warm, 0.05, 2)).toBe(7_540)
    // Three refreshes on Opus 5.5 and the hour's cache, then a request reads 150.000 tokens from the cache.
    const balance = keepWarmBalance({ spent: 3 * 7_540, readSize: 150_000, readRatio: 0.05, writeRatio: 2 })
    expect(balance?.rebuild).toBe(300_000)
    expect(Math.round((balance?.savedShare ?? 0) * 100)).toBe(90)
    // Many refreshes for a small cache cost more than its rebuild: below 0.
    expect((keepWarmBalance({ spent: 400_000, readSize: 150_000, readRatio: 0.1, writeRatio: 2 })?.savedShare ?? 0) < 0).toBe(true)
    // A request that read nothing from the cache spared nothing.
    expect(keepWarmBalance({ spent: 10, readSize: 0, readRatio: 0.1, writeRatio: 2 })).toBeNull()
    // As the band says it (0.10.1): whole percent, the tokens' worth to the hundred.
    expect(savingText({ saved: 269_880, savedShare: 0.8996 })).toEqual({ percent: 90, amount: 269_900 })
  })

  test('what keep-warm would have saved: the refreshes over the gap against the rebuild, within its idle span', async () => {
    const opus = { cachedSize: 150_000, readRatio: 0.05, writeRatio: 2, hours: 8 }
    // 182 minutes on the hour's cache: refreshes at 55, 110 and 165 minutes keep it warm till 225.
    // 3 × (150.000 × 0,05 + 40) = 22.620, the read 7.500, against 300.000.
    const hourly = missedKeepWarm({ ...opus, gapMs: 182 * 60_000, ttlMinutes: 60 })
    expect(hourly?.refreshes).toBe(3)
    expect(hourly?.saved).toBe(269_880)
    // Within the lifetime the cache was still warm: nothing to miss.
    expect(missedKeepWarm({ ...opus, gapMs: 59 * 60_000, ttlMinutes: 60 })).toBeNull()
    // Past the idle span keep-warm would have ended first.
    expect(missedKeepWarm({ ...opus, gapMs: 9 * 60 * 60_000, ttlMinutes: 60 })).toBeNull()
    // The five-minute cache: refreshes every 4 minutes, at 4, 8, 12 and 16, for a gap of 20.
    expect(missedKeepWarm({ ...opus, gapMs: 20 * 60_000, ttlMinutes: 5, writeRatio: 1.25 })?.refreshes).toBe(4)
    // Nothing written again, nothing missed.
    expect(missedKeepWarm({ ...opus, cachedSize: 0, gapMs: 182 * 60_000, ttlMinutes: 60 })).toBeNull()
  })
})

// The usage windows (0.10.0; the limits row and the app's windows 1.1.0): green, yellow from 80 %, red from 95 %;
// keep-warm stops from 90 % of a window that counts for the session.
describe('the usage windows', () => {
  // What the desktop app's server answered get_usage with on 2026-12-15, cut to what the mod reads.
  const APP_ANSWER = JSON.stringify({
    plan: {
      status: 'ok',
      plan: 'Max',
      windows: [
        { label: '5-hour limit', percentUsed: 67, resetsAt: '2026-12-15T13:00:00.669Z', resetsIn: '26m' },
        { label: 'Weekly · all models', percentUsed: 50, resetsAt: '2026-12-19T20:00:00.669Z', resetsIn: '4d 7h' },
        { label: 'Weekly · Fable', percentUsed: 23, resetsAt: '2026-12-19T20:00:00.669Z', resetsIn: '4d 7h' },
      ],
      extraUsage: { enabled: false, currency: 'USD' },
    },
    context: {},
  })

  test('the app’s answer gives the five hours, the week and a model’s week; anything else gives nothing', async () => {
    expect(appUsageOf(APP_ANSWER)).toEqual([
      { kind: 'five_hour', percentUsed: 67, resetsAt: '2026-12-15T13:00:00.669Z' },
      { kind: 'seven_day', percentUsed: 50, resetsAt: '2026-12-19T20:00:00.669Z' },
      { kind: 'model', label: 'Fable', percentUsed: 23, resetsAt: '2026-12-19T20:00:00.669Z' },
    ])
    // A window the mod does not know keeps the app's words.
    const odd = JSON.stringify({ plan: { status: 'ok', windows: [{ label: 'Monthly cap', percentUsed: 5 }, { label: 'Weekly · Opus', percentUsed: 1 }] } })
    expect(appUsageOf(odd)).toEqual([
      { kind: 'other', label: 'Monthly cap', percentUsed: 5 },
      { kind: 'model', label: 'Opus', percentUsed: 1 },
    ])
    expect(appUsageOf(JSON.stringify({ plan: { status: 'not_applicable' } }))).toBeNull()
    expect(appUsageOf(JSON.stringify({ plan: { status: 'unavailable', windows: [] } }))).toBeNull()
    expect(appUsageOf('not json')).toBeNull()
    expect(appUsageOf('null')).toBeNull()
    expect(appUsageOf(JSON.stringify({ plan: { status: 'ok', windows: [{ label: 'x' }, null, { percentUsed: 3 }] } }))).toEqual([])
  })

  // What the desktop app's server answered get_session with on 2026-12-17, cut to a few fields: a run of a scheduled
  // task, and an ordinary session (1.2.0).
  test('get_session tells a run of a scheduled task from an ordinary session; anything else tells nothing', async () => {
    const run = { sessionId: 'local_1111', title: 'Morning research', isRemote: false, scheduledTaskId: 'morning-research', effort: 'xhigh' }
    const ordinary = { sessionId: 'local_2222', title: 'Fix the tests', isRemote: false, effort: 'xhigh', permissionMode: 'auto' }
    expect(scheduledTaskOf(JSON.stringify(run))).toBe(true)
    expect(scheduledTaskOf(JSON.stringify(ordinary))).toBe(false)
    expect(scheduledTaskOf(JSON.stringify({ ...ordinary, scheduledTaskId: ' ' }))).toBe(false)
    expect(scheduledTaskOf(JSON.stringify({ ...ordinary, scheduledTaskId: null }))).toBe(false)
    // No session record: an error's words, another tool's answer, no JSON.
    expect(scheduledTaskOf(JSON.stringify({ error: 'unknown session' }))).toBeNull()
    expect(scheduledTaskOf(APP_ANSWER)).toBeNull()
    expect(scheduledTaskOf('Session not found')).toBeNull()
    expect(scheduledTaskOf('null')).toBeNull()
  })

  test('all of them by default, the five hours first; warn from 80 % on; off none; the colours by threshold', async () => {
    const windows = [
      { kind: 'model', label: 'Fable', percentUsed: 23 },
      { kind: 'seven_day', percentUsed: 81 },
      { kind: 'spend_limit', percentUsed: 40 },
      { kind: 'five_hour', percentUsed: 96.5 },
    ]
    expect(usageToShow(windows).map(({ reading, tone }) => [reading.kind, tone])).toEqual([
      ['five_hour', 'error'],
      ['seven_day', 'warning'],
      ['model', 'success'],
      ['spend_limit', 'success'],
    ])
    expect(usageToShow(windows, 'warn').map(({ reading }) => reading.kind)).toEqual(['five_hour', 'seven_day'])
    expect(usageToShow(windows, 'off')).toEqual([])
    expect(usageToShow([{ kind: 'five_hour', percentUsed: 79.9 }], 'warn')).toEqual([])
    expect([usageTone(0), usageTone(79.9), usageTone(80), usageTone(94.9), usageTone(95)]).toEqual([
      'success',
      'success',
      'warning',
      'warning',
      'error',
    ])
    expect([usageModeOf(undefined), usageModeOf('warn'), usageModeOf('off'), usageModeOf('loud')]).toEqual(['always', 'warn', 'off', 'always'])
  })

  test('keep-warm stops from 90 % of a window that counts: a model’s week only where the session runs that model', async () => {
    const windows = [
      { kind: 'seven_day', percentUsed: 81 },
      { kind: 'five_hour', percentUsed: 96.5 },
      { kind: 'spend_limit', percentUsed: 40 },
    ]
    expect(usageStopping(windows)?.kind).toBe('five_hour')
    expect(usageStopping([{ kind: 'five_hour', percentUsed: 89 }])).toBeNull()
    expect(usageStopping([{ kind: 'seven_day', percentUsed: 90 }])?.kind).toBe('seven_day')
    const fable = { kind: 'model', label: 'Fable', percentUsed: 93 }
    expect(usageStopping([fable], 'claude-fable-5-2')?.label).toBe('Fable')
    expect(usageStopping([fable], 'claude-opus-5-5')).toBeNull()
    expect(usageStopping([fable], null)).toBeNull()
    expect(usageCounts({ kind: 'five_hour', percentUsed: 1 }, null)).toBe(true)
    expect(usageCounts({ kind: 'model', percentUsed: 1 }, 'claude-fable-5-2')).toBe(false)
  })

  test('the same reset compares by its minute; the app’s five hours and week take Claude Code’s fuller reading', async () => {
    // The app's milliseconds change from one answer to the next; Claude Code names none (2026-12-15).
    expect(resetMinute('2026-12-19T20:00:00.669Z')).toBe(resetMinute('2026-12-19T20:00:00.113Z'))
    expect(resetMinute('2026-12-19T20:00:00.000Z')).toBe(resetMinute('2026-12-19T20:00:00.669Z'))
    expect(resetMinute(undefined)).toBeNull()
    expect(resetMinute('soon')).toBeNull()
    const app = [
      { kind: 'five_hour', percentUsed: 67, resetsAt: '2026-12-15T13:00:00.669Z' },
      { kind: 'seven_day', percentUsed: 50, resetsAt: '2026-12-19T20:00:00.669Z' },
      { kind: 'model', label: 'Fable', percentUsed: 23, resetsAt: '2026-12-19T20:00:00.669Z' },
    ]
    const merged = mergeUsage(app, [
      { kind: 'five_hour', percentUsed: 70.4, resetsAt: '2026-12-15T13:00:00.000Z' },
      { kind: 'seven_day', percentUsed: 40, resetsAt: '2026-12-19T20:00:00.000Z' },
    ])
    expect(merged.map(w => w.percentUsed)).toEqual([70.4, 50, 23])
    // A reading of a window gone by (another reset) counts for nothing.
    expect(mergeUsage(app, [{ kind: 'five_hour', percentUsed: 99, resetsAt: '2026-12-15T08:00:00.000Z' }])[0]?.percentUsed).toBe(67)
  })

  test('windows that start over at the same minute name it once, after the last of them', async () => {
    const now = new Date(2026, 11, 15, 12, 30).getTime()
    const saturday = new Date(2026, 11, 19, 21, 0).toISOString()
    const shown = usageToShow([
      { kind: 'five_hour', percentUsed: 67, resetsAt: new Date(2026, 11, 15, 14, 0).toISOString() },
      { kind: 'seven_day', percentUsed: 50, resetsAt: saturday },
      { kind: 'model', label: 'Fable', percentUsed: 23, resetsAt: saturday },
    ])
    expect(usageGroups(shown, now, 'de').map(({ reading, reset, sharedBy }) => [reading.kind, reset, sharedBy])).toEqual([
      ['five_hour', '14:00', 1],
      ['seven_day', null, 0],
      ['model', 'Sa 21:00', 2],
    ])
    expect(usageGroups(usageToShow([{ kind: 'five_hour', percentUsed: 1 }]), now, 'de')[0]?.reset).toBeNull()
  })

  test('the reset as a clock time, with the weekday where it is not today', async () => {
    const now = new Date(2026, 10, 9, 12, 30).getTime()
    expect(resetClock(new Date(2026, 10, 9, 15, 0).toISOString(), now, 'de')).toBe('15:00')
    expect(resetClock(new Date(2026, 10, 16, 9, 5).toISOString(), now, 'de')).toBe('Mo 09:05')
    expect(resetClock(new Date(2026, 10, 16, 9, 5).toISOString(), now, 'en')).toBe('Mon 09:05')
    expect(resetClock(undefined, now, 'de')).toBeNull()
    expect(resetClock('not a time', now, 'de')).toBeNull()
  })
})

const BAND = {
  plugin: 'pulse-and-pause',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 160, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const

describe('the cache countdown', () => {
  test('runs empty over the lifetime, green then yellow then red', async () => {
    const start = 1_000_000
    expect(remainingShare(start, 60, start)).toBe(1)
    expect(remainingShare(start, 60, start + 30 * 60_000)).toBe(0.5)
    expect(remainingShare(start, 5, start + 10 * 60_000)).toBe(0)
    expect(remainingShare(null, 60, start)).toBeNull()
    expect(remainingMinutes(start, 60, start + 59 * 60_000 + 1)).toBe(1)
    expect(remainingMinutes(start, 60, start + 60 * 60_000)).toBe(0)
    expect(cacheTone(0.61)).toBe('success')
    expect(cacheTone(0.6)).toBe('warning')
    expect(cacheTone(0.21)).toBe('warning')
    expect(cacheTone(0.2)).toBe('error')
  })

  // The gauges (1.1.0) took the place of the bar over the band's width.
  test('a terminal’s gauge is a circle in quarters; the cache’s stays lit while any of it is left', async () => {
    expect([0, 0.1, 0.25, 0.5, 0.6, 0.76, 0.9, 1].map(share => gaugeSign(share))).toEqual(['○', '○', '◔', '◑', '◑', '◕', '◕', '●'])
    expect(gaugeSign(null)).toBe('○')
    expect(gaugeSign(1.4)).toBe('●')
    expect([0, 0.01, 0.25, 0.26, 0.99].map(share => gaugeSign(share, true))).toEqual(['○', '◔', '◔', '◑', '●'])
    // One code point each, none an emoji (Cascadia carries all five). ○ ● ◑ are of ambiguous East Asian width: a
    // terminal set to draw those wide (a CJK locale) would take two columns.
    for (const sign of ['○', '◔', '◑', '◕', '●']) expect([...sign].length).toBe(1)
  })

  test('the picture’s gauge is a ring, lit clockwise from the top in its colour', async () => {
    const half = ringSvg(0.5, 'warning')
    expect(half).toContain('width="16" height="16" viewBox="0 0 16 16"')
    expect(half).toContain('stroke="#808080" stroke-opacity="0.25"')
    expect(half).toContain('stroke="#f5a524" stroke-dasharray="18.85 37.70"')
    expect(half).toContain('transform="rotate(-90 8 8)"')
    expect(ringSvg(0.9, 'success')).toContain('stroke="#30a46c"')
    expect(ringSvg(1, 'error')).toContain('<circle cx="8" cy="8" r="6" fill="none" stroke-width="3" stroke="#e5484d"/>')
    // Nothing lit: the grey track alone.
    for (const svg of [ringSvg(0, 'error'), ringSvg(null, null), ringSvg(0.5, null)]) expect(svg.match(/<circle/g)?.length).toBe(1)
  })
})

describe('keep-warm', () => {
  const MIN = 60_000
  const at = (minutes: number, over: Partial<Parameters<typeof keepWarmStep>[0]> = {}) =>
    keepWarmStep({ cacheUsedAt: 0, activeAt: 0, ttlMinutes: 60, isWorking: false, now: minutes * MIN, ...over })

  test('refreshes the hour cache five minutes before it lapses, the five-minute one a minute before', async () => {
    expect(at(54)).toBe('wait')
    expect(at(55)).toBe('refresh')
    expect(at(60)).toBe('lapsed')
    expect(at(3.9, { ttlMinutes: 5 })).toBe('wait')
    expect(at(4, { ttlMinutes: 5 })).toBe('refresh')
    expect(at(5, { ttlMinutes: 5 })).toBe('lapsed')
    expect(at(55, { cacheUsedAt: null })).toBe('wait')
    expect(at(55, { ttlMinutes: null })).toBe('wait')
  })

  test('an idle session is kept warm 8 hours (hour cache) or 45 minutes (five-minute cache), Claude at work always', async () => {
    expect(at(7 * 60 + 55, { cacheUsedAt: 7 * 60 * MIN })).toBe('refresh')
    expect(at(8 * 60 + 55, { cacheUsedAt: 8 * 60 * MIN })).toBe('ended')
    expect(at(8 * 60 + 55, { cacheUsedAt: 8 * 60 * MIN, isWorking: true })).toBe('refresh')
    expect(at(8 * 60 + 55, { cacheUsedAt: 8 * 60 * MIN, activeAt: 60 * MIN })).toBe('refresh')
    expect(at(44, { ttlMinutes: 5, cacheUsedAt: 40 * MIN })).toBe('refresh')
    expect(at(48, { ttlMinutes: 5, cacheUsedAt: 44 * MIN })).toBe('ended')
    expect(keepWarmSpanText(60)).toBe('8 h')
    expect(keepWarmSpanText(5)).toBe('45 m')
    // The option keepWarmHours (0.10.0): whole hours from 1 to 18, the hour's cache only.
    expect(keepWarmSpanText(60, 16)).toBe('16 h')
    expect(keepWarmSpanText(5, 16)).toBe('45 m')
    expect(at(8 * 60 + 55, { cacheUsedAt: 8 * 60 * MIN, hours: 16 })).toBe('refresh')
    expect(keepWarmHoursOf(undefined)).toBe(8)
    expect(keepWarmHoursOf(16)).toBe(16)
    expect(keepWarmHoursOf('12')).toBe(12)
    expect(keepWarmHoursOf(30)).toBe(18)
    expect(keepWarmHoursOf(0)).toBe(1)
    expect(keepWarmHoursOf('many')).toBe(8)
  })

  test('a refresh counts as warm when nearly all of its input came from the cache', async () => {
    expect(isWarmRead({ input_tokens: 30, cache_read_input_tokens: 150_000, cache_creation_input_tokens: 0 })).toBe(true)
    expect(isWarmRead({ input_tokens: 140_000, cache_read_input_tokens: 10_000, cache_creation_input_tokens: 0 })).toBe(false)
    expect(isWarmRead({ input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 })).toBe(false)
  })
})

describe('the session readings', () => {
  test('hit rate is the cached share of all input tokens', async () => {
    const rate = hitRate({ input_tokens: 2, cache_read_input_tokens: 332_339, cache_creation_input_tokens: 1_624 }) ?? 0
    expect(Math.abs(rate - 0.9951) < 0.0001).toBe(true)
    expect(hitRate({ input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 })).toBeNull()
  })

  test('the context gauge fills against the auto-compact threshold, coloured where the weather turned', async () => {
    expect(contextShare(41.5, 83)).toBe(0.5)
    expect(contextShare(90, 83)).toBe(1)
    expect(contextShare(null, 83)).toBeNull()
    expect([contextTone(0.5), contextTone(0.51), contextTone(0.8), contextTone(0.81)]).toEqual(['success', 'warning', 'warning', 'error'])
    // One code point each, none an emoji: every terminal draws them one column wide.
    for (const sign of ['❚', '►']) expect([...sign].length).toBe(1)
    expect(pauseSigns(true)).toEqual({ requested: '❚❚' })
    expect(pauseSigns(false)).toEqual({ requested: '⏳' })
  })

  test('a resumed session tells the lifetime only when its last response is 5 to 60 minutes old', async () => {
    expect(lifetimeFromResume(1200, false)).toBe(60)
    expect(lifetimeFromResume(1200, true)).toBe(5)
    expect(lifetimeFromResume(200, false)).toBeNull()
    expect(lifetimeFromResume(4000, true)).toBeNull()
    expect(lifetimeFromResume(1200, undefined)).toBeNull()
    expect(lifetimeFromResume(undefined, false)).toBeNull()
    expect(thresholdPercent(830_000, 1_000_000)).toBe(83)
    expect(thresholdPercent(undefined, 1_000_000)).toBeNull()
  })

  test('the lifetime is read off the last cache write that wrote anything', async () => {
    const oneHour = '{"type":"assistant","timestamp":"2026-10-12T08:00:00.000Z","message":{"usage":{"cache_creation":{"ephemeral_5m_input_tokens":0,"ephemeral_1h_input_tokens":1624}}}}'
    const readOnly = '{"type":"assistant","timestamp":"2026-10-12T08:05:00.000Z","message":{"usage":{"cache_creation":{"ephemeral_5m_input_tokens":0,"ephemeral_1h_input_tokens":0}}}}'
    const fiveMinutes = '{"type":"assistant","message":{"usage":{"cache_creation":{"ephemeral_1h_input_tokens":0,"ephemeral_5m_input_tokens":900}}}}'
    expect(ttlFromTranscript(`${oneHour}\n${readOnly}\n`)).toBe(60)
    expect(ttlFromTranscript(`${oneHour}\n${fiveMinutes}\n`)).toBe(5)
    expect(ttlFromTranscript('{"type":"user"}')).toBeNull()
    expect(lastResponseFromTranscript(`${oneHour}\n${readOnly}\n{"type":"user"}`)).toBe(Date.parse('2026-10-12T08:05:00.000Z'))
    // A line cut short is passed over.
    expect(ttlFromTranscript(`${oneHour}\n${fiveMinutes.slice(0, -4)}`)).toBe(60)
  })

  // Measured 2026-12-23: a response with a call of the advisor, in a session with an hour.
  test('the five-minute write after a call of the advisor does not count, whether or not the response wrote more', async () => {
    const split = (five: number, hour: number) => ({ ephemeral_5m_input_tokens: five, ephemeral_1h_input_tokens: hour })
    const response = (own: object, ...iterations: object[]) =>
      JSON.stringify({ type: 'assistant', message: { usage: { cache_creation: own, iterations: iterations.map(cache_creation => ({ cache_creation })) } } })
    const before = response(split(0, 900), split(0, 900))
    expect(ttlFromTranscript(`${before}\n${response(split(0, 337), split(0, 337), split(0, 0), split(1703, 0))}\n`)).toBe(60)
    expect(ttlFromTranscript(`${before}\n${response(split(0, 0), split(0, 0), split(0, 0), split(1703, 0))}\n`)).toBe(60)
    // A session that does run on five minutes.
    expect(ttlFromTranscript(`${response(split(592, 0), split(592, 0), split(0, 0), split(1034, 0))}\n`)).toBe(5)
  })
})

describe('the summary in the chat', () => {
  test('long summaries are cut at paragraphs, nothing is lost', async () => {
    const paragraphs = Array.from({ length: 12 }, (_, i) => `Absatz ${i + 1}. ` + 'x'.repeat(400))
    const chunks = chunkSummary(paragraphs.join('\n\n'), 1800)
    expect(chunks.length).toBeGreaterThan(1)
    for (const chunk of chunks) expect(chunk.length).toBeLessThanOrEqual(1800)
    expect(chunks.join('\n\n')).toBe(paragraphs.join('\n\n'))
  })

  test('one overlong paragraph is cut at sentences', async () => {
    const sentence = 'Das ist ein Satz mit etwas Inhalt. '
    const text = sentence.repeat(120).trim()
    const chunks = chunkSummary(text, 500)
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(500)
      expect(chunk.endsWith('.')).toBe(true)
    }
    expect(chunks.join(' ').replace(/\s+/g, ' ')).toBe(text.replace(/\s+/g, ' '))
  })

  // The engine's test kit hands a compaction no transcript, so the lines are tested on the function the hook logs.
  test('a compaction gives the token line, then the summary Claude goes on with', async () => {
    const summary = 'This session is being continued from a previous conversation.\n\nErster Absatz.'
    const lines = compactionLines(
      [
        { role: 'assistant', text: 'nicht die Zusammenfassung' },
        { role: 'user', text: summary },
      ],
      412_300,
      38_900,
      'de',
    )
    expect(lines[0]).toContain('412.300 → 38.900 Tokens')
    expect(lines.slice(1).join('\n\n')).toBe(summary)

    const text = Array.from({ length: 9 }, () => 'y'.repeat(500)).join('\n\n')
    const long = compactionLines([{ role: 'user', text }], undefined, 9, 'de')
    expect(long[0]).toContain('? → 9 Tokens')
    expect(long[1]?.startsWith('(1/3) ')).toBe(true)
    expect(compactionLines([], 1, 2, 'de')[1]).toBe('(keine Zusammenfassung im Ergebnis)')

    const english = compactionLines([{ role: 'user', text: summary }], 412_300, 38_900, 'en')
    expect(english[0]).toContain('412,300 → 38,900 tokens · the summary Claude carries on with:')
    expect(compactionLines([], 1, 2, 'en')[1]).toBe('(no summary in the result)')
  })
})

// Nothing of another mod beneath the band: the engine's own drawing.
const nothingBeneath = (on: On) => on('ui.render', { component: 'AbovePrompt' }, () => ({ type: 'engine', ref: 0 }))

describe('the band', () => {
  test('draws the cache, the weather and the context, and folds up on every surface', async ($, on) => {
    mock.store(on)
    nothingBeneath(on)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ ...BAND, surface })
      expect(await ui.find({ type: 'Text', text: /Cache/ })).toBeDefined()
      // Short in a terminal, spelled out in the desktop app (0.10.0); the language follows the machine here.
      const context =
        surface === 'terminal' ? /^Ctx – \/ 83 %\*$/ : /^(Kontext – · Auto-Compact bei ca\. 83 %|Context – · auto-compact at about 83 %)$/
      expect(await ui.find({ type: 'Text', text: context })).toBeDefined()
      expect(await ui.find({ type: 'Text', text: /Hits|Max/ })).toBeUndefined()
      expect(await ui.find({ key: 'pause' })).toBeDefined()
      expect(await ui.find({ key: 'compact' })).toBeDefined()
      expect(await ui.find({ key: 'keep-warm' })).toBeDefined()
      // Nothing folds any more (0.8.0).
      expect(await ui.find({ key: 'toggle' })).toBeUndefined()
      await ui.unmount()
    }
  })

  test('a terminal gets narrow signs without emoji, the desktop app its emoji', async ($, on) => {
    mock.store(on)
    nothingBeneath(on)
    const terminal = await $.ui.mount({ ...BAND, surface: 'terminal' })
    expect((await terminal.find({ key: 'pause' }))?.props.label).toBe('Pause')
    // Nothing known yet: the gauges of cache and context stand dim and empty (1.1.0).
    const gauges = await terminal.findAll({ type: 'Text', text: /^○$/ })
    expect(gauges).toHaveLength(2)
    for (const gauge of gauges) expect(gauge.props.dimColor).toBe(true)
    expect(await terminal.find({ type: 'Text', text: /️|[☀🌧⛈⏸⏳▶☼≋↯]/u })).toBeUndefined()
    expect((await terminal.findAll({ type: 'Box' })).filter(box => box.props.marginTop !== undefined)).toHaveLength(0)
    await terminal.unmount()

    const desktop = await $.ui.mount({ ...BAND, surface: 'desktop' })
    // In the desktop app each button is a one-colour icon with its word (0.10.0), in a row of its own over the
    // readings, on the left, a spacing step between the rows (2026-11-09); a terminal keeps one row.
    expect((await desktop.find({ key: 'pause' }))?.props.label).toBe('⏸︎ Pause')
    const isSpaced = (box: { props: Record<string, unknown> }) => box.props.marginTop === 'sm'
    expect((await desktop.findAll({ type: 'Box' })).filter(isSpaced)).toHaveLength(1)
    // Compact first, then Sessions, then Pause and Shutdown.
    expect((await desktop.findAll({ type: 'Button' })).map(button => button.props.key).filter(key => key !== 'keep-warm')).toEqual([
      'compact',
      'sessions',
      'pause',
      'shutdown',
    ])
    expect(await desktop.find({ key: 'hint-pause-words' })).toBeUndefined()
    // The weather's emoji gave way to the context's ring (1.1.0).
    expect(await desktop.find({ type: 'Text', text: /[☀🌧⛈]/u })).toBeUndefined()
    await desktop.unmount()
  })

  test('each value has its gauge beside it, and no bar runs over the band’s width (1.1.0)', async ($, on) => {
    mock.store(on)
    nothingBeneath(on)
    const terminal = await $.ui.mount({ ...BAND, surface: 'terminal' })
    expect(await terminal.find({ type: 'Text', text: /[━─]{8}/ })).toBeUndefined()
    expect(await terminal.find({ type: 'Svg' })).toBeUndefined()
    await terminal.unmount()

    const desktop = await $.ui.mount({ ...BAND, surface: 'desktop' })
    const rings = await desktop.findAll({ type: 'Svg' })
    expect(rings.map(ring => [ring.props.width, ring.props.height])).toEqual([
      [16, 16],
      [16, 16],
    ])
    // Each ring says in words what it shows; nothing is lit while nothing is known.
    expect(String(rings[1]?.props.alt)).toMatch(/83 %/)
    for (const ring of rings) expect(String(ring.props.source).match(/<circle/g)?.length).toBe(1)
    // No usage reported (here: no subscription): no limits row.
    expect(await desktop.find({ type: 'Text', text: /^5 h / })).toBeUndefined()
    await desktop.unmount()
  })

  test('the band of another mod beneath (a progress bar) stays visible under ours', async ($, on) => {
    mock.store(on)
    on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
      const { Box, Text, Button } = $.ui.resolve(e)
      return h(Box, {}, h(Text, {}, 'Fortschritt 3/7'), h(Button, { key: 'savvy-agents', label: '×2', onPress: () => {} })) as never
    })
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ ...BAND, surface })
      expect(await ui.find({ key: 'compact' })).toBeDefined()
      expect(await ui.find({ type: 'Text', text: /Fortschritt 3\/7/ })).toBeDefined()
      expect(await ui.find({ key: 'savvy-agents' })).toBeDefined()
      await ui.unmount()
    }
  })
})
