#!/usr/bin/env node
/**
 * BreadcrumbList JSON-LD на страницы проектов: Главная → <название проекта>.
 * Идемпотентен: пропускает страницы, где разметка уже есть.
 * Запуск: node patch-breadcrumbs.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SKIP = new Set(['index.html', '404.html', 'og-preview.html']);

function extract(html, re) {
  const m = html.match(re);
  return m ? m[1] : null;
}

fs.readdirSync(ROOT)
  .filter((f) => f.endsWith('.html') && !SKIP.has(f))
  .forEach((file) => {
    const filePath = path.join(ROOT, file);
    let html = fs.readFileSync(filePath, 'utf8');

    const canonical = extract(html, /<link href="([^"]+)" rel="canonical"\/>/);
    const title = extract(html, /<meta content="([^"]+)" property="og:title"\/>/);
    if (!canonical || !title) {
      console.log('нет canonical/og:title:', file);
      return;
    }

    if (html.includes('"BreadcrumbList"')) {
      // Синхронизировать названия в существующем JSON-LD с og:title
      const before = html;
      html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (block, json) => {
        try {
          const data = JSON.parse(json);
          const graph = data['@graph'] || (data['@type'] ? [data] : []);
          graph.forEach((node) => {
            if (node['@type'] === 'BreadcrumbList') {
              (node.itemListElement || []).forEach((li) => {
                if (li.position === 2) li.name = title;
              });
            }
            if (node['@type'] === 'CreativeWork') {
              node.name = title;
              node.headline = title + ' — Михаил Нежник';
            }
          });
          return (
            '<script type="application/ld+json">\n' +
            JSON.stringify(data, null, 2).replace(/</g, '\\u003c') +
            '\n</script>'
          );
        } catch (e) {
          return block;
        }
      });
      console.log(html !== before ? 'синхронизировано:' : 'без изменений:', file);
      if (html !== before) fs.writeFileSync(filePath, html);
      return;
    }

    const block =
      '<script type="application/ld+json">\n' +
      JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://nezhnik.com/' },
            { '@type': 'ListItem', position: 2, name: title, item: canonical }
          ]
        },
        null,
        2
      ).replace(/</g, '\\u003c') +
      '\n</script>\n';

    html = html.replace('</head>', block + '</head>');
    fs.writeFileSync(filePath, html);
    console.log('breadcrumbs:', file);
  });

console.log('patch-breadcrumbs: готово');
