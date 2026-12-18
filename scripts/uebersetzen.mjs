// Erzeugt src/inhalt/en/<key>.json aus den deutschen Seiten und der Übersetzungsdatei.
// Aufruf: node scripts/uebersetzen.mjs <tsalung-en-Texte.md> [--offen <key>]
// Datei: "# gemeinsam" bzw. "# <key>", darunter Paare "DE: …" / "EN: …". Eine Seite entsteht nur,
// wenn jedes deutsche Textstück eine Übersetzung hat; ändert sich der deutsche Text, meldet das Skript die Stelle.
import fs from 'node:fs';
import { segmente, ersetzen, kurz } from './segmente.mjs';
import { standSetzen } from './stand.mjs';
const [datei, schalter, nur] = process.argv.slice(2);
const seiten = JSON.parse(fs.readFileSync('src/lib/seiten.json', 'utf8')).filter(s => s.en !== null);
const texte = { gemeinsam: new Map() }; let sek = 'gemeinsam', de = null;
for (const z of fs.readFileSync(datei, 'utf8').split(/\r?\n/)) {
  let m;
  if (m = z.match(/^# (\w+)/)) { sek = m[1]; texte[sek] ??= new Map(); }
  else if (m = z.match(/^DE: (.+)$/)) de = m[1].trim();
  else if (m = z.match(/^EN: (.+)$/)) { texte[sek].set(de, m[1].trim()); }
}
const finde = (x, key) => texte[key]?.get(x) ?? texte.gemeinsam.get(x);
for (const s of seiten) {
  const j = JSON.parse(fs.readFileSync(`src/inhalt/de/${s.key}.json`, 'utf8'));
  const ziel = `src/inhalt/en/${s.key}.json`;
  const fehlt = [...new Set([j.title, j.description, ...segmente(j.html).map(x => kurz(x).k)])].filter(x => x && !finde(x, s.key));
  if (schalter === '--offen' && nur === s.key) console.log(fehlt.map(x => `DE: ${x}\nEN: \n`).join('\n'));
  if (fehlt.length) {
    if (texte[s.key]) console.log(`${s.key}: ${fehlt.length} Stellen fehlen\n  ` + fehlt.join('\n  '));
    if (fs.existsSync(ziel)) console.log(`ACHTUNG ${s.key}: englische Seite ist veraltet`);
    continue;
  }
  fs.mkdirSync('src/inhalt/en', { recursive: true });
  const html = ersetzen(j.html, x => { const { k, lang } = kurz(x); return lang(finde(k, s.key)); });
  const fertig = html.replace(/(\d+)[ \u00a0]€/g, '€$1').replace(/<\/span>“/g, '</span>”'); // Schlusszeichen nach farbigem Zitatteil
  const seite = standSetzen({ title: finde(j.title, s.key), description: j.description && finde(j.description, s.key), stand: j.stand, html: fertig }, ziel, 'en');
  fs.writeFileSync(ziel, JSON.stringify(seite, null, 1) + '\n');
  console.log(s.key, 'fertig');
}
