const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
for (const [, id] of source.matchAll(/\$\("([^"]+)"\)/g)) assert.ok(ids.has(id), `Missing DOM ID: ${id}`);

const canvasOps = [];
class Element {
  constructor() {
    this.children = []; this.dataset = {}; this.style = {}; this.hidden = false;
    this.classList = { add() {}, remove() {}, toggle() {} };
    this.width = 640; this.height = 400; this.complete = true;
    this.naturalWidth = 2400; this.naturalHeight = 1500;
  }
  appendChild(child) { this.children.push(child); return child; }
  append(...children) { this.children.push(...children); }
  prepend(child) { this.children.unshift(child); }
  replaceChildren(...children) { this.children = children; }
  set innerHTML(value) { this.children = []; this.html = value; }
  setAttribute(key, value) { this[key] = value; }
  addEventListener() {}
  querySelectorAll() { return []; }
  querySelector() { return null; }
  getBoundingClientRect() { return { width: 1000, height: 625 }; }
  setPointerCapture() {}
  getContext() { return new Proxy({}, { get: (_, key) => (...args) => canvasOps.push([key, ...args]) }); }
}
const elements = new Map([...ids].map(id => [id, new Element()]));
const legacy = JSON.stringify({
  'rails-l-0-1': { brand: 'Existing right', price: 85000, termId: '12', logo: 'right.png' },
  'door-fr-0-0': { brand: 'Existing left', price: 300, termId: 'forever', logo: 'left.png', sponsorUrl: 'https://t.me/example' },
  'hood-0-0': { brand: 'Shared legacy', price: 100, termId: '12', logo: 'bumper.png' },
});
const writes = [];
const context = vm.createContext({
  console, URL, Intl, Map, Set, Number, Math, JSON, Blob,
  localStorage: { getItem: key => key === 'glb-mvp-v1' ? legacy : null, setItem: (...args) => writes.push(args) },
  document: {
    getElementById: id => elements.get(id),
    querySelector: () => new Element(), querySelectorAll: () => [],
    createElement: () => new Element(), createElementNS: () => new Element(),
    createTextNode: text => ({ textContent: text }), addEventListener() {},
  },
  Image: class extends Element { set src(value) { this._src = value; this.onload?.(); } },
  window: { addEventListener() {} }, navigator: {},
  fetch: () => new Promise(() => {}), requestAnimationFrame() {},
  setTimeout() {}, clearTimeout() {}, matchMedia: () => ({ matches: false }),
  DREAMCAR_CONTENT: {
    donationUrl: 'https://pay.cloudtips.ru/p/4f3f700a',
    placements: { 'rails-l-0-1': { confirmed: true, brand: 'Published', price: 90000, logo: 'published.png' } },
    donations: [
      { id: 'one', amount: 500, confirmed: true, name: 'Public donor', publishName: true, url: 'https://t.me/example' },
      { id: 'two', amount: 250, confirmed: true, name: 'Private name', url: 'https://example.com' },
      { id: 'one', amount: 9999, confirmed: true },
      { id: 'pending', amount: 9999, confirmed: false },
      { id: 'invalid', amount: -1, confirmed: true },
    ],
  },
});
vm.runInContext(fs.readFileSync(path.join(root, 'car-zone-points.js'), 'utf8'), context);
vm.runInContext(source, context);
const run = code => vm.runInContext(code, context);
assert.equal(run('CELLS.length'), 98);
assert.equal(run('new Set(CELLS.map(c => c.id)).size'), 98);
assert.deepEqual(JSON.parse(run('JSON.stringify(VIEWS.map(v => CELLS.filter(c => c.views[v]).length))')), [32, 32, 11, 23]);
assert.equal(run(`Object.entries(ZONES).every(([id,z]) => Array.from({length:z.grid[1]},(_,r) => Array.from({length:z.grid[0]},(_,c) => CELLS.some(cell => cell.id === id+'-'+r+'-'+c)).every(Boolean)).every(Boolean))`), true);
assert.equal(run(`SIDE_PAIRS.every(([right,left]) => CELLS.filter(c => c.zoneId === right).every(r => {
  const l = CELLS.find(c => c.id === r.id.replace(right,left));
  return r.views.right.every(([x,y],i) => Math.abs(l.views.left[i][0] + x - 100) < 1e-9 && l.views.left[i][1] === y);
}))`), true);
assert.equal(run(`bookingFor(CELLS.find(c => c.id === 'hood-left-0-0'))`), null);
assert.equal(run(`bookingFor(CELLS.find(c => c.id === 'door-fl-0-0'))`), null);
assert.equal(run(`bookingFor(CELLS.find(c => c.id === 'door-fr-0-0')).brand`), 'Existing left');
assert.equal(elements.get('soldCount').textContent, 3);
assert.equal(elements.get('raised').textContent, new Intl.NumberFormat('ru-RU').format(91150) + ' ₽');
assert.equal(elements.get('supportersList').children.length, 2);
assert.equal(elements.get('supportersList').children[1].children[0].textContent, 'Анонимный участник');
assert.equal(elements.get('supportersList').children[1].children[0].href, undefined);
assert.equal(run(`safePublicUrl('javascript:alert(1)')`), null);
assert.equal(run(`safePublicUrl('https://user:secret@example.com')`), null);
run('ready = true; side = "left"; openCell("door-fr-0-0")');
assert.equal(elements.get('telegramContact').hidden, true);
assert.equal(elements.get('placementSponsor').children[0].href, 'https://t.me/example');
assert.ok(canvasOps.some(op => op[0] === 'scale' && op[1] === -1));
assert.ok(!canvasOps.some(op => op[0] === 'stroke'), 'Occupied preview has no dashed outline');
canvasOps.length = 0;
run('side = "right"; openCell("door-fl-0-0")');
assert.equal(elements.get('telegramContact').hidden, false);
assert.ok(canvasOps.some(op => op[0] === 'stroke'), 'Free preview shows the placement');
run('closePanel(); side = "left"; editing = true;');
const originalX = run('ZONES["fender-l"].pts[0][0]');
elements.get('zones').onpointerdown({
  target: { closest: () => null, tagName: 'polygon', dataset: { id: 'fender-r' } },
  clientX: 100, clientY: 100, pointerId: 1, preventDefault() {},
});
elements.get('zones').onpointermove({ clientX: 110, clientY: 100 });
elements.get('zones').onpointerup();
assert.ok(Math.abs(run('ZONES["fender-l"].pts[0][0]') - originalX + 1) < 1e-9);
assert.equal(run('JSON.stringify(ZONES["fender-l"].pts) === JSON.stringify(ZONES["fender-r"].pts)'), true);
assert.equal(run('CELLS.length'), 98);
assert.ok(writes.every(([key]) => key === 'glb-mvp-zones-v2'));
assert.equal(run(`localStorage.getItem('glb-mvp-v1')`), legacy);
console.log('PASS: 98 independent slots, mirrored geometry, legacy records, sponsor preview, links and confirmed donations.');
