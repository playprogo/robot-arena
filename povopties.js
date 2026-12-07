'use strict';
// =====================================================================
// 🛰️ POV-OPTIES: stel je robot-zicht helemaal zelf in (SETTINGS → 🛰️ CUSTOMIZE POV)
//   Alles staat in één object: window.POV. De HUD (holohud.js, robotpov.js) kijkt daar elke frame naar.
// =====================================================================
const POV_STANDAARD = {
    doel: 'vierkant',   // 🎯 'vierkant' (LOCK-hoekjes), 'lens' (ronde hologram-lens) of 'uit'
    kleur: '#22d3ee',   // 🎨 HUD-kleur
    helm: 100,          // 🪖 hoe donker de helmrand is (0 = weg)
    dekking: 100,       // 🌫️ hoe goed je de HUD ziet (30-100%)
    fov: 72,            // 👁️ hoe breed je kijkt (graden)
    vizier: 100,        // ➕ vizier-grootte (%)
    ladder: true, meters: true, wapen: true, robot: true, kompas: true, scan: true, wiebel: true, schade: true, barsten: true, flikker: true
};
const POV_KLEUREN = { '#22d3ee': '💠 CYAN', '#4ade80': '💚 GREEN', '#f87171': '❤️ RED', '#c084fc': '💜 PURPLE', '#facc15': '💛 GOLD', '#f8fafc': '🤍 WHITE' };
const POV_AANUIT = [
    ['ladder', '📐', 'PITCH LADDER'], ['meters', '⭕', 'ROUND GAUGES (off = old health bar)'], ['wapen', '🔫', 'WEAPON PANEL'], ['robot', '🤖', 'SYSTEM DIAGNOSTICS'],
    ['kompas', '🧭', 'COMPASS'], ['scan', '📺', 'SCANLINES'], ['wiebel', '🦶', 'HEAD BOB (steps)'], ['schade', '🔴', 'DAMAGE DIRECTION'],
    ['barsten', '💔', 'VISOR CRACKS'], ['flikker', '✨', 'HOLOGRAM FLICKER']
];
const POV_SCHUIF = [['helm', '🪖', 'HELMET FRAME', 0, 100, '%'], ['dekking', '🌫️', 'HUD VISIBILITY', 30, 100, '%'], ['fov', '👁️', 'FIELD OF VIEW', 60, 100, '°'], ['vizier', '➕', 'CROSSHAIR SIZE', 50, 200, '%']];
window.POV = { ...POV_STANDAARD };
try { Object.assign(window.POV, JSON.parse(localStorage.getItem('robotarena_pov') || '{}')); } catch (e) { /* */ }
function bewaarPov() { try { localStorage.setItem('robotarena_pov', JSON.stringify(window.POV)); } catch (e) { /* */ } }

/** alles wat niet elke frame getekend wordt (stijlen, helm, kompas...) meteen toepassen */
function pasPovToe() {
    const P = window.POV, b = document.body;
    if (typeof HOLO !== 'undefined') HOLO.cyaan = P.kleur;   // de holo-HUD gebruikt jouw kleur
    const rand = document.querySelector('#helm svg path');
    if (rand) rand.setAttribute('fill-opacity', String(0.82 * P.helm / 100));
    document.querySelectorAll('#helm svg path, #helm svg g').forEach((el, i) => { if (i > 0) el.setAttribute('stroke', P.kleur); });
    b.classList.toggle('povGeenHelm', P.helm <= 0);
    b.classList.toggle('povGeenKompas', !P.kompas);
    b.classList.toggle('povGeenScan', !P.scan);
    b.classList.toggle('povGeenMeters', !P.meters);
    document.documentElement.style.setProperty('--povVizier', String(P.vizier / 100));
}
(() => {
    const st = document.createElement('style');
    st.textContent = `
        body.povGeenHelm #helm, body.povGeenKompas #kompas, body.povGeenKompas #graden, body.povGeenScan #scanlijnen { display: none !important; }
        body.povGeenMeters:not(.touch) #leven { display: block !important; }   /* meters uit = de oude HP-balk terug */
        #vizier { scale: var(--povVizier, 1); }
        #povVak { position: fixed; inset: 0; z-index: 400; display: grid; place-items: center; background: rgba(2, 6, 23, 0.7); }
        #povVak.verborgen { display: none; }
        #povVak .doos { width: min(620px, calc(100vw - 24px)); max-height: 88vh; overflow-y: auto; box-sizing: border-box; padding: 18px; border-radius: 16px;
            background: rgba(2, 10, 20, 0.97); border: 2px solid var(--povKleur, #22d3ee); box-shadow: 0 0 30px var(--povKleur, #22d3ee); font-family: Orbitron, sans-serif; color: #e0f2fe; }
        #povVak h3 { margin: 0 0 4px; letter-spacing: 3px; color: var(--povKleur, #22d3ee); } #povVak .uitleg { font-size: 11px; color: #94a3b8; margin-bottom: 10px; }
        #povVak .kop { font-size: 11px; letter-spacing: 2px; color: #94a3b8; margin: 14px 0 6px; }
        #povVak .rij { display: flex; flex-wrap: wrap; gap: 6px; }
        #povVak button { font-family: inherit; font-size: 11px; letter-spacing: 1px; padding: 8px 10px; border-radius: 10px; cursor: pointer; background: #0f172a; color: #cbd5e1; border: 1px solid #334155; }
        #povVak button.aan { background: var(--povKleur, #22d3ee); color: #020617; border-color: var(--povKleur, #22d3ee); font-weight: 800; }
        #povVak .raster { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
        #povVak .schuif { display: grid; grid-template-columns: 170px 1fr 56px; gap: 10px; align-items: center; font-size: 11px; margin: 6px 0; }
        #povVak input[type=range] { width: 100%; accent-color: var(--povKleur, #22d3ee); }
        #povVak .onder { display: flex; gap: 8px; margin-top: 16px; } #povVak .onder button { flex: 1; padding: 11px; }
        @media (max-width: 560px) { #povVak .raster { grid-template-columns: 1fr; } #povVak .schuif { grid-template-columns: 120px 1fr 44px; } }`;
    document.head.appendChild(st);
})();

