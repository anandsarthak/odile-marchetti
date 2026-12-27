{
const C = window.CONTENT;
const $ = id => document.getElementById(id);
const body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/* ---------- Content into the page ---------- */

const picture = (name, [w, h], alt, sizes, extra = 'loading="lazy"') =>
  `<img src="img/${name}.webp" ${name.endsWith('-detail') ? '' : `srcset="img/${name}-m.webp 600w, img/${name}.webp ${w}w" sizes="${sizes}"`} width="${w}" height="${h}" alt="${alt}" ${extra}>`;

const filo = C.collections[0];
$('notes-text').textContent = filo.notes;

$('track').innerHTML = filo.looks.map((l, i) => `
  <li class="look"><a href="#filo-${i + 1}"><figure>
    ${picture(`filo-${i + 1}`, l.size, l.alt, '(max-width: 900px) 80vw, 45vw', i < 2 ? '' : 'loading="lazy"')}
    <figcaption><b>${i + 1}</b><span><em>${l.garment}</em><br>${l.fabric}</span></figcaption>
  </figure></a></li>`).join('');

const covers = { filo: 8, 'salt-room': 1, 'after-the-opera': 1 };
const cover = c => picture(`${c.id}-${covers[c.id]}`, c.looks[covers[c.id] - 1].size, '', '(max-width: 900px) 90vw, 32vw');
$('collection-list').innerHTML = C.collections.map((c, i) =>
  `<li><a href="#${c.id}" data-i="${i}"><strong>${c.title}</strong><span>${c.season}</span>${cover(c)}</a></li>`).join('');
$('preview').innerHTML = C.collections.map(cover).join('');
const previews = [...$('preview').children];
const showPreview = i => previews.forEach((p, n) => p.classList.toggle('is-on', n === i));
showPreview(0);
for (const type of ['pointerover', 'focusin']) {
  $('collection-list').addEventListener(type, e => {
    const a = e.target.closest('a');
    if (a) showPreview(+a.dataset.i);
  });
}

const people = [...new Set([...C.collections.flatMap(c => c.looks.map(l => l.by)), ...C.otherPhotos])];
$('credits').innerHTML = people.map(p => `<a href="https://unsplash.com/@${p}" rel="noopener">${p}</a>`).join(', ') + '.';

/* ---------- Other pages ---------- */

const collectionPage = c => {
  const next = C.collections[(C.collections.indexOf(c) + 1) % C.collections.length];
  return `<article class="page">
    <header class="collection-head">
      <h1 tabindex="-1">${c.title}</h1>
      <p class="season">${c.season}</p>
      <p class="lead">${c.notes}</p>
    </header>
    <ol class="looks">${c.looks.map((l, i) => `
      <li><a href="#${c.id}-${i + 1}"><figure>
        ${picture(`${c.id}-${i + 1}`, l.size, l.alt, '(max-width: 900px) 90vw, 55vw', i ? 'loading="lazy"' : '')}
        <figcaption>Look ${i + 1}. ${l.garment}.</figcaption>
      </figure></a></li>`).join('')}
    </ol>
    <a class="next-title" href="#${next.id}"><span class="muted">Next collection</span><strong>${next.title}</strong></a>
  </article>`;
};

const lookPage = (c, i) => {
  const l = c.looks[i], n = c.looks.length;
  const to = d => `#${c.id}-${(i + d + n) % n + 1}`;
  return `<article class="look-page" data-prev="${to(-1)}" data-next="${to(1)}">
    <figure class="look-main">${picture(`${c.id}-${i + 1}`, l.size, l.alt, '(max-width: 900px) 100vw, 50vw', '')}</figure>
    <div class="look-words">
      <p class="number" aria-hidden="true">${i + 1}</p>
      <h1 tabindex="-1"><span class="vh">Look ${i + 1}: </span>${l.garment}</h1>
      <dl>
        <dt>Collection</dt><dd><a href="#${c.id}" style="text-decoration:underline;text-underline-offset:4px">${c.title}, ${c.season}</a></dd>
        <dt>Fabric</dt><dd>${l.fabric}</dd>
        <dt>By hand</dt><dd>${l.hours} hours</dd>
        <dt>Photo</dt><dd><a href="https://unsplash.com/@${l.by}" rel="noopener" style="text-decoration:underline;text-underline-offset:4px">${l.by}</a></dd>
      </dl>
      <p class="note">${l.note}</p>
    </div>
    <figure class="look-detail">${picture(`${c.id}-${i + 1}-detail`, [980, 1225], `Close view of the ${l.garment.toLowerCase()}`, '(max-width: 900px) 75vw, 47vw')}</figure>
    <nav class="turn" aria-label="Looks"><a class="link" href="${to(-1)}">Previous look</a><a class="link" href="${to(1)}">Next look</a></nav>
  </article>`;
};

const studioPage = () => `<article class="page">
  <div class="studio-top">
    <h1 tabindex="-1">Studio</h1>
    <figure>${picture('studio-hands', [1342, 896], 'Two hands drawing a needle and thread through cloth', '(max-width: 900px) 100vw, 60vw', '')}</figure>
    <div class="bio">
      <p>I learned to sew from my grandmother in Bergamo, who unpicked everything I made until it was straight. I trained as a pattern cutter in Milan and moved to Paris with one suitcase and a dress form.</p>
      <p>There are four of us in the studio now. We make two collections a year and a small number of commissions, cut and sewn at the same long table. I still do the basting myself. It is the only part of the work where nobody asks me a question.</p>
    </div>
  </div>
  <section class="work">
    <h2>Selected work</h2>
    <ul>${C.work.map(w => `<li>${w.map(x => `<span>${x}</span>`).join('')}</li>`).join('')}</ul>
  </section>
  <section class="contact">
    <h2>Write to the studio</h2>
    <form id="letter" novalidate>
      <label for="letter-name">Your name<input id="letter-name" name="name" autocomplete="name"></label>
      <label for="letter-email">Email<input id="letter-email" name="email" type="email" autocomplete="email"></label>
      <label for="letter-message">Message<textarea id="letter-message" name="message" rows="4"></textarea></label>
      <button>Send message</button>
      <p id="letter-reply" role="status"></p>
    </form>
  </section>
</article>`;

$('view').addEventListener('submit', e => {
  e.preventDefault();
  const reply = $('letter-reply');
  const missing = ['letter-name', 'letter-email', 'letter-message'].map($)
    .find(f => !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value.trim())));
  for (const f of e.target.elements) f.removeAttribute('aria-invalid');
  if (missing) {
    missing.setAttribute('aria-invalid', 'true');
    missing.focus();
    reply.textContent = { 'letter-name': 'Please add your name.', 'letter-email': 'Please add an email address we can reply to.', 'letter-message': 'Please write a message.' }[missing.id];
    return;
  }
  e.target.reset();
  reply.textContent = 'Thank you. This is a concept site, so nothing was sent. On a live site, your message would now be with the studio.';
});

