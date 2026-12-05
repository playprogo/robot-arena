'use strict';
// =====================================================================
// 📖 STORY MODE PER SEIZOEN: elk seizoen krijgt 2 eigen story-missies die het verhaal van dat seizoen vertellen.
// Ze werken precies als de gewone hoofdstukken (dezelfde stappen, gesprekken en arena's): het zijn gewoon DATA.
// Je vindt ze in Story Mode onder "🎬 THIS SEASON'S STORY". Missie 2 gaat open als je missie 1 hebt gehaald.
// =====================================================================
PRATERS.rift = { icoon: '🎯', naam: 'RIFT HUNTER', kleur: '#22d3ee' };
PRATERS.glitch = { icoon: '👾', naam: 'THE GLITCH', kleur: '#22c55e' };

const SEIZOEN_MISSIES = {
    '2026-12': [
        { titel: 'CRACKS IN THE SKY', arena: 'neon', soorten: ['scout', 'rusher'], max: 4,
          stappen: [{ type: 'kills', aantal: 10, tekst: 'Destroy the purple rift robots' }, { type: 'generatoren', aantal: 3, tekst: 'Destroy the 3 rift anchors' }],
          voor: [['bob', 'Friend! There are CRACKS in the sky. And robots are falling out of them!'], ['rift', 'Stand back. I have been hunting these rifts for years.'], ['jij', 'Who are YOU?'], ['rift', 'They call me the Rift Hunter. Help me close this one.']],
          tijdens: { 1: [['rift', 'Good. Now break the anchors that keep the rift open!']] },
          na: [['rift', 'You are good at this. Better than me, maybe.'], ['evil', '...so you found my little cracks. Cute. 😈']] },
        { titel: 'THE RIFT HUNTER\'S SECRET', arena: 'ruimte', soorten: ['drone', 'schutter', 'rusher'], max: 5,
          stappen: [{ type: 'kernen', aantal: 4, tekst: 'Collect the rift shards (jump high!)' }, { type: 'baas', baas: 'overlord', tekst: 'Defeat the RIFT GUARDIAN' }],
          voor: [['rift', 'The shards from the rifts... they glow with Evil Bob\'s energy.'], ['bob', 'So he IS back. I knew it!'], ['rift', 'Collect the shards. They lead to whoever guards this place.']],
          tijdens: { 1: [['rift', 'Here it comes. The guardian of the rift!']] },
          na: [['rift', 'All the cracks point to one place. On January 2nd, the big one opens.'], ['bob', 'Then we\'ll be ready. Together! 💚']] }
    ],
    '2027-01': [
        { titel: 'THE BIG FREEZE', arena: 'ijs', soorten: ['scout', 'schutter', 'tank'], max: 4,
          stappen: [{ type: 'toren', tijd: 60, hp: 100, tekst: 'Protect the heat tower from the frozen robots' }],
          voor: [['bob', 'Brrr! Everything is frozen! My antenna is an icicle!'], ['rift', 'This heat tower keeps the Arena from freezing solid. Protect it!']],
          tijdens: {},
          na: [['bob', 'The tower is safe! It\'s a little warmer already.'], ['evil', 'Warm? Not for long! My crystal is almost ready! ❄️']] },
        { titel: 'INTO THE CRYSTAL', arena: 'ijs', soorten: ['drone', 'tank', 'rusher'], max: 5,
          stappen: [{ type: 'poort', tekst: 'Break the ice gate' }, { type: 'baas', baas: 'draak', tekst: 'Defeat the FROST DRAGON' }],
          voor: [['rift', 'The giant crystal... I can see something INSIDE it.'], ['jij', 'Is that... Evil Bob?!'], ['bob', 'Break the ice gate. We need to get closer!']],
          tijdens: { 1: [['bob', 'A FROST DRAGON! Of course there\'s a dragon...']] },
          na: [['rift', 'He is using the ice to grow stronger. The core must be destroyed.'], ['bob', 'Then that\'s what we\'ll do, at the end of the season! 🎬']] }
    ],
    '2027-02': [
        { titel: 'SIGNAL FROM SPACE', arena: 'ruimte', soorten: ['drone', 'scout'], max: 5,
          stappen: [{ type: 'doelen', aantal: 5, tekst: 'Shoot the 5 alien antennas', vijanden: false }, { type: 'kills', aantal: 12, tekst: 'Destroy the alien drones' }],
          voor: [['bob', 'Beep... boop... do you hear that? A signal from SPACE!'], ['rift', 'Those antennas are sending messages. Shoot them!']],
          tijdens: { 1: [['bob', 'Uh oh. They noticed. Drones incoming!']] },
          na: [['rift', 'The message said one word: BEAM.'], ['evil', 'SURPRISE! Wait until you see my ship! 🛸']] },
        { titel: 'ABDUCTED!', arena: 'admin', soorten: ['drone', 'schutter', 'tank'], max: 5,
          stappen: [{ type: 'kernen', aantal: 5, tekst: 'Find the stolen power cores' }, { type: 'baas', baas: 'spin', tekst: 'Defeat the ALIEN SPIDER' }],
          voor: [['jij', 'Where are we?! Everything is green!'], ['bob', 'We got beamed up into a mini ship! Find the power cores to escape!']],
          tijdens: { 1: [['rift', 'Something with LOTS of legs guards the exit!']] },
          na: [['bob', 'We\'re out! But the BIG Mothership is still coming...'], ['rift', 'At the end of the season, we hack it. All of us. 🎬']] }
    ],
    '2027-03': [
        { titel: 'EVERYONE TOGETHER', arena: 'kasteel', soorten: ['rusher', 'schutter', 'tank', 'drone'], max: 6,
          stappen: [{ type: 'kills', aantal: 15, tekst: 'Defend the castle from Evil Bob\'s army' }, { type: 'toren', tijd: 45, hp: 120, tekst: 'Protect the friendship beacon' }],
          voor: [['bob', 'This is it, friend. Evil Bob is gathering EVERYTHING.'], ['rift', 'The Rift, the Core and the Ship. All at once.'], ['nova', 'Then we fight all at once too. I\'m in!']],
          tijdens: { 1: [['bob', 'The beacon calls every friend from both worlds. Keep it safe!']] },
          na: [['nova', 'They\'re coming! Blobs, knights, robots... everybody!'], ['evil', 'More of you? GOOD. More to defeat! 👑']] },
        { titel: 'EVIL BOB\'S THRONE', arena: 'lava', soorten: ['tank', 'rusher', 'drone'], max: 6,
          stappen: [{ type: 'generatoren', aantal: 4, tekst: 'Break the 4 power pillars of the throne' }, { type: 'baas', baas: 'evilbob', tekst: 'Fight EVIL BOB (round 1)' }],
          voor: [['evil', 'Welcome to my throne room, little robot.'], ['jij', 'This ends now, Evil Bob!'], ['evil', 'HAHA! This is only my warm-up form!']],
          tijdens: { 1: [['evil', 'You broke my pillars?! FINE. Fight me yourself!']] },
          na: [['evil', 'Argh! You think you won? My FINAL FORM awaits... 😈'], ['bob', 'The Final Battle. End of the season. We\'ll be there. 🎬']] }
    ],
    '2027-04': [
        { titel: 'WELCOME TO NEO KINGDOM', arena: 'neo', soorten: ['scout', 'schutter'], max: 4,
          stappen: [{ type: 'springpad', tekst: 'Explore: jump on a jump pad', vijanden: false }, { type: 'kills', aantal: 10, tekst: 'Defend Neo Kingdom' }],
          voor: [['bob', 'Look! The Final Battle merged both worlds. A castle... with NEON!'], ['rift', 'Neo Kingdom. Robots and blobs, living together.'], ['jij', 'So everything is fine now?'], ['bob', 'Sure! What could possibly go wr—']],
          tijdens: { 1: [['rift', '...wrong. Robots with green eyes. Defend the town!']] },
          na: [['bob', 'Their eyes were GREEN. That\'s not normal.'], ['glitch', 'h-h-hello... w-world... 👾']] },
        { titel: 'GREEN EYES', arena: 'neo', soorten: ['rusher', 'drone', 'tank'], max: 5,
          stappen: [{ type: 'toren', tijd: 60, hp: 100, tekst: 'Protect the Neo Kingdom tower (build mini towers with K!)' }, { type: 'baas', baas: 'overlord', tekst: 'Defeat the GLITCHED OVERLORD' }],
          voor: [['rift', 'Something is rewriting the robots. Like a virus.'], ['bob', 'Pieces of Evil Bob\'s code... they woke up.']],
          tijdens: { 1: [['glitch', 'Y-you cannot stop the update...']] },
          na: [['glitch', 'I AM WHAT IS LEFT OF EVIL BOB. I AM... THE GLITCH.'], ['bob', 'Not on our watch. End of the season, Glitch! 🎬']] }
    ],
    '2027-05': [
        { titel: 'GLITCH CITY', arena: 'glitch', soorten: ['scout', 'drone', 'rusher'], max: 5,
          stappen: [{ type: 'kernen', aantal: 5, tekst: 'Collect the 5 debug chips' }, { type: 'kills', aantal: 12, tekst: 'Clean up the glitched robots' }],
          voor: [['jij', 'Why is everything flickering?!'], ['rift', 'The Glitch turned this part of Neo Kingdom into its own city.'], ['bob', 'Debug chips can fix it. Find them!']],
          tijdens: { 1: [['glitch', 'STOP FIXING MY CITY!']] },
          na: [['bob', 'Part of the city is stable again!'], ['glitch', 'Then I will crash ALL of it. 💥']] },
        { titel: 'MEMORY FULL', arena: 'glitch', soorten: ['tank', 'drone', 'schutter'], max: 6,
          stappen: [{ type: 'poort', tekst: 'Break the firewall gate' }, { type: 'baas', baas: 'draak', tekst: 'Defeat the PIXEL DRAGON' }],
          voor: [['rift', 'The city\'s memory is almost full. When it\'s full, it crashes.'], ['bob', 'Break the firewall, and reach the core!']],
          tijdens: { 1: [['bob', 'A dragon... made of PIXELS?!']] },
          na: [['glitch', 'You are too late. SYSTEM CRASH in 3... 2...'], ['bob', 'Then we press RESTART. Together! 🎬']] }
    ],
    '2027-06': [
        { titel: 'OCEAN OF CODE', arena: 'oceaan', soorten: ['scout', 'drone'], max: 5,
          stappen: [{ type: 'springpad', tekst: 'Jump from island to island', vijanden: false }, { type: 'kills', aantal: 12, tekst: 'Fight the robots from the sea' }],
          voor: [['bob', 'The Glitch jumped into the SEA. Now the whole ocean is code!'], ['rift', 'Stay on the islands. The water bites.']],
          tijdens: { 1: [['bob', 'Robots are climbing out of the water!']] },
          na: [['rift', 'Something is growing under the waves...'], ['glitch', 'Surf\'s up, little robots. 🌊']] },
        { titel: 'THE DEEP', arena: 'water', soorten: ['drone', 'tank', 'rusher'], max: 6,
          stappen: [{ type: 'kernen', aantal: 5, tekst: 'Collect the glowing pearls of code' }, { type: 'baas', baas: 'spin', tekst: 'Defeat the DEEP SEA CRAB' }],
          voor: [['jij', 'We\'re UNDER the water?!'], ['bob', 'The pearls hold clean code. With them we can stop the wave!']],
          tijdens: { 1: [['bob', 'That\'s not a spider... it\'s a CRAB! A huge one!']] },
          na: [['rift', 'The Glitch is building one giant wave. At the end of the season.'], ['bob', 'Then we\'ll be on our boards! 🏄🎬']] }
    ],
    '2027-07': [
        { titel: 'CHOOSE YOUR SIDE', arena: 'kasteel', soorten: ['rusher', 'schutter', 'drone'], max: 5,
          stappen: [{ type: 'kills', aantal: 15, tekst: 'Prove yourself in battle' }],
          voor: [['bob', 'There\'s only one way left: a REBOOT of both worlds.'], ['glitch', 'Or... join ME, and become part of the new system!'], ['rift', 'Everyone has to choose. Team Bob or Team Glitch.']],
          tijdens: {},
          na: [['bob', 'Whatever you choose, friend... I\'m proud of you.'], ['glitch', 'The reboot is coming. Choose wisely. 👾']] },
        { titel: 'THE LAST UPDATE', arena: 'neo', soorten: ['tank', 'drone', 'rusher', 'schutter'], max: 6,
          stappen: [{ type: 'generatoren', aantal: 4, tekst: 'Charge the 4 reboot generators' }, { type: 'baas', baas: 'evilbob', tekst: 'Defeat THE GLITCH (in Evil Bob\'s old body!)' }],
          voor: [['glitch', 'I took Evil Bob\'s old body. Familiar, isn\'t it?'], ['jij', 'Not again!'], ['bob', 'Charge the generators. Then we finish this... at THE REBOOT!']],
          tijdens: { 1: [['glitch', 'You charged them?! Then FIGHT ME!']] },
          na: [['glitch', 'The reboot will happen... but who will be in it? 👾'], ['bob', 'THE REBOOT. End of the season. Let\'s go, friend! 🔄🎬']] }
    ]
};