// ---------------------------------------------------------------------
// 🦶 hoofdwiebel, 🔴 schaderichting en 💔 barsten: de oude functies "inpakken"
// ---------------------------------------------------------------------
if (typeof updateStappen === 'function') { const oud = updateStappen; updateStappen = function (dt) { oud(dt); if (!window.POV.wiebel) povBob = 0; }; }
if (typeof schadeRichting === 'function') { const oud = schadeRichting; schadeRichting = function (bron) { if (window.POV.schade) oud(bron); }; }
if (typeof updateBarsten === 'function') {
    const oud = updateBarsten;
    updateBarsten = function () { oud(); if (!window.POV.barsten) ['barst1', 'barst2'].forEach(id => { const el = document.getElementById(id); if (el) el.style.opacity = 0; }); };
}

// ---------------------------------------------------------------------
// 🛰️ het menu
// ---------------------------------------------------------------------
const povVak = document.createElement('div'); povVak.id = 'povVak'; povVak.className = 'verborgen';
povVak.addEventListener('click', e => { e.stopPropagation(); if (e.target === povVak) sluitPov(); });
document.body.appendChild(povVak);
function sluitPov() { povVak.classList.add('verborgen'); }
function tekenPov() {
    const P = window.POV;
    povVak.style.setProperty('--povKleur', P.kleur);
    const knop = (attr, tekst, aan) => `<button ${attr} class="${aan ? 'aan' : ''}">${tekst}</button>`;
    povVak.innerHTML = `<div class="doos">
        <h3>🛰️ CUSTOMIZE YOUR POV</h3><div class="uitleg">Everything you see inside your robot helmet. Changes work right away.</div>
        <div class="kop">🎯 TARGET MARKERS</div>
        <div class="rij">${[['vierkant', '⬜ LOCK SQUARES'], ['lens', '⭕ HOLO LENS'], ['uit', '🚫 OFF']].map(([id, t]) => knop(`data-doel="${id}"`, t, P.doel === id)).join('')}</div>
        <div class="kop">🎨 HUD COLOR</div>
        <div class="rij">${Object.entries(POV_KLEUREN).map(([k, t]) => knop(`data-kleur="${k}"`, t, P.kleur === k)).join('')}</div>
        <div class="kop">🎚️ SLIDERS</div>
        ${POV_SCHUIF.map(([id, ic, t, min, max, eenheid]) => `<div class="schuif"><span>${ic} ${t}</span><input type="range" min="${min}" max="${max}" step="1" value="${P[id]}" data-schuif="${id}"><b data-waarde="${id}">${P[id]}${eenheid}</b></div>`).join('')}
        <div class="kop">👁️ SHOW / HIDE</div>
        <div class="raster">${POV_AANUIT.map(([id, ic, t]) => knop(`data-aanuit="${id}"`, `${ic} ${t}: ${P[id] ? 'ON' : 'OFF'}`, P[id])).join('')}</div>
        <div class="onder"><button data-reset="1">↺ RESET</button><button data-dicht="1" class="aan">✔ DONE</button></div>
    </div>`;
    povVak.querySelectorAll('[data-doel]').forEach(b => b.addEventListener('click', () => { P.doel = b.dataset.doel; povKlaar(); }));
    povVak.querySelectorAll('[data-kleur]').forEach(b => b.addEventListener('click', () => { P.kleur = b.dataset.kleur; povKlaar(); }));
    povVak.querySelectorAll('[data-aanuit]').forEach(b => b.addEventListener('click', () => { P[b.dataset.aanuit] = !P[b.dataset.aanuit]; povKlaar(); }));
    povVak.querySelectorAll('[data-schuif]').forEach(inp => inp.addEventListener('input', () => {
        const id = inp.dataset.schuif, def = POV_SCHUIF.find(s => s[0] === id);
        P[id] = Number(inp.value); povVak.querySelector(`[data-waarde="${id}"]`).textContent = P[id] + def[5];
        bewaarPov(); pasPovToe();
    }));
    povVak.querySelector('[data-reset]').addEventListener('click', () => { Object.assign(P, POV_STANDAARD); povKlaar(); });
    povVak.querySelector('[data-dicht]').addEventListener('click', sluitPov);
}
function povKlaar() { bewaarPov(); pasPovToe(); tekenPov(); if (typeof geluid === 'function') geluid('raak'); }
function openPov() { tekenPov(); povVak.classList.remove('verborgen'); if (document.pointerLockElement) document.exitPointerLock(); }
// ⚙️ de knop in SETTINGS
(() => {
    const inst = document.querySelector('#tab-settings .instellingen'); if (!inst) return;
    const rij = document.createElement('div'); rij.className = 'instRij';
    rij.innerHTML = '<b>🛰️ POV / HUD</b><button class="menuKnop" id="povKnop">🛰️ CUSTOMIZE POV</button>';
    inst.appendChild(rij);
    rij.querySelector('#povKnop').addEventListener('click', e => { e.stopPropagation(); openPov(); });
})();
pasPovToe();
