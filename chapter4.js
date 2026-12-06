'use strict';
// =====================================================================
// 👁️ CHAPTER 4: "THE RED EYE" (december 2027 t/m maart 2028) — alles in EARLY ACCESS
//   Het verhaal: IRIS, het oude beveiligingssysteem van de Arena, wordt wakker en denkt dat alle robots BUGS zijn.
//   Plot twist: ze is niet slecht, maar bang en eenzaam. Met vriendschap wordt ze gereboot: haar rode oog wordt blauw.
//   🗺️ map SERVER CORE • 🎟️ 8 pass-skins • 🎮 S1 SCAN • S2 DELETE • S3 FIREWALL • S4 IRIS HELPT (L)
// =====================================================================

// 🗺️ DE MAP: SERVER CORE (serverkasten met knipperende lampjes en een rood oog in het midden)
ARENAS.server = { naam: 'SERVER CORE', icoon: '🖥️', tip: 'Inside the computer: server racks, data cables and a red eye... (Chapter 4)', lucht: '#020617', mist: '#0b1120', mistDik: 0.022, vloer: '#0f172a', raster: '#ef4444', muur: '#1e293b', licht: '#fca5a5', stof: '#ef4444', val: 'geen', serverKern: true, verborgen: !vroegAan };
let c4Deco = [];
{
    const oud = arenaExtra;
    arenaExtra = function (id) {
        oud(id);
        c4Deco.forEach(d => scene.remove(d.mesh)); c4Deco = [];
        const a = ARENAS[id];
        if (!a || !a.serverKern) return;
        const blok = (x, z, w, h, d, kleur) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: kleur, roughness: 0.5, metalness: 0.4 })); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; m.userData = { vast: true, hp: 9999 }; scene.add(m); kisten.push(m); extraKisten.push(m); return m; };
        const deco = (mesh, beweeg) => { scene.add(mesh); c4Deco.push({ mesh, beweeg }); return mesh; };
        const H = half * 0.62;
        [[-H, -H], [-H, 0], [-H, H], [H, -H], [H, 0], [H, H], [0, -H], [0, H]].forEach(([x, z], i) => {   // 🖥️ serverkasten
            blok(x, z, 1.6, 4.5, 1.6, '#1e293b');
            for (let l = 0; l < 6; l++) {
                const lamp = deco(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: l % 3 ? '#22c55e' : '#ef4444' })), (m, t) => { m.visible = Math.sin(t * (3 + l) + i * 2 + l) > -0.2; });
                lamp.position.set(x - 0.4 + (l % 3) * 0.4, 0.8 + Math.floor(l / 3) * 1.6, z + 0.81 * (z > 0 ? -1 : 1) || z + 0.81);
            }
        });
        const oog = new THREE.Group(); oog.position.set(0, 7, 0);   // 👁️ het grote rode oog
        oog.add(new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: '#64748b' })));
        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), new THREE.MeshBasicMaterial({ color: '#b91c1c' })); iris.position.z = 0.65; oog.add(iris);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), new THREE.MeshBasicMaterial({ color: '#000' })); pupil.position.z = 1.3; oog.add(pupil);
        deco(oog, (m, t) => { m.lookAt(camera.position); m.position.y = 7 + Math.sin(t) * 0.3; });
        for (let i = 0; i < 6; i++) {   // ⚡ datakabels op de vloer
            const kabel = deco(new THREE.Mesh(new THREE.BoxGeometry(half * 1.6, 0.04, 0.12), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.6 })), (m, t) => { m.material.opacity = 0.35 + Math.abs(Math.sin(t * 2 + i)) * 0.4; });
            kabel.position.set(0, 0.03, -half * 0.8 + i * half * 0.32); kabel.rotation.y = i % 2 ? 0.3 : -0.3;
        }
    };
}
setInterval(() => { const t = performance.now() / 1000; c4Deco.forEach(d => d.beweeg && d.beweeg(d.mesh, t)); }, 50);

// 🎨 EVENT-SKINS (kleuren)
Object.assign(SPELER_SKINS, {
    redalert: { naam: 'Red Alert', rift: true, metaal: '#7f1d1d', donker: '#0c0a09', accent: '#ef4444', accent2: '#f8fafc', kleur: '#b91c1c', fel: '#fecaca' },
    deleted:  { naam: 'Deleted',   rift: true, metaal: '#111827', donker: '#000000', accent: '#ef4444', accent2: '#64748b', kleur: '#1f2937', fel: '#9ca3af' },
    firewall: { naam: 'Firewall',  rift: true, metaal: '#7c2d12', donker: '#1c0a05', accent: '#f97316', accent2: '#ef4444', kleur: '#c2410c', fel: '#fed7aa' },
    irisblue: { naam: 'Iris Blue', rift: true, metaal: '#1e3a8a', donker: '#0b1120', accent: '#3b82f6', accent2: '#f8fafc', kleur: '#2563eb', fel: '#bfdbfe' }
});

