'use strict';
// =====================================================================
// 🎬 LIVE SHOWS in ROBOT ARENA (de motor en de afleveringen staan in liveshow.js)
// Hier staat wat een live show in DIT spel doet:
//   🎥 de 3D-wereld: een portaal / ijskristal / moederschip boven de arena, de lucht kleurt mee,
//      3D-sneeuw, bliksem, meteoren, een gigantisch Evil Bob-hoofd en de BOB BEAM
//   🎥 de camera wordt overgenomen op de filmmomenten (alleen tijdens het tekenen!) en je zweeft omhoog
//   🛡️ tijdens filmmomenten kun je niet geraakt worden en staan de robots stil
//   🌀 zit je in het menu? dan word je naar de arena geteleporteerd
//   🤖 de invasie, de bazen en de beloning
// =====================================================================
const SHOW_PLEK = new THREE.Vector3(0, 19, 0);   // hoog boven het midden van de arena
const RA_SHOW_ROBOTS = {   // wie er binnenvalt (invasie) en welke bazen Evil Bob stuurt
    rift:       { inv: ['draak', 'blob', 'blob', 'grotblob', 'blob', 'blob'], boss: ['spin', 'draak'] },
    frozen:     { inv: ['scout', 'rusher', 'rusher', 'drone', 'drone', 'schutter'], boss: ['spin'] },
    mothership: { inv: ['drone', 'drone', 'drone', 'scout', 'scout', 'drone'], boss: ['draak', 'spin'] },
    finale:     { inv: ['blob', 'grotblob', 'drone', 'drone', 'rusher', 'draak'], boss: ['spin', 'draak', 'spin'] }
};
let huidigeShow = null, showDrie = null;
const kleur3 = rgb => new THREE.Color(`rgb(${rgb})`);

