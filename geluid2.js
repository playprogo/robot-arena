'use strict';
// =====================================================================
// 🔊 GELUIDSINSTELLINGEN + 🎶 SOUNDTRACK
// Alle geluiden gaan door "kanalen", net als schuifjes op een mengpaneel:
//   effecten ──┐
//              ├──> HOOFDVOLUME ──> je speakers
//   muziek ────┘
// De soundtrack wordt (net als de baasmuziek) door de computer zelf gespeeld, noot voor noot.
// =====================================================================

let volumes = { hoofd: 80, effect: 100, muziek: 70 };   // 0 t/m 100
let soundtrackAan = true;
try {
    volumes = { ...volumes, ...(JSON.parse(localStorage.getItem('robotarena_volume') || 'null') || {}) };
    soundtrackAan = localStorage.getItem('robotarena_soundtrack') !== 'uit';
} catch (e) { /* */ }
function bewaarVolume() { try { localStorage.setItem('robotarena_volume', JSON.stringify(volumes)); localStorage.setItem('robotarena_soundtrack', soundtrackAan ? 'aan' : 'uit'); } catch (e) { /* */ } }

let kanalen = null;
/** het kanaal voor 'effect' of 'muziek' (wordt de eerste keer gemaakt) */
function geluidBus(soort) {
    if (!audio) return null;
    if (!kanalen) {
        const hoofd = audio.createGain(); hoofd.connect(audio.destination);
        const effect = audio.createGain(); effect.connect(hoofd);
        const muziek = audio.createGain(); muziek.connect(hoofd);
        kanalen = { hoofd, effect, muziek };
        zetVolumes();
    }
    return kanalen[soort] || kanalen.effect;
}
function zetVolumes() {
    if (!kanalen) return;
    kanalen.hoofd.gain.value = volumes.hoofd / 100;
    kanalen.effect.gain.value = volumes.effect / 100;
    kanalen.muziek.gain.value = volumes.muziek / 100;
}
/** 🗣️ de robotstem gebruikt geen Web Audio, dus die krijgt zelf het volume mee */
function stemVolume() { return (volumes.hoofd / 100) * (volumes.effect / 100); }

// ---------------------------------------------------------------------
// ⚙️ de schuifjes in SETTINGS
// ---------------------------------------------------------------------
(() => {
    const inst = document.querySelector('#tab-settings .instellingen');
    if (!inst) return;
    const rij = (label, id, waarde) => `<div class="instRij"><b>${label}</b><input type="range" id="${id}" min="0" max="100" step="5" value="${waarde}"><span id="${id}Getal">${waarde}%</span></div>`;
    const blok = document.createElement('div');
    blok.innerHTML = rij('🔊 VOLUME', 'volHoofd', volumes.hoofd) + rij('💥 EFFECTS', 'volEffect', volumes.effect) + rij('🎵 MUSIC', 'volMuziek', volumes.muziek)
        + `<div class="instRij"><b>🎶 SOUNDTRACK</b><button class="menuKnop" id="soundtrackKnop"></button><span id="soundtrackNaam" style="color:#94a3b8;font-size:13px"></span></div>`;
    inst.prepend(...blok.children);
    [['volHoofd', 'hoofd'], ['volEffect', 'effect'], ['volMuziek', 'muziek']].forEach(([id, k]) => {
        const s = document.getElementById(id);
        s.addEventListener('input', e => { e.stopPropagation(); volumes[k] = Number(s.value); document.getElementById(id + 'Getal').textContent = s.value + '%'; zetVolumes(); bewaarVolume(); if (k === 'effect') geluid('raak'); });
        s.addEventListener('click', e => e.stopPropagation());
    });
    const knop = document.getElementById('soundtrackKnop');
    const teken = () => { knop.textContent = soundtrackAan ? '🎶 SOUNDTRACK: ON' : '🔇 SOUNDTRACK: OFF'; };
    knop.addEventListener('click', e => { e.stopPropagation(); soundtrackAan = !soundtrackAan; bewaarVolume(); teken(); });
    teken();
})();

