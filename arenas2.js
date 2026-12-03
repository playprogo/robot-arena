'use strict';
// =====================================================================
// 🗺️ ARENA'S 2: stad, jungle, onderwater, woestijn, fabriek, spookkasteel, vulkaan en snoepland
// + 🌗 dag/nacht • 🌧️ weer (regen, onweer, zandstorm) • 🛗 bewegende platforms en liften
// =====================================================================
Object.assign(ARENAS, {
    stad:     { naam: 'NEON CITY',       icoon: '🏙️', tip: 'Climb the rooftops (take the lifts!). Rain, day and night.', lucht: '#0b1026', mist: '#141a33', mistDik: 0.022, vloer: '#1f2937', raster: '#fbbf24', muur: '#374151', licht: '#c7d2fe', stof: '#93c5fd', val: 'geen', weer: 'regen', dagNacht: true, gebouwen: true },
    jungle:   { naam: 'JUNGLE TEMPLE',   icoon: '🌴', tip: 'Watch out for the spike traps!',       lucht: '#0f2a1a', mist: '#14532d', mistDik: 0.03,  vloer: '#1a3a22', raster: '#86efac', muur: '#57534e', licht: '#bbf7d0', stof: '#bef264', val: 'geen', weer: 'regen', dagNacht: true, stekels: true },
    water:    { naam: 'UNDERWATER BASE', icoon: '🐠', tip: 'Everything is slower... and bubbly!',  lucht: '#03203a', mist: '#0b3b5c', mistDik: 0.045, vloer: '#0e3a4a', raster: '#22d3ee', muur: '#164e63', licht: '#7dd3fc', stof: '#bae6fd', val: 'geen', zwaarte: 9, traag: 0.75, bubbels: true },
    woestijn: { naam: 'DESERT',          icoon: '🏜️', tip: 'Sandstorms make it hard to see!',      lucht: '#3b2412', mist: '#7c5a2e', mistDik: 0.02,  vloer: '#a0814a', raster: '#fcd34d', muur: '#92713f', licht: '#fde68a', stof: '#fcd34d', val: 'geen', weer: 'zand', dagNacht: true, cactussen: true },
    fabriek:  { naam: 'ROBOT FACTORY',   icoon: '🏭', tip: 'Conveyor belts and moving platforms!', lucht: '#111111', mist: '#1c1917', mistDik: 0.03,  vloer: '#27272a', raster: '#f59e0b', muur: '#3f3f46', licht: '#fcd34d', stof: '#a8a29e', val: 'geen', banden: true, platformen: true },
    spook:    { naam: 'HAUNTED CASTLE',  icoon: '👻', tip: 'It\'s dark... use your flashlight!',   lucht: '#06030d', mist: '#120a1f', mistDik: 0.05,  vloer: '#1c1426', raster: '#7c3aed', muur: '#2e1f40', licht: '#6d28d9', stof: '#c4b5fd', val: 'geen', weer: 'onweer', donker: true, geesten: true },
    vulkaan:  { naam: 'VOLCANO',         icoon: '🌋', tip: 'ERUPTIONS! Run from the red circles!', lucht: '#2a0500', mist: '#3b0a02', mistDik: 0.03,  vloer: '#291209', raster: '#ef4444', muur: '#3a1d14', licht: '#fca5a5', stof: '#f97316', val: 'lava', uitbarsting: true },
    mm:       { naam: "M&M STUDIO'S",    icoon: '🎮', tip: 'Our own studio! Play. Enjoy. Have Fun!',  lucht: '#07031a', mist: '#140a30', mistDik: 0.016, vloer: '#0f0a1f', raster: '#a855f7', muur: '#1e1b4b', licht: '#c4b5fd', stof: '#22d3ee', val: 'geen', studio: true },
    snoep:    { naam: 'CANDY LAND',      icoon: '🍭', tip: 'Sweet! Extra bouncy jump pads.',       lucht: '#3b1d4a', mist: '#6b3a7a', mistDik: 0.022, vloer: '#f9a8d4', raster: '#ffffff', muur: '#c084fc', licht: '#fbcfe8', stof: '#fde68a', val: 'geen', snoep: true, dagNacht: true }
});

