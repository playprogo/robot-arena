'use strict';
// =====================================================================
// 🌀 SEIZOENS-GAMEPLAY: elk seizoen een eigen speciaal ding in het spel, met een eigen tab in de lobby.
// CHAPTER 1 • SEASON 1: THE RIFT
//   🎮 tijdens het spelen gaan er kleine RIFTS open (paarse portalen op de grond). Er komen rift-robots uit.
//      Ga IN de rift staan tot hij dicht is = 💠 Rift Shards. Te lang wachten = hij sluit zichzelf (niks).
//   📈 met shards haal je de Rift Progression: 10 tiers met beloningen, en elke tier = een stukje van het verhaal (Rift Log)
//   📅 "coming this season": vanaf 12 dec grote rifts (dubbele shards), vanaf 20 dec 2 rifts tegelijk, 31 dec de finale
// Een nieuw seizoen = een nieuw blokje in SEIZOEN_SPEL (en eventueel een nieuw gameplay-ding).
// =====================================================================
const SEIZOEN_SPEL = {
    '2026-12': {
        naam: 'THE RIFT', icoon: '🌀', munt: '💠', muntNaam: 'Rift Shards', perTier: 15,
        tiers: [{ bolts: 100 }, { bolts: 150 }, { emote: 5 }, { bolts: 200 }, { wapen: 'riftwapen' }, { bolts: 300 }, { emote: 12 }, { bolts: 400 }, { bolts: 500 }, { speler: 'riftmaster' }],
        logs: [
            'LOG 1 • Bob: "There\'s a crack in the sky above the Arena. Probably nothing... right?"',
            'LOG 2 • The cracks open and close by themselves. Robots come out of them. Purple ones.',
            'LOG 3 • A hooded stranger arrives. He calls himself the RIFT HUNTER. He has been chasing these cracks for years.',
            'LOG 4 • Rift Hunter: "Every rift you close makes the sky a little stronger. Keep going."',
            'LOG 5 • The shards from the rifts glow with a strange energy. Bob builds a weapon skin out of them.',
            'LOG 6 • Strange: the purple robots have a red logo on their chest. A face with angry eyes...',
            'LOG 7 • The Kingdom reports the same cracks! Blobs are seeing robots fall from the sky.',
            'LOG 8 • Rift Hunter: "I know that logo. EVIL BOB. You defeated him in Story Mode... but he is not gone."',
            'LOG 9 • All the cracks point to ONE place, high above both worlds. Something big is coming.',
            'LOG 10 • Bob: "On January 2nd, the big one opens. Be ready, friend." 🎬 THE RIFT LIVE EVENT'
        ],
        roadmap: [
            { datum: '2026-12-05', tekst: '🌀 Rifts appear in every match: close them for 💠 shards' },
            { datum: '2026-12-12', tekst: '💥 BIG RIFTS: bigger portals, DOUBLE shards' },
            { datum: '2026-12-20', tekst: '👀 Evil Bob\'s spies: 2 rifts open at the same time' },
            { datum: '2027-01-02', tekst: '🎬 SEASON FINALE on 2 January: the live event THE RIFT (in both games!)' }
        ]
    }
};
// de beloningen die alleen hier te krijgen zijn
if (typeof WAPEN_SKINS !== 'undefined') WAPEN_SKINS.riftwapen = { naam: 'Rift Energy', kleur: '#4c1d95', metaal: 0.6, ruw: 0.2, gloed: '#22d3ee', rift: true };
SPELER_SKINS.riftmaster = { naam: 'Rift Master', rift: true, metaal: '#2e1065', donker: '#020617', accent: '#22d3ee', accent2: '#e879f9', kleur: '#7c3aed', fel: '#a5f3fc' };

