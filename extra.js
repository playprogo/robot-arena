'use strict';
// =====================================================================
// ⭐ EXTRA'S: 🏆 achievements, 🎵 baasmuziek, 🎮 controller, 😎 emotes en ☠️ killcam
// =====================================================================

// ---------------------------------------------------------------------
// 🏆 ACHIEVEMENTS: prestaties die je kunt halen. Elke prestatie geeft bolts.
// ---------------------------------------------------------------------
const PRESTATIES = {
    eersteKill: { icoon: '💥', naam: 'First Blood',     uitleg: 'Destroy your first robot',           bolts: 50 },
    kills100:   { icoon: '🔧', naam: 'Robot Smasher',   uitleg: 'Destroy 100 robots',                 bolts: 150, tel: 'kills', doel: 100 },
    kills1000:  { icoon: '🏭', naam: 'Scrap Master',    uitleg: 'Destroy 1000 robots',                bolts: 500, tel: 'kills', doel: 1000 },
    headshots:  { icoon: '🎯', naam: 'Sharpshooter',    uitleg: 'Get 25 headshots',                   bolts: 150, tel: 'headshots', doel: 25 },
    combo5:     { icoon: '🔥', naam: 'Combo King',      uitleg: 'Reach a x5 combo',                   bolts: 100 },
    kisten:     { icoon: '📦', naam: 'Box Breaker',     uitleg: 'Blow up 20 containers',              bolts: 100, tel: 'kisten', doel: 20 },
    blobs:      { icoon: '🟢', naam: 'Blob Popper',     uitleg: 'Pop 50 blobs',                       bolts: 100, tel: 'blobs', doel: 50 },
    spin:       { icoon: '🕷️', naam: 'Bug Spray',       uitleg: 'Defeat the Spider Bot',              bolts: 200 },
    draak:      { icoon: '🐉', naam: 'Dragon Slayer',   uitleg: 'Defeat the Dragon Bot',              bolts: 200 },
    evilbob:    { icoon: '😈', naam: 'Good Always Wins', uitleg: 'Defeat Evil Bob',                   bolts: 300 },
    winNormal:  { icoon: '🏆', naam: 'Arena Champion',  uitleg: 'Win the 10 waves',                   bolts: 300 },
    winHard:    { icoon: '💪', naam: 'Hardcore',        uitleg: 'Win on HARD',                        bolts: 400 },
    winInsane:  { icoon: '🤯', naam: 'INSANE!',         uitleg: 'Win on INSANE',                      bolts: 800 },
    soloWin:    { icoon: '🦾', naam: 'Solo Hero',       uitleg: 'Win with Bob turned OFF',            bolts: 300 },
    wereldreis: { icoon: '🗺️', naam: 'World Tour',      uitleg: 'Win in all 5 arenas',                bolts: 500, tel: 'arenas', doel: 5 },
    endless15:  { icoon: '♾️', naam: 'Endless Legend',  uitleg: 'Reach wave 15 in Endless',           bolts: 300 },
    daily:      { icoon: '📅', naam: 'Daily Hero',      uitleg: 'Complete a Daily Challenge',         bolts: 100 },
    versusWin:  { icoon: '🌐', naam: 'Online Champ',    uitleg: 'Win an online versus match',         bolts: 200 }
};
let prestaties = { behaald: {}, tel: {}, arenas: [] };
try {
    const oud = JSON.parse(localStorage.getItem('robotarena_prestaties') || 'null');
    if (oud && typeof oud === 'object') prestaties = { behaald: oud.behaald || {}, tel: oud.tel || {}, arenas: Array.isArray(oud.arenas) ? oud.arenas : [] };
} catch (e) { /* */ }
function bewaarPrestaties() { try { localStorage.setItem('robotarena_prestaties', JSON.stringify(prestaties)); } catch (e) { /* */ } }

