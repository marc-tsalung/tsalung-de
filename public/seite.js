/* tsalung.de – Menü auf dem Handy und wechselnde Sprüche auf der Startseite. */
{
  // Höhe der Fußzeile für das Einrasten: letzter Abschnitt + Fußzeile = ein Bildschirm
  const fuss = document.querySelector('.fuss');
  if (fuss) {
    const miss = () => document.documentElement.style.setProperty('--fuss-h', fuss.offsetHeight + 'px');
    miss();
    window.addEventListener('resize', miss);
  }
}
{
  // Menü beim Scrollen nach unten ausblenden, beim Scrollen nach oben sofort wieder zeigen
  const kopf = document.querySelector('.kopf');
  const leiste = document.querySelector('.leiste');
  if (kopf) {
    let letzt = window.scrollY;
    let wartet = false;
    const pruefe = () => {
      wartet = false;
      const y = window.scrollY;
      const grenze = (leiste ? leiste.offsetHeight : 0) + kopf.offsetHeight;
      if (y <= grenze || kopf.classList.contains('offen') || kopf.contains(document.activeElement)) kopf.classList.remove('versteckt');
      else if (y > letzt + 4) kopf.classList.add('versteckt');
      else if (y < letzt - 4) kopf.classList.remove('versteckt');
      letzt = y;
    };
    window.addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(pruefe); } }, { passive: true });
    kopf.addEventListener('focusin', () => kopf.classList.remove('versteckt'));
    if (window.scrollY > kopf.offsetHeight * 2) kopf.classList.add('versteckt');
  }
}
{
  const kopf = document.querySelector('.kopf');
  const knopf = document.querySelector('.menue-knopf');
  if (kopf && knopf) {
    knopf.addEventListener('click', () => {
      const offen = kopf.classList.toggle('offen');
      knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
    });
    // Verlässt der Tastaturfokus den Kopf, Menü schließen: Es würde sonst fokussierte Links verdecken.
    // Nicht bei Maus und Finger: Die Seite rückt beim Schließen hoch, der Klick ginge ins Leere.
    document.addEventListener('focusin', e => {
      if (kopf.classList.contains('offen') && !kopf.contains(e.target) && e.target.matches(':focus-visible')) {
        kopf.classList.remove('offen');
        knopf.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && kopf.classList.contains('offen')) {
        kopf.classList.remove('offen');
        knopf.setAttribute('aria-expanded', 'false');
        knopf.focus();
      }
    });
  }

  // Startseite: wechselnde Sprüche. Start zufällig, dann der Reihe nach alle 6 s.
  // Pfeile und Striche zum Blättern, Knopf zum Anhalten. Maus oder Fokus auf der Bühne hält ebenfalls an.
  const spruch = document.querySelector('.spruch');
  const steuerung = document.querySelector('.steuerung');
  const punkte = steuerung && steuerung.querySelector('.punkte');
  if (spruch && punkte) {
    const liste = [...document.querySelectorAll('.vorrat li')].map(li => [...li.querySelectorAll('span')].map(s => s.innerHTML));
    const EN = document.documentElement.lang === 'en';
    const T = EN ? { spruch: 'Saying ', von: ' of ', weiter: 'Resume sayings', halt: 'Pause sayings' }
      : { spruch: 'Spruch ', von: ' von ', weiter: 'Sprüche weiterlaufen lassen', halt: 'Sprüche anhalten' };
    const [a, b] = spruch.querySelectorAll('span');
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pos = Math.floor(Math.random() * liste.length);
    let uhr = null;
    let haelt = false;   // vom Knopf angehalten
    let ruht = false;    // Maus oder Fokus auf der Bühne

    const knoepfe = liste.map((s, i) => {
      const k = document.createElement('button');
      k.type = 'button';
      k.setAttribute('aria-label', T.spruch + (i + 1) + T.von + liste.length + ': ' + s.join(' ').replace(/<br>/g, ' '));
      k.appendChild(document.createElement('span'));
      k.addEventListener('click', () => geh(i));
      punkte.appendChild(k);
      return k;
    });

    const setze = i => {
      a.innerHTML = liste[i][0];
      b.innerHTML = liste[i][1];
      knoepfe.forEach((k, j) => k.setAttribute('aria-current', j === i ? 'true' : 'false'));
    };
    const zeige = (i, sofort) => {
      pos = (i + liste.length) % liste.length;
      if (sofort || ruhig) { spruch.setAttribute('aria-live', 'polite'); setze(pos); return; }
      spruch.setAttribute('aria-live', 'off');
      spruch.classList.add('weg');
      setTimeout(() => { setze(pos); spruch.classList.remove('weg'); }, 450);
    };
    const stopp = () => { clearInterval(uhr); uhr = null; };
    const start = () => { stopp(); if (!ruhig && !haelt && !ruht && !document.hidden) uhr = setInterval(() => zeige(pos + 1), 6000); };
    const geh = i => { zeige(i, true); start(); };

    steuerung.querySelector('[data-zurueck]').addEventListener('click', () => geh(pos - 1));
    steuerung.querySelector('[data-vor]').addEventListener('click', () => geh(pos + 1));

    const pause = steuerung.querySelector('[data-pause]');
    const bild = d => '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
    const male = () => {
      pause.innerHTML = bild(haelt ? 'M7 4v16l13-8z' : 'M6 4h4v16H6zM14 4h4v16h-4z');
      pause.setAttribute('aria-label', haelt ? T.weiter : T.halt);
    };
    if (ruhig) pause.remove();
    else { male(); pause.addEventListener('click', () => { haelt = !haelt; male(); start(); }); }

    setze(pos);
    steuerung.hidden = false;
    const buehne = spruch.closest('section');
    buehne.addEventListener('mouseenter', () => { ruht = true; stopp(); });
    buehne.addEventListener('mouseleave', () => { ruht = false; start(); });
    buehne.addEventListener('focusin', () => { ruht = true; stopp(); });
    buehne.addEventListener('focusout', () => { ruht = false; start(); });
    document.addEventListener('visibilitychange', start);
    start();
  }
}
