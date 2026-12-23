// Pure helpers of the pulse-and-pause band: no `$`, so the tests can call them directly.

import type { Lang } from './i18n'

/** The auto-compact threshold when the session does not say: 83 % of the window. */
export const FALLBACK_THRESHOLD_PERCENT = 83

/** A log line the terminal draws whole is up to 2000 characters; stay below it. */
export const LOG_CHUNK = 1800

export type CacheTone = 'success' | 'warning' | 'error'

/** What is left of the cache, as a share of its lifetime (0..1), or null before the first response. */
export function remainingShare(lastResponseAt: number | null, ttlMinutes: number | null, now: number): number | null {
  if (lastResponseAt === null || ttlMinutes === null) return null
  const ttlMs = ttlMinutes * 60_000
  return Math.max(0, Math.min(1, (lastResponseAt + ttlMs - now) / ttlMs))
}

/** Whole minutes left, rounded up, so the label reads 0 only when the cache is gone. */
export function remainingMinutes(lastResponseAt: number, ttlMinutes: number, now: number): number {
  return Math.max(0, Math.ceil((lastResponseAt + ttlMinutes * 60_000 - now) / 60_000))
}

/** Green, yellow from 60 % of the lifetime left, red from 20 %. */
export function cacheTone(share: number): CacheTone {
  if (share <= 0.2) return 'error'
  if (share <= 0.6) return 'warning'
  return 'success'
}

// ── The gauges (1.1.0) ─────────────────────────────────────────────────────────────────────────────────────────────
// Five small gauges, each beside its value: the cache's time left, the context on its way to auto-compact, and the
// usage windows. They took the place of the cache bar over the band's width, which told of the cache alone.

/** A gauge's colour: green, yellow, red; null where nothing is known yet (a grey track alone). */
export type GaugeTone = 'success' | 'warning' | 'error'

/** How big a ring is drawn in the desktop app, VS Code and the phone (CSS px). */
export const RING_SIZE = 16
const RING_RADIUS = 6
const RING_STROKE = 3

// Fixed colours: an SVG drawn as an image reads no theme. Each reads on a light and a dark background alike.
const GAUGE_COLOURS: Record<GaugeTone, string> = { success: '#30a46c', warning: '#f5a524', error: '#e5484d' }

/**
 * A ring that fills clockwise from the top for `share` (0..1): a grey track, lit in the tone's colour. Nothing is lit
 * for null or nothing; a share of 1 closes it.
 */
export function ringSvg(share: number | null, tone: GaugeTone | null): string {
  const centre = RING_SIZE / 2
  const circle = `cx="${centre}" cy="${centre}" r="${RING_RADIUS}" fill="none" stroke-width="${RING_STROKE}"`
  const lit = share === null ? 0 : Math.max(0, Math.min(1, share))
  const length = 2 * Math.PI * RING_RADIUS
  const arc =
    tone === null || lit <= 0
      ? ''
      : lit >= 0.999
        ? `<circle ${circle} stroke="${GAUGE_COLOURS[tone]}"/>`
        : `<circle ${circle} stroke="${GAUGE_COLOURS[tone]}" stroke-dasharray="${(lit * length).toFixed(2)} ${length.toFixed(2)}" ` +
          `transform="rotate(-90 ${centre} ${centre})"/>`
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${RING_SIZE}" height="${RING_SIZE}" viewBox="0 0 ${RING_SIZE} ${RING_SIZE}">` +
    `<circle ${circle} stroke="#808080" stroke-opacity="0.25"/>${arc}</svg>`
  )
}

/**
 * The gauge as a terminal draws it: a circle in quarters, ○ ◔ ◑ ◕ ●, coloured by its tone. Signs without emoji
 * presentation, which Cascadia Mono and Cascadia Code carry (checked 2026-12-15; Consolas has ○ and ● alone, the rest
 * comes from a fallback font). ○ ● ◑ are of ambiguous East Asian width: one column unless a terminal draws those wide. The
 * nearest quarter, ● only once full (a window at 90 % is no full circle); `keepsLit` rounds up instead, so the cache
 * shows ○ only once it has run out.
 */
