---
name: ultimate-design
description: >
  Design system and workflow for creating highly interactive, creative, dark "mission-control /
  observatory" style web experiences — workspace atlases, dashboards, data explorers, personal
  command centers, developer-tool sites, and immersive portfolio/landing pages. Use this skill
  whenever the user asks to design or build a creative interactive website, dashboard, explorer,
  hub, or atlas — especially a cinematic dark aesthetic, node graphs, path/file explorers,
  command palettes, scroll-driven storytelling, or playful-but-precise data UI.
  Trigger phrases include: "interactive site", "creative dashboard", "command center",
  "workspace atlas", "explorer", "hub for all my ...", "make it interactive and creative".
  Produces a complete design document set (global design.md + per-page designs) ready for
  implementation agents, with exact tokens, animation specs, and asset manifests.
  Do NOT use for: light-themed corporate brochure sites, print documents, or simple
  one-page static sites with no interactivity.
---

# Ultimate Design — Interactive Observatory Design System

A reusable design language + workflow for creative, interactive, dark-first web experiences.
Generalized for any explorer/dashboard/hub/atlas site.

## Core Identity

**Mood: "observatory meets mission control."** Dark space-like canvas, glowing networks of
entities, terminal-precision mono typography for data/paths, editorial display type for
headlines. Every entity feels like a coordinate in a constellation. Playful but precise —
like a beautifully engineered internal tool, not a marketing page.

Five non-negotiable principles:

1. **Every data element is interactive** — hover reveals, click copies/navigates, keyboard
   navigable. Nothing on screen is dead decoration.
2. **Honesty by design** — if content is illustrative/symbolic (inaccessible data, mock
   entries), caption it explicitly. Never let decoration impersonate real data.
3. **One consistent color language** — categories map to accent colors once, then that
   mapping is honored on every page (cards, tags, graph nodes, legends, toasts).
4. **Performance guardrails** — max ~8 animated elements per viewport; WebGL/particles in
   ONE hero only, with a static image fallback; subpages use CSS gradient/noise backgrounds.
5. **Mono = machine, display = human** — paths, counts, timestamps, and labels in a mono
   font; prose and headlines in display/body fonts. Never mix roles.

## Workflow

1. **Read references.** Before writing any design doc, read:
   - `references/design-tokens.md` — the full token system (palette, typography, spacing,
     motion, category-color mapping, gradients) + how to derive a variant palette.
   - `references/interaction-patterns.md` — catalog of 15+ signature interactive patterns
     (what they are, when to use, key parameters, implementation notes).
   - `references/design-doc-template.md` — the output document format.
2. **Scope the content model.** List the real entities (projects, paths, datasets, people,
   events), their categories, and counts. Design follows the content model — never invent
   entities the user didn't provide or clearly imply.
3. **Choose signatures.** Pick 1 hero-level signature (WebGL/particles OR pinned scroll
   sequence — never both heavy) + 3–5 mid-level patterns from the interaction catalog.
4. **Write the design docs.** Follow the template exactly: global `design.md` (tokens,
   typography, animation style, shared components, dependencies, page list, asset manifest)
   + one file per page with section-by-section specs (layout, content, exact copy direction,
   animation parameters with concrete values).
5. **Specify, don't vibe.** Every animation gets duration/easing/trigger values; every color
   a hex token; every interaction a defined result. Implementation agents must be able to
   build without guessing.

## Output Contract

Write all design files to the requested design directory (default: a `design/` folder in the project):

- `design.md` — global design document (follow `references/design-doc-template.md`)
- `<page>.md` — one per page, named by topic

Quality bar (self-check before finishing):

- [ ] Category→color mapping table exists and is used by every page spec
- [ ] Every animation has concrete parameters (duration, easing, trigger, stagger)
- [ ] WebGL confined to one hero with a declared fallback asset
- [ ] Asset manifest lists every generated media file with prompt-ready descriptions
- [ ] Navbar positioning decided (fixed vs sticky) and the offset contract stated
- [ ] Shared components enumerated with exact file paths for implementation agents
- [ ] All symbolic/illustrative content is captioned as such in the specs
- [ ] Every page specs loading, empty, and error states (not just the happy path)
- [ ] Accessibility contract present: keyboard alternative for every canvas/graph,
      reduced-motion behavior for all motion systems (Lenis/GSAP/reveals, not just
      decorative drift), visible focus states, and the ring cursor's keyboard equivalent
- [ ] Detail-surface decision stated per entity: drawer for quick dossiers, full page
      when long-form reading or deep sub-content exists — never a drawer for essay-length content

## Anti-Patterns (do not do these)

- Blue-purple gradient backgrounds, glassmorphism overload, or Google-style flat design.
- More than one pinned scroll sequence per site.
- Particle/WebGL canvases on subpages.
- Lorem ipsum or invented data presented as real.
- Light-mode toggle for this aesthetic — commit to the dark theme.
- Vague specs like "add some animation" — always concrete values.
