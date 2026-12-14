'use strict';
// =====================================================================
// 🏠 EEN UNIEKE LOBBY VOOR ELK SEIZOEN
//   Om het podium heen bouwen we een "kamer": een koepel met de lucht van het seizoen, een eigen vloer,
//   bewegende decorstukken en zwevende deeltjes. Zo ziet de lobby er elk seizoen anders uit!
//   (de arena erachter verstoppen we zolang je in de lobby bent, en daarna zetten we alles weer terug)
//   Elk thema is gewoon DATA: kleuren + een functie "decor" die de 3D-dingen bouwt.
// =====================================================================
const SEIZOEN_LOBBY = {
    '2026-12': { lucht: ['#1a0533', '#6b21a8', '#05020c'], vloer: '#120a20', ring: ['#a855f7', '#22d3ee'], deeltjes: ['#c084fc', 'op'], decor: 'rift' },
    '2027-01': { lucht: ['#0c1e3a', '#0284c7', '#020617'], vloer: '#1e3a5f', ring: ['#7dd3fc', '#ffffff'], deeltjes: ['#f0f9ff', 'neer'], decor: 'ijs' },
    '2027-02': { lucht: ['#000000', '#14532d', '#000000'], vloer: '#06120a', ring: ['#4ade80', '#a3e635'], deeltjes: ['#86efac', 'zweef'], decor: 'ufo', sterren: true },
    '2027-03': { lucht: ['#2a0505', '#c2410c', '#0c0a09'], vloer: '#1c0f0a', ring: ['#facc15', '#ef4444'], deeltjes: ['#fb923c', 'op'], decor: 'kroon' },
    '2027-04': { lucht: ['#0b1a2e', '#1e40af', '#020617'], vloer: '#1e293b', ring: ['#facc15', '#22d3ee'], deeltjes: ['#fde68a', 'zweef'], decor: 'kasteel', sterren: true },
    '2027-05': { lucht: ['#000000', '#166534', '#000000'], vloer: '#03140a', ring: ['#22c55e', '#e879f9'], deeltjes: ['#22c55e', 'op'], decor: 'glitch' },
    '2027-06': { lucht: ['#021c22', '#0d9488', '#021c22'], vloer: '#064e3b', ring: ['#2dd4bf', '#facc15'], deeltjes: ['#99f6e4', 'op'], decor: 'oceaan' },
    '2027-07': { lucht: ['#052e16', '#ca8a04', '#020617'], vloer: '#14250f', ring: ['#facc15', '#22c55e'], deeltjes: ['#fef08a', 'zweef'], decor: 'reboot' },
    '2027-08': { lucht: ['#000000', '#422006', '#000000'], vloer: '#0c0a03', ring: ['#facc15', '#22c55e'], deeltjes: ['#facc15', 'zweef'], decor: 'ogen' },
    '2027-09': { lucht: ['#0a1628', '#0369a1', '#020617'], vloer: '#172033', ring: ['#38bdf8', '#facc15'], deeltjes: ['#bae6fd', 'zweef'], decor: 'klokken', sterren: true },
    '2027-10': { lucht: ['#0b1120', '#3730a3', '#020617'], vloer: '#111827', ring: ['#22d3ee', '#c084fc'], deeltjes: ['#c084fc', 'zweef'], decor: 'masker' },
    '2027-11': { lucht: ['#140b02', '#b45309', '#050301'], vloer: '#1c1404', ring: ['#facc15', '#ef4444'], deeltjes: ['#fde047', 'op'], decor: 'omega' },
    '2027-12': { lucht: ['#000000', '#450a0a', '#000000'], vloer: '#0c0a09', ring: ['#ef4444', '#f8fafc'], deeltjes: ['#ef4444', 'zweef'], decor: 'iris' },
    '2028-01': { lucht: ['#000000', '#1f2937', '#000000'], vloer: '#111827', ring: ['#ef4444', '#64748b'], deeltjes: ['#9ca3af', 'op'], decor: 'wissen' },
    '2028-02': { lucht: ['#020617', '#0e7490', '#020617'], vloer: '#0f172a', ring: ['#22d3ee', '#ef4444'], deeltjes: ['#22d3ee', 'op'], decor: 'servers' },
    '2028-03': { lucht: ['#0b1120', '#2563eb', '#020617'], vloer: '#172554', ring: ['#3b82f6', '#f8fafc'], deeltjes: ['#93c5fd', 'zweef'], decor: 'irisblauw', sterren: true },
    '2028-04': { lucht: ['#000000', '#052e16', '#000000'], vloer: '#020c05', ring: ['#22c55e', '#f8fafc'], deeltjes: ['#22c55e', 'neer'], decor: 'code' },
    '2028-05': { lucht: ['#0b0420', '#701a75', '#0b0420'], vloer: '#14082e', ring: ['#f472b6', '#22d3ee'], deeltjes: ['#f472b6', 'zweef'], decor: 'pixels', sterren: true },
    '2028-06': { lucht: ['#0b1a3a', '#1d4ed8', '#020617'], vloer: '#1e3a8a', ring: ['#facc15', '#bfdbfe'], deeltjes: ['#fef08a', 'op'], decor: 'blauwdruk' },
    '2028-07': { lucht: ['#052e16', '#15803d', '#020617'], vloer: '#14532d', ring: ['#22c55e', '#facc15'], deeltjes: ['#bbf7d0', 'zweef'], decor: 'bob50', sterren: true }
};

