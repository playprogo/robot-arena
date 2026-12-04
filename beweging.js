'use strict';
// =====================================================================
// 🦘 BEWEGING: op dingen staan, dubbele sprong en muurrennen
// 🔧 ROBOT-BOUWER: kies een ander hoofd en andere benen
// 🗣️ ROBOTSTEM: je robot zegt iets als je een robot sloopt
// =====================================================================

// ---------------------------------------------------------------------
// 🧱 OP DINGEN STAAN: hoe hoog is de "grond" onder je? (de vloer = 0, een kist = 2, een dak = nog hoger)
// ---------------------------------------------------------------------
const platforms = [];   // extra dingen om op te staan (daken, bewegende platforms...): { x, z, b, d, top }
function grondOnder(x, z) {
    let hoogte = 0;
    kisten.forEach(k => {
        const h = k.geometry && k.geometry.parameters ? (k.geometry.parameters.height || 2) * k.scale.y : 2;
        if (Math.abs(k.position.x - x) < 1.05 && Math.abs(k.position.z - z) < 1.05) hoogte = Math.max(hoogte, k.position.y + h / 2);
    });
    platforms.forEach(p => {
        if (Math.abs(p.x - x) < p.b / 2 && Math.abs(p.z - z) < p.d / 2) hoogte = Math.max(hoogte, p.top);
    });
    return hoogte;
}

// ---------------------------------------------------------------------
// 🦘 DUBBELE SPRONG: in de lucht nog één keer springen
// ---------------------------------------------------------------------
let dubbelGebruikt = false;
function dubbeleSprong() {
    if (dubbelGebruikt || dood) return false;
    dubbelGebruikt = true;
    valSnelheid = SPRING_KRACHT * 0.95;
    geluid('spring');
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.45, 24), new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(camera.position.x, camera.position.y - ooghoogte, camera.position.z);
    scene.add(ring); ringen.push({ mesh: ring, groei: 3, tijd: 0.35, max: 0.35 });
    return true;
}

// ---------------------------------------------------------------------
// 🏃 MUURRENNEN: in de lucht langs een muur (of kist) lopen = je valt bijna niet. Spring = wegzetten van de muur!
// ---------------------------------------------------------------------
const MUURREN_TIJD = 1.4;   // hoe lang je langs een muur kunt rennen
let muurRen = null;         // { normaal: {x, z}, tijd }
let muurRol = 0;
function zoekMuur() {
    const p = camera.position, rand = 1.35;
    if (p.x > half - rand) return { x: -1, z: 0 };
    if (p.x < -half + rand) return { x: 1, z: 0 };
    if (p.z > half - rand) return { x: 0, z: -1 };
    if (p.z < -half + rand) return { x: 0, z: 1 };
    for (const k of kisten) {   // de zijkant van een kist of blok
        const dx = p.x - k.position.x, dz = p.z - k.position.z;
        const h = k.geometry && k.geometry.parameters ? (k.geometry.parameters.height || 2) : 2;
        if (p.y - ooghoogte > k.position.y + h / 2 - 0.2) continue;   // je bent erboven
        if (Math.abs(dx) < 1.65 && Math.abs(dz) < 1.65) return Math.abs(dx) > Math.abs(dz) ? { x: Math.sign(dx), z: 0 } : { x: 0, z: Math.sign(dz) };
    }
    return null;
}
function updateMuurRennen(dt, vooruit) {
    const inDeLucht = camera.position.y > ooghoogte + grondOnder(camera.position.x, camera.position.z) + 0.3;
    const muur = inDeLucht && vooruit > 0 && !dood ? zoekMuur() : null;
    if (muur && (!muurRen || muurRen.tijd > 0)) {
        if (!muurRen) { muurRen = { normaal: muur, tijd: MUURREN_TIJD }; dubbelGebruikt = false; if (valSnelheid < 0) valSnelheid = 1.5; }
        muurRen.normaal = muur;
        muurRen.tijd -= dt;
        valSnelheid = Math.max(valSnelheid, -1.2);   // bijna niet vallen
        if (Math.random() < 0.3) vonken(new THREE.Vector3(camera.position.x - muur.x * 0.6, camera.position.y - 1.2, camera.position.z - muur.z * 0.6), '#67e8f9', 1, 2);
    } else if (!inDeLucht) muurRen = null;
    else if (muurRen && !muur) muurRen.tijd = 0;
    // de camera kantelt van de muur af
    const rechts = { x: Math.cos(draaiing), z: -Math.sin(draaiing) };
    const kant = muurRen && muurRen.tijd > 0 ? -(muurRen.normaal.x * rechts.x + muurRen.normaal.z * rechts.z) : 0;
    muurRol += (kant * 0.14 - muurRol) * Math.min(1, dt * 8);
}
/** spatie tijdens muurrennen: zet je af van de muur */
function muurSprong() {
    if (!muurRen || muurRen.tijd <= 0) return false;
    const n = muurRen.normaal;
    valSnelheid = SPRING_KRACHT * 1.05;
    if (typeof spelerDuw !== 'undefined') { spelerDuw.x += n.x * 9; spelerDuw.z += n.z * 9; }
    muurRen.tijd = 0;
    geluid('spring');
    return true;
}

