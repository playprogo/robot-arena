'use strict';
// =====================================================================
// 🎛️ EIGEN REGELS MET VRIENDEN • 💣 KAPOTTE ARENA'S • 🛹 VOERTUIGEN • 🔗 CROSSOVER-CHALLENGES
// =====================================================================

// ---------------------------------------------------------------------
// 🎛️ EIGEN REGELS (online met vrienden): de host kiest, iedereen speelt met dezelfde regels
// ---------------------------------------------------------------------
const VRIEND_REGELS = {
    zwaartekracht: { naam: '🌙 GRAVITY', keuzes: { normaal: 'Normal', maan: 'Moon' } },
    snelheid:      { naam: '⚡ SPEED',   keuzes: { normaal: 'Normal', turbo: 'Turbo' } },
    wapens:        { naam: '🔫 WEAPONS', keuzes: { alles: 'All', sniper: 'Snipers only', shotgun: 'Shotguns only', zwaard: 'Swords only' } },
    krachten:      { naam: '✨ ABILITIES', keuzes: { aan: 'On', uit: 'Off' } }
};
let vriendRegels = { zwaartekracht: 'normaal', snelheid: 'normaal', wapens: 'alles', krachten: 'aan' };
const regelsActief = () => (versus || coop) && gestart;
const regelsTekst = () => Object.entries(VRIEND_REGELS).filter(([k]) => vriendRegels[k] !== Object.keys(VRIEND_REGELS[k].keuzes)[0]).map(([k, r]) => `${r.naam.split(' ')[0]} ${r.keuzes[vriendRegels[k]]}`).join(' • ') || 'Normal rules';
{   // in het online-menu: onder de modus-keuze komen de regels
    const oud = tekenModusKeuze;
    tekenModusKeuze = function () {
        oud();
        let vak = document.getElementById('regelsKeuze');
        if (!vak) { vak = document.createElement('div'); vak.id = 'regelsKeuze'; vak.style.cssText = 'display:flex;flex-direction:column;gap:3px;margin:6px 0'; const rij = document.getElementById('modusKeuze'); rij.parentNode.insertBefore(vak, rij.nextSibling); }
        vak.innerHTML = `<div style="font-family:Orbitron;font-size:11px;letter-spacing:2px;color:#c4b5fd">🎛️ CUSTOM RULES ${isHost ? '' : '(the host picks)'}</div>` + Object.entries(VRIEND_REGELS).map(([k, r]) =>
            `<div style="display:flex;gap:3px;flex-wrap:wrap;align-items:center"><small style="width:96px">${r.naam}</small>${Object.entries(r.keuzes).map(([w, n]) => `<button class="moeiKnop ${vriendRegels[k] === w ? 'aan' : ''}" data-regel="${k}:${w}" ${isHost ? '' : 'disabled'} style="padding:3px 7px;font-size:11px">${n}</button>`).join('')}</div>`).join('');
        vak.querySelectorAll('[data-regel]').forEach(b => b.addEventListener('click', e => {
            e.stopPropagation(); if (!isHost) return;
            const [k, w] = b.dataset.regel.split(':'); vriendRegels[k] = w;
            stuur('regels', { r: vriendRegels }); tekenModusKeuze();
        }));
    };
    const oudStart = hostStart;
    hostStart = function () { if (isHost) stuur('regels', { r: vriendRegels }); oudStart(); };
    const oudGeb = gebeurtenis;
    gebeurtenis = function (e) {
        if (e && e.type === 'regels' && e.from !== mijnId && e.r && typeof e.r === 'object') {   // 🎛️ de host veranderde de regels
            Object.keys(VRIEND_REGELS).forEach(k => { if (VRIEND_REGELS[k].keuzes[e.r[k]]) vriendRegels[k] = e.r[k]; });
            if (!versus) tekenModusKeuze();
            return;
        }
        return oudGeb(e);
    };
    const oudVersus = startVersus;
    startVersus = function () { oudVersus(); if (regelsTekst() !== 'Normal rules') setTimeout(() => toonPopup(`🎛️ ${regelsTekst()}`, '#c4b5fd'), 2700); };
}
{   // de regels elke frame toepassen
    const oud = pilootSnelheid;
    pilootSnelheid = function () { return oud() * (regelsActief() && vriendRegels.snelheid === 'turbo' ? 1.5 : 1); };
}

