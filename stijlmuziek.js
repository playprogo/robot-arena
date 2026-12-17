'use strict';
// =====================================================================
// ✨ SKIN-STIJLEN + 🎵 LOBBY-MUZIEK (allebei in de LOCKER)
//   Stijlen: elke robot-skin (behalve standaard en Evil Bob) heeft 4 stijlen: NORMAL, GOLD, SHADOW en NEON.
//            Een stijl gaat vóór je kleur (kies NORMAL om je kleur weer te zien).
//   Muziek:  kies welk nummer er in de lobby speelt (de computer speelt het zelf, noot voor noot).
// =====================================================================
const SKIN_STIJLEN = {
    normaal: { naam: 'NORMAL', icoon: '⚪' },
    goud:    { naam: 'GOLD',   icoon: '🟡', lijf: '#facc15', gloed: '#fff7cc', schijn: '#a16207', metaal: 0.55 },
    schaduw: { naam: 'SHADOW', icoon: '⚫', lijf: '#16161d', gloed: '#a855f7', schijn: '#3b0764', metaal: 0.2 },
    neon:    { naam: 'NEON',   icoon: '🌈', lijf: '#05050a', gloed: ['#22d3ee', '#f472b6', '#a3e635'], schijn: '#0e7490', metaal: 0.2 }
};
opslag.stijlen = opslag.stijlen && typeof opslag.stijlen === 'object' ? opslag.stijlen : {};

/** een stijl op een robot-model zetten (de onderdelen uit de bouwer slaan we over) */
function stijlOpVorm(model, id) {
    const st = SKIN_STIJLEN[opslag.stijlen[id]];
    if (!st || !st.lijf) return false;
    const overslaan = new Set();
    (model.userData.bouwKopie || []).forEach(b => b.traverse(d => overslaan.add(d)));
    let nr = 0;
    model.traverse(d => {
        if (!d.isMesh || overslaan.has(d) || !d.material || !d.material.color) return;
        if (!d.userData.eigenMat) { d.material = d.material.clone(); d.userData.eigenMat = d.material.color.clone(); }
        if (d.material.isMeshBasicMaterial) {
            const oud = d.userData.eigenMat, helder = (oud.r + oud.g + oud.b) / 3;
            if (helder > 0.95 || helder < 0.04) return;
            d.material.color.set(Array.isArray(st.gloed) ? st.gloed[nr++ % st.gloed.length] : st.gloed);
        } else if (d.material.isMeshStandardMaterial) {
            if (d.userData.eigenInt === undefined) d.userData.eigenInt = d.material.emissiveIntensity;
            d.material.color.set(st.lijf);
            d.material.metalness = st.metaal;
            d.material.emissive.set(st.schijn); d.material.emissiveIntensity = 0.35;
        }
    });
    return true;
}
// de kleur-functie "inpakken": eerst de kleur, en heeft deze skin een stijl? dan de stijl eroverheen
if (typeof kleurOpVorm === 'function') {
    const oud = kleurOpVorm;
    kleurOpVorm = function (model, skinId) {
        const id = Object.keys(vormModellen).find(k => vormModellen[k] === model);
        model.traverse(d => {   // eerst alles terug zoals het was (metaal en gloeien), dan pas kleur en stijl
            if (!d.isMesh || !d.material) return;
            if (d.userData.eigenMetaal) { d.material.metalness = d.userData.eigenMetaal[0]; d.material.emissive.copy(d.userData.eigenMetaal[1]); }
            if (d.userData.eigenInt !== undefined) d.material.emissiveIntensity = d.userData.eigenInt;
        });
        oud(model, skinId);
        if (id) stijlOpVorm(model, id);
    };
}
// 🌈 NEON: de gloeiende delen veranderen langzaam van kleur
setInterval(() => {
    const id = opslag.gekozen.vorm, m = typeof vormModellen !== 'undefined' && vormModellen[id];
    if (!m || !m.visible || opslag.stijlen[id] !== 'neon') return;
    const t = performance.now() / 1000;
    let nr = 0;
    m.traverse(d => { if (d.isMesh && d.material && d.material.isMeshBasicMaterial && d.userData.eigenMat) { const h = d.userData.eigenMat; const helder = (h.r + h.g + h.b) / 3; if (helder > 0.04 && helder < 0.95) d.material.color.setHSL((t * 0.15 + nr++ * 0.12) % 1, 0.95, 0.6); } });
}, 80);

