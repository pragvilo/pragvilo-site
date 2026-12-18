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

/* Product illustrations, driven by the scroll: each one builds as it rises into view and unbuilds when scrolled back.
   Cards rise in turn, lines draw, bars grow, figures count, the AI brief types. A light easing smooths the scroll.
   With reduced motion (or without JavaScript) nothing moves and everything is simply shown. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scenes = [...document.querySelectorAll('.sc')];
  if (!scenes.length) return;
  const PARTS = '.sc-wlist li,.sc-fh>div,.sc-card,.sc-dark,.sc-track li,.sc-chain>div,.sc-bars li,.sc-meet,.sc-split2>div,.sc-note,.sc-legend li,.sc-ids li,.sc-feed li,.sc-stack li,.sc-core,.sc-node,.sc-sat';
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => 1 - Math.pow(1 - v, 3);
  const num = (el) => {
    const t = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null;
    const m = t && t.textContent.match(/^([^\d]*)([\d.,]+)(.*)$/s);
    if (!m) return null;
    const [, pre, n, post] = m, comma = n.includes(','), dec = (n.split('.')[1] || '').length, end = parseFloat(n.replace(/,/g, ''));
    return (k) => {
      if (k >= 1) { t.textContent = pre + n + post; return; }
      let v = (end * k).toFixed(dec);
      if (comma) v = Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      t.textContent = pre + v + post;
    };
  };
  const data = scenes.map((sc) => {
    const story = sc.classList.contains('sc-story');
    const feed = story ? [...sc.querySelectorAll('.sc-feed li')] : [];
    const ids = story ? [...sc.querySelectorAll('.sc-ids2 li')] : [];
    const parts = [...sc.querySelectorAll(PARTS)].filter((el) => !feed.includes(el) && !ids.includes(el));
    const lead = sc.querySelector('.sc-lead');
    const full = lead ? lead.textContent : '';
    if (lead) lead.setAttribute('aria-label', full);
    sc.querySelectorAll('.sc-spark path').forEach((p) => p.setAttribute('pathLength', '1'));
    sc.classList.add('is-scrub');
    return {
      sc, parts, lead, full, shown: 0,
      bars: [...sc.querySelectorAll('.ui-meter i,.sc-split2 i,.sc-vs i')],
      cols: [...sc.querySelectorAll('.sc-cols-mini i')],
      lis: [...sc.querySelectorAll('.sc-track li')],
      sparks: [...sc.querySelectorAll('.sc-spark path')],
      nums: [...sc.querySelectorAll('.sc-big,.sc-num')].map(num).filter(Boolean),
      day: sc.querySelector('.sc-track.is-day'), timer: null, k: 0, story, feed, ids, landed: 0,
      tpn: sc.querySelector('.sc-tpn'), avatar: sc.querySelector('.sc-prof2 .ui-avatar'),
      venn: sc.querySelector('.sc-venn'),
      gap: sc.querySelector('.sc-gap'),
      segs: [...sc.querySelectorAll('.sc-seg')],
      crowd: sc.querySelector('.sc-crowd'),
      prows: [...sc.querySelectorAll('.sc-prow')], rbar: sc.querySelector('.sc-rbar2 i'),
      cid: sc.querySelector('.sc-cid'), reach: sc.querySelector('.sc-reach'), sw: sc.querySelector('.sc-sw'),
    };
  });
  const target = (d) => {
    if (d.hold != null) return d.hold;
    if (d.sc.closest('.pp-hero')) return 1; /* the top illustration builds on arrival, as a timed story */
    const r = d.sc.getBoundingClientRect(), vh = innerHeight;
    const start = vh * 1.0, end = Math.min(vh * 0.34 - r.height / 2, vh * 1.0 - 1);
    return clamp((start - r.top) / Math.max(1, start - end));
  };
  const pulse = (el) => { if (!el) return; el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit'); };
  const paintStory = (d) => {
    const p = d.shown;
    let landed = 0;
    d.feed.forEach((el, j) => {
      const k = ease(clamp((p - 0.1 - j * 0.13) / 0.12));
      el.style.opacity = k >= 1 ? '' : k;
      el.style.transform = k >= 1 ? '' : `translateX(${-(1 - k) * 140}px)`;
      if (k >= 1) landed++;
      const id = d.ids[j];
      if (id) { id.style.opacity = k >= 1 ? '' : 0.25 + k * 0.5; id.classList.toggle('is-on', k >= 1); }
    });
    if (landed > d.landed) { pulse(d.avatar); pulse(d.ids[landed - 1]); pulse(d.feed[landed - 1]); }
    d.landed = landed;
    if (d.cid) {
      d.cid.style.setProperty('--cc', ease(clamp((p - 0.02) / 0.14)));
      if (d.sw) { const on = p > 0.3; if (on && d.sw.classList.contains('is-off')) pulse(d.sw); d.sw.classList.toggle('is-off', !on); const kb = d.sw.querySelector('.sc-knob'); if (kb) kb.setAttribute('aria-checked', on); }
      d.cid.classList.toggle('is-pre', p < 1);
      d.cid.querySelectorAll('.sc-cl').forEach((el, j) => el.style.strokeDashoffset = 1 - ease(clamp((p - 0.2 - j * 0.11) / 0.12)));
      d.cid.querySelectorAll('.sc-ct,.sc-dev').forEach((el, j) => {
        const k = ease(clamp((p - 0.36 - j * 0.12) / 0.1));
        if (!el.classList.contains('sc-dev')) { el.style.opacity = k >= 1 ? '' : k; el.style.scale = k >= 1 ? '' : 0.8 + 0.2 * k; }
        if (k >= 1 && !el.classList.contains('is-on')) { el.classList.add('is-on'); pulse(el); }
        if (k < 1) el.classList.remove('is-on');
      });
      if (d.reach) d.reach.style.setProperty('--rb', ease(clamp((p - 0.3) / 0.6)));
    }
    if (d.venn) {
      const t = clamp((p - 0.08) / 0.5), m = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; /* ease-in-out: on-screen movement */
      d.venn.querySelectorAll('.va').forEach((c) => c.setAttribute('cx', (145 + 80 * m).toFixed(1)));
      d.venn.querySelectorAll('.vb').forEach((c) => c.setAttribute('cx', (390 - 80 * m).toFixed(1)));
      d.venn.style.setProperty('--vx', clamp((m - 0.55) / 0.45));
      d.venn.style.setProperty('--vs', clamp((p - 0.02) / 0.12));
      d.venn.style.setProperty('--vl', ease(clamp((p - 0.62) / 0.16)));
      d.venn.classList.toggle('is-met', p > 0.58);
    }
    if (d.tpn) { d.tpn.textContent = landed; const l = d.tpn.nextElementSibling; if (l) l.textContent = landed === 1 ? 'touchpoint' : 'touchpoints'; }
  };
  const paint = (d) => {
    if (d.story) paintStory(d);
    const p = d.shown, n = d.parts.length, step = d.story ? 0.64 : Math.min(0.1, 0.55 / Math.max(1, n)), dur = d.story ? 0.14 : 0.4;
    d.parts.forEach((el, i) => {
      const k = ease(clamp((p - i * step) / dur));
      el.style.opacity = k >= 1 ? '' : k;
      el.style.transform = k >= 1 ? '' : `translateY(${(1 - k) * 18}px)`;
    });
    const b = ease(clamp((p - 0.35) / 0.6));
    d.bars.forEach((el, j) => { const bj = ease(clamp((p - 0.3 - j * 0.07) / 0.45)); el.style.transform = bj >= 1 ? '' : `scaleX(${bj})`; el.style.transformOrigin = 'left'; });
    if (d.gap) { const g = ease(clamp((p - 0.62) / 0.2)); d.gap.style.opacity = g >= 1 ? '' : g; d.gap.style.transform = g >= 1 ? '' : `scaleX(${0.4 + 0.6 * g})`; d.sc.classList.toggle('is-gap', g >= 1); }
    d.cols.forEach((el) => { el.style.transform = b >= 1 ? '' : `scaleY(${b})`; el.style.transformOrigin = 'bottom'; });
    d.segs.forEach((el, j) => {
      const i = el.dataset.i ? +el.dataset.i : j;
      const k = ease(clamp((p - 0.06 - i * 0.15) / 0.17));
      el.style.transform = k >= 1 ? '' : el.dataset.i ? `scale(${k})` : `scaleX(${k})`;
      el.style.opacity = k > 0 ? '' : 0;
    });
    if (d.crowd) for (let i = 0; i < 5; i++) d.sc.classList.toggle('on-' + i, p > 0.08 + i * 0.17);
    if (d.prows.length) {
      const lv = [0.08, 0.18, 0.34, 0.6, 1];
      let reach = 0;
      d.prows.forEach((el, i) => {
        const k = ease(clamp((p - 0.06 - i * 0.16) / 0.12));
        el.style.opacity = k >= 1 ? '' : 0.15 + 0.85 * k;
        el.style.transform = k >= 1 ? '' : `translateY(${(1 - k) * 10}px)`;
        if (k >= 1 && !el.classList.contains('is-on')) { el.classList.add('is-on'); pulse(el); }
        if (k < 1) el.classList.remove('is-on');
        reach += (lv[i] - (lv[i - 1] || 0)) * k;
      });
      if (d.rbar) d.rbar.style.transform = reach >= 0.999 ? '' : `scaleX(${reach})`;
    }
    d.lis.forEach((el, j) => el.style.setProperty('--lp', clamp((p - 0.25 - j * 0.12) / 0.22)));
    d.sc.style.setProperty('--cp', clamp((p - 0.35) / 0.25));
    d.sparks.forEach((el) => { el.style.strokeDasharray = 1; el.style.strokeDashoffset = 1 - ease(clamp((p - 0.4) / 0.5)); });
    const c = d.cid ? ease(clamp((p - 0.36) / 0.5)) : d.venn ? ease(clamp((p - 0.62) / 0.3)) : d.story ? ease(clamp((p - 0.9) / 0.1)) : ease(clamp((p - 0.2) / 0.75));
    d.nums.forEach((f) => f(c));
    if (d.lead) {
      const t = d.story ? clamp((p - 0.7) / 0.2) : clamp((p - 0.05) / 0.8), chars = Math.round(d.full.length * t);
      d.lead.textContent = d.full.slice(0, chars);
      d.lead.classList.toggle('is-typing', chars < d.full.length);
    }
    const done = p > 0.995;
    d.sc.classList.toggle('is-in', done);
    if (d.day) {
      if (done && !d.timer) d.timer = setInterval(() => { const li = [...d.day.children]; li.forEach((x) => x.classList.remove('is-hot')); li[d.k++ % li.length].classList.add('is-hot'); }, 2800);
      if (!done && d.timer) { clearInterval(d.timer); d.timer = null; d.day.querySelectorAll('.is-hot').forEach((x) => x.classList.remove('is-hot')); }
    }
  };
  let raf = 0, last = 0;
  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    const pull = 1 - Math.exp(-dt / 0.65); /* time-based smoothing: same pace whatever the screen's frame rate */
    let moving = false;
    data.forEach((d) => {
      const t = target(d), diff = t - d.shown;
      if (Math.abs(diff) < 0.002) { if (d.shown !== t) { d.shown = t; paint(d); } return; }
      d.shown = d.story ? Math.min(t, d.shown + dt / (d.hold != null ? 2.6 : 6.5)) : d.shown + diff * pull; moving = true; paint(d);
    });
    if (moving) raf = requestAnimationFrame(frame); else last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  data.forEach((d) => {
    if (!d.sw) return;
    const set = (on) => { d.hold = on ? 1 : 0.2; kick(); };
    d.sw.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      set(b.classList.contains('is-r') ? true : b.classList.contains('is-l') ? false : d.sw.classList.contains('is-off'));
    });
  });
  data.forEach(paint);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  kick();
})();

// 18/12: Solutions pages, colour markers draw in one by one as each list enters the screen
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const groups = [...document.querySelectorAll('.rp-feat,.rp-rows,.rp-rules,.rp-check,.case-rel .res-grid')];
  if (!groups.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  groups.forEach((g) => {
    [...g.children].forEach((c, i) => c.style.setProperty('--i', i));
    if (g.getBoundingClientRect().bottom < 0) return;
    g.classList.add('rp-anim');
    io.observe(g);
  });
})();

// 18/12: Resources pages, cards rise in row by row as they reach the screen
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const grids = [...document.querySelectorAll('.res-grid')].filter((g) => !g.closest('.case-rel'));
  if (!grids.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  grids.forEach((g) => {
    const cols = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    [...g.children].forEach((c, i) => {
      if (c.getBoundingClientRect().bottom < 0) return;
      c.style.setProperty('--i', i % cols);
      c.classList.add('rp-card');
      io.observe(c);
    });
  });
})();
