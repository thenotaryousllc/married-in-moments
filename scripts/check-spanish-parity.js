#!/usr/bin/env node
// Spanish parity guard (added Dec 21, 2026 after the New Year's section shipped in English only).
// Fails if the Spanish page (/es) is missing a seasonal section or a price that the English pages show.
// Runs automatically before every commit (.git/hooks/pre-commit). Run by hand: node scripts/check-spanish-parity.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ES = process.env.ES_PAGE || 'oficiante-de-bodas-en-espanol.html';
const EN = ['index.html', 'services.html'];
// Prices that are English-only on purpose. Format: '$123': 'reason'. Keep this list short.
const IGNORE = {};

const strip = html => html
  .replace(/<!--[\s\S]*?-->/g, ' ')                 // paused/commented-out blocks don't count
  .replace(/<script[\s\S]*?<\/script>/gi, m => /ld\+json/.test(m) ? m : ' ');
const es = strip(read(ES));
const problems = [];

// 1) Every seasonal section (class nye-sec) on the English homepage needs a Spanish twin with the same show/hide dates.
const secRe = /<section[^>]*class="[^"]*\bnye-sec\b[^"]*"[^>]*>/g;
const attrs = tag => ({ id: (tag.match(/\bid="([^"]*)"/) || [])[1], from: (tag.match(/data-from="([^"]*)"/) || [])[1] || '', until: (tag.match(/data-until="([^"]*)"/) || [])[1] || '' });
const esSecs = (es.match(secRe) || []).map(attrs);
for (const tag of strip(read('index.html')).match(secRe) || []) {
  const a = attrs(tag);
  if (a.until && Date.parse(a.until) < Date.now()) continue;             // season already over
  if (!esSecs.some(b => b.from === a.from && b.until === a.until))
    problems.push(`Seasonal section #${a.id} (from ${a.from || 'now'} until ${a.until || 'forever'}) has no Spanish twin on ${ES}`);
}

// 2) Every dollar amount on the English pages must also appear on the Spanish page.
const dollars = html => new Set((html.match(/\$\d[\d,]*/g) || []).map(s => s.replace(/,/g, '')));
const esDollars = dollars(es);
for (const f of EN) {
  for (const d of dollars(strip(read(f)))) {
    if (!esDollars.has(d) && !IGNORE[d]) problems.push(`${d} appears on ${f} but not on ${ES}`);
  }
}

if (problems.length) {
  console.error('\nSPANISH PAGE OUT OF SYNC — fix before committing:\n- ' + problems.join('\n- ') + '\n');
  console.error('If a price truly should not be on the Spanish page, add it to IGNORE in scripts/check-spanish-parity.js with a reason.\n');
  process.exit(1);
}
console.log('Spanish parity OK');