// ---------------------------------------------------------------------
// 💣 KAPOTTE ARENA'S: vaste blokken in de arena (torens, muren, tandwielen...) gaan nu ook kapot van explosies
//    en elke ontploffing laat een krater achter. Elke wave komt alles weer terug.
// ---------------------------------------------------------------------
const MUUR_HP = 30;
let kapotteMuren = [], kraters = [];
const muurMag = kist => kist.userData.vast && !versus && !['puzzel', 'admin'].includes(modus) && kist.geometry && kist.geometry.type === 'BoxGeometry';
function raakMuur(muur, schade) {
    if (!muurMag(muur)) return;
    if (muur.userData.muurHp === undefined) { muur.userData.muurHp = MUUR_HP; if (muur.material) { muur.material = muur.material.clone(); muur.userData.muurKleur = muur.material.color.clone(); } }
    muur.userData.muurHp -= schade;
    if (muur.material && muur.material.color) muur.material.color.copy(muur.userData.muurKleur).multiplyScalar(0.45 + 0.55 * Math.max(0, muur.userData.muurHp / MUUR_HP));   // hoe kapotter, hoe donkerder
    if (muur.userData.muurHp > 0) return;
    // 💥 kapot! brokstukken in de kleur van de muur
    kisten.splice(kisten.indexOf(muur), 1); scene.remove(muur); kapotteMuren.push(muur);
    const p = muur.position.clone(), maat = muur.geometry.parameters || { width: 2, height: 2, depth: 2 };
    for (let i = 0; i < 14; i++) {
        const brok = new THREE.Mesh(new THREE.BoxGeometry(0.35 + Math.random() * 0.3, 0.35 + Math.random() * 0.3, 0.35 + Math.random() * 0.3), new THREE.MeshStandardMaterial({ color: muur.userData.muurKleur || '#78716c' }));
        brok.position.set(p.x + (Math.random() - 0.5) * maat.width, Math.random() * maat.height, p.z + (Math.random() - 0.5) * maat.depth);
        scene.add(brok); stukjes.push({ mesh: brok, snelheid: new THREE.Vector3((Math.random() - 0.5) * 9, 3 + Math.random() * 6, (Math.random() - 0.5) * 9), tijd: 1.6 });
    }
    geluid('ontploffing'); if (p.distanceTo(camera.position) < 14) schud = Math.max(schud, 0.35);
    toonPopup('🧱 BOOM! The wall broke!', '#fb923c');
}
function maakKrater(plek, grootte) {
    if (versus) return;
    const k = new THREE.Mesh(new THREE.CircleGeometry(grootte * 0.45, 20), new THREE.MeshBasicMaterial({ color: '#0a0a0a', transparent: true, opacity: 0.55, depthWrite: false }));
    k.rotation.x = -Math.PI / 2; k.position.set(plek.x, 0.03 + Math.random() * 0.01, plek.z); scene.add(k);
    kraters.push({ mesh: k, tijd: 30 });
    if (kraters.length > 25) scene.remove(kraters.shift().mesh);
}
{
    const oud = ontploffing;
    ontploffing = function (plek, straal, schade) {
        oud(plek, straal, schade);
        maakKrater(plek, straal);
        kisten.slice().forEach(k => { if (k.userData.vast && Math.hypot(k.position.x - plek.x, k.position.z - plek.z) < straal + 1.2) raakMuur(k, schade * 3); });
    };
    const oudHerstel = herstelKisten;
    herstelKisten = function () {   // nieuwe wave: de kapotte muren komen terug (niet als jij er staat)
        oudHerstel();
        kapotteMuren = kapotteMuren.filter(m => {
            if (Math.abs(camera.position.x - m.position.x) < 2 && Math.abs(camera.position.z - m.position.z) < 2) return true;
            m.userData.muurHp = MUUR_HP; if (m.userData.muurKleur) m.material.color.copy(m.userData.muurKleur);
            scene.add(m); kisten.push(m); vonken(m.position.clone(), '#22d3ee', 12, 4); return false;
        });
    };
}
setInterval(() => {   // kraters verdwijnen langzaam (en bij een nieuw potje meteen)
    kraters = kraters.filter(k => { k.tijd -= 1; k.mesh.material.opacity = Math.min(0.55, k.tijd / 10); if (k.tijd <= 0 || !gestart) { scene.remove(k.mesh); return false; } return true; });
    if (!gestart && kapotteMuren.length) kapotteMuren = kapotteMuren.filter(m => { m.userData.muurHp = MUUR_HP; if (m.userData.muurKleur) m.material.color.copy(m.userData.muurKleur); if (!kisten.includes(m)) { scene.add(m); kisten.push(m); } return false; });
}, 1000);

