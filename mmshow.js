// 🎬 M&M LIVE SHOWS IN ELKE GAME (dit bestand staat in Spooky Nights, Arcade, Blokkenland, M&M City en M&M World)
// Robot Arena en Kingdom Defense hebben hun eigen 3D-shows. Deze games luisteren naar HETZELFDE kanaal (live/event):
// starten de devs een aflevering (bijv. THE RIFT), dan speelt hij hier ook af, als laag over je scherm.
// Dezelfde motor (mmshowmotor.js = liveshow.js ingepakt), dezelfde stemmingen, iedereen tegelijk!
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '';
    const NAAM = { sn: '6 Spooky Nights', ag: 'Arcade', bl: 'Blokkenland', mc: 'M&M City', mw: 'M&M World' };
    let verschil = 0, huidig = null;
    /** ▶️ een aflevering afspelen */
    function speel(id, at) {
        const M = window.MMShowMotor; if (!M || !M.LIVE_EPISODES[id] || (huidig && huidig.running)) return false;
        const ep = M.LIVE_EPISODES[id], geleden = Math.max(0, Date.now() + verschil - (Number(at) || Date.now()));
        huidig = new M.LiveShow(id, { side: GAME, hooks: { reward: taps => {
            // 🎁 de beloning in DEZE game: de trofee-bonus + Mega-seizoenspunten
            let wat = [];
            try { if (window.MM_TROFEE_BONUS && typeof window.MM_TROFEE_BONUS.geef === 'function') { window.MM_TROFEE_BONUS.geef(); wat.push(`${window.MM_TROFEE_BONUS.icoon} ${window.MM_TROFEE_BONUS.tekst}`); } } catch (e) { /* */ }
            try { if (window.mmWereld && typeof window.mmWereld.punten === 'function') { window.mmWereld.punten(30, 'live show'); wat.push('🌍 +30 Mega points'); } } catch (e) { /* */ }
            melding(`${ep.icon} YOU WATCHED THE LIVE SHOW!`, `${wat.join(' • ') || 'See you at the next show!'} • you tapped ${taps}x`);
        } } });
        huidig.eventAt = Number(at) || 0;   // 🗳️ iedereen met hetzelfde event stemt in dezelfde stembus (ook met Robot Arena en Kingdom Defense!)
        huidig.start(geleden);
        if (huidig.root) huidig.root.style.zIndex = 99998;   // (altijd bovenop, ook boven menu's van de game)
        return true;
    }
    function melding(t1, t2) {
        const d = document.createElement('div');
        d.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:99999;background:#0f172aee;border:2px solid #c084fc;border-radius:16px;padding:16px 22px;color:#fff;font:700 18px system-ui;text-align:center;box-shadow:0 0 30px #a855f788;max-width:90vw';
        d.innerHTML = `${t1}<div style="font-size:14px;font-weight:400;margin-top:6px;opacity:.9">${t2}</div>`;
        document.body.appendChild(d); setTimeout(() => d.remove(), 6500);
    }
    // 🗣️ teksten die alleen voor Robot Arena of Kingdom Defense geschreven zijn: dan nemen we die van Robot Arena
    const wachtMotor = setInterval(() => {
        const M = window.MMShowMotor; if (!M) return; clearInterval(wachtMotor);
        const oud = M.LiveShow.prototype.txt;
        M.LiveShow.prototype.txt = function (v) { return v && typeof v === 'object' ? (v[this.side] || v.ra || v.kd || '') : oud.call(this, v); };
    }, 200);
    window.mmShowSpeel = speel;   // (voor Bob de testbot en de devs)
    if (/[?&]bobtest=1/.test(location.search) || !GAME) return;
    // 📡 luisteren naar live/event (via dezelfde verbinding als de online-teller)
    let luistert = false;
    async function luister() {
        if (luistert) return;
        try {
            if (typeof window.mmOnlineAanmelden !== 'function' || !(await window.mmOnlineAanmelden())) throw new Error('nog niet');
            const app = window.firebase.apps.find(a => a.name === 'mmonline'); if (!app) throw new Error('geen app');
            luistert = true;
            const db = app.database();
            db.ref('.info/serverTimeOffset').on('value', s => { verschil = Number(s.val()) || 0; });
            db.ref('live/event').on('value', s => {
                const ev = s.val(); if (!ev || typeof ev !== 'object' || typeof ev.id !== 'string') return;
                const M = window.MMShowMotor; if (!M || !M.LIVE_EPISODES[ev.id]) return;   // (alleen de grote afleveringen, geen meteoren e.d.)
                const at = Number(ev.at); if (!at || Date.now() + verschil - at > (M.LIVE_EPISODES[ev.id].duration - 5) * 1000) return;   // (al afgelopen)
                let gezien = 0; try { gezien = Number(localStorage.getItem('mm_show_gezien')) || 0; } catch (e) { /* */ }
                if (at <= gezien) return;
                try { localStorage.setItem('mm_show_gezien', String(at)); } catch (e) { /* */ }
                if (speel(ev.id, at)) melding(`🎬 LIVE EVENT IN ${NAAM[GAME].toUpperCase()}!`, 'The whole M&M universe is watching. Tap / click to help!');
            }, () => {});
        } catch (e) { setTimeout(luister, 15000); }
    }
    setTimeout(luister, 9000);
})();
