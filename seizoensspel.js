'use strict';
// =====================================================================
// 🎮 UNIEKE SEIZOENS-GAMEPLAY: elk seizoen speel je ANDERS (en je hoeft niks te verzamelen:
// je tiers haal je gewoon door te spelen: elke robot die je sloopt = +1, de seizoensactie = bonus).
//   C1 S1 🌀 RIFT JUMP      loop een rift in → teleport + RIFT SLAM-schokgolf
//   C1 S2 ❄️ DEEP FREEZE    je schoten bevriezen robots, bevroren robots verbrijzelen (dubbele schade), het sneeuwt
//   C1 S3 👽 TRACTOR BEAMS  sta in een straal = gewichtloos; robots in de straal worden ontvoerd
//   C1 S4 👑 BOB BEAM       laad op met kills, schiet met L; elk potje komt er een baas
//   C2 S1 🏰 MINI-TORENS    (chapter2.js) bouw torens met K
//   C2 S2 👾 GLITCH EVENTS  elke 25 seconden glitcht de wereld (zwaartekracht, mini/reuzen-robots, snelheid, plek ruilen)
//   C2 S3 🌊 RISING TIDE    de code-zee stijgt: op de grond = schade, klim omhoog of pak een surfboard
//   C2 S4 🔄 TEAMKRACHTEN   Team Bob: 2 Bob-drones • Team Glitch: GLITCH DASH met L
// =====================================================================
const SEIZOEN_SPEL_NIEUW = {   // welke gameplay elk seizoen krijgt (en wat er in de tab staat)
    '2026-12': ['riftjump', '⭐', 'Season XP', 'RIFT JUMP: walk into a rift to teleport and land with a RIFT SLAM that blasts robots away!'],
    '2027-01': ['vries', '⭐', 'Season XP', 'DEEP FREEZE: your shots freeze robots. Hit a frozen robot and it SHATTERS (double damage)!'],
    '2027-02': ['straal', '⭐', 'Season XP', 'TRACTOR BEAMS: stand in a green beam to float in zero gravity. Robots in the beam get abducted!'],
    '2027-03': ['bobbeam', '⭐', 'Season XP', 'BOB BEAM: destroy robots to charge it, press L (or 🔫) to fire! A boss hunts you every match.'],
    '2027-04': ['torens', '⭐', 'Season XP', 'MINI TOWERS: press K (or 🗼) to build a tower that shoots robots!'],
    '2027-05': ['glitchEvents', '⭐', 'Season XP', 'GLITCH EVENTS: every 25 seconds the world glitches: low gravity, tiny or giant robots, speed, or a position swap!'],
    '2027-06': ['surf', '⭐', 'Season XP', 'RISING TIDE: the code sea rises! On the floor you take damage: climb up or grab a 🏄 surfboard.'],
    '2027-07': ['team', '⭐', 'Season XP', 'TEAM POWERS: Team Bob gets 2 Bob drones, Team Glitch gets the GLITCH DASH (L). Choose your team below!']
};
Object.entries(SEIZOEN_SPEL_NIEUW).forEach(([id, [mech, munt, naam, uitleg]]) => {
    const s = SEIZOEN_SPEL[id]; if (!s) return;
    s.mechaniek = mech; s.munt = munt; s.muntNaam = naam; s.uitleg = uitleg + ' Every robot you destroy = +1 ⭐.';
});

const mech = () => { const s = seizoenSpel(); return s && s.mechaniek; };
const seizoenSpeelt = () => typeof kanSeizoensSpel === 'function' && kanSeizoensSpel();

