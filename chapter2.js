'use strict';
// =====================================================================
// 📖 CHAPTER 2: "THE GLITCH" (april t/m juli 2027) — alles staat in EARLY ACCESS (de UNRELEASED-knop)
//   🗺️ 3 nieuwe maps: NEO KINGDOM, GLITCH CITY, OCEAN OF CODE
//   🎟️ 8 battle pass-skins (echte robots): Neo Knight, Glitch Scout, Pixel Bob, Hacker, Surf Bot, Deep Sea Glitch, Reboot Bob, The Glitch
//   🎮 seizoens-gameplay: S1 mini-torens (K) • S2 glitch-zones • S3 code-surfboards • S4 Team Bob vs Team Glitch
//   🎬 de 4 finale-events staan in liveshow.js (THE GLITCH AWAKENS, SYSTEM CRASH, THE CODE WAVE, THE REBOOT)
// =====================================================================

// ---------------------------------------------------------------------
// 🗺️ DE MAPS (je ziet ze alleen met UNRELEASED aan)
// ---------------------------------------------------------------------
Object.assign(ARENAS, {
    neo:    { naam: 'NEO KINGDOM',   icoon: '🏰', tip: 'Castles + neon: both worlds in one! (Chapter 2)', lucht: '#0b1a2e', mist: '#13253f', mistDik: 0.018, vloer: '#1e293b', raster: '#facc15', muur: '#57534e', licht: '#a5f3fc', stof: '#fde68a', val: 'geen', neo: true, verborgen: !vroegAan },
    glitch: { naam: 'GLITCH CITY',   icoon: '👾', tip: 'Everything flickers... watch the glitch zones! (Chapter 2)', lucht: '#020a04', mist: '#052e16', mistDik: 0.024, vloer: '#03140a', raster: '#22c55e', muur: '#14532d', licht: '#86efac', stof: '#e879f9', val: 'geen', glitchStad: true, verborgen: !vroegAan },
    oceaan: { naam: 'OCEAN OF CODE', icoon: '🌊', tip: 'A sea of glowing code. Grab a surfboard! (Chapter 2)', lucht: '#021c22', mist: '#06343d', mistDik: 0.02, vloer: '#064e3b', raster: '#2dd4bf', muur: '#115e59', licht: '#99f6e4', stof: '#5eead4', val: 'geen', oceaan: true, verborgen: !vroegAan }
});
let c2Deco = [];   // dingen die bewegen in de nieuwe maps
{
    const oud = arenaExtra;
    arenaExtra = function (id) {
        oud(id);
        c2Deco.forEach(d => scene.remove(d.mesh)); c2Deco = [];
        const a = ARENAS[id];
        if (!a || !(a.neo || a.glitchStad || a.oceaan)) return;
        const blok = (x, z, w, h, d, kleur, extra = {}) => {   // een blok waar je tegenaan botst en op kunt staan
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: kleur, roughness: 0.7, ...extra }));
            m.position.set(x, h / 2, z); m.castShadow = true; m.receiveShadow = true; m.userData = { vast: true, hp: 9999 };
            scene.add(m); kisten.push(m); extraKisten.push(m); return m;
        };
        const neonMat = k => new THREE.MeshBasicMaterial({ color: k });
        const deco = (mesh, beweeg) => { scene.add(mesh); c2Deco.push({ mesh, beweeg }); return mesh; };
        const H = half * 0.72;
        if (a.neo) {   // 🏰 kasteeltorens in de hoeken met neon kronen, en een klein kasteel in het midden
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
                blok(sx * H, sz * H, 2.4, 6, 2.4, '#57534e');
                const kroon = deco(new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.08, 8, 32), neonMat(sx * sz > 0 ? '#facc15' : '#22d3ee')), (m, t) => { m.rotation.z = t; });
                kroon.position.set(sx * H, 6.3, sz * H); kroon.rotation.x = Math.PI / 2;
            });
            [[-3, 0], [3, 0], [0, -3]].forEach(([x, z]) => blok(x, z, 2, 2.2, 2, '#78716c'));
            const vlag = deco(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.05), neonMat('#a855f7')), (m, t) => { m.rotation.y = Math.sin(t * 2) * 0.3; });
            vlag.position.set(0.6, 5, 0);
            const paal = deco(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5, 8), new THREE.MeshStandardMaterial({ color: '#d6d3d1' })), () => {}); paal.position.set(0, 2.5, 0);
        }
        if (a.glitchStad) {   // 👾 neon-gebouwen en zwevende pixelblokken die "glitchen"
            [[-H, -H * 0.4], [H, H * 0.4], [-H * 0.4, H], [H * 0.4, -H]].forEach(([x, z], i) => {
                blok(x, z, 3, 4 + i, 3, '#052e16');
                const rand = deco(new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.08, 3.05), neonMat(i % 2 ? '#22c55e' : '#e879f9')), () => {}); rand.position.set(x, 4 + i, z);
            });
            for (let i = 0; i < 18; i++) {
                const p = deco(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), neonMat(i % 3 ? '#22c55e' : '#e879f9')), (m, t) => {
                    if (Math.random() < 0.02) m.position.x = m.userData.x + (Math.random() - 0.5) * 2;   // glitch! even ergens anders
                    m.visible = Math.sin(t * 7 + m.userData.x) > -0.6;
                });
                p.userData.x = (Math.random() - 0.5) * half * 1.6; p.position.set(p.userData.x, 3 + Math.random() * 6, (Math.random() - 0.5) * half * 1.6);
            }
        }
        if (a.oceaan) {   // 🌊 eilandjes en een gloeiende "code-zee" die golft
            [[-5, -4], [5, 3], [0, 7], [-7, 5], [7, -6]].forEach(([x, z]) => blok(x, z, 3, 0.8, 3, '#115e59'));
            const zee = deco(new THREE.Mesh(new THREE.PlaneGeometry(half * 2, half * 2, 24, 24), new THREE.MeshBasicMaterial({ color: '#2dd4bf', transparent: true, opacity: 0.16, wireframe: true })), (m, t) => {
                const pos = m.geometry.attributes.position;
                for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 0.4 + t * 2) * 0.25 + Math.cos(pos.getY(i) * 0.3 + t) * 0.2);
                pos.needsUpdate = true;
            });
            zee.rotation.x = -Math.PI / 2; zee.position.y = 0.15;
        }
    };
}
setInterval(() => { const t = performance.now() / 1000; c2Deco.forEach(d => d.beweeg && d.beweeg(d.mesh, t)); }, 50);

