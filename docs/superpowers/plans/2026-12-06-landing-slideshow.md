# Landing Page Slideshow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the AI-generated landing page banner with a slideshow that opens on a historic map of Kent and then rotates through images flagged in essay front matter.

**Architecture:** A Jekyll include renders every slide into the page at build time (map from `index.html` front matter, then essays with `hero: true`). A small plain script adds rotation and controls on top; without it the map shows as a still. Styles live in their own stylesheet.

**Tech Stack:** Jekyll 4.4 / Liquid (Chirpy 7.x theme), plain CSS and JavaScript, `node --test` for the built-page test.

**Spec:** `docs/superpowers/specs/2026-12-06-landing-slideshow-design.md`

## Global Constraints

- Banner box stays 16:9 (`aspect-ratio: 16 / 9`) so the page does not shift.
- Map slide first, always; then essays with `hero: true`, sorted by `hero_order` (missing values last, newest first among those).
- Each slide holds about 7 s; crossfade about 1 s.
- Map credit text: `David Rumsey Map Collection, David Rumsey Map Center, Stanford University Libraries · CC BY-NC-SA 3.0`.
- Commons images go through `_includes/media-url.html` at its default 1280 px width.
- No carousel library; no new dependency.
- Reduced motion: no auto-rotation, no fade. No script: map only, controls hidden.

## Review Focus

1. **An essay image that is a full `upload.wikimedia.org` URL with a query string** (the Wincheap image has `?utm_source=…`): it should still become a 1280 px Commons thumbnail URL. Test in Task 1.
2. **A Commons file name with percent-encoded characters** (`%2C` in the Medway and Folkestone files): the thumbnail path must decode to the real file name. Test in Task 1.
3. **An essay flagged `hero: true` but `published: false`**: it must not appear. Covered by building from `site.posts`, which excludes unpublished posts; Task 1 asserts the slide count equals the flagged, published essays.
4. **A keyboard user on an auto-rotating banner**: a labelled pause button must stop rotation. Checked in the browser in Task 2.
5. **A slide image that fails to load**: the slide keeps its 16:9 box and caption; nothing shifts. Checked in the browser in Task 2 by pointing one slide at a missing file.

---

### Task 1: Slideshow markup from front matter

**Files:**
- Create: `_includes/hero-slideshow.html`
- Create: `assets/img/hero/greenwood-kent-1819-20.jpg` (Greenwood crop, region `1169,818,8600,4838`, 1600 px wide, from `https://www.davidrumsey.com/luna/servlet/iiif/RUMSEY~8~1~319346~90088266`)
- Modify: `index.html` (front matter gains `hero_map`; the `.banner` div and its `<style>` are replaced by the include)
- Modify: the seven essays listed in the spec's "Provisional selection" (add `hero: true`, `hero_order: 1`–`7`, `hero_credit`, and `hero_caption` where the title is not a good caption)
- Delete: `assets/img/hero.jpg`
- Test: `tools/test_hero_slideshow.mjs`

**Interfaces:**
- Produces (markup the script in Task 2 relies on):
  - `<section class="hero-slideshow" aria-roledescription="carousel" aria-label="Images from Kent Maps Online">`
  - one `<figure class="hero-slide" role="group" aria-roledescription="slide" aria-label="N of M">` per slide; the first has class `is-active`
  - first slide's `<img>` has `src`; every other `<img>` has `data-src` and no `src`
  - `<figcaption class="hero-caption">` with `.hero-caption-title` (a link on essay slides) and `.hero-caption-credit`
  - `<div class="hero-controls" hidden>` containing `button.hero-prev`, `button.hero-toggle`, `button.hero-next` and one `button.hero-dot` per slide

- [ ] **Step 1: Write the failing test** `tools/test_hero_slideshow.mjs`, reading `${SITE_DIR || '_site'}/index.html`:
  - `slides are the map then the flagged essays in order`: 8 `.hero-slide` elements; first caption contains `Greenwood`; slide 2 links to `/16c/16c-spanish-armada/`, slide 8 to `/landscape/cathedral-landscape/`.
  - `only the first slide loads eagerly`: exactly one slide `<img>` has `src=`, and it is `/assets/img/hero/greenwood-kent-1819-20.jpg`; the other 7 have `data-src=`.
  - `Commons images use 1280px thumbnails`: every `data-src` starts with `https://upload.wikimedia.org/wikipedia/commons/thumb/` and contains `/1280px-`; none contains `utm_source`.
  - `encoded file names are decoded`: one `data-src` contains `The_Medway,_Chatham,_England-LCCN2002711859.jpg`.
  - `the map credit names the collection and licence`: page contains the exact map credit text from Global Constraints.
  - `the old banner is gone`: page does not contain `hero.jpg`.

- [ ] **Step 2: Build and run it to verify it fails**

Run: `bundle exec jekyll build -q && node --test tools/test_hero_slideshow.mjs`
Expected: FAIL (no `.hero-slide` elements).

- [ ] **Step 3: Implement** the include, the `hero_map` front matter, the essay flags, the map image, and delete `hero.jpg`. For a full `upload.wikimedia.org` image, drop the query string, take the file name (the last path segment, or the one before it for `/thumb/` URLs) and pass `wc:<name>` to `media-url.html`. Sort with `sort: 'hero_order', 'last'`.

- [ ] **Step 4: Build and run the test to verify it passes**

Run: `bundle exec jekyll build -q && node --test tools/test_hero_slideshow.mjs`
Expected: PASS, 6 tests.

- [ ] **Step 5: Add the test to `.github/workflows/pages-deploy.yml`** next to `test_redirect_404.mjs`, with the same `SITE_DIR`.

- [ ] **Step 6: Commit** (`Replace AI banner with map-first slideshow markup`).

### Task 2: Rotation, controls and styling

**Files:**
- Create: `assets/css/hero-slideshow.css`, `assets/js/hero-slideshow.js` (loaded with `defer` from the include)

**Interfaces:**
- Consumes: the markup listed under Task 1.
- Produces: nothing other files use.

- [ ] **Step 1: Implement the stylesheet**: slides stacked in the 16:9 box, `object-fit: cover` with `object-position` from `hero_position`, opacity crossfade of 1 s that is turned off under `prefers-reduced-motion: reduce`, caption over a dark gradient, controls bottom right, smaller caption text below 576 px.

- [ ] **Step 2: Implement the script**: unhide the controls; after `window` `load`, copy every `data-src` to `src`; advance every 7 s; pause while hovered or focused within; the pause/play button, arrows and dots stop auto-rotation for good; arrow keys move between slides when focus is in the banner; never auto-rotate under reduced motion; keep `aria-hidden` and `tabindex="-1"` on links in inactive slides.

- [ ] **Step 3: Check in the browser** (local `jekyll serve`), recording what was seen:
  - desktop and 375 px phone width, light and dark theme;
  - slides advance, pause on hover, pause button stops rotation, arrows and dots work by mouse and keyboard;
  - reduced-motion emulated: no rotation;
  - one `data-src` pointed at a missing file: box and caption hold, nothing shifts.

- [ ] **Step 4: Run the Task 1 test again** (`node --test tools/test_hero_slideshow.mjs`), expected PASS.

- [ ] **Step 5: Commit** (`Add slideshow rotation, controls and styles`).
