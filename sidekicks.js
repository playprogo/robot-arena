'use strict';
// =====================================================================
// 🐾 SIDEKICKS: een klein robotmaatje dat naast je zweeft in de lobby (en meedanst als jij een emote doet!)
//   6 in de DAILY SHOP (elke dag staat er 1 in) + 1 per SEIZOEN in de pass (op level 15).
//   Elke sidekick is een RECEPT: een vorm (kubus/bol/ufo/drone), kleuren en een extraatje.
//   Aantrekken doe je in de 🎒 LOCKER → 🐾 SIDEKICKS.
// =====================================================================
const SIDEKICKS = {
    // 🛒 shop
    miniBob:  { naam: 'Mini Bob',   icoon: '💚', prijs: 1500, vorm: 'kubus', lijf: '#22c55e', oog: '#a5f3fc', extra: 'antenne' },
    sparky:   { naam: 'Sparky',     icoon: '⚡', prijs: 1500, vorm: 'bol',   lijf: '#facc15', oog: '#1e293b', extra: 'bliksem' },
    roboPup:  { naam: 'Robo Pup',   icoon: '🐶', prijs: 2000, vorm: 'kubus', lijf: '#94a3b8', oog: '#22d3ee', extra: 'oren' },
    owlBot:   { naam: 'Owl Bot',    icoon: '🦉', prijs: 2000, vorm: 'bol',   lijf: '#92400e', oog: '#fde047', extra: 'vleugels' },
    cubey:    { naam: 'Cubey',      icoon: '🌈', prijs: 2500, vorm: 'kubus', lijf: '#f472b6', oog: '#ffffff', extra: 'regenboog' },
    dronie:   { naam: 'Dronie',     icoon: '🚁', prijs: 2500, vorm: 'drone', lijf: '#334155', oog: '#ef4444', extra: '' },
    // 🎟️ 1 per seizoen-pass
    riftling:   { naam: 'Riftling',     icoon: '🌀', pas: '2026-12', vorm: 'bol',   lijf: '#7e22ce', oog: '#22d3ee', extra: 'ring' },
    snowbot:    { naam: 'Snowbot',      icoon: '⛄', pas: '2027-01', vorm: 'bol',   lijf: '#f1f5f9', oog: '#0f172a', extra: 'muts' },
    ufoling:    { naam: 'Ufoling',      icoon: '🛸', pas: '2027-02', vorm: 'ufo',   lijf: '#64748b', oog: '#4ade80', extra: '' },
    crownbot:   { naam: 'Crownbot',     icoon: '👑', pas: '2027-03', vorm: 'kubus', lijf: '#7f1d1d', oog: '#facc15', extra: 'kroon' },
    squire:     { naam: 'Neo Squire',   icoon: '🛡️', pas: '2027-04', vorm: 'kubus', lijf: '#cbd5e1', oog: '#22d3ee', extra: 'pluim' },
    glitchy:    { naam: 'Glitchy',      icoon: '👾', pas: '2027-05', vorm: 'kubus', lijf: '#052e16', oog: '#22c55e', extra: 'pixels' },
    jellybot:   { naam: 'Jellybot',     icoon: '🪼', pas: '2027-06', vorm: 'bol',   lijf: '#2dd4bf', oog: '#ffffff', extra: 'tentakels' },
    rebootling: { naam: 'Rebootling',   icoon: '🔄', pas: '2027-07', vorm: 'kubus', lijf: '#facc15', oog: '#22c55e', extra: 'ring' },
    goldEye:    { naam: 'Lil Gold Eye', icoon: '👁️', pas: '2027-08', vorm: 'bol',   lijf: '#1c1917', oog: '#facc15', extra: 'eenoog' },
    tickTock:   { naam: 'Tick Tock',    icoon: '⏰', pas: '2027-09', vorm: 'bol',   lijf: '#ca8a04', oog: '#1c1404', extra: 'klok' },
    hoodie:     { naam: 'Lil Hunter',   icoon: '🎭', pas: '2027-10', vorm: 'kubus', lijf: '#1e293b', oog: '#22d3ee', extra: 'kap' },
    omegaling:  { naam: 'Omegaling',    icoon: 'Ω',  pas: '2027-11', vorm: 'kubus', lijf: '#facc15', oog: '#ef4444', extra: 'kroon' },
    eyeling:    { naam: 'Eyeling',      icoon: '👁️', pas: '2027-12', vorm: 'bol',   lijf: '#f8fafc', oog: '#ef4444', extra: 'eenoog' },
    bitbug:     { naam: 'Bit Bug',      icoon: '🐞', pas: '2028-01', vorm: 'kubus', lijf: '#111827', oog: '#ef4444', extra: 'pixels' },
    servy:      { naam: 'Servy',        icoon: '🖥️', pas: '2028-02', vorm: 'kubus', lijf: '#1e293b', oog: '#22c55e', extra: 'antenne' },
    irisBuddy:  { naam: 'Iris Buddy',   icoon: '💙', pas: '2028-03', vorm: 'bol',   lijf: '#f8fafc', oog: '#3b82f6', extra: 'eenoog' },
    // 🤫 GEHEIM (een easter egg: niet in de shop en niet in de pass)
    rubberDuck: { naam: 'Rubber Duck',  icoon: '🦆', geheim: true, vorm: 'bol', lijf: '#facc15', oog: '#0f172a', extra: 'snavel' },
    // 🔗 CROSSOVER (beloning van een crossover-challenge, zie arena3.js)
    blobby:     { naam: 'Blobby',       icoon: '🟢', crossover: true, vorm: 'bol', lijf: '#22c55e', oog: '#0f172a', extra: 'kroon' }
};
opslag.sidekicks = Array.isArray(opslag.sidekicks) ? opslag.sidekicks.filter(id => SIDEKICKS[id]) : [];
if (opslag.gekozen.sidekick && !opslag.sidekicks.includes(opslag.gekozen.sidekick)) opslag.gekozen.sidekick = '';