/** Een prestatie halen (als je hem nog niet had). */
function prestatie(id) {
    const p = PRESTATIES[id];
    if (!p || prestaties.behaald[id] || versus && id !== 'versusWin') return;
    prestaties.behaald[id] = Date.now();
    bewaarPrestaties();
    if (typeof verdien === 'function') verdien(p.bolts, 0);
    setTimeout(() => { toonPopup(`🏆 ACHIEVEMENT: ${p.icoon} ${p.naam.toUpperCase()} (+${p.bolts} ⚙️)`, '#fde047'); geluid('golf'); }, 400);
}
/** Een teller ophogen (bijv. kills) en kijken of je een prestatie hebt gehaald. */
function prestatieTel(teller, erbij = 1) {
    if (versus || modus === 'training') return;
    prestaties.tel[teller] = (prestaties.tel[teller] || 0) + erbij;
    bewaarPrestaties();
    Object.entries(PRESTATIES).forEach(([id, p]) => { if (p.tel === teller && prestaties.tel[teller] >= p.doel) prestatie(id); });
}
function prestatieKill(soort, combo) {
    if (versus || modus === 'training') return;
    prestatie('eersteKill');
    prestatieTel('kills');
    if (soort.blob) prestatieTel('blobs');
    if (combo >= 5) prestatie('combo5');
    if (soort.aanval === 'spin') prestatie('spin');
    if (soort.aanval === 'draak') prestatie('draak');
    if (soort.aanval === 'evilbob') prestatie('evilbob');
}
function prestatieWin() {
    if (modus === 'daily') { prestatie('daily'); return; }
    if (modus !== 'campaign') return;
    prestatie('winNormal');
    if (moeilijkheid === 'hard' || moeilijkheid === 'insane') prestatie('winHard');
    if (moeilijkheid === 'insane') prestatie('winInsane');
    if (!bobAan) prestatie('soloWin');
    if (!prestaties.arenas.includes(arena)) { prestaties.arenas.push(arena); prestaties.tel.arenas = prestaties.arenas.length; bewaarPrestaties(); }
    if (prestaties.arenas.length >= 5) prestatie('wereldreis');
}
function tekenPrestaties() {
    const vak = document.getElementById('prestatieKaartjes');
    const aantal = Object.keys(prestaties.behaald).filter(id => PRESTATIES[id]).length;
    document.getElementById('prestatieTeller').textContent = `${aantal} / ${Object.keys(PRESTATIES).length} UNLOCKED`;
    vak.innerHTML = Object.entries(PRESTATIES).map(([id, p]) => {
        const heb = prestaties.behaald[id];
        const voortgang = p.tel && !heb ? ` (${Math.min(prestaties.tel[p.tel] || 0, p.doel)}/${p.doel})` : '';
        return `<div class="kaartje ${heb ? 'gehaald' : 'opslot'}"><div class="ico">${heb ? p.icoon : '🔒'}</div><div><b>${p.naam.toUpperCase()} • ${p.bolts} ⚙️</b><span>${p.uitleg}${voortgang}</span></div></div>`;
    }).join('');
}
document.querySelectorAll('[data-tab="awards"]').forEach(k => k.addEventListener('click', tekenPrestaties));

