# PromptShield — Visual Asset Manifest

Status: **Revision 2 (2026-12-07): restyled for the bright, high-contrast theme you asked for. Draft for Checkpoint 4.** Nothing has been generated yet. In Phase 2 I will insert placeholders with the exact dimensions listed here.

## Rules for every asset

- Generated images are **atmosphere and metaphor only**. Anything that must be accurate is built in code (SVG/HTML): the logo, architecture diagrams, data flows, trust boundaries, charts, tables, labels, and icons.
- **No text, letters, numbers, logos, or UI** inside any generated image.
- Export at the listed size. Use WebP for the web (quality 85) and also keep the PNG master for the PowerPoint.
- Folder: `web/assets/img/` (web) and `deliverables/pptx-assets/` (PNG copies).

## Shared style block (already included in every prompt below)

> Bright editorial scientific visualization. Soft cool-white background (#F6F8FB) with pale blue-grey forms (#E6ECF4) and fine deep-navy (#0B1424) line work. Luminous cobalt-blue light (#448CFF) as the primary glow, calm teal (#2DD4BF) marking safe or filtered elements, and a small, restrained amount of coral-red (#FF5263) marking hostile elements. Materials: frosted glass, fine wire lattice, and faint particle streams. Bright, high-key soft daylight from the upper left, gentle shadows, gentle falloff, subtle film grain, high detail, no clutter. Calm, precise, laboratory atmosphere, like a figure in a premium research journal. Abstract and geometric, not literal.

## Global "must not appear" list (applies to every asset)

Text or letters, numbers, code, logos, brand marks, people, faces, hands, hooded hackers, skulls, padlocks, cartoon shields, robots, glowing brains, Matrix-style falling code, binary digits, circuit-board clichés, lens flare, neon cyberpunk cityscapes, purple/magenta gradients, rainbow colors, emojis, watermarks, frames or borders.

---

## A01 — Title hero

| Field | Value |
|---|---|
| Asset number | A01 |
| Filename | `a01-hero-membrane.webp` (+ `.png` master) |
| Folder | `web/assets/img/` |
| Pixel dimensions | 3840 × 2160 |
| Aspect ratio | 16:9 |
| Format | WebP (web), PNG (pptx) |
| Background | Opaque |
| Used on | Slide 1 (Title) and, dimmed to 35%, Slide 12 (Takeaways) |
| Placement / crop | Full-bleed `object-fit: cover`, anchored right. On narrower screens the left edge crops first |
| Composition | The subject sits in the **right 55%**: a single thin, vertical, slightly curved frosted-glass membrane seen at a three-quarter angle. From the right, a loose stream of particles arrives. Most are cobalt; a few fragments are coral-red. As the stream passes through the membrane, the coral fragments stop and dissolve at its surface, and the particles continue left as an orderly teal-cobalt flow that fades out |
| Negative space | **Left 45% must be near-empty soft white** (title and subtitle go there). Top 12% and bottom 15% quiet (progress bar and footer) |
| Purpose | Visual metaphor for the thesis: a layer that separates hostile instructions from legitimate information |

**Prompt (A01):**
> Wide 16:9 abstract scientific illustration. On the right side of the frame, a single thin vertical frosted-glass membrane, gently curved, seen at a three-quarter angle, edges catching soft cobalt-blue (#448CFF) light. A loose stream of tiny luminous particles flows toward the membrane from the far right; most particles are cobalt blue, and a few scattered fragments are coral-red (#FF5263). At the membrane surface the coral-red fragments stop and dissolve into faint sparks, while the remaining particles pass through and continue leftward as a smooth, orderly ribbon of teal (#2DD4BF) and cobalt light that gradually fades into the white background. The left 45 percent of the image is calm, near-empty soft cool-white (#F6F8FB) with only the faintest fading trail. Bright editorial scientific visualization, soft cool-white background (#F6F8FB) with pale blue-grey forms (#E6ECF4) and fine deep-navy (#0B1424) line work, frosted glass, fine wire lattice and faint particle streams, bright high-key soft daylight from the upper left, gentle shadows, gentle falloff, subtle film grain, high detail, no clutter, calm precise laboratory atmosphere, premium research-journal figure, abstract and geometric. No text, no letters, no numbers, no logos, no people, no padlocks, no shields, no robots, no binary code, no lens flare, no purple or magenta.

---

## A02 — The AI attack surface

| Field | Value |
|---|---|
| Asset number | A02 |
| Filename | `a02-attack-surface.webp` (+ `.png`) |
| Folder | `web/assets/img/` |
| Pixel dimensions | 2400 × 2160 |
| Aspect ratio | 10:9 |
| Format | WebP / PNG |
| Background | Opaque |
| Used on | Slide 3 "AI creates a new attack surface", right 55% of the slide |
| Placement / crop | `object-fit: cover`, anchored center. HTML labels ("user prompt," "documents," "email," "web," "tools") are overlaid by code on the **left third**, so that zone must stay simple |
| Composition | A faceted frosted-glass sphere (the model) sits **centered slightly right**. Five to seven thin light channels enter it from the left edge at different heights. Each channel starts from a simple abstract source shape: a stack of translucent sheets, a folded plane, a fine grid panel, a small cube. Most channels are cobalt; one or two carry a faint coral-red tint partway along |
| Negative space | Left third mostly dark with only the thin channels (labels go there); 10% margin on all edges |
| Purpose | Shows that many untrusted inputs converge into one model context. That convergence is the attack surface |

**Prompt (A02):**
> Abstract scientific illustration, aspect ratio 10:9. A faceted frosted-glass sphere glowing softly from within with cobalt-blue (#448CFF) light, placed slightly right of center. Six thin luminous channels of light enter the sphere from the left edge of the frame at different heights, like fiber-optic threads. Each channel begins at a small, simple, abstract source shape near the left edge: a stack of translucent sheets, a folded glass plane, a fine wire-grid panel, a small matte cube. Most channels glow cobalt blue; two of them carry a faint coral-red (#FF5263) tint partway along their length. The left third of the frame stays light and simple apart from the thin channels. Bright editorial scientific visualization, soft cool-white background (#F6F8FB) with pale blue-grey forms (#E6ECF4) and fine deep-navy (#0B1424) line work, teal (#2DD4BF) used sparingly as a rim highlight on the sphere, frosted glass and fine wire lattice materials, bright high-key soft daylight from the upper left, gentle shadows, gentle falloff, subtle film grain, high detail, no clutter, calm precise laboratory atmosphere, premium research-journal figure. No text, no letters, no numbers, no icons, no logos, no people, no brain, no robot, no padlock, no binary code, no lens flare, no purple or magenta.

---

## A03 — Indirect injection: the hidden layer

| Field | Value |
|---|---|
| Asset number | A03 |
| Filename | `a03-hidden-layer.webp` (+ `.png`) |
| Folder | `web/assets/img/` |
| Pixel dimensions | 1600 × 1600 |
| Aspect ratio | 1:1 |
| Format | WebP / PNG |
| Background | Opaque |
| Used on | Slide 2 "Direct vs. indirect", right column (indirect side) |
| Placement / crop | Displayed at ~720 × 720 px in a square frame; `object-fit: cover`, centered |
| Composition | Three translucent document-like sheets float in a slight fan, angled toward the viewer. Their surfaces are blank and calm, with no writing. A circular beam of cobalt light, like a lens, crosses the middle sheet and reveals a hidden layer beneath its surface: a faint pattern of coral-red marks, visible only inside the beam. Outside the beam the sheet looks clean |
| Negative space | 15% margin all around; top-left corner quiet (a small "INDIRECT" tag is overlaid by code) |
| Purpose | Shows that the attacker's instruction hides in content that looks harmless to a human |

**Prompt (A03):**
> Square abstract scientific illustration. Three blank translucent frosted-glass sheets, shaped like sheets of paper, float in a gentle fan arrangement angled toward the viewer, with no writing on them. A circular beam of cobalt-blue (#448CFF) light passes across the middle sheet like an inspection lens; inside the beam, a hidden layer beneath the sheet's surface becomes visible as a faint pattern of small coral-red (#FF5263) abstract marks and short strokes (not letters). Outside the beam, every sheet looks clean and calm. Faint teal (#2DD4BF) edge highlights on the sheets. Bright editorial scientific visualization, soft cool-white background (#F6F8FB) with pale blue-grey forms (#E6ECF4) and fine deep-navy (#0B1424) line work, frosted glass and faint particle dust, bright high-key soft daylight from the upper left, gentle shadows, gentle falloff, subtle film grain, high detail, no clutter, calm precise laboratory atmosphere, premium research-journal figure, generous empty margin around the subject. No readable text, no letters, no numbers, no logos, no people, no hands, no magnifying glass object, no padlock, no binary code, no lens flare, no purple or magenta.

---

## A04 — Section divider texture (optional)

| Field | Value |
|---|---|
| Asset number | A04 (optional; approve or drop) |
| Filename | `a04-lattice-divider.webp` (+ `.png`) |
| Folder | `web/assets/img/` |
| Pixel dimensions | 3840 × 2160 |
| Aspect ratio | 16:9 |
| Format | WebP / PNG |
| Background | Opaque |
| Used on | Full-bleed background for the 3 act dividers ("The problem," "The lab," "The evidence"), at 60% opacity under large type |
| Placement / crop | `object-fit: cover`, centered |
| Composition | A very subtle, wide field of fine wire lattice in slate-navy receding in perspective toward a soft cobalt horizon glow in the lower third. Almost no contrast in the upper two-thirds |
| Negative space | Upper 65% nearly flat (large divider titles go there) |
| Purpose | Gives the act transitions a consistent setting without adding decoration to content slides |

**Prompt (A04):**
> Wide 16:9 minimal abstract background. A very subtle field of fine wire lattice in pale blue-grey (#C9D6E6) receding in perspective toward a soft, low cobalt-blue (#448CFF) horizon glow in the lower third of the frame, with a faint teal (#2DD4BF) line along the horizon. The upper two-thirds are almost flat soft cool-white (#F6F8FB) with extremely low contrast. Bright editorial scientific visualization, fine wire lattice material, bright high-key soft daylight, gentle falloff, subtle film grain, calm precise laboratory atmosphere, premium research-journal aesthetic, abstract and geometric. No text, no letters, no numbers, no logos, no people, no city, no grid of glowing neon, no binary code, no lens flare, no purple or magenta, no coral-red.

---

## Built in code (not image generation)

| ID | Item | Format | Where |
|---|---|---|---|
| C01 | PromptShield logo mark + wordmark | SVG | All slides, favicon, pptx |
| C02 | Defense pipeline diagram (L1–L7, trust boundaries) | SVG | Slides 8–9, lab |
| C03 | Direct vs. indirect data-flow diagram | SVG | Slide 2 |
| C04 | Results charts (ASR, FPR, detection, latency, ablation) | SVG from results JSON | Slide 10, pptx |
| C05 | Icon set (≈16 line icons, 1.5 px stroke, 24 px grid) | Inline SVG | UI |

## Approval status

| ID | Status |
|---|---|
| A01 | Proposed — awaiting approval |
| A02 | Proposed — awaiting approval |
| A03 | Proposed — awaiting approval |
| A04 | Optional — awaiting decision |
| C01–C05 | Proposed (code-built) |
