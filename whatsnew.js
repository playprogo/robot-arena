'use strict';
// =====================================================================
// 📰 WHAT'S NEW + 📦 VERSIE
//   RA_VERSIE = het versienummer van het spel (zie je rechtsonder in de lobby en in SETTINGS)
//   RA_NIEUWS = alle updates, de NIEUWSTE BOVENAAN. Nieuwe update? Zet een nieuw blokje bovenaan en verhoog de versie.
//   Spelers die de nieuwste update nog niet zagen, krijgen hem 1 keer vanzelf te zien (en een NEW-bolletje op de knop).
//   Met UNRELEASED aan zie je ook wat er nog NIET uit is (de volgende versie).
// =====================================================================
const RA_VERSIE = { nr: '3.0.3', naam: 'THE RIFT UPDATE', datum: '6 Dec 2026' };
const RA_VERSIE_NIEUW = { nr: '3.3.0', naam: 'CHAPTER 4: THE RED EYE', datum: 'December 2027' };   // (alleen met UNRELEASED aan)
const RA_NIEUWS = [
    { versie: '3.0.3', titel: '👤 M&M ACCOUNT + SHARED FRIENDS', datum: '6 Dec 2026', items: [
        ['👤', 'M&M Account', 'Make your account on m-m-studios.vercel.app: one code for ALL our games, with your own name and emoji. Type it in SETTINGS → Cloud Save.'],
        ['👥', 'Friends from Kingdom Defense', 'You can now add Kingdom Defense friend codes too. You see when they are playing Kingdom Defense!']
    ] },
    { versie: '3.0.2', titel: '✨ SKIN STYLES + 🎵 LOBBY MUSIC', datum: '6 Dec 2026', items: [
        ['✨', 'Skin styles', 'Every robot skin now has 4 styles: NORMAL, GOLD, SHADOW and NEON (the neon one changes color!). Pick them in the 🎒 LOCKER under your skins.'],
        ['🎵', 'Lobby music', 'Choose the music in the lobby: Chill Circuit, Boss Mode, 8-Bit Hero, Rift Echo, Glitch Beats or Kingdom March (🎒 LOCKER → MUSIC).']
    ] },
    { versie: '3.0.1', titel: '🔧 BUG FIX', datum: '6 Dec 2026', items: [
        ['💾', 'Your skins stay on', 'Some skins, emotes and weapon skins were reset to default when you refreshed the page. Fixed!']
    ] },
    { versie: '3.0.0', titel: '🌀 THE RIFT UPDATE • CHAPTER 1 SEASON 1', datum: '6 Dec 2026', items: [
        ['🏠', 'A brand new LOBBY', 'Your robot on a podium, your friends next to you, all game modes on the right and a big PLAY button. Tap ➕ on an empty circle to invite a friend!'],
        ['🌀', 'Season 1: THE RIFT', 'Rifts open in your matches: walk in for a RIFT JUMP and land with a RIFT SLAM! Check the new THE RIFT tab for your progression, the story logs and what is coming.'],
        ['🎬', 'Season story missions', 'Story Mode has 2 new missions for this season. Meet the RIFT HUNTER!'],
        ['🎟️', 'New battle pass', '20 levels, a NEW pass every season (3.5 weeks), and 2 real robot skins: RIFT HUNTER and EVIL BOB (play as the villain!).'],
        ['🛒', 'Daily shop + 🎒 Locker', 'The whole shop changes every day. Equip everything you own in the new LOCKER.'],
        ['✨', 'Better skins', 'All robot skins got glowing auras, floating particles and moving parts (a parrot, a radar, a swinging tail...). And COLORS now work on every skin!'],
        ['🕺', '14 emotes', 'Dance in the lobby and in matches (hold J). New emotes are in the daily shop.'],
        ['🔫', 'Weapon skins + Boomerang Saw', '10 weapon skins, a new Boomerang Saw instead of the slingshot, and a different crosshair for every weapon.'],
        ['💎', 'The Mythic Bolt', 'Super rare (1 in 10,000 robots): grab it and the WHOLE shop is yours.'],
        ['📅', 'LIVE EVENT on 2 January', 'THE RIFT: a giant live event in Robot Arena AND Kingdom Defense at the same time. Don\'t miss it!'],
        ['☁️', 'Cloud save', 'Your Kingdom Defense code gives you the same name and icon here, and you can MERGE two codes into one account.'],
        ['📱', 'Phone fixes', 'The lobby and the emote wheel work better on phones.']
    ] }
];
const RA_NIEUWS_VOORUIT = { versie: '3.1.0', titel: '👾 CHAPTER 2: THE GLITCH (UNRELEASED)', datum: 'April 2027', items: [
    ['🗺️', '3 new maps', 'Neo Kingdom, Glitch City and Ocean of Code.'],
    ['🎮', 'A new gameplay every season', 'Mini towers (K), Glitch Events, Rising Tide and Team Powers.'],
    ['🎟️', '8 new pass skins', 'Neo Knight, Glitch Scout, Pixel Bob, Hacker, Surf Bot, Deep Sea Glitch, Reboot Bob and The Glitch.'],
    ['🎬', '4 new live events', 'The Glitch Awakens, System Crash, The Code Wave and The Reboot.']
] };

