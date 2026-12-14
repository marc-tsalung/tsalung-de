// Prüft dist/: interne Links, Sprungziele, Titel, Beschreibungen, H1, fremde Quellen, Alt-Texte.
import fs from 'node:fs'; import path from 'node:path';
const D = 'dist', S = new Map();
(function geh(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? (p !== path.join(D, 'p') && geh(p)) : e.name.endsWith('.html') && S.set(('/' + path.relative(D, p).replaceAll('\\', '/')).replace(/index\.html$/, ''), fs.readFileSync(p, 'utf8')); } })(D);
let n = 0; const f = (...x) => { n++; console.log(...x); };
for (const [p, h] of S) {
  for (const [, l] of h.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(l)) continue;
    const [z, a] = l.split('#'); const ziel = z || p;
    if (S.has(ziel)) { if (a && !S.get(ziel).includes(`id="${a}"`)) f(p, 'Sprungziel fehlt', l); }
    else if (!fs.existsSync(path.join(D, ziel))) f(p, 'Link fehlt', l);
  }
  for (const [, l] of h.matchAll(/(?:src|srcset)="([^"]+)"/g)) for (const x of l.split(',')) { const u = x.trim().split(' ')[0]; if (/^https?:/.test(u)) f(p, 'fremde Quelle', u); else if (!fs.existsSync(path.join(D, u))) f(p, 'Datei fehlt', u); }
  if ((h.match(/<h1/g) || []).length !== 1) f(p, 'H1-Anzahl');
  if (/<img(?![^>]* alt=)/.test(h)) f(p, 'Alt-Text fehlt');
  if (/googleapis|\{\{|"bild:|_blob|Platzhalter:/.test(h)) f(p, 'Rest gefunden');
  const t = h.match(/<title>(.*?)<\/title>/)[1].replaceAll('&amp;', '&'), d = h.match(/name="description" content="([^"]*)"/)?.[1];
  if (t.length > 60) f(p, 'Titel', t.length); if (d?.length > 160) f(p, 'Beschreibung', d.length);
}
console.log(S.size, 'Seiten,', n, 'Auffälligkeiten');
