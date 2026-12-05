'use strict';
// =====================================================================
// 🏠 LOBBY: het startmenu als een echte game-lobby.
//   bovenin  = menuknoppen (shop, online, stats...) + je bolts, tokens en level
//   links    = de spelmodi (klik om te kiezen)
//   midden   = JOUW robot op een podium, met je online vrienden ernaast
//   rechtsonder = de grote PLAY-knop
// De nieuwe knoppen "drukken" op de oude (onzichtbare) knoppen, zodat alles wat al werkte blijft werken.
// =====================================================================
const LOBBY_PODIUM = new THREE.Vector3(0, 0, 0);   // waar je robot staat
const LOBBY_MODI = [
    { id: 'campaign', icoon: '▶', naam: 'CAMPAIGN', uitleg: '10 waves • 2 bosses', knop: 'startKnop' },
    { id: 'endless', icoon: '♾️', naam: 'ENDLESS', uitleg: 'How far can you go?', knop: 'endlessKnop' },
    { id: 'daily', icoon: '📅', naam: 'DAILY CHALLENGE', uitleg: 'A new rule every day', knop: 'dailyKnop' },
    { id: 'story', icoon: '📖', naam: 'STORY', uitleg: 'Bob, Nova and Evil Bob', tab: 'story' },
    { id: 'br', icoon: '👑', naam: 'BATTLE ROYALE', uitleg: '20 robots, 1 winner', knop: 'brKnop' },
    { id: 'training', icoon: '🎯', naam: 'TRAINING', uitleg: 'Practice on dummies', knop: 'trainingKnop' },
    // 🎲 de spelmodi uit modi.js staan er gewoon tussen (geen apart scherm meer)
    ...(typeof MODI !== 'undefined' ? MODI.map(m => ({ id: m.id, icoon: m.icoon, naam: m.naam, uitleg: m.uitleg.split('.')[0].split('!')[0], start: () => startModus(m.id) })) : [])
];
const LOBBY_MENU = [['shop', '🛒', 'SHOP'], ['locker', '🎒', 'LOCKER'], ['online', '🌐', 'ONLINE'], ['stats', '📊', 'STATS'], ['awards', '🏆', 'AWARDS'], ['arcade', '🕹️', 'ARCADE'],
    ['controls', '🎮', 'CONTROLS'], ['enemies', '🤖', 'ENEMIES'], ['attacks', '💥', 'ATTACKS'], ['settings', '⚙️', 'SETTINGS']];
let lobbyKeuze = 'campaign';
try { lobbyKeuze = localStorage.getItem('robotarena_lobbymodus') || 'campaign'; } catch (e) { /* */ }
if (!LOBBY_MODI.some(m => m.id === lobbyKeuze && !m.tab)) lobbyKeuze = 'campaign';

// ---------------------------------------------------------------------
// 🧱 de lobby-onderdelen maken
// ---------------------------------------------------------------------
(() => {
    const menu = document.getElementById('tab-menu');
    // bovenin: de balk
    const balk = document.createElement('div'); balk.id = 'lobbyBalk';
    balk.innerHTML = `<div class="lobbyLogo">ROBOT <span>ARENA</span></div><div class="lobbyNav">${LOBBY_MENU.map(([id, ic, naam]) => `<button data-lobbynav="${id}"><span>${ic}</span>${naam}</button>`).join('')}</div><div id="lobbyGeld"></div>`;
    scherm.appendChild(balk);
    // links: de spelmodi + moeilijkheid + arena
    const links = document.createElement('div'); links.id = 'lobbyLinks';
    links.innerHTML = `<div class="lobbyKop">GAME MODE</div><div id="lobbyModiLijst"></div>`;
    menu.appendChild(links);
    ['dailyInfo', 'keuzes'].forEach(id => { const el = document.getElementById(id); if (el) links.appendChild(el); });   // (ze verhuizen mee naar links)
    // rechtsonder: PLAY
    const play = document.createElement('div'); play.id = 'lobbyPlay';
    play.innerHTML = `<div id="lobbyGekozen"></div><button id="lobbyPlayKnop">▶ PLAY</button>`;
    menu.appendChild(play);
    // onder het podium: jouw naam, rang en level
    const naam = document.createElement('div'); naam.id = 'lobbyNaam'; menu.appendChild(naam);

    balk.querySelectorAll('[data-lobbynav]').forEach(k => k.addEventListener('click', e => {
        e.stopPropagation();
        const id = k.dataset.lobbynav;
        if (id === 'arcade') { document.getElementById('arcadeKnop').click(); return; }
        if (id === 'locker') { openLocker(); tekenLobbyNav(); return; }   // 🎒
        const oud = document.querySelector(`.menuTegels [data-tab="${id}"]`);   // de oude knop (die tekent ook het scherm)
        if (oud) oud.click(); else toonTab(id);
        tekenLobbyNav();
    }));
    let logoKlikken = [];
    balk.querySelector('.lobbyLogo').addEventListener('click', e => {   // 1 klik = terug naar de lobby • 5 keer snel = 🛡️ het admin-paneel
        e.stopPropagation();
        toonTab('menu'); tekenLobbyNav();
        const nu = Date.now();
        logoKlikken = logoKlikken.filter(t => nu - t < 1500); logoKlikken.push(nu);
        if (logoKlikken.length >= 5 && typeof tekenAdmin === 'function') { logoKlikken = []; tekenAdmin(); document.getElementById('adminVak').classList.remove('verborgen'); }
    });
    document.getElementById('lobbyPlayKnop').addEventListener('click', e => { e.stopPropagation(); lobbySpelen(); });
    tekenLobbyModi(); tekenLobbyBalk();
})();