export function gaugeSign(share: number | null, keepsLit = false): string {
  const signs = ['○', '◔', '◑', '◕', '●'] as const
  if (share === null) return signs[0]
  const clamped = Math.max(0, Math.min(1, share))
  const quarters = keepsLit ? Math.ceil(clamped * 4 - 1e-9) : Math.min(Math.round(clamped * 4), clamped >= 0.995 ? 4 : 3)
  return signs[Math.max(0, Math.min(4, quarters))] ?? signs[0]
}

/** The context's way to auto-compact (0..1): its fill against the threshold, as the weather reckons it; null unknown. */
export function contextShare(contextPercent: number | null, thresholdPercent: number): number | null {
  if (contextPercent === null || thresholdPercent <= 0) return null
  return Math.max(0, Math.min(1, contextPercent / thresholdPercent))
}

/** The context's colour, where the weather turned: green up to half the threshold, yellow up to 80 % of it, red above. */
export function contextTone(share: number): GaugeTone {
  if (share <= 0.5) return 'success'
  if (share <= 0.8) return 'warning'
  return 'error'
}

/** How long before the cache lapses keep-warm refreshes it: a minute for the five-minute cache, five for the hour's. */
export function keepWarmLeadMs(ttlMinutes: 5 | 60): number {
  return ttlMinutes === 5 ? 60_000 : 5 * 60_000
}

/** The hours keep-warm goes on for the hour's cache: the option `keepWarmHours`, 8 by default (0.10.0). */
export const DEFAULT_KEEP_WARM_HOURS = 8
/**
 * Up to here it pays: a refresh reads the cache at about a tenth of the input price, a rebuild writes it at twice, so
 * some 18 hourly refreshes cost what one rebuild does. Past that, keeping it warm costs more than building it again.
 */
export const MAX_KEEP_WARM_HOURS = 18

/** The option `keepWarmHours` as a whole number of hours from 1 to 18; anything else is the default. */
export function keepWarmHoursOf(option: unknown): number {
  const value = typeof option === 'string' ? Number(option) : option
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_KEEP_WARM_HOURS
  return Math.min(MAX_KEEP_WARM_HOURS, Math.max(1, Math.round(value)))
}

/**
 * How long keep-warm goes on in a session nobody works in (paused, or quiet after its last turn), from the last
 * request or input: `hours` for the hour's cache (option `keepWarmHours`, 8 by default), 45 minutes for the
 * five-minute one, whose refreshes come twelve times as often and pay off only up to some 50 minutes.
 */
export function keepWarmSpanMs(ttlMinutes: 5 | 60, hours: number = DEFAULT_KEEP_WARM_HOURS): number {
  return ttlMinutes === 5 ? 45 * 60_000 : hours * 60 * 60_000
}

/** The idle span as the band and the log name it: „8 h“, „45 m“. */
export function keepWarmSpanText(ttlMinutes: 5 | 60, hours: number = DEFAULT_KEEP_WARM_HOURS): string {
  const minutes = keepWarmSpanMs(ttlMinutes, hours) / 60_000
  return minutes >= 60 ? `${minutes / 60} h` : `${minutes} m`
}

/**
 * What keep-warm does now: `wait` for the refresh's time, `refresh`, or neither because the cache has `lapsed` (a
 * refresh would build it afresh) or the idle span has `ended`. While Claude works there is no span.
 *
 * `cacheUsedAt` is when a request last read or wrote the cache (the conversation's own, or a refresh); `activeAt` the
 * last request or input that was no refresh, where the idle span starts.
 */
export function keepWarmStep(s: {
  cacheUsedAt: number | null
  activeAt: number | null
  ttlMinutes: 5 | 60 | null
  isWorking: boolean
  now: number
  hours?: number
}): 'wait' | 'refresh' | 'lapsed' | 'ended' {
  if (s.cacheUsedAt === null || s.ttlMinutes === null) return 'wait'
  const lapsesAt = s.cacheUsedAt + s.ttlMinutes * 60_000
  if (s.now >= lapsesAt) return 'lapsed'
  if (s.now < lapsesAt - keepWarmLeadMs(s.ttlMinutes)) return 'wait'
  if (!s.isWorking && s.now >= (s.activeAt ?? s.cacheUsedAt) + keepWarmSpanMs(s.ttlMinutes, s.hours)) return 'ended'
  return 'refresh'
}

