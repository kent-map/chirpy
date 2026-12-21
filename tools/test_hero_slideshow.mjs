// Tests for the landing page slideshow (_includes/hero-slideshow.html).
// Reads the built home page, so it covers the front matter (index.html's
// hero_map and essays flagged hero: true) as well as the include.
//
// Usage: SITE_DIR=_site node --test tools/test_hero_slideshow.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const site = process.env.SITE_DIR || '_site';
const html = readFileSync(`${site}/index.html`, 'utf8');

const section = (html.match(/<section class="hero-slideshow"[\s\S]*?<\/section>/) || [''])[0];
const slides = [...section.matchAll(/<figure class="hero-slide[^"]*"[\s\S]*?<\/figure>/g)].map((m) => m[0]);
const imgs = slides.map((s) => (s.match(/<img\b[^>]*>/) || [''])[0]);
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

const MAP_CREDIT =
  'David Rumsey Map Collection, David Rumsey Map Center, Stanford University Libraries · CC BY-NC-SA 3.0';

test('slides are the map then the flagged essays in order', () => {
  assert.equal(slides.length, 7);
  assert.match(slides[0], /Greenwood/);
  assert.match(slides[1], /href="[^"]*\/16c\/16c-spanish-armada\/"/);
  assert.match(slides[5], /href="[^"]*\/20c\/20c-jarman-biography\/"/);
  assert.match(slides[6], /href="[^"]*\/landscape\/cathedral-landscape\/"/);
});

test('only the first slide loads eagerly', () => {
  const eager = imgs.filter((t) => attr(t, 'src') !== undefined);
  assert.equal(eager.length, 1);
  assert.ok(attr(imgs[0], 'src').endsWith('/assets/img/hero/greenwood-kent-1819-20-north-east.jpg'));
  assert.equal(attr(imgs[0], 'loading'), undefined, 'the theme must not lazy-load the first image');
  assert.ok(!section.includes('preview-img'), 'the theme must not wrap slide images');
  assert.equal(imgs.slice(1).filter((t) => attr(t, 'data-src')).length, 6);
});

test('a preconnect hint appears only when the first image is remote', () => {
  const first = attr(imgs[0], 'src');
  const hinted = /<link rel="preconnect" href="https:\/\/upload\.wikimedia\.org">/.test(html);
  assert.equal(hinted, first.startsWith('https://upload.wikimedia.org/'));
});

test('Commons images use 1280px thumbnails', () => {
  assert.equal(imgs.length, 7);
  for (const t of imgs.slice(1)) {
    const src = attr(t, 'data-src');
    assert.ok(src.startsWith('https://upload.wikimedia.org/wikipedia/commons/thumb/'), src);
    assert.ok(src.includes('/1280px-'), src);
    assert.ok(!src.includes('utm_source'), src);
  }
});

test('encoded file names are decoded', () => {
  assert.ok(
    imgs.some((t) => (attr(t, 'data-src') || '').includes('The_Medway,_Chatham,_England-LCCN2002711859.jpg')),
  );
});

test('the map credit names the collection and licence', () => {
  assert.ok(slides[0].includes(MAP_CREDIT));
});

test('without the script, only the map shows and controls are hidden', () => {
  assert.match(section, /<div class="hero-controls" hidden>/);
  assert.equal(slides.filter((s) => s.startsWith('<figure class="hero-slide is-active"')).length, 1);
  assert.ok(slides[0].startsWith('<figure class="hero-slide is-active"'));
});

test('the old banner is gone', () => {
  assert.ok(!html.includes('hero.jpg'));
});