let studioDraai = [], studioRing = null;   // 🎮 M&M Studio's: dingen die draaien
let extraKisten = [], extraPlatforms = [], banden = [], stekelVallen = [], geesten = [], weer = null, zaklamp = null, uitbarstTimer = 10, zandTimer = 20, zandstorm = 0, bliksemTimer = 6;
const DAG_NACHT_DUUR = 120;   // 🌗 seconden voor een hele dag + nacht

/** alles van de vorige arena opruimen en de extra's van deze arena bouwen (wordt aan het eind van zetArena aangeroepen) */
function arenaExtra(id) {
    const a = ARENAS[id];
    extraKisten.forEach(k => { scene.remove(k); const i = kisten.indexOf(k); if (i >= 0) kisten.splice(i, 1); });
    extraKisten = []; banden = []; stekelVallen = []; geesten = []; studioDraai = []; studioRing = null;
    extraPlatforms.forEach(p => { const i = platforms.indexOf(p); if (i >= 0) platforms.splice(i, 1); });
    extraPlatforms = [];
    if (weer) { scene.remove(weer.punten); weer = null; }
    if (zaklamp) { camera.remove(zaklamp); camera.remove(zaklamp.target); zaklamp = null; }
    hemi.intensity = a.donker ? 0.12 : 0.55;
    zon.intensity = a.donker ? 0.1 : 0.9;
    zandstorm = 0;
    const blok = (x, z, h, mat) => {   // een blok waar je tegenaan botst en bovenop kunt staan (net als een kist)
        const m = new THREE.Mesh(new THREE.BoxGeometry(2, h, 2), mat);
        m.position.set(x, h / 2, z); m.castShadow = true; m.receiveShadow = true;
        m.userData = { vast: true, hp: 9999 };
        scene.add(m); kisten.push(m); extraKisten.push(m);
        return m;
    };
    const d = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); decor.add(m); return m; };
    const buiten = () => { const kant = Math.floor(Math.random() * 4), t = (Math.random() - 0.5) * half * 2.2, o = half + 3 + Math.random() * 10; return kant === 0 ? [-o, t] : kant === 1 ? [o, t] : kant === 2 ? [t, -o] : [t, o]; };
    const extraPad = (x, z, kracht = 1) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.04, 6, 32), neon('#86efac'));
        ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.5, z); decor.add(ring);
        d(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 24), neon('#4ade80'), x, 0.2, z);
        springpads.push({ x, z, ring, kracht });
    };

    // 🏙️ STAD: wolkenkrabbers buiten, gebouwen binnen om op te klimmen, liften
    if (a.gebouwen) {
        const gebouwMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.4, roughness: 0.6 });
        for (let i = 0; i < 26; i++) {
            const [x, z] = buiten(), h = 8 + Math.random() * 22;
            d(new THREE.BoxGeometry(5 + Math.random() * 4, h, 5 + Math.random() * 4), gebouwMat, x, h / 2, z);
            for (let r = 0; r < 6; r++) d(new THREE.BoxGeometry(0.6, 0.4, 0.05), neon(Math.random() < 0.5 ? '#fde68a' : '#7dd3fc'), x + (Math.random() - 0.5) * 3, 2 + Math.random() * (h - 3), z + (z > 0 ? -2.6 : 2.6));
        }
        [[-8, 8], [8, -8], [9, 9]].forEach(([gx, gz], i) => {   // 3 gebouwen van 4x4 meter, 3.6 meter hoog
            [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(([bx, bz]) => blok(gx + bx, gz + bz, 3.6, gebouwMat));
            d(new THREE.BoxGeometry(4.1, 0.1, 4.1), neon('#fbbf24'), gx + 1, 3.62, gz + 1);
            // 🛗 een lift ernaast
            const lift = new THREE.Mesh(new THREE.BoxGeometry(2, 0.3, 2), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.6 }));
            decor.add(lift);
            const p = { x: gx + 4, z: gz + 1, b: 2, d: 2, top: 0.3, mesh: lift, soort: 'lift', fase: i * 2 };
            platforms.push(p); extraPlatforms.push(p);
        });
    }
    // 🌴 JUNGLE: bomen buiten, een tempel, stekelvallen
    if (a.stekels) {
        const stam = new THREE.MeshStandardMaterial({ color: '#5b3a1e', roughness: 0.9 }), blad = new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.8 });
        for (let i = 0; i < 30; i++) { const [x, z] = buiten(), h = 6 + Math.random() * 6; d(new THREE.CylinderGeometry(0.4, 0.6, h, 8), stam, x, h / 2, z); d(new THREE.SphereGeometry(2.5 + Math.random(), 10, 8), blad, x, h + 1, z); }
        const steen = new THREE.MeshStandardMaterial({ color: '#78716c', roughness: 0.9 });
        [10, 7.5, 5, 2.5].forEach((b, i) => d(new THREE.BoxGeometry(b, 2, b), steen, 0, 1 + i * 2, -half - 8));   // tempel (piramide) achter de muur
        [[-6, 6], [6, 6], [-9, -4], [9, -4], [0, -9], [0, 9]].forEach(([x, z], i) => {
            const groep = new THREE.Group(); groep.position.set(x, 0, z); decor.add(groep);
            const plaat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 2.6), new THREE.MeshStandardMaterial({ color: '#44403c' })); plaat.position.y = 0.03; groep.add(plaat);
            const punten = new THREE.Group(); groep.add(punten);
            for (let s = 0; s < 9; s++) { const kegel = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 6), new THREE.MeshStandardMaterial({ color: '#d6d3d1', metalness: 0.7 })); kegel.position.set((s % 3 - 1) * 0.8, 0.35, (Math.floor(s / 3) - 1) * 0.8); punten.add(kegel); }
            stekelVallen.push({ x, z, punten, fase: i * 0.7, tik: 0 });
        });
    }
    // 🐠 ONDERWATER: zeewier en bubbels
    if (a.bubbels) {
        const wier = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.8 });
        for (let i = 0; i < 40; i++) { const [x, z] = buiten(), h = 2 + Math.random() * 5; const w = d(new THREE.CylinderGeometry(0.08, 0.15, h, 5), wier, x * 0.85, h / 2, z * 0.85); w.rotation.z = (Math.random() - 0.5) * 0.3; }
        weer = maakDeeltjes(500, '#bae6fd', 0.12, 'bubbels');
    }
    // 🏜️ WOESTIJN: cactussen en piramides
    if (a.cactussen) {
        const groen = new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.8 }), zand = new THREE.MeshStandardMaterial({ color: '#b08d57', roughness: 1 });
        for (let i = 0; i < 18; i++) { const [x, z] = buiten(), h = 2.5 + Math.random() * 2; d(new THREE.CylinderGeometry(0.35, 0.4, h, 8), groen, x, h / 2, z); d(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 8), groen, x + 0.5, h * 0.6, z).rotation.z = 0.8; }
        [[-1, -1], [1, -1]].forEach(([sx]) => d(new THREE.ConeGeometry(14, 16, 4), zand, sx * 30, 8, -half - 25));
        weer = maakDeeltjes(600, '#fcd34d', 0.08, 'zand');
        weer.punten.visible = false;
    }
    // 🏭 FABRIEK: lopende banden en bewegende platforms
    if (a.banden) {
        [[-7, 1, 0], [7, -1, 0]].forEach(([x, richting]) => {   // twee banden die je meenemen
            const groep = new THREE.Group(); groep.position.set(x, 0.02, 0); decor.add(groep);
            const bodem = new THREE.Mesh(new THREE.BoxGeometry(3, 0.04, 18), new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.6 })); groep.add(bodem);
            const strepen = [];
            for (let s = 0; s < 9; s++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 0.15), neon('#f59e0b')); st.position.set(0, 0.03, -9 + s * 2); groep.add(st); strepen.push(st); }
            banden.push({ x, b: 3, lengte: 18, richting, strepen });
        });
        for (let i = 0; i < 10; i++) { const [x, z] = buiten(), r = 1.5 + Math.random() * 2; const tand = d(new THREE.TorusGeometry(r, 0.4, 6, 10), new THREE.MeshStandardMaterial({ color: '#52525b', metalness: 0.8 }), x * 0.8, 4 + Math.random() * 4, z * 0.8); tand.userData.draai = (Math.random() - 0.5) * 2; geesten.push(tand); }
        [[0, 6, 'opneer'], [-3, -6, 'zij']].forEach(([x, z, soort], i) => {
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(3, 0.35, 3), new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.6 }));
            decor.add(mesh);
            const p = { x, z, b: 3, d: 3, top: 1, mesh, soort, fase: i * 1.5, startX: x };
            platforms.push(p); extraPlatforms.push(p);
        });
    }
    // 👻 SPOOKKASTEEL: zaklamp, zwevende geesten, onweer
    if (a.geesten) {
        zaklamp = new THREE.SpotLight('#fef3c7', 2.4, 40, 0.45, 0.5, 1);
        zaklamp.position.set(0.3, -0.2, 0); camera.add(zaklamp);
        zaklamp.target.position.set(0, -0.5, -10); camera.add(zaklamp.target);
        for (let i = 0; i < 8; i++) {
            const doek = document.createElement('canvas'); doek.width = 128; doek.height = 128;
            const c = doek.getContext('2d'); c.font = '100px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('👻', 64, 70);
            const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, opacity: 0.5 }));
            g.scale.set(2, 2, 1); g.userData = { hoek: Math.random() * Math.PI * 2, straal: 6 + Math.random() * 10, hoogte: 3 + Math.random() * 4 };
            decor.add(g); geesten.push(g);
        }
    }
    // 🌋 VULKAAN: een grote vulkaan achter de muur
    if (a.uitbarsting) {
        d(new THREE.ConeGeometry(20, 22, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#292524', roughness: 1 }), 0, 11, -half - 22);
        d(new THREE.CircleGeometry(4, 16), neon('#f97316'), 0, 21.5, -half - 22).rotation.x = -Math.PI / 2;
        uitbarstTimer = 10;
    }
    // 🍭 SNOEPLAND: zuurstokken, lolly's, extra stuiterende springpads
    if (a.snoep) {
        const wit = new THREE.MeshStandardMaterial({ color: '#ffffff' }), rood = new THREE.MeshStandardMaterial({ color: '#ef4444' });
        for (let i = 0; i < 24; i++) {
            const [x, z] = buiten(), h = 4 + Math.random() * 6;
            if (i % 2) { for (let s = 0; s < 6; s++) d(new THREE.CylinderGeometry(0.35, 0.35, h / 6, 10), s % 2 ? rood : wit, x, h / 12 + s * h / 6, z); }
            else { d(new THREE.CylinderGeometry(0.12, 0.12, h, 6), wit, x, h / 2, z); d(new THREE.CylinderGeometry(1.6, 1.6, 0.4, 20), new THREE.MeshStandardMaterial({ color: ['#f472b6', '#a78bfa', '#facc15', '#4ade80'][i % 4] }), x, h, z).rotation.x = Math.PI / 2; }
        }
        springpads.forEach(p => { p.kracht = 1.5; });
        [[-11, 11], [11, -11]].forEach(([x, z]) => extraPad(x, z, 1.5));
    }
    // 🎮 M&M STUDIO'S: ons eigen logo als arena!
    if (a.studio) bouwStudio(d, buiten);
    if (a.weer === 'regen' || a.weer === 'onweer') weer = maakDeeltjes(1400, a.weer === 'onweer' ? '#a78bfa' : '#93c5fd', 0.06, 'regen');
    bliksemTimer = 5 + Math.random() * 6;
}

/** 🖼️ een bord met tekst erop (een canvas als plaatje = "texture") */
function tekstBord(regels, breed, hoog, kleuren, doorzichtig) {
    const doek = document.createElement('canvas'); doek.width = 1024; doek.height = Math.round(1024 * hoog / breed);
    const c = doek.getContext('2d'), W = doek.width, H = doek.height;
    const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, kleuren[0]); g.addColorStop(1, kleuren[1]);
    if (!doorzichtig) {   // een bord met een donkere achtergrond en een neon rand
        c.fillStyle = '#0a0618'; c.fillRect(0, 0, W, H);
        c.strokeStyle = g; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20);
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    regels.forEach(([tekst, grootte, kleur], i) => {
        c.font = `900 ${grootte}px Orbitron, sans-serif`;
        c.fillStyle = kleur === 'verloop' ? g : kleur;
        c.shadowColor = kleuren[i % 2]; c.shadowBlur = 24;
        c.fillText(tekst, W / 2, H * (i + 1) / (regels.length + 1));
    });
    const bord = new THREE.Mesh(new THREE.PlaneGeometry(breed, hoog), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(doek), side: THREE.DoubleSide }));
    return bord;
}

