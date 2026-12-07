'use strict';
// =====================================================================
// 🛰️ HOLO-HUD: je robothelm als een hologram-scherm
//   🎯 draaiende target-ringen die op robots vastklikken (met info-paneel)
//   📐 kantel-ladder links • ⭕ ronde meters rechts (HP, jetpack, raket)
//   🔫 wapen-schets bovenaan • 💥 bereik-vak onder je vizier • 🔘 ability-rondjes onderaan
// Alles wordt elke frame getekend op een "tekenvel" (canvas) dat over het spel heen ligt.
// =====================================================================
const HOLO_HUD = true;   // 🔧 zet op false voor de oude, simpele markeringen
const HOLO = { wit: 'rgba(226, 240, 255, 0.9)', zacht: 'rgba(226, 240, 255, 0.35)', cyaan: '#67e8f9', rood: '#f87171', oranje: '#fb923c' };
let holoLock = null, holoLockTijd = 0;

// ✏️ kleine tekenhulpjes (een functie = een recept dat je steeds opnieuw gebruikt)
function holoBoog(ctx, x, y, r, van, tot, kleur, dikte = 1.5) { ctx.strokeStyle = kleur; ctx.lineWidth = dikte; ctx.beginPath(); ctx.arc(x, y, r, van, tot); ctx.stroke(); }
function holoTekst(ctx, tekst, x, y, kleur = HOLO.wit, grootte = 10, uitlijn = 'left') { ctx.fillStyle = kleur; ctx.font = `${grootte}px Orbitron, sans-serif`; ctx.textAlign = uitlijn; ctx.fillText(tekst, x, y); ctx.textAlign = 'left'; }
function holoLijn(ctx, punten, kleur, dikte = 1) { ctx.strokeStyle = kleur; ctx.lineWidth = dikte; ctx.beginPath(); punten.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
/** een paneel met een afgeschuind hoekje (zoals op een hologram) */
function holoPaneel(ctx, x, y, b, h, kleur) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + b, y); ctx.lineTo(x + b, y + h - 10); ctx.lineTo(x + b - 10, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = kleur; ctx.lineWidth = 1; ctx.stroke();
}

