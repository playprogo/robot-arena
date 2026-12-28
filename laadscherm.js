'use strict';
// =====================================================================
// ⏳ HET LAADSCHERM: als je Robot Arena opent, zie je eerst een (nep) laadscherm met een poster van het seizoen.
//   Is het laden klaar? Dan klik je op ▶ PLAY. Elk seizoen heeft een EIGEN poster (hetzelfde thema als de lobby,
//   maar een ander plaatje): een 2D-tekening op een <canvas> die beweegt.
//   (Dit bestand laadt als een van de eersten, direct na seizoenklok.js.)
// =====================================================================
const LAAD_SEIZOENEN = {   // [chapter, season, naam, achtergrond-kleuren, kleur 1, kleur 2, poster]
    '2026-12': [1, 1, 'THE RIFT', ['#1a0533', '#6b21a8', '#05020c'], '#a855f7', '#22d3ee', 'rift'],
    '2027-01': [1, 2, 'THE FROZEN CORE', ['#0c1e3a', '#0284c7', '#020617'], '#7dd3fc', '#ffffff', 'ijs'],
    '2027-02': [1, 3, 'THE MOTHERSHIP', ['#000000', '#14532d', '#000000'], '#4ade80', '#a3e635', 'ufo'],
    '2027-03': [1, 4, 'THE FINAL BATTLE', ['#2a0505', '#c2410c', '#0c0a09'], '#facc15', '#ef4444', 'kroon'],
    '2027-04': [2, 1, 'NEO KINGDOM', ['#0b1a2e', '#1e40af', '#020617'], '#facc15', '#22d3ee', 'kasteel'],
    '2027-05': [2, 2, 'GLITCH CITY', ['#000000', '#166534', '#000000'], '#22c55e', '#e879f9', 'glitch'],
    '2027-06': [2, 3, 'OCEAN OF CODE', ['#021c22', '#0d9488', '#021c22'], '#2dd4bf', '#facc15', 'oceaan'],
    '2027-07': [2, 4, 'THE REBOOT', ['#052e16', '#ca8a04', '#020617'], '#facc15', '#22c55e', 'reboot'],
    '2027-08': [3, 1, 'SOMETHING\'S WRONG WITH BOB', ['#000000', '#422006', '#000000'], '#facc15', '#22c55e', 'ogen'],
    '2027-09': [3, 2, 'TIME RIFTS', ['#0a1628', '#0369a1', '#020617'], '#38bdf8', '#facc15', 'klokken'],
    '2027-10': [3, 3, 'UNMASKED', ['#0b1120', '#3730a3', '#020617'], '#22d3ee', '#c084fc', 'masker'],
    '2027-11': [3, 4, 'OMEGA BOB', ['#140b02', '#b45309', '#050301'], '#facc15', '#ef4444', 'omega'],
    '2027-12': [4, 1, 'THE RED EYE', ['#000000', '#450a0a', '#000000'], '#ef4444', '#f8fafc', 'iris'],
    '2028-01': [4, 2, 'DELETE MODE', ['#000000', '#1f2937', '#000000'], '#ef4444', '#64748b', 'wissen'],
    '2028-02': [4, 3, 'THE SERVER CORE', ['#020617', '#0e7490', '#020617'], '#22d3ee', '#ef4444', 'servers'],
    '2028-03': [4, 4, 'REBOOT IRIS', ['#0b1120', '#2563eb', '#020617'], '#3b82f6', '#f8fafc', 'irisblauw']
};
const LAAD_TIPS = [
    'Hold SPACE to fly with your jetpack!', 'Press 1-6 to switch weapons.', 'The daily shop changes every day at midnight.', 'Every Saturday at 15:00 and 20:00 there is a ⚡ MINI-EVENT!',
    'Watch old live shows in the 🎬 THEATER.', 'A 💎 Mythic Bolt drops 1 in 10,000 times. Follow the light beam!', 'Win matches to fill your 🏆 trophy path.', 'Your weekly 🎁 chest is free every Monday.',
    'Bob can join your squad. Invite him from your friends list!', 'Play with friends: press ➕ in the lobby.', 'Upgrades make your weapons stronger.', 'At the end of every season: a LIVE SHOW in both games!'
];
const LAAD_STAPPEN = ['Booting robot brains', 'Polishing lasers', 'Charging jetpacks', 'Loading the arena', 'Waking up Bob', 'Spawning enemies', 'Counting bolts', 'Almost there'];