// ---------------------------------------------------------------------
// 🧱 het 3D-model bouwen uit het recept
// ---------------------------------------------------------------------
function maakSidekick(id) {
    const s = SIDEKICKS[id], g = new THREE.Group(), anims = [];
    const mat = c => new THREE.MeshStandardMaterial({ color: c, metalness: 0.35, roughness: 0.4, emissive: c, emissiveIntensity: 0.12 });
    const gloei = c => new THREE.MeshBasicMaterial({ color: c });
    const deel = (geo, m, x, y, z, ouder = g) => { const d = new THREE.Mesh(geo, m); d.position.set(x, y, z); ouder.add(d); return d; };
    let voorZ = 0.19;   // waar de voorkant zit (daar komen de ogen)
    if (s.vorm === 'kubus') deel(new THREE.BoxGeometry(0.34, 0.3, 0.3), mat(s.lijf), 0, 0, 0);
    if (s.vorm === 'bol') { deel(new THREE.SphereGeometry(0.19, 20, 14), mat(s.lijf), 0, 0, 0); voorZ = 0.17; }
    if (s.vorm === 'ufo') { deel(new THREE.SphereGeometry(0.26, 20, 10), mat(s.lijf), 0, -0.04, 0).scale.set(1, 0.3, 1); deel(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#86efac', transparent: true, opacity: 0.7 }), 0, 0.03, 0); voorZ = 0.11; }
    if (s.vorm === 'drone') {
        deel(new THREE.BoxGeometry(0.26, 0.12, 0.26), mat(s.lijf), 0, 0, 0); voorZ = 0.14;
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { deel(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), mat('#475569'), x * 0.12, 0.02, z * 0.12).rotation.set(0, 0, Math.PI / 2 * 0); const r = deel(new THREE.BoxGeometry(0.2, 0.01, 0.03), gloei('#cbd5e1'), x * 0.17, 0.08, z * 0.17); anims.push(t => { r.rotation.y = t * 30; }); });
    }
    // 👀 de ogen (alles kijkt naar de voorkant: -z)
    if (s.extra === 'eenoog') deel(new THREE.SphereGeometry(0.09, 14, 10), gloei(s.oog), 0, 0.01, -voorZ);
    else if (s.vorm === 'ufo') deel(new THREE.SphereGeometry(0.035, 8, 8), gloei(s.oog), 0, 0.05, -0.1);
    else [-0.07, 0.07].forEach(x => deel(new THREE.SphereGeometry(0.035, 10, 8), gloei(s.oog), x, 0.03, -voorZ));
    // 🎁 het extraatje
    const e = s.extra;
    if (e === 'antenne') { deel(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), mat('#cbd5e1'), 0, 0.22, 0); deel(new THREE.SphereGeometry(0.03, 8, 8), gloei('#a5f3fc'), 0, 0.3, 0); }
    if (e === 'bliksem') { const b = deel(new THREE.ConeGeometry(0.04, 0.16, 4), gloei('#fde047'), 0, 0.26, 0); anims.push(t => { b.visible = Math.sin(t * 12) > -0.3; }); }
    if (e === 'oren') [-1, 1].forEach(k => { const o = deel(new THREE.BoxGeometry(0.06, 0.16, 0.04), mat('#475569'), k * 0.14, 0.18, 0); o.rotation.z = k * 0.4; anims.push(t => { o.rotation.z = k * (0.4 + Math.sin(t * 6) * 0.15); }); });
    if (e === 'vleugels') [-1, 1].forEach(k => { const v = deel(new THREE.BoxGeometry(0.14, 0.02, 0.12), mat('#78350f'), k * 0.22, 0, 0); anims.push(t => { v.rotation.z = k * Math.sin(t * 10) * 0.5; }); });
    if (e === 'regenboog') { const r = deel(new THREE.TorusGeometry(0.26, 0.02, 6, 30), gloei('#f472b6'), 0, 0, 0); anims.push(t => { r.rotation.x = t * 2; r.material.color.setHSL((t * 0.3) % 1, 0.9, 0.6); }); }
    if (e === 'ring') { const r = deel(new THREE.TorusGeometry(0.28, 0.015, 6, 30), gloei(s.oog), 0, 0, 0); r.rotation.x = Math.PI / 2; anims.push(t => { r.rotation.z = t * 2; r.rotation.x = Math.PI / 2 + Math.sin(t) * 0.3; }); }
    if (e === 'muts') { deel(new THREE.ConeGeometry(0.13, 0.22, 14), mat('#dc2626'), 0, 0.26, 0); deel(new THREE.SphereGeometry(0.04, 8, 8), gloei('#ffffff'), 0, 0.38, 0); deel(new THREE.TorusGeometry(0.13, 0.025, 6, 20), gloei('#ffffff'), 0, 0.16, 0).rotation.x = Math.PI / 2; }
    if (e === 'kroon') { [-0.1, 0, 0.1].forEach((x, i) => deel(new THREE.ConeGeometry(0.035, i === 1 ? 0.12 : 0.08, 4), gloei('#facc15'), x, 0.21, 0)); deel(new THREE.BoxGeometry(0.26, 0.04, 0.2), gloei('#f59e0b'), 0, 0.17, 0); }
    if (e === 'pluim') { const p = deel(new THREE.ConeGeometry(0.04, 0.18, 8), gloei('#a855f7'), 0, 0.24, 0.03); p.rotation.x = 0.4; }
    if (e === 'pixels') for (let i = 0; i < 5; i++) { const p = deel(new THREE.BoxGeometry(0.05, 0.05, 0.05), gloei(i % 2 ? '#22c55e' : '#e879f9'), 0, 0, 0); anims.push(t => { if (Math.random() < 0.08) p.position.set((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4); }); }
    if (e === 'tentakels') [-0.08, 0, 0.08].forEach((x, i) => { const t2 = deel(new THREE.CylinderGeometry(0.015, 0.006, 0.2, 6), gloei('#e879f9'), x, -0.24, 0); anims.push(t => { t2.rotation.z = Math.sin(t * 4 + i) * 0.4; }); });
    if (e === 'klok') { deel(new THREE.CircleGeometry(0.1, 20), gloei('#fef3c7'), 0, 0, -0.175).rotation.y = Math.PI; const w = deel(new THREE.BoxGeometry(0.01, 0.08, 0.005), gloei('#1c1404'), 0, 0, -0.18); w.geometry.translate(0, 0.035, 0); anims.push(t => { w.rotation.z = -t * 3; }); [-0.12, 0.12].forEach(x => deel(new THREE.SphereGeometry(0.045, 10, 8), gloei('#facc15'), x, 0.2, 0)); }
    if (e === 'snavel') { deel(new THREE.ConeGeometry(0.06, 0.14, 8), gloei('#f97316'), 0, -0.03, -0.22).rotation.x = -Math.PI / 2; deel(new THREE.SphereGeometry(0.12, 14, 10), mat(s.lijf), 0, 0.2, -0.04); }
    if (e === 'kap') deel(new THREE.SphereGeometry(0.22, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: '#0f172a', side: THREE.DoubleSide, roughness: 0.9 }), 0, 0.02, 0.03);
    g.scale.setScalar(1.3);   // (iets groter, dan zie je hem beter naast je robot)
    g.userData.anims = anims;
    return g;
}