// 💾 welke seizoensmissies heb je gehaald
opslag.seizoenVerhaal = opslag.seizoenVerhaal && typeof opslag.seizoenVerhaal === 'object' ? opslag.seizoenVerhaal : {};
let seizoenMissieNu = null;   // { id, i, index } terwijl je een seizoensmissie speelt

/** ▶️ een seizoensmissie starten (we zetten hem even achter de gewone hoofdstukken, dan werkt alles hetzelfde) */
function startSeizoenMissie(id, i) {
    if (gestart || seizoenMissieNu) return;
    const m = SEIZOEN_MISSIES[id] && SEIZOEN_MISSIES[id][i];
    if (!m) return;
    if (i > 0 && !opslag.seizoenVerhaal[`${id}-0`]) { toonPopup('🔒 Finish the first season mission first!', '#fde047'); return; }
    const index = HOOFDSTUKKEN.length;
    HOOFDSTUKKEN.push(m);
    seizoenMissieNu = { id, i, index };
    const echtVrij = verhaalVrij;
    verhaalVrij = index;          // (heel even, zodat startHoofdstuk hem toelaat)
    startHoofdstuk(index);
    verhaalVrij = echtVrij;
    const s = typeof LIVE_SEASONS !== 'undefined' ? LIVE_SEASONS[id] : null;
    setTimeout(() => toonBanner(`🎬 ${s ? `C${s.chapter} S${s.season} • ` : ''}MISSION ${i + 1}`, m.titel), 1600);
}
function seizoenMissieOpruimen() {
    if (!seizoenMissieNu) return;
    const idx = HOOFDSTUKKEN.indexOf(SEIZOEN_MISSIES[seizoenMissieNu.id][seizoenMissieNu.i]);
    if (idx >= 0) HOOFDSTUKKEN.splice(idx, 1);
    seizoenMissieNu = null;
}
// opruimen als je klaar bent: niet tijdens het gesprek ervoor (dan is het spel nog niet gestart) en niet tijdens het gesprek erna
let seizoenMissieGespeeld = false;
setInterval(() => {
    if (!seizoenMissieNu) return;
    if (gestart) { seizoenMissieGespeeld = true; return; }
    const praat = !document.getElementById('gesprekVak').classList.contains('verborgen');
    if (seizoenMissieGespeeld && !praat) { seizoenMissieGespeeld = false; seizoenMissieOpruimen(); }
}, 1500);

