// 🔣 M&M ICONEN: vervangt emoji's door nette iconen (Font Awesome), net als in de Dev Hub.
//   Gebruik:  <script src="mmiconen.js" data-waar="body"></script>          → overal op de pagina (website, Dev Hub)
//             <script src="mmiconen.js" data-waar="gedeeld"></script>       → alleen in de gedeelde M&M-schermen (games)
//   Werkt ook voor alles wat LATER op de pagina komt (een MutationObserver kijkt mee).
//   Emoji's die niet in de lijst staan blijven gewoon staan. Invulvelden, lijstjes (select) en de quiz slaan we over:
//   daar wordt tekst soms door de code vergeleken, en een icoon zou dat kapot maken.
//   👤 PROFIEL-ICOONTJES (je emoji naast je naam) blijven ALTIJD emoji's: dat is jouw gezichtje in de games!
//   Zet om zo'n emoji een <span class="mmProfiel">, of gebruik window.mmProfiel(emoji).
(() => {
    const me = document.currentScript, WAAR = (me && me.dataset.waar) || 'body';
    const GEDEELD = '.mmwKaart, #mmTrofeeVak, #mmNotes, #mmStemvraag, .mmKistOpen, #mmwKnop, #mmTrofeeKnop, #mmKistKnop, #agShopKnop, #duelKnop, .mmwToast, .mmtToast, #mmLiveBericht, #mmLiveEvents';
    const OVERSLAAN = 'script, style, textarea, input, select, option, canvas, svg, code, pre, .mmQuiz, [data-geen-iconen], .mmProfiel, .hAvatar, .profile-icon, .profile-icons, .friend-icon, #profileChip, #friendsTabProfile, .icoonKeuze, #mmIconen';
    // 📖 welk emoji wordt welk icoon
    const ICOON = {
        '🏠': 'house', '🎁': 'gift', '📡': 'tower-broadcast', '🛍️': 'bag-shopping', '🛍': 'bag-shopping', '📝': 'file-pen', '📰': 'newspaper', '🏆': 'trophy', '📈': 'chart-line',
        '🗓️': 'calendar-days', '🗓': 'calendar-days', '📅': 'calendar', '✅': 'circle-check', '🗳️': 'check-to-slot', '🗳': 'check-to-slot', '🛠️': 'screwdriver-wrench', '🛠': 'screwdriver-wrench',
        '⚡': 'bolt', '🖌️': 'paintbrush', '🖌': 'paintbrush', '📊': 'chart-column', '💡': 'lightbulb', '🎨': 'palette', '🎬': 'clapperboard', '♻️': 'recycle', '🗒️': 'note-sticky',
        '🚪': 'right-from-bracket', '🐞': 'bug', '🐛': 'bug', '🔥': 'fire', '🌍': 'earth-europe', '🌎': 'earth-americas', '💾': 'floppy-disk', '🤖': 'robot', '🌐': 'globe', '📖': 'book-open',
        '☣': 'biohazard', '☣️': 'biohazard', '🗺️': 'map', '🗺': 'map', '🎮': 'gamepad', '🕹️': 'gamepad', '📍': 'location-dot', '🔒': 'lock', '🔓': 'lock-open', '👋': 'hand',
        '☀️': 'sun', '🌤️': 'cloud-sun', '🌆': 'moon', '🌙': 'moon', '🎟️': 'ticket', '🎟': 'ticket', '🔨': 'hammer', '📢': 'bullhorn', '🏰': 'chess-rook', '👻': 'ghost',
        '🧱': 'cubes', '🏙️': 'city', '🏙': 'city', '🧠': 'brain', '🛂': 'passport', '💬': 'comment', '🔧': 'wrench', '💖': 'heart', '⭐': 'star', '🌟': 'star', '💎': 'gem',
        '🗑️': 'trash', '🎯': 'bullseye', '❄️': 'snowflake', '👑': 'crown', '📟': 'terminal', '✏️': 'pencil', '👁️': 'eye', '💙': 'heart', '💚': 'heart', '🔄': 'rotate', '🌀': 'hurricane',
        '🌊': 'water', '⏳': 'hourglass-half', '⏱️': 'stopwatch', '🎭': 'masks-theater', '🖥️': 'server', '🚀': 'rocket', '🔑': 'key', '🎵': 'music', '📦': 'box', '📬': 'envelope',
        '📨': 'envelope', '🔔': 'bell', '👥': 'users', '👤': 'user', '🔍': 'magnifying-glass', '📱': 'mobile-screen', '💻': 'laptop', '⚙️': 'gear', '🔫': 'gun', '🐾': 'paw',
        '💰': 'coins', '🪙': 'coins', '❤️': 'heart', '📸': 'camera', '🎥': 'video', '🧩': 'puzzle-piece', '🛡️': 'shield-halved', '⚔️': 'khanda', '🏁': 'flag-checkered',
        '📋': 'clipboard-list', '🔗': 'link', '📈️': 'chart-line', '🟢': 'circle', '🔴': 'circle', '❌': 'circle-xmark', '⚠️': 'triangle-exclamation', '🔊': 'volume-high', '🔇': 'volume-xmark'
    };
    const KLEUR = { '🟢': '#22c55e', '🔴': '#ef4444', '❌': '#f87171', '⚠️': '#facc15', '✅': '#4ade80', '❤️': '#f472b6', '💖': '#f472b6', '💙': '#60a5fa', '💚': '#4ade80', '⭐': '#facc15', '🌟': '#facc15' };
    const EMOJI = /\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*/gu;
    // 🔤 Font Awesome laden (als de pagina het nog niet heeft)
    if (![...document.querySelectorAll('link')].some(l => /font-awesome/.test(l.href))) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'; document.head.appendChild(l);
    }
    const css = document.createElement('style'); css.textContent = '.mmIc { margin: 0 .28em; font-size: .92em; } .mmIc:first-child { margin-left: 0; } .tab.aan .mmIc, button .mmIc[style] { color: inherit !important; }'; document.head.appendChild(css);
    const magHier = el => el && !el.closest(OVERSLAAN) && (WAAR === 'body' || el.closest(GEDEELD));
    function vervang(wortel) {
        const w = wortel && (wortel.nodeType === 3 ? wortel.parentNode : wortel);
        if (!w) return;   // (dit stukje scherm is alweg: niks te vervangen)
        const lijst = [], loper = document.createTreeWalker(w, NodeFilter.SHOW_TEXT);
        for (let n = loper.nextNode(); n; n = loper.nextNode()) { EMOJI.lastIndex = 0; if (EMOJI.test(n.nodeValue) && magHier(n.parentElement)) lijst.push(n); }
        lijst.forEach(n => {
            const tekst = n.nodeValue; let vanaf = 0, iets = false; const stukjes = document.createDocumentFragment();
            tekst.replace(EMOJI, (e, plek) => {
                const naam = ICOON[e] || ICOON[e.replace(/️/g, '')];
                if (!naam) return e;
                iets = true;
                if (plek > vanaf) stukjes.append(tekst.slice(vanaf, plek));
                const i = document.createElement('i'); i.className = `fa-solid fa-${naam} mmIc`; i.setAttribute('aria-hidden', 'true'); i.dataset.emoji = e;
                if (KLEUR[e]) i.style.color = KLEUR[e];
                stukjes.append(i); vanaf = plek + e.length; return e;
            });
            if (!iets) return;
            if (vanaf < tekst.length) stukjes.append(tekst.slice(vanaf));
            n.replaceWith(stukjes);
        });
    }
    /** de tekst van een element MET de originele emoji's (voor code die tekst vergelijkt) */
    window.mmTekst = el => { let t = ''; const loop = n => n.childNodes.forEach(c => { if (c.nodeType === 3) t += c.nodeValue; else if (c.nodeType === 1) { if (c.classList.contains('mmIc') && c.dataset.emoji) t += c.dataset.emoji; else loop(c); } }); if (el) loop(el); return t; };
    window.mmProfiel = e => `<span class="mmProfiel">${e}</span>`;   // 👤 profiel-emoji die emoji moet blijven
    window.mmIconen = vervang;   // (andere bestanden kunnen het ook zelf aanroepen)
    const start = () => {
        vervang(document.body);
        const relevant = n => WAAR === 'body' || (n.nodeType === 3 ? !!(n.parentElement && n.parentElement.closest(GEDEELD)) : !!(n.closest && (n.closest(GEDEELD) || n.querySelector(GEDEELD))));   // (in de games: alleen de gedeelde M&M-schermen, zodat het spel niet trager wordt)
        new MutationObserver(lijst => lijst.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1 && n.nodeType !== 3) return; EMOJI.lastIndex = 0; if (!EMOJI.test(n.nodeType === 3 ? n.nodeValue : n.textContent)) return; if (relevant(n)) vervang(n); }))).observe(document.body, { childList: true, subtree: true });
    };
    if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