// ---------------------------------------------------------------------
// 🧱 de 3D-dingen bouwen (één keer per show)
// ---------------------------------------------------------------------
function maakShowDrie(ep) {
    const g = new THREE.Group(); g.position.copy(SHOW_PLEK); g.visible = false;
    const mat = (k, extra = {}) => new THREE.MeshBasicMaterial({ color: k, fog: false, transparent: true, ...extra });   // fog: false = de mist verbergt het niet
    const d = { g, ep, ringen: [], lucht: scene.background.clone(), mist: scene.fog.color.clone(), dichtheid: scene.fog.density };
    if (ep.prop === 'portal' || ep.prop === 'final') {   // 🌀 draaiende neonringen met een zwart gat
        for (let i = 0; i < 7; i++) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(3 + i * 1.1, 0.12 + (i % 2) * 0.08, 8, 64), mat(i % 2 ? ep.colors.b : ep.colors.a));
            ring.rotation.x = Math.PI / 2; g.add(ring); d.ringen.push(ring);
        }
        const kern = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), mat('#000000', { side: THREE.DoubleSide }));
        kern.rotation.x = Math.PI / 2; kern.position.y = 0.05; g.add(kern);
        d.gloed = new THREE.Mesh(new THREE.CircleGeometry(11, 48), mat(ep.colors.a, { opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
        d.gloed.rotation.x = Math.PI / 2; d.gloed.position.y = 0.1; g.add(d.gloed);
    }
    if (ep.prop === 'crystal') {   // 💎 een gigantisch zwevend ijskristal
        d.kristal = new THREE.Mesh(new THREE.OctahedronGeometry(6, 0), new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#0ea5e9', emissiveIntensity: 0.5, transparent: true, opacity: 0.7, metalness: 0.3, roughness: 0.05, fog: false }));
        d.kristal.scale.set(1, 1.7, 1); d.kristal.position.y = -2; g.add(d.kristal);
        d.gloed = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), mat('#38bdf8', { opacity: 0.12, depthWrite: false })); d.gloed.position.y = -2; g.add(d.gloed);
    }
    if (ep.prop === 'ufo' || ep.prop === 'final') {   // 🛸 het moederschip met trekstralen
        const ufo = new THREE.Group();
        ufo.add(new THREE.Mesh(new THREE.CylinderGeometry(8, 11, 1.6, 40), new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.9, roughness: 0.3, fog: false })));
        const koepel = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#86efac', { opacity: 0.55 })); koepel.position.y = 0.8; ufo.add(koepel);
        d.lampjes = [];
        for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, l = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), mat('#facc15')); l.position.set(Math.cos(a) * 10, -0.4, Math.sin(a) * 10); ufo.add(l); d.lampjes.push(l); }
        d.stralen = [-4.5, 0, 4.5].map(x => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 3.5, SHOW_PLEK.y + 6, 20, 1, true), mat('#4ade80', { opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })); s.position.set(x, -(SHOW_PLEK.y + 6) / 2, 0); ufo.add(s); return s; });
        if (ep.prop === 'final') { ufo.scale.setScalar(0.55); ufo.position.y = 7; }
        g.add(ufo); d.ufo = ufo;
    }
    // 😈 Evil Bob: een gigantisch hoofd (gezicht naar beneden, naar jou)
    const kop = new THREE.Group();
    kop.add(new THREE.Mesh(new THREE.BoxGeometry(6, 4.5, 5), new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.8, roughness: 0.3, fog: false })));
    d.ogen = mat(ep.colors.villain || '#ef4444');
    [-1.4, 1.4].forEach(x => { const oog = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 0.3), d.ogen); oog.position.set(x, 0.5, 2.55); oog.rotation.z = x > 0 ? 0.35 : -0.35; kop.add(oog); });
    const mond = new THREE.Mesh(new THREE.BoxGeometry(3, 0.35, 0.3), mat('#fca5a5')); mond.position.set(0, -1.1, 2.55); kop.add(mond);
    const antenne = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), d.ogen); antenne.position.set(0, 3.2, 0); kop.add(antenne);
    if (ep.bigVillain) {   // 👑 een kroon in zijn eindvorm
        for (let i = 0; i < 5; i++) { const punt = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 4), mat('#facc15')); punt.position.set(-2 + i, 3, 0); kop.add(punt); }
        kop.scale.setScalar(1.6);
    }
    d.ijsLaag = new THREE.Mesh(new THREE.BoxGeometry(7, 5.5, 6), mat('#bae6fd', { opacity: 0.35, depthWrite: false })); d.ijsLaag.visible = false; kop.add(d.ijsLaag);
    kop.rotation.x = Math.PI / 2; kop.position.y = 6; kop.visible = false; g.add(kop); d.kop = kop;
    // 🔫 de BOB BEAM
    const straal = new THREE.Group();
    [[1.6, '#22d3ee', 0.35], [0.8, '#a5f3fc', 0.8], [0.3, '#ffffff', 1]].forEach(([r, k, o]) => straal.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, SHOW_PLEK.y, 16, 1, true), mat(k, { opacity: o, side: THREE.DoubleSide, depthWrite: false }))));
    straal.position.y = -SHOW_PLEK.y / 2; straal.visible = false; g.add(straal); d.straal = straal;
    scene.add(g);
    // ❄️ 3D-sneeuw: duizend puntjes die rond de camera naar beneden dwarrelen
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(1500 * 3);
    for (let i = 0; i < pos.length; i += 3) { pos[i] = (Math.random() - 0.5) * 50; pos[i + 1] = Math.random() * 25; pos[i + 2] = (Math.random() - 0.5) * 50; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    d.sneeuw = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#f0f9ff', size: 0.18, transparent: true, opacity: 0.9, fog: false }));
    d.sneeuw.visible = false; scene.add(d.sneeuw);
    return d;
}