// 🏆 gehaald! (in plaats van het gewone "hoofdstuk gehaald")
{
    const oud = verhaalGewonnen;
    verhaalGewonnen = function () {
        if (!seizoenMissieNu) return oud();
        const sleutel = `${seizoenMissieNu.id}-${seizoenMissieNu.i}`, eerste = !opslag.seizoenVerhaal[sleutel];
        opslag.seizoenVerhaal[sleutel] = true;
        if (eerste) { opslag.bolts += 300; if (typeof seizoenScherven === 'function') seizoenScherven(5); bewaar(); setTimeout(() => toonPopup('🎬 SEASON MISSION COMPLETE! +300 ⚙️ +5 ⭐', '#fde047'), 1200); }
        setTimeout(() => toonGesprek(H().na, null), 1000);
    };
    const oudTekst = verhaalOverwinningTekst;
    verhaalOverwinningTekst = function () { return seizoenMissieNu ? `🎬 Season mission complete: ${H().titel}!` : oudTekst(); };
}

// (de Story-knoppen roepen de OUDE tekenVerhaal aan, dus we luisteren zelf ook)
document.querySelectorAll('[data-tab="story"]').forEach(k => k.addEventListener('click', () => setTimeout(() => tekenVerhaal(), 0)));
// 🖥️ in Story Mode: de missies van dit seizoen
{
    const oud = tekenVerhaal;
    tekenVerhaal = function () {
        oud();
        let blok = document.getElementById('seizoenMissies');
        if (!blok) { blok = document.createElement('div'); blok.id = 'seizoenMissies'; const k = document.getElementById('verhaalKaartjes'); k.parentNode.insertBefore(blok, k); }
        const id = typeof seizoenNuId === 'function' ? seizoenNuId() : '', lijst = SEIZOEN_MISSIES[id];
        const s = typeof LIVE_SEASONS !== 'undefined' ? LIVE_SEASONS[id] : null;
        if (!lijst || !(typeof vroegeToegang !== 'function' || vroegeToegang() || opslag.dev)) { blok.innerHTML = ''; return; }
        blok.innerHTML = `<div style="font-family:Orbitron;letter-spacing:3px;color:#c084fc;margin:4px 0 6px">🎬 THIS SEASON'S STORY${s ? ` • CHAPTER ${s.chapter} SEASON ${s.season}: ${s.name}` : ''}</div>
            <div class="kaartjes" style="margin-bottom:10px">${lijst.map((m, i) => {
                const klaar = opslag.seizoenVerhaal[`${id}-${i}`], open = i === 0 || opslag.seizoenVerhaal[`${id}-0`];
                return `<div class="kaartje hoofdstuk ${klaar ? 'gehaald' : open ? '' : 'opslot'}" data-seizoenmissie="${i}" style="border-color:#a855f7">
                    <div class="ico">${open ? '🎬' : '🔒'}</div><div><b>MISSION ${i + 1} • ${m.titel}</b><span>${klaar ? '✅ Done (play again)' : open ? '▶ PLAY • reward 300 ⚙️ + 5 ⭐' : '🔒 Finish mission 1 first'}</span></div></div>`;
            }).join('')}</div>`;
        blok.querySelectorAll('[data-seizoenmissie]').forEach(k => k.addEventListener('click', e => { e.stopPropagation(); startSeizoenMissie(id, Number(k.dataset.seizoenmissie)); }));
    };
}
