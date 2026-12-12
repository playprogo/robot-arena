'use strict';
// =====================================================================
// 📖 CHAPTER 3: "BOB.EXE" (augustus t/m november 2027) — alles staat in EARLY ACCESS (de UNRELEASED-knop)
//   Het verhaal: Bob doet raar. De Rift Hunter blijkt FUTURE BOB te zijn. En alle schurken (de Rifts, Evil Bob,
//   The Glitch) zijn gemaakt door OMEGA BOB: een Bob van het einde van de tijd. PLOT TWIST!
//   🗺️ 1 nieuwe map: TIME CITADEL (klokkentorens met draaiende wijzers)
//   🎟️ 8 battle pass-skins: Glitched Bob, Golden Eye, Time Knight, Clockwork Bot, Rift Hunter Unmasked, Future Bob, Bob Prime, Omega Bob
//   🎮 seizoens-gameplay: S1 GOLDEN BOB (een helper die je niet kunt vertrouwen) • S2 TIME RIFTS (oude seizoenen komen terug)
//                         S3 REWIND (U: spoel 3 seconden terug) • S4 KIES JE BOB (Past Bob of Future Bob)
//   🎬 de 4 finale-events staan in liveshow.js (THE MESSAGE, TIME COLLAPSE, UNMASKED, BOB VS BOB)
// =====================================================================

// ---------------------------------------------------------------------
// 🗺️ DE MAP: TIME CITADEL
// ---------------------------------------------------------------------
ARENAS.citadel = { naam: 'TIME CITADEL', icoon: '⏳', tip: 'Giant clocks, golden gears... time itself is broken here. (Chapter 3)', lucht: '#120c02', mist: '#1c1404', mistDik: 0.02, vloer: '#292014', raster: '#facc15', muur: '#44351d', licht: '#fde68a', stof: '#fef3c7', val: 'geen', citadel: true, verborgen: !vroegAan };
let c3Deco = [];
{
    const oud = arenaExtra;
    arenaExtra = function (id) {
        oud(id);
        c3Deco.forEach(d => scene.remove(d.mesh)); c3Deco = [];
        const a = ARENAS[id];
        if (!a || !a.citadel) return;
        const blok = (x, z, w, h, d, kleur) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: kleur, roughness: 0.7 }));
            m.position.set(x, h / 2, z); m.castShadow = true; m.receiveShadow = true; m.userData = { vast: true, hp: 9999 };
            scene.add(m); kisten.push(m); extraKisten.push(m); return m;
        };
        const goud = new THREE.MeshBasicMaterial({ color: '#facc15' });
        const deco = (mesh, beweeg) => { scene.add(mesh); c3Deco.push({ mesh, beweeg }); return mesh; };
        const H = half * 0.72;
        // 🕰️ 4 klokkentorens met een klok die naar het midden kijkt (de wijzers draaien, de ene klok sneller dan de andere: de tijd is kapot!)
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => {
            blok(sx * H, sz * H, 2.6, 7, 2.6, '#44351d');
            const klok = new THREE.Group(); klok.position.set(sx * H, 5.4, sz * H); klok.lookAt(0, 5.4, 0); klok.translateZ(1.35);
            klok.add(new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: '#1c1404' })));
            const rand = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 40), goud); klok.add(rand);
            const uur = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.02), new THREE.MeshBasicMaterial({ color: '#fde68a' })); uur.geometry.translate(0, 0.25, 0.02); klok.add(uur);
            const min = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.02), new THREE.MeshBasicMaterial({ color: '#f97316' })); min.geometry.translate(0, 0.4, 0.03); klok.add(min);
            deco(klok, (m, t) => { const v = [1, -2, 5, 0.5][i]; min.rotation.z = -t * v; uur.rotation.z = -t * v / 12; });
        });
        // ⚙️ een platform in het midden en zwevende tandwielen
        blok(0, 0, 4, 1, 4, '#5b4520');
        [[-4, 2], [4, -2], [0, 5]].forEach(([x, z]) => blok(x, z, 1.6, 1.8, 1.6, '#6b5228'));
        for (let i = 0; i < 6; i++) {
            const wiel = new THREE.Group();
            wiel.add(new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.18, 6, 20), new THREE.MeshStandardMaterial({ color: '#ca8a04', metalness: 0.4, roughness: 0.4, emissive: '#713f12', emissiveIntensity: 0.4 })));
            for (let t = 0; t < 10; t++) { const tand = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 0.3), goud); tand.position.set(Math.cos(t / 10 * Math.PI * 2) * 1.1, Math.sin(t / 10 * Math.PI * 2) * 1.1, 0); tand.rotation.z = t / 10 * Math.PI * 2; wiel.add(tand); }
            wiel.position.set((Math.random() - 0.5) * half * 1.4, 5 + Math.random() * 5, (Math.random() - 0.5) * half * 1.4);
            wiel.rotation.y = Math.random() * Math.PI;
            deco(wiel, (m, t) => { m.rotation.z = t * (i % 2 ? 0.6 : -0.6); m.position.y += Math.sin(t + i) * 0.004; });
        }
        // ⏳ een gouden zandloper boven het midden
        const loper = new THREE.Group(); loper.position.set(0, 4.5, 0);
        [-1, 1].forEach(s => { const k = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.9, 16), new THREE.MeshStandardMaterial({ color: '#fde68a', transparent: true, opacity: 0.55 })); k.position.y = s * 0.45; k.rotation.x = s > 0 ? Math.PI : 0; loper.add(k); });
        deco(loper, (m, t) => { m.rotation.z = Math.floor(t / 6) * Math.PI; m.rotation.y = t * 0.4; });   // elke 6 seconden draait hij om
    };
}
setInterval(() => { const t = performance.now() / 1000; c3Deco.forEach(d => d.beweeg && d.beweeg(d.mesh, t)); }, 50);

// ---------------------------------------------------------------------
// 🎨 EVENT-SKINS (kleuren van de finale-events van Chapter 3)
// ---------------------------------------------------------------------
Object.assign(SPELER_SKINS, {
    futuresignal: { naam: 'Future Signal', rift: true, metaal: '#422006', donker: '#0c0a03', accent: '#facc15', accent2: '#22d3ee', kleur: '#ca8a04', fel: '#fef08a' },
    timeshard:    { naam: 'Time Shard',    rift: true, metaal: '#0c4a6e', donker: '#020617', accent: '#38bdf8', accent2: '#facc15', kleur: '#0284c7', fel: '#e0f2fe' },
    unmasked:     { naam: 'Unmasked',      rift: true, metaal: '#164e63', donker: '#0b1120', accent: '#22d3ee', accent2: '#c084fc', kleur: '#0e7490', fel: '#a5f3fc' },
    bobprime:     { naam: 'Bob Prime',     rift: true, metaal: '#fefce8', donker: '#14532d', accent: '#facc15', accent2: '#22c55e', kleur: '#eab308', fel: '#ffffff' }
});