function tekenLobbyModi() {
    const lijst = document.getElementById('lobbyModiLijst');
    lijst.innerHTML = LOBBY_MODI.map(m => `<button class="lobbyModus ${lobbyKeuze === m.id ? 'aan' : ''}" data-lobbymodus="${m.id}"><span class="ic">${m.icoon}</span><span><b>${m.naam}</b><small>${m.uitleg}</small></span>${m.tab ? '<span class="pijl">›</span>' : ''}</button>`).join('');
    lijst.querySelectorAll('[data-lobbymodus]').forEach(k => k.addEventListener('click', e => {
        e.stopPropagation();
        const m = LOBBY_MODI.find(x => x.id === k.dataset.lobbymodus);
        geluid('raak');
        if (m.tab) {   // story en game modes hebben hun eigen scherm om te kiezen
            const oud = document.querySelector(`.modusRij [data-tab="${m.tab}"]`);
            if (oud) oud.click(); else toonTab(m.tab);
            return;
        }
        lobbyKeuze = m.id;
        try { localStorage.setItem('robotarena_lobbymodus', lobbyKeuze); } catch (er) { /* */ }
        tekenLobbyModi();
    }));
    const m = LOBBY_MODI.find(x => x.id === lobbyKeuze);
    document.getElementById('lobbyGekozen').innerHTML = `${m.icoon} ${m.naam}`;
    // moeilijkheid en arena horen alleen bij de wave-modi
    const keuzes = document.getElementById('keuzes');
    if (keuzes) keuzes.style.display = ['campaign', 'endless'].includes(lobbyKeuze) ? '' : 'none';
    const daily = document.getElementById('dailyInfo');
    if (daily) daily.style.display = lobbyKeuze === 'daily' ? '' : 'none';
}
function lobbySpelen() {
    const m = LOBBY_MODI.find(x => x.id === lobbyKeuze);
    const knop = m && m.knop && document.getElementById(m.knop);
    geluid('golf');
    if (m && m.start) m.start();   // 🎲 een spelmodus
    else if (knop) knop.click();
}
function tekenLobbyBalk() {
    const el = document.getElementById('lobbyGeld'); if (!el) return;
    const lvl = levelVan(opslag.xpTotaal);
    el.innerHTML = `<span class="geld">⚙️ ${opslag.bolts}</span>${opslag.piraatToken ? '<span class="geld tokens" title="You found the Pirate Token!">🏴‍☠️ PIRATE</span>' : ''}<span class="geld lvl">⭐ ${lvl}</span>`;
    const naam = document.getElementById('lobbyNaam');
    if (naam) {
        const r = typeof rangVan === 'function' ? rangVan(opslag.rang.rp) : null;
        const wie = typeof vr !== 'undefined' && vr.profiel ? `${icoonVan(vr.profiel.i)} ${bijnaam(vr.profiel.n)}` : '🤖 YOU';
        naam.innerHTML = `<b>${wie}</b><span>${r ? `<span style="color:${r[2]}">${r[1]} ${r[0]}</span> • ` : ''}LVL ${lvl}${opslag.prestige ? ' • ' + '⭐'.repeat(Math.min(5, opslag.prestige)) : ''}</span>`;
    }
}
function tekenLobbyNav() {
    const open = ['shop', 'locker', 'online', 'stats', 'awards', 'controls', 'enemies', 'attacks', 'settings'].find(t => !document.getElementById('tab-' + t).classList.contains('verborgen'));
    document.querySelectorAll('[data-lobbynav]').forEach(k => k.classList.toggle('aan', k.dataset.lobbynav === open));
}
setInterval(() => { if (document.body.classList.contains('lobby')) { tekenLobbyBalk(); tekenLobbyNav(); } }, 1000);

