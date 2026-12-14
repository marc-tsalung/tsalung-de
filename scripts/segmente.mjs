// Zerlegt einen Seiteninhalt in Textstücke (Grundlage der Übersetzung).
// [{ text, art: 'text'|'attr' }, ...] – Reihenfolge wie auf der Seite.
const INLINE = /^<\/?(em|b|strong|i|br|sup|a)\b/;
export function zerlegen(html) {
  // Links, die Blöcke umschließen (Karten), sind Layout und trennen
  const marke = html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (g, a, inn) => /<(?!\/?(em|b|strong|i|br)\b)/.test(inn) ? `<xa${a}>${inn}</xa>` : g);
  const teile = []; let puffer = '';
  const raus = () => { if (puffer) teile.push({ roh: puffer, text: /\p{L}/u.test(puffer.replace(/<[^>]*>/g, '')) }); puffer = ''; };
  for (const t of marke.split(/(<[^>]+>)/)) {
    if (!t) continue;
    if (t.startsWith('<') && !INLINE.test(t)) { raus(); teile.push({ roh: t.replace(/^<(\/?)xa/, '<$1a'), text: false }); }
    else puffer += t;
  }
  raus();
  return teile;
}
const ATTR = /(alt|aria-label)="([^"]*\p{L}[^"]*)"/gu;
const norm = s => s.replace(/\s+/g, ' ').trim();
export function segmente(html) {
  const out = [];
  for (const t of zerlegen(html)) {
    if (t.text) out.push(norm(t.roh));
    else for (const m of t.roh.matchAll(ATTR)) out.push(norm(m[2]));
  }
  return [...new Set(out)];
}
export function ersetzen(html, f) {
  return zerlegen(html).map(t => t.text
    ? t.roh.match(/^\s*/)[0] + f(norm(t.roh)) + t.roh.match(/\s*$/)[0]
    : t.roh.startsWith('<') ? t.roh.replace(ATTR, (_, a, v) => `${a}="${f(norm(v)).replace(/"/g, '&quot;')}"`) : t.roh).join('');
}
// Attribute inline stehender Tags kürzen (<a href=… style=…> -> <a1>) und wieder einsetzen
export function kurz(s) {
  const tags = []; const n = {};
  const k = s.replace(/<(a|em|b|strong|i|sup)\s[^>]*>/g, (g, t) => { n[t] = (n[t] ?? 0) + 1; tags.push([`<${t}${n[t]}>`, g]); return `<${t}${n[t]}>`; });
  return { k, lang: x => tags.reduce((y, [a, b]) => { if (!y.includes(a)) throw new Error(`Marke ${a} fehlt: ${x}`); return y.replace(a, () => b); }, x) };
}
