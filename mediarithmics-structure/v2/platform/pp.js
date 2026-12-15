/* Product pages: the homepage menu and header behaviour only (copied from v2.js). */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Customers: the logo line is doubled and scrolls. Left static with reduced motion (as on the homepage). */
  const marquee = document.querySelector('[data-marquee]');
  if (marquee && !calm) {
    const list = marquee.querySelector('ul');
    [...list.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a').forEach((a) => { a.tabIndex = -1; }); list.appendChild(c); });
    marquee.classList.add('is-live');
  }

  /* Contact form: captcha question from the contact-mediarithmics function, then the message is sent there. */
  const form = document.querySelector('[data-contact]');
  if (form) {
    const API = 'https://ojvlhvsgazatlulliqda.supabase.co/functions/v1/contact-mediarithmics';
    const q = form.querySelector('[data-question]'), err = form.querySelector('.cf-error'), send = form.querySelector('.cf-submit');
    let token = '';
    const ask = async () => {
      q.textContent = 'loading…'; form.answer.value = '';
      try { const r = await fetch(API); const d = await r.json(); if (!d.question) throw 0; q.textContent = d.question; token = d.token; if (err.textContent.startsWith('The quick check didn')) err.hidden = true; }
      catch { q.textContent = 'not available right now'; fail('The quick check didn’t load. Try again, or email ' + MAIL + '.'); }
    };
    const MAIL = '<a href="mailto:contact@mediarithmics.com">contact@mediarithmics.com</a>';
    const fail = (msg, field) => { err.innerHTML = msg; err.hidden = false; if (field) field.focus(); };
    form.querySelector('[data-new-question]').addEventListener('click', ask);
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); err.hidden = true;
      const f = form.elements;
      if (!f.name.value.trim()) return fail('Please enter your name.', f.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) return fail('Please enter a valid email address.', f.email);
      if (!f.message.value.trim()) return fail('Please write a message.', f.message);
      if (!f.answer.value.trim()) return fail('Please answer the quick check.', f.answer);
      send.disabled = true; send.textContent = 'Sending…';
      const body = { token, answer: f.answer.value, website: f.website.value };
      ['name', 'email', 'company', 'phone', 'reason', 'message'].forEach((k) => { body[k] = f[k].value; });
      try {
        const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.ok) { form.hidden = true; const done = document.querySelector('.cf-done'); done.hidden = false; done.focus(); return; }
        if (d.error === 'captcha') { await ask(); fail('Wrong answer to the quick check. Here is a new one.', f.answer); }
        else if (d.error === 'fields') fail('Please check the required fields.');
        else fail('Something went wrong. Try again, or email ' + MAIL + '.');
      } catch { fail('Something went wrong. Try again, or email ' + MAIL + '.'); }
      send.disabled = false; send.textContent = 'Send';
    });
    ask();
  }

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

  /* Connector wall, same as the homepage (copied from v2.js) */
  if (document.querySelector('[data-wall]')) {
  const base = '/mediarithmics-structure/assets/connectors/';
  /* Connectors: a static wall of logos */
  const connectors = [['meta', 'Meta'], ['google', 'Google'], ['braze', 'Braze'], ['the-trade-desk', 'The Trade Desk'], ['freewheel', 'FreeWheel'], ['tiktok', 'TikTok'], ['criteo', 'Criteo'], ['ab-tasty', 'AB Tasty'], ['adform', 'Adform'], ['snapchat', 'Snapchat'], ['microsoft-advertising', 'Microsoft Advertising'], ['brevo', 'Brevo'], ['equativ', 'Equativ'], ['pinterest', 'Pinterest'], ['yahoo', 'Yahoo'], ['kameleoon', 'Kameleoon'], ['teads', 'Teads'], ['linkedin', 'LinkedIn'], ['salesforce', 'Salesforce Marketing Cloud'], ['amazon-ads', 'Amazon Ads'], ['magnite', 'Magnite'], ['emarsys', 'Emarsys'], ['x', 'X'], ['active-agent', 'Active Agent'], ['lotame', 'Lotame'], ['index-exchange', 'Index Exchange'], ['airship', 'Airship'], ['xandr', 'Xandr'], ['batch', 'Batch'], ['adswizz', 'AdsWizz'], ['xtremepush', 'Xtremepush'], ['adot', 'Adot'], ['beeswax', 'Beeswax']];
  const wall = document.querySelector('[data-wall]');
  /* Large tiles for the platforms every visitor looks for; the rest stays small and dense. */
  const known = ['meta', 'google', 'amazon-ads', 'microsoft-advertising', 'the-trade-desk', 'snapchat', 'pinterest', 'x'];
  const big = known.map((file) => connectors.find((c) => c[0] === file));
  const small = connectors.filter((c) => !known.includes(c[0]));
  const tile = ([file, name], cls, size, delay) => `<li class="${cls}" title="${name}" style="--d:${delay}"><img src="${base}${file}.png" width="${size}" height="${size}" alt="${name}" decoding="async"></li>`;
  const smallStart = 420;
  const tiles = [];
  big.forEach((c, j) => {
    tiles.push(tile(c, 'big', 48, j * 70));
    small.slice(j * 3, j * 3 + 3).forEach((s, k) => tiles.push(tile(s, '', 24, smallStart + (j * 3 + k) * 18)));
  });
  small.slice(big.length * 3).forEach((s, k) => tiles.push(tile(s, '', 24, smallStart + (big.length * 3 + k) * 18)));
  wall.innerHTML = tiles.join('');
  /* Empty tiles complete the last row and add two more, which the mask fades out. */
  const cols = getComputedStyle(wall).gridTemplateColumns.split(' ').length;
  const slots = big.length * 4 + small.length;
  const extra = (cols - (slots % cols)) % cols + cols * 2;
  const moreStart = smallStart + small.length * 18;
  wall.insertAdjacentHTML('beforeend', Array.from({ length: extra }, (_, m) => `<li class="more" aria-hidden="true" style="--d:${moreStart + m * 8}"></li>`).join(''));
  /* Flow, once, after the cascade: a line leaves "Your audience" for each large tile, a dot rides it, the tile lights up on arrival.
     Lines only travel in the gaps between tiles, never over a logo: the route is searched on the grid of gutters, where a large tile blocks the gutters it spans.
     Geometry is read when it starts, so it follows the layout: from the side on desktop, from above when the wall sits under the text. */
  const flow = () => {
    const source = document.querySelector('[data-flow-source]');
    const frame = wall.closest('.split');
    const targets = [...wall.querySelectorAll('li.big')];
    const unit = wall.querySelector('li:not(.big)');
    if (!source || !frame || !targets.length || !unit) return;
    const ns = 'http://www.w3.org/2000/svg';
    const box = frame.getBoundingClientRect();
    const area = wall.getBoundingClientRect();
    const from = source.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(wall).columnGap) || 8;
    const pitch = unit.getBoundingClientRect().width + gap;
    const nx = Math.round((area.width + gap) / pitch);
    const ny = Math.round((area.height + gap) / pitch);
    const gx = (c) => area.left - gap / 2 + c * pitch;
    const gy = (r) => area.top - gap / 2 + r * pitch;
    const tiles = [...wall.children].map((li) => li.getBoundingClientRect());
    const free = (x, y) => !tiles.some((t) => x > t.left + 1 && x < t.right - 1 && y > t.top + 1 && y < t.bottom - 1);
    const side = area.left >= from.right;
    const clamp = (v, max) => Math.min(max, Math.max(0, v));
    const sx = side ? from.right : from.left + from.width / 2;
    const sy = side ? from.top + from.height / 2 : from.bottom;
    const c0 = side ? 0 : clamp(Math.round((sx - gx(0)) / pitch), nx);
    const r0 = side ? clamp(Math.round((sy - gy(0)) / pitch), ny) : 0;
    const lead = side ? [[sx, sy], [gx(0), sy]] : [[sx, sy], [sx, gy(0)]];
    /* Shortest route along free gutters from the entry point to the edge of a tile */
    const route = (t) => {
      const key = (c, r) => r * (nx + 1) + c;
      const prev = new Map([[key(c0, r0), null]]);
      const queue = [[c0, r0]];
      const done = (c, r) => gx(c) > t.left - gap && gx(c) < t.right + gap && gy(r) > t.top - gap && gy(r) < t.bottom + gap;
      while (queue.length) {
        const [c, r] = queue.shift();
        if (done(c, r)) {
          const pts = [];
          for (let at = [c, r]; at; at = prev.get(key(at[0], at[1]))) pts.unshift([gx(at[0]), gy(at[1])]);
          const [lx, ly] = pts[pts.length - 1];
          pts.push([Math.min(t.right, Math.max(t.left, lx)), Math.min(t.bottom, Math.max(t.top, ly))]);
          return [...lead, ...pts];
        }
        [[1, 0], [0, 1], [0, -1], [-1, 0]].forEach(([dc, dr]) => {
          const c2 = c + dc, r2 = r + dr;
          if (c2 < 0 || r2 < 0 || c2 > nx || r2 > ny || prev.has(key(c2, r2))) return;
          if (!free((gx(c) + gx(c2)) / 2, (gy(r) + gy(r2)) / 2)) return;
          prev.set(key(c2, r2), [c, r]);
          queue.push([c2, r2]);
        });
      }
      return null;
    };
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'flow');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    frame.append(svg);
    source.classList.add('is-on');
    const ease = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const run = 1500;
    const lag = 320;
    let left = 0;
    targets.forEach((li) => {
      const pts = route(li.getBoundingClientRect());
      if (!pts) return li.classList.add('is-lit');
      const k = left++;
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', pts.map(([x, y], n) => `${n ? 'L' : 'M'}${(x - box.left).toFixed(1)} ${(y - box.top).toFixed(1)}`).join(''));
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('r', 3);
      svg.append(path, dot);
      const len = path.getTotalLength();
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
      dot.style.opacity = 0;
      const start = performance.now() + k * lag;
      const step = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / run));
        const e = ease(t);
        const p = path.getPointAtLength(len * e);
        path.style.strokeDashoffset = len * (1 - e);
        dot.setAttribute('cx', p.x);
        dot.setAttribute('cy', p.y);
        dot.style.opacity = t > 0 ? 1 : 0;
        if (t < 1) return requestAnimationFrame(step);
        li.classList.add('is-lit');
        dot.classList.add('is-done');
        /* The network stays readable for a moment after the last arrival, then fades as a whole */
        if (!--left) setTimeout(() => { svg.classList.add('is-done'); setTimeout(() => svg.remove(), 700); }, 1200);
      };
      requestAnimationFrame(step);
    });
  };

  /* Cascade, once, when the wall comes into view. Skipped with reduced motion: the wall is simply there. */
  if (!calm && 'IntersectionObserver' in window) {
    wall.classList.add('is-waiting');
    const seen = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      seen.disconnect();
      wall.classList.add('is-in');
      setTimeout(flow, 900);
    }, { threshold: 0.2 });
    seen.observe(wall);
  }

  }
})();