/** elke frame tijdens een show: de 3D-dingen laten leven */
function showFrame(t, dt, show) {
    const ep = show.ep;
    if (!showDrie || showDrie.ep !== ep) { showOpruimen(); showDrie = maakShowDrie(ep); }
    const d = showDrie, aan = showIn3d();
    // 🌌 de lucht en de mist kleuren mee (rood als Evil Bob er is)
    const end = ep.close[1] + 4;
    const mix = t < 20 ? t / 20 : t < end ? 1 : Math.max(0, 1 - (t - end) / 8);
    const boos = t > ep.evilFrom && t < ep.evilTo;
    const lucht = boos ? new THREE.Color('#2a0610') : kleur3(ep.colors.sky).multiplyScalar(2.2);
    scene.background.copy(d.lucht).lerp(lucht, mix);
    scene.fog.color.copy(d.mist).lerp(lucht.clone().multiplyScalar(1.4), mix);
    scene.fog.density = d.dichtheid * (1 - mix * 0.55);
    // 🌀 het grote ding in de lucht
    const r = show.propRadius(t, 1);
    d.g.visible = aan && r > 0.01;
    d.g.scale.setScalar(Math.max(0.001, r));
    d.ringen.forEach((ring, i) => { ring.rotation.z += dt * (0.6 + i * 0.25) * (i % 2 ? -1 : 1); ring.material.color.set(boos ? (i % 2 ? ep.colors.evilB : ep.colors.evilA) : (i % 2 ? ep.colors.b : ep.colors.a)); });
    if (d.gloed) d.gloed.material.color.set(boos && ep.prop !== 'crystal' ? '#ef4444' : ep.colors.a);
    if (d.kristal) {
        d.kristal.rotation.y += dt * 0.4;
        const smelt = show.has('iceCracks', t) ? Math.min(1, (t - 90) / 35) : 0;   // 🔥 hoe meer je smelt, hoe roder hij gloeit
        d.kristal.material.emissive.set(smelt ? '#fb923c' : '#0ea5e9'); d.kristal.material.emissiveIntensity = 0.5 + smelt * 0.8 + (smelt ? Math.sin(t * 20) * 0.2 : 0);
    }
    if (d.ufo) {
        d.ufo.rotation.y += dt * 0.5;
        d.lampjes.forEach((l, i) => l.material.color.set(Math.sin(t * 6 + i) > 0 ? '#facc15' : '#4ade80'));
        const trek = show.has('tractor', t);
        d.stralen.forEach((s, i) => { s.visible = trek; s.material.opacity = 0.14 + Math.sin(t * 4 + i) * 0.06; });
        if (ep.prop === 'final') d.ufo.visible = trek;
        const crash = show.stepsAt(t).find(s => s.fx && s.fx.includes('crash'));
        if (crash) { const p = show.progress(crash, t); d.ufo.position.set(p * 22, -p * p * 24, 0); d.ufo.rotation.z = p * 0.9; }
    }
    // 😈 Evil Bob
    d.kop.visible = show.has('villain', t);
    if (d.kop.visible) {
        const zak = Math.min(1, (t - ep.evilFrom) / 7);
        const esc = show.stepsAt(t).find(s => s.fx && s.fx.includes('villainEscape'));
        d.kop.position.y = (ep.prop === 'crystal' ? -2 : ep.prop === 'ufo' ? -3 : 6 - zak * 9.5) + Math.sin(t * 1.5) * 0.3 + (esc ? show.progress(esc, t) * 30 : 0);
        d.kop.position.x = show.has('beam', t) ? (Math.random() - 0.5) * 0.6 : 0;
        d.ijsLaag.visible = show.has('frozen', t);
        if (!ep.colors.villain) d.ogen.color.setHSL(0, 1, 0.45 + Math.sin(t * 8) * 0.1);
        if (show.has('lasers', t) && aan && Math.random() < dt * 1.5) {   // 🔴 laserogen op de vloer
            const doel = new THREE.Vector3((Math.random() - 0.5) * half * 1.6, 0.1, (Math.random() - 0.5) * half * 1.6);
            laserStraal(d.g.position.clone().add(new THREE.Vector3(0, d.kop.position.y - 2.6, 0)), doel, '#ef4444', 0.12, 0.4); vonken(doel, '#ef4444', 12, 5);
        }
    }
    // ⚡ bliksem en ☄️ meteoren (alleen voor het oog, ze doen geen schade)
    if (aan && show.has('lightning', t) && Math.random() < dt * 2.5) {
        const doel = new THREE.Vector3((Math.random() - 0.5) * half * 1.8, 0, (Math.random() - 0.5) * half * 1.8);
        laserStraal(d.g.position.clone(), doel, ep.colors.crack, 0.1, 0.25); vonken(doel, ep.colors.a, 10, 5);
    }
    if (aan && (show.has('meteors', t) || show.has('spawn', t)) && Math.random() < dt * 0.8) {
        const plek = new THREE.Vector3((Math.random() - 0.5) * half * 1.6, 0.5, (Math.random() - 0.5) * half * 1.6);
        ontploffingsEffect(plek, 2.2, ep.prop === 'crystal' ? '#7dd3fc' : '#fb923c'); vonken(plek, ep.prop === 'crystal' ? '#e0f2fe' : '#fde047', 16, 7);
    }
    // ❄️ sneeuw
    d.sneeuw.visible = aan && show.has('snow', t);
    if (d.sneeuw.visible) {
        const p = d.sneeuw.geometry.attributes.position, zwaar = show.has('snowHeavy', t);
        for (let i = 0; i < p.count; i++) {
            let y = p.getY(i) - dt * (zwaar ? 9 : 3), x = p.getX(i) + dt * (zwaar ? 5 : 0.5);
            if (y < 0) { y = 25; x = (Math.random() - 0.5) * 50; }
            p.setXYZ(i, x > 25 ? -25 : x, y, p.getZ(i));
        }
        p.needsUpdate = true;
        d.sneeuw.position.set(camera.position.x, 0, camera.position.z);
    }
    // 🔫 BOB BEAM, 💥 implosie en 🎆 vuurwerk
    d.straal.visible = aan && show.has('beam', t);
    if (d.straal.visible) { const dik = (show.has('rainbowBeam', t) ? 1.8 : 1) + Math.sin(t * 50) * 0.15; d.straal.children.forEach(c => { c.scale.x = c.scale.z = dik; }); if (show.has('rainbowBeam', t)) d.straal.children[0].material.color.setHSL((t * 1.5) % 1, 0.9, 0.6); }
    if (aan) {
        show.once('implosie3d', t >= ep.close[0] + 2, () => { for (let i = 0; i < 4; i++) setTimeout(() => { ontploffingsEffect(SHOW_PLEK.clone(), 6, '#ffffff'); vonken(SHOW_PLEK.clone(), ep.colors.a, 40, 12); }, i * 150); });
        if (show.has('fireworks', t) && Math.random() < dt * (show.has('fireworksBig', t) ? 5 : 2.5) && typeof vuurwerk === 'function') vuurwerk();
    }
    if (t > show.duration - 1) showOpruimen();
}
function showOpruimen() {
    if (!showDrie) return;
    scene.background.copy(showDrie.lucht); scene.fog.color.copy(showDrie.mist); scene.fog.density = showDrie.dichtheid;
    scene.remove(showDrie.g); scene.remove(showDrie.sneeuw); showDrie = null;
}
/** speel je (en geen lobby)? dan doen we het in 3D */
function showIn3d() { return typeof gestart !== 'undefined' && gestart && !document.body.classList.contains('lobby'); }