// ---------------------------------------------------------------------
// 🎯 TARGETS: kleine draaiende ringen om robots, een GROTE lens om de robot waar je op mikt
// ---------------------------------------------------------------------
function holoTargets(ctx, w, h, t) {
    let beste = null;
    zichtTeller++;
    vijanden.forEach((robot, i) => {
        if (robot.userData.zichtbaar === undefined || (zichtTeller + i) % 5 === 0) robot.userData.zichtbaar = kanIkZien(robot);
        if (!robot.userData.zichtbaar) return;   // achter een muur: niks (geen walhacks!)
        const sc = robot.userData.soort.schaal, afstand = robot.position.distanceTo(camera.position);
        if (afstand > POV_MARKERING_AFSTAND) return;
        const p = robot.position.clone().add(new THREE.Vector3(0, 1.3 * sc, 0)).project(camera);
        if (p.z > 1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) return;
        const x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h, r = Math.max(10, Math.min(80, 520 * sc / afstand));
        const midden = Math.hypot(x - w / 2, y - h / 2);
        if (midden < Math.max(r, 40) && (!beste || midden < beste.midden)) beste = { robot, x, y, r, afstand, midden };
        // kleine ring: 3 boogjes die langzaam draaien
        const kleur = robot.userData.soort.eindbaas ? '#fbbf24' : 'rgba(248, 113, 113, 0.8)';
        for (let k = 0; k < 3; k++) { const a = t * 1.5 + k * Math.PI * 2 / 3; holoBoog(ctx, x, y, r, a, a + 1.3, kleur, 1.5); }
        holoTekst(ctx, `${afstand.toFixed(0)}m`, x + r + 4, y + 3, kleur, 9);
    });
    // 🔒 LOCK: de grote hologram-lens
    if (!beste) { holoLock = null; return; }
    if (holoLock !== beste.robot) { holoLock = beste.robot; holoLockTijd = t; if (typeof geluid === 'function' && Math.random() < 0.5) { /* (stil: anders piept het steeds) */ } }
    const inzoom = Math.max(0, 1 - (t - holoLockTijd) / 0.25);   // de lens "klikt" vast: hij begint groot en krimpt
    const { robot, x, y, afstand } = beste, R = Math.max(34, beste.r * 1.25) * (1 + inzoom * 1.5);
    ctx.save(); ctx.shadowColor = HOLO.cyaan; ctx.shadowBlur = 8;
    ctx.globalAlpha = 1 - inzoom * 0.6;
    holoBoog(ctx, x, y, R, 0, Math.PI * 2, HOLO.wit, 2);   // buitenring
    ctx.fillStyle = 'rgba(103, 232, 249, 0.06)'; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();   // glazen lens
    for (let k = 0; k < 4; k++) { const a = -t * 2 + k * Math.PI / 2; holoBoog(ctx, x, y, R * 0.78, a, a + 1.1, HOLO.cyaan, 3); }   // binnenring draait andersom
    for (let k = 0; k < 36; k++) {   // streepjes rondom (zoals op een kompas)
        const a = k / 36 * Math.PI * 2 + t * 0.4, l = k % 9 === 0 ? 9 : 4;
        holoLijn(ctx, [[x + Math.cos(a) * (R + 3), y + Math.sin(a) * (R + 3)], [x + Math.cos(a) * (R + 3 + l), y + Math.sin(a) * (R + 3 + l)]], HOLO.zacht, 1);
    }
    [0, 1, 2, 3].forEach(k => {   // 4 driehoekjes die naar het doel wijzen
        const a = k * Math.PI / 2 + Math.PI / 4, px = x + Math.cos(a) * (R + 16), py = y + Math.sin(a) * (R + 16);
        ctx.fillStyle = HOLO.rood; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (R + 8), y + Math.sin(a) * (R + 8));
        ctx.lineTo(px + Math.cos(a + 1.6) * 5, py + Math.sin(a + 1.6) * 5); ctx.lineTo(px + Math.cos(a - 1.6) * 5, py + Math.sin(a - 1.6) * 5); ctx.fill();
    });
    ctx.restore();
    // 📋 info-paneel met een lijntje naar de lens
    const u = robot.userData, naam = String(u.soort.naam || Object.keys(ROBOT_SOORTEN).find(k => ROBOT_SOORTEN[k] === u.soort) || 'robot').toUpperCase();
    const bx = Math.min(w - 190, x + R + 40), by = Math.max(70, y - R - 50);
    holoLijn(ctx, [[x + Math.cos(-0.8) * R, y + Math.sin(-0.8) * R], [bx - 12, by + 30], [bx, by + 30]], HOLO.wit, 1);
    holoPaneel(ctx, bx, by, 170, 58, HOLO.wit);
    holoTekst(ctx, '◢ TARGET LOCK', bx + 10, by + 15, HOLO.rood, 9);
    holoTekst(ctx, naam, bx + 10, by + 30, HOLO.wit, 12);
    holoTekst(ctx, `${afstand.toFixed(1)} m`, bx + 160, by + 30, HOLO.cyaan, 10, 'right');
    const hp = Math.max(0, Math.min(1, u.levens / (u.maxLevens || 1)));
    ctx.fillStyle = HOLO.zacht; ctx.fillRect(bx + 10, by + 40, 150, 6);
    ctx.fillStyle = hp > 0.5 ? '#4ade80' : hp > 0.25 ? HOLO.oranje : HOLO.rood; ctx.fillRect(bx + 10, by + 40, 150 * hp, 6);
    for (let s = 1; s < 10; s++) { ctx.fillStyle = 'rgba(2, 6, 23, 0.8)'; ctx.fillRect(bx + 10 + s * 15, by + 40, 1, 6); }   // blokjes
    // 💥 bereik-vak onder je vizier
    const cx = x, cy = Math.min(h - 140, y + R + 34), explo = ['raketwerper', 'granaat', 'zwartgat', 'devgun'].includes(actiefWapen);
    holoLijn(ctx, [[cx - 60, cy - 14], [cx - 60, cy - 22], [cx - 44, cy - 22]], HOLO.oranje, 1.5);
    holoLijn(ctx, [[cx + 60, cy - 14], [cx + 60, cy - 22], [cx + 44, cy - 22]], HOLO.oranje, 1.5);
    holoLijn(ctx, [[cx - 60, cy + 10], [cx - 60, cy + 18], [cx - 44, cy + 18]], HOLO.oranje, 1.5);
    holoLijn(ctx, [[cx + 60, cy + 10], [cx + 60, cy + 18], [cx + 44, cy + 18]], HOLO.oranje, 1.5);
    holoTekst(ctx, explo ? 'IMPACT RADIUS' : 'RANGE', cx, cy - 4, HOLO.oranje, 9, 'center');
    const binnen = WAPENS[actiefWapen] && afstand <= WAPENS[actiefWapen].bereik;
    holoTekst(ctx, binnen ? `${afstand.toFixed(1)} m ✓` : `${afstand.toFixed(1)} m • OUT OF RANGE`, cx, cy + 10, binnen ? HOLO.wit : HOLO.rood, 10, 'center');
}

