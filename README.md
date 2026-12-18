# tsalung.de

Website für Kurse in Tsa Lung und Tog Chöd, gebaut mit [Astro](https://astro.build), gehostet auf GitHub Pages.

## Befehle

- `npm run dev` – Vorschau beim Arbeiten
- `npm run build` – Website nach `dist/` bauen
- `node scripts/pruefen.mjs` – Links, Sprungziele, Titel und Bilder in `dist/` prüfen
- `node scripts/uebernehmen.mjs <Ordner> de` – vom Generator erzeugte Seiten (`*.dc.html`), Gestaltung und Bilder übernehmen
- `node scripts/uebersetzen.mjs <Textdatei>` – englische Seiten aus der Übersetzungsdatei erzeugen

## Aufbau

- `src/lib/seiten.json` – alle Seiten und ihre Adressen, deutsch und englisch. Daraus entstehen Sprachumschalter und `hreflang`.
- `src/inhalt/de`, `src/inhalt/en` – Seiteninhalte. Fehlt eine englische Datei, erscheint ein Platzhalter (noindex, nicht in der Sitemap).
- `src/styles/seite.css` – Gestaltung, erzeugt; Quelle ist `seite.css` im Generator-Ordner
- `src/assets/bilder` – Bilder ohne Metadaten
- `src/layouts/Layout.astro` – Kopf, Menü, Umschalter, Fuß, Meta-Angaben
- `public/seite.js` – Menü und wechselnde Sprüche der Startseite
- `public/p/` – Umleitungen der alten Blogger-Adressen

Jeder Push auf `main` veröffentlicht die Website.
