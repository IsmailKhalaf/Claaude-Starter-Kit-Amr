---
name: progress
description: Report current task progress as a percentage with an estimated time
  remaining. Use when the user types /progress or asks "how far along are you",
  "what's left", "how much time until it's done", "is it ready yet".
---

# Progress report

Produce a short, honest status: a completion percentage, what's running right
now, and an estimated time left. Never guess a number — every percentage must
trace to observed evidence.

## Gather evidence first (always, before answering)

Run these checks before answering, don't just eyeball the conversation:

1. **Task list** — Check the current todo/task list tracked for this session
   (the TodoWrite-style list Claude Code maintains). Count items marked
   completed vs. total, and note which one is `in_progress`.
2. **Live processes** — Confirm work is actually happening, don't just trust
   the todo list's stated state.
   ```powershell
   Get-Process ffmpeg,python,node,npm,pwsh,git -ErrorAction SilentlyContinue |
     Select-Object Id, ProcessName, CPU, StartTime
   ```
   If a relevant process is alive, compute its elapsed runtime
   (`(Get-Date) - StartTime`) and treat that as elapsed time for the current
   step.
3. **Background shells/agents** — If any commands were launched in the
   background, check their latest output for progress markers (explicit
   percentages, "Step X of Y", recent log lines, error text).
4. **File system evidence** — If the task produces output files (builds,
   renders, exports, test reports), check whether the expected files exist
   yet, and their sizes/timestamps, as a secondary signal.

## Compute the percentage

- Percentage = completed steps / total steps, weighted by how big each
  remaining step actually looks — don't treat a 5-minute step and a 2-hour
  step as equal.
- If there is no todo list yet, say so explicitly rather than inventing a
  number. Report "not enough evidence to estimate progress yet" plus whatever
  can actually be observed (e.g., a process running for N minutes).
- If the current step has been `in_progress` for a while, note the elapsed
  time. Only extrapolate a remaining-time estimate if there's a comparable
  precedent (a prior similar step's duration, a known output rate, a stated
  total). Otherwise say the remaining time is unknown rather than fabricating
  a number.

## Output format

Keep the answer to a few lines — no headers, no bullet-heavy report:

```
Progress: <percentage>% (<completed>/<total> steps done)
Now running: <current step / process name, with elapsed time if known>
Est. remaining: <estimate, or "unknown — no comparable data yet">
```

If nothing is running and no todo list exists, say plainly: "No active task
or todo list found in this session — nothing to report progress on."

## Rules

- Never state a percentage that can't be traced to one of the checks above.
- Never claim something is "almost done" without a concrete signal (last
  todo item in progress, process still consuming CPU, log showing a
  near-final step).
- If evidence conflicts (e.g., the todo list says done but a process is
  still running), report the conflict rather than silently picking one side.
