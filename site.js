// All the moving parts. init(root) wires up one page and returns a function that undoes it,
// so the single-file preview can swap pages without reloading.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const site = JSON.parse($("#site-data").textContent);

/* ── Flash store: what's on the wall right now ── */
const store = {
  list: site.flash.map((f) => ({ ...f, gone: !!f.skin })),
  subs: new Set(),
  changed() { this.subs.forEach((f) => f()); },
};

/* ── The front wall: the owners' tattoos rise in brown under the mouse and sink back ── */
function hero(root, on) {
  const h = $("[data-hero]", root); if (!h) return;
  const art = $("[data-hero-art]", h), cv = $("[data-hero-ink]", h), c = cv.getContext("2d");
  const touch = !matchMedia("(hover: hover) and (pointer: fine)").matches;
  const brush = Object.assign(document.createElement("canvas"), { width: 128, height: 128 }), bc = brush.getContext("2d");
  const soft = bc.createRadialGradient(64, 64, 0, 64, 64, 64);
  soft.addColorStop(0, "rgb(0 0 0 / 0.9)"); soft.addColorStop(0.45, "rgb(0 0 0 / 0.55)"); soft.addColorStop(1, "rgb(0 0 0 / 0)");
  bc.fillStyle = soft; bc.fillRect(0, 0, 128, 128);
  let W, H, k, size, trail = [], raf = 0, seen = true, ready = false, own = 0, born = 0;
  const LIFE = 1700;
  const fit = () => { k = Math.min(devicePixelRatio || 1, 1.5); W = h.clientWidth; H = h.clientHeight; cv.width = W * k; cv.height = H * k; size = Math.max(170, Math.min(W, H * 1.6) * 0.2); };
  const add = (x, y, r = 1) => {
    const p = trail[trail.length - 1], now = performance.now(), n = p && now - p.t < 90 ? Math.min(12, Math.ceil(Math.hypot(x - p.x, y - p.y) / (size * 0.3))) : 1;
    for (let i = 1; i <= n; i++) trail.push({ x: p && n > 1 ? lerp(p.x, x, i / n) : x, y: p && n > 1 ? lerp(p.y, y, i / n) : y, t: now, r });
    if (trail.length > 160) trail.splice(0, trail.length - 160);
    wake();
  };
  const draw = (now) => {
    // Before anyone touches it, a hand passes over once. On phones it keeps wandering
    if (own < 2 && (touch || now - born < 2600)) {
      const t = (now - born) / 1000;
      if (touch) add(W * (0.5 + 0.42 * Math.sin(t * 0.55 + 4)), H * (0.5 + 0.4 * Math.sin(t * 0.83 + 5)), 1.15);
      else add(W * clamp(t / 2.4) * 1.1 - W * 0.05, H * (0.5 + 0.3 * Math.sin(t * 3.1 - 1)), 1.1);
    }
    trail = trail.filter((p) => now - p.t < LIFE);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, cv.width, cv.height);
    if (trail.length) {
      for (const p of trail) {
        const age = (now - p.t) / LIFE, r = size * p.r * (0.72 + 0.4 * Math.sqrt(age)) * k;
        c.globalAlpha = Math.min(1, age * 14) * (1 - age) ** 1.3 * 0.62; c.drawImage(brush, p.x * k - r, p.y * k - r, r * 2, r * 2);
      }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-in";
      const s = Math.max(cv.width / art.naturalWidth, cv.height / art.naturalHeight), w = art.naturalWidth * s, y = art.naturalHeight * s;
      c.drawImage(art, (cv.width - w) / 2, (cv.height - y) / 2, w, y);
    }
    raf = seen && (trail.length || (touch && !calm)) ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => { if (!raf && ready && seen) raf = requestAnimationFrame(draw); };
  fit();
  const go = () => { ready = true; born = performance.now(); if (!calm) { if (touch) wake(); else { raf = requestAnimationFrame(draw); add(-size, H / 2); } } };
  if (art.complete && art.naturalWidth) go(); else on(art, "load", go, { once: true });
  on(h, "pointermove", (e) => { const b = h.getBoundingClientRect(); if (e.pointerType === "mouse") own = 2; add(e.clientX - b.left, e.clientY - b.top); });
  on(window, "resize", fit);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(h);
  on.undo(() => { io.disconnect(); cancelAnimationFrame(raf); seen = false; });
}

