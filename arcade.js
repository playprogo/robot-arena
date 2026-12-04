'use strict';
// =====================================================================
// 🕹️ BOB'S BLASTER: een 2D-arcadespel in het menu (een gewoon <canvas>, geen 3D).
// Bob vliegt onderin en schiet op robots die naar beneden vallen.
//   ⬅ ➡ / A D / muis / vinger = bewegen • Bob schiet vanzelf • ESC = stoppen
// =====================================================================
const ARCADE_BREED = 360, ARCADE_HOOG = 540;     // het "scherm" van de arcadekast (wordt groter getekend)
const ARCADE_LEVENS = 3;
const ARCADE_VUUR = 0.22;                         // seconden tussen Bob's schoten
const ARCADE_BOLTS_PER = 250;                     // elke 250 punten = 1 bolt
const ARCADE_MAX_BOLTS = 25;                      // maximaal per potje
const ARCADE_SOORTEN = {
    gewoon: { kleur: '#ef4444', hp: 1, snel: 70, punten: 50, grootte: 14 },
    zigzag: { kleur: '#f97316', hp: 1, snel: 110, punten: 80, grootte: 11, zigzag: true },
    tank:   { kleur: '#a855f7', hp: 4, snel: 40, punten: 200, grootte: 20 },
    bonus:  { kleur: '#facc15', hp: 1, snel: 90, punten: 0, grootte: 9, bonus: true }
};

let arcadeBezig = false, ac = null;   // ac = de toestand van het potje
let arcadeBeste = 0;
try { arcadeBeste = Number(localStorage.getItem('robotarena_arcade')) || 0; } catch (e) { /* */ }

const arcadeVak = document.createElement('div');
arcadeVak.id = 'arcadeVak';
arcadeVak.innerHTML = `<div class="arcadeKast"><div class="arcadeTitel">🕹️ BOB'S BLASTER</div><canvas id="arcadeDoek" width="${ARCADE_BREED}" height="${ARCADE_HOOG}"></canvas>
    <div class="arcadeOnder"><span id="arcadeInfo"></span><button id="arcadeStop">✖ EXIT (ESC)</button></div></div>`;
document.body.appendChild(arcadeVak);
arcadeVak.addEventListener('click', e => e.stopPropagation());   // klikken in de arcadekast = niet het 3D-spel starten
const arcadeStijl = document.createElement('style');
arcadeStijl.textContent = `#arcadeVak { position: fixed; inset: 0; z-index: 40; background: rgba(2, 6, 23, 0.92); display: none; align-items: center; justify-content: center; }
    #arcadeVak.aan { display: flex; }
    .arcadeKast { background: linear-gradient(180deg, #312e81, #0f172a); border: 3px solid #a855f7; border-radius: 18px; padding: 12px; box-shadow: 0 0 40px rgba(168, 85, 247, 0.5); display: flex; flex-direction: column; gap: 8px; align-items: center; }
    .arcadeTitel { font-family: 'Orbitron'; font-weight: 900; letter-spacing: 4px; color: #fde047; text-shadow: 0 0 10px #f97316; }
    #arcadeDoek { height: min(74vh, 640px); aspect-ratio: ${ARCADE_BREED} / ${ARCADE_HOOG}; image-rendering: pixelated; border-radius: 8px; background: #020617; touch-action: none; }
    .arcadeOnder { display: flex; gap: 12px; align-items: center; font-family: 'Orbitron'; font-size: 12px; letter-spacing: 2px; color: #cbd5e1; }
    #arcadeStop { font-family: 'Orbitron'; background: #1e293b; color: #f1f5f9; border: 1px solid #475569; border-radius: 8px; padding: 6px 12px; cursor: pointer; }`;
document.head.appendChild(arcadeStijl);
const adoek = document.getElementById('arcadeDoek'), actx = adoek.getContext('2d');

// een ARCADE-tegel in het menu
(() => {
    const tegels = document.querySelector('.menuTegels');
    if (!tegels) return;
    const knop = document.createElement('button');
    knop.className = 'tegel breed'; knop.id = 'arcadeKnop';
    knop.innerHTML = `<span>🕹️</span>BOB'S BLASTER`;
    knop.addEventListener('click', e => { e.stopPropagation(); startArcade(); });
    tegels.appendChild(knop);
})();