// 🤖 DE 8 PASS-SKINS (met hetzelfde recept c2Robot)
Object.assign(VORM_SKINS, {
    redEye:       { naam: 'Red Eye',          seizoenPas: '2027-12', uitleg: 'One giant red eye. It sees everything. C4 S1 PASS' },
    scannerBot:   { naam: 'Scanner Bot',      seizoenPas: '2027-12', uitleg: 'Scans for bugs with its red visor. C4 S1 PASS' },
    deleter:      { naam: 'Deleter',          seizoenPas: '2028-01', uitleg: 'A black robot with a delete key. C4 S2 PASS' },
    voidBob:      { naam: 'Void Bob',         seizoenPas: '2028-01', uitleg: 'Bob... half deleted! C4 S2 PASS' },
    firewallKnight: { naam: 'Firewall Knight', seizoenPas: '2028-02', uitleg: 'Armor made of red laser walls. C4 S3 PASS' },
    serverGuard:  { naam: 'Server Guardian',  seizoenPas: '2028-02', uitleg: 'A walking server with blinking lights. C4 S3 PASS' },
    blueIris:     { naam: 'Blue Iris',        seizoenPas: '2028-03', uitleg: 'IRIS after the reboot: friendly and blue! C4 S4 PASS' },
    bobUltimate:  { naam: 'Bob Ultimate',     seizoenPas: '2028-03', uitleg: 'Bob with all the colors of all four chapters. C4 S4 PASS' }
});
Object.assign(VORM_ICOON, { redEye: '👁️', scannerBot: '🔴', deleter: '🗑️', voidBob: '⬛', firewallKnight: '🔥', serverGuard: '🖥️', blueIris: '💙', bobUltimate: '🌈' });
Object.assign(VORM_KOP, { redEye: [1.95, 0], scannerBot: [2.0, 0], deleter: [2.0, 0], voidBob: [2.0, 0], firewallKnight: [2.05, 0], serverGuard: [2.0, 0], blueIris: [1.95, 0], bobUltimate: [2.1, 0] });
const c4Oog = (deel, gloei, kleur, y = 1.74) => { deel(new THREE.SphereGeometry(0.2, 16, 12), gloei('#f8fafc'), 0, y, -0.15); deel(new THREE.SphereGeometry(0.12, 12, 10), gloei(kleur), 0, y, -0.3); deel(new THREE.SphereGeometry(0.05, 8, 8), gloei('#000'), 0, y, -0.4); };
Object.assign(C2_MODELLEN, {
    redEye: k => c2Robot({ lijf: k || '#1c1917', kop: '#0c0a09', kopGeo: new THREE.SphereGeometry(0.3, 16, 12), extra: ({ deel, gloei }) => { c4Oog(deel, gloei, '#ef4444'); deel(new THREE.TorusGeometry(0.62, 0.02, 6, 30), gloei('#ef4444'), 0, 1.2, 0).rotation.x = Math.PI / 2; } }),
    scannerBot: k => c2Robot({ lijf: k || '#475569', kop: '#334155', vizier: '#ef4444', extra: ({ g, deel, gloei }) => { const s = deel(new THREE.ConeGeometry(0.35, 0.8, 16, 1, true), gloei('#ef4444'), 0, 1.74, -0.6); s.rotation.x = -Math.PI / 2; s.material.transparent = true; s.material.opacity = 0.25; g.userData.scan = s; } }),
    deleter: k => c2Robot({ lijf: k || '#111827', kop: '#000000', vizier: '#ef4444', extra: ({ deel, gloei }) => { deel(new THREE.BoxGeometry(0.36, 0.22, 0.04), gloei('#ef4444'), 0, 1.2, -0.21); deel(new THREE.BoxGeometry(0.22, 0.04, 0.05), gloei('#fff'), 0, 1.2, -0.23); } }),
    voidBob: k => c2Robot({ lijf: k || '#22c55e', kop: '#22c55e', kopGeo: new THREE.BoxGeometry(0.7, 0.56, 0.56), extra: ({ g, deel, gloei }) => { deel(new THREE.SphereGeometry(0.07, 10, 10), gloei('#22d3ee'), -0.15, 1.76, -0.29); deel(new THREE.BoxGeometry(0.36, 0.58, 0.58), gloei('#000'), 0.18, 1.72, 0); deel(new THREE.BoxGeometry(0.32, 0.68, 0.4), gloei('#000'), 0.16, 1.15, 0); for (let i = 0; i < 6; i++) { const p = deel(new THREE.BoxGeometry(0.1, 0.1, 0.1), gloei(i % 2 ? '#000' : '#ef4444'), 0.3 + Math.random() * 0.4, 1 + Math.random(), (Math.random() - 0.5) * 0.5); p.userData.pixel = true; } g.userData.glitch = true; } }),
    firewallKnight: k => c2Robot({ lijf: k || '#7c2d12', kop: '#431407', vizier: '#f97316', extra: ({ deel, gloei }) => { [0.9, 1.15, 1.4].forEach(y => deel(new THREE.BoxGeometry(0.64, 0.04, 0.42), gloei('#ef4444'), 0, y, 0)); deel(new THREE.BoxGeometry(0.06, 0.6, 0.5), gloei('#f97316'), -0.48, 1.12, -0.05); deel(new THREE.ConeGeometry(0.07, 0.4, 8), gloei('#ef4444'), 0, 2.1, 0); } }),
    serverGuard: k => c2Robot({ lijf: k || '#1e293b', kop: '#0f172a', vizier: '#22c55e', lijfExtra: { metalness: 0.6 }, extra: ({ g, deel, gloei }) => { const lampjes = []; for (let i = 0; i < 6; i++) lampjes.push(deel(new THREE.BoxGeometry(0.1, 0.05, 0.02), gloei(i % 2 ? '#22c55e' : '#ef4444'), -0.15 + (i % 3) * 0.15, 1.0 + Math.floor(i / 3) * 0.25, -0.2)); g.userData.lampjes = lampjes; } }),
    blueIris: k => c2Robot({ lijf: k || '#1e3a8a', kop: '#0b1120', kopGeo: new THREE.SphereGeometry(0.3, 16, 12), extra: ({ deel, gloei }) => { c4Oog(deel, gloei, '#3b82f6'); const h = deel(new THREE.TorusGeometry(0.3, 0.03, 8, 30), gloei('#bfdbfe'), 0, 2.15, 0); h.rotation.x = Math.PI / 2; } }),
    bobUltimate: k => c2Robot({ lijf: k || '#f8fafc', kop: '#22c55e', kopGeo: new THREE.BoxGeometry(0.7, 0.56, 0.56), extra: ({ deel, gloei }) => { [-0.15, 0.15].forEach((x, i) => deel(new THREE.SphereGeometry(0.07, 10, 10), gloei(i ? '#3b82f6' : '#facc15'), x, 1.76, -0.29)); ['#a855f7', '#22c55e', '#facc15', '#3b82f6'].forEach((c, i) => deel(new THREE.BoxGeometry(0.14, 0.14, 0.03), gloei(c), -0.24 + i * 0.16, 1.2, -0.2)); deel(new THREE.TorusGeometry(0.32, 0.03, 8, 30), gloei('#facc15'), 0, 2.25, 0).rotation.x = Math.PI / 2; } })
});
Object.assign(SKIN_STIJL, {
    redEye: ['#ef4444', '#7f1d1d', '#fca5a5'], scannerBot: ['#ef4444', '#475569', '#fecaca'], deleter: ['#ef4444', '#111827', '#ef4444'], voidBob: ['#22c55e', '#000000', '#ef4444'],
    firewallKnight: ['#f97316', '#ef4444', '#fed7aa'], serverGuard: ['#22c55e', '#ef4444', '#86efac'], blueIris: ['#3b82f6', '#bfdbfe', '#ffffff'], bobUltimate: ['#facc15', '#3b82f6', '#ffffff']
});
Object.assign(SKIN_EXTRA, {
    scannerBot(m) { anim(m, t => { if (m.userData.scan) m.userData.scan.rotation.z = Math.sin(t * 2) * 0.6; }); },
    serverGuard(m) { anim(m, t => { (m.userData.lampjes || []).forEach((l, i) => { l.visible = Math.sin(t * (4 + i) + i) > -0.3; }); }); },
    blueIris(m) { skinBanen(m, () => skinSprite('💙', '#93c5fd', 0.2), 3, 0.7, 1.5, 1); },
    bobUltimate(m) { skinBanen(m, () => new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), sGloei(['#a855f7', '#22c55e', '#facc15', '#3b82f6'][Math.floor(Math.random() * 4)])), 8, 0.7, 1.3, 1.6); skinCape(m, '#3b82f6', 1.5, 1.0, 0.55); }
});