// ---------------------------------------------------------------------
// 🎵 BAASMUZIEK: een spannend deuntje zolang er een baas in de arena is.
// We maken de muziek zelf met de computer (Web Audio): een bas, een drum en een melodie.
// ---------------------------------------------------------------------
let muziekAan = true;
try { muziekAan = localStorage.getItem('robotarena_muziek') !== 'uit'; } catch (e) { /* */ }
const MUZIEK_STAP = 0.11;   // seconden per stapje (16 stapjes = 1 maat)
const BAS = [45, 45, 57, 45, 48, 45, 52, 50, 45, 45, 57, 45, 53, 52, 48, 47];          // nootnummers (45 = een lage A)
const MELODIE = [69, 0, 72, 0, 76, 0, 74, 72, 69, 0, 67, 0, 69, 0, 0, 0];
let muziekStap = 0, volgendeNoot = 0, muziekVolume = null;
const nootNaarHz = n => 440 * Math.pow(2, (n - 69) / 12);   // muziekwiskunde: elke 12 noten = 2x zo hoog
function speelNoot(soort, n, t, duur, hard) {
    const osc = audio.createOscillator(), vol = audio.createGain();
    osc.type = soort;
    osc.frequency.setValueAtTime(nootNaarHz(n), t);
    vol.gain.setValueAtTime(hard, t);
    vol.gain.exponentialRampToValueAtTime(0.001, t + duur);
    osc.connect(vol); vol.connect(muziekVolume);
    osc.start(t); osc.stop(t + duur + 0.02);
}
function speelDrum(t) {   // een "kick": een toon die heel snel lager wordt
    const osc = audio.createOscillator(), vol = audio.createGain();
    osc.frequency.setValueAtTime(140, t); osc.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    vol.gain.setValueAtTime(0.5, t); vol.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(vol); vol.connect(muziekVolume);
    osc.start(t); osc.stop(t + 0.2);
}
function updateMuziek() {
    const baas = vijanden.some(v => v.userData.soort.eindbaas);
    if (!muziekAan || !audio || !baas || !spelBezig || dood || gewonnen) { volgendeNoot = 0; return; }
    if (!muziekVolume) { muziekVolume = audio.createGain(); muziekVolume.gain.value = 0.16; muziekVolume.connect((typeof geluidBus === 'function' && geluidBus('muziek')) || audio.destination); }   // 🔊 via het muziek-kanaal
    const nu = audio.currentTime;
    if (volgendeNoot < nu) volgendeNoot = nu + 0.05;
    while (volgendeNoot < nu + 0.25) {   // een klein stukje vooruit plannen, dan hapert het niet
        const s = muziekStap % 16, maat = Math.floor(muziekStap / 16) % 4;
        speelNoot('sawtooth', BAS[s] + (maat === 3 ? 5 : 0), volgendeNoot, MUZIEK_STAP * 0.9, 0.22);
        if (s % 4 === 0) speelDrum(volgendeNoot);
        if (maat >= 2 && MELODIE[s]) speelNoot('square', MELODIE[s], volgendeNoot, MUZIEK_STAP * 1.6, 0.07);
        volgendeNoot += MUZIEK_STAP;
        muziekStap++;
    }
}
function tekenMuziekKnop() { document.getElementById('muziekKnop').textContent = muziekAan ? '🎵 BOSS MUSIC: ON' : '🔇 BOSS MUSIC: OFF'; }
document.getElementById('muziekKnop').addEventListener('click', e => {
    e.stopPropagation();
    muziekAan = !muziekAan;
    try { localStorage.setItem('robotarena_muziek', muziekAan ? 'aan' : 'uit'); } catch (er) { /* */ }
    tekenMuziekKnop();
});
tekenMuziekKnop();

