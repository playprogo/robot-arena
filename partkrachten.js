'use strict';
// =====================================================================
// 🔧 PARTS MET KRACHTEN: elk hoofd en elk soort benen (🎒 Locker → 🔧 PARTS) geeft je robot nu een kracht,
//   vaak met een nadeel erbij (net als in echte games: kiezen = afwegen!).
//   In online 1-tegen-1 (versus) staan de krachten uit, zodat het eerlijk blijft.
// =====================================================================
const PART_KRACHT = {
    hoofd: {
        standaard: { tekst: '⚖️ Balanced: no bonus, no minus' },
        koepel:    { tekst: '🛡️ -15% damage taken', au: 0.85 },
        hoorns:    { tekst: '💥 +15% damage • ❤️ -10% health', schade: 1.15, leven: 0.9 },
        antenne:   { tekst: '📡 +8% damage • 🏃 +5% speed', schade: 1.08, snel: 1.05 },
        kroon:     { tekst: '👑 +10% health • 💥 +5% damage', leven: 1.1, schade: 1.05 }
    },
    benen: {
        benen:  { tekst: '⚖️ Balanced: no bonus, no minus' },
        wielen: { tekst: '🛞 +15% speed • 🦘 -20% jump', snel: 1.15, spring: 0.8 },
        zweef:  { tekst: '🛸 +40% jump • 🏃 -5% speed', spring: 1.4, snel: 0.95 },
        rupsen: { tekst: '🚜 +25% health • 🏃 -12% speed', leven: 1.25, snel: 0.88 }
    }
};
/** de kracht van je onderdelen samen (bijv. deelKracht('snel') = 1.15) */
function deelKracht(soort) {
    if (typeof versus !== 'undefined' && versus) return 1;
    const b = opslag.bouw || { hoofd: 'standaard', benen: 'benen' };
    const h = PART_KRACHT.hoofd[b.hoofd] || {}, l = PART_KRACHT.benen[b.benen] || {};
    return (h[soort] || 1) * (l[soort] || 1);
}
{
    // 🏃 snelheid en ❤️ leven: via dezelfde knoppen die Nova ook gebruikt
    const oudSnel = pilootSnelheid, oudLeven = pilootLeven;
    pilootSnelheid = function () { return oudSnel() * deelKracht('snel'); };
    pilootLeven = function () { return oudLeven() * deelKracht('leven'); };
    // 💥 meer schade als JIJ een robot raakt
    const oudRaak = raakRobot;
    raakRobot = function (robot, schade = 1, ...rest) { return oudRaak(robot, schade * deelKracht('schade'), ...rest); };
    // 🛡️ minder schade als jij geraakt wordt
    const oudAuw = auw;
    auw = function (schade, ...rest) { return oudAuw(schade * deelKracht('au'), ...rest); };
    // 🦘 hoger of lager springen
    const oudSpring = springen;
    springen = function (...a) { const r = oudSpring(...a); if (valSnelheid === SPRING_KRACHT) valSnelheid *= deelKracht('spring'); return r; };
    // 🎒 in de Locker: onder elk onderdeel staat wat het doet
    const oudLocker = tekenLocker;
    tekenLocker = function () {
        oudLocker();
        if (lockerTab !== 'bouw') return;
        const vak = document.getElementById('tab-locker'); if (!vak) return;
        vak.querySelectorAll('.skinKaart').forEach(k => {
            const naam = (k.querySelector('b') || {}).textContent;
            const id = Object.keys(HOOFDEN).find(x => HOOFDEN[x].naam === naam), id2 = Object.keys(BENEN).find(x => BENEN[x].naam === naam);
            const p = id ? PART_KRACHT.hoofd[id] : id2 ? PART_KRACHT.benen[id2] : null;
            if (!p || k.querySelector('.partKracht')) return;
            const s = document.createElement('small'); s.className = 'partKracht'; s.textContent = p.tekst; s.style.cssText = 'display:block;font-size:12px;color:#a5f3fc;margin:4px 0;line-height:1.2';
            k.insertBefore(s, k.querySelector('button'));
        });
        const kop = vak.querySelector('.fxKop'); if (kop && !vak.querySelector('.partUitleg')) { const u = document.createElement('div'); u.className = 'partUitleg'; u.style.cssText = 'color:#94a3b8;font-size:13px;margin:4px 0 8px'; u.textContent = '🔧 Every part gives your robot a power (often with a small downside). Off in online 1v1, to keep it fair.'; kop.parentNode.insertBefore(u, kop); }
    };
}
