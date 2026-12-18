// Übernimmt die vom Generator erzeugten Design-Seiten (*.dc.html) nach src/inhalt/<sprache>/.
// Aufruf: node scripts/uebernehmen.mjs <Ordner mit *.dc.html> [de|en]
// Dazu: Gestaltung -> src/styles/seite.css, neue oder geänderte Bilder aus <Ordner>/bilder -> src/assets/bilder.
import fs from 'node:fs';
import path from 'node:path';
import { standSetzen } from './stand.mjs';
const [quelle, sprache = 'de'] = process.argv.slice(2);
const seiten = JSON.parse(fs.readFileSync('src/lib/seiten.json', 'utf8'));
const unesc = s => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const monate = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const neu = []; let css = null;
for (const s of seiten) {
  const f = path.join(quelle, s.datei + '.dc.html');
  if (!fs.existsSync(f)) { if (sprache === 'de') throw new Error('fehlt: ' + f); continue; }
  const h = fs.readFileSync(f, 'utf8');
  css ??= h.match(/\/\* seite\.css Anfang \*\/\n([\s\S]*?)\n\/\* seite\.css Ende \*\//)?.[1];
  if (!css) throw new Error('Gestaltung (seite.css) nicht gefunden in ' + f);
  let b = h.slice(h.indexOf('</header>') + 9, h.lastIndexOf('<footer class="fuss"')).trim();
  // Links zwischen den Seiten -> {{link:key}}
  for (const z of seiten) b = b.replaceAll(`href="${z.datei}.dc.html`, `href="{{link:${z.key}}}`);
  // Bilder -> Dateiname in src/assets/bilder
  b = b.replace(/<img src="bilder\/([\w-]+\.jpg)"/g, (_, n) => {
    const q = path.join(quelle, 'bilder', n), ziel = 'src/assets/bilder/' + n;
    if (!fs.existsSync(q)) throw new Error(`Bild fehlt: ${q} (${f})`);
    if (!fs.existsSync(ziel) || !fs.readFileSync(q).equals(fs.readFileSync(ziel))) { fs.mkdirSync('src/assets/bilder', { recursive: true }); fs.copyFileSync(q, ziel); if (!neu.includes(n)) neu.push(n); }
    return `<img src="bild:${n}"`;
  }).replaceAll('src="favicon.svg"', 'src="/favicon.svg"');
  const d = h.match(/Stand: (\d+)\. (\S+) (\d{4})/);
  const rest = b.match(/[\w-]+\.dc\.html[^"]*|_blob[^"]*|"bilder\/[^"]*|⟪[^⟫]*/);
  if (rest) throw new Error('nicht umgesetzt: ' + rest[0] + ' in ' + f);
  fs.mkdirSync('src/inhalt/' + sprache, { recursive: true });
  const ziel = `src/inhalt/${sprache}/${s.key}.json`;
  fs.writeFileSync(ziel, JSON.stringify(standSetzen({
    title: unesc(h.match(/<title>(.*?)<\/title>/)[1]),
    description: unesc(h.match(/name="description" content="([^"]*)"/)?.[1] ?? ''),
    stand: d ? `${d[3]}-${String(monate.indexOf(d[2]) + 1).padStart(2, '0')}-${d[1].padStart(2, '0')}` : null,
    html: b,
  }, ziel, sprache), null, 1) + '\n');
}
fs.writeFileSync('src/styles/seite.css', css + '\n');
console.log('übernommen:', sprache + (neu.length ? ', Bilder: ' + neu.join(', ') : ''));