// ---------------------------------------------------------------------
// 🤖 DE 8 BATTLE PASS-SKINS (gebouwd met hetzelfde recept c2Robot als Chapter 2)
// ---------------------------------------------------------------------
Object.assign(VORM_SKINS, {
    glitchedBob:    { naam: 'Glitched Bob',        seizoenPas: '2027-08', uitleg: 'Bob... with one GOLDEN eye. Something is wrong. C3 S1 PASS' },
    goldenEye:      { naam: 'Golden Eye',          seizoenPas: '2027-08', uitleg: 'A future robot with one big golden eye. C3 S1 PASS' },
    timeKnight:     { naam: 'Time Knight',         seizoenPas: '2027-09', uitleg: 'A knight with a clock on his chest and an hourglass sword. C3 S2 PASS' },
    clockworkBot:   { naam: 'Clockwork Bot',       seizoenPas: '2027-09', uitleg: 'Wind-up robot with a spinning gear on his back. C3 S2 PASS' },
    hunterUnmasked: { naam: 'Rift Hunter Unmasked', seizoenPas: '2027-10', uitleg: 'The hood is off... it was BOB all along! C3 S3 PASS' },
    futureBob:      { naam: 'Future Bob',          seizoenPas: '2027-10', uitleg: 'Silver Bob from the future with a golden visor. C3 S3 PASS' },
    bobPrime:       { naam: 'Bob Prime',           seizoenPas: '2027-11', uitleg: 'All three Bobs in one: past, future and omega. C3 S4 PASS' },
    omegaBob:       { naam: 'Omega Bob',           seizoenPas: '2027-11', uitleg: 'Play as the villain of Chapter 3! C3 S4 PASS' }
});
Object.assign(VORM_ICOON, { glitchedBob: '🟡', goldenEye: '👁️', timeKnight: '⏳', clockworkBot: '⚙️', hunterUnmasked: '🎭', futureBob: '🔮', bobPrime: '✨', omegaBob: '👑' });
Object.assign(VORM_KOP, { glitchedBob: [2.0, 0], goldenEye: [1.95, 0], timeKnight: [2.05, 0], clockworkBot: [1.98, 0], hunterUnmasked: [2.0, 0], futureBob: [2.0, 0], bobPrime: [2.1, 0], omegaBob: [2.15, 0] });