// ---------------------------------------------------------------------
// 🎮 SEIZOENS-GAMEPLAY VAN CHAPTER 4
// ---------------------------------------------------------------------
const c4Logs = (naam, regels) => regels.map((r, i) => `${naam} ${i + 1} • ${r}`);
const c4Uitleg = t => t + ' Every robot you destroy = +1 ⭐.';
Object.assign(SEIZOEN_SPEL, {
    '2027-12': { naam: 'THE RED EYE', icoon: '👁️', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'scan', logNaam: 'IRIS LOGS',
        uitleg: c4Uitleg('SCAN: a red scan beam sweeps over the arena. If it catches you, IRIS sends 2 extra robots! Dodge it for bonus ⭐.'),
        tiers: [{ bolts: 200 }, { bolts: 250 }, { emote: 6 }, { bolts: 300 }, { wapen: 'goud' }, { bolts: 350 }, { emote: 11 }, { bolts: 450 }, { bolts: 550 }, { speler: 'redalert' }],
        logs: c4Logs('IRIS LOG', ['A red dot appeared in the sky. Bob thought it was a star.', 'The red dot... blinked.', 'Every screen in the Arena shows: SCANNING.', 'IRIS: "BUG DETECTED. BUG DETECTED."', 'Future Bob: "IRIS? That is the OLD security system!"', 'Nobody turned her off. For 1000 years.', 'Red robots appear. They scan everything.', 'IRIS: "ROBOTS = BUGS. BLOBS = BUGS. EVERYTHING = BUGS."', 'Bob Prime: "We have to talk to her."', 'The eye opens wide. 🎬 IRIS AWAKENS']),
        roadmap: [{ datum: '2027-12-01', tekst: '👁️ SCAN beams + the SERVER CORE map' }, { datum: '2027-12-12', tekst: '👁️ Slower scans' }, { datum: '2027-12-20', tekst: '👁️ Double ⭐ for dodging' }, { datum: '2027-12-31', tekst: '🎬 SEASON FINALE: IRIS AWAKENS' }] },
    '2028-01': { naam: 'DELETE MODE', icoon: '🗑️', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'delete', logNaam: 'DELETE LOGS',
        uitleg: c4Uitleg('DELETE: red circles appear on the floor. 3... 2... 1... DELETED! Get out in time (robots in it get deleted too).'),
        tiers: [{ bolts: 200 }, { bolts: 250 }, { emote: 7 }, { bolts: 300 }, { wapen: 'galaxy' }, { bolts: 350 }, { emote: 9 }, { bolts: 450 }, { bolts: 550 }, { speler: 'deleted' }],
        logs: c4Logs('DELETE LOG', ['A tree disappeared. Just... gone.', 'Then a cloud. Then a wall.', 'IRIS: "CLEANING UP."', 'Black holes appear in the floor of the Arena.', 'Blobs in the Kingdom are hiding in their castles.', 'Future Bob is building a BACKUP machine.', 'IRIS deleted the Time Citadel clock. Rude.', 'The world is 20% deleted.', 'Bob: "Everybody: SAVE!"', 'Backup time. 🎬 DELETE MODE']),
        roadmap: [{ datum: '2028-01-01', tekst: '🗑️ DELETE circles' }, { datum: '2028-01-12', tekst: '🗑️ Longer warnings' }, { datum: '2028-01-20', tekst: '🗑️ Deleted robots = 2 ⭐' }, { datum: '2028-01-31', tekst: '🎬 SEASON FINALE: DELETE MODE' }] },
    '2028-02': { naam: 'THE SERVER CORE', icoon: '🖥️', munt: '⭐', muntNaam: 'Season XP', perTier: 15, mechaniek: 'firewall', logNaam: 'CORE LOGS',
        uitleg: c4Uitleg('FIREWALL: red laser walls slide across the arena. JUMP over them! Robots that touch them get hurt.'),
        tiers: [{ bolts: 200 }, { bolts: 250 }, { emote: 8 }, { bolts: 300 }, { wapen: 'ijs' }, { bolts: 350 }, { emote: 12 }, { bolts: 450 }, { bolts: 550 }, { speler: 'firewall' }],
        logs: c4Logs('CORE LOG', ['Everybody got downloaded into the computer.', 'It looks like the Arena, but made of light.', 'Firewalls block every door.', 'Jump, jump, jump!', 'Deep inside: a tiny red light.', 'It is IRIS. She is small. And alone.', 'IRIS: "Nobody ever comes here."', 'Bob: "We came. For you."', 'IRIS does not know what to say.', 'The last firewall. 🎬 THE SERVER CORE']),
        roadmap: [{ datum: '2028-02-01', tekst: '🔥 FIREWALL walls' }, { datum: '2028-02-12', tekst: '🔥 Slower firewalls' }, { datum: '2028-02-20', tekst: '🔥 +2 ⭐ per jump' }, { datum: '2028-02-29', tekst: '🎬 SEASON FINALE: THE SERVER CORE' }] },
    '2028-03': { naam: 'REBOOT IRIS', icoon: '💙', munt: '⭐', muntNaam: 'Season XP', perTier: 25, mechaniek: 'irishulp', logNaam: 'FRIEND LOGS',
        uitleg: c4Uitleg('IRIS HELPS: a little blue IRIS drone flies with you. Press L (or 💙) for an IRIS STRIKE: a giant laser where you aim!'),
        tiers: [{ bolts: 250 }, { bolts: 300 }, { emote: 4 }, { bolts: 400 }, { wapen: 'regenboog' }, { bolts: 500 }, { emote: 13 }, { bolts: 600 }, { bolts: 750 }, { speler: 'irisblue' }],
        logs: c4Logs('FRIEND LOG', ['IRIS asked: "What is a friend?"', 'Bob explained. It took 3 hours.', 'IRIS: "So a friend is... someone who comes back?"', 'Part of IRIS already turned blue.', 'She helps in the Arena now. Sometimes.', 'Her red part is still scared.', 'Bob: "The reboot will fix the scared part."', 'IRIS: "Will I be alone after?"', 'Everybody: "NEVER!"', 'Rebooting... 🎬 REBOOT IRIS']),
        roadmap: [{ datum: '2028-03-01', tekst: '💙 IRIS helper drone + IRIS STRIKE (L)' }, { datum: '2028-03-12', tekst: '💙 Faster strikes' }, { datum: '2028-03-20', tekst: '💙 Bigger strikes' }, { datum: '2028-03-31', tekst: '🎬 CHAPTER FINALE: REBOOT IRIS' }] }
});