/* ---------- Moving between pages ---------- */

const resolve = hash => {
  const id = hash.slice(1);
  if (id === 'studio') return { title: 'Studio', html: studioPage };
  for (const c of C.collections) {
    if (id === c.id) return { title: c.title, dark: c.dark, html: () => collectionPage(c) };
    const m = id.startsWith(c.id + '-') && +id.slice(c.id.length + 1);
    if (m && c.looks[m - 1]) return { title: `Look ${m}, ${c.title}`, dark: c.dark, html: () => lookPage(c, m - 1) };
  }
  return { home: true, at: ['collections', 'contact', 'atelier', 'runway', 'notes'].includes(id) ? id : null };
};

let here = null, clicked = false, picked = null;
const places = {};
history.scrollRestoration = 'manual';

const swap = first => {
  const hash = location.hash, r = resolve(hash);
  const stay = here !== null && here.home && r.home;
  $('home').hidden = !r.home;
  $('view').hidden = !!r.home;
  if (!r.home) $('view').innerHTML = r.html(); else $('view').innerHTML = '';
  body.classList.toggle('is-home', !!r.home);
  body.classList.toggle('is-dark', !!r.dark);
  if (!r.home) { document.documentElement.style.removeProperty('--lights'); body.classList.remove('lights-down'); }
  document.title = r.home ? 'Odile Marchetti' : `${r.title}, Odile Marchetti`;
  here = { ...r, hash };
  if (r.home) measure();
  const back = !clicked && !first && places[hash] !== undefined;
  const target = r.home && r.at ? $(r.at) : null;
  const y = back ? places[hash] : target ? target.getBoundingClientRect().top + scrollY + (r.at === 'collections' || r.at === 'contact' ? innerHeight * .2 : 0) : 0;
  scrollTo({ top: y, behavior: stay && !calm.matches && Math.abs(y - scrollY) < innerHeight * 3 ? 'smooth' : 'instant' });
  if (!first && !stay) (r.home ? $('home') : $('view')).querySelector('h1').focus({ preventScroll: true });
  $('bar').classList.remove('is-away');
  clicked = false;
  lastY = y;
  frame();
};