// ---------------------------------------------------------------------
// 🎮 CONTROLLER (Xbox / PlayStation via de Gamepad API van de browser)
//   linker stick = lopen • rechter stick = kijken • RT = schieten • LT = inzoomen (sniper)
//   A = springen (vasthouden = jetpack) • B = bukken • X = raket • Y = grijphaak
//   LB / RB = ander wapen • pijltjes = schild / dash / granaat / schokgolf • START = pauze • SELECT = third person
// ---------------------------------------------------------------------
const PAD_KIJK = 2.6;          // hoe snel je rondkijkt met de rechter stick
const PAD_DOOD = 0.15;         // kleine bewegingen van de stick negeren ("dode zone")
let padVorige = [], padActief = false;
const padKnop = (pad, i) => !!(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.5));
const padAs = (pad, i) => { const v = pad.axes[i] || 0; return Math.abs(v) < PAD_DOOD ? 0 : v; };
function padStart() {   // spelen zonder muis-vastzetten (dat kan een controller niet)
    spelBezig = true;
    if (!gestart) begin();
    scherm.classList.add('verborgen');
    if (TOUCH) document.getElementById('touchUI').classList.remove('verborgen');
}
function updateController(dt) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = [...pads].find(p => p && p.connected);
    if (!pad) { if (padActief) { padActief = false; stick.x = 0; stick.y = 0; } return; }
    const nieuw = i => padKnop(pad, i) && !padVorige[i];   // net ingedrukt (niet vastgehouden)
    if (nieuw(9)) {   // START
        if (spelBezig) { if (TOUCH) pauze(); else if (document.pointerLockElement) document.exitPointerLock(); else { spelBezig = false; scherm.classList.remove('verborgen'); toonTab('menu'); } }
        else if (!dood && !gewonnen) padStart();
    }
    if (spelBezig && !dood) {
        padActief = true;
        stick.x = padAs(pad, 0); stick.y = padAs(pad, 1);
        draaiing -= padAs(pad, 2) * PAD_KIJK * gevoelMaal * dt * (zoomt ? 0.35 : 1);
        kanteling = Math.max(-1.3, Math.min(1.3, kanteling - padAs(pad, 3) * PAD_KIJK * gevoelMaal * dt * (zoomt ? 0.35 : 1)));
        muisIngedrukt = padKnop(pad, 7);                 // RT
        zoomt = padKnop(pad, 6) && actiefWapen === 'sniper';   // LT
        toetsen[SPRING_TOETS] = padKnop(pad, 0);         // A vasthouden = jetpack
        if (nieuw(0)) springen();
        touchBukt = padKnop(pad, 1);                     // B
        const special = { 2: 'raket', 3: 'grijp', 12: 'schild', 13: 'granaat', 14: 'schok', 15: 'dash' };
        Object.entries(special).forEach(([i, naam]) => { if (nieuw(Number(i)) && AANVAL_FUNCTIES[naam]) AANVAL_FUNCTIES[naam](); });
        if (nieuw(4) || nieuw(5)) {                      // LB / RB: vorig / volgend wapen
            const nr = WAPEN_VOLGORDE.indexOf(actiefWapen);
            kiesWapen(WAPEN_VOLGORDE[(nr + (nieuw(5) ? 1 : WAPEN_VOLGORDE.length - 1)) % WAPEN_VOLGORDE.length]);
        }
        if (nieuw(8)) dispatchEvent(new KeyboardEvent('keydown', { code: DERDE_PERSOON_TOETS }));   // SELECT = third person
    } else if (padActief) { padActief = false; stick.x = 0; stick.y = 0; muisIngedrukt = false; }
    padVorige = pad.buttons.map((b, i) => padKnop(pad, i));
}
addEventListener('gamepadconnected', () => toonBanner('🎮 CONTROLLER CONNECTED', 'PRESS START TO PLAY'));