const RA_NIEUWS_VOORUIT_C4 = { versie: '3.3.0', titel: '👁️ CHAPTER 4: THE RED EYE (UNRELEASED)', datum: 'December 2027', items: [
    ['👁️', 'IRIS', 'The old security system wakes up and thinks every robot is a bug. But is she really evil?'],
    ['🗺️', 'New map: SERVER CORE', 'Server racks, blinking lights and a giant red eye that follows you.'],
    ['🎮', 'A new gameplay every season', 'Dodge the SCAN, escape DELETE circles, jump over FIREWALLS and call in an IRIS STRIKE (L).'],
    ['🎟️', '8 pass skins + 4 sidekicks', 'Red Eye, Scanner Bot, Deleter, Void Bob, Firewall Knight, Server Guardian, Blue Iris, Bob Ultimate.'],
    ['🎬', '4 live events + 8 story missions', 'Iris Awakens, Delete Mode, The Server Core and the finale REBOOT IRIS.'],
    ['🎛️', 'Custom rules, vehicles, broken walls, crossover', 'Pick the rules with friends, ride a hoverboard or mini mech, blow up walls, and do challenges in Robot Arena AND Kingdom Defense!']
] };
const RA_NIEUWS_VOORUIT_C3 = { versie: '3.2.0', titel: '🟡 CHAPTER 3: BOB.EXE (UNRELEASED)', datum: 'August 2027', items: [
    ['😱', 'The big plot twist', 'Bob acts weird, the Rift Hunter takes off his hood... and who made all the villains? Play the story to find out!'],
    ['🗺️', 'New map: TIME CITADEL', 'Giant clock towers, flying golden gears and a spinning hourglass.'],
    ['🎮', 'A new gameplay every season', 'Golden Bob helper, Time Rifts (old seasons come back!), REWIND (U) and Choose your Bob (Past or Future + TIME STOP).'],
    ['🎟️', '8 new pass skins', 'Glitched Bob, Golden Eye, Time Knight, Clockwork Bot, Rift Hunter Unmasked, Future Bob, Bob Prime and Omega Bob.'],
    ['🎬', '4 new live events + 8 story missions', 'The Message, Time Collapse, Unmasked and the chapter finale BOB VS BOB.'],
    ['🐾', 'Sidekicks', 'A little robot buddy floats next to you in the lobby and dances along! 6 in the daily shop, 1 in every season pass (level 15)... and 1 secret one. 🦆'],
    ['🎨', 'Theme weeks', 'Snow week, neon week, gold week, retro week: in ALL our games at the same time!'],
    ['🏠', 'A unique lobby every season', 'Rifts, ice crystals, a mothership, castles, glitch city, a code ocean, clocks, a theater... the lobby changes with every season!']
] };
const raVersieTekst = () => (typeof vroegAan !== 'undefined' && vroegAan) ? `v${RA_VERSIE_NIEUW.nr} • ${RA_VERSIE_NIEUW.naam} (UNRELEASED)` : `v${RA_VERSIE.nr} • ${RA_VERSIE.naam}`;
let nieuwGezien = '';
try { nieuwGezien = localStorage.getItem('robotarena_nieuws') || ''; } catch (e) { /* */ }

function toonNieuws() {
    let vak = document.getElementById('nieuwsVak');
    if (!vak) { vak = document.createElement('div'); vak.id = 'nieuwsVak'; document.body.appendChild(vak); vak.addEventListener('click', e => { e.stopPropagation(); if (e.target === vak) sluitNieuws(); }); }
    const lijst = (typeof vroegAan !== 'undefined' && vroegAan) ? [RA_NIEUWS_VOORUIT_C4, RA_NIEUWS_VOORUIT_C3, RA_NIEUWS_VOORUIT, ...RA_NIEUWS] : RA_NIEUWS;
    vak.innerHTML = `<div class="nieuwsKaart"><h2>📰 WHAT'S NEW</h2><div class="nieuwsVersie">📦 ${raVersieTekst()}</div>
        ${lijst.map(u => `<div class="nieuwsUpdate"><div class="nieuwsTitel">${u.titel} <small>v${u.versie} • ${u.datum}</small></div>
            ${u.items.map(([ic, kop, tekst]) => `<div class="nieuwsItem"><span>${ic}</span><div><b>${kop}</b><br>${tekst}</div></div>`).join('')}</div>`).join('')}
        <button class="menuKnop" id="nieuwsDicht">✅ LET'S PLAY!</button></div>`;
    vak.classList.remove('verborgen');
    vak.querySelector('#nieuwsDicht').addEventListener('click', e => { e.stopPropagation(); sluitNieuws(); });
    nieuwGezien = RA_NIEUWS[0].versie;
    try { localStorage.setItem('robotarena_nieuws', nieuwGezien); } catch (e) { /* */ }
    tekenNieuwsKnop();
}
function sluitNieuws() { const v = document.getElementById('nieuwsVak'); if (v) v.classList.add('verborgen'); }

