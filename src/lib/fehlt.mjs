// Pfade der englischen Seiten, die noch nicht übersetzt sind (kein src/inhalt/en/<key>.json)
import fs from 'node:fs';
export function fehltNoch() {
  return JSON.parse(fs.readFileSync('src/lib/seiten.json', 'utf8'))
    .filter(s => s.en !== null && !fs.existsSync(`src/inhalt/en/${s.key}.json`))
    .map(s => '/en/' + (s.en ? s.en + '/' : ''));
}
