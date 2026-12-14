// Menü schließen, sobald ein Sprungziel auf derselben Seite angeklickt wird
document.querySelectorAll('.menue a').forEach(a => a.addEventListener('click', () => a.closest('details')?.removeAttribute('open')));

// Startseite: wechselnde Sprüche (Start zufällig, dann der Reihe nach, alle 6 s), Pfeile und Punkte zum Blättern.
const feld = document.querySelector('[data-sprueche]');
if (feld) {
  const spr = [...feld.querySelectorAll('.spruch')], punkte = [...document.querySelectorAll('.punkt')];
  let pos = Math.floor(Math.random() * spr.length), uhr = null, haelt = false;
  const zeige = () => { spr.forEach((s, i) => { s.hidden = i !== pos; }); punkte.forEach((p, i) => p.classList.toggle('an', i === pos)); };
  // Wer am Gerät weniger Bewegung eingestellt hat, sieht keinen automatischen Wechsel. Mauszeiger auf dem Spruch hält an.
  const bewegt = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const starte = () => { clearInterval(uhr); if (bewegt) uhr = setInterval(() => { if (!haelt && !feld.matches(':hover') && !document.hidden) { pos = (pos + 1) % spr.length; zeige(); } }, 6000); };
  const geh = n => { pos = (n + spr.length) % spr.length; zeige(); starte(); };
  document.querySelector('[data-zurueck]')?.addEventListener('click', () => geh(pos - 1));
  document.querySelector('[data-vor]')?.addEventListener('click', () => geh(pos + 1));
  document.querySelectorAll('[data-punkt]').forEach(k => k.addEventListener('click', () => geh(Number(k.dataset.punkt))));
  zeige();
  if (bewegt) {
    // Knopf zum Anhalten, auch für Handy und Tastatur
    const en = document.documentElement.lang === 'en', bild = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
    const strich = document.querySelector('[data-punkte]'), knopf = document.createElement('button');
    const male = () => { knopf.innerHTML = bild(haelt ? 'M7 4v16l13-8z' : 'M6 4h4v16H6zM14 4h4v16h-4z'); knopf.setAttribute('aria-label', haelt ? (en ? 'Resume slogans' : 'Sprüche weiterlaufen lassen') : (en ? 'Pause slogans' : 'Sprüche anhalten')); };
    if (strich) { knopf.type = 'button'; knopf.className = 'pause'; male(); strich.append(knopf); knopf.addEventListener('click', () => { haelt = !haelt; male(); }); }
    starte();
  }
}
const knoepfe = document.querySelectorAll('[data-wahl]');
knoepfe.forEach(k => k.addEventListener('click', () => {
  knoepfe.forEach(x => x.setAttribute('aria-pressed', String(x === k)));
  document.querySelectorAll('[data-ergebnis]').forEach(e => { e.hidden = e.dataset.ergebnis !== k.dataset.wahl; });
}));