// ---------------------------------------------------------------------
// 🎥 DE CAMERA OVERNEMEN op de filmmomenten: iedereen kijkt naar de lucht en zweeft omhoog.
// LET OP: in Robot Arena IS de camera jouw positie. Daarom verplaatsen we hem alleen heel even TIJDENS het
// tekenen (renderer.render), en zetten we hem daarna meteen terug. Anders zou je echt wegvliegen!
// ---------------------------------------------------------------------
function showCamera() {
    if (!huidigeShow || !huidigeShow.running || !showIn3d()) return null;
    const t = huidigeShow.time(), film = huidigeShow.stepsAt(t).find(s => s.film);
    if (!film) return null;
    const k = Math.max(0, Math.min(1, (t - film.a) / 1.5, (film.b - t) / 1.5));   // zacht erin en eruit
    const villain = huidigeShow.has('villain', t) && !huidigeShow.has('hero', t);
    return { zweef: Math.sin(Math.min(1, (t - film.a) / 3) * Math.PI / 2) * 4 * k, k, doel: SHOW_PLEK.clone().add(new THREE.Vector3(0, villain ? -5 : 0, 0)) };
}
{
    const echtRender = renderer.render.bind(renderer);
    renderer.render = function (sc, cam, ...rest) {
        const film = cam === camera ? showCamera() : null;
        if (!film) return echtRender(sc, cam, ...rest);
        const pos = camera.position.clone(), rot = camera.quaternion.clone();
        camera.position.y += film.zweef;   // 🪂 je zweeft omhoog
        camera.lookAt(new THREE.Vector3(0, 0, -1).applyQuaternion(rot).add(camera.position).lerp(film.doel, film.k));
        camera.updateMatrixWorld();
        const uit = echtRender(sc, cam, ...rest);
        camera.position.copy(pos); camera.quaternion.copy(rot); camera.updateMatrixWorld();   // en weer terug!
        return uit;
    };
}

