'use strict';
// =====================================================================
// 🎬 REPLAY: kijk de laatste 20 seconden van je potje terug.
// Opnemen: 10 keer per seconde een "foto" (waar jij bent, waar alle robots zijn), net als een dashcam.
// Terugkijken: de camera volgt jouw robot van achteren, robots die kapotgingen ontploffen opnieuw.
// =====================================================================
const REPLAY_SECONDEN = 20;        // hoe lang terug je kunt kijken
const REPLAY_FOTOS_PER_SEC = 10;

const replayFotos = [];            // [{ t, x, y, z, r, robots: [[id, x, y, z, draai]] }]
const replayModellen = new Map();  // robot-id -> een kopie van het robotje (om in de replay te laten zien)
let replay = null;                 // tijdens het terugkijken: { t, eind, snel, verborgen, vorige }

// ---------------------------------------------------------------------
// ⏺️ opnemen
// ---------------------------------------------------------------------
function replayOpname() {
    if (!gestart || dood || gewonnen || replay || versus) return;
    if (replayFotos.length && replayFotos[0].spel !== startTijd) { replayFotos.length = 0; replayModellen.clear(); }   // nieuw spel = nieuwe opname
    const foto = { spel: startTijd, t: performance.now() / 1000, x: camera.position.x, y: camera.position.y, z: camera.position.z, r: draaiing, robots: [] };
    vijanden.forEach(v => {
        if (!replayModellen.has(v.uuid)) {
            const kopie = v.clone();   // deelt de vormen en kleuren met het echte robotje (dat kost bijna niks)
            kopie.traverse(d => { if (d.userData) d.userData = { ...d.userData, hoofd: false }; });
            replayModellen.set(v.uuid, kopie);
        }
        foto.robots.push([v.uuid, v.position.x, v.position.y, v.position.z, v.rotation.y]);
    });
    replayFotos.push(foto);
    const grens = REPLAY_SECONDEN * REPLAY_FOTOS_PER_SEC;
    while (replayFotos.length > grens) replayFotos.shift();
    if (replayFotos.length % 50 === 0) {   // af en toe opruimen: kopietjes van robots die niet meer in de opname zitten
        const nodig = new Set(); replayFotos.forEach(f => f.robots.forEach(r => nodig.add(r[0])));
        [...replayModellen.keys()].forEach(id => { if (!nodig.has(id)) replayModellen.delete(id); });
    }
}
setInterval(replayOpname, 1000 / REPLAY_FOTOS_PER_SEC);

