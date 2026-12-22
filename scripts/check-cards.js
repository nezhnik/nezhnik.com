// Before publishing: node scripts/check-cards.js --sync
// Omit --sync to check the static HTML without writing files.
// Run the actual renderers with local files, without browser or network dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const scripts = ['site-images', 'cards-layers', 'work-cards', 'more-projects'].map(name => {
  const file = 'scripts/' + name + '.js';
  return { file, code: new vm.Script(read(file), { filename: file }) };
});

// Project artwork names predate several page URLs. Check the pair, not the position.
const destinations = new Map([
  ['raif-rafa-brand', 'raf-identic/'], ['raif-rafa-app', 'raf/'],
  ['raif-search', 'onesearch/'], ['raif-servicedesk', 'servicedesk/'],
  ['sberpravo-redesign', 'legalbpm/'], ['sberpravo-catalog', 'sberpravo/'],
  ['color-game', 'color/'], ['omonete', 'https://omonete.ru'],
  ['basketball', 'https://www.figma.com/community/plugin/1518640289187057362'],
  ['vitrabota', null]
]);

// These screens exist only as WebP. The old PNGs contained screens from a different project.
const fixedScreens = new Map([
  ['raif-rafa-app', ['raif-rafa-app_desktop.webp', 'raif-rafa-app_mobile.webp']],
  ['raif-servicedesk', ['raif-servicedesk_desktop.webp']]
]);

function checkDraftCover(page) {
  const html = read(page + '/index.html');
  const cover = 'images/shared/og/' + page + '.webp';
  const hero = html.match(/<img [^>]*class="image-main project"[^>]*>/)?.[0];
  const preload = html.match(/<link [^>]*rel="preload"[^>]*as="image"[^>]*>/)?.[0];
  assert(hero?.includes('src="../' + cover + '"'), page + ': wrong case cover');
  assert(preload?.includes('href="../' + cover + '"'), page + ': preload must match the cover');
  assert(fs.statSync(path.join(root, cover)).isFile(), cover);
}

function render(base, mode, change = () => {}) {
  const panel = () => ({ innerHTML: '', classList: { add() {} }, querySelectorAll: () => [] });
  const panels = { 'home-work-list': panel(), 'home-personal-list': panel() };
  const handlers = [];
  const document = {
    currentScript: {}, readyState: 'loading',
    getElementById: id => panels[id], querySelector: () => null, querySelectorAll: () => [],
    addEventListener(event, callback) { if (event === 'DOMContentLoaded') handlers.push(callback); }
  };
  const window = {};
  const context = vm.createContext({ window, document, URL, URLSearchParams, location: { search: '?images=' + mode } });
  for (const { file, code } of scripts) {
    document.currentScript.src = base + file;
    code.runInContext(context);
    // Change the data before recommendations can cache the resolved cards.
    if (file === 'scripts/cards-layers.js') change(window.SITE_CARD_LAYERS);
  }
  handlers.forEach(fn => fn());
  return {
    window, work: panels['home-work-list'].innerHTML, personal: panels['home-personal-list'].innerHTML,
    recommendations: JSON.stringify(window.SITE_MORE_BY_PAGE)
  };
}