// ---------------------------------------------------------------------
// 🎨 EVENT-SKINS (kleuren, alleen van de finale-events van Chapter 2)
// ---------------------------------------------------------------------
Object.assign(SPELER_SKINS, {
    glitchcore: { naam: 'Glitch Core', rift: true, metaal: '#052e16', donker: '#020617', accent: '#22c55e', accent2: '#e879f9', kleur: '#15803d', fel: '#86efac' },
    crashout:   { naam: 'Crash Out',   rift: true, metaal: '#2e1065', donker: '#0c0a1d', accent: '#e879f9', accent2: '#22d3ee', kleur: '#a21caf', fel: '#f5d0fe' },
    codewave:   { naam: 'Code Wave',   rift: true, metaal: '#134e4a', donker: '#042f2e', accent: '#2dd4bf', accent2: '#22c55e', kleur: '#0f766e', fel: '#99f6e4' },
    rebooted:   { naam: 'Rebooted',    rift: true, metaal: '#fef9c3', donker: '#14532d', accent: '#facc15', accent2: '#22c55e', kleur: '#ca8a04', fel: '#fef08a' }
});

// ---------------------------------------------------------------------
// 🤖 DE 8 BATTLE PASS-SKINS (echte robots). Ze worden gebouwd met een "recept" (c2Robot):
// benen + lijf + hoofd + vizier in eigen kleuren, en daarna eigen extra's (zoals een surfplank of een kroon).
// ---------------------------------------------------------------------
Object.assign(VORM_SKINS, {
    neoKnight:   { naam: 'Neo Knight',      seizoenPas: '2027-04', uitleg: 'A castle knight with neon armor. C2 S1 PASS' },
    glitchScout: { naam: 'Glitch Scout',    seizoenPas: '2027-04', uitleg: 'A scout made of flickering pixels. C2 S1 PASS' },
    pixelBob:    { naam: 'Pixel Bob',       seizoenPas: '2027-05', uitleg: 'Bob... but 8-bit! C2 S2 PASS' },
    hacker:      { naam: 'Hacker',          seizoenPas: '2027-05', uitleg: 'Hoodie, headset and floating code. C2 S2 PASS' },
    surfBot:     { naam: 'Surf Bot',        seizoenPas: '2027-06', uitleg: 'Always with a code surfboard. C2 S3 PASS' },
    deepSea:     { naam: 'Deep Sea Glitch', seizoenPas: '2027-06', uitleg: 'A glowing deep-sea robot with a lantern. C2 S3 PASS' },
    rebootBob:   { naam: 'Reboot Bob',      seizoenPas: '2027-07', uitleg: 'Bob 2.0: shiny, golden, rebooted. C2 S4 PASS' },
    theGlitch:   { naam: 'The Glitch',      seizoenPas: '2027-07', uitleg: 'Play as the villain of Chapter 2! C2 S4 PASS' }
});
Object.assign(VORM_ICOON, { neoKnight: '🛡️', glitchScout: '👾', pixelBob: '🟩', hacker: '🧑‍💻', surfBot: '🏄', deepSea: '🐙', rebootBob: '🔄', theGlitch: '😈' });
Object.assign(VORM_KOP, { neoKnight: [2.0, 0], glitchScout: [1.92, 0], pixelBob: [2.0, 0], hacker: [1.98, 0], surfBot: [1.95, 0], deepSea: [2.05, 0], rebootBob: [2.0, 0], theGlitch: [2.1, 0] });
function c2Robot(o) {
    const g = new THREE.Group(), benen = [];
    const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.5, roughness: 0.45, ...extra });
    const gloei = c => new THREE.MeshBasicMaterial({ color: c });
    const deel = (geo, m, x, y, z, ouder = g) => { const d = new THREE.Mesh(geo, m); d.position.set(x, y, z); d.castShadow = true; ouder.add(d); return d; };
    const lijf = mat(o.lijf, o.lijfExtra || {}), donker = mat(o.donker || '#111827');
    [-0.16, 0.16].forEach(x => {
        const heup = new THREE.Group(); heup.position.set(x, 0.8, 0); g.add(heup);
        deel(new THREE.BoxGeometry(0.18, 0.75, 0.18), donker, 0, -0.37, 0, heup);
        deel(new THREE.BoxGeometry(0.24, 0.1, 0.36), donker, 0, -0.75, -0.06, heup);
        benen.push({ heup, kant: Math.sign(x) });
    });
    deel(new THREE.BoxGeometry(0.6, 0.66, 0.38), lijf, 0, 1.15, 0);
    [-0.4, 0.4].forEach(x => deel(new THREE.BoxGeometry(0.13, 0.48, 0.13), lijf, x, 1.15, 0));
    const kop = deel(o.kopGeo || new THREE.BoxGeometry(0.46, 0.4, 0.4), mat(o.kop || o.lijf, o.kopExtra || {}), 0, 1.72, 0);
    if (o.vizier) deel(new THREE.BoxGeometry(0.36, 0.07, 0.03), gloei(o.vizier), 0, 1.74, -0.21);
    if (o.extra) o.extra({ g, deel, mat, gloei, kop });
    g.userData.benen = benen; g.userData.onderstel = benen.map(b => b.heup);
    return g;
}
const C2_MODELLEN = {
    neoKnight: k => c2Robot({ lijf: k || '#cbd5e1', lijfExtra: { metalness: 0.9, roughness: 0.25 }, kop: '#94a3b8', vizier: '#22d3ee', extra: ({ deel, mat, gloei }) => {
        deel(new THREE.BoxGeometry(0.62, 0.05, 0.4), gloei('#facc15'), 0, 0.9, 0);
        const pluim = deel(new THREE.ConeGeometry(0.07, 0.45, 8), gloei('#a855f7'), 0, 2.1, 0.05); pluim.rotation.x = 0.4;
        deel(new THREE.BoxGeometry(0.06, 0.6, 0.48), mat('#1e3a8a', { metalness: 0.5 }), -0.48, 1.12, -0.05);
        deel(new THREE.BoxGeometry(0.07, 0.42, 0.06), gloei('#22d3ee'), -0.52, 1.12, -0.05);
        deel(new THREE.BoxGeometry(0.05, 0.85, 0.05), gloei('#facc15'), 0.48, 1.1, -0.15);   // neon zwaard
    } }),
    glitchScout: k => c2Robot({ lijf: k || '#052e16', kop: '#14532d', vizier: '#22c55e', extra: ({ g, deel, gloei }) => {
        for (let i = 0; i < 8; i++) { const p = deel(new THREE.BoxGeometry(0.12, 0.12, 0.12), gloei(i % 2 ? '#22c55e' : '#e879f9'), (Math.random() - 0.5) * 0.9, 0.9 + Math.random() * 1.1, (Math.random() - 0.5) * 0.6); p.userData.pixel = true; }
        g.userData.glitch = true;
    } }),
    pixelBob: k => c2Robot({ lijf: k || '#22c55e', kop: '#22c55e', kopGeo: new THREE.BoxGeometry(0.7, 0.56, 0.56), extra: ({ deel, gloei }) => {
        [[-0.15, 1.78], [0.15, 1.78]].forEach(([x, y]) => deel(new THREE.BoxGeometry(0.12, 0.12, 0.03), gloei('#052e16'), x, y, -0.29));   // vierkante pixel-ogen
        [-0.18, -0.06, 0.06, 0.18].forEach((x, i) => deel(new THREE.BoxGeometry(0.1, 0.06, 0.03), gloei('#052e16'), x, i === 0 || i === 3 ? 1.6 : 1.56, -0.29));   // pixel-lach
        deel(new THREE.BoxGeometry(0.06, 0.25, 0.06), gloei('#facc15'), 0, 2.13, 0); deel(new THREE.BoxGeometry(0.12, 0.12, 0.12), gloei('#facc15'), 0, 2.3, 0);
    } }),
    hacker: k => c2Robot({ lijf: k || '#1f2937', kop: '#111827', vizier: '#22c55e', extra: ({ deel, mat, gloei }) => {
        const kap = deel(new THREE.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), mat('#374151', { side: THREE.DoubleSide, roughness: 0.9 }), 0, 1.78, 0.04);   // hoodie-capuchon
        void kap;
        deel(new THREE.TorusGeometry(0.27, 0.03, 6, 20, Math.PI), mat('#0f172a'), 0, 1.85, 0).rotation.z = 0;   // koptelefoon
        [-0.27, 0.27].forEach(x => deel(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), gloei('#22c55e'), x, 1.72, 0).rotation.z = Math.PI / 2);
        const scherm = deel(new THREE.BoxGeometry(0.5, 0.32, 0.02), gloei('#052e16'), 0, 1.25, -0.45); scherm.rotation.x = -0.4;   // een zwevend scherm
        deel(new THREE.BoxGeometry(0.4, 0.04, 0.025), gloei('#22c55e'), 0, 1.3, -0.46).rotation.x = -0.4;
    } }),
    surfBot: k => c2Robot({ lijf: k || '#0ea5e9', kop: '#e0f2fe', vizier: '#f97316', extra: ({ deel, mat, gloei }) => {
        const plank = deel(new THREE.BoxGeometry(0.32, 1.5, 0.06), mat('#2dd4bf', { metalness: 0.3 }), 0, 1.25, 0.3); plank.rotation.z = 0.25;   // surfplank op de rug
        deel(new THREE.BoxGeometry(0.05, 1.4, 0.065), gloei('#facc15'), 0, 1.25, 0.31).rotation.z = 0.25;
        deel(new THREE.BoxGeometry(0.5, 0.06, 0.5), mat('#facc15'), 0, 1.95, 0);   // pet
        deel(new THREE.BoxGeometry(0.3, 0.04, 0.25), mat('#facc15'), 0, 1.93, -0.3);
    } }),
    deepSea: k => c2Robot({ lijf: k || '#1e1b4b', kop: '#312e81', kopGeo: new THREE.SphereGeometry(0.3, 16, 12), extra: ({ deel, mat, gloei }) => {
        deel(new THREE.SphereGeometry(0.31, 16, 12), new THREE.MeshStandardMaterial({ color: '#99f6e4', transparent: true, opacity: 0.3, roughness: 0.05 }), 0, 1.72, 0);   // duikhelm
        deel(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), mat('#64748b'), 0.1, 2.15, -0.15).rotation.x = -0.6;
        deel(new THREE.SphereGeometry(0.08, 10, 10), gloei('#2dd4bf'), 0.1, 2.36, -0.32);   // lampje zoals een diepzeevis
        [-0.25, 0, 0.25].forEach(x => { const t = deel(new THREE.CylinderGeometry(0.03, 0.015, 0.4, 6), gloei('#e879f9'), x, 0.7, 0.2); t.rotation.x = 0.4; });   // tentakels
    } }),
    rebootBob: k => c2Robot({ lijf: k || '#facc15', lijfExtra: { metalness: 0.95, roughness: 0.15 }, kop: '#fef08a', kopGeo: new THREE.BoxGeometry(0.7, 0.56, 0.56), kopExtra: { metalness: 0.9, roughness: 0.15 }, extra: ({ deel, gloei }) => {
        [-0.15, 0.15].forEach(x => deel(new THREE.SphereGeometry(0.07, 10, 10), gloei('#22d3ee'), x, 1.76, -0.29));
        deel(new THREE.TorusGeometry(0.1, 0.02, 6, 16, Math.PI), gloei('#22d3ee'), 0, 1.6, -0.29).rotation.z = Math.PI;
        const ring = deel(new THREE.TorusGeometry(0.3, 0.03, 8, 30), gloei('#ffffff'), 0, 2.25, 0); ring.rotation.x = Math.PI / 2;   // stralenkrans
        deel(new THREE.BoxGeometry(0.16, 0.16, 0.03), gloei('#22c55e'), 0, 1.15, -0.2);   // ↻ 2.0-knop
    } }),
    theGlitch: k => c2Robot({ lijf: k || '#000000', kop: '#000000', kopGeo: new THREE.BoxGeometry(0.62, 0.5, 0.5), extra: ({ g, deel, gloei }) => {
        [-1, 1].forEach(s => { const oog = deel(new THREE.BoxGeometry(0.18, 0.06, 0.03), gloei('#22c55e'), s * 0.14, 1.76, -0.26); oog.rotation.z = s * 0.35; });
        for (let i = 0; i < 6; i++) deel(new THREE.BoxGeometry(0.06, 0.06, 0.03), gloei(i % 2 ? '#22c55e' : '#e879f9'), -0.15 + i * 0.06, 1.58 + (i % 2) * 0.04, -0.26);
        [-0.3, 0, 0.3].forEach((x, i) => deel(new THREE.ConeGeometry(0.06, 0.3, 4), gloei(i === 1 ? '#e879f9' : '#22c55e'), x, 2.08, 0));   // een kroon van code
        for (let i = 0; i < 10; i++) { const p = deel(new THREE.BoxGeometry(0.1, 0.1, 0.1), gloei('#22c55e'), (Math.random() - 0.5) * 1.1, 0.6 + Math.random() * 1.5, (Math.random() - 0.5) * 0.8); p.userData.pixel = true; }
        g.userData.glitch = true;
    } })
};
{
    const oud = maakVormModel;
    maakVormModel = function (id, kleur) { return C2_MODELLEN[id] ? C2_MODELLEN[id](kleur) : oud(id, kleur); };
}
// 👾 glitch-robots: hun pixeltjes springen af en toe
setInterval(() => {
    Object.values(typeof vormModellen !== 'undefined' ? vormModellen : {}).forEach(m => { if (!m.userData.glitch || !m.visible) return; m.children.forEach(d => { if (d.userData.pixel && Math.random() < 0.2) { d.position.x = (Math.random() - 0.5) * 1.0; d.visible = Math.random() > 0.15; } }); });
}, 120);