const bobKop = () => new THREE.BoxGeometry(0.7, 0.56, 0.56);   // het grote vierkante hoofd van Bob
/** een klokje (wijzerplaat + 2 wijzers), de wijzers bewaren we zodat ze kunnen draaien */
function c3Klok(deel, gloei, x, y, z, r, ouder) {
    const plaat = deel(new THREE.CircleGeometry(r, 24), gloei('#1c1404'), x, y, z, ouder); plaat.rotation.y = Math.PI;
    const rand = deel(new THREE.TorusGeometry(r, r * 0.12, 6, 24), gloei('#facc15'), x, y, z, ouder); void rand;
    const w1 = deel(new THREE.BoxGeometry(r * 0.12, r * 0.8, 0.01), gloei('#fde68a'), x, y, z - 0.01, ouder); w1.geometry.translate(0, r * 0.35, 0);
    const w2 = deel(new THREE.BoxGeometry(r * 0.1, r * 0.55, 0.01), gloei('#b45309'), x, y, z - 0.015, ouder); w2.geometry.translate(0, r * 0.25, 0);
    return [w1, w2];
}
Object.assign(C2_MODELLEN, {
    glitchedBob: k => c2Robot({ lijf: k || '#22c55e', kop: '#22c55e', kopGeo: bobKop(), extra: ({ g, deel, gloei }) => {
        deel(new THREE.SphereGeometry(0.07, 10, 10), gloei('#22d3ee'), -0.15, 1.76, -0.29);   // 1 gewoon oog...
        const oog = deel(new THREE.SphereGeometry(0.09, 10, 10), gloei('#facc15'), 0.15, 1.76, -0.29); g.userData.goudOog = oog;   // ...en 1 GOUDEN oog
        deel(new THREE.TorusGeometry(0.1, 0.02, 6, 16, Math.PI), gloei('#22d3ee'), 0, 1.6, -0.29).rotation.z = Math.PI;
        [[0.25, 1.9, 0.6], [0.05, 1.3, -0.3], [-0.2, 1.05, 0.9]].forEach(([x, y, r]) => { const s = deel(new THREE.BoxGeometry(0.03, 0.3, 0.02), gloei('#facc15'), x, y, -0.2); s.rotation.z = r; });   // gouden scheurtjes
        for (let i = 0; i < 6; i++) { const p = deel(new THREE.BoxGeometry(0.1, 0.1, 0.1), gloei(i % 2 ? '#facc15' : '#22c55e'), (Math.random() - 0.5) * 0.9, 0.9 + Math.random() * 1.2, (Math.random() - 0.5) * 0.6); p.userData.pixel = true; }
        g.userData.glitch = true;
    } }),
    goldenEye: k => c2Robot({ lijf: k || '#1c1917', kop: '#0c0a09', kopGeo: new THREE.SphereGeometry(0.3, 16, 12), extra: ({ g, deel, gloei, mat }) => {
        const oog = deel(new THREE.SphereGeometry(0.17, 16, 12), gloei('#facc15'), 0, 1.74, -0.2); g.userData.goudOog = oog;
        deel(new THREE.SphereGeometry(0.07, 10, 10), gloei('#000000'), 0, 1.74, -0.34);   // pupil
        deel(new THREE.TorusGeometry(0.2, 0.025, 6, 24), gloei('#f59e0b'), 0, 1.74, -0.22);
        deel(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), mat('#78716c'), 0, 2.15, 0);
        deel(new THREE.SphereGeometry(0.05, 8, 8), gloei('#facc15'), 0, 2.34, 0);
        [-1, 1].forEach(s => deel(new THREE.BoxGeometry(0.08, 0.5, 0.3), gloei('#a16207'), s * 0.36, 1.2, 0));   // gouden strepen op het lijf
    } }),
    timeKnight: k => c2Robot({ lijf: k || '#b45309', lijfExtra: { metalness: 0.7, roughness: 0.3 }, kop: '#92400e', vizier: '#38bdf8', extra: ({ g, deel, mat, gloei }) => {
        g.userData.wijzers = c3Klok(deel, gloei, 0, 1.2, -0.2, 0.17, g);   // 🕰️ een klok op zijn borst
        deel(new THREE.ConeGeometry(0.06, 0.35, 8), gloei('#38bdf8'), 0, 2.1, 0);   // pluim
        const zwaard = new THREE.Group(); zwaard.position.set(0.5, 1.1, -0.15); g.add(zwaard);   // ⏳ zandloper-zwaard
        deel(new THREE.BoxGeometry(0.05, 0.8, 0.05), gloei('#fde68a'), 0, 0.15, 0, zwaard);
        [-1, 1].forEach(s => { const c = deel(new THREE.ConeGeometry(0.09, 0.14, 8), mat('#facc15'), 0, -0.3 + s * 0.07, 0, zwaard); c.rotation.x = s > 0 ? Math.PI : 0; });
        deel(new THREE.BoxGeometry(0.06, 0.55, 0.45), mat('#78350f'), -0.48, 1.12, -0.05);   // schild
        deel(new THREE.TorusGeometry(0.14, 0.02, 6, 20), gloei('#38bdf8'), -0.52, 1.12, -0.05).rotation.y = Math.PI / 2;
    } }),
    clockworkBot: k => c2Robot({ lijf: k || '#ca8a04', lijfExtra: { metalness: 0.6, roughness: 0.35 }, kop: '#a16207', kopGeo: new THREE.CylinderGeometry(0.24, 0.24, 0.42, 16), extra: ({ g, deel, mat, gloei }) => {
        [-0.1, 0.1].forEach(x => deel(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12), gloei('#fef3c7'), x, 1.76, -0.24).rotation.x = Math.PI / 2);
        const wiel = new THREE.Group(); wiel.position.set(0, 1.2, 0.26); g.add(wiel); g.userData.tandwiel = wiel;   // ⚙️ tandwiel op de rug
        deel(new THREE.TorusGeometry(0.22, 0.05, 6, 16), mat('#facc15'), 0, 0, 0, wiel);
        for (let t = 0; t < 8; t++) { const tand = deel(new THREE.BoxGeometry(0.07, 0.08, 0.06), gloei('#fde047'), Math.cos(t / 8 * Math.PI * 2) * 0.28, Math.sin(t / 8 * Math.PI * 2) * 0.28, 0, wiel); tand.rotation.z = t / 8 * Math.PI * 2; }
        const sleutel = new THREE.Group(); sleutel.position.set(0, 1.45, 0.3); g.add(sleutel); g.userData.sleutel = sleutel;   // 🔑 opwind-sleutel
        deel(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6), mat('#78716c'), 0, 0, 0.08, sleutel).rotation.x = Math.PI / 2;
        deel(new THREE.TorusGeometry(0.08, 0.02, 6, 12), mat('#d6d3d1'), 0, 0, 0.2, sleutel);
    } }),
    hunterUnmasked: k => c2Robot({ lijf: k || '#1e293b', kop: '#22c55e', kopGeo: bobKop(), extra: ({ deel, mat, gloei }) => {
        [-0.15, 0.15].forEach(x => deel(new THREE.SphereGeometry(0.07, 10, 10), gloei('#22d3ee'), x, 1.76, -0.29));   // Bob's ogen!
        deel(new THREE.BoxGeometry(0.2, 0.03, 0.02), gloei('#0f172a'), 0, 1.6, -0.29);   // een serieuze mond
        deel(new THREE.BoxGeometry(0.03, 0.18, 0.02), gloei('#cbd5e1'), 0.24, 1.82, -0.29);   // een litteken van de rifts
        const kap = deel(new THREE.TorusGeometry(0.34, 0.1, 8, 24), mat('#0f172a', { roughness: 0.9 }), 0, 1.45, 0.05); kap.rotation.x = Math.PI / 2;   // de capuchon, AF
        deel(new THREE.BoxGeometry(0.62, 0.05, 0.4), gloei('#22d3ee'), 0, 0.9, 0);
        deel(new THREE.BoxGeometry(0.62, 0.05, 0.02), gloei('#c084fc'), 0, 1.3, -0.2);
    } }),
    futureBob: k => c2Robot({ lijf: k || '#e2e8f0', lijfExtra: { metalness: 0.8, roughness: 0.2 }, kop: '#cbd5e1', kopGeo: bobKop(), extra: ({ g, deel, gloei }) => {
        deel(new THREE.BoxGeometry(0.6, 0.14, 0.03), gloei('#facc15'), 0, 1.76, -0.29);   // gouden vizier
        deel(new THREE.TorusGeometry(0.1, 0.02, 6, 16, Math.PI), gloei('#22d3ee'), 0, 1.58, -0.29).rotation.z = Math.PI;
        const ring = deel(new THREE.TorusGeometry(0.62, 0.02, 6, 40), gloei('#facc15'), 0, 1.2, 0); ring.rotation.x = 1.3; g.userData.tijdRing = ring;   // ⏳ tijdring
        deel(new THREE.BoxGeometry(0.16, 0.16, 0.03), gloei('#22d3ee'), 0, 1.15, -0.2);
    } }),
    bobPrime: k => c2Robot({ lijf: k || '#fefce8', lijfExtra: { metalness: 0.6, roughness: 0.25 }, kop: '#22c55e', kopGeo: bobKop(), extra: ({ g, deel, gloei, mat }) => {
        deel(new THREE.SphereGeometry(0.07, 10, 10), gloei('#22d3ee'), -0.15, 1.76, -0.29);
        deel(new THREE.SphereGeometry(0.07, 10, 10), gloei('#facc15'), 0.15, 1.76, -0.29);
        deel(new THREE.TorusGeometry(0.1, 0.02, 6, 16, Math.PI), gloei('#ffffff'), 0, 1.6, -0.29).rotation.z = Math.PI;
        const halo = deel(new THREE.TorusGeometry(0.3, 0.035, 8, 30), gloei('#facc15'), 0, 2.25, 0); halo.rotation.x = Math.PI / 2; g.userData.halo = halo;
        [['#22c55e', -0.2], ['#facc15', 0], ['#22d3ee', 0.2]].forEach(([c, x]) => deel(new THREE.BoxGeometry(0.15, 0.15, 0.03), gloei(c), x, 1.2, -0.2));   // 3 Bobs = 3 lampjes
        deel(new THREE.BoxGeometry(0.7, 0.06, 0.45), mat('#facc15'), 0, 0.88, 0);
    } }),
    omegaBob: k => c2Robot({ lijf: k || '#a16207', lijfExtra: { metalness: 0.8, roughness: 0.2 }, kop: '#facc15', kopGeo: new THREE.BoxGeometry(0.76, 0.6, 0.6), kopExtra: { metalness: 0.9, roughness: 0.15 }, extra: ({ deel, gloei }) => {
        [-1, 1].forEach(s => { const oog = deel(new THREE.BoxGeometry(0.2, 0.07, 0.03), gloei(s < 0 ? '#ef4444' : '#facc15'), s * 0.16, 1.78, -0.31); oog.rotation.z = s * 0.3; });
        deel(new THREE.BoxGeometry(0.3, 0.04, 0.03), gloei('#1c1404'), 0, 1.6, -0.31);
        [-0.28, -0.14, 0, 0.14, 0.28].forEach((x, i) => deel(new THREE.ConeGeometry(0.06, i === 2 ? 0.4 : 0.26, 4), gloei('#facc15'), x, 2.17, 0));   // 👑 kroon
        deel(new THREE.BoxGeometry(0.66, 0.08, 0.66), gloei('#f59e0b'), 0, 2.03, 0);
        deel(new THREE.TorusGeometry(0.13, 0.03, 6, 20, Math.PI * 1.6), gloei('#facc15'), 0, 1.2, -0.21).rotation.z = Math.PI * 1.3;   // Ω op zijn borst
    } })
});
// ✨ de nieuwe skins krijgen ook de skin-upgrade (aura, deeltjes en iets wat beweegt)
Object.assign(SKIN_STIJL, {
    glitchedBob: ['#22c55e', '#facc15', '#fde047'], goldenEye: ['#facc15', '#78350f', '#fde047'], timeKnight: ['#38bdf8', '#facc15', '#bae6fd'], clockworkBot: ['#facc15', '#a16207', '#fef08a'],
    hunterUnmasked: ['#22d3ee', '#c084fc', '#a5f3fc'], futureBob: ['#facc15', '#e2e8f0', '#ffffff'], bobPrime: ['#facc15', '#22c55e', '#ffffff'], omegaBob: ['#facc15', '#ef4444', '#fde047']
});
Object.assign(SKIN_EXTRA, {
    glitchedBob(m) { anim(m, t => { const o = m.userData.goudOog; if (o) o.scale.setScalar(Math.sin(t * 5) > 0.7 ? 1.5 : 1); }); },   // het gouden oog flikkert
    goldenEye(m) { anim(m, t => { const o = m.userData.goudOog; if (o) o.position.x = Math.sin(t * 0.8) * 0.06; }); },   // het oog kijkt rond
    timeKnight(m) { skinBanen(m, () => skinSprite('⏳', '#fde68a', 0.22), 3, 0.7, 1.4, 0.8); anim(m, t => { const w = m.userData.wijzers; if (w) { w[0].rotation.z = -t * 2; w[1].rotation.z = -t / 6; } }); },
    clockworkBot(m) { anim(m, t => { if (m.userData.tandwiel) m.userData.tandwiel.rotation.z = t * 1.5; if (m.userData.sleutel) m.userData.sleutel.rotation.z = -t * 3; }); },
    hunterUnmasked(m) { skinCape(m, '#0f172a', 1.45, 0.95, 0.55); },
    futureBob(m) { anim(m, t => { if (m.userData.tijdRing) { m.userData.tijdRing.rotation.z = t * 1.5; m.userData.tijdRing.rotation.x = 1.3 + Math.sin(t) * 0.2; } }); skinBanen(m, () => skinSprite('⏱', '#facc15', 0.2), 3, 0.75, 1.5, 1); },
    bobPrime(m) { skinBanen(m, () => new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), sGloei(['#22c55e', '#facc15', '#22d3ee'][Math.floor(Math.random() * 3)])), 6, 0.65, 1.3, 1.6); anim(m, t => { if (m.userData.halo) m.userData.halo.position.y = 2.25 + Math.sin(t * 2) * 0.05; }); },
    omegaBob(m) { skinCape(m, '#7f1d1d', 1.5, 1.05, 0.62); skinBanen(m, () => skinSprite('Ω', '#facc15', 0.26), 3, 0.8, 1.6, 0.6); }
});

