'use strict';
// =====================================================================
// 💾 OPSLAG HERSTELLEN (dit bestand laadt als ALLERLAATSTE)
// Sommige skins, emotes en wapenskins worden pas in latere bestanden gemaakt (Chapter 2, dev, seizoenen...).
// Eerdere bestanden controleerden bij het opstarten al "bestaat jouw gekozen skin?" en zetten hem dan terug
// naar standaard. Nu alles bestaat, zetten we je keuzes terug (als het ding bestaat en je het hebt).
// =====================================================================
(() => {
    const s = opslagBijStart, g = s.gekozen || {}, fx = s.fx || {};
    const heb = (lijst, id) => Array.isArray(lijst) && lijst.includes(id);
    // spullen die je had (en die nu bestaan) terug in je lijsten
    const erbij = (lijst, oud, bestaat) => (Array.isArray(oud) ? oud : []).forEach(id => { if (bestaat(id) && !lijst.includes(id)) lijst.push(id); });
    erbij(opslag.spelerSkins, s.spelerSkins, id => SPELER_SKINS[id]);
    erbij(opslag.bobSkins, s.bobSkins, id => BOB_SKINS[id]);
    opslag.vormSkins = opslag.vormSkins || ['standaard']; erbij(opslag.vormSkins, s.vormSkins, id => VORM_SKINS[id]);
    if (typeof WAPEN_SKINS !== 'undefined') erbij(opslag.wapenSkins, s.wapenSkins, id => WAPEN_SKINS[id]);
    erbij(opslag.fx.lasers, fx.lasers, id => LASER_KLEUREN[id]);
    erbij(opslag.fx.kills, fx.kills, id => KILL_FX[id]);
    if (typeof EMOTES !== 'undefined') erbij(opslag.emotes, s.emotes, n => EMOTES[n]);
    // en je keuzes terug
    if (VORM_SKINS[g.vorm] && heb(opslag.vormSkins, g.vorm)) opslag.gekozen.vorm = g.vorm;
    if (SPELER_SKINS[g.speler] && heb(opslag.spelerSkins, g.speler)) opslag.gekozen.speler = g.speler;
    if (BOB_SKINS[g.bob] && heb(opslag.bobSkins, g.bob)) opslag.gekozen.bob = g.bob;
    if (typeof WAPEN_SKINS !== 'undefined' && WAPEN_SKINS[g.wapen] && heb(opslag.wapenSkins, g.wapen)) opslag.gekozen.wapen = g.wapen;
    if (Array.isArray(g.emotes) && typeof EMOTES !== 'undefined') { const wiel = g.emotes.filter(n => EMOTES[n] && opslag.emotes.includes(n)).slice(0, 8); if (wiel.length) opslag.gekozen.emotes = wiel; }
    if (LASER_KLEUREN[fx.laser] && heb(opslag.fx.lasers, fx.laser)) opslag.fx.laser = fx.laser;
    if (KILL_FX[fx.kill] && heb(opslag.fx.kills, fx.kill)) opslag.fx.kill = fx.kill;
    bewaar();
    // en meteen aantrekken
    try { trekSpelerSkinAan(opslag.gekozen.speler); trekBobSkinAan(opslag.gekozen.bob); } catch (e) { /* */ }
    try { if (typeof trekWapenSkinAan === 'function') trekWapenSkinAan(opslag.gekozen.wapen); } catch (e) { /* */ }
    try { if (typeof kleurAlleVormen === 'function') kleurAlleVormen(); } catch (e) { /* */ }
})();