// ---------------------------------------------------------------------
// 📐 LINKS: de kantel-ladder (hoe ver je omhoog/omlaag kijkt) + je hoogte
// ---------------------------------------------------------------------
function holoLadder(ctx, w, h) {
    const x = 70, boven = Math.max(h * 0.42, 310), onder = Math.max(h * 0.42, 310) + Math.min(200, h * 0.24), midden = h / 2, graden = kanteling * 180 / Math.PI;
    ctx.save(); ctx.beginPath(); ctx.rect(x - 40, boven, 90, onder - boven); ctx.clip();
    for (let g = -90; g <= 90; g += 5) {
        const y = midden - (g - graden) * 6;
        if (y < boven - 10 || y > onder + 10) continue;
        const groot = g % 15 === 0;
        holoLijn(ctx, [[x, y], [x + (groot ? 22 : 10), y]], groot ? HOLO.wit : HOLO.zacht, 1);
        if (groot) holoTekst(ctx, `${g > 0 ? '+' : ''}${g}`, x - 6, y + 3, HOLO.zacht, 9, 'right');
    }
    ctx.restore();
    holoLijn(ctx, [[x - 2, boven], [x - 2, onder]], HOLO.zacht, 1);
    ctx.fillStyle = HOLO.rood; ctx.beginPath(); ctx.moveTo(x + 26, midden); ctx.lineTo(x + 36, midden - 6); ctx.lineTo(x + 36, midden + 6); ctx.fill();   // het pijltje = waar je nu kijkt
    holoTekst(ctx, 'PITCH', x - 30, boven - 8, HOLO.rood, 9);
    holoTekst(ctx, `ALT ${camera.position.y.toFixed(1)}m`, x - 30, onder + 16, HOLO.wit, 10);
}

// ---------------------------------------------------------------------
// ⭕ RECHTS: ronde meters (HP buiten, jetpack midden, raket binnen)
// ---------------------------------------------------------------------
function holoMeters(ctx, w, h, t) {
    const x = 110, y = h - 105, start = Math.PI * 0.75, lengte = Math.PI * 1.5;
    const hp = Math.max(0, leven / maxLeven()), jet = brandstof / JET_BRANDSTOF, raket = 1 - Math.min(1, (opladen.raket || 0) / RAKET_OPLADEN);
    for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2 - t * 0.3; holoBoog(ctx, x, y, 78, a, a + 0.12, HOLO.zacht, 1); }   // draaiende buitenrand
    [[hp, 64, hp > 0.5 ? '#4ade80' : hp > 0.25 ? HOLO.oranje : HOLO.rood, 'HP'], [jet, 50, HOLO.cyaan, 'JET'], [raket, 36, HOLO.oranje, 'RKT']].forEach(([deel, r, kleur, label], i) => {
        holoBoog(ctx, x, y, r, start, start + lengte, 'rgba(226, 240, 255, 0.12)', 7);
        ctx.save(); ctx.shadowColor = kleur; ctx.shadowBlur = 6; holoBoog(ctx, x, y, r, start, start + lengte * deel, kleur, 7); ctx.restore();
    });
    [['HP', `${Math.round(hp * 100)}`, '#4ade80'], ['JET', `${Math.round(jet * 100)}%`, HOLO.cyaan], ['RKT', raket >= 1 ? 'READY' : `${Math.round(raket * 100)}%`, HOLO.oranje]].forEach(([label, waarde, kleur], i) => {   // het lijstje naast de meters
        holoTekst(ctx, label, x + 92, y - 14 + i * 14, kleur, 9); holoTekst(ctx, waarde, x + 172, y - 14 + i * 14, HOLO.wit, 9, 'right');
    });
    holoTekst(ctx, `${Math.round(hp * 100)}`, x, y + 6, HOLO.wit, 18, 'center');
    holoTekst(ctx, 'INTEGRITY', x, y + 20, HOLO.zacht, 7, 'center');
}

