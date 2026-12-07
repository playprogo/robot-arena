'use strict';
// =====================================================================
// 🏁 ROBOT RACE: vlieg door 8 ringen (3 rondes), sommige hangen hoog: gebruik je JETPACK!
//   Elke ring vult je jetpack bij. Twee spook-racers (🥇 goud en 🥈 zilver) vliegen mee als tempo.
// 🪂 BATTLE ROYALE PARACHUTE: je begint hoog in de lucht en zweeft naar beneden (stuur met WASD)
// =====================================================================
const RACE_RINGEN = 8, RACE_RONDES = 3, RACE_STRAAL = 9.5;
const RACE_HOOGTES = [1.8, 3.5, 6.5, 3, 1.8, 5, 8, 3.5];   // (hoe hoog elke ring hangt)
const RACE_MEDAILLES = [['🥇', 'GOLD', 45], ['🥈', 'SILVER', 60], ['🥉', 'BRONZE', 80]];   // seconden
MODI.push({ id: 'race', icoon: '🏁', naam: 'ROBOT RACE', uitleg: `Fly through all ${RACE_RINGEN} rings, ${RACE_RONDES} laps. Use your jetpack! Beat the gold ghost!` });

const racePunt = i => { const a = (i % RACE_RINGEN) / RACE_RINGEN * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * RACE_STRAAL, RACE_HOOGTES[i % RACE_RINGEN], Math.sin(a) * RACE_STRAAL); };
function beginRace() {
    kisten.slice().forEach(k => scene.remove(k)); kisten.length = 0;   // een leeg parcours
    mv.ringen = []; mv.ring = 0; mv.ronde = 0; mv.klaar = false; mv.spoken = [];
    for (let i = 0; i < RACE_RINGEN; i++) {
        const p = racePunt(i), volgende = racePunt(i + 1);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 10, 40), new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.35 }));
        ring.position.copy(p); ring.lookAt(volgende.x, p.y, volgende.z);   // de ring kijkt naar de volgende
        scene.add(ring); mv.ringen.push(ring);
    }
    // 👻 spook-racers: ze vliegen het parcours in precies de goud- en zilvertijd
    [['#facc15', RACE_MEDAILLES[0][2]], ['#cbd5e1', RACE_MEDAILLES[1][2]]].forEach(([kleur, tijd]) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity: 0.75 }));
        scene.add(s); mv.spoken.push({ mesh: s, tijd });
    });
    const start = racePunt(RACE_RINGEN - 1).lerp(racePunt(0), 0.35);
    camera.position.set(start.x, 1.6, start.z);
    const naar = racePunt(0); draaiing = Math.atan2(-(naar.x - start.x), -(naar.z - start.z)); kanteling = 0;
    brandstof = JET_BRANDSTOF;
    if (!document.getElementById('raceHud')) { const h = document.createElement('div'); h.id = 'raceHud'; document.body.appendChild(h); }
    raceKleuren();
}
function raceKleuren() {
    mv.ringen.forEach((r, i) => {
        const nu = i === mv.ring, daarna = i === (mv.ring + 1) % RACE_RINGEN;
        r.material.color.set(nu ? '#facc15' : daarna ? '#22d3ee' : '#334155'); r.material.opacity = nu ? 1 : daarna ? 0.6 : 0.25;
        r.scale.setScalar(nu ? 1.15 : 1);
    });
}
const raceKlok = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(1).padStart(4, '0')}`;
function updateRace(dt) {
    if (!mv.ringen || mv.klaar) return;
    const ring = mv.ringen[mv.ring];
    ring.rotation.z += dt * 2;
    if (camera.position.distanceTo(ring.position) < 1.8) {   // ✅ door de ring!
        geluid('powerup'); vonken(ring.position.clone(), '#facc15', 14, 5);
        brandstof = JET_BRANDSTOF;   // 🚀 jetpack weer vol
        mv.ring++;
        if (mv.ring >= RACE_RINGEN) { mv.ring = 0; mv.ronde++; if (mv.ronde < RACE_RONDES) toonPopup(`🏁 LAP ${mv.ronde + 1}/${RACE_RONDES}!`, '#facc15'); }
        if (mv.ronde >= RACE_RONDES) return raceKlaar();
        raceKleuren();
    }
    // 👻 de spook-racers
    const totaal = RACE_RINGEN * RACE_RONDES;
    mv.spoken.forEach(s => {
        const pos = Math.min(totaal, mv.tijd / s.tijd * totaal), i = Math.floor(pos);
        s.mesh.position.copy(racePunt(i).lerp(racePunt(i + 1), pos - i));
    });
    const beste = opslag.raceBeste ? ` • BEST ${raceKlok(opslag.raceBeste)}` : '';
    document.getElementById('raceHud').textContent = `🏁 LAP ${mv.ronde + 1}/${RACE_RONDES} • RING ${mv.ring + 1}/${RACE_RINGEN} • ⏱️ ${raceKlok(mv.tijd)}${beste}`;
}
function raceKlaar() {
    mv.klaar = true;
    const t = mv.tijd, medaille = RACE_MEDAILLES.find(m => t <= m[2]);
    const nieuw = !opslag.raceBeste || t < opslag.raceBeste;
    if (nieuw) { opslag.raceBeste = Math.round(t * 10) / 10; bewaar(); }
    mv.raceTekst = `🏁 ${raceKlok(t)}${medaille ? ` • ${medaille[0]} ${medaille[1]} MEDAL` : ''}${nieuw ? ' • 🆕 NEW BEST TIME!' : ''}`;
    toonPopup(mv.raceTekst, '#facc15');
    setTimeout(winnen, 600);
}
function eindRace() {
    if (mv && mv.ringen) mv.ringen.forEach(r => scene.remove(r));
    if (mv && mv.spoken) mv.spoken.forEach(s => scene.remove(s.mesh));
    const h = document.getElementById('raceHud'); if (h) h.remove();
}
// 🔗 in de spelmodi inhaken (modi.js)
{
    const oudBegin = modiBegin; modiBegin = function () { oudBegin(); if (modus === 'race') beginRace(); };
    const oudUpdate = updateModi; updateModi = function (dt) { oudUpdate(dt); if (modus === 'race' && mv && gestart && !gewonnen && !dood) updateRace(dt); };
    const oudZonder = modusZonderGolven; modusZonderGolven = function () { return modus === 'race' || oudZonder(); };
    const oudWin = modiWinTekst; modiWinTekst = function () { return modus === 'race' && mv ? (mv.raceTekst || '🏁 Race finished!') : oudWin(); };
    const oudStart = startModus; startModus = function (id) { eindRace(); return oudStart(id); };
    const oudBeginSpel = begin; begin = function () { if (modus !== 'race') eindRace(); return oudBeginSpel.apply(this, arguments); };
}
(() => {
    const st = document.createElement('style');
    st.textContent = `#raceHud { position: fixed; top: 64px; left: 50%; transform: translateX(-50%); z-index: 50; padding: 6px 14px; border-radius: 12px; font: 700 14px Orbitron, sans-serif; letter-spacing: 1px;
        color: #fde047; background: rgba(2, 6, 23, 0.75); border: 1px solid #facc15; pointer-events: none; } body.lobby #raceHud { display: none; }`;
    document.head.appendChild(st);
})();

