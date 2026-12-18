// =====================================================================
// 📓 M&M EIGEN: jouw eigen NOTITIES en NAMEN voor je eigen spullen, in elke M&M game.
//   🔒 Alles wat je hier typt blijft ALLEEN op deze computer (localStorage 'mm_eigen_<game>').
//      Het gaat NIET mee in de cloud-save, en vrienden of andere spelers zien het nooit.
//   📓 knopje → notitieboek (meerdere pagina's) + tab 🏷️ NAMES (alles wat je een naam kunt geven).
//   Voor de game zelf (de "API"):
//     MMEigen.registreer(id, { label, standaard, klaar })   → komt in de NAMES-lijst; klaar(naam) als je hem verandert
//     MMEigen.naam(id, standaard)                           → de naam die jij gaf (of de standaard)
//     MMEigen.vraag(id, label, standaard, klaar)            → klein venstertje: "typ een naam"
//     MMEigen.tekst(id) / MMEigen.vraagTekst(id, label, klaar) → langere tekst, bijv. voor een bordje
//   Gedeeld bestand: identieke kopie in elke game (pas mm-cards/js/mmeigen.js aan en kopieer hem).
//   Op de script-tag: data-game="mc" (welk kastje) en data-plek="left:10px;bottom:10px" (waar het knopje staat).
//   Laad hem VROEG (in <head>), dan kan hij je toetsen afvangen voordat de game ze krijgt (typen = niet lopen/schieten).
// =====================================================================
(() => {
    if (window.MMEigen) return;
    const me = document.currentScript;
    const GAME = (me && me.dataset.game) || location.hostname.split('.')[0] || 'game';
    const PLEK = (me && me.dataset.plek) || 'left:10px;bottom:10px';
    const SLEUTEL = 'mm_eigen_' + GAME;
    const MAX_NAAM = 24, MAX_TITEL = 30, MAX_PAGINA = 4000, MAX_PAGINAS = 30, MAX_TEKST = 140;

    // 💾 het kastje: { namen: { id: 'naam' }, teksten: { id: 'tekst' }, paginas: [ { titel, tekst } ] }
    let data;
    try { data = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch (e) { data = {}; }
    data.namen = data.namen || {}; data.teksten = data.teksten || {}; data.paginas = data.paginas || [];
    const bewaar = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(data)); } catch (e) {} };
    const schoon = (t, max) => String(t || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
    const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const dingen = new Map();   // alles wat de game laat benoemen: id → { label, standaard, klaar }

    // ⌨️ typ je in een vakje van ons? Dan krijgt de game die toets NIET (anders loop je weg terwijl je typt)
    const vanOns = e => e.target && e.target.closest && e.target.closest('#mmEigenVak, #mmEigenPop');
    ['keydown', 'keyup', 'keypress'].forEach(t => addEventListener(t, e => {
        if (!vanOns(e)) return;
        if (e.type === 'keydown' && e.key === 'Escape') { sluit(); sluitPop(); }
        e.stopImmediatePropagation();
    }, true));

    let knop, vak, pop, tab = 'notes', paginaNr = 0;
    function stijl() {
        const st = document.createElement('style');
        st.textContent = `
        #mmNotitieKnop { position: fixed; ${PLEK}; z-index: 2147483000; width: 44px; height: 44px; min-width: 0; padding: 0; border-radius: 50%; border: 2px solid #fbbf24;
            background: rgba(15,23,42,.92); color: #fff; font: 700 20px system-ui; cursor: pointer; box-shadow: 0 0 12px #f59e0b66; touch-action: manipulation; }
        #mmNotitieKnop:hover { transform: scale(1.08); }
        #mmEigenVak, #mmEigenPop { position: fixed; inset: 0; z-index: 2147483200; display: none; align-items: center; justify-content: center; background: rgba(2,6,23,.75); font: 15px system-ui; color: #e2e8f0; }
        #mmEigenVak.open, #mmEigenPop.open { display: flex; }
        .mmeDoos { width: min(760px, 94vw); height: min(560px, 86vh); display: flex; flex-direction: column; background: #0f172a; border: 2px solid #fbbf24; border-radius: 18px; box-shadow: 0 0 40px #000c; overflow: hidden; }
        .mmeKop { display: flex; align-items: center; gap: 8px; padding: 12px 14px; background: #1e293b; }
        .mmeKop b { flex: 1; font: 800 16px system-ui; letter-spacing: 2px; color: #fde68a; }
        .mmeKop button, .mmeKnop { background: #334155; color: #fff; border: 0; border-radius: 10px; padding: 8px 12px; font: 700 14px system-ui; cursor: pointer; }
        .mmeKop button.aan { background: #f59e0b; color: #1c1917; }
        .mmeLijf { flex: 1; display: flex; min-height: 0; }
        .mmePaginas { width: 190px; border-right: 1px solid #334155; overflow: auto; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
        .mmePaginas button { text-align: left; background: #1e293b; color: #e2e8f0; border: 1px solid #334155; border-radius: 8px; padding: 8px; cursor: pointer; font: 600 13px system-ui; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .mmePaginas button.aan { border-color: #fbbf24; background: #422006; }
        .mmePagina { flex: 1; display: flex; flex-direction: column; padding: 10px; gap: 8px; min-width: 0; }
        #mmEigenVak input, #mmEigenVak textarea, #mmEigenPop input, #mmEigenPop textarea { background: #020617; color: #f8fafc; border: 1px solid #475569; border-radius: 10px; padding: 9px 11px; font: 15px system-ui; outline: none; }
        #mmEigenVak input:focus, #mmEigenVak textarea:focus, #mmEigenPop input:focus, #mmEigenPop textarea:focus { border-color: #fbbf24; }
        .mmePagina textarea { flex: 1; resize: none; line-height: 1.5; }
        .mmeNamen { flex: 1; overflow: auto; padding: 12px; display: grid; gap: 8px; align-content: start; }
        .mmeRij { display: grid; grid-template-columns: 1fr 1.2fr auto; gap: 8px; align-items: center; }
        .mmeVoet { padding: 8px 14px; font: 12px system-ui; color: #94a3b8; border-top: 1px solid #1e293b; }
        .mmeLeeg { color: #94a3b8; padding: 20px; text-align: center; }
        .mmePopDoos { width: min(420px, 92vw); background: #0f172a; border: 2px solid #fbbf24; border-radius: 16px; padding: 16px; display: grid; gap: 10px; box-shadow: 0 0 40px #000c; }
        .mmePopDoos b { color: #fde68a; font: 800 15px system-ui; letter-spacing: 1px; }
        .mmePopDoos textarea { height: 90px; resize: none; }
        .mmePopDoos div { display: flex; gap: 8px; justify-content: flex-end; }
        .mmePopDoos .ok { background: #f59e0b; color: #1c1917; }
        @media (max-width: 600px) { .mmePaginas { width: 120px; } .mmeRij { grid-template-columns: 1fr; } }
        `;
        document.head.appendChild(st);
    }

    function bouw() {
        stijl();
        knop = document.createElement('button'); knop.id = 'mmNotitieKnop'; knop.type = 'button'; knop.textContent = '📓'; knop.title = 'My notes & names (only on this computer)';
        knop.onclick = e => { e.stopPropagation(); open(); };
        vak = document.createElement('div'); vak.id = 'mmEigenVak';
        pop = document.createElement('div'); pop.id = 'mmEigenPop';
        // klikken in onze vensters gaat niet door naar de game (geen schieten, geen muis-vastzetten)
        [vak, pop].forEach(v => ['pointerdown', 'mousedown', 'click', 'wheel', 'contextmenu', 'touchstart'].forEach(t => v.addEventListener(t, e => e.stopPropagation())));
        vak.addEventListener('click', e => { if (e.target === vak) sluit(); });
        document.body.append(knop, vak, pop);
    }

    function teken() {
        const heeftNamen = dingen.size > 0;
        if (!heeftNamen) tab = 'notes';
        let lijf;
        if (tab === 'notes') {
            if (!data.paginas.length) data.paginas.push({ titel: 'My notes', tekst: '' });
            paginaNr = Math.min(paginaNr, data.paginas.length - 1);
            const p = data.paginas[paginaNr];
            lijf = `<div class="mmePaginas">${data.paginas.map((q, i) => `<button type="button" data-pagina="${i}" class="${i === paginaNr ? 'aan' : ''}">${esc(q.titel || 'Page ' + (i + 1))}</button>`).join('')}
                ${data.paginas.length < MAX_PAGINAS ? '<button type="button" data-nieuw="1">➕ New page</button>' : ''}</div>
                <div class="mmePagina"><div style="display:flex;gap:8px"><input id="mmeTitel" style="flex:1" maxlength="${MAX_TITEL}" placeholder="Page title" value="${esc(p.titel)}">
                <button type="button" class="mmeKnop" data-weg="1" title="Delete this page">🗑️</button></div>
                <textarea id="mmeTekst" maxlength="${MAX_PAGINA}" placeholder="Type anything: plans, build ideas, codes for your own levels, a to-do list...">${esc(p.tekst)}</textarea></div>`;
        } else {
            lijf = `<div class="mmeNamen">${[...dingen].map(([id, d]) => `<div class="mmeRij"><span>${esc(d.label)}</span>
                <input data-naam="${esc(id)}" maxlength="${MAX_NAAM}" placeholder="${esc(d.standaard)}" value="${esc(data.namen[id] || '')}">
                <button type="button" class="mmeKnop" data-reset="${esc(id)}" title="Back to the normal name">↺</button></div>`).join('')}</div>`;
        }
        vak.innerHTML = `<div class="mmeDoos"><div class="mmeKop"><b>📓 MY NOTEBOOK</b>
            <button type="button" data-tab="notes" class="${tab === 'notes' ? 'aan' : ''}">📓 Notes</button>
            ${heeftNamen ? `<button type="button" data-tab="names" class="${tab === 'names' ? 'aan' : ''}">🏷️ Names</button>` : ''}
            <button type="button" data-dicht="1">✕</button></div>
            <div class="mmeLijf">${lijf}</div>
            <div class="mmeVoet">🔒 Only saved on THIS computer. It never goes online, so nobody else can see it.</div></div>`;
        vak.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; teken(); });
        vak.querySelector('[data-dicht]').onclick = sluit;
        vak.querySelectorAll('[data-pagina]').forEach(b => b.onclick = () => { paginaNr = +b.dataset.pagina; teken(); });
        const nieuw = vak.querySelector('[data-nieuw]'); if (nieuw) nieuw.onclick = () => { data.paginas.push({ titel: 'Page ' + (data.paginas.length + 1), tekst: '' }); paginaNr = data.paginas.length - 1; bewaar(); teken(); vak.querySelector('#mmeTekst').focus(); };
        const weg = vak.querySelector('[data-weg]'); if (weg) weg.onclick = () => { if (!confirm('Delete this page?')) return; data.paginas.splice(paginaNr, 1); paginaNr = Math.max(0, paginaNr - 1); bewaar(); teken(); };
        const titel = vak.querySelector('#mmeTitel'), tekst = vak.querySelector('#mmeTekst');
        if (titel) titel.oninput = () => { data.paginas[paginaNr].titel = schoon(titel.value, MAX_TITEL); bewaar(); const b = vak.querySelector(`[data-pagina="${paginaNr}"]`); if (b) b.textContent = data.paginas[paginaNr].titel || 'Page ' + (paginaNr + 1); };
        if (tekst) tekst.oninput = () => { data.paginas[paginaNr].tekst = String(tekst.value).slice(0, MAX_PAGINA); bewaar(); };
        vak.querySelectorAll('[data-naam]').forEach(i => i.onchange = i.onblur = () => zetNaam(i.dataset.naam, i.value));
        vak.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => { zetNaam(b.dataset.reset, ''); teken(); });
    }

    function zetNaam(id, naam) {
        naam = schoon(naam, MAX_NAAM);
        if ((data.namen[id] || '') === naam) return;
        if (naam) data.namen[id] = naam; else delete data.namen[id];
        bewaar();
        const d = dingen.get(id); if (d && d.klaar) try { d.klaar(MMEigen.naam(id, d.standaard)); } catch (e) {}
    }

    function open(welke) {
        if (!vak) return;
        if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) {}
        if (welke) tab = welke;
        teken(); vak.classList.add('open');
        const f = vak.querySelector('#mmeTekst, [data-naam]'); if (f) f.focus();
    }
    function sluit() { if (vak) vak.classList.remove('open'); }
    function sluitPop() { if (pop) pop.classList.remove('open'); }

    // 🪟 klein venstertje om meteen iets te benoemen (of een bordje te beschrijven)
    function venster(titel, waarde, lang, max, klaar) {
        if (!pop) return;
        if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) {}
        pop.innerHTML = `<div class="mmePopDoos"><b>${esc(titel)}</b>
            ${lang ? `<textarea maxlength="${max}">${esc(waarde)}</textarea>` : `<input maxlength="${max}" value="${esc(waarde)}">`}
            <div><button type="button" class="mmeKnop">Cancel</button><button type="button" class="mmeKnop ok">✔ Save</button></div>
            <span style="font-size:12px;color:#94a3b8">🔒 Only on this computer. Nobody else can see it.</span></div>`;
        const veld = pop.querySelector('input, textarea'), [nee, ja] = pop.querySelectorAll('button');
        nee.onclick = sluitPop;
        ja.onclick = () => { sluitPop(); klaar(veld.value); };
        veld.addEventListener('keydown', e => { if (e.key === 'Enter' && (!lang || !e.shiftKey)) { e.preventDefault(); ja.onclick(); } });
        pop.classList.add('open'); veld.focus(); veld.select && veld.select();
    }

    window.MMEigen = {
        registreer(id, o = {}) { dingen.set(id, { label: o.label || id, standaard: o.standaard || '', klaar: o.klaar }); return MMEigen.naam(id, o.standaard); },
        vergeet(id) { dingen.delete(id); },
        naam(id, standaard = '') { return data.namen[id] || standaard; },
        zetNaam,
        vraag(id, label, standaard = '', klaar) {
            if (!dingen.has(id)) dingen.set(id, { label, standaard, klaar });
            venster('✏️ ' + label, data.namen[id] || '', false, MAX_NAAM, w => { zetNaam(id, w); if (!dingen.get(id).klaar && klaar) klaar(MMEigen.naam(id, standaard)); });
        },
        tekst(id) { return data.teksten[id] || ''; },
        vraagTekst(id, label, klaar) {
            venster('📝 ' + label, data.teksten[id] || '', true, MAX_TEKST, w => { w = schoon(w, MAX_TEKST); if (w) data.teksten[id] = w; else delete data.teksten[id]; bewaar(); if (klaar) klaar(w); });
        },
        open, sluit,
        isOpen: () => !!((vak && vak.classList.contains('open')) || (pop && pop.classList.contains('open')))
    };

    if (document.body) bouw(); else addEventListener('DOMContentLoaded', bouw);
})();