// ---------------------------------------------------------------------
// 😎 EMOTES: toets 5, 6, 7, 8. In online versus zien de anderen je emote boven je robot!
// ---------------------------------------------------------------------
const EMOTES = ['👋', '😂', '😎', '💚'];
const BOB_EMOTE = ['Hi friend! 👋', 'Haha! You\'re funny! 😂', 'Looking cool, friend! 😎', 'Aww, love you too! 💚'];
const DANS_NAMEN = ['👋 WAVE', '😂 LAUGH DANCE', '😎 COOL SPIN', '💚 HEART DANCE'];
const DANS_DUUR = 2.6;   // seconden
let mijnDans = null;     // { nr, t, wasDerde } terwijl JIJ danst
function emote(nr) {
    if (!gestart || !EMOTES[nr] || dood || mijnDans) return;
    // 🕺 je robot gaat dansen: de camera gaat even naar third person zodat je het ziet
    mijnDans = { nr, t: 0, wasDerde: derdePersoon };
    derdePersoon = true;
    toonPopup(DANS_NAMEN[nr], '#f0abfc');
    if (nr === 3) hartjes(spelerRobot);
    if ((versus || coop) && typeof stuur === 'function') stuur('emote', { a: nr });
    else if (bobAan) setTimeout(() => bobZegt(BOB_EMOTE[nr], true), 500);
}
function stopDans() {
    if (!mijnDans) return;
    derdePersoon = mijnDans.wasDerde;
    mijnDans = null;
}
/** 💃 de dans-houding van een robot op tijdstip t (model = het hele robotje, kanonnen = de armen, als we die hebben) */
function dansPose(model, kanonnen, dans) {
    const k = kanonnen || [];
    if (!dans) {   // niet dansen: alles terug naar normaal
        model.rotation.x = 0; model.rotation.z = 0;
        k.forEach((kan, i) => { kan.rotation.set(Math.PI / 2, 0, 0); kan.position.y = 1.2; });
        return 0;
    }
    const t = dans.t;
    let hoogte = 0;
    if (dans.nr === 0) {   // 👋 zwaaien: rechterarm omhoog en heen en weer
        if (k[0]) { k[0].rotation.set(0, 0, Math.sin(t * 12) * 0.6); k[0].position.y = 1.75; }
        model.rotation.z = Math.sin(t * 6) * 0.05;
    } else if (dans.nr === 1) {   // 😂 lachdans: snel stuiteren en schudden
        hoogte = Math.abs(Math.sin(t * 14)) * 0.25;
        model.rotation.z = Math.sin(t * 22) * 0.12;
        k.forEach((kan, i) => { kan.rotation.set(Math.PI / 2 + Math.sin(t * 14 + i * Math.PI) * 0.6, 0, 0); });
    } else if (dans.nr === 2) {   // 😎 cool spin: twee keer rondtollen en dan een pose
        model.rotation.y += Math.min(1, t / 1.6) * Math.PI * 4;
        if (t > 1.6) { model.rotation.z = -0.2; if (k[1]) { k[1].rotation.set(Math.PI / 2, 0, 0.9); k[1].position.y = 1.5; } }
    } else {   // 💚 hartjesdans: springen en de armen in een hartje boven het hoofd
        hoogte = Math.max(0, Math.sin(t * 7)) * 0.6;
        k.forEach((kan, i) => { kan.rotation.set(0, 0, (i ? -1 : 1) * 0.5); kan.position.y = 1.9; });
        model.rotation.z = Math.sin(t * 3.5) * 0.08;
    }
    return hoogte;
}
/** 💚 hartjes die omhoog zweven */
function hartjes(model) {
    for (let i = 0; i < 5; i++) setTimeout(() => {
        const plek = model.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 2.2, (Math.random() - 0.5) * 1.2));
        const doek = document.createElement('canvas'); doek.width = 64; doek.height = 64;
        const c = doek.getContext('2d'); c.font = '52px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('💚', 32, 36);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true }));
        s.scale.set(0.6, 0.6, 1); s.position.copy(plek);
        scene.add(s);
        stukjes.push({ mesh: s, snelheid: new THREE.Vector3(0, 1.4, 0), tijd: 1.4, rook: true });
    }, i * 350);
}
/** elke frame: de dans laten doorlopen (bewegen of schieten = stoppen met dansen) */
function updateDans(dt) {
    document.getElementById('vizier').style.visibility = mijnDans ? 'hidden' : '';   // geen kruisje tijdens het dansen
    if (!mijnDans) return;
    mijnDans.t += dt;
    const beweegt = toetsen['KeyW'] || toetsen['KeyA'] || toetsen['KeyS'] || toetsen['KeyD'] || toetsen['ArrowUp'] || toetsen['ArrowDown'] || toetsen['ArrowLeft'] || toetsen['ArrowRight'] || Math.abs(stick.x) > 0.3 || Math.abs(stick.y) > 0.3 || muisIngedrukt;
    if (mijnDans.t > DANS_DUUR || dood || (beweegt && mijnDans.t > 0.3)) stopDans();
}
addEventListener('keydown', e => {
    const nr = ['Minus', 'Equal'].indexOf(e.code);   // (1-0 zijn wapens; alle dansjes: houd J ingedrukt voor het dans-wiel)
    if (nr >= 0 && spelBezig && !(nr === 0 && (typeof cheatToegang === 'function' ? cheatToegang() : opslag.dev))) emote(nr);   // (dev: - opent het 🛠️ cheat-paneel)
});
/** een emoji als plaatje boven een robot (voor emotes van andere spelers) */
function emojiBoven(model, emoji, nr = -1) {
    if (nr >= 0) { model.userData.dans = { nr, t: 0 }; if (nr === 3) hartjes(model); }   // 🕺 de andere speler danst!
    const doek = document.createElement('canvas'); doek.width = 128; doek.height = 128;
    const c = doek.getContext('2d'); c.font = '96px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(emoji, 64, 70);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, depthTest: false }));
    sprite.scale.set(1.2, 1.2, 1); sprite.position.y = 3.4;
    model.add(sprite);
    setTimeout(() => model.remove(sprite), 2200);
}