const go = () => {
  const sameHome = here.home && resolve(location.hash).home;
  if (!document.startViewTransition || calm.matches || sameHome) return swap();
  if (picked) picked.style.viewTransitionName = 'look';
  const t = document.startViewTransition(() => { if (picked) picked.style.viewTransitionName = ''; picked = null; swap(); });
  t.finished.catch(() => {});
};
addEventListener('hashchange', go);

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const href = a.getAttribute('href');
  if (href === '#main') { e.preventDefault(); const h = document.querySelector('#main h1:not([hidden] *)'); h.focus(); return; }
  clicked = true;
  places[here.hash] = scrollY;
  picked = /-\d$/.test(href) ? a.querySelector('img') : null;
  if (href === location.hash) { e.preventDefault(); swap(); }
});
document.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const side = { ArrowLeft: 'prev', ArrowRight: 'next' }[e.key];
  if (!side) return;
  const page = $('view').querySelector('.look-page');
  if (page) { clicked = true; location.hash = page.dataset[side]; }
  else if (here.home && body.classList.contains('swipes') && $('runway').contains(e.target)) { e.preventDefault(); step(side === 'next' ? 1 : -1); }
});

/* ---------- The red thread ---------- */

const STITCH = 14, SPACE = 9;
const threads = {};

// A soft line through a list of points
const curve = p => {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    const far = Math.hypot(c[0] - b[0], c[1] - b[1]) * .4;
    // a handle never reaches past 40% of its own stretch, so the line can't loop back
    const pull = (m, n) => { const x = (n[0] - m[0]) / 5.2, y = (n[1] - m[1]) / 5.2, q = Math.min(1, far / (Math.hypot(x, y) || 1)); return [x * q, y * q]; };
    const u = pull(a, c), v = pull(b, e);
    d += `C${b[0] + u[0]} ${b[1] + u[1]} ${c[0] - v[0]} ${c[1] - v[1]} ${c[0]} ${c[1]}`;
  }
  return d;
};

const lay = (name, parent, points, axis) => {
  let t = threads[name];
  if (!t) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'thread');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path/><path class="knot"/>';
    parent.append(svg);
    t = threads[name] = { svg, path: svg.firstChild, knot: svg.lastChild, sewn: 0, want: 0 };
  }
  t.path.setAttribute('d', curve(points));
  t.length = t.path.getTotalLength();
  t.reach = [];                                   // how far along the page each part of the line gets
  let far = -Infinity;
  for (let i = 0; i <= 240; i++) {
    const q = t.path.getPointAtLength(t.length * i / 240);
    far = Math.max(far, q[axis]);
    t.reach.push(far);
  }
  t.end = points[points.length - 1];
  draw(t);
  return t;
};

const draw = t => {
  const whole = Math.floor(t.sewn / (STITCH + SPACE)), part = Math.min(STITCH, t.sewn - whole * (STITCH + SPACE));
  t.path.setAttribute('stroke-dasharray', `${`${STITCH} ${SPACE} `.repeat(whole)}${part.toFixed(1)} 99999`);
  t.path.style.visibility = t.sewn < 1 ? 'hidden' : '';
  t.knot.style.visibility = t.tied && t.sewn > t.length - 4 ? '' : 'hidden';
};

const lengthAt = (t, pos) => {
  let i = t.reach.findIndex(r => r > pos);
  if (i < 0) i = 241;
  return t.length * clamp((i - 1) / 240);
};

/* ---------- Measuring and scrolling ---------- */

const runway = $('runway'), walk = $('walk'), track = $('track');
const looks = [...track.children];
let walks = false, travel = 0, centres = [], now = -1, lastY = 0, opened = calm.matches;

// Where a point inside an element sits, measured from the top left of `inside`
const spot = (el, inside, fx, fy) => {
  const a = el.getBoundingClientRect(), b = inside.getBoundingClientRect();
  return [a.left - b.left + a.width * fx, a.top - b.top + a.height * fy];
};