// ---------------------------------------------------------------------
// 🔫 BOVEN: een blauwdruk-schets van je wapen met zijn statistieken
// ---------------------------------------------------------------------
function holoWapen(ctx, w) {
    const wp = WAPENS[actiefWapen]; if (!wp) return;
    const x = 24, y = 116, b = 230;   // (onder het ENEMIES-vak)
    holoPaneel(ctx, x, y, b, 92, HOLO.oranje);
    holoTekst(ctx, `${wp.naam}`, x + 12, y + 17, HOLO.oranje, 11);
    holoTekst(ctx, 'WEAPON SYSTEM ▸ ARMED', x + 12, y + 29, HOLO.zacht, 7);
    // de schets: een loop, een lijf en vinnetjes (langer bereik = langere loop)
    const lx = x + 14, ly = y + 44, loop = 40 + Math.min(1, wp.bereik / 95) * 90;
    ctx.strokeStyle = wp.kleur; ctx.lineWidth = 1;
    ctx.strokeRect(lx, ly - 6, 46, 12);
    ctx.strokeRect(lx + 46, ly - 3, loop, 6);
    holoLijn(ctx, [[lx + 46 + loop, ly - 5], [lx + 56 + loop, ly], [lx + 46 + loop, ly + 5]], wp.kleur, 1);
    holoLijn(ctx, [[lx + 8, ly + 6], [lx + 2, ly + 13], [lx + 20, ly + 6]], wp.kleur, 1);
    for (let s = 0; s < wp.kogels && s < 10; s++) { ctx.fillStyle = wp.kleur; ctx.fillRect(lx + 50 + s * 6, ly - 1, 3, 2); }   // stipjes = kogels per schot
    // 📊 balkjes
    const stat = (label, deel, rij) => {
        holoTekst(ctx, label, x + 12, y + 66 + rij * 11, HOLO.zacht, 7);
        ctx.fillStyle = 'rgba(226, 240, 255, 0.12)'; ctx.fillRect(x + 50, y + 60 + rij * 11, 120, 5);
        ctx.fillStyle = HOLO.wit; ctx.fillRect(x + 50, y + 60 + rij * 11, 120 * Math.max(0.04, Math.min(1, deel)), 5);
    };
    stat('DMG', (wp.schade * wp.kogels) / 8, 0);
    stat('RATE', 0.05 / Math.max(0.05, wp.vuur), 1);
    stat('RANGE', wp.bereik / 95, 2);
    holoTekst(ctx, wp.icoon, x + b - 14, y + 72, HOLO.wit, 22, 'right');
}

// ---------------------------------------------------------------------
// 🔘 ONDERAAN: rondjes voor je abilities (vol = klaar)
// ---------------------------------------------------------------------
const HOLO_ABILITIES = [['Q', 'schok', SCHOKGOLF_OPLADEN], ['E', 'raket', RAKET_OPLADEN], ['F', 'laser', MEGALASER_OPLADEN], ['G', 'granaat', GRANAAT_OPLADEN], ['C', 'dash', DASH_OPLADEN], ['V', 'schild', SCHILD_OPLADEN]];
function holoAbilities(ctx, w, h) {
    const y = h - 40, x0 = w / 2 - (HOLO_ABILITIES.length - 1) * 23;
    HOLO_ABILITIES.forEach(([toets, id, max], i) => {
        const x = x0 + i * 46, klaar = 1 - Math.min(1, (opladen[id] || 0) / max);
        holoBoog(ctx, x, y, 15, 0, Math.PI * 2, HOLO.zacht, 1);
        holoBoog(ctx, x, y, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * klaar, klaar >= 1 ? HOLO.cyaan : HOLO.oranje, 2.5);
        holoTekst(ctx, toets, x, y + 4, klaar >= 1 ? HOLO.wit : HOLO.zacht, 11, 'center');
    });
}

