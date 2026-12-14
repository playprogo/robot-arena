'use strict';
// =====================================================================
// 🤖 CHAPTER 5: "BOB VERSION 0.1" (april t/m juli 2028) — alles in EARLY ACCESS
//   Het verhaal: op de allereerste computer van M&M Studios woont BOB v0.1, de allereerste pixelversie van Bob.
//   In het donker groeide BUG ZERO: de eerste fout ooit, die nooit iemand heeft gerepareerd. Hij maakt alles 8-bit.
//   Plot twist: de maker van Bob is... M&M Studios (en iedereen die meespeelt). Einde: Bug Zero wordt GEFIXT, niet vernietigd.
//   🗺️ map PIXEL WORLD • 🎟️ 8 pass-skins • 🎮 S1 BITS • S2 8-BIT MODE • S3 BOUWEN (K) • S4 PIXEL BLAST (L)
// =====================================================================

// 🗺️ DE MAP: PIXEL WORLD (alles is van blokjes: pixelbomen, een reuzen-"0.1" en zwevende pixels)
ARENAS.pixel = { naam: 'PIXEL WORLD', icoon: '👾', tip: 'Everything is made of pixels: the very first M&M computer (Chapter 5)', lucht: '#0b0420', mist: '#1a0b3a', mistDik: 0.02, vloer: '#14082e', raster: '#22c55e', muur: '#2e1065', licht: '#d8b4fe', stof: '#22c55e', val: 'geen', pixelWereld: true, verborgen: !vroegAan };
let c5Deco = [];
{
    const oud = arenaExtra;
    arenaExtra = function (id) {
        oud(id);
        c5Deco.forEach(d => scene.remove(d.mesh)); c5Deco = [];
        const a = ARENAS[id];
        if (!a || !a.pixelWereld) return;
        const blok = (x, z, w, h, d, kleur) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: kleur, roughness: 0.8, flatShading: true })); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; m.userData = { vast: true, hp: 9999 }; scene.add(m); kisten.push(m); extraKisten.push(m); return m; };
        const deco = (mesh, beweeg) => { scene.add(mesh); c5Deco.push({ mesh, beweeg }); return mesh; };
        const H = half * 0.62;
        [[-H, -H], [H, -H], [-H, H], [H, H], [0, -H], [0, H]].forEach(([x, z], i) => {   // 🌳 pixelbomen (een stam + een blokkenkruin)
            blok(x, z, 0.9, 2.4, 0.9, '#7c2d12');
            const kruin = deco(new THREE.Group());
            [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].forEach(([dx, dy, dz]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: ['#16a34a', '#22c55e', '#15803d'][(dx + dz + i + 3) % 3], flatShading: true })); c.position.set(x + dx, 3 + dy, z + dz); kruin.add(c); });
        });
        const tekst = deco(new THREE.Group(), (m, t) => { m.position.y = 8 + Math.sin(t) * 0.3; m.rotation.y = Math.sin(t * 0.4) * 0.4; });   // 🔢 een reuzen "0.1" van pixels
        const PIX = { '0': ['111', '101', '101', '101', '111'], '.': ['000', '000', '000', '000', '010'], '1': ['010', '110', '010', '010', '111'] };
        ['0', '.', '1'].forEach((teken, n) => PIX[teken].forEach((rij, r) => [...rij].forEach((b, k) => { if (b !== '1') return; const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshBasicMaterial({ color: '#22c55e' })); p.position.set((n * 4 + k - 5) * 0.6, (4 - r) * 0.6, 0); tekst.add(p); })));
        for (let i = 0; i < 24; i++) {   // ✨ zwevende pixels
            const p = deco(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), new THREE.MeshBasicMaterial({ color: ['#22c55e', '#f472b6', '#22d3ee', '#facc15'][i % 4] })), (m, t) => { m.position.y = 1.5 + ((t * 0.6 + i * 0.37) % 6); m.rotation.y = t + i; });
            p.position.set((Math.random() - 0.5) * half * 1.6, 2, (Math.random() - 0.5) * half * 1.6);
        }
    };
}
setInterval(() => { const t = performance.now() / 1000; c5Deco.forEach(d => d.beweeg && d.beweeg(d.mesh, t)); }, 50);

// 🎨 EVENT-SKINS (kleuren: die krijg je bij de live shows)
Object.assign(SPELER_SKINS, {
    helloworld: { naam: 'Hello World', rift: true, metaal: '#052e16', donker: '#000000', accent: '#22c55e', accent2: '#f8fafc', kleur: '#15803d', fel: '#bbf7d0' },
    pixel8:     { naam: '8-Bit',       rift: true, metaal: '#4a044e', donker: '#0b0420', accent: '#f472b6', accent2: '#22d3ee', kleur: '#a21caf', fel: '#fbcfe8' },
    creator:    { naam: 'Creator',     rift: true, metaal: '#1e3a8a', donker: '#0b1120', accent: '#facc15', accent2: '#f8fafc', kleur: '#2563eb', fel: '#fef08a' },
    bob50:      { naam: 'Bob 5.0',     rift: true, metaal: '#f8fafc', donker: '#14532d', accent: '#22c55e', accent2: '#facc15', kleur: '#22c55e', fel: '#dcfce7' }
});