// ⭐ tiers door te spelen: elke kill telt (in seizoen 4 telt chapter2.js de team-sterren al)
{
    const oud = statsKill;
    statsKill = function (robot) { oud(robot); if (seizoenSpeelt() && mech() !== 'team' && !(robot && robot.userData.doorToren)) seizoenScherven(1); };
}
/** een schokgolf: robots in de buurt krijgen schade en vliegen weg */
function seizoenSchok(plek, straal, schade, kleur) {
    if (typeof ontploffingsEffect === 'function') ontploffingsEffect(plek.clone().add(new THREE.Vector3(0, 0.5, 0)), straal * 0.7, kleur);
    vonken(plek.clone().add(new THREE.Vector3(0, 0.5, 0)), kleur, 30, 9);
    geluid('ontploffing');
    vijanden.slice().forEach(r => {
        const d = Math.hypot(r.position.x - plek.x, r.position.z - plek.z);
        if (d > straal) return;
        raakRobot(r, schade);
        if (typeof duwRobot === 'function') duwRobot(r, { x: (r.position.x - plek.x) / (d || 1), z: (r.position.z - plek.z) / (d || 1) }, 4);
    });
}

// ---------------------------------------------------------------------
// 🌀 C1 S1: RIFT JUMP
// ---------------------------------------------------------------------
let riftJumpTimer = 15, riftSpringPauze = 0;
function updateRiftJump(dt) {
    riftSpringPauze = Math.max(0, riftSpringPauze - dt);
    riftJumpTimer -= dt;
    if (riftJumpTimer <= 0 && rifts.length < 2) {
        riftJumpTimer = 20 + Math.random() * 10;
        maakRift();
        toonBanner('🌀 A RIFT OPENED!', 'WALK INTO IT TO RIFT JUMP • LAND WITH A RIFT SLAM!');
    }
    rifts.slice().forEach(r => {
        r.tijd -= dt; r.ring.rotation.z += dt * 2; r.ring2.rotation.z -= dt * 3; r.g.rotation.y += dt * 0.6;
        if (r.tijd <= 0) { scene.remove(r.g); rifts.splice(rifts.indexOf(r), 1); return; }
        r.g.visible = r.tijd > 4 || Math.floor(r.tijd * 6) % 2 === 0;
        const erin = Math.hypot(camera.position.x - r.g.position.x, camera.position.z - r.g.position.z) < RIFT_AFSTAND;
        if (!erin || riftSpringPauze > 0) return;
        riftSpringPauze = 2.5;
        vonken(camera.position.clone(), '#c084fc', 25, 8);
        // 🎯 landen bij de grootste groep robots (of ergens willekeurig)
        const doel = vijanden.length ? vijanden[Math.floor(Math.random() * vijanden.length)].position : new THREE.Vector3((Math.random() - 0.5) * half, 0, (Math.random() - 0.5) * half);
        camera.position.x = Math.max(-half + 1, Math.min(half - 1, doel.x + 2.5));
        camera.position.z = Math.max(-half + 1, Math.min(half - 1, doel.z + 2.5));
        seizoenSchok(new THREE.Vector3(camera.position.x, 0, camera.position.z), 5.5, 3, '#a855f7');
        toonPopup('🌀 RIFT SLAM! +2 ⭐', '#c084fc');
        seizoenScherven(2);
    });
}