// ---------------------------------------------------------------------
// 🏠 in de lobby: naast je robot zweven (en meedansen!)
// ---------------------------------------------------------------------
let sidekickModel = null, sidekickId = '';
{
    const oud = lobbyFrame;
    lobbyFrame = function (dt) {
        oud(dt);
        const id = opslag.gekozen.sidekick || '', aan = document.body.classList.contains('lobby') && !!id;
        if (id !== sidekickId) { if (sidekickModel) scene.remove(sidekickModel); sidekickModel = id && SIDEKICKS[id] ? maakSidekick(id) : null; if (sidekickModel) scene.add(sidekickModel); sidekickId = id; }
        if (!sidekickModel) return;
        sidekickModel.visible = aan;
        if (!aan) return;
        const t = performance.now() / 1000, dans = typeof lobbyDans !== 'undefined' && lobbyDans;
        const p = LOBBY_PODIUM;
        if (dans) {   // 🕺 meedansen: rondjes draaien en stuiteren
            sidekickModel.position.set(p.x + 0.85 + Math.cos(t * 4) * 0.25, 1.35 + Math.abs(Math.sin(t * 8)) * 0.25, p.z + 0.3 + Math.sin(t * 4) * 0.25);
            sidekickModel.rotation.set(0, Math.PI + t * 6, Math.sin(t * 8) * 0.3);
        } else {
            sidekickModel.position.set(p.x + 0.85, 1.4 + Math.sin(t * 2) * 0.08, p.z + 0.3);
            sidekickModel.rotation.set(0, Math.PI + Math.sin(t * 0.8) * 0.4, 0);   // (kijkt naar de camera, een beetje heen en weer)
        }
        sidekickModel.userData.anims.forEach(f => f(t));
    };
}