// 🤖 DE 8 PASS-SKINS (met hetzelfde recept c2Robot)
Object.assign(VORM_SKINS, {
    bobV01:       { naam: 'Bob v0.1',      seizoenPas: '2028-04', uitleg: 'The very first Bob: tiny, blocky and green. C5 S1 PASS' },
    helloWorld:   { naam: 'Hello World',   seizoenPas: '2028-04', uitleg: 'A robot with an old green terminal as head. C5 S1 PASS' },
    pixelKnight:  { naam: 'Pixel Knight',  seizoenPas: '2028-05', uitleg: 'A knight straight out of an 8-bit game. C5 S2 PASS' },
    eightBitBot:  { naam: '8-Bit Bot',     seizoenPas: '2028-05', uitleg: 'Made of floating pixels. C5 S2 PASS' },
    creatorBot:   { naam: 'Creator Bot',   seizoenPas: '2028-06', uitleg: 'Gold, with a giant pencil: it MAKES robots. C5 S3 PASS' },
    blueprint:    { naam: 'Blueprint',     seizoenPas: '2028-06', uitleg: 'A walking drawing of the very first Bob. C5 S3 PASS' },
    bob50:        { naam: 'Bob 5.0',       seizoenPas: '2028-07', uitleg: 'Bob Prime + Bob v0.1 = BOB 5.0! C5 S4 PASS' },
    fixedBug:     { naam: 'Fixed Bug',     seizoenPas: '2028-07', uitleg: 'Bug Zero after the big fix: small and friendly 🐞 C5 S4 PASS' }
});
Object.assign(VORM_ICOON, { bobV01: '🤖', helloWorld: '📟', pixelKnight: '🗡️', eightBitBot: '👾', creatorBot: '✏️', blueprint: '📐', bob50: '💚', fixedBug: '🐞' });
Object.assign(VORM_KOP, { bobV01: [1.9, 0], helloWorld: [2.0, 0], pixelKnight: [2.05, 0], eightBitBot: [2.0, 0], creatorBot: [2.05, 0], blueprint: [2.0, 0], bob50: [2.1, 0], fixedBug: [1.95, 0] });
Object.assign(C2_MODELLEN, {
    bobV01: k => c2Robot({ lijf: k || '#22c55e', kop: '#15803d', kopGeo: new THREE.BoxGeometry(0.6, 0.5, 0.5), extra: ({ deel, gloei }) => { [-0.13, 0.13].forEach(x => deel(new THREE.BoxGeometry(0.1, 0.1, 0.03), gloei('#000'), x, 1.76, -0.26)); deel(new THREE.BoxGeometry(0.22, 0.05, 0.03), gloei('#000'), 0, 1.62, -0.26); deel(new THREE.BoxGeometry(0.06, 0.25, 0.06), gloei('#22c55e'), 0, 2.15, 0); } }),
    helloWorld: k => c2Robot({ lijf: k || '#1f2937', kop: '#000000', kopGeo: new THREE.BoxGeometry(0.75, 0.55, 0.5), extra: ({ g, deel, gloei }) => { deel(new THREE.BoxGeometry(0.6, 0.38, 0.02), gloei('#052e16'), 0, 1.74, -0.26); const regels = []; for (let i = 0; i < 3; i++) regels.push(deel(new THREE.BoxGeometry(0.2 + i * 0.1, 0.05, 0.02), gloei('#22c55e'), -0.12 + i * 0.03, 1.84 - i * 0.1, -0.28)); g.userData.regels = regels; } }),
    pixelKnight: k => c2Robot({ lijf: k || '#64748b', kop: '#475569', vizier: '#f472b6', kopGeo: new THREE.BoxGeometry(0.6, 0.6, 0.6), extra: ({ deel, gloei }) => { deel(new THREE.BoxGeometry(0.12, 0.3, 0.12), gloei('#f472b6'), 0, 2.15, 0); deel(new THREE.BoxGeometry(0.08, 0.9, 0.08), gloei('#22d3ee'), 0.5, 1.2, -0.3); deel(new THREE.BoxGeometry(0.3, 0.08, 0.08), gloei('#facc15'), 0.5, 0.85, -0.3); } }),
    eightBitBot: k => c2Robot({ lijf: k || '#a21caf', kop: '#4a044e', vizier: '#22d3ee', extra: ({ g, deel, gloei }) => { const p = []; for (let i = 0; i < 10; i++) { const d = deel(new THREE.BoxGeometry(0.12, 0.12, 0.12), gloei(['#f472b6', '#22d3ee', '#facc15', '#22c55e'][i % 4]), (Math.random() - 0.5) * 0.9, 0.8 + Math.random() * 1.3, (Math.random() - 0.5) * 0.6); d.userData.basisY = d.position.y; p.push(d); } g.userData.pixels = p; } }),
    creatorBot: k => c2Robot({ lijf: k || '#ca8a04', kop: '#a16207', vizier: '#3b82f6', lijfExtra: { metalness: 0.7 }, extra: ({ deel, gloei }) => { const pot = deel(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), gloei('#facc15'), 0.5, 1.3, -0.2); pot.rotation.z = 0.4; deel(new THREE.ConeGeometry(0.05, 0.15, 8), gloei('#f8fafc'), 0.7, 0.85, -0.2).rotation.z = Math.PI + 0.4; } }),
    blueprint: k => c2Robot({ lijf: k || '#1d4ed8', kop: '#1e40af', vizier: '#f8fafc', extra: ({ deel, gloei }) => { [0.9, 1.15, 1.4].forEach(y => deel(new THREE.BoxGeometry(0.64, 0.02, 0.42), gloei('#bfdbfe'), 0, y, 0)); [-0.2, 0, 0.2].forEach(x => deel(new THREE.BoxGeometry(0.02, 0.7, 0.42), gloei('#bfdbfe'), x, 1.15, 0)); } }),
    bob50: k => c2Robot({ lijf: k || '#f8fafc', kop: '#22c55e', kopGeo: new THREE.BoxGeometry(0.7, 0.56, 0.56), extra: ({ deel, gloei }) => { [-0.15, 0.15].forEach(x => deel(new THREE.BoxGeometry(0.12, 0.12, 0.03), gloei('#facc15'), x, 1.76, -0.29)); deel(new THREE.BoxGeometry(0.3, 0.16, 0.03), gloei('#22c55e'), 0, 1.2, -0.21); deel(new THREE.TorusGeometry(0.32, 0.03, 8, 30), gloei('#22c55e'), 0, 2.25, 0).rotation.x = Math.PI / 2; deel(new THREE.BoxGeometry(0.2, 0.2, 0.2), gloei('#22c55e'), -0.45, 2.0, 0); } }),
    fixedBug: k => c2Robot({ lijf: k || '#dc2626', kop: '#111827', kopGeo: new THREE.SphereGeometry(0.28, 14, 10), extra: ({ deel, gloei }) => { for (let i = 0; i < 4; i++) deel(new THREE.SphereGeometry(0.07, 8, 8), gloei('#111827'), (i % 2 ? 0.15 : -0.15), 1.05 + Math.floor(i / 2) * 0.25, -0.21); [-0.1, 0.1].forEach(x => { deel(new THREE.SphereGeometry(0.06, 8, 8), gloei('#f8fafc'), x, 1.76, -0.24); deel(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6), gloei('#111827'), x * 1.5, 2.1, -0.1).rotation.z = x * 3; }); } })
});
Object.assign(SKIN_STIJL, {
    bobV01: ['#22c55e', '#15803d', '#bbf7d0'], helloWorld: ['#22c55e', '#000000', '#bbf7d0'], pixelKnight: ['#f472b6', '#22d3ee', '#fbcfe8'], eightBitBot: ['#f472b6', '#22d3ee', '#facc15'],
    creatorBot: ['#facc15', '#3b82f6', '#fef08a'], blueprint: ['#3b82f6', '#bfdbfe', '#ffffff'], bob50: ['#22c55e', '#facc15', '#ffffff'], fixedBug: ['#dc2626', '#111827', '#fecaca']
});
Object.assign(SKIN_EXTRA, {
    helloWorld(m) { anim(m, t => { (m.userData.regels || []).forEach((r, i) => { r.visible = Math.sin(t * 3 + i * 1.7) > -0.5; }); }); },
    eightBitBot(m) { anim(m, t => { (m.userData.pixels || []).forEach((p, i) => { p.position.y = p.userData.basisY + Math.sin(t * 2 + i) * 0.08; }); }); },
    bob50(m) { skinBanen(m, () => new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), sGloei(['#22c55e', '#facc15', '#22d3ee', '#f472b6'][Math.floor(Math.random() * 4)])), 8, 0.7, 1.3, 1.6); skinCape(m, '#22c55e', 1.5, 1.0, 0.55); },
    fixedBug(m) { skinBanen(m, () => skinSprite('🐞', '#fecaca', 0.2), 3, 0.7, 1.5, 1); }
});

