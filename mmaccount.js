// ===== M&M ACCOUNT NODIG (gedeeld: precies hetzelfde bestand in elke M&M game) =====
// Op de echte website (…vercel.app) moet je eerst inloggen met je M&M account: een geheime code van 12 tekens.
// Geen naam, geen e-mail: alleen de code. Dezelfde code werkt in alle M&M games.
// Laden met: <script src="mmaccount.js" data-game="ra"></script>   (na mmonline.js)
// Na het inloggen: de code gaat in het vakje (localStorage) van deze game en de pagina start opnieuw,
// zodat de game zelf je cloud save ophaalt. Een game kan dat zelf doen met window.mmAccountNaLogin(code, nieuw).
// Log je uit (de game haalt de code weg)? Dan komt dit scherm meteen weer.
(function () {
    const GAME = (document.currentScript && document.currentScript.dataset.game) || '';
    const SLEUTELS = { ra: 'robotarena_cloudcode', kd: 'kingdom_defense_cloud_code', sn: 'sn_cloud', ag: 'ag_cloud', bl: 'blokkenland_cloud', mc: 'mc_cloud', cr: 'mmcards_cloud', bb: 'bobsbrawl_cloud' };
    const NAMEN = { ra: 'ROBOT ARENA', kd: 'KINGDOM DEFENSE', sn: '6 SPOOKY NIGHTS', ag: 'ARCADE', bl: 'BLOKKENLAND', mc: 'M&amp;M CITY', cr: 'M&amp;M CARDS', bb: "BOB'S BRAWL" };
    const SLEUTEL = SLEUTELS[GAME];
    if (!SLEUTEL || !/\.vercel\.app$/.test(location.hostname)) return;   // (niet in een test-bestand of de Claude-artifact)
    const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    const schoon = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const geldig = (c) => c.length === 12 && [...c].every(x => LETTERS.includes(x));
    const heeftCode = () => { try { return geldig(schoon(localStorage.getItem(SLEUTEL))); } catch (e) { return true; } };
    const mooi = (c) => c.replace(/(.{4})(?=.)/g, '$1-');
    let scherm = null, nieuwCode = '';
    let moetNog = !heeftCode();   // (meteen kijken, vóór de game zelf misschien stiekem een code maakt)

    const knop = 'font:inherit;font-weight:900;font-size:18px;padding:12px 26px;border-radius:12px;border:0;cursor:pointer;margin:4px';
    function teken() {
        scherm.innerHTML = nieuwCode ? `<h1 style="margin:0;letter-spacing:3px">YOUR NEW M&amp;M ACCOUNT</h1>
            <p style="max-width:520px;opacity:.9">This is your secret account code. Write it down on paper and NEVER share it. You need it to log in again, also in the other M&amp;M games.</p>
            <div style="font-size:38px;font-weight:900;letter-spacing:4px;background:#0f172a;border:3px solid #facc15;border-radius:14px;padding:12px 26px">${mooi(nieuwCode)}</div>
            <button data-mma="klaar" style="${knop};background:#facc15;color:#111">I WROTE IT DOWN: PLAY</button>`
        : `<h1 style="margin:0;font-size:38px;letter-spacing:4px">${NAMEN[GAME]}</h1>
            <h2 style="margin:0;opacity:.9">LOG IN WITH YOUR M&amp;M ACCOUNT</h2>
            <p style="max-width:520px;opacity:.85">Your account is a secret code of 12 letters and numbers. No name, no email. The same code works in all M&amp;M games, so your stuff is saved online.</p>
            <input data-mma="in" maxlength="14" autocomplete="off" placeholder="XXXX-XXXX-XXXX" style="font:inherit;font-size:24px;text-align:center;letter-spacing:3px;padding:10px;border-radius:10px;border:2px solid #fff5;background:#0f172a;color:#fff;width:300px">
            <div><button data-mma="log" style="${knop};background:#facc15;color:#111">LOG IN</button><button data-mma="nieuw" style="${knop};background:#334155;color:#fff">CREATE NEW ACCOUNT</button></div>
            <p data-mma="fout" style="min-height:18px;color:#fca5a5;margin:0"></p>
            <p style="font-size:13px;opacity:.6">Lost your code? Then ask the one who made the game (a dev) for help.</p>`;
        const i = scherm.querySelector('[data-mma="in"]'); if (i) setTimeout(() => i.focus(), 50);
    }
    function klaar(code, nieuw) {
        try { localStorage.setItem(SLEUTEL, code); } catch (e) { /* */ }
        scherm.style.display = 'none'; nieuwCode = ''; moetNog = false;
        if (typeof window.mmAccountNaLogin === 'function') { try { window.mmAccountNaLogin(code, nieuw); return; } catch (e) { /* dan toch opnieuw starten */ } }
        location.reload();
    }
    function toon() {
        if (!scherm) {
            scherm = document.createElement('div'); scherm.id = 'mmAccount';
            scherm.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;color:#fff;background:radial-gradient(circle at 50% 30%,#1e1b4bf7,#020617fe);font-family:Inter,Arial,sans-serif;padding:20px';
            for (const t of ['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'touchstart', 'wheel']) scherm.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Enter' && e.target.dataset.mma === 'in') scherm.querySelector('[data-mma="log"]').click(); });
            scherm.addEventListener('click', (e) => {
                e.stopPropagation(); const b = e.target.closest('[data-mma]'); if (!b) return;
                if (b.dataset.mma === 'log') {
                    const c = schoon(scherm.querySelector('[data-mma="in"]').value);
                    if (!geldig(c)) { scherm.querySelector('[data-mma="fout"]').textContent = 'A code has 12 letters/numbers, like K7QM-4XRT-9PWB'; return; }
                    klaar(c, false);
                } else if (b.dataset.mma === 'nieuw') {
                    const r = crypto.getRandomValues(new Uint8Array(32)); let n = '';
                    for (const x of r) if (x < 248 && n.length < 12) n += LETTERS[x % 31];   // (248 = 8 x 31: zo is elke letter even vaak)
                    nieuwCode = n; teken();
                } else if (b.dataset.mma === 'klaar') klaar(nieuwCode, true);
            });
            document.body.appendChild(scherm);
        }
        if (scherm.style.display === 'flex') return;
        nieuwCode = ''; teken(); scherm.style.display = 'flex';
        try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* */ }
    }
    const kijk = () => { if (moetNog || !heeftCode()) toon(); };
    if (document.body) kijk(); else addEventListener('DOMContentLoaded', kijk);
    setInterval(kijk, 1500);   // uitgelogd? dan komt het inlogscherm meteen terug
})();