/**
 * Whether a refresh was served from the conversation's cache: nearly all of its input read from it. The system prompt
 * alone may be served from a cache other sessions share, so some read tokens do not yet say the conversation's was warm.
 */
export function isWarmRead(usage: {
  input_tokens: number
  cache_read_input_tokens: number
  cache_creation_input_tokens: number
}): boolean {
  const rate = hitRate(usage)
  return rate !== null && rate >= 0.8
}

/** The share of the input tokens the cache served, or null when the response read no input. */
export function hitRate(usage: {
  input_tokens: number
  cache_read_input_tokens: number
  cache_creation_input_tokens: number
}): number | null {
  const total = usage.input_tokens + usage.cache_read_input_tokens + usage.cache_creation_input_tokens
  return total > 0 ? usage.cache_read_input_tokens / total : null
}

/** The sign before „Pause requested“: an emoji where the desktop app draws the band, a narrow sign in a terminal. The
 * buttons themselves carry no sign (0.9.0). */
export function pauseSigns(isTerminal: boolean): { requested: string } {
  return isTerminal ? { requested: '❚❚' } : { requested: '⏳' }
}

/**
 * The lifetime a resumed session's start tells, or null: Claude Code reports the cache as likely expired exactly when
 * the last response is older than the lifetime, so a last response between 5 and 60 minutes old decides it.
 */
export function lifetimeFromResume(seconds: unknown, isLikelyExpired: unknown): 5 | 60 | null {
  if (typeof seconds !== 'number' || typeof isLikelyExpired !== 'boolean') return null
  if (seconds <= 5 * 60 || seconds >= 60 * 60) return null
  return isLikelyExpired ? 5 : 60
}


/**
 * The context as the band shows it, against the window the session compacts at (Claude Code 2.1.334: its own window,
 * 400,000 tokens by default in the desktop app and the CLI, while `context.window` and `context.percent` are the model's
 * window). Without a known compaction window, the session's own figures stand.
 */
export function fillAgainst(
  measured: { tokens?: number | null; percent?: number | null; window: number },
  compactWindow: number | null,
): { percent: number | null; tokens: number | null; window: number } {
  const tokens = measured.tokens ?? null
  if (compactWindow === null || compactWindow <= 0 || tokens === null) {
    return { percent: measured.percent ?? null, tokens, window: measured.window }
  }
  return { percent: Math.round((tokens / compactWindow) * 100), tokens, window: compactWindow }
}

/**
 * The tokens a response was answered over: uncached, cache-written and cache-read together, as Claude Code counts the
 * context (`context.tokens`, the status line's `total_input_tokens`).
 */
export function answeredOver(usage: {
  input_tokens: number
  cache_read_input_tokens: number
  cache_creation_input_tokens: number
}): number {
  return usage.input_tokens + usage.cache_read_input_tokens + usage.cache_creation_input_tokens
}

/**
 * The context one count of tokens leaves (1.2.1): a request's own, or the count Claude Code gives after a compaction.
 * Against the window the session compacts at where it is known, else against the window last measured; with neither,
 * the count without a percentage.
 */
export function fillOfCount(
  tokens: number | null,
  previous: { window: number } | null,
  compactWindow: number | null,
): { percent: number | null; tokens: number | null; window: number } {
  const window = previous?.window ?? 0
  const percent = tokens !== null && window > 0 ? Math.round((tokens / window) * 100) : null
  return fillAgainst({ tokens, percent, window }, compactWindow)
}

/** The window the session compacts at, as its context breakdown says it; null where it says none. */
export function compactWindowOf(breakdown: { rawMaxTokens?: number; maxTokens?: number } | undefined): number | null {
  const window = breakdown?.rawMaxTokens ?? breakdown?.maxTokens
  return typeof window === 'number' && window > 0 ? window : null
}

/** The threshold in percent of the window, or null when the session gives none. */
export function thresholdPercent(autoCompactThreshold: number | undefined, window: number): number | null {
  if (!autoCompactThreshold || !window) return null
  return Math.round((autoCompactThreshold / window) * 100)
}

