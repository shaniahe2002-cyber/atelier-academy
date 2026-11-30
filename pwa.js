/* Installable app support: service worker, iOS “Add to Home Screen” tip. */
{
  const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
  if (!framed && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
    // when an update installs, reload once so the new version shows right away
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } });
  }
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  let dismissed = false; try { dismissed = localStorage.getItem('atelier2:installtip') === '1'; } catch (e) {}
  if (!framed && ios && !standalone && !dismissed) {
    const d = document.createElement('div'); d.className = 'installtip'; d.setAttribute('role', 'note');
    d.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#8E3B4B" stroke-width="1.8" style="flex:none;margin-top:2px"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/></svg><p><b>Install Atelier Academy:</b> tap the Share button in Safari, then <b>Add to Home Screen</b>. It opens full-screen and works offline.</p><button class="btn small" type="button" style="flex:none">Got it</button>';
    d.querySelector('button').addEventListener('click', () => { d.remove(); try { localStorage.setItem('atelier2:installtip', '1'); } catch (e) {} });
    document.body.appendChild(d);
  }
}