// ---------------------------------------------------------------------
// 🎮 SEIZOENS-GAMEPLAY VAN CHAPTER 3
// ---------------------------------------------------------------------
const c3Logs = (naam, regels) => regels.map((r, i) => `${naam} ${i + 1} • ${r}`);
const c3Uitleg = t => t + ' Every robot you destroy = +1 ⭐.';
Object.assign(SEIZOEN_SPEL, {
    '2027-08': { naam: 'BOB.EXE', icoon: '🟡', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'bobcopy', logNaam: 'BOB LOGS',
        uitleg: c3Uitleg('GOLDEN BOB: a golden copy of Bob flies with you and shoots robots... but sometimes he GLITCHES and stops helping. Can you trust him?'),
        tiers: [{ bolts: 200 }, { bolts: 250 }, { emote: 5 }, { bolts: 300 }, { wapen: 'goud' }, { bolts: 350 }, { emote: 12 }, { bolts: 450 }, { bolts: 550 }, { speler: 'futuresignal' }],
        logs: c3Logs('BOB LOG', ['Bob woke up and said: "Good morning, Tuesday." It was Thursday.', 'Bob\'s left eye flickered GOLD for one second.', 'Bob knew the score of a match BEFORE it started.', 'A golden copy of Bob appeared and started helping. Nobody built it.', 'Rift Hunter: "That copy is not from here. It is from... later."', 'The golden copy whispered something. It sounded like "omega".', 'Bob: "I feel like I have done all of this before."', 'Every clock in the Arena shows a different time.', 'Rift Hunter stares at Bob. He does not blink.', 'A message is coming. From the FUTURE. 🎬 THE MESSAGE']),
        roadmap: [{ datum: '2027-08-01', tekst: '🟡 GOLDEN BOB helper + the TIME CITADEL map' }, { datum: '2027-08-12', tekst: '🟡 Golden Bob glitches less often' }, { datum: '2027-08-20', tekst: '🟡🟡 Golden Bob shoots faster' }, { datum: '2027-08-31', tekst: '🎬 SEASON FINALE: THE MESSAGE' }] },
    '2027-09': { naam: 'TIME RIFTS', icoon: '⏳', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'tijdrift', logNaam: 'TIME LOGS',
        uitleg: c3Uitleg('TIME RIFTS: every 25 seconds an OLD season comes back for a while: rift jumps, deep freeze, tractor beams, glitches or the rising tide!'),
        tiers: [{ bolts: 200 }, { bolts: 250 }, { emote: 6 }, { bolts: 300 }, { wapen: 'ijs' }, { bolts: 350 }, { emote: 9 }, { bolts: 450 }, { bolts: 550 }, { speler: 'timeshard' }],
        logs: c3Logs('TIME LOG', ['It snowed for 10 seconds. In August.', 'A tractor beam from the Mothership flew over the Arena. The Mothership is gone...', 'Glitch City flickered back for one round.', 'Rift Hunter: "Someone is pulling the past into the present."', 'Bob found an old photo of himself. He has never seen it before.', 'The Time Citadel clocks all run backwards now.', 'A shadow was seen in a time rift. It wore a crown.', 'Rift Hunter: "After this season, I will tell you who I am."', 'Time is cracking like glass.', 'Yesterday and tomorrow collide. 🎬 TIME COLLAPSE']),
        roadmap: [{ datum: '2027-09-01', tekst: '⏳ TIME RIFTS: old seasons come back' }, { datum: '2027-09-12', tekst: '⏳ Time rifts last longer' }, { datum: '2027-09-20', tekst: '⏳⏳ Double ⭐ during a time rift' }, { datum: '2027-09-30', tekst: '🎬 SEASON FINALE: TIME COLLAPSE' }] },
    '2027-10': { naam: 'UNMASKED', icoon: '🎭', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'rewind', logNaam: 'HUNTER LOGS',
        uitleg: c3Uitleg('REWIND: press U (or ⏪) to rewind 3 seconds: you go back to where you were, WITH the health you had! (cooldown 12 s)'),
        tiers: [{ bolts: 200 }, { bolts: 250 }, { emote: 7 }, { bolts: 300 }, { wapen: 'galaxy' }, { bolts: 350 }, { emote: 10 }, { bolts: 450 }, { bolts: 550 }, { speler: 'unmasked' }],
        logs: c3Logs('HUNTER LOG', ['Rift Hunter taught you a trick: REWIND. "I learned it in the future."', 'How does he know so much about Bob?', 'Rift Hunter has the same favorite song as Bob. Coincidence?', 'Under his hood, something glows cyan. Like Bob\'s eyes.', 'Bob: "Why do you always protect me?"', 'Rift Hunter: "Because I know what happens if I don\'t."', 'Future robots are hunting the Rift Hunter now.', 'He asks everyone to come to the Time Citadel.', 'The clocks stop. Total silence.', 'The hood comes off... 🎬 UNMASKED']),
        roadmap: [{ datum: '2027-10-01', tekst: '⏪ REWIND power (U)' }, { datum: '2027-10-12', tekst: '⏪ Shorter rewind cooldown' }, { datum: '2027-10-20', tekst: '⏪ Rewinding knocks robots back' }, { datum: '2027-10-31', tekst: '🎬 SEASON FINALE: UNMASKED' }] },
    '2027-11': { naam: 'OMEGA BOB', icoon: '👑', munt: '⭐', muntNaam: 'Season XP', perTier: 25, mechaniek: 'bobkeuze', logNaam: 'OMEGA LOGS',
        uitleg: c3Uitleg('CHOOSE YOUR BOB below: PAST BOB gives you 2 helper drones and slowly heals you • FUTURE BOB gives a golden drone and TIME STOP (L): all robots freeze!'),
        tiers: [{ bolts: 250 }, { bolts: 300 }, { emote: 4 }, { bolts: 400 }, { wapen: 'regenboog' }, { bolts: 500 }, { emote: 13 }, { bolts: 600 }, { bolts: 750 }, { speler: 'bobprime' }],
        logs: c3Logs('OMEGA LOG', ['The truth: Rift Hunter is FUTURE BOB.', 'Future Bob saw what is coming: OMEGA BOB.', 'Omega Bob is the FINAL FORM of the Evil Bob virus: Evil Bob + all the code he stole from Bob.', 'Why? Because a virus only knows how to copy. It never had a single friend.', 'Past Bob: "We can stop him by FIGHTING."', 'Future Bob: "We can stop him by being SMARTER."', 'Everybody has to choose: Past Bob or Future Bob.', 'Omega Bob\'s crown is visible in the sky.', 'Bob: "Maybe he does not need to be defeated. Maybe he needs a friend."', 'Bob vs Bob vs Bob. 🎬 BOB VS BOB']),
        roadmap: [{ datum: '2027-11-01', tekst: '👑 Choose Past Bob or Future Bob' }, { datum: '2027-11-12', tekst: '⏸️ Time Stop lasts longer' }, { datum: '2027-11-20', tekst: '💚 Past Bob heals faster' }, { datum: '2027-11-30', tekst: '🎬 CHAPTER FINALE: BOB VS BOB' }] }
});