// ---------------------------------------------------------------------
// 🧱 de decorstukken per thema (g = de groep van de lobby, an = "doe dit elke frame")
// ---------------------------------------------------------------------
const lGloei = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...extra });
const lMat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.2, fog: false, ...extra });
function lTekst(tekst, kleur, hoogte) {   // een breed tekstbordje (sprite)
    const doek = document.createElement('canvas'); doek.width = 512; doek.height = 96;
    const c = doek.getContext('2d'); c.fillStyle = kleur; c.font = 'bold 72px Orbitron, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tekst, 256, 52);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, depthWrite: false, fog: false }));
    s.scale.set(hoogte * 512 / 96, hoogte, 1); return s;
}
function lDeel(g, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; }
const LOBBY_DECOR = {
    rift(g, an) {   // 🌀 een grote rift achter je, 2 kleine, en zwevende rotsblokken
        [[1.5, 3.6, -7, 2.2], [-4.5, 2.2, -4.5, 0.9], [5.5, 2.6, -5, 0.7]].forEach(([x, y, z, r], i) => {
            const rift = new THREE.Group(); rift.position.set(x, y, z); g.add(rift);
            const binnen = lDeel(rift, new THREE.CircleGeometry(r, 40), lGloei('#3b0764', { transparent: true, opacity: 0.85 }), 0, 0, 0);
            const r1 = lDeel(rift, new THREE.TorusGeometry(r, r * 0.07, 8, 50), lGloei('#a855f7'), 0, 0, 0.01);
            const r2 = lDeel(rift, new THREE.TorusGeometry(r * 0.75, r * 0.04, 8, 40, Math.PI * 1.5), lGloei('#22d3ee'), 0, 0, 0.02);
            const r3 = lDeel(rift, new THREE.TorusGeometry(r * 0.5, r * 0.03, 8, 30, Math.PI), lGloei('#f0abfc'), 0, 0, 0.03);
            an(t => { r1.rotation.z = t * 0.5; r2.rotation.z = -t * (1.2 + i * 0.3); r3.rotation.z = t * 2; binnen.material.opacity = 0.7 + Math.sin(t * 3 + i) * 0.15; rift.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.04); });
        });
        for (let i = 0; i < 7; i++) {
            const steen = lDeel(g, new THREE.DodecahedronGeometry(0.2 + Math.random() * 0.35, 0), lMat('#4c1d95', { emissive: '#581c87', emissiveIntensity: 0.4 }), 0, 0, 0);
            const a0 = Math.random() * Math.PI * 2, y0 = 1 + Math.random() * 4, rr = 4 + Math.random() * 3;
            an(t => { const a = a0 + t * 0.15; steen.position.set(Math.cos(a) * rr, y0 + Math.sin(t + a0) * 0.3, -3 + Math.sin(a) * rr * 0.6); steen.rotation.x = t * 0.5; steen.rotation.y = t * 0.3; });
        }
    },
    ijs(g, an) {   // ❄️ een gigantisch kristal met iets ERIN, en ijspieken
        const kristal = lDeel(g, new THREE.OctahedronGeometry(1.6, 0), lMat('#bae6fd', { transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#0284c7', emissiveIntensity: 0.35 }), 1.5, 4, -7);
        kristal.scale.set(1, 1.8, 1);
        const binnen = lDeel(g, new THREE.BoxGeometry(0.5, 0.7, 0.4), lGloei('#0f172a'), 1.5, 4, -7);
        an(t => { kristal.rotation.y = t * 0.3; kristal.position.y = 4 + Math.sin(t) * 0.2; binnen.position.y = kristal.position.y; binnen.rotation.y = -t * 0.3; });
        for (let i = 0; i < 14; i++) {
            const a = Math.PI * (0.05 + i / 13 * 0.9), r = 6.5 + Math.random() * 2, h = 1 + Math.random() * 3;
            const piek = lDeel(g, new THREE.ConeGeometry(0.3 + Math.random() * 0.4, h, 5), lMat(i % 2 ? '#e0f2fe' : '#7dd3fc', { transparent: true, opacity: 0.8, emissive: '#0369a1', emissiveIntensity: 0.25 }), -Math.cos(a) * r, h / 2, -Math.sin(a) * r * 0.9);
            piek.rotation.z = (Math.random() - 0.5) * 0.3;
        }
    },
    ufo(g, an) {   // 🛸 het moederschip zweeft boven je, met een trekstraal
        const schip = new THREE.Group(); schip.position.set(1.2, 6.2, -6); g.add(schip);
        lDeel(schip, new THREE.SphereGeometry(3, 32, 12), lMat('#475569', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0).scale.set(1, 0.18, 1);
        lDeel(schip, new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lMat('#86efac', { transparent: true, opacity: 0.6, emissive: '#16a34a', emissiveIntensity: 0.5 }), 0, 0.3, 0);
        const lampjes = [];
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; lampjes.push(lDeel(schip, new THREE.SphereGeometry(0.1, 8, 8), lGloei('#4ade80'), Math.cos(a) * 2.8, 0, Math.sin(a) * 2.8)); }
        const straal = lDeel(g, new THREE.CylinderGeometry(0.8, 2.2, 6, 24, 1, true), lGloei('#4ade80', { transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false }), 1.2, 3, -6);
        an(t => { schip.position.y = 6.2 + Math.sin(t) * 0.25; schip.rotation.y = t * 0.2; lampjes.forEach((l, i) => { l.visible = Math.floor(t * 6 + i) % 4 !== 0; }); straal.material.opacity = 0.12 + Math.sin(t * 3) * 0.05; });
        for (let i = 0; i < 3; i++) {   // kleine ufo's die rondvliegen
            const k = new THREE.Group(); g.add(k);
            lDeel(k, new THREE.SphereGeometry(0.5, 16, 8), lMat('#94a3b8', { metalness: 0.6 }), 0, 0, 0).scale.set(1, 0.25, 1);
            lDeel(k, new THREE.SphereGeometry(0.2, 12, 8), lGloei('#a3e635'), 0, 0.08, 0);
            an(t => { const a = t * 0.5 + i * 2.1; k.position.set(Math.cos(a) * 6, 3 + i, -4 + Math.sin(a) * 3); });
        }
    },
    kroon(g, an) {   // 👑 een reuzenkroon in de lucht en kapotte zuilen
        const kroon = new THREE.Group(); kroon.position.set(1.5, 5, -7); g.add(kroon);
        lDeel(kroon, new THREE.CylinderGeometry(1.6, 1.4, 0.6, 32, 1, true), lMat('#facc15', { metalness: 0.7, roughness: 0.25, emissive: '#a16207', emissiveIntensity: 0.5, side: THREE.DoubleSide }), 0, 0, 0);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; lDeel(kroon, new THREE.ConeGeometry(0.25, 0.8, 4), lMat('#facc15', { emissive: '#a16207', emissiveIntensity: 0.5 }), Math.cos(a) * 1.5, 0.65, Math.sin(a) * 1.5); lDeel(kroon, new THREE.SphereGeometry(0.12, 8, 8), lGloei(i % 2 ? '#ef4444' : '#a855f7'), Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55); }
        an(t => { kroon.rotation.y = t * 0.4; kroon.position.y = 5 + Math.sin(t * 1.3) * 0.25; kroon.rotation.z = Math.sin(t * 0.7) * 0.1; });
        [[-4.5, -4, 3.5], [-6, -1.5, 2], [5.5, -4.5, 2.6], [7, -1, 1.4], [-2, -7, 4.5]].forEach(([x, z, h]) => {
            lDeel(g, new THREE.CylinderGeometry(0.45, 0.55, h, 10), lMat('#57534e'), x, h / 2, z);
            lDeel(g, new THREE.BoxGeometry(1.2, 0.25, 1.2), lMat('#44403c'), x, h, z).rotation.y = Math.random();
        });
    },
    kasteel(g, an) {   // 🏰 Neo Kingdom: kasteeltorens met neon kronen
        [[-5, -5, 5], [-2.5, -7, 6.5], [4, -7, 6], [6.5, -4.5, 4.5]].forEach(([x, z, h], i) => {
            lDeel(g, new THREE.BoxGeometry(1.8, h, 1.8), lMat('#57534e'), x, h / 2, z);
            lDeel(g, new THREE.ConeGeometry(1.4, 1.6, 4), lMat('#1e3a8a'), x, h + 0.8, z).rotation.y = Math.PI / 4;
            const ring = lDeel(g, new THREE.TorusGeometry(1.2, 0.06, 8, 32), lGloei(i % 2 ? '#22d3ee' : '#facc15'), x, h + 0.1, z); ring.rotation.x = Math.PI / 2;
            lDeel(g, new THREE.BoxGeometry(0.4, 0.6, 0.05), lGloei('#fde68a'), x, h * 0.65, z + 0.93);   // raampje
            const vlag = lDeel(g, new THREE.BoxGeometry(0.9, 0.5, 0.03), lGloei('#a855f7'), x + 0.45, h + 2.2, z);
            lDeel(g, new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), lMat('#d6d3d1'), x, h + 2, z);
            an(t => { ring.rotation.z = t * (i % 2 ? 1 : -1); vlag.rotation.y = Math.sin(t * 2 + i) * 0.4; });
        });
        lDeel(g, new THREE.BoxGeometry(9, 2.2, 0.8), lMat('#44403c'), 0.5, 1.1, -7.5);   // muur ertussen
        for (let i = 0; i < 9; i++) lDeel(g, new THREE.BoxGeometry(0.5, 0.5, 0.8), lMat('#44403c'), -3.5 + i, 2.45, -7.5);
    },
    glitch(g, an) {   // 👾 Glitch City: neon gebouwen en pixels die verspringen
        [[-5, -5, 5], [-3, -7.5, 7], [-0.5, -8, 4], [3, -7.5, 8], [6, -5, 5.5]].forEach(([x, z, h], i) => {
            lDeel(g, new THREE.BoxGeometry(2, h, 2), lMat('#052e16'), x, h / 2, z);
            const rand = lDeel(g, new THREE.BoxGeometry(2.05, 0.08, 2.05), lGloei(i % 2 ? '#22c55e' : '#e879f9'), x, h, z);
            for (let r = 0; r < Math.floor(h); r++) lDeel(g, new THREE.BoxGeometry(1.4, 0.15, 0.02), lGloei('#22c55e', { transparent: true, opacity: 0.5 }), x, 0.6 + r, z + 1.01);
            an(t => { rand.visible = Math.sin(t * 9 + i * 3) > -0.7; });
        });
        for (let i = 0; i < 24; i++) {
            const p = lDeel(g, new THREE.BoxGeometry(0.3, 0.3, 0.3), lGloei(i % 3 ? '#22c55e' : '#e879f9'), 0, 0, 0);
            const x0 = (Math.random() - 0.5) * 14, y0 = 1 + Math.random() * 6, z0 = -2 - Math.random() * 6;
            p.position.set(x0, y0, z0);
            an(() => { if (Math.random() < 0.03) p.position.set(x0 + (Math.random() - 0.5) * 2, y0 + (Math.random() - 0.5), z0); p.visible = Math.random() > 0.05; });
        }
    },
    oceaan(g, an) {   // 🌊 een golvende zee van code, een surfplank en springende vissen
        const zee = lDeel(g, new THREE.PlaneGeometry(26, 12, 40, 20), lGloei('#2dd4bf', { wireframe: true, transparent: true, opacity: 0.35 }), 0, 0.3, -6);
        zee.rotation.x = -Math.PI / 2;
        an(t => { const pos = zee.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 0.5 + t * 2) * 0.35 + Math.cos(pos.getY(i) * 0.6 + t) * 0.25); pos.needsUpdate = true; });
        const plank = lDeel(g, new THREE.BoxGeometry(0.6, 2.4, 0.1), lMat('#2dd4bf', { emissive: '#0f766e', emissiveIntensity: 0.5 }), -2.6, 1.2, -1.5); plank.rotation.z = 0.15;
        lDeel(g, new THREE.BoxGeometry(0.1, 2.2, 0.11), lGloei('#facc15'), -2.6, 1.2, -1.5).rotation.z = 0.15;
        for (let i = 0; i < 3; i++) {
            const vis = new THREE.Group(); g.add(vis);
            lDeel(vis, new THREE.SphereGeometry(0.25, 12, 8), lGloei(['#22c55e', '#e879f9', '#facc15'][i]), 0, 0, 0).scale.set(1.6, 0.8, 0.6);
            lDeel(vis, new THREE.ConeGeometry(0.2, 0.3, 4), lGloei(['#22c55e', '#e879f9', '#facc15'][i]), -0.45, 0, 0).rotation.z = Math.PI / 2;
            an(t => { const f = ((t * 0.4 + i / 3) % 1); vis.position.set(-5 + i * 4 + f * 2.5, 0.3 + Math.sin(f * Math.PI) * 2.2, -5 - i); vis.rotation.z = Math.cos(f * Math.PI) * 0.9; vis.visible = f < 0.95; });
        }
    },
    reboot(g, an) {   // 🔄 een reuzen-herstartknop
        const pijl = new THREE.Group(); pijl.position.set(1.5, 4.2, -7); g.add(pijl);
        lDeel(pijl, new THREE.TorusGeometry(2, 0.22, 10, 48, Math.PI * 1.6), lGloei('#22c55e'), 0, 0, 0);
        const punt = lDeel(pijl, new THREE.ConeGeometry(0.5, 0.9, 3), lGloei('#22c55e'), 2, -0.1, 0); punt.rotation.z = Math.PI;
        const knop = lDeel(g, new THREE.CylinderGeometry(1.1, 1.1, 0.3, 32), lMat('#facc15', { emissive: '#a16207', emissiveIntensity: 0.6 }), 1.5, 4.2, -7.3); knop.rotation.x = Math.PI / 2;
        lDeel(g, new THREE.TorusGeometry(0.55, 0.09, 8, 24, Math.PI * 1.6), lGloei('#14532d'), 1.5, 4.2, -7.1).rotation.z = Math.PI * 0.7;
        lDeel(g, new THREE.BoxGeometry(0.16, 0.7, 0.05), lGloei('#14532d'), 1.5, 4.55, -7.1);
        an(t => { pijl.rotation.z = -t * 0.8; knop.scale.setScalar(1 + Math.sin(t * 3) * 0.04); });
        for (let i = 0; i < 2; i++) {   // links Team Bob (blauw), rechts Team Glitch (groen)
            const paal = lDeel(g, new THREE.BoxGeometry(0.15, 4, 0.15), lGloei(i ? '#22c55e' : '#22d3ee'), i ? 6 : -4.5, 2, -4);
            an(t => { paal.scale.y = 0.6 + Math.abs(Math.sin(t * 1.5 + i)) * 0.4; paal.position.y = paal.scale.y * 2; });
        }
    },
    ogen(g, an) {   // 🟡 BOB.EXE: gouden ogen in het donker... en een flikkerend scherm met Bob
        for (let i = 0; i < 9; i++) {
            const paar = new THREE.Group(); paar.position.set((Math.random() - 0.5) * 16, 1 + Math.random() * 6, -4 - Math.random() * 5); g.add(paar);
            [-0.18, 0.18].forEach(x => lDeel(paar, new THREE.SphereGeometry(0.08, 10, 8), lGloei('#facc15'), x, 0, 0));
            const fase = Math.random() * 10;
            an(t => { paar.scale.y = (Math.sin(t * 0.7 + fase) > 0.97) ? 0.1 : 1; paar.visible = Math.sin(t * 0.3 + fase) > -0.5; });
        }
        const scherm = new THREE.Group(); scherm.position.set(1.5, 4, -7.5); g.add(scherm);
        lDeel(scherm, new THREE.BoxGeometry(4.2, 2.8, 0.2), lMat('#1c1917'), 0, 0, 0);
        const beeld = lDeel(scherm, new THREE.PlaneGeometry(3.8, 2.4), lGloei('#052e16'), 0, 0, 0.11);
        lDeel(scherm, new THREE.BoxGeometry(1.4, 1.1, 0.02), lGloei('#22c55e'), 0, 0, 0.12);   // Bob's hoofd
        lDeel(scherm, new THREE.CircleGeometry(0.13, 16), lGloei('#22d3ee'), -0.3, 0.12, 0.14);
        const goud = lDeel(scherm, new THREE.CircleGeometry(0.17, 16), lGloei('#facc15'), 0.3, 0.12, 0.14);
        const tekst = lTekst('BOB.EXE', '#facc15', 0.6); tekst.position.set(0, -1.7, 0.2); scherm.add(tekst);
        an(t => { const storing = Math.sin(t * 13) > 0.93; beeld.material.color.set(storing ? '#422006' : '#052e16'); scherm.position.x = 1.5 + (storing ? 0.08 : 0); goud.scale.setScalar(1 + Math.max(0, Math.sin(t * 4)) * 0.4); });
    },
    klokken(g, an) {   // ⏳ zwevende klokken (sommige lopen achteruit!) en glasscherven
        [[1.5, 4.5, -7, 1.8, 1], [-4.5, 3, -5, 0.9, -3], [5.8, 3.2, -5.5, 1, 6], [-2, 6, -7, 0.7, -0.5], [4, 6.2, -7.5, 0.6, 12]].forEach(([x, y, z, r, v], i) => {
            const klok = new THREE.Group(); klok.position.set(x, y, z); g.add(klok);
            lDeel(klok, new THREE.CircleGeometry(r, 40), lGloei('#0f172a'), 0, 0, 0);
            lDeel(klok, new THREE.TorusGeometry(r, r * 0.08, 8, 40), lMat('#facc15', { metalness: 0.7, emissive: '#a16207', emissiveIntensity: 0.4 }), 0, 0, 0);
            for (let s = 0; s < 12; s++) { const a = s / 12 * Math.PI * 2; lDeel(klok, new THREE.BoxGeometry(r * 0.05, r * 0.15, 0.01), lGloei('#facc15'), Math.sin(a) * r * 0.85, Math.cos(a) * r * 0.85, 0.01).rotation.z = -a; }
            const uur = lDeel(klok, new THREE.BoxGeometry(r * 0.08, r * 0.55, 0.01), lGloei('#fde68a'), 0, 0, 0.02); uur.geometry.translate(0, r * 0.25, 0);
            const min = lDeel(klok, new THREE.BoxGeometry(r * 0.05, r * 0.8, 0.01), lGloei('#38bdf8'), 0, 0, 0.03); min.geometry.translate(0, r * 0.38, 0);
            an(t => { min.rotation.z = -t * v; uur.rotation.z = -t * v / 12; klok.position.y = y + Math.sin(t + i) * 0.2; klok.rotation.y = Math.sin(t * 0.5 + i) * 0.3; });
        });
        for (let i = 0; i < 12; i++) {
            const scherf = lDeel(g, new THREE.TetrahedronGeometry(0.15 + Math.random() * 0.2, 0), lMat('#bae6fd', { transparent: true, opacity: 0.7, emissive: '#38bdf8', emissiveIntensity: 0.5 }), (Math.random() - 0.5) * 14, 1 + Math.random() * 6, -2 - Math.random() * 6);
            an(t => { scherf.rotation.x = t + i; scherf.rotation.y = t * 0.7; });
        }
    },
    masker(g, an) {   // 🎭 UNMASKED: een theater met gordijnen, spotlights en de capuchon van de Rift Hunter
        [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) lDeel(g, new THREE.CylinderGeometry(0.35, 0.35, 8, 10), lMat('#7f1d1d'), 1.5 + s * (3 + i * 0.6), 4, -7.5 + i * 0.05); });
        lDeel(g, new THREE.BoxGeometry(12, 1, 0.5), lMat('#7f1d1d'), 1.5, 7.7, -7.4);
        const kap = new THREE.Group(); kap.position.set(1.5, 3.8, -7); g.add(kap);
        lDeel(kap, new THREE.SphereGeometry(1.2, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), lMat('#0f172a', { side: THREE.DoubleSide, roughness: 0.9 }), 0, 0, 0);
        lDeel(kap, new THREE.CircleGeometry(0.85, 24), lGloei('#020617'), 0, -0.1, 0.55);
        const ogen = [-0.3, 0.3].map(x => lDeel(kap, new THREE.SphereGeometry(0.1, 10, 8), lGloei('#22d3ee'), x, 0, 0.62));
        const vraag = skinSprite('?', '#c084fc', 1.4); vraag.position.set(1.5, 6, -6.8); g.add(vraag);
        an(t => { kap.position.y = 3.8 + Math.sin(t) * 0.15; ogen.forEach(o => { o.scale.y = Math.sin(t * 0.9) > 0.96 ? 0.1 : 1; }); vraag.position.y = 6 + Math.sin(t * 2) * 0.15; });
        [['#22d3ee', -4], ['#c084fc', 7]].forEach(([c, x], i) => {
            const lamp = new THREE.Group(); lamp.position.set(x, 8, -3); g.add(lamp);
            const kegel = lDeel(lamp, new THREE.ConeGeometry(1.4, 9, 24, 1, true), lGloei(c, { transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }), 0, -4.5, 0);
            void kegel;
            an(t => { lamp.rotation.z = Math.sin(t * 0.6 + i * 2) * 0.45 + (i ? 0.35 : -0.35); });
        });
    },
    iris(g, an) {   // 👁️ THE RED EYE: een reuzenoog dat je volgt, met een rode zoekstraal
        const oog = new THREE.Group(); oog.position.set(1.5, 4.5, -7.5); g.add(oog);
        lDeel(oog, new THREE.SphereGeometry(2, 28, 20), lGloei('#64748b'), 0, 0, 0);
        const iris = lDeel(oog, new THREE.SphereGeometry(1.3, 24, 16), lGloei('#b91c1c'), 0, 0, 0.9);
        lDeel(oog, new THREE.SphereGeometry(0.5, 16, 12), lGloei('#000'), 0, 0, 1.8);
        const straal = lDeel(g, new THREE.ConeGeometry(2.5, 12, 24, 1, true), lGloei('#ef4444', { transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }), 1.5, 4.5, -4);
        an(t => { oog.lookAt(camera.position); iris.scale.setScalar(1 + Math.sin(t * 2) * 0.08); straal.rotation.z = Math.PI / 2 + Math.sin(t * 0.8) * 0.6; straal.rotation.x = 0.3; });
    },
    wissen(g, an) {   // 🗑️ DELETE MODE: blokken die verdwijnen en terugkomen
        for (let i = 0; i < 30; i++) {
            const b = lDeel(g, new THREE.BoxGeometry(0.8, 0.8, 0.8), lMat(['#22c55e', '#78716c', '#8b5a2b', '#f8fafc'][i % 4]), (Math.random() - 0.5) * 14, 0.5 + Math.random() * 6, -2 - Math.random() * 6);
            const fase = Math.random() * 10;
            an(t => { const v = (Math.sin(t * 0.8 + fase) + 1) / 2; b.scale.setScalar(Math.max(0.01, v)); b.material.emissive && b.material.emissive.set(v < 0.3 ? '#7f1d1d' : '#000'); });
        }
        const tekst = lTekst('DELETING... 97%', '#ef4444', 0.55); tekst.position.set(1.5, 6.5, -7); g.add(tekst);
    },
    servers(g, an) {   // 🖥️ SERVER CORE: serverkasten met knipperende lampjes en datastromen
        [-5, -3, 4, 6].forEach((x, i) => {
            lDeel(g, new THREE.BoxGeometry(1.6, 5, 1.2), lMat('#1e293b'), x, 2.5, -6);
            for (let l = 0; l < 10; l++) { const lamp = lDeel(g, new THREE.BoxGeometry(0.25, 0.1, 0.02), lGloei(l % 3 ? '#22c55e' : '#ef4444'), x - 0.4 + (l % 3) * 0.4, 0.6 + Math.floor(l / 3) * 1.1, -5.39); an(t => { lamp.visible = Math.sin(t * (2 + l) + i + l) > -0.2; }); }
        });
        for (let i = 0; i < 12; i++) { const d = lDeel(g, new THREE.BoxGeometry(0.08, 0.6, 0.08), lGloei('#22d3ee'), -2 + (i % 4), 0, -6.5); an(t => { d.position.y = ((t * 3 + i * 0.7) % 8); }); }
    },
    irisblauw(g, an) {   // 💙 REBOOT IRIS: het oog is blauw geworden, met hartjes
        const oog = new THREE.Group(); oog.position.set(1.5, 4.5, -7.5); g.add(oog);
        lDeel(oog, new THREE.SphereGeometry(2, 28, 20), lGloei('#64748b'), 0, 0, 0);
        lDeel(oog, new THREE.SphereGeometry(1.3, 24, 16), lGloei('#1d4ed8'), 0, 0, 0.9);
        lDeel(oog, new THREE.SphereGeometry(0.5, 16, 12), lGloei('#0b1120'), 0, 0, 1.8);
        an(t => { oog.lookAt(camera.position); oog.position.y = 4.5 + Math.sin(t) * 0.2; });
        for (let i = 0; i < 8; i++) { const h = lTekst('💙', '#93c5fd', 0.7); h.position.set((Math.random() - 0.5) * 12, 1, -3 - Math.random() * 4); g.add(h); const fase = Math.random() * 10; an(t => { h.position.y = 1 + ((t * 0.6 + fase) % 7); }); }
    },
    code(g, an) {   // 💾 HELLO WORLD: een oude groene computer met vallende 0'en en 1'en
        const kast = lDeel(g, new THREE.BoxGeometry(4, 3, 1.5), lMat('#1f2937'), 0, 3.5, -8);
        lDeel(g, new THREE.BoxGeometry(3.2, 2.2, 0.05), lGloei('#052e16'), 0, 3.6, -7.22);
        const tekst = lTekst('HELLO WORLD_', '#22c55e', 0.5); tekst.position.set(0, 3.8, -7.1); g.add(tekst); an(t => { tekst.material.opacity = Math.sin(t * 4) > 0 ? 1 : 0.6; });
        for (let i = 0; i < 18; i++) { const b = lTekst(i % 3 ? '1' : '0', i % 3 ? '#22c55e' : '#facc15', 0.6); b.position.set((Math.random() - 0.5) * 14, 0, -2 - Math.random() * 7); g.add(b); const f = Math.random() * 10; an(t => { b.position.y = 8 - ((t * 1.5 + f) % 8); }); }
        void kast;
    },
    pixels(g, an) {   // 👾 PIXEL WORLD: een reuzen pixel-monster en zwevende blokjes
        const PATROON = ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'];
        const monster = new THREE.Group(); monster.position.set(0, 5, -9); g.add(monster);
        PATROON.forEach((rij, r) => [...rij].forEach((b, k) => { if (b === '1') lDeel(monster, new THREE.BoxGeometry(0.42, 0.42, 0.42), lGloei('#f472b6'), (k - 5) * 0.45, (4 - r) * 0.45, 0); }));
        an(t => { monster.position.y = 5 + Math.sin(t * 1.5) * 0.3; monster.position.x = Math.sin(t * 0.5) * 1.5; });
        for (let i = 0; i < 20; i++) { const c = lDeel(g, new THREE.BoxGeometry(0.4, 0.4, 0.4), lGloei(['#22d3ee', '#facc15', '#22c55e', '#f472b6'][i % 4]), (Math.random() - 0.5) * 14, 1 + Math.random() * 5, -2 - Math.random() * 7); const f = Math.random() * 10; an(t => { c.rotation.y = t + f; c.position.y += Math.sin(t * 2 + f) * 0.004; }); }
    },
    blauwdruk(g, an) {   // ✏️ THE CREATOR: een blauwdruk van Bob en een reuzenpotlood dat tekent
        const vel = lDeel(g, new THREE.PlaneGeometry(9, 5.5), lGloei('#1e40af'), 0, 3.8, -9);
        for (let i = -4; i <= 4; i++) lDeel(g, new THREE.BoxGeometry(0.02, 5.4, 0.01), lGloei('#3b82f6'), i, 3.8, -8.98);
        for (let j = 0; j < 6; j++) lDeel(g, new THREE.BoxGeometry(8.9, 0.02, 0.01), lGloei('#3b82f6'), 0, 1.3 + j, -8.98);
        lDeel(g, new THREE.BoxGeometry(1.6, 1.3, 0.02), lGloei('#bfdbfe', { transparent: true, opacity: 0.6 }), 0, 4.6, -8.95); lDeel(g, new THREE.BoxGeometry(1.2, 1.6, 0.02), lGloei('#bfdbfe', { transparent: true, opacity: 0.6 }), 0, 3.0, -8.95);   // de tekening van Bob
        const titel = lTekst('PROJECT: BOB', '#f8fafc', 0.5); titel.position.set(0, 6.1, -8.9); g.add(titel);
        const potlood = new THREE.Group(); g.add(potlood);
        lDeel(potlood, new THREE.CylinderGeometry(0.18, 0.18, 2.4, 8), lMat('#facc15'), 0, 0, 0); lDeel(potlood, new THREE.ConeGeometry(0.18, 0.5, 8), lMat('#fde68a'), 0, -1.45, 0);
        an(t => { potlood.position.set(2.5 + Math.sin(t) * 1.2, 4 + Math.cos(t * 1.3) * 0.8, -8.2); potlood.rotation.z = 0.5; });
        void vel;
    },
    bob50(g, an) {   // 💚 BOB REBORN: een reuzen Bob 5.0-hoofd met pixels in alle kleuren
        const kop = new THREE.Group(); kop.position.set(0, 4.5, -8.5); g.add(kop);
        lDeel(kop, new THREE.BoxGeometry(3.2, 2.5, 2.5), lMat('#22c55e'), 0, 0, 0);
        [-0.7, 0.7].forEach(x => lDeel(kop, new THREE.BoxGeometry(0.55, 0.55, 0.05), lGloei('#facc15'), x, 0.25, 1.27));
        lDeel(kop, new THREE.BoxGeometry(1.4, 0.2, 0.05), lGloei('#14532d'), 0, -0.6, 1.27);
        const ring = lDeel(kop, new THREE.TorusGeometry(1.5, 0.1, 8, 40), lGloei('#facc15'), 0, 1.9, 0); ring.rotation.x = Math.PI / 2;
        const t50 = lTekst('BOB 5.0', '#facc15', 0.6); t50.position.set(0, 2.6, -8.5); g.add(t50);
        an(t => { kop.rotation.y = Math.sin(t * 0.6) * 0.3; kop.position.y = 4.5 + Math.sin(t) * 0.2; });
        for (let i = 0; i < 16; i++) { const p = lDeel(g, new THREE.BoxGeometry(0.3, 0.3, 0.3), lGloei(['#22c55e', '#facc15', '#3b82f6', '#f472b6', '#a855f7'][i % 5]), 0, 0, 0); const f = i / 16 * Math.PI * 2; an(t => { p.position.set(Math.cos(t * 0.7 + f) * 5, 3 + Math.sin(t * 2 + f) * 1.2, -7 + Math.sin(t * 0.7 + f) * 2); }); }
    },
    omega(g, an) {   // 👑 OMEGA BOB: een gouden Ω met een rood oog, een kroon en stralen
        const om = new THREE.Group(); om.position.set(1.5, 4.3, -7.5); g.add(om);
        lDeel(om, new THREE.TorusGeometry(1.9, 0.28, 12, 48, Math.PI * 1.6), lMat('#facc15', { metalness: 0.7, roughness: 0.2, emissive: '#a16207', emissiveIntensity: 0.6 }), 0, 0, 0).rotation.z = -Math.PI * 0.3;
        [-1, 1].forEach(s => lDeel(om, new THREE.BoxGeometry(1.1, 0.3, 0.3), lMat('#facc15', { emissive: '#a16207', emissiveIntensity: 0.6 }), s * 1.75, -1.75, 0));
        const oog = lDeel(om, new THREE.SphereGeometry(0.45, 20, 14), lGloei('#ef4444'), 0, 0.1, 0.2);
        for (let i = 0; i < 5; i++) lDeel(om, new THREE.ConeGeometry(0.22, i === 2 ? 0.9 : 0.6, 4), lMat('#facc15', { emissive: '#a16207', emissiveIntensity: 0.6 }), -0.9 + i * 0.45, 2.6, 0);
        const stralen = new THREE.Group(); stralen.position.copy(om.position); stralen.position.z -= 0.4; g.add(stralen);
        for (let i = 0; i < 16; i++) { const s = lDeel(stralen, new THREE.BoxGeometry(0.12, 7, 0.02), lGloei('#fde047', { transparent: true, opacity: 0.18, depthWrite: false }), 0, 0, 0); s.rotation.z = i / 16 * Math.PI; }
        an(t => { oog.scale.setScalar(1 + Math.sin(t * 3) * 0.15); om.position.y = 4.3 + Math.sin(t) * 0.15; stralen.rotation.z = t * 0.15; });
        [[-4.5, -4.5], [6, -4.5]].forEach(([x, z]) => lDeel(g, new THREE.CylinderGeometry(0.5, 0.6, 5, 12), lMat('#a16207', { metalness: 0.6, emissive: '#422006', emissiveIntensity: 0.5 }), x, 2.5, z));
    }
};

