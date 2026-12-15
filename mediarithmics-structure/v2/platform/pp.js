/* Product pages: the homepage menu and header behaviour only (copied from v2.js). */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu: sub-menus open on click, close on Escape or outside click */
  const nav = document.getElementById('navigation');
  const toggle = document.querySelector('.menu-toggle');
  const subs = [...document.querySelectorAll('.has-sub > button')];
  const closeSubs = (except) => subs.forEach((b) => { if (b !== except) b.setAttribute('aria-expanded', 'false'); });
  subs.forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    closeSubs(b);
    b.setAttribute('aria-expanded', String(!open));
  }));
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-sub')) closeSubs(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = subs.find((b) => b.getAttribute('aria-expanded') === 'true');
    closeSubs();
    if (open) open.focus();
  });
  /* Desktop: open on hover too, with a short grace delay so the pointer can reach the panel */
  const wide = matchMedia('(min-width:1121px) and (hover:hover)');
  let hoverTimer, hoverAt = 0;
  document.querySelectorAll('.has-sub').forEach((li) => {
    const b = li.querySelector(':scope > button');
    li.addEventListener('mouseenter', () => {
      if (!wide.matches) return;
      clearTimeout(hoverTimer);
      const anyOpen = subs.some((x) => x.getAttribute('aria-expanded') === 'true');
      hoverTimer = setTimeout(() => { closeSubs(b); b.setAttribute('aria-expanded', 'true'); hoverAt = Date.now(); }, anyOpen ? 0 : 90);
    });
    li.addEventListener('mouseleave', () => {
      if (!wide.matches) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => b.setAttribute('aria-expanded', 'false'), 220);
    });
    /* Close when keyboard focus leaves the item */
    li.addEventListener('focusout', (e) => { if (wide.matches && !li.contains(e.relatedTarget)) b.setAttribute('aria-expanded', 'false'); });
  });
  /* A click right after a hover-open keeps the panel open instead of closing it */
  subs.forEach((b) => b.addEventListener('click', (e) => {
    if (wide.matches && Date.now() - hoverAt < 450) { e.stopImmediatePropagation(); b.setAttribute('aria-expanded', 'true'); }
  }, true));

  /* Phone and tablet: full-height panel, page locked behind it */
  const label = toggle.querySelector('.menu-label');
  const setMenu = (open) => {
    if (open) document.documentElement.style.setProperty('--header-h', document.querySelector('.header').offsetHeight + 'px');
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (label) label.textContent = open ? 'Close' : 'Menu';
    if (!open) closeSubs();
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); } });
  matchMedia('(min-width:1121px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Header: hairline once the page has moved */
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  /* Product video: Sam's scenes play one after another, 5 s each. Pause button, chapter buttons, no autoplay with reduced motion. */
  document.querySelectorAll('[data-player]').forEach((pl) => {
    const slides = [...pl.querySelectorAll('[data-slide]')];
    const chaps = [...pl.querySelectorAll('[data-chapter]')];
    const btn = pl.querySelector('[data-pause]');
    const DUR = 6500;
    /* Inside each scene, the parts build up one after another, like a screen recording */
    const SEL = '.slide-title, .scene-art > *, .scene-art li, .scene-art .rule, .scene-art .rule-op, .chips-dark span, .sum span, .tree > b, .room > b, .flowmap > b, .cross .lock, .meter i, .people i.seen, .people i.caused';
    const parts = slides.map((sl) => [...sl.querySelectorAll(SEL)]);
    if (!calm) parts.forEach((list) => list.forEach((el, k) => {
      el.classList.add(el.matches('.meter i') ? 'anim-w' : el.matches('.people i') ? 'anim-c' : 'anim');
      el.style.setProperty('--d', k);
    }));
    const play = (i) => {
      if (calm) return;
      const sl = slides[i];
      sl.style.setProperty('--step', Math.min(300, 3800 / parts[i].length) + 'ms');
      sl.classList.remove('play'); void sl.offsetWidth; sl.classList.add('play');
    };
    let cur = 0, t0 = performance.now(), paused = calm, held = 0, raf;
    const show = (i) => {
      cur = (i + slides.length) % slides.length; t0 = performance.now(); held = 0;
      slides.forEach((s, k) => { s.classList.toggle('is-on', k === cur); s.setAttribute('aria-hidden', String(k !== cur)); });
      chaps.forEach((c, k) => { c.classList.toggle('is-on', k === cur); c.classList.toggle('is-done', k < cur); c.style.removeProperty('--p'); });
      play(cur);
    };
    const setPaused = (p) => { if (!p && paused) t0 = performance.now() - held; paused = p; pl.classList.toggle('is-paused', p); btn.classList.toggle('is-paused', p); btn.setAttribute('aria-label', p ? 'Play' : 'Pause'); };
    const tick = (now) => {
      if (!paused) {
        held = now - t0;
        if (held >= DUR) show(cur + 1);
        else chaps[cur].style.setProperty('--p', (held / DUR * 100) + '%');
      }
      raf = requestAnimationFrame(tick);
    };
    btn.addEventListener('click', () => setPaused(!paused));
    chaps.forEach((c, k) => c.addEventListener('click', () => { show(k); }));
    setPaused(paused);
    /* Only runs while visible */
    let seen = false;
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!seen) { seen = true; show(cur); } t0 = performance.now() - held; raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }).observe(pl);
  });
})();
