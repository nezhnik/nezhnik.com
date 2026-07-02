#!/usr/bin/env node
/**
 * Ставит/обновляет ?v=ГГГГММДД у локальных CSS/JS во всех html.
 * Кэш на хостинге 7 дней — без версии посетители видят старые стили после деплоя.
 * Запускать перед каждой заливкой на Reg.ru: node scripts/bump-asset-version.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const now = new Date();
const STAMP =
  now.getFullYear() +
  String(now.getMonth() + 1).padStart(2, '0') +
  String(now.getDate()).padStart(2, '0');

// href/src на локальные css|js (css/…, scripts/…, fonts-local.css) — внешние URL не трогаем
const RE = /(href|src)="((?:css\/|scripts\/|fonts-local)[^"?]*\.(?:css|js))(?:\?v=\d+)?"/g;

fs.readdirSync(ROOT)
  .filter((f) => f.endsWith('.html'))
  .forEach((file) => {
    const filePath = path.join(ROOT, file);
    let html = fs.readFileSync(filePath, 'utf8');
    const before = html;
    html = html.replace(RE, '$1="$2?v=' + STAMP + '"');
    if (html !== before) {
      fs.writeFileSync(filePath, html);
      console.log('v=' + STAMP + ':', file);
    }
  });

console.log('bump-asset-version: готово');
