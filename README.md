# pulse-and-pause

[![Release](https://img.shields.io/github/v/release/DarthSonic/pulse-and-pause)](https://github.com/DarthSonic/pulse-and-pause/releases/latest)
[![CI](https://github.com/DarthSonic/pulse-and-pause/actions/workflows/ci.yml/badge.svg)](https://github.com/DarthSonic/pulse-and-pause/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Listed on ClaudePluginHub](https://www.claudepluginhub.com/badge/darthsonic-pulse-and-pause)](https://www.claudepluginhub.com/plugins/darthsonic-pulse-and-pause?ref=badge)

*Deutsch: [README.de.md](README.de.md)*

*Named `cache-weather-and-pause-resume` up to 0.12.7.*

![pulse-and-pause, its icon a pulse line running into a pause sign: the pulse of every session in one band, and an orderly request to Claude to pause or shut down — tasks and runs, all sessions, context and auto-compact, usage limits for 5 hours, the week and Fable, Pause / Resume, Shutdown, Standby or Hibernate, the prompt cache with keep-warm, Compact. The band in the desktop app: Compact highlighted; a green ring with cache 40 minutes left and hits 100 %, Keep cache warm checked, a red ring with context 89 % at auto-compact 95 %; the limits, each with its green ring: 5 h 9 % resets at 19:00, Week 51 %, Fable 23 %, both reset Saturday 21:00; then 2 of 5 tasks done, Writing tests for 4 minutes, a test suite about 63 % through by its estimate, and a subagent at work for 2 minutes. Below, the band in Windows Terminal, with its circles and its row of limits](docs/social-preview.png)

> [!TIP]
> **Free and open source.** If the band saves you time or cache, you can support its development, on GitHub
> or, without an account, on Ko-fi:
>
> [![Sponsor me on GitHub](docs/sponsor-github.svg)](https://github.com/sponsors/DarthSonic) [![Support me on Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/darthsonic)

A [Claude Code](https://code.claude.com) mod for stepping away. **Pause** has Claude finish what is running, save its
state and wait, in this session or in all of them, until you press **Resume**. **Shutdown** pauses them the same way
and then shuts the computer down, puts it to sleep or hibernates it. Around that, one slim band directly above the
prompt shows how warm the prompt cache still is, with a **Keep-warm** checkbox that refreshes it shortly before it
runs out, how full the context is, with a **Compact** button, how much of the plan's limits is spent (the 5 hours,
the week, in the desktop app also Fable's week), and an overview of all sessions.

## Examples

1. **Step away while a long run is going.** Claude has a test suite running in the background and you need to leave.
   Press **Pause**: Claude starts nothing new, lets the run finish (or asks you first, with its remaining time, when
   it will take longer than 5 minutes), notes where it stands and reports “Paused”. Back at your desk, press
   **Resume** and Claude carries on from there, even after the app was restarted.
2. **Come back before the cache runs out.** The band counts down the prompt cache since the last response, say
   `Cache 12 m`. Send your next message before it reaches “expired”, and the request reads the conversation from the
   cache instead of paying to write all of it again; the share after the slash (`Cache 12 m / 98 %`) shows how much
   came from the cache.
3. **Compact when it suits you.** The context's gauge fills and turns red as the context nears the auto-compact
   threshold (`Ctx 87 % / 97 %`). Press **Compact** between two tasks instead of letting an auto-compact cut into one; the band then logs
   the summary Claude carries on with.
4. **Keep the cache warm through a long run or a break.** Claude waits for a build that takes 70 minutes, or you are
   in a meeting. **Keep-warm**, on by default, refreshes the cache shortly before it runs out, so the next request
   reads the conversation from the cache instead of writing all of it again: while Claude works, and without input
   for 8 hours with the 1-hour cache, 45 minutes with the 5-minute one ([below](#keep-warm)).
5. **Leave for the night.** Press **Shutdown**: Claude first asks when. For as soon as possible, it asks right away
   about anything long still running, then pauses as with **Pause**, the other sessions with it; once all are paused,
   the band counts down 5 minutes and shuts the computer down.

You can also type: “pause” pauses, “continue” resumes (in German “pausieren” and „weitermachen“). Or ask Claude in
any words (“let's stop here for today”): once paused, Claude tells the band, which then shows **Resume**.

## What the band shows

In the desktop app the band appears with the first prompt of a session, not yet on the “New” screen (1.2.2); in a
terminal it is there from the start.

![The band in Windows Terminal: a full green circle with cache 59 minutes left and hits 99 %, Keep-warm checked, a green quarter circle with context 22 % of a 92 % threshold, then Compact, Sessions, Pause and Shutdown; in the second row the limits Claude Code itself reports: 5h 13 % resetting at 19:00 with a quarter circle, Wk 51 % resetting Saturday 21:00 with a half circle](docs/band-terminal.png)

![The band in the Claude desktop app: the buttons Compact (highlighted, as the context nears auto-compact), Sessions, Pause and Shutdown in the first row; below them a green ring, nearly full, with cache 57 minutes left and hits 100 %, Keep cache warm checked, and a red ring with context 78 % and auto-compact at 92 %; in the third row the limits, each with its green ring: 5 h 9 % resets at 19:00, Week 51 %, Fable 23 %, both reset Saturday 21:00](docs/band-desktop.png)

| Part | What it shows |
| --- | --- |
| **Gauges** (1.1.0) | A small gauge in front of each value: the cache, the context and each limit. In the desktop app, VS Code and on the phone a ring that fills clockwise from the top; in a terminal a circle in quarters, ○ ◔ ◑ ◕ ● (signs without emoji presentation, one column wide, measured so in Windows Terminal, unless a terminal draws East Asian ambiguous-width signs wide; Cascadia Mono and Cascadia Code carry all five, Consolas only ○ and ●, the rest from a fallback font). Each is coloured by its thresholds, the same everywhere; grey and empty while nothing is known yet. |
| **Cache** | Minutes left of the prompt cache since the last response or keep-warm refresh; green, yellow from 60 % of the lifetime left, red from 20 %, “expired” at 0. Redrawn every minute. Then the hit rate: the share of the last response's input tokens that came from the cache (`Cache 42 min left · Hits 98 %` in the desktop app, `Cache 42 m / 98 %` in a terminal). |
| **Keep-warm** | A checkbox, “☐ / ☑ Keep warm” in the desktop app (“Keep cache warm” before 1.1.1, as in the pictures), `[ ]` / `[✓] Keep-warm` in a terminal, checked by default (unchecked in a run of one of the desktop app's scheduled tasks, 1.2.0): refreshes the cache shortly before it runs out (below). “(2×)”, `↻2` in a terminal, counts the refreshes since the last request; why keep-warm waits, when it does, stands in the status row. |
| **Context** | Context fill in percent and the auto-compact threshold (`Context 5 % · auto-compact at 97 %` in the desktop app, `Ctx 5 % / 97 %` in a terminal; “about 83 %”, `83 %*` in a terminal: the fallback, when the session reports none). Its gauge fills against the threshold: full at auto-compact, green up to half of it, yellow up to 80 % of it, red above (where the weather ☀️ 🌧️ ⛈️ turned before 1.1.0). |
| **Compact** | Same as `/compact`; highlighted while the context's gauge is red. In the desktop app, or while Claude is working, `/compact` is queued. Dimmed while it would do nothing, and a press then only says why: `Compact …` while the conversation compacts (the button's, a typed `/compact`, auto-compact), `Compact queued` until the queued `/compact` starts, `Compact ✓` after a compaction or `/clear` until a turn has run. |
| **Sessions** | Opens a pane with every session on the computer that runs the mod (below). |
| **Pause / Resume** | Asks Claude to pause the session, and carries on (below). |
| **Shutdown** | Pauses like **Pause**, the other sessions with it, then shuts the computer down after a 5-minute countdown (below). Dimmed where the computer cannot be shut down unattended; a press says what is missing. |
| **Version** | For ten seconds after the band loaded, dim at the top right (`v1.1.0`): in a new session, one resumed (after the app restarted, too), after `/clear`, when the mod was read anew and on switching to the session in the desktop app (it joins the session anew); not after a compaction. |
| **Limits** (1.1.0) | A row of its own under the readings, with the plan's usage windows and when they start over: `5 h 67 % · resets at 14:00  Week 50 %  Fable 23 % · both reset Sat 21:00` (in a terminal, without a model's week: `5h 67 % →14:00  Wk 50 % →Sat 21:00`). Windows that start over at the same minute name it once, after the last of them. Green, yellow from 80 %, red from 95 %; the words keep the default colour until yellow. In the desktop app the figures come from the app itself, the 5 hours, the week and each model's week (below); elsewhere from Claude Code's own readings, the 5 hours and the week. Option `usageLimits`: `always`, `warn` (only from 80 % on) or `off`. No subscription, no row. |
| **Status row** | Under the limits, one row per message and only while there is one, the most pressing first: the shutdown's countdown, the pause being prepared and the tasks still running, how long the session has been paused (`Paused for 12 min`), about how many turns are left until auto-compact from ten on (`Auto-compact in about 6 turns`, yellow from three; from the median growth of the last five turns, once there are three, and only where the session reports its own threshold), for ten minutes after each compaction of the main conversation, auto-compact included, the context's count before and after (`Auto-compact: 367,412 → 41,230 tokens (−89 %) · 2 so far in this session`, the count from the second on; it lasts with the conversation, so a resume brings it back, and `/clear` starts it over; `Compact done` (`Auto-compact done`) where a count is not known), why keep-warm waits, the shutdown check a press waits for. |

**Collapsed band** (Claude Code 2.1.330 on, ctrl+x ctrl+a or `[-]`): nothing of it is on screen, so meanwhile the
status line says what must not go unseen: a shutdown counting down, waited for or planned (“Shutdown in 42 s · expand
the band to cancel”), or the pause (“Paused for 12 min · expand the band to resume”). Expanded, the line goes.

**Task rows** (option `taskProgress`): while Claude works through a task list (its task tools, or the desktop app's
plan), a row in the band shows how many tasks are done, the one at work and since when (`▰▰▱▱▱ 2/5 done · Writing
tests · for 4 min`), and `5/5 done` for ten seconds once all are; it follows the list as Claude keeps it. Apart from it,
the runs in flight have a row each, up to three, in the order the mod saw them start, and one more row counts the rest
(`+2 more runs`): the background runs, a foreground command once it has run ten seconds, and from 1.0.0 each subagent
of the main conversation from its Agent call on, whether Claude waits for it or it runs in the background, named by
its type where the call gives one other than `general-purpose` (`⧗ Explore: Find the API calls · for 3 min`). A row
reads `⧗ Test suite · for 12 min`, or, where the run's description says how long it takes, a bar estimating how far it
is (`▰▰▰▱▱ ~63 % · Test suite (~44 min, done ~11:31)`). A subagent's state is read two seconds after its call and then
about once a minute: one not started yet reads `⋯ … · queued`, one held on its own background work or a plan's
approval, or idle between turns, `⧗ … · waiting`; two that Claude waits for with the same description keep the
`for … min` form, as nothing tells them apart. Once none is in flight, the background run or subagent that ended
last shows as done or stopped for ten seconds.
The rows are redrawn every minute, and when the mod sees a run start or end.

> [!TIP]
> **Progress for background runs.** Claude does not write how long a run takes by itself. Add this line to your
> project's `CLAUDE.md` (this project only) or to `~/.claude/CLAUDE.md` (all your projects on this computer), and the
> band shows each run's progress:
>
> ```
> - Every background run (run_in_background, Monitor, a background agent) gives its estimated length and the time it will be done in its `description`, e.g. "Test suite (~20 min, done ~14:35)".
> ```
>
> Or press the **!** at the start of a run row. It stands beside the first background run without an estimate (not a
> subagent) while no pause or planned shutdown is on, until the question has been asked in this folder or a run there
> carried an estimate: Claude asks you where the line should go, or whether at all.

In the desktop app each button is a one-colour icon with its word: ⇲ Compact, ⧉ Sessions, ⏸ Pause, ▶ Resume,
⏻ Shutdown (⏾ Sleep, ❄ Hibernate), ✕ Cancel, in a row of their own over the readings. A terminal shows the words
alone, in the readings' row.

Shortly before the cache runs out, its time and gauge turn red; once it has expired, the hit rate and the context
(with its gauge) are hidden until the next response: they describe a request that no longer reads from the cache.

![The band shortly before the cache runs out, Keep cache warm unchecked: “Cache 5 min left” in red beside a nearly empty red ring; context 11 % at a threshold of 97 % beside a green ring; below, the limits: 5 h 12 % resets at 19:00, Week 52 %, Fable 23 %, both reset Saturday 21:00](docs/band-expiring.png)

![The band with the cache expired, Keep cache warm unchecked: “Cache expired” in red beside an empty ring, the hit rate and the context hidden with its ring; below, the limits: 5 h 11 % resets at 19:00, Week 52 %, Fable 23 %, both reset Saturday 21:00](docs/band-expired.png)

A terminal gets narrow signs instead of emoji: terminals count an emoji's width in their own way (some one column,
Claude Code two), and the band would keep leftovers of an earlier frame. The desktop app draws the emoji.

After `/compact` (or the button) the mod writes the token count before and after and the summary Claude carries on
with as log lines, which the model does not read. After any compaction of the main conversation, auto-compact
included, the status row says so for ten minutes (1.0.0).

## The pause button

| State | Band | What happens |
| --- | --- | --- |
| working | `Pause` | A press hands Claude the pause request. |
| pause being prepared | `Resume`; status row `⏳ Preparing the pause … · 2 tasks still running` (`❚❚` in a terminal) | Claude lets running work finish, asks about long tasks and saves the state. **Resume**, or typing “continue”, calls the request off. |
| paused | `Resume`; status row `Paused for 12 min` | Claude waits. A press sends “continue”, exactly as if you had typed it. |

![The band while paused, in the desktop app: Resume (highlighted) between Sessions and Shutdown, Compact highlighted too; “Cache expired” in red beside an empty ring, Keep cache warm unchecked; the limits: 5 h 11 % resets at 19:00, Week 52 %, Fable 23 %, both reset Saturday 21:00; under them the status row “Paused for 12 h 42 min”](docs/band-paused.png)

You can also type: a message that is only “pause” (or “pausieren”) pauses; one that starts with “continue” or
“resume” (or “weitermachen”) carries on. Both languages are understood whatever the mod's language is.

In other words, or in another language, the pause goes through Claude: the mod gives Claude a tool,
`pause_state`, whose description holds the same steps as the request below. Claude calls it with `paused` once it has
finished pausing, and with `running` when you pick the work back up, in whatever words; the band follows and keeps
the pause as the button does. The button and the words above keep working on their own.

The request Claude gets (full text in [`hooks/pause.ts`](hooks/pause.ts)):

1. Start nothing new; whatever is running finishes. Steps that would need your approval wait for “continue”.
2. Estimate the remaining time of each background task (runs, agents, monitors, workflows). For one that will take
   longer than the threshold (**5 minutes** by default, option `askAboveMinutes`) or has no foreseeable end, ask you —
   as a dialog where available, with each task's remaining time — whether to stop it now and restart it after resuming
   (only if it can be restarted) or to let it finish. Shorter tasks are simply waited for.
3. Save the state following the project's rules (CLAUDE.md, memory): what is done, what ran, what was stopped and how
   to restart it, what comes next. Without a project rule: discard nothing, commit nothing unasked.
4. Report “Paused” briefly and wait. Scheduled wakeups (cron, `/loop`) do not run during the pause.

On “continue” Claude is told to carry on from the saved state and restart what was stopped for the pause. A message
written during the pause is answered without picking the paused work back up.

**Approvals.** From the press of **Pause**, or once a shutdown is settled (as soon as possible or at a time; not yet
while Claude asks you when), until the pause is over, no new approval comes up: a step
that would ask for your permission waits for “continue”, in every permission mode. In **Auto** Claude Code's own
check settles most steps itself, so fewer of them wait. The mod turns away every permission prompt that does come up,
in any mode, as it comes up (in the desktop app it may flash for an instant). The request tells Claude so, and a call that asks anyway is
turned away with the same words; Claude notes it in the pause state and repeats it after “continue”, where you are
asked as usual. An approval that is already on screen when you press the button holds the pause up, and a shutdown
with it, until someone answers it: a mod cannot cancel it, so the status row says so and asks you to answer it (“An
approval is open, and the mod cannot cancel it: please answer it so the pause can be set up”). During a shutdown the
other sessions' row names one that waits for an answer or approval the same way. A subagent's approval is turned away
too (since 0.11.0): it notes the step for afterwards and can end its run, so its prompt keeps no turn from ending.

How the mod tracks the state:

- **Pressed while Claude works:** the request joins the running turn as a row Claude reads at its next request (after
  the tool call in progress). Should the turn end before that, the Stop hook keeps Claude from stopping and hands the
  request on; after an interrupted turn the next message carries it.
- **Pressed while Claude is idle:** the request goes in as a prompt in your words.
- **Paused** is reached once Claude stops and the Stop hook reports no background work in flight, or when Claude
  reports it through `pause_state`. While tasks still run the band counts them.
- A pause is kept per session in `~/.claude/pulse-and-pause/state.json`, so a session reopened while paused (an app
  restart, a resumed session) shows **Resume** again. `/clear` ends the pause.

## The shutdown button

**Shutdown** sits beside **Pause** and ends the day for you:

1. A press first asks when (0.11.0): Claude puts a dialog to you, as soon as possible, or at a time or after a while
   (free text). As soon as possible, Claude gets the pause request (above) with one more note: the computer goes off
   afterwards, so Claude asks about long-running tasks right away, while you are still there, and about the runs of
   the other sessions at work (below), and asks nothing after that.
2. The status row shows “Preparing the shutdown …” and the tasks still running; **Cancel** stands in the button row.
3. Once this session and the others are paused, the status row counts down 5 minutes (“Shutdown in 4:47”, **Cancel** above), then the mod runs the
   system's command and logs a line. If the session is already paused, only the other sessions are waited for, once
   Claude has asked you about the runs of those at work, if there are any. As the countdown starts, a notification
   goes out through your terminal's notification channel (below).

Picking the work back up (**Resume**, “continue”, or Claude through `pause_state`) ends the pause and calls off a
shutdown that was asked for. **Cancel** calls off the shutdown alone: this session's pause stays as it is, and the
sessions the shutdown paused carry on (see [Other sessions](#other-sessions)).

**At a time (0.11.0).** Answer the question with a time (“02:30”) or a while (“in 2 hours”), or tell Claude in your own
words (“shut the computer down at 02:30, the download needs until then”): Claude passes it to the mod's tool
`schedule_shutdown`, and every band shows “Shutdown planned for 02:30” with **Cancel** in the button's place (a while
falls on the next full minute: “in 4 minutes” at 00:23:50 is 00:28; under a minute it is as soon as possible). A time
or while that does not read as one, or lies more than a day ahead, plans nothing, and Claude is told to ask you again. Once the plan has fired, that **Cancel** calls off
the shutdown under way. Claude
tells you that work still running then can delay it by a few minutes; it never comes earlier. Should the option
`shutdownMode` change before then, the computer does what it says at the time.

- **Until then** every session works on, but starts only steps that surely finish before that time. It asks nothing
  and starts nothing that would need your approval: both wait for after the restart, noted in the saved state. In the
  permission mode **Auto** Claude Code's own check settles most steps itself, so the sessions work on with far fewer
  interruptions; the mod works without it too.
- **Half an hour before,** a session at work is reminded to save its state (a commit, notes), so everything can be
  picked up after the restart.
- **At the time,** every session pauses: running work finishes, the state is saved, nothing is asked. From a minute
  before until a few minutes after, every session looks every second instead of every 15, so the plan fires on the
  second and every band counts the countdown down with it. Once all are
  paused, the band counts down one minute (nobody is there to cancel), then runs the command. After the restart each
  session shows **Resume**. Should the answer at hand then say the computer cannot shut down unattended (checked
  anew where there is none for the current mode or the last check failed, as under **What it needs**), a line in the
  log says what is missing, and no session pauses.
- **The plan is kept in the state file:** it outlives a restart of the app, and should the session that planned it be
  closed, another session with the mod fires it. With none running at the time (the computer was off or asleep), a
  session that runs within ten minutes after it fires it then; later, it lapses, with a line in the session that
  finds it.
- **Claude's own command to power the computer off is turned away:** a shell command for it (`shutdown /s`,
  `Stop-Computer`, `systemctl poweroff`, `pmset sleepnow` and the like, also inside `powershell -Command` or
  `bash -c`) gets the tool to use instead, so the sessions pause first. The check reads the command as written; a
  shutdown inside a script file it runs is not seen. `shutdown /a` and restarts stay Claude's to run.
- **The computer does what the option `shutdownMode` says;** should you ask for another of shutdown, standby and
  hibernation, Claude tells you to change the option.

**What it needs.** The button is dimmed until the computer can be shut down with nobody at the keyboard; a press then
says what is missing. The mod checks at each session start, and again when a shutdown is asked for (a press,
Claude's call of `schedule_shutdown`, a plan's time) and no answer for the current mode is at hand, or the last
check failed:

| System | Check | Command | Where it is missing |
| --- | --- | --- | --- |
| Windows | `whoami /priv` lists `SeShutdownPrivilege` (the right “Shut down the system”, which a normal account has) | `shutdown /s /f /t 10` | an administrator grants the right in the local security policy |
| Linux | `loginctl can-power-off` answers `yes` (usually so for a local desktop login), else `sudo -n -l shutdown` succeeds | `systemctl poweroff`, else `sudo -n shutdown -h now` | allow `shutdown` without a password: `sudo visudo -f /etc/sudoers.d/shutdown` with the line `YOUR_NAME ALL=(root) NOPASSWD: PATH` (PATH from `command -v shutdown`) |
| macOS (not yet tested on a Mac) | `sudo -n -l shutdown` succeeds | `sudo -n shutdown -h now` | the same sudoers line, with `/sbin/shutdown` |

**Standby or hibernation instead.** With the option `shutdownMode` the button puts the computer to sleep
(`sleep`) or into hibernation (`hibernate`) instead of shutting it down; the button, the status row and the
notification are named after it (“Sleep in 4:47”). Nothing is closed: the other programs and the Claude sessions
are there again when the computer wakes, still paused until you press **Resume**. Each mode is checked at session
start like the shutdown:

| Mode | System | Check | Command |
| --- | --- | --- | --- |
| `sleep` | Windows | `whoami /priv` as above, and `powercfg /a` lists standby (S3 or S0) as available | Windows PowerShell with the system's own `SetSuspendState('Suspend')` |
| `sleep` | Linux | `loginctl can-suspend` answers `yes` | `systemctl suspend` |
| `sleep` | macOS (not yet tested on a Mac) | `pmset` is there | `pmset sleepnow` |
| `hibernate` | Windows | `whoami /priv` as above, and `reg query …\Control\Power /v HibernateEnabled` reads 1 (turn it on as administrator with `powercfg /hibernate on`) | `shutdown /h` |
| `hibernate` | Linux | `loginctl can-hibernate` answers `yes` | `systemctl hibernate` |

On macOS hibernation is a setting of `pmset`, not a command: the button there offers standby or shutdown.

Standby and hibernation are checked and tested, but have not yet run on real hardware (the checks and the dimmed
button have, on Windows). Reports are welcome as an issue.

**Mind:**

- On Windows a shutdown closes the other programs without asking (`/f`; Windows implies it for any delay), so that no “apps
  are preventing shutdown” screen waits for someone who left. Save your work in other programs first.
- Sessions that run the mod pause first ([Other sessions](#other-sessions)); sessions without it end with the computer.
- macOS is not yet tested on a real Mac: the button follows the same path as on Linux (a password-free sudo), and
  where that fails the band says so. If you have a Mac, [issue #1](https://github.com/DarthSonic/pulse-and-pause/issues/1) lists what to try.

## Other sessions

The band knows the other Claude Code sessions on the computer that run the mod: each writes a sign of life into the
state file every 15 seconds (its folder, its pause, how long Claude has been working there, its background runs by
description, where a run has none by its command's first line (up to 60 characters) until Claude next stops and by
its kind after, and for the overview its context against its threshold, when its cache lapses, keep-warm and its model).
A session the desktop app starts ahead for its “New” screen counts from its first prompt on (1.2.2).

**The overview.** The **Sessions** button (⧉ in the desktop app) opens a pane with each of them, this session first:
its state (working for 12 min, paused for 3 min, idle, waiting for an approval), `Ctx 42 % / 97 %`, the cache time
left, keep-warm, the model and the runs in the background; above them the usage windows of a subscription, all of
them whatever the option `usageLimits` says (in the desktop app with each model's week). It only shows; pausing and shutting down across sessions go through the band, as below.

![The sessions overview in the desktop app: on top the usage windows (5-hour limit 11 %, weekly limit 52 %, Fable weekly limit 23 %, each with the time it resets); then ten sessions: this one working for 1 minute, five idle (two with the cache expired, one with runs in the background), four paused for 12 hours 40 minutes; each with its context against its threshold, its cache (time left or expired) and keep-warm, those with a warm cache also with the model](docs/sessions-pane.png)

- **Pause** stays with its own session unless you say otherwise. Where other sessions have work running, the pause
  request lists them, and Claude asks once, in the same question as about its own long tasks: this session only, or
  all of them, and for each session at work whether its runs end now or finish first.
- **Shutdown** always takes them; Claude only asks, for each session at work, whether its runs end now or are waited
  for.
- Claude passes your answer on through a second tool, `pause_sessions`. From then on the band turns question dialogs
  away until the pause is over: what Claude still wants to ask waits for “continue”.
- The other sessions take the request up within 15 seconds. One with no run, no prompt being worked on and no dialog
  open counts as paused at once and shows **Resume**, without a prompt. One at work gets the pause with no question to
  ask (“ask them nothing now and show no dialog”), its runs ended or let finish as you answered; its status row says
  where the pause came from (`Paused for 3 min · from repo-a`: the other session's title where it has one, else its
  folder).
- The shutdown waits for the sessions still at work (`Shutdown waits for 1 session: repo-b`): for runs you chose to
  wait for without limit, for a session that never took the request up 15 minutes at most, and not at all for one whose
  sign of life stopped. Then it counts down 5 minutes.
- **Cancel** calls the shutdown off everywhere. The sessions it paused carry on by themselves (since 0.11.0), also
  one still pausing; the session where you pressed Shutdown stays paused until **Resume**, and one paused before stays
  paused. It stands in every band while a shutdown is under
  way, also in a session other than the one that runs it (since 0.11.0): that one calls it off at its next look, within
  15 seconds, and in any case right before the command. **Resume** where you pressed Pause or Shutdown picks
  the other sessions back up too; **Resume** in one of them picks up that one alone.
- Sessions without the mod, or with a version before 0.9.4, are not paused: the status row counts the ones at work
  (`1 more session is at work without the mod and is not paused`). A session opened after the request was decided is
  no part of it.

## Keep-warm

The prompt cache holds the conversation for 5 minutes or 1 hour after the last request reads it. When it has run out,
the next request writes all of it again: 1.25 times (5 minutes) or 2 times (1 hour) the normal input price, where a
read costs a tenth of it or less. With **Keep-warm** checked the mod refreshes the cache shortly before it runs out:

- **When:** a minute before the end of a 5-minute cache, five minutes before the end of a 1-hour cache.
- **How:** one question over the conversation as its last request sent it (`$.model.fork`, through the session's own
  client and login). The API reads all of it from the cache, which keeps the cache for another full lifetime. The
  question is fixed text, in English whatever the language (“… Reply with OK and nothing else.”, in
  [`hooks/register.tsx`](hooks/register.tsx)); it may call no tool, and
  question and answer stay out of the conversation. Each refresh writes a dim line: the tokens read from the cache, the
  tokens of the reply, and what going on now would save.
- **What it saves:** each refresh's line ends with what going on now would save against building the cache again,
  as a share and in input tokens' worth (“…; continuing now saves ≈ 92 % (≈ 835,500 input tokens' worth)”). When you
  are back, the first request that reads that cache confirms it in a line (“↻ Keep-warm saved ≈ 92 % (≈ 835,500 input
  tokens' worth): 2 refreshes instead of rebuilding the cache.”). Where the cache lapses unused (keep-warm ended or was
  switched off, and nobody went on before its lifetime ran out), or keep-warm finds it already gone, a line says what
  the refreshes cost for nothing.
- **What it would have saved:** with keep-warm off, the request that writes a lapsed cache again says what keep-warm
  would have saved, where it would have bridged the gap within its idle span (“Keep-warm would have saved ≈ 90 % here
  (≈ 269,900 input tokens' worth): the cache had expired and was written again; 3 refreshes would have kept it
  warm.”).
- **The prices:** a cache read is priced at the session model's rate: a tenth of the input price, on
  Claude Opus 5.5 a twentieth, on Claude Fable 5.1 and Mythos 5.1 a fortieth (a model the mod does not know at a
  tenth, which rather understates the saving); a write at 1.25 times (5-minute cache) or twice (1-hour cache); the
  reply at five times.
- **While Claude works** (its turn runs, with a long run or a subagent in it, or a pause is being requested): for as
  long as it takes. A background run that goes on after the turn has ended counts as idle.
- **While the session is idle or paused, or Claude waits for you** (a permission prompt, a question): for 8 hours with the 1-hour cache (option `keepWarmHours`, 1 to 18), for 45 minutes with the 5-minute one,
  counted from the last request or input. Then the status row says “Keep-warm: stopped after 8 h without input”, and a line explains
  why: a forgotten session should not keep spending. Your next message builds the cache again and keep-warm takes
  over again.
- **When the cache is gone before its refresh** (the machine slept, say), keep-warm sends none and waits for the next
  request rather than build it afresh; the band shows the cache expired, and from 1.0.0 the status row says why
  (“Keep-warm: the cache had already expired”) until your next message. Should a refresh come back without reading
  the cache after all, keep-warm waits the same way, with the same row.
- **After `/compact` or a switch to another model** there is nothing to keep warm: the conversation, or the model, has
  no cache yet, and the next request writes the new one. The band shows the cache expired at once, and keep-warm says
  why it waits (“Keep-warm: waiting for the next request, as there is no cache yet after the compaction”, or “… after
  the model switch”). Where a switch forfeits a cache that
  was still warm, a line says what writing it again costs: the tokens and Claude Code's own estimate (“Model switched
  to claude-sonnet-5-5: … writes 180,000 tokens to the cache again, ≈ $0.72 (list price)”).
- **When the usage runs short:** once a usage window stands at 90 % or more (the 5-hour or weekly window of a
  subscription, or a gateway's spend limit), keep-warm refreshes nothing (“Keep-warm: stopped, usage at 92 %”), so it
  does not spend the last of it, and goes on by itself once the window starts over. A model's week (1.1.0, in the
  desktop app: Fable's) counts only where the session runs that model. The limits row shows each window with the
  time it resets where one is known; a session that reports no window, such as one on an API key, shows none.
- **Only answered requests count:** one that failed read nothing from the cache and starts nothing over.
- **On by default, then your switch alone:** a new session starts with keep-warm checked (with the option `keepWarm`
  set to `off`, unchecked). The mod never checks or unchecks it; your choice holds for this session: a restart or a
  resume keeps it, a new session and `/clear` start as the option says.
- **Off in scheduled tasks (1.2.0):** a session that one of the desktop app's scheduled tasks started begins
  unchecked, whatever the option says: nobody comes back to such a run, so a refresh would buy nothing. The mod asks
  the app at the session's start (below); until it answers, and wherever it cannot (Claude Code in a terminal), the
  option decides. Your switch works there as anywhere, and holds. Claude Code's own scheduled prompts in a session
  (`/loop`, `CronCreate`) and `claude -p` runs are not told apart: they start as the option says.

A refresh is a request of its own and is billed or counted like one: it reads the whole context from the cache, plus
a few tokens of reply. It pays off when the next request comes later than the cache would have lasted.

## Install

The mod is listed in the marketplace `darthsonic`, the catalog
[DarthSonic/claude-plugins](https://github.com/DarthSonic/claude-plugins); each plugin there lives in a repository of
its own. At the prompt of a Claude Code session in a terminal:

```
/plugin marketplace add DarthSonic/claude-plugins
/plugin install pulse-and-pause@darthsonic
```

Pick a scope (user: every project). The same from a shell:

```
claude plugin marketplace add DarthSonic/claude-plugins
claude plugin install pulse-and-pause@darthsonic --scope user
```

A mod installed at the user scope from a terminal also loads in the Claude desktop app's Code tab.

**Coming from `cache-wetter`** (the name up to 0.5.0): remove it first, with
`claude plugin uninstall cache-wetter@cache-wetter` and `claude plugin marketplace remove cache-wetter`. Its state file
(`~/.claude/cache-wetter/`) is not carried over and can be deleted.

**After an update, open a new session.** The desktop app hands the mod to a session when the session starts;
`/reload-plugins` does not swap it there. Which version a session runs is written to `codeVersion` in
`~/.claude/pulse-and-pause/state.json` at every load.

## Settings

| Option | Default | What it does |
| --- | --- | --- |
| `language` | `auto` | `de` or `en` for the band, the toasts and the requests and notes Claude gets; the mod's tool descriptions, keep-warm's question and the tools' own answers (but for a pause or shutdown request, the list of other sessions or a help line they hand on) are English in either. `auto` follows `LC_ALL` / `LC_MESSAGES` / `LANG`, then the system locale (on Windows, where `LANG` is usually unset). |
| `askAboveMinutes` | `5` | From which remaining time of a running task Claude asks at a pause. |
| `keepWarm` | `on` | Whether a new session starts with keep-warm checked; `off` starts it unchecked. A run of one of the desktop app's scheduled tasks starts unchecked either way (1.2.0). |
| `keepWarmHours` | `8` | How long keep-warm goes on with the 1-hour cache in a session nobody works in: 1 to 18 hours. Up to 18 a refresh costs less than building the cache again (a tenth of the input price or less, on Opus 5.5 a twentieth, against twice); about 16 keeps it warm overnight. The 5-minute cache keeps 45 minutes. |
| `notifications` | `on` | A notification as the shutdown countdown starts; `off` sends none. |
| `taskProgress` | `on` | The task rows: Claude's task list or plan, and the runs in flight; `off` shows neither and reads no task list or plan; the background runs the Stop hook reports are still read, for the pause and the other sessions. |
| `usageLimits` | `always` | The limits row (1.1.0): `always` every window, `warn` only those from 80 % on, `off` none. The mod reads the windows either way: keep-warm stops at 90 %, and the sessions overview lists them all. |
| `shutdownMode` | `shutdown` | What the shutdown button does: `shutdown`, `sleep` (standby) or `hibernate`; the button is named after it. |

Set them with `/plugin configure pulse-and-pause@darthsonic`, or in `~/.claude/settings.json`:

```json
"pluginConfigs": {
  "pulse-and-pause@darthsonic": { "options": { "language": "en", "askAboveMinutes": 10 } }
}
```

## Sharing the band with other mods

The space above the prompt is one site with a chain of mods. A mod that returns only its own band hides every mod
beneath it in the chain, and the load order — not the mod — decides which comes first. pulse-and-pause calls the rest of
the chain and stacks what comes back below its own row, with a row gap that only appears between the two. Another mod
that does the same (for example [savvy-progress](https://github.com/JohnnyVizz/claude-kit) since 1.2.1) shows
together with it in either order.

## Where the values come from

- **Cache lifetime (5 min / 1 h):** `$.session.usage()` names it (`promptCache.ttl`) from the session's first response
  on; read at the start and with each request of the main conversation (since 1.2.2). Where Claude Code names none, the
  session's transcript, which records every cache write split by lifetime (`ephemeral_5m_input_tokens`,
  `ephemeral_1h_input_tokens`): the latest response that wrote anything decides, without what it wrote after a call of
  the advisor, which is for five minutes in every session. A transcript over 3.5 MiB is not read (since Claude Code
  2.1.300 a transcript also records each request's system prompt and tools, so a long session gets there early). On a
  model switch the switch's own report decides, and a resumed session's start tells it when its last response is 5 to
  60 minutes old (whether Claude Code calls the cache likely expired). Until a reading of its own, a session shows the
  lifetime last seen: plainly when a session read it within the last day (it follows your account's setting, not the
  session), else with `?`.
- **Hit rate and time of the last response:** from every model request of the main conversation; in a resumed session,
  until its first request, from the session start's report of how long ago the last response was.
- **Context and threshold:** `$.session.usage()`; the threshold from the local estimate (no API request).
- **Usage limits (1.1.0):** in the desktop app from the app's own MCP server, `ccd_session_mgmt`, tool `get_usage`:
  the figures of the app's usage card, the 5 hours, the week and each model's week with when each starts over. Asked
  at the session's start, every five minutes, when a reading of Claude Code's moves a whole point, and once a window
  has started over: other sessions, claude.ai and the phone spend the same limits. Where that server is absent (Claude
  Code in a terminal) or has not answered for eleven minutes, Claude Code's own readings stand, the 5 hours and the
  week as the last response reported them.
- **Whether a scheduled task started the session (1.2.0):** in the desktop app from the same server, tool
  `get_session` for `self`: the session's record names the scheduled task that started it (`scheduledTaskId`). Asked
  at the session's start (again when the mod is read anew, not after `/clear`), and every five seconds for a minute
  while no answer comes.

## What the mod does on your machine

An independent catalogue, [awesome-claude-code-mods](https://mods.aidojo.si/mods/DarthSonic--pulse-and-pause--pulse-and-pause/), scans the mod and records what it can reach:
[![reach](https://raw.githubusercontent.com/karanb192/awesome-claude-code-mods/main/badges/DarthSonic--pulse-and-pause--pulse-and-pause-reach.svg)](https://mods.aidojo.si/mods/DarthSonic--pulse-and-pause--pulse-and-pause/)
[![validates](https://raw.githubusercontent.com/karanb192/awesome-claude-code-mods/main/badges/DarthSonic--pulse-and-pause--pulse-and-pause-validates.svg)](https://mods.aidojo.si/mods/DarthSonic--pulse-and-pause--pulse-and-pause/)

pulse-and-pause makes no network requests of its own but for keep-warm's refreshes, asks the desktop app's own MCP
server for the usage limits (below, under Environment and settings), and starts programs only for the shutdown
button (below). What it hands Claude enters the conversation like anything else you send:

| What | When | Exactly |
| --- | --- | --- |
| a prompt in your name | you press **Pause** while Claude is idle | the pause request: fixed text from [`hooks/pause.ts`](hooks/pause.ts), with your `askAboveMinutes` |
| the same, with a note, as a tool's answer | Claude calls `schedule_shutdown` for as soon as possible while the session runs | the pause request and a fixed note that the computer goes off afterwards |
| a prompt in your name | you press **Resume**; in a session another one paused while it was at work, also when that pause ends there or its shutdown is cancelled | “continue” (in German „weitermachen“) |
| a row in the conversation | you press **Pause** while Claude works, or **Resume** | the pause request; a fixed note that the pause is over, with its length in minutes |
| a note added to your prompt | a pause is requested or on, or you type “pause” or “continue” | a fixed note (the request, “the session is paused”, “the pause is over”); the text you typed is never changed, and no prompt is held back |
| the slash command `/compact` | you press **Compact** while Claude works, or in the desktop app | queued like a typed `/compact`; otherwise the button compacts through the session's own compaction call |
| the Stop hook's answer | Claude stops before it read the pause request | Claude goes on once, with the pause request as the reason |
| a list in the pause or shutdown request | you press **Pause**, or Claude calls `schedule_shutdown` for as soon as possible, while other sessions are at work | each one's short id and folder, how long Claude has been working there, its background runs as its sign of life names them and whether it waits for an approval or answer, from their signs of life; then the question to ask you and the tool to pass the answer on |
| a prompt or a row in your name | another session's pause (where you answered that all pause) or shutdown reaches a session at work | the pause from another session: fixed text from [`hooks/sessions.ts`](hooks/sessions.ts), naming that session's folder and whether the runs end or finish; ask nothing now |
| a tool Claude can call, `pause_sessions` | Claude passes on your answer about the other sessions | listed with a fixed description; a call writes the answer into `request.json`, turns question dialogs away until the pause is over and, with this session paused already, starts the shutdown's wait for the others |
| a dialog turned away | a question dialog once the pause's question is answered, or in a session paused from another | refused with fixed text: keep the question for “continue” |
| an approval turned away | a step that would ask for your approval, a subagent's too, from the press of **Pause**, or once a shutdown is settled, until the pause is over (or in a session paused from another) | refused with fixed text from [`hooks/sessions.ts`](hooks/sessions.ts): do not run it, note it in the pause state and repeat it after “continue” |
| a tool Claude can call, `pause_state` | Claude has paused the session, or picks the paused work back up | listed for Claude with a fixed description (in [`hooks/pause.ts`](hooks/pause.ts)); a call sets the band's pause state, the state file and `request.json`, and the mod answers it itself; `paused` starts the wait and countdown of a shutdown asked for, `running` calls such a shutdown off and has the sessions this pause took along carry on |
| a prompt in your name | you press **Shutdown** | the question when: fixed text from [`hooks/sessions.ts`](hooks/sessions.ts) |
| a prompt in your name | you press the **!** in a run row | the question where a line for estimates should go: fixed text from [`hooks/sessions.ts`](hooks/sessions.ts) with the line to add, ask first, commit nothing |
| a tool Claude can call, `schedule_shutdown` | you answered when, or asked in words to shut down, sleep or hibernate | listed with a fixed description (in [`hooks/sessions.ts`](hooks/sessions.ts)); now: the pause and shutdown as above; at a time: a plan in the state file, the answer fixed text |
| a note to a session at work, a note added to your prompt | a shutdown is planned | fixed text: the time, start only what finishes before it, ask nothing, save the state; half an hour before, a reminder; at the time, the pause |
| a note to a session at work, a note added to your prompt | a planned shutdown is cancelled | fixed text from [`hooks/sessions.ts`](hooks/sessions.ts): questions and approvals work again, carry on as usual |
| a question or an approval turned away | from the plan until its time, in every session | refused with fixed text: keep it for after the restart and note it |
| a shell command turned away | Claude runs a command that powers the computer off, sends it to sleep or hibernates it | refused with fixed text: use `schedule_shutdown` |
| a question beside the conversation | **Keep-warm** is checked and the cache is about to run out | a model request over the conversation as its last request sent it, through the session's own client: fixed text asking for “OK”, no tools; the answer is discarded and stays out of the conversation |

No file content or transcript text goes into these texts, and of your settings only the value of `askAboveMinutes`;
`language` and `shutdownMode` choose among the fixed texts. The texts about other sessions name their folders (a
plan's note, the folder of the session that planned it) and their background runs as their signs of life name them
([Other sessions](#other-sessions)). Keep-warm's request carries the conversation the
session sends with every request anyway, to the same API.

**Files.** The mod writes two files, `~/.claude/pulse-and-pause/state.json` and, for a pause or
shutdown across sessions, `request.json` beside it (below), and no other: no settings, instructions, hooks or build
files. It also hands Claude Code the version it runs to keep (`$.store.set`), and from 1.0.0 the count of compactions
with the last one's time and token counts, which Claude Code keeps in the session's transcript so that a resume brings
it back (`lasts: "transcript"`; Claude can read it there with its file tools). It reads those files, the session's
transcript when it is at most 3.5 MiB (for the cache lifetime and the time of the last response), and the file names
and times — not the contents — in `~/.claude/projects/*/`, to drop the pauses of deleted sessions and, during a
shutdown, to count the sessions at work without the mod. It asks whether its two files exist and, on Linux and
macOS, whether the programs below do at their paths (`$.fs.exists`). The paths start with your home folder, read from `USERPROFILE` or `HOME`, so they are not fixed text in the code; the rest of each path is.

**Programs.** At each session start, and when a shutdown is asked for with no answer for the current mode at hand (as
under **What it needs**), it checks whether the shutdown button can work, with commands that only read: on Windows
`whoami /priv`, for standby also `powercfg /a`, for hibernation also
`reg query HKLM\SYSTEM\CurrentControlSet\Control\Power /v HibernateEnabled`; elsewhere `uname -s`, then
`loginctl can-power-off` (Linux) and `sudo -n -l shutdown`, which asks for no password and runs nothing, for standby
or hibernation `loginctl can-suspend` or `can-hibernate` (Linux). Only after Claude called `schedule_shutdown` (on
your answer to the button's question, or on your own words), once its time has come, the sessions are paused and the
countdown has run out (5 minutes, one minute for a planned shutdown) does it run the one command for your system and
the option `shutdownMode`:

| System | `shutdown` | `sleep` | `hibernate` |
| --- | --- | --- | --- |
| Windows | `shutdown /s /f /t 10 /d p:0:0 /c "pulse-and-pause: the session is paused, shut down from the band"` | `powershell -NoProfile -NonInteractive -Command "Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.Application]::SetSuspendState('Suspend', $false, $false)"` | `shutdown /h` |
| Linux | `systemctl poweroff`, else `sudo -n shutdown -h now` | `systemctl suspend` | `systemctl hibernate` |
| macOS | `sudo -n shutdown -h now` | `pmset sleepnow` | (none) |

It starts no other program, and each one by its full path in the system's own folders (`%SystemRoot%\System32` on
Windows, Windows PowerShell from `WindowsPowerShell\v1.0` in it, read from the environment variable `SystemRoot`, so
that path is not fixed text in the code; `/usr/bin` or `/bin` elsewhere), on Windows with the program's own folder as
the working folder, elsewhere with `/`: a program of the same name in the session's folder or on your PATH is not run in its
place. Only `sudo` is given a program by name, `shutdown`, and finds it by its own rules (`secure_path` where the
sudoers file sets one). **Nothing the mod reads goes to a program:** every argument is the fixed text above, written
in [`hooks/shutdown.ts`](hooks/shutdown.ts) and [`hooks/register.tsx`](hooks/register.tsx); no file content,
transcript text, prompt or setting reaches a command line. A program's output is read only for its answer (whether
the button can work), and the first line of an error is shown in the band and its log, nowhere else.

**Notifications.** As the shutdown countdown starts, the mod raises one notification through Claude Code's own
channel, the one your `preferredNotifChannel` setting names: “Shutdown in 5 min” (“in 1 min” for a planned shutdown)
and the session's folder name, fixed text otherwise. Terminals that show notifications (iTerm2, kitty, Ghostty) show it; elsewhere it is at most the bell.
The desktop app draws no terminal: there nothing comes, and the app reports the pause itself, which is when the
countdown starts. The mod starts no program for it; the option `notifications` turns it off.

**Environment and settings.** It reads `USERPROFILE` / `HOME` (where the home folder is), `LC_ALL` / `LC_MESSAGES` /
`LANG` (the language), `OS` (whether it runs on Windows) and `SystemRoot` (where Windows' own programs are). It reads no Claude Code settings and no credentials; the
usage windows come from Claude Code itself, as its status line shows them, and in the desktop app from the app's own
MCP server (1.1.0): every five minutes, and on the occasions under “Where the values come from”, the mod calls its
tool `get_usage` with no arguments (`$.mcp.connect('ccd_session_mgmt')`, then `$.mcp.call`). That tool only reads;
the mod keeps of its answer the windows' names, shares and reset times, in the session's state, and sends none of it
anywhere. No request of the mod's own asks the API for them. At a session's start (1.2.0) it calls that server's tool
`get_session` with `{ session_id: 'self' }`, which also only reads, and keeps of the answer only whether it names a
scheduled task, in the module's memory: nothing of it is written or sent.

**Hooks.** `session.start` reads the language, takes the pause, keep-warm and the cache lifetime last seen from the
state file, starts the band's timers and the sign of life, registers the mod's three tools, notes the version it runs
(`$.store.set` and the state file), runs the checks above, measures the context, asks the desktop app for the usage
limits (1.1.0) and whether a scheduled task started the session (1.2.0), and reads the transcript.
`classic.SessionStart`, which comes again at every new start of the session (resume, `/compact`, `/clear`), takes the
transcript path, the session's id and title and the time since the last response, takes this session's pause and
keep-warm from the state file, asks the desktop app about a scheduled task where `session.start` has not, starts the
timers, registers the tools, runs the checks and, ten seconds on, drops what the state file holds of deleted
sessions. The
`prompt.submit` and `classic.Stop` hooks act as in the table above, `turn.start` hands over the note that a planned
shutdown is cancelled, and `tool.call` answers the mod's own tools, turns a question dialog away where the table
says, and turns away a shell command that powers the computer off; `classic.PermissionRequest` turns away a permission prompt during a pause or before a
planned shutdown, a subagent's too; it changes no other answer and allows nothing. Every other
hook only reads and passes its event
on unchanged: `classic.UserPromptSubmit` (the session's title),
`classic.Stop` (transcript path, running background tasks and which are subagents), `tool.call` on the task tools
(`TaskCreate`, `TaskUpdate`, `TaskList`, `TodoWrite`) and the desktop app's plan (`mcp__ccd_turn__update_plan`) for the
task row, and on Bash and PowerShell for the run rows (the description, or the command's first line where there is
none, and whether the result says it runs in the background), on `Agent` for the run rows (1.0.0: the description and
type, whether Claude waits for the subagent or it runs in the background, and the subagent's id the answer names; the
mod reads the subagents' states with `$.agent.list()`), `prompt.submit` (a background run's notice that it ended, by its text), `classic.PostModelSwitch` (the cache lifetime, and
whether the model changed), `classic.Notification` (a permission prompt waits for you), `tool.call` otherwise (when a call of the
conversation has run, and when a question to you is answered), `turn.step` (token counts, the model it names, and when a request reads
the cache; after each the mod asks `$.session.usage()` for the cache lifetime, 1.2.2) and `session.measure` (token counts, the window the session compacts at, and the usage windows of a subscription), `turn.complete`, `session.end`, `session.attach` (1.0.1: the desktop app or a
phone joins the session, as on switching to it; the band then shows its version, and nothing of the event is read), and `session.compact`
(whether the main conversation compacted, on its own or not, and its counts before and after, for the status row, the
count after also as the context until the first response after it;
after one you started it logs the summary as lines the model does not read). The `turn.step` hook runs on each request of a turn,
a subagent's too, and acts only on those of the main conversation: it notes when the request goes out, then reads the
response's token counts and model, and the cache lifetime. It changes nothing in the request or in Claude's reply, passes the reply on piece by
piece as it streams, adds no tool call and changes none, and takes no permission decision. The `ui.render` hook draws the
band (in the desktop app only once the conversation has begun, 1.2.2: for that the mod asks `$.session.messages` for the
last message, and looks only at whether there is one), the sessions overview and stacks the bands of other mods beneath it; `ui.press` opens the overview when you
press **Sessions**.

### Check it yourself

You can list what the mod hooks and calls yourself. Clone the repository and validate it:

```
git clone https://github.com/DarthSonic/pulse-and-pause
claude plugin validate --strict pulse-and-pause
```

The report lists the hooks the mod registers, the calls it makes through Claude Code's mod API (such as
`$.process.run`, `$.fs.write`, `$.prompt.submit` and `$.model.fork`), the environment variables it reads and the
session state it keeps. Its note “Hosts not declared” is expected: the mod opens no connection itself and declares no
hosts; keep-warm's refreshes go through the session's own client (`$.model.fork`). To run its tests:
`claude plugin test pulse-and-pause`.

## State file

`~/.claude/pulse-and-pause/state.json` holds the paused sessions and the sessions where you switched keep-warm on or
off (by session id), the cache lifetime last seen and the version last loaded. It keeps at most the 200
latest of each, and ten seconds after a session starts it drops what it holds of deleted sessions (no transcript left
under `~/.claude/projects/`); when in doubt it drops nothing. It also notes, by working folder, when the **!** question
was asked there or a run there carried an estimate (`estimateRuleAsked`, `estimateSeen`), so the **!** does not come
back there; these entries are kept without such a limit. Only the mod reads the file. The model never sees it whole;
what reaches Claude of it is what the table above names.

It also holds each session's sign of life (`liveSessions`, see [Other sessions](#other-sessions)): written every 15
seconds, taken out when the session ends, forgotten an hour after its last one; with its folder, pause, running work,
context, cache, model and title (for the overview and the other sessions). A planned shutdown
(`shutdownPlan`: time, mode, the planning session, its folder and title) stays in it until it fires, is cancelled or lapses,
and a **Cancel** pressed in another session's band marks the shutdown it calls off (`shutdownCancel`).
`request.json` beside it holds the last pause or shutdown across sessions; only the session that made it writes it.

Every session writes the file, each by reading it, changing it and writing it whole. So that two writing at the same
moment lose nothing, a write is looked at again a quarter of a second later and made again where another session's
write took its change back; a file caught half-written is read again, every 150 ms for about ten seconds. Should it
still not read then, the session writes it anew from what it read of it last, with its change; only what other
sessions entered since is lost. At its start a session reads its pause and its keep-warm switch again in the same way
while the file does not read, and shows what the option says until then; a press meanwhile stands.

## Requirements

The mod works without it, but with far fewer interruptions in the permission mode **Auto**: during a pause and before
a planned shutdown it turns away every permission prompt, and in Auto Claude Code's own check settles most steps
itself, so fewer of them wait.

Claude Code with mods (function-hook plugins), early access, checked with **2.1.317** (desktop app) and **2.1.346** (CLI). The mod API
moves between releases; the CI runs validation and the tests against a pinned version (**2.1.346**).

Where an organization manages Claude Code, the hooks on `classic.SessionStart`, `classic.Stop`,
`classic.Notification`, `classic.PostModelSwitch`, `classic.UserPromptSubmit`, `classic.PermissionRequest` and `session.compact` run only for plugins the organization lists in
managed settings. A self-installed copy then never sees Claude stop, so the pause stays at “Preparing the pause …”
unless Claude reports it through `pause_state`, the cache
lifetime is not read off the transcript, no summary is logged after `/compact` and no compaction shows in the status
row, keep-warm counts an open
permission prompt as work and goes on after a compaction or a switch of model until a refresh finds the cache cold,
and a permission prompt during a pause or before a planned shutdown is not turned away.

**Projects** (beta in the desktop app and at claude.ai/code) start their threads as cloud sessions by default, and
those do not load plugins installed on your computer
([Projects](https://code.claude.com/docs/en/claude-projects)): there is no band, no pause and no keep-warm, and a
shutdown neither waits for them nor pauses them (they run on in the cloud). A thread you have Claude run on your
computer (**Work locally**) uses what is installed there and should load the mod; that is not tested yet.

## Development

```
claude plugin validate --strict .
claude plugin test .
```

The tests (`tests/`) run in Claude Code's own test kit on the terminal and desktop surfaces and pin the language or
accept both, so they do not depend on the machine's locale. A change reaches your own sessions after a version bump in
`.claude-plugin/plugin.json`, `claude plugin update pulse-and-pause@darthsonic` and a new session.

How to try a change from a clone and open a pull request: [CONTRIBUTING.md](CONTRIBUTING.md).

## Support

Questions, bugs and ideas: [GitHub issues](https://github.com/DarthSonic/pulse-and-pause/issues). The
mod needs no account and no sample data: install it and open a session. Report a security problem privately, as
[SECURITY.md](SECURITY.md) describes, not in an issue. What comes next: [ROADMAP.md](ROADMAP.md).

If the band saves you time or cache, you can support its development through
[GitHub Sponsors](https://github.com/sponsors/DarthSonic) or, without a GitHub account, on
[Ko-fi](https://ko-fi.com/darthsonic).

## Credits

pulse-and-pause is based on an idea by Julian Ivanov ([KI-Automatisierungs-Community](https://ki-automatisierungs-community.de/)).
Some of keep-warm's rules follow [cachebeat](https://github.com/ARahim3/cachebeat) by ARahim3, which keeps the cache
warm with a Stop hook that wakes Claude.

Written with Claude Code (Claude Opus 5.5); reviewed, tested and maintained by Sven Moderow.

## License

[MIT](LICENSE) © 2026 Sven Moderow