// 👁️ S1: SCAN (een rode zoekstraal draait over de arena)
let irisScan = null, scanHoek = 0, scanGezien = 0, scanOntweken = 0;
function updateScan(dt) {
    if (!irisScan) {
        irisScan = new THREE.Mesh(new THREE.PlaneGeometry(half * 1.1, 2.4), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
        irisScan.rotation.x = -Math.PI / 2; scene.add(irisScan);
    }
    irisScan.visible = true;
    scanHoek += dt * (roadmapAan(1) ? 0.35 : 0.5);
    const dx = Math.cos(scanHoek), dz = Math.sin(scanHoek);
    irisScan.position.set(dx * half * 0.55, 0.06, dz * half * 0.55); irisScan.rotation.z = -scanHoek;
    scanGezien = Math.max(0, scanGezien - dt); scanOntweken += dt;
    // sta je in de straal? (afstand tot de lijn vanuit het midden)
    const px = camera.position.x, pz = camera.position.z, langs = px * dx + pz * dz, opzij = Math.abs(-px * dz + pz * dx);
    if (langs > 0 && langs < half * 1.1 && opzij < 1.2 && scanGezien <= 0) {
        scanGezien = 5; scanOntweken = 0;
        toonBanner('👁️ SPOTTED!', 'IRIS SENDS 2 EXTRA ROBOTS!'); geluid('grijp');
        for (let i = 0; i < 2; i++) spawnRobot(['scout', 'rusher'][i], px + (Math.random() - 0.5) * 12, pz + (Math.random() - 0.5) * 12);
        if (typeof updateInfo === 'function') updateInfo();
    }
    if (scanOntweken > 20) { scanOntweken = 0; seizoenScherven(roadmapAan(2) ? 4 : 2); toonPopup('👁️ Not spotted for 20s! +⭐', '#fca5a5'); }
}
// 🗑️ S2: DELETE (rode cirkels op de vloer: 3 seconden later = gat)
let deleteZones = [], deleteTimer = 6;
function updateDelete(dt) {
    deleteTimer -= dt;
    if (deleteTimer <= 0) {
        deleteTimer = 5 + Math.random() * 3;
        const dichtbij = Math.random() < 0.5, x = dichtbij ? camera.position.x + (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * half * 1.6, z = dichtbij ? camera.position.z + (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * half * 1.6;
        const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.5, 32), new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide, transparent: true }));
        const vlak = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.15, depthWrite: false }));
        [ring, vlak].forEach(m => { m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); scene.add(m); });
        deleteZones.push({ ring, vlak, x, z, tijd: roadmapAan(1) ? 4 : 3, gat: 0 });
    }
    deleteZones = deleteZones.filter(d => {
        if (d.gat > 0) { d.gat -= dt; if (d.gat <= 0) { scene.remove(d.ring); scene.remove(d.vlak); return false; } return true; }
        d.tijd -= dt; d.vlak.material.opacity = 0.15 + (1 - d.tijd / 3) * 0.4; d.ring.material.opacity = Math.floor(d.tijd * 6) % 2 ? 1 : 0.4;
        if (d.tijd <= 0) {   // 🗑️ DELETED!
            d.gat = 2; d.vlak.material.color.set('#000'); d.vlak.material.opacity = 0.9; geluid('ontploffing');
            if (Math.hypot(camera.position.x - d.x, camera.position.z - d.z) < 2.2 && camera.position.y < ooghoogte + 0.5) { auw(15); toonPopup('🗑️ You got (almost) deleted!', '#ef4444'); }
            vijanden.slice().forEach(r => { if (!r.userData.soort.eindbaas && Math.hypot(r.position.x - d.x, r.position.z - d.z) < 2.2) { raakRobot(r, 999); seizoenScherven(roadmapAan(2) ? 2 : 1); } });
        }
        return true;
    });
}
// 🔥 S3: FIREWALL (een rode laserwand schuift door de arena: spring eroverheen!)
let firewalls = [], firewallTimer = 8;
function updateFirewall(dt) {
    firewallTimer -= dt;
    if (firewallTimer <= 0 && firewalls.length < 2) {
        firewallTimer = 9;
        const langsX = Math.random() < 0.5, kant = Math.random() < 0.5 ? -1 : 1;
        const m = new THREE.Mesh(new THREE.BoxGeometry(langsX ? 0.25 : half * 2, 1.0, langsX ? half * 2 : 0.25), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.55 }));
        m.position.set(langsX ? kant * half : 0, 0.5, langsX ? 0 : kant * half); scene.add(m);
        firewalls.push({ m, langsX, richting: -kant, geraakt: false });
        toonBanner('🔥 FIREWALL INCOMING!', 'JUMP OVER IT!');
    }
    const snel = roadmapAan(1) ? 5 : 7;
    firewalls = firewalls.filter(f => {
        if (f.langsX) f.m.position.x += f.richting * snel * dt; else f.m.position.z += f.richting * snel * dt;
        const pos = f.langsX ? f.m.position.x : f.m.position.z, ik = f.langsX ? camera.position.x : camera.position.z;
        if (Math.abs(pos - ik) < 0.5 && !f.geraakt) {
            if (camera.position.y > ooghoogte + 0.8) { f.geraakt = true; seizoenScherven(roadmapAan(2) ? 2 : 1); toonPopup('🔥 JUMPED THE FIREWALL! +⭐', '#f97316'); }
            else { f.geraakt = true; auw(12); toonPopup('🔥 Ouch, the firewall!', '#ef4444'); }
        }
        vijanden.slice().forEach(r => { if (Math.abs((f.langsX ? r.position.x : r.position.z) - pos) < 0.6) raakRobot(r, 0.15); });
        if (Math.abs(pos) > half + 1) { scene.remove(f.m); return false; }
        return true;
    });
}
// 💙 S4: IRIS HELPT (een blauwe drone + IRIS STRIKE met L)
let irisDrone = null, irisStrikePauze = 0;
function updateIrisHulp(dt) {
    irisStrikePauze = Math.max(0, irisStrikePauze - dt);
    if (!irisDrone) {
        irisDrone = new THREE.Group();
        irisDrone.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: '#f8fafc' })));
        const i = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshBasicMaterial({ color: '#3b82f6' })); i.position.z = -0.18; irisDrone.add(i);
        scene.add(irisDrone);
    }
    irisDrone.visible = true;
    const t = performance.now() / 1000;
    irisDrone.position.set(camera.position.x + Math.cos(t) * 1.4, camera.position.y + 0.5 + Math.sin(t * 2) * 0.15, camera.position.z + Math.sin(t) * 1.4);
    const doel = vijanden.filter(r => r.position.distanceTo(irisDrone.position) < 14)[0];
    if (doel) irisDrone.lookAt(doel.position.clone().add(new THREE.Vector3(0, 1, 0)));
}
function irisStrike() {
    if ((typeof mechaniekNu !== 'function') || mechaniekNu() !== 'irishulp' || !kanSeizoensSpel()) return false;
    if (irisStrikePauze > 0) { toonPopup(`💙 IRIS STRIKE in ${Math.ceil(irisStrikePauze)}s`, '#93c5fd'); return true; }
    irisStrikePauze = roadmapAan(1) ? 12 : 18;
    const r = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const afstand = r.y < -0.05 ? Math.min(25, camera.position.y / -r.y) : 15;
    const plek = new THREE.Vector3(camera.position.x + r.x * afstand, 0, camera.position.z + r.z * afstand);
    laserStraal(plek.clone().add(new THREE.Vector3(0, 30, 0)), plek.clone(), '#3b82f6', 1.2, 0.8);
    laserStraal(plek.clone().add(new THREE.Vector3(0, 30, 0)), plek.clone(), '#ffffff', 0.5, 0.8);
    seizoenSchok(plek, roadmapAan(2) ? 7 : 5, 6, '#3b82f6');
    toonBanner('💙 IRIS STRIKE!', 'IRIS: "FRIENDS HELP FRIENDS."');
    return true;
}
addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat) irisStrike(); });
// 🔁 elke frame
{
    const oud = updateGeheimen;
    updateGeheimen = function (dt) {
        oud(dt);
        const m = mechaniekNu(), speelt = kanSeizoensSpel();
        if (irisScan) irisScan.visible = speelt && m === 'scan';
        if (irisDrone) irisDrone.visible = speelt && m === 'irishulp';
        if (!gestart) { deleteZones.forEach(d => { scene.remove(d.ring); scene.remove(d.vlak); }); deleteZones = []; firewalls.forEach(f => scene.remove(f.m)); firewalls = []; }
        if (!speelt) return;
        dt = dt || 1 / 60;
        if (m === 'scan') updateScan(dt);
        if (m === 'delete') updateDelete(dt);
        if (m === 'firewall') updateFirewall(dt);
        if (m === 'irishulp') updateIrisHulp(dt);
    };
}
// 📱 telefoon: 💙-knop + een balkje
(() => {
    const ui = document.getElementById('touchUI');
    if (ui) {
        const k = document.createElement('div'); k.className = 'tKnop'; k.id = 'tIris'; k.textContent = '💙';
        k.style.cssText = 'left:calc(50% + 82px);top:64px;width:44px;height:44px;font-size:20px;border-color:#3b82f6;display:none';
        ui.appendChild(k); k.addEventListener('touchstart', e => { e.preventDefault(); irisStrike(); });
        setInterval(() => { k.style.display = mechaniekNu() === 'irishulp' ? 'flex' : 'none'; }, 1000);
    }
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:6;font-family:Orbitron,sans-serif;font-size:12px;letter-spacing:2px;color:#93c5fd;text-shadow:0 1px 4px #000;display:none';
    document.body.appendChild(el);
    setInterval(() => { const aan = kanSeizoensSpel() && mechaniekNu() === 'irishulp'; el.style.display = aan ? 'block' : 'none'; if (aan) el.textContent = irisStrikePauze > 0 ? `💙 IRIS STRIKE in ${Math.ceil(irisStrikePauze)}s` : `💙 IRIS STRIKE READY (${TOUCH ? 'tap 💙' : 'L'})`; }, 250);
})();