// ---------------------------------------------------------------------
// 🎶 DE SOUNDTRACK: 3 eigen nummers
//   noten: 0 = stil, 57 = A, 60 = C, 64 = E, 67 = G, 69 = A (hoger) ...  (12 hoger = een octaaf hoger)
// ---------------------------------------------------------------------
const NUMMERS = {
    menu: {   // 😌 rustig, voor in het menu
        naam: 'CHILL CIRCUIT', stap: 0.24, bas: 'triangle', lead: 'sine', drum: false,
        akkoorden: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],   // Am, F, C, G
        melodie: [76, 0, 74, 0, 72, 0, 74, 0, 72, 0, 69, 0, 67, 0, 69, 0]
    },
    arena: {   // ⚡ snel, voor tijdens het vechten
        naam: 'NEON DRIVE', stap: 0.12, bas: 'sawtooth', lead: 'square', drum: true,
        akkoorden: [[45, 52, 57], [41, 48, 53], [43, 50, 55], [40, 47, 52]],   // Am, F, G, Em
        melodie: [69, 0, 0, 72, 0, 0, 76, 0, 74, 0, 72, 0, 71, 0, 67, 0]
    },
    arcade: {   // 🎮 vrolijk, in de M&M Studio's-arena
        naam: "M&M ARCADE PARTY", stap: 0.11, bas: 'square', lead: 'square', drum: true,
        akkoorden: [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]],   // C, Am, F, G
        melodie: [72, 76, 79, 76, 72, 0, 74, 77, 81, 77, 74, 0, 79, 77, 76, 74]
    }
};
let stNoot = 0, stStap = 0, stNummer = '';
function stNootSpelen(vorm, n, t, duur, hard) {
    const osc = audio.createOscillator(), vol = audio.createGain();
    osc.type = vorm;
    osc.frequency.setValueAtTime(440 * Math.pow(2, (n - 69) / 12), t);
    vol.gain.setValueAtTime(hard, t);
    vol.gain.exponentialRampToValueAtTime(0.001, t + duur);
    osc.connect(vol); vol.connect(geluidBus('muziek'));
    osc.start(t); osc.stop(t + duur + 0.02);
}
function stDrum(t, hihat) {
    if (hihat) {   // een "tsss": een heel kort stukje ruis
        const buf = audio.createBuffer(1, audio.sampleRate * 0.04, audio.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const bron = audio.createBufferSource(), vol = audio.createGain(), filter = audio.createBiquadFilter();
        bron.buffer = buf; filter.type = 'highpass'; filter.frequency.value = 6000; vol.gain.value = 0.05;
        bron.connect(filter); filter.connect(vol); vol.connect(geluidBus('muziek')); bron.start(t);
        return;
    }
    const osc = audio.createOscillator(), vol = audio.createGain();   // een "boem": een toon die snel lager wordt
    osc.frequency.setValueAtTime(130, t); osc.frequency.exponentialRampToValueAtTime(40, t + 0.14);
    vol.gain.setValueAtTime(0.35, t); vol.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(vol); vol.connect(geluidBus('muziek')); osc.start(t); osc.stop(t + 0.18);
}
/** welk nummer moet er nu spelen? ('' = geen) */
function welkNummer() {
    if (!soundtrackAan || !audio) return '';
    if (typeof arcadeBezig !== 'undefined' && arcadeBezig) return '';   // 🕹️ de minigame heeft eigen geluid
    if (!gestart) return 'menu';
    if (dood || gewonnen || !spelBezig) return '';
    if (vijanden.some(v => v.userData.soort.eindbaas) && muziekAan) return '';   // dan speelt de baasmuziek
    return arena === 'mm' ? 'arcade' : 'arena';
}
setInterval(() => {
    try {
        const id = welkNummer();
        if (id !== stNummer) { stNummer = id; stStap = 0; stNoot = 0; const el = document.getElementById('soundtrackNaam'); if (el) el.textContent = id ? `♪ ${NUMMERS[id].naam}` : ''; }
        if (!id) return;
        const N = NUMMERS[id], nu = audio.currentTime;
        if (stNoot < nu) stNoot = nu + 0.05;
        while (stNoot < nu + 0.3) {   // een klein stukje vooruit plannen, dan hapert het niet
            const s = stStap % 16, maat = Math.floor(stStap / 16) % 4, akkoord = N.akkoorden[maat];
            if (s % 2 === 0) stNootSpelen(N.bas, akkoord[0] - 12 + (s % 8 === 4 ? 12 : 0), stNoot, N.stap * 1.8, 0.16);   // bas
            stNootSpelen('triangle', akkoord[(s >> 1) % 3] + 12, stNoot, N.stap * 0.9, 0.05);                             // arpeggio (de noten van het akkoord om de beurt)
            if (N.melodie[s] && (maat % 2 === 1 || id === 'arcade')) stNootSpelen(N.lead, N.melodie[s], stNoot, N.stap * 1.5, 0.06);
            if (N.drum) { if (s % 4 === 0) stDrum(stNoot, false); if (s % 2 === 1) stDrum(stNoot, true); }
            stNoot += N.stap; stStap++;
        }
    } catch (e) { /* geen geluid: niet erg */ }
}, 100);
// de browser laat pas geluid toe na een klik: dan maken we de "audio" alvast aan (dan kan de menumuziek beginnen)
addEventListener('pointerdown', () => { try { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { /* */ } });