// ---------------------------------------------------------------------
// ☠️ KILLCAM: als je verslagen wordt, vliegt de camera even naar wie dat deed.
// ---------------------------------------------------------------------
let killcam = null;
function startKillcam(doelwit, naam) {
    if (!doelwit) return;
    killcam = { doelwit, t: 0 };
    const balk = document.getElementById('killcamBalk');
    balk.innerHTML = `☠️ KILLCAM • DESTROYED BY <b>${naam}</b>`;
    balk.classList.remove('verborgen');
    armen.forEach(a => { a.arm.visible = false; });
}
function stopKillcam() {
    if (!killcam) return;
    killcam = null;
    document.getElementById('killcamBalk').classList.add('verborgen');
    armen.forEach(a => { a.arm.visible = true; });
}
/** wordt elke frame aangeroepen; geeft true terug als de killcam de camera bestuurt */
function updateKillcam(dt) {
    if (!killcam) return false;
    killcam.t += dt;
    const p = killcam.doelwit.position;
    const hoek = killcam.t * 0.7, afstand = 6 - Math.min(2, killcam.t);   // langzaam rond, en een beetje inzoomen
    camera.position.set(p.x + Math.sin(hoek) * afstand, p.y + 2.6, p.z + Math.cos(hoek) * afstand);
    camera.lookAt(p.x, p.y + 1.4, p.z);
    return true;
}