/** ⏳ toon een laadscherm. opties: { play: true = met een ▶ PLAY-knop, duur: ms, tekst: 'LOADING MATCH', klaar() } */
function raToonLaadscherm(opties = {}) {
    const metPlay = !!opties.play;
    document.getElementById('laadScherm')?.remove();
    let sid = typeof mmSeizoenId === 'function' ? mmSeizoenId() : '2026-12';
    try { const p = localStorage.getItem('robotarena_preview'); if (p && LAAD_SEIZOENEN[p] && (localStorage.getItem('robotarena_early') === '1')) sid = p; } catch (e) { /* */ }   // (early access: het seizoen dat je bekijkt)
    const S = LAAD_SEIZOENEN[sid] || LAAD_SEIZOENEN['2026-12'];
    const [chapter, season, naam, lucht, k1, k2, poster] = S;

    const scherm = document.createElement('div'); scherm.id = 'laadScherm';
    scherm.innerHTML = `<canvas id="laadDoek"></canvas>
        <div class="laadTitel"><div class="laadLogo">ROBOT <span>ARENA</span></div><div class="mmStudio" style="font:700 12px/1.5 Inter,Arial,sans-serif;letter-spacing:3px;text-transform:none;color:#e2e8f0;-webkit-text-fill-color:#e2e8f0;text-shadow:0 1px 3px #000;opacity:.85;margin:4px 0 8px;text-align:center">BY M&amp;M STUDIOS · © 2026</div><div class="laadSeizoen">CHAPTER ${chapter} • SEASON ${season}</div><div class="laadNaam">${naam}</div></div>
        <div class="laadOnder"><div class="laadTip" id="laadTip"></div><div class="laadBalk"><i id="laadVul"></i></div><div class="laadStap" id="laadStap">${opties.tekst ? opties.tekst + "..." : "Starting..."}</div>
        <button id="laadPlay" class="verborgen">▶ PLAY</button></div>`;
    const css = document.createElement('style');
    css.textContent = `#laadScherm { position: fixed; inset: 0; z-index: 99990; background: ${lucht[2]}; color: #fff; font-family: Orbitron, system-ui, sans-serif; overflow: hidden; transition: opacity .6s; }
        #laadScherm.weg { opacity: 0; pointer-events: none; }
        #laadDoek { position: absolute; inset: 0; width: 100%; height: 100%; }
        .laadTitel { position: absolute; left: 0; right: 0; top: 7vh; text-align: center; text-shadow: 0 4px 20px rgba(0,0,0,.8); }
        .laadLogo { font-weight: 900; font-size: clamp(28px, 6vw, 64px); letter-spacing: 6px; color: #e2e8f0; } .laadLogo span { color: ${k1}; text-shadow: 0 0 24px ${k1}; }
        .laadSeizoen { margin-top: 10px; font-size: clamp(11px, 1.6vw, 16px); letter-spacing: 6px; color: ${k2}; }
        .laadNaam { margin-top: 6px; font-weight: 900; font-size: clamp(20px, 4vw, 44px); letter-spacing: 4px; color: #fff; text-shadow: 0 0 30px ${k1}, 0 4px 14px #000; }
        .laadOnder { position: absolute; left: 50%; bottom: 7vh; transform: translateX(-50%); width: min(560px, 88vw); text-align: center; }
        .laadTip { font-family: system-ui, sans-serif; font-size: 15px; color: #e2e8f0; min-height: 22px; margin-bottom: 12px; text-shadow: 0 2px 8px #000; }
        .laadBalk { height: 12px; border-radius: 6px; background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.25); overflow: hidden; }
        .laadBalk i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, ${k1}, ${k2}); box-shadow: 0 0 14px ${k1}; transition: width .25s; }
        .laadStap { margin-top: 8px; font-size: 12px; letter-spacing: 3px; color: #cbd5e1; }
        #laadPlay { margin-top: 4px; padding: 16px 64px; border: 0; border-radius: 16px; font: 900 26px Orbitron, sans-serif; letter-spacing: 6px; color: #0b1020; cursor: pointer;
            background: linear-gradient(90deg, ${k1}, ${k2}); box-shadow: 0 0 30px ${k1}; animation: laadPuls 1.2s ease-in-out infinite; }
        #laadPlay.verborgen { display: none; }
        @keyframes laadPuls { 50% { transform: scale(1.06); box-shadow: 0 0 50px ${k1}; } }`;
    css.id = 'laadSchermCss'; document.getElementById('laadSchermCss')?.remove(); document.head.appendChild(css);
    (document.body || document.documentElement).appendChild(scherm);

    // 💡 tips die wisselen
    let tipNr = Math.floor(Math.random() * LAAD_TIPS.length);
    const tip = () => { document.getElementById('laadTip').textContent = '💡 ' + LAAD_TIPS[tipNr++ % LAAD_TIPS.length]; };
    tip(); const tipTimer = setInterval(tip, 3500);

    // ⏳ het nep-laden: minstens 4 seconden (of opties.duur), en pas klaar als de echte pagina ook klaar is
    const start = performance.now(), MIN = opties.duur || 4000;
    const weg = () => { scherm.classList.add('weg'); clearInterval(tipTimer); setTimeout(() => { scherm.remove(); laadAan = false; if (opties.klaar) try { opties.klaar(); } catch (e) { /* */ } }, 600); };
    let paginaKlaar = document.readyState === 'complete';
    addEventListener('load', () => { paginaKlaar = true; });
    const laadTimer = setInterval(() => {
        const t = performance.now() - start;
        let p = Math.min(1, t / MIN); if (!paginaKlaar) p = Math.min(p, 0.9);
        p = p < 1 ? Math.floor(p * 100) / 100 : 1;
        document.getElementById('laadVul').style.width = (p * 100) + '%';
        document.getElementById('laadStap').textContent = p < 1 ? `${opties.tekst || LAAD_STAPPEN[Math.min(LAAD_STAPPEN.length - 1, Math.floor(p * LAAD_STAPPEN.length))].toUpperCase()}... ${Math.round(p * 100)}%` : 'READY!';
        if (p >= 1 && !metPlay) { clearInterval(laadTimer); weg(); return; }   // (zonder PLAY-knop: vanzelf verder)
        if (p >= 1) {
            clearInterval(laadTimer);
            document.querySelector('.laadBalk').style.display = 'none';
            document.getElementById('laadStap').style.display = 'none';
            document.getElementById('laadPlay').classList.remove('verborgen');
        }
    }, 100);
    document.getElementById('laadPlay').addEventListener('click', e => {
        e.stopPropagation();
        try { sessionStorage.setItem('ra_laad_gezien', '1'); } catch (er) { /* */ }   // (dit tabblad heeft het laadscherm gehad)
        weg();
    });

    // 🎨 DE POSTER: elk seizoen tekent iets anders
    const doek = document.getElementById('laadDoek'), ctx = doek.getContext('2d');
    let laadAan = true, deeltjes = [];
    const r = (a, b) => a + Math.random() * (b - a);
    function grootte() { doek.width = innerWidth * Math.min(2, devicePixelRatio || 1); doek.height = innerHeight * Math.min(2, devicePixelRatio || 1); }
    grootte(); addEventListener('resize', grootte);
    for (let i = 0; i < 90; i++) deeltjes.push({ x: Math.random(), y: Math.random(), s: r(1, 3.5), v: r(0.02, 0.08), f: Math.random() * 6 });
    const gloed = (x, y, rad, kleur, a = 0.5) => { const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, kleur); g.addColorStop(1, 'transparent'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); ctx.globalAlpha = 1; };
    const robotje = (x, y, s, kleur, oog) => {   // een silhouet van een robot (voor op de poster)
        ctx.fillStyle = kleur;
        ctx.fillRect(x - s * 0.3, y - s * 1.0, s * 0.6, s * 0.65); ctx.fillRect(x - s * 0.22, y - s * 1.45, s * 0.44, s * 0.4);
        ctx.fillRect(x - s * 0.25, y - s * 0.35, s * 0.17, s * 0.35); ctx.fillRect(x + s * 0.08, y - s * 0.35, s * 0.17, s * 0.35);
        ctx.fillRect(x - s * 0.45, y - s * 0.95, s * 0.12, s * 0.5); ctx.fillRect(x + s * 0.33, y - s * 0.95, s * 0.12, s * 0.5);
        if (oog) { ctx.fillStyle = oog; ctx.shadowColor = oog; ctx.shadowBlur = 12; ctx.fillRect(x - s * 0.16, y - s * 1.3, s * 0.32, s * 0.07); ctx.shadowBlur = 0; }
    };
    const POSTERS = {
        rift(t, w, h) {   // 🌀 een scheur in de lucht, met de Rift Hunter ervoor
            const cx = w / 2, cy = h * 0.45, R = Math.min(w, h) * 0.28;
            gloed(cx, cy, R * 2, k1, 0.4);
            for (let i = 0; i < 6; i++) { ctx.strokeStyle = i % 2 ? k2 : k1; ctx.lineWidth = 3; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(cx, cy, R * (1 - i * 0.13), R * 0.45 * (1 - i * 0.13), t * (0.3 + i * 0.1) * (i % 2 ? 1 : -1), 0, Math.PI * 2); ctx.stroke(); }
            ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.3, R * 0.12, t * 0.2, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = k2; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = i * 0.9; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.45); ctx.lineTo(cx + Math.cos(a) * R * 1.5, cy + Math.sin(a) * R * 0.8 + Math.sin(t + i) * 6); ctx.stroke(); }
            ctx.fillStyle = '#05020c'; ctx.beginPath(); ctx.moveTo(cx - R * 0.25, h); ctx.lineTo(cx - R * 0.12, h * 0.62); ctx.lineTo(cx, h * 0.57); ctx.lineTo(cx + R * 0.12, h * 0.62); ctx.lineTo(cx + R * 0.25, h); ctx.fill();   // de capuchon-jager
            ctx.fillStyle = k2; ctx.shadowColor = k2; ctx.shadowBlur = 14; ctx.fillRect(cx - 14, h * 0.635, 28, 4); ctx.shadowBlur = 0;
        },
        ijs(t, w, h) {   // ❄️ een gigantisch ijskristal met bevroren robots
            const cx = w / 2, cy = h * 0.6, H = Math.min(w, h) * 0.3;
            gloed(cx, cy, H * 1.6, '#38bdf8', 0.35);
            ctx.save(); ctx.translate(cx, cy + Math.sin(t) * 6); ctx.rotate(Math.sin(t * 0.4) * 0.05);
            ctx.fillStyle = 'rgba(125,211,252,.55)'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, -H); ctx.lineTo(H * 0.35, 0); ctx.lineTo(0, H * 0.7); ctx.lineTo(-H * 0.35, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, -H); ctx.lineTo(0, H * 0.7); ctx.moveTo(-H * 0.35, 0); ctx.lineTo(H * 0.35, 0); ctx.stroke(); ctx.restore();
            [-1, 1].forEach(s => { robotje(cx + s * w * 0.3, h * 0.95, Math.min(w, h) * 0.15, 'rgba(186,230,253,.5)', '#e0f2fe'); });
        },
        ufo(t, w, h) {   // 👽 het moederschip boven een stad, met een trekstraal
            const cx = w / 2 + Math.sin(t * 0.5) * w * 0.05, cy = h * 0.32, R = Math.min(w, h) * 0.3;
            ctx.fillStyle = 'rgba(74,222,128,.15)'; ctx.beginPath(); ctx.moveTo(cx - R * 0.2, cy); ctx.lineTo(cx + R * 0.2, cy); ctx.lineTo(cx + R * 0.6, h); ctx.lineTo(cx - R * 0.6, h); ctx.fill();
            ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.22, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(134,239,172,.7)'; ctx.beginPath(); ctx.ellipse(cx, cy - R * 0.12, R * 0.38, R * 0.25, 0, Math.PI, 0); ctx.fill();
            for (let i = 0; i < 12; i++) { ctx.fillStyle = Math.sin(t * 5 + i) > 0 ? '#facc15' : k1; ctx.beginPath(); ctx.arc(cx - R * 0.85 + i * R * 0.155, cy + R * 0.05, 4, 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = '#030a05'; for (let i = 0; i < 22; i++) { const bw = w / 22, bh = h * (0.08 + ((i * 37) % 11) / 40); ctx.fillRect(i * bw, h - bh, bw - 3, bh); }
            ctx.fillStyle = '#facc15'; for (let i = 0; i < 40; i++) if ((i * 7 + Math.floor(t)) % 5) ctx.fillRect((i * 97) % w, h - ((i * 53) % (h * 0.15)) - 8, 3, 3);
        },
        kroon(t, w, h) {   // 👑 Evil Bob in zijn laatste vorm, met een kroon en lava
            const cx = w / 2, cy = h * 0.5, S = Math.min(w, h) * 0.32;
            gloed(cx, h, h * 0.8, '#f97316', 0.6);
            ctx.fillStyle = '#18181b'; ctx.fillRect(cx - S * 0.6, cy - S * 0.4, S * 1.2, S * 0.9);
            ctx.fillStyle = '#ef4444'; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 25; [-1, 1].forEach(s => { ctx.save(); ctx.translate(cx + s * S * 0.25, cy - S * 0.05); ctx.rotate(s * 0.35); ctx.fillRect(-S * 0.15, -S * 0.05, S * 0.3, S * 0.1); ctx.restore(); }); ctx.shadowBlur = 0;
            ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(cx - S * 0.5, cy - S * 0.4); for (let i = 0; i <= 4; i++) { ctx.lineTo(cx - S * 0.5 + i * S * 0.25, cy - S * (i % 2 ? 0.55 : 0.85)); } ctx.lineTo(cx + S * 0.5, cy - S * 0.4); ctx.fill();
            ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h * 0.9 + Math.sin(x / 50 + t * 2) * 10); ctx.lineTo(w, h); ctx.fill();
        },
        kasteel(t, w, h) {   // 🏰 een neon-kasteel (Neo Kingdom)
            const base = h * 0.82; ctx.fillStyle = '#0f172a';
            [[0.25, 0.3], [0.38, 0.45], [0.5, 0.6], [0.62, 0.45], [0.75, 0.3]].forEach(([x, hh]) => { const bx = w * x, bw = w * 0.09; ctx.fillRect(bx - bw / 2, base - h * hh, bw, h * hh); for (let i = 0; i < 3; i++) ctx.fillRect(bx - bw / 2 + i * bw * 0.4, base - h * hh - 14, bw * 0.2, 14); });
            ctx.strokeStyle = k2; ctx.shadowColor = k2; ctx.shadowBlur = 16; ctx.lineWidth = 3;
            [[0.25, 0.3], [0.38, 0.45], [0.5, 0.6], [0.62, 0.45], [0.75, 0.3]].forEach(([x, hh], i) => { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2 + i); ctx.strokeRect(w * x - w * 0.045, base - h * hh, w * 0.09, h * hh); });
            ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.fillStyle = k1; ctx.fillRect(w * 0.5 - 2, base - h * 0.6 - 60, 4, 46); ctx.beginPath(); ctx.moveTo(w * 0.5 + 2, base - h * 0.6 - 60); ctx.lineTo(w * 0.5 + 40 + Math.sin(t * 3) * 5, base - h * 0.6 - 50); ctx.lineTo(w * 0.5 + 2, base - h * 0.6 - 40); ctx.fill();
        },
        glitch(t, w, h) {   // 👾 Glitch City: flikkerende pixel-gebouwen
            for (let i = 0; i < 14; i++) {
                const bw = w / 14, bh = h * (0.25 + ((i * 31) % 9) / 18), x = i * bw + (Math.sin(t * 13 + i) > 0.95 ? r(-10, 10) : 0);
                ctx.fillStyle = '#03140a'; ctx.fillRect(x, h - bh, bw - 4, bh);
                for (let y = h - bh + 10; y < h - 10; y += 18) for (let xx = x + 6; xx < x + bw - 12; xx += 14) if ((xx * 3 + y + Math.floor(t * 4) * 7) % 5 < 2) { ctx.fillStyle = (xx + y) % 3 ? k1 : k2; ctx.fillRect(xx, y, 6, 8); }
            }
            if (Math.sin(t * 7) > 0.8) { ctx.fillStyle = 'rgba(232,121,249,.25)'; ctx.fillRect(0, r(0, h), w, r(4, 30)); }
        },
        oceaan(t, w, h) {   // 🌊 een zee van code, met een surfplank
            for (let l = 0; l < 4; l++) {
                ctx.fillStyle = l % 2 ? 'rgba(45,212,191,.35)' : 'rgba(13,148,136,.5)';
                ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 16) ctx.lineTo(x, h * (0.55 + l * 0.1) + Math.sin(x / (80 + l * 20) + t * (1 + l * 0.3)) * (20 - l * 3)); ctx.lineTo(w, h); ctx.fill();
            }
            ctx.font = `700 ${Math.round(h * 0.025)}px monospace`; ctx.fillStyle = '#ccfbf1'; for (let i = 0; i < 30; i++) ctx.fillText((i * 7 + Math.floor(t * 3)) % 2 ? '1' : '0', (i * 131 + t * 40) % w, h * 0.6 + ((i * 71) % (h * 0.35)));
            const sx = w * 0.5 + Math.sin(t * 0.8) * w * 0.15, sy = h * 0.62 + Math.sin(sx / 80 + t) * 20 - 20;
            const U = Math.min(w, h); ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(t) * 0.15); ctx.fillStyle = k2; ctx.beginPath(); ctx.ellipse(0, 0, U * 0.17, U * 0.03, 0, 0, Math.PI * 2); ctx.fill(); robotje(0, -U * 0.02, U * 0.16, '#0f766e', '#99f6e4'); ctx.restore();
        },
        reboot(t, w, h) {   // 🔄 een groot gouden reboot-teken dat draait
            const cx = w / 2, cy = h * 0.5, R = Math.min(w, h) * 0.25;
            gloed(cx, cy, R * 2, k1, 0.4);
            ctx.lineWidth = R * 0.18; ctx.lineCap = 'round'; ctx.strokeStyle = k1; ctx.shadowColor = k1; ctx.shadowBlur = 30;
            ctx.beginPath(); ctx.arc(cx, cy, R, t * 1.5 + 0.6, t * 1.5 + Math.PI * 2 - 0.3); ctx.stroke();
            ctx.fillStyle = k1; const a = t * 1.5 + 0.6; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, R * 0.16, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0; ctx.fillStyle = k2; ctx.fillRect(cx - R * 0.09, cy - R * 0.75, R * 0.18, R * 0.75);
        },
        ogen(t, w, h) {   // 👀 gouden ogen in het donker (er is iets mis met Bob...)
            for (let i = 0; i < 9; i++) {
                const x = w * (0.12 + ((i * 37) % 80) / 100), y = h * (0.2 + ((i * 53) % 60) / 100), knip = Math.sin(t * 1.3 + i * 2) > 0.92 ? 0.1 : 1, s = Math.min(w, h) * (0.015 + (i % 3) * 0.01);
                ctx.fillStyle = i === 4 ? k2 : k1; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 20;
                [-1, 1].forEach(z => { ctx.beginPath(); ctx.ellipse(x + z * s * 1.6, y, s, s * 0.45 * knip, 0, 0, Math.PI * 2); ctx.fill(); });
            }
            ctx.shadowBlur = 0; robotje(w / 2, h * 0.98, Math.min(w, h) * 0.3, '#0c0a03', '#facc15');
        },
        klokken(t, w, h) {   // ⏳ zwevende klokken die allemaal anders lopen
            for (let i = 0; i < 7; i++) {
                const x = w * (0.15 + i * 0.12), y = h * (0.35 + Math.sin(t * 0.7 + i) * 0.08 + (i % 2) * 0.15), R = Math.min(w, h) * (0.05 + (i % 3) * 0.025);
                ctx.strokeStyle = i % 2 ? k1 : k2; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(10,22,40,.85)';
                ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                const v = t * (i % 2 ? 2 : -1.5) * (1 + i * 0.3);
                [[R * 0.8, v], [R * 0.5, v / 12]].forEach(([l, a]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); ctx.stroke(); });
            }
        },
        masker(t, w, h) {   // 🎭 het masker van de Rift Hunter, half weg
            const cx = w / 2, cy = h * 0.48, S = Math.min(w, h) * 0.3;
            gloed(cx, cy, S * 1.8, k2, 0.3);
            ctx.fillStyle = '#1e1b4b'; ctx.beginPath(); ctx.ellipse(cx, cy, S * 0.55, S * 0.7, 0, 0, Math.PI * 2); ctx.fill();
            const open = (Math.sin(t * 0.6) + 1) / 2;
            ctx.save(); ctx.translate(cx + open * S * 0.4, cy); ctx.rotate(open * 0.3); ctx.fillStyle = '#e2e8f0';
            ctx.beginPath(); ctx.ellipse(0, 0, S * 0.5, S * 0.65, 0, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.fillStyle = '#0b1120'; ctx.beginPath(); ctx.ellipse(S * 0.2, -S * 0.12, S * 0.1, S * 0.05, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            ctx.fillStyle = k1; ctx.shadowColor = k1; ctx.shadowBlur = 18; ctx.beginPath(); ctx.ellipse(cx - S * 0.2, cy - S * 0.12, S * 0.09, S * 0.04, 0, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        },
        omega(t, w, h) {   // Ω een enorm Omega-teken met bliksems
            const cx = w / 2, cy = h * 0.52, S = Math.min(w, h) * 0.45;
            gloed(cx, cy, S * 1.4, k1, 0.35);
            ctx.font = `900 ${Math.round(S)}px Orbitron, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = k1; ctx.shadowColor = k2; ctx.shadowBlur = 30 + Math.sin(t * 3) * 15; ctx.fillText('Ω', cx, cy); ctx.shadowBlur = 0; ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
            if (Math.sin(t * 4) > 0.6) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); let x = r(0, w), y = 0; ctx.moveTo(x, y); while (y < h * 0.6) { x += r(-40, 40); y += r(30, 60); ctx.lineTo(x, y); } ctx.stroke(); }
        },
        iris(t, w, h) {   // 👁️ het rode oog dat alles scant
            const cx = w / 2, cy = h * 0.45, R = Math.min(w, h) * 0.3;
            ctx.fillStyle = '#0f0505'; ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.4, R * 0.7, 0, 0, Math.PI * 2); ctx.fill();
            const kx = cx + Math.sin(t * 0.7) * R * 0.5, g = ctx.createRadialGradient(kx, cy, 2, kx, cy, R * 0.55);
            g.addColorStop(0, '#fff'); g.addColorStop(0.25, k1); g.addColorStop(1, '#450a0a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(kx, cy, R * 0.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(kx, cy, R * 0.15, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(239,68,68,.12)'; ctx.beginPath(); ctx.moveTo(kx, cy); ctx.lineTo(kx - R * 0.6, h); ctx.lineTo(kx + R * 0.6, h); ctx.fill();   // de scan-straal
        },
        wissen(t, w, h) {   // 🗑️ blokken die gewist worden (vallen uit elkaar)
            const n = 12, s = Math.min(w, h) * 0.05, ox = w / 2 - n * s / 2, oy = h * 0.3;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const weg = ((i + j * 3 + Math.floor(t * 3)) % 17) / 17, val = Math.max(0, (t * 0.3 + (i + j) / 24) % 1.5 - 1);
                ctx.globalAlpha = 1 - val * 2; ctx.fillStyle = weg > 0.8 ? k1 : '#374151'; ctx.fillRect(ox + i * s, oy + j * s + val * h, s - 2, s - 2);
            }
            ctx.globalAlpha = 1; ctx.fillStyle = k1; ctx.font = `900 ${Math.round(s * 0.9)}px monospace`; ctx.textAlign = 'center'; ctx.fillText('DELETING...', w / 2, oy - 20); ctx.textAlign = 'start';
        },
        servers(t, w, h) {   // 🖥️ rijen servers met knipperlichtjes
            for (let k = 0; k < 6; k++) {
                const x = w * (0.08 + k * 0.155), kw = w * 0.12, top = h * 0.25;
                ctx.fillStyle = '#0f172a'; ctx.fillRect(x, top, kw, h * 0.65); ctx.strokeStyle = '#1e293b'; ctx.strokeRect(x, top, kw, h * 0.65);
                for (let y = top + 12; y < top + h * 0.63; y += 22) { ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 6, y, kw - 12, 14); for (let l = 0; l < 4; l++) { ctx.fillStyle = Math.sin(t * 6 + k * 3 + y + l * 2) > 0.3 ? (l === 3 ? k2 : k1) : '#334155'; ctx.fillRect(x + 10 + l * 9, y + 5, 5, 5); } }
            }
        },
        irisblauw(t, w, h) {   // 💙 het oog van IRIS is blauw geworden, met hartjes
            const cx = w / 2, cy = h * 0.45, R = Math.min(w, h) * 0.28;
            gloed(cx, cy, R * 2, k1, 0.4);
            ctx.fillStyle = '#0b1120'; ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.3, R * 0.68, 0, 0, Math.PI * 2); ctx.fill();
            const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, R * 0.55); g.addColorStop(0, '#fff'); g.addColorStop(0.3, k1); g.addColorStop(1, '#172554');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2); ctx.fill();
            ctx.font = `${Math.round(R * 0.25)}px serif`; ctx.textAlign = 'center';
            for (let i = 0; i < 8; i++) { const a = t * 0.5 + i / 8 * Math.PI * 2; ctx.fillText('💙', cx + Math.cos(a) * R * 1.6, cy + Math.sin(a) * R * 0.9); }
            ctx.textAlign = 'start';
        }
    };
    function teken() {
        if (!laadAan) return;
        const w = doek.width, h = doek.height, t = performance.now() / 1000;
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, lucht[0]); g.addColorStop(0.55, lucht[1]); g.addColorStop(1, lucht[2]);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        deeltjes.forEach(d => { d.y -= d.v * 0.016 * (poster === 'ijs' ? -1 : 1); if (d.y < -0.02) d.y = 1.02; if (d.y > 1.02) d.y = -0.02; ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + d.f); ctx.fillStyle = d.f > 3 ? k1 : k2; ctx.fillRect(d.x * w, d.y * h, d.s, d.s); });
        ctx.globalAlpha = 1;
        try { (POSTERS[poster] || POSTERS.rift)(t, w, h); } catch (e) { /* */ }
        const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); v.addColorStop(0, 'transparent'); v.addColorStop(1, 'rgba(0,0,0,.65)');
        ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);   // donkere randjes (zo lijkt het een filmposter)
        requestAnimationFrame(teken);
    }
    teken();
    window.laadSchermPosters = POSTERS;   // (voor Bob, om alle 16 te testen)
}

// 🚀 bij het openen: de eerste keer MET ▶ PLAY. Herlaadt de pagina daarna (🚪 LEAVE, ↻ PLAY AGAIN, MENU...)? Dan een kort laadscherm dat vanzelf doorgaat.
(() => {
    try { if (window.BOB_TEST && !window.BOB_LAADTEST) return; } catch (e) { /* */ }   // (🤖 Bob-tests slaan het laadscherm over)
    let gezien = false; try { gezien = sessionStorage.getItem('ra_laad_gezien') === '1'; } catch (e) { /* */ }
    raToonLaadscherm(gezien ? { play: false, duur: 1600, tekst: 'BACK TO THE LOBBY' } : { play: true });
    // ▶ PLAY in de lobby: een kort laadscherm, en zolang dat er is staat het spel stil (dan schieten de robots je niet al)
    addEventListener('load', () => {
        if (typeof lobbySpelen === 'function') {
            const oudSpelen = lobbySpelen;
            lobbySpelen = function () {
                const r = oudSpelen.apply(this, arguments);   // (eerst echt starten: dan mag de muis meteen vast)
                const m = typeof LOBBY_MODI !== 'undefined' && LOBBY_MODI.find(x => x.id === lobbyKeuze);
                window.raLaadPauze = true;
                raToonLaadscherm({ play: false, duur: 1500, tekst: 'LOADING ' + (m ? m.naam : 'MATCH'), klaar() { window.raLaadPauze = false; } });
                return r;
            };
        }
        if (typeof gameLoop === 'function') {
            const oudLoop = gameLoop;
            gameLoop = function () {
                if (window.raLaadPauze) { requestAnimationFrame(gameLoop); try { klok.getDelta(); } catch (e) { /* */ } return; }   // ⏸️ (even stil)
                return oudLoop.apply(this, arguments);
            };
        }
    });
})();