// ---------------------------------------------------------------------
// 🧩 alles samen: we vervangen het oude "tekenDoelen" door de holo-versie
// ---------------------------------------------------------------------
if (HOLO_HUD && typeof tekenDoelen === 'function') {
    const oud = tekenDoelen;
    tekenDoelen = function () {
        const P = window.POV || {};   // 🛰️ jouw POV-instellingen (povopties.js)
        if (P.doel === 'lens' && !TOUCH) doelCtx.clearRect(0, 0, doelDoek.width, doelDoek.height);
        else if (P.doel === 'uit') { doelCtx.clearRect(0, 0, doelDoek.width, doelDoek.height); holoLock = null; }
        else oud();   // 🎯 de OUDE vierkante hoekjes + "LOCK" om de robots (standaard)
        if (TOUCH || !povMag()) return;   // 📱 op een telefoon alleen de hoekjes
        const w = doelDoek.width, h = doelDoek.height, t = performance.now() / 1000;
        doelCtx.save();
        doelCtx.globalAlpha = (P.flikker === false ? 1 : 0.92 + Math.sin(t * 13) * 0.04) * (P.dekking || 1);   // een héél klein beetje flikkeren, zoals een hologram
        try {
            if (P.doel === 'lens') holoTargets(doelCtx, w, h, t);   // (de ronde lens: alleen als je die kiest)
            if (P.ladder !== false) holoLadder(doelCtx, w, h);
            if (P.meters !== false) holoMeters(doelCtx, w, h, t);
            if (P.wapen !== false) holoWapen(doelCtx, w);
            if (P.robot !== false) holoRobot(doelCtx, w, h, t); else { const d = document.getElementById('holoRobot'); if (d) d.style.display = 'none'; }
        } finally { doelCtx.restore(); }
    };
    // 🪟 de helmrand wordt meer "glas": minder donker, zodat je meer ziet (zoals een hologram-vizier)
    const rand = document.querySelector('#helm svg path');
    if (rand) rand.setAttribute('fill-opacity', '0.45');
    // de oude tekstjes die nu dubbel zouden staan (het doel-info en SYS-lijstje) verstoppen we: de holo-HUD laat dat zelf zien
    const st = document.createElement('style');
    st.textContent = 'body:not(.touch) #doelInfo, body:not(.touch) #systeem, body:not(.touch) #leven { display: none !important; }'
        + ' body:not(.touch) #buffs { top: 222px; left: 24px; }'          /* effecten ONDER het wapenpaneel */
        + ' body:not(.touch) #radioVak { bottom: 215px; }';               /* Bob-berichten boven de meters */
    document.head.appendChild(st);
}