// (Season 1 loopt door tot en met 2 januari 2027: dan is de finale, NA oud en nieuw)
const seizoenNuId = () => { if (typeof livePreview === 'function' && livePreview()) return livePreview(); return mmSeizoenId(); };   // 🗓️ (seizoenen van 3,5 week: seizoenklok.js)
const seizoenSpel = () => (typeof vroegeToegang !== 'function' || vroegeToegang() || opslag.dev) ? SEIZOEN_SPEL[seizoenNuId()] || null : null;
const vandaagStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// 🗺️ roadmap-stappen staan op een dag "in de maand" (de 1e, de 12e...). Seizoenen duren nu 3,5 week, dus we rekenen dat om
// naar "zoveel procent van het seizoen" (de 12e = ongeveer 35% van het seizoen).
/** 🗓️ de echte dag waarop een roadmap-stap aangaat (omgerekend naar het seizoen van 3,5 week) */
function roadmapDatumTekst(stap) {
    if (stap.datum <= '0000-12-31' || stap.datum >= '9999-01-01') return '?';
    const i = mmSeizoenNr(), a = mmSeizoenStart(i).getTime(), b = mmSeizoenStart(i + 1).getTime(), dag = Number(String(stap.datum).slice(8, 10)) || 1;
    const d = new Date(a + (b - a) * (dag - 1) / 30);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
const roadmapAan = nr => {
    const s = seizoenSpel(), stap = s && s.roadmap[nr]; if (!stap) return false;
    if (stap.datum <= '0000-12-31') return true; if (stap.datum >= '9999-01-01') return false;
    if (livePreview && typeof livePreview === 'function' && livePreview()) return vandaagStr() >= stap.datum;   // (preview: zoals vroeger)
    const dag = Number(String(stap.datum).slice(8, 10)) || 1;
    return mmSeizoenVoortgang() >= (dag - 1) / 30;
};

// 💾 je voortgang (per seizoen: een nieuw seizoen begint weer bij 0)
if (!opslag.seizoenSpel || opslag.seizoenSpel.id !== seizoenNuId()) opslag.seizoenSpel = { id: seizoenNuId(), scherven: 0, tier: 0 };
bewaar();

function seizoenTierVan(scherven) { const s = seizoenSpel(); return s ? Math.min(s.tiers.length, Math.floor(scherven / s.perTier)) : 0; }
function seizoenBeloningTekst(b) {
    if (b.bolts) return `⚙️ ${b.bolts}`;
    if (b.emote !== undefined) return `🕺 ${typeof DANS_NAMEN !== 'undefined' ? DANS_NAMEN[b.emote] : 'Emote'}`;
    if (b.wapen) return `🔫 ${WAPEN_SKINS[b.wapen] ? WAPEN_SKINS[b.wapen].naam : b.wapen} weapon skin`;
    if (b.speler) return `🎨 ${SPELER_SKINS[b.speler].naam} skin`;
    return '?';
}
/** 💠 shards erbij (en nieuwe tiers uitdelen) */
function seizoenScherven(aantal) {
    const s = seizoenSpel(), v = opslag.seizoenSpel;
    if (!s) return;
    v.scherven += aantal;
    while (v.tier < seizoenTierVan(v.scherven)) {
        const b = s.tiers[v.tier];
        if (b.bolts) opslag.bolts += b.bolts;
        if (b.emote !== undefined && opslag.emotes && !opslag.emotes.includes(b.emote)) { opslag.emotes.push(b.emote); if (opslag.gekozen.emotes.length < 8) opslag.gekozen.emotes.push(b.emote); }
        if (b.wapen && opslag.wapenSkins && !opslag.wapenSkins.includes(b.wapen)) opslag.wapenSkins.push(b.wapen);
        if (b.speler && !opslag.spelerSkins.includes(b.speler)) opslag.spelerSkins.push(b.speler);
        v.tier++;
        const nr = v.tier;
        setTimeout(() => toonBanner(`${s.icoon} ${s.naam} • TIER ${nr}!`, `${seizoenBeloningTekst(b).toUpperCase()} • NEW RIFT LOG UNLOCKED`), 1200);
    }
    bewaar();
}

// ---------------------------------------------------------------------
// 🎮 DE RIFTS IN HET SPEL
// ---------------------------------------------------------------------
const RIFT_LEVEN = 25;       // zo lang blijft een rift open (seconden)
const RIFT_SLUIT = 2.5;      // zo lang moet je erin staan
const RIFT_AFSTAND = 1.9;    // hoe dichtbij is "erin"
let rifts = [], volgendeRift = 40;

function maakRift() {
    const groot = roadmapAan(1);
    const s = groot ? 1.5 : 1;
    let x = 0, z = 0;
    for (let i = 0; i < 20; i++) {   // een plek, niet te dicht bij jou
        x = (Math.random() - 0.5) * half * 1.4; z = (Math.random() - 0.5) * half * 1.4;
        if (Math.hypot(x - camera.position.x, z - camera.position.z) > 7) break;
    }
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const neon = k => new THREE.MeshBasicMaterial({ color: k, transparent: true, fog: false });
    const sp = seizoenSpel() || {}, glitch = sp.mechaniek === 'glitch', k1 = glitch ? '#22c55e' : '#c084fc', k2 = glitch ? '#e879f9' : '#22d3ee';
    const ring = new THREE.Mesh(glitch ? new THREE.BoxGeometry(2.4 * s, 2.4 * s, 0.12) : new THREE.TorusGeometry(1.3 * s, 0.09, 8, 40), neon(k1)); ring.position.y = 1.5 * s; g.add(ring);
    const ring2 = new THREE.Mesh(glitch ? new THREE.BoxGeometry(1.8 * s, 1.8 * s, 0.14) : new THREE.TorusGeometry(1.05 * s, 0.05, 8, 40), neon(k2)); ring2.position.y = 1.5 * s; g.add(ring2);
    const gat = new THREE.Mesh(new THREE.CircleGeometry(1.0 * s, 32), new THREE.MeshBasicMaterial({ color: '#05010d', side: THREE.DoubleSide })); gat.position.y = 1.5 * s; g.add(gat);
    const vloer = new THREE.Mesh(new THREE.RingGeometry(RIFT_AFSTAND - 0.15, RIFT_AFSTAND, 40), neon('#a855f7')); vloer.rotation.x = -Math.PI / 2; vloer.position.y = 0.05; g.add(vloer);
    const vul = new THREE.Mesh(new THREE.CircleGeometry(RIFT_AFSTAND, 40), neon('#22d3ee')); vul.material.opacity = 0.0; vul.rotation.x = -Math.PI / 2; vul.position.y = 0.06; g.add(vul);
    const straal = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.6, 30, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#c084fc', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    straal.position.y = 15; g.add(straal);   // een lichtstraal tot in de lucht: zo zie je waar hij is
    scene.add(g);
    if (glitch) { ring.material.wireframe = true; ring2.material.wireframe = true; straal.material.color.set('#22c55e'); }
    rifts.push({ g, ring, ring2, vul, tijd: RIFT_LEVEN, laden: 0, robotTimer: 2, robots: 0, groot, glitch });
    toonBanner(glitch ? '👾 A GLITCH ZONE APPEARED!' : '🌀 A RIFT OPENED!', glitch ? 'FIND THE GREEN LIGHT • STAND IN IT TO DEBUG IT (IT TELEPORTS YOU!)' : 'FIND THE PURPLE LIGHT • STAND IN IT TO CLOSE IT');
    geluid('grijp');
}
function sluitRift(r, gelukt) {
    scene.remove(r.g);
    rifts = rifts.filter(x => x !== r);
    const plek = r.g.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    if (gelukt) {
        const aantal = r.groot ? 10 : 5;
        vonken(plek, '#c084fc', 30, 9); vonken(plek, '#22d3ee', 20, 7);
        if (typeof ontploffingsEffect === 'function') ontploffingsEffect(plek, 2, '#a855f7');
        geluid('powerup');
        const sp = seizoenSpel() || {};
        toonPopup(`${r.glitch ? '👾 GLITCH DEBUGGED!' : '🌀 RIFT CLOSED!'} +${aantal} ${sp.munt || '💠'}`, r.glitch ? '#22c55e' : '#c084fc');
        if (r.glitch) { camera.position.x = (Math.random() - 0.5) * half * 1.2; camera.position.z = (Math.random() - 0.5) * half * 1.2; vonken(camera.position.clone(), '#22c55e', 30, 8); }   // 👾 woosh: teleport!
        seizoenScherven(aantal);
    } else { vonken(plek, '#64748b', 10, 3); toonPopup('🌀 The rift closed by itself...', '#94a3b8'); }
}
function riftsWeg() { rifts.slice().forEach(r => scene.remove(r.g)); rifts = []; }

function updateSeizoen(dt) {
    const s = seizoenSpel();
    const speelt = s && gestart && spelBezig && !dood && !gewonnen && !versus && !coop && !['training', 'arcade', 'admin'].includes(modus) && !(typeof huidigeShow !== 'undefined' && huidigeShow && huidigeShow.running);
    if (!speelt) { if (!gestart && rifts.length) riftsWeg(); return; }
    if (s.mechaniek && !['rift', 'glitch'].includes(s.mechaniek)) return;   // (andere seizoenen hebben hun eigen gameplay, in chapter2.js)
    volgendeRift -= dt;
    const max = roadmapAan(2) ? 2 : 1;
    if (volgendeRift <= 0 && rifts.length < max) { maakRift(); volgendeRift = 45 + Math.random() * 30; }
    rifts.slice().forEach(r => {
        r.tijd -= dt;
        r.ring.rotation.z += dt * 2; r.ring2.rotation.z -= dt * 3;
        r.g.rotation.y += dt * 0.6;
        // 🤖 er komen rift-robots uit (paars)
        r.robotTimer -= dt;
        if (r.robotTimer <= 0 && r.robots < 3) {
            r.robotTimer = 5; r.robots++;
            const robot = spawnRobot(Math.random() < 0.5 ? 'rusher' : 'blob', r.g.position.x + (Math.random() - 0.5) * 2, r.g.position.z + (Math.random() - 0.5) * 2);
            if (robot && robot.userData.materialen) robot.userData.materialen.forEach((m, i) => m.color.set(i ? '#c084fc' : '#4c1d95'));
            if (typeof updateInfo === 'function') updateInfo();
        }
        // 🧍 sta je erin? dan laadt het sluiten op
        const erin = Math.hypot(camera.position.x - r.g.position.x, camera.position.z - r.g.position.z) < RIFT_AFSTAND;
        r.laden = erin ? r.laden + dt : Math.max(0, r.laden - dt * 0.5);
        r.vul.material.opacity = Math.min(0.6, r.laden / RIFT_SLUIT * 0.6);
        if (erin && Math.floor(r.laden * 2) !== r.laatstePct) { r.laatstePct = Math.floor(r.laden * 2); toonPopup(`🌀 CLOSING THE RIFT... ${Math.min(100, Math.round(r.laden / RIFT_SLUIT * 100))}%`, '#c084fc'); }
        if (r.laden >= RIFT_SLUIT) sluitRift(r, true);
        else if (r.tijd <= 0) sluitRift(r, false);
        else if (r.tijd < 5) r.g.visible = Math.floor(r.tijd * 6) % 2 === 0;   // knipperen: hij gaat bijna dicht!
    });
}
// elke frame meedoen ("inpakken": eerst de geheimen, dan de rifts)
if (typeof updateGeheimen === 'function') { const oud = updateGeheimen; updateGeheimen = function (dt) { oud(dt); updateSeizoen(dt); }; }

// ---------------------------------------------------------------------
// 🖥️ DE TAB "THE RIFT" (in de lobby, naast LOCKER)
// ---------------------------------------------------------------------
(() => { const tab = document.createElement('div'); tab.className = 'tab verborgen'; tab.id = 'tab-seizoen'; scherm.appendChild(tab); })();
function tekenSeizoen() {
    const vak = document.getElementById('tab-seizoen'), s = seizoenSpel(), v = opslag.seizoenSpel;
    if (!s) { vak.innerHTML = '<h2>🌀 SEASON</h2><div class="paneel">No season event right now.</div><button class="terug" data-seizoenterug="1">◀ BACK</button>'; }
    else {
        const binnen = v.tier >= s.tiers.length ? 1 : (v.scherven % s.perTier) / s.perTier;
        const lijst = pasLijst(), pLvl = Math.min(lijst.length, Math.floor(opslag.pas.xp / PAS_XP)), pBinnen = pLvl >= lijst.length ? 1 : (opslag.pas.xp % PAS_XP) / PAS_XP;
        const balk = (p, kleur) => `<div style="height:16px;border-radius:9px;background:#0f172a;border:1px solid #334155;overflow:hidden"><div style="height:100%;width:${Math.round(p * 100)}%;background:${kleur}"></div></div>`;
        vak.innerHTML = `<h2>${s.icoon} ${s.naam}</h2>
            ${typeof liveSeasonHtml === 'function' ? liveSeasonHtml() : ''}
            <div class="seizoenInhoud" style="max-width:720px;width:100%;margin:0 auto;text-align:left">
              <div class="seizoenBlok"><div class="seizoenKop">${s.icoon} ${s.naam} PROGRESSION • TIER ${v.tier}/${s.tiers.length} • ${s.munt} ${v.scherven} ${s.muntNaam}</div>
                ${balk(binnen, 'linear-gradient(90deg,#4c1d95,#c084fc,#22d3ee)')}
                <div class="seizoenTiers">${s.tiers.map((b, i) => `<div class="seizoenTier ${i < v.tier ? 'gehaald' : ''}"><b>${i + 1}</b><span>${seizoenBeloningTekst(b)}</span></div>`).join('')}</div>
                <small style="color:#94a3b8">${s.uitleg || 'Close rifts in your matches: stand in the purple portal!'} Every ${s.perTier} ${s.munt} = a new tier and a new log.</small></div>
              <div class="seizoenBlok"><div class="seizoenKop">🎟️ BATTLE PASS • LEVEL ${pLvl}/${lijst.length}${opslag.pas.gekocht ? '' : ' • (not bought yet)'}</div>
                ${balk(pBinnen, 'linear-gradient(90deg,#7c3aed,#f472b6)')}
                <button class="menuKnop" data-naarpas="1" style="margin-top:6px">🎟️ OPEN THE PASS</button></div>
              <div class="seizoenBlok"><div class="seizoenKop">📅 COMING THIS SEASON</div>
                ${s.roadmap.map((r, i) => `<div style="padding:3px 0;color:${roadmapAan(i) ? '#86efac' : '#cbd5e1'}">${roadmapAan(i) ? '✅' : '🔒 ' + roadmapDatumTekst(r)} ${r.tekst}</div>`).join('')}</div>
              <div class="seizoenBlok"><div class="seizoenKop">📜 ${s.logNaam || 'RIFT LOGS'} (THE STORY)</div>
                ${s.logs.map((l, i) => `<div style="padding:3px 0;color:${i < v.tier ? '#e9d5ff' : '#475569'}">${i < v.tier ? l : `🔒 LOG ${i + 1} • reach tier ${i + 1}`}</div>`).join('')}</div>
            </div>
            ${vroegAan ? `<div class="seizoenBlok" style="max-width:720px;margin:8px auto"><div class="seizoenKop">🔓 UNRELEASED PREVIEW: look at another season</div>${['', ...Object.keys(SEIZOEN_SPEL)].map(id => `<button class="menuKnop" data-preview="${id}" style="margin:2px">${id ? (LIVE_SEASONS[id] ? `C${LIVE_SEASONS[id].chapter} S${LIVE_SEASONS[id].season}` : id) : 'NOW'}</button>`).join('')}</div>` : ''}
            <button class="terug" data-seizoenterug="1">◀ BACK</button>`;
        vak.querySelectorAll('[data-preview]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); try { if (b.dataset.preview) localStorage.setItem('robotarena_preview', b.dataset.preview); else localStorage.removeItem('robotarena_preview'); } catch (er) { /* */ } toonPopup('🔓 Loading that season...', '#fde047'); setTimeout(() => location.reload(), 600); }));
        vak.querySelector('[data-naarpas]').addEventListener('click', e => { e.stopPropagation(); shopTab = 'pas'; toonTab('shop'); tekenShop(); if (typeof tekenLobbyNav === 'function') tekenLobbyNav(); });
    }
    vak.querySelector('[data-seizoenterug]').addEventListener('click', e => { e.stopPropagation(); toonTab('menu'); if (typeof tekenLobbyNav === 'function') tekenLobbyNav(); });
}
function openSeizoen() { toonTab('seizoen'); tekenSeizoen(); }
// de knop bovenin krijgt de naam van dit seizoen
(() => { const s = SEIZOEN_SPEL[seizoenNuId()], k = document.querySelector('[data-lobbynav="seizoen"]'); if (k && s) k.innerHTML = `<span>${s.icoon}</span>${s.naam}`; })();
const seizoenStijl = document.createElement('style');
seizoenStijl.textContent = `
    #tab-seizoen { max-height: calc(100vh - 76px); overflow-y: auto; width: 100%; box-sizing: border-box; padding: 0 12px 16px; }   /* de HELE tab scrolt (een scroll-vakje erin werd op kleine schermen 0 pixels hoog) */
    .seizoenInhoud { flex: none; }
    .seizoenBlok { flex: none; background: rgba(15, 23, 42, 0.75); border: 1px solid #4c1d95; border-radius: 12px; padding: 10px 12px; margin: 8px 0; }
    .seizoenKop { font-family: 'Orbitron'; letter-spacing: 2px; color: #e9d5ff; margin-bottom: 6px; font-size: 13px; }
    .seizoenTiers { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin: 8px 0 4px; }
    .seizoenTier { background: #0f172a; border: 1px solid #334155; border-radius: 8px; padding: 4px; font-size: 11px; text-align: center; color: #cbd5e1; display: flex; flex-direction: column; gap: 2px; }
    .seizoenTier b { color: #c084fc; } .seizoenTier.gehaald { border-color: #22d3ee; background: rgba(34, 211, 238, 0.12); }
    @media (max-width: 700px) { .seizoenTiers { grid-template-columns: repeat(2, 1fr); } }`;
document.head.appendChild(seizoenStijl);
