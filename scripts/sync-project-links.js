// Generate the no-JavaScript lists before publishing. No browser or dependencies.
// node scripts/sync-project-links.js [--check]
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const cards = require('./work-cards.js');
const recommendations = require('./more-projects.js');

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function item(card, nested, personal) {
  const title = card.linkTitle || card.title;
  let desc = card.linkDesc;
  if (!desc && !personal) {
    // Use the full caption unless a shorter navigation label was supplied.
    desc = card.desc.replaceAll('\u00a0', ' ').replaceAll('\u2011', '-')
      .replace(/^[А-ЯЁ](?=[а-яё])/, first => first.toLowerCase());
  }
  const label = escape(desc ? title + ' — ' + desc : title);
  if (card.closed) return '<li>' + label + '. Проект закрыт.</li>';
  if (card.comingSoon) return '<li>' + label + '. Кейс будет позже.</li>';
  if (!/^(?:\.\/[\w-]+\/|https:\/\/[^/])/i.test(card.href)) {
    throw new Error('Invalid project link for ' + card.projectSlug);
  }
  const href = nested ? card.href.replace(/^\.\//, '../') : card.href;
  return '<li><a href="' + escape(href) + '">' + label + '</a></li>';
}

function list(group, nested = false, personal = false) {
  return ['<ul>', ...group.map(card => item(card, nested, personal)), '</ul>'].join('\n');
}

function build(root, { work, personal }) {
  const updates = new Map();
  function replace(file, pattern, contents) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const matches = [...source.matchAll(pattern)];
    if (matches.length !== 1) throw new Error('Expected one project list in ' + file);
    const result = source.replace(pattern, (_, open, close) => open + contents + close);
    if (result !== source) updates.set(file, result);
  }

  const ids = new Set();
  for (const card of [...work, ...personal]) {
    if (!card.projectSlug || ids.has(card.projectSlug)) throw new Error('Invalid project ID: ' + card.projectSlug);
    ids.add(card.projectSlug);
  }
  replace('index.html', /(<nav [^>]*\bid="home-project-links"[^>]*>)[\s\S]*?(<\/nav>)/g,
    ['','<h2>Рабочие проекты</h2>', list(work), '<h2>Личные проекты</h2>', list(personal, false, true), ''].join('\n'));

  const pages = new Set();
  for (const [index, card] of work.entries()) {
    const page = /^\.\/([\w-]+)\/$/.exec(card.href)?.[1];
    if (!page || pages.has(page)) throw new Error('Invalid or duplicate case URL: ' + card.href);
    pages.add(page);
    const { next, shortcut } = recommendations(work, index);
    const entries = shortcut ? [...next, shortcut] : next;
    const contents = card.comingSoon || card.closed ? '' :
      '\n<nav class="home-project-links" aria-label="Ещё проекты">\n' + list(entries, true) + '\n</nav>\n';
    const panel = new RegExp('(<div [^>]*\\bid="home-more-projects-list" data-page="' + page +
      '">)\\s*(?:<nav class="home-project-links"[^>]*>[\\s\\S]*?</nav>\\s*)?(</div>)', 'g');
    replace(page + '/index.html', panel, contents);
  }
  return updates;
}

function sync({ check }) {
  const root = path.join(__dirname, '..');
  // Validate every destination and panel before writing the first file.
  const updates = build(root, cards);
  if (check && updates.size) {
    throw new Error('Run node scripts/sync-project-links.js to update ' + [...updates.keys()].join(', '));
  }
  for (const [file, text] of updates) {
    fs.writeFileSync(path.join(root, file), text);
    console.log('Updated ' + file);
  }
  console.log('Static project links OK (' + cards.work.length + ' work, ' + cards.personal.length + ' personal)');
}

if (require.main === module) sync({ check: process.argv.includes('--check') });
module.exports = { build, sync };