// ---------------------------------------------------------------------
// 🛹 VOERTUIGEN: soms ligt er een HOVERBOARD of een MINI-MECH in de arena. Loop erin en ga rijden!
//    🛹 hoverboard: supersnel + hoog springen (20 s)   🤖 mini-mech: groot, sterk (halve schade) en een STAMP als je landt (25 s)
// ---------------------------------------------------------------------
const VOERTUIGEN = { board: { naam: '🛹 HOVERBOARD', kleur: '#22d3ee', tijd: 20 }, mech: { naam: '🤖 MINI MECH', kleur: '#f97316', tijd: 25 } };
let voertuigPickups = [], voertuigTimer = 25, inVoertuig = null, voertuigTijd = 0, mechInLucht = false;
const voertuigMag = () => gestart && spelBezig && !dood && !versus && !coop && !['puzzel', 'training'].includes(modus);
function maakVoertuigPickup() {
    const soort = Math.random() < 0.55 ? 'board' : 'mech', v = VOERTUIGEN[soort], g = new THREE.Group();
    if (soort === 'board') {
        g.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.5), new THREE.MeshStandardMaterial({ color: '#0e7490', emissive: '#22d3ee', emissiveIntensity: 0.5 })));
        [-0.5, 0.5].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 6, 12), new THREE.MeshBasicMaterial({ color: '#a5f3fc' })); r.rotation.x = Math.PI / 2; r.position.set(x, -0.1, 0); g.add(r); });
    } else {
        g.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.7), new THREE.MeshStandardMaterial({ color: '#c2410c', metalness: 0.5 })));
        [-0.25, 0.25].forEach(x => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, 0.25), new THREE.MeshStandardMaterial({ color: '#57534e' })); b.position.set(x, -0.75, 0); g.add(b); });
        const ruit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.05), new THREE.MeshBasicMaterial({ color: '#fde047' })); ruit.position.set(0, 0.15, -0.36); g.add(ruit);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: v.kleur })); ring.rotation.x = Math.PI / 2; ring.position.y = -0.9; g.add(ring);
    g.position.set((Math.random() - 0.5) * half * 1.4, 1.1, (Math.random() - 0.5) * half * 1.4);
    scene.add(g); voertuigPickups.push({ g, soort, tijd: 30 });
    toonPopup(`${v.naam} appeared in the arena!`, v.kleur);
}
function stapUit() {
    if (!inVoertuig) return;
    if (inVoertuig === 'mech') { ooghoogte = 1.6; }
    toonPopup(`${VOERTUIGEN[inVoertuig].naam}: time's up!`, '#94a3b8');
    inVoertuig = null;
}
function updateVoertuigen(dt) {
    if (!voertuigMag()) { if (!gestart) { voertuigPickups.forEach(p => scene.remove(p.g)); voertuigPickups = []; if (inVoertuig) stapUit(); } return; }
    voertuigTimer -= dt;
    if (voertuigTimer <= 0 && voertuigPickups.length < 1 && !inVoertuig) { voertuigTimer = 35 + Math.random() * 25; maakVoertuigPickup(); }
    voertuigPickups = voertuigPickups.filter(p => {
        p.tijd -= dt; p.g.rotation.y += dt * 1.5; p.g.position.y = 1.1 + Math.sin(performance.now() / 300) * 0.15;
        if (p.tijd <= 0) { scene.remove(p.g); return false; }
        if (!inVoertuig && Math.hypot(camera.position.x - p.g.position.x, camera.position.z - p.g.position.z) < 1.6) {
            scene.remove(p.g); inVoertuig = p.soort; voertuigTijd = VOERTUIGEN[p.soort].tijd;
            if (p.soort === 'mech') ooghoogte = 2.6;   // 🤖 je zit hoog in je mech
            toonBanner(VOERTUIGEN[p.soort].naam, p.soort === 'board' ? 'SUPER SPEED + HIGH JUMPS!' : 'HALF DAMAGE + STOMP WHEN YOU LAND!');
            geluid('powerup'); return false;
        }
        return true;
    });
    if (!inVoertuig) return;
    voertuigTijd -= dt;
    if (inVoertuig === 'board' && typeof maanTot !== 'undefined') maanTot = Math.max(maanTot, Date.now() + 200);   // hoog springen
    if (inVoertuig === 'mech') {   // 🦶 STAMP: als je landt, krijgen robots om je heen schade
        const inLucht = camera.position.y > ooghoogte + 0.4;
        if (mechInLucht && !inLucht) { if (typeof seizoenSchok === 'function') seizoenSchok(new THREE.Vector3(camera.position.x, 0, camera.position.z), 5, 3, '#f97316'); }
        mechInLucht = inLucht;
    }
    if (voertuigTijd <= 0) stapUit();
}
{
    const oud = pilootSnelheid;
    pilootSnelheid = function () { return oud() * (inVoertuig === 'board' ? 2 : inVoertuig === 'mech' ? 0.85 : 1); };
    const oudAuw = auw;
    auw = function (schade, bron) { return oudAuw(inVoertuig === 'mech' ? schade / 2 : schade, bron); };
}
// 📊 een balkje met hoe lang je nog rijdt
(() => {
    const el = document.createElement('div'); el.id = 'voertuigBalk';
    el.style.cssText = 'position:fixed;left:50%;bottom:140px;transform:translateX(-50%);z-index:6;font-family:Orbitron,sans-serif;font-size:13px;letter-spacing:2px;color:#fff;text-shadow:0 1px 4px #000;display:none';
    document.body.appendChild(el);
    setInterval(() => { el.style.display = inVoertuig ? 'block' : 'none'; if (inVoertuig) el.textContent = `${VOERTUIGEN[inVoertuig].naam} • ${Math.ceil(voertuigTijd)}s`; }, 250);
})();

