'use strict';
// =====================================================================
// 🎁 WEKELIJKSE GRATIS KIST (dit bestand staat in ELK spel van M&M Studios, net als trofeepad.js)
//   Elke week (vanaf maandag) mag je 1 gratis kist openen. Elk spel bepaalt zelf wat erin zit:
//     window.MM_KIST = { tekst: () => '500 bolts', geef() { ... } }
// =====================================================================
(() => {
    const SPEL = (document.currentScript && document.currentScript.dataset.game) || 'ra';
    const PLEK = (document.currentScript && document.currentScript.dataset.plek) || 'right:140px;bottom:10px';
    const SLEUTEL = 'mm_weekkist_' + SPEL;
    const weekNr = () => Math.floor((Date.now() / 86400000 + 3) / 7);   // (dagen sinds 1970, +3 zodat een week op maandag begint)
    const lees = () => { try { return Number(localStorage.getItem(SLEUTEL)) || 0; } catch (e) { return 0; } };
    const zet = n => { try { localStorage.setItem(SLEUTEL, String(n)); } catch (e) { /* */ } };
    const knop = document.createElement('button'); knop.id = 'mmKistKnop';
    function teken() {
        const klaar = lees() !== weekNr();
        knop.classList.toggle('klaar', klaar);
        if (klaar) { knop.textContent = '🎁 FREE CHEST!'; knop.title = 'Your free chest of this week'; return; }
        const volgende = (weekNr() + 1) * 7 - 3, over = volgende * 86400000 - Date.now(), d = Math.floor(over / 86400000), u = Math.floor(over / 3600000) % 24;
        knop.textContent = `🎁 ${d}d ${u}h`; knop.title = 'Next free chest on Monday';
    }
    knop.addEventListener('click', e => {
        e.stopPropagation();
        if (lees() === weekNr() || !window.MM_KIST) { teken(); return; }
        zet(weekNr());
        let tekst = '';
        try { window.MM_KIST.geef(); tekst = typeof window.MM_KIST.tekst === 'function' ? window.MM_KIST.tekst() : window.MM_KIST.tekst; } catch (er) { /* */ }   // (eerst geven, dan zeggen wat het was)
        const m = document.createElement('div'); m.className = 'mmKistOpen';
        const a = document.createElement('div'); a.className = 'kist'; a.textContent = '🎁';
        const b = document.createElement('b'); b.textContent = 'WEEKLY CHEST!';
        const c = document.createElement('span'); c.textContent = tekst || 'A surprise!';
        m.append(a, b, c); document.body.appendChild(m); setTimeout(() => m.remove(), 3500);
        teken();
    });
    const css = document.createElement('style');
    css.textContent = `#mmKistKnop{position:fixed;${PLEK};z-index:9980;padding:6px 10px;border-radius:12px;border:2px solid #64748b;background:rgba(15,23,42,.9);color:#cbd5e1;font:800 13px sans-serif;cursor:pointer}
        #mmKistKnop.klaar{border-color:#4ade80;color:#bbf7d0;box-shadow:0 0 14px rgba(74,222,128,.55);animation:mmKistPuls 1.4s ease-in-out infinite}
        @keyframes mmKistPuls{50%{transform:scale(1.07)}}
        .mmKistOpen{position:fixed;left:50%;top:26%;transform:translateX(-50%);z-index:9999;display:grid;gap:6px;justify-items:center;padding:16px 26px;border-radius:16px;background:linear-gradient(135deg,#052e16,#0f172a);border:3px solid #4ade80;color:#dcfce7;font-family:sans-serif;box-shadow:0 0 40px rgba(74,222,128,.5);pointer-events:none}
        .mmKistOpen .kist{font-size:46px;animation:mmKistOpen .6s ease-out} .mmKistOpen b{font-size:22px;color:#4ade80} .mmKistOpen span{font-size:15px}
        @keyframes mmKistOpen{0%{transform:scale(.3) rotate(-20deg)}70%{transform:scale(1.25) rotate(8deg)}100%{transform:scale(1)}}`;
    document.head.appendChild(css);
    teken(); setInterval(teken, 60000);
    const plaats = () => document.body.appendChild(knop);
    if (document.body) plaats(); else addEventListener('DOMContentLoaded', plaats);
})();