/* Product illustrations: each one builds itself once when it comes into view (cards, then lines, bars and figures).
   Nothing is hidden without JavaScript or with reduced motion: the illustration is simply there. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes = document.querySelectorAll('.sc');
  if (calm || !scenes.length || !('IntersectionObserver' in window)) return;
  const PARTS = '.sc-card,.sc-dark,.sc-track li,.sc-chain>div,.sc-bars li,.sc-meet,.sc-split2>div,.sc-note,.sc-legend li';
  const count = (el, delay) => {
    const raw = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null;
    if (!raw) return;
    const m = raw.textContent.match(/^([^\d]*)([\d.,]+)(.*)$/s);
    if (!m) return;
    const [, pre, num, post] = m, comma = num.includes(','), dec = (num.split('.')[1] || '').length;
    const end = parseFloat(num.replace(/,/g, '')), fmt = (v) => {
      let s = v.toFixed(dec);
      if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      return pre + s + post;
    };
    raw.textContent = fmt(0);
    setTimeout(() => {
      const t0 = performance.now(), dur = 700;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        raw.textContent = fmt(end * e);
        if (k < 1) requestAnimationFrame(step); else raw.textContent = pre + num + post;
      };
      requestAnimationFrame(step);
    }, delay);
  };
  scenes.forEach((sc) => {
    const parts = sc.querySelectorAll(PARTS);
    parts.forEach((el, i) => el.style.setProperty('--i', i));
    sc.querySelectorAll('.sc-track li').forEach((el, i) => el.style.setProperty('--j', i));
    sc.querySelectorAll('.sc-spark path').forEach((p) => p.setAttribute('pathLength', '1'));
    sc.classList.add('is-armed');
  });
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const sc = e.target;
    io.unobserve(sc);
    sc.classList.add('is-in');
    sc.querySelectorAll('.sc-big,.sc-num').forEach((n) => {
      const host = n.closest(PARTS);
      count(n, 120 + (host ? +host.style.getPropertyValue('--i') : 0) * 70);
    });
  }), { threshold: 0.3 });
  scenes.forEach((sc) => io.observe(sc));
})();

/* Illustrations, after they are built: the AI brief types itself, the customer's day lights up event by event
   while it is on screen, and the build classes are released so cards answer the pointer. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scenes = [...document.querySelectorAll('.sc.is-armed')];
  if (!scenes.length) return;
  scenes.forEach((sc) => {
    const lead = sc.querySelector('.sc-lead');
    const full = lead ? lead.textContent : '';
    if (lead) { lead.setAttribute('aria-label', full); lead.textContent = ''; lead.classList.add('is-typing'); }
    const day = sc.querySelector('.sc-track.is-day');
    let timer = null, k = 0;
    const steps = day ? [...day.children] : [];
    const play = () => { if (timer || !steps.length) return; timer = setInterval(() => { steps.forEach((li) => li.classList.remove('is-hot')); steps[k % steps.length].classList.add('is-hot'); k++; }, 1400); };
    const stop = () => { clearInterval(timer); timer = null; };
    const mo = new MutationObserver(() => {
      if (!sc.classList.contains('is-in')) return;
      mo.disconnect();
      if (lead) {
        let i = 0;
        const type = () => { lead.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(type, 24); else setTimeout(() => lead.classList.remove('is-typing'), 900); };
        setTimeout(type, 250);
      }
      setTimeout(() => {
        sc.classList.remove('is-armed');
        if (day) new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop())).observe(sc);
      }, 2200);
    });
    mo.observe(sc, { attributes: true, attributeFilter: ['class'] });
  });
})();
