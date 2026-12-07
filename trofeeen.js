'use strict';
// =====================================================================
// 🏆 TROFEEËNPAD in Robot Arena (het pad zelf staat in trofeepad.js, dat in alle spellen hetzelfde is)
//   Een potje winnen = +3 🏆. Om de 5 trofeeën een beloning; bij 50 en 100 een EXCLUSIEVE skin.
// =====================================================================
SPELER_SKINS.trofee = { naam: 'Trophy Champion', cadeau: true, metaal: '#fef3c7', donker: '#78350f', accent: '#facc15', accent2: '#f97316', kleur: '#eab308', fel: '#fde047' };
SPELER_SKINS.trofeeLegende = { naam: 'Trophy Legend', cadeau: true, metaal: '#f8fafc', donker: '#1e1b4b', accent: '#facc15', accent2: '#22d3ee', kleur: '#a855f7', fel: '#fde047' };
const trofeeBolts = n => ({ icoon: '⚙️', tekst: `${n} bolts`, geef() { opslag.bolts += n; bewaar(); if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk(); } });
const trofeeSkin = id => ({ icoon: '🎨', tekst: `EXCLUSIVE skin: ${SPELER_SKINS[id].naam}`, geef() { if (!opslag.spelerSkins.includes(id)) opslag.spelerSkins.push(id); else opslag.bolts += 1000; bewaar(); } });
const trofeeWapen = id => ({ icoon: '🔫', tekst: `Weapon: ${typeof NIEUWE_WAPENS !== 'undefined' && NIEUWE_WAPENS[id] ? NIEUWE_WAPENS[id].naam : id}`, geef() {
    if (typeof NIEUWE_WAPENS !== 'undefined' && NIEUWE_WAPENS[id] && !opslag.nieuweWapens.includes(id)) opslag.nieuweWapens.push(id); else opslag.bolts += 1000;   // (had je hem al? dan 1000 bolts)
    bewaar();
} });
window.MM_TROFEE_PAD = [
    trofeeBolts(200), trofeeBolts(300), trofeeBolts(400), trofeeBolts(500), trofeeWapen('goud'),
    trofeeBolts(600), trofeeBolts(700), trofeeBolts(800), trofeeBolts(900), trofeeSkin('trofee'),
    trofeeBolts(1000), trofeeBolts(1100), trofeeBolts(1200), trofeeBolts(1300), trofeeWapen('plasma'),
    trofeeBolts(1500), trofeeBolts(1700), trofeeBolts(1900), trofeeBolts(2100), { icoon: '👑', tekst: 'Trophy Legend skin + 5000 bolts', geef() { trofeeSkin('trofeeLegende').geef(); opslag.bolts += 5000; bewaar(); } }
];
window.MM_TROFEE_BONUS = trofeeBolts(750);
window.MM_TROFEE_MAG = () => opslag.dev || !(typeof adminTijdOver === 'function' && adminTijdOver() > 0);   // (niet met gekochte admin-tijd)
// 🏆 een potje gewonnen = +3 trofeeën (niet in training)
{
    const oud = winnen;
    winnen = function () {
        const al = gewonnen;
        const r = oud.apply(this, arguments);
        if (!al && gewonnen && modus !== 'training' && typeof mmTrofee === 'function') mmTrofee(3, 'match won');
        return r;
    };
}
// (het 🏆-knopje alleen in de lobby: in het spel staat je HUD daar)
(() => { const st = document.createElement('style'); st.textContent = 'body:not(.lobby) #mmTrofeeKnop{display:none}'; document.head.appendChild(st); })();

// 🎁 WEKELIJKSE KIST (weekkist.js): 500 bolts, en 30% kans op een kleur-skin die je nog niet hebt
{
    let laatste = '';
    window.MM_KIST = {
        tekst: () => laatste || '⚙️ 500 bolts',
        geef() {
            opslag.bolts += 500; laatste = '⚙️ 500 bolts';
            const kan = Object.keys(SPELER_SKINS).filter(id => SPELER_SKINS[id].prijs && !opslag.spelerSkins.includes(id));
            if (kan.length && Math.random() < 0.3) { const id = kan[Math.floor(Math.random() * kan.length)]; opslag.spelerSkins.push(id); laatste += ` + 🎨 ${SPELER_SKINS[id].naam} skin!`; }
            bewaar(); if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
        }
    };
    const st = document.createElement('style'); st.textContent = 'body:not(.lobby) #mmKistKnop{display:none}'; document.head.appendChild(st);
}