// =====================================================================
// 🤖 JOUW ROBOT (rechts): een 3D-kopie van je robot MET je skin, en welke onderdelen kapot zijn
// =====================================================================
const ROBOT_DELEN = { hoofd: 'HEAD', romp: 'CORE', linksArm: 'L ARM', rechtsArm: 'R ARM', benen: 'LEGS' };
const delenHP = { hoofd: 1, romp: 1, linksArm: 1, rechtsArm: 1, benen: 1 };   // 1 = heel, 0 = kapot
let vorigLeven = null;
/** 💥 welk onderdeel krijgt de klap? (kijk waar de schade vandaan kwam) */
function welkDeel(bron) {
    if (!bron || !bron.position) return 'benen';   // lava, vallen, stroom: je voeten!
    const dx = bron.position.x - camera.position.x, dz = bron.position.z - camera.position.z;
    let hoek = Math.atan2(dx, -dz) + draaiing;   // 0 = recht voor je
    hoek = Math.atan2(Math.sin(hoek), Math.cos(hoek));
    if (bron.position.y > camera.position.y + 1.5) return 'hoofd';   // van boven
    if (hoek < -0.6 && hoek > -2.4) return 'linksArm';
    if (hoek > 0.6 && hoek < 2.4) return 'rechtsArm';
    return Math.random() < 0.3 ? 'hoofd' : 'romp';
}
{
    const oud = auw;
    auw = function (schade, bron = null) {
        const voor = leven;
        oud(schade, bron);
        const verlies = voor - leven;
        if (verlies > 0) { const d = welkDeel(bron); delenHP[d] = Math.max(0, delenHP[d] - verlies / maxLeven() * 2.5); }
    };
}
function holoDelenBijwerken() {
    if (vorigLeven === null || !gestart) { vorigLeven = leven; return; }
    if (leven >= maxLeven() || dood) Object.keys(delenHP).forEach(k => { delenHP[k] = 1; });   // helemaal beter (of opnieuw)
    else if (leven > vorigLeven) Object.keys(delenHP).forEach(k => { delenHP[k] = Math.min(1, delenHP[k] + (leven - vorigLeven) / maxLeven() * 2); });   // genezen = onderdelen worden ook beter
    vorigLeven = leven;
}
// het kleine 3D-schermpje (een eigen "renderer" met een eigen scene en camera)
const miniRobot = { renderer: null, scene: null, camera: null, model: null, sleutel: '', delen: [], frame: 0 };
function maakMiniScherm() {
    if (miniRobot.renderer || TOUCH) return;
    try {
        const r = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(130, 165);
        r.domElement.id = 'holoRobot';
        r.domElement.style.cssText = 'position:fixed;right:30px;top:172px;width:130px;height:165px;pointer-events:none;z-index:2;display:none';   // (width/height ook hier: anders wordt hij 2x zo groot)
        document.body.appendChild(r.domElement);
        const sc = new THREE.Scene();
        sc.add(new THREE.AmbientLight('#ffffff', 0.9));
        const zon = new THREE.DirectionalLight('#e0f2fe', 1.4); zon.position.set(2, 4, -3); sc.add(zon);
        const tegen = new THREE.DirectionalLight('#67e8f9', 0.8); tegen.position.set(-3, 2, 3); sc.add(tegen);
        Object.assign(miniRobot, { renderer: r, scene: sc, camera: new THREE.PerspectiveCamera(30, 130 / 165, 0.1, 50) });
    } catch (e) { miniRobot.renderer = null; }
}
/** een kopie van je robot maken (opnieuw als je een andere skin aantrekt) */
function bouwMiniRobot() {
    const g = opslag.gekozen || {};
    // 🤖 welke robot-vorm draag je? (net als in third person: een skin-robot, of de gewone robot)
    const vid = typeof vroegeToegang === 'function' && vroegeToegang() ? g.vorm : 'standaard';
    const skinRobot = vid && vid !== 'standaard' && typeof VORM_SKINS !== 'undefined' && VORM_SKINS[vid] && typeof maakVormModel === 'function' && !(typeof isNova === 'function' && isNova());
    const sleutel = `${skinRobot ? vid : 'standaard'}|${g.speler}|${spelerRobot.children.length}|${spelerRobot.children.filter(c => c.visible).length}`;
    if (sleutel === miniRobot.sleutel && miniRobot.model) return;
    miniRobot.sleutel = sleutel;
    if (miniRobot.model) { miniRobot.scene.remove(miniRobot.model); miniRobot.delen.forEach(d => d.mat.dispose()); }
    let kopie;
    if (skinRobot) { kopie = maakVormModel(vid); if (typeof bouwOpVorm === 'function') bouwOpVorm(kopie, vid); }   // een eigen exemplaar van je skin-robot
    else kopie = spelerRobot.clone(true);                                                                          // de gewone robot (met je kleur-skin)
    kopie.visible = true; kopie.position.set(0, 0, 0); kopie.rotation.set(0, 0, 0); kopie.scale.set(1, 1, 1);
    miniRobot.scene.add(kopie); kopie.updateMatrixWorld(true);
    const doos = new THREE.Box3();
    kopie.traverse(m => { if (m.isMesh && m.visible) doos.expandByObject(m); });
    if (doos.isEmpty()) doos.set(new THREE.Vector3(-0.8, 0, -0.4), new THREE.Vector3(0.8, 2.1, 0.4));
    const H = doos.max.y - doos.min.y, B = Math.max(doos.max.x - doos.min.x, 0.5), mid = doos.getCenter(new THREE.Vector3());
    // 🧩 elk stukje hoort bij een onderdeel (bovenaan = hoofd, onderaan = benen, opzij = armen, de rest = romp)
    miniRobot.delen = [];
    kopie.traverse(m => {
        if (!m.isMesh || !m.material || Array.isArray(m.material)) return;
        const c = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()), hoogte = (c.y - doos.min.y) / H;
        const deel = hoogte > 0.78 ? 'hoofd' : hoogte < 0.36 ? 'benen' : Math.abs(c.x - mid.x) > B * 0.3 ? (c.x > mid.x ? 'rechtsArm' : 'linksArm') : 'romp';
        m.material = m.material.clone();   // eigen verf, zodat je echte robot niet rood wordt
        miniRobot.delen.push({ mesh: m, deel, mat: m.material, kleur: m.material.color ? m.material.color.clone() : null, gloed: m.material.emissive ? m.material.emissive.clone() : null });
    });
    kopie.position.sub(new THREE.Vector3(mid.x, doos.min.y, mid.z));
    const draai = new THREE.Group(); draai.add(kopie); miniRobot.scene.add(draai);
    miniRobot.model = draai;
    miniRobot.camera.position.set(0, H * 0.55, -H * 2.05); miniRobot.camera.lookAt(0, H * 0.5, 0);   // van voren (de voorkant is -z)
}
function holoRobot(ctx, w, h, t) {
    holoDelenBijwerken();
    maakMiniScherm();
    const doek = miniRobot.renderer && miniRobot.renderer.domElement;
    if (!doek) return;
    doek.style.display = 'block';
    bouwMiniRobot();
    // 🔴 kapotte onderdelen kleuren rood (en knipperen als ze bijna kapot zijn)
    miniRobot.delen.forEach(d => {
        const hp = delenHP[d.deel], schade = 1 - hp, knipper = hp < 0.3 ? (Math.sin(t * 12) > 0 ? 1 : 0.4) : 1;
        if (d.kleur) d.mat.color.copy(d.kleur).lerp(new THREE.Color('#ef4444'), Math.min(0.92, schade * 1.4) * knipper);
        if (d.gloed) d.mat.emissive.copy(d.gloed).lerp(new THREE.Color('#dc2626'), Math.min(1, schade * 1.4) * knipper);
    });
    miniRobot.model.rotation.y = Math.sin(t * 0.6) * 0.6;   // langzaam heen en weer draaien
    if (miniRobot.frame++ % 2 === 0) miniRobot.renderer.render(miniRobot.scene, miniRobot.camera);   // (om de frame: scheelt rekenwerk)
    // 📋 de rand en de lijst met onderdelen
    const x = w - 30 - 130, y = 172;
    holoLijn(ctx, [[x - 6, y + 14], [x - 6, y - 6], [x + 14, y - 6]], HOLO.cyaan, 1.5);
    holoLijn(ctx, [[x + 136, y + 151], [x + 136, y + 171], [x + 116, y + 171]], HOLO.cyaan, 1.5);
    holoTekst(ctx, 'SYSTEM DIAGNOSTICS', x + 136, y - 12, HOLO.cyaan, 9, 'right');
    const lx = x - 150;   // de lijst staat LINKS naast je robot (rechts eronder staat je wapenbalk)
    Object.entries(ROBOT_DELEN).forEach(([id, naam], i) => {
        const hp = delenHP[id], kleur = hp > 0.66 ? '#4ade80' : hp > 0.33 ? HOLO.oranje : HOLO.rood, ry = y + 40 + i * 18;
        holoTekst(ctx, naam, lx, ry, HOLO.zacht, 8);
        ctx.fillStyle = 'rgba(226, 240, 255, 0.12)'; ctx.fillRect(lx + 44, ry - 6, 60, 5);
        ctx.fillStyle = kleur; ctx.fillRect(lx + 44, ry - 6, 60 * hp, 5);
        holoTekst(ctx, hp < 0.05 ? 'BROKEN' : `${Math.round(hp * 100)}%`, lx + 142, ry, kleur, 8, 'right');
    });
}
// 🙈 het schermpje verstoppen als de HUD weg is (lobby, dood, derde persoon...)
setInterval(() => { const d = document.getElementById('holoRobot'); if (d && !(HOLO_HUD && typeof povMag === 'function' && povMag())) d.style.display = 'none'; }, 150);