// ---------------------------------------------------------------------
// 📡 ADMIN WORLD-SPECIALS: 📦 supply drops en ⚡ ADMIN STRIKE
// ---------------------------------------------------------------------
const adminKratten = [];
function adminKrat() {
    if (modus !== 'admin' || !gestart) return;
    const krat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.8, roughness: 0.25, emissive: '#78350f' }));
    const x = (Math.random() - 0.5) * 20, z = (Math.random() - 0.5) * 20;
    krat.position.set(x, 18, z);
    const streep = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.15, 1.45), neon('#f43f5e')); krat.add(streep);
    scene.add(krat);
    adminKratten.push({ krat, snelheid: 0 });
    toonBanner('📦 ADMIN SUPPLY DROP!', 'GRAB THE POWER-UPS!');
}
function updateAdminKratten(dt) {
    for (let i = adminKratten.length - 1; i >= 0; i--) {
        const k = adminKratten[i];
        k.snelheid -= 14 * dt;
        k.krat.position.y += k.snelheid * dt;
        k.krat.rotation.y += dt * 2;
        if (k.krat.position.y <= 0.7) {   // geland: open en power-ups eruit!
            const plek = k.krat.position.clone();
            scene.remove(k.krat);
            adminKratten.splice(i, 1);
            ontploffingsEffect(plek, 2.5, '#fde047');
            vonken(plek, '#fde047', 24, 7);
            geluid('powerup');
            for (let j = 0; j < 3; j++) maakPowerUp(plek.clone().add(new THREE.Vector3((j - 1) * 1.6, 0, 0)));
        }
    }
}
const ADMIN_STRIKE_KILLS = 15;
let adminLading = 0;
function tekenAdminLading() {
    const el = document.getElementById('adminLading');
    el.classList.toggle('verborgen', modus !== 'admin' || !gestart || !spelBezig || dood);
    const klaar = adminLading >= ADMIN_STRIKE_KILLS;
    el.classList.toggle('klaar', klaar);
    el.textContent = klaar ? `⚡ ADMIN STRIKE READY! ${TOUCH ? 'TAP HERE' : 'PRESS N'}` : `⚡ ADMIN STRIKE ${adminLading}/${ADMIN_STRIKE_KILLS}`;
}
function adminLaad() {
    if (adminLading >= ADMIN_STRIKE_KILLS) return;
    adminLading++;
    if (adminLading === ADMIN_STRIKE_KILLS) { toonPopup('⚡ ADMIN STRIKE READY!', '#f43f5e'); geluid('golf'); }
    tekenAdminLading();
}
/** ⚡ ADMIN STRIKE: bliksem uit de lucht op ELKE robot */
function adminStrike() {
    if (modus !== 'admin' || adminLading < ADMIN_STRIKE_KILLS || !spelBezig || dood) return;
    adminLading = 0;
    tekenAdminLading();
    toonBanner('⚡ ADMIN STRIKE ⚡', 'THE ADMINS ARE ON YOUR SIDE!');
    schud = Math.max(schud, 0.5);
    vijanden.slice().forEach((r, i) => setTimeout(() => {
        if (!vijanden.includes(r)) return;
        const doel = r.position.clone().add(new THREE.Vector3(0, 1.2 * r.userData.soort.schaal, 0));
        laserStraal(doel.clone().add(new THREE.Vector3(0, 30, 0)), doel, '#fb7185', 0.25, 0.4);
        laserStraal(doel.clone().add(new THREE.Vector3(0, 30, 0)), doel, '#ffffff', 0.08, 0.4);
        vonken(doel, '#fda4af', 18, 7);
        geluid('megalaser');
        raakRobot(r, r.userData.soort.eindbaas ? 15 : 999);   // gewone robots: weg! bazen: flinke schade
    }, i * 120));
}
addEventListener('keydown', e => { if (e.code === 'KeyN') adminStrike(); });
document.getElementById('adminLading').addEventListener('click', e => { e.stopPropagation(); adminStrike(); });
document.getElementById('adminLading').addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); adminStrike(); });
setInterval(tekenAdminLading, 1000);