// ---------------------------------------------------------------------
// 🎵 LOBBY-MUZIEK: 5 nieuwe nummers erbij (+ de rustige CHILL CIRCUIT die er al was)
// ---------------------------------------------------------------------
Object.assign(NUMMERS, {
    bossmode: { naam: 'BOSS MODE', stap: 0.13, bas: 'sawtooth', lead: 'sawtooth', drum: true,
        akkoorden: [[40, 47, 52], [41, 48, 53], [38, 45, 50], [43, 50, 55]], melodie: [64, 0, 64, 67, 0, 64, 0, 62, 64, 0, 0, 71, 69, 0, 67, 0] },
    retro:    { naam: '8-BIT HERO', stap: 0.12, bas: 'square', lead: 'square', drum: true,
        akkoorden: [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]], melodie: [72, 72, 79, 79, 81, 81, 79, 0, 77, 77, 76, 76, 74, 74, 72, 0] },
    riftecho: { naam: 'RIFT ECHO', stap: 0.2, bas: 'triangle', lead: 'sine', drum: false,
        akkoorden: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]], melodie: [74, 0, 0, 77, 0, 0, 81, 0, 79, 0, 77, 0, 76, 0, 0, 0] },
    glitch:   { naam: 'GLITCH BEATS', stap: 0.1, bas: 'square', lead: 'sawtooth', drum: true,
        akkoorden: [[45, 48, 52], [45, 48, 52], [41, 45, 48], [43, 47, 50]], melodie: [69, 0, 81, 0, 69, 69, 0, 76, 0, 74, 0, 81, 79, 0, 76, 74] },
    kingdom:  { naam: 'KINGDOM MARCH', stap: 0.16, bas: 'triangle', lead: 'square', drum: true,
        akkoorden: [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55]], melodie: [72, 0, 72, 74, 76, 0, 76, 0, 77, 76, 74, 0, 72, 0, 0, 0] }
});
const LOBBY_NUMMERS = ['menu', 'bossmode', 'retro', 'riftecho', 'glitch', 'kingdom', 'uit'];
opslag.gekozen.muziek = LOBBY_NUMMERS.includes(opslag.gekozen.muziek) ? opslag.gekozen.muziek : 'menu';
{
    const oud = welkNummer;
    welkNummer = function () {
        const id = oud();
        if (id === 'menu') return opslag.gekozen.muziek === 'uit' ? '' : (NUMMERS[opslag.gekozen.muziek] ? opslag.gekozen.muziek : 'menu');   // in het menu/de lobby: jouw keuze
        return id;
    };
}

