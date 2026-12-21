# Landing page banner: slideshow opening on a historic map

Date: 2026-12-06.
Status: approved by Ron, 2026-12-06, on the assumption that Carolyn and Michelle approve the concept.
Carolyn and Michelle chose the images on the candidate sheet (see Selection).

## Intent

The landing page banner (`/assets/img/hero.jpg`, set in `index.html`) is an AI-generated placeholder.
Replace it with real images the project already stands behind: a historic map of Kent first, then a rotation of images from the essays.
Each slide should credit its source and lead the visitor into the site.

## Goals

- No AI-generated imagery on the landing page.
- Show the range of the site (periods, places, people) in the first screen.
- Every image carries a visible caption and credit.
- Editors can add, remove and reorder slides from essay front matter, without touching templates or scripts.

## Non-goals

- No change to the essay list, featured essays or sidebar.
- No live, pannable map in the banner.
- No new image hosting for essay images; they stay where the essays already keep them.

## Anti-goals

- A banner that slows the first paint or shifts the page as slides load.
- Motion that cannot be stopped, or that ignores a visitor's reduced-motion setting.
- Images cropped so hard they misrepresent the original.

## Approaches considered

1. **Slideshow of essay images** – shows breadth, each slide links to an essay. Needs images that survive a wide crop.
2. **One image per visit or per day** – simplest, no motion, but variety only shows on return visits.
3. **Historic map as the banner** – honest version of the placeholder's idea; a single still.
4. **Mosaic of tiles** – composite look with intact, credited images; cramped on phones.
5. **New Wikimedia Commons images** – a source for the pool, not a design.

**Chosen (Ron, 2026-12-06): 1 with 3 as the opening slide**, topped up from Commons (5) where essay images crop poorly.

## Design

### What the visitor sees

```
+--------------------------------------------------------------+
|                                                              |
|                  [ image, 16:9, cover crop ]                 |
|                                                              |
|  Greenwood's map of the County of Kent, 1819–20   ‹ ⏸ ›      |
|  David Rumsey Map Collection … · CC BY-NC-SA 3.0  ● ○ ○ ○    |
+--------------------------------------------------------------+
Welcome to Kent Maps Online!
```

- Same 16:9 box as today, so the page layout does not move.
- Slide 1 is always the map. It is in the page's HTML and loads first; the other images load after the page has finished loading.
- Slides crossfade (about 1 s) and each stays about 7 s.
- Bottom-left, over a dark gradient: on essay slides, the essay title as a link, with what the image shows and its credit on a second line (my call at build time, so visitors can see where a slide leads). On the map slide, the map's caption, with the credit on the second line linking to the map's catalogue record.
- Bottom-right: previous, pause/play and next buttons, and one dot per slide.
- Rotation pauses while the pointer is over the banner or keyboard focus is inside it, and stops for good once the visitor presses pause, an arrow or a dot.
- With reduced motion set, there is no automatic rotation and no fade; the buttons and dots still work.
- With scripting off, the map slide shows as a still and the controls are hidden.

The pause button (my call, added at build time): hover-to-pause does not help keyboard or touch users, and moving content that lasts more than five seconds needs a way to stop it.

### Where the slides are defined

An essay joins the slideshow through its own front matter (Ron, 2026-12-06), in the same way `featured: true` puts it in Featured Essays:

```yaml
hero: true                         # include this essay's image in the banner
# optional, only when the defaults don't suit the banner:
hero_image: wc:Some_file.jpg       # default: the essay's `image`
hero_caption: Hop-picking at Yalding, 1944   # what the image shows; second line, before the credit
hero_alt: Hop-pickers at work in a Kent hop garden   # default: hero_caption, then the essay title
hero_credit: Ministry of Information · Public domain   # default: none shown
hero_position: center 30%          # crop focus (CSS object-position); default: center
hero_zoom: 1.05                    # enlarge around hero_position to trim scan borders; default: none (added 2026-12-21)
hero_order: 2                      # lower comes first; essays without one follow, newest first
```

The slide links to the essay automatically.

The map slide is not an essay, so it is defined once in the front matter of `index.html` under `hero_map` (image, caption, alt, credit, credit link, and optionally position and zoom).

