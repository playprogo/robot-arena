// ⚠️ GEMAAKT DOOR maak-showmotor.py uit liveshow.js (Robot Arena). Niet hier veranderen, maar in liveshow.js!
(() => {
'use strict';
// =====================================================================
// 🎬 LIVE SHOWS: de grote live events aan het einde van elk seizoen (in Robot Arena ÉN Kingdom Defense).
// "THE EVIL BOB SAGA":  1. THE RIFT  •  2. THE FROZEN CORE  •  3. THE MOTHERSHIP  •  4. THE FINAL BATTLE
//
// Hoe werkt het?
//   LIVE_EPISODES = de afleveringen, als DATA: een tijdlijn van stappen ("van 20 tot 42 seconden: filmbalken,
//                   scheuren, deze tekst...") en momenten ("op 32 seconden: BOEM").
//   class LiveShow = de MOTOR die een aflevering afspeelt: tekenen, geluid, tikken tellen, de tijdlijn volgen.
// Zo maak je een nieuwe aflevering door alleen DATA toe te voegen; de motor blijft hetzelfde.
// Dit bestand staat precies hetzelfde in allebei de spellen. Wat per spel anders is (invasie, baas, beloning)
// geeft het spel mee als functies (hooks).
// =====================================================================

// ---------------------------------------------------------------------
// 📺 DE AFLEVERINGEN
//   prop:   wat er in de lucht hangt ('portal', 'crystal', 'ufo', 'final')
//   steps:  { a, b (seconden), say: [titel, ondertitel, kleur], fx: [effecten], film, shake, big, bar }
//           een tekst mag ook { ra: '...', kd: '...' } zijn (anders per spel)
//   moments: [seconde, wat]  (boom, boomBig, evil, beam, win, invasion, boss, reward)
// ---------------------------------------------------------------------
const LIVE_EPISODES = {
    rift: {
        nr: 1, name: 'THE RIFT', icon: '🌀', season: 'December 2026 (finale: 2 January 2027)', duration: 185, prop: 'portal',
        colors: { a: '#c084fc', b: '#22d3ee', evilA: '#ef4444', evilB: '#fb923c', alarm: '239,68,68', sky: '10,0,30', crack: '#e9d5ff', firework: ['#f472b6', '#22d3ee', '#facc15', '#a78bfa'] },
        open: [32, 38], close: [150, 154], evilFrom: 80, evilTo: 150, shockwaves: [32, 36, 150, 153],
        spawn: { ra: ['🟢', '🟢', '🟣', '👑', '🏰', '🐉'], kd: ['🤖', '🤖', '🦾', '⚙️', '🚀', '👾'] },
        steps: [
            { a: 0, b: 15, say: ['🚨 WARNING: STRANGE ENERGY DETECTED', 'Something is happening in BOTH worlds...', '#ef4444'], fx: ['alarm'], shake: 1 },
            { a: 15, b: 20, big: 'count', fx: ['alarm'], shake: 3 },
            { a: 20, b: 32, say: ['⚡ THE SKY IS CRACKING!', 'Robot Arena and Kingdom Defense are colliding...'], fx: ['cracks'], film: true },
            { a: 32, b: 42, say: ['🌀 THE RIFT IS OPEN!', { ra: 'Something from the Kingdom is coming through...', kd: 'Something from the Robot Arena is coming through...' }], film: true, shake: 14 },
            { a: 42, b: 80, say: [{ ra: '🟢 THE BLOBS ARE HERE!', kd: '🤖 THE ROBOTS ARE HERE!' }, { ra: 'Kingdom Defense is leaking into the Arena! Fight back!', kd: 'Robot Arena is leaking into your Kingdom! Defend!' }], fx: ['spawn', 'meteors', 'lightning'], shake: 2 },
            { a: 80, b: 87, say: ['⚠️ THE RIFT IS UNSTABLE...', 'Something BIG is looking through...', '#ef4444'], fx: ['villain'], film: true, shake: 8 },
            { a: 87, b: 95, say: ['😈 EVIL BOB: HAHAHA!', 'BOTH WORLDS WILL BE MINE!', '#ef4444'], fx: ['villain', 'heart'], film: true },
            { a: 95, b: 125, say: ['⚔️ FIGHT EVIL BOB!', { ra: 'Destroy his army in the Arena!', kd: 'Defend your Kingdom from his army!' }, '#ef4444'], fx: ['villain', 'heart', 'lasers'], bar: { label: '😈 EVIL BOB • TAP / CLICK TO HIT HIM!', dir: 'down', time: 45, tap: 0.006, color: 'linear-gradient(90deg,#7f1d1d,#ef4444)' } },
            { a: 125, b: 128, say: ['🤖 BOB: HOLD ON, FRIENDS!', 'I\'M COMING!!!', '#22d3ee'], fx: ['villain', 'hero'], film: true },
            { a: 128, b: 146, say: ['🤖 BOB: CHARGE MY BOB BEAM!', 'TAP or CLICK as fast as you can!', '#22d3ee'], fx: ['villain', 'hero', 'heart'], bar: { label: '🔋 BOB BEAM CHARGE • TAP / CLICK!', dir: 'up', time: 22, tap: 0.004, color: 'linear-gradient(90deg,#22d3ee,#a855f7,#f472b6)' } },
            { a: 146, b: 151, say: ['🔫 BOB BEAM: FIIIIRE!!!', '😈 EVIL BOB: NOOOOOOOO!', '#22d3ee'], fx: ['villain', 'hero', 'beam'], film: true, shake: 18 },
            { a: 151, b: 158, fx: ['flash'], film: true, shake: 10 },
            { a: 158, b: 176, say: ['✨ THE RIFT IS CLOSED!', 'YOU SAVED BOTH WORLDS! 🎁', '#facc15'], fx: ['fireworks'] },
            { a: 176, b: 185, say: ['TO BE CONTINUED...', 'NEXT SEASON: ❄️ THE FROZEN CORE', '#f472b6'], fx: ['fireworks'], film: true }
        ],
        moments: [[32, 'boom'], [36, 'boom'], [42, 'invasion'], [87, 'evil'], [95, 'boss'], [146, 'beam'], [152, 'boomBig'], [157, 'reward'], [158, 'win']],
        reward: { bolts: 500, raSkin: 'rift', mmc: 1000, bobc: 25, kdSkin: 'rift' }
    },
    frozen: {
        nr: 2, name: 'THE FROZEN CORE', icon: '❄️', season: 'January 2027', duration: 185, prop: 'crystal',
        colors: { a: '#bae6fd', b: '#38bdf8', evilA: '#93c5fd', evilB: '#ef4444', alarm: '56,189,248', sky: '2,12,30', crack: '#e0f2fe', firework: ['#e0f2fe', '#38bdf8', '#a5f3fc', '#ffffff'] },
        open: [22, 36], close: [148, 152], evilFrom: 75, evilTo: 146, shockwaves: [36, 148, 151],
        spawn: { ra: ['❄️', '🧊', '❄️', '🟢', '☃️'], kd: ['❄️', '🧊', '❄️', '🤖', '☃️'] },
        steps: [
            { a: 0, b: 15, say: ['❄️ THE TEMPERATURE IS DROPPING...', 'Everything is getting very, very cold...', '#38bdf8'], fx: ['alarm', 'snow'], shake: 1 },
            { a: 15, b: 20, big: 'count', fx: ['alarm', 'snow'], shake: 2 },
            { a: 20, b: 36, say: ['🧊 THE SKY IS FREEZING!', 'Something HUGE is coming down...', '#38bdf8'], fx: ['snow', 'cracks'], film: true, shake: 6 },
            { a: 36, b: 40, say: ['💎 THE FROZEN CORE!', 'A giant ice crystal floats above both worlds', '#38bdf8'], fx: ['snow'], film: true, shake: 12 },
            { a: 40, b: 75, say: ['🌨️ BLIZZARD!', { ra: 'Frozen robots and ice blobs are attacking the Arena!', kd: 'A frost storm hits your Kingdom!' }, '#38bdf8'], fx: ['snow', 'snowHeavy', 'spawn', 'lightning'], shake: 2 },
            { a: 75, b: 83, say: ['👀 WAIT... SOMEBODY IS INSIDE THE CORE!', 'Is that... EVIL BOB?!', '#93c5fd'], fx: ['snow', 'villain', 'frozen'], film: true },
            { a: 83, b: 90, say: ['😈 EVIL BOB: YOU THOUGHT YOU BEAT ME?', 'THIS ICE MAKES ME STRONGER! HAHAHA!', '#ef4444'], fx: ['snow', 'villain', 'frozen', 'heart'], film: true, shake: 6 },
            { a: 90, b: 120, say: ['🔥 MELT THE CORE!', 'TAP or CLICK to heat it up! Fight the frozen army!', '#fb923c'], fx: ['snow', 'villain', 'frozen', 'heart', 'iceCracks'], bar: { label: '🔥 CORE TEMPERATURE • TAP / CLICK!', dir: 'up', time: 40, tap: 0.005, color: 'linear-gradient(90deg,#38bdf8,#fb923c,#ef4444)' } },
            { a: 120, b: 125, say: ['💥 THE CORE IS CRACKING!', '😈 EVIL BOB: NO NO NO!', '#fb923c'], fx: ['villain', 'iceCracks'], film: true, shake: 10 },
            { a: 125, b: 140, say: ['🤖 BOB: NOW! ALL TOGETHER!', 'Charge the BOB BEAM to shatter the core!', '#22d3ee'], fx: ['villain', 'iceCracks', 'hero'], bar: { label: '🔋 BOB BEAM CHARGE • TAP / CLICK!', dir: 'up', time: 15, tap: 0.005, color: 'linear-gradient(90deg,#22d3ee,#a855f7)' } },
            { a: 140, b: 148, say: ['🔫 BOB BEAM: FIIIRE!', '😈 EVIL BOB: I\'LL BE BAAAACK!', '#22d3ee'], fx: ['villain', 'villainEscape', 'hero', 'beam'], film: true, shake: 16 },
            { a: 148, b: 155, fx: ['flash', 'shards'], film: true, shake: 10 },
            { a: 155, b: 175, say: ['❄️ THE CORE IS DESTROYED!', 'The ice melts... both worlds are safe (for now) 🎁', '#e0f2fe'], fx: ['fireworks'] },
            { a: 175, b: 185, say: ['...BUT EVIL BOB ESCAPED.', 'NEXT SEASON: 👽 THE MOTHERSHIP', '#f472b6'], fx: ['fireworks'], film: true }
        ],
        moments: [[36, 'boom'], [40, 'invasion'], [83, 'evil'], [90, 'boss'], [140, 'beam'], [148, 'boomBig'], [154, 'reward'], [155, 'win']],
        reward: { bolts: 600, raSkin: 'frostcore', mmc: 1200, bobc: 30, kdSkin: 'frostcore' }
    },
    mothership: {
        nr: 3, name: 'THE MOTHERSHIP', icon: '👽', season: 'February 2027', duration: 185, prop: 'ufo',
        colors: { a: '#4ade80', b: '#a3e635', evilA: '#ef4444', evilB: '#4ade80', alarm: '74,222,128', sky: '0,18,8', crack: '#bbf7d0', firework: ['#4ade80', '#facc15', '#22d3ee', '#f472b6'] },
        open: [24, 40], close: [148, 156], evilFrom: 78, evilTo: 148, shockwaves: [40, 150, 154],
        spawn: { ra: ['🛸', '👽', '🟢', '⚙️'], kd: ['🛸', '👽', '🤖', '🏰'] }, spawnUp: true,
        steps: [
            { a: 0, b: 15, say: ['📡 UNKNOWN SIGNAL DETECTED', 'Beep... boop... something is calling from space...', '#4ade80'], fx: ['alarm'], shake: 1 },
            { a: 15, b: 20, big: 'count', fx: ['alarm'], shake: 2 },
            { a: 20, b: 40, say: ['🛸 LOOK UP!', 'A GIANT SPACESHIP is coming down over both worlds!', '#4ade80'], film: true, shake: 8 },
            { a: 40, b: 78, say: ['👽 TRACTOR BEAMS!', { ra: 'The Mothership is beaming robots into the Arena!', kd: 'The Mothership is stealing things from your Kingdom!' }, '#4ade80'], fx: ['tractor', 'spawn', 'lightning'], shake: 2 },
            { a: 78, b: 86, say: ['📺 INCOMING TRANSMISSION...', 'Captain of the Mothership: ...', '#4ade80'], fx: ['villain', 'tractor'], film: true },
            { a: 86, b: 94, say: ['😈 EVIL BOB: SURPRISE!', 'MY MOTHERSHIP WILL BEAM UP BOTH WORLDS!', '#ef4444'], fx: ['villain', 'heart'], film: true, shake: 6 },
            { a: 94, b: 124, say: ['💻 HACK THE MOTHERSHIP!', 'TAP or CLICK to hack it! Fight off the invaders!', '#4ade80'], fx: ['villain', 'heart', 'tractor', 'lasers'], bar: { label: '💻 HACKING • TAP / CLICK!', dir: 'up', time: 40, tap: 0.005, color: 'linear-gradient(90deg,#14532d,#4ade80,#a3e635)' } },
            { a: 124, b: 130, say: ['⚠️ MOTHERSHIP SYSTEMS: OFFLINE', '😈 EVIL BOB: WHAT?! WHO DID THAT?!', '#facc15'], fx: ['villain'], film: true, shake: 8 },
            { a: 130, b: 142, say: ['🤖 BOB: GREAT HACKING, FRIENDS!', 'Now charge the BOB BEAM and bring it down!', '#22d3ee'], fx: ['villain', 'hero'], bar: { label: '🔋 BOB BEAM CHARGE • TAP / CLICK!', dir: 'up', time: 12, tap: 0.006, color: 'linear-gradient(90deg,#22d3ee,#a855f7)' } },
            { a: 142, b: 148, say: ['🔫 BOB BEAM: FIIIRE!', '😈 EVIL BOB: MY SHIIIIP!', '#22d3ee'], fx: ['villain', 'villainEscape', 'hero', 'beam'], film: true, shake: 16 },
            { a: 148, b: 158, say: ['💥 THE MOTHERSHIP IS GOING DOWN!', '', '#fb923c'], fx: ['crash', 'flash'], film: true, shake: 14 },
            { a: 158, b: 176, say: ['🛸 THE MOTHERSHIP IS DESTROYED!', 'YOU SAVED BOTH WORLDS AGAIN! 🎁', '#4ade80'], fx: ['fireworks'] },
            { a: 176, b: 185, say: ['EVIL BOB IS PREPARING HIS FINAL PLAN...', 'NEXT SEASON: 👑 THE FINAL BATTLE', '#f472b6'], fx: ['fireworks'], film: true }
        ],
        moments: [[40, 'boom'], [40, 'invasion'], [86, 'evil'], [94, 'boss'], [142, 'beam'], [150, 'boomBig'], [154, 'boomBig'], [157, 'reward'], [158, 'win']],
        reward: { bolts: 700, raSkin: 'mothership', mmc: 1400, bobc: 35, kdSkin: 'mothership' }
    },
    finale: {
        nr: 4, name: 'THE FINAL BATTLE', icon: '👑', season: 'March 2027', duration: 200, prop: 'final',
        colors: { a: '#facc15', b: '#f472b6', evilA: '#ef4444', evilB: '#a855f7', alarm: '250,204,21', sky: '20,4,10', crack: '#fef08a', firework: ['#facc15', '#f472b6', '#22d3ee', '#4ade80', '#a78bfa', '#fb923c'] },
        open: [26, 40], close: [166, 170], evilFrom: 70, evilTo: 166, shockwaves: [32, 40, 166, 169], bigVillain: true,
        spawn: { ra: ['🟢', '❄️', '🛸', '🐉', '👑'], kd: ['🤖', '❄️', '🛸', '🦾', '👾'] },
        steps: [
            { a: 0, b: 15, say: ['🚨🚨 EVERYTHING IS SHAKING 🚨🚨', 'This is it. The final battle is coming.', '#facc15'], fx: ['alarm'], shake: 3 },
            { a: 15, b: 20, big: 'count', fx: ['alarm'], shake: 5 },
            { a: 20, b: 40, say: ['🌀❄️🛸 ALL AT ONCE!', 'The Rift, the Core AND the Mothership are back!', '#facc15'], fx: ['cracks', 'snow'], film: true, shake: 12 },
            { a: 40, b: 70, say: ['⚔️ THE BIGGEST INVASION EVER!', { ra: 'Blobs, ice robots AND aliens in the Arena!', kd: 'Robots, ice AND aliens in your Kingdom!' }, '#facc15'], fx: ['spawn', 'meteors', 'lightning', 'snow', 'tractor'], shake: 3 },
            { a: 70, b: 80, say: ['😈😈😈', 'EVIL BOB... IS... GIANT?!', '#ef4444'], fx: ['villain'], film: true, shake: 12 },
            { a: 80, b: 90, say: ['😈 EVIL BOB: THIS IS MY FINAL FORM!', 'BOW BEFORE ME, BOTH WORLDS!', '#ef4444'], fx: ['villain', 'heart'], film: true, shake: 6 },
            { a: 90, b: 125, say: ['⚔️ FINAL BOSS: GIANT EVIL BOB!', 'EVERYONE: TAP / CLICK AND FIGHT!', '#ef4444'], fx: ['villain', 'heart', 'lasers', 'meteors'], bar: { label: '😈 GIANT EVIL BOB • TAP / CLICK!', dir: 'down', time: 50, tap: 0.005, color: 'linear-gradient(90deg,#7f1d1d,#ef4444,#facc15)' } },
            { a: 125, b: 132, say: ['😈 EVIL BOB: IS THAT ALL YOU GOT?!', 'He is still standing...', '#ef4444'], fx: ['villain'], film: true, shake: 8 },
            { a: 132, b: 140, say: ['🤖 BOB: NOT ALONE, YOU AREN\'T!', 'Bob brings EVERY friend from both worlds!', '#22d3ee'], fx: ['villain', 'hero'], film: true },
            { a: 140, b: 158, say: ['💪 THE ULTIMATE BOB BEAM!', 'TAP / CLICK FASTER THAN EVER!', '#22d3ee'], fx: ['villain', 'hero', 'heart'], bar: { label: '🔋 ULTIMATE BOB BEAM • TAP / CLICK!', dir: 'up', time: 20, tap: 0.004, color: 'linear-gradient(90deg,#22d3ee,#a855f7,#facc15,#f472b6)' } },
            { a: 158, b: 166, say: ['🌈 ULTIMATE BOB BEAM!!!', '😈 EVIL BOB: IMPOSSIBLEEEEEE!', '#facc15'], fx: ['villain', 'hero', 'beam', 'rainbowBeam'], film: true, shake: 22 },
            { a: 166, b: 174, fx: ['flash'], film: true, shake: 12 },
            { a: 174, b: 192, say: ['👑 YOU WON THE FINAL BATTLE!', 'EVIL BOB IS GONE. BOTH WORLDS ARE FREE! 🎁', '#facc15'], fx: ['fireworks', 'fireworksBig'] },
            { a: 192, b: 200, say: ['M&M STUDIOS PRESENTS: THE EVIL BOB SAGA', 'Thank you for playing all 4 episodes! 💜', '#f472b6'], fx: ['fireworks'], film: true }
        ],
        moments: [[32, 'boom'], [40, 'boom'], [40, 'invasion'], [80, 'evil'], [90, 'boss'], [158, 'beam'], [167, 'boomBig'], [173, 'reward'], [174, 'win']],
        reward: { bolts: 1000, raSkin: 'legend', mmc: 2000, bobc: 50, kdSkin: 'legend' }
    }
};
// ---------------------------------------------------------------------
// 📖 CHAPTER 2: "THE GLITCH" (april t/m juli 2027). Uit de stukjes code van Evil Bob is THE GLITCH ontstaan:
// een virus dat beide werelden herschrijft. Deze afleveringen worden gemaakt met een "recept" (c2Aflevering),
// zodat ze allemaal dezelfde opbouw hebben, maar met eigen teksten, kleuren en effecten.
// ---------------------------------------------------------------------
function c2Aflevering(o) {
    const g = '#22c55e';
    return {
        nr: o.nr, name: o.name, icon: o.icon, season: o.season, duration: 185, prop: o.prop, bigVillain: o.big,
        colors: { a: o.a, b: o.b, evilA: '#22c55e', evilB: '#e879f9', alarm: o.alarm, sky: o.sky, crack: o.crack, villain: g, firework: o.firework },
        open: [32, 38], close: [150, 154], evilFrom: 80, evilTo: 150, shockwaves: [32, 36, 150, 153], spawn: o.spawn, spawnUp: o.spawnUp,
        steps: [
            { a: 0, b: 15, say: o.t0, fx: ['alarm', ...(o.extraFx || [])], shake: 1 },
            { a: 15, b: 20, big: 'count', fx: ['alarm'], shake: 3 },
            { a: 20, b: 32, say: o.t1, fx: ['cracks', ...(o.extraFx || [])], film: true },
            { a: 32, b: 42, say: o.t2, film: true, shake: 14 },
            { a: 42, b: 80, say: o.t3, fx: ['spawn', 'lightning', ...(o.invFx || [])], shake: 2 },
            { a: 80, b: 87, say: o.t4, fx: ['villain'], film: true, shake: 8 },
            { a: 87, b: 95, say: o.t5, fx: ['villain', 'heart'], film: true },
            { a: 95, b: 125, say: o.t6, fx: ['villain', 'heart', 'lasers'], bar: { label: o.barLabel, dir: o.barDir || 'down', time: 45, tap: 0.006, color: `linear-gradient(90deg,#052e16,${g},${o.a})` } },
            { a: 125, b: 128, say: ['🤖 BOB: I\'VE GOT A PLAN!', o.helper || 'Everybody, listen to me!', '#22d3ee'], fx: ['villain', 'hero'], film: true },
            { a: 128, b: 146, say: o.t8, fx: ['villain', 'hero', 'heart'], bar: { label: o.beamLabel || '🔋 BOB BEAM CHARGE • TAP / CLICK!', dir: 'up', time: 22, tap: 0.004, color: 'linear-gradient(90deg,#22d3ee,#a855f7,#f472b6)' } },
            { a: 146, b: 151, say: o.t9, fx: ['villain', 'hero', 'beam', ...(o.big ? ['rainbowBeam'] : [])], film: true, shake: 18 },
            { a: 151, b: 158, fx: ['flash'], film: true, shake: 10 },
            { a: 158, b: 176, say: o.t10, fx: ['fireworks', ...(o.big ? ['fireworksBig'] : [])] },
            { a: 176, b: 185, say: o.t11, fx: ['fireworks'], film: true }
        ],
        moments: [[32, 'boom'], [36, 'boom'], [42, 'invasion'], [87, 'evil'], [95, 'boss'], [146, 'beam'], [152, 'boomBig'], [157, 'reward'], [158, 'win']],
        reward: o.reward
    };
}
Object.assign(LIVE_EPISODES, {
    glitchwake: c2Aflevering({ nr: 5, name: 'THE GLITCH AWAKENS', icon: '👾', season: 'April 2027', prop: 'portal',
        a: '#22c55e', b: '#e879f9', alarm: '34,197,94', sky: '0,14,6', crack: '#bbf7d0', firework: ['#22c55e', '#e879f9', '#22d3ee', '#facc15'],
        spawn: { ra: ['👾', '🟩', '🟢', '🏰'], kd: ['👾', '🟩', '🤖', '⚙️'] },
        t0: ['⚠️ ERROR 404: WORLD NOT FOUND', 'Neo Kingdom is... flickering?', '#22c55e'], t1: ['🟩 THE SKY IS TURNING INTO PIXELS', 'Something is rewriting the world...', '#22c55e'],
        t2: ['👾 A GLITCH PORTAL!', 'Green code is pouring out of the sky!', '#22c55e'], t3: [{ ra: '👾 GLITCHED BLOBS IN THE ARENA!', kd: '👾 GLITCHED ROBOTS IN YOUR KINGDOM!' }, 'Everything they touch turns into pixels!', '#22c55e'],
        t4: ['📡 A VOICE FROM THE CODE...', 'h-h-hello... w-world...', '#22c55e'], t5: ['👾 THE GLITCH: I AM WHAT IS LEFT OF EVIL BOB', 'AND I WILL REWRITE EVERYTHING!', '#22c55e'],
        t6: ['⚔️ DEBUG THE GLITCH!', 'TAP / CLICK to delete its code!', '#22c55e'], barLabel: '👾 THE GLITCH • TAP / CLICK TO DEBUG!',
        t8: ['🤖 BOB: CHARGE THE ANTIVIRUS BEAM!', 'TAP or CLICK as fast as you can!', '#22d3ee'], beamLabel: '🛡️ ANTIVIRUS CHARGE • TAP / CLICK!',
        t9: ['🛡️ ANTIVIRUS BEAM: FIRE!', '👾 THE GLITCH: ERROR... ERROR... I\'LL BE B-B-BACK', '#22d3ee'],
        t10: ['✅ GLITCH QUARANTINED!', 'For now... 🎁', '#22c55e'], t11: ['TO BE CONTINUED...', 'NEXT SEASON: 🏙️ SYSTEM CRASH', '#e879f9'],
        reward: { bolts: 600, raSkin: 'glitchcore', mmc: 1200, bobc: 30, kdSkin: 'glitchcore' } }),
    crash: c2Aflevering({ nr: 6, name: 'SYSTEM CRASH', icon: '🏙️', season: 'May 2027', prop: 'final', extraFx: ['cracks'],
        a: '#e879f9', b: '#22d3ee', alarm: '232,121,249', sky: '14,0,18', crack: '#f5d0fe', firework: ['#e879f9', '#22d3ee', '#22c55e'],
        spawn: { ra: ['🟪', '🟩', '👾', '🏢'], kd: ['🟪', '🟩', '👾', '🏢'] }, invFx: ['meteors', 'tractor'],
        t0: ['💻 SYSTEM WARNING', 'Glitch City is running out of memory...', '#e879f9'], t1: ['🏙️ THE CITY IS FALLING APART', 'Buildings break into blocks!', '#e879f9'],
        t2: ['💥 BLUE SCREEN OF... DOOM?!', 'The Glitch crashed the whole system!', '#e879f9'], t3: ['🟪 FALLING BLOCKS!', 'Dodge the pixels and fight the glitched army!', '#e879f9'],
        t4: ['👾 THE GLITCH IS BACK', 'And it is BIGGER this time...', '#22c55e'], t5: ['👾 THE GLITCH: CTRL + ALT + DESTROY!', 'I WILL CRASH BOTH WORLDS!', '#22c55e'],
        t6: ['⚔️ REBOOT THE CITY!', 'TAP / CLICK to fight The Glitch!', '#e879f9'], barLabel: '👾 THE GLITCH • TAP / CLICK!',
        t8: ['🤖 BOB: TIME TO RESTART EVERYTHING!', 'Charge the RESTART BEAM!', '#22d3ee'], beamLabel: '🔄 RESTART CHARGE • TAP / CLICK!',
        t9: ['🔄 RESTART BEAM!', '👾 THE GLITCH: NOT THE RESTART BUTTON!', '#22d3ee'],
        t10: ['✅ SYSTEM RESTORED!', 'Glitch City is back online! 🎁', '#e879f9'], t11: ['...BUT THE GLITCH ESCAPED INTO THE SEA', 'NEXT SEASON: 🌊 THE CODE WAVE', '#22d3ee'],
        reward: { bolts: 700, raSkin: 'crashout', mmc: 1400, bobc: 35, kdSkin: 'crashout' } }),
    codewave: c2Aflevering({ nr: 7, name: 'THE CODE WAVE', icon: '🌊', season: 'June 2027', prop: 'crystal', invFx: ['snow', 'snowHeavy'],
        a: '#2dd4bf', b: '#22c55e', alarm: '45,212,191', sky: '0,16,20', crack: '#ccfbf1', firework: ['#2dd4bf', '#22c55e', '#facc15', '#ffffff'],
        spawn: { ra: ['🌊', '🐟', '👾', '🏄'], kd: ['🌊', '🐟', '👾', '🏄'] }, spawnUp: true,
        t0: ['🌊 THE OCEAN OF CODE IS RISING', 'The water is glowing green...', '#2dd4bf'], t1: ['🌊 SOMETHING HUGE IS UNDER THE WATER', 'Grab your surfboard!', '#2dd4bf'],
        t2: ['💎 THE GLITCH CORE RISES FROM THE SEA', 'A crystal full of green code!', '#2dd4bf'], t3: ['🏄 CODE STORM!', 'Waves of glitched fish and robots!', '#2dd4bf'],
        t4: ['👾 THE GLITCH IS INSIDE THE CRYSTAL', 'It is making a GIANT WAVE...', '#22c55e'], t5: ['👾 THE GLITCH: SURF\'S UP, LOSERS!', 'MY CODE WAVE WILL WASH EVERYTHING AWAY!', '#22c55e'],
        t6: ['⚔️ STOP THE WAVE!', 'TAP / CLICK to break the core!', '#2dd4bf'], barLabel: '🌊 CODE WAVE • TAP / CLICK TO STOP IT!',
        t8: ['🤖 BOB: SURF WITH ME, FRIENDS!', 'Charge the BOB BEAM on your boards!', '#22d3ee'],
        t9: ['🔫 BOB BEAM: FIRE!', '👾 THE GLITCH: MY WAAAVE!', '#22d3ee'],
        t10: ['✅ THE WAVE IS GONE!', 'The ocean is calm again 🎁', '#2dd4bf'], t11: ['THE GLITCH HAS ONE LAST PLAN...', 'NEXT SEASON: 🔄 THE REBOOT', '#f472b6'],
        reward: { bolts: 800, raSkin: 'codewave', mmc: 1600, bobc: 40, kdSkin: 'codewave' } }),
    reboot: c2Aflevering({ nr: 8, name: 'THE REBOOT', icon: '🔄', season: 'July 2027', prop: 'final', big: true, extraFx: ['snow'],
        a: '#facc15', b: '#22c55e', alarm: '250,204,21', sky: '12,10,0', crack: '#fef08a', firework: ['#facc15', '#22c55e', '#e879f9', '#22d3ee', '#f472b6'],
        spawn: { ra: ['👾', '🟢', '🛸', '🌊', '🏰'], kd: ['👾', '🤖', '🛸', '🌊', '🏰'] }, invFx: ['meteors', 'tractor'],
        t0: ['🚨 REBOOT IN PROGRESS...', 'Both worlds will restart. Did you choose a side?', '#facc15'], t1: ['🔄 EVERYTHING IS RESTARTING', 'Team Bob vs Team Glitch: this is it!', '#facc15'],
        t2: ['💥 THE FINAL GLITCH PORTAL', 'Everything from Chapter 2 comes back at once!', '#facc15'], t3: ['⚔️ THE BIGGEST GLITCH INVASION EVER!', 'Neo Kingdom, Glitch City and the Ocean, all at once!', '#facc15'],
        t4: ['👾👾👾', 'THE GLITCH... IS... GIANT?!', '#22c55e'], t5: ['👾 THE GLITCH: I AM THE NEW SYSTEM!', 'BOTH WORLDS BELONG TO ME!', '#22c55e'],
        t6: ['⚔️ FINAL BOSS: GIANT GLITCH!', 'EVERYONE: TAP / CLICK AND FIGHT!', '#22c55e'], barLabel: '👾 GIANT GLITCH • TAP / CLICK!',
        t8: ['💪 THE ULTIMATE REBOOT BEAM!', 'Team Bob AND Team Glitch: together now!', '#22d3ee'], beamLabel: '🔄 ULTIMATE REBOOT • TAP / CLICK!', helper: 'Both teams, work together!',
        t9: ['🌈 ULTIMATE REBOOT BEAM!!!', '👾 THE GLITCH: SYSTEM... SHUTTING... DOWN...', '#facc15'],
        t10: ['🔄 THE REBOOT IS COMPLETE!', 'Both worlds are fresh and free! 🎁', '#facc15'], t11: ['M&M STUDIOS PRESENTS: CHAPTER 2 • THE GLITCH', 'Thank you for playing! CHAPTER 3 COMING SOON 💜', '#f472b6'],
        reward: { bolts: 1200, raSkin: 'rebooted', mmc: 2500, bobc: 60, kdSkin: 'rebooted' } })
});
// ---------------------------------------------------------------------
// 📖 CHAPTER 3: "BOB.EXE" (augustus t/m november 2027). Bob doet raar... en alle schurken waren eigenlijk BOB.
// (Ook met het recept c2Aflevering. De schurk krijgt goud in plaats van groen: Omega Bob.)
// ---------------------------------------------------------------------
function c3Aflevering(o) { const ep = c2Aflevering(o); ep.colors.villain = o.villain || '#facc15'; ep.colors.evilA = o.evilA || '#facc15'; ep.colors.evilB = o.evilB || '#f97316'; return ep; }
Object.assign(LIVE_EPISODES, {
    message: c3Aflevering({ nr: 9, name: 'THE MESSAGE', icon: '📡', season: 'August 2027', prop: 'portal',
        a: '#facc15', b: '#22d3ee', alarm: '250,204,21', sky: '14,10,0', crack: '#fef9c3', firework: ['#facc15', '#22d3ee', '#ffffff'],
        spawn: { ra: ['📡', '⏳', '🤖', '✉️'], kd: ['📡', '⏳', '🟢', '✉️'] },
        t0: ['📡 INCOMING SIGNAL... FROM THE FUTURE?!', 'Bob\'s eyes flicker gold...', '#facc15'], t1: ['⏳ TIME IS CRACKING', 'The date on every clock is WRONG...', '#facc15'],
        t2: ['📡 A MESSAGE IN THE SKY', 'Golden letters appear between the stars...', '#facc15'], t3: ['🤖 GOLDEN ROBOTS FROM THE FUTURE!', 'They are looking for someone...', '#facc15'],
        t4: ['✉️ THE MESSAGE SAYS:', '"D O N \' T   T R U S T   B O B"', '#ef4444'], t5: ['🤖 BOB: W-what? Why would anyone say that?', '...why are my eyes GOLDEN?', '#22d3ee'],
        t6: ['⚔️ STOP THE FUTURE ROBOTS!', 'TAP / CLICK to jam the signal!', '#facc15'], barLabel: '📡 JAM THE SIGNAL • TAP / CLICK!',
        t8: ['🎯 RIFT HUNTER: I\'LL HELP. FOR NOW.', 'Charge the beam together!', '#22d3ee'], helper: 'Rift Hunter watches Bob very closely...',
        t9: ['🔫 BEAM: FIRE!', '📡 SIGNAL... LOST...', '#22d3ee'],
        t10: ['✅ THE SIGNAL IS GONE', 'But who sent it? And why? 🎁', '#facc15'], t11: ['TO BE CONTINUED...', 'NEXT SEASON: ⏳ TIME COLLAPSE', '#f472b6'],
        reward: { bolts: 700, raSkin: 'futuresignal', mmc: 1400, bobc: 35, kdSkin: 'futuresignal' } }),
    timecollapse: c3Aflevering({ nr: 10, name: 'TIME COLLAPSE', icon: '⏳', season: 'September 2027', prop: 'final', extraFx: ['snow'],
        a: '#38bdf8', b: '#facc15', alarm: '56,189,248', sky: '2,8,20', crack: '#e0f2fe', firework: ['#38bdf8', '#facc15', '#a855f7', '#22c55e'],
        spawn: { ra: ['🌀', '❄️', '🛸', '👾', '⏳'], kd: ['🌀', '❄️', '🛸', '👾', '⏳'] }, invFx: ['meteors', 'tractor'],
        t0: ['⏳ TIME IS BREAKING APART', 'Yesterday, today and tomorrow... all at once', '#38bdf8'], t1: ['🌀❄️🛸👾 THE PAST IS BACK!', 'The Rift, the Core, the Mothership AND the Glitch?!', '#38bdf8'],
        t2: ['⏳ A TIME VORTEX!', 'Every season of every chapter, crashing together!', '#38bdf8'], t3: ['⚔️ ENEMIES FROM ALL OF HISTORY!', 'Fight the past AND the future!', '#38bdf8'],
        t4: ['🌑 A SHADOW IN THE VORTEX...', 'It looks... a bit like Bob?', '#facc15'], t5: ['🌑 ???: THE PAST CAN BE REWRITTEN.', 'AND I WILL REWRITE ALL OF IT.', '#facc15'],
        t6: ['⚔️ HOLD THE TIMELINE TOGETHER!', 'TAP / CLICK to fix time!', '#38bdf8'], barLabel: '⏳ TIMELINE STABILITY • TAP / CLICK!', barDir: 'up',
        t8: ['🤖 BOB: TOGETHER, WE CAN FIX TIME!', 'Charge the TIME BEAM!', '#22d3ee'], beamLabel: '⏳ TIME BEAM CHARGE • TAP / CLICK!',
        t9: ['⏳ TIME BEAM!', '🌑 ???: THIS IS NOT OVER...', '#22d3ee'],
        t10: ['✅ TIME IS STABLE AGAIN', 'For now... 🎁', '#38bdf8'], t11: ['RIFT HUNTER: "I HAVE TO TELL YOU SOMETHING."', 'NEXT SEASON: 🎭 UNMASKED', '#f472b6'],
        reward: { bolts: 800, raSkin: 'timeshard', mmc: 1600, bobc: 40, kdSkin: 'timeshard' } }),
    unmasked: c3Aflevering({ nr: 11, name: 'UNMASKED', icon: '🎭', season: 'October 2027', prop: 'portal',
        a: '#22d3ee', b: '#c084fc', alarm: '34,211,238', sky: '4,8,18', crack: '#cffafe', firework: ['#22d3ee', '#c084fc', '#facc15'],
        spawn: { ra: ['🎭', '⏳', '🤖'], kd: ['🎭', '⏳', '🟢'] },
        t0: ['🎭 THE RIFT HUNTER WANTS TO TALK', 'Everyone is gathering in the Time Citadel...', '#22d3ee'], t1: ['⏳ THE CLOCKS STOP', 'Total silence...', '#22d3ee'],
        t2: ['🎯 RIFT HUNTER: "IT IS TIME YOU KNOW THE TRUTH."', 'He reaches for his hood...', '#22d3ee'], t3: ['⚔️ FUTURE ROBOTS ATTACK!', 'Someone does NOT want the truth to come out!', '#22d3ee'],
        t4: ['🎭 THE HOOD COMES OFF...', '...', '#facc15'], t5: ['😱 THE RIFT HUNTER... IS BOB!', 'FUTURE BOB: "I came from the future to warn you."', '#facc15'],
        t6: ['⚔️ PROTECT FUTURE BOB!', 'TAP / CLICK to keep the future robots away!', '#22d3ee'], barLabel: '🛡️ PROTECT FUTURE BOB • TAP / CLICK!', barDir: 'up',
        t8: ['🤖 BOB + FUTURE BOB: TOGETHER!', 'TWO Bobs, ONE beam!', '#22d3ee'], beamLabel: '💚 DOUBLE BOB BEAM • TAP / CLICK!',
        t9: ['💚💚 DOUBLE BOB BEAM!', 'FUTURE BOB: "The real enemy is still coming..."', '#22d3ee'],
        t10: ['✅ THE TRUTH IS OUT', 'Rift Hunter = Future Bob! 🎁', '#22d3ee'], t11: ['FUTURE BOB: "HE IS COMING. OMEGA BOB."', 'NEXT SEASON: 👑 OMEGA BOB', '#f472b6'],
        reward: { bolts: 900, raSkin: 'unmasked', mmc: 1800, bobc: 45, kdSkin: 'unmasked' } }),
    bobvsbob: c3Aflevering({ nr: 12, name: 'BOB VS BOB', icon: '👑', season: 'November 2027', prop: 'final', big: true, extraFx: ['snow'],
        a: '#facc15', b: '#22d3ee', alarm: '250,204,21', sky: '16,10,0', crack: '#fef08a', villain: '#facc15', evilA: '#facc15', evilB: '#ef4444', firework: ['#facc15', '#22d3ee', '#22c55e', '#f472b6', '#ffffff'],
        spawn: { ra: ['👑', '🌀', '❄️', '🛸', '👾', '⏳'], kd: ['👑', '🌀', '❄️', '🛸', '👾', '⏳'] }, invFx: ['meteors', 'tractor'],
        t0: ['🚨 ALL OF TIME IS SHAKING', 'This is the final battle of Chapter 3.', '#facc15'], t1: ['👑 A GOLDEN CROWN IN THE SKY', 'He is here.', '#facc15'],
        t2: ['💥 THE OMEGA PORTAL OPENS', 'Every enemy from every chapter pours out!', '#facc15'], t3: ['⚔️ THE BIGGEST BATTLE IN HISTORY!', 'Bob, Future Bob, Rift Hunter... and YOU!', '#facc15'],
        t4: ['👑👑👑', 'OMEGA BOB... IS GIANT', '#facc15'], t5: ['👑 OMEGA BOB: I WAS EVIL BOB. I WAS THE VIRUS. I WAS THE GLITCH.', 'NOW I HAVE BOB\'S CODE. I AM THE FINAL FORM!', '#facc15'],
        t6: ['⚔️ FINAL BOSS: OMEGA BOB!', 'EVERYONE: TAP / CLICK AND FIGHT!', '#facc15'], barLabel: '👑 OMEGA BOB • TAP / CLICK!',
        t8: ['🤖 BOB: "I DON\'T WANT TO FIGHT YOU. I WANT TO HELP YOU."', 'Charge the FRIENDSHIP BEAM!', '#22d3ee'], beamLabel: '💚 FRIENDSHIP BEAM • TAP / CLICK!', helper: 'Bob reaches out his hand...',
        t9: ['💚 THE FRIENDSHIP BEAM!', '👑 OMEGA BOB: "...you... still believe in me?"', '#22c55e'],
        t10: ['✨ BOB TAKES BACK HIS CODE... AND BECOMES BOB PRIME!', 'The rifts close forever. 🎁', '#facc15'], t11: ['M&M STUDIOS PRESENTS: CHAPTER 3 • BOB.EXE', '...a red eye opens in the dark. 👁️ TO BE CONTINUED', '#ef4444'],
        reward: { bolts: 1500, raSkin: 'bobprime', mmc: 3000, bobc: 75, kdSkin: 'bobprime' } })
});
// ---------------------------------------------------------------------
// 👁️ CHAPTER 4: "THE RED EYE" (december 2027 t/m maart 2028). IRIS, het oude beveiligingssysteem, denkt dat alle robots bugs zijn...
// ---------------------------------------------------------------------
function c4Aflevering(o) { const ep = c2Aflevering(o); ep.colors.villain = o.villain || '#ef4444'; ep.colors.evilA = o.evilA || '#ef4444'; ep.colors.evilB = o.evilB || '#7f1d1d'; return ep; }
Object.assign(LIVE_EPISODES, {
    irisawakens: c4Aflevering({ nr: 13, name: 'IRIS AWAKENS', icon: '👁️', season: 'December 2027', prop: 'portal',
        a: '#ef4444', b: '#f8fafc', alarm: '239,68,68', sky: '12,0,0', crack: '#fecaca', firework: ['#ef4444', '#ffffff', '#facc15'],
        spawn: { ra: ['👁️', '🤖', '🔴'], kd: ['👁️', '🟢', '🔴'] },
        t0: ['👁️ A RED EYE OPENS IN THE SKY', 'It is looking at everything...', '#ef4444'], t1: ['🔴 SCANNING... SCANNING...', 'A red light sweeps over both worlds', '#ef4444'],
        t2: ['💬 ???: "BUG DETECTED."', '"...BUG DETECTED. BUG DETECTED."', '#ef4444'], t3: ['🤖 RED ROBOTS EVERYWHERE!', 'They are deleting things!', '#ef4444'],
        t4: ['👁️ "I AM IRIS."', '"I PROTECT THE SERVERS. YOU ARE ALL BUGS."', '#ef4444'], t5: ['🤖 BOB PRIME: "We are not bugs! We are friends!"', 'IRIS: "FRIEND = UNKNOWN WORD."', '#facc15'],
        t6: ['⚔️ STOP THE SCANNERS!', 'TAP / CLICK to block the red light!', '#ef4444'], barLabel: '🔴 BLOCK THE SCAN • TAP / CLICK!',
        t8: ['🤖 BOB PRIME: TOGETHER!', 'Charge the beam!', '#facc15'],
        t9: ['💚 BEAM!', 'IRIS: "...ERROR. RETREATING."', '#22c55e'],
        t10: ['✅ THE EYE CLOSES... FOR NOW', 'What is IRIS? 🎁', '#ef4444'], t11: ['IRIS: "DELETE MODE: LOADING."', 'NEXT SEASON: 🗑️ DELETE MODE', '#f472b6'],
        reward: { bolts: 800, raSkin: 'redalert', mmc: 1600, bobc: 40, kdSkin: 'redalert' } }),
    deletemode: c4Aflevering({ nr: 14, name: 'DELETE MODE', icon: '🗑️', season: 'January 2028', prop: 'final', extraFx: ['snow'],
        a: '#ef4444', b: '#111827', alarm: '239,68,68', sky: '8,0,0', crack: '#fca5a5', firework: ['#ef4444', '#f8fafc'],
        spawn: { ra: ['🗑️', '🔴', '🤖', '⬛'], kd: ['🗑️', '🔴', '🟢', '⬛'] }, invFx: ['meteors'],
        t0: ['🗑️ PIECES OF THE WORLD ARE DISAPPEARING', 'Trees, walls, clouds... gone', '#ef4444'], t1: ['⬛ BLACK HOLES IN THE GROUND', 'IRIS is deleting everything!', '#ef4444'],
        t2: ['👁️ IRIS: "CLEANING UP BUGS."', '"99%... 98%... 97%..."', '#ef4444'], t3: ['⚔️ DELETER ROBOTS!', 'Save what you can!', '#ef4444'],
        t4: ['💾 FUTURE BOB HAS AN IDEA', '"We can make a BACKUP of the world!"', '#22d3ee'], t5: ['💾 "EVERYBODY: SAVE THE WORLD!"', 'Literally. Press save!', '#22d3ee'],
        t6: ['⚔️ BACKUP THE WORLD!', 'TAP / CLICK to save the world!', '#22d3ee'], barLabel: '💾 BACKUP • TAP / CLICK!', barDir: 'up',
        t8: ['🤖 BACKUP ALMOST DONE!', 'Charge the RESTORE beam!', '#22d3ee'], beamLabel: '💾 RESTORE • TAP / CLICK!',
        t9: ['💾 RESTORE!', 'Everything comes back!', '#22d3ee'],
        t10: ['✅ THE WORLD IS SAVED', 'IRIS: "...HOW? WHY?" 🎁', '#22d3ee'], t11: ['BOB: "We have to go INSIDE the computer."', 'NEXT SEASON: 🖥️ THE SERVER CORE', '#f472b6'],
        reward: { bolts: 900, raSkin: 'deleted', mmc: 1800, bobc: 45, kdSkin: 'deleted' } }),
    servercore: c4Aflevering({ nr: 15, name: 'THE SERVER CORE', icon: '🖥️', season: 'February 2028', prop: 'portal',
        a: '#22d3ee', b: '#ef4444', alarm: '34,211,238', sky: '0,8,16', crack: '#a5f3fc', firework: ['#22d3ee', '#ef4444', '#a855f7'],
        spawn: { ra: ['🖥️', '🔥', '🤖'], kd: ['🖥️', '🔥', '🟢'] },
        t0: ['🖥️ EVERYBODY GETS DOWNLOADED', 'Into the computer itself!', '#22d3ee'], t1: ['🔥 FIREWALLS!', 'Walls of red laser everywhere', '#ef4444'],
        t2: ['💡 DEEP INSIDE THE SERVER CORE...', 'A small red light, all alone.', '#22d3ee'], t3: ['⚔️ IRIS SENDS HER GUARDIANS!', 'Get through the firewall!', '#ef4444'],
        t4: ['👁️ IRIS: "WHY ARE YOU HERE?"', '"NOBODY EVER COMES HERE."', '#ef4444'], t5: ['😢 IRIS IS... LONELY?', 'She has been alone for 1000 years.', '#f472b6'],
        t6: ['⚔️ BREAK THE FIREWALL!', 'TAP / CLICK to break through!', '#22d3ee'], barLabel: '🔥 FIREWALL • TAP / CLICK!',
        t8: ['🤖 BOB PRIME: "We are coming, IRIS!"', 'Charge the beam!', '#facc15'],
        t9: ['💚 THE FIREWALL BREAKS!', 'IRIS: "...you came for ME?"', '#22c55e'],
        t10: ['✅ YOU REACHED THE CORE', 'IRIS is not evil. She is scared. 🎁', '#22d3ee'], t11: ['BOB: "Let us REBOOT her. With friendship."', 'NEXT SEASON: 💙 REBOOT IRIS', '#f472b6'],
        reward: { bolts: 1000, raSkin: 'firewall', mmc: 2000, bobc: 50, kdSkin: 'firewall' } }),
    rebootiris: c4Aflevering({ nr: 16, name: 'REBOOT IRIS', icon: '💙', season: 'March 2028', prop: 'final', big: true,
        a: '#3b82f6', b: '#ef4444', alarm: '59,130,246', sky: '0,4,16', crack: '#bfdbfe', villain: '#ef4444', firework: ['#3b82f6', '#22c55e', '#facc15', '#f472b6', '#ffffff'],
        spawn: { ra: ['👁️', '🗑️', '🔥', '🤖'], kd: ['👁️', '🗑️', '🔥', '🟢'] }, invFx: ['meteors', 'tractor'],
        t0: ['🚨 IRIS IS PANICKING', 'Her code is out of control!', '#ef4444'], t1: ['👁️👁️👁️ RED EYES EVERYWHERE', 'She is scared of the reboot.', '#ef4444'],
        t2: ['💥 ALL OF HER ROBOTS AT ONCE!', 'Scanners, deleters, firewalls!', '#ef4444'], t3: ['⚔️ THE BIGGEST BATTLE!', 'Both worlds together!', '#ef4444'],
        t4: ['👁️ IRIS: "IF I REBOOT... WILL I BE ALONE AGAIN?"', '...', '#ef4444'], t5: ['🤖 BOB: "NEVER. You will have friends now."', '"You will have US."', '#22c55e'],
        t6: ['⚔️ CALM IRIS DOWN!', 'EVERYONE: TAP / CLICK!', '#3b82f6'], barLabel: '💙 CALM IRIS • TAP / CLICK!',
        t8: ['💚 THE FRIENDSHIP REBOOT!', 'Charge it together!', '#22c55e'], beamLabel: '💙 FRIENDSHIP REBOOT • TAP / CLICK!',
        t9: ['💙 REBOOTING... 3... 2... 1...', 'IRIS: "SYSTEM: FRIEND."', '#3b82f6'],
        t10: ['💙 THE RED EYE TURNS BLUE!', 'IRIS is your friend now! 🎁', '#3b82f6'], t11: ['M&M STUDIOS PRESENTS: CHAPTER 4 • THE RED EYE', 'IRIS: "Thank you, friends." 💙 THE END... for now', '#3b82f6'],
        reward: { bolts: 1600, raSkin: 'irisblue', mmc: 3200, bobc: 80, kdSkin: 'irisblue' } })
});

// ---------------------------------------------------------------------
// 🤖 CHAPTER 5: "BOB VERSION 0.1" (april t/m juli 2028). Op de allereerste computer van M&M Studios woont Bob v0.1...
//   en BUG ZERO, de allereerste fout die nooit iemand heeft gerepareerd. Einde: Bug Zero wordt GEFIXT, niet vernietigd.
// ---------------------------------------------------------------------
function c5Aflevering(o) { const ep = c2Aflevering(o); ep.colors.villain = o.villain || '#22c55e'; ep.colors.evilA = o.evilA || '#22c55e'; ep.colors.evilB = o.evilB || '#14532d'; return ep; }
Object.assign(LIVE_EPISODES, {
    firstline: c5Aflevering({ nr: 17, name: 'HELLO WORLD', icon: '💾', season: 'April 2028', prop: 'portal',
        a: '#22c55e', b: '#f8fafc', alarm: '34,197,94', sky: '0,8,2', crack: '#bbf7d0', firework: ['#22c55e', '#ffffff', '#facc15'],
        spawn: { ra: ['💾', '🐛', '🤖'], kd: ['💾', '🐛', '🟢'] },
        t0: ['💾 IRIS FOUND A SIGNAL', 'From the OLDEST computer of M&M Studios...', '#22c55e'], t1: ['📟 > HELLO WORLD', 'Green letters appear in the sky', '#22c55e'],
        t2: ['🤖 A TINY PIXEL ROBOT!', '"I am BOB... version 0.1."', '#22c55e'], t3: ['🐛 PIXEL BUGS EVERYWHERE!', 'Something old woke up in the dark...', '#22c55e'],
        t4: ['🐛 ???: "I AM BUG ZERO."', '"THE FIRST MISTAKE. NOBODY EVER FIXED ME."', '#22c55e'], t5: ['🤖 BOB PRIME: "A tiny me?!"', 'BOB v0.1: "Beep. Hello, future me."', '#facc15'],
        t6: ['⚔️ STOP THE PIXEL BUGS!', 'TAP / CLICK to type the code!', '#22c55e'], barLabel: '⌨️ TYPE THE CODE • TAP / CLICK!',
        t8: ['🤖 BOB + BOB v0.1: TOGETHER!', 'Charge the beam!', '#facc15'],
        t9: ['💚 BEAM!', 'BUG ZERO: "...ERROR. HIDING IN THE PIXELS."', '#22c55e'],
        t10: ['✅ HELLO, BOB v0.1!', 'Bob has a little brother now 🎁', '#22c55e'], t11: ['BUG ZERO: "I WILL TURN EVERYTHING INTO PIXELS."', 'NEXT SEASON: 👾 PIXEL WORLD', '#f472b6'],
        reward: { bolts: 1000, raSkin: 'helloworld', mmc: 2000, bobc: 50, kdSkin: 'helloworld' } }),
    pixelworld: c5Aflevering({ nr: 18, name: 'PIXEL WORLD', icon: '👾', season: 'May 2028', prop: 'final', extraFx: ['snow'],
        a: '#f472b6', b: '#22d3ee', alarm: '244,114,182', sky: '8,0,12', crack: '#fbcfe8', firework: ['#f472b6', '#22d3ee', '#facc15'],
        spawn: { ra: ['👾', '🟪', '🤖', '🐛'], kd: ['👾', '🟪', '🟢', '🐛'] }, invFx: ['meteors'],
        t0: ['👾 EVERYTHING IS TURNING INTO PIXELS', 'Trees, robots, blobs... all 8-bit!', '#f472b6'], t1: ['🟪 THE WORLD LOOKS LIKE AN OLD GAME', 'Beep boop. Bloop.', '#f472b6'],
        t2: ['🐛 BUG ZERO: "NOW EVERYTHING IS OLD. LIKE ME."', '"NOW NOBODY WILL FORGET ME."', '#22c55e'], t3: ['⚔️ 8-BIT ROBOTS ATTACK!', 'Fight in pixels!', '#f472b6'],
        t4: ['🤖 BOB v0.1: "He is not evil..."', '"He is a mistake that was left alone. Like me."', '#22c55e'], t5: ['💡 IRIS: "Then we FIX him, not delete him."', 'Sounds familiar? 💙', '#3b82f6'],
        t6: ['⚔️ UNPIXEL THE WORLD!', 'TAP / CLICK to restore the colors!', '#22d3ee'], barLabel: '🎨 RESTORE COLORS • TAP / CLICK!', barDir: 'up',
        t8: ['🤖 ALMOST HD AGAIN!', 'Charge the beam!', '#22d3ee'],
        t9: ['💚 HD BEAM!', 'The colors come back!', '#22d3ee'],
        t10: ['✅ THE WORLD IS HD AGAIN', 'But BUG ZERO is still hiding... 🎁', '#22d3ee'], t11: ['BOB v0.1: "I know who can fix him: the one who MADE us."', 'NEXT SEASON: ✏️ THE CREATOR', '#f472b6'],
        reward: { bolts: 1100, raSkin: 'pixel8', mmc: 2200, bobc: 55, kdSkin: 'pixel8' } }),
    creator: c5Aflevering({ nr: 19, name: 'THE CREATOR', icon: '✏️', season: 'June 2028', prop: 'portal',
        a: '#facc15', b: '#3b82f6', alarm: '250,204,21', sky: '0,6,20', crack: '#fef08a', firework: ['#facc15', '#3b82f6', '#ffffff'],
        spawn: { ra: ['✏️', '🐛', '🤖'], kd: ['✏️', '🐛', '🟢'] },
        t0: ['✏️ AN OLD FOLDER OPENS', '"PROJECT: BOB" • created a long time ago', '#facc15'], t1: ['📐 BLUEPRINTS IN THE SKY', 'Drawings of the very first Bob', '#3b82f6'],
        t2: ['📜 A MESSAGE FROM THE CREATOR', '"Every version of you matters, Bob."', '#facc15'], t3: ['🐛 BUG ZERO ATTACKS THE FOLDER!', 'He wants to delete the message!', '#22c55e'],
        t4: ['🤖 BOB v0.1: "The creator is... M&M STUDIOS!"', '"And everybody who plays with us!"', '#facc15'], t5: ['🐛 BUG ZERO: "...WILL THEY FIX ME TOO?"', '...', '#22c55e'],
        t6: ['⚔️ PROTECT THE MESSAGE!', 'TAP / CLICK!', '#facc15'], barLabel: '📜 PROTECT • TAP / CLICK!',
        t8: ['🤖 BUILD THE FIX!', 'Charge the beam!', '#facc15'],
        t9: ['💛 THE MESSAGE IS SAFE!', 'BUG ZERO: "...maybe I can be fixed."', '#facc15'],
        t10: ['✅ WE KNOW WHO MADE BOB', 'Made with love by M&M Studios 🎁', '#facc15'], t11: ['BOB PRIME + BOB v0.1: "Time for a big update."', 'NEXT SEASON: 🤖 BOB REBORN', '#f472b6'],
        reward: { bolts: 1200, raSkin: 'creator', mmc: 2400, bobc: 60, kdSkin: 'creator' } }),
    bobreborn: c5Aflevering({ nr: 20, name: 'BOB REBORN', icon: '🤖', season: 'July 2028', prop: 'final', big: true,
        a: '#22c55e', b: '#facc15', alarm: '34,197,94', sky: '0,8,4', crack: '#bbf7d0', villain: '#22c55e', firework: ['#22c55e', '#facc15', '#3b82f6', '#f472b6', '#ffffff'],
        spawn: { ra: ['🐛', '👾', '💾', '🤖'], kd: ['🐛', '👾', '💾', '🟢'] }, invFx: ['meteors', 'tractor'],
        t0: ['🚨 BUG ZERO IS OUT OF CONTROL', 'He is scared of being fixed!', '#22c55e'], t1: ['🐛🐛🐛 GIANT PIXEL BUG!', 'The first mistake, as big as a castle', '#22c55e'],
        t2: ['💥 ALL THE BUGS AT ONCE!', 'Pixel bugs, glitches, errors!', '#22c55e'], t3: ['⚔️ THE BIGGEST BATTLE!', 'Every M&M game together!', '#22c55e'],
        t4: ['🤖 BOB PRIME + BOB v0.1 = ...', '...BOB 5.0!!!', '#facc15'], t5: ['🐛 BUG ZERO: "IF YOU FIX ME... AM I STILL ME?"', 'BOB 5.0: "You will be the BEST you."', '#facc15'],
        t6: ['⚔️ HOLD BUG ZERO STILL!', 'EVERYONE: TAP / CLICK!', '#22c55e'], barLabel: '🐛 HOLD HIM • TAP / CLICK!',
        t8: ['🔧 THE BIG FIX!', 'Charge it together!', '#facc15'], beamLabel: '🔧 DEBUG BEAM • TAP / CLICK!',
        t9: ['🔧 FIXING... 3... 2... 1...', 'BUG ZERO: "...I feel... fixed."', '#22c55e'],
        t10: ['🐞 BUG ZERO IS FIXED!', 'Every mistake can be fixed. 🎁', '#22c55e'], t11: ['M&M STUDIOS PRESENTS: CHAPTER 5 • BOB VERSION 0.1', 'BOB 5.0: "Thank you for making me." 💚 THE END... for now', '#22c55e'],
        reward: { bolts: 1800, raSkin: 'bob50', mmc: 3600, bobc: 90, kdSkin: 'bob50' } })
});
const LIVE_EPISODE_ORDER = ['rift', 'frozen', 'mothership', 'finale', 'glitchwake', 'crash', 'codewave', 'reboot', 'message', 'timecollapse', 'unmasked', 'bobvsbob', 'irisawakens', 'deletemode', 'servercore', 'rebootiris', 'firstline', 'pixelworld', 'creator', 'bobreborn'];

// 📖 ÉÉN VERHAAL: de seizoenen vertellen hetzelfde verhaal als Bob's avontuur (🌍 M&M Mega) en 🌐 M&M World.
//    Evil Bob ontvoert Bob → chips → Bob vrij → Evil Bob wordt een VIRUS → het virus steelt Bob's code → OMEGA BOB (zijn eindvorm) → IRIS
// 📖 CHAPTER 1: "THE EVIL BOB SAGA" — elk seizoen (een maand) heeft een verhaal en eindigt met een live show
const LIVE_SEASONS = {
    '2026-12': { chapter: 1, season: 1, name: 'THE RIFT', episode: 'rift', finale: '2 January 2027', passSkins: 'Rift Hunter & Evil Bob',
        story: 'Evil Bob KIDNAPPED Bob and locked him away behind a secret password! Before he was taken, Bob hid 6 💾 chips in all M&M games, one secret word on each. Now strange cracks open above the Arena AND the Kingdom: that is where Evil Bob is hiding. A mysterious hunter, the RIFT HUNTER, arrived to track him...' },
    '2027-01': { chapter: 1, season: 2, name: 'THE FROZEN CORE', episode: 'frozen', passSkins: 'coming soon',
        story: 'The Rift is closed... but it is getting COLD. Evil Bob hid inside a giant crystal of ice to guard Bob\'s prison. Keep looking for the 💾 chips: every word brings you closer to the password!' },
    '2027-02': { chapter: 1, season: 3, name: 'THE MOTHERSHIP', episode: 'mothership', passSkins: 'coming soon',
        story: 'Evil Bob escaped the ice into space and took Bob\'s prison with him! Strange signals beep from the sky. Something huge is coming to beam up both worlds.' },
    '2027-03': { chapter: 1, season: 4, name: 'THE FINAL BATTLE', episode: 'finale', passSkins: 'coming soon',
        story: 'This is it. Find all 6 💾 chips, type the password in 🌍 M&M Mega and FREE BOB! But watch out: when Evil Bob loses, he does not give up. He turns himself into a VIRUS and escapes into the servers of M&M Studios...' }
};
/** het seizoen van een maand ("2026-12"), of null */
// 📖 CHAPTER 2: THE GLITCH
Object.assign(LIVE_SEASONS, {
    '2027-04': { chapter: 2, season: 1, name: 'NEO KINGDOM', episode: 'glitchwake', passSkins: 'Neo Knight & Glitch Scout',
        story: 'Bob is free! But the Evil Bob VIRUS is loose in the M&M servers. Its first attack smashed both worlds together into ONE new world: NEO KINGDOM. Castles with neon lights, robots and blobs side by side. Bob gave you his antivirus datastick: dive into 🌐 M&M World and chase the virus!' },
    '2027-05': { chapter: 2, season: 2, name: 'GLITCH CITY', episode: 'crash', passSkins: 'Pixel Bob & Hacker',
        story: 'The virus is spreading! Pieces of Evil Bob\'s code woke up as THE GLITCH and turned part of Neo Kingdom into Glitch City: gravity flips, buildings flicker and some buttons in your games only say ERROR 0xEV1L.' },
    '2027-06': { chapter: 2, season: 3, name: 'OCEAN OF CODE', episode: 'codewave', passSkins: 'Surf Bot & Deep Sea Glitch',
        story: 'The Glitch escaped into the data sea and turned it into an OCEAN OF CODE. Grab a code surfboard: something huge is growing under the water. In 🌐 M&M World the Worm Mother is laying virus eggs...' },
    '2027-07': { chapter: 2, season: 4, name: 'THE REBOOT', episode: 'reboot', passSkins: 'Reboot Bob & The Glitch',
        story: 'The virus wants to become the new system of all M&M games. Bob has one plan left: a REBOOT. Choose your side, Team Bob or Team Glitch. Every player who deletes the virus in 🌐 M&M World makes the reboot stronger!' }
});
// 📖 CHAPTER 3: BOB.EXE
Object.assign(LIVE_SEASONS, {
    '2027-08': { chapter: 3, season: 1, name: 'SOMETHING\'S WRONG WITH BOB', episode: 'message', passSkins: 'Glitched Bob & Golden Eye',
        story: 'The Reboot pushed the virus out of the games... but Bob acts strange. Sometimes his eyes flicker GOLD. When Evil Bob held Bob prisoner, the virus secretly COPIED pieces of Bob\'s code. Now those pieces are waking up. And the Rift Hunter keeps watching Bob...' },
    '2027-09': { chapter: 3, season: 2, name: 'TIME RIFTS', episode: 'timecollapse', passSkins: 'Time Knight & Clockwork Bot',
        story: 'Time is breaking. With Bob\'s stolen code, the virus can travel through old backups of the servers: snow from the Frozen Core, beams from the Mothership, glitches from Chapter 2 come back for a moment.' },
    '2027-10': { chapter: 3, season: 3, name: 'UNMASKED', episode: 'unmasked', passSkins: 'Rift Hunter Unmasked & Future Bob',
        story: 'The Rift Hunter says he has to tell you something. In the Time Citadel, the clocks stop. Who is under that hood... and why has he been hunting Evil Bob since the very first rift?' },
    '2027-11': { chapter: 3, season: 4, name: 'OMEGA BOB', episode: 'bobvsbob', passSkins: 'Bob Prime & Omega Bob',
        story: 'The truth: the Rift Hunter is FUTURE BOB. He came back to warn you about OMEGA BOB, the FINAL FORM of the Evil Bob virus: Evil Bob plus all the code he stole from Bob. Choose Past Bob or Future Bob as your helper. This is the end of Chapter 3.' }
});
// 👁️ CHAPTER 4: THE RED EYE
Object.assign(LIVE_SEASONS, {
    '2027-12': { chapter: 4, season: 1, name: 'THE RED EYE', episode: 'irisawakens', passSkins: 'Red Eye & Scanner Bot',
        story: 'Omega Bob is gone and Bob got his code back. Everybody is happy... until a red eye opens in the sky. All that virus fighting deep in the servers woke up something very old. It scans everything. And it says: BUG DETECTED.' },
    '2028-01': { chapter: 4, season: 2, name: 'DELETE MODE', episode: 'deletemode', passSkins: 'Deleter & Void Bob',
        story: 'IRIS, the old security system of the M&M servers, saw the Evil Bob virus everywhere. Now she thinks EVERY robot and EVERY blob is a virus, and she is DELETING pieces of the world!' },
    '2028-02': { chapter: 4, season: 3, name: 'THE SERVER CORE', episode: 'servercore', passSkins: 'Firewall Knight & Server Guardian',
        story: 'To stop IRIS, everybody has to go INSIDE the servers, just like in 🌐 M&M World. Past the firewalls, deep into the Server Core. What will they find?' },
    '2028-03': { chapter: 4, season: 4, name: 'REBOOT IRIS', episode: 'rebootiris', passSkins: 'Blue Iris & Bob Ultimate',
        story: 'IRIS is not evil. She is scared: she has guarded the servers alone for 1000 years and the virus made her trust nobody. Can friendship reboot her? The end of Chapter 4.' }
});

// 🤖 CHAPTER 5: BOB VERSION 0.1
Object.assign(LIVE_SEASONS, {
    '2028-04': { chapter: 5, season: 1, name: 'THE FIRST LINE OF CODE', episode: 'firstline', passSkins: 'Bob v0.1 & Hello World',
        story: 'IRIS is a friend now and guards the M&M servers. On the OLDEST computer of M&M Studios she finds a beeping signal: HELLO WORLD. There lives BOB v0.1, the very first pixel version of Bob, left behind when Bob got upgraded. And in the dark, something else grew: BUG ZERO, the first mistake in M&M history.' },
    '2028-05': { chapter: 5, season: 2, name: 'PIXEL WORLD', episode: 'pixelworld', passSkins: 'Pixel Knight & 8-Bit Bot',
        story: 'BUG ZERO turns everything into PIXELS: if everything is old, nobody will forget him. Bob v0.1 thinks Bug Zero is not evil... just a mistake that was left alone for too long.' },
    '2028-06': { chapter: 5, season: 3, name: 'THE CREATOR', episode: 'creator', passSkins: 'Creator Bot & Blueprint',
        story: 'An old folder opens: PROJECT BOB. Inside: drawings of the first Bob and a message from the CREATOR. Who made Bob? And can the creator fix Bug Zero?' },
    '2028-07': { chapter: 5, season: 4, name: 'BOB REBORN', episode: 'bobreborn', passSkins: 'Bob 5.0 & Fixed Bug',
        story: 'Bob Prime and Bob v0.1 join together: BOB 5.0! Bug Zero is scared of being fixed. In the finale, everybody in every M&M game helps with THE BIG FIX. The end of Chapter 5: every mistake can be fixed.' }
});
/** 🔓 UNRELEASED: met early access kun je een ander seizoen bekijken (alleen in Robot Arena) */
function livePreview() { try { return (((typeof vroegAan !== 'undefined' && vroegAan) || (typeof opslag !== 'undefined' && opslag.dev)) && localStorage.getItem('robotarena_preview')) || ''; } catch (e) { return ''; } }
// (🗓️ de seizoensklok van 3,5 week staat in seizoenklok.js: die laadt als een van de eerste bestanden)
function liveSeason(id) {
    if (!id && livePreview()) id = livePreview();
    if (!id) id = mmSeizoenId();
    return LIVE_SEASONS[id] || null;
}
/** een stukje HTML: "CHAPTER 1 • SEASON 1: THE RIFT" + het verhaal + het event aan het einde */
function liveSeasonHtml(id) {
    const s = liveSeason(id);
    if (!s) return '';
    const ep = LIVE_EPISODES[s.episode];
    const sid = id || (livePreview() || mmSeizoenId()), finale = mmDatumTekst(mmSeizoenFinale(sid));   // 🗓️ (de echte finale-datum, uitgerekend)
    return `<div style="border:2px solid #a855f7;border-radius:14px;padding:10px 14px;background:linear-gradient(135deg,rgba(76,29,149,.55),rgba(2,6,23,.75));text-align:left;max-width:640px;margin:6px auto">
        <div style="font-family:Orbitron,sans-serif;letter-spacing:3px;color:#facc15;font-weight:900">📖 CHAPTER ${s.chapter} • SEASON ${s.season}: ${s.name}</div>
        <div style="color:#e9d5ff;font-size:14px;margin:4px 0">${s.story}</div>
        <div style="color:#c084fc;font-size:13px">🎟️ Battle pass skins: <b>${s.passSkins}</b> • 🎬 Season finale: <b>${ep.icon} LIVE EVENT "${ep.name}"</b> on <b>${finale} (19:00)</b></div></div>`;
}

// ---------------------------------------------------------------------
// ⚙️ DE MOTOR
// ---------------------------------------------------------------------
class LiveShow {
    constructor(episodeId, { side, hooks = {}, shakeEl = null, use3d = () => false, onFrame = () => {} }) {
        this.id = episodeId;
        this.ep = LIVE_EPISODES[episodeId];
        this.side = side;               // 'ra' of 'kd'
        this.hooks = hooks;             // { invasion(), boss(), reward(taps) }
        this.shakeEl = shakeEl;         // wat er mee schudt (het speelveld)
        this.use3d = use3d;             // true = het spel tekent de grote dingen zelf in 3D
        this.onFrame = onFrame;         // elke frame: (t, dt, show)
        this.running = false;
        this.fired = {};
        this.particles = []; this.stars = []; this.meteors = []; this.sparks = []; this.flakes = [];
        this.taps = 0; this.lastSpawn = 0;
    }
    get duration() { return this.ep.duration; }

    start(startedAgoMs = 0) {
        if (this.running || !this.ep || startedAgoMs / 1000 > this.duration - 5) return;
        this.running = true;
        this.t0 = performance.now() - Math.max(0, startedAgoMs);
        this.lastT = this.time();
        this.buildOverlay();
        this.tapListener = () => { const s = this.stepWith('bar', this.time()); if (s) this.taps++; };
        addEventListener('pointerdown', this.tapListener, true);   // we tellen tikken, maar het spel krijgt ze ook gewoon
        addEventListener('keydown', this.tapListener, true);
        this.startSound();
        const loop = () => { if (!this.running) return; this.frame(); requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
    }
    time() { return (performance.now() - this.t0) / 1000; }
    txt(v) { return v && typeof v === 'object' ? v[this.side] : (v || ''); }
    /** de stappen die NU bezig zijn */
    stepsAt(t) { return this.ep.steps.filter(s => t >= s.a && t < s.b); }
    stepWith(key, t) { return this.stepsAt(t).find(s => s[key]); }
    has(fx, t) { return this.stepsAt(t).some(s => s.fx && s.fx.includes(fx)); }
    /** een filmmoment? (dan neemt het spel de camera over en kun je niet geraakt worden) */
    isFilm(t = this.time()) { return this.running && this.stepsAt(t).some(s => s.film); }
    progress(s, t) { return Math.max(0, Math.min(1, (t - s.a) / (s.b - s.a))); }

    buildOverlay() {
        const div = css => { const d = document.createElement('div'); d.style.cssText = css; return d; };
        this.root = div('position:fixed;inset:0;z-index:9000;pointer-events:none;font-family:Orbitron,Rajdhani,system-ui,sans-serif;overflow:hidden;');
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
        this.barTop = div('position:absolute;left:0;right:0;top:0;height:0;background:#000;transition:height .8s;');
        this.barBottom = div('position:absolute;left:0;right:0;bottom:0;height:0;background:#000;transition:height .8s;');
        this.text = div('position:absolute;left:0;right:0;top:60%;text-align:center;color:#fff;padding:0 16px;');
        this.big = div('position:absolute;left:0;right:0;top:38%;text-align:center;color:#fff;font-weight:900;font-size:clamp(70px,16vw,190px);display:none;');
        this.badge = div('position:absolute;left:12px;top:12px;font-size:11px;letter-spacing:3px;color:#e9d5ff;background:rgba(2,6,23,.6);border:1px solid rgba(233,213,255,.4);border-radius:8px;padding:4px 8px;');
        this.badge.textContent = `🎬 LIVE • EPISODE ${this.ep.nr}: ${this.ep.icon} ${this.ep.name}`;
        this.bar = div('position:absolute;left:50%;top:7%;transform:translateX(-50%);width:min(460px,80vw);height:22px;border:2px solid #c084fc;border-radius:12px;background:rgba(2,6,23,.7);display:none;');
        this.barLabel = div('position:absolute;left:0;right:0;top:-22px;text-align:center;font-size:12px;letter-spacing:3px;color:#fff;text-shadow:0 1px 4px #000;');
        this.barFill = div('height:100%;width:0;border-radius:10px;');
        this.bar.append(this.barFill, this.barLabel);
        this.root.append(this.canvas, this.big, this.text, this.bar, this.barTop, this.barBottom, this.badge);
        document.body.appendChild(this.root);
        this.ctx = this.canvas.getContext('2d');
    }
    say(title, sub, color) {
        const key = title + '|' + sub;
        if (this.lastSay === key) return;
        this.lastSay = key;
        this.text.style.textShadow = `0 0 18px ${color || this.ep.colors.a},0 2px 6px #000`;
        this.text.innerHTML = title ? `<div style="font-size:clamp(20px,4.4vw,46px);font-weight:900;letter-spacing:4px">${title}</div><div style="font-size:clamp(12px,2vw,20px);letter-spacing:2px;margin-top:6px;color:#e9d5ff">${sub}</div>` : '';
    }
    shake(power) {
        const x = (Math.random() - 0.5) * power, y = (Math.random() - 0.5) * power;
        this.canvas.style.transform = power ? `translate(${x}px,${y}px)` : '';
        if (this.shakeEl) this.shakeEl.style.transform = power > 0.5 ? `translate(${x}px,${y}px)` : '';
    }

    // ---------- 🔁 elke frame ----------
    frame() {
        const t = this.time(), dt = Math.min(0.05, Math.max(0, t - this.lastT)); this.lastT = t;
        const w = this.canvas.width = innerWidth, h = this.canvas.height = innerHeight;
        const ctx = this.ctx, ep = this.ep, c = ep.colors;
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2, cy = h * 0.27, R = Math.min(w, h) * 0.2;
        const d3 = this.use3d();
        try { this.onFrame(t, dt, this); } catch (e) { /* */ }
        const end = ep.close[1] + 4;

        // 🌑 de lucht wordt donker (in 3D minder: daar kleurt het spel zelf de lucht)
        const max = d3 ? 0.15 : 0.6;
        const dark = t < 20 ? max * t / 20 : t < end ? max : Math.max(0, max * (1 - (t - end) / 8));
        ctx.fillStyle = `rgba(${c.sky},${dark})`; ctx.fillRect(0, 0, w, h);
        if (this.has('alarm', t)) {   // 🚨 een knipperende rand
            const a = (Math.sin(t * 6) * 0.5 + 0.5) * 0.55;
            const g = ctx.createRadialGradient(cx, h / 2, Math.min(w, h) * 0.3, cx, h / 2, Math.max(w, h) * 0.75);
            g.addColorStop(0, `rgba(${c.alarm},0)`); g.addColorStop(1, `rgba(${c.alarm},${a})`);
            ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        }
        const crackStep = this.stepWith('fx', t) && this.stepsAt(t).find(s => s.fx && s.fx.includes('cracks'));
        if (crackStep && !d3) this.drawCracks(cx, cy, this.progress(crackStep, t) * 1.4, R * 2, c.crack);

        // 🌀 het grote ding in de lucht
        const r = this.propRadius(t, R);
        const evil = t > ep.evilFrom && t < ep.evilTo;
        if (r > 1 && !d3) {
            if (ep.prop === 'portal' || ep.prop === 'final') { this.updateStars(ctx, w, h, cx, cy, r, dt); this.drawPortal(cx, cy, r, t, evil); }
            if (ep.prop === 'crystal') this.drawCrystal(cx, cy, r, t);
            if (ep.prop === 'ufo' || (ep.prop === 'final' && this.has('tractor', t))) this.drawUfo(cx, ep.prop === 'final' ? cy - r * 0.9 : cy, ep.prop === 'final' ? r * 0.6 : r, t);
        }
        (ep.shockwaves || []).forEach(s => { if (t > s && t < s + 1.6) this.drawShockwave(cx, cy, (t - s) / 1.6, Math.max(w, h), c.crack); });
        if (this.has('villain', t) && !d3) this.drawVillain(cx, cy, r || R, t);
        let hero = null;
        if (this.has('hero', t) && !d3) { const s = this.stepsAt(t).find(x => x.fx && x.fx.includes('hero')); const k = this.ease(Math.min(1, (t - this.heroFrom(t)) / 4)); hero = { x: cx, y: h + 80 - (h * 0.3 + 80) * k }; this.drawHero(hero.x, hero.y, Math.min(w, h) * 0.07, t); void s; }
        if (this.has('beam', t) && hero) this.drawBeam(hero.x, hero.y, cx, cy, t, this.has('rainbowBeam', t));

        // ☄️ dingen die vallen (of omhoog gezogen worden), meteoren, sneeuw, vuurwerk
        if (this.has('spawn', t) && !d3 && t - this.lastSpawn > 0.12) { this.lastSpawn = t; this.spawn(cx, cy, r || R, h); }
        if (this.has('meteors', t) && !d3 && Math.random() < dt * 2.5) this.spawnMeteor(w, h);
        if (this.has('snow', t) && !d3) this.updateSnow(ctx, w, h, dt, this.has('snowHeavy', t));
        if (this.has('shards', t) && !d3 && Math.random() < dt * 30) this.particles.push({ emoji: '🧊', x: cx + (Math.random() - 0.5) * R, y: cy, vx: (Math.random() - 0.5) * 700, vy: -200 + Math.random() * 200, size: 24, spin: 6, rot: 0, life: 2 });
        this.updateParticles(ctx, h, dt);
        this.updateMeteors(ctx, dt);
        if (this.has('fireworks', t) && Math.random() < dt * (this.has('fireworksBig', t) ? 7 : 3)) this.firework(w, h);
        this.updateSparks(ctx, dt);
        const flash = this.stepsAt(t).find(s => s.fx && s.fx.includes('flash'));
        if (flash) { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - this.progress(flash, t) * 1.2)})`; ctx.fillRect(0, 0, w, h); }

        this.shake(Math.max(0, ...this.stepsAt(t).map(s => s.shake || 0)));
        this.timeline(t);
        if (t > this.duration) this.stop();
    }
    heroFrom(t) { const s = this.ep.steps.find(x => x.fx && x.fx.includes('hero')); return s ? s.a : t; }
    propRadius(t, R) {
        const [o1, o2] = this.ep.open, [c1, c2] = this.ep.close;
        if (t < o1 || t >= c2) return 0;
        if (t < o2) return R * this.ease((t - o1) / (o2 - o1)) * 1.1;
        if (t < c1) return R * (1 + Math.sin(t * 3) * 0.04) * (t > c1 - 8 ? 1 + Math.sin(t * 40) * 0.05 : 1);
        return R * (1 - this.ease((t - c1) / (c2 - c1)));
    }

    timeline(t) {
        const steps = this.stepsAt(t), c = this.ep.colors;
        const saying = steps.find(s => s.say);
        const big = steps.find(s => s.big);
        this.big.style.display = big ? 'block' : 'none';
        if (big) { this.big.textContent = String(Math.max(1, 5 - Math.floor(t - big.a))); this.big.style.textShadow = `0 0 40px rgb(${c.alarm})`; }
        if (saying) this.say(this.txt(saying.say[0]), this.txt(saying.say[1]), saying.say[2]); else this.say('', '');
        const bs = steps.find(s => s.bar);
        if (bs) {
            const b = bs.bar, p = (t - bs.a) / b.time + this.taps * b.tap;
            this.bar.style.display = 'block';
            this.barLabel.textContent = `${b.label} (${this.taps})`;
            this.barFill.style.background = b.color;
            this.barFill.style.width = `${Math.round(Math.max(0, Math.min(1, b.dir === 'down' ? 1 - p : p)) * 100)}%`;
        } else this.bar.style.display = 'none';
        const film = steps.some(s => s.film);
        this.barTop.style.height = this.barBottom.style.height = film ? '9vh' : '0';

        // 🔊 piepjes en een hartslag
        if (this.has('alarm', t) && Math.floor(t) !== this.lastBeep) { this.lastBeep = Math.floor(t); this.tone(big ? 440 : (Math.floor(t) % 2 ? 660 : 880), big ? 0.4 : 0.25, big ? 'sine' : 'square', big ? 0.12 : 0.05); }
        if (this.has('heart', t) && Math.floor(t / 0.75) !== this.lastBeat) { this.lastBeat = Math.floor(t / 0.75); this.tone(55, 0.18, 'sine', 0.25); this.tone(50, 0.15, 'sine', 0.2, 0, 0.18); }
        if (this.has('lasers', t) && Math.random() < 0.03) this.tone(1200, 0.15, 'square', 0.03, 300);

        // ⏰ de momenten (elk maar 1 keer)
        this.ep.moments.forEach(([at, what], i) => {
            if (t < at || this.fired[i]) return;
            this.fired[i] = true;
            const late = t - at > 3;   // te laat ingeschakeld? dan geen geluid, maar de beloning krijg je wel
            try {
                if (what === 'boom' && !late) this.boom(1);
                else if (what === 'boomBig' && !late) this.boom(1.5);
                else if (what === 'evil' && !late) { this.tone(110, 1.5, 'sawtooth', 0.12); this.tone(104, 1.5, 'sawtooth', 0.1); }
                else if (what === 'beam' && !late) this.tone(220, 4.5, 'sawtooth', 0.08, 1760);
                else if (what === 'win') this.victoryTune();
                else if (what === 'invasion' && t < at + 30 && this.hooks.invasion) this.hooks.invasion();
                else if (what === 'boss' && t < at + 25 && this.hooks.boss) this.hooks.boss();
                else if (what === 'reward') { this.stopRumble(); if (this.hooks.reward) this.hooks.reward(this.taps); }
            } catch (e) { /* */ }
        });
    }
    once(name, when, what) { if (when && !this.fired[name]) { this.fired[name] = true; try { what(); } catch (e) { /* */ } } }

    // ---------- 🎨 tekenen ----------
    ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
    drawCracks(cx, cy, amount, len, color) {
        const ctx = this.ctx; amount = Math.min(1, amount);
        ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.shadowColor = this.ep.colors.a; ctx.shadowBlur = 16;
        for (let i = 0; i < 9; i++) {
            let x = cx, y = cy; const a = i / 9 * Math.PI * 2 + 0.4;
            ctx.beginPath(); ctx.moveTo(x, y);
            for (let s = 1; s <= 7; s++) { const d = len * amount * s / 7; x = cx + Math.cos(a) * d + Math.sin(s * 7 + i) * 14; y = cy + Math.sin(a) * d * 0.6 + Math.cos(s * 5 + i) * 12; ctx.lineTo(x, y); }
            ctx.stroke();
        }
        ctx.shadowBlur = 0;
    }
    drawShockwave(cx, cy, p, max, color) {
        const ctx = this.ctx;
        ctx.globalAlpha = 1 - p; ctx.strokeStyle = color; ctx.lineWidth = 10 * (1 - p) + 2;
        ctx.beginPath(); ctx.ellipse(cx, cy, p * max, p * max * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    drawPortal(cx, cy, r, t, evil) {
        const ctx = this.ctx, c = this.ep.colors;
        const c1 = evil ? c.evilA : c.a, c2 = evil ? c.evilB : c.b;
        const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.2);
        glow.addColorStop(0, c1 + '88'); glow.addColorStop(1, c1 + '00');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 2.2, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 11; i++) {
            ctx.strokeStyle = i % 2 ? c2 : c1; ctx.lineWidth = 3 + (i % 3);
            const rr = r * (1 - i * 0.075), start = t * (1.5 + i * 0.4) * (i % 2 ? -1 : 1);
            ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * 0.62, 0, start, start + Math.PI * 1.3); ctx.stroke();
        }
        const hole = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.6);
        hole.addColorStop(0, '#000'); hole.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = hole; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.6, r * 0.37, 0, 0, Math.PI * 2); ctx.fill();
        if (this.has('lightning', t) && Math.random() < 0.2) this.lightning(cx, cy, r, evil ? '#fecaca' : c.crack);
    }
    lightning(cx, cy, r, color) {
        const ctx = this.ctx;
        ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.shadowColor = color; ctx.shadowBlur = 12;
        ctx.beginPath(); let x = cx, y = cy; ctx.moveTo(x, y);
        const a = Math.random() * Math.PI * 2;
        for (let s = 0; s < 8; s++) { x += Math.cos(a) * r * 0.4 + (Math.random() - 0.5) * 40; y += Math.sin(a) * r * 0.3 + (Math.random() - 0.5) * 40; ctx.lineTo(x, y); }
        ctx.stroke(); ctx.shadowBlur = 0;
    }
    drawCrystal(cx, cy, r, t) {   // 💎 een gigantisch ijskristal dat zweeft en draait
        const ctx = this.ctx, wob = Math.sin(t * 1.2) * 6, sx = r * 0.75 * (0.85 + Math.abs(Math.sin(t * 0.6)) * 0.15);
        const g = ctx.createLinearGradient(cx - sx, cy - r, cx + sx, cy + r);
        g.addColorStop(0, 'rgba(224,242,254,0.9)'); g.addColorStop(0.5, 'rgba(56,189,248,0.75)'); g.addColorStop(1, 'rgba(14,116,144,0.9)');
        ctx.save(); ctx.shadowColor = '#7dd3fc'; ctx.shadowBlur = 40; ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.3 + wob); ctx.lineTo(cx + sx, cy + wob); ctx.lineTo(cx, cy + r * 1.3 + wob); ctx.lineTo(cx - sx, cy + wob); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.3 + wob); ctx.lineTo(cx, cy + r * 1.3 + wob); ctx.moveTo(cx - sx, cy + wob); ctx.lineTo(cx + sx, cy + wob); ctx.stroke();
        if (this.has('iceCracks', t)) {   // het ijs barst (steeds meer)
            const s = this.ep.steps.find(x => x.fx && x.fx.includes('iceCracks')), k = Math.min(1, (t - s.a) / 50);
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
            for (let i = 0; i < 6 * k + 1; i++) { const a = i * 1.7; ctx.moveTo(cx, cy + wob); ctx.lineTo(cx + Math.cos(a) * sx * 0.9, cy + wob + Math.sin(a) * r * 1.1); }
            ctx.stroke();
        }
        ctx.restore();
    }
    drawUfo(cx, cy, r, t) {   // 🛸 het moederschip, met trekstralen
        const ctx = this.ctx, y = cy + Math.sin(t * 0.8) * 6;
        if (this.has('tractor', t) || this.has('crash', t)) {
            [-0.5, 0, 0.5].forEach((k, i) => {
                const x = cx + k * r * 1.4, g = ctx.createLinearGradient(x, y, x, innerHeight);
                g.addColorStop(0, 'rgba(74,222,128,0.45)'); g.addColorStop(1, 'rgba(74,222,128,0)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - r * 0.12, y + r * 0.2); ctx.lineTo(x + r * 0.12, y + r * 0.2);
                ctx.lineTo(x + r * (0.5 + Math.sin(t * 2 + i) * 0.08), innerHeight); ctx.lineTo(x - r * (0.5 + Math.sin(t * 2 + i) * 0.08), innerHeight); ctx.closePath(); ctx.fill();
            });
        }
        const crash = this.stepsAt(t).find(s => s.fx && s.fx.includes('crash'));
        ctx.save();
        if (crash) { const p = this.progress(crash, t); ctx.translate(cx + p * r * 2, y + p * p * innerHeight * 0.8); ctx.rotate(p * 0.8); ctx.translate(-cx, -y); }
        ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 30;
        ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.ellipse(cx, y, r * 1.6, r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(134,239,172,0.55)'; ctx.beginPath(); ctx.ellipse(cx, y - r * 0.25, r * 0.6, r * 0.45, 0, Math.PI, 0); ctx.fill();
        ctx.shadowBlur = 0;
        for (let i = 0; i < 10; i++) {   // knipperende lampjes rondom
            const a = i / 10 * Math.PI * 2 + t;
            ctx.fillStyle = Math.sin(t * 6 + i) > 0 ? '#facc15' : '#4ade80';
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 0.2, r * 0.05, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }
    updateStars(ctx, w, h, cx, cy, r, dt) {   // ✨ sterren worden het portaal in gezogen
        if (this.stars.length < 70) this.stars.push({ a: Math.random() * Math.PI * 2, d: Math.max(w, h) * (0.5 + Math.random() * 0.4) });
        ctx.fillStyle = '#f5f3ff';
        this.stars = this.stars.filter(s => {
            s.d -= (120 + 2400 / Math.max(30, s.d)) * dt * 3; s.a += dt * (1.5 + 200 / Math.max(30, s.d));
            if (s.d < r * 0.3) return false;
            ctx.globalAlpha = Math.min(1, s.d / (r * 1.5)); ctx.fillRect(cx + Math.cos(s.a) * s.d, cy + Math.sin(s.a) * s.d * 0.62, 2.5, 2.5); ctx.globalAlpha = 1;
            return true;
        });
    }
    drawVillain(cx, cy, r, t) {   // 😈 Evil Bob
        const ctx = this.ctx, ep = this.ep;
        const appear = Math.min(1, (t - ep.evilFrom) / 7) * (t > ep.evilTo - 4 ? Math.max(0, (ep.evilTo - t) / 4) : 1);
        const esc = this.stepsAt(t).find(s => s.fx && s.fx.includes('villainEscape'));
        const s = r * (ep.bigVillain ? 1.5 : 0.9);
        let x = cx + (this.has('beam', t) ? (Math.random() - 0.5) * 10 : 0), y = cy + Math.sin(t * 1.5) * 4 + (ep.prop === 'ufo' ? r * 0.9 : 0);
        if (esc) y -= this.progress(esc, t) * innerHeight * 0.6;
        ctx.save(); ctx.globalAlpha = Math.max(0, appear);
        if (this.has('frozen', t)) ctx.globalAlpha *= 0.75;
        const vk = ep.colors.villain || '#ef4444';
        ctx.fillStyle = '#18181b'; ctx.strokeStyle = vk; ctx.lineWidth = 3;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - s * 0.6, y - s * 0.45, s * 1.2, s * 0.9, s * 0.15); else ctx.rect(x - s * 0.6, y - s * 0.45, s * 1.2, s * 0.9); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - s * 0.45); ctx.lineTo(x, y - s * 0.7); ctx.stroke();
        ctx.fillStyle = vk; ctx.shadowColor = vk; ctx.shadowBlur = 25;
        ctx.beginPath(); ctx.arc(x, y - s * 0.72, s * 0.06, 0, Math.PI * 2); ctx.fill();
        [-1, 1].forEach(k => { ctx.beginPath(); ctx.moveTo(x + k * s * 0.38, y - s * 0.2); ctx.lineTo(x + k * s * 0.12, y - s * 0.08); ctx.lineTo(x + k * s * 0.38, y + 0.02 * s); ctx.closePath(); ctx.fill(); });
        ctx.shadowBlur = 0; ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = 0; i <= 6; i++) ctx.lineTo(x - s * 0.3 + i * s * 0.1, y + s * 0.22 + (i % 2 ? s * 0.06 : 0));
        ctx.stroke();
        if (ep.bigVillain) { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.45); for (let i = 0; i <= 4; i++) ctx.lineTo(x - s * 0.4 + i * s * 0.2, y - s * (i % 2 ? 0.55 : 0.75)); ctx.lineTo(x + s * 0.4, y - s * 0.45); ctx.fill(); }   // 👑 een kroon in zijn eindvorm
        if (this.has('frozen', t)) { ctx.fillStyle = 'rgba(186,230,253,0.35)'; ctx.fillRect(x - s * 0.7, y - s * 0.55, s * 1.4, s * 1.1); }
        if (this.has('lasers', t) && Math.random() < 0.05) {
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 20;
            const tx = Math.random() * innerWidth, ty = innerHeight * (0.6 + Math.random() * 0.4);
            [-1, 1].forEach(k => { ctx.beginPath(); ctx.moveTo(x + k * s * 0.25, y - s * 0.1); ctx.lineTo(tx, ty); ctx.stroke(); });
        }
        ctx.restore();
    }
    drawHero(x, y, s, t) {   // 🤖 Bob
        const ctx = this.ctx;
        ctx.save(); ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 30;
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - s, y - s * 0.8, s * 2, s * 1.6, s * 0.3); else ctx.rect(x - s, y - s * 0.8, s * 2, s * 1.6); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.fillRect(x - s * 0.75, y - s * 0.45, s * 1.5, s * 0.6);
        ctx.fillStyle = '#22d3ee'; [-1, 1].forEach(k => { ctx.beginPath(); ctx.arc(x + k * s * 0.35, y - s * 0.15, s * 0.14, 0, Math.PI * 2); ctx.fill(); });
        ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y + s * 0.25, s * 0.3, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(x, y - s * 0.8); ctx.lineTo(x, y - s * 1.15); ctx.stroke();
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(x, y - s * 1.2, s * 0.12 * (1 + Math.sin(t * 8) * 0.2), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
    drawBeam(x1, y1, x2, y2, t, rainbow) {
        const ctx = this.ctx, wobble = Math.sin(t * 50) * 6;
        ctx.save(); ctx.lineCap = 'round';
        const outer = rainbow ? `hsla(${(t * 400) % 360},90%,60%,0.5)` : 'rgba(34,211,238,0.35)';
        [[rainbow ? 70 : 46, outer], [26, 'rgba(165,243,252,0.8)'], [10, '#ffffff']].forEach(([lw, col]) => {
            ctx.strokeStyle = col; ctx.lineWidth = lw + wobble; ctx.shadowColor = rainbow ? '#facc15' : '#22d3ee'; ctx.shadowBlur = 40;
            ctx.beginPath(); ctx.moveTo(x1, y1 - 20); ctx.lineTo(x2, y2); ctx.stroke();
        });
        ctx.restore();
    }
    spawn(cx, cy, r, h) {
        const set = this.ep.spawn[this.side] || ['⭐'], up = this.ep.spawnUp;
        this.particles.push({ emoji: set[Math.floor(Math.random() * set.length)], x: cx + (Math.random() - 0.5) * r * (up ? 3 : 1), y: up ? h + 30 : cy,
            vx: (Math.random() - 0.5) * (up ? 60 : 320), vy: up ? -260 - Math.random() * 120 : 40 + Math.random() * 80, up, size: up ? 34 : 18, spin: (Math.random() - 0.5) * 6, rot: 0, life: 4 });
    }
    updateParticles(ctx, h, dt) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        this.particles = this.particles.filter(p => {
            if (!p.up) p.vy += 260 * dt;
            p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt; p.size += (p.up ? -6 : 34) * dt; p.life -= dt;
            if (p.life <= 0 || p.y > h + 80 || p.y < -80 || p.size < 4) return false;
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
    updateSnow(ctx, w, h, dt, heavy) {   // ❄️ sneeuw (bij een sneeuwstorm schuin en veel)
        const max = heavy ? 260 : 110;
        while (this.flakes.length < max) this.flakes.push({ x: Math.random() * w * 1.3 - w * 0.15, y: Math.random() * -h, s: 1 + Math.random() * 3, v: 40 + Math.random() * 80 });
        ctx.fillStyle = '#f0f9ff';
        this.flakes = this.flakes.filter(f => {
            f.y += f.v * dt * (heavy ? 2.4 : 1); f.x += (heavy ? 160 : 20) * dt;
            ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
            return f.y < h + 10 && f.x < w + 40;
        }).slice(0, max);
    }
    firework(w, h) {
        const x = w * (0.15 + Math.random() * 0.7), y = h * (0.15 + Math.random() * 0.4), list = this.ep.colors.firework;
        const kleur = list[Math.floor(Math.random() * list.length)];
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

    // ---------- 🔊 geluid (gemaakt met de Web Audio API, geen geluidsbestanden) ----------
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
    boom(power) {
        if (!this.audio) return;
        try {
            const a = this.audio, len = a.sampleRate * 1.5, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
            const src = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
            f.type = 'lowpass'; f.frequency.value = 400; g.gain.value = 0.5 * power;
            src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
        } catch (e) { /* */ }
    }
    victoryTune() { [[523, 0], [659, 0.18], [784, 0.36], [1047, 0.54], [784, 0.8], [1047, 0.98]].forEach(([f, d]) => this.tone(f, d === 0.98 ? 0.9 : 0.22, 'triangle', 0.12, 0, d)); }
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
        this.stopRumble();
        if (this.root) this.root.remove();
        try { if (this.audio) setTimeout(() => this.audio.close(), 2500); } catch (e) { /* */ }
    }
}

// =====================================================================
// 🎮 UNIEKE SHOWS: 5 nieuwe live-spelletjes + per aflevering een eigen mix
//   ⏱️ timing   druk (SPATIE / klik) als de wijzer in het groene vak staat
//   ⚖️ balance  houd SPATIE / de muis ingedrukt om de meter in de groene zone te houden
//   🔢 sequence herhaal de pijltjes (← ↑ → ↓)
//   ↔️ dodge    er komt iets van links of rechts: druk de pijl naar de VEILIGE kant
//   🗳️ choice   kies met ← of → (en daarna samen vechten: snel tikken)
//   (🔘 mash = de oude tik-balk)
// Plus: nieuwe dingen in de lucht (👁️ eye, 🕰️ clock, 🟩 grid, 🌊 wave) en verschillende afmakers
// (rings, rocket, thunder, shatter, pixel, implode) in plaats van altijd de Bob Beam.
// =====================================================================
const SPEL_UITLEG = {
    timing: '⏱️ PRESS SPACE / CLICK WHEN THE MARKER IS IN THE GREEN!',
    balance: '⚖️ HOLD SPACE / MOUSE: KEEP THE NEEDLE IN THE GREEN ZONE!',
    sequence: '🔢 REPEAT THE ARROWS WITH YOUR ARROW KEYS!',
    dodge: '↔️ SOMETHING IS COMING! PRESS ← OR → TO THE SAFE SIDE!',
    choice: '🗳️ CHOOSE WITH ← OR → (THEN FIGHT TOGETHER: TAP!)',
    boss: '👊 BOSS FIGHT! TAP / SPACE TO HIT • WATCH THE SHIELD • DODGE WITH ← →'
};
const PIJL_TOETS = { ArrowLeft: '←', ArrowUp: '↑', ArrowRight: '→', ArrowDown: '↓' };
// per aflevering: [gevecht-spel, finale-spel, ding in de lucht, afmaker, (keuze-teksten)]
const UNIEKE_SHOWS = {
    rift:         ['boss', 'timing', 'portal', 'beam'],
    frozen:       ['balance', 'mash', 'crystal', 'shatter'],
    mothership:   ['sequence', 'timing', 'ufo', 'rocket'],
    finale:       ['boss', 'mash', 'final', 'beam'],
    glitchwake:   ['sequence', 'balance', 'portal', 'pixel'],
    crash:        ['boss', 'timing', 'grid', 'rings'],
    codewave:     ['balance', 'dodge', 'wave', 'rings'],
    reboot:       ['choice', 'mash', 'final', 'implode', [['🔵 TEAM BOB', 'Team Bob charges in! 💙'], ['🟢 TEAM GLITCH', 'Team Glitch hacks the system! 💚']]],
    message:      ['sequence', 'timing', 'portal', 'thunder'],
    timecollapse: ['timing', 'balance', 'clock', 'implode'],
    unmasked:     ['dodge', 'sequence', 'crystal', 'shatter'],
    bobvsbob:     ['choice', 'mash', 'final', 'rings', [['🤖 BOB WITH THE CAP', 'You found the REAL Bob! 💚'], ['🤖 BOB WITH THE SCARF', 'That was the REAL Bob! 💚']]],
    irisawakens:  ['dodge', 'sequence', 'eye', 'pixel'],
    deletemode:   ['balance', 'dodge', 'grid', 'thunder'],
    servercore:   ['boss', 'balance', 'eye', 'rocket'],
    rebootiris:   ['choice', 'timing', 'eye', 'beam', [['🔄 REBOOT IRIS (give her a good heart)', 'IRIS reboots... with a heart! ❤️'], ['💤 SHUT IRIS DOWN', 'IRIS goes to sleep... for now. 💤']]],
    firstline:    ['sequence', 'timing', 'grid', 'pixel'],
    pixelworld:   ['dodge', 'balance', 'grid', 'shatter'],
    creator:      ['timing', 'boss', 'clock', 'rings'],
    bobreborn:    ['choice', 'boss', 'grid', 'beam', [['🔧 FIX BUG ZERO (give him a new start)', 'BUG ZERO becomes a tiny, friendly bug! 🐞'], ['💾 DELETE BUG ZERO', 'BUG ZERO is gone... but Bob looks sad. 💾']]]
};
const AFMAKERS = ['beam', 'rings', 'rocket', 'thunder', 'shatter', 'pixel', 'implode'];
const AFMAKER_NAAM = { rings: 'SHOCKWAVE RINGS', rocket: 'MEGA ROCKET', thunder: 'THUNDER STRIKE', shatter: 'ICE SMASHER', pixel: 'PIXEL BLASTER', implode: 'BLACK HOLE BOMB' };
const AFMAKER_KORT = { rings: 'WAVE', rocket: 'ROCKET', thunder: 'STRIKE', shatter: 'SMASH', pixel: 'BLAST', implode: 'BOMB' };
/** de afleveringen ombouwen: tik-balken worden spelletjes, en elke show krijgt zijn eigen ding + afmaker */
(function maakShowsUniek() {
    Object.entries(UNIEKE_SHOWS).forEach(([id, [vecht, finale, prop, afmaker, keuzes]]) => {
        const ep = LIVE_EPISODES[id]; if (!ep) return;
        ep.prop = prop; ep.afmaker = afmaker;
        const balken = ep.steps.filter(s => s.bar);
        [vecht, finale].forEach((soort, i) => {
            const s = balken[i]; if (!s || soort === 'mash') return;
            const thema = String(s.bar.label).split('•')[0].trim();
            s.game = { type: soort, label: thema, color: s.bar.color, keuzes: soort === 'choice' ? keuzes : null };
            if (s.say && s.say[1] !== undefined) s.say = [s.say[0], SPEL_UITLEG[soort], s.say[2]];
            delete s.bar;
        });
        if (afmaker !== 'beam') {
            ep.steps.forEach(s => { if (s.fx && s.fx.includes('beam')) s.fx = s.fx.map(f => f === 'beam' ? afmaker : f); });
            // ✏️ de teksten: niet "BOB BEAM" als Bob iets anders doet
            const naam = AFMAKER_NAAM[afmaker], vervang = v => typeof v === 'string' ? v.replace(/(ULTIMATE )?BOB BEAM/g, naam).replace(/\bBEAM\b/g, AFMAKER_KORT[afmaker]) : v && typeof v === 'object' ? { ra: vervang(v.ra), kd: vervang(v.kd) } : v;
            ep.steps.forEach(s => {
                if (s.a < 120) return;
                if (s.say) s.say = [vervang(s.say[0]), vervang(s.say[1]), s.say[2]];
                if (s.game) s.game.label = vervang(s.game.label);
                if (s.bar) s.bar.label = vervang(s.bar.label);
            });
        }
    });
})();

// ---------- ⌨️ invoer voor de spelletjes ----------
{
    const oudStart = LiveShow.prototype.start, oudStop = LiveShow.prototype.stop, oudTimeline = LiveShow.prototype.timeline;
    LiveShow.prototype.start = function (ms) {
        const was = this.running;
        oudStart.call(this, ms);
        if (was || !this.running) return;
        this.vasthouden = false;
        this.spelToets = e => this.spelInvoer(e.code, e.type === 'keydown', e);
        this.spelMuis = e => this.spelInvoer('Muis', e.type === 'pointerdown', e);
        addEventListener('keydown', this.spelToets, true); addEventListener('keyup', this.spelToets, true);
        addEventListener('pointerdown', this.spelMuis, true); addEventListener('pointerup', this.spelMuis, true);
    };
    LiveShow.prototype.stop = function () {
        removeEventListener('keydown', this.spelToets, true); removeEventListener('keyup', this.spelToets, true);
        removeEventListener('pointerdown', this.spelMuis, true); removeEventListener('pointerup', this.spelMuis, true);
        return oudStop.apply(this, arguments);
    };
    LiveShow.prototype.timeline = function (t) {
        oudTimeline.call(this, t);
        try { this.tekenExtraProp(t); this.tekenAfmaker(t); this.spelFrame(t); } catch (e) { /* */ }
    };
}
LiveShow.prototype.spelInvoer = function (code, neer, e) {
    const g = this.gs; if (!g || !this.running) return;
    const actie = code === 'Space' || code === 'Enter' || code === 'Muis';
    if (g.type === 'balance' && actie) { this.vasthouden = neer; return; }
    if (!neer || (e && e.repeat)) return;
    const t = this.time();
    if (g.type === 'timing' && actie) {
        const pos = (Math.sin(t * g.snelheid) + 1) / 2;
        if (Math.abs(pos - g.zone) < g.breed / 2) { this.spelGoed(); g.zone = 0.15 + Math.random() * 0.7; g.snelheid = Math.min(6, g.snelheid + 0.35); g.flits = ['#4ade80', t]; }
        else { g.flits = ['#ef4444', t]; this.tone(150, 0.15, 'square', 0.06); }
    }
    if (g.type === 'sequence' && PIJL_TOETS[code]) {
        if (PIJL_TOETS[code] === g.reeks[g.stap]) { g.stap++; this.tone(500 + g.stap * 80, 0.08, 'square', 0.05); if (g.stap >= g.reeks.length) { this.spelGoed(); g.flits = ['#4ade80', t]; this.nieuweReeks(Math.min(7, g.reeks.length + 1)); } }
        else { g.stap = 0; g.flits = ['#ef4444', t]; this.tone(150, 0.2, 'square', 0.06); }
    }
    if (g.type === 'dodge' && (code === 'ArrowLeft' || code === 'ArrowRight') && g.komt) {
        const veilig = g.komt.kant === 'links' ? 'ArrowRight' : 'ArrowLeft';
        if (code === veilig) { this.spelGoed(); g.flits = ['#4ade80', t]; } else { g.flits = ['#ef4444', t]; this.tone(120, 0.25, 'sawtooth', 0.07); }
        g.komt = null; g.volgende = t + 0.6;
    }
    if (g.type === 'choice') {
        if (g.gekozen < 0) {
            let k = code === 'ArrowLeft' ? 0 : code === 'ArrowRight' ? 1 : -1;
            if (k < 0 && code === 'Muis' && e && !document.pointerLockElement) k = e.clientX < innerWidth / 2 ? 0 : 1;
            if (k >= 0) { g.gekozen = k; this.keuze = k; this.spelGoed(); this.tone(880, 0.3, 'sine', 0.1); }
        } else if (actie || PIJL_TOETS[code]) { this.taps++; g.tikken++; }   // daarna: samen vechten = snel tikken
    }
};
LiveShow.prototype.spelGoed = function () { this.gs.goed++; this.taps += 6; this.tone(988, 0.12, 'square', 0.06); this.tone(1318, 0.12, 'square', 0.05, 0, 0.08); };
LiveShow.prototype.nieuweReeks = function (n) { const p = Object.values(PIJL_TOETS); this.gs.reeks = Array.from({ length: n }, () => p[Math.floor(Math.random() * 4)]); this.gs.stap = 0; };

// ---------- 🎮 de spelletjes elke frame (logica + tekenen) ----------
LiveShow.prototype.spelFrame = function (t) {
    const s = this.stepsAt(t).find(x => x.game);
    if (!s) { this.gs = null; this.vasthouden = false; return; }
    if (!this.gs || this.gs.stap0 !== s.a) {   // een nieuw spelletje begint
        this.gs = { stap0: s.a, type: s.game.type, goed: 0, zone: 0.5, breed: 0.16, snelheid: 2.2, waarde: 0.3, inZone: 0, flits: null, gekozen: -1, tikken: 0, volgende: t + 1.2, komt: null };
        if (s.game.type === 'sequence') this.nieuweReeks(4);
    }
    const g = this.gs, ctx = this.ctx, w = this.canvas.width, h = this.canvas.height, dt = 1 / 60;
    const B = Math.min(540, w * 0.88), X = (w - B) / 2, Y = h * 0.1, H = 118, kleur = this.ep.colors.a;
    const paneel = () => { ctx.save(); ctx.fillStyle = 'rgba(2,6,23,.92)'; ctx.strokeStyle = kleur; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X, Y, B, H, 14) : ctx.rect(X, Y, B, H); ctx.fill(); ctx.stroke(); ctx.restore(); };
    const tekst = (txt, x, y, grootte, k, uit = 'center') => { ctx.save(); ctx.font = `800 ${grootte}px Orbitron, system-ui, sans-serif`; ctx.fillStyle = k || '#fff'; ctx.textAlign = uit; ctx.shadowColor = '#000'; ctx.shadowBlur = 4; ctx.fillText(txt, x, y); ctx.restore(); };
    paneel();
    if (g.flits && t - g.flits[1] < 0.25) { ctx.save(); ctx.globalAlpha = 0.35 * (1 - (t - g.flits[1]) / 0.25); ctx.fillStyle = g.flits[0]; ctx.fillRect(X, Y, B, H); ctx.restore(); }
    tekst(s.game.label || '', w / 2, Y + 22, 13, '#e9d5ff');
    tekst(`✔ ${g.goed}`, X + B - 14, Y + 22, 13, '#4ade80', 'right');
    const bx = X + 24, bb = B - 48, by = Y + 48;
    if (g.type === 'timing') {   // ⏱️ een wijzer die heen en weer gaat
        const pos = (Math.sin(t * g.snelheid) + 1) / 2;
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(bx, by, bb, 26);
        ctx.fillStyle = 'rgba(74,222,128,.75)'; ctx.fillRect(bx + (g.zone - g.breed / 2) * bb, by, g.breed * bb, 26);
        ctx.fillStyle = '#fff'; ctx.fillRect(bx + pos * bb - 3, by - 6, 6, 38);
        tekst('SPACE / CLICK!', w / 2, by + 56, 14, '#fde047');
    }
    if (g.type === 'balance') {   // ⚖️ hou de naald in de bewegende groene zone
        g.waarde = Math.max(0, Math.min(1, g.waarde + (this.vasthouden ? 0.85 : -0.7) * dt));
        g.zone = 0.5 + Math.sin(t * 0.9) * 0.28;
        const binnen = Math.abs(g.waarde - g.zone) < 0.12;
        if (binnen) { g.inZone += dt; if (g.inZone >= 1) { g.inZone = 0; this.spelGoed(); } }
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(bx, by, bb, 26);
        ctx.fillStyle = binnen ? 'rgba(74,222,128,.85)' : 'rgba(74,222,128,.45)'; ctx.fillRect(bx + (g.zone - 0.12) * bb, by, 0.24 * bb, 26);
        ctx.fillStyle = binnen ? '#fde047' : '#fff'; ctx.fillRect(bx + g.waarde * bb - 4, by - 6, 8, 38);
        tekst(this.vasthouden ? '⬆️ HOLDING...' : 'HOLD SPACE / MOUSE', w / 2, by + 56, 14, '#fde047');
    }
    if (g.type === 'sequence') {   // 🔢 de pijltjes
        const n = g.reeks.length, vak = Math.min(54, bb / n - 8);
        g.reeks.forEach((p, i) => {
            const x = w / 2 + (i - (n - 1) / 2) * (vak + 8);
            ctx.fillStyle = i < g.stap ? 'rgba(74,222,128,.85)' : i === g.stap ? 'rgba(250,204,21,.9)' : 'rgba(255,255,255,.15)';
            ctx.fillRect(x - vak / 2, by - 4, vak, vak);
            tekst(p, x, by + vak / 2 + 6, vak * 0.6, i < g.stap ? '#052e16' : '#fff');
        });
    }
    if (g.type === 'dodge') {   // ↔️ ontwijken
        if (!g.komt && t >= g.volgende) g.komt = { kant: Math.random() < 0.5 ? 'links' : 'rechts', tot: t + 1.1 };
        if (g.komt && t > g.komt.tot) { g.komt = null; g.volgende = t + 0.7; g.flits = ['#ef4444', t]; this.boom(0.4); }
        if (g.komt) {
            const links = g.komt.kant === 'links', p = 1 - (g.komt.tot - t) / 1.1;
            tekst(links ? '☄️ FROM THE LEFT → PRESS →' : 'PRESS ← ← FROM THE RIGHT ☄️', w / 2, by + 16, 17, '#fca5a5');
            ctx.fillStyle = 'rgba(239,68,68,.85)'; const bl = bb * 0.5 * p; ctx.fillRect(links ? bx : bx + bb - bl, by + 30, bl, 10);
        } else tekst('GET READY...', w / 2, by + 20, 15, '#cbd5e1');
    }
    if (g.type === 'choice') {   // 🗳️ kiezen, daarna samen tikken
        const k = s.game.keuzes || [['A', ''], ['B', '']];
        if (g.gekozen < 0) {
            [0, 1].forEach(i => { const x = i ? w / 2 + 8 : X + 16, bw = B / 2 - 24; ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x, by - 6, bw, 44); tekst((i ? '→ ' : '← ') + k[i][0], x + bw / 2, by + 22, 12, '#fff'); });
        } else {
            tekst(k[g.gekozen][1], w / 2, by + 8, 15, '#fde047');
            tekst(`NOW FIGHT TOGETHER: TAP / SPACE! (${g.tikken})`, w / 2, by + 38, 13, '#fff');
        }
    }
};

// ---------- 🌌 nieuwe dingen in de lucht ----------
LiveShow.prototype.tekenExtraProp = function (t) {
    const p = this.ep.prop; if (!['eye', 'clock', 'grid', 'wave'].includes(p) || this.use3d()) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height, cx = w / 2, cy = h * 0.27, R = Math.min(w, h) * 0.2, r = this.propRadius(t, R), c = this.ep.colors;
    if (r < 2) return;
    ctx.save();
    if (p === 'eye') {   // 👁️ een groot rood oog dat rondkijkt
        ctx.fillStyle = '#0f0505'; ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.3, r * 0.75, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = c.a; ctx.lineWidth = 4; ctx.stroke();
        const kx = cx + Math.sin(t * 0.8) * r * 0.45, ky = cy + Math.cos(t * 1.1) * r * 0.18;
        const g = ctx.createRadialGradient(kx, ky, 2, kx, ky, r * 0.5); g.addColorStop(0, '#fff'); g.addColorStop(0.2, '#ef4444'); g.addColorStop(1, '#450a0a');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(kx, ky, r * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(kx, ky, r * 0.14, 0, Math.PI * 2); ctx.fill();
    }
    if (p === 'clock') {   // 🕰️ een kapotte klok die steeds sneller draait
        ctx.strokeStyle = c.a; ctx.lineWidth = 6; ctx.fillStyle = 'rgba(15,23,42,.85)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82); ctx.lineTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95); ctx.stroke(); }
        const v = t * (1 + t / 40);
        [[r * 0.75, v * 3, 3], [r * 0.5, v * 0.4, 6]].forEach(([l, a, d]) => { ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); ctx.stroke(); });
    }
    if (p === 'grid') {   // 🟩 een blok pixels dat glitcht
        const n = 9, s = r * 2 / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            if (Math.hypot(i - n / 2 + 0.5, j - n / 2 + 0.5) > n / 2) continue;
            const flip = Math.sin(t * 6 + i * 3.1 + j * 1.7) > 0.3;
            ctx.fillStyle = flip ? c.a : c.b; ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(t * 2 + i + j));
            ctx.fillRect(cx - r + i * s + (flip ? Math.sin(t * 20) * 3 : 0), cy - r + j * s, s - 2, s - 2);
        }
    }
    if (p === 'wave') {   // 🌊 een gigantische golf van code
        ctx.fillStyle = c.a; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(0, cy + r);
        for (let x = 0; x <= w; x += 12) ctx.lineTo(x, cy + r * 0.2 + Math.sin(x / 60 + t * 3) * r * 0.25 - Math.max(0, 1 - Math.abs(x - cx) / (w * 0.4)) * r * 0.8);
        ctx.lineTo(w, cy + r); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = '#ecfeff'; ctx.font = `700 ${Math.round(r * 0.16)}px monospace`;
        for (let i = 0; i < 18; i++) ctx.fillText(Math.random() < 0.5 ? '0' : '1', cx - r * 1.5 + ((i * 97 + t * 80) % (r * 3)), cy - r * 0.3 + Math.sin(i + t * 2) * r * 0.3);
    }
    ctx.restore();
};

// ---------- 💥 verschillende afmakers ----------
LiveShow.prototype.tekenAfmaker = function (t) {
    const s = this.stepsAt(t).find(x => x.fx && x.fx.some(f => AFMAKERS.includes(f))); if (!s) return;
    const soort = this.keuzeAfmaker || s.fx.find(f => AFMAKERS.includes(f)), p = this.progress(s, t);   // (🗳️ de stem kan een andere afmaker kiezen)
    if (soort === 'beam') return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height, cx = w / 2, cy = h * 0.27, R = Math.min(w, h) * 0.2, c = this.ep.colors;
    ctx.save();
    if (soort === 'rings') for (let i = 0; i < 6; i++) { const q = (p * 2 + i / 6) % 1; ctx.strokeStyle = [c.a, c.b, '#fff'][i % 3]; ctx.globalAlpha = 1 - q; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, q * Math.max(w, h) * 0.6, 0, Math.PI * 2); ctx.stroke(); }
    if (soort === 'rocket') {   // 🚀 een raket vliegt omhoog en BOEM
        const ry = h + 40 - (h + 40 - cy) * Math.min(1, p * 1.6);
        ctx.font = `${Math.round(R * 0.5)}px serif`; ctx.textAlign = 'center'; ctx.fillText('🚀', cx, ry);
        ctx.fillStyle = 'rgba(251,146,60,.7)'; ctx.fillRect(cx - 6, ry + 10, 12, h - ry);
        if (p > 0.62) { ctx.globalAlpha = 1 - (p - 0.62) / 0.38; ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(cx, cy, R * 2.2 * (p - 0.62) / 0.38 + 20, 0, Math.PI * 2); ctx.fill(); this.once('raketBoem' + s.a, true, () => this.boom(1.4)); }
    }
    if (soort === 'thunder' && Math.random() < 0.6) { for (let i = 0; i < 3; i++) { ctx.strokeStyle = i ? c.b : '#fff'; ctx.lineWidth = 5 - i; ctx.beginPath(); let x = Math.random() * w, y = 0; ctx.moveTo(x, y); while (y < cy) { x += (cx - x) * 0.25 + (Math.random() - 0.5) * 80; y += 40 + Math.random() * 30; ctx.lineTo(x, Math.min(y, cy)); } ctx.stroke(); } }
    if (soort === 'shatter') for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, d = p * Math.max(w, h) * 0.55; ctx.fillStyle = i % 2 ? c.a : '#e0f2fe'; ctx.globalAlpha = 1 - p; ctx.save(); ctx.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d); ctx.rotate(p * 8 + i); ctx.fillRect(-14, -8, 28, 16); ctx.restore(); }
    if (soort === 'pixel') { const n = 14, sz = R * 2 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (Math.random() > 1 - p) continue; ctx.fillStyle = (i + j) % 2 ? c.a : c.b; ctx.globalAlpha = 1 - p * 0.8; ctx.fillRect(cx - R + i * sz + (Math.random() - 0.5) * p * 200, cy - R + j * sz - p * p * 300 * Math.random(), sz - 1, sz - 1); } }
    if (soort === 'implode') { const k = 1 - p; ctx.fillStyle = c.a; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(cx, cy, R * 1.6 * k * k + 4, 0, Math.PI * 2); ctx.fill(); if (p > 0.85) { ctx.globalAlpha = (p - 0.85) / 0.15; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); this.once('implodeBoem' + s.a, true, () => this.boom(1.6)); } }
    ctx.restore();
};

// =====================================================================
// 🗳️ LIVE STEMMEN MET IEDEREEN: tijdens de invasie stemt iedereen die kijkt (in alle games tegelijk!)
//   hoe Bob de schurk gaat verslaan. De meeste stemmen winnen → elke show kan anders aflopen.
//   De stemmen gaan naar de deurman (KD-server); lukt dat niet, dan telt alleen jouw eigen stem.
// 👊 BAASGEVECHT MET FASES: een grote HP-balk. Fase 1 = slaan, fase 2 (50%) = schild, fase 3 (25%) = woede: ontwijken!
// =====================================================================
const SHOW_DEUR = 'https://kingdom-devense.vercel.app/api/cloud-save';
const AFMAKER_ICOON = { beam: '🔫', rings: '💫', rocket: '🚀', thunder: '⚡', shatter: '🧊', pixel: '👾', implode: '🕳️' };
AFMAKER_NAAM.beam = 'BOB BEAM'; AFMAKER_KORT.beam = 'BEAM';
const STEM_TIJD = [44, 72, 80];   // stemmen van 44 tot 72, de uitslag tot 80
LIVE_EPISODE_ORDER.forEach(id => {
    const ep = LIVE_EPISODES[id]; if (!ep) return;
    let alt = AFMAKERS[(ep.nr * 3) % AFMAKERS.length]; if (alt === ep.afmaker) alt = AFMAKERS[(ep.nr * 3 + 1) % AFMAKERS.length];
    ep.stemOpties = [ep.afmaker || 'beam', alt];
    ep.steps.push({ a: STEM_TIJD[0], b: STEM_TIJD[2], stem: true });
});
{
    const oudHas = LiveShow.prototype.has, oudSay = LiveShow.prototype.say, oudInvoer = LiveShow.prototype.spelInvoer, oudSpel = LiveShow.prototype.spelFrame;
    /** als de stem een andere afmaker koos: die tekenen in plaats van de gewone */
    LiveShow.prototype.has = function (fx, t) {
        const k = this.keuzeAfmaker;
        if (k && AFMAKERS.includes(fx) && fx !== 'rainbowBeam') return fx === k && AFMAKERS.some(f => oudHas.call(this, f, t));
        return oudHas.call(this, fx, t);
    };
    /** de teksten ook aanpassen ("MEGA ROCKET" wordt bv. "SHOCKWAVE RINGS") */
    LiveShow.prototype.wissel = function (txt) {
        const k = this.keuzeAfmaker, d = this.ep.afmaker || 'beam';
        if (!k || k === d || typeof txt !== 'string') return txt;
        return txt.split(AFMAKER_NAAM[d]).join(AFMAKER_NAAM[k]).replace(new RegExp('\\b' + AFMAKER_KORT[d] + '\\b', 'g'), AFMAKER_KORT[k]);
    };
    LiveShow.prototype.say = function (title, sub, color) { return oudSay.call(this, this.wissel(title), this.wissel(sub), color); };
    LiveShow.prototype.spelInvoer = function (code, neer, e) {
        if (this.running && neer && !(e && e.repeat)) {
            const t = this.time();
            if (t >= STEM_TIJD[0] && t < STEM_TIJD[1] && this.mijnStem === undefined) {
                let k = code === 'ArrowLeft' ? 0 : code === 'ArrowRight' ? 1 : -1;
                if (k < 0 && code === 'Muis' && e && !document.pointerLockElement && e.clientY < innerHeight * 0.35) k = e.clientX < innerWidth / 2 ? 0 : 1;
                if (k >= 0) this.stem(k);
            }
            if (this.gs && this.gs.type === 'boss') this.baasInvoer(code, t);
        }
        return oudInvoer.call(this, code, neer, e);
    };
    LiveShow.prototype.spelFrame = function (t) {
        oudSpel.call(this, t);
        try { this.stemFrame(t); } catch (e) { /* */ }
    };
}
LiveShow.prototype.stemSleutel = function () { return this.id + ':' + (this.eventAt ? Math.round(this.eventAt) : Math.round((Date.now() - this.time() * 1000) / 60000)); };
LiveShow.prototype.stem = function (k) {
    this.mijnStem = k; this.tone(880, 0.25, 'sine', 0.1); this.tone(1320, 0.2, 'sine', 0.08, 0, 0.12);
    if (this.terugkijken) return;   // (bij terugkijken telt je stem niet mee voor anderen)
    fetch(SHOW_DEUR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'showvote', key: this.stemSleutel(), choice: k }) }).catch(() => {});
};
LiveShow.prototype.haalUitslag = async function () {
    let c = [0, 0];
    if (!this.terugkijken) {
        try { const r = await fetch(SHOW_DEUR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'showresults', key: this.stemSleutel() }) }); const d = await r.json(); if (Array.isArray(d.counts)) c = d.counts.map(n => Number(n) || 0); } catch (e) { /* */ }
    }
    if (c[0] + c[1] === 0 && this.mijnStem !== undefined) c[this.mijnStem] = 1;   // (geen internet? dan beslis jij)
    this.uitslag = c;
    const w = c[1] > c[0] ? 1 : 0;
    this.keuzeAfmaker = this.ep.stemOpties[w];
};
LiveShow.prototype.stemFrame = function (t) {
    const [van, tot, eind] = STEM_TIJD, ep = this.ep;
    if (t >= tot - 1.5 && !this.uitslagGevraagd && t < ep.close[0]) { this.uitslagGevraagd = true; this.haalUitslag(); }
    if (t < van || t >= eind) return;
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height, B = Math.min(560, w * 0.9), X = (w - B) / 2, Y = h * 0.1, H = 124;
    const tekst = (txt, x, y, grootte, k) => { ctx.save(); ctx.font = `800 ${grootte}px Orbitron, system-ui, sans-serif`; ctx.fillStyle = k || '#fff'; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 4; ctx.fillText(txt, x, y); ctx.restore(); };
    ctx.save(); ctx.fillStyle = 'rgba(2,6,23,.92)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X, Y, B, H, 14) : ctx.rect(X, Y, B, H); ctx.fill(); ctx.stroke(); ctx.restore();
    const opties = ep.stemOpties.map(f => `${AFMAKER_ICOON[f]} ${AFMAKER_NAAM[f]}`);
    if (t < tot) {
        tekst(this.terugkijken ? '🗳️ REPLAY VOTE: HOW SHOULD BOB WIN?' : '🗳️ EVERYONE VOTES LIVE: HOW SHOULD BOB WIN?', w / 2, Y + 24, 14, '#fde047');
        [0, 1].forEach(i => {
            const x = i ? w / 2 + 8 : X + 16, bw = B / 2 - 24, gekozen = this.mijnStem === i;
            ctx.fillStyle = gekozen ? 'rgba(250,204,21,.85)' : 'rgba(255,255,255,.12)'; ctx.fillRect(x, Y + 40, bw, 44);
            tekst((i ? '→ ' : '← ') + opties[i], x + bw / 2, Y + 68, 13, gekozen ? '#1c1917' : '#fff');
        });
        tekst(this.mijnStem === undefined ? `PRESS ← OR →  •  ${Math.ceil(tot - t)}s` : `✔ VOTED! RESULT IN ${Math.ceil(tot - t)}s`, w / 2, Y + 108, 12, '#cbd5e1');
    } else {
        const c = this.uitslag || [0, 0], n = c[0] + c[1], win = c[1] > c[0] ? 1 : 0;
        tekst(this.uitslag ? '🎉 THE VOTE IS IN!' : '⏳ COUNTING VOTES...', w / 2, Y + 24, 15, '#fde047');
        if (this.uitslag) {
            [0, 1].forEach(i => {
                const p = n ? c[i] / n : 0, y = Y + 40 + i * 32;
                ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(X + 16, y, B - 32, 26);
                ctx.fillStyle = i === win ? 'rgba(74,222,128,.85)' : 'rgba(148,163,184,.6)'; ctx.fillRect(X + 16, y, (B - 32) * p, 26);
                tekst(`${opties[i]}  ${Math.round(p * 100)}%`, w / 2, y + 18, 12, '#fff');
            });
            tekst(`${n} VOTE${n === 1 ? '' : 'S'} • BOB WILL USE THE ${AFMAKER_NAAM[ep.stemOpties[win]]}!`, w / 2, Y + 116, 11, '#e9d5ff');
        }
    }
};

// ---------- 👊 het baasgevecht ----------
LiveShow.prototype.baasInvoer = function (code, t) {
    const g = this.gs, b = g.baas; if (!b || b.hp <= 0) return;
    const slaan = code === 'Space' || code === 'Enter' || code === 'Muis';
    if (b.fase === 3 && b.aanval && (code === 'ArrowLeft' || code === 'ArrowRight')) {
        const veilig = b.aanval.kant === 'links' ? 'ArrowRight' : 'ArrowLeft';
        if (code === veilig) { this.taps += 3; g.flits = ['#4ade80', t]; this.tone(988, 0.1, 'square', 0.05); } else { b.verdoofd = t + 1; g.flits = ['#ef4444', t]; this.boom(0.4); }
        b.aanval = null; b.volgende = t + 0.8; return;
    }
    if (!slaan || t < b.verdoofd) return;
    if (b.fase === 2 && !b.schildOpen) { g.flits = ['#38bdf8', t]; this.tone(200, 0.08, 'triangle', 0.05); return; }   // 🛡️ boing: het schild is dicht
    b.hp -= b.fase === 3 ? 1.5 : 1; this.taps++; b.raak = t;
    this.tone(300 + Math.random() * 200, 0.05, 'square', 0.04);
    if (b.fase === 1 && b.hp <= b.max * 0.5) { b.fase = 2; b.faseTijd = t; this.boom(1); this.tone(110, 1, 'sawtooth', 0.1); }
    if (b.fase === 2 && b.hp <= b.max * 0.25) { b.fase = 3; b.faseTijd = t; b.volgende = t + 1; this.boom(1.2); this.tone(90, 1.2, 'sawtooth', 0.12); }
    if (b.hp <= 0) { b.hp = 0; b.verslagen = t; this.taps += 40; g.goed++; this.boom(1.6); this.victoryTune && this.victoryTune(); }
};
{
    const oudSpel2 = LiveShow.prototype.spelFrame;
    LiveShow.prototype.spelFrame = function (t) {
        oudSpel2.call(this, t);
        const g = this.gs; if (!g || g.type !== 'boss') return;
        const s = this.stepsAt(t).find(x => x.game);
        if (!g.baas) {   // 💪 HP past bij hoe lang het gevecht duurt (en hoeveel tijd er nog over is als je later instapt)
            const max = Math.max(30, Math.round((s.b - s.a) * 4.2 * Math.max(0.3, (s.b - t) / (s.b - s.a))));
            g.baas = { max, hp: max, fase: 1, faseTijd: t, schildOpen: true, verdoofd: 0, aanval: null, volgende: 0, raak: -9, verslagen: 0 };
        }
        const b = g.baas, ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
        const B = Math.min(540, w * 0.88), X = (w - B) / 2, Y = h * 0.1, bx = X + 24, bb = B - 48, by = Y + 44;
        const tekst = (txt, x, y, grootte, k) => { ctx.save(); ctx.font = `800 ${grootte}px Orbitron, system-ui, sans-serif`; ctx.fillStyle = k || '#fff'; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 4; ctx.fillText(txt, x, y); ctx.restore(); };
        b.schildOpen = b.fase !== 2 || Math.sin((t - b.faseTijd) * 2.2) > 0;
        if (b.fase === 3 && !b.verslagen) {
            if (!b.aanval && t >= b.volgende) b.aanval = { kant: Math.random() < 0.5 ? 'links' : 'rechts', tot: t + 1.2 };
            if (b.aanval && t > b.aanval.tot) { b.verdoofd = t + 1; b.aanval = null; b.volgende = t + 0.8; g.flits = ['#ef4444', t]; this.boom(0.5); }
        }
        // 🟥 de grote HP-balk (wit flitsje als je raakt)
        ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(X, by - 4, B, 30);   // (over de gewone balk-tekst heen)
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(bx, by, bb, 22);
        const kleur = b.fase === 1 ? '#ef4444' : b.fase === 2 ? '#38bdf8' : '#f97316';
        ctx.fillStyle = t - b.raak < 0.06 ? '#fff' : kleur; ctx.fillRect(bx, by, bb * b.hp / b.max, 22);
        ctx.fillStyle = '#fde047'; [0.5, 0.25].forEach(p => ctx.fillRect(bx + bb * p - 1, by - 3, 2, 28));
        tekst(`${Math.ceil(b.hp)} / ${b.max} HP`, w / 2, by + 16, 12, '#fff');
        const fy = by + 46;
        ctx.fillStyle = 'rgba(2,6,23,.85)'; ctx.fillRect(X + 2, fy - 18, B - 4, 34);
        if (b.verslagen) tekst('🏆 BOSS DEFEATED! +40 BONUS', w / 2, fy, 16, '#4ade80');
        else if (t < b.verdoofd) tekst('💫 STUNNED! WAIT...', w / 2, fy, 15, '#fca5a5');
        else if (b.fase === 1) tekst('PHASE 1 • TAP / SPACE: HIT HIM!', w / 2, fy, 14, '#fde047');
        else if (b.fase === 2) tekst(b.schildOpen ? 'PHASE 2 • 🛡️ SHIELD OPEN: HIT NOW!' : 'PHASE 2 • 🛡️ SHIELD UP... WAIT!', w / 2, fy, 14, b.schildOpen ? '#4ade80' : '#7dd3fc');
        else if (b.aanval) tekst(b.aanval.kant === 'links' ? 'PHASE 3 RAGE • ☄️ FROM THE LEFT → PRESS →' : 'PHASE 3 RAGE • PRESS ← ← FROM THE RIGHT ☄️', w / 2, fy, 13, '#fca5a5');
        else tekst('PHASE 3 • 🔥 RAGE MODE: HIT HARD!', w / 2, fy, 14, '#fb923c');
        if (b.fase === 2 && !b.schildOpen) { ctx.save(); ctx.strokeStyle = 'rgba(56,189,248,.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(w / 2, h * 0.27, Math.min(w, h) * 0.26, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        if (t - b.faseTijd < 1.5 && b.fase > 1) tekst(b.fase === 2 ? '⚠️ PHASE 2: HE GOT A SHIELD!' : '🔥 PHASE 3: RAGE MODE!', w / 2, h * 0.5, 30, '#facc15');
    };
}

// =====================================================================
// 🎬 THEATER: een show gemist? Kijk hem later terug (zonder beloning, en je stem telt alleen voor jezelf).
//   Een show komt in het theater zodra hij live is geweest. Devs kunnen alles al kijken.
// =====================================================================
function liveTheaterDev() {
    try { return !!((typeof opslag !== 'undefined' && opslag.dev) || (typeof game !== 'undefined' && game.progress && game.progress.data.devAccount)); } catch (e) { return false; }
}
/** het seizoen ("2026-12") waarin een aflevering de finale is */
const liveSeizoenVan = epId => Object.keys(LIVE_SEASONS).find(k => LIVE_SEASONS[k].episode === epId);
/** is de show al live geweest? (de finale + 4 minuten) */
function liveAlGeweest(epId) { const sid = liveSeizoenVan(epId); return !!sid && Date.now() > mmSeizoenFinale(sid).getTime() + 4 * 60000; }
let theaterShow = null;
function liveTheaterOpen() {
    document.getElementById('liveTheater')?.remove();
    if (typeof mmUit === 'function' && mmUit('theater')) return;   // (🔀 uitgezet in de Dev Hub)
    const dev = liveTheaterDev(), box = document.createElement('div'); box.id = 'liveTheater';
    box.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(2,6,23,.92);overflow:auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#fff';
    const rijen = LIVE_EPISODE_ORDER.map(id => {
        const ep = LIVE_EPISODES[id], sid = liveSeizoenVan(id), s = LIVE_SEASONS[sid] || {}, open = dev || liveAlGeweest(id);
        const datum = sid ? mmDatumTekst(mmSeizoenFinale(sid)) : '';
        return `<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;margin:6px 0;border-radius:12px;background:${open ? 'rgba(124,58,237,.35)' : 'rgba(255,255,255,.06)'};border:1px solid ${open ? '#a855f7' : '#334155'}">
            <div style="font-size:30px">${ep.icon}</div>
            <div style="flex:1;min-width:0"><div style="font-weight:900;letter-spacing:1px">EP ${ep.nr}: ${ep.name}</div>
            <div style="font-size:12px;color:#c4b5fd">Chapter ${s.chapter || '?'} • Season ${s.season || '?'} • ${open && !liveAlGeweest(id) ? '🛠️ dev preview' : (liveAlGeweest(id) ? 'aired' : 'airs')} ${datum}</div></div>
            ${open ? `<button data-ep="${id}" style="padding:8px 14px;border-radius:10px;border:0;background:#facc15;color:#1c1917;font-weight:900;cursor:pointer">▶ WATCH</button>` : '<div style="color:#64748b;font-weight:700">🔒</div>'}</div>`;
    }).join('');
    box.innerHTML = `<div style="max-width:640px;margin:0 auto">
        <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-family:Orbitron,sans-serif;letter-spacing:3px;color:#facc15">🎬 THEATER</h2>
        <button id="theaterDicht" style="padding:6px 12px;border-radius:10px;border:1px solid #64748b;background:#0f172a;color:#fff;cursor:pointer">✕ CLOSE</button></div>
        <p style="color:#cbd5e1;font-size:14px">Missed a live show? Watch it again here! (Replays give no rewards, and your vote only counts for you.)</p>${rijen}</div>`;
    document.body.appendChild(box);
    box.querySelector('#theaterDicht').onclick = () => box.remove();
    box.querySelectorAll('[data-ep]').forEach(b => { b.onclick = () => { box.remove(); liveTerugkijken(b.dataset.ep); }; });
}
function liveTerugkijken(id) {
    if (typeof huidigeShow !== 'undefined' && huidigeShow && huidigeShow.running) return;   // (er is een echte show bezig)
    if (typeof game !== 'undefined' && game.show && game.show.running) return;
    if (theaterShow) theaterShow.stop();
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* */ }
    theaterShow = new LiveShow(id, { side: typeof game !== 'undefined' && game.progress ? 'kd' : 'ra', hooks: {} });
    theaterShow.terugkijken = true;
    theaterShow.start(0);
    const stop = document.createElement('button'); stop.textContent = '⏹ STOP REPLAY';
    stop.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:100001;padding:10px 16px;border-radius:12px;border:2px solid #facc15;background:#1c1917;color:#facc15;font-weight:900;cursor:pointer;pointer-events:auto';
    stop.onclick = () => { if (theaterShow) theaterShow.stop(); };
    document.body.appendChild(stop);
    const oudStop = theaterShow.stop.bind(theaterShow);
    theaterShow.stop = function () { stop.remove(); theaterShow = null; return oudStop.apply(null, arguments); };
}
// 🎬 de knop komt onder elk "season"-blokje (in beide games)
{
    const oudHtml = liveSeasonHtml;
    liveSeasonHtml = function (id) {
        const h = oudHtml(id); if (!h) return h;
        return h + `<div style="text-align:center;margin:4px 0 8px"><button class="mmTheaterKnop" onclick="liveTheaterOpen()" style="padding:8px 16px;border-radius:12px;border:2px solid #facc15;background:rgba(28,25,23,.9);color:#facc15;font-weight:900;letter-spacing:1px;cursor:pointer">🎬 THEATER: WATCH OLD LIVE SHOWS</button></div>`;
    };
}

window.MMShowMotor = { LiveShow, LIVE_EPISODES, LIVE_EPISODE_ORDER };
})();
