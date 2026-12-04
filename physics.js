'use strict';
// =====================================================================
// ⚽ PHYSICS: terugslag (knockback), explosies die alles wegduwen (ook jou: rocket jump!)
// en grote ballen die rollen, stuiteren en robots omver kunnen rammen.
// =====================================================================
const ZWAARTEKRACHT_BAL = 20;     // hoe hard ballen naar beneden vallen
const BAL_STUITER = 0.55;         // hoeveel snelheid een bal houdt als hij de grond raakt (0 = plof, 1 = superbal)
const BAL_MUUR = 0.7;             // en als hij tegen een muur of kist botst
const BAL_WRIJVING = 1.2;         // hoe snel een rollende bal afremt
const BAL_RAM_SNELHEID = 7;       // vanaf deze snelheid doet een bal schade aan robots
const DUW_WAPEN = { grav: 0, zwaard: 0, kanon: 0.4, sniper: 3.5, shotgun: 1.2, minigun: 0.25, vlam: 0, raketwerper: 0, rail: 4.5, sling: 3, boem: 2 };   // terugslag per treffer

const ballen = [];
let spelerDuw = { x: 0, z: 0 };   // 🚀 hoe hard JIJ weggeduwd wordt (door explosies)

/** ⚽ een paar ballen in de arena zetten (niet in online versus/co-op: die zouden bij iedereen anders rollen) */
function spawnBallen() {
    if (versus || coop || ballen.length) return;
    const aantal = modus === 'br' ? 7 : 3;
    const kleuren = ['#22d3ee', '#f472b6', '#facc15', '#4ade80', '#a78bfa', '#fb923c', '#f87171'];
    for (let i = 0; i < aantal; i++) {
        const r = 0.55;
        const bal = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5, roughness: 0.35 }));
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, 0.05, 6, 30), neon(kleuren[i % kleuren.length]));   // een lichtring, zo zie je hem rollen
        const ring2 = ring.clone(); ring2.rotation.y = Math.PI / 2;
        bal.add(ring, ring2);
        bal.castShadow = true;
        const a = Math.random() * Math.PI * 2, afstand = 4 + Math.random() * (half - 7);
        bal.position.set(Math.cos(a) * afstand, r, Math.sin(a) * afstand);
        bal.userData.bal = true;
        ring.userData.bal = true; ring2.userData.bal = true;
        scene.add(bal);
        ballen.push({ mesh: bal, r, v: new THREE.Vector3() });
    }
}
const balVan = obj => { while (obj && !(obj.userData && obj.userData.bal && ballen.some(b => b.mesh === obj))) obj = obj.parent; return ballen.find(b => b.mesh === obj); };

/** 💥 een schot raakt een robot: een duwtje in de schietrichting (zware robots schuiven minder) */
function duwRobot(robot, richting, kracht) {
    if (!kracht || !vijanden.includes(robot) || robot.userData.soort.vast) return;
    const u = robot.userData, zwaar = Math.pow(u.soort.schaal, 2);
    u.duw = u.duw || { x: 0, z: 0, y: 0 };
    u.duw.x += richting.x * kracht / zwaar;
    u.duw.z += richting.z * kracht / zwaar;
}
/** 🚀 een explosie duwt robots, ballen en jou weg (hoe dichterbij, hoe harder) */
function explosieDuw(plek, straal, kracht = 12) {
    const bereik = straal * 1.6;
    vijanden.forEach(robot => {
        if (robot.userData.soort.vast) return;
        const dx = robot.position.x - plek.x, dz = robot.position.z - plek.z, d = Math.hypot(dx, dz) || 0.1;
        if (d > bereik) return;
        const f = kracht * (1 - d / bereik) / Math.pow(robot.userData.soort.schaal, 2);
        const u = robot.userData; u.duw = u.duw || { x: 0, z: 0, y: 0 };
        u.duw.x += dx / d * f; u.duw.z += dz / d * f; u.duw.y = Math.max(u.duw.y, f * 0.5);   // ook een beetje omhoog!
    });
    ballen.forEach(b => {
        const verschil = b.mesh.position.clone().sub(plek), d = verschil.length() || 0.1;
        if (d > bereik) return;
        verschil.y = Math.max(verschil.y, 0.6);
        b.v.addScaledVector(verschil.normalize(), kracht * 1.4 * (1 - d / bereik));
    });
    if (!versus && gestart && !dood) {   // 🚀 ROCKET JUMP: jij vliegt ook!
        const dx = camera.position.x - plek.x, dz = camera.position.z - plek.z, dy = camera.position.y - plek.y, d = Math.hypot(dx, dy, dz) || 0.1;
        if (d < bereik) {
            const f = kracht * (1 - d / bereik);
            spelerDuw.x += dx / d * f * 0.9; spelerDuw.z += dz / d * f * 0.9;
            valSnelheid = Math.max(valSnelheid, f * 1.1);
            camera.position.y += 0.05;
            if (f > 6) toonPopup('🚀 ROCKET JUMP!', '#fb923c');
        }
    }
}