// 📰 een knop in de lobby (met een NEW-bolletje) en het versienummer rechtsonder
(() => {
    const nav = document.querySelector('.lobbyNav');
    if (nav) {
        const k = document.createElement('button'); k.id = 'nieuwsKnop';
        k.addEventListener('click', e => { e.stopPropagation(); toonNieuws(); });
        nav.insertBefore(k, nav.children[1] || null);
    }
    const v = document.createElement('div'); v.id = 'versieLabel'; v.textContent = raVersieTekst(); document.getElementById('tab-menu').appendChild(v);
    const inst = document.querySelector('#tab-settings .instellingen');   // ⚙️ en in SETTINGS
    if (inst) { const rij = document.createElement('div'); rij.className = 'instRij'; rij.innerHTML = `<b>📦 VERSION</b><span style="font-family:Orbitron;letter-spacing:2px">${raVersieTekst()} • ${RA_VERSIE.datum}</span><button class="menuKnop" id="nieuwsInst">📰 WHAT'S NEW</button>`; inst.appendChild(rij); rij.querySelector('#nieuwsInst').addEventListener('click', e => { e.stopPropagation(); toonNieuws(); }); }
    tekenNieuwsKnop();
})();
function tekenNieuwsKnop() {
    const k = document.getElementById('nieuwsKnop'); if (!k) return;
    k.innerHTML = `<span>📰</span>NEW${nieuwGezien !== RA_NIEUWS[0].versie ? '<i class="nieuwBol"></i>' : ''}`;
}
// de eerste keer na een update: vanzelf laten zien (als de lobby open is)
setTimeout(() => { if (nieuwGezien !== RA_NIEUWS[0].versie && document.body.classList.contains('lobby')) toonNieuws(); }, 3500);

const nieuwsStijl = document.createElement('style');
nieuwsStijl.textContent = `
    #nieuwsVak { position: fixed; inset: 0; z-index: 80; background: rgba(2, 6, 23, 0.82); display: flex; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box; }
    #nieuwsVak.verborgen { display: none; }
    .nieuwsKaart { width: min(680px, 100%); max-height: 88vh; overflow-y: auto; background: linear-gradient(160deg, #1e1b4b, #020617); border: 2px solid #a855f7; border-radius: 18px; padding: 16px 18px; text-align: left; color: #e2e8f0; font-family: Rajdhani, sans-serif; box-sizing: border-box; }
    .nieuwsKaart h2 { margin: 0; font-family: Orbitron; letter-spacing: 5px; color: #fde047; text-align: center; }
    .nieuwsVersie { text-align: center; font-family: Orbitron; font-size: 12px; letter-spacing: 2px; color: #c4b5fd; margin: 4px 0 10px; }
    .nieuwsUpdate { border-top: 1px solid #4c1d95; padding-top: 8px; margin-top: 8px; }
    .nieuwsTitel { font-family: Orbitron; letter-spacing: 2px; color: #f0abfc; margin-bottom: 6px; } .nieuwsTitel small { color: #94a3b8; font-size: 11px; }
    .nieuwsItem { display: flex; gap: 10px; align-items: flex-start; padding: 5px 0; font-size: 15px; } .nieuwsItem span { font-size: 22px; width: 30px; text-align: center; flex: none; } .nieuwsItem b { color: #fff; }
    .nieuwsKaart .menuKnop { display: block; margin: 12px auto 0; }
    #nieuwsKnop { position: relative; } .nieuwBol { position: absolute; top: 12px; right: 4px; width: 9px; height: 9px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 6px #ef4444; }
    #versieLabel { display: none; position: fixed; right: 12px; bottom: 6px; z-index: 3; font-family: Orbitron; font-size: 10px; letter-spacing: 2px; color: #64748b; pointer-events: none; }
    body.lobby #versieLabel { display: block; }`;
document.head.appendChild(nieuwsStijl);