// ---------------------------------------------------------------------
// ❄️ C1 S2: DEEP FREEZE (+ sneeuw in elke arena)
// ---------------------------------------------------------------------
let vriesSneeuw = null;
{
    const oud = raakRobot;
    raakRobot = function (robot, schade = 1) {
        if (mech() === 'vries' && seizoenSpeelt() && robot && robot.userData) {
            const u = robot.userData;
            if (u.bevroren > 0) {   // 💥 verbrijzelen!
                schade *= 2; u.bevroren = 0;
                vonken(robot.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#e0f2fe', 18, 7);
                if (Math.random() < 0.3) toonPopup('❄️ SHATTER! x2', '#7dd3fc');
            } else if (!u.soort.eindbaas) u.bevroren = 1.2;
        }
        return oud(robot, schade);
    };
}
function updateVries() {
    if (!vriesSneeuw) {
        const geo = new THREE.BufferGeometry(), pos = new Float32Array(1200 * 3);
        for (let i = 0; i < pos.length; i += 3) { pos[i] = (Math.random() - 0.5) * 50; pos[i + 1] = Math.random() * 20; pos[i + 2] = (Math.random() - 0.5) * 50; }
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        vriesSneeuw = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#f0f9ff', size: 0.15, transparent: true, opacity: 0.85 }));
        scene.add(vriesSneeuw);
    }
    vriesSneeuw.visible = true;
    const p = vriesSneeuw.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { let y = p.getY(i) - 0.05; if (y < 0) y = 20; p.setY(i, y); }
    p.needsUpdate = true;
    vriesSneeuw.position.set(camera.position.x, 0, camera.position.z);
}

// ---------------------------------------------------------------------
// 👽 C1 S3: TRACTOR BEAMS
// ---------------------------------------------------------------------
let stralen = [], straalTimer = 10;
function updateStralen(dt) {
    straalTimer -= dt;
    if (straalTimer <= 0 && stralen.length < 2) {
        straalTimer = 18;
        const g = new THREE.Group();
        g.position.set((Math.random() - 0.5) * half * 1.3, 0, (Math.random() - 0.5) * half * 1.3);
        const kegel = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.4, 30, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#4ade80', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, fog: false }));
        kegel.position.y = 15; g.add(kegel);
        const vloer = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ color: '#4ade80', transparent: true, opacity: 0.25 }));
        vloer.rotation.x = -Math.PI / 2; vloer.position.y = 0.05; g.add(vloer);
        scene.add(g);
        stralen.push({ g, kegel, tijd: 16 });
        toonBanner('🛸 A TRACTOR BEAM!', 'STAND IN IT FOR ZERO GRAVITY • ROBOTS IN IT GET ABDUCTED');
    }
    stralen.slice().forEach(s => {
        s.tijd -= dt; s.kegel.material.opacity = 0.18 + Math.sin(performance.now() / 200) * 0.06;
        if (s.tijd <= 0) { scene.remove(s.g); stralen.splice(stralen.indexOf(s), 1); return; }
        if (Math.hypot(camera.position.x - s.g.position.x, camera.position.z - s.g.position.z) < 2.4) {
            if (typeof maanTot !== 'undefined') { if (Date.now() > maanTot) toonPopup('🛸 ZERO GRAVITY! Jump!', '#4ade80'); maanTot = Date.now() + 5000; }
        }
        vijanden.slice().forEach(r => {   // 👽 ontvoerd!
            if (r.userData.soort.eindbaas || Math.hypot(r.position.x - s.g.position.x, r.position.z - s.g.position.z) > 2.4) return;
            r.userData.ontvoer = (r.userData.ontvoer || 0) + dt;
            r.position.y = r.userData.ontvoer * 2;
            if (r.userData.ontvoer > 2) { r.position.y = 0; r.userData.ontvoer = 0; raakRobot(r, 999); toonPopup('👽 ABDUCTED! +1 ⭐', '#4ade80'); seizoenScherven(1); }
        });
    });
}