// ---------------------------------------------------------------------
// 🎯 TRAINING GROUNDS: oefenen met alle wapens en specials, op oefenpoppen
// ---------------------------------------------------------------------
const TRAINING_KNOPPEN = [
    ['dummy', '🎯 + TARGET DUMMY'], ['loopdummy', '🏃 + MOVING DUMMY'], ['schutter', '🔴 + SHOOTER'], ['rusher', '🟠 + RUSHER'],
    ['tank', '🟣 + TANK'], ['drone', '🛸 + DRONE'], ['spin', '🕷️ + SPIDER BOT'], ['draak', '🐉 + DRAGON BOT'], ['evilbob', '😈 + EVIL BOB']
];
let trainingTreffers = [];   // [tijd, schade] van de laatste seconden (voor de DPS-meter)
function startTraining() {
    if (gestart) return;
    modus = 'training';
    // geen waves: de arena leeg maken en oefenpoppen neerzetten
    vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
    levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
    spawnRij = []; golfPauze = 0; golfTotaal = 0;
    [[-4, -2], [0, -4], [4, -2]].forEach(([x, z]) => spawnRobot('dummy', x, z, false));
    spawnRobot('loopdummy', 0, -9, false);
    tekenTrainingKnoppen();
    startSpelen();
    setTimeout(() => toonBanner('🎯 TRAINING GROUNDS', TOUCH ? 'PAUSE (⏸) TO ADD ROBOTS' : 'PRESS ESC OR P TO ADD ROBOTS'), 2500);
}
function tekenTrainingKnoppen() {
    const vak = document.getElementById('trainingKnoppen');
    vak.innerHTML = TRAINING_KNOPPEN.map(([id, tekst]) => `<button class="moeiKnop" data-train="${id}">${tekst}</button>`).join('')
        + `<button class="moeiKnop" data-train="weg">🧹 CLEAR ALL</button>`;
    vak.querySelectorAll('[data-train]').forEach(k => k.addEventListener('click', e => {
        e.stopPropagation();
        if (k.dataset.train === 'weg') {   // 🧹 alles weg (zonder ontploffingen, anders wordt je scherm helemaal wit!)
            vijanden.forEach(v => { scene.remove(v); if (v.userData.straal) scene.remove(v.userData.straal.mesh); if (v.userData.sprong) scene.remove(v.userData.sprong.doelwit); });
            vijanden.length = 0;
            levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
            vijandKogels.forEach(kg => scene.remove(kg.mesh)); vijandKogels.length = 0;
            toonPopup('🧹 ALL CLEAR', '#94a3b8');
            return;
        }
        const x = camera.position.x - Math.sin(draaiing) * 9, z = camera.position.z - Math.cos(draaiing) * 9;   // 9 meter voor je
        spawnRobot(k.dataset.train, Math.max(-12, Math.min(12, x)), Math.max(-12, Math.min(12, z)));
        geluid('raak');
        k.textContent = k.textContent.replace(' ✓', '') + ' ✓';
    }));
}
/** 🎯 elke treffer: een zwevend getal boven de robot, en meetellen voor de DPS */
function trainingSchade(robot, schade) {
    trainingTreffers.push([performance.now(), schade]);
    const doek = document.createElement('canvas'); doek.width = 128; doek.height = 64;
    const c = doek.getContext('2d'); c.font = 'bold 44px Orbitron, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = schade >= 3 ? '#f43f5e' : '#fde047'; c.fillText(`-${Math.round(schade * 10) / 10}`, 64, 34);
    const getal = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(doek), transparent: true, depthTest: false }));
    getal.scale.set(1.2, 0.6, 1);
    getal.position.copy(robot.position).add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 2.6 * robot.userData.soort.schaal, (Math.random() - 0.5) * 0.4));
    scene.add(getal);
    stukjes.push({ mesh: getal, snelheid: new THREE.Vector3(0, 1.8, 0), tijd: 0.9, rook: true });
}
function updateTraining() {
    const el = document.getElementById('trainingInfo');
    el.classList.toggle('verborgen', modus !== 'training' || !gestart || !spelBezig);
    if (modus !== 'training') return;
    const nu = performance.now();
    trainingTreffers = trainingTreffers.filter(([t]) => nu - t < 3000);
    const dps = trainingTreffers.reduce((som, [, s]) => som + s, 0) / 3;   // schade van de laatste 3 seconden / 3 = schade per seconde
    el.textContent = `🎯 TRAINING • ${WAPENS[actiefWapen].naam} • DPS ${dps.toFixed(1)}`;
}
setInterval(updateTraining, 200);
document.getElementById('trainingKnop').addEventListener('click', e => { e.stopPropagation(); startTraining(); });
document.getElementById('trainingVerder').addEventListener('click', e => { e.stopPropagation(); startSpelen(); });
