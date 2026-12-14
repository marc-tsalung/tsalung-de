// Übernimmt die vom Generator erzeugten Design-Seiten (*.dc.html) nach src/inhalt/de/.
// Aufruf: node scripts/uebernehmen.mjs <Ordner mit *.dc.html>
import fs from 'node:fs';
import path from 'node:path';
const quelle = process.argv[2];
const seiten = JSON.parse(fs.readFileSync('src/lib/seiten.json', 'utf8'));
const bilder = JSON.parse(fs.readFileSync('scripts/bilder.json', 'utf8'));
const unesc = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Jede Ersetzung muss greifen, sonst hat sich das Design geändert.
function tausche(s, a, b) { const n = s.replace(a, b); if (n === s) throw new Error('nicht gefunden: ' + a); return n; }

// Startseite: Sprüche stehen im Design als Skript, hier als fertiges HTML (Verhalten: public/seite.js)
function start(b, h) {
  const js = h.slice(h.indexOf('data-dc-script'));
  const lies = (re) => Function('return ' + js.match(re)[1])();
  const spr = lies(/const slogans = (\[[\s\S]*?\]);/);
  const zeile = s => esc(s).replace(/\n/g, '<br>');
  b = tausche(b, /<p class="big" aria-live="polite" style="([^"]*)">.*?<\/p>/s, (_, st) =>
    `<div class="big sprueche" data-sprueche style="${st.replace(/; display: flex.*$/, '')}">` + spr.map(([x, y], i) => `<p class="spruch"${i ? ' hidden' : ''}><span>${zeile(x)}</span><span style="color: #e07a45">${zeile(y)}</span></p>`).join('') + '</div>');
  // Pfeile und Punkte zum Blättern (Verhalten: public/seite.js)
  b = tausche(b, /<div style="(display: flex; align-items: center; gap: 4px[^"]*)">\s*<button type="button" onClick="\{\{prev\}\}"/, '<div data-punkte style="$1">\n<button type="button" data-zurueck');
  b = tausche(b, /<button type="button" onClick="\{\{next\}\}"/, '<button type="button" data-vor');
  b = tausche(b, /<sc-for list="\{\{dots\}\}".*?<\/sc-for>/s, spr.map((_, i) => `<button type="button" data-punkt="${i}" aria-label="Spruch ${i + 1} von ${spr.length}" style="display: block; padding: 20px 2px; background: none; border: 0; cursor: pointer"><span class="punkt${i ? '' : ' an'}"></span></button>`).join(''));
  return b;
}
for (const s of seiten) {
  const h = fs.readFileSync(path.join(quelle, s.datei + '.dc.html'), 'utf8');
  let b = h.slice(h.indexOf('</header>') + 9, h.lastIndexOf('<footer')).trim();
  if (s.key === 'start') b = start(b, h);
  // Platzhalter, die nicht auf die fertige Seite gehören
  b = b.replace(/<div style="[^"]*">\s*(?:<span style="[^"]*">\[Zertifikat[^\]]*\]<\/span>\s*)+<\/div>\s*/g, '')
    .replace(' · [später: Foto Tog Chöd draußen]', '')
    .replace('Schwert: [Leihschwert vorhanden / Bezug über mich].', 'Das Schwert besprechen wir im Vorgespräch.')
    .replace('[Datum der Veröffentlichung]', 'Dezember 2026');
  // Links zwischen den Seiten -> {{link:key}}
  for (const z of seiten) b = b.replaceAll(`href="${z.datei}.dc.html`, `href="{{link:${z.key}}}`);
  b = b.replaceAll('<a href="https://tantrayana.de">tibetischen Buddhismus</a>', '<a href="https://tantrayana.de/tibetischer-buddhismus/">tibetischen Buddhismus</a>')
    .replaceAll('href="https://tantrayana.de"', 'href="https://tantrayana.de/"');
  // Bilder -> Dateiname in src/assets/bilder
  b = b.replace(/\/_blob\/([0-9a-f]{32})/g, (_, id) => { if (!bilder[id]) throw new Error(`Bild unbekannt: ${id}`); return bilder[id].endsWith('.svg') ? '/' + bilder[id] : 'bild:' + bilder[id]; }); // SVG (Logo) liegt in public/
  // Layout fürs Handy beweglich machen
  b = b.replace(/padding: ([^;"]+)/g, (_, p) => {
    const v = p.trim().split(/\s+/);
    if (v.length === 1 && /^(36|40)px$/.test(v[0])) return `padding: clamp(24px, 4vw, ${v[0]})`;
    if (v[1] === '40px') v[1] = 'var(--rand)';
    if (v[1] === '56px') v[1] = 'clamp(20px, 4vw, 56px)';
    return 'padding: ' + v.map((x, i) => (i !== 1 && parseInt(x) >= 72) ? `clamp(${i === 0 && v.length > 2 ? 40 : 56}px, 8vw, ${x})` : x).join(' ');
  });
  b = b.replace(/minmax\((\d{3})px, 1fr\)/g, 'minmax(min($1px, 100%), 1fr)')
    .replace(/([; "])height: (\d{3})px; object-fit/g, '$1height: clamp(260px, 62vw, $2px); object-fit')
    .replace(/flex: (\d+) 1 (\d{3})px/g, 'flex: $1 1 min($2px, 100%)');
  // Lange Wörter dürfen auf schmalen Handys nicht überlaufen
  b = b.replaceAll('clamp(46px, 7vw, 110px)', 'min(11.5vw, clamp(46px, 7vw, 110px))').replaceAll('clamp(56px, 8vw, 120px)', 'min(14.5vw, clamp(56px, 8vw, 120px))');
  // Bordeaux für Tog Chöd als CSS-Variable (src/styles/seite.css)
  b = b.replaceAll('#4a1d14', 'var(--rost-tief)');
  // Links auf hellem Grund in Rostbraun (Kontrast)
  b = b.replace(/<section style="background: #(e9eef0|ebe5da)/g, '<section class="lt" style="background: #$1');
  const rest = b.match(/[\w-]+\.dc\.html[^"]*|_blob[^"]*|\{\{(?!link:)[^}]*|<sc-[^>]*|\[(?:Zert|später|Leih|Datum)[^\]]*/);
  if (rest) throw new Error('nicht umgesetzt: ' + rest[0] + ' in ' + s.datei);
  fs.mkdirSync('src/inhalt/de', { recursive: true });
  fs.writeFileSync(`src/inhalt/de/${s.key}.json`, JSON.stringify({
    title: unesc(h.match(/<title>(.*?)<\/title>/)[1]),
    description: unesc(h.match(/name="description" content="([^"]*)"/)?.[1] ?? ''),
    html: b,
  }, null, 1) + '\n');
}
console.log('übernommen:', seiten.length, 'Seiten');
