# PEDAIA Inclusive UI & Deliverable Verification Checklist

Reference companion for `.agents/skills/frontend-design/SKILL.md`. Consult this when designing or reviewing UI surfaces, CSS changes, and AI Output Studio templates.

## 1. Visual Hierarchy & Anti-Slop Audit
- [ ] **Single Focal Point:** Each screen, modal, slide, or poster band has one unmistakable entry point.
- [ ] **Restrained Palette:** At most one primary accent + one functional accent visible per view; neutral surfaces carry 80%+ of the viewport.
- [ ] **Intentional Layout Variety:** Title slides, content splits, posters, and print handouts use layouts matched to their medium (not cloned identical boxes).
- [ ] **Clean Copy:** Zero cliché AI filler phrases (*delve*, *unlock*, *revolutionize*, *ever-evolving*), zero repeated summary pills, and zero internal metadata leaked onto student materials (`Theme: ...`).
- [ ] **SVG Discipline:** UI toolbars, tabs, and formal handouts use crisp `16px–20px` SVGs instead of inconsistent system emojis.

## 2. Accessibility & Neurodiverse Comfort
- [ ] **Contrast (Light & Dark):** Body copy `>= 4.5:1`; buttons, badges, and borders `>= 3:1`.
- [ ] **Typography & Spacing:** Supports `Lexend` / `Atkinson Hyperlegible` reading modes, spacious density (`leading-relaxed` / `leading-loose`), and clear heading-to-body scale jumps.
- [ ] **Print & Fillable Handouts:** Student fill-in fields (`Student`, `Date`, `Score`) use clean CSS bottom-border rules instead of literal `_____` strings that wrap unpredictably.
- [ ] **Motion Safety:** Subtle transitions (`150–250ms`), strictly honoring `@media (prefers-reduced-motion: reduce)`.

## 3. Cross-Device Structural Checks
- [ ] **Sticky Preservation:** `html` and `body` use `overflow-x: clip` (never `overflow-x: hidden`).
- [ ] **Header Integrity:** Non-shrinking (`shrink-0`) nav switcher; no button collides or wraps awkwardly at `320px`, `360px`, `768px`, `1024px`, `1280px`, `1440px`, `1536px`, or `1920px`.
- [ ] **Full Reachability:** Every core studio, library, settings, and account action remains reachable on mobile, tablet (`768px–1023px` drawer), small laptop (`1024px–1279px`), and desktop (`1280px+`).
- [ ] **Modal Viewport Fit:** Dialogs cap height (`max-h-[86dvh]`) with a scrollable body and pinned action footer so primary buttons stay visible on short phones (`568px–800px`).