// ---------------------------------------------------------------------
// 🎒 IN DE LOCKER: stijl-knoppen bij je skins, en een tab 🎵 MUSIC
// ---------------------------------------------------------------------
LOCKER_TABS.splice(LOCKER_TABS.length - 1, 0, ['muziek', '🎵 MUSIC']);
{
    const oud = tekenLocker;
    tekenLocker = function () {
        oud();
        const vak = document.getElementById('tab-locker');
        if (lockerTab === 'vorm') {   // ✨ onder elke skin: de 4 stijlen
            vak.querySelectorAll('.skinKaart').forEach(kaart => {
                const knop = kaart.querySelector('[data-lockerkies^="vorm:"]'), aan = kaart.classList.contains('gekozen');
                const id = knop ? knop.dataset.lockerkies.slice(5) : (aan ? opslag.gekozen.vorm : null);
                if (!id || id === 'standaard' || id === 'evilbob') return;
                const rij = document.createElement('div'); rij.style.cssText = 'display:flex;gap:3px;justify-content:center;margin-top:4px';
                rij.innerHTML = Object.entries(SKIN_STIJLEN).map(([s, st]) => `<button class="skinKnop" data-stijl="${id}:${s}" title="${st.naam}" style="padding:3px 6px;font-size:13px;${(opslag.stijlen[id] || 'normaal') === s ? 'outline:2px solid #fde047' : ''}">${st.icoon}</button>`).join('');
                kaart.appendChild(rij);
            });
            vak.querySelectorAll('[data-stijl]').forEach(b => b.addEventListener('click', e => {
                e.stopPropagation();
                const [id, s] = b.dataset.stijl.split(':');
                if (s === 'normaal') delete opslag.stijlen[id]; else opslag.stijlen[id] = s;
                bewaar(); geluid('powerup');
                if (vormModellen[id]) kleurOpVorm(vormModellen[id], opslag.gekozen.speler || 'standaard');
                toonPopup(`✨ ${VORM_SKINS[id].naam}: ${SKIN_STIJLEN[s].naam} STYLE`, '#fde047');
                tekenLocker();
            }));
        }
        if (lockerTab === 'muziek') {   // 🎵 kies je lobby-muziek
            const lijst = vak.querySelector('.tabInhoud .kaartjes');
            lijst.innerHTML = LOBBY_NUMMERS.map(id => {
                const aan = opslag.gekozen.muziek === id, naam = id === 'uit' ? 'NO MUSIC' : NUMMERS[id].naam;
                return `<div class="skinKaart ${aan ? 'gekozen' : ''}"><div class="dagIcoon">${id === 'uit' ? '🔇' : '🎵'}</div><b>${naam}</b>${aan ? '<button class="skinKnop kies" disabled>✅ PLAYING</button>' : `<button class="skinKnop kies" data-muziek="${id}">▶ PLAY IN LOBBY</button>`}</div>`;
            }).join('');
            lijst.querySelectorAll('[data-muziek]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); opslag.gekozen.muziek = b.dataset.muziek; bewaar(); tekenLocker(); }));
        }
    };
}

// ---------------------------------------------------------------------
// 🎧 M&M MUSIC: kies elk liedje uit M&M Music (130+) als muziek in Robot Arena
//    Gekozen? Dan zwijgen de eigen muziek én de baasmuziek, en speelt jouw liedje (als 🎵 muziek aan staat).
// ---------------------------------------------------------------------
{
    const oud = welkNummer;
    welkNummer = function () {
        const id = oud(), mm = window.MMMusicIngame;
        if (mm && mm.keuze) { mm.update(soundtrackAan && !!audio && !(typeof arcadeBezig !== 'undefined' && arcadeBezig)); return ''; }
        if (mm) mm.update(false);
        return id;
    };
    const oudBaas = updateMuziek;
    updateMuziek = function () { if (window.MMMusicIngame && MMMusicIngame.keuze) { volgendeNoot = 0; return; } return oudBaas(); };
    const oudLocker = tekenLocker;
    tekenLocker = function () {
        oudLocker();
        if (lockerTab !== 'muziek') return;
        const lijst = document.querySelector('#tab-locker .tabInhoud .kaartjes'); if (!lijst) return;
        const mm = window.MMMusicIngame, aan = !!(mm && mm.keuze);
        const k = document.createElement('div'); k.className = 'skinKaart' + (aan ? ' gekozen' : '');
        k.innerHTML = `<div class="dagIcoon">🎧</div><b>M&M MUSIC</b><small style="display:block;opacity:.8">${aan && mm.naam ? '♪ ' + mm.naam.replace(/</g, '&lt;') : 'Any of 130+ songs!'}</small><button class="skinKnop kies">${aan ? '🔄 CHANGE' : '🎧 PICK A SONG'}</button>`;
        k.querySelector('button').addEventListener('click', e => { e.stopPropagation(); if (window.MMMusicIngame) MMMusicIngame.kiezer(() => tekenLocker()); else toonPopup('🎧 M&M Music is loading...', '#a78bfa'); });
        lijst.prepend(k);
        // een gewoon Robot Arena-nummer kiezen = M&M Music uit
        lijst.querySelectorAll('[data-muziek]').forEach(b => b.addEventListener('click', () => { if (window.MMMusicIngame) MMMusicIngame.wis(); }));
        if (aan) lijst.querySelectorAll('.skinKaart.gekozen').forEach(x => { if (x !== k) { x.classList.remove('gekozen'); const b = x.querySelector('button[disabled]'); if (b) b.textContent = '⏸ PAUSED'; } });
    };
}
