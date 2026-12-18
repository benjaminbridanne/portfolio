
const CALENDLY_URL = 'https://calendly.com/benjaminbridanne/30min';

document.querySelectorAll('[data-calendly]').forEach(link => {
  link.href = CALENDLY_URL;
  link.target = '_blank';
  link.rel = 'noopener';
});

(function () {
  const root = document.documentElement;
  const btn = document.getElementById('theme-toggle');
  const label = document.getElementById('theme-toggle-label');
  if (!btn || !label) return;
  const initial = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  updateLabel(initial);

  btn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    updateLabel(next);
    try { localStorage.setItem('bb-theme', next); } catch {  }
  });

  function updateLabel(mode) {
    label.textContent = mode === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre';
    btn.setAttribute('aria-label', label.textContent);
  }
})();

(function () {
  const list = document.querySelector('[data-svc-tabs]');
  if (!list) return;
  const tabs = Array.from(list.querySelectorAll('.svc-tab'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('href').slice(1)));
  const wrap = panels[0] && panels[0].parentElement;
  const head = document.getElementById('services');
  if (!wrap || panels.some(p => !p)) return;

  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);

    tab.addEventListener('click', event => {
      event.preventDefault();
      select(i, true);
    });

    tab.addEventListener('keydown', event => {
      let next = null;
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === ' ') next = i;
      if (next === null) return;
      event.preventDefault();
      select(next, true);
      tabs[next].focus();
    });
  });
  wrap.classList.add('is-tabs');

  function select(index, updateHash) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      panels[i].classList.toggle('is-active', active);
      panels[i].inert = !active;
    });
    if (updateHash) history.replaceState(null, '', '#' + panels[index].id);
  }

  function fromHash() {
    const index = panels.findIndex(p => '#' + p.id === location.hash);
    if (index < 0) return false;
    select(index, false);
    if (head) head.scrollIntoView({ block: 'start' });
    return true;
  }

  if (!fromHash()) select(0, false);
  else window.addEventListener('load', fromHash, { once: true });
  window.addEventListener('hashchange', fromHash);
})();