// ---------------------------------------------------------------------
// 🔧 ROBOT-BOUWER: andere hoofden en benen (je ziet ze in third person en in de shop)
// ---------------------------------------------------------------------
const HOOFDEN = {
    standaard: { naam: 'Standard', icoon: '🤖' },
    koepel:    { naam: 'Dome',     icoon: '🔵' },
    hoorns:    { naam: 'Horns',    icoon: '😈' },
    antenne:   { naam: 'Antenna',  icoon: '📡' },
    kroon:     { naam: 'Crown',    icoon: '👑' }
};
const BENEN = {
    benen:   { naam: 'Legs',   icoon: '🦿' },
    wielen:  { naam: 'Wheels', icoon: '🛞' },
    zweef:   { naam: 'Hover',  icoon: '🛸' },
    rupsen:  { naam: 'Treads', icoon: '🚜' }
};
const bouwDelen = { hoofd: {}, benen: {} };
(() => {
    const neonMat = skinFel;
    const add = (soort, id, maak) => { const g = new THREE.Group(); maak(g); g.visible = false; spelerRobot.add(g); bouwDelen[soort][id] = g; };
    const mesh = (g, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    // hoofden (bovenop het standaard hoofd, of in plaats ervan)
    add('hoofd', 'koepel', g => { mesh(g, new THREE.SphereGeometry(0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.55, metalness: 0.2, roughness: 0.05 }), 0, 2.02, 0); });
    add('hoofd', 'hoorns', g => { [-1, 1].forEach(k => { const h = mesh(g, new THREE.ConeGeometry(0.07, 0.35, 8), skinKleur, k * 0.24, 2.18, 0); h.rotation.z = -k * 0.4; }); });
    add('hoofd', 'antenne', g => { mesh(g, new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6), armDonker, 0.18, 2.3, 0); mesh(g, new THREE.SphereGeometry(0.07, 10, 10), neonMat, 0.18, 2.62, 0); });
    add('hoofd', 'kroon', g => {
        const goud = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.2 });
        mesh(g, new THREE.CylinderGeometry(0.3, 0.28, 0.14, 12, 1, true), goud, 0, 2.1, 0);
        for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; mesh(g, new THREE.ConeGeometry(0.05, 0.16, 6), goud, Math.cos(a) * 0.27, 2.24, Math.sin(a) * 0.27); }
    });
    // benen (de standaard benen gaan uit als je iets anders kiest)
    add('benen', 'wielen', g => { [-1, 1].forEach(k => { const w = mesh(g, new THREE.CylinderGeometry(0.3, 0.3, 0.16, 18), armDonker, k * 0.3, 0.3, 0); w.rotation.z = Math.PI / 2; mesh(g, new THREE.TorusGeometry(0.3, 0.03, 6, 18), neonMat, k * 0.39, 0.3, 0).rotation.y = Math.PI / 2; }); mesh(g, new THREE.BoxGeometry(0.5, 0.2, 0.3), armMetaal, 0, 0.6, 0); });
    add('benen', 'zweef', g => { mesh(g, new THREE.CylinderGeometry(0.35, 0.2, 0.3, 14), armDonker, 0, 0.5, 0); mesh(g, new THREE.CylinderGeometry(0.22, 0.05, 0.25, 14), neonMat, 0, 0.25, 0); });
    add('benen', 'rupsen', g => { [-1, 1].forEach(k => { mesh(g, new THREE.BoxGeometry(0.22, 0.32, 0.8), armDonker, k * 0.3, 0.18, 0); mesh(g, new THREE.BoxGeometry(0.24, 0.05, 0.82), neonMat, k * 0.3, 0.36, 0); }); });
})();
const standaardBenen = spelerRobot.children.slice(0, 2);   // de eerste twee delen zijn de gewone benen
function trekBouwAan() {
    const keuze = opslag.bouw || { hoofd: 'standaard', benen: 'benen' };
    Object.entries(bouwDelen.hoofd).forEach(([id, g]) => { g.visible = id === keuze.hoofd; });
    Object.entries(bouwDelen.benen).forEach(([id, g]) => { g.visible = id === keuze.benen; });
    standaardBenen.forEach(b => { b.visible = keuze.benen === 'benen'; });
}
function kiesBouw(soort, id) {
    opslag.bouw = opslag.bouw || { hoofd: 'standaard', benen: 'benen' };
    opslag.bouw[soort] = id;
    bewaar(); trekBouwAan(); tekenShop(); geluid('raak');
}
trekBouwAan();

