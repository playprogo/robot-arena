'use strict';
// =====================================================================
// 🏆 TROFEEËNPAD (dit bestand staat in ELK spel van M&M Studios, net als mmlive.js)
//   Win je iets? Dan krijg je trofeeën. Om de 5 trofeeën krijg je een beloning (20 stappen, tot 100 🏆).
//   Daarna: elke 10 trofeeën nog een bonus. Elk spel bepaalt zelf zijn beloningen:
//     window.MM_TROFEE_PAD   = [ { icoon, tekst, geef() }, ... ]   (20 stuks: bij 5, 10, 15 ... 100)
//     window.MM_TROFEE_BONUS = { icoon, tekst, geef() }            (na 100: elke 10 trofeeën)
//     window.MM_TROFEE_MAG   = () => true/false                     (bijv. niet tijdens gekochte admin-tijd)
//   Een spel geeft trofeeën met:  mmTrofee(3, 'match won')
// =====================================================================
(() => {
    const SPEL = (document.currentScript && document.currentScript.dataset.game) || 'ra';
    const PLEK = (document.currentScript && document.currentScript.dataset.plek) || 'right:10px;top:10px';
    const SLEUTEL = 'mm_trofeeen_' + SPEL, STAP = 5, STAPPEN = 20, BONUS_STAP = 10;
    let st = { n: 0, beloond: 0, bonus: 0 };
    try { st = Object.assign(st, JSON.parse(localStorage.getItem(SLEUTEL) || '{}')); } catch (e) { /* */ }
    const bewaar = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(st)); } catch (e) { /* */ } };
    const pad = () => Array.isArray(window.MM_TROFEE_PAD) ? window.MM_TROFEE_PAD : [];

    /** 🏆 trofeeën erbij (en meteen de beloningen die je nu gehaald hebt) */
    window.mmTrofee = function (aantal, waarom) {
        if (!(aantal > 0)) return;
        if (typeof window.MM_TROFEE_MAG === 'function' && !window.MM_TROFEE_MAG()) return;
        st.n += aantal;
        toast(`🏆 +${aantal} ${waarom ? '• ' + waarom : ''}`);
        while (st.beloond < STAPPEN && st.n >= (st.beloond + 1) * STAP && pad()[st.beloond]) {
            const b = pad()[st.beloond]; st.beloond++;
            try { b.geef(); } catch (e) { /* */ }
            groot(`🏆 ${st.beloond * STAP} TROPHIES!`, `${b.icoon} ${b.tekst}`);
        }
        const extra = Math.floor(Math.max(0, st.n - STAPPEN * STAP) / BONUS_STAP);
        while (st.beloond >= STAPPEN && st.bonus < extra && window.MM_TROFEE_BONUS) {
            st.bonus++;
            try { window.MM_TROFEE_BONUS.geef(); } catch (e) { /* */ }
            groot(`🏆 ${STAPPEN * STAP + st.bonus * BONUS_STAP} TROPHIES!`, `${window.MM_TROFEE_BONUS.icoon} ${window.MM_TROFEE_BONUS.tekst}`);
        }
        bewaar(); tekenKnop(); if (!vak.hidden) tekenPad();
    };
    window.mmTrofeeStand = () => ({ ...st });

    // ---------- 🎨 het knopje en het pad ----------
    const knop = document.createElement('button'); knop.id = 'mmTrofeeKnop';
    const vak = document.createElement('div'); vak.id = 'mmTrofeeVak'; vak.hidden = true;
    function tekenKnop() { knop.textContent = `🏆 ${st.n}`; knop.title = 'Trophy Path'; }
    function tekenPad() {
        vak.innerHTML = '';
        const kop = document.createElement('div'); kop.className = 'mmtKop'; kop.textContent = `🏆 TROPHY PATH • ${st.n} trophies`;
        const volgende = st.beloond < STAPPEN ? (st.beloond + 1) * STAP : STAPPEN * STAP + (st.bonus + 1) * BONUS_STAP;
        const vorige = st.beloond < STAPPEN ? st.beloond * STAP : STAPPEN * STAP + st.bonus * BONUS_STAP;
        const sub = document.createElement('div'); sub.className = 'mmtSub'; sub.textContent = `Win to earn trophies! Next reward at ${volgende} 🏆`;
        const balk = document.createElement('div'); balk.className = 'mmtBalk'; const vul = document.createElement('i'); vul.style.width = Math.min(100, (st.n - vorige) / (volgende - vorige) * 100) + '%'; balk.appendChild(vul);
        const lijst = document.createElement('div'); lijst.className = 'mmtPad';
        pad().slice(0, STAPPEN).forEach((b, i) => {
            const nodig = (i + 1) * STAP, klaar = i < st.beloond, nu = i === st.beloond;
            const r = document.createElement('div'); r.className = 'mmtStap' + (klaar ? ' klaar' : '') + (nu ? ' nu' : '') + ((i + 1) % 5 === 0 ? ' groot' : '');
            const n = document.createElement('b'); n.textContent = `${nodig} 🏆`;
            const t = document.createElement('span'); t.textContent = `${b.icoon} ${b.tekst}`;
            const s = document.createElement('em'); s.textContent = klaar ? '✅' : nu ? '⬅ NEXT' : '🔒';
            r.append(n, t, s); lijst.appendChild(r);
        });
        if (window.MM_TROFEE_BONUS) { const r = document.createElement('div'); r.className = 'mmtStap'; r.textContent = `♾️ After ${STAPPEN * STAP}: every ${BONUS_STAP} 🏆 → ${window.MM_TROFEE_BONUS.icoon} ${window.MM_TROFEE_BONUS.tekst}`; lijst.appendChild(r); }
        const dicht = document.createElement('button'); dicht.className = 'mmtDicht'; dicht.textContent = '✕ CLOSE'; dicht.addEventListener('click', () => { vak.hidden = true; });
        vak.append(kop, sub, balk, lijst, dicht);
        const nuEl = lijst.querySelector('.nu'); if (nuEl) setTimeout(() => nuEl.scrollIntoView({ block: 'center' }), 0);
    }
    function toast(t) { const m = document.createElement('div'); m.className = 'mmtToast'; m.textContent = t; document.body.appendChild(m); setTimeout(() => m.remove(), 1800); }
    function groot(a, b) {
        const m = document.createElement('div'); m.className = 'mmtGroot';
        const h = document.createElement('b'); h.textContent = a; const s = document.createElement('span'); s.textContent = b;
        m.append(h, s); document.body.appendChild(m); setTimeout(() => m.remove(), 3800);
    }
    knop.addEventListener('click', e => { e.stopPropagation(); vak.hidden = !vak.hidden; if (!vak.hidden) tekenPad(); });
    vak.addEventListener('mousedown', e => e.stopPropagation()); vak.addEventListener('click', e => e.stopPropagation());
    const css = document.createElement('style');
    css.textContent = `#mmTrofeeKnop{position:fixed;${PLEK};z-index:9980;padding:6px 10px;border-radius:12px;border:2px solid #facc15;background:rgba(30,22,4,.9);color:#fde047;font:800 13px sans-serif;cursor:pointer;box-shadow:0 0 10px rgba(250,204,21,.35)}
        #mmTrofeeVak{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9996;width:min(480px,calc(100vw - 24px));max-height:85vh;overflow:auto;box-sizing:border-box;padding:16px;border-radius:16px;background:rgba(15,12,4,.97);border:2px solid #facc15;color:#fef9c3;font-family:sans-serif;box-shadow:0 0 40px rgba(250,204,21,.35)}
        #mmTrofeeVak[hidden]{display:none} .mmtKop{font:900 18px sans-serif;color:#fde047} .mmtSub{font-size:12px;color:#e7e5e4;margin:4px 0 8px}
        .mmtBalk{height:10px;border-radius:5px;background:#292524;overflow:hidden;margin-bottom:10px} .mmtBalk i{display:block;height:100%;background:linear-gradient(90deg,#facc15,#f97316)}
        .mmtPad{display:grid;gap:5px} .mmtStap{display:grid;grid-template-columns:62px 1fr auto;gap:8px;align-items:center;padding:7px 10px;border-radius:10px;background:#1c1917;border:1px solid #44403c;font-size:13px}
        .mmtStap.groot{border-color:#a16207} .mmtStap.klaar{opacity:.55} .mmtStap.nu{border:2px solid #facc15;box-shadow:0 0 12px rgba(250,204,21,.4)} .mmtStap b{color:#fde047} .mmtStap em{font-style:normal;font-size:11px;color:#fde047}
        .mmtDicht{width:100%;margin-top:12px;padding:9px;border:0;border-radius:10px;font-weight:800;cursor:pointer;background:#44403c;color:#fff}
        .mmtToast{position:fixed;${PLEK};margin-top:40px;z-index:9981;padding:4px 10px;border-radius:8px;background:rgba(30,22,4,.9);color:#fde047;font:800 12px sans-serif;pointer-events:none;animation:mmtOp 1.8s ease-out forwards}
        @keyframes mmtOp{to{transform:translateY(-14px);opacity:0}}
        .mmtGroot{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:9999;display:grid;gap:4px;text-align:center;padding:14px 22px;border-radius:16px;background:linear-gradient(135deg,#422006,#1c1917);border:3px solid #facc15;color:#fef9c3;font-family:sans-serif;box-shadow:0 0 40px rgba(250,204,21,.5);pointer-events:none}
        .mmtGroot b{font-size:22px;color:#fde047} .mmtGroot span{font-size:15px}`;
    document.head.appendChild(css);
    tekenKnop();
    const plaats = () => document.body.append(knop, vak);
    if (document.body) plaats(); else addEventListener('DOMContentLoaded', plaats);
})();