// =====================================================================
// 🪂 BATTLE ROYALE: begin met een parachutesprong
// =====================================================================
const PARACHUTE_HOOGTE = 40, PARACHUTE_VAL = 3.2;
let brParachute = '';   // '' = niks, 'klaar' = net begonnen, 'aan' = aan het zweven
const parachuteMesh = (() => {
    const g = new THREE.Group();
    const doek = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), new THREE.MeshStandardMaterial({ color: '#f97316', side: THREE.DoubleSide, emissive: '#7c2d12' }));
    doek.position.y = 2.2; g.add(doek);
    [-1, 1].forEach(x => [-1, 1].forEach(z => { const lijn = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.4, 4), new THREE.MeshBasicMaterial({ color: '#e2e8f0' })); lijn.position.set(x * 0.7, 1.4, z * 0.7); lijn.rotation.set(z * 0.45, 0, -x * 0.45); g.add(lijn); }));
    g.visible = false; camera.add(g); return g;
})();
{
    const oud = startBR;
    startBR = function () { const r = oud.apply(this, arguments); brParachute = 'klaar'; return r; };
}
if (typeof updateRobotPOV === 'function') {
    const oud = updateRobotPOV;
    updateRobotPOV = function (dt) {
        oud(dt);
        if (modus !== 'br' || !gestart) { if (brParachute) { brParachute = ''; parachuteMesh.visible = false; } return; }
        if (brParachute === 'klaar' && spelBezig) {
            camera.position.y = PARACHUTE_HOOGTE; valSnelheid = 0; brParachute = 'aan'; parachuteMesh.visible = true;
            toonPopup('🪂 PARACHUTE! Steer with WASD and pick where you land', '#fb923c');
        }
        if (brParachute === 'aan') {
            valSnelheid = Math.max(valSnelheid, -PARACHUTE_VAL);   // langzaam vallen
            parachuteMesh.rotation.z = Math.sin(performance.now() / 500) * 0.06;
            const grond = ooghoogte + (typeof grondOnder === 'function' ? grondOnder(camera.position.x, camera.position.z) : 0);
            if (camera.position.y <= grond + 0.1) { brParachute = ''; parachuteMesh.visible = false; vonken(camera.position.clone().setY(0.2), '#fdba74', 12, 4); geluid('spring'); toonPopup('🪂 LANDED! Find loot chests 📦', '#fb923c'); }
        }
    };
}
