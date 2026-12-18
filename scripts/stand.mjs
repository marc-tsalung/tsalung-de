// Datum „Stand“ / „Last updated“ automatisch pflegen.
// Regel: Hat sich der Inhalt einer Seite gegenüber der bisherigen JSON-Datei geändert
// (die Datumszeile selbst zählt nicht), gilt das heutige Datum; sonst bleibt das bisherige.
import fs from 'node:fs';

const MONATE = { de: ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'] };
const MUSTER = { de: /Stand: \d+\. \S+ \d{4}/g, en: /Last updated: \S+ \d+, \d{4}/g };

export const heute = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }); // JJJJ-MM-TT

function text(iso, sprache) {
  const [j, m, t] = iso.split('-').map(Number);
  return sprache === 'en' ? `Last updated: ${MONATE.en[m - 1]} ${t}, ${j}` : `Stand: ${t}. ${MONATE.de[m - 1]} ${j}`;
}

// Verglichen wird nur der Text (Titel, Beschreibung, sichtbarer Text, Alt-Texte), nicht Gestaltung
// oder Datumszeile: Eine reine Layout- oder Schriftänderung setzt kein neues Datum.
const nurText = h => h.replace(/alt="([^"]*)"/g, ' $1 ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const ohneDatum = (seite, sprache) => JSON.stringify([seite.title, seite.description, nurText(seite.html.replace(MUSTER[sprache], '#STAND#'))]);

// seite = { title, description, stand, html } wie neu erzeugt; ziel = Pfad der bisherigen JSON-Datei.
// Gibt die Seite mit passendem stand und passender Datumszeile im HTML zurück.
export function standSetzen(seite, ziel, sprache) {
  let alt = null;
  try { alt = JSON.parse(fs.readFileSync(ziel, 'utf8')); } catch {}
  const geaendert = !alt || ohneDatum(alt, sprache) !== ohneDatum(seite, sprache);
  const stand = geaendert ? heute() : (alt.stand ?? seite.stand);
  if (!stand || !seite.html.match(MUSTER[sprache])) return seite; // Seite ohne Datumszeile (z. B. Impressum)
  return { ...seite, stand, html: seite.html.replace(MUSTER[sprache], text(stand, sprache)) };
}