// ---------------------------------------------------------------------
// ▶️ terugkijken
// ---------------------------------------------------------------------
function startReplay() {
    if (replay || replayFotos.length < 10) return;
    const eerste = replayFotos[0], laatste = replayFotos[replayFotos.length - 1];
    // alles wat er nu staat even verstoppen
    const verborgen = [];
    vijanden.forEach(v => { if (v.visible) { v.visible = false; verborgen.push(v); } });
    levensBalken.forEach(b => { if (b.visible) { b.visible = false; verborgen.push(b); } });
    if (typeof bob !== 'undefined' && bob.visible) { bob.visible = false; verborgen.push(bob); }
    replay = { t: eerste.t, begin: eerste.t, eind: laatste.t, snel: 1, verborgen, opScene: new Set(), weg: new Set() };
    scherm.classList.add('verborgen');
    document.getElementById('killcamBalk').classList.add('verborgen');
    const balk = document.getElementById('replayBalk');
    balk.classList.remove('verborgen');
    tekenReplayBalk();
    if (typeof derdePersoon !== 'undefined') armen.forEach(a => { a.arm.visible = false; });
}
function stopReplay() {
    if (!replay) return;
    replayModellen.forEach(m => scene.remove(m));
    replay.verborgen.forEach(o => { o.visible = true; });
    spelerRobot.visible = false;
    if (typeof novaSpeler !== 'undefined') novaSpeler.visible = false;
    replay = null;
    document.getElementById('replayBalk').classList.add('verborgen');
    scherm.classList.remove('verborgen');
}
function tekenReplayBalk() {
    const balk = document.getElementById('replayBalk');
    const deel = (replay.t - replay.begin) / Math.max(0.1, replay.eind - replay.begin);
    balk.querySelector('.replayVul').style.width = `${Math.min(100, deel * 100)}%`;
    balk.querySelector('#replaySnel').textContent = `⏩ ${replay.snel}x`;
}
/** de foto op tijdstip t (tussen twee foto's in: precies het midden ertussen uitrekenen = "interpoleren") */
function replayFotoOp(t) {
    let i = replayFotos.findIndex(f => f.t > t);
    if (i <= 0) return { a: replayFotos[Math.max(0, i === 0 ? 0 : replayFotos.length - 1)], b: null, k: 0 };
    const a = replayFotos[i - 1], b = replayFotos[i];
    return { a, b, k: (t - a.t) / (b.t - a.t) };
}
const meng = (a, b, k) => a + (b - a) * k;
/** elke frame tijdens de replay (vlak voordat de game loop het beeld tekent: dan winnen onze camera en robots) */
function replayFrame(dt) {
    if (!replay) return;
    replay.t += (dt || 1 / 60) * replay.snel;
    if (replay.t >= replay.eind) { stopReplay(); return; }
    const { a, b, k } = replayFotoOp(replay.t);
    const x = b ? meng(a.x, b.x, k) : a.x, y = b ? meng(a.y, b.y, k) : a.y, z = b ? meng(a.z, b.z, k) : a.z, r = b ? meng(a.r, b.r, k) : a.r;
    // jij
    const model = typeof isNova === 'function' && isNova() ? novaSpeler : spelerRobot;
    model.visible = true;
    model.position.set(x, y - ooghoogte, z);
    model.rotation.y = r + (model === novaSpeler ? Math.PI : 0);
    // de robots
    const nu = new Set();
    a.robots.forEach(([id, rx, ry, rz, rd]) => {
        const m = replayModellen.get(id); if (!m) return;
        const lat = b && b.robots.find(q => q[0] === id);
        m.position.set(lat ? meng(rx, lat[1], k) : rx, lat ? meng(ry, lat[2], k) : ry, lat ? meng(rz, lat[3], k) : rz);
        m.rotation.y = rd;
        if (!replay.opScene.has(id)) { scene.add(m); replay.opScene.add(id); }
        nu.add(id);
    });
    replay.opScene.forEach(id => {   // weg uit de opname = kapotgegaan: BOEM (nog een keer)
        if (nu.has(id)) return;
        const m = replayModellen.get(id);
        if (m) { scene.remove(m); if (!replay.weg.has(id)) { replay.weg.add(id); ontploffingsEffect(m.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 3, '#fb923c'); vonken(m.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#fb923c', 20, 7); } }
        replay.opScene.delete(id);
    });
    // de camera: achter je, een beetje heen en weer zwaaiend (zoals in een film)
    const hoek = r + Math.sin((replay.t - replay.begin) * 0.4) * 0.6;
    camera.position.set(x + Math.sin(hoek) * 5.5, y + 1.6, z + Math.cos(hoek) * 5.5);
    camera.position.x = Math.max(-half + 0.5, Math.min(half - 0.5, camera.position.x));
    camera.position.z = Math.max(-half + 0.5, Math.min(half - 0.5, camera.position.z));
    camera.lookAt(x, y - 0.4, z);
    tekenReplayBalk();
}

// ---------------------------------------------------------------------
// 🖥️ de balk onderin tijdens de replay, en de knop op het eindscherm
// ---------------------------------------------------------------------
(() => {
    const balk = document.createElement('div');
    balk.id = 'replayBalk'; balk.className = 'verborgen';
    balk.innerHTML = `<b>🎬 REPLAY</b><div class="replayBalkje"><div class="replayVul"></div></div><button id="replaySnel">⏩ 1x</button><button id="replayStop">⏹ STOP</button>`;
    document.body.appendChild(balk);
    const stijl = document.createElement('style');
    stijl.textContent = `#replayBalk { position: fixed; left: 50%; bottom: 120px; transform: translateX(-50%); z-index: 30; display: flex; align-items: center; gap: 12px; padding: 10px 16px;
        background: rgba(2, 6, 23, 0.85); border: 2px solid #f43f5e; border-radius: 14px; font-family: 'Orbitron'; letter-spacing: 2px; color: #fecdd3; }
        #replayBalk b { color: #f43f5e; animation: replayKnipper 1s infinite; } @keyframes replayKnipper { 50% { opacity: 0.4; } }
        .replayBalkje { width: min(320px, 40vw); height: 8px; background: #1e293b; border-radius: 4px; overflow: hidden; } .replayVul { height: 100%; width: 0; background: linear-gradient(90deg, #f43f5e, #fb923c); }
        #replayBalk button { font-family: 'Orbitron'; background: #1e293b; color: #f1f5f9; border: 1px solid #475569; border-radius: 8px; padding: 6px 12px; cursor: pointer; }
        #replayBalk.verborgen { display: none; }`;
    document.head.appendChild(stijl);
    document.getElementById('replayStop').addEventListener('click', e => { e.stopPropagation(); stopReplay(); });
    document.getElementById('replaySnel').addEventListener('click', e => { e.stopPropagation(); if (replay) { replay.snel = replay.snel === 1 ? 2 : replay.snel === 2 ? 0.5 : 1; tekenReplayBalk(); } });
    // het eindscherm verschijnt? dan zetten we er een REPLAY-knop bij (een "MutationObserver" let op veranderingen in de pagina)
    new MutationObserver(() => {
        const opnieuw = scherm.querySelector('button.knop[onclick*="reload"]');
        if (!opnieuw || scherm.querySelector('#replayKnop') || replayFotos.length < 10 || versus) return;
        const knop = document.createElement('button');
        knop.className = 'knop'; knop.id = 'replayKnop'; knop.textContent = '🎬 WATCH REPLAY';
        knop.style.marginTop = '10px';
        knop.addEventListener('click', e => { e.stopPropagation(); startReplay(); });
        opnieuw.after(knop);
    }).observe(scherm, { childList: true, subtree: true });
})();
