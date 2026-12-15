# Design Document Template — Ultimate Design System

The exact output format. Produce `design.md` (global) + one `<page>.md` per page.

---

## `design.md` — Global Design Document

Sections in this order:

```markdown
# Global Design — <Site Name>

## Concept
2–4 paragraphs: what the site is, the content model it organizes, the mood
("observatory meets mission control" or a stated variant), and the design's core metaphor.

## Color Palette
Token table (use design-tokens.md canonical palette or a derived variant) +
**Category color mapping** table: every content category → one accent color.

## Typography
Font trio, weights, full scale (desktop → mobile), eyebrow-label spec.

## Spacing Scale
Base grid, section padding, content widths, card/grid metrics.

## Animation Style
- Scroll engine (Lenis + ScrollTrigger usage)
- UI motion (Framer Motion conventions)
- Easing tokens (exact cubic-bezier / spring values)
- Signature motions (3–5 bullets with concrete parameters)
- Performance budget (≤8 animated elements/viewport; WebGL only in <named hero>; fallback)

## Scroll Behavior
Lenis config, reveal defaults, pinned sequences (max one — name it), sticky elements.

## Cursor Style
Default or ring cursor; touch-device behavior; the keyboard/focus equivalent for any
custom-cursor affordance.

## States & Accessibility (required)
- Per-page loading / empty / error state specs (skeletons, retry, offline note).
- Reduced-motion: one paragraph covering Lenis, GSAP pins, reveals, and ambient canvases.
- Keyboard: navigation order, graph/canvas alternatives (list view parity), Esc/arrow keys.
- Focus: visible focus rings in `--accent-cyan`, focus trap in modals/drawers.

## Shared Components
One subsection per shared component (Navbar, Footer, Command Palette, PathChip,
Detail Drawer, Toast system, Layout). For each: exact pixel/spacing values, behavior,
and the EXACT file path where it must be implemented (e.g. `src/components/Navbar.tsx`).
State the navbar positioning contract (fixed vs sticky + who owns the offset).

## Dependencies
Full package list with versions (react 19, tailwind 3.4.x, gsap, framer-motion, lenis,
three/@react-three/fiber/drei if a WebGL hero exists, lucide-react, react-router-dom).

## Page List
Table: file | route | one-line description.

## Assets
Manifest table: filename | generation-prompt-ready description | intended location |
dimensions | type (image/video/SVG). SVGs may be specified as hand-authored markup instead.
```

---

## `<page>.md` — Per-Page Design

One file per page, named by topic (`home.md`, `explorer.md`, ...). Structure:

```markdown
# <Page Name> — /<route>

## Page Purpose
1–2 sentences: what question this page answers.

## Sections
### Section 1: <name>
- Layout: exact structure (grid/flex, widths, paddings, responsive behavior)
- Content: actual copy direction — headline text, eyebrow text, body copy intent.
  Use real entities from the content model; caption anything illustrative.
- Interactions: every interactive element with its rest/hover/active states and result
- Animation: concrete parameters (duration, delay, easing, stagger, trigger point)
- Components used: which shared components + which page-local components (with file paths)

### Section 2: ...
(repeat for every section, top to bottom)

## Cross-Links
Where this page links to other pages and any query-param deep-link conventions
(e.g. `/projects?project=<slug>` opens that entity's drawer).

## Mobile Notes
Per-section responsive degradations.
```

---

## Quality Bar Recap

A design doc set is complete when an implementation agent can build the entire site without
asking a single question about color, spacing, copy intent, animation timing, file paths,
or component boundaries. If any value is "TBD", the doc is not done.