// ---------------------------------------------------------------------
// 🏗️ de kamer bouwen: koepel (lucht) + vloer + decor + deeltjes
// ---------------------------------------------------------------------
function bouwSeizoenLobby(thema) {
    const g = new THREE.Group(), anims = [], an = f => anims.push(f);
    g.userData.anims = anims;
    // 🌌 de koepel: een bol waar je IN staat, met een kleurverloop van boven naar beneden
    const doek = document.createElement('canvas'); doek.width = 4; doek.height = 256;
    const c = doek.getContext('2d'), verloop = c.createLinearGradient(0, 0, 0, 256);
    verloop.addColorStop(0, thema.lucht[0]); verloop.addColorStop(0.5, thema.lucht[1]); verloop.addColorStop(0.58, thema.lucht[2]); verloop.addColorStop(1, thema.lucht[2]);
    c.fillStyle = verloop; c.fillRect(0, 0, 4, 256);
    const koepel = new THREE.Mesh(new THREE.SphereGeometry(12, 32, 20), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(doek), side: THREE.BackSide, fog: false, depthWrite: false }));
    koepel.renderOrder = -1; g.add(koepel);
    if (thema.sterren) {
        const pos = new Float32Array(300 * 3);
        for (let i = 0; i < 300; i++) { const a = Math.random() * Math.PI * 2, h = Math.random() * 0.9 + 0.05; pos[i * 3] = Math.cos(a) * 11.5 * Math.cos(h); pos[i * 3 + 1] = Math.sin(h) * 11.5; pos[i * 3 + 2] = Math.sin(a) * 11.5 * Math.cos(h); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.08, fog: false })));
    }
    // 🟫 de vloer met neon-ringen
    const vloer = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.MeshStandardMaterial({ color: thema.vloer, roughness: 0.5, metalness: 0.3, fog: false }));
    vloer.rotation.x = -Math.PI / 2; vloer.position.y = 0.005; vloer.receiveShadow = true; g.add(vloer);
    [2.2, 3.6, 5.4, 7.6].forEach((r, i) => { const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.04, 64), lGloei(thema.ring[i % 2], { transparent: true, opacity: 0.45 - i * 0.07 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; g.add(ring); an(t => { ring.material.opacity = (0.45 - i * 0.07) * (0.7 + Math.sin(t * 2 - i) * 0.3); }); });
    // ✨ deeltjes (ze stijgen op, vallen als sneeuw, of zweven)
    const [dKleur, dSoort] = thema.deeltjes, N = 160, dp = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { dp[i * 3] = (Math.random() - 0.5) * 18; dp[i * 3 + 1] = Math.random() * 9; dp[i * 3 + 2] = -9 + Math.random() * 12; }
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const deeltjes = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: dKleur, size: dSoort === 'neer' ? 0.09 : 0.07, transparent: true, opacity: 0.85, fog: false, depthWrite: false }));
    g.add(deeltjes);
    an((t, dt) => {
        const p = dGeo.attributes.position;
        for (let i = 0; i < N; i++) {
            let y = p.getY(i);
            if (dSoort === 'op') y += dt * (0.4 + (i % 5) * 0.12);
            else if (dSoort === 'neer') { y -= dt * (0.6 + (i % 4) * 0.15); p.setX(i, p.getX(i) + Math.sin(t + i) * dt * 0.2); }
            else y += Math.sin(t * 0.8 + i) * dt * 0.25;
            if (y > 9) y = 0; if (y < 0) y = 9;
            p.setY(i, y);
        }
        p.needsUpdate = true;
    });
    try { LOBBY_DECOR[thema.decor](g, an); } catch (e) { /* een kapot decor mag de lobby nooit kapot maken */ }
    g.visible = false;
    scene.add(g);
    return g;
}