// 🤖 helper-drones (Golden Bob, Past Bob, Future Bob)
let c3Drones = [];
function c3DronesBijwerken(dt, aantal, kleur, schade, uit = false) {
    while (c3Drones.length > aantal) scene.remove(c3Drones.pop().mesh);
    while (c3Drones.length < aantal) {
        const m = new THREE.Group();
        const lijf = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.32), new THREE.MeshStandardMaterial({ color: kleur, metalness: 0.5, roughness: 0.3, emissive: kleur, emissiveIntensity: 0.25 })); m.add(lijf);
        const oog = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.02), new THREE.MeshBasicMaterial({ color: '#a5f3fc' })); oog.position.z = -0.17; m.add(oog);
        scene.add(m); c3Drones.push({ mesh: m, lijf, oog, kleur, schiet: Math.random() });
    }
    const t = performance.now() / 1000;
    c3Drones.forEach((d, i) => {
        if (d.kleur !== kleur) { d.kleur = kleur; d.lijf.material.color.set(kleur); d.lijf.material.emissive.set(kleur); }
        d.oog.material.color.set(uit ? '#ef4444' : '#a5f3fc');
        const a = t * 1.5 + i * Math.PI * 2 / aantal;
        d.mesh.position.set(camera.position.x + Math.cos(a) * 1.3, camera.position.y + 0.3 + (uit ? Math.sin(t * 30) * 0.05 : 0), camera.position.z + Math.sin(a) * 1.3);
        if (uit) { d.mesh.rotation.z = Math.sin(t * 25) * 0.3; return; }   // ⚠️ geglitcht: hij trilt en doet niks
        d.mesh.rotation.z = 0;
        d.schiet -= dt;
        const doel = vijanden.filter(r => r.position.distanceTo(d.mesh.position) < 14).sort((p, q) => p.position.distanceTo(d.mesh.position) - q.position.distanceTo(d.mesh.position))[0];
        if (doel) d.mesh.lookAt(doel.position.clone().add(new THREE.Vector3(0, 1, 0)));
        if (doel && d.schiet <= 0) { d.schiet = 0.8; laserStraal(d.mesh.position.clone(), doel.position.clone().add(new THREE.Vector3(0, 1, 0)), kleur, 0.05, 0.1); raakRobot(doel, schade); }
    });
}
const c3DronesWeg = () => { c3Drones.forEach(d => scene.remove(d.mesh)); c3Drones = []; };

// 🟡 S1: GOLDEN BOB (een helper... die af en toe glitcht)
let goudBobTimer = 25, goudBobUit = 0;
function updateGoudBob(dt) {
    goudBobTimer -= dt;
    if (goudBobTimer <= 0 && goudBobUit <= 0) {
        goudBobUit = roadmapAan(1) ? 3 : 5; goudBobTimer = 25 + Math.random() * 10;
        toonBanner('⚠️ GOLDEN BOB GLITCHED!', '"d-d-don\'t... t-trust... b-b-bob..."');
        geluid('grijp');
    }
    if (goudBobUit > 0) { goudBobUit -= dt; if (goudBobUit <= 0) { toonPopup('🟡 Golden Bob is back! +1 ⭐', '#facc15'); seizoenScherven(1); } }
    c3DronesBijwerken(dt, 1, '#facc15', roadmapAan(2) ? 1.1 : 0.8, goudBobUit > 0);
}

