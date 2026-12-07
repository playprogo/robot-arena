'use strict';
// =====================================================================
// 🗓️ SEIZOENSKLOK: SEIZOENEN VAN 3,5 WEEK (dit bestand staat in Robot Arena EN Kingdom Defense, en laadt heel vroeg)
//   Season 1 loopt van 1 december 2026 t/m 2 januari 2027 (die finale was al aangekondigd).
//   Daarna duurt elk seizoen 3,5 week (24,5 dag, afgerond op hele dagen) en de finale is de laatste avond om 19:00.
//   Een seizoen heet nog steeds "2026-12", "2027-01"... (dat is gewoon zijn naam/nummer, niet meer de echte maand).
// ---------------------------------------------------------------------
const SEIZOEN_DAGEN = 24.5;
/** wanneer begint seizoen nummer i? (0 = Chapter 1 Season 1) */
function mmSeizoenStart(i) {
    if (i <= 0) return new Date(2026, 11, 1);
    const d = new Date(2027, 0, 3); d.setDate(d.getDate() + Math.round((i - 1) * SEIZOEN_DAGEN)); return d;
}
/** welk seizoennummer is het op deze datum? (-1 = vóór Season 1) */
function mmSeizoenNr(datum = new Date()) {
    if (datum < mmSeizoenStart(0)) return -1;
    let i = 0; while (i < 500 && mmSeizoenStart(i + 1) <= datum) i++;
    return i;
}
const mmSeizoenIdVanNr = i => { const m = 11 + i; return `${2026 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, '0')}`; };
const mmSeizoenNrVanId = id => { const [j, m] = String(id).split('-').map(Number); return (j - 2026) * 12 + (m - 1) - 11; };
/** de naam ("2027-01") van het seizoen op deze datum */
function mmSeizoenId(datum = new Date()) {
    const i = mmSeizoenNr(datum);
    if (i < 0) return `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, '0')}`;   // (vóór december 2026: gewoon de maand)
    return mmSeizoenIdVanNr(i);
}
/** 🎬 de finale (live show) van een seizoen: de laatste avond om 19:00 */
function mmSeizoenFinale(id) { const d = mmSeizoenStart(mmSeizoenNrVanId(id) + 1); d.setDate(d.getDate() - 1); d.setHours(19, 0, 0, 0); return d; }
/** hoe ver is het huidige seizoen (0 = net begonnen, 1 = klaar) */
function mmSeizoenVoortgang(datum = new Date()) {
    const i = mmSeizoenNr(datum); if (i < 0) return 0;
    const a = mmSeizoenStart(i).getTime(), b = mmSeizoenStart(i + 1).getTime();
    return Math.max(0, Math.min(1, (datum.getTime() - a) / (b - a)));
}
const mmDatumTekst = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