// ---------------------------------------------------------------------
// 👑 C1 S4: BOB BEAM (L) + een baas in elk potje
// ---------------------------------------------------------------------
let bobBeamLading = 0, bobBeamBaas = false;
const BOB_BEAM_NODIG = 8;
{
    const oud = statsKill;
    statsKill = function (robot) { oud(robot); if (mech() === 'bobbeam' && seizoenSpeelt() && bobBeamLading < BOB_BEAM_NODIG) { bobBeamLading++; if (bobBeamLading === BOB_BEAM_NODIG) toonBanner('🔫 BOB BEAM READY!', TOUCH ? 'TAP 🔫 TO FIRE' : 'PRESS L TO FIRE'); } };
}
function vuurBobBeam() {
    if (mech() !== 'bobbeam' || !seizoenSpeelt() || bobBeamLading < BOB_BEAM_NODIG) return false;
    bobBeamLading = 0;
    const richting = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    const eind = camera.position.clone().addScaledVector(richting, 40);
    laserStraal(camera.position.clone().add(new THREE.Vector3(0, -0.3, 0)), eind, '#22d3ee', 0.5, 0.6);
    laserStraal(camera.position.clone().add(new THREE.Vector3(0, -0.3, 0)), eind, '#ffffff', 0.2, 0.6);
    geluid('megalaser');
    vijanden.slice().forEach(r => {   // alles op de lijn van de straal
        const naar = r.position.clone().add(new THREE.Vector3(0, 1, 0)).sub(camera.position), langs = naar.dot(richting);
        if (langs < 0 || langs > 40) return;
        if (naar.clone().sub(richting.clone().multiplyScalar(langs)).length() < 2.2) raakRobot(r, 12);
    });
    toonPopup('🔫 BOB BEAM!!!', '#22d3ee');
    return true;
}
function updateBobBeam() {
    if (!bobBeamBaas && typeof startTijd !== 'undefined' && performance.now() - startTijd > 45000) {   // 👑 na 45 seconden: een baas
        bobBeamBaas = true;
        spawnRobot('baas', 0, -half * 0.6);
        if (typeof updateInfo === 'function') updateInfo();
        toonBanner('👑 EVIL BOB SENT A BOSS!', 'CHARGE YOUR BOB BEAM AND TAKE IT DOWN!');
    }
}

// ---------------------------------------------------------------------
// 👾 C2 S2: GLITCH EVENTS
// ---------------------------------------------------------------------
let glitchTimer = 20, glitchNu = null;
const GLITCHES = [
    ['🌙 LOW GRAVITY', () => { if (typeof maanTot !== 'undefined') maanTot = Date.now() + 10000; }],
    ['🐜 TINY ROBOTS', () => vijanden.forEach(r => { r.scale.setScalar(0.5); r.userData.glitchSchaal = true; })],
    ['🦖 GIANT ROBOTS (but slow)', () => vijanden.forEach(r => { r.scale.setScalar(1.6); r.userData.glitchSchaal = true; r.userData.bevroren = 1; })],
    ['⚡ SUPER SPEED', () => { buffs.snel = 10; }],
    ['🔀 POSITION SWAP', () => { const r = vijanden[Math.floor(Math.random() * vijanden.length)]; if (!r) return; const x = camera.position.x, z = camera.position.z; camera.position.x = r.position.x; camera.position.z = r.position.z; r.position.x = x; r.position.z = z; vonken(camera.position.clone(), '#22c55e', 20, 7); }],
    ['💥 GLITCH BLAST', () => seizoenSchok(new THREE.Vector3(camera.position.x, 0, camera.position.z), 7, 2, '#22c55e')]
];
function updateGlitchEvents(dt) {
    glitchTimer -= dt;
    if (glitchTimer <= 0) {
        glitchTimer = 25;
        const [naam, doe] = GLITCHES[Math.floor(Math.random() * GLITCHES.length)];
        doe(); glitchNu = 10;
        toonBanner(`👾 GLITCH: ${naam}!`, 'THE WORLD IS GLITCHING... +2 ⭐');
        seizoenScherven(2);
        geluid('grijp');
    }
    if (glitchNu !== null) { glitchNu -= dt; if (glitchNu <= 0) { glitchNu = null; vijanden.forEach(r => { if (r.userData.glitchSchaal) { r.scale.setScalar(r.userData.soort.schaal || 1); r.userData.glitchSchaal = false; } }); } }
}

