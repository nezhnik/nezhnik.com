// Run with Node after editing the home page header. Static links work without JS.
// node scripts/sync-header.js [--check]
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const partial = /<!-- partial:header -->[\s\S]*?<!-- \/partial:header -->/;
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const source = home.match(partial)?.[0];
if (!source) throw new Error('Missing header partial in index.html');
const shared = source.replace(' aria-current="page"', '').replace(' w--current', '');
const nested = shared.replaceAll('href="./', 'href="../').replaceAll('src="images/', 'src="../images/');
const pages = ['404.html'];
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  const file = path.join(entry.name, 'index.html');
  if (entry.isDirectory() && fs.existsSync(path.join(root, file))) pages.push(file);
}
for (const page of pages) {
  const file = path.join(root, page);
  const html = fs.readFileSync(file, 'utf8');
  if (!partial.test(html)) throw new Error('Missing header partial in ' + page);
  const updated = html.replace(partial, () => page === '404.html' ? shared : nested);
  if (updated === html) continue;
  if (process.argv.includes('--check')) {
    console.error('Header out of sync in ' + page);
    process.exitCode = 1;
  } else {
    fs.writeFileSync(file, updated);
  }
}
