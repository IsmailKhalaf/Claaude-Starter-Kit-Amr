---
name: pp
description: Use when the user types /pp, or asks to turn what they wrote into a proper prompt, rewrite a rough ask so Claude understands it, clean up a vague or rambling request, or "make this a better prompt" before running it.
---

# pp — Prompt Polisher

Turn whatever the user wrote into a prompt another Claude can execute without guessing.

## What you produce

Two things, in this order, and nothing else:

1. A fenced code block containing the finished prompt — copy-paste ready.
2. Below it, at most 3 short lines, each starting `Assumed:` or `Missing:` — gaps you filled in, or things you could not resolve.

Do not execute the prompt. Do not ask clarifying questions first. Do not explain the rewrite.

## Where the input comes from

| Situation | Input is |
|---|---|
| Text follows `/pp` | That text |
| Nothing follows `/pp` | The user's previous message |
| A file path or pasted block is given | That file's / block's content |

## Shape of the generated prompt

Write it in second person, addressed to Claude ("Read…", "Produce…"). Include these sections, skipping any where you have nothing real to say:

- **Goal** — one sentence: what "done" looks like.
- **Context** — facts Claude needs: file paths, names, systems, prior decisions, audience. Pull from the current session when relevant.
- **Task** — numbered steps or requirements, concrete and checkable.
- **Output** — format, length, and where it goes (file, Slack message, terminal).
- **Constraints** — must-nots, boundaries, what to leave alone.

## Rules for the rewrite

- Keep every specific the user gave: names, numbers, paths, dates, tone. Never drop a detail to make it tidier.
- Fill obvious gaps from session context, then name the fill in the `Assumed:` line.
- If something is ambiguous and it changes the work, resolve it *inside* the prompt as an explicit instruction ("If the sheet already has that row, update it; otherwise append") rather than leaving it vague.
- Match length to the request. A one-line ask gets a short prompt, not five headings.
- Preserve the user's own words for domain-specific things — don't translate them into generic phrasing.
- Make success checkable: prefer "list the 5 fields" over "be thorough".

## Quick reference

| Input | The prompt gets |
|---|---|
| Vague ("make it better") | Explicit success criteria in Goal |
| Multi-part ramble | Numbered Task steps, in the order stated |
| No format stated | Output section with a concrete default, flagged `Assumed:` |
| A decision the user already made | Constraints, phrased as fixed |
| A recurring or scheduled ask | Trigger condition stated in Context |

## Common mistakes

- Answering the request instead of writing the prompt for it.
- Padding with "You are a world-class expert…" boilerplate that carries no information.
- Restating the user's sentence with headings on top — the prompt must add specificity, not formatting.
- Asking a question instead of assuming and labeling the assumption.
- Burying the actual instruction under context.