// 🎬 STORY MODE: 2 missies per seizoen
PRATERS.iris = { icoon: '👁️', naam: 'IRIS', kleur: '#ef4444' };
Object.assign(SEIZOEN_MISSIES, {
    '2027-12': [
        { titel: 'THE RED DOT', arena: 'server', soorten: ['scout', 'drone'], max: 4, stappen: [{ type: 'kills', aantal: 10, tekst: 'Destroy the red scanner robots' }, { type: 'generatoren', aantal: 3, tekst: 'Break the 3 scan towers' }],
          voor: [['bob', 'Is that a star? A red star?'], ['iris', 'BUG DETECTED.'], ['futurebob', 'That is IRIS. The old security system!']], tijdens: { 1: [['futurebob', 'Those towers help her scan. Break them!']] },
          na: [['iris', 'SCAN INTERRUPTED. ...WHY DO BUGS FIGHT BACK?'], ['bob', 'Because we are not bugs!']] },
        { titel: 'SPOTTED', arena: 'citadel', soorten: ['rusher', 'schutter'], max: 5, stappen: [{ type: 'toren', tijd: 50, hp: 110, tekst: 'Protect the hiding place' }],
          voor: [['bob', 'Quick, everybody into the hiding place!'], ['iris', 'I SEE YOU.']], tijdens: {},
          na: [['futurebob', 'She is not angry. She thinks she is doing her job.'], ['bob', 'Then we have to show her a better job. 🎬']] }
    ],
    '2028-01': [
        { titel: 'GONE', arena: 'neon', soorten: ['scout', 'tank'], max: 5, stappen: [{ type: 'kernen', aantal: 5, tekst: 'Collect the backup chips before they get deleted' }],
          voor: [['bob', 'The trees... they are GONE!'], ['futurebob', 'Collect the backup chips. Hurry!']], tijdens: {},
          na: [['iris', 'WHY DO YOU SAVE BUGS?'], ['bob', 'Because they are our home.']] },
        { titel: 'BACKUP', arena: 'server', soorten: ['drone', 'tank', 'rusher'], max: 6, stappen: [{ type: 'generatoren', aantal: 4, tekst: 'Destroy the delete machines' }, { type: 'baas', baas: 'spin', tekst: 'Defeat the DELETER SPIDER' }],
          voor: [['futurebob', 'Those machines delete the world. Stop them!']], tijdens: { 1: [['iris', 'DELETER SPIDER: ACTIVATE.']] },
          na: [['bob', 'Next: we go INSIDE the computer.'], ['futurebob', 'To find IRIS herself. 🎬']] }
    ],
    '2028-02': [
        { titel: 'DOWNLOADED', arena: 'server', soorten: ['scout', 'schutter'], max: 5, stappen: [{ type: 'kills', aantal: 14, tekst: 'Fight the firewall guards' }, { type: 'springpad', tekst: 'Jump through the firewall' }],
          voor: [['bob', 'Whoa, we are made of LIGHT!'], ['iris', 'YOU SHOULD NOT BE HERE.']], tijdens: { 1: [['bob', 'Jump pad! Go go go!']] },
          na: [['iris', 'Nobody ever came here before...'], ['bob', 'Then we are the first.']] },
        { titel: 'THE LONELY LIGHT', arena: 'server', soorten: ['tank', 'drone'], max: 6, stappen: [{ type: 'poort', tekst: 'Break the last firewall' }, { type: 'baas', baas: 'overlord', tekst: 'Defeat the CORE GUARDIAN' }],
          voor: [['futurebob', 'The last firewall. Behind it: IRIS.']], tijdens: { 1: [['iris', 'GUARDIAN: PROTECT ME.']] },
          na: [['iris', 'You... came for me? Why?'], ['bob', 'Because nobody should be alone. 🎬']] }
    ],
    '2028-03': [
        { titel: 'WHAT IS A FRIEND?', arena: 'kasteel', soorten: ['rusher', 'schutter', 'drone'], max: 6, stappen: [{ type: 'kills', aantal: 16, tekst: 'Fight the scared red robots' }, { type: 'toren', tijd: 45, hp: 120, tekst: 'Protect IRIS while she learns' }],
          voor: [['iris', 'What is a friend?'], ['bob', 'Someone who comes back. Always.'], ['iris', 'My red part is scared. It sends robots.']], tijdens: { 1: [['bob', 'Protect her! She is trying!']] },
          na: [['iris', 'I think... I like friends.'], ['futurebob', 'The reboot is ready.']] },
        { titel: 'SYSTEM: FRIEND', arena: 'server', soorten: ['tank', 'rusher', 'drone'], max: 6, stappen: [{ type: 'kernen', aantal: 4, tekst: 'Collect the 4 friendship cores' }, { type: 'baas', baas: 'evilbob', tekst: 'Calm the RED IRIS (round 1)' }],
          voor: [['iris', 'If I reboot... will I be alone again?'], ['bob', 'NEVER. We promise.']], tijdens: { 1: [['iris', 'my red part... it is fighting...']] },
          na: [['iris', 'Thank you. Friends.'], ['bob', 'The final reboot is at the end of the season. Together! 🎬']] }
    ]
});

// 💻 dev: ook de Chapter 4 pass-skins
if (opslag.dev && typeof devAlles === 'function') setTimeout(devAlles, 2400);
(() => { const s = SEIZOEN_SPEL[seizoenNuId()], k = document.querySelector('[data-lobbynav="seizoen"]'); if (k && s) k.innerHTML = `<span>${s.icoon}</span>${s.naam}`; })();