// ---------------------------------------------------------------------
// 🎮 SEIZOENS-GAMEPLAY VAN CHAPTER 5
// ---------------------------------------------------------------------
const c5Logs = (naam, regels) => regels.map((r, i) => `${naam} ${i + 1} • ${r}`);
const c5Uitleg = t => t + ' Every robot you destroy = +1 ⭐.';
Object.assign(SEIZOEN_SPEL, {
    '2028-04': { naam: 'THE FIRST LINE OF CODE', icoon: '💾', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'bits', logNaam: 'HELLO LOGS',
        uitleg: c5Uitleg('BITS: glowing 0s and 1s fall from the sky. Grab them for bonus ⭐! Green 1 = +1 ⭐, gold 0 = +3 ⭐.'),
        tiers: [{ bolts: 220 }, { bolts: 270 }, { emote: 6 }, { bolts: 320 }, { wapen: 'goud' }, { bolts: 380 }, { emote: 11 }, { bolts: 470 }, { bolts: 580 }, { speler: 'helloworld' }],
        logs: c5Logs('HELLO LOG', ['IRIS: "I found a signal. Very old. Very small."', 'The signal says: HELLO WORLD.', 'It comes from the OLDEST computer of M&M Studios.', 'A tiny green robot waves: "Beep. I am Bob. Version 0.1."', 'Bob Prime: "Is that... ME? When I was little?"', 'Bob v0.1 was left behind when Bob got upgraded.', 'Something else lives on the old computer.', 'It is big. It is a bug. The FIRST bug.', 'Its name is BUG ZERO.', 'Bug Zero wakes up. 🎬 HELLO WORLD']),
        roadmap: [{ datum: '2028-04-01', tekst: '💾 Falling BITS + the PIXEL WORLD map' }, { datum: '2028-04-10', tekst: '💾 More gold bits' }, { datum: '2028-04-18', tekst: '💾 Bits also heal you' }, { datum: '2028-04-26', tekst: '🎬 SEASON FINALE: HELLO WORLD' }] },
    '2028-05': { naam: 'PIXEL WORLD', icoon: '👾', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'achtbit', logNaam: 'PIXEL LOGS',
        uitleg: c5Uitleg('8-BIT MODE: sometimes Bug Zero turns the whole world into PIXELS for 15 seconds. Every robot you destroy in 8-bit = DOUBLE ⭐!'),
        tiers: [{ bolts: 220 }, { bolts: 270 }, { emote: 7 }, { bolts: 320 }, { wapen: 'galaxy' }, { bolts: 380 }, { emote: 9 }, { bolts: 470 }, { bolts: 580 }, { speler: 'pixel8' }],
        logs: c5Logs('PIXEL LOG', ['A tree turned into 9 green blocks.', 'Then a cloud. Then a castle.', 'Bug Zero: "IF EVERYTHING IS OLD, NOBODY FORGETS ME."', 'The Arena looks like a game from 1985.', 'Blobs in the Kingdom go "bloop" in 8-bit.', 'Bob v0.1 feels at home. Bob Prime feels blurry.', 'IRIS: "He is not evil. He is lonely. Like I was."', 'Bob v0.1: "He is a mistake that was left alone."', 'Bob Prime: "Then we do not delete him. We FIX him."', 'Back to HD! 🎬 PIXEL WORLD']),
        roadmap: [{ datum: '2028-05-01', tekst: '👾 8-BIT MODE events' }, { datum: '2028-05-10', tekst: '👾 Longer 8-bit moments' }, { datum: '2028-05-18', tekst: '👾 TRIPLE ⭐ in 8-bit' }, { datum: '2028-05-26', tekst: '🎬 SEASON FINALE: PIXEL WORLD' }] },
    '2028-06': { naam: 'THE CREATOR', icoon: '✏️', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'bouwen', logNaam: 'CREATOR LOGS',
        uitleg: c5Uitleg('CREATOR BLOCKS: press K (or ✏️) to build a pixel wall in front of you. Hide behind it! Robots that smash into it get hurt.'),
        tiers: [{ bolts: 220 }, { bolts: 270 }, { emote: 8 }, { bolts: 320 }, { wapen: 'ijs' }, { bolts: 380 }, { emote: 12 }, { bolts: 470 }, { bolts: 580 }, { speler: 'creator' }],
        logs: c5Logs('CREATOR LOG', ['An old folder opened: PROJECT BOB.', 'Inside: drawings. Of a tiny green robot.', 'And a note: "Every version of you matters."', 'Who wrote it? THE CREATOR.', 'Bob v0.1: "The creator gave me the power to BUILD."', 'Pixel blocks appear wherever he points.', 'Bug Zero tries to erase the note.', 'Bob v0.1: "The creator is M&M Studios... and everybody who plays!"', 'Bug Zero: "...will they fix me too?"', 'Time for a big update. 🎬 THE CREATOR']),
        roadmap: [{ datum: '2028-06-01', tekst: '✏️ CREATOR BLOCKS (K)' }, { datum: '2028-06-10', tekst: '✏️ 3 blocks at once' }, { datum: '2028-06-18', tekst: '✏️ Blocks last longer' }, { datum: '2028-06-26', tekst: '🎬 SEASON FINALE: THE CREATOR' }] },
    '2028-07': { naam: 'BOB REBORN', icoon: '🤖', munt: '⭐', muntNaam: 'Season XP', perTier: 25, mechaniek: 'pixelhulp', logNaam: 'BOB 5.0 LOGS',
        uitleg: c5Uitleg('BOB v0.1 HELPS: little Bob v0.1 flies with you. Press L (or 💚) for a PIXEL BLAST: a rain of green pixels where you aim!'),
        tiers: [{ bolts: 270 }, { bolts: 320 }, { emote: 4 }, { bolts: 420 }, { wapen: 'regenboog' }, { bolts: 520 }, { emote: 13 }, { bolts: 620 }, { bolts: 780 }, { speler: 'bob50' }],
        logs: c5Logs('BOB 5.0 LOG', ['Bob v0.1 and Bob Prime hold hands.', 'Download: 1%... 40%... 99%...', 'BOB 5.0 IS HERE!', 'Bob 5.0: "I remember everything. Every version."', 'Bug Zero is scared of being fixed.', 'Bug Zero: "If you fix me, am I still me?"', 'Bob 5.0: "You will be the best you."', 'IRIS prepares the DEBUG BEAM.', 'Every player in every M&M game is invited.', 'The big fix. 🎬 BOB REBORN']),
        roadmap: [{ datum: '2028-07-01', tekst: '💚 Bob v0.1 helper + PIXEL BLAST (L)' }, { datum: '2028-07-10', tekst: '💚 Faster blasts' }, { datum: '2028-07-18', tekst: '💚 Bigger blasts' }, { datum: '2028-07-26', tekst: '🎬 CHAPTER FINALE: BOB REBORN' }] }
});