/**
 * The cache lifetime the session's last cache write used, read off transcript lines (JSONL): the API reports each
 * write split by lifetime (`ephemeral_5m_input_tokens`, `ephemeral_1h_input_tokens`). The latest response that wrote
 * anything decides; null when the text holds none.
 *
 * Only a response's own figures count, not those of its `iterations` (1.2.2): after a call of the advisor the API
 * writes the rest of the response for five minutes, in a session whose cache lives an hour (measured 2026-12-23).
 */
export function ttlFromTranscript(text: string): 5 | 60 | null {
  const lines = text.split('\n')
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i] ?? ''
    if (!line.includes('"type":"assistant"') || !line.includes('"cache_creation"')) continue
    try {
      const entry = JSON.parse(line)
      if (entry?.isSidechain === true) continue
      const written = entry?.message?.usage?.cache_creation
      if (Number(written?.ephemeral_1h_input_tokens ?? 0) > 0) return 60
      if (Number(written?.ephemeral_5m_input_tokens ?? 0) > 0) return 5
    } catch {
      // A line cut short, or none of the transcript's own: the one before it decides.
    }
  }
  return null
}

/** The time of the last assistant response in transcript lines (epoch ms), or null. */
export function lastResponseFromTranscript(text: string): number | null {
  const lines = text.split('\n')
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i] ?? ''
    if (!line.includes('"type":"assistant"') || !line.includes('"usage"')) continue
    const stamp = /"timestamp":"([^"]+)"/.exec(line)?.[1]
    const at = stamp ? Date.parse(stamp) : NaN
    if (!Number.isNaN(at)) return at
  }
  return null
}

/** 412300 → "412.300" (German thousands) or "412,300" (English). */
export function groupDigits(n: number | undefined | null, lang: Lang): string {
  if (n === undefined || n === null) return '?'
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'de' ? '.' : ',')
}

/**
 * The log lines after a compaction: one line with the tokens before and after, then the summary Claude goes on with,
 * cut at paragraphs and numbered when it takes several lines. The summary is the kept message that says the session
 * continues, else the first one.
 */
export function compactionLines(
  messages: readonly { role: string; text: string }[],
  countBefore: number | undefined,
  countAfter: number | undefined,
  lang: Lang,
): string[] {
  const summary =
    messages.find(m => m.role === 'user' && /continued from a previous conversation/i.test(m.text))?.text ??
    messages[0]?.text ??
    ''
  const counts = `${groupDigits(countBefore, lang)} → ${groupDigits(countAfter, lang)}`
  const head =
    lang === 'de'
      ? `🗜️ Compact: ${counts} Tokens · Zusammenfassung, mit der Claude weitermacht:`
      : `🗜️ Compact: ${counts} tokens · the summary Claude carries on with:`
  const chunks = chunkSummary(summary)
  if (chunks.length === 0) return [head, lang === 'de' ? '(keine Zusammenfassung im Ergebnis)' : '(no summary in the result)']
  return [head, ...chunks.map((chunk, i) => (chunks.length > 1 ? `(${i + 1}/${chunks.length}) ${chunk}` : chunk))]
}

/**
 * Cuts a long summary into log lines of at most `max` characters, at paragraphs first, then at line breaks, then at
 * sentence ends, and only as a last resort mid-text; nothing is dropped.
 */
export function chunkSummary(text: string, max = LOG_CHUNK): string[] {
  const pieces = splitPieces(text.trim(), max)
  const chunks: string[] = []
  let current = ''
  for (const piece of pieces) {
    const joined = current ? `${current}\n\n${piece}` : piece
    if (joined.length <= max) {
      current = joined
      continue
    }
    if (current) chunks.push(current)
    current = piece
  }
  if (current) chunks.push(current)
  return chunks
}

// Paragraphs, each cut further until it fits.
function splitPieces(text: string, max: number): string[] {
  const out: string[] = []
  for (const paragraph of text.split(/\n\s*\n/)) {
    const p = paragraph.trim()
    if (!p) continue
    if (p.length <= max) {
      out.push(p)
      continue
    }
    out.push(...cutToFit(p, max))
  }
  return out
}