/** 🎮 een controller van blokjes: lijf, twee handvatten, een kruisje en 4 knoppen */
function maakController(schaal) {
    const groep = new THREE.Group();
    const zwart = new THREE.MeshStandardMaterial({ color: '#120a24', metalness: 0.5, roughness: 0.4 });
    const lijf = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 0.6), zwart); groep.add(lijf);
    [-1, 1].forEach(kant => { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 1.6, 12), zwart); h.position.set(kant * 1.2, -0.6, 0); h.rotation.z = kant * 0.35; groep.add(h); });
    const rand = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.3, 0.5), new THREE.MeshBasicMaterial({ color: '#a855f7', wireframe: true })); groep.add(rand);
    const kruisMat = neon('#d946ef');
    const k1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.1), kruisMat); k1.position.set(-0.8, 0.05, 0.33); groep.add(k1);
    const k2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.7, 0.1), kruisMat); k2.position.set(-0.8, 0.05, 0.33); groep.add(k2);
    [[0.8, 0.35], [1.12, 0.05], [0.8, -0.25], [0.48, 0.05]].forEach(([x, y]) => { const k = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), neon('#38bdf8')); k.position.set(x, y, 0.33); groep.add(k); });
    groep.scale.setScalar(schaal);
    return groep;
}

/** 🎮 de M&M Studio's-arena bouwen */
function bouwStudio(d, buiten) {
    // 💫 de grote neon ring uit het logo: links paars, rechts blauw. Hij staat rechtop achter de arena.
    studioRing = new THREE.Group(); studioRing.position.set(0, 13, -half - 16); decor.add(studioRing);
    const halfRing = (kleur, draai) => { const r = new THREE.Mesh(new THREE.TorusGeometry(12, 0.45, 12, 64, Math.PI), neon(kleur)); r.rotation.z = draai; studioRing.add(r); };
    halfRing('#c026d3', Math.PI / 2); halfRing('#22d3ee', -Math.PI / 2);
    const binnen = new THREE.Mesh(new THREE.TorusGeometry(10.8, 0.12, 8, 64), neon('#6366f1')); studioRing.add(binnen);
    // het logo in de ring
    const logo = tekstBord([['🎮', 150, '#e9d5ff'], ['M&M', 230, 'verloop'], ["STUDIO'S", 120, '#f1f5f9']], 19, 19, ['#c026d3', '#22d3ee'], true);
    logo.material.transparent = true; logo.position.set(0, 13, -half - 16.2); decor.add(logo);
    // 🎮 zwevende controllers rond de arena
    for (let i = 0; i < 10; i++) {
        const [x, z] = buiten(), c = maakController(1 + Math.random() * 0.8);
        c.position.set(x, 4 + Math.random() * 6, z); c.userData = { draai: (Math.random() - 0.5) * 1.2, fase: Math.random() * 6, y: c.position.y };
        decor.add(c); studioDraai.push(c);
    }
    // < > grote neon codehaakjes links en rechts
    [[-1, '#a855f7'], [1, '#22d3ee']].forEach(([kant, kleur]) => {
        [1, -1].forEach(op => {
            const staaf = d(new THREE.BoxGeometry(0.6, 9, 0.6), neon(kleur), kant * (half + 9), 6 + op * 3.1, 0);
            staaf.rotation.x = op * kant * 0.8;   // twee schuine staven = een < of een >
            staaf.rotation.y = Math.PI / 2;
        });
    });
    // 🖼️ billboards met onze games en slogans
    const borden = [
        [[['PLAY. ENJOY.', 110, 'verloop'], ['HAVE FUN!', 140, 'verloop']], 0, half + 14, Math.PI],
        [[['KINGDOM', 120, '#fbbf24'], ['DEVENSE', 120, '#fbbf24']], -half - 12, -10, Math.PI / 2],
        [[['ROBO', 140, '#22d3ee'], ['ARENA', 140, '#22d3ee']], -half - 12, 10, Math.PI / 2],
        [[['6 SPOOKY', 110, '#f87171'], ['NIGHTS', 120, '#f87171']], half + 12, -10, -Math.PI / 2],
        [[['PLAY TOGETHER,', 80, '#e9d5ff'], ['GROW TOGETHER', 80, '#bae6fd']], half + 12, 10, -Math.PI / 2]
    ];
    borden.forEach(([regels, x, z, draai]) => { const b = tekstBord(regels, 12, 6, ['#c026d3', '#22d3ee']); b.position.set(x, 6, z); b.rotation.y = draai; decor.add(b); });
    // 🟣🔵 springpads in de kleuren van de controllerknoppen
    [[-9, 9, '#d946ef'], [9, 9, '#38bdf8'], [-9, -9, '#38bdf8'], [9, -9, '#d946ef']].forEach(([x, z, kleur]) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 6, 32), neon(kleur));
        ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.5, z); decor.add(ring);
        d(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 24), neon(kleur), x, 0.2, z);
        springpads.push({ x, z, ring, kracht: 1.2 });
    });
    // een neon ring op de vloer, in het midden
    const vloerRing = d(new THREE.RingGeometry(5.6, 6, 64), new THREE.MeshBasicMaterial({ color: '#7c3aed', transparent: true, opacity: 0.6, side: THREE.DoubleSide }), 0, 0.04, 0);
    vloerRing.rotation.x = -Math.PI / 2;
}