// 💾 S1: BITS (gloeiende 0'en en 1'en vallen uit de lucht: pak ze!)
let c5Bits = [], bitTimer = 2;
function maakBitSprite(goud) {
    const doek = document.createElement('canvas'); doek.width = doek.height = 64; const c = doek.getContext('2d');
    c.fillStyle = goud ? '#facc15' : '#22c55e'; c.font = 'bold 56px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(goud ? '0' : '1', 32, 34);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, depthWrite: false })); s.scale.set(1.1, 1.1, 1); return s;
}
function updateBits(dt) {
    bitTimer -= dt;
    if (bitTimer <= 0 && c5Bits.length < 8) {
        bitTimer = 1.6 + Math.random() * 1.6;
        const goud = Math.random() < (roadmapAan(1) ? 0.3 : 0.18), s = maakBitSprite(goud);
        s.position.set(camera.position.x + (Math.random() - 0.5) * 18, 14, camera.position.z + (Math.random() - 0.5) * 18); scene.add(s);
        c5Bits.push({ s, goud });
    }
    c5Bits = c5Bits.filter(b => {
        b.s.position.y = Math.max(0.8, b.s.position.y - dt * 4);
        if (Math.hypot(b.s.position.x - camera.position.x, b.s.position.z - camera.position.z) < 1.5 && b.s.position.y < 3) {
            seizoenScherven(b.goud ? 3 : 1); toonPopup(b.goud ? '💾 GOLD 0! +3 ⭐' : '💾 1 = +1 ⭐', b.goud ? '#facc15' : '#22c55e'); geluid('powerup');
            if (roadmapAan(2)) { try { leven = Math.min(maxLeven(), leven + 5); } catch (e) { /* */ } }
            scene.remove(b.s); return false;
        }
        if (b.s.position.y <= 0.8) { b.lig = (b.lig || 0) + dt; if (b.lig > 8) { scene.remove(b.s); return false; } }
        return true;
    });
}
// 👾 S2: 8-BIT MODE (het beeld wordt pixelig: robots slopen = dubbele ⭐)
let achtBitTot = 0, achtBitTimer = 20, achtBitAan = false;
function zetAchtBit(aan) {
    if (aan === achtBitAan) return; achtBitAan = aan;
    if (aan) {
        const p = 0.18; renderer.setPixelRatio(p); renderer.setSize(innerWidth, innerHeight);
        if (typeof composer !== 'undefined' && composer) { if (composer.setPixelRatio) composer.setPixelRatio(p); composer.setSize(innerWidth, innerHeight); }
        renderer.domElement.style.imageRendering = 'pixelated';
    } else {
        renderer.domElement.style.imageRendering = '';
        if (typeof zetGrafisch === 'function' && typeof grafisch !== 'undefined') zetGrafisch(grafisch);
    }
}
function updateAchtBit(dt) {
    const nu = performance.now();
    if (achtBitTot > nu) return;
    if (achtBitAan) { zetAchtBit(false); toonBanner('🎨 BACK TO HD!', 'Bug Zero is charging again...'); }
    achtBitTimer -= dt;
    if (achtBitTimer <= 0) { achtBitTimer = 25 + Math.random() * 10; achtBitTot = nu + (roadmapAan(1) ? 20000 : 15000); zetAchtBit(true); toonBanner('👾 8-BIT MODE!', `EVERY ROBOT = ${roadmapAan(2) ? 'TRIPLE' : 'DOUBLE'} ⭐`); geluid('grijp'); }
}
{   // ⭐ extra sterren voor robots die je in 8-bit sloopt
    const oud = statsKill;
    statsKill = function (robot) { oud(robot); if (achtBitAan && kanSeizoensSpel() && mechaniekNu() === 'achtbit') seizoenScherven(roadmapAan(2) ? 2 : 1); };
}
// ✏️ S3: CREATOR BLOCKS (K = een pixelmuur voor je bouwen)
let c5Muren = [], bouwPauze = 0;
function bouwPixelMuur() {
    if (mechaniekNu() !== 'bouwen' || !kanSeizoensSpel()) return false;
    if (bouwPauze > 0) { toonPopup(`✏️ Next block in ${Math.ceil(bouwPauze)}s`, '#facc15'); return true; }
    bouwPauze = 3;
    const max = roadmapAan(1) ? 3 : 2;
    if (c5Muren.length >= max) { const oud = c5Muren.shift(); weg(oud); }
    const r = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); r.y = 0; r.normalize();
    const plek = camera.position.clone().addScaledVector(r, 3.2);
    const g = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 0.6), new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.7, flatShading: true, emissive: '#422006', emissiveIntensity: 0.4 }));
    g.position.set(plek.x, 1.1, plek.z); g.rotation.y = Math.atan2(r.x, r.z); g.castShadow = g.receiveShadow = true; g.userData = { vast: true, hp: 9999 };
    const rand = new THREE.LineSegments(new THREE.EdgesGeometry(g.geometry), new THREE.LineBasicMaterial({ color: '#3b82f6' })); g.add(rand);
    scene.add(g); kisten.push(g);
    const muur = { g, tot: performance.now() + (roadmapAan(2) ? 22000 : 14000) }; c5Muren.push(muur);
    toonPopup('✏️ CREATOR BLOCK!', '#facc15'); geluid('powerup');
    return true;
}
function weg(muur) { scene.remove(muur.g); const i = kisten.indexOf(muur.g); if (i >= 0) kisten.splice(i, 1); }
function updateBouwen(dt) {
    bouwPauze = Math.max(0, bouwPauze - dt);
    const nu = performance.now();
    c5Muren = c5Muren.filter(m => {
        if (nu > m.tot) { weg(m); return false; }
        vijanden.slice().forEach(r => { if (!r.userData.soort.eindbaas && Math.hypot(r.position.x - m.g.position.x, r.position.z - m.g.position.z) < 1.8 && Math.random() < dt * 2) raakRobot(r, 0.3); });
        return true;
    });
}
addEventListener('keydown', e => { if (e.code === 'KeyK' && !e.repeat) bouwPixelMuur(); });
// 💚 S4: BOB v0.1 HELPT (een groen pixel-Bobje vliegt mee + PIXEL BLAST met L)
let bob01Drone = null, pixelBlastPauze = 0;
function updatePixelHulp(dt) {
    pixelBlastPauze = Math.max(0, pixelBlastPauze - dt);
    if (!bob01Drone) {
        bob01Drone = new THREE.Group();
        bob01Drone.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.4), new THREE.MeshBasicMaterial({ color: '#22c55e' })));
        [-0.1, 0.1].forEach(x => { const o = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: '#000' })); o.position.set(x, 0.05, -0.21); bob01Drone.add(o); });
        scene.add(bob01Drone);
    }
    bob01Drone.visible = true;
    const t = performance.now() / 1000;
    bob01Drone.position.set(camera.position.x + Math.cos(t * 1.2) * 1.4, camera.position.y + 0.5 + Math.sin(t * 3) * 0.12, camera.position.z + Math.sin(t * 1.2) * 1.4);
    const doel = vijanden.filter(r => r.position.distanceTo(bob01Drone.position) < 14)[0];
    if (doel) bob01Drone.lookAt(doel.position.clone().add(new THREE.Vector3(0, 1, 0)));
}
function pixelBlast() {
    if (mechaniekNu() !== 'pixelhulp' || !kanSeizoensSpel()) return false;
    if (pixelBlastPauze > 0) { toonPopup(`💚 PIXEL BLAST in ${Math.ceil(pixelBlastPauze)}s`, '#86efac'); return true; }
    pixelBlastPauze = roadmapAan(1) ? 12 : 18;
    const r = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const afstand = r.y < -0.05 ? Math.min(25, camera.position.y / -r.y) : 15;
    const plek = new THREE.Vector3(camera.position.x + r.x * afstand, 0, camera.position.z + r.z * afstand);
    for (let i = 0; i < 16; i++) {   // 🟩 een regen van pixelblokjes
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: ['#22c55e', '#86efac', '#facc15'][i % 3] }));
        p.position.set(plek.x + (Math.random() - 0.5) * 6, 14 + Math.random() * 6, plek.z + (Math.random() - 0.5) * 6); scene.add(p);
        const val = setInterval(() => { p.position.y -= 1.2; if (p.position.y <= 0.3) { clearInterval(val); scene.remove(p); } }, 30);
    }
    setTimeout(() => seizoenSchok(plek, roadmapAan(2) ? 7 : 5, 6, '#22c55e'), 350);
    toonBanner('💚 PIXEL BLAST!', 'BOB v0.1: "BEEP BOOP. TAKE THAT!"');
    return true;
}
addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat) pixelBlast(); });
// 🔁 elke frame
{
    const oud = updateGeheimen;
    updateGeheimen = function (dt) {
        oud(dt);
        const m = mechaniekNu(), speelt = kanSeizoensSpel();
        if (bob01Drone) bob01Drone.visible = speelt && m === 'pixelhulp';
        if (!speelt && achtBitAan) zetAchtBit(false);
        if (!gestart) { c5Bits.forEach(b => scene.remove(b.s)); c5Bits = []; c5Muren.forEach(weg); c5Muren = []; }
        if (!speelt) return;
        dt = dt || 1 / 60;
        if (m === 'bits') updateBits(dt);
        if (m === 'achtbit') updateAchtBit(dt);
        if (m === 'bouwen') updateBouwen(dt);
        if (m === 'pixelhulp') updatePixelHulp(dt);
    };
}
// 📱 telefoon: ✏️- en 💚-knop + een balkje
(() => {
    const ui = document.getElementById('touchUI');
    if (ui) {
        [['tBouw', '✏️', '#facc15', 'bouwen', bouwPixelMuur], ['tPixel', '💚', '#22c55e', 'pixelhulp', pixelBlast]].forEach(([id, ic, kleur, mech, doe]) => {
            const k = document.createElement('div'); k.className = 'tKnop'; k.id = id; k.textContent = ic;
            k.style.cssText = `left:calc(50% + 82px);top:64px;width:44px;height:44px;font-size:20px;border-color:${kleur};display:none`;
            ui.appendChild(k); k.addEventListener('touchstart', e => { e.preventDefault(); doe(); });
            setInterval(() => { k.style.display = mechaniekNu() === mech ? 'flex' : 'none'; }, 1000);
        });
    }
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:6;font-family:Orbitron,sans-serif;font-size:12px;letter-spacing:2px;color:#86efac;text-shadow:0 1px 4px #000;display:none';
    document.body.appendChild(el);
    setInterval(() => {
        const m = mechaniekNu(), aan = kanSeizoensSpel() && (m === 'pixelhulp' || m === 'bouwen');
        el.style.display = aan ? 'block' : 'none'; if (!aan) return;
        el.textContent = m === 'bouwen' ? `✏️ CREATOR BLOCKS ${c5Muren.length}/${roadmapAan(1) ? 3 : 2} (${TOUCH ? 'tap ✏️' : 'K'})` : pixelBlastPauze > 0 ? `💚 PIXEL BLAST in ${Math.ceil(pixelBlastPauze)}s` : `💚 PIXEL BLAST READY (${TOUCH ? 'tap 💚' : 'L'})`;
    }, 250);
})();

