// ⏳ M&M LAADSCHERM (gedeeld door alle M&M-games): laat het HUIDIGE M&M-SEIZOEN zien terwijl de game laadt.
// Zelfde seizoenen als Robot Arena (3,5 week per seizoen, zelfde namen en kleuren), maar met de titel van DEZE game.
// Elk seizoen heeft een eigen bewegende achtergrond. Het scherm gaat vanzelf weg als de game klaar is.
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '';
    if (/[?&]bobtest=1/.test(location.search)) return;   // (Bob's test-alles hoeft geen laadscherm)
    const SPELLEN = { kd: ['🏰', 'KINGDOM DEFENSE'], sn: ['👻', '6 SPOOKY NIGHTS'], ag: ['🕹️', 'ARCADE GUESSING GAME'], bl: ['🧱', 'BLOKKENLAND'], mc: ['🏙️', 'M&M CITY'], mw: ['🌐', 'M&M WORLD'], ra: ['🤖', 'ROBOT ARENA'] };
    const SEIZOENEN = {   // [chapter, season, naam, achtergrond, kleur 1, kleur 2, effect]
        '2026-12': [1, 1, 'THE RIFT', ['#1a0533', '#05020c'], '#a855f7', '#22d3ee', 'portaal'],
        '2027-01': [1, 2, 'THE FROZEN CORE', ['#0c1e3a', '#020617'], '#7dd3fc', '#ffffff', 'sneeuw'],
        '2027-02': [1, 3, 'THE MOTHERSHIP', ['#03140a', '#000000'], '#4ade80', '#a3e635', 'sterren'],
        '2027-03': [1, 4, 'THE FINAL BATTLE', ['#2a0505', '#0c0a09'], '#facc15', '#ef4444', 'vonken'],
        '2027-04': [2, 1, 'NEO KINGDOM', ['#0b1a2e', '#020617'], '#facc15', '#22d3ee', 'vonken'],
        '2027-05': [2, 2, 'GLITCH CITY', ['#001a08', '#000000'], '#22c55e', '#e879f9', 'glitch'],
        '2027-06': [2, 3, 'OCEAN OF CODE', ['#021c22', '#020617'], '#2dd4bf', '#facc15', 'bubbels'],
        '2027-07': [2, 4, 'THE REBOOT', ['#052e16', '#020617'], '#facc15', '#22c55e', 'portaal'],
        '2027-08': [3, 1, 'SOMETHING\'S WRONG WITH BOB', ['#1c1003', '#000000'], '#facc15', '#22c55e', 'ogen'],
        '2027-09': [3, 2, 'TIME RIFTS', ['#0a1628', '#020617'], '#38bdf8', '#facc15', 'portaal'],
        '2027-10': [3, 3, 'UNMASKED', ['#0b1120', '#020617'], '#22d3ee', '#c084fc', 'glitch'],
        '2027-11': [3, 4, 'OMEGA BOB', ['#140b02', '#050301'], '#facc15', '#ef4444', 'vonken'],
        '2027-12': [4, 1, 'THE RED EYE', ['#1a0000', '#000000'], '#ef4444', '#f8fafc', 'ogen'],
        '2028-01': [4, 2, 'DELETE MODE', ['#111827', '#000000'], '#ef4444', '#64748b', 'glitch'],
        '2028-02': [4, 3, 'THE SERVER CORE', ['#020617', '#000000'], '#22d3ee', '#ef4444', 'sterren'],
        '2028-03': [4, 4, 'REBOOT IRIS', ['#0b1120', '#020617'], '#3b82f6', '#f8fafc', 'sneeuw'],
        '2028-04': [5, 1, 'THE FIRST LINE OF CODE', ['#021a08', '#000000'], '#22c55e', '#f8fafc', 'glitch'],
        '2028-05': [5, 2, 'PIXEL WORLD', ['#1e0533', '#0b0420'], '#f472b6', '#22d3ee', 'sterren'],
        '2028-06': [5, 3, 'THE CREATOR', ['#0b1a3a', '#020617'], '#facc15', '#3b82f6', 'vonken'],
        '2028-07': [5, 4, 'BOB REBORN', ['#052e16', '#020617'], '#22c55e', '#facc15', 'portaal']
    };
    // 🗓️ welk seizoen is het? (zelfde klok als Robot Arena: 3,5 week per seizoen)
    const start = i => { if (i <= 0) return new Date(2026, 11, 1); const d = new Date(2027, 0, 3); d.setDate(d.getDate() + Math.round((i - 1) * 24.5)); return d; };
    let nr = 0; const nu = new Date(); while (nr < 500 && start(nr + 1) <= nu) nr++;
    const m = 11 + nr, id = `${2026 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, '0')}`;
    const S = SEIZOENEN[id] || SEIZOENEN['2026-12'], [ic, titel] = SPELLEN[GAME] || ['🎮', 'M&M STUDIOS'];
    const TIPS = ['🌍 Zoek tijdens het spelen het verstopte 💾 chipje van Bob!', '🏆 Elke trofee telt mee voor het MEGA SEASON (🌍-knop).', '☁️ Gebruik dezelfde M&M-account-code in al onze games.', '🤖 Evil Bob is ergens in de servers... wees op je hoede.', '🎨 Kies je M&M-stijl: dan nemen al je games je kleur over!', `🗓️ Dit seizoen: ${S[2]}. Elk seizoen duurt 3,5 week.`];

    // 🖼️ het scherm
    const laag = document.createElement('div');
    laag.style.cssText = `position:fixed;inset:0;z-index:2147483000;background:radial-gradient(circle at 50% 45%, ${S[3][0]}, ${S[3][1]} 75%);display:grid;place-items:center;font-family:system-ui,sans-serif;color:#fff;transition:opacity .6s;overflow:hidden`;
    laag.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>
        <div style="position:relative;text-align:center;padding:20px">
            <div style="letter-spacing:5px;font-weight:800;font-size:13px;color:${S[4]};text-shadow:0 0 10px ${S[4]}">CHAPTER ${S[0]} • SEASON ${S[1]}</div>
            <div style="font-weight:900;font-size:clamp(22px,4vw,38px);letter-spacing:3px;margin:4px 0 18px;color:${S[5]};text-shadow:0 0 18px ${S[4]}">${S[2]}</div>
            <div style="font-size:clamp(54px,9vw,96px);filter:drop-shadow(0 0 20px ${S[4]})">${ic}</div>
            <div style="font-weight:900;font-size:clamp(26px,5vw,54px);letter-spacing:4px;text-shadow:0 0 24px ${S[4]}, 0 4px 0 #0008">${titel}</div>
            <div style="width:min(360px,70vw);height:10px;border-radius:6px;background:#ffffff22;margin:22px auto 10px;overflow:hidden"><i style="display:block;height:100%;width:0;background:linear-gradient(90deg,${S[4]},${S[5]});transition:width .25s"></i></div>
            <div class="mmlTip" style="font-size:14px;opacity:.85;min-height:20px"></div>
            <div style="margin-top:18px;font-size:12px;opacity:.5;letter-spacing:3px">M&amp;M STUDIOS</div>
        </div>`;
    document.documentElement.appendChild(laag);
    const doek = laag.querySelector('canvas'), g = doek.getContext('2d'), balk = laag.querySelector('i'), tip = laag.querySelector('.mmlTip');
    let tipNr = Math.floor(Math.random() * TIPS.length); const toonTip = () => { tip.textContent = TIPS[tipNr++ % TIPS.length]; }; toonTip(); const tipTik = setInterval(toonTip, 2600);
    const deeltjes = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: 0.2 + Math.random() * 0.8, s: 1 + Math.random() * 3, h: Math.random() * 6.3 }));
    // 🎨 de bewegende achtergrond, per seizoen anders
    function teken(t) {
        const W = doek.width = innerWidth, H = doek.height = innerHeight, cx = W / 2, cy = H * 0.45; g.clearRect(0, 0, W, H);
        if (S[6] === 'portaal') for (let r = 0; r < 7; r++) { g.strokeStyle = r % 2 ? S[4] : S[5]; g.globalAlpha = 0.25 - r * 0.025; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, 120 + r * 45 + Math.sin(t / 600 + r) * 10, 60 + r * 25, t / 2000 * (r % 2 ? 1 : -1), 0, 6.3); g.stroke(); }
        deeltjes.forEach(d => {
            g.globalAlpha = 0.7;
            if (S[6] === 'sneeuw') { d.y = (d.y + d.v * 0.002) % 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(d.x * W + Math.sin(t / 900 + d.h) * 20, d.y * H, d.s, 0, 6.3); g.fill(); }
            else if (S[6] === 'sterren') { g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t / 700 + d.h)); g.fillStyle = d.h > 3 ? S[4] : '#fff'; g.fillRect(d.x * W, d.y * H, d.s, d.s); }
            else if (S[6] === 'vonken') { d.y -= d.v * 0.003; if (d.y < 0) { d.y = 1; d.x = Math.random(); } g.fillStyle = d.h > 3 ? S[4] : S[5]; g.fillRect(d.x * W, d.y * H, d.s, d.s * 2); }
            else if (S[6] === 'bubbels') { d.y -= d.v * 0.0015; if (d.y < 0) d.y = 1; g.strokeStyle = S[4]; g.beginPath(); g.arc(d.x * W + Math.sin(t / 700 + d.h) * 12, d.y * H, d.s * 3, 0, 6.3); g.stroke(); }
            else if (S[6] === 'glitch') { if (Math.random() < 0.05) { d.x = Math.random(); d.y = Math.random(); } g.globalAlpha = 0.35; g.fillStyle = d.h > 3 ? S[4] : S[5]; g.fillRect(d.x * W, d.y * H, d.s * 18, d.s * 3); }
            else if (S[6] === 'ogen') { const open = Math.sin(t / 900 + d.h * 3) > -0.9; if (d.h < 1.2 && open) { g.fillStyle = S[4]; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(d.x * W, d.y * H, 9, 4, 0, 0, 6.3); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(d.x * W, d.y * H, 2.5, 0, 6.3); g.fill(); } }
            else { d.y = (d.y + d.v * 0.001) % 1; g.fillStyle = S[4]; g.fillRect(d.x * W, d.y * H, d.s, d.s); }
        });
        g.globalAlpha = 1;
    }
    let klaar = false, voortgang = 0; const begin = performance.now();
    (function stap(t) { if (!laag.isConnected) return; teken(t); voortgang = Math.min(klaar ? 100 : 90, voortgang + (klaar ? 8 : Math.random() * 3)); balk.style.width = voortgang + '%'; requestAnimationFrame(stap); })(0);
    const weg = () => { klaar = true; const wacht = Math.max(0, 1600 - (performance.now() - begin)); setTimeout(() => { balk.style.width = '100%'; laag.style.opacity = 0; laag.style.pointerEvents = 'none'; setTimeout(() => { clearInterval(tipTik); laag.remove(); }, 650); }, wacht + 300); };
    if (document.readyState === 'complete') weg(); else addEventListener('load', weg);
    setTimeout(() => { if (laag.isConnected) weg(); }, 12000);   // (nooit langer dan 12 seconden)
})();
