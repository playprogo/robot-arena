'use strict';
// =====================================================================
// 🌀 THE RIFT: een LIVE EVENT dat in Robot Arena ÉN Kingdom Defense tegelijk gebeurt (ruim 3 minuten).
// Een admin start het (in één van de twee admin-panelen). Iedereen die op dat moment speelt
// (ook in het menu) ziet hetzelfde, op hetzelfde moment, omdat we rekenen vanaf de STARTTIJD van de server.
//
// Deze klasse (RiftEvent) staat in ALLEBEI de spellen precies hetzelfde. Wat er per spel anders is,
// geef je mee als functies (callbacks): onInvasion, onBoss en onReward.
//
// De TIJDLIJN (seconden):
//   0-20    🚨 alarm, rode rand, schudden, aftellen 5-4-3-2-1
//   20-42   🎬 filmbalken, de lucht scheurt, schokgolf, het portaal knalt open
//   42-80   ☄️ invasie: dingen vallen eruit, meteoren, bliksem
//   80-95   😈 het portaal wordt rood: EVIL BOB kijkt erdoorheen
//   95-125  ⚔️ baasgevecht: laserogen, Evil Bob's levensbalk (tikken = schade!)
//   125-150 🤖 Bob komt je redden: tik om de BOB BEAM op te laden... en FIRE!
//   150-158 💥 het portaal implodeert, witte flits
//   158-185 🎆 vuurwerk, overwinningsmelodie, beloning en aftiteling
// =====================================================================
class RiftEvent {
    static DURATION = 185;   // seconden

    constructor({ side, onInvasion = () => {}, onBoss = () => {}, onReward = () => {}, shakeEl = null, use3d = () => false, onFrame = () => {} }) {
        this.use3d = use3d;       // 🎥 true = het spel tekent het portaal zelf in 3D (dan tekenen wij het niet in 2D)
        this.onFrame = onFrame;   // elke frame: (t, dt) zodat het spel zijn 3D-dingen kan bewegen
        this.side = side;
        this.onInvasion = onInvasion;
        this.onBoss = onBoss;
        this.onReward = onReward;
        this.shakeEl = shakeEl;   // wat er mee schudt (het speelveld)
        this.running = false;
        this.fired = {};          // momenten die maar 1 keer gebeuren
        this.particles = [];      // dingen die uit het portaal vallen
        this.stars = [];          // sterren die het portaal in worden gezogen
        this.meteors = [];
        this.sparks = [];         // vuurwerk
        this.taps = 0;
        this.lastSpawn = 0;
    }

