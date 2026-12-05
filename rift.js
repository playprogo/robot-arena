'use strict';
// =====================================================================
// 🌀 THE RIFT: een LIVE EVENT dat in Robot Arena ÉN Kingdom Defense tegelijk gebeurt.
// Een admin start het (in één van de twee admin-panelen). Iedereen die op dat moment speelt
// (ook in het menu) ziet hetzelfde, op hetzelfde moment, omdat we rekenen vanaf de STARTTIJD van de server.
//
// Deze klasse (RiftEvent) staat in ALLEBEI de spellen precies hetzelfde. Alleen wat er gebeurt bij
// de "invasie" en de "beloning" verschilt per spel: dat geef je mee als functies (callbacks).
//
//   0-8s   de lucht wordt donker en scheurt
//   8-20s  een enorm portaal (de rift) gaat open
//   20-55s de werelden lekken door elkaar (dingen vallen uit het portaal + de invasie)
//   55-75s Bob: "help me de rift te sluiten!" iedereen tikt/klikt om energie te laden
//   75-85s witte flits, de rift is dicht, en een beloning
// =====================================================================
class RiftEvent {
    static DURATION = 85;   // seconden

    /**
     * @param {object} opties
     *   side:       'ra' of 'kd' (welke dingen er uit het portaal vallen)
     *   onInvasion: wat er in DIT spel gebeurt als de werelden door elkaar lekken
     *   onReward:   de beloning aan het einde
     */
    constructor({ side, onInvasion = () => {}, onReward = () => {} }) {
        this.side = side;
        this.onInvasion = onInvasion;
        this.onReward = onReward;
        this.running = false;
        this.fired = {};          // welke momenten zijn al gebeurd (zodat ze maar 1 keer gebeuren)
        this.particles = [];      // dingen die uit het portaal vallen
        this.taps = 0;            // hoe vaak JIJ tikte om de rift te sluiten
        this.lastSpawn = 0;
    }