// One overlong paragraph: at line breaks, then sentence ends, then hard.
function cutToFit(paragraph: string, max: number): string[] {
  const out: string[] = []
  let rest = paragraph
  while (rest.length > max) {
    const window = rest.slice(0, max)
    let cut = window.lastIndexOf('\n')
    if (cut < max / 2) {
      const sentence = Math.max(window.lastIndexOf('. '), window.lastIndexOf('! '), window.lastIndexOf('? '))
      cut = sentence >= max / 2 ? sentence + 1 : cut
    }
    if (cut < max / 2) {
      const space = window.lastIndexOf(' ')
      cut = space >= max / 2 ? space : max
    }
    out.push(rest.slice(0, cut).trim())
    rest = rest.slice(cut).trim()
  }
  if (rest) out.push(rest)
  return out
}

// ── Usage limits (0.10.0; the row and the app's windows 1.1.0) ───────────────────────────────────────────────────

/** From this share of a window on, it turns yellow (and `warn` shows it); from the alarm share on, red. */
export const USAGE_SHOW_PERCENT = 80
export const USAGE_ALARM_PERCENT = 95
/** From this share of a window that counts on, keep-warm refreshes nothing: it would spend the last of it. */
export const USAGE_KEEP_WARM_STOP_PERCENT = 90

/**
 * One usage window: `five_hour`, `seven_day` and a gateway's `spend_limit` as Claude Code reports them; from the
 * desktop app (1.1.0) also `model`, one model's weekly window, with the model's name as `label`, and `other`, a window
 * the mod does not know, with the app's own words as `label`.
 */
export type UsageReading = { kind: string; percentUsed: number; resetsAt?: string; label?: string }

/** The option `usageLimits` (1.1.0): the limits row always, only from 80 % on, or not at all. */
export type UsageMode = 'always' | 'warn' | 'off'

export function usageModeOf(value: unknown): UsageMode {
  return value === 'warn' || value === 'off' ? value : 'always'
}

/** A window's colour: green, yellow from 80 %, red from 95 %. */
export function usageTone(percentUsed: number): GaugeTone {
  if (percentUsed >= USAGE_ALARM_PERCENT) return 'error'
  if (percentUsed >= USAGE_SHOW_PERCENT) return 'warning'
  return 'success'
}

/**
 * The windows the desktop app's usage card shows, from the text its MCP server answers `get_usage` with (read
 * 2026-12-15): `plan.windows`, each `{ label, percentUsed, resetsAt }`, labelled „5-hour limit“, „Weekly · all models“
 * and „Weekly · <model>“. Null where the plan's limits are not to be had (`status` other than `ok`) or the text is no
 * such answer: then Claude Code's own readings stand.
 */
export function appUsageOf(text: string): UsageReading[] | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  const plan = (parsed as { plan?: { status?: unknown; windows?: unknown } | null } | null)?.plan
  if (plan === undefined || plan === null || plan.status !== 'ok' || !Array.isArray(plan.windows)) return null
  const readings: UsageReading[] = []
  for (const item of plan.windows as unknown[]) {
    const window = (item ?? {}) as { label?: unknown; percentUsed?: unknown; resetsAt?: unknown }
    if (typeof window.label !== 'string' || typeof window.percentUsed !== 'number' || !Number.isFinite(window.percentUsed)) continue
    const label = window.label.trim()
    const reading = {
      percentUsed: window.percentUsed,
      ...(typeof window.resetsAt === 'string' ? { resetsAt: window.resetsAt } : {}),
    }
    const weekly = (/^weekly\s*[·:\-–]\s*(.+)$/i.exec(label)?.[1] ?? '').trim()
    if (/^5[- ]?hour/i.test(label)) readings.push({ kind: 'five_hour', ...reading })
    else if (/^all models$/i.test(weekly)) readings.push({ kind: 'seven_day', ...reading })
    else if (weekly !== '') readings.push({ kind: 'model', label: weekly, ...reading })
    else readings.push({ kind: 'other', label, ...reading })
  }
  return readings
}

/**
 * Whether the desktop app started the session for one of its scheduled tasks (1.2.0), from the text its MCP server
 * answers `get_session` for `self` with (read 2026-12-17: the session's record, `sessionId` and, in a run of a task,
 * `scheduledTaskId`). True for a record with a task, false for one without; null where the text is no such record:
 * then the mod asks again, and meanwhile the option `keepWarm` decides.
 */