// 🎬 STORY MODE: 2 missies per seizoen
PRATERS.bob01 = { icoon: '🤖', naam: 'BOB v0.1', kleur: '#22c55e' };
PRATERS.bugzero = { icoon: '🐛', naam: 'BUG ZERO', kleur: '#16a34a' };
Object.assign(SEIZOEN_MISSIES, {
    '2028-04': [
        { titel: 'HELLO WORLD', arena: 'pixel', soorten: ['scout', 'drone'], max: 4, stappen: [{ type: 'kernen', aantal: 4, tekst: 'Collect the 4 old code chips' }, { type: 'kills', aantal: 10, tekst: 'Destroy the pixel bugs' }],
          voor: [['iris', 'I found a signal. It says: HELLO WORLD.'], ['bob01', 'Beep. Hello. I am Bob. Version 0.1.'], ['bob', 'A TINY ME?!']], tijdens: { 1: [['bob01', 'Pixel bugs! They come from the dark part of the computer.']] },
          na: [['bob01', 'Thank you, future me.'], ['bob', 'Why were you all alone here?'], ['bob01', 'When you got upgraded... they forgot me.']] },
        { titel: 'THE FIRST BUG', arena: 'server', soorten: ['rusher', 'schutter'], max: 5, stappen: [{ type: 'generatoren', aantal: 3, tekst: 'Break the 3 old error machines' }, { type: 'baas', baas: 'spin', tekst: 'Chase away the BUG SPIDER' }],
          voor: [['bugzero', 'WHO WOKE ME UP?'], ['bob01', 'Oh no. That is BUG ZERO. The very first mistake.']], tijdens: { 1: [['bugzero', 'NOBODY EVER FIXED ME. SO I GREW.']] },
          na: [['bugzero', 'I WILL MAKE EVERYTHING OLD. LIKE ME.'], ['iris', 'He is going to turn the world into pixels! 🎬']] }
    ],
    '2028-05': [
        { titel: '8-BIT', arena: 'pixel', soorten: ['scout', 'tank'], max: 5, stappen: [{ type: 'kills', aantal: 14, tekst: 'Fight the 8-bit robots' }, { type: 'springpad', tekst: 'Jump out of the pixel zone' }],
          voor: [['bob', 'Everything is... blocky!'], ['bob01', 'It feels like home, haha.']], tijdens: { 1: [['bob', 'Jump pad! Go!']] },
          na: [['bugzero', 'IF EVERYTHING IS OLD, NOBODY FORGETS ME.'], ['bob01', 'He is not evil. He is lonely.']] },
        { titel: 'BACK TO HD', arena: 'neon', soorten: ['drone', 'tank', 'rusher'], max: 6, stappen: [{ type: 'generatoren', aantal: 4, tekst: 'Destroy the pixel machines' }, { type: 'toren', tijd: 45, hp: 110, tekst: 'Protect the HD restore' }],
          voor: [['iris', 'These machines make the pixels. Stop them!']], tijdens: { 1: [['iris', 'Protect the restore machine!']] },
          na: [['bob', 'We should not delete him.'], ['iris', 'We should FIX him. Like you fixed me. 🎬']] }
    ],
    '2028-06': [
        { titel: 'PROJECT BOB', arena: 'citadel', soorten: ['scout', 'schutter'], max: 5, stappen: [{ type: 'kernen', aantal: 5, tekst: 'Collect the 5 pages of PROJECT BOB' }],
          voor: [['bob01', 'An old folder! PROJECT BOB!'], ['bob', 'Drawings... of US?']], tijdens: {},
          na: [['bob01', 'There is a note: "Every version of you matters."'], ['bob', 'Who wrote it?'], ['bob01', 'THE CREATOR.']] },
        { titel: 'THE CREATOR', arena: 'pixel', soorten: ['tank', 'drone', 'rusher'], max: 6, stappen: [{ type: 'toren', tijd: 50, hp: 120, tekst: 'Protect the creator\'s message' }, { type: 'baas', baas: 'overlord', tekst: 'Stop the ERASER' }],
          voor: [['bugzero', 'I WILL ERASE THAT NOTE!'], ['bob01', 'Protect it! It is the most important note ever!']], tijdens: { 1: [['bugzero', 'ERASER: ACTIVATE.']] },
          na: [['bob01', 'The creator is M&M Studios... and everybody who plays with us!'], ['bugzero', '...will they fix me too?'], ['bob', 'Yes. Together. 🎬']] }
    ],
    '2028-07': [
        { titel: 'BOB 5.0', arena: 'kasteel', soorten: ['rusher', 'schutter', 'drone'], max: 6, stappen: [{ type: 'kills', aantal: 16, tekst: 'Fight the scared bugs' }, { type: 'kernen', aantal: 4, tekst: 'Collect the 4 update chips' }],
          voor: [['bob', 'Bob v0.1... want to become one Bob with me?'], ['bob01', 'Beep! Yes!'], ['iris', 'Download starting...']], tijdens: { 1: [['bob01', 'Download at 99%!']] },
          na: [['bob', 'BOB 5.0 IS HERE!'], ['bugzero', 'If you fix me... am I still me?']] },
        { titel: 'THE BIG FIX', arena: 'pixel', soorten: ['tank', 'rusher', 'drone'], max: 6, stappen: [{ type: 'generatoren', aantal: 4, tekst: 'Charge the 4 debug towers' }, { type: 'baas', baas: 'evilbob', tekst: 'Hold BUG ZERO still (round 1)' }],
          voor: [['bob', 'You will be the BEST you. We promise.'], ['bugzero', '...okay. I trust you.']], tijdens: { 1: [['bugzero', 'my old code is fighting... HELP!']] },
          na: [['bugzero', 'I feel... lighter.'], ['bob', 'The final fix is at the end of the season. Together! 🎬']] }
    ]
});

// 💻 dev: ook de Chapter 5 pass-skins
if (opslag.dev && typeof devAlles === 'function') setTimeout(devAlles, 2600);
(() => { const s = SEIZOEN_SPEL[seizoenNuId()], k = document.querySelector('[data-lobbynav="seizoen"]'); if (k && s) k.innerHTML = `<span>${s.icoon}</span>${s.naam}`; })();