// 🛡️ TIJDENS DE FILMMOMENTEN: jij kunt niet geraakt worden en de robots staan stil
function riftFilmNu() { return !!(huidigeShow && huidigeShow.isFilm()); }
{
    const oudAuw = auw;
    auw = function (schade, bron) { if (riftFilmNu()) return; return oudAuw(schade, bron); };
    const oudDenkt = robotDenkt;
    robotDenkt = function (robot, dt) { if (riftFilmNu()) return; return oudDenkt(robot, dt); };
}

/** 🌀 TELEPORT: zit je in het menu of de lobby? Dan word je automatisch naar de arena gestuurd (net als bij Fortnite!) */
function showTeleport() {
    const bezig = gestart || (typeof arcadeBezig !== 'undefined' && arcadeBezig) || (typeof kijker !== 'undefined' && kijker) || (typeof kamerCode !== 'undefined' && kamerCode);
    if (bezig) return;
    toonBanner('🌀 TELEPORTING YOU TO THE EVENT...', 'GET READY!');
    setTimeout(() => {
        if (gestart || !huidigeShow || !huidigeShow.running) return;
        if (typeof toonTab === 'function') toonTab('menu');
        modus = 'training';   // een rustige arena: geen golven, alleen het event
        vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
        levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
        spawnRij = []; golfPauze = 0; golfTotaal = 0;
        if (TOUCH) startSpelen();
        else {
            begin();
            scherm.classList.add('verborgen');
            toonPopup('🖱️ CLICK TO JOIN THE FIGHT!', '#c084fc');
            renderer.domElement.addEventListener('click', () => { if (!spelBezig && gestart && !dood) startSpelen(); }, { once: true });
        }
    }, 2500);
}

/** ▶️ een show starten (vanuit een live event) */
function startShow(ev) {
    const id = LIVE_EPISODES[ev.id] ? ev.id : 'rift';
    const geleden = Date.now() + (typeof liveVerschil !== 'undefined' ? liveVerschil : 0) - Number(ev.at || Date.now());
    if (huidigeShow && huidigeShow.running) return;
    const ep = LIVE_EPISODES[id], robots = RA_SHOW_ROBOTS[id] || RA_SHOW_ROBOTS.finale;
    const laatKomen = lijst => { if (!gestart || versus || typeof spawnRobot !== 'function') return; lijst.forEach((s, i) => spawnRobot(s, (i - lijst.length / 2) * 4.5, -9)); if (typeof updateInfo === 'function') updateInfo(); };
    huidigeShow = new LiveShow(id, {
        side: 'ra', use3d: showIn3d, onFrame: showFrame,
        shakeEl: typeof renderer !== 'undefined' ? renderer.domElement : null,
        hooks: {
            invasion: () => laatKomen(robots.inv),
            boss: () => laatKomen(robots.boss),
            reward: taps => {
                opslag.bolts += ep.reward.bolts;   // (rechtstreeks: in de event-arena telt verdien() niet, dat is training)
                if (typeof xpErbij === 'function') xpErbij(150);
                const nieuw = !opslag.spelerSkins.includes(ep.reward.raSkin);
                if (nieuw) opslag.spelerSkins.push(ep.reward.raSkin);
                bewaar();
                setTimeout(() => toonBanner(`${ep.icon} YOU SAVED BOTH WORLDS!`, `+${ep.reward.bolts} ⚙️${nieuw ? ` + ${SPELER_SKINS[ep.reward.raSkin].naam.toUpperCase()} SKIN (only from this event!)` : ''} • YOU TAPPED ${taps}x`), 1500);
                if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
            }
        }
    });
    huidigeShow.eventAt = Number(ev.at) || 0;   // 🗳️ (iedereen met hetzelfde event stemt in dezelfde stembus)
    huidigeShow.start(geleden);
    showTeleport();
}
const startRift = startShow;   // (de oude naam, voor het admin-paneel)