/** elke frame: alles laten bewegen */
function updatePhysics(dt) {
    // 💥 robots die weggeduwd worden: schuiven en remmen af
    vijanden.forEach(robot => {
        const d = robot.userData.duw;
        if (!d) return;
        robot.position.x += d.x * dt; robot.position.z += d.z * dt;
        if (d.y > 0) { robot.userData.duwHoogte = (robot.userData.duwHoogte || 0) + d.y * dt; d.y -= 25 * dt; }
        else if (robot.userData.duwHoogte > 0) { robot.userData.duwHoogte = Math.max(0, robot.userData.duwHoogte + d.y * dt); d.y -= 25 * dt; if (robot.userData.duwHoogte === 0) d.y = 0; }
        robot.position.y += robot.userData.duwHoogte || 0;
        const rem = Math.pow(robot.userData.gegooid > 0 ? 0.3 : 0.02, dt);   // wrijving: per seconde blijft er 2% over (gegooid door de lucht: veel minder)
        d.x *= rem; d.z *= rem;
        robot.position.x = Math.max(-half + 1.2, Math.min(half - 1.2, robot.position.x));
        robot.position.z = Math.max(-half + 1.2, Math.min(half - 1.2, robot.position.z));
        if (Math.abs(d.x) + Math.abs(d.z) < 0.05 && !(robot.userData.duwHoogte > 0)) robot.userData.duw = null;
    });
    // 🚀 jij die weggeduwd wordt
    if (Math.abs(spelerDuw.x) + Math.abs(spelerDuw.z) > 0.01 && !(typeof cutsceneBezig === 'function' && cutsceneBezig())) {
        camera.position.x += spelerDuw.x * dt; camera.position.z += spelerDuw.z * dt;
        camera.position.x = Math.max(-half + 1, Math.min(half - 1, camera.position.x));
        camera.position.z = Math.max(-half + 1, Math.min(half - 1, camera.position.z));
        const rem = Math.pow(camera.position.y > ooghoogte + 0.1 ? 0.4 : 0.01, dt);   // in de lucht rem je minder af
        spelerDuw.x *= rem; spelerDuw.z *= rem;
    }
    // ⚽ ballen
    ballen.forEach(b => {
        const p = b.mesh.position, v = b.v;
        v.y -= ZWAARTEKRACHT_BAL * dt;
        p.addScaledVector(v, dt);
        // de grond
        if (p.y < b.r) {
            p.y = b.r;
            v.y = Math.abs(v.y) > 1.5 ? -v.y * BAL_STUITER : 0;
            const rem = Math.max(0, 1 - BAL_WRIJVING * dt);
            v.x *= rem; v.z *= rem;
        }
        // de muren
        if (Math.abs(p.x) > half - 1 - b.r) { p.x = Math.sign(p.x) * (half - 1 - b.r); v.x = -v.x * BAL_MUUR; }
        if (Math.abs(p.z) > half - 1 - b.r) { p.z = Math.sign(p.z) * (half - 1 - b.r); v.z = -v.z * BAL_MUUR; }
        // kisten en blokken
        kisten.forEach(k => {
            const dx = p.x - k.position.x, dz = p.z - k.position.z, rand = 1 + b.r, hoog = (k.geometry.parameters.height || 2);
            if (Math.abs(dx) < rand && Math.abs(dz) < rand && p.y < hoog + b.r) {
                if (Math.abs(dx) > Math.abs(dz)) { p.x = k.position.x + Math.sign(dx) * rand; v.x = Math.abs(v.x) * Math.sign(dx) * BAL_MUUR; }
                else { p.z = k.position.z + Math.sign(dz) * rand; v.z = Math.abs(v.z) * Math.sign(dz) * BAL_MUUR; }
            }
        });
        // jij duwt de bal weg als je ertegenaan loopt
        const jx = p.x - camera.position.x, jz = p.z - camera.position.z, jd = Math.hypot(jx, jz);
        if (jd < b.r + 0.55 && camera.position.y - ooghoogte < p.y + b.r && jd > 0.01) {
            const loopsnelheid = Math.max(4, Math.hypot(glijV.x, glijV.z) * 1.3);
            v.x = jx / jd * loopsnelheid; v.z = jz / jd * loopsnelheid; v.y = Math.max(v.y, 1.5);
            p.x = camera.position.x + jx / jd * (b.r + 0.56); p.z = camera.position.z + jz / jd * (b.r + 0.56);
        }
        // een snelle bal ramt robots omver
        const snelheid = Math.hypot(v.x, v.z);
        vijanden.forEach(robot => {
            const sc = robot.userData.soort.schaal, rx = robot.position.x - p.x, rz = robot.position.z - p.z, rd = Math.hypot(rx, rz);
            if (rd > b.r + 0.6 * sc || rd < 0.01) return;
            if (snelheid > BAL_RAM_SNELHEID && !(b.ramPauze > 0)) {
                b.ramPauze = 0.3;
                raakRobot(robot, snelheid * 0.25);
                duwRobot(robot, { x: rx / rd, z: rz / rd }, snelheid * 0.8);
                vonken(robot.position.clone().add(new THREE.Vector3(0, 1, 0)), '#e2e8f0', 10, 5);
                geluid('schok');
                if (Math.random() < 0.3) toonPopup('⚽ STRIKE!', '#e2e8f0');
            }
            v.x = -rx / rd * Math.max(2, snelheid * 0.5); v.z = -rz / rd * Math.max(2, snelheid * 0.5);   // de bal stuitert terug
            p.x = robot.position.x - rx / rd * (b.r + 0.6 * sc); p.z = robot.position.z - rz / rd * (b.r + 0.6 * sc);
        });
        b.ramPauze = (b.ramPauze || 0) - dt;
        // rollen: de bal draait mee met hoe hij beweegt
        b.mesh.rotation.x += v.z * dt / b.r;
        b.mesh.rotation.z -= v.x * dt / b.r;
    });
}