/* ── The keyhole: press the O in SKINTOWN and you go through it, into the artists ── */
function door(root, on) {
  const t = $("[data-through]", root), shop = $("[data-shop]", root), name = $("[data-hero-name]", root), h = $("[data-hero]", root); if (!t) return;
  const [ring, room] = [$("[data-through-ring]", t), $("[data-through-room]", t)];
  const star = site.star, inner = Math.min(...star.map(([x, y]) => Math.hypot(x, y)));
  let busy = 0; on.undo(() => { cancelAnimationFrame(busy); document.documentElement.classList.remove("is-going"); });
  $$("[data-door]", root).forEach((d) => on(d, "click", () => {
    if (busy) return;
    if (calm) return shop.scrollIntoView();
    const b = d.getBoundingClientRect(), n = name.getBoundingClientRect(), x0 = b.left + b.width / 2, y0 = b.top + b.height / 2, r0 = b.width / 2, W = innerWidth, H = innerHeight;
    const reach = Math.hypot(W, H) / 2 + 30, max = reach / (r0 * inner), start = performance.now(), MS = 1250;
    h.style.setProperty("--ox", `${x0 - n.left}px`); h.style.setProperty("--oy", `${y0 - n.top}px`);
    document.documentElement.classList.add("is-going"); t.hidden = false; shop.classList.remove("has-come");
    const step = (now) => {
      const p = clamp((now - start) / MS), e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, s = Math.exp(Math.log(max) * e), m = smooth(0, 0.7, e);
      const x = lerp(x0, W / 2, m), y = lerp(y0, H / 2, m), R = r0 * s;
      name.style.transform = R < reach * 1.5 ? `translate(${x - x0}px, ${y - y0}px) scale(${s})` : "none"; name.style.visibility = R < reach * 1.5 ? "" : "hidden";
      ring.style.clipPath = `circle(${Math.max(0, R - 0.5)}px at ${x}px ${y}px)`;
      room.style.clipPath = p >= 1 ? "none" : `polygon(${star.map(([a, c]) => `${(x + a * R).toFixed(1)}px ${(y + c * R).toFixed(1)}px`).join(",")})`;
      t.style.opacity = smooth(0, 0.22, p);
      if (p < 1) { busy = requestAnimationFrame(step); return; }
      const top = shop.getBoundingClientRect().top + scrollY; scrollTo({ top, behavior: "instant" });
      name.style.transform = name.style.visibility = ""; busy = 0;
      requestAnimationFrame(() => { t.hidden = true; document.documentElement.classList.remove("is-going"); shop.classList.add("has-come"); });
    };
    busy = requestAnimationFrame(step);
  }));
}

/* ── Paper stuck to the hero wall: pick it up and move it ── */
function stuck(root, on) {
  if (!matchMedia("(pointer: fine)").matches) return;
  let top = 5;
  $$("[data-stuck]", root).forEach((el) => {
    let dx = 0, dy = 0;
    on(el, "pointerdown", (e) => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); el.style.zIndex = ++top; el.classList.add("is-held");
      const sx = e.clientX - dx, sy = e.clientY - dy;
      const move = (v) => { dx = v.clientX - sx; dy = v.clientY - sy; el.style.translate = `${dx}px ${dy}px`; };
      const up = () => { el.classList.remove("is-held"); el.removeEventListener("pointermove", move); };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up, { once: true });
      el.addEventListener("pointercancel", up, { once: true });
    });
  });
}

