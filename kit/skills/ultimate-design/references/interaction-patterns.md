# Interaction Patterns Catalog — Ultimate Design System

15+ proven interactive/creative patterns. For each: what it is, when to use it, key
parameters, implementation notes. Pick 1 hero-level signature + 3–5 mid-level patterns per
site. All patterns assume the token system in `design-tokens.md`.

---

## Hero-Level Signatures (choose ONE per site)

### 1. Particle Constellation Hero (WebGL)
Interactive 3D node graph as the hero: ~120–140 drifting particles with thin connecting
lines; a handful of larger category-tinted "entity" nodes; cursor repels nearby particles
and brightens links; camera zooms subtly on scroll scrub.
- **Use for:** network/graph-shaped content (projects, paths, teams, knowledge maps).
- **Params:** nodes 120–140; big nodes = one per content category (≤12); repel radius
  ~120px; link opacity 0.15 base → 0.6 near cursor; load reveal via staggered fade 0.8s.
- **Stack:** Three.js via @react-three/fiber + drei, lazy-loaded chunk.
- **Mandatory fallback:** static PNG render of the constellation when WebGL unavailable.

### 2. Pinned Scroll Flythrough
A ~160vh pinned section where scrolling "flies" through 3–5 stop cards (one per content
zone), with progress dots and parallax backdrop illustration.
- **Use for:** storytelling through 3–5 discrete zones/chapters.
- **Params:** pin length 150–170vh; 4 stops typical; GSAP ScrollTrigger; progress dots in
  mono font; backdrop is a static illustration, not WebGL.
- **Limit:** exactly ONE pinned sequence per site.

### 3. Isometric Atlas / Map Illustration
A flat, vector-like isometric "map" of the content domain (archipelago of entities, city of
buildings, circuit board) with dotted routes connecting regions; regions clickable.
- **Use for:** when the content is spatial/organizational; pairs well as fallback or
  backdrop for patterns 1–2.

---

## Mid-Level Patterns (choose 3–5)

### 4. Command Palette (⌘K / `/`)
Global fuzzy search over all entities, pages, and actions; grouped results with category
color dots; keyboard navigable (↑↓/Enter); recent searches in localStorage.
- **Params:** centered modal ≤640px, 16px radius; entrance scale 0.96→1 + fade, 180ms;
  trigger pill in navbar (`⌘K Search…`, mono 12px).
- **Note:** the single highest-leverage "power tool" pattern for explorer/hub sites.

### 5. Click-to-Copy Chips (PathChip primitive)
Mono pill showing a truncated data string (path, ID, address); category-colored left dot;
click copies the full value; hover tooltip reveals full string; flash + checkmark + toast
on copy ("Path copied", 2.2s auto-dismiss, category-colored left border).
- **Use for:** ANY site with technical strings — paths, IDs, hashes, addresses, commands.
- **Make it a shared component** consumed by every page.

### 6. Filesystem Tree Explorer
Collapsible indented tree of hierarchical content; 60px rows; indent guides brighten to
category color on hover; rotating chevrons; matched-substring highlighting during search;
auto-expand on filter; Enter copies, ArrowRight opens details.
- **Use for:** hierarchical data (files, org charts, taxonomies).

### 7. Radial Node Map
Radial SVG/Canvas map: root center, zone hubs at 120° intervals, leaves on dotted rings;
slow ambient rotation (~300s, pauses on hover); drag-to-pan, wheel zoom (clamp 0.6–2.2×);
edges highlight along the hovered node's path to root.
- **Use for:** pair with pattern 6 as a Tree/Map toggle — two readings of the same data.
- **Mobile:** below 768px show a "needs a wider screen" note; don't ship a broken mini-map.

### 8. Detail Drawer (global pattern)
Right-side drawer (480px, full-screen mobile), spring in, backdrop blurs page to 40%;
header with category eyebrow + title + PathChip; body = description, mono metadata table,
related items, action buttons; Esc/backdrop closes.
- **Make it the universal "details" surface** — every card/node/row opens the same drawer
  component with typed data. Deep-linkable via query param (`?project=<slug>`).

### 9. Animated Stats Strip
Count-up numerals (0→N over ~1s, ease-out cubic) in mono font for key content counts,
with staggered label reveals.
- **Use for:** hero-adjacent credibility band. Counts must be real (from the content model).

### 10. Typewriter Paths
Key data strings "type" themselves character-by-character (18ms/char) in mono font on first
viewport entry, then swap to an interactive PathChip.
- **Sparingly:** 1–2 per page max; it's a spice, not a meal.

### 11. Category Legend with Cross-Highlighting
A legend band of all category chips; hovering a chip cross-highlights every matching card
on the page (category-colored border glow, 150ms).
- **Use for:** any filtered gallery — teaches the color language interactively.

### 12. Lifecycle / Process Loop
Circular diagram of a process (Define→Trigger→Record→Review); dashed arcs draw in; a pulse
dot travels the loop (SMIL animateMotion) with fading trail; pauses on node hover; falls
back to 2×2 grid on mobile.
- **Use for:** workflows, pipelines, automation stories.

### 13. Symbolic Live Monitors
Decorative-but-captioned "live" widgets: clock dials with rotating hands, looping log
streams, rotating dashed vault rings. Speed doubles on hover.
- **CRITICAL:** always caption as symbolic/illustrative — honesty by design. Never invent
  real-looking data (task names, schedules, numbers) for these.

### 14. Ring Cursor
Custom 28px ring cursor (1.5px accent border, lerped follow 0.18) that scales 1.6× over
interactive elements. Hide on `pointer: coarse`.
- **Use for:** immersive landing pages; skip on tool-heavy pages where precision matters.

### 15. Animated Flow Diagrams
Horizontal/vertical step diagrams (collect→conform→render) with dashed connectors that draw
in, arrow pulses, hover tooltips per step, click-to-copy on step values.
- **Use for:** architecture/data-flow storytelling on dossier pages.

### 16. Tilt-on-Hover Cards
Pointer-tracked 3D tilt (±4°, perspective ~900px, spring-smoothed) on gallery cards, plus
watermark numeral (4%→8% opacity on hover) and arrow slide. Disabled on coarse pointers.

---

## Composition Rules

- **Density budget:** ≤8 simultaneously animated elements per viewport. Count them.
- **WebGL budget:** one canvas, hero only, lazy chunk, static fallback asset.
- **Pin budget:** one pinned scroll sequence per site.
- **Every interactive element needs all three states specified:** rest, hover, active/copied.
- **Cross-page continuity:** the same entity must look and behave identically everywhere
  (same category color, same drawer, same copy behavior). Deep-link between pages with
  query params (`/explorer?path=…`, `/projects?project=…`).
- **Mobile contract:** drawers go full-screen, node maps degrade to notes, tilt/ring-cursor
  disable on touch, pinned sections shorten or unpin.
- **Accessibility contract (mandatory, not optional):** every canvas/graph ships with a
  keyboard-navigable list-view parity alternative; reduced-motion disables Lenis smoothing,
  pinned scrubs, and ambient drift (not just decorative jitter); drawers/modals trap focus
  and close on Esc; the custom ring cursor never replaces visible focus rings.
- **Detail surface rule:** drawers for quick dossiers and metadata; full detail pages when
  the entity carries long-form reading (essays, docs) or its own sub-navigation. State the
  choice per entity type in design.md.