// ---------------------------------------------------------------------
// 🗣️ ROBOTSTEM: de browser kan praten (gratis, het zit in je computer), met een lage robotstem
// ---------------------------------------------------------------------
let stemAan = true;
try { stemAan = localStorage.getItem('robotarena_stem') !== 'uit'; } catch (e) { /* */ }
const STEM_ZINNEN = ['Target destroyed.', 'Too easy.', 'Next!', 'Beep boop. Gotcha.', 'Robot down.', 'Scrap metal.', 'Eliminated.', 'Is that all?'];
let stemPauze = 0;
function robotZegt(tekst, altijd = false) {
    if (!stemAan || !window.speechSynthesis || (!altijd && performance.now() < stemPauze)) return;
    stemPauze = performance.now() + 4500;
    try {
        const zin = new SpeechSynthesisUtterance(tekst);
        zin.lang = 'en-US'; zin.pitch = 0.2; zin.rate = 1.05; zin.volume = 0.7 * (typeof stemVolume === 'function' ? stemVolume() : 1);   // laag en snel = robot
        speechSynthesis.cancel();
        speechSynthesis.speak(zin);
    } catch (e) { /* praten lukt niet: niet erg */ }
}
function stemBijKill(soort) {
    if (soort.eindbaas) robotZegt('Boss eliminated. Mission complete.', true);
    else if (Math.random() < 0.35) robotZegt(STEM_ZINNEN[Math.floor(Math.random() * STEM_ZINNEN.length)]);
}
function tekenStemKnop() { document.getElementById('stemKnop').textContent = stemAan ? '🗣️ ROBOT VOICE: ON' : '🗣️ ROBOT VOICE: OFF'; }
document.getElementById('stemKnop').addEventListener('click', e => {
    e.stopPropagation(); stemAan = !stemAan;
    try { localStorage.setItem('robotarena_stem', stemAan ? 'aan' : 'uit'); } catch (er) { /* */ }
    tekenStemKnop();
    if (stemAan) robotZegt('Voice online.', true);
});
tekenStemKnop();