const measure = () => {
  if ($('home').hidden) return;
  walks = !calm.matches && innerWidth > 900 && innerHeight > 520;
  body.classList.toggle('walks', walks);
  body.classList.toggle('swipes', !walks);
  const narrow = innerWidth <= 900, W = document.documentElement.clientWidth;

  if (walks) {
    track.style.transform = 'none';
    const box = walk.clientWidth;
    centres = looks.map(l => l.offsetLeft + l.offsetWidth / 2);
    travel = centres[centres.length - 1] - box * .46;
    runway.style.height = `${travel + innerHeight}px`;
  } else {
    track.style.transform = '';
    runway.style.height = '';
  }

  const one = $('first-half'), two = $('second-half');
  const s = spot($('surname'), one, 1, .9), notes = $('notes');
  const top = notes.offsetTop, bottom = one.offsetHeight;
  lay('first', one, narrow
    ? [[s[0] - 8, s[1] + 5], [W * .84, s[1] + 21], [W * .4, s[1] + 23], [W * .15, s[1] + 62], [W * .11, s[1] + 190], [W * .13, top - 160], [W * .115, top + notes.offsetHeight * .3], [W * .14, bottom - innerHeight * .3], [W * .5, bottom + 20]]
    : [[s[0] - s[0] * .012, s[1] + 12], [s[0] - s[0] * .012, s[1] + 46], [s[0] + 40, top - 40], [W * .79, top + 180], [W * .75, top + 520], [W * .4, bottom - innerHeight * .42], [W * .27, bottom]], 'y');

  if (walks) {
    const h = innerHeight, floor = h * .925, p = [[1, -10], [18, h * .5], [box9(), floor]];
    looks.forEach((l, i) => { if (i) p.push([l.offsetLeft - innerWidth * .045, floor - h * .035]); p.push([l.offsetLeft + l.offsetWidth / 2, floor + h * .012]); });
    p.push([track.scrollWidth + innerWidth * .4, floor - h * .02]);
    lay('walk', track, p, 'x').svg.style.display = '';
  } else if (threads.walk) threads.walk.svg.style.display = 'none';

  const fig = c => document.querySelector(`.${c} img`);
  const at = (c, x, y) => spot(fig(c), two, x, y);
  const list = $('collections'), mail = $('address');
  const edge = narrow ? 12 : 20, e1 = spot(mail, two, 0, 1), e2 = spot(mail, two, 1, 1);
  const cTop = list.offsetTop;
  const path = narrow
    ? [[W * .5, -20], [W * .8, innerHeight * .3], at('sketch', .62, .2), at('sketch', .37, .45), at('sketch', .6, .72), spot(fig('sketch'), two, .93, 1.14), at('toile', .58, .14), at('toile', .47, .36), at('toile', .08, .62), [W * .17, at('toile', 0, 1.06)[1]], at('gown', .16, .14), at('gown', .26, .36), at('gown', .46, .5), at('gown', .6, .74)]
    : [[W * 1.02, -30], [W * .74, innerHeight * .2], [W * .44, innerHeight * .46], at('sketch', .5, .16), at('sketch', .37, .5), at('sketch', .72, .66), at('toile', .16, .09), at('toile', .5, .17), at('toile', .46, .4), at('toile', -.08, .62), at('gown', .92, .16), at('gown', .7, .34), at('gown', .5, .5), at('gown', .4, .66), at('gown', .8, .86)];
  const g = at('gown', narrow ? 1.04 : 1.12, .97);
  path.push(g, [W * (narrow ? .8 : .52), cTop + innerHeight * .06], ...(narrow ? [[W * .3, cTop + innerHeight * .1], [W * .07, cTop + innerHeight * .155]] : [[W * .14, cTop + innerHeight * .17]]), [edge + 1, cTop + innerHeight * (narrow ? .26 : .3)], [edge, cTop + list.offsetHeight * .5], [edge, cTop + list.offsetHeight], [edge, e1[1] - 60], [e1[0] + 26, e1[1] - 3], [(e1[0] + e2[0]) / 2, e1[1] - 4], [e2[0] + 4, e2[1] - 4]);
  const t = lay('second', two, path, 'y');
  t.tied = true;
  const [x, y] = t.end;
  t.knot.setAttribute('d', `M${x} ${y}c10 -12 22 -3 12 5c-9 7 -20 -3 -8 -9c10 -4 16 6 8 12l9 11`);
};
const box9 = () => looks[0].offsetLeft + 40;

