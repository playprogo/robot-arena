// 🌍 M&M MEGA (dit bestand staat in ELKE game van M&M Studios, net als trofeepad.js)
//  1️⃣ MEGA-SEIZOEN: één seizoen van 3,5 week voor alle games. Wat je wint levert seizoenspunten op;
//     elke 100 punten = een beloning in DEZE game. Met je M&M-account-code zie je je punten van ALLE games.
//  2️⃣ BOB'S AVONTUUR: Evil Bob heeft Bob ontvoerd! In elke game verschijnt soms een verstopt 💾 Bob-chipje.
//     Klik erop = een woord van het geheime wachtwoord. Heb je alle 6 woorden? Typ het wachtwoord en versla Evil Bob!
//  3️⃣ M&M-STIJL: kies één kleur, en (met dezelfde code) neemt elke game hem over: je robot, je auto, je trui...
//  Privacy: alleen getallen en een kleur, gekoppeld aan een HASH van je code. Nooit een naam.
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '', PLEK = (me && me.dataset.plek) || 'right:240px;bottom:10px';
    if (!/^(ra|kd|sn|ag|bl|mc)$/.test(GAME)) return;
    const DOORMAN = 'https://kingdom-devense.vercel.app/api/cloud-save';
    const SPELLEN = { ra: '🤖 Robot Arena', kd: '🏰 Kingdom Defense', sn: '👻 6 Spooky Nights', ag: '🕹️ Arcade', bl: '🧱 Blokkenland', mc: '🏙️ M&M City' };
    const VOLGORDE = ['ra', 'kd', 'sn', 'ag', 'bl', 'mc'];
    const WOORD = { ra: 'BOB', kd: 'BREAKS', sn: 'ALL', ag: 'CHAINS', bl: 'OF', mc: 'EVIL' };   // 🔐 samen: BOB BREAKS ALL CHAINS OF EVIL
    const WACHTWOORD = VOLGORDE.map(g => WOORD[g]).join('');
    const KLEUREN = ['#22d3ee', '#a855f7', '#f472b6', '#facc15', '#4ade80', '#ef4444', '#f97316', '#3b82f6'];

    // 🗓️ het seizoen (zelfde klok als Robot Arena en Kingdom Defense: 3,5 week)
    const start = i => { if (i <= 0) return new Date(2026, 11, 1); const d = new Date(2027, 0, 3); d.setDate(d.getDate() + Math.round((i - 1) * 24.5)); return d; };
    const nr = () => { const nu = new Date(); if (nu < start(0)) return 0; let i = 0; while (i < 500 && start(i + 1) <= nu) i++; return i; };
    const SEIZOEN = 'S' + (nr() + 1), EINDE = start(nr() + 1);

    // 💾 wat deze game onthoudt
    const SLEUTEL = 'mm_wereld';
    let W = { s: SEIZOEN, p: 0, t: 0, dag: '', clue: false, gered: false, kleur: '', kleurT: 0 };
    try { W = Object.assign(W, JSON.parse(localStorage.getItem(SLEUTEL) || '{}')); } catch (e) { /* */ }
    if (W.s !== SEIZOEN) { W.s = SEIZOEN; W.p = 0; W.t = 0; }
    const bewaarW = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(W)); } catch (e) { /* */ } };
    let wolk = null;   // (wat de server weet: punten van alle games, aanwijzingen, kleur)

    // 🔑 je M&M-account-code (elke game bewaart hem anders)
    function code() {
        try { if (typeof cloudCode !== 'undefined' && cloudCode) return String(cloudCode); } catch (e) { /* */ }
        try { if (typeof cloud !== 'undefined' && cloud && cloud.code) return String(cloud.code); } catch (e) { /* */ }
        try { if (typeof game !== 'undefined' && game) { const c = game.cloud || game.cloudSave || game.cloudSaves; if (c && c.code) return String(c.code); } } catch (e) { /* */ }
        return '';
    }
    const vraag = async (action, extra) => { const c = code(); if (!c || window.__bobtest) return null; try { const r = await fetch(DOORMAN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, code: c, season: SEIZOEN, ...extra }) }); return r.ok ? (await r.json()).me : null; } catch (e) { return null; } };
    let syncTik = null;
    function sync() { clearTimeout(syncTik); syncTik = setTimeout(async () => { const m = await vraag('megasave', { game: GAME, points: W.p, clue: W.clue, freed: !!W.gered, color: W.kleur, colorAt: W.kleurT }); if (m) { wolk = m; neemKleurOver(); } }, 15000); }

    // 🎁 een beloning in DEZE game (elke game heeft zijn eigen trofee-bonus)
    function beloon() {
        if (window.MM_TROFEE_BONUS && typeof window.MM_TROFEE_BONUS.geef === 'function') { try { window.MM_TROFEE_BONUS.geef(); return `${window.MM_TROFEE_BONUS.icoon} ${window.MM_TROFEE_BONUS.tekst}`; } catch (e) { /* */ } }
        if (GAME === 'mc') { try { bolts += 500; bewaar(); return '⚙️ 500 bolts'; } catch (e) { /* */ } }
        return '🎁 a reward';
    }

    // ================= 🏆 MEGA-SEIZOEN: punten =================
    function punten(n, waarom) {
        W.p += n; bewaarW(); sync();
        toast(`🌍 +${n} season points${waarom ? ' • ' + waarom : ''}`);
        while (W.t < 10 && W.p >= (W.t + 1) * 100) { W.t++; bewaarW(); const b = beloon(); groot(`🌍 MEGA SEASON: ${W.t * 100} POINTS!`, b); }
        tekenKnop();
    }
    // 🏆 elke trofee in deze game = 10 seizoenspunten
    const oudTrofee = window.mmTrofee;
    if (typeof oudTrofee === 'function') window.mmTrofee = function (aantal, waarom) { const r = oudTrofee.apply(this, arguments); if (aantal > 0 && !(typeof window.MM_TROFEE_MAG === 'function' && !window.MM_TROFEE_MAG())) punten(aantal * 10, waarom); return r; };
    // 🏙️ M&M City heeft geen trofeeënpad: daar tellen de grote dingen (overvallen, prestaties...)
    if (GAME === 'mc') addEventListener('mc', e => { const n = { overval: 20, bank: 20, juwelier: 15, museum: 25, toren: 30, transport: 20, bende: 15, ontsnapt: 10 }[e.detail]; if (n) punten(n, e.detail); });
    // 📅 elke dag dat je speelt (na 1 minuut): +10
    setTimeout(() => { const d = new Date().toISOString().slice(0, 10); if (W.dag !== d && !document.hidden) { W.dag = d; punten(10, 'daily play'); } }, 60000);

    // ================= 🤖 BOB'S AVONTUUR: het verstopte chipje =================
    function chipLater() { if (W.clue) return; setTimeout(toonChip, (3 + Math.random() * 5) * 60000); }
    function toonChip() {
        if (W.clue) return;
        if (document.hidden) return chipLater();
        const c = document.createElement('button'); c.textContent = '💾'; c.title = '???';
        c.style.cssText = `position:fixed;z-index:99990;left:${8 + Math.random() * 80}vw;top:${12 + Math.random() * 70}vh;font-size:26px;background:none;border:none;cursor:pointer;opacity:.85;animation:mmChipWiebel 1.2s infinite;filter:drop-shadow(0 0 6px #22d3ee)`;
        c.onclick = e => { e.stopPropagation(); c.remove(); vindAanwijzing(); };
        document.body.appendChild(c);
        setTimeout(() => { if (c.isConnected) { c.remove(); chipLater(); } }, 25000);
    }
    function vindAanwijzing() {
        if (W.clue) return; W.clue = true; bewaarW(); sync();
        const n = VOLGORDE.indexOf(GAME) + 1;
        groot(`💾 BOB'S CHIP FOUND! (${n}/6)`, `Secret word #${n}: "${WOORD[GAME]}" • find the other 5 words in the other M&M games!`);
        punten(25, "Bob's chip");
    }
    chipLater();

    // ================= 🎨 M&M-STIJL =================
    function pasKleurToe(k) {
        try {
            if (GAME === 'ra' && typeof SPELER_SKINS !== 'undefined' && typeof opslag !== 'undefined') {
                SPELER_SKINS.mmstijl = { naam: 'M&M Style', metaal: '#1e293b', donker: '#0f172a', accent: k, accent2: '#ffffff', kleur: k, fel: k };
                if (!opslag.spelerSkins.includes('mmstijl')) opslag.spelerSkins.push('mmstijl');
                opslag.gekozen.speler = 'mmstijl'; if (typeof trekSpelerSkinAan === 'function') trekSpelerSkinAan('mmstijl'); if (typeof bewaar === 'function') bewaar();
            }
            if (GAME === 'mc' && typeof autoKleur !== 'undefined') { autoKleur = k; try { autos.filter(a => a.eigen).forEach(a => a.model.userData.lijf.material.color.set(k)); } catch (e) { /* */ } bewaar(); }
            if (GAME === 'bl' && typeof skin !== 'undefined') { skin.trui = k; if (typeof bewaarSkin === 'function') bewaarSkin(); }
        } catch (e) { /* */ }
        document.documentElement.style.setProperty('--mm-stijl', k); tekenKnop();
    }
    function kiesKleur(k) { W.kleur = k; W.kleurT = Date.now(); bewaarW(); pasKleurToe(k); sync(); toast('🎨 M&M style saved! Other games take it over (with the same account code)'); }
    function neemKleurOver() { if (wolk && wolk.k && (wolk.kt || 0) > (W.kleurT || 0)) { W.kleur = wolk.k; W.kleurT = wolk.kt; bewaarW(); pasKleurToe(wolk.k); toast('🎨 Your M&M style was taken over from another game!'); } }
    setTimeout(async () => { if (W.kleur) pasKleurToe(W.kleur); const m = await vraag('mega', {}); if (m) { wolk = m; neemKleurOver(); if (W.gered && !m.r) sync(); } }, 4000);   // (Bob al eerder bevrijd? Dan laten we het de server alsnog weten)

    // ================= 😈 DE EINDBAAS (als je het wachtwoord weet) =================
    function eindbaas() {
        const laag = document.createElement('div'); laag.className = 'mmwLaag';
        laag.innerHTML = `<div class="mmwKaart" style="width:min(560px,94vw);text-align:center"><h2>😈 EVIL BOB</h2><p>Click Evil Bob to break his chains! 25 hits in 40 seconds. Don't click the 🔴 lasers!</p>
            <div id="mmwArena" style="position:relative;height:300px;border-radius:14px;background:radial-gradient(#3b0764,#0f172a);overflow:hidden;margin-top:8px;cursor:crosshair"></div>
            <p id="mmwStand" style="margin-top:8px;font-weight:700"></p></div>`;
        document.body.appendChild(laag);
        const arena = laag.querySelector('#mmwArena'), stand = laag.querySelector('#mmwStand');
        const baas = document.createElement('div'); baas.textContent = '😈'; baas.style.cssText = 'position:absolute;font-size:64px;transition:left .5s,top .5s;user-select:none;cursor:pointer'; arena.appendChild(baas);
        let hp = 25, tijd = 40, klaar = false; const lasers = [];
        const zet = () => { baas.style.left = Math.random() * (arena.clientWidth - 70) + 'px'; baas.style.top = Math.random() * (arena.clientHeight - 80) + 'px'; };
        const teken = () => { stand.textContent = `❤️ Evil Bob: ${'█'.repeat(hp)}${'░'.repeat(25 - hp)}  ⏱️ ${tijd}s`; };
        baas.onclick = e => { e.stopPropagation(); if (klaar) return; hp--; baas.style.transform = 'scale(.8)'; setTimeout(() => { baas.style.transform = ''; }, 90); zet(); teken(); if (hp <= 0) eind(true); };
        const beweeg = setInterval(() => { if (!klaar) zet(); }, 900);
        const laser = setInterval(() => { if (klaar) return; const l = document.createElement('div'); l.textContent = '🔴'; l.style.cssText = `position:absolute;font-size:30px;left:${Math.random() * 90}%;top:${Math.random() * 85}%;cursor:pointer`; l.onclick = e => { e.stopPropagation(); hp = Math.min(25, hp + 2); teken(); l.remove(); }; arena.appendChild(l); lasers.push(l); setTimeout(() => l.remove(), 1600); }, 700);
        const klok = setInterval(() => { if (klaar) return; tijd--; teken(); if (tijd <= 0) eind(false); }, 1000);
        function eind(gewonnen) {
            klaar = true; clearInterval(beweeg); clearInterval(laser); clearInterval(klok); laag.remove();
            if (!gewonnen) return groot('😈 EVIL BOB ESCAPED...', 'Try again! (open 🌍 and type the password again)');
            W.gered = true; bewaarW(); const b = [beloon(), beloon(), beloon()];
            groot('🎉 BOB IS FREE!', `You beat Evil Bob in ${SPELLEN[GAME]}! 🏅 Bob Saver • ${b[0]} ×3<br><br>🤖 Bob: <i>"Thank you! But... Evil Bob escaped into the SERVERS of M&M Studios as a VIRUS! Take my 💾 antivirus datastick. Dive into the servers and delete him for good!"</i><br><br>🌐 <b>M&M WORLD IS UNLOCKED</b> for your M&M account code!${code() ? '' : '<br><small>(Turn on Cloud Save with your M&M account code, so M&M World knows you did it!)</small>'}`); punten(50, 'Evil Bob defeated'); sync();
        }
        zet(); teken();
    }

    // ================= 🌍 DE KNOP EN HET VENSTER =================
    const css = document.createElement('style');
    css.textContent = `@keyframes mmChipWiebel { 0%,100% { transform: rotate(-12deg) scale(1) } 50% { transform: rotate(12deg) scale(1.15) } }
        #mmwKnop { position: fixed; ${PLEK}; z-index: 9000; font: 700 13px system-ui; padding: 7px 11px; border-radius: 12px; border: 2px solid var(--mm-stijl, #22d3ee); background: rgba(2,6,23,.85); color: #fff; cursor: pointer; }
        .mmwLaag { position: fixed; inset: 0; z-index: 99995; background: rgba(2,6,23,.85); display: flex; align-items: center; justify-content: center; padding: 14px; box-sizing: border-box; font-family: system-ui; color: #e2e8f0; }
        .mmwKaart { background: #0f172a; border: 2px solid var(--mm-stijl, #22d3ee); border-radius: 18px; padding: 18px; max-height: 92vh; overflow-y: auto; width: min(620px, 94vw); box-sizing: border-box; }
        .mmwKaart h2 { margin: 0 0 6px; } .mmwKaart h3 { margin: 14px 0 6px; } .mmwKaart button { cursor: pointer; }
        .mmwBalk { height: 10px; border-radius: 5px; background: #1e293b; overflow: hidden; } .mmwBalk i { display: block; height: 100%; background: var(--mm-stijl, #22d3ee); }
        .mmwToast { position: fixed; left: 50%; top: 14%; transform: translateX(-50%); z-index: 99999; background: #0f172a; border: 2px solid var(--mm-stijl, #22d3ee); color: #fff; padding: 8px 14px; border-radius: 12px; font: 700 14px system-ui; pointer-events: none; transition: opacity .4s; }`;
    document.head.appendChild(css);
    const knop = document.createElement('button'); knop.id = 'mmwKnop'; knop.onclick = e => { e.stopPropagation(); open(); };
    const tekenKnop = () => { knop.textContent = `🌍 ${W.p}`; knop.title = 'M&M Mega: mega season, Bob\'s adventure, M&M style'; };
    document.body ? document.body.appendChild(knop) : addEventListener('DOMContentLoaded', () => document.body.appendChild(knop));
    tekenKnop();
    function toast(t) { const d = document.createElement('div'); d.className = 'mmwToast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => { d.style.opacity = 0; }, 2200); setTimeout(() => d.remove(), 2700); }
    function groot(t1, t2) { const d = document.createElement('div'); d.className = 'mmwLaag'; d.innerHTML = `<div class="mmwKaart" style="text-align:center;width:min(460px,92vw)"><h2>${t1}</h2><p>${t2}</p><button style="margin-top:10px;padding:8px 18px;border-radius:10px;border:0;background:var(--mm-stijl,#22d3ee);font-weight:700">OK</button></div>`; d.querySelector('button').onclick = e => { e.stopPropagation(); d.remove(); }; d.onclick = e => e.stopPropagation(); document.body.appendChild(d); }

    async function open() {
        if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) { /* */ }
        const laag = document.createElement('div'); laag.className = 'mmwLaag'; laag.onclick = e => { e.stopPropagation(); if (e.target === laag) laag.remove(); };
        const kaart = document.createElement('div'); kaart.className = 'mmwKaart'; laag.appendChild(kaart); document.body.appendChild(laag);
        const teken = () => {
            const dagen = Math.max(0, Math.ceil((EINDE - Date.now()) / 86400000)), g = (wolk && wolk.g) || {}, alleClues = new Set([...(wolk && wolk.c) || [], ...(W.clue ? [GAME] : [])]);
            const totaal = VOLGORDE.reduce((a, x) => a + (x === GAME ? W.p : (g[x] || 0)), 0);
            kaart.innerHTML = `<h2>🌍 M&M MEGA</h2>
                <h3>🏆 MEGA SEASON ${SEIZOEN} <small style="color:#94a3b8">• ends in ${dagen} days</small></h3>
                <p style="margin:0 0 6px">${SPELLEN[GAME]}: <b>${W.p}</b> points • every 100 = a reward here (${W.t}/10)</p>
                <div class="mmwBalk"><i style="width:${Math.min(100, (W.p % 100))}%"></i></div>
                ${code() ? `<div style="display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin-top:10px;font-size:14px">${VOLGORDE.map(x => `<span>${SPELLEN[x]}</span><b>${x === GAME ? W.p : (g[x] || 0)}</b>`).join('')}<span><b>🌐 ALL GAMES</b></span><b>${totaal}${totaal >= 1000 ? ' 👑' : ''}</b></div><p style="color:#94a3b8;font-size:13px">👑 1000 points in all games together = MEGA CHAMPION</p>`
                    : '<p style="color:#fde047;font-size:14px">☁️ Turn on Cloud Save with your M&M account code (the same code in every game) to see your points of ALL games!</p>'}
                <h3>🤖 BOB'S ADVENTURE</h3>
                <p style="margin:0 0 6px;font-size:14px">Evil Bob kidnapped Bob! In every game a hidden <b>💾 chip</b> shows up sometimes while you play. Click it for a secret word. 6 words = the password.</p>
                <div style="display:flex;gap:6px;flex-wrap:wrap">${VOLGORDE.map((x, i) => `<span style="padding:4px 8px;border-radius:8px;background:#1e293b;font-size:13px">${i + 1}. ${SPELLEN[x].split(' ')[0]} ${alleClues.has(x) ? `<b>${WOORD[x]}</b>` : '❓'}</span>`).join('')}</div>
                ${W.gered ? '<p style="color:#4ade80;margin-top:8px">🏅 You already freed Bob in this game! 🌐 <b>M&M World</b> is unlocked for your account code.</p>' : `<div style="display:flex;gap:6px;margin-top:8px"><input id="mmwWacht" placeholder="Type the password (6 words)" style="flex:1;padding:8px;border-radius:8px;border:1px solid #334155;background:#020617;color:#fff"><button id="mmwGo" style="padding:8px 12px;border-radius:8px;border:0;background:#ef4444;color:#fff;font-weight:700">😈 FIGHT</button></div><p id="mmwFout" style="color:#fca5a5;font-size:13px;min-height:16px"></p>`}
                <h3>🎨 M&M STYLE</h3>
                <p style="margin:0 0 6px;font-size:14px">One color for all games: ${GAME === 'ra' ? 'your robot' : GAME === 'mc' ? 'your cars' : GAME === 'bl' ? 'your sweater' : 'the M&M buttons'} here, and the same in the other games (with the same code).</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap">${KLEUREN.map(k => `<button data-kleur="${k}" style="width:34px;height:34px;border-radius:50%;background:${k};border:3px solid ${W.kleur === k ? '#fff' : '#334155'}"></button>`).join('')}</div>
                <button id="mmwDicht" style="margin-top:16px;width:100%;padding:10px;border-radius:10px;border:0;background:#334155;color:#fff;font-weight:700">✕ CLOSE</button>`;
            kaart.querySelector('#mmwDicht').onclick = () => laag.remove();
            kaart.querySelectorAll('[data-kleur]').forEach(b => { b.onclick = () => { kiesKleur(b.dataset.kleur); teken(); }; });
            const go = kaart.querySelector('#mmwGo');
            if (go) go.onclick = () => { const w = kaart.querySelector('#mmwWacht').value.toUpperCase().replace(/[^A-Z]/g, ''); if (w !== WACHTWOORD) { kaart.querySelector('#mmwFout').textContent = '🔒 That is not the password. Collect all 6 words!'; return; } laag.remove(); eindbaas(); };
        };
        teken();
        const m = await vraag('mega', {}); if (m) { wolk = m; neemKleurOver(); if (laag.isConnected) teken(); }
    }
    window.mmWereld = { punten, vindAanwijzing, eindbaas, kiesKleur, open, get W() { return W; }, WACHTWOORD };
})();
