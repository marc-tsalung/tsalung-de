import liste from './seiten.json';
export type Sprache = 'de' | 'en';
export interface Inhalt { title: string; description: string; stand: string | null; html: string }

const dateien = import.meta.glob<{ default: Inhalt }>('../inhalt/*/*.json', { eager: true });
export const inhalt = (key: string, sp: Sprache) => dateien[`../inhalt/${sp}/${key}.json`]?.default;

// Adressen auf tantrayana.de: auf englischen Seiten die englische Fassung
const WISSEN: Record<string, string> = { '': 'en/', 'tibetischer-buddhismus/': 'en/tibetan-buddhism/', 'energiekoerper/': 'en/energy-body/', 'gelebter-buddhismus/': 'en/lived-buddhism/', 'tsa-lung-und-tog-choed/': 'en/tsa-lung-and-tog-choed/', 'ueber-mich/': 'en/about/', 'dharma/#natur': 'en/dharma/#natur', 'tulku-lobsang-rinpoche/#die-sechs-yogas-von-naropa': 'en/tulku-lobsang-rinpoche/#die-sechs-yogas-von-naropa' };
export const wissen = (pfad: string, sp: Sprache) => 'https://tantrayana.de/' + (sp === 'en' ? WISSEN[pfad] ?? pfad : pfad);

// Einzige Zuordnung deutsch <-> englisch: seiten.json. Rechtstexte gibt es nur deutsch (en: null).
export const seiten = liste;
export function pfad(key: string, sp: Sprache) {
  const s = seiten.find(x => x.key === key)!;
  const p = sp === 'en' && s.en !== null ? '/en/' + s.en : '/' + s.de;
  return p.endsWith('/') ? p : p + '/';
}