/** 🌧️ deeltjes rond de camera (regen, bubbels, zand) */
function maakDeeltjes(aantal, kleur, grootte, soort) {
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(aantal * 3);
    for (let i = 0; i < aantal; i++) { pos[i * 3] = (Math.random() - 0.5) * 40; pos[i * 3 + 1] = Math.random() * 16; pos[i * 3 + 2] = (Math.random() - 0.5) * 40; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const punten = new THREE.Points(geo, new THREE.PointsMaterial({ color: kleur, size: grootte, transparent: true, opacity: soort === 'regen' ? 0.55 : 0.7, depthWrite: false }));
    scene.add(punten);
    return { punten, soort };
}

/** elke frame (vanuit updateArena) */
function updateArenaExtra(dt, tijd) {
    const a = ARENAS[arena], p = camera.position;
    // 🌗 DAG/NACHT: de lucht en het licht veranderen langzaam
    if (a.dagNacht) {
        const dag = (Math.cos(tijd / DAG_NACHT_DUUR * Math.PI * 2) + 1) / 2;   // 1 = middag, 0 = middernacht
        scene.background.set(a.lucht).lerp(new THREE.Color('#4a6fa0'), dag * 0.55);
        scene.fog.color.copy(scene.background);
        hemi.intensity = 0.3 + dag * 0.5; zon.intensity = 0.25 + dag * 0.85;
        sterren.visible = dag < 0.4;
    }
    // 🌧️ weer
    if (weer) {
        const pos = weer.punten.geometry.attributes.position;
        const snel = weer.soort === 'regen' ? -22 : weer.soort === 'bubbels' ? 2.5 : 0;
        for (let i = 0; i < pos.count; i++) {
            let y = pos.getY(i) + snel * dt, x = pos.getX(i);
            if (weer.soort === 'zand') { x += 18 * dt; if (x > 20) x -= 40; }
            if (y < 0) y += 16; if (y > 16) y -= 16;
            pos.setXYZ(i, x, y, pos.getZ(i));
        }
        pos.needsUpdate = true;
        weer.punten.position.set(p.x, 0, p.z);   // het weer reist met je mee
    }
    // 🌩️ onweer: af en toe een felle flits
    if (a.weer === 'onweer' || (a.weer === 'regen' && arena === 'stad')) {
        bliksemTimer -= dt;
        if (bliksemTimer <= 0) {
            bliksemTimer = 6 + Math.random() * 10;
            const flits = document.getElementById('bliksemFlits');
            flits.style.opacity = 0.75; setTimeout(() => { flits.style.opacity = 0; }, 90); setTimeout(() => { flits.style.opacity = 0.4; }, 180); setTimeout(() => { flits.style.opacity = 0; }, 260);
            setTimeout(() => geluid('ontploffing'), 600);
        }
    }
    // 🏜️ zandstorm
    if (a.weer === 'zand') {
        zandTimer -= dt;
        if (zandTimer <= 0 && zandstorm <= 0) { zandstorm = 9; zandTimer = 28; toonBanner('🌪️ SANDSTORM!', 'YOU CAN\'T SEE FAR...'); }
        if (zandstorm > 0) zandstorm -= dt;
        const doel = zandstorm > 0 ? 0.1 : a.mistDik;
        scene.fog.density += (doel - scene.fog.density) * Math.min(1, dt * 1.5);
        if (weer) weer.punten.visible = zandstorm > 0;
    }
    // 🛗 bewegende platforms en liften (en jij gaat mee!)
    extraPlatforms.forEach(pl => {
        const oudX = pl.x, oudTop = pl.top;
        if (pl.soort === 'lift') pl.top = 0.3 + (Math.sin(tijd * 0.8 + pl.fase) + 1) / 2 * 3.5;   // van de grond tot het dak
        else if (pl.soort === 'opneer') pl.top = 0.6 + (Math.sin(tijd * 0.9 + pl.fase) + 1) / 2 * 2.6;
        else { pl.x = pl.startX + Math.sin(tijd * 0.7 + pl.fase) * 6; pl.top = 1.2; }
        pl.mesh.position.set(pl.x, pl.top - 0.17, pl.z);
        // sta jij erop? dan beweeg je mee opzij
        if (Math.abs(p.x - oudX) < pl.b / 2 && Math.abs(p.z - pl.z) < pl.d / 2 && Math.abs(p.y - ooghoogte - oudTop) < 0.25) p.x += pl.x - oudX;
    });
    // 🏭 lopende banden: ze nemen jou (en robots) mee
    banden.forEach(b => {
        b.strepen.forEach(st => { st.position.z += b.richting * 4 * dt; if (st.position.z > 9) st.position.z -= 18; if (st.position.z < -9) st.position.z += 18; });
        if (Math.abs(p.x - b.x) < b.b / 2 && Math.abs(p.z) < b.lengte / 2 && p.y <= ooghoogte + 0.1) p.z += b.richting * 4 * dt;
        vijanden.forEach(v => { if (!v.userData.soort.vlieg && Math.abs(v.position.x - b.x) < b.b / 2 && Math.abs(v.position.z) < b.lengte / 2) v.position.z += b.richting * 4 * dt; });
    });
    // 🌴 stekelvallen: 3 seconden weg, 1 seconde trillen (waarschuwing!), 1 seconde omhoog
    stekelVallen.forEach(s => {
        const t = ((tijd + s.fase) % 5 + 5) % 5, omhoog = t > 4, trillen = t > 3 && t <= 4;
        s.punten.position.y = omhoog ? 0 : trillen ? -0.55 + Math.sin(tijd * 40) * 0.05 : -0.7;
        s.tik -= dt;
        if (omhoog && s.tik <= 0 && Math.abs(p.x - s.x) < 1.3 && Math.abs(p.z - s.z) < 1.3 && p.y <= ooghoogte + 0.3 && spelBezig && !dood) { s.tik = 0.5; auw(10); toonPopup('🌴 SPIKES!', '#d6d3d1'); }
        if (omhoog) vijanden.forEach(v => { if (!v.userData.soort.vlieg && Math.abs(v.position.x - s.x) < 1.3 && Math.abs(v.position.z - s.z) < 1.3 && Math.random() < dt * 2) raakRobot(v, 1); });
    });
    // 🎮 M&M Studio's: de ring draait langzaam (paars en blauw ruilen van plek), controllers zweven en draaien
    if (studioRing) studioRing.rotation.z = Math.sin(tijd * 0.3) * 0.5;
    studioDraai.forEach(c => { c.rotation.y += c.userData.draai * dt; c.position.y = c.userData.y + Math.sin(tijd + c.userData.fase) * 0.6; });
    // 👻 geesten zweven rond, ⚙️ tandwielen draaien
    geesten.forEach(g => {
        if (g.isSprite) { g.userData.hoek += dt * 0.3; g.position.set(Math.cos(g.userData.hoek) * g.userData.straal, g.userData.hoogte + Math.sin(tijd * 2 + g.userData.straal) * 0.5, Math.sin(g.userData.hoek) * g.userData.straal); g.material.opacity = 0.3 + Math.sin(tijd * 1.5 + g.userData.straal) * 0.2; }
        else g.rotation.z += g.userData.draai * dt;
    });
    // 🌋 uitbarsting: lavabommen met rode waarschuwingscirkels
    if (a.uitbarsting && gestart && spelBezig) {
        uitbarstTimer -= dt;
        if (uitbarstTimer <= 0) {
            uitbarstTimer = 14;
            toonBanner('🌋 ERUPTION!', 'RUN FROM THE RED CIRCLES!', true); schud = Math.max(schud, 0.4); geluid('ontploffing');
            for (let i = 0; i < 7; i++) {
                const x = Math.max(-half + 2, Math.min(half - 2, p.x + (Math.random() - 0.5) * 16)), z = Math.max(-half + 2, Math.min(half - 2, p.z + (Math.random() - 0.5) * 16));
                const cirkel = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.6, 30), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
                cirkel.rotation.x = -Math.PI / 2; cirkel.position.set(x, 0.07, z); scene.add(cirkel);
                setTimeout(() => {
                    scene.remove(cirkel);
                    const plek = new THREE.Vector3(x, 0.5, z);
                    ontploffingsEffect(plek, 2.6, '#f97316'); vonken(plek, '#fb923c', 20, 7);
                    if (Math.hypot(camera.position.x - x, camera.position.z - z) < 2.6 && camera.position.y < ooghoogte + 2) auw(15);
                    vijanden.slice().forEach(v => { if (Math.hypot(v.position.x - x, v.position.z - z) < 2.6) raakRobot(v, 3); });
                }, 1300 + i * 120);
            }
        }
    }
}

// de arena die je de vorige keer koos (als dat een nieuwe arena is, kon die bij het laden nog niet: nu wel)
try { const bewaard = localStorage.getItem('robotarena_arena'); if (ARENAS[bewaard] && !ARENAS[bewaard].verborgen && bewaard !== arena) zetArena(bewaard); } catch (e) { /* */ }
tekenArenaKeuze();