// ---------------------------------------------------------------------
// 🎭 het podium in 3D: jouw robot + je online vrienden
// ---------------------------------------------------------------------
const podium = new THREE.Group();
(() => {
    const plaat = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.18, 40), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.3 }));
    plaat.position.y = 0.09; plaat.receiveShadow = true; podium.add(plaat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.035, 8, 60), neon('#22d3ee')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.18; podium.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.02, 8, 60), neon('#a855f7')); ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.05; podium.add(ring2);
    podium.position.copy(LOBBY_PODIUM);
    podium.visible = false;
    scene.add(podium);
})();
const lobbyVrienden = [];   // [{ code, model, bordje }]
function naamSprite(tekst, kleur) {
    const doek = document.createElement('canvas'); doek.width = 512; doek.height = 96;
    const c = doek.getContext('2d'); c.fillStyle = 'rgba(2, 6, 23, 0.7)'; c.fillRect(0, 10, 512, 76);
    c.font = 'bold 44px Orbitron, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = kleur; c.fillText(tekst, 256, 50);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, depthTest: false }));
    s.scale.set(1.8, 0.34, 1);
    return s;
}
function updateLobbyVrienden() {
    const online = typeof vr !== 'undefined' && typeof isOnline === 'function' ? vr.lijst.filter(f => isOnline(f.c)).slice(0, 3) : [];
    lobbyVrienden.slice().forEach(v => { if (!online.some(f => f.c === v.code)) { scene.remove(v.model); lobbyVrienden.splice(lobbyVrienden.indexOf(v), 1); } });
    online.forEach(f => {
        if (lobbyVrienden.some(v => v.code === f.c)) return;
        const kleur = `hsl(${(f.i * 47) % 360}, 70%, 55%)`;
        const model = maakVormModel('standaard', kleur);
        const bordje = naamSprite(`${icoonVan(f.i)} ${bijnaam(f.n)}`, '#86efac'); bordje.position.y = 2.25; model.add(bordje);
        scene.add(model);
        lobbyVrienden.push({ code: f.c, model });
    });
    lobbyVrienden.forEach((v, i) => {   // naast je: links, rechts, en een beetje achter je
        const plek = [[-1.7, 0.5], [1.7, 0.5], [0, -1.6]][i];
        v.model.position.set(LOBBY_PODIUM.x + plek[0], 0, LOBBY_PODIUM.z + plek[1]);
    });
}
setInterval(() => { if (document.body.classList.contains('lobby')) updateLobbyVrienden(); }, 2000);