const frame = () => {
  if ($('home').hidden) return;
  const h = innerHeight, r = runway.getBoundingClientRect();

  // House lights
  const lights = Math.min(clamp((h * .8 - r.top) / (h * .5)), clamp((r.bottom - h * (walks ? .25 : .1)) / (h * (walks ? .5 : .3))));
  document.documentElement.style.setProperty('--lights', lights.toFixed(3));
  body.classList.toggle('lights-down', lights > .5);

  // The walk
  if (walks) {
    const gone = clamp(-r.top, 0, travel);
    track.style.transform = `translate3d(${-gone}px,0,0)`;
    const middle = gone + walk.clientWidth * .46;
    let best = 0;
    centres.forEach((c, i) => { if (Math.abs(c - middle) < Math.abs(centres[best] - middle)) best = i; });
    call(best);
    if (threads.walk) threads.walk.want = r.top > h * .4 ? 0 : r.bottom < h - 2 ? threads.walk.length : lengthAt(threads.walk, gone + walk.clientWidth * .72);
  }

  // The thread follows the reader
  for (const n of ['first', 'second']) {
    const t = threads[n];
    if (!t) continue;
    const y = t.svg.getBoundingClientRect().top;
    t.want = Math.max(n === 'first' && opened ? STITCH * 3 + SPACE * 2 : 0, scrollY < 8 && n === 'first' ? 0 : lengthAt(t, h * .72 - y));
    if (scrollY + h > document.documentElement.scrollHeight - 60) t.want = t.length;
  }
  if (calm.matches) for (const n in threads) { threads[n].sewn = threads[n].length; draw(threads[n]); }
  else sew();
};

const call = i => {
  if (i === now) return;
  now = i;
  const l = filo.looks[i], n = $('now-number');
  n.textContent = i + 1;
  n.classList.remove('turning'); void n.offsetWidth; n.classList.add('turning');
  $('now-garment').textContent = l.garment;
  $('now-fabric').textContent = l.fabric;
};
call(0);

let sewing = 0;
const sew = () => {
  if (sewing) return;
  const tick = () => {
    let busy = false;
    for (const n in threads) {
      const t = threads[n], gap = t.want - t.sewn;
      if (Math.abs(gap) < .6) { if (gap) { t.sewn = t.want; draw(t); } continue; }
      t.sewn += gap * .09;
      draw(t);
      busy = true;
    }
    sewing = busy ? requestAnimationFrame(tick) : 0;
  };
  sewing = requestAnimationFrame(tick);
};

// Fetch the whole runway as soon as someone starts scrolling, so no look arrives late
addEventListener('scroll', () => track.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }), { once: true, passive: true });

let waiting = false;
addEventListener('scroll', () => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => {
    waiting = false;
    const y = scrollY;
    body.classList.toggle('at-top', y < 60);
    if (Math.abs(y - lastY) > 6) { $('bar').classList.toggle('is-away', y > lastY && y > 60); lastY = y; }
    frame();
  });
}, { passive: true });

// Tabbing to a look brings it to the middle of the stage
track.addEventListener('focusin', e => {
  if (!walks || !e.target.matches(':focus-visible')) return;
  const i = looks.indexOf(e.target.closest('.look'));
  scrollTo({ top: runway.offsetTop + clamp(centres[i] - walk.clientWidth * .46, 1, travel), behavior: 'instant' });
});

const step = d => {
  const mid = walk.scrollLeft + walk.clientWidth / 2;
  const i = looks.reduce((b, l, n) => Math.abs(l.offsetLeft + l.offsetWidth / 2 - mid) < Math.abs(looks[b].offsetLeft + looks[b].offsetWidth / 2 - mid) ? n : b, 0);
  const to = looks[clamp(i + d, 0, looks.length - 1)];
  walk.scrollTo({ left: to.offsetLeft + to.offsetWidth / 2 - walk.clientWidth / 2, behavior: calm.matches ? 'instant' : 'smooth' });
};
$('walk-prev').addEventListener('click', () => step(-1));
$('walk-next').addEventListener('click', () => step(1));

let width = 0;
const resized = new ResizeObserver(() => {
  if (innerWidth === width && !walks) return;     // phones change height as their address bar hides
  width = innerWidth;
  measure(); frame();
});
swap(true);
resized.observe(document.documentElement);
calm.addEventListener('change', () => { measure(); frame(); });
document.fonts.ready.then(() => { measure(); frame(); });
addEventListener('load', () => { measure(); frame(); });
setTimeout(() => { opened = true; frame(); }, 1500);

/* Keep a half-written letter if the page updates while someone is typing */
const hot = window.claude?.hot;
const fields = ['letter-name', 'letter-email', 'letter-message'];
hot?.snapshot?.(() => Object.fromEntries(fields.map(f => [f, $(f)?.value || ''])));
hot?.ready?.(d => { for (const f of fields) if (d?.[f] && $(f)) $(f).value = d[f]; });
}