function startArcade() {
    if (gestart || arcadeBezig) return;
    arcadeBezig = true;
    arcadeVak.classList.add('aan');
    ac = { x: ARCADE_BREED / 2, levens: ARCADE_LEVENS, score: 0, schoten: [], robots: [], spawn: 1, vuur: 0, tijd: 0, knal: [], sterren: [], over: false, onkwetsbaar: 0, dubbel: 0 };
    for (let i = 0; i < 50; i++) ac.sterren.push({ x: Math.random() * ARCADE_BREED, y: Math.random() * ARCADE_HOOG, s: 20 + Math.random() * 60 });
    arcadeVorige = performance.now();
    requestAnimationFrame(arcadeLus);
}
function stopArcade() {
    if (!arcadeBezig) return;
    arcadeBezig = false;
    arcadeVak.classList.remove('aan');
}
document.getElementById('arcadeStop').addEventListener('click', e => { e.stopPropagation(); stopArcade(); });

// besturing
const arcadeToets = {};
addEventListener('keydown', e => {
    if (!arcadeBezig) return;
    arcadeToets[e.code] = true;
    if (e.code === 'Escape') stopArcade();
    if (ac && ac.over && (e.code === 'Space' || e.code === 'Enter')) startArcadeOpnieuw();
});
addEventListener('keyup', e => { arcadeToets[e.code] = false; });
const arcadeMuis = e => {
    if (!arcadeBezig || !ac) return;
    const r = adoek.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
    ac.x = Math.max(14, Math.min(ARCADE_BREED - 14, (p.clientX - r.left) / r.width * ARCADE_BREED));
};
adoek.addEventListener('pointermove', arcadeMuis);
adoek.addEventListener('touchmove', e => { e.preventDefault(); arcadeMuis(e); }, { passive: false });
adoek.addEventListener('pointerdown', e => { e.stopPropagation(); if (ac && ac.over) startArcadeOpnieuw(); });
function startArcadeOpnieuw() { arcadeBezig = false; startArcade(); }

let arcadeVorige = 0;
function arcadeLus(nu) {
    if (!arcadeBezig) return;
    requestAnimationFrame(arcadeLus);
    const dt = Math.min(0.05, (nu - arcadeVorige) / 1000); arcadeVorige = nu;
    arcadeStap(dt);
    arcadeTeken();
}

