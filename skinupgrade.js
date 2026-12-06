'use strict';
// =====================================================================
// ✨ SKIN UPGRADE: alle robot-skins (behalve de standaard-robot en Evil Bob) zijn nu VEEL mooier:
//   • een gloeiende aura-ring onder je voeten + zwevende deeltjes in de kleuren van de skin
//   • extra details en dingen die BEWEGEN (capes die wapperen, dingen die om je heen draaien, knipperende lampjes)
//   • elke skin een eigen speciaal ding (papegaai, radar, zwiepende staart, zwevende code...)
// Hoe? We "pakken" maakVormModel in: eerst het gewone model, dan plakken we de upgrade erop.
// Elke frame laten we alle zichtbare skins hun animatie doen (userData.anims).
// =====================================================================
const SKIN_STIJL = {   // [aura-kleur 1, aura-kleur 2, deeltjes-kleur]
    tank: ['#facc15', '#4d7c0f', '#fde047'], ninja: ['#ef4444', '#111827', '#f87171'], piraat: ['#facc15', '#78350f', '#fde047'],
    ridder: ['#60a5fa', '#facc15', '#bfdbfe'], alien: ['#4ade80', '#a855f7', '#86efac'], dino: ['#f97316', '#15803d', '#fdba74'],
    riftHunter: ['#22d3ee', '#c084fc', '#a5f3fc'], dev: ['#22c55e', '#052e16', '#4ade80'],
    neoKnight: ['#facc15', '#22d3ee', '#fef08a'], glitchScout: ['#22c55e', '#e879f9', '#86efac'], pixelBob: ['#22c55e', '#facc15', '#bbf7d0'],
    hacker: ['#22c55e', '#0f172a', '#4ade80'], surfBot: ['#2dd4bf', '#f97316', '#99f6e4'], deepSea: ['#2dd4bf', '#e879f9', '#99f6e4'],
    rebootBob: ['#facc15', '#ffffff', '#fef9c3'], theGlitch: ['#22c55e', '#e879f9', '#22c55e']
};
const sMat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.6, roughness: 0.35, ...extra });
const sGloei = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, ...extra });
function sDeel(ouder, geo, mat, x, y, z) { const d = new THREE.Mesh(geo, mat); d.position.set(x, y, z); d.castShadow = true; ouder.add(d); return d; }
const anim = (model, f) => { (model.userData.anims = model.userData.anims || []).push(f); };