// ---------------------------------------------------------------------
// 🛒 SHOP: elke dag staat er 1 sidekick in de daily shop
// ---------------------------------------------------------------------
SOORT_LABEL.sidekick = '🐾 SIDEKICK';
{
    const oud = dagShop;
    dagShop = function () {
        const lijst = oud(), shop = Object.keys(SIDEKICKS).filter(id => SIDEKICKS[id].prijs);
        const id = shop[vandaagNr() % shop.length], s = SIDEKICKS[id];
        return [...lijst, { soort: 'sidekick', id, naam: s.naam, prijs: s.prijs, munt: 'bolt' }];
    };
}

// ---------------------------------------------------------------------
// 🎟️ PASS: elk seizoen 1 sidekick op level 15
// ---------------------------------------------------------------------
{
    const oud = maakPasBeloningen;
    maakPasBeloningen = function (seizoen) {
        const L = oud(seizoen), id = Object.keys(SIDEKICKS).find(k => SIDEKICKS[k].pas === seizoen);
        if (id) L[14] = { sidekick: id };
        return L;
    };
    pasLijstVoor = '';   // (de pass-lijst opnieuw uitrekenen, nu met sidekicks)
    const oudTekst = beloningTekst;
    beloningTekst = function (b) { return b.sidekick ? `🐾 ${SIDEKICKS[b.sidekick].icoon} ${SIDEKICKS[b.sidekick].naam} SIDEKICK` : oudTekst(b); };
    const oudPas = pasBeloningen;
    pasBeloningen = function () {
        oudPas();
        pasLijst().slice(0, opslag.pas.geclaimd).forEach(b => { if (b.sidekick && !opslag.sidekicks.includes(b.sidekick)) { opslag.sidekicks.push(b.sidekick); bewaar(); } });
    };
    if (opslag.pas.gekocht) setTimeout(pasBeloningen, 1000);   // (had je level 15 al? dan krijg je hem nu)
}
// 💻 dev: alle sidekicks
if (typeof devAlles === 'function') {
    const oud = devAlles;
    devAlles = function () { oud(); Object.keys(SIDEKICKS).forEach(id => { if (!opslag.sidekicks.includes(id)) opslag.sidekicks.push(id); }); bewaar(); };
    if (opslag.dev) setTimeout(() => { Object.keys(SIDEKICKS).forEach(id => { if (!opslag.sidekicks.includes(id)) opslag.sidekicks.push(id); }); bewaar(); }, 1600);
}