// 🛡️ in het admin-paneel en bij de live events: elke aflevering
LIVE_EPISODE_ORDER.slice().reverse().forEach(id => {
    const ep = LIVE_EPISODES[id];
    RA_LIVE[id] = { naam: `${ep.icon} EP ${ep.nr}: ${ep.name} (BOTH GAMES)`, doe: ev => startShow(ev), altijd: true };
    ADMIN_EVENTS.unshift(id);
});

// ---------------------------------------------------------------------
// 👁️🕰️🟩🌊 de NIEUWE dingen in de lucht ook in 3D (voor de unieke shows)
// ---------------------------------------------------------------------
{
    const oudMaak = maakShowDrie, oudFrame = showFrame;
    maakShowDrie = function (ep) {
        const d = oudMaak(ep), g = d.g, c = ep.colors;
        const mat = (k, extra = {}) => new THREE.MeshBasicMaterial({ color: k, fog: false, transparent: true, ...extra });
        if (ep.prop === 'eye') {   // 👁️ een groot oog dat naar beneden kijkt
            d.oog = new THREE.Group();
            d.oog.add(new THREE.Mesh(new THREE.SphereGeometry(6, 32, 20), mat('#1c0505')));
            d.iris = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), mat('#ef4444', { side: THREE.DoubleSide }));
            const pupil = new THREE.Mesh(new THREE.CircleGeometry(1, 24), mat('#000000', { side: THREE.DoubleSide })); pupil.position.z = 0.05; d.iris.add(pupil);
            d.iris.position.y = -6.02; d.iris.rotation.x = Math.PI / 2; d.oog.add(d.iris);
            const rand = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.25, 8, 48), mat(c.a)); rand.rotation.x = Math.PI / 2; d.oog.add(rand);
            g.add(d.oog);
        }
        if (ep.prop === 'clock') {   // 🕰️ een kapotte klok
            const plaat = new THREE.Mesh(new THREE.CircleGeometry(7, 48), mat('#0f172a', { side: THREE.DoubleSide })); plaat.rotation.x = Math.PI / 2; g.add(plaat);
            const rand = new THREE.Mesh(new THREE.TorusGeometry(7, 0.35, 8, 64), mat(c.a)); rand.rotation.x = Math.PI / 2; g.add(rand);
            d.wijzers = [[5.5, 0.25], [3.5, 0.5]].map(([l, b]) => { const p = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(b, 0.2, l), mat(c.b)); m.position.z = l / 2; p.add(m); p.position.y = -0.2; g.add(p); return p; });
        }
        if (ep.prop === 'grid') {   // 🟩 een zwevend blok pixels
            d.pixels = [];
            for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
                if (Math.hypot(i, j) > 4.5) continue;
                const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), mat((i + j) % 2 ? c.a : c.b)); p.position.set(i * 1.6, 0, j * 1.6); g.add(p); d.pixels.push(p);
            }
        }
        if (ep.prop === 'wave') {   // 🌊 een ronde golf van code
            d.golf = new THREE.Mesh(new THREE.TorusGeometry(8, 1.6, 12, 64), mat(c.a, { opacity: 0.75 })); d.golf.rotation.x = Math.PI / 2; g.add(d.golf);
            d.golf2 = new THREE.Mesh(new THREE.TorusGeometry(5, 1, 12, 48), mat(c.b, { opacity: 0.6 })); d.golf2.rotation.x = Math.PI / 2; g.add(d.golf2);
        }
        return d;
    };
    showFrame = function (t, dt, show) {
        oudFrame(t, dt, show);
        const d = showDrie; if (!d) return;
        if (d.iris) { d.iris.position.x = Math.sin(t * 0.8) * 2.5; d.iris.position.z = Math.cos(t * 1.1) * 1.5; }
        if (d.wijzers) { const v = t * (1 + t / 40); d.wijzers[0].rotation.y = -v * 3; d.wijzers[1].rotation.y = -v * 0.4; }
        if (d.pixels) d.pixels.forEach((p, i) => { p.position.y = Math.sin(t * 3 + i) * 0.6; p.visible = Math.sin(t * 7 + i * 2.3) > -0.7; });
        if (d.golf) { d.golf.position.y = Math.sin(t * 2) * 1.2; d.golf2.position.y = Math.sin(t * 2 + 1.5) * 1.2; d.golf.rotation.z += dt * 0.3; }
    };
}