/** 🌀 een gloeiende aura-ring onder de voeten (draait en pulseert) */
function skinAura(model, k1, k2) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 8, 48), sGloei(k1, { transparent: true, opacity: 0.85 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.03; model.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.02, 8, 40, Math.PI * 1.4), sGloei(k2, { transparent: true, opacity: 0.8 }));
    ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.04; model.add(ring2);
    const vlek = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), sGloei(k1, { transparent: true, opacity: 0.12, depthWrite: false }));
    vlek.rotation.x = -Math.PI / 2; vlek.position.y = 0.02; model.add(vlek);
    anim(model, t => { ring.rotation.z = t * 1.2; ring2.rotation.z = -t * 2; const p = 1 + Math.sin(t * 3) * 0.06; ring.scale.set(p, p, p); vlek.material.opacity = 0.1 + Math.sin(t * 3) * 0.05; });
}
/** ✨ zwevende deeltjes die langzaam om de robot heen omhoog cirkelen */
function skinDeeltjes(model, kleur, aantal = 8) {
    const deeltjes = [];
    for (let i = 0; i < aantal; i++) {
        const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), sGloei(kleur, { transparent: true }));
        d.userData = { a: i / aantal * Math.PI * 2, h: Math.random() * 2, r: 0.5 + Math.random() * 0.25, v: 0.3 + Math.random() * 0.3 };
        model.add(d); deeltjes.push(d);
    }
    anim(model, (t, dt) => deeltjes.forEach(d => {
        const u = d.userData; u.h += dt * u.v; if (u.h > 2.3) u.h = 0;
        d.position.set(Math.cos(u.a + t * 0.8) * u.r, u.h, Math.sin(u.a + t * 0.8) * u.r);
        d.material.opacity = Math.sin(u.h / 2.3 * Math.PI); d.rotation.y = t * 3;
    }));
}
/** 🦸 een cape op de rug die wappert */
function skinCape(model, kleur, y = 1.45, lengte = 0.9, breed = 0.55) {
    const cape = new THREE.Group(); cape.position.set(0, y, 0.22); model.add(cape);
    const doek = new THREE.Mesh(new THREE.PlaneGeometry(breed, lengte, 1, 6), new THREE.MeshStandardMaterial({ color: kleur, side: THREE.DoubleSide, roughness: 0.8 }));
    doek.position.y = -lengte / 2; doek.castShadow = true; cape.add(doek);
    const pos = doek.geometry.attributes.position, basis = Array.from({ length: pos.count }, (_, i) => pos.getY(i));
    anim(model, t => {
        cape.rotation.x = 0.15 + Math.sin(t * 2) * 0.06;
        for (let i = 0; i < pos.count; i++) { const diep = (lengte / 2 - basis[i]) / lengte; pos.setZ(i, Math.sin(t * 4 + diep * 4) * 0.06 * diep); }
        pos.needsUpdate = true;
    });
    return cape;
}
/** 🪐 dingen die om de robot heen draaien */
function skinBanen(model, maak, aantal, straal, hoogte, snelheid) {
    const items = Array.from({ length: aantal }, () => { const m = maak(); model.add(m); return m; });
    anim(model, t => items.forEach((m, i) => { const a = t * snelheid + i / aantal * Math.PI * 2; m.position.set(Math.cos(a) * straal, hoogte + Math.sin(t * 2 + i) * 0.08, Math.sin(a) * straal); m.rotation.y = -a; }));
    return items;
}
/** een plaatje met tekst of een emoji (voor zwevende code, hartjes...) */
function skinSprite(tekst, kleur, grootte = 0.25) {
    const doek = document.createElement('canvas'); doek.width = 64; doek.height = 64;
    const c = doek.getContext('2d'); c.fillStyle = kleur; c.font = 'bold 44px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tekst, 32, 34);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, depthWrite: false }));
    s.scale.set(grootte, grootte, 1); return s;
}

