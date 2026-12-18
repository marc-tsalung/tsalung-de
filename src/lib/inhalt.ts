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
  const teile = html.split(/(<img src="bild:[^>]+>)/);
  for (let i = 0; i < teile.length; i++) {
    const m = teile[i].match(/^<img src="bild:([^"]+)"(.*)>$/s);
    if (!m) continue;
    const src = bild(m[1]);
    const breiten = [...new Set([480, 800, 1200, 1600, 2000, 2400].map(w => Math.min(w, src.width)))];
    const fassungen = await Promise.all(breiten.map(width => getImage({ src, width, format: 'webp', quality: 78 })));
    const std = fassungen[Math.min(1, fassungen.length - 1)];
    const sizes = m[2].match(/ data-sizes="([^"]*)"/)?.[1] ?? '100vw';
    const lade = m[2].includes(' data-vorrang') ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
    const rest = m[2].replace(/ data-(sizes|vorrang)="[^"]*"/g, '');
    teile[i] = `<img src="${std.src}" srcset="${fassungen.map((f, j) => `${f.src} ${breiten[j]}w`).join(', ')}" sizes="${sizes}" width="${src.width}" height="${src.height}" ${lade}${rest}>`;
  }
  return teile.join('');
}

/** Kurskarten der Seite „Kurse“ als Course-Daten (schema.org). */
export function kurse(html: string) {
  const text = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  return [...html.matchAll(/<p class="nr"[^>]*>\d+<\/p><h3>(.*?)<\/h3><p>(.*?)<\/p>/gs)].map(m => ({ '@type': 'Course', name: text(m[1]), description: text(m[2]) }));
}