// ---------------------------------------------------------------------
// 🎒 LOCKER: tab 🐾 SIDEKICKS
// ---------------------------------------------------------------------
LOCKER_TABS.splice(LOCKER_TABS.length - 1, 0, ['sidekick', '🐾 SIDEKICKS']);
{
    const oud = tekenLocker;
    tekenLocker = function () {
        oud();
        if (lockerTab !== 'sidekick') return;
        const lijst = document.querySelector('#tab-locker .tabInhoud .kaartjes'); if (!lijst) return;
        const kaart = (id, s) => {
            const heb = opslag.sidekicks.includes(id), aan = opslag.gekozen.sidekick === id;
            const knop = !heb ? `<button class="skinKnop kies" disabled>${s.crossover ? '🔗 CROSSOVER CHALLENGE' : s.pas ? `🎟️ ${(typeof LIVE_SEASONS !== 'undefined' && LIVE_SEASONS[s.pas]) ? `C${LIVE_SEASONS[s.pas].chapter} S${LIVE_SEASONS[s.pas].season}` : ''} PASS (LVL 15)` : '🔄 IN THE DAILY SHOP'}</button>`
                : aan ? '<button class="skinKnop kies" disabled>✅ WITH YOU</button>' : `<button class="skinKnop kies" data-sidekick="${id}">🐾 TAKE ALONG</button>`;
            if (s.geheim && !heb) return `<div class="skinKaart opslot" style="opacity:0.55"><div class="dagIcoon">❓</div><b>???</b><button class="skinKnop kies" disabled>🤫 SECRET</button></div>`;
            const eigen = heb ? sidekickNaam(id) : s.naam, anders = eigen !== s.naam;   // 🏷️ jouw eigen naam (alleen op deze computer)
            return `<div class="skinKaart ${aan ? 'gekozen' : ''} ${heb ? '' : 'opslot'}" style="${heb ? '' : 'opacity:0.55'}"><div class="dagIcoon">${s.icoon}</div><b>${veiligTekst(eigen)}</b>${anders ? `<small style="opacity:.65;font-size:11px">${s.naam}</small>` : ''}${knop}${heb && window.MMEigen ? `<button class="skinKnop" data-noem="${id}" style="margin-top:4px">✏️ NAME</button>` : ''}</div>`;
        };
        lijst.innerHTML = `<div class="skinKaart ${!opslag.gekozen.sidekick ? 'gekozen' : ''}"><div class="dagIcoon">🚫</div><b>NO SIDEKICK</b>${opslag.gekozen.sidekick ? '<button class="skinKnop kies" data-sidekick="">CHOOSE</button>' : '<button class="skinKnop kies" disabled>✅</button>'}</div>`
            + Object.entries(SIDEKICKS).map(([id, s]) => kaart(id, s)).join('');
        lijst.querySelectorAll('[data-sidekick]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); opslag.gekozen.sidekick = b.dataset.sidekick; bewaar(); geluid('powerup'); tekenLocker(); }));
        registreerSidekicks();
        lijst.querySelectorAll('[data-noem]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const id = b.dataset.noem; MMEigen.vraag('sidekick_' + id, 'Give ' + SIDEKICKS[id].naam + ' your own name', SIDEKICKS[id].naam, () => tekenLocker()); }));
    };
}

// =====================================================================
// 🥚 EASTER EGG: de Konami-code (↑ ↑ ↓ ↓ ← → ← → B A) → het regent eendjes en je krijgt de geheime Rubber Duck!
// =====================================================================
function eendenRegen() {   // 🦆 het regent eendjes!
    const laag = document.createElement('div'); laag.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9500;overflow:hidden';
    for (let i = 0; i < 40; i++) { const d = document.createElement('div'); d.textContent = '🦆'; d.style.cssText = `position:absolute;top:-40px;left:${Math.random() * 100}vw;font-size:${20 + Math.random() * 26}px;transition:transform ${2 + Math.random() * 2}s linear ${Math.random()}s`; laag.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.transform = `translateY(115vh) rotate(${Math.random() * 720 - 360}deg)`; })); }
    document.body.appendChild(laag); setTimeout(() => laag.remove(), 5000);
}
{
    const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
    let stap = 0;
    addEventListener('keydown', e => {
        stap = e.code === CODE[stap] ? stap + 1 : (e.code === CODE[0] ? 1 : 0);
        if (stap < CODE.length) return;
        stap = 0;
        eendenRegen(); geluid('powerup');
        const nieuw = !opslag.sidekicks.includes('rubberDuck');
        if (nieuw) { opslag.sidekicks.push('rubberDuck'); opslag.gekozen.sidekick = 'rubberDuck'; bewaar(); }
        toonBanner('🦆 QUACK! YOU FOUND THE SECRET!', nieuw ? 'SECRET SIDEKICK UNLOCKED: RUBBER DUCK 🐾' : 'THE DUCKS SAY HI AGAIN');
    });
}

// =====================================================================
// 🏷️ EIGEN NAAM voor je sidekicks (via mmeigen.js): blijft ALLEEN op deze computer, gaat nooit online
// =====================================================================
function veiligTekst(t) { return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function sidekickNaam(id) { const s = SIDEKICKS[id]; return window.MMEigen ? MMEigen.naam('sidekick_' + id, s.naam) : s.naam; }
function registreerSidekicks() {
    if (!window.MMEigen) return;
    opslag.sidekicks.forEach(id => { const s = SIDEKICKS[id]; if (s) MMEigen.registreer('sidekick_' + id, { label: '🐾 ' + s.icoon + ' ' + s.naam, standaard: s.naam, klaar: () => { if (lockerTab === 'sidekick') tekenLocker(); } }); });
}
setTimeout(registreerSidekicks, 1500);