// ---------------------------------------------------------------------
// 🌊 C2 S3: RISING TIDE (de surfboards komen uit chapter2.js)
// ---------------------------------------------------------------------
let tij = null, tijTimer = 20, tijHoog = 0, tijSchade = 0;
function updateTij(dt) {
    if (!tij) {
        tij = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, half * 2), new THREE.MeshBasicMaterial({ color: '#2dd4bf', transparent: true, opacity: 0.35, depthWrite: false }));
        tij.rotation.x = -Math.PI / 2; scene.add(tij);
    }
    tij.visible = true;
    tijTimer -= dt;
    if (tijTimer <= 0 && tijHoog === 0) { tijHoog = 15; tijTimer = 35; toonBanner('🌊 THE TIDE IS RISING!', 'GET OFF THE FLOOR: CLIMB A BLOCK OR GRAB A 🏄 SURFBOARD!'); }
    const doelY = tijHoog > 0 ? 0.6 : -0.2;
    tij.position.y += (doelY - tij.position.y) * Math.min(1, dt * 1.5);
    if (tijHoog > 0) {
        tijHoog = Math.max(0, tijHoog - dt);
        if (tijHoog === 0) { toonPopup('🌊 The tide goes down... +3 ⭐ for surviving!', '#2dd4bf'); seizoenScherven(3); }
        tijSchade += dt;
        if (tijSchade > 1) {
            tijSchade = 0;
            const opDeGrond = camera.position.y < ooghoogte + 0.35;
            if (opDeGrond && !(buffs.snel > 0)) auw(4);   // 🏄 met een surfboard (supersnel) ben je veilig
            vijanden.slice().forEach(r => { if (!r.userData.soort.vlieg) raakRobot(r, 0.4); });   // ⚡ robots in het code-water krijgen een schok
        }
    }
}

// ---------------------------------------------------------------------
// 🔄 C2 S4: TEAMKRACHTEN
// ---------------------------------------------------------------------
let bobDrones = [], glitchDashPauze = 0;
function updateTeam(dt) {
    glitchDashPauze = Math.max(0, glitchDashPauze - dt);
    if (opslag.seizoenSpel.kant !== 'bob') { bobDrones.forEach(d => scene.remove(d.mesh)); bobDrones = []; return; }
    while (bobDrones.length < 2) {   // 🤖 2 Bob-drones die om je heen vliegen
        const m = new THREE.Group();
        m.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: '#22c55e' })));
        const oog = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.02), new THREE.MeshBasicMaterial({ color: '#a5f3fc' })); oog.position.z = -0.16; m.add(oog);
        scene.add(m); bobDrones.push({ mesh: m, schiet: Math.random() });
    }
    const t = performance.now() / 1000;
    bobDrones.forEach((d, i) => {
        const a = t * 1.5 + i * Math.PI;
        d.mesh.position.set(camera.position.x + Math.cos(a) * 1.3, camera.position.y + 0.3, camera.position.z + Math.sin(a) * 1.3);
        d.schiet -= dt;
        const doel = vijanden.filter(r => r.position.distanceTo(d.mesh.position) < 14).sort((a2, b) => a2.position.distanceTo(d.mesh.position) - b.position.distanceTo(d.mesh.position))[0];
        if (doel) d.mesh.lookAt(doel.position.clone().add(new THREE.Vector3(0, 1, 0)));
        if (doel && d.schiet <= 0) { d.schiet = 0.9; laserStraal(d.mesh.position.clone(), doel.position.clone().add(new THREE.Vector3(0, 1, 0)), '#4ade80', 0.04, 0.1); raakRobot(doel, 0.5); }
    });
}
function glitchDash() {
    if (mech() !== 'team' || opslag.seizoenSpel.kant !== 'glitch' || !seizoenSpeelt() || glitchDashPauze > 0) return false;
    glitchDashPauze = 4;
    const richting = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); richting.y = 0; richting.normalize();
    const van = camera.position.clone();
    camera.position.x = Math.max(-half + 1, Math.min(half - 1, camera.position.x + richting.x * 7));
    camera.position.z = Math.max(-half + 1, Math.min(half - 1, camera.position.z + richting.z * 7));
    laserStraal(van, camera.position.clone(), '#22c55e', 0.15, 0.3);
    vijanden.slice().forEach(r => {   // alles wat je passeert krijgt schade
        const p = r.position.clone(); p.y = van.y;
        const lijn = camera.position.clone().sub(van), t = Math.max(0, Math.min(1, p.clone().sub(van).dot(lijn) / lijn.lengthSq()));
        if (p.distanceTo(van.clone().addScaledVector(lijn, t)) < 1.8) raakRobot(r, 3);
    });
    vonken(camera.position.clone(), '#22c55e', 20, 7); geluid('grijp');
    toonPopup('👾 GLITCH DASH!', '#22c55e');
    return true;
}