let lobbyWasAan = false, lobbyTijd = 0;
/** elke frame (vlak voor het tekenen): in de lobby zetten we de camera voor het podium */
function lobbyFrame(dt) {
    const aan = vroegeToegang() && !gestart && !(typeof kijker !== 'undefined' && kijker) && !(typeof arcadeBezig !== 'undefined' && arcadeBezig) && !scherm.classList.contains('verborgen');
    document.body.classList.toggle('lobby', aan);
    if (aan !== lobbyWasAan) {   // net de lobby in of uit
        lobbyWasAan = aan;
        podium.visible = aan;
        vijanden.forEach(v => { v.visible = !aan; });   // de robots van het startscherm even weg (ze staan klaar voor als je speelt)
        levensBalken.forEach(b => { b.visible = !aan; });
        if (!aan) { lobbyVrienden.forEach(v => { v.model.visible = false; }); Object.values(typeof vormModellen !== 'undefined' ? vormModellen : {}).forEach(m => { m.visible = false; }); spelerRobot.visible = false; }
        else { lobbyVrienden.forEach(v => { v.model.visible = true; }); tekenLobbyBalk(); }
    }
    if (!aan) return;
    lobbyTijd += dt || 1 / 60;
    // jouw robot (met je vorm-skin, of de gewone robot met je kleuren en onderdelen)
    const vorm = opslag.gekozen.vorm || 'standaard';
    let model = spelerRobot;
    if (vorm !== 'standaard' && typeof vormVan === 'function') { model = vormVan(vorm); spelerRobot.visible = false; }
    Object.entries(typeof vormModellen !== 'undefined' ? vormModellen : {}).forEach(([k, m]) => { m.visible = k === vorm && vorm !== 'standaard'; });
    model.visible = true;
    model.position.set(LOBBY_PODIUM.x, 0.18, LOBBY_PODIUM.z);
    model.rotation.y = Math.PI + Math.sin(lobbyTijd * 0.6) * 0.45;   // naar de camera, een beetje heen en weer draaiend
    if (model === spelerRobot) spelerRobot.scale.set(1, 1, 1);
    if (typeof loopAnimatie === 'function') loopAnimatie(model, false, 0);
    lobbyVrienden.forEach((v, i) => { v.model.rotation.y = Math.PI + Math.sin(lobbyTijd * 0.8 + i) * 0.3; v.model.position.y = Math.abs(Math.sin(lobbyTijd * 2 + i)) * 0.05; });
    // de camera: schuin voor het podium, zodat je robot links van het midden staat (rechts zijn de modi en PLAY)
    camera.position.set(LOBBY_PODIUM.x + 0.4, 1.55, LOBBY_PODIUM.z + 4.6);
    camera.lookAt(LOBBY_PODIUM.x + 1.25, 1.05, LOBBY_PODIUM.z);
}