/* ── The flash wall: rows that loop forever, drift, and can be shoved ── */
function pieceHTML(f, copy) {
  const small = innerWidth < 700, shot = f.gone && f.skin;
  const k = (small ? 158 : 236) / f.h, w = shot ? (small ? 122 : 180) : Math.round(Math.min(f.w * k, small ? 190 : 290));
  return `<li style="--w:${w}px"${copy ? ' aria-hidden="true"' : ""}>
    <button type="button" class="pc ${f.gone ? "pc-gone" : ""} ${shot ? "graded" : ""}" data-flash="${f.id}" data-word="${f.gone ? "See it" : "Claim"}"${copy ? ' tabindex="-1"' : ""}>
      <img src="${shot ? f.skin : f.ink}" alt="" draggable="false" style="aspect-ratio:${shot ? "3/4" : `${f.w}/${f.h}`}">
      ${f.gone ? `<span class="tag"><span class="sr">${esc(f.title)}, </span>Taken</span>` : `<span class="sr">${esc(f.title)}</span>`}
    </button></li>`;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// `html(item, isCopy)` draws one item
function rail(el, items, dir, html, on) {
  const row = document.createElement("div");
  row.className = "rail"; row.dataset.word = "Drag";
  row.innerHTML = `<ul>${items.map((f) => html(f, false)).join("")}</ul>`;
  el.append(row);
  const track = row.firstElementChild;
  const setW = track.scrollWidth || 1;
  const copies = Math.ceil(innerWidth / setW) + 1;
  for (let c = 0; c < copies; c++) track.insertAdjacentHTML("beforeend", items.map((f) => html(f, true)).join(""));

  const drift = calm ? 0 : dir * 20;
  let x = dir > 0 ? -setW : -setW * 0.4, v = drift, held = false, over = false, seen = false, raf = 0, last = 0, moved = 0;
  const place = () => { x = ((x % setW) - setW) % setW; track.style.transform = `translate3d(${x}px,0,0)`; };
  const tick = (now) => {
    const dt = Math.min(now - last, 50) / 1000; last = now;
    if (!held) { v += ((over ? 0 : drift) - v) * (1 - Math.exp(-dt * 2.6)); x += v * dt; place(); }
    raf = seen ? requestAnimationFrame(tick) : 0;
  };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { rootMargin: "80px" });
  io.observe(row);
  on.undo(() => { io.disconnect(); cancelAnimationFrame(raf); seen = false; });
  place();

  on(row, "pointerenter", (e) => { if (e.pointerType === "mouse") over = true; });
  on(row, "pointerleave", () => { over = false; });
  on(row, "pointerdown", (e) => {
    if (e.button) return;
    held = true; moved = 0; v = 0;
    let px = e.clientX, pt = performance.now();
    const move = (m) => {
      const d = m.clientX - px, now = performance.now(); moved += Math.abs(d);
      if (moved > 5) row.classList.add("is-held");
      x += d; v = lerp(v, (d / Math.max(now - pt, 1)) * 1000, 0.5); px = m.clientX; pt = now; place();
    };
    const up = () => {
      held = false; row.classList.remove("is-held"); if (performance.now() - pt > 90) v = 0; v = clamp(v, -2600, 2600);
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });
  on(row, "click", (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);
  on(row, "wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); x -= e.deltaX; place(); } }, { passive: false });
  on(row, "focusin", (e) => {
    if (!e.target.matches(":focus-visible")) return;
    row.scrollLeft = 0; over = true; const li = e.target.closest("li"); x = -(li.offsetLeft - innerWidth / 3); if (x > 0) x -= setW; place();
  });
  on(row, "focusout", () => { over = false; });
}

function rails(root, on) {
  $$("[data-rails]", root).forEach((el) => {
    let show = "all", undo = [];
    const draw = () => {
      undo.forEach((f) => f()); undo = []; el.textContent = "";
      const scoped = Object.assign((t, ev, f, o) => { t.addEventListener(ev, f, o); undo.push(() => t.removeEventListener(ev, f, o)); }, { undo: (f) => undo.push(f) });
      let items = store.list.filter((f) => (!el.dataset.artist || f.artist === el.dataset.artist) && (show === "all" || (show === "gone") === f.gone));
      if (!items.length) { el.innerHTML = `<p class="wrap rails-none">Nothing here right now.</p>`; return; }
      // Spread the tattoo photos evenly between the paper ones, then share everything out over the rows
      const free = items.filter((f) => !f.gone), gone = items.filter((f) => f.gone), mix = [];
      if (free.length && gone.length) {
        const every = items.length / gone.length; let g = 0;
        for (let i = 0; i < items.length; i++) mix.push(g < gone.length && (i >= Math.floor(every * g + every / 2) || !free.length) ? gone[g++] : free.shift() ?? gone[g++]);
        items = mix;
      }
      const rows = Math.min(+el.dataset.rails, Math.ceil(items.length / 4)), per = Math.ceil(items.length / rows);
      for (let r = 0; r < rows; r++) rail(el, items.slice(r * per, (r + 1) * per), r % 2 ? 1 : -1, pieceHTML, scoped);
    };
    draw();
    store.subs.add(draw);
    let w = innerWidth;
    on(window, "resize", () => { if (innerWidth !== w) { w = innerWidth; draw(); } });
    on.undo(() => { store.subs.delete(draw); undo.forEach((f) => f()); });
    const filter = el.matches("[data-flash-wall]") && $("[data-flash-filter]", root);
    if (filter) on(filter, "click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      $$("button", filter).forEach((o) => o.setAttribute("aria-pressed", o === b)); show = b.dataset.show; draw();
    });
    on(el, "click", (e) => { const b = e.target.closest("[data-flash]"); if (b) openPiece(b.dataset.flash); });
  });
}

function openPiece(id) {
  const f = store.list.find((o) => o.id === id), d = $("#piece"), a = site.artists[f.artist];
  const known = a.name !== "Name here", link = a.booking.url || `https://instagram.com/lordsofskintown`;
  $("#piece-h").textContent = f.title;
  $(".piece-by", d).textContent = known ? `Drawn by ${a.name}` : "Drawn at the shop";
  const [paper, skin] = [$(".piece-paper", d), $(".piece-skin", d)];
  paper.src = f.src; paper.alt = `${f.title} flash design`;
  skin.hidden = !(f.gone && f.skin); if (f.skin) { skin.src = f.skin; skin.alt = `The ${f.title.toLowerCase()} design tattooed`; }
  d.classList.toggle("is-gone", f.gone);
  $(".piece-free .btn", d).href = link; $(".piece-gone .btn", d).href = link;
  $(".piece-free .btn", d).textContent = known ? `Claim it with ${a.first}` : "Claim it";
  d.showModal();
}

/* ── The moving row of tattoos on the front page ── */
function reel(root, on) {
  const el = $("[data-reel]", root); if (!el) return;
  const html = $$(".shot", el).map((b) => b.outerHTML), undo = [];
  const draw = () => {
    undo.splice(0).forEach((f) => f()); el.textContent = "";
    const scoped = Object.assign((t, ev, f, o) => { t.addEventListener(ev, f, o); undo.push(() => t.removeEventListener(ev, f, o)); }, { undo: (f) => undo.push(f) });
    rail(el, html, -1, (h, copy) => `<li${copy ? ' aria-hidden="true"' : ""}>${copy ? h.replace("<button", '<button tabindex="-1" data-copy-of') : h}</li>`, scoped);
  };
  draw(); let w = innerWidth;
  on(window, "resize", () => { if (innerWidth !== w) { w = innerWidth; draw(); } });
  on.undo(() => undo.forEach((f) => f()));
}

/* ── The gallery: a wall that never ends. Columns drift past each other, one up, one down.
      Every photo is on it once per loop, and a loop is always bigger than the screen, so nobody sees the same one twice at a time ── */
function endless(root, on) {
  const sec = $("[data-endless]", root); if (!sec) return;
  const wall = $("[data-endless-wall]", sec), layer = $("[data-endless-layer]", sec), src = $$(".shot", layer), by = $("[name=artist]", sec), kind = $("[name=style]", sec);
  const SPEED = 16, mod = (a, n) => ((a % n) + n) % n; // pixels a second
  const ratio = new Map(src.map((b) => { const im = $("img", b); return [b, clamp(im.getAttribute("height") / im.getAttribute("width"), 0.68, 1.4)]; }));
  // x, y: where we are. tx, ty: where we're heading. x0…y1: how far it goes when there's too little to loop
  let W, H, cw, step, wide, tallest, cols = [], loopX, loopY, x = 0, y = 0, tx = 0, ty = 0, x0, x1, y0, y1, held = false, drift = 0, raf = 0, last = 0, moved = 0;
  const lay = (fresh) => {
    W = wall.clientWidth; H = wall.clientHeight; const gap = W < 620 ? 7 : 10, base = W < 620 ? W * 0.56 : Math.max(270, Math.min(430, W / 3.9));
    const show = src.filter((b) => (!by.value || b.dataset.artist === by.value) && (!kind.value || b.dataset.style === kind.value)), N = show.length;
    src.forEach((b) => { const off = !show.includes(b); b.toggleAttribute("data-off", off); b.hidden = off; });
    const deal = (n, w) => {
      const c = Array.from({ length: n }, () => ({ items: [], tall: 0 }));
      show.forEach((b) => { const h = Math.round(w * ratio.get(b)), q = c.reduce((a, k) => (k.tall < a.tall - 1 ? k : a)); q.items.push({ b, h, y: q.tall }); q.tall += h + gap; });
      return c;
    };
    const sum = show.reduce((a, b) => a + base * ratio.get(b) + gap, 0), fill = Math.ceil(W / (base + gap));
    // Enough to loop? A column has to be taller than the screen plus one photo
    let n = Math.min(Math.round(Math.sqrt(N * 1.9)), Math.floor(sum / (H + base * 1.4 + gap)));
    for (loopY = false; n >= 2; n--) {
      cw = n * (base + gap) < W ? Math.min(base * 1.15, (W - gap) / n - gap) : base; step = cw + gap; loopX = n * step >= W + step;
      if (loopX && n % 2) continue; // even, so up and down still alternate where the wall joins itself
      cols = deal(n, cw); if (Math.min(...cols.map((c) => c.tall)) >= H + cw * 1.4 + gap) { loopY = true; break; }
    }
    const head = Math.max(0, $("[data-top]").getBoundingClientRect().bottom - wall.getBoundingClientRect().top) + gap, foot = 92;
    if (!loopY) {
      // Only a handful: set them out once, in the middle, and keep them still
      n = Math.min(N, Math.max(1, Math.min(fill, N <= fill ? N : Math.ceil(Math.sqrt(N * 1.9))))); if (N > n && N % n) for (let k = n; k >= Math.max(2, n - 1); k--) if (N % k === 0) { n = k; break; }
      cw = base; step = cw + gap; loopX = false; cols = deal(n, cw);
    }
    wide = n * step; tallest = Math.max(...cols.map((c) => c.tall)) - gap;
    [x0, x1] = loopX ? [-Infinity, Infinity] : wide + gap <= W ? [(wide - gap - W) / 2, (wide - gap - W) / 2] : [-gap, wide - W];
    [y0, y1] = loopY ? [-Infinity, Infinity] : tallest <= H - head - foot ? [-(head + (H - head - foot - tallest) / 2), -(head + (H - head - foot - tallest) / 2)] : [-head, tallest - H + foot];
    layer.replaceChildren(...cols.map((c, i) => {
      const el = (c.el = document.createElement("div")); el.className = "endless-col"; el.style.width = `${cw}px`;
      c.way = i % 2 ? 1 : -1; c.lean = loopY ? mod(i * 0.382, 1) * c.tall : (tallest - c.tall + gap) / 2;
      c.items.forEach((it) => { it.top = null; it.b.style.cssText = `height:${it.h}px`; el.append(it.b); }); return el;
    }), ...src.filter((b) => b.hidden));
    $("[data-work-count]", sec).textContent = N; $("[data-work-word]", sec).textContent = N === 1 ? "tattoo" : "tattoos";
    // Each menu counts what you'd get with the other one left as it is. Nothing to see? It's left out
    const tally = (input, own, other, key) => $$("[role=option]", input.closest("[data-pick]")).forEach((o) => {
      const n = src.filter((b) => (!o.dataset.value || b.dataset[own] === o.dataset.value) && (!other.value || b.dataset[key] === other.value)).length;
      $("[data-pick-count]", o).textContent = n; o.disabled = o.hidden = !n;
    });
    tally(kind, "style", by, "artist"); tally(by, "artist", kind, "style");
    if (fresh) { x = loopX ? 0 : (x0 + x1) / 2; y = loopY ? 0 : y0; }
    tx = x = clamp(x, x0, x1); ty = y = clamp(y, y0, y1); place(); wake();
  };
  const place = () => {
    const spare = cw * 1.4 + 1;
    cols.forEach((c, i) => {
      const cx = loopX ? mod(i * step - x + step, wide) - step : i * step - x, cy = c.lean + (loopY ? drift * c.way : 0) - y;
      c.el.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      // A photo that leaves one end of its column comes back in at the other
      c.items.forEach((it) => { const top = loopY ? Math.round(mod(it.y + cy + spare, c.tall) - spare - cy) : it.y; if (it.top === null || Math.abs(top - it.top) > 2) { it.top = top; it.b.style.top = `${top}px`; } });
    });
  };
  const go = (a, b) => { tx = clamp(a, x0, x1); ty = clamp(b, y0, y1); wake(); };
  const resting = () => held || calm || !loopY || !!$("dialog[open]") || !!layer.querySelector(":focus-visible");
  const tick = (now) => {
    const dt = Math.min(now - last, 50) / 1000; last = now;
    if (!resting()) drift += SPEED * dt;
    const e = held || calm ? 1 : 1 - Math.exp(-dt * 9); x += (tx - x) * e; y += (ty - y) * e; place();
    raf = held || (loopY && !calm) || Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  on(wall, "wheel", (e) => { e.preventDefault(); if (e.ctrlKey) return; const k = e.deltaMode ? 32 : 1; go(tx + e.deltaX * k, ty + e.deltaY * k); }, { passive: false });
  // Where there is an edge, it gives a little and springs back
  const give = (v, a, b) => (v < a ? a + (v - a) * 0.3 : v > b ? b + (v - b) * 0.3 : v);
  on(wall, "pointerdown", (e) => {
    if (e.button) return;
    held = true; moved = 0; let rx = x, ry = y, px = e.clientX, py = e.clientY, pt = performance.now(), vx = 0, vy = 0; tx = x; ty = y;
    const move = (m) => {
      const mx = m.clientX - px, my = m.clientY - py, now = performance.now(), dt = Math.max(now - pt, 1); moved += Math.abs(mx) + Math.abs(my);
      if (moved > 6) wall.classList.add("is-held");
      rx -= mx; ry -= my; tx = give(rx, x0, x1); ty = give(ry, y0, y1); vx = lerp(vx, mx / dt, 0.5); vy = lerp(vy, my / dt, 0.5); px = m.clientX; py = m.clientY; pt = now; wake();
    };
    const up = () => {
      held = false; wall.classList.remove("is-held"); const k = performance.now() - pt < 90 && !calm ? 320 : 0; go(tx - clamp(vx, -4, 4) * k, ty - clamp(vy, -4, 4) * k);
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });
  on(wall, "click", (e) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);
  on(wall, "dragstart", (e) => e.preventDefault());
  on(wall, "mousedown", (e) => e.preventDefault()); // dragging shouldn't leave a photo focused
  on(window, "keydown", (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || $("dialog[open]") || e.target.closest?.("[data-pick], input")) return;
    e.preventDefault(); go(tx + d[0] * cw * 0.7, ty + d[1] * cw * 0.7);
  });
  // Tabbing from photo to photo brings each one to the middle
  on(layer, "focusin", (e) => { wall.scrollTo(0, 0); sec.scrollTo(0, 0); if (!e.target.matches(":focus-visible")) return; const r = e.target.getBoundingClientRect(), w = wall.getBoundingClientRect(); go(x + r.left - w.left + r.width / 2 - W / 2, y + r.top - w.top + r.height / 2 - H / 2); });
  [by, kind].forEach((s) => on(s, "change", () => { lay(true); if (!calm) layer.animate([{ opacity: 0 }, { opacity: 1 }], 260); }));
  on(window, "resize", () => lay(false));
  on.undo(() => cancelAnimationFrame(raf));
  lay(true);
  setTimeout(() => src.forEach((b) => ($("img", b).loading = "eager")), 1200); // have the rest ready before anyone gets that far
}

/* ── One tattoo, large: the photo grows out of its place and the details come in beside it ── */
function look(root, on) {
  const d = $("#look"), pic = $(".view-pic", d), side = $(".view-side", d), put = (k, v) => { $(`[data-view-${k}]`, d).textContent = v; };
  let set = [], i = 0;
  const show = (n) => {
    i = (n + set.length) % set.length;
    const b = set[i], im = $("img", b), a = site.artists[b.dataset.artist], known = a.name !== "Name here";
    pic.src = im.currentSrc || im.src; pic.alt = b.getAttribute("aria-label");
    $("#look-h").textContent = b.dataset.title; put("count", `${i + 1} of ${set.length}`);
    put("artist", a.name); put("style", b.dataset.style); put("place", b.dataset.place); $("[data-view-placed]", d).hidden = !b.dataset.place; $("[data-view-face]", d).src = a.face;
    const book = $("[data-view-book]", d); book.textContent = a.booking.url ? (known ? `Book with ${a.first}` : "Book a time") : `Follow ${a.first}`; book.href = a.booking.url || `https://instagram.com/${a.instagram}`;
    const more = $("[data-view-more]", d); more.textContent = known ? `More by ${a.first}` : "More of his"; more.setAttribute("href", `/artists/${b.dataset.artist}`);
  };
  on(document, "click", (e) => {
    const b = e.target.closest?.("[data-look]"); if (!b || !$("[data-page]").contains(b)) return;
    set = $$("[data-look]:not([data-copy-of], [data-off])", root).filter((x) => x.closest("[data-page]"));
    const at = set.indexOf(b), n = at >= 0 ? at : set.findIndex((x) => x.dataset.n === b.dataset.n && x.dataset.artist === b.dataset.artist);
    const from = b.getBoundingClientRect(); show(n); d.showModal();
    if (calm) return;
    const run = () => {
      const to = pic.getBoundingClientRect(); if (!to.width) return;
      pic.animate([{ transformOrigin: "0 0", transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 480, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      side.animate([{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 160, fill: "backwards", easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    };
    pic.complete ? run() : pic.addEventListener("load", run, { once: true });
  });
  $$("[data-step]", d).forEach((b) => on(b, "click", () => { show(i + +b.dataset.step); if (!calm) pic.animate([{ opacity: 0.2 }, { opacity: 1 }], 220); }));
  on(d, "keydown", (e) => { if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); });
}

/* ── The map: press a stop and it walks you to the door ── */
function map(root, on) {
  // Draw the walk from the station once the page is up
  const m = $("[data-map]", root); if (!m) return;
  const t = setTimeout(() => $$("[data-walk], [data-stop]", m).forEach((x) => x.classList.add("is-on")), 250); on.undo(() => clearTimeout(t));
}

/* ── Things that move a little as you scroll ── */
function drift(root, on) {
  if (calm || innerWidth < 800) return;
  const els = $$("[data-drift]", root).map((el) => ({ el, k: +el.dataset.drift }));
  const run = () => els.forEach(({ el, k }) => {
    const b = el.parentElement.getBoundingClientRect(); if (b.bottom < -300 || b.top > innerHeight + 300) return;
    el.style.translate = `0 ${((b.top + b.height / 2 - innerHeight / 2) * k).toFixed(1)}px`;
  });
  run(); on(window, "scroll", run, { passive: true });
}

/* ── Drawings outside the flash rows that open the same way ── */
function deck(root, on) { $$(".deck", root).forEach((d) => on(d, "click", (e) => { const b = e.target.closest("[data-flash]"); if (b) openPiece(b.dataset.flash); })); }

/* ── Menus: ours, not the browser's ── */
function pickers(root, on) {
  $$("[data-pick]", root).forEach((p) => {
    const input = $("input", p), btn = $(".pick-open", p), box = $(".pick-list", p), opts = $$("[role=option]", box), can = () => opts.filter((o) => !o.disabled);
    const show = (open, back) => {
      if (open === !box.hidden) return;
      box.hidden = !open; btn.setAttribute("aria-expanded", open);
      if (!open) { if (back) btn.focus({ preventScroll: true }); return; }
      // Keep the whole menu on the screen, and open it whichever way has room
      box.style.translate = ""; box.style.maxHeight = ""; p.classList.remove("is-down");
      const b = btn.getBoundingClientRect(), head = ($("[data-top]")?.getBoundingClientRect().bottom ?? 0) + 12, up = b.top - head, down = innerHeight - b.bottom - 24;
      const goDown = down > up; p.classList.toggle("is-down", goDown); box.style.maxHeight = `${Math.max(180, goDown ? down : up - 10)}px`;
      const r = box.getBoundingClientRect(); box.style.translate = `${Math.min(0, innerWidth - 12 - r.right) + Math.max(0, 12 - r.left)}px 0`;
      if (!calm) box.animate([{ opacity: 0, transform: `translateY(${goDown ? -8 : 8}px) scale(0.98)` }, { opacity: 1, transform: "none" }], { duration: 170, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      (opts.find((o) => o.getAttribute("aria-selected") === "true") ?? can()[0])?.focus({ preventScroll: true });
    };
    on(btn, "click", () => show(box.hidden));
    on(btn, "keydown", (e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); show(true); } });
    on(box, "click", (e) => {
      const o = e.target.closest("[role=option]"); if (!o || o.disabled) return;
      opts.forEach((x) => x.setAttribute("aria-selected", x === o));
      const t = $(".pick-name", o).textContent; $("[data-pick-now]", p).textContent = t; btn.setAttribute("aria-label", `${btn.dataset.label}: ${t}`);
      show(false, true); if (input.value !== o.dataset.value) { input.value = o.dataset.value; input.dispatchEvent(new Event("change", { bubbles: true })); }
    });
    let typed = "", at = 0;
    on(box, "keydown", (e) => {
      const c = can(), i = c.indexOf(document.activeElement), go = { ArrowDown: c[(i + 1) % c.length], ArrowUp: c[(i - 1 + c.length) % c.length], Home: c[0], End: c.at(-1) }[e.key];
      if (go) { e.preventDefault(); go.focus(); go.scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Escape") { e.preventDefault(); show(false, true); }
      else if (e.key === "Tab") show(false, true);
      else if (e.key.length === 1 && e.key !== " ") { typed = e.timeStamp - at < 700 ? typed + e.key.toLowerCase() : e.key.toLowerCase(); at = e.timeStamp; c.find((o) => $(".pick-name", o).textContent.toLowerCase().startsWith(typed))?.focus(); }
    });
    on(document, "pointerdown", (e) => {
      if (box.hidden || p.contains(e.target)) return;
      show(false); if (!e.target.closest?.("[data-endless-wall]")) return;
      // Pressing the wall to close the menu shouldn't also open the tattoo under your finger
      e.stopPropagation(); const eat = (c) => { c.preventDefault(); c.stopPropagation(); };
      document.addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => document.removeEventListener("click", eat, true), 600);
    }, true);
    on(window, "resize", () => show(false));
  });
}

/* ── Guest artist form ── */
function guestForm(root, on) {
  const f = $("[data-guest-form]", root); if (!f) return;
  const note = $(".form-note", f), done = $(".form-done", root);
  const ask = { name: "Add your name.", email: "Add an email address we can write back to.", instagram: "Add your Instagram so we can see your work.", from: "Pick your first day.", to: "Pick your last day." };
  // Listening to the button (Enter presses it too) also works inside preview windows that block forms
  on($("[type=submit]", f), "click", async (e) => {
    e.preventDefault(); note.textContent = "";
    $$("[aria-invalid]", f).forEach((i) => i.removeAttribute("aria-invalid"));
    let bad = Object.keys(ask).map((n) => f.elements[n]).find((i) => !i.value.trim() || !i.checkValidity());
    let msg = bad && ask[bad.name];
    if (!bad && f.elements.to.value < f.elements.from.value) { bad = f.elements.to; msg = "Your last day is before your first day."; }
    if (bad) { bad.setAttribute("aria-invalid", "true"); note.textContent = msg; bad.focus(); return; }
    if (f.dataset.endpoint) {
      try { const r = await fetch(f.dataset.endpoint, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } }); if (!r.ok) throw 0; }
      catch { note.textContent = "That didn’t send. Check your connection and press Send it again."; return; }
    }
    $("[data-done-name]", done).textContent = f.elements.name.value.trim().split(" ")[0];
    const day = (v) => new Date(v + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric" });
    $("[data-done-text]", done).textContent = f.dataset.endpoint
      ? `We’ll look at your work and write back about ${day(f.elements.from.value)} to ${day(f.elements.to.value)}.`
      : `This is a preview, so nothing was sent. On the real site this goes to the shop’s inbox with your dates, ${day(f.elements.from.value)} to ${day(f.elements.to.value)}.`;
    f.hidden = true; done.hidden = false; done.focus();
  });
}

/* ── Putting up new flash: cuts the drawing out of a photo, like scissors would ── */
function cutOut(img, out) {
  const s = Math.min(1, 760 / Math.max(img.naturalWidth, img.naturalHeight)), W = Math.round(img.naturalWidth * s), H = Math.round(img.naturalHeight * s);
  const src = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = src.getContext("2d", { willReadFrequently: true });
  c.drawImage(img, 0, 0, W, H);
  const px = c.getImageData(0, 0, W, H).data, L = new Float32Array(W * H), hist = new Uint32Array(256);
  for (let i = 0; i < L.length; i++) { L[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11; hist[L[i] | 0]++; }
  let n = 0, paper = 255; while (paper > 1 && n < L.length * 0.12) n += hist[paper--];
  // ink, small specks removed
  const ink = new Uint8Array(W * H); for (let i = 0; i < L.length; i++) ink[i] = L[i] < paper * 0.62 ? 1 : 0;
  const seen = new Uint8Array(W * H), stack = [];
  for (let i = 0; i < ink.length; i++) if (ink[i] && !seen[i]) {
    const blob = []; stack.push(i); seen[i] = 1;
    while (stack.length) { const p = stack.pop(); blob.push(p); const x = p % W; for (const q of [p - W, p + W, x ? p - 1 : -1, x < W - 1 ? p + 1 : -1]) if (q >= 0 && q < ink.length && ink[q] && !seen[q]) { seen[q] = 1; stack.push(q); } }
    if (blob.length < 40) blob.forEach((p) => (ink[p] = 0));
  }
  const pad = Math.round(Math.max(W, H) * 0.06), w = W + pad * 2, h = H + pad * 2;
  const far = (on) => { // distance to the nearest "on" pixel
    const d = new Float32Array(w * h).fill(1e6); for (let i = 0; i < d.length; i++) if (on(i)) d[i] = 0;
    for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41); }
    for (let y = h - 2; y >= 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41); }
    return d;
  };
  const inkAt = (i) => { const x = (i % w) - pad, y = ((i / w) | 0) - pad; return x >= 0 && y >= 0 && x < W && y < H && ink[y * W + x]; };
  const edge = pad * 0.42, gap = pad * 0.5, d1 = far(inkAt), d2 = far((i) => d1[i] > edge + gap);
  const outside = new Uint8Array(w * h); stack.push(0); outside[0] = 1; // whatever the scissors can reach from the edge
  while (stack.length) { const p = stack.pop(), x = p % w; for (const q of [p - w, p + w, x ? p - 1 : -1, x < w - 1 ? p + 1 : -1]) if (q >= 0 && q < outside.length && !outside[q] && d2[q] < gap) { outside[q] = 1; stack.push(q); } }
  out.width = w; out.height = h;
  const o = out.getContext("2d"), im = o.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const x = (i % w) - pad, y = ((i / w) | 0) - pad, inside = x >= 0 && y >= 0 && x < W && y < H;
    const g = inside ? clamp((L[y * W + x] / paper - 0.12) / 0.76) : 1, a = outside[i] ? clamp(d2[i] - gap + 1.5) : 1;
    im.data[i * 4] = 24 + 231 * g; im.data[i * 4 + 1] = 18 + 232 * g; im.data[i * 4 + 2] = 17 + 226 * g; im.data[i * 4 + 3] = 255 * a;
  }
  o.putImageData(im, 0, 0);
}
// Just the lines, in brown, for the pink wall
function toInk(paper) {
  const cv = Object.assign(document.createElement("canvas"), { width: paper.width, height: paper.height }), c = cv.getContext("2d"); c.drawImage(paper, 0, 0);
  const im = c.getImageData(0, 0, cv.width, cv.height), p = im.data;
  for (let i = 0; i < p.length; i += 4) { const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255; p[i + 3] *= clamp((0.93 - l) / 0.72); p[i] = 74; p[i + 1] = 33; p[i + 2] = 15; }
  c.putImageData(im, 0, 0); return cv.toDataURL("image/png");
}
function update(root, on) {
  const u = $("[data-update]", root); if (!u) return;
  const f = $("form", u), cv = $("canvas", f), note = $(".form-note", f), ul = $("[data-update-list]", u); let ready = false;
  const list = () => {
    ul.innerHTML = store.list.map((o) => `<li><img src="${o.src}" alt=""><span>${esc(o.title)}</span><label class="switch" data-word="${o.gone ? "Undo" : "Taken"}"><input type="checkbox" data-id="${o.id}" ${o.gone ? "checked" : ""}><i></i><span>Taken</span></label></li>`).join("");
  };
  list();
  on(ul, "change", (e) => { const o = store.list.find((x) => x.id === e.target.dataset.id); o.gone = e.target.checked; store.changed(); });
  on(f.elements.photo, "change", () => {
    const file = f.elements.photo.files[0]; if (!file) return;
    const img = new Image();
    img.onload = () => { cutOut(img, cv); cv.hidden = false; f.classList.add("has-photo"); ready = true; note.textContent = ""; };
    img.onerror = () => { note.textContent = "That file isn’t a photo this browser can open. Try a JPG or PNG."; };
    const read = new FileReader(); read.onload = () => { img.src = read.result; }; read.readAsDataURL(file);
  });
  on($("[type=submit]", f), "click", (e) => {
    e.preventDefault();
    if (!ready) { note.textContent = "Add a photo of the drawing first."; return; }
    const title = f.elements.title.value.trim(); if (!title) { note.textContent = "Give it a name."; f.elements.title.focus(); return; }
    const k = 420 / Math.max(cv.width, cv.height);
    store.list.unshift({ id: "n" + Date.now(), title, artist: f.elements.artist.value, src: cv.toDataURL("image/png"), ink: toInk(cv), w: cv.width * k, h: cv.height * k, skin: null, gone: false });
    store.changed(); list(); f.reset(); f.classList.remove("has-photo"); cv.hidden = true; ready = false;
    note.innerHTML = `“${esc(title)}” is up. <a href="/flash">See it on the wall</a>`;
  });
}

/* ── One page ── */
export function init(root = document) {
  const undo = [];
  const on = Object.assign((t, ev, f, o) => { t.addEventListener(ev, f, o); undo.push(() => t.removeEventListener(ev, f, o)); }, { undo: (f) => undo.push(f) });
  [hero, door, stuck, rails, reel, pickers, endless, look, map, deck, drift, guestForm, update].forEach((f) => f(root, on));
  const who = $("[data-page]", root)?.dataset.bookFor ?? root.dataset?.bookFor, a = site.artists[who];
  $("[data-book-label]").textContent = a?.booking.url && a.name !== "Name here" ? `Book ${a.first}` : "Book a tattoo";
  $(".book").hidden = who === "nobody"; // forms don't need a button floating over them
  $$("#booking li").forEach((li, i) => { li.style.order = who && Object.keys(site.artists)[i] === who ? -1 : 0; });
  onScroll();
  window.__pointAgain?.();
  return () => undo.forEach((f) => f());
}

/* ── Header, dialogs, pointer: once for the whole visit ── */
const top_ = $("[data-top]");
function onScroll() {
  const y = scrollY, bar = $(".preview-bar")?.offsetHeight ?? 0;
  top_.classList.toggle("is-stuck", y > bar);
  // The front page already shows the name in huge letters, so the small one waits until those have gone
  const big = $("[data-hero-name]"); top_.classList.toggle("is-bare", !!big && big.getBoundingClientRect().bottom > 70);
  // Artist pages already open with a booking button, so the floating one waits its turn
  $(".book").classList.toggle("is-waiting", !!$("[data-page]")?.dataset.bookFor && y < innerHeight * 0.55);
  const tb = top_.getBoundingClientRect(), mid = Math.max(tb.top, 0) + tb.height / 2;
  const under = $$("[data-tone]:not(dialog, [data-tone-here])").filter((s) => { const b = s.getBoundingClientRect(); return b.height && b.top <= mid && b.bottom > mid && !s.closest("[hidden]"); });
  top_.dataset.on = under.pop()?.dataset.tone ?? "light";
}
addEventListener("scroll", onScroll, { passive: true });

async function copy(b) {
  const text = b.dataset.copy, note = $(".copy-note", b); let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    // Some preview windows block the clipboard, so fall back to the old way
    const t = Object.assign(document.createElement("textarea"), { value: text }); t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
    try { ok = document.execCommand("copy"); } catch {} t.remove();
  }
  if (!ok) { const r = document.createRange(); r.selectNodeContents($(".copy-lines", b)); getSelection().removeAllRanges(); getSelection().addRange(r); }
  note.textContent = ok ? "Copied" : "Selected, now press Ctrl+C"; b.classList.add("is-done"); clearTimeout(b.t); b.t = setTimeout(() => { note.textContent = "Copy address"; b.classList.remove("is-done"); }, 2400);
}

document.addEventListener("click", (e) => {
  const cp = e.target.closest("[data-copy]"); if (cp) return copy(cp);
  const o = e.target.closest("[data-open]"); if (o) return $("#" + o.dataset.open).showModal();
  const d = e.target.closest("dialog");
  if (!d) return;
  const b = d.getBoundingClientRect(), outside = e.target === d && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom);
  if (e.target.closest("[data-close]") || outside) d.close();
});

if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const c = $(".cursor"), word = $(".cursor-word", c); let hit;
  const wake = () => document.documentElement.classList.add("has-cursor");
  const say = (el) => {
    const t = el?.closest?.("[data-word], a, button, label, summary, input, textarea, select");
    c.classList.toggle("is-off", !!t?.matches("input:not([type=checkbox]):not([type=file]), textarea, select"));
    const w = t?.dataset.word ?? "";
    if (w) word.textContent = w;
    c.classList.toggle("has-word", !!w); c.classList.toggle("on-dark", el?.closest?.("[data-tone], dialog")?.dataset.tone === "dark");
  };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") wake();
    // Open dialogs sit above everything else, so the pointer has to move in with them
    const home = $("dialog[open]") ?? document.body; if (c.parentElement !== home) home.append(c);
    c.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; if (e.target !== hit) say((hit = e.target));
  }, { passive: true });
  // The page can move under a pointer that's standing still
  let mx = -1, my = -1, due = 0;
  const again = () => { due = 0; if (mx < 0) return; const el = document.elementFromPoint(mx, my); if (el !== hit) say((hit = el)); };
  window.__pointAgain = () => { due ||= setTimeout(again, 60); };
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener("scroll", window.__pointAgain, { passive: true });
  addEventListener("pointerdown", () => c.classList.add("is-down"));
  addEventListener("pointerup", () => { c.classList.remove("is-down"); hit = null; window.__pointAgain(); });
  document.documentElement.addEventListener("pointerleave", () => c.classList.add("is-off"));
  document.documentElement.addEventListener("pointerenter", () => c.classList.remove("is-off"));
  $$("dialog").forEach((d) => d.addEventListener("close", () => { document.body.append(c); hit = null; }));
}

window.skintown = { init };
if (!window.__manual) init(document);