// ⌨️ L = de kracht van dit seizoen (Bob Beam of Glitch Dash)
addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat) { if (!vuurBobBeam()) glitchDash(); } });
(() => {   // 📱 telefoon: een knop
    const ui = document.getElementById('touchUI'); if (!ui) return;
    const k = document.createElement('div'); k.className = 'tKnop'; k.id = 'tKracht';
    k.style.cssText = 'left:calc(50% + 82px);top:64px;width:44px;height:44px;font-size:20px;border-color:#22d3ee;display:none';
    ui.appendChild(k);
    k.addEventListener('touchstart', e => { e.preventDefault(); if (!vuurBobBeam()) glitchDash(); });
    setInterval(() => { const m = mech(); const aan = m === 'bobbeam' || (m === 'team' && opslag.seizoenSpel.kant === 'glitch'); k.style.display = aan ? 'flex' : 'none'; k.textContent = m === 'bobbeam' ? '🔫' : '👾'; }, 1000);
})();

// 🔁 elke frame: de gameplay van het seizoen van nu
let laatsteMech = null;
{
    const oud = updateGeheimen;
    updateGeheimen = function (dt) {
        oud(dt);
        const m = mech(), speelt = seizoenSpeelt();
        if (!gestart) { bobBeamBaas = false; bobBeamLading = 0; tijHoog = 0; stralen.forEach(s => scene.remove(s.g)); stralen = []; bobDrones.forEach(d => scene.remove(d.mesh)); bobDrones = []; }
        if (vriesSneeuw) vriesSneeuw.visible = speelt && m === 'vries';
        if (tij) tij.visible = speelt && m === 'surf';
        if (!speelt) return;
        if (m === 'riftjump') updateRiftJump(dt);
        if (m === 'vries') updateVries();
        if (m === 'straal') updateStralen(dt);
        if (m === 'bobbeam') updateBobBeam();
        if (m === 'glitchEvents') updateGlitchEvents(dt);
        if (m === 'surf') updateTij(dt);
        if (m === 'team') updateTeam(dt);
        if (m !== laatsteMech) laatsteMech = m;
    };
}
// 📊 een klein balkje in beeld voor de Bob Beam
(() => {
    const el = document.createElement('div'); el.id = 'krachtBalk';
    el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:6;font-family:Orbitron,sans-serif;font-size:12px;letter-spacing:2px;color:#a5f3fc;text-shadow:0 1px 4px #000;display:none';
    document.body.appendChild(el);
    setInterval(() => {
        const m = mech(), aan = seizoenSpeelt() && (m === 'bobbeam' || (m === 'team' && opslag.seizoenSpel.kant === 'glitch'));
        el.style.display = aan ? 'block' : 'none';
        if (m === 'bobbeam') el.textContent = bobBeamLading >= BOB_BEAM_NODIG ? `🔫 BOB BEAM READY! (${TOUCH ? 'tap 🔫' : 'L'})` : `🔫 BOB BEAM ${'▰'.repeat(bobBeamLading)}${'▱'.repeat(BOB_BEAM_NODIG - bobBeamLading)}`;
        else if (m === 'team') el.textContent = glitchDashPauze > 0 ? `👾 GLITCH DASH in ${Math.ceil(glitchDashPauze)}s` : `👾 GLITCH DASH READY (${TOUCH ? 'tap 👾' : 'L'})`;
    }, 200);
})();
