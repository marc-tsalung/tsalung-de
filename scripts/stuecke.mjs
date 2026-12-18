// node scripts/stuecke.mjs liste <md> <key>            -> offene Textstücke nummeriert
// node scripts/stuecke.mjs rein  <md> <key> <en.txt>   -> Zeilen "12| English" als DE/EN-Paare anhängen
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const [was, md, key, en] = process.argv.slice(2);
const aus = execFileSync('node', ['scripts/uebersetzen.mjs', md, '--offen', key], { encoding: 'utf8', maxBuffer: 1e8 });
const de = [...new Set([...aus.matchAll(/^DE: (.+)$/gm)].map(m => m[1]))];
if (was === 'liste') console.log(`##### ${key}\n` + de.map((x, i) => `${i + 1}| ${x}`).join('\n'));
else {
  const z = new Map(fs.readFileSync(en, 'utf8').split(/\r?\n/).map(l => l.match(/^(\d+)\| (.+)$/)).filter(Boolean).map(m => [+m[1], m[2].trim()]));
  const fehlt = de.map((_, i) => i + 1).filter(i => !z.has(i));
  if (fehlt.length || z.size !== de.length) { console.log(key, 'FEHLT', fehlt.join(','), 'Zahl', z.size, de.length); process.exit(1); }
  de.forEach((d, i) => { const a = (d.match(/<\/?\w+>/g) || []).sort().join(), b = (z.get(i + 1).match(/<\/?\w+>/g) || []).sort().join(); if (a !== b) console.log(key, 'MARKEN', i + 1, a, '|', b); });
  fs.appendFileSync(md, `\n# ${key}\n` + de.map((d, i) => `\nDE: ${d}\nEN: ${z.get(i + 1)}\n`).join(''));
  console.log(key, de.length, 'Stücke');
}
