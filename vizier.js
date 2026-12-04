'use strict';
// =====================================================================
// 🎯 VIZIER PER WAPEN: elk wapen heeft zijn eigen crosshair, in zijn eigen kleur.
// Het vizier krijgt een label (data-wapen="sniper") en de stijl hieronder zegt hoe het er dan uitziet.
//   --open  = hoe ver de streepjes van het midden staan
//   --ring  = hoe groot de cirkel is (0 = geen cirkel)
// =====================================================================
const VIZIER_STIJL = {
    kanon:       { open: 7,  ring: 0 },
    sniper:      { open: 12, ring: 46 },   // lange dunne lijnen + een cirkel (precies mikken)
    shotgun:     { open: 26, ring: 64 },   // grote cirkel = zo ver gaan de hagelkorrels uit elkaar
    minigun:     { open: 10, ring: 30 },
    vlam:        { open: 0,  ring: 56 },   // geen streepjes, een stippelcirkel (vlammen gaan breed)
    raketwerper: { open: 14, ring: 34 },
    rail:        { open: 8,  ring: 26 },
    boem:        { open: 0,  ring: 38 },
    grav:        { open: 0,  ring: 42 },
    zwaard:      { open: 0,  ring: 18 }    // dichtbij hakken: alleen een klein cirkeltje
};
const vizierEl = document.getElementById('vizier');
let vizierWapen = '';
function updateVizier() {
    if (!vizierEl || typeof actiefWapen === 'undefined' || actiefWapen === vizierWapen) return;
    vizierWapen = actiefWapen;
    const s = VIZIER_STIJL[actiefWapen] || VIZIER_STIJL.kanon;
    vizierEl.dataset.wapen = actiefWapen;
    vizierEl.style.setProperty('--open', `${s.open}px`);
    vizierEl.style.setProperty('--ring', `${s.ring}px`);
    vizierEl.style.setProperty('--kleur', WAPENS[actiefWapen] ? WAPENS[actiefWapen].kleur : '#22d3ee');
}
setInterval(updateVizier, 100);
// meteen wisselen als je een wapen kiest ("inpakken": eerst het oude kiesWapen, dan het vizier)
if (typeof kiesWapen === 'function') { const oud = kiesWapen; kiesWapen = function (id) { oud(id); updateVizier(); }; }

const vizierCss = document.createElement('style');
vizierCss.textContent = `
    #vizier i { background: var(--kleur, var(--cyaan)); box-shadow: 0 0 6px var(--kleur, var(--cyaan)); transition: top 0.15s, left 0.15s; }
    #vizier .punt { background: #fff; }
    #vizier::before, #vizier::after { content: ''; position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); border-radius: 50%; pointer-events: none; }
    #vizier::before { width: var(--ring, 0px); height: var(--ring, 0px); border: 2px solid var(--kleur, var(--cyaan)); box-shadow: 0 0 6px var(--kleur, var(--cyaan)); opacity: 0.85; }
    #vizier:not([data-wapen])::before, #vizier[data-wapen="kanon"]::before { display: none; }
    /* 🎯 sniper: dunne, lange lijnen */
    #vizier[data-wapen="sniper"] .b, #vizier[data-wapen="sniper"] .o { width: 1px; height: 16px; }
    #vizier[data-wapen="sniper"] .b { top: calc(-16px - var(--open)); }
    #vizier[data-wapen="sniper"] .l, #vizier[data-wapen="sniper"] .r { height: 1px; width: 16px; }
    #vizier[data-wapen="sniper"] .l { left: calc(-16px - var(--open)); }
    #vizier[data-wapen="sniper"]::before { border-width: 1px; }
    /* 💥 shotgun: korte streepjes op een grote cirkel */
    #vizier[data-wapen="shotgun"] .b, #vizier[data-wapen="shotgun"] .o { height: 6px; } #vizier[data-wapen="shotgun"] .b { top: calc(-6px - var(--open)); }
    #vizier[data-wapen="shotgun"] .l, #vizier[data-wapen="shotgun"] .r { width: 6px; } #vizier[data-wapen="shotgun"] .l { left: calc(-6px - var(--open)); }
    #vizier[data-wapen="shotgun"]::before { border-style: dashed; }
    /* 🌀 minigun: een gestreepte cirkel die draait */
    #vizier[data-wapen="minigun"]::before { border-style: dashed; animation: vizierDraai 0.8s linear infinite; }
    /* 🔥 vlammenwerper: een stippelcirkel, geen streepjes */
    #vizier[data-wapen="vlam"] .b, #vizier[data-wapen="vlam"] .o, #vizier[data-wapen="vlam"] .l, #vizier[data-wapen="vlam"] .r { display: none; }
    #vizier[data-wapen="vlam"]::before { border-style: dotted; border-width: 3px; }
    /* 🚀 raketwerper: een vierkant */
    #vizier[data-wapen="raketwerper"]::before { border-radius: 4px; }
    /* ⚡ railgun: een diamant (het hele vizier een kwartslag gedraaid) */
    #vizier[data-wapen="rail"] { transform: rotate(45deg); } #vizier[data-wapen="rail"]::before { border-radius: 3px; }
    /* 🪃 boomerang: een draaiende ring met een gat (zo ziet hij eruit als een zaag) */
    #vizier[data-wapen="boem"] .b, #vizier[data-wapen="boem"] .o, #vizier[data-wapen="boem"] .l, #vizier[data-wapen="boem"] .r { display: none; }
    #vizier[data-wapen="boem"]::before { border-width: 3px; border-color: var(--kleur) transparent #f472b6 transparent; animation: vizierDraai 0.6s linear infinite; }
    /* 🧲 zwaartekracht: twee ringen */
    #vizier[data-wapen="grav"] .b, #vizier[data-wapen="grav"] .o, #vizier[data-wapen="grav"] .l, #vizier[data-wapen="grav"] .r { display: none; }
    #vizier[data-wapen="grav"]::after { width: 18px; height: 18px; border: 2px solid var(--kleur); opacity: 0.7; animation: vizierPuls 1s ease-in-out infinite; }
    /* ⚔️ laserzwaard: een klein cirkeltje en een dikkere stip */
    #vizier[data-wapen="zwaard"] .b, #vizier[data-wapen="zwaard"] .o, #vizier[data-wapen="zwaard"] .l, #vizier[data-wapen="zwaard"] .r { display: none; }
    #vizier[data-wapen="zwaard"] .punt { width: 5px; height: 5px; left: -2.5px; top: -2.5px; }
    @keyframes vizierDraai { to { transform: translate(-50%, -50%) rotate(360deg); } }
    @keyframes vizierPuls { 50% { width: 30px; height: 30px; opacity: 0.3; } }`;
document.head.appendChild(vizierCss);