Update, 2026-12-21 (Ron): with the rebrand to Stories of Kent the site is moving away from maps, so the map may not stay first.
`hero_map` is now optional and takes an `order` (its position among the slides; default 1, first).
Leaving it out gives an essays-only slideshow.
Whichever slide comes first loads with the page and is the still shown without scripting; if its image is remote (for example on Wikimedia Commons), the page adds a `preconnect` hint to that host.
Choosing the opening image belongs with the rest of the rebrand. If an essay image opens the slideshow, consider storing a copy in the repository, as the map is, so the first image does not depend on another site.

### No title text on the image (my call)

The current image has the site name and tagline painted in.
The sidebar already shows both, and "Welcome to Kent Maps Online!" sits directly under the banner, so the new banner carries only the caption and credit.

### Selection

Sent to Carolyn and Michelle for choice on 2026-12-06 as a candidate sheet (maps A–D, essay images 1–12).
They chose (reported by Ron, 2026-12-21) map C and images 1, 2, 3, 6, 11 and 12:

- **Map:** option C, Greenwood's map of Kent (surveyed 1819–20), cropped to the north and east of the county under the map's large "Map of the County of Kent" title.
  Source: David Rumsey Map Collection, record RUMSEY~8~1~319346~90088266, region 3741,818,5604,3152 of the full scan (trimmed on 2026-12-21 to drop the scale bar at the right edge), stored as `assets/img/hero/greenwood-kent-1819-20-north-east.jpg`.
  Licence: CC BY-NC-SA 3.0. Credit as the collection asks: "David Rumsey Map Collection, David Rumsey Map Center, Stanford University Libraries".
  The crop is an adaptation, so the credit line also names the licence.
- **Essay slides (6)**, in this order:
  1. The Spanish Armada (painting) – *The Spanish Armada and Kent*
  2. Rochester, Edward Dayes, 1799 – *Edwin Drood: a Curated Walk*
  3. Coastal landscape near Dover, about 1810 – *The Kentish Chalk*
  4. The Medway at Chatham, 1890s – *Chatham Dockyard*
  5. Prospect Cottage, Dungeness, 2007 – *Derek Jarman*
  6. Canterbury Cathedral from Wincheap at harvest, 2026 – *Canterbury Cathedral in its Landscape Setting*

Changing the selection later means moving `hero: true` between essays and, for the map, replacing one image file and the `hero_map` entry.

### Build

- `_includes/hero-slideshow.html` builds the markup: the map from `page.hero_map`, then every published essay with `hero: true`, sorted by `hero_order`.
- `index.html` replaces the single `.banner` div and its inline style with that include.
- `assets/css/hero-slideshow.css` and `assets/js/hero-slideshow.js`: plain CSS and a small script, no carousel library.
- The map image is stored in the repository at `assets/img/hero/greenwood-kent-1819-20-north-east.jpg` (1600 × 900).
- Commons images are requested through `_includes/media-url.html` at its default 1280 px width, one of Wikimedia's standard thumbnail sizes, rather than the full originals the essays link to. Images hosted elsewhere pass through `media-url.html` unchanged.
- Slides are `<img>` elements with alt text, not CSS backgrounds.
- `assets/img/hero.jpg` is deleted; only `index.html` refers to it, and the social preview uses `/assets/img/kmo.png`.

### Side effect accepted (Ron, 2026-12-06)

Essays get their "Updated" date from their last git commit (`_plugins/posts-lastmod-hook.rb`).
Adding or changing `hero` fields therefore marks those essays as updated and moves them into the sidebar's "Recently Updated" list, as `featured: true` already does.
This is accepted; the date logic is not changed.

## Left to the builder

- Exact timings, gradient and control styling, matched to the Chirpy theme in light and dark modes.
- Phone layout of caption and controls.

## Checks

- Landing page in the local preview at desktop and phone widths, light and dark.
- Reduced-motion and no-script behaviour.
- Keyboard: every control reachable and labelled; pause stops rotation.
- No layout shift when slides load.
- The built page lists seven slides in the expected order, each image URL resolves, and no request goes to the old `hero.jpg`.