// ---------------------------------------------------------------------
// 🎮 SEIZOENS-GAMEPLAY VAN CHAPTER 2 (in hetzelfde seizoensblok als The Rift)
// ---------------------------------------------------------------------
const c2Logs = (naam, regels) => regels.map((r, i) => `${naam} ${i + 1} • ${r}`);
Object.assign(SEIZOEN_SPEL, {
    '2027-04': { naam: 'NEO KINGDOM', icoon: '🏰', munt: '🧱', muntNaam: 'Neo Bricks', perTier: 15, mechaniek: 'torens', logNaam: 'NEO LOGS',
        uitleg: 'Press K (or 🗼 on your phone) to build a MINI TOWER that shoots robots! Every robot your towers destroy = 🧱.',
        tiers: [{ bolts: 150 }, { bolts: 200 }, { emote: 6 }, { bolts: 250 }, { wapen: 'goud' }, { bolts: 300 }, { emote: 8 }, { bolts: 400 }, { bolts: 500 }, { speler: 'glitchcore' }],
        logs: c2Logs('NEO LOG', ['Bob: "Wait... is that a CASTLE next to the Arena?"', 'The two worlds really merged. Blobs and robots wave at each other.', 'Bob learned how to build mini towers from the Kingdom!', 'Some towers flicker green for a second. Weird.', 'A blob says: "My code feels... strange."', 'Green pixels appear in the sky above Neo Kingdom.', 'Rift Hunter: "I have seen this before. It is CODE. Evil Bob\'s code."', 'The pixels form a face. It smiles.', 'Bob: "The pieces of Evil Bob are waking up..."', 'h-h-hello... w-world... 👾 THE GLITCH AWAKENS']),
        roadmap: [{ datum: '2027-04-01', tekst: '🏰 NEO KINGDOM: the new merged map + mini towers (K)' }, { datum: '2027-04-12', tekst: '🗼 Towers shoot faster' }, { datum: '2027-04-20', tekst: '🗼🗼 Build 3 towers at once' }, { datum: '2027-04-30', tekst: '🎬 SEASON FINALE: THE GLITCH AWAKENS' }] },
    '2027-05': { naam: 'GLITCH CITY', icoon: '👾', munt: '🟩', muntNaam: 'Glitch Bits', perTier: 15, mechaniek: 'glitch', logNaam: 'GLITCH LOGS',
        uitleg: 'Glitch zones appear in your matches: stand in one to DEBUG it (it teleports you!).',
        tiers: [{ bolts: 150 }, { bolts: 200 }, { emote: 7 }, { bolts: 250 }, { wapen: 'galaxy' }, { bolts: 300 }, { emote: 10 }, { bolts: 400 }, { bolts: 500 }, { speler: 'crashout' }],
        logs: c2Logs('GLITCH LOG', ['The Glitch has a city now. Everything in it flickers.', 'Gravity flipped for 3 seconds. Bob is still dizzy.', 'Robots teleport around like broken videos.', 'Rift Hunter found a glitch zone and DEBUGGED it!', 'Every debugged zone makes the city a bit more stable.', 'The Glitch: "STOP FIXING MY CITY!"', 'Bob builds a RESTART BUTTON. A very big one.', 'The city memory is almost full...', 'The Glitch prepares a SYSTEM CRASH.', '💥 BLUE SCREEN OF DOOM incoming! 🎬 SYSTEM CRASH']),
        roadmap: [{ datum: '2027-05-01', tekst: '👾 GLITCH CITY map + glitch zones' }, { datum: '2027-05-12', tekst: '💥 BIG glitch zones: double bits' }, { datum: '2027-05-20', tekst: '👾👾 2 glitch zones at once' }, { datum: '2027-05-31', tekst: '🎬 SEASON FINALE: SYSTEM CRASH' }] },
    '2027-06': { naam: 'OCEAN OF CODE', icoon: '🌊', munt: '🐚', muntNaam: 'Code Shells', perTier: 15, mechaniek: 'surf', logNaam: 'OCEAN LOGS',
        uitleg: 'Code surfboards 🏄 appear in your matches: grab one for SUPER SPEED and a 🐚!',
        tiers: [{ bolts: 150 }, { bolts: 200 }, { emote: 9 }, { bolts: 250 }, { wapen: 'ijs' }, { bolts: 300 }, { emote: 11 }, { bolts: 400 }, { bolts: 500 }, { speler: 'codewave' }],
        logs: c2Logs('OCEAN LOG', ['The Glitch jumped into the sea. The water turned green.', 'Bob found a surfboard made of code. It is FAST.', 'Glitched fish swim in circles. Literally.', 'Rift Hunter: "Something big is growing under the water."', 'A crystal rises from the waves for a second, then sinks again.', 'The waves are getting bigger every day.', 'Surf Bot joins the team!', 'The Glitch is building ONE giant wave.', 'Bob: "We need everybody on a board."', '🌊 SURF\'S UP! 🎬 THE CODE WAVE']),
        roadmap: [{ datum: '2027-06-01', tekst: '🌊 OCEAN OF CODE map + code surfboards' }, { datum: '2027-06-12', tekst: '🏄 Surfboards last longer' }, { datum: '2027-06-20', tekst: '🏄🏄 More boards at once' }, { datum: '2027-06-30', tekst: '🎬 SEASON FINALE: THE CODE WAVE' }] },
    '2027-07': { naam: 'THE REBOOT', icoon: '🔄', munt: '⭐', muntNaam: 'Team Stars', perTier: 25, mechaniek: 'team', logNaam: 'REBOOT LOGS',
        uitleg: 'Choose TEAM BOB or TEAM GLITCH below! Every robot you destroy = a ⭐ for your team.',
        tiers: [{ bolts: 200 }, { bolts: 250 }, { emote: 4 }, { bolts: 300 }, { wapen: 'regenboog' }, { bolts: 400 }, { emote: 13 }, { bolts: 500 }, { bolts: 600 }, { speler: 'rebooted' }],
        logs: c2Logs('REBOOT LOG', ['Bob: "There is only one way left: a REBOOT of both worlds."', 'The Glitch: "Then I will BE the new system!"', 'Everybody has to choose: Team Bob or Team Glitch.', 'Team Glitch players get green eyes. Team Bob players get a smile.', 'Even Rift Hunter does not know which side wins.', 'The reboot button is ready. It is the size of a castle.', 'The Glitch grows bigger with every ⭐ for Team Glitch.', 'Bob gets stronger with every ⭐ for Team Bob.', 'The countdown has started...', '🔄 3... 2... 1... 🎬 THE REBOOT']),
        roadmap: [{ datum: '2027-07-01', tekst: '🔄 Choose your team: Bob or Glitch' }, { datum: '2027-07-12', tekst: '⭐ Double team stars on weekends' }, { datum: '2027-07-20', tekst: '👑 Team leaderboard' }, { datum: '2027-07-31', tekst: '🎬 CHAPTER FINALE: THE REBOOT' }] }
});

