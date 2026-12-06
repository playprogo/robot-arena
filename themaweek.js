'use strict';
// =====================================================================
// 🎨 THEMA-WEKEN (in ALLE spellen van M&M Studios tegelijk, dit bestand staat in elk spel)
//   Elke week een ander thema: ❄️ SNOW • 🌈 NEON • ✨ GOLD • 📺 RETRO (en dan weer opnieuw).
//   Iedereen heeft dezelfde week, want we rekenen het uit met de datum (geen internet nodig).
//   Bekijken hoe een ander thema eruitziet? Typ in de console: localStorage.mm_themaweek = 'neon' (en 'auto' = normaal)
// =====================================================================
(() => {
    const plek = (document.currentScript && document.currentScript.dataset.plek) || 'right:10px;top:64px';   // (elk spel kiest zelf waar het label staat)
    const THEMAS = {
        sneeuw: { naam: '❄️ SNOW WEEK', kleur: '#bae6fd', deeltje: '❄', filter: 'saturate(0.85) brightness(1.05) hue-rotate(-8deg)' },
        neon:   { naam: '🌈 NEON WEEK', kleur: '#f472b6', deeltje: '', filter: 'saturate(1.8) contrast(1.12)' },
        goud:   { naam: '✨ GOLD WEEK', kleur: '#facc15', deeltje: '✦', filter: 'sepia(0.35) saturate(1.5) hue-rotate(-12deg)' },
        retro:  { naam: '📺 RETRO WEEK', kleur: '#4ade80', deeltje: '', filter: 'contrast(1.25) saturate(0.7)' }
    };
    const VOLGORDE = ['sneeuw', 'neon', 'goud', 'retro'];
    /** welke week is het? (dagen sinds 1970, +3 zodat een week op maandag begint) */
    const weekNr = Math.floor((Date.now() / 86400000 + 3) / 7);
    let id = VOLGORDE[weekNr % VOLGORDE.length];
    try { const p = localStorage.getItem('mm_themaweek'); if (THEMAS[p]) id = p; if (p === 'uit') id = null; } catch (e) { /* */ }
    if (!id) return;
    const t = THEMAS[id];
    window.MM_THEMAWEEK = id;   // (zodat een spel zelf ook iets met het thema kan doen)

    const st = document.createElement('style');
    st.textContent = `
        #mmThema { position: fixed; inset: 0; pointer-events: none; z-index: 8000; overflow: hidden; }
        #mmThema i { position: absolute; top: -20px; color: ${t.kleur}; text-shadow: 0 0 6px ${t.kleur}; animation: mmVal linear infinite; font-style: normal; }
        @keyframes mmVal { to { transform: translateY(110vh) rotate(360deg); } }
        #mmThema.neon { box-shadow: inset 0 0 40px #f472b6, inset 0 0 90px #22d3ee55; animation: mmNeon 4s linear infinite; }
        @keyframes mmNeon { 50% { box-shadow: inset 0 0 40px #22d3ee, inset 0 0 90px #a3e63555; } }
        #mmThema.retro { background: repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 4px); box-shadow: inset 0 0 120px rgba(0,0,0,0.6); }
        #mmThemaLabel { position: fixed; ${plek}; z-index: 8001; font: bold 11px monospace; letter-spacing: 1px; color: ${t.kleur}; background: rgba(2,6,23,.75);
            border: 1px solid ${t.kleur}; border-radius: 8px; padding: 3px 8px; cursor: pointer; }`;
    document.head.appendChild(st);

    const laag = document.createElement('div'); laag.id = 'mmThema'; laag.className = id;
    if (t.deeltje) for (let i = 0; i < 28; i++) {   // vallende sneeuwvlokken of glitters
        const d = document.createElement('i'); d.textContent = t.deeltje;
        d.style.left = Math.random() * 100 + 'vw'; d.style.fontSize = (8 + Math.random() * 14) + 'px';
        d.style.animationDuration = (6 + Math.random() * 8) + 's'; d.style.animationDelay = (-Math.random() * 14) + 's'; d.style.opacity = 0.5 + Math.random() * 0.5;
        laag.appendChild(d);
    }
    const label = document.createElement('div'); label.id = 'mmThemaLabel'; label.textContent = t.naam; label.title = 'Theme week in every M&M Studios game! (click to hide)';
    label.addEventListener('click', e => { e.stopPropagation(); label.remove(); });
    const zet = () => {
        document.body.append(laag, label);
        // het grote speelveld (een canvas) krijgt de kleuren van het thema
        document.querySelectorAll('canvas').forEach(c => { if (c.clientWidth * c.clientHeight > innerWidth * innerHeight * 0.4) c.style.filter = t.filter; });
    };
    if (document.body) zet(); else addEventListener('DOMContentLoaded', zet);
    setTimeout(() => document.querySelectorAll('canvas').forEach(c => { if (c.clientWidth * c.clientHeight > innerWidth * innerHeight * 0.4) c.style.filter = t.filter; }), 3000);   // (canvassen die later komen)
})();
