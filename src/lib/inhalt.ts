import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { pfad, wissen, type Sprache } from './seiten';

const bilder = import.meta.glob<{ default: ImageMetadata }>('../assets/bilder/*.jpg', { eager: true });
export const bild = (name: string) => {
  const b = bilder[`../assets/bilder/${name}`];
  if (!b) throw new Error('Bild fehlt: ' + name);
  return b.default;
};

/** Setzt Links und Bilder in einem übernommenen Seiteninhalt. */
export async function fertig(html: string, sp: Sprache) {
  html = html.replace(/\{\{link:(\w+)\}\}/g, (_, k) => pfad(k, sp))
    .replace(/href="https:\/\/tantrayana\.de\/([^"]*)"/g, (_, p) => `href="${wissen(p, sp)}"`);
  let nr = 0;
  const teile = html.split(/(<img src="bild:[^>]+>)/);
  for (let i = 0; i < teile.length; i++) {
    const m = teile[i].match(/^<img src="bild:([^"]+)"(.*)>$/s);
    if (!m) continue;
    const src = bild(m[1]);
    const breiten = [...new Set([480, 800, 1200, 1600].map(w => Math.min(w, src.width)))];
    const fassungen = await Promise.all(breiten.map(width => getImage({ src, width, format: 'webp', quality: 78 })));
    const std = fassungen[Math.min(1, fassungen.length - 1)];
    const lade = nr++ === 0 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
    teile[i] = `<img src="${std.src}" srcset="${fassungen.map((f, j) => `${f.src} ${breiten[j]}w`).join(', ')}" sizes="${m[2].includes('data-voll') ? '100vw' : '(max-width: 1100px) 100vw, 50vw'}" width="${src.width}" height="${src.height}" ${lade}${m[2]}>`;
  }
  return teile.join('');
}

/** Vorschaubild (Open Graph): das erste Bild der Seite, sonst das der Startseite. */
export async function vorschau(html: string) {
  const name = html.match(/bild:([^"]+\.jpg)/)?.[1] ?? 'tsokar.jpg';
  return (await getImage({ src: bild(name), width: 1200, height: 630, fit: 'cover', format: 'jpg', quality: 80 })).src;
}

/** Fragen und Antworten einer Seite als FAQPage-Daten. */
export function fragen(html: string) {
  const text = (s: string) => s.replace(/<\/(p|li|ul)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  return [...html.matchAll(/<summary[^>]*>(.*?)<\/summary>(.*?)<\/details>/gs)].map(m => ({ '@type': 'Question', name: text(m[1]), acceptedAnswer: { '@type': 'Answer', text: text(m[2]) } }));
}