const mechaniekNu = () => { const s = seizoenSpel(); return s && s.mechaniek; };
const kanSeizoensSpel = () => gestart && spelBezig && !dood && !gewonnen && !versus && !coop && !['training', 'arcade', 'admin'].includes(modus) && !(typeof huidigeShow !== 'undefined' && huidigeShow && huidigeShow.running);

// 🗼 S1: MINI-TORENS (toets K, of de 🗼-knop op je telefoon)
let miniTorens = [], torenEnergie = 2, torenOplaad = 0;
function bouwMiniToren() {
    if (mechaniekNu() !== 'torens' || !kanSeizoensSpel()) return;
    const max = roadmapAan(2) ? 3 : 2;
    if (torenEnergie < 1) { toonPopup('🗼 No tower energy yet... (it recharges)', '#94a3b8'); return; }
    if (miniTorens.length >= max) { const oud = miniTorens.shift(); scene.remove(oud.g); }
    torenEnergie--;
    const voor = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); voor.y = 0; voor.normalize();
    const g = new THREE.Group(); g.position.set(camera.position.x + voor.x * 2.5, 0, camera.position.z + voor.z * 2.5);
    const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.4, 10), new THREE.MeshStandardMaterial({ color: '#57534e' })); voet.position.y = 0.7; g.add(voet);
    const kop = new THREE.Group(); kop.position.y = 1.55; g.add(kop);
    kop.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.5), new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.6 })));
    const loop = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8), new THREE.MeshBasicMaterial({ color: '#22d3ee' })); loop.rotation.x = Math.PI / 2; loop.position.z = -0.4; kop.add(loop);
    scene.add(g);
    miniTorens.push({ g, kop, tijd: 30, schiet: 0 });
    vonken(g.position.clone().add(new THREE.Vector3(0, 1, 0)), '#facc15', 16, 5);
    geluid('raak');
    toonPopup(`🗼 MINI TOWER BUILT! (${torenEnergie} energy left)`, '#facc15');
}
addEventListener('keydown', e => { if (e.code === 'KeyK' && !e.repeat) bouwMiniToren(); });
function updateMiniTorens(dt) {
    if (mechaniekNu() !== 'torens' || !kanSeizoensSpel()) { if (!gestart && miniTorens.length) { miniTorens.forEach(t => scene.remove(t.g)); miniTorens = []; } return; }
    torenOplaad += dt;
    if (torenOplaad > 20 && torenEnergie < 2) { torenOplaad = 0; torenEnergie++; toonPopup('🗼 +1 tower energy (press K)', '#facc15'); }
    miniTorens.slice().forEach(t => {
        t.tijd -= dt; t.schiet -= dt;
        if (t.tijd <= 0) { scene.remove(t.g); miniTorens = miniTorens.filter(x => x !== t); return; }
        const doel = vijanden.filter(r => r.position.distanceTo(t.g.position) < 13).sort((a, b) => a.position.distanceTo(t.g.position) - b.position.distanceTo(t.g.position))[0];
        if (!doel) return;
        t.kop.rotation.y = Math.atan2(-(doel.position.x - t.g.position.x), -(doel.position.z - t.g.position.z));
        if (t.schiet <= 0) {
            t.schiet = roadmapAan(1) ? 0.55 : 0.8;
            const van = t.g.position.clone().add(new THREE.Vector3(0, 1.6, 0)), naar = doel.position.clone().add(new THREE.Vector3(0, 1, 0));
            laserStraal(van, naar, '#facc15', 0.06, 0.12);
            doel.userData.doorToren = true;
            raakRobot(doel, 0.7);
        }
    });
}
// 🧱 kills van je torens (en ⭐ in seizoen 4) tellen mee
if (typeof statsKill === 'function') {
    const oud = statsKill;
    statsKill = function (robot) {
        oud(robot);
        const m = mechaniekNu();
        if (m === 'torens' && robot && robot.userData.doorToren) seizoenScherven(1);
        if (m === 'team' && opslag.seizoenSpel.kant && kanSeizoensSpel()) seizoenScherven(1);
    };
}