// ---------------------------------------------------------------------
// 🎨 PER SKIN: de extra details en het speciale ding
// ---------------------------------------------------------------------
const SKIN_EXTRA = {
    tank(m) {   // 🛡️ draaiende radarschotel, knipperende lampen, uitlaten met rook, een vlaggetje
        const radar = new THREE.Group(); radar.position.set(0, 1.7, 0.1); m.add(radar);
        sDeel(radar, new THREE.CylinderGeometry(0.02, 0.02, 0.25, 6), sMat('#57534e'), 0, 0, 0);
        const schotel = sDeel(radar, new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.5), sMat('#d6d3d1', { side: THREE.DoubleSide }), 0, 0.15, 0); schotel.rotation.x = Math.PI / 2;
        const lamp1 = sDeel(m, new THREE.SphereGeometry(0.05, 8, 8), sGloei('#ef4444'), -0.45, 1.18, -0.5), lamp2 = sDeel(m, new THREE.SphereGeometry(0.05, 8, 8), sGloei('#facc15'), 0.45, 1.18, -0.5);
        [-0.3, 0.3].forEach(x => sDeel(m, new THREE.CylinderGeometry(0.06, 0.06, 0.3, 8), sMat('#292524'), x, 1.05, 0.55).rotation.x = Math.PI / 2);
        const vlag = sDeel(m, new THREE.PlaneGeometry(0.25, 0.15), sGloei('#facc15', { side: THREE.DoubleSide }), 0.15, 2.05, 0.1);
        sDeel(m, new THREE.CylinderGeometry(0.01, 0.01, 0.45, 6), sMat('#a8a29e'), 0.02, 1.95, 0.1);
        const rook = skinBanen(m, () => { const r = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), sGloei('#a8a29e', { transparent: true, opacity: 0.5 })); return r; }, 0, 0, 0, 0);
        void rook;
        anim(m, t => { radar.rotation.y = t * 2.5; lamp1.visible = Math.sin(t * 6) > 0; lamp2.visible = Math.sin(t * 6) <= 0; vlag.rotation.y = Math.sin(t * 5) * 0.4; });
    },
    ninja(m) {   // 🥷 een wapperende rode sjaal, gloeiende ogen, een draaiende shuriken, een tweede zwaard
        const sjaal = skinCape(m, '#b91c1c', 1.55, 0.7, 0.18); sjaal.position.x = 0.12;
        sDeel(m, new THREE.TorusGeometry(0.2, 0.05, 8, 20), sMat('#b91c1c'), 0, 1.55, 0).rotation.x = Math.PI / 2;
        const ogen = [-0.07, 0.07].map(x => sDeel(m, new THREE.SphereGeometry(0.03, 8, 8), sGloei('#fca5a5'), x, 1.73, -0.2));
        const zwaard = sDeel(m, new THREE.BoxGeometry(0.05, 0.9, 0.03), sMat('#e5e7eb', { metalness: 0.95 }), -0.18, 1.35, 0.2); zwaard.rotation.z = -0.6;
        const shuriken = new THREE.Group(); shuriken.position.set(-0.35, 0.95, -0.1); m.add(shuriken);
        for (let i = 0; i < 4; i++) { const p = sDeel(shuriken, new THREE.ConeGeometry(0.04, 0.16, 3), sMat('#d1d5db', { metalness: 0.95 }), 0, 0, 0); p.rotation.z = i * Math.PI / 2; p.position.set(Math.cos(i * Math.PI / 2) * 0.07, Math.sin(i * Math.PI / 2) * 0.07, 0); }
        anim(m, t => { shuriken.rotation.z = t * 10; ogen.forEach(o => { o.scale.setScalar(1 + Math.sin(t * 5) * 0.3); }); });
    },
    piraat(m) {   // 🦜 een papegaai op zijn schouder (die met zijn kop knikt), gouden munten die om hem heen draaien
        const papegaai = new THREE.Group(); papegaai.position.set(0.32, 1.55, 0); m.add(papegaai);
        sDeel(papegaai, new THREE.SphereGeometry(0.09, 10, 8), sMat('#16a34a'), 0, 0.08, 0).scale.set(0.9, 1.2, 1);
        const kop = sDeel(papegaai, new THREE.SphereGeometry(0.07, 10, 8), sMat('#dc2626'), 0, 0.22, -0.02);
        sDeel(kop, new THREE.ConeGeometry(0.03, 0.08, 6), sMat('#facc15'), 0, -0.01, -0.07).rotation.x = -Math.PI / 2;
        sDeel(kop, new THREE.SphereGeometry(0.015, 6, 6), sGloei('#000000'), 0.04, 0.02, -0.04);
        sDeel(papegaai, new THREE.BoxGeometry(0.04, 0.16, 0.06), sMat('#2563eb'), 0, -0.04, 0.08).rotation.x = 0.5;
        const veer = sDeel(m, new THREE.ConeGeometry(0.03, 0.4, 6), sGloei('#f5f5f4'), -0.2, 2.15, 0); veer.rotation.z = 0.6;
        skinBanen(m, () => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 14), sMat('#facc15', { metalness: 1, roughness: 0.2, emissive: '#a16207', emissiveIntensity: 0.4 })); c.rotation.x = Math.PI / 2; return c; }, 5, 0.7, 1.1, 1.5);
        anim(m, t => { kop.rotation.x = Math.max(0, Math.sin(t * 3)) * 0.5; papegaai.rotation.y = Math.sin(t * 0.7) * 0.4; });
    },
    ridder(m) {   // ⚔️ een koninklijke cape, een gloeiend zwaard, schouderplaten met goud
        skinCape(m, '#1e3a8a', 1.5, 1.0, 0.6);
        [-0.42, 0.42].forEach(x => { sDeel(m, new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), sMat('#e5e7eb', { metalness: 0.95, roughness: 0.2 }), x, 1.45, 0); sDeel(m, new THREE.TorusGeometry(0.16, 0.015, 6, 20), sMat('#facc15', { metalness: 1 }), x, 1.45, 0).rotation.x = Math.PI / 2; });
        const kling = sDeel(m, new THREE.BoxGeometry(0.06, 1.0, 0.02), sGloei('#bfdbfe'), 0.45, 1.25, -0.25);
        sDeel(m, new THREE.BoxGeometry(0.22, 0.05, 0.05), sMat('#facc15', { metalness: 1 }), 0.45, 0.74, -0.25);
        sDeel(m, new THREE.TorusGeometry(0.26, 0.025, 6, 24), sMat('#facc15', { metalness: 1 }), 0, 1.98, 0).rotation.x = Math.PI / 2;   // gouden kroonrand op de helm
        anim(m, t => { kling.material.color.setHSL(0.6, 0.9, 0.75 + Math.sin(t * 4) * 0.15); });
    },
    alien(m) {   // 👽 een mini-UFO die om zijn hoofd vliegt, knipperende antennes, een groene energiebol
        const ufo = new THREE.Group(); m.add(ufo);
        sDeel(ufo, new THREE.CylinderGeometry(0.12, 0.16, 0.04, 16), sMat('#94a3b8', { metalness: 0.9 }), 0, 0, 0);
        sDeel(ufo, new THREE.SphereGeometry(0.07, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), sGloei('#86efac', { transparent: true, opacity: 0.8 }), 0, 0.02, 0);
        const straal = sDeel(ufo, new THREE.ConeGeometry(0.1, 0.3, 12, 1, true), sGloei('#4ade80', { transparent: true, opacity: 0.25, side: THREE.DoubleSide }), 0, -0.17, 0);
        const bol = sDeel(m, new THREE.SphereGeometry(0.1, 12, 10), sGloei('#4ade80', { transparent: true, opacity: 0.7 }), 0.42, 1.2, -0.15);
        anim(m, t => { ufo.position.set(Math.cos(t * 1.5) * 0.55, 2.35 + Math.sin(t * 3) * 0.06, Math.sin(t * 1.5) * 0.55); ufo.rotation.y = t * 4; straal.material.opacity = 0.15 + Math.sin(t * 6) * 0.1; bol.scale.setScalar(1 + Math.sin(t * 4) * 0.2); });
    },
    dino(m) {   // 🦖 een zwiepende staart, een kaak die opengaat (RAWR), gloeiende stekels
        const staart = m.children.find(c => c.geometry && c.geometry.type === 'ConeGeometry' && c.position.z > 0.7);
        const stekels = m.children.filter(c => c.geometry && c.geometry.type === 'ConeGeometry' && c.position.z > 0.2 && c.position.z < 0.8 && c !== staart);
        stekels.forEach(s => { s.material = sMat('#f97316', { emissive: '#ea580c', emissiveIntensity: 0.5 }); });
        const kaak = m.children.find(c => c.geometry && c.geometry.type === 'BoxGeometry' && Math.abs(c.position.y - 1.36) < 0.01);
        anim(m, t => {
            if (staart) staart.rotation.z = Math.sin(t * 3) * 0.35;
            if (kaak) kaak.rotation.x = Math.max(0, Math.sin(t * 1.3)) * 0.35;
            stekels.forEach((s, i) => { s.material.emissiveIntensity = 0.4 + Math.sin(t * 4 + i) * 0.3; });
        });
    },
    riftHunter(m) {   // 🎯 een cape, rift-scherven die om hem heen zweven, een scanner die pulseert
        skinCape(m, '#0f172a', 1.55, 1.0, 0.5);
        skinBanen(m, () => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), sGloei('#c084fc')); s.scale.y = 1.8; return s; }, 3, 0.6, 1.5, 1.3);
        const puls = sDeel(m, new THREE.TorusGeometry(0.1, 0.012, 6, 16), sGloei('#22d3ee', { transparent: true }), 0.36, 0.98, -0.34);
        anim(m, t => { const p = (t * 1.5) % 1; puls.scale.setScalar(1 + p * 2); puls.material.opacity = 1 - p; });
    },
    dev(m) {   // 💻 zwevende code (0 1 </> { }) om hem heen, en zijn scherm flikkert als een terminal
        skinBanen(m, () => skinSprite(['0', '1', '</>', '{}', ';'][Math.floor(Math.random() * 5)], '#4ade80', 0.22), 6, 0.7, 1.3, 1);
        const cursor = sDeel(m, new THREE.BoxGeometry(0.05, 0.08, 0.01), sGloei('#4ade80'), 0.2, 1.62, -0.07);
        anim(m, t => { cursor.visible = Math.floor(t * 2) % 2 === 0; });
    },
    neoKnight(m) { skinCape(m, '#7c3aed', 1.5, 1.0, 0.55); const kroon = sDeel(m, new THREE.TorusGeometry(0.2, 0.025, 6, 6), sGloei('#facc15'), 0, 2.25, 0); kroon.rotation.x = Math.PI / 2; anim(m, t => { kroon.position.y = 2.25 + Math.sin(t * 2) * 0.05; kroon.rotation.z = t; }); },
    glitchScout(m) { anim(m, t => { m.children.forEach(c => { if (c.userData.pixel) c.position.y += Math.sin(t * 10 + c.position.x * 9) * 0.004; }); }); },
    pixelBob(m) { skinBanen(m, () => skinSprite('♥', '#f43f5e', 0.2), 3, 0.65, 1.8, 1.2); },
    hacker(m) { skinBanen(m, () => { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), sGloei('#052e16', { side: THREE.DoubleSide, transparent: true, opacity: 0.85 })); s.add(Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.02), sGloei('#22c55e', { side: THREE.DoubleSide })), {})); return s; }, 3, 0.7, 1.5, 0.7); },
    surfBot(m) { const golf = sDeel(m, new THREE.TorusGeometry(0.55, 0.04, 8, 40), sGloei('#2dd4bf', { transparent: true, opacity: 0.7 }), 0, 0.15, 0); golf.rotation.x = Math.PI / 2; anim(m, t => { golf.position.y = 0.15 + Math.sin(t * 3) * 0.08; golf.scale.setScalar(1 + Math.sin(t * 3) * 0.1); }); },
    deepSea(m) { skinBanen(m, () => new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), sGloei('#99f6e4', { transparent: true, opacity: 0.6 })), 6, 0.45, 1.0, 0.6); },
    rebootBob(m) { skinBanen(m, () => new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), sGloei('#facc15')), 6, 0.6, 1.2, 2); },
    theGlitch(m) { anim(m, t => { m.visible && (m.children[2] ? (m.children[2].position.x = Math.sin(t * 40) > 0.95 ? 0.08 : 0) : 0); }); }
};