function check(base, mode) {
  const { window, work, personal, recommendations } = render(base, mode);
  const groups = window.SITE_CARD_LAYERS;
  const api = window.SITE_CARDS;
  const seen = new Set();
  const layerSlugs = new Set();
  const prefix = new URL(base).pathname;
  const pages = [];
  const resources = new Set();
  for (const [group, cards, rendered] of [
    ['work', window.SITE_WORK_CARDS, work], ['personal', window.SITE_PERSONAL_CARDS, personal]
  ]) {
    assert.equal(groups[group].length, cards.length, group + ': layer count mismatch');
    let expected = '';
    for (const card of cards) {
      const key = card.projectSlug;
      assert(key && !seen.has(key), 'Missing or repeated project key: ' + key);
      seen.add(key);
      const matches = groups[group].filter(layer => layer.projectSlug === key);
      assert.equal(matches.length, 1, key + ': expected one layer');
      const [layer] = matches;
      assert(layer.slug && !layerSlugs.has(layer.slug), 'Missing or repeated layer slug: ' + layer.slug);
      layerSlugs.add(layer.slug);
      const dest = destinations.has(key) ? destinations.get(key) : key + '/';
      const href = dest && (dest.startsWith('https:') ? dest : prefix + dest);
      assert.equal(card.href || null, href, key + ': wrong destination');
      assert.equal(!!card.closed, !dest, key + ': wrong closed status');
      if (group === 'work') pages.push([dest.slice(0, -1), layer.slug]);
      if (href && href.startsWith('/')) resources.add(dest + 'index.html');
      const html = api.renderWorkCard({ ...card, layer, slug: layer.slug });
      assert.equal(html.startsWith('<a '), !card.comingSoon && !card.closed, key);
      if (html.startsWith('<a ')) assert(html.includes('href="' + href + '"'), key);
      if (fixedScreens.has(key)) {
        const screens = [...html.matchAll(/(?:src|srcset)="[^"]*\/devices\/([^"]+)"/g)].map(m => m[1]);
        assert.deepEqual(screens, fixedScreens.get(key), key + ': unexpected alternative screen');
      }
      if (card.comingSoon && key.startsWith('raif-')) checkDraftCover(dest.slice(0, -1));
      for (const [, attr, value] of html.matchAll(/(src="|srcset="|url\()([^")]+)/g)) {
        const refs = attr === 'srcset="' ? value.split(',').map(s => s.trim().split(/\s+/)[0]) : [value];
        for (const ref of refs) {
          assert(ref.startsWith(prefix), key + ': ' + ref);
          resources.add(decodeURIComponent(ref.slice(prefix.length)));
        }
      }
      expected += html;
    }
    assert(rendered === expected, group + ': wrong order or artwork');
  }
  for (const resource of resources) assert(fs.statSync(path.join(root, resource)).isFile(), resource);
  const versions = file => [...read(file).matchAll(/scripts\/((?:cards-layers|work-cards)\.js\?v=[^"]+)"/g)].map(m => m[1]);
  const homeScripts = versions('index.html');
  assert.deepEqual(homeScripts.map(src => src.split('?')[0]), ['cards-layers.js', 'work-cards.js']);
  for (const [i, [page]] of pages.entries()) {
    const file = page + '/index.html';
    assert(read(file).includes('data-page="' + page + '"'), file);
    assert.deepEqual(versions(file), homeScripts, file + ': script versions');
    const next = pages.slice(i + 1).concat(pages.slice(0, i)).slice(0, 3).map(([, slug]) => slug);
    assert.deepEqual(Array.from(window.SITE_MORE_BY_PAGE[page]), next, page + ': recommendations');
  }
  const reversed = render(base, mode, groups => { groups.work.reverse(); groups.personal.reverse(); });
  assert(reversed.work === work, 'Work cards depend on layer order');
  assert(reversed.personal === personal, 'Personal cards depend on layer order');
  assert.equal(reversed.recommendations, recommendations, 'Recommendations depend on layer order');
  console.log(prefix, mode, 'OK —', seen.size, 'cards,', pages.length, 'case pages,', resources.size, 'local paths');
}

for (const base of ['https://nezhnik.com/', 'https://nezhnik.github.io/nezhnik.com/']) {
  for (const mode of ['webp', 'png']) check(base, mode);
}
for (const group of ['work', 'personal']) {
  for (const corrupt of [layers => layers.pop(), layers => layers.push(layers[0])]) {
    const result = render('https://nezhnik.com/', 'webp', groups => corrupt(groups[group]));
    assert(!result.work && !result.personal, group + ': expected static home links');
    if (group === 'work') assert.equal(result.recommendations, '{}', 'Expected static case links');
  }
}

const links = require('./sync-project-links.js');
links.sync({ check: !process.argv.includes('--sync') });

// Exercise the shared order and the shortcut even after today's drafts go live.
const select = require('./more-projects.js');
const catalog = require('./work-cards.js');
const sample = catalog.work.map((card, i) => ({ ...card, comingSoon: i < 3 }));
const last = sample.length - 1;
const selection = select(sample, last);
assert.deepEqual(selection.next, sample.slice(0, 3));
assert.equal(selection.shortcut, sample[3]);
sample[1].comingSoon = false;
assert.ok(!select(sample, last).shortcut);

// A single edit must reach the home page and the three preceding case lists.
sample.forEach(card => { card.comingSoon = false; });
sample[0].linkDesc = 'test <project> & "links"';
const preview = links.build(root, { ...catalog, work: sample });
const changed = [...preview].filter(([, html]) =>
  html.includes('test &lt;project&gt; &amp; &quot;links&quot;')
).map(([file]) => file);
assert.deepEqual(changed, ['index.html', ...sample.slice(-3).map(card => card.href.slice(2) + 'index.html')]);
