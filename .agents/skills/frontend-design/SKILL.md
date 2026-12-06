---
name: frontend-design
description: >-
  Guides intentional, publication-grade frontend and educational deliverable design for PEDAIA
  and web interfaces, eliminating generic "AI slop" while preserving calm, high-contrast,
  inclusive accessibility for neurodiverse and diverse learners (ADHD, Dyslexia, Dyscalculia,
  Dysgraphia, ASD, and all learners). Use this skill whenever designing, refactoring, or
  polishing UI views, components, CSS, slides, posters, worksheets, or landing pages.
---

# PEDAIA Frontend & Editorial Design Skill

Use this workflow before writing or restyling any UI, CSS, or visual deliverable template so outputs look intentionally crafted by a senior design lead—never like cookie-cutter AI slop.

---

## 1. Design Brief Before Code (Mandatory First Step)

Before editing markup or styles, state a short 4-line design brief in your plan:
1. **Purpose & Audience:** Who uses this surface (educator planning vs. student reading) and the single primary action.
2. **Aesthetic Direction:** Pick one disciplined visual register that fits education—e.g., *Editorial Academic Paper*, *Minimalist Swiss Grid*, *Calm Warm Studio*, or *Precision Technical Blueprint*—never generic "purple SaaS dashboard".
3. **Color Budget (60 / 30 / 10):** Commit to 4–6 intentional tokens (calm background canvas, elevated surface, high-contrast primary/secondary ink, **one** primary brand accent, and **one** semantic highlight). Preserve parity across Light Mode and Dark Mode.
4. **Typography Roles:** Assign distinct, purposeful roles (e.g., `Newsreader` or `Plus Jakarta Sans` for display headings, `Inter` for compact UI controls, `Lexend` or `Atkinson Hyperlegible` for student reading surfaces, `JetBrains Mono` strictly for metrics/code/numbering).

---

## 2. Explicit Anti-Slop Ban List

Avoid these default AI-generated habits across both web UI and generated classroom materials:
- **No generic indigo/violet gradients everywhere:** Do not wrap every banner, button, and slide in glowing purple-on-slate gradients. Prefer crisp solid surfaces, hairline rules (`1px`), subtle tonal contrast, and restrained accent bars.
- **No uniform box-in-box clutter:** Do not nest rounded bordered cards inside rounded bordered cards with pill badges on every corner. Let whitespace, alignment, and typographic scale create hierarchy.
- **No decorative emoji spam:** Use clean inline SVGs (consistent stroke weight) for navigation, toolbars, tabs, and formal academic documents. Keep emojis only where pedagogically meaningful or visually intentional.
- **No redundant filler or AI cliché copy:** Never duplicate a bullet point inside a fake "Insight" pill, and never print generic hype words (*"Unlock"*, *"Delve into"*, *"Revolutionize"*, *"In today's ever-evolving world"*).
- **No internal metadata leaks:** Never stamp technical theme labels (e.g., `"Theme: Academic Indigo"`, `"Generated Visual"`) onto student-facing slides, posters, or printed worksheets.
- **No one-layout-fits-all repetition:** Vary composition by content role (Title mastheads vs. visual splits vs. structured reference sheets) instead of cloning one card layout across every slide or section.

---

## 3. Inclusive & Calm-First Guardrails (Non-Negotiable for PEDAIA)

Bold visual polish must **never** fight cognitive accessibility. Follow [references/inclusive-ui-checklist.md](./references/inclusive-ui-checklist.md) on every UI and deliverable change:
- **Low Cognitive Friction (ADHD & ASD):** One clear focal point per viewport/slide; predictable persistent landmarks; calm transitions that honor `prefers-reduced-motion`; zero flashing or distracting decorative motion.
- **Reading Clarity (Dyslexia & Multilingual):** Comfortable reading width (`60–75ch`), generous spacing (`line-height >= 1.55`), left-aligned body text (never justified walls), bold key terms only, and optional warm low-glare reading surfaces.
- **Contrast & Non-Color Cues:** WCAG AA minimum (`>= 4.5:1` body text, `>= 3:1` UI components/icons) in both Light and Dark modes; pair color states with icons, labels, or borders.
- **Layout Resilience:** Use `overflow-x: clip` (never `overflow-x: hidden`) on `html`/`body` so `position: sticky` headers and side workspaces stay pinned. Ensure flex/grid children use `min-w-0` where text truncates, and never let fixed-width pills crush sibling controls.

---

## 4. Implementation & Verification Checklist

Before declaring any frontend or visual output task complete:
1. **Visual Restraint Check:** Confirm every border, shadow, badge, and accent color earns its place; delete decorative redundancy.
2. **Dual-Theme Parity:** Verify contrast, surface separation, and readability in both **Light Mode** and **Dark Mode**.
3. **Cross-Device Geometry Check:** Verify zero horizontal overflow (`scrollWidth <= clientWidth`), zero overlapping buttons, zero clipped controls, and balanced centering across:
   - Mobile (`320px`, `360px`, `390px`)
   - Tablet (`768px`)
   - Laptop & Desktop (`1024px`, `1280px`, `1440px`, `1920px`)
4. **Functional Parity:** Confirm all existing interactive IDs, keyboard navigation, accessibility attributes (`aria-label`, focus states), and exports continue working without regression.