/** één stapje van het spel (elke frame) */
function arcadeStap(dt) {
    ac.sterren.forEach(s => { s.y += s.s * dt; if (s.y > ARCADE_HOOG) { s.y = 0; s.x = Math.random() * ARCADE_BREED; } });
    ac.knal = ac.knal.filter(k => (k.t -= dt) > 0);
    if (ac.over) return;
    ac.tijd += dt;
    // Bob bewegen
    const links = arcadeToets.ArrowLeft || arcadeToets.KeyA, rechts = arcadeToets.ArrowRight || arcadeToets.KeyD;
    if (links) ac.x -= 230 * dt;
    if (rechts) ac.x += 230 * dt;
    ac.x = Math.max(14, Math.min(ARCADE_BREED - 14, ac.x));
    // Bob schiet vanzelf (met een bonus: twee schoten tegelijk)
    ac.vuur -= dt; ac.dubbel -= dt; ac.onkwetsbaar -= dt;
    if (ac.vuur <= 0) {
        ac.vuur = ARCADE_VUUR;
        if (ac.dubbel > 0) { ac.schoten.push({ x: ac.x - 8, y: ARCADE_HOOG - 46 }, { x: ac.x + 8, y: ARCADE_HOOG - 46 }); }
        else ac.schoten.push({ x: ac.x, y: ARCADE_HOOG - 46 });
        geluid('laser');
    }
    ac.schoten.forEach(s => { s.y -= 420 * dt; });
    ac.schoten = ac.schoten.filter(s => s.y > -10);
    // nieuwe robots: hoe langer je speelt, hoe sneller en hoe meer
    ac.spawn -= dt;
    if (ac.spawn <= 0) {
        ac.spawn = Math.max(0.35, 1.2 - ac.tijd / 60);
        const r = Math.random(), soort = r < 0.06 ? 'bonus' : r < 0.18 + ac.tijd / 400 ? 'tank' : r < 0.45 ? 'zigzag' : 'gewoon';
        const S = ARCADE_SOORTEN[soort];
        ac.robots.push({ soort, x: 20 + Math.random() * (ARCADE_BREED - 40), y: -20, hp: S.hp, fase: Math.random() * 6, flits: 0 });
    }
    // robots bewegen
    const versnel = 1 + ac.tijd / 90;
    ac.robots.forEach(rb => {
        const S = ARCADE_SOORTEN[rb.soort];
        rb.y += S.snel * versnel * dt;
        if (S.zigzag) rb.x += Math.sin(ac.tijd * 4 + rb.fase) * 120 * dt;
        rb.x = Math.max(12, Math.min(ARCADE_BREED - 12, rb.x));
        rb.flits -= dt;
    });
    // botsingen: schot raakt robot (afstand tussen twee punten kleiner dan de grootte = raak)
    ac.schoten.forEach(s => ac.robots.forEach(rb => {
        if (s.weg || rb.hp <= 0) return;
        const S = ARCADE_SOORTEN[rb.soort];
        if (Math.abs(s.x - rb.x) < S.grootte && Math.abs(s.y - rb.y) < S.grootte) {
            s.weg = true; rb.hp--; rb.flits = 0.08;
            if (rb.hp <= 0) {
                if (S.bonus) { ac.dubbel = 8; ac.knal.push({ x: rb.x, y: rb.y, t: 0.9, tekst: 'DOUBLE SHOT!', kleur: S.kleur }); geluid('powerup'); }
                else { ac.score += S.punten; ac.knal.push({ x: rb.x, y: rb.y, t: 0.5, tekst: `+${S.punten}`, kleur: S.kleur }); geluid('raak'); }
            }
        }
    }));
    ac.schoten = ac.schoten.filter(s => !s.weg);
    // robot beneden = een leven kwijt (bonussen mag je missen); robot raakt Bob = ook
    ac.robots.forEach(rb => {
        if (rb.hp <= 0) return;
        const S = ARCADE_SOORTEN[rb.soort];
        const raaktBob = Math.abs(rb.x - ac.x) < S.grootte + 10 && Math.abs(rb.y - (ARCADE_HOOG - 30)) < S.grootte + 10;
        if (rb.y > ARCADE_HOOG + 10 || raaktBob) {
            rb.hp = 0;
            if (S.bonus && !raaktBob) return;
            if (S.bonus && raaktBob) { ac.dubbel = 8; return; }
            if (ac.onkwetsbaar > 0) return;
            ac.levens--; ac.onkwetsbaar = 1.2;
            ac.knal.push({ x: ac.x, y: ARCADE_HOOG - 60, t: 0.8, tekst: '-1 ❤️', kleur: '#f87171' });
            geluid('auw');
            if (ac.levens <= 0) arcadeKlaar();
        }
    });
    ac.robots = ac.robots.filter(rb => rb.hp > 0);
}
function arcadeKlaar() {
    ac.over = true;
    const bolts = Math.min(ARCADE_MAX_BOLTS, Math.floor(ac.score / ARCADE_BOLTS_PER));
    ac.bolts = bolts;
    if (bolts > 0 && typeof verdien === 'function') verdien(bolts, bolts * 2);
    ac.record = ac.score > arcadeBeste;
    if (ac.record) { arcadeBeste = ac.score; try { localStorage.setItem('robotarena_arcade', String(arcadeBeste)); } catch (e) { /* */ } }
    geluid('golf');
}