// 🏄 S3: CODE-SURFBOARDS (oppakken = supersnel)
let surfPlanken = [], surfTimer = 15;
function updateSurf(dt) {
    if (mechaniekNu() !== 'surf' || !kanSeizoensSpel()) { if (!gestart && surfPlanken.length) { surfPlanken.forEach(p => scene.remove(p)); surfPlanken = []; } return; }
    surfTimer -= dt;
    const max = roadmapAan(2) ? 4 : 2;
    if (surfTimer <= 0 && surfPlanken.length < max) {
        surfTimer = 20;
        const p = new THREE.Group();
        p.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 1.6), new THREE.MeshStandardMaterial({ color: '#2dd4bf', emissive: '#0f766e', emissiveIntensity: 0.6 })));
        p.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.5), new THREE.MeshBasicMaterial({ color: '#facc15' })));
        p.position.set((Math.random() - 0.5) * half * 1.5, 1, (Math.random() - 0.5) * half * 1.5);
        scene.add(p); surfPlanken.push(p);
        toonPopup('🏄 A CODE SURFBOARD APPEARED!', '#2dd4bf');
    }
    surfPlanken.slice().forEach(p => {
        p.rotation.y += dt * 2; p.position.y = 1 + Math.sin(performance.now() / 300) * 0.15;
        if (Math.hypot(camera.position.x - p.position.x, camera.position.z - p.position.z) < 1.5) {
            scene.remove(p); surfPlanken = surfPlanken.filter(x => x !== p);
            buffs.snel = roadmapAan(1) ? 15 : 10;
            vonken(p.position.clone(), '#2dd4bf', 24, 7); geluid('powerup');
            toonPopup('🏄 CODE SURF! SUPER SPEED! +2 🐚', '#2dd4bf');
            seizoenScherven(2);
        }
    });
}
// alles elke frame (achter de rifts van seizoen.js aan)
{
    const oud = updateGeheimen;
    updateGeheimen = function (dt) { oud(dt); updateMiniTorens(dt); updateSurf(dt); };
}
// 📱 telefoon: een 🗼-knop
(() => {
    const ui = document.getElementById('touchUI'); if (!ui) return;
    const k = document.createElement('div'); k.className = 'tKnop'; k.id = 'tToren'; k.textContent = '🗼';
    k.style.cssText = 'left:calc(50% - 82px);top:64px;width:44px;height:44px;font-size:20px;border-color:#facc15;display:none';
    ui.appendChild(k);
    k.addEventListener('touchstart', e => { e.preventDefault(); bouwMiniToren(); });
    setInterval(() => { k.style.display = mechaniekNu() === 'torens' ? 'flex' : 'none'; }, 1000);
})();