// ✨ het inpakken: elke skin (behalve standaard en Evil Bob) krijgt de upgrade
{
    const oud = maakVormModel;
    maakVormModel = function (id, kleur) {
        const m = oud(id, kleur);
        if (id === 'standaard' || id === 'evilbob' || !SKIN_STIJL[id]) return m;
        const [k1, k2, kd] = SKIN_STIJL[id];
        try {
            m.traverse(d => { if (d.isMesh && d.material && d.material.isMeshStandardMaterial) d.material.roughness = Math.max(0.2, d.material.roughness - 0.1); });   // iets gladder (niet meer metaal: metaal wordt donker in een donkere arena)
            skinAura(m, k1, k2);
            skinDeeltjes(m, kd, 8);
            if (SKIN_EXTRA[id]) SKIN_EXTRA[id](m);
        } catch (e) { /* een upgrade mag nooit het spel kapot maken */ }
        m.userData.upgrade = true;
        return m;
    };
}
// 🔁 elke frame: de animaties van alle skins die je kunt zien
{
    let vorig = performance.now();
    const loop = () => {
        const nu = performance.now(), t = nu / 1000, dt = Math.min(0.05, (nu - vorig) / 1000); vorig = nu;
        Object.values(typeof vormModellen !== 'undefined' ? vormModellen : {}).forEach(m => {
            if (!m.visible || !m.userData.anims) return;
            m.userData.anims.forEach(f => { try { f(t, dt); } catch (e) { /* */ } });
        });
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
}
// (de skins die al gebouwd waren voordat dit bestand laadde: opnieuw bouwen)
if (typeof vormModellen !== 'undefined') Object.keys(vormModellen).forEach(id => { if (id !== 'standaard' && id !== 'evilbob') { scene.remove(vormModellen[id]); delete vormModellen[id]; } });

// =====================================================================
// 🎨 KLEUREN OP ELKE SKIN: je gekozen kleur (Gold, Frost, Neon...) werkt nu ook op Ninja, Dino, Rift Hunter enzovoort.
//   lichte delen  → de hoofdkleur van de kleur-skin (en een beetje metaal)
//   donkere delen → de donkere kleur
//   gloeiende delen → de neonkleuren (accent en accent2)
// Kies je de standaardkleur, dan krijgt de skin zijn eigen kleuren terug. (Onderdelen uit de bouwer slaan we over.)
// =====================================================================
function kleurOpVorm(model, skinId) {
    const k = SPELER_SKINS[skinId], eigen = !k || skinId === 'standaard';
    const overslaan = new Set();
    (model.userData.bouwKopie || []).forEach(b => b.traverse(d => overslaan.add(d)));
    let gloeiNr = 0;
    model.traverse(d => {
        if (!d.isMesh || overslaan.has(d) || !d.material || !d.material.color) return;
        if (!d.userData.eigenMat) { d.material = d.material.clone(); d.userData.eigenMat = d.material.color.clone(); }   // (eigen kopie, en de oude kleur onthouden)
        const oud = d.userData.eigenMat;
        if (!d.userData.eigenMetaal && d.material.isMeshStandardMaterial) d.userData.eigenMetaal = [d.material.metalness, d.material.emissive.clone()];
        if (eigen) { d.material.color.copy(oud); if (d.userData.eigenMetaal) { d.material.metalness = d.userData.eigenMetaal[0]; d.material.emissive.copy(d.userData.eigenMetaal[1]); } return; }
        const helder = (oud.r + oud.g + oud.b) / 3;
        if (d.material.isMeshBasicMaterial) {   // gloeiend: neon
            if (helder > 0.95 || helder < 0.04) return;   // (wit en zwart laten we zo, zoals ogen)
            d.material.color.set(gloeiNr++ % 2 ? (k.accent2 || k.accent) : k.accent);
        } else if (helder < 0.05) d.material.color.set(k.donker);   // heel donker deel (gewrichten)
        else {   // het lijf (ook bij donkere skins zoals Ninja): de kleur, minder metaal en een klein gloeitje zodat je hem goed ziet
            const nieuw = new THREE.Color(helder > 0.6 ? k.metaal : k.kleur);
            d.material.color.copy(oud).lerp(nieuw, 0.85);
            d.material.metalness = Math.min(d.material.metalness, 0.35);
            d.material.emissive.copy(nieuw).multiplyScalar(0.12);
        }
    });
}
function kleurAlleVormen() {
    const id = opslag.gekozen.speler || 'standaard';
    Object.values(typeof vormModellen !== 'undefined' ? vormModellen : {}).forEach(m => kleurOpVorm(m, id));
}
// een nieuwe skin wordt gebouwd? meteen in jouw kleur (na de onderdelen uit de bouwer)
if (typeof vormVan === 'function') {
    const oud = vormVan;
    vormVan = function (id) { const nieuw = !vormModellen[id]; const m = oud(id); if (nieuw && id !== 'standaard') kleurOpVorm(m, opslag.gekozen.speler || 'standaard'); return m; };
}
// je kiest een andere kleur? dan alle skins mee
if (typeof trekSpelerSkinAan === 'function') {
    const oud = trekSpelerSkinAan;
    trekSpelerSkinAan = function (id) { const r = oud(id); setTimeout(kleurAlleVormen, 0); return r; };
}