// ⏳ S2: TIME RIFTS (oude seizoenen komen even terug: we gebruiken gewoon hun eigen functies uit seizoensspel.js!)
const TIJD_RIFTS = [
    ['riftjump', '🌀 THE RIFT', 'RIFT JUMPS ARE BACK!', dt => updateRiftJump(dt)],
    ['vries', '❄️ THE FROZEN CORE', 'YOUR SHOTS FREEZE ROBOTS!', () => updateVries()],
    ['straal', '👽 THE MOTHERSHIP', 'TRACTOR BEAMS ARE BACK!', dt => updateStralen(dt)],
    ['glitchEvents', '👾 GLITCH CITY', 'THE WORLD STARTS GLITCHING!', dt => updateGlitchEvents(dt)],
    ['surf', '🌊 OCEAN OF CODE', 'THE TIDE IS COMING! CLIMB UP!', dt => { updateTij(dt); if (tijHoog > 7) tijHoog = 7; }]   // (korter dan in Chapter 2: er zijn geen surfboards)
];
let tijdRiftNu = null, tijdRiftTimer = 8, tijdRiftDuur = 0;
function tijdRiftOpruimen() {
    if (typeof stralen !== 'undefined') { stralen.forEach(s => scene.remove(s.g)); stralen = []; }
    if (typeof rifts !== 'undefined') { rifts.forEach(r => scene.remove(r.g)); rifts.length = 0; }
    if (typeof tijHoog !== 'undefined') tijHoog = 0;
    if (typeof tij !== 'undefined' && tij) { tij.visible = false; tij.position.y = -0.2; }
    vijanden.forEach(r => { if (r.userData.glitchSchaal) { r.scale.setScalar(r.userData.soort.schaal || 1); r.userData.glitchSchaal = false; } });
    tijdRiftNu = null;
}
function updateTijdRifts(dt) {
    if (tijdRiftNu) {
        tijdRiftDuur -= dt;
        tijdRiftNu[3](dt);
        if (tijdRiftDuur <= 0) { tijdRiftOpruimen(); toonPopup('⏳ The time rift closes... +2 ⭐', '#facc15'); seizoenScherven(roadmapAan(2) ? 4 : 2); }
        return;
    }
    tijdRiftTimer -= dt;
    if (tijdRiftTimer <= 0) {
        tijdRiftTimer = 25;
        tijdRiftNu = TIJD_RIFTS[Math.floor(Math.random() * TIJD_RIFTS.length)];
        tijdRiftDuur = roadmapAan(1) ? 28 : 20;
        if (tijdRiftNu[0] === 'riftjump' && typeof riftJumpTimer !== 'undefined') riftJumpTimer = 0;   // meteen een rift
        if (tijdRiftNu[0] === 'straal' && typeof straalTimer !== 'undefined') straalTimer = 0;
        if (tijdRiftNu[0] === 'glitchEvents' && typeof glitchTimer !== 'undefined') glitchTimer = 1;
        if (tijdRiftNu[0] === 'surf' && typeof tijTimer !== 'undefined') tijTimer = 2;
        toonBanner(`⏳ TIME RIFT: ${tijdRiftNu[1]}`, tijdRiftNu[2]);
        geluid('powerup');
    }
}
// ❄️ de bevries-schoten werken ook tijdens een Frozen Core-tijdrift (seizoensspel.js kijkt alleen naar 'vries')
{
    const oud = raakRobot;
    raakRobot = function (robot, schade = 1) {
        if (tijdRiftNu && tijdRiftNu[0] === 'vries' && mechaniekNu() === 'tijdrift' && kanSeizoensSpel() && robot && robot.userData && robot.userData.soort) {
            const u = robot.userData;
            if (u.bevroren > 0) { schade *= 2; u.bevroren = 0; vonken(robot.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#e0f2fe', 18, 7); }
            else if (!u.soort.eindbaas) u.bevroren = 1.2;
        }
        return oud(robot, schade);
    };
}

// ⏪ S3: REWIND (U): we onthouden elke 0,1 seconde waar je was en hoeveel leven je had
let terugGeschiedenis = [], terugPauze = 0, terugBewaar = 0;
function updateRewind(dt) {
    terugPauze = Math.max(0, terugPauze - dt);
    terugBewaar += dt;
    if (terugBewaar >= 0.1) {
        terugBewaar = 0;
        terugGeschiedenis.push({ x: camera.position.x, y: camera.position.y, z: camera.position.z, leven });
        if (terugGeschiedenis.length > 30) terugGeschiedenis.shift();   // 30 × 0,1 s = 3 seconden
    }
}
function spoelTerug() {
    if (mechaniekNu() !== 'rewind' || !kanSeizoensSpel()) return false;
    if (terugPauze > 0) { toonPopup(`⏪ Rewind in ${Math.ceil(terugPauze)}s`, '#94a3b8'); return true; }
    const p = terugGeschiedenis[0]; if (!p) return true;
    const van = camera.position.clone();
    camera.position.set(p.x, p.y, p.z);
    if (p.leven > leven) { leven = Math.min(maxLeven(), p.leven); if (typeof toonLeven === 'function') toonLeven(); }
    laserStraal(van, camera.position.clone(), '#22d3ee', 0.08, 0.4);
    vonken(camera.position.clone(), '#22d3ee', 24, 6); geluid('powerup');
    if (roadmapAan(2)) seizoenSchok(new THREE.Vector3(camera.position.x, 0, camera.position.z), 4, 1, '#22d3ee');
    terugGeschiedenis = []; terugPauze = roadmapAan(1) ? 8 : 12;
    toonPopup('⏪ REWIND! +1 ⭐', '#22d3ee'); seizoenScherven(1);
    return true;
}
addEventListener('keydown', e => { if (e.code === 'KeyU' && !e.repeat) spoelTerug(); });

// 👑 S4: KIES JE BOB (Past Bob of Future Bob)
let tijdStopPauze = 0, tijdStopNu = 0, pastHeal = 0;
function updateBobKeuze(dt) {
    const keuze = opslag.seizoenSpel.bobKeuze;
    tijdStopPauze = Math.max(0, tijdStopPauze - dt);
    if (tijdStopNu > 0) { tijdStopNu -= dt; vijanden.forEach(r => { if (!r.userData.soort.eindbaas || tijdStopNu > 1.5) r.userData.bevroren = Math.max(r.userData.bevroren || 0, 0.2); }); }
    if (keuze === 'verleden') {   // 💚 Past Bob: 2 groene drones + langzaam beter worden
        c3DronesBijwerken(dt, 2, '#22c55e', 0.5);
        pastHeal += dt;
        if (pastHeal > 1) { pastHeal = 0; if (leven < maxLeven()) { leven = Math.min(maxLeven(), leven + (roadmapAan(2) ? 2 : 1)); if (typeof toonLeven === 'function') toonLeven(); } }
    } else if (keuze === 'toekomst') c3DronesBijwerken(dt, 1, '#e2e8f0', 0.9);   // 🔮 Future Bob: 1 zilveren drone (+ Time Stop met L)
    else c3DronesWeg();
}
function tijdStop() {
    if (mechaniekNu() !== 'bobkeuze' || opslag.seizoenSpel.bobKeuze !== 'toekomst' || !kanSeizoensSpel()) return false;
    if (tijdStopPauze > 0) { toonPopup(`⏸️ Time Stop in ${Math.ceil(tijdStopPauze)}s`, '#94a3b8'); return true; }
    tijdStopNu = roadmapAan(1) ? 6 : 4; tijdStopPauze = 20;
    toonBanner('⏸️ TIME STOP!', 'EVERY ROBOT IS FROZEN IN TIME');
    vonken(camera.position.clone(), '#facc15', 30, 9); geluid('megalaser');
    seizoenScherven(1);
    return true;
}
addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat) tijdStop(); });

