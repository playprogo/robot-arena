// 🟢 M&M ONLINE-TELLER + 🧪 BOB TEST-ALLES (gedeeld door alle M&M-games, staat helemaal bovenaan in <head>)
// • Elke minuut zegt de game tegen Firebase: "dit apparaat speelt nu". Alleen een WILLEKEURIG nummer en de tijd,
//   nooit een naam. Zo kan de Dev Hub zien hoeveel spelers er online zijn, en de website hoeveel er vandaag speelden.
// • Met ?bobtest=1 (de test-alles-knop in de Dev Hub) stuurt de game geen seintje, maar vertelt hij
//   na het opstarten of er fouten waren.
(() => {
    const me = document.currentScript, GAME = (me && me.dataset.game) || '';
    if (!/^(ra|kd|sn|ag|bl|mc)$/.test(GAME)) return;
    const fouten = [];
    addEventListener('error', e => { if (fouten.length < 5 && e.message && !/Script error/i.test(e.message)) fouten.push(`${String(e.message).slice(0, 120)} @ ${String(e.filename || '').split('/').pop().split('?')[0]}:${e.lineno || 0}`); });

    // 🧪 test-alles: alleen als de Dev Hub ons in een onzichtbaar venstertje opent
    if (/[?&]bobtest=1/.test(location.search) && window.parent !== window) {
        addEventListener('load', () => setTimeout(() => {
            try { parent.postMessage({ mmTest: GAME, ok: !fouten.length && window.__hoofdKlaar !== false, fouten: fouten.slice(0, 5) }, '*'); } catch (e) { /* */ }
        }, 4000));
        return;
    }

    // 🟢 online-seintje (elke minuut, alleen als het tabblad zichtbaar is)
    const DB = 'https://kingdom-devense-default-rtdb.europe-west1.firebasedatabase.app';
    let id = '';
    try { id = localStorage.getItem('mm_online_id') || ''; } catch (e) { /* */ }
    if (!/^[a-z0-9]{12}$/.test(id)) { id = Array.from({ length: 12 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join(''); try { localStorage.setItem('mm_online_id', id); } catch (e) { /* */ } }
    let laatste = 0;
    function tik() {
        if (document.hidden || Date.now() - laatste < 50000) return;
        laatste = Date.now();
        fetch(`${DB}/online/${GAME}/${id}.json`, { method: 'PUT', body: '{".sv":"timestamp"}' }).catch(() => {});
    }
    setTimeout(tik, 5000);
    setInterval(tik, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tik(); });
})();