    /** starten; startedAgoMs = hoe lang geleden het event al begon (voor wie later inschakelt) */
    start(startedAgoMs = 0) {
        if (this.running || startedAgoMs / 1000 > RiftEvent.DURATION - 3) return;
        this.running = true;
        this.t0 = performance.now() - Math.max(0, startedAgoMs);
        this.buildOverlay();
        this.tapListener = () => { if (this.time() > 55 && this.time() < 75) this.taps++; };
        addEventListener('pointerdown', this.tapListener, true);   // we tellen tikken, maar het spel krijgt ze ook gewoon
        addEventListener('keydown', this.tapListener, true);
        this.startSound();
        const loop = () => { if (!this.running) return; this.frame(); requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
    }

    time() { return (performance.now() - this.t0) / 1000; }

    buildOverlay() {
        this.root = document.createElement('div');
        this.root.style.cssText = 'position:fixed;inset:0;z-index:9000;pointer-events:none;font-family:Orbitron,Rajdhani,system-ui,sans-serif;';
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
        this.text = document.createElement('div');
        this.text.style.cssText = 'position:absolute;left:0;right:0;top:58%;text-align:center;color:#fff;text-shadow:0 0 18px #a855f7,0 2px 6px #000;padding:0 16px;';
        this.bar = document.createElement('div');
        this.bar.style.cssText = 'position:absolute;left:50%;bottom:9%;transform:translateX(-50%);width:min(420px,80vw);height:22px;border:2px solid #c084fc;border-radius:12px;background:rgba(2,6,23,.7);overflow:hidden;display:none;';
        this.barFill = document.createElement('div');
        this.barFill.style.cssText = 'height:100%;width:0;background:linear-gradient(90deg,#22d3ee,#a855f7,#f472b6);box-shadow:0 0 14px #a855f7;';
        this.bar.appendChild(this.barFill);
        this.root.append(this.canvas, this.text, this.bar);
        document.body.appendChild(this.root);
        this.ctx = this.canvas.getContext('2d');
    }

    say(title, sub = '') {
        const key = title + sub;
        if (this.lastSay === key) return;
        this.lastSay = key;
        this.text.innerHTML = `<div style="font-size:clamp(20px,4.4vw,46px);font-weight:900;letter-spacing:4px">${title}</div><div style="font-size:clamp(12px,2vw,20px);letter-spacing:2px;margin-top:6px;color:#e9d5ff">${sub}</div>`;
    }

    // ---------- 🔁 elke frame ----------
    frame() {
        const t = this.time();
        const w = this.canvas.width = innerWidth, h = this.canvas.height = innerHeight;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, w, h);

        // 🌑 de lucht wordt donker
        const dark = t < 8 ? t / 8 * 0.55 : t < 78 ? 0.55 : Math.max(0, 0.55 * (1 - (t - 78) / 5));
        ctx.fillStyle = `rgba(10, 0, 30, ${dark})`;
        ctx.fillRect(0, 0, w, h);

        const cx = w / 2, cy = h * 0.24, R = Math.min(w, h) * 0.19;
        // ⚡ scheuren in de lucht (3-10s)
        if (t > 3 && t < 10) this.drawCracks(cx, cy, Math.min(1, (t - 3) / 4), R * 1.6);
        // 🌀 het portaal
        let r = 0;
        if (t >= 8 && t < 20) r = R * this.ease((t - 8) / 12);
        else if (t >= 20 && t < 75) r = R * (1 + Math.sin(t * 3) * 0.04);
        else if (t >= 75 && t < 78) r = R * (1 - (t - 75) / 3);
        if (r > 1) this.drawPortal(cx, cy, r, t);

        // 🟢🤖 dingen vallen uit het portaal (20-55s)
        if (t > 20 && t < 55 && t - this.lastSpawn > 0.18) { this.lastSpawn = t; this.spawn(cx, cy, r); }
        this.updateParticles(ctx, h);

        // 💥 de witte flits als de rift dichtklapt
        if (t > 75 && t < 79) { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (t - 75) / 4)})`; ctx.fillRect(0, 0, w, h); }

        this.timeline(t);
        if (t > RiftEvent.DURATION) this.stop();
    }

    timeline(t) {
        const ra = this.side === 'ra';
        if (t < 8) this.say('⚠️ THE SKY IS CRACKING...', 'A LIVE EVENT IN ROBOT ARENA AND KINGDOM DEFENSE');
        else if (t < 20) this.say('🌀 THE RIFT IS OPENING', ra ? 'Something from the Kingdom is coming through...' : 'Something from the Robot Arena is coming through...');
        else if (t < 55) this.say(ra ? '🟢 THE BLOBS ARE HERE!' : '🤖 THE ROBOTS ARE HERE!', ra ? 'Kingdom Defense is leaking into the Arena!' : 'Robot Arena is leaking into your Kingdom!');
        else if (t < 75) {
            const fill = Math.min(1, this.taps / 35 + (t - 55) / 30);
            this.bar.style.display = 'block';
            this.barFill.style.width = `${Math.round(fill * 100)}%`;
            this.say('🤖 BOB: HELP ME CLOSE THE RIFT!', `TAP or CLICK as fast as you can! ⚡ You: ${this.taps}`);
        } else if (t < 78) { this.bar.style.display = 'none'; this.say('💥 CLOSING THE RIFT!!!'); }
        else this.say('✨ THE RIFT IS CLOSED!', 'Thanks for playing the live event! 🎁');

        // momenten die maar 1 keer gebeuren
        if (t >= 20 && t < 55 && !this.fired.invasion) { this.fired.invasion = true; try { this.onInvasion(); } catch (e) { /* */ } }
        if (t >= 77 && !this.fired.reward) { this.fired.reward = true; this.whoosh(); try { this.onReward(this.taps); } catch (e) { /* */ } }
    }

    // ---------- 🎨 tekenen ----------
    ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
    drawCracks(cx, cy, amount, len) {
        const ctx = this.ctx;
        ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 2; ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 14;
        for (let i = 0; i < 7; i++) {
            let x = cx, y = cy;
            const a = i / 7 * Math.PI * 2 + 0.4;
            ctx.beginPath(); ctx.moveTo(x, y);
            for (let s = 1; s <= 6; s++) {
                const d = len * amount * s / 6;
                x = cx + Math.cos(a) * d + Math.sin(s * 7 + i) * 12; y = cy + Math.sin(a) * d * 0.6 + Math.cos(s * 5 + i) * 10;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.shadowBlur = 0;
    }
    drawPortal(cx, cy, r, t) {
        const ctx = this.ctx;
        const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2);
        glow.addColorStop(0, 'rgba(168,85,247,0.55)'); glow.addColorStop(1, 'rgba(168,85,247,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 2, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 9; i++) {   // draaiende ringen
            ctx.strokeStyle = i % 2 ? 'rgba(34,211,238,0.85)' : 'rgba(192,132,252,0.9)';
            ctx.lineWidth = 3 + (i % 3);
            ctx.beginPath();
            const rr = r * (1 - i * 0.09), start = t * (1.5 + i * 0.4) * (i % 2 ? -1 : 1);
            ctx.ellipse(cx, cy, rr, rr * 0.62, 0, start, start + Math.PI * 1.3);
            ctx.stroke();
        }
        const hole = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.55);
        hole.addColorStop(0, '#000'); hole.addColorStop(1, 'rgba(30,0,60,0)');
        ctx.fillStyle = hole; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.55, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
        if (Math.random() < 0.06) {   // ⚡ bliksem uit het portaal
            ctx.strokeStyle = '#f0abfc'; ctx.lineWidth = 2; ctx.beginPath();
            let x = cx, y = cy; ctx.moveTo(x, y);
            const a = Math.random() * Math.PI * 2;
            for (let s = 0; s < 6; s++) { x += Math.cos(a) * r * 0.35 + (Math.random() - 0.5) * 30; y += Math.sin(a) * r * 0.25 + (Math.random() - 0.5) * 30; ctx.lineTo(x, y); }
            ctx.stroke();
        }
    }
    spawn(cx, cy, r) {
        const set = this.side === 'ra' ? ['🟢', '🟢', '🟣', '👑', '🏰', '🐉'] : ['🤖', '🤖', '🦾', '⚙️', '🚀', '👾'];
        this.particles.push({
            emoji: set[Math.floor(Math.random() * set.length)],
            x: cx + (Math.random() - 0.5) * r, y: cy, vx: (Math.random() - 0.5) * 260, vy: 40 + Math.random() * 80,
            size: 18, spin: (Math.random() - 0.5) * 6, rot: 0, life: 4
        });
    }
    updateParticles(ctx, h) {
        const dt = 1 / 60;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        this.particles = this.particles.filter(p => {
            p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt; p.size += 30 * dt; p.life -= dt;
            if (p.life <= 0 || p.y > h + 80) return false;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, p.life);
            ctx.font = `${Math.round(p.size)}px sans-serif`; ctx.fillText(p.emoji, 0, 0);
            ctx.restore();
            return true;
        });
    }

    // ---------- 🔊 geluid (een laag gerommel, en een "woesj" aan het einde) ----------
    startSound() {
        try {
            this.audio = new (window.AudioContext || window.webkitAudioContext)();
            const osc = this.audio.createOscillator(), gain = this.audio.createGain();
            osc.type = 'sawtooth'; osc.frequency.value = 42;
            gain.gain.value = 0.0001;
            gain.gain.exponentialRampToValueAtTime(0.05, this.audio.currentTime + 6);
            osc.connect(gain); gain.connect(this.audio.destination); osc.start();
            this.rumble = { osc, gain };
        } catch (e) { this.audio = null; }
    }
    whoosh() {
        if (!this.audio) return;
        try {
            const a = this.audio, t = a.currentTime;
            this.rumble.gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
            this.rumble.osc.stop(t + 1.6);
            const o = a.createOscillator(), g = a.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(60, t + 1.2);
            g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
            o.connect(g); g.connect(a.destination); o.start(); o.stop(t + 1.3);
        } catch (e) { /* */ }
    }

    stop() {
        this.running = false;
        removeEventListener('pointerdown', this.tapListener, true);
        removeEventListener('keydown', this.tapListener, true);
        if (this.root) this.root.remove();
        try { if (this.audio) setTimeout(() => this.audio.close(), 2000); } catch (e) { /* */ }
    }
}

// =====================================================================
// 🤖 ROBOT ARENA: wat de rift HIER doet
// =====================================================================
let huidigeRift = null;
function startRift(ev) {
    const geleden = Date.now() + (typeof liveVerschil !== 'undefined' ? liveVerschil : 0) - Number(ev.at || Date.now());
    huidigeRift = new RiftEvent({
        side: 'ra',
        onInvasion: () => {   // 🟢 blobs en een draak uit Kingdom Defense vallen de arena in
            if (!gestart || versus || typeof spawnRobot !== 'function') return;
            spawnRobot('draak', 0, -12);
            ['blob', 'blob', 'grotblob', 'blob', 'blob'].forEach((s, i) => spawnRobot(s, (i - 2) * 5, -8));
            if (typeof updateInfo === 'function') updateInfo();
        },
        onReward: taps => {
            verdien(500, 150, true);
            const nieuw = !opslag.spelerSkins.includes('rift');
            if (nieuw) opslag.spelerSkins.push('rift');
            bewaar();
            setTimeout(() => toonBanner('🌀 THE RIFT IS CLOSED!', `+500 ⚙️${nieuw ? ' + RIFT WALKER SKIN (only from this event!)' : ''} • YOU TAPPED ${taps}x`), 1200);
            if (typeof tekenLobbyBalk === 'function') tekenLobbyBalk();
        }
    });
    huidigeRift.start(geleden);
}
RA_LIVE.rift = { naam: '🌀 THE RIFT (LIVE EVENT IN BOTH GAMES)', doe: ev => startRift(ev), altijd: true };
ADMIN_EVENTS.unshift('rift');