// ---------------------------------------------------------------------
// 🎨 hoe de lobby eruitziet
// ---------------------------------------------------------------------
const lobbyStijl = document.createElement('style');
lobbyStijl.textContent = `
    #lobbyBalk, #lobbyLinks, #lobbyPlay, #lobbyNaam { display: none; }
    body.lobby #lobbyBalk, body.lobby #lobbyLinks, body.lobby #lobbyPlay, body.lobby #lobbyNaam { display: flex; }
    body.lobby #scherm { background: linear-gradient(270deg, rgba(2, 6, 23, 0.88) 0%, rgba(2, 6, 23, 0.35) 30%, rgba(2, 6, 23, 0) 55%, rgba(2, 6, 23, 0.25) 100%); justify-content: center; padding-top: 70px; box-sizing: border-box; }
    body.lobby #scherm > h1, body.lobby #scherm > .sub, body.lobby #besteScore, body.lobby #levelBalk, body.lobby #rangBalk { display: none; }
    body.lobby #tab-menu > .menuLinks, body.lobby #tab-menu > .menuTegels { display: none; }
    #lobbyBalk { position: fixed; top: 0; left: 0; right: 0; height: 58px; align-items: center; gap: 14px; padding: 0 16px; z-index: 5;
        background: linear-gradient(180deg, rgba(2, 6, 23, 0.95), rgba(2, 6, 23, 0.6)); border-bottom: 1px solid rgba(34, 211, 238, 0.35); }
    .lobbyLogo { font-family: 'Orbitron'; font-weight: 900; font-size: 18px; letter-spacing: 3px; color: #22d3ee; cursor: pointer; white-space: nowrap; }
    .lobbyLogo span { color: #f472b6; }
    .lobbyNav { display: flex; gap: 2px; flex: 1; justify-content: flex-start; overflow-x: auto; min-width: 0; scrollbar-width: none; }
    .lobbyNav button { font-family: 'Orbitron'; font-weight: 700; font-size: 11px; letter-spacing: 2px; color: #cbd5e1; background: none; border: none; border-bottom: 3px solid transparent;
        padding: 18px 10px 14px; cursor: pointer; white-space: nowrap; display: flex; gap: 6px; align-items: center; }
    .lobbyNav button:hover { color: #fff; } .lobbyNav button.aan { color: #fde047; border-bottom-color: #fde047; }
    #lobbyGeld { display: flex; gap: 8px; } #lobbyGeld .geld { font-family: 'Orbitron'; font-weight: 700; font-size: 13px; padding: 6px 10px; border-radius: 10px; background: rgba(15, 23, 42, 0.85); border: 1px solid #334155; color: #e2e8f0; white-space: nowrap; }
    #lobbyGeld .tokens { color: #fbbf24; border-color: #a16207; } #lobbyGeld .lvl { color: #fde047; }
    #lobbyLinks { position: fixed; right: 18px; top: 70px; bottom: 18px; width: 300px; flex-direction: column; gap: 4px; z-index: 4; overflow-y: auto; text-align: left; }
    .lobbyKop { font-family: 'Orbitron'; font-size: 12px; letter-spacing: 4px; color: #94a3b8; margin-bottom: 2px; }
    .lobbyModus { display: flex; width: 100%; align-items: center; gap: 10px; padding: 5px 12px; border-radius: 12px; cursor: pointer; text-align: left; color: #e2e8f0;
        background: rgba(15, 23, 42, 0.75); border: 2px solid #1e293b; transition: transform 0.1s, border-color 0.1s; }
    .lobbyModus:hover { transform: translateX(-4px); border-color: #475569; }
    .lobbyModus.aan { border-color: #fde047; background: linear-gradient(90deg, rgba(253, 224, 71, 0.2), rgba(15, 23, 42, 0.8)); }
    .lobbyModus .ic { font-size: 18px; width: 26px; text-align: center; } .lobbyModus b { display: block; font-family: 'Orbitron'; font-size: 12px; letter-spacing: 2px; }
    .lobbyModus small { color: #94a3b8; font-size: 11px; } .lobbyModus .pijl { margin-left: auto; color: #64748b; font-size: 22px; }
    #lobbyLinks #keuzes, #lobbyLinks #dailyInfo { margin-top: 4px; } #lobbyLinks .rijLabel { margin: 4px 0 2px; } #lobbyLinks .moeiKnop { padding: 5px 10px; } #lobbyLinks .moeiRij { flex-wrap: wrap; justify-content: flex-start; }
    #lobbyPlay { position: fixed; left: 26px; bottom: 26px; flex-direction: column; align-items: flex-start; gap: 6px; z-index: 4; }
    #lobbyGekozen { font-family: 'Orbitron'; font-size: 13px; letter-spacing: 3px; color: #cbd5e1; background: rgba(2, 6, 23, 0.7); padding: 5px 12px; border-radius: 8px; }
    #lobbyPlayKnop { font-family: 'Orbitron'; font-weight: 900; font-size: 34px; letter-spacing: 6px; padding: 16px 56px; border-radius: 16px; border: none; cursor: pointer; color: #0f172a;
        background: linear-gradient(135deg, #fde047, #f59e0b); box-shadow: 0 0 30px rgba(253, 224, 71, 0.55), inset 0 -5px 0 rgba(0, 0, 0, 0.2); transition: transform 0.1s; }
    #lobbyPlayKnop:hover { transform: scale(1.05); }
    #lobbyNaam { position: fixed; left: 42%; bottom: 30px; transform: translateX(-50%); flex-direction: column; align-items: center; gap: 2px; z-index: 3; pointer-events: none;
        font-family: 'Orbitron'; letter-spacing: 2px; text-shadow: 0 2px 6px #000; }
    #lobbyNaam b { font-size: 16px; color: #fff; } #lobbyNaam > span { font-size: 12px; color: #cbd5e1; }
    @media (max-width: 900px), (max-height: 560px) {
        .lobbyNav button { font-size: 0; padding: 14px 8px; } .lobbyNav button span { font-size: 18px; }
        #lobbyLinks { width: 220px; top: 66px; bottom: 12px; } .lobbyModus small { display: none; } .lobbyModus { padding: 6px 10px; }
        #lobbyPlayKnop { font-size: 24px; padding: 12px 34px; } .lobbyLogo { font-size: 13px; } #lobbyGeld .geld { font-size: 11px; padding: 4px 7px; }
        #lobbyNaam { left: 34%; bottom: 14px; } }`;
document.head.appendChild(lobbyStijl);