export function scheduledTaskOf(text: string): boolean | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  if (parsed === null || typeof parsed !== 'object') return null
  const record = parsed as { sessionId?: unknown; scheduledTaskId?: unknown }
  if (typeof record.sessionId !== 'string') return null
  return typeof record.scheduledTaskId === 'string' && record.scheduledTaskId.trim() !== ''
}

/**
 * The minute a window starts over, or null: the same reset compares equal from either source. The app's server
 * names it with milliseconds that change from one answer to the next (`.669Z`, then `.113Z`), Claude Code with none
 * (`.000Z`), measured 2026-12-15.
 */
export function resetMinute(resetsAt: string | undefined): number | null {
  if (resetsAt === undefined) return null
  const at = Date.parse(resetsAt)
  return Number.isNaN(at) ? null : Math.floor(at / 60_000)
}

/**
 * The app's windows, each of the five hours and the week at least as full as Claude Code's own last reading of the
 * same window (the same reset minute): the session's own response can be newer than the app's answer, and a window
 * only fills until it starts over.
 */
export function mergeUsage(app: readonly UsageReading[], engine: readonly UsageReading[]): UsageReading[] {
  return app.map(reading => {
    if (reading.kind !== 'five_hour' && reading.kind !== 'seven_day') return reading
    const minute = resetMinute(reading.resetsAt)
    const own = engine.find(other => other.kind === reading.kind && minute !== null && resetMinute(other.resetsAt) === minute)
    return own !== undefined && own.percentUsed > reading.percentUsed ? { ...reading, percentUsed: own.percentUsed } : reading
  })
}

const USAGE_ORDER = ['five_hour', 'seven_day', 'model', 'spend_limit'] as const
const usageRank = (kind: string): number => {
  const at = (USAGE_ORDER as readonly string[]).indexOf(kind)
  return at < 0 ? USAGE_ORDER.length : at
}

/**
 * The windows the limits row shows (1.1.0), each with its tone: all of them, or with `warn` those from 80 % on, or
 * none. The five hours first, then the week, the models' weeks as the app lists them, the rest after.
 */
export function usageToShow(windows: readonly UsageReading[], mode: UsageMode = 'always'): { reading: UsageReading; tone: GaugeTone }[] {
  if (mode === 'off') return []
  return windows
    .filter(w => typeof w.percentUsed === 'number' && (mode === 'always' || w.percentUsed >= USAGE_SHOW_PERCENT))
    .map((reading, index) => ({ reading, index }))
    .sort((a, b) => usageRank(a.reading.kind) - usageRank(b.reading.kind) || a.index - b.index)
    .map(({ reading }) => ({ reading, tone: usageTone(reading.percentUsed) }))
}

/**
 * Whether a window spends what the session's requests spend: every window but one model's week, which counts only
 * where the session runs that model („Fable“ in `claude-fable-5-2`).
 */
export function usageCounts(reading: UsageReading, model: string | null): boolean {
  if (reading.kind !== 'model') return true
  const name = (reading.label ?? '').trim().split(/\s+/)[0]?.toLowerCase() ?? ''
  return name !== '' && model !== null && model.toLowerCase().includes(name)
}

/** The fullest window that counts for the session, at or past the share where keep-warm stops, or null. */
export function usageStopping(windows: readonly UsageReading[], model: string | null = null): UsageReading | null {
  const full = windows
    .filter(w => typeof w.percentUsed === 'number' && w.percentUsed >= USAGE_KEEP_WARM_STOP_PERCENT && usageCounts(w, model))
    .sort((a, b) => b.percentUsed - a.percentUsed)
  return full[0] ?? null
}

/**
 * The limits row's windows with their reset: windows side by side that start over at the same minute name it once,
 * after the last of them, with how many share it („Woche 50 %  Fable 23 % · beide neu Sa 21:00“).
 */