// 🔁 elke frame: regels + voertuigen
{
    const oud = updateGeheimen;
    updateGeheimen = function (dt) {
        oud(dt);
        updateVoertuigen(dt || 1 / 60);
        if (!regelsActief()) return;
        if (vriendRegels.zwaartekracht === 'maan' && typeof maanTot !== 'undefined') maanTot = Math.max(maanTot, Date.now() + 200);
        if (vriendRegels.wapens !== 'alles' && actiefWapen !== vriendRegels.wapens && typeof kiesWapen === 'function') kiesWapen(vriendRegels.wapens);
        if (vriendRegels.krachten === 'uit') Object.keys(opladen).forEach(k => { opladen[k] = Math.max(opladen[k], 1); });
    };
}

// ---------------------------------------------------------------------
// 🔗 CROSSOVER-CHALLENGES: opdrachten die over Robot Arena ÉN Kingdom Defense gaan
//    (met dezelfde cloud-code in beide spellen kijken we wat je in Kingdom Defense hebt gedaan)
// ---------------------------------------------------------------------
SPELER_SKINS.crossover = { naam: 'Crossover', crossover: true, metaal: '#1e3a8a', donker: '#0f172a', accent: '#facc15', accent2: '#22c55e', kleur: '#2563eb', fel: '#fde68a' };
const CROSSOVER = [
    { id: 'tweewerelden', icoon: '🤖🏰', naam: 'TWO WORLDS', ra: ['kills', 100, 'robots destroyed'], kd: ['kills', 300, 'blobs defeated'], beloning: 'speler:crossover', tekst: '🎨 Crossover color (+ a KD tower skin)' },
    { id: 'bouwers', icoon: '🎯🧱', naam: 'SHARP BUILDERS', ra: ['headshots', 25, 'headshots'], kd: ['towersPlaced', 50, 'towers placed'], beloning: 'bolts:1500', tekst: '⚙️ 1500 bolts (+ 2000 MMC in KD)' },
    { id: 'elite', icoon: '📦👑', naam: 'ELITE HUNTERS', ra: ['kisten', 50, 'crates smashed'], kd: ['eliteKills', 25, 'elite blobs defeated'], beloning: 'sidekick:blobby', tekst: '🐾 Blobby sidekick (+ a KD tower skin)' }
];
opslag.crossover = Array.isArray(opslag.crossover) ? opslag.crossover : [];
let kdTotalen = null;
async function haalKdTotalen() {
    if (typeof cloudCode === 'undefined' || !cloudCode) return null;
    try {
        const r = await fetch('https://kingdom-devense.vercel.app/api/cloud-save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'load', code: cloudCode }) });
        if (!r.ok) return null;
        const d = (await r.json()).data;
        kdTotalen = d && d.progress && d.progress.totals ? d.progress.totals : {};
        return kdTotalen;
    } catch (e) { return null; }
}
const raTel = k => (typeof prestaties !== 'undefined' && prestaties.tel && prestaties.tel[k]) || 0;
function geefCrossover(c) {
    const [soort, wat] = c.beloning.split(':');
    if (soort === 'speler' && !opslag.spelerSkins.includes(wat)) opslag.spelerSkins.push(wat);
    if (soort === 'bolts') opslag.bolts += Number(wat);
    if (soort === 'sidekick' && opslag.sidekicks && !opslag.sidekicks.includes(wat)) opslag.sidekicks.push(wat);
    opslag.crossover.push(c.id); bewaar(); geluid('powerup');
    toonBanner(`🔗 ${c.naam} COMPLETE!`, c.tekst);
}
async function tekenCrossover() {
    let vak = document.getElementById('crossoverVak');
    if (!vak) { vak = document.createElement('div'); vak.id = 'crossoverVak'; document.body.appendChild(vak); vak.addEventListener('click', e => { e.stopPropagation(); if (e.target === vak) vak.classList.add('verborgen'); }); }
    vak.classList.remove('verborgen');
    vak.innerHTML = `<div class="crossKaart"><h2>🔗 CROSSOVER CHALLENGES</h2><p style="text-align:center;color:#94a3b8">Loading Kingdom Defense...</p></div>`;
    const kd = await haalKdTotalen();
    vak.innerHTML = `<div class="crossKaart"><h2>🔗 CROSSOVER CHALLENGES</h2>
        <p style="text-align:center;color:#cbd5e1;margin:2px 0 8px">Do the Robot Arena part AND the Kingdom Defense part. ${kd ? '' : '<br><b style="color:#fde047">☁️ Turn on Cloud Save with the SAME code in both games to see your Kingdom Defense progress!</b>'}</p>
        ${CROSSOVER.map(c => {
            const ra = raTel(c.ra[0]), kdw = kd ? (kd[c.kd[0]] || 0) : 0, raKlaar = ra >= c.ra[1], kdKlaar = kdw >= c.kd[1], gehaald = opslag.crossover.includes(c.id);
            const balk = (n, doel, kleur) => `<div style="height:8px;background:#1e293b;border-radius:4px;overflow:hidden"><div style="height:100%;width:${Math.min(100, n / doel * 100)}%;background:${kleur}"></div></div>`;
            return `<div class="crossRij ${gehaald ? 'klaar' : ''}"><b>${c.icoon} ${c.naam}</b>
                <small>🤖 ${Math.min(ra, c.ra[1])}/${c.ra[1]} ${c.ra[2]} ${raKlaar ? '✅' : ''}</small>${balk(ra, c.ra[1], '#22d3ee')}
                <small>🏰 ${kd ? `${Math.min(kdw, c.kd[1])}/${c.kd[1]}` : '?'} ${c.kd[2]} ${kdKlaar ? '✅' : ''}</small>${balk(kdw, c.kd[1], '#facc15')}
                <small>🎁 ${c.tekst}</small>
                ${gehaald ? '<button class="skinKnop" disabled>✅ CLAIMED</button>' : `<button class="skinKnop kies" data-cross="${c.id}" ${raKlaar && kdKlaar ? '' : 'disabled'}>🎁 CLAIM</button>`}</div>`;
        }).join('')}<button class="menuKnop" id="crossDicht">✅ CLOSE</button></div>`;
    vak.querySelector('#crossDicht').addEventListener('click', e => { e.stopPropagation(); vak.classList.add('verborgen'); });
    vak.querySelectorAll('[data-cross]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const c = CROSSOVER.find(x => x.id === b.dataset.cross); if (c && !opslag.crossover.includes(c.id)) { geefCrossover(c); tekenCrossover(); } }));
}
(() => {   // een knop in de lobby
    const nav = document.querySelector('.lobbyNav');
    if (nav) { const k = document.createElement('button'); k.innerHTML = '<span>🔗</span>CROSSOVER'; k.addEventListener('click', e => { e.stopPropagation(); tekenCrossover(); }); nav.appendChild(k); }
    const st = document.createElement('style');
    st.textContent = `#crossoverVak { position: fixed; inset: 0; z-index: 80; background: rgba(2,6,23,.82); display: flex; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box; }
        #crossoverVak.verborgen { display: none; }
        .crossKaart { width: min(560px, 100%); max-height: 88vh; overflow-y: auto; background: linear-gradient(160deg, #1e3a8a, #052e16); border: 2px solid #facc15; border-radius: 18px; padding: 14px 16px; color: #e2e8f0; font-family: Rajdhani, sans-serif; box-sizing: border-box; }
        .crossKaart h2 { margin: 0; text-align: center; font-family: Orbitron; letter-spacing: 3px; color: #fde047; }
        .crossRij { display: flex; flex-direction: column; gap: 3px; background: #0006; border-radius: 12px; padding: 8px 10px; margin: 6px 0; } .crossRij.klaar { opacity: 0.6; }
        .crossRij b { font-family: Orbitron; letter-spacing: 2px; color: #fff; } .crossKaart .menuKnop { display: block; margin: 10px auto 0; }`;
    document.head.appendChild(st);
})();