// 🔁 elke frame
{
    const oud = updateGeheimen;
    updateGeheimen = function (dt) {
        oud(dt);
        const m = mechaniekNu(), speelt = kanSeizoensSpel();
        if (!gestart) { c3DronesWeg(); terugGeschiedenis = []; tijdStopNu = 0; goudBobUit = 0; if (tijdRiftNu) tijdRiftOpruimen(); tijdRiftTimer = 8; }
        if (!speelt) { if (c3Drones.length) c3DronesWeg(); return; }
        if (m === 'bobcopy') updateGoudBob(dt);
        else if (m === 'tijdrift') updateTijdRifts(dt);
        else if (m === 'rewind') updateRewind(dt);
        else if (m === 'bobkeuze') updateBobKeuze(dt);
        if (m !== 'bobcopy' && m !== 'bobkeuze' && c3Drones.length) c3DronesWeg();
    };
}
// 📱 telefoon: een knop (⏪ terugspoelen of ⏸️ time stop) en een balkje in beeld
(() => {
    const ui = document.getElementById('touchUI');
    if (ui) {
        const k = document.createElement('div'); k.className = 'tKnop'; k.id = 'tC3';
        k.style.cssText = 'left:calc(50% + 82px);top:64px;width:44px;height:44px;font-size:20px;border-color:#facc15;display:none';
        ui.appendChild(k);
        k.addEventListener('touchstart', e => { e.preventDefault(); if (!spoelTerug()) tijdStop(); });
        setInterval(() => { const m = mechaniekNu(), aan = m === 'rewind' || (m === 'bobkeuze' && opslag.seizoenSpel.bobKeuze === 'toekomst'); k.style.display = aan ? 'flex' : 'none'; k.textContent = m === 'rewind' ? '⏪' : '⏸️'; }, 1000);
    }
    const el = document.createElement('div'); el.id = 'c3Balk';
    el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:6;font-family:Orbitron,sans-serif;font-size:12px;letter-spacing:2px;color:#fde68a;text-shadow:0 1px 4px #000;display:none';
    document.body.appendChild(el);
    setInterval(() => {
        const m = mechaniekNu(), speelt = kanSeizoensSpel();
        let tekst = '';
        if (speelt && m === 'rewind') tekst = terugPauze > 0 ? `⏪ REWIND in ${Math.ceil(terugPauze)}s` : `⏪ REWIND READY (${TOUCH ? 'tap ⏪' : 'U'})`;
        if (speelt && m === 'bobkeuze' && opslag.seizoenSpel.bobKeuze === 'toekomst') tekst = tijdStopNu > 0 ? '⏸️ TIME IS STOPPED!' : tijdStopPauze > 0 ? `⏸️ TIME STOP in ${Math.ceil(tijdStopPauze)}s` : `⏸️ TIME STOP READY (${TOUCH ? 'tap ⏸️' : 'L'})`;
        if (speelt && m === 'bobkeuze' && !opslag.seizoenSpel.bobKeuze) tekst = '👑 Choose your Bob in the season tab!';
        if (speelt && m === 'tijdrift' && tijdRiftNu) tekst = `⏳ TIME RIFT: ${tijdRiftNu[1]} • ${Math.ceil(tijdRiftDuur)}s`;
        if (speelt && m === 'bobcopy' && goudBobUit > 0) tekst = '⚠️ GOLDEN BOB IS GLITCHING...';
        el.style.display = tekst ? 'block' : 'none'; el.textContent = tekst;
    }, 200);
})();
// 👑 S4: Past Bob of Future Bob kiezen (in de seizoens-tab)
{
    const oud = tekenSeizoen;
    tekenSeizoen = function () {
        oud();
        if (mechaniekNu() !== 'bobkeuze') return;
        const vak = document.getElementById('tab-seizoen'), keuze = opslag.seizoenSpel.bobKeuze;
        const blok = document.createElement('div'); blok.className = 'seizoenBlok'; blok.style.cssText = 'max-width:720px;margin:8px auto;text-align:center';
        blok.innerHTML = `<div class="seizoenKop">👑 CHOOSE YOUR BOB ${keuze ? `• YOU CHOSE ${keuze === 'verleden' ? '💚 PAST BOB' : '🔮 FUTURE BOB'}` : ''}</div>
            <button class="menuKnop" data-bobkeuze="verleden" style="border-color:#22c55e;${keuze === 'verleden' ? 'background:#14532d' : ''}">💚 PAST BOB<br><small>2 drones + healing</small></button>
            <button class="menuKnop" data-bobkeuze="toekomst" style="border-color:#facc15;${keuze === 'toekomst' ? 'background:#713f12' : ''}">🔮 FUTURE BOB<br><small>golden drone + TIME STOP (L)</small></button>`;
        const terug = vak.querySelector('[data-seizoenterug]'); vak.insertBefore(blok, terug.previousElementSibling || terug);
        blok.querySelectorAll('[data-bobkeuze]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); opslag.seizoenSpel.bobKeuze = b.dataset.bobkeuze; bewaar(); geluid('powerup'); toonBanner(b.dataset.bobkeuze === 'verleden' ? '💚 PAST BOB!' : '🔮 FUTURE BOB!', b.dataset.bobkeuze === 'verleden' ? '2 HELPER DRONES + SLOW HEALING' : 'A GOLDEN DRONE + TIME STOP (L)'); tekenSeizoen(); }));
    };
}

// ---------------------------------------------------------------------
// 🎬 STORY MODE: 2 missies per seizoen
// ---------------------------------------------------------------------
PRATERS.futurebob = { icoon: '🔮', naam: 'FUTURE BOB', kleur: '#facc15' };
PRATERS.omega = { icoon: '👑', naam: 'OMEGA BOB', kleur: '#f59e0b' };
Object.assign(SEIZOEN_MISSIES, {
    '2027-08': [
        { titel: 'BOB IS ACTING WEIRD', arena: 'citadel', soorten: ['scout', 'rusher'], max: 4,
          stappen: [{ type: 'kills', aantal: 10, tekst: 'Destroy the golden future robots' }, { type: 'doelen', aantal: 5, tekst: 'Shoot the 5 broken clocks', vijanden: false }],
          voor: [['bob', 'Good morning, friend! Happy Tuesday!'], ['jij', 'Bob... it is Thursday.'], ['bob', 'Is it? Huh. My eye feels... warm.'], ['rift', 'Golden robots in the Citadel. Stay close to me. Both of you.']],
          tijdens: { 1: [['rift', 'These clocks are broken. Every one shows a different time. Shoot them!']] },
          na: [['bob', 'That was weird. I KNEW where every robot would come from.'], ['rift', '...I know you did, Bob. I know.']] },
        { titel: 'THE GOLDEN COPY', arena: 'neon', soorten: ['drone', 'schutter', 'rusher'], max: 5,
          stappen: [{ type: 'generatoren', aantal: 3, tekst: 'Destroy the 3 signal towers' }, { type: 'baas', baas: 'overlord', tekst: 'Defeat the GOLDEN GUARDIAN' }],
          voor: [['jij', 'There is a GOLDEN Bob flying around!'], ['bob', 'That is not me! ...Is it?'], ['rift', 'Those towers are sending a signal to the future. Break them!']],
          tijdens: { 1: [['rift', 'A guardian. Someone REALLY wants that signal sent.']] },
          na: [['bob', 'The golden copy whispered something before it vanished... "omega"?'], ['rift', 'At the end of the season, a message will arrive. Be ready. 🎬']] }
    ],
    '2027-09': [
        { titel: 'YESTERDAY IS BACK', arena: 'ijs', soorten: ['scout', 'drone', 'tank'], max: 5,
          stappen: [{ type: 'kills', aantal: 12, tekst: 'Fight the robots from the past' }, { type: 'toren', tijd: 50, hp: 110, tekst: 'Protect the time anchor' }],
          voor: [['bob', 'SNOW?! The Frozen Core is gone! How is this possible?!'], ['rift', 'Time is breaking. The past is leaking into today.'], ['rift', 'This time anchor keeps the timeline together. Protect it!']],
          tijdens: { 1: [['bob', 'The anchor is working! The snow is fading!']] },
          na: [['rift', 'Someone is pulling the past into the present. On purpose.'], ['bob', 'Who would do that?'], ['rift', '...someone who wants to change what happened.']] },
        { titel: 'THE SHADOW IN THE CLOCK', arena: 'citadel', soorten: ['drone', 'schutter', 'tank'], max: 6,
          stappen: [{ type: 'kernen', aantal: 5, tekst: 'Collect the time shards (jump high!)' }, { type: 'baas', baas: 'draak', tekst: 'Defeat the TIME DRAGON' }],
          voor: [['jij', 'There is a shadow inside the big clock!'], ['omega', '...the past can be rewritten. All of it.'], ['bob', 'That voice... it sounds like ME?']],
          tijdens: { 1: [['rift', 'A dragon made of time. Of course.']] },
          na: [['omega', 'You cannot stop time, little Bob. 👑'], ['rift', 'After this season, I will tell you who I am. I promise. 🎬']] }
    ],
    '2027-10': [
        { titel: 'HUNTED', arena: 'ruimte', soorten: ['drone', 'scout', 'rusher'], max: 5,
          stappen: [{ type: 'kills', aantal: 14, tekst: 'Protect the Rift Hunter from the future robots' }, { type: 'springpad', tekst: 'Escape over the jump pad' }],
          voor: [['rift', 'They are not after Bob anymore. They are after ME.'], ['jij', 'Why you?'], ['rift', 'Because I know the truth. Rewind if you get hurt: U!']],
          tijdens: { 1: [['rift', 'To the jump pad. NOW!']] },
          na: [['bob', 'Why do you always protect me, Rift Hunter?'], ['rift', 'Because I know what happens if I don\'t.']] },
        { titel: 'UNDER THE HOOD', arena: 'citadel', soorten: ['schutter', 'tank', 'drone'], max: 6,
          stappen: [{ type: 'poort', tekst: 'Break the Citadel gate' }, { type: 'baas', baas: 'spin', tekst: 'Defeat the CLOCKWORK SPIDER' }],
          voor: [['rift', 'Meet me in the heart of the Citadel. It is time.'], ['bob', 'Time for what?'], ['rift', 'For the truth.']],
          tijdens: { 1: [['bob', 'A giant clockwork spider! Somebody does NOT want us to hear this!']] },
          na: [['rift', '*takes off the hood*'], ['futurebob', 'Hello, Bob. I am you. From the future.'], ['bob', 'WHAT?!?!'], ['futurebob', 'I came back to warn you. HE is coming. Omega Bob. 🎬']] }
    ],
    '2027-11': [
        { titel: 'THREE BOBS', arena: 'kasteel', soorten: ['rusher', 'schutter', 'tank', 'drone'], max: 6,
          stappen: [{ type: 'kills', aantal: 16, tekst: 'Defend the castle from Omega Bob\'s army' }, { type: 'generatoren', aantal: 4, tekst: 'Break the 4 omega pylons' }],
          voor: [['futurebob', 'Omega Bob is Evil Bob. The virus. The Glitch. ALL of it, in its final form.'], ['bob', 'But he has MY code inside him?!'], ['futurebob', 'Yes. He stole it when you were his prisoner. A virus can only copy... it never had a friend.'], ['jij', 'Then we show him he is not alone.']],
          tijdens: { 1: [['futurebob', 'The pylons give him power. Break them!']] },
          na: [['omega', 'You think you can stop ME? I HAVE YOUR CODE. 👑'], ['bob', 'Then you know I never give up.']] },
        { titel: 'BOB VS BOB', arena: 'citadel', soorten: ['tank', 'rusher', 'drone'], max: 6,
          stappen: [{ type: 'kernen', aantal: 4, tekst: 'Collect the 4 friendship cores' }, { type: 'baas', baas: 'evilbob', tekst: 'Fight OMEGA BOB (round 1)' }],
          voor: [['omega', 'Welcome to the end of the servers, little Bobs.'], ['bob', 'I do not want to fight you. I want to HELP you.'], ['omega', 'HELP? Nobody helped ME!']],
          tijdens: { 1: [['omega', 'Friendship cores?! Those do not work on me! ...do they?']] },
          na: [['omega', '...why would you still believe in me?'], ['bob', 'Because a part of you is still me. And I believe in me.'], ['futurebob', 'The final battle comes at the end of the season. Together. 🎬']] }
    ]
});

// 💻 met de dev code ook de Chapter 3 pass-skins (devAlles uit chapter2.js pakt elke seizoenPas-skin)
if (opslag.dev && typeof devAlles === 'function') setTimeout(devAlles, 2200);
// de knop bovenin opnieuw een naam geven (nu ook de seizoenen van Chapter 3 bestaan)
(() => { const s = SEIZOEN_SPEL[seizoenNuId()], k = document.querySelector('[data-lobbynav="seizoen"]'); if (k && s) k.innerHTML = `<span>${s.icoon}</span>${s.naam}`; })();