// 🔄 S4: TEAM BOB of TEAM GLITCH kiezen (in de seizoens-tab)
{
    const oud = tekenSeizoen;
    tekenSeizoen = function () {
        oud();
        if (mechaniekNu() !== 'team') return;
        const vak = document.getElementById('tab-seizoen'), kant = opslag.seizoenSpel.kant;
        const blok = document.createElement('div'); blok.className = 'seizoenBlok'; blok.style.cssText = 'max-width:720px;margin:8px auto;text-align:center';
        blok.innerHTML = `<div class="seizoenKop">🔄 CHOOSE YOUR TEAM ${kant ? `• YOU ARE TEAM ${kant === 'bob' ? '🤖 BOB' : '👾 GLITCH'}` : ''}</div>
            <button class="menuKnop" data-team="bob" style="border-color:#22d3ee;${kant === 'bob' ? 'background:#164e63' : ''}">🤖 TEAM BOB</button>
            <button class="menuKnop" data-team="glitch" style="border-color:#22c55e;${kant === 'glitch' ? 'background:#14532d' : ''}">👾 TEAM GLITCH</button>`;
        const terug = vak.querySelector('[data-seizoenterug]'); vak.insertBefore(blok, terug.previousElementSibling || terug);
        blok.querySelectorAll('[data-team]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); opslag.seizoenSpel.kant = b.dataset.team; bewaar(); geluid('powerup'); toonBanner(b.dataset.team === 'bob' ? '🤖 TEAM BOB!' : '👾 TEAM GLITCH!', 'EVERY ROBOT YOU DESTROY = A ⭐ FOR YOUR TEAM'); tekenSeizoen(); }));
    };
}

// 💻 met de dev code krijg je voor het testen ook alle pass-skins (ook die van Chapter 2)
if (typeof devAlles === 'function') {
    const oud = devAlles;
    devAlles = function () { oud(); Object.entries(VORM_SKINS).forEach(([id, k]) => { if (k.seizoenPas && !opslag.vormSkins.includes(id)) opslag.vormSkins.push(id); }); bewaar(); };
    if (opslag.dev) setTimeout(devAlles, 1800);
}

// de knop bovenin opnieuw een naam geven (nu ook de seizoenen van Chapter 2 bestaan)
(() => { const s = SEIZOEN_SPEL[seizoenNuId()], k = document.querySelector('[data-lobbynav="seizoen"]'); if (k && s) k.innerHTML = `<span>${s.icoon}</span>${s.naam}`; })();

// ---------------------------------------------------------------------
// ❄️👽👑 CHAPTER 1 SEIZOEN 2-4 krijgen ook gameplay (met de rifts, maar in hun eigen thema)
// ---------------------------------------------------------------------
const c1Seizoen = (naam, icoon, munt, muntNaam, logNaam, logs, finale, eindSkin) => ({ naam, icoon, munt, muntNaam, perTier: 15, mechaniek: 'rift', logNaam,
    uitleg: 'Rifts still open in your matches: stand in them to close them!',
    tiers: [{ bolts: 150 }, { bolts: 200 }, { emote: 7 }, { bolts: 250 }, { wapen: 'ijs' }, { bolts: 300 }, { emote: 9 }, { bolts: 400 }, { bolts: 500 }, { speler: eindSkin }],
    logs: c2Logs(logNaam.replace(' LOGS', ' LOG'), logs), roadmap: [{ datum: '0000-00-00', tekst: '🌀 Rifts in every match' }, { datum: '9999-12-31', tekst: `🎬 SEASON FINALE: ${finale}` }] });
Object.assign(SEIZOEN_SPEL, {
    '2027-01': c1Seizoen('THE FROZEN CORE', '❄️', '❄️', 'Frost Shards', 'FROST LOGS', ['It is snowing in the Arena. That never happens.', 'The rifts are covered in ice now.', 'Rift Hunter: "Something cold is hiding behind the cracks."', 'The Kingdom\'s river froze solid.', 'A giant crystal was seen in the clouds.', 'Bob: "I think somebody is INSIDE it..."', 'The robots from the rifts have frozen armor.', 'The temperature drops every day.', 'Evil Bob\'s laugh echoes in the snowstorm.', 'The core is ready to wake up. 🎬 THE FROZEN CORE'], 'THE FROZEN CORE', 'frostcore'),
    '2027-02': c1Seizoen('THE MOTHERSHIP', '👽', '🛸', 'Alien Tech', 'SIGNAL LOGS', ['Beep... boop... a signal from space.', 'Strange lights fly over the Arena at night.', 'The rifts now open from ABOVE.', 'Rift Hunter found alien metal in a rift.', 'The signal gets louder every day.', 'Bob decoded one word: "BEAM."', 'Robots disappear in green light.', 'Something HUGE blocks out the stars.', 'Evil Bob: "SURPRISE!"', 'The Mothership arrives. 🎬 THE MOTHERSHIP'], 'THE MOTHERSHIP', 'mothership'),
    '2027-03': c1Seizoen('THE FINAL BATTLE', '👑', '👑', 'Crown Shards', 'FINAL LOGS', ['The Rift, the Core and the Mothership... all at once?!', 'Both worlds are shaking.', 'Every player from both worlds is getting ready.', 'Rift Hunter: "This is the last fight."', 'Bob calls every friend he ever made.', 'Evil Bob is growing... bigger and bigger.', 'He made himself a crown.', 'The sky is red, gold and purple at the same time.', 'Bob: "Whatever happens: thank you, friend."', 'This is it. 🎬 THE FINAL BATTLE'], 'THE FINAL BATTLE', 'legend')
});

// ---------------------------------------------------------------------
// 💻 SETTINGS (alleen met de dev code): kies welk seizoen je speelt
// ---------------------------------------------------------------------
(() => {
    const inst = document.querySelector('#tab-settings .instellingen');
    if (!inst || !opslag.dev) return;
    const nu = livePreview();
    const rij = document.createElement('div'); rij.className = 'instRij';
    rij.innerHTML = `<b>📅 SEASON (DEV)</b><span style="display:flex;flex-wrap:wrap;gap:3px">${['', ...Object.keys(LIVE_SEASONS)].map(id => {
        const s = LIVE_SEASONS[id], aan = (id || '') === (nu || '');
        return `<button class="menuKnop" data-devseizoen="${id}" style="padding:4px 8px;font-size:11px;${aan ? 'border-color:#4ade80;color:#4ade80' : ''}" title="${s ? s.name : 'the real season of today'}">${s ? `C${s.chapter} S${s.season}` : 'NOW'}</button>`;
    }).join('')}</span><span style="font-size:12px;color:#94a3b8">${nu && LIVE_SEASONS[nu] ? `Playing: ${LIVE_SEASONS[nu].name}` : 'Playing: the real season'}</span>`;
    inst.appendChild(rij);
    rij.querySelectorAll('[data-devseizoen]').forEach(b => b.addEventListener('click', e => {
        e.stopPropagation();
        try { if (b.dataset.devseizoen) localStorage.setItem('robotarena_preview', b.dataset.devseizoen); else localStorage.removeItem('robotarena_preview'); } catch (er) { /* */ }
        toonPopup(`📅 Switching to ${b.dataset.devseizoen ? LIVE_SEASONS[b.dataset.devseizoen].name : 'the real season'}...`, '#4ade80');
        setTimeout(() => location.reload(), 700);
    }));
})();
// (en nog een keer de naam van de knop, nu echt ALLE seizoenen geladen zijn)
(() => { const s = SEIZOEN_SPEL[seizoenNuId()], k = document.querySelector('[data-lobbynav="seizoen"]'); if (k && s) k.innerHTML = `<span>${s.icoon}</span>${s.naam}`; })();