// ---------------------------------------------------------------------
// 🔁 aan/uit: in de lobby de kamer laten zien en de arena erachter verstoppen
// ---------------------------------------------------------------------
let seizoenLobbyGroep = null, seizoenLobbyId = null, seizoenLobbyAan = false, lobbyVerstopt = [], lobbyOpnieuwVerstoppen = false, lobbyRingOud = null;
function lobbyArenaVerstoppen() {
    const blijf = new Set([podium, seizoenLobbyGroep, spelerRobot, camera, ...vijanden, ...(typeof levensBalken !== 'undefined' ? levensBalken : []),
        ...Object.values(typeof vormModellen !== 'undefined' ? vormModellen : {}), ...lobbyVrienden.map(v => v.model)]);
    scene.children.forEach(d => {
        if (blijf.has(d) || d.isLight || d.isCamera || d.isSprite || !d.visible) return;
        lobbyVerstopt.push(d); d.visible = false;
    });
}
function lobbyArenaTerug() { lobbyVerstopt.forEach(d => { if (d.parent === scene) d.visible = true; }); lobbyVerstopt = []; }
function zetLobbyKleuren(thema) {   // de ringen van het podium en de balk bovenin in de kleuren van het seizoen
    const ringen = podium.children.filter(d => d.isMesh && d.geometry && d.geometry.type === 'TorusGeometry');
    if (!lobbyRingOud) lobbyRingOud = ringen.map(r => r.material.color.clone());
    ringen.forEach((r, i) => r.material.color.set(thema ? thema.ring[i % 2] : lobbyRingOud[i]));
    let st = document.getElementById('seizoenLobbyStijl');
    if (!st) { st = document.createElement('style'); st.id = 'seizoenLobbyStijl'; document.head.appendChild(st); }
    st.textContent = thema ? `body.lobby #lobbyBalk { border-bottom-color: ${thema.ring[0]}; box-shadow: 0 2px 18px ${thema.ring[0]}55; }
        body.lobby #seizoenBadge { display: flex; border-color: ${thema.ring[0]}; } #seizoenBadge b { color: ${thema.ring[0]}; }` : '';
}
function tekenSeizoenBadge(id) {
    let b = document.getElementById('seizoenBadge');
    if (!b) {
        b = document.createElement('div'); b.id = 'seizoenBadge'; document.body.appendChild(b);
        b.addEventListener('click', e => { e.stopPropagation(); const k = document.querySelector('[data-lobbynav="seizoen"]'); if (k) k.click(); });
    }
    const s = typeof LIVE_SEASONS !== 'undefined' ? LIVE_SEASONS[id] : null, sp = SEIZOEN_SPEL[id];
    b.innerHTML = `<span>${sp ? sp.icoon : '🌀'}</span><div>${s ? `<small>CHAPTER ${s.chapter} • SEASON ${s.season}</small>` : ''}<b>${s ? s.name : sp ? sp.naam : ''}</b></div>`;
}
function seizoenLobbyFrame(aan, dt) {
    const id = typeof seizoenNuId === 'function' ? seizoenNuId() : null, thema = SEIZOEN_LOBBY[id];
    if (aan && thema) {
        if (seizoenLobbyId !== id) {   // (een ander seizoen: de oude kamer weg, een nieuwe bouwen)
            if (seizoenLobbyGroep) { scene.remove(seizoenLobbyGroep); if (seizoenLobbyAan) { lobbyArenaTerug(); seizoenLobbyAan = false; } }
            seizoenLobbyGroep = bouwSeizoenLobby(thema); seizoenLobbyId = id;
        }
        if (!seizoenLobbyAan) { seizoenLobbyAan = true; seizoenLobbyGroep.visible = true; lobbyArenaVerstoppen(); zetLobbyKleuren(thema); tekenSeizoenBadge(id); }
        if (lobbyOpnieuwVerstoppen) { lobbyOpnieuwVerstoppen = false; lobbyArenaVerstoppen(); }
        const t = performance.now() / 1000;
        seizoenLobbyGroep.userData.anims.forEach(f => { try { f(t, Math.min(0.05, dt || 1 / 60)); } catch (e) { /* */ } });
    } else if (seizoenLobbyAan) {
        seizoenLobbyAan = false;
        if (seizoenLobbyGroep) seizoenLobbyGroep.visible = false;
        lobbyArenaTerug(); zetLobbyKleuren(null);
    }
}
{
    const oud = lobbyFrame;
    lobbyFrame = function (dt) { oud(dt); seizoenLobbyFrame(document.body.classList.contains('lobby'), dt); };
    const oudArena = arenaExtra;   // kiest iemand een andere arena terwijl je in de lobby bent? dan die ook verstoppen
    arenaExtra = function (id) { oudArena(id); if (seizoenLobbyAan) lobbyOpnieuwVerstoppen = true; };
}
const seizoenLobbyCss = document.createElement('style');
seizoenLobbyCss.textContent = `
    #seizoenBadge { display: none; position: fixed; left: 16px; top: 68px; z-index: 4; align-items: center; gap: 10px; padding: 6px 14px 6px 10px; cursor: pointer;
        background: rgba(2, 6, 23, 0.72); border: 2px solid #a855f7; border-radius: 12px; font-family: Orbitron, sans-serif; color: #e2e8f0; }
    #seizoenBadge span { font-size: 26px; } #seizoenBadge small { display: block; font-size: 9px; letter-spacing: 2px; color: #94a3b8; }
    #seizoenBadge b { font-size: 13px; letter-spacing: 2px; } #seizoenBadge:hover { transform: scale(1.04); }
    body:not(.lobby) #mmThemaLabel { display: none; }   /* 🎨 het thema-week-label alleen in de lobby (in een potje zit het in de weg) */
    @media (max-width: 900px), (max-height: 560px) { #seizoenBadge { top: 62px; left: 10px; padding: 4px 10px 4px 8px; } #seizoenBadge span { font-size: 18px; } #seizoenBadge b { font-size: 10px; } }`;
document.head.appendChild(seizoenLobbyCss);
