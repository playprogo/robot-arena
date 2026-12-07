'use strict';
// =====================================================================
// 📡 M&M LIVE (dit bestand staat in ELK spel van M&M Studios, net als themaweek.js)
// Haalt bij de cloud-portier op wat de devs in de DEV HUB hebben ingesteld:
//   📢 een live-bericht • 🎉 events (dubbele XP, dubbele bolts, sneeuw) • 🔧 onderhoud • 📝 patch-notes
// Een spel zegt welk spel het is:  <script src="mmlive.js" data-game="ra" data-plek="top:150px;left:50%;transform:translateX(-50%)"></script>
// Andere bestanden kunnen kijken naar window.MM_LIVE, of luisteren naar het event 'mmlive'.
// =====================================================================
(() => {
    const SPEL = (document.currentScript && document.currentScript.dataset.game) || 'ra';
    const KENT = ((document.currentScript && document.currentScript.dataset.events) || 'sneeuw').split(',');   // (welke events dit spel echt kan: anders laten we het label niet zien)
    const PLEK = (document.currentScript && document.currentScript.dataset.plek) || 'left:50%;transform:translateX(-50%);bottom:6px';   // (waar de event-labels staan: elk spel kiest zelf)
    const DOORMAN = 'https://kingdom-devense.vercel.app/api/cloud-save';
    const NAMEN = { ra: 'Robot Arena', kd: 'Kingdom Defense', sn: '6 Spooky Nights', ag: 'Arcade Guessing Game', bl: 'Blokkenland' };
    const EVENT_NAMEN = { dubbelXP: '⭐ DOUBLE XP', dubbelBolts: '⚙️ DOUBLE BOLTS', sneeuw: '❄️ SNOW EVENT' };
    window.MM_LIVE = { events: {}, shop: null, shops: {}, notes: [], message: null, klaar: false };
    /** 🛍️ hebben de devs voor VANDAAG de shop van dit spel gekozen? Dan krijg je de lijst items, anders null */
    window.mmShopVandaag = (spel = SPEL) => {
        const sh = window.MM_LIVE.shops && window.MM_LIVE.shops[spel];
        const d = new Date(), vandaag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        return sh && sh.date === vandaag && Array.isArray(sh.items) && sh.items.length ? sh.items : null;
    };
    const opslag = { lees: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, zet: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } } };
    const sessie = { lees: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, zet: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* */ } } };
    const nogBezig = (until, van) => (!van || Date.now() >= new Date(van).getTime()) && (!until || Date.now() < new Date(until).getTime());   // 📅 (begonnen? en nog niet voorbij? geen datum = altijd)

    const css = document.createElement('style');
    css.textContent = `
        #mmLiveBericht { position: fixed; top: 8px; left: 50%; transform: translateX(-50%); z-index: 9500; max-width: min(640px, 92vw); display: flex; gap: 10px; align-items: center;
            padding: 8px 12px 8px 16px; border-radius: 12px; font: 700 14px sans-serif; color: #0b1020; background: linear-gradient(90deg, #22d3ee, #f472b6, #facc15); box-shadow: 0 4px 18px rgba(0,0,0,.4); }
        #mmLiveBericht button { border: 0; background: rgba(0,0,0,.2); color: #0b1020; border-radius: 8px; width: 24px; height: 24px; cursor: pointer; font-weight: 900; }
        #mmLiveEvents { position: fixed; ${PLEK}; z-index: 9400; display: flex; gap: 6px; pointer-events: none; }
        #mmLiveEvents span { font: 800 11px sans-serif; letter-spacing: 1px; padding: 4px 8px; border-radius: 8px; color: #fde047; background: rgba(15,23,42,.85); border: 1px solid #facc15; }
        #mmOnderhoud { position: fixed; inset: 0; z-index: 99999; display: grid; place-items: center; background: radial-gradient(circle, #1e1b4b, #020617); color: #fff; font-family: sans-serif; text-align: center; padding: 20px; }
        #mmOnderhoud .doos { max-width: 420px; } #mmOnderhoud h1 { font-size: 30px; margin: 10px 0; } #mmOnderhoud p { color: #c7d2fe; margin-bottom: 18px; }
        #mmOnderhoud input { display: block; width: 100%; margin: 6px 0; padding: 10px; border-radius: 8px; border: 1px solid #6366f1; background: #0f172a; color: #fff; font-size: 16px; text-align: center; }
        #mmOnderhoud button { padding: 10px 16px; border: 0; border-radius: 10px; font-weight: 800; cursor: pointer; background: #22d3ee; color: #0b1020; margin-top: 6px; }
        #mmOnderhoud .klein { background: transparent; color: #a5b4fc; text-decoration: underline; font-weight: 600; }
        #mmNotes { position: fixed; inset: 0; z-index: 9600; display: grid; place-items: center; background: rgba(2,6,23,.6); font-family: sans-serif; }
        #mmNotes .doos { width: min(420px, 92vw); padding: 20px; border-radius: 16px; background: #0f172a; color: #e2e8f0; border: 2px solid #22d3ee; box-shadow: 0 0 30px rgba(34,211,238,.35); }
        #mmNotes h2 { color: #22d3ee; font-size: 18px; margin: 0 0 4px; } #mmNotes small { color: #94a3b8; } #mmNotes .tekst { white-space: pre-wrap; margin: 12px 0 16px; line-height: 1.45; max-height: 50vh; overflow: auto; }
        #mmNotes button { width: 100%; padding: 10px; border: 0; border-radius: 10px; font-weight: 800; cursor: pointer; background: linear-gradient(90deg, #22d3ee, #a855f7); color: #0b1020; }
        #mmSneeuw { position: fixed; inset: 0; pointer-events: none; z-index: 8001; overflow: hidden; }
        #mmSneeuw i { position: absolute; top: -20px; color: #e0f2fe; text-shadow: 0 0 6px #bae6fd; font-style: normal; animation: mmSneeuwVal linear infinite; }
        @keyframes mmSneeuwVal { to { transform: translateY(110vh) rotate(360deg); } }`;
    document.head.appendChild(css);

    // 📢 het live-bericht (wegklikken = deze sessie niet meer)
    function toonBericht(m) {
        let el = document.getElementById('mmLiveBericht');
        const aan = m && m.text && nogBezig(m.until, m.from) && sessie.lees('mm_bericht_weg') !== m.text;
        if (!aan) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('div'); el.id = 'mmLiveBericht'; document.body.appendChild(el); }
        el.textContent = '';
        const t = document.createElement('span'); t.textContent = '📢 ' + m.text;   // textContent = gewoon tekst (veilig)
        const x = document.createElement('button'); x.textContent = '×'; x.title = 'Close';
        x.addEventListener('click', e => { e.stopPropagation(); sessie.zet('mm_bericht_weg', m.text); el.remove(); });
        el.append(t, x);
    }
    // 🎉 events: labeltjes onderaan + ❄️ sneeuw
    function toonEvents(ev) {
        let el = document.getElementById('mmLiveEvents');
        const lijst = Object.keys(ev).filter(k => ev[k] && KENT.includes(k));
        if (!lijst.length) { if (el) el.remove(); } else {
            if (!el) { el = document.createElement('div'); el.id = 'mmLiveEvents'; document.body.appendChild(el); }
            el.textContent = '';
            lijst.forEach(k => { const s = document.createElement('span'); s.textContent = EVENT_NAMEN[k] || k; el.appendChild(s); });
        }
        let sneeuw = document.getElementById('mmSneeuw');
        if (ev.sneeuw && !sneeuw && window.MM_THEMAWEEK !== 'sneeuw') {
            sneeuw = document.createElement('div'); sneeuw.id = 'mmSneeuw';
            for (let i = 0; i < 40; i++) { const v = document.createElement('i'); v.textContent = '❄'; v.style.left = Math.random() * 100 + 'vw'; v.style.fontSize = 8 + Math.random() * 14 + 'px'; v.style.animationDuration = 6 + Math.random() * 8 + 's'; v.style.animationDelay = -Math.random() * 14 + 's'; v.style.opacity = 0.4 + Math.random() * 0.5; sneeuw.appendChild(v); }
            document.body.appendChild(sneeuw);
        } else if (!ev.sneeuw && sneeuw) sneeuw.remove();
    }
    // 🔧 onderhoud: het spel "op slot" (devs kunnen erdoor met hun pin + dev-code, die de SERVER controleert)
    function toonOnderhoud(aan, tekst) {
        let el = document.getElementById('mmOnderhoud');
        if (!aan || sessie.lees('mm_dev_ok') === '1') { if (el) el.remove(); return; }
        if (el) return;
        el = document.createElement('div'); el.id = 'mmOnderhoud';
        const doos = document.createElement('div'); doos.className = 'doos';
        const h = document.createElement('h1'); h.textContent = '🔧 UPDATING...';
        const p = document.createElement('p'); p.textContent = tekst || `${NAMEN[SPEL] || 'This game'} is getting an update. Come back in a few minutes!`;
        const dev = document.createElement('button'); dev.className = 'klein'; dev.textContent = '💻 I\'m a developer';
        dev.addEventListener('click', () => {
            dev.remove();
            const pin = document.createElement('input'); pin.placeholder = '6-digit dev pin'; pin.inputMode = 'numeric'; pin.maxLength = 6;
            const code = document.createElement('input'); code.placeholder = 'Dev cloud code';
            const ok = document.createElement('button'); ok.textContent = '🔓 LET ME IN';
            const fout = document.createElement('p'); fout.style.color = '#fca5a5';
            ok.addEventListener('click', async () => {
                try {
                    const r = await fetch(DOORMAN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'devlogin', pin: pin.value, code: code.value }) });
                    if (!r.ok) throw new Error();
                    sessie.zet('mm_dev_ok', '1'); el.remove();
                } catch (e) { fout.textContent = '❌ Wrong pin or dev code'; }
            });
            doos.append(pin, code, ok, fout);
        });
        doos.append(h, p, dev); el.appendChild(doos); document.body.appendChild(el);
    }
    // 📝 patch-notes: de nieuwste die je nog niet gezien hebt
    function toonNotes(notes) {
        const mijn = notes.filter(n => n.game === SPEL || n.game === 'all');
        const nieuw = mijn[0], sleutel = 'mm_notes_gezien_' + SPEL;
        if (!nieuw || opslag.lees(sleutel) === nieuw.id || document.getElementById('mmNotes')) return;
        if (opslag.lees(sleutel) === null) { opslag.zet(sleutel, nieuw.id); return; }   // (nieuwe spelers: niet meteen een popup, pas bij de VOLGENDE update)
        const el = document.createElement('div'); el.id = 'mmNotes';
        const doos = document.createElement('div'); doos.className = 'doos';
        const h = document.createElement('h2'); h.textContent = '📝 WHAT\'S NEW' + (nieuw.version ? ' • v' + nieuw.version : '');
        const s = document.createElement('small'); s.textContent = (NAMEN[SPEL] || '') + (nieuw.date ? ' • ' + new Date(nieuw.date).toLocaleDateString() : '');
        const t = document.createElement('div'); t.className = 'tekst'; t.textContent = nieuw.text;
        const b = document.createElement('button'); b.textContent = 'COOL! ✔';
        b.addEventListener('click', () => { opslag.zet(sleutel, nieuw.id); el.remove(); });
        doos.append(h, s, t, b); el.appendChild(doos); document.body.appendChild(el);
    }

    // 🌙 AUTOMATISCH ONDERHOUD: na de seizoensfinale (live show om 19:00) gaat het spel om 19:20 in onderhoud,
    // tot het nieuwe seizoen begint (middernacht). Alleen in spellen met seizoenen (seizoenklok.js: Robot Arena + Kingdom Defense).
    const AUTO_NA_FINALE = 20 * 60 * 1000;
    function autoOnderhoud(nu = new Date()) {
        if (typeof mmSeizoenNr !== 'function' || typeof mmSeizoenFinale !== 'function') return null;
        const i = mmSeizoenNr(nu); if (i < 0) return null;
        const id = mmSeizoenIdVanNr(i), van = mmSeizoenFinale(id).getTime() + AUTO_NA_FINALE, tot = mmSeizoenStart(i + 1).getTime();
        if (nu.getTime() < van || nu.getTime() >= tot) return null;
        const volgende = typeof LIVE_SEASONS !== 'undefined' && LIVE_SEASONS[mmSeizoenIdVanNr(i + 1)];
        const naam = volgende ? `CHAPTER ${volgende.chapter} SEASON ${volgende.season}: ${volgende.name}` : 'the next season';
        return `🌙 The season is over! We're getting ${naam} ready. Come back at midnight: ${new Date(tot).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.`;
    }
    window.mmAutoOnderhoud = autoOnderhoud;   // (handig om te testen)
    let serverOnderhoud = null;   // wat de devs in de Dev Hub hebben gezet
    function checkOnderhoud() {
        const auto = autoOnderhoud();
        if (serverOnderhoud && serverOnderhoud.aan) toonOnderhoud(true, serverOnderhoud.tekst);
        else if (auto) toonOnderhoud(true, auto);
        else toonOnderhoud(false);
    }
    setInterval(checkOnderhoud, 30 * 1000);

    // 🗳️ STEMVRAAG van de devs (Dev Hub): één keer per vraag, gewoon een antwoord aantikken (geen namen)
    function toonStemvraag(poll) {
        if (!poll || !Array.isArray(poll.options) || (poll.games && !poll.games.includes(SPEL))) return;
        const sleutel = 'mm_stemvraag_' + poll.id;
        if (opslag.lees(sleutel) || document.getElementById('mmStemvraag') || document.getElementById('mmNotes')) return;
        if (document.pointerLockElement) return;   // (niet midden in een gevecht: pas als je muis los is)
        const el = document.createElement('div'); el.id = 'mmStemvraag';
        const doos = document.createElement('div'); doos.className = 'doos';
        const h = document.createElement('h2'); h.textContent = '🗳️ QUICK VOTE';
        const v = document.createElement('div'); v.className = 'tekst'; v.textContent = poll.question;
        doos.append(h, v);
        poll.options.forEach((o, i) => {
            const b = document.createElement('button'); b.textContent = o; b.style.marginTop = '6px';
            b.addEventListener('click', async () => {
                opslag.zet(sleutel, '1');
                doos.querySelectorAll('button').forEach(x => { x.disabled = true; });
                try {
                    const r = await fetch(DOORMAN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'pollvote', id: poll.id, choice: i }) });
                    const d = await r.json(), totaal = (d.counts || []).reduce((a, c) => a + c, 0) || 1;
                    doos.querySelectorAll('button').forEach((x, j) => { x.textContent = `${poll.options[j]} • ${Math.round((d.counts[j] || 0) / totaal * 100)}%`; });
                } catch (e) { /* */ }
                h.textContent = '✅ THANKS FOR VOTING!';
                setTimeout(() => el.remove(), 2500);
            });
            doos.appendChild(b);
        });
        const later = document.createElement('button'); later.textContent = 'Later'; later.style.cssText = 'margin-top:10px;background:#334155;color:#fff';
        later.addEventListener('click', () => el.remove());
        doos.appendChild(later); el.appendChild(doos); document.body.appendChild(el);
    }
    const stemCss = document.createElement('style');
    stemCss.textContent = `#mmStemvraag { position: fixed; inset: 0; z-index: 9600; display: grid; place-items: center; background: rgba(2,6,23,.6); font-family: sans-serif; }
        #mmStemvraag .doos { width: min(400px, 92vw); padding: 20px; border-radius: 16px; background: #0f172a; color: #e2e8f0; border: 2px solid #facc15; box-shadow: 0 0 30px rgba(250,204,21,.35); display: grid; }
        #mmStemvraag h2 { color: #facc15; font-size: 18px; margin: 0 0 6px; } #mmStemvraag .tekst { margin-bottom: 8px; font-size: 16px; }
        #mmStemvraag button { padding: 10px; border: 0; border-radius: 10px; font-weight: 800; cursor: pointer; background: linear-gradient(90deg, #facc15, #f97316); color: #0b1020; text-align: left; }`;
    document.head.appendChild(stemCss);

    async function haal() {
        try {
            const r = await fetch(DOORMAN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'live' }) });
            if (!r.ok) return;
            const live = (await r.json()).live || {};
            const ev = {}; Object.keys(EVENT_NAMEN).forEach(k => { ev[k] = !!(live.events && live.events[k] && nogBezig(live.events[k].until, live.events[k].from)); });
            Object.assign(window.MM_LIVE, { events: ev, shop: live.shop || null, shops: live.shops || { ra: live.shop }, notes: live.notes || [], message: live.message || null, klaar: true });
            toonBericht(live.message);
            toonEvents(ev);
            serverOnderhoud = { aan: !!(live.maintenance && live.maintenance[SPEL]), tekst: live.maintenance && live.maintenance.text };
            checkOnderhoud();
            toonNotes(live.notes || []);
            window.MM_LIVE.poll = live.poll || null;
            toonStemvraag(live.poll);
            window.dispatchEvent(new CustomEvent('mmlive', { detail: window.MM_LIVE }));
        } catch (e) { /* geen internet: dan gewoon spelen zonder live-dingen */ }
    }
    const start = () => { checkOnderhoud(); haal(); setInterval(haal, 3 * 60 * 1000); setInterval(() => toonStemvraag(window.MM_LIVE.poll), 20000); };   // (stemvraag: ook later, als je net uit een gevecht komt)   // elke 3 minuten opnieuw kijken
    if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