/** alles tekenen (in pixel-stijl) */
function arcadeTeken() {
    const c = actx, W = ARCADE_BREED, H = ARCADE_HOOG;
    c.fillStyle = '#020617'; c.fillRect(0, 0, W, H);
    ac.sterren.forEach(s => { c.fillStyle = s.s > 60 ? '#e2e8f0' : '#475569'; c.fillRect(s.x, s.y, 2, 2); });
    // robots: een vierkant hoofd met ogen en een antenne
    ac.robots.forEach(rb => {
        const S = ARCADE_SOORTEN[rb.soort], g = S.grootte;
        c.fillStyle = rb.flits > 0 ? '#ffffff' : S.kleur;
        c.fillRect(rb.x - g, rb.y - g, g * 2, g * 2);
        if (S.bonus) { c.fillStyle = '#0f172a'; c.font = 'bold 12px monospace'; c.textAlign = 'center'; c.fillText('⚙', rb.x, rb.y + 4); return; }
        c.fillStyle = '#0f172a'; c.fillRect(rb.x - g * 0.6, rb.y - g * 0.3, g * 0.4, g * 0.35); c.fillRect(rb.x + g * 0.2, rb.y - g * 0.3, g * 0.4, g * 0.35);
        c.fillStyle = '#fde047'; c.fillRect(rb.x - 1, rb.y - g - 5, 2, 5);
        if (rb.soort === 'tank') { c.fillStyle = '#0f172a'; c.fillRect(rb.x - g, rb.y + g - 4, (g * 2) * (rb.hp / S.hp), 3); }
    });
    // Bob's schoten
    c.fillStyle = '#4ade80';
    ac.schoten.forEach(s => c.fillRect(s.x - 1.5, s.y - 6, 3, 10));
    // Bob (knippert even als hij geraakt is)
    if (!(ac.onkwetsbaar > 0 && Math.floor(ac.onkwetsbaar * 10) % 2)) {
        const x = ac.x, y = H - 30;
        c.fillStyle = '#22c55e'; c.fillRect(x - 13, y - 11, 26, 22);
        c.fillStyle = '#14532d'; c.fillRect(x - 13, y + 7, 26, 4);
        c.fillStyle = '#bbf7d0'; c.fillRect(x - 8, y - 5, 5, 5); c.fillRect(x + 3, y - 5, 5, 5);
        c.fillStyle = '#facc15'; c.fillRect(x - 1, y - 18, 2, 7); c.fillRect(x - 2.5, y - 21, 5, 4);
        if (ac.dubbel > 0) { c.strokeStyle = '#facc15'; c.lineWidth = 1; c.strokeRect(x - 16, y - 14, 32, 28); }
    }
    // zwevende tekstjes
    c.textAlign = 'center';
    ac.knal.forEach(k => { c.globalAlpha = Math.min(1, k.t * 2); c.fillStyle = k.kleur; c.font = 'bold 13px monospace'; c.fillText(k.tekst, k.x, k.y - (1 - k.t) * 20); });
    c.globalAlpha = 1;
    // score en levens
    c.textAlign = 'left'; c.font = 'bold 14px monospace'; c.fillStyle = '#fde047'; c.fillText(`SCORE ${ac.score}`, 8, 20);
    c.textAlign = 'right'; c.fillStyle = '#f87171'; c.fillText('❤'.repeat(Math.max(0, ac.levens)), W - 8, 20);
    c.textAlign = 'center'; c.fillStyle = '#64748b'; c.font = '11px monospace'; c.fillText(`BEST ${arcadeBeste}`, W / 2, 20);
    if (ac.over) {
        c.fillStyle = 'rgba(2, 6, 23, 0.75)'; c.fillRect(0, H / 2 - 80, W, 160);
        c.fillStyle = '#f43f5e'; c.font = 'bold 32px monospace'; c.fillText('GAME OVER', W / 2, H / 2 - 36);
        c.fillStyle = '#fde047'; c.font = 'bold 16px monospace'; c.fillText(`SCORE ${ac.score}${ac.record ? '  NEW BEST!' : ''}`, W / 2, H / 2 - 4);
        c.fillStyle = '#e2e8f0'; c.font = '13px monospace'; c.fillText(`+${ac.bolts} ⚙ BOLTS`, W / 2, H / 2 + 22);
        c.fillStyle = '#94a3b8'; c.fillText('CLICK or SPACE = play again', W / 2, H / 2 + 50);
    }
    document.getElementById('arcadeInfo').textContent = ac.over ? '' : ac.dubbel > 0 ? `⚡ DOUBLE SHOT ${Math.ceil(ac.dubbel)}s` : '⬅ ➡ / mouse to move';
}
