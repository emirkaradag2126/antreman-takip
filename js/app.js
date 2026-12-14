import { KEY, load, save } from './store.js';
import { download } from './ui/util.js';
import * as today from './ui/today.js';
import * as workout from './ui/workout.js';
import * as progress from './ui/progress.js';
import * as weight from './ui/weight.js';
import * as settings from './ui/settings.js';

const screens = { today, workout, progress, weight, settings };
const root = document.getElementById('app');
const banner = document.getElementById('banner');
const nav = document.getElementById('nav');

const loaded = load(localStorage);
let current = { name: 'today', params: {} };

const ctx = {
  state: loaded.state,
  corrupt: loaded.corrupt,
  commit() {
    if (ctx.corrupt) return;
    try { save(localStorage, ctx.state); banner.hidden = true; }
    catch { showBanner('Kayıt başarısız: telefonun depolama alanı dolu olabilir. Ayarlar’dan yedek al.'); }
  },
  replaceState(state) { ctx.state = state; ctx.corrupt = false; banner.hidden = true; ctx.commit(); },
  go(name, params = {}) { current = { name, params }; ctx.render(); window.scrollTo(0, 0); },
  render() {
    root.onclick = root.onchange = root.oninput = null;
    screens[current.name].render(root, ctx, current.params);
    for (const b of nav.children) b.classList.toggle('on', b.dataset.screen === (current.name === 'workout' ? 'today' : current.name));
  },
};

function showBanner(text) { banner.textContent = text; banner.hidden = false; }

if (loaded.corrupt) {
  showBanner('Kayıtlı veri okunamadı. Üzerine yazılmıyor, yeni girişler kaydedilmeyecek. ');
  const button = document.createElement('button');
  button.textContent = 'Ham veriyi indir';
  button.onclick = () => download('antrenman-bozuk-veri.json', localStorage.getItem(KEY));
  banner.append(button);
}

nav.onclick = e => { const b = e.target.closest('button'); if (b && screens[b.dataset.screen]) ctx.go(b.dataset.screen); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && current.name === 'today') ctx.render(); });
ctx.render();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
// Tarayıcıdan, yer açmak için kayıtları silmemesini iste.
navigator.storage?.persist?.();