    start(startedAgoMs = 0) {
        if (this.running || startedAgoMs / 1000 > RiftEvent.DURATION - 5) return;
        this.running = true;
        this.t0 = performance.now() - Math.max(0, startedAgoMs);
        this.lastT = this.time();
        this.buildOverlay();
        this.tapListener = () => { const t = this.time(); if ((t > 95 && t < 125) || (t > 128 && t < 146)) this.taps++; };
        addEventListener('pointerdown', this.tapListener, true);   // we tellen tikken, maar het spel krijgt ze ook gewoon
        addEventListener('keydown', this.tapListener, true);
        this.startSound();
        const loop = () => { if (!this.running) return; this.frame(); requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
    }
    time() { return (performance.now() - this.t0) / 1000; }

    buildOverlay() {
        const div = css => { const d = document.createElement('div'); d.style.cssText = css; return d; };
        this.root = div('position:fixed;inset:0;z-index:9000;pointer-events:none;font-family:Orbitron,Rajdhani,system-ui,sans-serif;overflow:hidden;');
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
        this.barTop = div('position:absolute;left:0;right:0;top:0;height:0;background:#000;transition:height .8s;');
        this.barBottom = div('position:absolute;left:0;right:0;bottom:0;height:0;background:#000;transition:height .8s;');
        this.text = div('position:absolute;left:0;right:0;top:60%;text-align:center;color:#fff;text-shadow:0 0 18px #a855f7,0 2px 6px #000;padding:0 16px;');
        this.big = div('position:absolute;left:0;right:0;top:38%;text-align:center;color:#fff;font-weight:900;font-size:clamp(70px,16vw,190px);text-shadow:0 0 40px #ef4444;display:none;');
        this.bar = div('position:absolute;left:50%;transform:translateX(-50%);width:min(460px,80vw);height:22px;border:2px solid #c084fc;border-radius:12px;background:rgba(2,6,23,.7);display:none;');
        this.barLabel = div('position:absolute;left:0;right:0;top:-22px;text-align:center;font-size:12px;letter-spacing:3px;color:#fff;');
        this.barFill = div('height:100%;width:0;border-radius:10px;');
        this.bar.append(this.barFill, this.barLabel);
        this.root.append(this.canvas, this.big, this.text, this.bar, this.barTop, this.barBottom);
        document.body.appendChild(this.root);
        this.ctx = this.canvas.getContext('2d');
    }
    say(title, sub = '', color = '#a855f7') {
        const key = title + sub;
        if (this.lastSay === key) return;
        this.lastSay = key;
        this.text.style.textShadow = `0 0 18px ${color},0 2px 6px #000`;
        this.text.innerHTML = `<div style="font-size:clamp(20px,4.4vw,46px);font-weight:900;letter-spacing:4px">${title}</div><div style="font-size:clamp(12px,2vw,20px);letter-spacing:2px;margin-top:6px;color:#e9d5ff">${sub}</div>`;
    }
    showBar(label, fill, colors, top) {
        this.bar.style.display = 'block';
        this.bar.style.top = top; this.bar.style.bottom = '';
        this.barLabel.textContent = label;
        this.barFill.style.background = colors;
        this.barFill.style.width = `${Math.round(Math.max(0, Math.min(1, fill)) * 100)}%`;
    }
    letterbox(on) { const h = on ? '9vh' : '0'; this.barTop.style.height = h; this.barBottom.style.height = h; }
    shake(power) {
        const el = this.shakeEl;
        const x = (Math.random() - 0.5) * power, y = (Math.random() - 0.5) * power;
        this.canvas.style.transform = `translate(${x}px,${y}px)`;
        if (el) el.style.transform = power > 0.5 ? `translate(${x}px,${y}px)` : '';
    }

    // ---------- 🔁 elke frame ----------
    frame() {
        const t = this.time(), dt = Math.min(0.05, Math.max(0, t - this.lastT)); this.lastT = t;
        const w = this.canvas.width = innerWidth, h = this.canvas.height = innerHeight;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2, cy = h * 0.27, R = Math.min(w, h) * 0.2;
        const d3 = this.use3d();
        try { this.onFrame(t, dt); } catch (e) { /* */ }

        // 🌑 de lucht wordt donker (en aan het einde weer licht)
        const dark = d3 ? (t < 20 ? t / 20 * 0.15 : t < 156 ? 0.15 : Math.max(0, 0.15 * (1 - (t - 156) / 8))) : t < 20 ? 0.15 + t / 20 * 0.3 : t < 156 ? 0.6 : Math.max(0, 0.6 * (1 - (t - 156) / 8));
        ctx.fillStyle = `rgba(10,0,30,${dark})`; ctx.fillRect(0, 0, w, h);

        // 🚨 alarm: een rode knipperende rand
        if (t < 20) {
            const a = (Math.sin(t * 6) * 0.5 + 0.5) * 0.55;
            const g = ctx.createRadialGradient(cx, h / 2, Math.min(w, h) * 0.3, cx, h / 2, Math.max(w, h) * 0.75);
            g.addColorStop(0, 'rgba(239,68,68,0)'); g.addColorStop(1, `rgba(239,68,68,${a})`);
            ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        }
        // ⚡ scheuren (20-34s)
        if (t > 20 && t < 34 && !d3) this.drawCracks(cx, cy, Math.min(1, (t - 20) / 9), R * 2);

        // 🌀 het portaal
        let r = 0;
        if (t >= 32 && t < 38) r = R * this.ease((t - 32) / 6) * 1.15;
        else if (t >= 38 && t < 150) r = R * (1 + Math.sin(t * 3) * 0.04) * (t > 140 ? 1 + Math.sin(t * 40) * 0.05 : 1);
        else if (t >= 150 && t < 154) r = R * (1 - this.ease((t - 150) / 4));
        const evil = t > 80 && t < 150;   // het portaal wordt rood als Evil Bob er is
        if (r > 1 && !d3) { this.updateStars(ctx, w, h, cx, cy, r, dt); this.drawPortal(cx, cy, r, t, evil); }
        // 💫 schokgolven
        [32, 36, 150, 153].forEach(s => { if (t > s && t < s + 1.6) this.drawShockwave(cx, cy, (t - s) / 1.6, Math.max(w, h)); });

        // 😈 Evil Bob in het portaal (80-152s)
        if (t > 80 && t < 152 && !d3) this.drawEvilBob(cx, cy, r, t);
        // 🤖 Bob komt van onderen (125-156s)
        let bobPos = null;
        if (t > 125 && t < 157 && !d3) { const k = this.ease((t - 125) / 4); bobPos = { x: cx, y: h + 80 - (h * 0.3 + 80) * k }; this.drawBob(bobPos.x, bobPos.y, Math.min(w, h) * 0.07, t); }
        // 🔫 de BOB BEAM (146-151s)
        if (t > 146 && t < 151 && bobPos) this.drawBeam(bobPos.x, bobPos.y, cx, cy, t);

        // ☄️ invasie: vallende dingen en meteoren
        if (t > 42 && t < 80 && t - this.lastSpawn > 0.12 && !d3) { this.lastSpawn = t; this.spawn(cx, cy, r); if (Math.random() < 0.25) this.spawnMeteor(w, h); }
        this.updateParticles(ctx, h, dt);
        this.updateMeteors(ctx, dt);
        // 🎆 vuurwerk
        if (t > 158 && t < 180 && Math.random() < dt * 3) this.firework(w, h);
        this.updateSparks(ctx, dt);

        // 💥 witte flits
        if (t > 153 && t < 160) { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (t - 153) / 7)})`; ctx.fillRect(0, 0, w, h); }

        // 📳 schudden
        const power = t < 20 ? (t > 15 ? 3 : 1) : (t > 31 && t < 38) ? 14 : (t > 80 && t < 84) ? 8 : (t > 146 && t < 154) ? 18 : (t > 42 && t < 80) ? 2 : 0;
        this.shake(power);

        this.timeline(t);
        if (t > RiftEvent.DURATION) this.stop();
    }

    timeline(t) {
        const ra = this.side === 'ra';
        this.big.style.display = 'none';
        this.bar.style.display = 'none';
        if (t < 15) this.say('🚨 WARNING: STRANGE ENERGY DETECTED', 'Something is happening in BOTH worlds...', '#ef4444');
        else if (t < 20) {
            this.big.style.display = 'block'; this.big.textContent = String(Math.max(1, 5 - Math.floor((t - 15))));
            this.say('', '');
        } else if (t < 32) this.say('⚡ THE SKY IS CRACKING!', 'Robot Arena and Kingdom Defense are colliding...');
        else if (t < 42) this.say('🌀 THE RIFT IS OPEN!', ra ? 'Something from the Kingdom is coming through...' : 'Something from the Robot Arena is coming through...');
        else if (t < 80) this.say(ra ? '🟢 THE BLOBS ARE HERE!' : '🤖 THE ROBOTS ARE HERE!', ra ? 'Kingdom Defense is leaking into the Arena! Fight back!' : 'Robot Arena is leaking into your Kingdom! Defend!');
        else if (t < 87) this.say('⚠️ THE RIFT IS UNSTABLE...', 'Something BIG is looking through...', '#ef4444');
        else if (t < 95) this.say('😈 EVIL BOB: HAHAHA!', 'BOTH WORLDS WILL BE MINE!', '#ef4444');
        else if (t < 125) {
            const hp = 1 - (t - 95) / 45 - this.taps * 0.006;
            this.showBar(`😈 EVIL BOB • TAP / CLICK TO HIT HIM! (${this.taps})`, hp, 'linear-gradient(90deg,#7f1d1d,#ef4444)', '6%');
            this.say('⚔️ FIGHT EVIL BOB!', ra ? 'Destroy his army in the Arena!' : 'Defend your Kingdom from his army!', '#ef4444');
        } else if (t < 128) this.say('🤖 BOB: HOLD ON, FRIENDS!', 'I\'M COMING!!!', '#22d3ee');
        else if (t < 146) {
            const charge = (t - 128) / 22 + this.taps * 0.004;
            this.showBar(`🔋 BOB BEAM CHARGE • TAP / CLICK! (${this.taps})`, charge, 'linear-gradient(90deg,#22d3ee,#a855f7,#f472b6)', '6%');
            this.say('🤖 BOB: CHARGE MY BOB BEAM!', 'TAP or CLICK as fast as you can!', '#22d3ee');
        } else if (t < 151) this.say('🔫 BOB BEAM: FIIIIRE!!!', '😈 EVIL BOB: NOOOOOOOO!', '#22d3ee');
        else if (t < 158) this.say('', '');
        else if (t < 176) this.say('✨ THE RIFT IS CLOSED!', 'YOU SAVED BOTH WORLDS! 🎁', '#facc15');
        else this.say('M&M STUDIOS PRESENTS: THE RIFT', 'Thanks for playing the live event! 💜', '#f472b6');

        this.letterbox((t > 20 && t < 42) || (t > 80 && t < 95) || (t > 125 && t < 128) || (t > 146 && t < 158) || t > 176);

        // 🔊 geluiden op het juiste moment
        if (t < 15 && Math.floor(t) !== this.lastBeep) { this.lastBeep = Math.floor(t); this.tone(Math.floor(t) % 2 ? 660 : 880, 0.25, 'square', 0.05); }
        if (t >= 15 && t < 20 && Math.floor(t) !== this.lastBeep) { this.lastBeep = Math.floor(t); this.tone(440, 0.4, 'sine', 0.12); }
        this.once('boom1', t >= 32, () => this.boom(1));
        this.once('boom2', t >= 36, () => this.boom(0.7));
        this.once('evil', t >= 87, () => { this.tone(110, 1.5, 'sawtooth', 0.12); this.tone(104, 1.5, 'sawtooth', 0.1); });
        this.once('beam', t >= 146, () => this.tone(220, 4.5, 'sawtooth', 0.08, 1760));
        this.once('implode', t >= 152, () => this.boom(1.4));
        this.once('win', t >= 158, () => this.victoryTune());
        // 💓 een bonzende hartslag tijdens Evil Bob en het baasgevecht
        if (t > 87 && t < 146 && Math.floor(t / 0.75) !== this.lastBeat) { this.lastBeat = Math.floor(t / 0.75); this.tone(55, 0.18, 'sine', 0.25); this.tone(50, 0.15, 'sine', 0.2, 0, 0.18); }

        // 🎮 wat er in het spel gebeurt
        this.once('invasion', t >= 42 && t < 80, () => this.onInvasion());
        this.once('boss', t >= 95 && t < 125, () => this.onBoss());
        this.once('reward', t >= 157, () => { this.stopRumble(); this.onReward(this.taps); });
    }
    once(name, when, what) { if (when && !this.fired[name]) { this.fired[name] = true; try { what(); } catch (e) { /* */ } } }

    // ---------- 🎨 tekenen ----------
    ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
    drawCracks(cx, cy, amount, len) {
        const ctx = this.ctx;
        ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 2.5; ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 16;
        for (let i = 0; i < 9; i++) {
            let x = cx, y = cy; const a = i / 9 * Math.PI * 2 + 0.4;
            ctx.beginPath(); ctx.moveTo(x, y);
            for (let s = 1; s <= 7; s++) { const d = len * amount * s / 7; x = cx + Math.cos(a) * d + Math.sin(s * 7 + i) * 14; y = cy + Math.sin(a) * d * 0.6 + Math.cos(s * 5 + i) * 12; ctx.lineTo(x, y); }
            ctx.stroke();
        }
        ctx.shadowBlur = 0;
    }
    drawShockwave(cx, cy, p, max) {
        const ctx = this.ctx;
        ctx.strokeStyle = `rgba(233,213,255,${1 - p})`; ctx.lineWidth = 10 * (1 - p) + 2;
        ctx.beginPath(); ctx.ellipse(cx, cy, p * max, p * max * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
    }
    drawPortal(cx, cy, r, t, evil) {
        const ctx = this.ctx;
        const c1 = evil ? 'rgba(239,68,68,0.9)' : 'rgba(192,132,252,0.9)', c2 = evil ? 'rgba(251,146,60,0.85)' : 'rgba(34,211,238,0.85)';
        const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.2);
        glow.addColorStop(0, evil ? 'rgba(239,68,68,0.5)' : 'rgba(168,85,247,0.55)'); glow.addColorStop(1, 'rgba(168,85,247,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 2.2, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 11; i++) {
            ctx.strokeStyle = i % 2 ? c2 : c1; ctx.lineWidth = 3 + (i % 3);
            const rr = r * (1 - i * 0.075), start = t * (1.5 + i * 0.4) * (i % 2 ? -1 : 1);
            ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * 0.62, 0, start, start + Math.PI * 1.3); ctx.stroke();
        }
        const hole = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.6);
        hole.addColorStop(0, '#000'); hole.addColorStop(1, 'rgba(30,0,60,0)');
        ctx.fillStyle = hole; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.6, r * 0.37, 0, 0, Math.PI * 2); ctx.fill();
        if (Math.random() < (t > 42 && t < 80 ? 0.2 : 0.07)) {   // ⚡ bliksem
            ctx.strokeStyle = evil ? '#fecaca' : '#f0abfc'; ctx.lineWidth = 2.5; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 12;
            ctx.beginPath(); let x = cx, y = cy; ctx.moveTo(x, y);
            const a = Math.random() * Math.PI * 2;
            for (let s = 0; s < 8; s++) { x += Math.cos(a) * r * 0.4 + (Math.random() - 0.5) * 40; y += Math.sin(a) * r * 0.3 + (Math.random() - 0.5) * 40; ctx.lineTo(x, y); }
            ctx.stroke(); ctx.shadowBlur = 0;
        }
    }
    updateStars(ctx, w, h, cx, cy, r, dt) {   // ✨ sterren worden het portaal in gezogen (een draaikolk)
        if (this.stars.length < 70) this.stars.push({ a: Math.random() * Math.PI * 2, d: Math.max(w, h) * (0.5 + Math.random() * 0.4) });
        ctx.fillStyle = '#f5f3ff';
        this.stars = this.stars.filter(s => {
            s.d -= (120 + 2400 / Math.max(30, s.d)) * dt * 3; s.a += dt * (1.5 + 200 / Math.max(30, s.d));
            if (s.d < r * 0.3) return false;
            const x = cx + Math.cos(s.a) * s.d, y = cy + Math.sin(s.a) * s.d * 0.62;
            ctx.globalAlpha = Math.min(1, s.d / (r * 1.5)); ctx.fillRect(x, y, 2.5, 2.5); ctx.globalAlpha = 1;
            return true;
        });
    }
    drawEvilBob(cx, cy, r, t) {
        const ctx = this.ctx;
        const appear = Math.min(1, (t - 80) / 7) * (t > 148 ? Math.max(0, 1 - (t - 148) / 4) : 1);
        const s = r * 0.9, x = cx + (t > 146 ? (Math.random() - 0.5) * 10 : 0), y = cy + Math.sin(t * 1.5) * 4;
        ctx.save(); ctx.globalAlpha = appear;
        ctx.fillStyle = '#18181b'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;   // het hoofd
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - s * 0.6, y - s * 0.45, s * 1.2, s * 0.9, s * 0.15) : ctx.rect(x - s * 0.6, y - s * 0.45, s * 1.2, s * 0.9); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(x, y - s * 0.45); ctx.lineTo(x, y - s * 0.7); ctx.stroke();   // antenne
        ctx.fillStyle = '#ef4444'; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 25;
        ctx.beginPath(); ctx.arc(x, y - s * 0.72, s * 0.06, 0, Math.PI * 2); ctx.fill();
        [-1, 1].forEach(k => {   // boze ogen (schuin)
            ctx.beginPath(); ctx.moveTo(x + k * s * 0.38, y - s * 0.2); ctx.lineTo(x + k * s * 0.12, y - s * 0.08); ctx.lineTo(x + k * s * 0.38, y + 0.02 * s); ctx.closePath(); ctx.fill();
        });
        ctx.shadowBlur = 0; ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 3; ctx.beginPath();   // gemene grijns
        for (let i = 0; i <= 6; i++) ctx.lineTo(x - s * 0.3 + i * s * 0.1, y + s * 0.22 + (i % 2 ? s * 0.06 : 0));
        ctx.stroke();
        if (t > 95 && t < 125 && Math.random() < 0.05) {   // 🔴 laserogen
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 20;
            const tx = Math.random() * innerWidth, ty = innerHeight * (0.6 + Math.random() * 0.4);
            [-1, 1].forEach(k => { ctx.beginPath(); ctx.moveTo(x + k * s * 0.25, y - s * 0.1); ctx.lineTo(tx, ty); ctx.stroke(); });
            this.tone(1200, 0.15, 'square', 0.03, 300);
        }
        ctx.restore();
    }
    drawBob(x, y, s, t) {
        const ctx = this.ctx;
        ctx.save(); ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 30;
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - s, y - s * 0.8, s * 2, s * 1.6, s * 0.3) : ctx.rect(x - s, y - s * 0.8, s * 2, s * 1.6); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.fillRect(x - s * 0.75, y - s * 0.45, s * 1.5, s * 0.6);
        ctx.fillStyle = '#22d3ee'; [-1, 1].forEach(k => { ctx.beginPath(); ctx.arc(x + k * s * 0.35, y - s * 0.15, s * 0.14, 0, Math.PI * 2); ctx.fill(); });
        ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y + s * 0.25, s * 0.3, 0.2, Math.PI - 0.2); ctx.stroke();   // een lach
        ctx.strokeStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(x, y - s * 0.8); ctx.lineTo(x, y - s * 1.15); ctx.stroke();
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(x, y - s * 1.2, s * 0.12 * (1 + Math.sin(t * 8) * 0.2), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
    drawBeam(x1, y1, x2, y2, t) {
        const ctx = this.ctx, wobble = Math.sin(t * 50) * 6;
        ctx.save(); ctx.lineCap = 'round';
        [[46, 'rgba(34,211,238,0.35)'], [26, 'rgba(165,243,252,0.8)'], [10, '#ffffff']].forEach(([lw, c]) => {
            ctx.strokeStyle = c; ctx.lineWidth = lw + wobble; ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 40;
            ctx.beginPath(); ctx.moveTo(x1, y1 - 20); ctx.lineTo(x2, y2); ctx.stroke();
        });
        ctx.restore();
    }
    spawn(cx, cy, r) {
        const set = this.side === 'ra' ? ['🟢', '🟢', '🟣', '👑', '🏰', '🐉', '🏹'] : ['🤖', '🤖', '🦾', '⚙️', '🚀', '👾', '🔫'];
        this.particles.push({ emoji: set[Math.floor(Math.random() * set.length)], x: cx + (Math.random() - 0.5) * r, y: cy,
            vx: (Math.random() - 0.5) * 320, vy: 40 + Math.random() * 80, size: 18, spin: (Math.random() - 0.5) * 6, rot: 0, life: 4 });
    }
    updateParticles(ctx, h, dt) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        this.particles = this.particles.filter(p => {
            p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt; p.size += 34 * dt; p.life -= dt;
            if (p.life <= 0 || p.y > h + 80) return false;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, p.life);
            ctx.font = `${Math.round(p.size)}px sans-serif`; ctx.fillText(p.emoji, 0, 0); ctx.restore();
            return true;
        });
    }
    spawnMeteor(w, h) { const left = Math.random() < 0.5; this.meteors.push({ x: left ? -50 : w + 50, y: Math.random() * h * 0.4, vx: (left ? 1 : -1) * (500 + Math.random() * 400), vy: 200 + Math.random() * 200, life: 3 }); }
    updateMeteors(ctx, dt) {
        this.meteors = this.meteors.filter(m => {
            m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt;
            const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.18, m.y - m.vy * 0.18);
            g.addColorStop(0, '#fff7ed'); g.addColorStop(0.3, '#fb923c'); g.addColorStop(1, 'rgba(251,146,60,0)');
            ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 0.18, m.y - m.vy * 0.18); ctx.stroke();
            return m.life > 0;
        });
    }
    firework(w, h) {
        const x = w * (0.15 + Math.random() * 0.7), y = h * (0.15 + Math.random() * 0.4);
        const kleur = ['#f472b6', '#22d3ee', '#facc15', '#4ade80', '#a78bfa', '#fb923c'][Math.floor(Math.random() * 6)];
        for (let i = 0; i < 60; i++) { const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 220; this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.4, kleur }); }
        this.tone(180 + Math.random() * 80, 0.3, 'triangle', 0.08, 60);
    }
    updateSparks(ctx, dt) {
        this.sparks = this.sparks.filter(s => {
            s.vy += 90 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
            ctx.globalAlpha = Math.max(0, s.life / 1.4); ctx.fillStyle = s.kleur; ctx.fillRect(s.x, s.y, 3, 3); ctx.globalAlpha = 1;
            return s.life > 0;
        });
    }

    // ---------- 🔊 geluid (allemaal gemaakt met de Web Audio API, geen geluidsbestanden) ----------
    startSound() {
        try {
            this.audio = new (window.AudioContext || window.webkitAudioContext)();
            const osc = this.audio.createOscillator(), gain = this.audio.createGain();
            osc.type = 'sawtooth'; osc.frequency.value = 40;
            gain.gain.value = 0.0001; gain.gain.exponentialRampToValueAtTime(0.05, this.audio.currentTime + 20);
            osc.connect(gain); gain.connect(this.audio.destination); osc.start();
            this.rumble = { osc, gain };
        } catch (e) { this.audio = null; }
    }
    tone(freq, dur, type = 'sine', vol = 0.1, toFreq = 0, delay = 0) {
        if (!this.audio) return;
        try {
            const a = this.audio, t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
            o.type = type; o.frequency.setValueAtTime(freq, t);
            if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
            g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
            o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
        } catch (e) { /* */ }
    }
    boom(power) {   // 💥 een knal: ruis die snel zachter wordt
        if (!this.audio) return;
        try {
            const a = this.audio, len = a.sampleRate * 1.5, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
            const src = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
            f.type = 'lowpass'; f.frequency.value = 400; g.gain.value = 0.5 * power;
            src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
        } catch (e) { /* */ }
    }
    victoryTune() {   // 🎺 een overwinningsmelodietje
        [[523, 0], [659, 0.18], [784, 0.36], [1047, 0.54], [784, 0.8], [1047, 0.98]].forEach(([f, d]) => this.tone(f, d === 0.98 ? 0.9 : 0.22, 'triangle', 0.12, 0, d));
    }
    stopRumble() {
        if (!this.rumble) return;
        try { const t = this.audio.currentTime; this.rumble.gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5); this.rumble.osc.stop(t + 1.6); } catch (e) { /* */ }
        this.rumble = null;
    }

    stop() {
        this.running = false;
        removeEventListener('pointerdown', this.tapListener, true);
        removeEventListener('keydown', this.tapListener, true);
        this.shake(0);
        if (this.shakeEl) this.shakeEl.style.transform = '';
        this.stopRumble();
        if (this.root) this.root.remove();
        try { if (this.audio) setTimeout(() => this.audio.close(), 2500); } catch (e) { /* */ }
    }
}

// =====================================================================
// 🤖 ROBOT ARENA: wat de rift HIER doet, en het 🎥 3D-deel (net als een Fortnite live event!)
//   een echt 3D-portaal boven de arena • de lucht wordt paars • de camera wordt overgenomen
//   en je zweeft omhoog • een gigantisch Evil Bob-hoofd • 3D-bliksem en meteoren • de BOB BEAM
// =====================================================================
const RIFT_PLEK = new THREE.Vector3(0, 19, 0);   // hoog boven het midden van de arena
let huidigeRift = null, riftDrie = null;

function maakRiftDrie() {
    const g = new THREE.Group(); g.position.copy(RIFT_PLEK); g.visible = false;
    const mat = (kleur, extra = {}) => new THREE.MeshBasicMaterial({ color: kleur, fog: false, transparent: true, ...extra });   // fog: false = de mist verbergt hem niet
    const ringen = [];
    for (let i = 0; i < 7; i++) {   // draaiende neonringen (liggend, met de opening naar beneden)
        const ring = new THREE.Mesh(new THREE.TorusGeometry(3 + i * 1.1, 0.12 + (i % 2) * 0.08, 8, 64), mat(i % 2 ? '#22d3ee' : '#c084fc'));
        ring.rotation.x = Math.PI / 2; g.add(ring); ringen.push(ring);
    }
    const kern = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), mat('#000000', { side: THREE.DoubleSide }));
    kern.rotation.x = Math.PI / 2; kern.position.y = 0.05; g.add(kern);
    const gloed = new THREE.Mesh(new THREE.CircleGeometry(11, 48), mat('#a855f7', { opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
    gloed.rotation.x = Math.PI / 2; gloed.position.y = 0.1; g.add(gloed);
    // 😈 Evil Bob: een gigantisch hoofd dat uit het portaal zakt (zijn gezicht kijkt naar beneden, naar jou)
    const kop = new THREE.Group();
    kop.add(new THREE.Mesh(new THREE.BoxGeometry(6, 4.5, 5), new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.8, roughness: 0.3, fog: false })));
    const rood = mat('#ef4444');
    [-1.4, 1.4].forEach(x => { const oog = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 0.3), rood); oog.position.set(x, 0.5, 2.55); oog.rotation.z = x > 0 ? 0.35 : -0.35; kop.add(oog); });
    const mond = new THREE.Mesh(new THREE.BoxGeometry(3, 0.35, 0.3), mat('#fca5a5')); mond.position.set(0, -1.1, 2.55); kop.add(mond);
    const antenne = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), rood); antenne.position.set(0, 3.2, 0); kop.add(antenne);
    kop.rotation.x = Math.PI / 2;   // gezicht naar beneden
    kop.position.y = 6; kop.visible = false; g.add(kop);
    // 🔫 de BOB BEAM: een dikke straal van de grond tot in het portaal
    const straal = new THREE.Group();
    [[1.6, '#22d3ee', 0.35], [0.8, '#a5f3fc', 0.8], [0.3, '#ffffff', 1]].forEach(([r, k, o]) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, RIFT_PLEK.y, 16, 1, true), mat(k, { opacity: o, side: THREE.DoubleSide, depthWrite: false }));
        straal.add(c);
    });
    straal.position.y = -RIFT_PLEK.y / 2; straal.visible = false; g.add(straal);
    scene.add(g);
    return { g, ringen, kern, gloed, kop, straal, ogen: rood, lucht: scene.background.clone(), mist: scene.fog.color.clone(), dichtheid: scene.fog.density };
}

/** elke frame tijdens de rift: het 3D-portaal laten leven */
function riftFrame(t, dt) {
    if (!riftDrie) riftDrie = maakRiftDrie();
    const d = riftDrie, aan = riftIn3d();
    // 🌌 de lucht en de mist kleuren paars (en daarna weer terug)
    const paars = t < 20 ? t / 20 : t < 156 ? 1 : Math.max(0, 1 - (t - 156) / 8);
    const rood = t > 80 && t < 150 ? Math.min(1, (t - 80) / 6) : 0;
    scene.background.copy(d.lucht).lerp(new THREE.Color(rood ? '#2a0610' : '#1e0838'), paars);
    scene.fog.color.copy(d.mist).lerp(new THREE.Color(rood ? '#3b0a14' : '#2e1065'), paars);
    scene.fog.density = d.dichtheid * (1 - paars * 0.55);
    // 🌀 het portaal
    let schaal = 0;
    if (t >= 32 && t < 38) schaal = (1 - Math.pow(1 - (t - 32) / 6, 3)) * 1.15;
    else if (t >= 38 && t < 150) schaal = 1 + Math.sin(t * 3) * 0.04 + (t > 140 ? Math.sin(t * 40) * 0.05 : 0);
    else if (t >= 150 && t < 154) schaal = 1 - (t - 150) / 4;
    d.g.visible = aan && schaal > 0.01;
    d.g.scale.setScalar(Math.max(0.001, schaal));
    d.ringen.forEach((ring, i) => {
        ring.rotation.z += dt * (0.6 + i * 0.25) * (i % 2 ? -1 : 1);
        ring.material.color.set(rood ? (i % 2 ? '#fb923c' : '#ef4444') : (i % 2 ? '#22d3ee' : '#c084fc'));
    });
    d.gloed.material.color.set(rood ? '#ef4444' : '#a855f7');
    // 😈 Evil Bob zakt uit het portaal (80-152s)
    d.kop.visible = t > 80 && t < 152;
    if (d.kop.visible) {
        const zak = Math.min(1, (t - 80) / 7) * (t > 147 ? Math.max(0, 1 - (t - 147) / 4) : 1);
        d.kop.position.y = 6 - zak * 9.5 + Math.sin(t * 1.5) * 0.3;
        d.kop.position.x = t > 146 ? (Math.random() - 0.5) * 0.6 : 0;
        d.ogen.color.setHSL(0, 1, 0.45 + Math.sin(t * 8) * 0.1);
        if (t > 95 && t < 125 && Math.random() < dt * 1.5 && aan && typeof laserStraal === 'function') {   // 🔴 laserogen op de vloer
            const doel = new THREE.Vector3((Math.random() - 0.5) * half * 1.6, 0.1, (Math.random() - 0.5) * half * 1.6);
            const oog = d.g.position.clone().add(new THREE.Vector3(0, d.kop.position.y - 2.6, 0));
            laserStraal(oog, doel, '#ef4444', 0.12, 0.4); vonken(doel, '#ef4444', 12, 5);
        }
    }
    // ⚡ bliksem en ☄️ meteoren tijdens de invasie (alleen voor het oog, ze doen geen schade)
    if (aan && t > 38 && t < 80) {
        if (Math.random() < dt * 2.5 && typeof laserStraal === 'function') {
            const doel = new THREE.Vector3((Math.random() - 0.5) * half * 1.8, 0, (Math.random() - 0.5) * half * 1.8);
            laserStraal(d.g.position.clone(), doel, '#f0abfc', 0.1, 0.25); vonken(doel, '#e9d5ff', 10, 5);
        }
        if (Math.random() < dt * 0.8 && typeof ontploffingsEffect === 'function') {
            const plek = new THREE.Vector3((Math.random() - 0.5) * half * 1.6, 0.5, (Math.random() - 0.5) * half * 1.6);
            ontploffingsEffect(plek, 2.2, '#fb923c'); vonken(plek, '#fde047', 16, 7);
        }
    }
    // 🔫 de BOB BEAM (146-151s)
    d.straal.visible = aan && t > 146 && t < 151;
    if (d.straal.visible) { const dik = 1 + Math.sin(t * 50) * 0.15; d.straal.children.forEach(c => { c.scale.x = c.scale.z = dik; }); }
    // 💥 implosie en 🎆 vuurwerk
    if (aan) {
        huidigeRift.once('implosie3d', t >= 152, () => { for (let i = 0; i < 4; i++) setTimeout(() => { ontploffingsEffect(RIFT_PLEK.clone(), 6, '#ffffff'); vonken(RIFT_PLEK.clone(), '#a855f7', 40, 12); }, i * 150); });
        if (t > 158 && t < 180 && Math.random() < dt * 2.5 && typeof vuurwerk === 'function') vuurwerk();
    }
    if (t > RiftEvent.DURATION - 1) riftOpruimen();
}
function riftOpruimen() {
    if (!riftDrie) return;
    scene.background.copy(riftDrie.lucht); scene.fog.color.copy(riftDrie.mist); scene.fog.density = riftDrie.dichtheid;
    scene.remove(riftDrie.g); riftDrie = null;
}
/** speel je (en geen lobby)? dan doen we het in 3D */
function riftIn3d() { return typeof gestart !== 'undefined' && gestart && !document.body.classList.contains('lobby'); }

// 🎥 DE CAMERA OVERNEMEN op de grote momenten: iedereen kijkt naar het portaal en zweeft de lucht in.
// LET OP: in Robot Arena IS de camera jouw positie. Daarom verplaatsen we hem alleen heel even TIJDENS het
// tekenen (renderer.render), en zetten we hem daarna meteen terug. Anders zou je echt wegvliegen!
const RIFT_FILMMOMENTEN = [[31, 42], [80, 95], [125, 129], [146, 158]];
function riftCamera() {
    if (!huidigeRift || !huidigeRift.running || !riftIn3d()) return null;
    const t = huidigeRift.time();
    const moment = RIFT_FILMMOMENTEN.find(([a, b]) => t > a && t < b);
    if (!moment) return null;
    const [a, b] = moment, k = Math.max(0, Math.min(1, (t - a) / 1.5, (b - t) / 1.5));   // zacht erin en eruit
    return { zweef: Math.sin(Math.min(1, (t - a) / 3) * Math.PI / 2) * 4 * k, k, doel: RIFT_PLEK.clone().add(new THREE.Vector3(0, t > 80 && t < 95 ? -5 : 0, 0)) };
}
{
    const echtRender = renderer.render.bind(renderer);
    renderer.render = function (sc, cam, ...rest) {
        const film = cam === camera ? riftCamera() : null;
        if (!film) return echtRender(sc, cam, ...rest);
        const pos = camera.position.clone(), rot = camera.quaternion.clone();
        camera.position.y += film.zweef;   // 🪂 je zweeft omhoog
        const kijk = new THREE.Vector3(0, 0, -1).applyQuaternion(rot).add(camera.position).lerp(film.doel, film.k);
        camera.lookAt(kijk);
        camera.updateMatrixWorld();
        const uit = echtRender(sc, cam, ...rest);
        camera.position.copy(pos); camera.quaternion.copy(rot); camera.updateMatrixWorld();   // en weer terug!
        return uit;
    };
}

/** 🌀 TELEPORT: zit je in het menu of de lobby? Dan word je automatisch naar de arena gestuurd (net als bij Fortnite!) */
function riftTeleport() {
    const bezig = gestart || (typeof arcadeBezig !== 'undefined' && arcadeBezig) || (typeof kijker !== 'undefined' && kijker) || (typeof kamerCode !== 'undefined' && kamerCode);
    if (bezig) return;   // al aan het spelen (of online in een kamer): dan blijf je gewoon waar je bent
    toonBanner('🌀 TELEPORTING YOU TO THE EVENT...', 'GET READY!');
    setTimeout(() => {
        if (gestart || !huidigeRift || !huidigeRift.running) return;
        if (typeof toonTab === 'function') toonTab('menu');
        modus = 'training';   // een rustige arena: geen golven, alleen het event
        vijanden.slice().forEach(v => scene.remove(v)); vijanden.length = 0;
        levensBalken.forEach(b => scene.remove(b)); levensBalken.length = 0;
        spawnRij = []; golfPauze = 0; golfTotaal = 0;
        if (TOUCH) startSpelen();   // 📱 telefoon: meteen spelen
        else {   // 💻 computer: je kijkt al mee in de arena; met 1 klik vang je je muis en doe je mee
            begin();
            scherm.classList.add('verborgen');
            toonPopup('🖱️ CLICK TO JOIN THE FIGHT!', '#c084fc');
            const doeMee = () => { if (!spelBezig && gestart && !dood) startSpelen(); };
            renderer.domElement.addEventListener('click', doeMee, { once: true });   // de klik zelf mag je muis vangen
        }
    }, 2500);
}

// 🛡️ TIJDENS DE FILMMOMENTEN: jij kunt niet geraakt worden en de robots staan stil
// (de camera is dan van het event, dus je kunt jezelf niet verdedigen; dat zou oneerlijk zijn)
function riftFilmNu() {
    if (!huidigeRift || !huidigeRift.running) return false;
    const t = huidigeRift.time();
    return RIFT_FILMMOMENTEN.some(([a, b]) => t > a && t < b);
}
{
    const oudAuw = auw;
    auw = function (schade, bron) { if (riftFilmNu()) return; return oudAuw(schade, bron); };
    const oudDenkt = robotDenkt;
    robotDenkt = function (robot, dt) { if (riftFilmNu()) return; return oudDenkt(robot, dt); };
}

function startRift(ev) {
    const geleden = Date.now() + (typeof liveVerschil !== 'undefined' ? liveVerschil : 0) - Number(ev.at || Date.now());
    if (huidigeRift && huidigeRift.running) return;
    huidigeRift = new RiftEvent({
        side: 'ra',
        use3d: riftIn3d,
        onFrame: riftFrame,
        shakeEl: typeof renderer !== 'undefined' ? renderer.domElement : null,
        onInvasion: () => {   // 🟢 blobs en een draak uit Kingdom Defense vallen de arena in
            if (!gestart || versus || typeof spawnRobot !== 'function') return;
            spawnRobot('draak', 0, -12);
            ['blob', 'blob', 'grotblob', 'blob', 'blob'].forEach((s, i) => spawnRobot(s, (i - 2) * 5, -8));
            if (typeof updateInfo === 'function') updateInfo();
        },
        onBoss: () => {   // 😈 Evil Bob stuurt zijn bazen
            if (!gestart || versus || typeof spawnRobot !== 'function') return;
            spawnRobot('spin', -8, -10); spawnRobot('draak', 8, -10);
            if (typeof updateInfo === 'function') updateInfo();
        },
        onReward: taps => {
            opslag.bolts += 500;   // (rechtstreeks: in de event-arena telt verdien() niet, dat is training)
            if (typeof xpErbij === 'function') xpErbij(150);
            const nieuw = !opslag.spelerSkins.includes('rift');
            if (nieuw) opslag.spelerSkins.push('rift');
            bewaar();
            setTimeout(() => toonBanner('🌀 YOU SAVED BOTH WORLDS!', `+500 ⚙️${nieuw ? ' + RIFT WALKER SKIN (only from this event!)' : ''} • YOU TAPPED ${taps}x`), 1500);
            if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
        }
    });
    huidigeRift.start(geleden);
    riftTeleport();
}
RA_LIVE.rift = { naam: '🌀 THE RIFT (LIVE EVENT IN BOTH GAMES)', doe: ev => startRift(ev), altijd: true };
ADMIN_EVENTS.unshift('rift');
