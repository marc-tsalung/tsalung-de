# tsalung.de

Website für Kurse in Tsa Lung und Tog Chöd, gebaut mit [Astro](https://astro.build), gehostet auf GitHub Pages.

## Befehle

- `npm run dev` – Vorschau beim Arbeiten
- `npm run build` – Website nach `dist/` bauen
- `node scripts/pruefen.mjs` – Links, Sprungziele, Titel und Bilder in `dist/` prüfen
- `node scripts/uebernehmen.mjs <Ordner>` – deutsche Seiten (`*.dc.html`) aus dem Design übernehmen
- `node scripts/uebersetzen.mjs <Textdatei>` – englische Seiten aus der Übersetzungsdatei erzeugen

## Aufbau

- `src/lib/seiten.json` – alle Seiten und ihre Adressen, deutsch und englisch. Daraus entstehen Sprachumschalter und `hreflang`.
- `src/inhalt/de`, `src/inhalt/en` – Seiteninhalte
- `src/layouts/Layout.astro` – Kopf, Menü, Umschalter, Fuß, Meta-Angaben
- `public/seite.js` – wechselnde Sprüche und Wegwahl der Startseite
- `public/p/` – Umleitungen der alten Blogger-Adressen

Jeder Push auf `main` veröffentlicht die Website.