export function usageGroups<T extends { reading: UsageReading }>(
  shown: readonly T[],
  now: number,
  lang: Lang,
): (T & { reset: string | null; sharedBy: number })[] {
  const clocks = shown.map(({ reading }) => resetClock(reading.resetsAt, now, lang))
  const out: (T & { reset: string | null; sharedBy: number })[] = []
  let runStart = 0
  shown.forEach((item, index) => {
    const clock = clocks[index] ?? null
    const isLastOfRun = index === shown.length - 1 || clocks[index + 1] !== clock || clock === null
    if (!isLastOfRun) {
      out.push({ ...item, reset: null, sharedBy: 0 })
      return
    }
    out.push({ ...item, reset: clock, sharedBy: clock === null ? 0 : index - runStart + 1 })
    runStart = index + 1
  })
  return out
}

/**
 * When a window starts over, as a clock time in the computer's own time zone: „15:00“, and with the weekday where it
 * is not today („Mo 09:00“). Null where Claude Code gives no time.
 */
export function resetClock(resetsAt: string | undefined, now: number, lang: 'de' | 'en'): string | null {
  if (resetsAt === undefined) return null
  const at = new Date(resetsAt)
  if (Number.isNaN(at.getTime())) return null
  const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`
  const today = new Date(now)
  const isToday =
    at.getFullYear() === today.getFullYear() && at.getMonth() === today.getMonth() && at.getDate() === today.getDate()
  if (isToday) return time
  const days = lang === 'de' ? ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return `${days[at.getDay()]} ${time}`
}

// ── Keep-warm's balance (0.10.0) ─────────────────────────────────────────────────────────────────────────────────

/** Output tokens cost five times the input price on every current model. */
export const OUTPUT_RATIO = 5

/**
 * What a cache read costs against the base input price, by model: Claude Opus 5.5 a twentieth, Claude Fable 5.1 and
 * Claude Mythos 5.1 a fortieth, the others a tenth (Anthropic's prices, 2026-10). A model the mod does not know is
 * reckoned at a tenth, which rather understates what keep-warm saves than flatters it.
 */
export function cacheReadRatio(model: string | null): number {
  if (model === null) return 0.1
  const id = model.toLowerCase()
  if (/(fable|mythos)-5-1/.test(id)) return 0.025
  if (/opus-5-5/.test(id)) return 0.05
  return 0.1
}

/** What writing the cache costs against the base input price: 1.25 for the five-minute cache, 2 for the hour's. */
export function cacheWriteRatio(ttlMinutes: 5 | 60): number {
  return ttlMinutes === 5 ? 1.25 : 2
}

/** One refresh's cost, in input tokens' worth: what it read from the cache, wrote, sent fresh and answered. */
export function refreshCost(
  usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens: number; cache_creation_input_tokens: number },
  readRatio: number,
  writeRatio: number,
): number {
  return (
    usage.cache_read_input_tokens * readRatio +
    usage.cache_creation_input_tokens * writeRatio +
    usage.input_tokens +
    usage.output_tokens * OUTPUT_RATIO
  )
}

/**
 * The balance once the person is back and the next request read the cache: without keep-warm that request would have
 * written what it read (`rebuild`); with it, the refreshes cost `spent` and the request read it at the read price. The
 * share saved is what was spared of the rebuild, below 0 where keep-warm cost more. Null where the request read
 * nothing from the cache: there was nothing to spare.
 */
export function keepWarmBalance(s: {
  spent: number
  readSize: number
  readRatio: number
  writeRatio: number
}): { rebuild: number; spent: number; saved: number; savedShare: number } | null {
  if (s.readSize <= 0) return null
  const rebuild = s.readSize * s.writeRatio
  const paid = s.spent + s.readSize * s.readRatio
  return { rebuild, spent: s.spent, saved: rebuild - paid, savedShare: (rebuild - paid) / rebuild }
}

/**
 * What keep-warm would have saved where it was off and the cache lapsed before the request that wrote it again
 * (0.10.1): the refreshes it would have taken over the gap (one every lifetime less the lead), each a read of the cache
 * and a short question and answer, against that rebuild. Null where none was needed (the gap within the lifetime),
 * where keep-warm would have ended first (past its idle span), or where it would have saved nothing.
 */
export function missedKeepWarm(s: {
  gapMs: number
  ttlMinutes: 5 | 60
  hours: number
  cachedSize: number
  readRatio: number
  writeRatio: number
}): { refreshes: number; saved: number; savedShare: number } | null {
  const lifetime = s.ttlMinutes * 60_000
  if (s.cachedSize <= 0 || s.gapMs <= lifetime) return null
  const every = lifetime - keepWarmLeadMs(s.ttlMinutes)
  const refreshes = Math.floor((s.gapMs - lifetime) / every) + 1
  if (refreshes * every >= keepWarmSpanMs(s.ttlMinutes, s.hours)) return null
  const refresh = s.cachedSize * s.readRatio + REFRESH_EXCHANGE_COST
  const balance = keepWarmBalance({
    spent: refreshes * refresh,
    readSize: s.cachedSize,
    readRatio: s.readRatio,
    writeRatio: s.writeRatio,
  })
  if (balance === null || balance.saved <= 0) return null
  return { refreshes, saved: balance.saved, savedShare: balance.savedShare }
}

/** A refresh's own question and answer beside its read, in input tokens' worth: some 30 in, 2 out at five times. */
const REFRESH_EXCHANGE_COST = 40

/** A saving as the band says it (0.10.1): the share in whole percent, the tokens' worth to the hundred. */
export function savingText(balance: { saved: number; savedShare: number }): { percent: number; amount: number } {
  return { percent: Math.round(balance.savedShare * 100), amount: Math.round(balance.saved / 100) * 100 }
}

// ── The context forecast (0.10.0) ───────────────────────────────────────────────────────────────────────────────

/** The status row shows the forecast from this many turns left on, in yellow from the second number on. */
export const FORECAST_SHOW_TURNS = 10
export const FORECAST_WARN_TURNS = 3
// The growth of the last turns it reckons with, and how many it needs before it says anything.
const FORECAST_SAMPLE = 5
const FORECAST_MIN_SAMPLES = 3

/** The middle value; for an even count the mean of the two middle ones. Null for none. */
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? (sorted[mid] ?? null) : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
}

/**
 * The growths kept after a turn: the context grew by `growth` tokens. A turn after which it shrank (a compaction) or
 * stood still adds nothing; the last FORECAST_SAMPLE stay.
 */
export function withGrowth(growths: readonly number[], growth: number): number[] {
  return growth > 0 ? [...growths, growth].slice(-FORECAST_SAMPLE) : [...growths]
}

/**
 * About how many turns until the context reaches the auto-compact threshold: what is left of it, over the median
 * growth of the last turns (one large file read moves a median little). Null with fewer than three turns to go by;
 * at least 1, which reads „at the next turn“.
 */
export function turnsToCompact(used: number | null, threshold: number, growths: readonly number[]): number | null {
  if (used === null || growths.length < FORECAST_MIN_SAMPLES) return null
  const typical = median(growths.slice(-FORECAST_SAMPLE))
  if (typical === null || typical <= 0) return null
  return Math.max(1, Math.ceil((threshold - used) / typical))
}

// ── The last compaction (1.0.0) ────────────────────────────────────────────────────────────────────────────────

/** The status row says the last compaction of the main conversation this long, an auto-compact too. */
export const COMPACTION_SHOWN_MS = 10 * 60_000

/**
 * How much a compaction changed the context, in whole percent of what it held before (−89 for 89 % less). Null where
 * a count is missing or the one before is none.
 */
export function compactionChange(countBefore: number | null, countAfter: number | null): number | null {
  if (countBefore === null || countAfter === null || !Number.isFinite(countBefore) || !Number.isFinite(countAfter)) return null
  if (countBefore <= 0) return null
  return Math.round(((countAfter - countBefore) / countBefore) * 100)
}

// ── The buttons' icons in the desktop app (0.10.0) ───────────────────────────────────────────────────────────────

/**
 * One-colour signs, each drawn in its text form (U+FE0E) so the desktop app shows no coloured emoji tile: calm beside
 * the band's readings. The terminal keeps the words: it has no pointer to show a hint, and emoji widths differ there.
 */
export const BUTTON_ICONS = {
  sessions: '\u29C9',
  compact: '\u21F2',
  pause: '\u23F8\uFE0E',
  resume: '\u25B6\uFE0E',
  shutdown: '\u23FB',
  sleep: '\u23FE',
  hibernate: '\u2744\uFE0E',
  cancel: '\u2715',
} as const
