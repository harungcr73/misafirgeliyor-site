/* Oynanabilir oda: eşyaları sakla, kapağı kapat, misafiri atlat. */
(() => {
  "use strict";
  const { P, ITEM, item, GUEST, guest, CUP, cupBack, cupFront, txt, S, INK, SARI, dark, alpha, lerp } = window.MG, M = window.Matter;
  const cv = document.getElementById("oda"), hero = document.getElementById("top"), x = cv.getContext("2d");
  const $ = id => document.getElementById(id), T = (a, b) => (document.documentElement.lang === "en" ? b : a), rnd = (a, b) => a + Math.random() * (b - a);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, F = 620;
  const ROOM = { salon: ["#f6d9a8", "#f2cf98", "#b97a4a", "#4fa696"], koy: ["#efe3cf", "#e6d6bb", "#8f5f3b", "#a8483c"], yatak: ["#d9d4f0", "#ccc5e8", "#a57a5a", "#c86b98"] };
  const LV = [
    { g: "hacer", oda: "salon", dolap: "ahsap", c: 0, k: 70, t: 45, e: "corap corap yastik tisort kot top ayi", n: "corap corap yastik tisort kot ayi" },
    { g: "dede", oda: "koy", dolap: "sandik", c: 0, k: 70, t: 45, e: "yastik kot corap corap terlik kitap kavanoz battaniye tencere karpuz", n: "yastik kot corap terlik kitap kavanoz tencere karpuz" },
    { g: "muzeyyen", oda: "yatak", dolap: "antika", c: 1, k: 70, t: 45, e: "ayi gitar battaniye corap corap tisort kot terlik yastik kitap kedi", n: "ayi gitar corap tisort kot terlik yastik kitap kedi" }
  ];
  const AD = { hacer: ["Kaynana Hacer", "Hacer the mother-in-law"], dede: ["Hilmi Dede", "Grandpa Hilmi"], muzeyyen: ["Komşu Müzeyyen", "Neighbour Müzeyyen"] };
  const TIP = {
    hacer: ["Ortada kalan her şeyi görür.", "She sees everything you leave out."],
    dede: ["Çorabı, terliği, kitabı seçemez. Ama bastonu halıdaki tümseği bulur.", "He can't make out socks, slippers or books. But his cane finds bumps in the rug."],
    muzeyyen: ["Dolap dolduysa hemen patlatır. Bir eşyayı pencereden atabilirsin.", "She sets off a full cupboard in no time. You can throw one thing out of the window."]
  };

  let W = 0, H = 0, sc = 1, ox = 0, oy = 0, L, lv = 0, g, eng, items = [], door, held = null, ptr = { x: 0, y: 0 }, phase = "bekle", left = 45, closed = false, tm = 0, run = 0, sus = 0;
  let dopen = 0, misafir = null, balon = null, dim = 0, dimTo = 0, ajar = 0, tea = null, wob = 0, burst = false, hint = null, shake = 0, tickS = -1, knock = 0, narrow = false, visible = true, walls = [], doorTo = null;

  function layout() {
    const r = hero.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), nw = r.width < 720;
    W = r.width; H = cv.clientHeight; cv.width = W * d; cv.height = H * d;
    const ch = nw !== narrow || !L; narrow = nw;
    L = nw ? { w: 760, kapi: 8, rug: [132, 402], sofa: null, park: 424, c0: 566, c1: 722, pen: [208, 210], saat: 480 } : { w: 1280, kapi: 20, rug: [165, 455], sofa: [485, 725], park: 775, c0: 1010, c1: 1215, pen: [232, 178], saat: 850 };
    const alt = 104; sc = Math.min(W / L.w, H / (nw ? 660 : 850)); ox = (W - L.w * sc) / 2; oy = H - (F + alt) * sc;
    x.setTransform(d, 0, 0, d, 0, 0);
    if (ch) setup();
  }
  const cup = () => ({ tur: g.dolap, x0: L.c0, x1: L.c1, F, boy: narrow ? Math.max(265, CUP[g.dolap].boy) : CUP[g.dolap].boy });

  function wall(a, b, w, h, o = {}) { return M.Bodies.rectangle(a + w / 2, b + h / 2, w, h, { isStatic: true, friction: .7, ...o }); }
  function setup() {
    g = LV[lv]; run++; S.hush();
    phase = "bekle"; left = g.t; closed = false; sus = 0; dopen = 0; misafir = null; balon = null; dimTo = dim = 0; ajar = 0; tea = null; burst = false; held = null; shake = 0; tickS = -1; knock = 0; doorTo = null;
    eng = M.Engine.create({ gravity: { x: 0, y: 1.5 }, positionIterations: 10, velocityIterations: 8 });
    const c = cup();
    walls = [wall(-200, F, L.w + 400, 200), wall(-60, -500, 60 + L.kapi + (narrow ? 16 : -6), 1200), wall(L.c1, F - c.boy - 700, 200, c.boy + 760), wall(L.c0 - 12, F - c.boy - 40, 300, 40), wall(-200, -260, L.w + 400, 60)];
    if (L.sofa) walls.push(wall(L.sofa[0], F - 78, L.sofa[1] - L.sofa[0], 70), wall(L.sofa[0] + 6, F - 150, L.sofa[1] - L.sofa[0] - 12, 60, { isSensor: true }));
    door = M.Bodies.rectangle(L.park, F - c.boy / 2, 28, c.boy, { isStatic: true, friction: .1 });
    door.tx = L.park;
    M.Composite.add(eng.world, [...walls, door]);
    items = [];
    const list = (narrow ? g.n : g.e).split(" "), tint = { yastik: ["#5bb5c9", "#c86bd1"], corap: ["#e85d75", "#5fa8d3"] }, cnt = {};
    list.forEach((id, i) => {
      const [w, h, ince, col, cir] = ITEM[id], px = lerp(L.kapi + 130, L.park - 80, ((i * 5) % list.length + .5) / list.length), py = 440 - (i % 3) * 130, o = { friction: .6, restitution: id === "top" ? .5 : .06, frictionAir: .012, density: .0009, angle: rnd(-.5, .5) };
      const b = cir ? M.Bodies.circle(px, py, w / 2, o) : M.Bodies.rectangle(px, py, w, h, { ...o, chamfer: { radius: Math.min(w, h) * .18 } });
      const n = (cnt[id] = (cnt[id] || 0) + 1) - 1;
      const it = { id, w, h, ince, col: (tint[id] || [col])[n] || col, alan: w * h * (cir ? .785 : 1) * (id === "gitar" ? .8 : 1), b, yer: "", jig: 0 };
      items.push(it); M.Composite.add(eng.world, b);
    });
    for (let i = 0; i < 150; i++) M.Engine.update(eng, 1000 / 60);
    hud(); ui();
  }

  /* ---- kurallar ---- */
  const inCup = it => it.yer === "" && it.b.position.x > door.position.x;
  const load = () => items.filter(it => it.yer === "dolap" || (!closed && inCup(it))).reduce((a, it) => a + it.alan, 0);
  const cupA = () => { const c = cup(); return (c.x1 - c.x0) * c.boy; };
  const press = () => Math.max(0, (load() / cupA() - .3) / .47);
  const limit = () => GUEST[g.g].pat * CUP[g.dolap].pat;
  const rugH = px => items.reduce((a, it) => { if (it.yer !== "hali") return a; const d = Math.abs(px - it.hx) / (it.w * .5 + 26); return d < 1 ? a + it.ince * Math.min(1, 1.5 * (1 - d * d)) : a; }, 0);
  const takil = () => GUEST[g.g].takil * (narrow ? 1.25 : 1);
  const rugMax = () => { let m = 0, at = 0; for (let q = L.rug[0]; q <= L.rug[1]; q += 6) { const h = rugH(q); if (h > m) { m = h; at = q; } } return [at, m]; };
  const sofaUse = () => items.filter(i => i.yer === "koltuk").reduce((a, i) => a + i.ince, 0);
  const winUse = () => items.filter(i => i.yer === "cam").length;
  const ortada = () => items.filter(it => it.yer === "" && (closed || !inCup(it))).length;
  function say(t, c, s = 1.6) { hint = { t, x: c[0], y: c[1], s }; }

  function hide(it, yer) { it.yer = yer; it.b.vx = 0; M.Composite.remove(eng.world, it.b); }
  function show(it, px, py) { it.yer = ""; M.Body.setPosition(it.b, { x: px, y: py }); M.Body.setVelocity(it.b, { x: 0, y: 0 }); M.Body.setAngularVelocity(it.b, 0); M.Composite.add(eng.world, it.b); }
  const near = (a, b, c, d) => ptr.x > a && ptr.x < b && ptr.y > c && ptr.y < d;

  function pick(px, py) {
    let best = null, bd = 1e9; const pad = (narrow ? 26 : 14);
    for (const it of items) if (it.yer === "") {
      const dx = px - it.b.position.x, dy = py - it.b.position.y, c = Math.cos(-it.b.angle), s = Math.sin(-it.b.angle), lx = Math.abs(dx * c - dy * s), ly = Math.abs(dx * s + dy * c);
      if (lx < it.w / 2 + pad && ly < it.h / 2 + pad) { const d = Math.max(lx - it.w / 2, ly - it.h / 2, 0) * 10 + Math.hypot(dx, dy); if (d < bd) { bd = d; best = it; } }
    }
    return best;
  }
  function start() { if (phase !== "bekle") return; phase = "sakla"; ui(); S.play("zil", .5); setTimeout(() => phase === "sakla" && soyle(g.g, "kapi1", true), 900); }

  function down(px, py) {
    ptr = { x: px, y: py }; S.wake();
    if (phase !== "bekle" && phase !== "sakla") return false;
    const c = cup();
    if (closed && px > L.c0 - 30 && px < L.c1 + 40 && py > F - c.boy) { closed = false; door.tx = L.c0 - 60; items.filter(i => i.yer === "dolap").forEach(it => show(it, it.b.position.x, it.b.position.y)); S.play("mentese", .5); start(); return true; }
    const it = pick(px, py);
    if (it) { held = it; it.b.collisionFilter.mask = 0; S.play(it.id === "kedi" ? "miyav1" : "al", .5); start(); return true; }
    if (!closed && Math.abs(px - door.position.x) < (narrow ? 46 : 36) && py > F - c.boy - 20 && py < F + 20) { doorTo = px - door.position.x; S.play("gicir1", .35); start(); return true; }
    const rh = items.filter(i => i.yer === "hali").sort((a, b) => Math.abs(a.hx - px) - Math.abs(b.hx - px))[0];
    if (rh && Math.abs(rh.hx - px) < 90 && py > F - 70 && py < F + 40) { show(rh, px, F - 60); held = rh; rh.b.collisionFilter.mask = 0; S.play("pat1", .4); return true; }
    const kh = L.sofa && items.filter(i => i.yer === "koltuk").pop();
    if (kh && px > L.sofa[0] && px < L.sofa[1] && py > F - 40 && py < F + 40) { show(kh, px, F - 110); held = kh; kh.b.collisionFilter.mask = 0; return true; }
    return false;
  }
  function up() {
    if (held) {
      const it = held; held = null; it.b.collisionFilter.mask = 0xffffffff; const v = it.b.velocity, sp = Math.hypot(v.x, v.y); if (sp > 14) M.Body.setVelocity(it.b, { x: v.x / sp * 14, y: v.y / sp * 14 });
      const [pw, ph] = [176, 176];
      if (g.c && near(L.pen[0], L.pen[0] + pw, L.pen[1], L.pen[1] + ph)) {
        if (it.id === "kedi") { say(T("Kedi olmaz!", "Not the cat!"), [L.pen[0] + 88, L.pen[1]]); S.play("miyav2", .6); }
        else if (winUse() < g.c) { hide(it, "cam"); S.play("islik", .5); say(T("Uçtu gitti!", "Gone!"), [L.pen[0] + 88, L.pen[1] - 10]); }
        else { say(T("Bir tane yeter", "Only one"), [L.pen[0] + 88, L.pen[1]]); S.play("hata", .4); }
      } else if (near(L.rug[0] - 8, L.rug[1] + 8, F - 46, F + 90)) {
        if (it.ince <= 26) { it.hx = Math.max(L.rug[0] + it.w * .45, Math.min(L.rug[1] - it.w * .45, ptr.x)); hide(it, "hali"); S.play("pat2", .5); if (rugMax()[1] > takil()) say(T("Tümsek çok yüksek!", "That bump is too high!"), [it.hx, F - 70]); }
        else { say(T("Bu halıya sığmaz", "Too thick for the rug"), [ptr.x, F - 90]); M.Body.setPosition(it.b, { x: it.b.position.x, y: F - it.h / 2 - 20 }); S.play("hata", .4); }
      } else if (L.sofa && near(L.sofa[0], L.sofa[1], F - 46, F + 90)) {
        if (sofaUse() + it.ince <= g.k) { hide(it, "koltuk"); it.sx = Math.max(L.sofa[0] + 30, Math.min(L.sofa[1] - 40, ptr.x)); S.play("pat1", .5); }
        else { say(T("Koltuğun altı doldu", "No more room under the sofa"), [605, F - 180]); M.Body.setPosition(it.b, { x: 605, y: F - 180 }); S.play("hata", .4); }
      }
      if (it.yer === "") { const c = cup(); /* duvar içinde bırakma */ const p = it.b.position; M.Body.setPosition(it.b, { x: Math.max(L.kapi + it.w / 2 + 4, Math.min(L.c1 - it.w / 2 - 4, p.x)), y: Math.min(F - Math.min(it.w, it.h) / 2 - 2, p.x > L.c0 - 20 ? Math.max(p.y, F - c.boy + it.h / 2 + 4) : p.y) }); }
      hud();
    }
    if (doorTo !== null) { doorTo = null; if (door.position.x > L.c0 - 34) tryClose(); }
  }
  function tryClose() {
    const c = load() / cupA();
    if (c > 1) { door.tx = L.c0 - 90; say(T("Kapanmıyor, birini çıkar!", "It won't shut, take something out!"), [L.c0 - 40, F - cup().boy - 60]); S.play("boing1", .5); shake = 6; return; }
    items.filter(it => it.yer === "" && it.b.position.x > L.c0 - 16).forEach(it => hide(it, "dolap"));
    closed = true; door.tx = L.c0; M.Body.setPosition(door, { x: L.c0, y: door.position.y }); S.play("kapak", .7); shake = 4;
    if (press() > limit()) { say(T("Çok doldu, patlayabilir!", "Too full, it may burst!"), [L.c0 - 30, F - cup().boy - 60], 2.4); S.play("gicir2", .5); }
    hud();
  }

  /* ---- misafir ---- */
  const wait = (s, r) => new Promise((ok, no) => { const f = tm + s, id = r; const q = () => (id !== run ? no("iptal") : tm >= f ? ok() : setTimeout(q, 30)); q(); });
  async function soyle(k, key, kapida) {
    const r = run, s = window.MG_SOZ[k][key]; if (!s) return; const d = S.on ? await S.say(k, key) : 0; if (r !== run) return;
    balon = { t: s, kapida, bit: tm + Math.max(d, 1.3) + .25 }; return balon.bit - tm;
  }
  async function de(key, r) { const d = await soyle(g.g, key); if (r !== run) throw "iptal"; await wait(d || 1.5, r); }
  async function yuru(hx, r) {
    const m = misafir; m.moving = true; m.facing = hx < m.x ? -1 : 1;
    while (Math.abs(m.x - hx) > 6) { await wait(.016, r); }
    m.moving = false;
  }
  async function visit() {
    if (phase !== "sakla") return; const r = run; if (held) up(); if (doorTo !== null) up(); phase = "gez"; ui(); balon = null;
    if (!closed && door.position.x > L.c0 - 60) tryClose();
    S.play("kapi", .7); misafir = { kisi: g.g, x: L.kapi + 70, tm: 0, walk: 0, moving: false, mood: 0, facing: 1, agiz: 0, uzan: 0, bak: 0, dizzy: false, rot: 0, hx: 0 };
    try {
      while (dopen < 1) await wait(.02, r);
      await de(Math.random() < .5 ? "gir1" : "gir2", r);
      let gor = items.filter(it => it.yer === "" && it.w * it.h >= GUEST[g.g].gor).sort((a, b) => a.b.position.x - b.b.position.x);
      if (!closed && !gor.length) gor = [];
      const say3 = gor.slice(0, 3); let n = 0;
      const [bx, bh] = rugMax(); let halidan = bh < 12;
      const hali = async () => {
        if (halidan) return; halidan = true; await yuru(bx, r);
        if (bh > takil()) {
          misafir.dizzy = true; misafir.moving = false; S.play("vur1", .7); shake = 10; misafir.dus = 1; await de("takil", r); await wait(.3, r); misafir.dus = 0; misafir.dizzy = false; misafir.mood = 1; sus += 45; hud(); await de("takil2", r);
        } else if (bh > takil() * .7) { misafir.mood = 1; sus += 8; hud(); await de("kabar", r); }
      };
      for (const it of say3) {
        const ix = Math.max(L.kapi + 70, Math.min(L.c0 - 70, it.b.position.x - 70)); if (ix > bx) await hali();
        await yuru(ix, r); misafir.facing = 1; misafir.mood = 2; sus += 26; hud(); await de("gor" + (n++ + 1), r); misafir.mood = 1;
        if (sus >= 100) break;
      }
      sus += Math.max(0, gor.length - 3) * 14; hud(); await hali();
      if (sus < 100) {
        if (!gor.length && sus < 10) await de("temiz", r);
        await yuru(L.c0 - 84, r); misafir.facing = 1;
        if (closed) {
          dimTo = 1; misafir.bak = 1; S.play("gerilim", .4); await de("acsam", r); misafir.hu = 1; S.play("kulp", .6);
          const pat = press() / limit(); tea = { t: 0, son: 4.2, y: Math.max(.09, .19 - lv * .035), h: 3.3 + lv * .7, r: 0 }; ui();
          while (tea.r === 0 && tea.t < tea.son) await wait(.03, r);
          const ok = tea.r > 0; if (tea.r <= 0) sus += 6; tea = null; ui(); hud();
          if (ok) { misafir.hu = 0; S.play("basari", .5); await de("vaz", r); }
          else {
            ajar = .35; S.play("mentese", .6); await wait(.5, r);
            if (pat > 1) { await patlat(r); }
            else { ajar = 1; await wait(.4, r); await de(items.some(i => i.id === "kedi" && i.yer === "dolap") ? "kedi" : "tamam", r); if (items.some(i => i.id === "kedi" && i.yer === "dolap")) sus += 12; ajar = 0; misafir.hu = 0; S.play("kapak", .6); }
          }
          dimTo = 0; misafir.bak = 0;
        } else await de("oz", r);
      }
      const y = sus >= 100 ? 0 : sus >= 50 ? 1 : sus > 5 ? 2 : 3; misafir.mood = y ? 0 : 1;
      await yuru(L.w * (narrow ? .42 : .47), r); await de("son" + y, r); bitir(y);
    } catch (e) { if (e !== "iptal") throw e; }
  }
  async function patlat(r) {
    burst = true; closed = false; ajar = 0; shake = 22; dimTo = 0; sus = 100; hud(); S.play("patla", .9);
    door.fly = { vx: -9, vy: -14, rot: 0, vr: -.09 }; M.Composite.remove(eng.world, door);
    items.filter(i => i.yer === "dolap").forEach(it => { show(it, rnd(L.c0 + 20, L.c1 - 50), rnd(F - 220, F - 40)); M.Body.setVelocity(it.b, { x: rnd(-24, -12), y: rnd(-18, -5) }); M.Body.setAngularVelocity(it.b, rnd(-.3, .3)); });
    misafir.dizzy = true; misafir.dus = 1; misafir.hu = 0; await wait(.7, r); await de("ses", r); await de("patla", r); misafir.dus = 0; await wait(.5, r); misafir.dizzy = false;
  }
  function bitir(y) {
    phase = "bitti"; balon = null; $("sonuc").hidden = false;
    $("yildiz").innerHTML = [0, 1, 2].map(i => `<svg viewBox="-20 -20 40 40" class="${i < y ? "on" : ""}" aria-hidden="true"><path d="M0-17 5-6 17-5 8 4 11 16 0 9-11 16-8 4-17-5-5-6Z"/></svg>`).join("");
    for (let i = 0; i < y; i++) setTimeout(() => S.play("yildiz", .5, 1 + i * .12), 200 + i * 220);
    const t = y === 3 ? T("Hiçbir şey anlamadı!", "Not a clue!") : y ? T("Kurtardın", "You got away with it") : burst ? T("Dolap patladı!", "The cupboard burst!") : T("Yakalandın!", "Caught!");
    $("sonuc-t").textContent = t; $("sonuc-p").textContent = "“" + window.MG_SOZ[g.g]["son" + y][T(0, 1)] + "”";
    const son = lv === LV.length - 1; $("ileri").hidden = !y || son; $("ileri").textContent = !son ? T(`Sıradaki: ${AD[LV[lv + 1].g][0]}`, `Next: ${AD[LV[lv + 1].g][1]}`) : "";
    $("indir-hero").hidden = !(y && son); $("tekrar").className = y ? "btn line" : "btn"; ui(); ($("ileri").hidden ? $("tekrar") : $("ileri")).focus({ preventScroll: true });
  }

  /* ---- arayüz ---- */
  function hud() {
    const o = ortada(), s = phase === "sakla" || phase === "bekle";
    $("sayac").textContent = s ? Math.ceil(left) : ""; $("sayac").classList.toggle("az", left < 11 && phase === "sakla");
    $("kalan").textContent = s ? T(`Ortada: ${o}`, `Left out: ${o}`) : T("Şüphe", "Suspicion"); $("suphe").hidden = s; $("suphe").firstElementChild.style.width = Math.min(100, sus) + "%";
  }
  function ui() {
    hero.dataset.phase = phase; $("ac").hidden = phase !== "sakla"; $("cay").hidden = !tea; if (phase !== "bitti") $("sonuc").hidden = true;
    $("kim").textContent = AD[g.g][T(0, 1)]; $("ipucu").textContent = TIP[g.g][T(0, 1)];
    document.querySelectorAll("[data-lv]").forEach((b, i) => b.setAttribute("aria-pressed", String(i === lv)));
    hero.style.setProperty("--duvar", ROOM[g.oda][0]);
  }
  window.MG_REFRESH = () => { ui(); hud(); if (phase === "bitti") $("ileri").textContent = lv < 2 ? T(`Sıradaki: ${AD[LV[lv + 1].g][0]}`, `Next: ${AD[LV[lv + 1].g][1]}`) : ""; };
  const git = n => { lv = n; setup(); };
  $("ac").onclick = () => visit(); $("tekrar").onclick = () => { S.wake(); setup(); }; $("ileri").onclick = () => { S.wake(); git(lv + 1); };
  document.querySelectorAll("[data-lv]").forEach((b, i) => (b.onclick = () => { S.wake(); git(i); }));
  const cayBas = () => { if (!tea || tea.r) return; const v = .5 + .5 * Math.sin(tea.t * tea.h - Math.PI / 2); tea.r = Math.abs(v - .5) < tea.y ? 1 : -1; S.play(tea.r > 0 ? "bardak" : "hata", .7); };
  $("cay").onclick = cayBas; $("sessiz").onclick = e => { S.wake(); S.mute(S.on); e.currentTarget.setAttribute("aria-pressed", String(!S.on)); };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / sc, (e.clientY - r.top - oy) / sc]; };
  let pid = null;
  cv.addEventListener("pointerdown", e => { if (pid !== null) return; if (down(...at(e))) { pid = e.pointerId; try { cv.setPointerCapture(pid); } catch {} e.preventDefault(); } });
  cv.addEventListener("pointermove", e => { const [a, b] = at(e); if (e.pointerId === pid) ptr = { x: a, y: b }; else if (e.pointerType === "mouse") cv.style.cursor = (phase === "sakla" || phase === "bekle") && (pick(a, b) || Math.abs(a - door.position.x) < 36) ? "grab" : "default"; });
  const end = e => { if (e.pointerId === pid) { pid = null; up(); } }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  /* eşya ya da kapı üstündeyken sayfa kaymasın, boş duvarda kaysın */
  cv.addEventListener("touchstart", e => { if (pid !== null || held || doorTo !== null) e.preventDefault(); }, { passive: false });
  cv.addEventListener("touchmove", e => { if (pid !== null) e.preventDefault(); }, { passive: false });

  /* ---- adım ---- */
  function step(dt) {
    tm += dt; wob += dt; shake = Math.max(0, shake - dt * 30); knock = Math.max(0, knock - dt * 2.4); dim += (dimTo - dim) * Math.min(1, dt * 4); if (hint && (hint.s -= dt) <= 0) hint = null; if (balon && tm > balon.bit) balon = null;
    if (phase === "sakla") {
      left -= dt; const s = Math.ceil(left); if (s !== tickS) { tickS = s; hud(); if (left < 11) { S.play("kalp", .7); if (s % 4 === 0) { S.play("vur1", .6); knock = 1; } } if (s === 14) soyle(g.g, "kapi2", true); if (s === 6) soyle(g.g, "kapi3", true); }
      if (left <= 0) visit();
    } else if (phase !== "bekle") dopen = Math.min(1, dopen + dt * 2.5);
    if (held) { const b = held.b, k = .32; let dx = (ptr.x - b.position.x) * k, dy = (Math.min(ptr.y, F - 14) - b.position.y) * k; const q = Math.hypot(dx, dy); if (q > 40) { dx *= 40 / q; dy *= 40 / q; } M.Body.setVelocity(b, { x: dx, y: dy }); M.Body.setAngularVelocity(b, -b.angle * .15); }
    if (!burst) {
      if (doorTo !== null) { const free = L.c1 - load() / (cup().boy * 1.02), max = Math.min(L.c0, Math.max(L.park, free)); door.tx = Math.max(L.park, Math.min(max, ptr.x - doorTo)); if (ptr.x - doorTo > max + 30 && max < L.c0) { if (!hint) say(T("Sıkıştı!", "Jammed!"), [max, F - cup().boy - 60], .6); shake = Math.max(shake, 2); } }
      const d = door.tx - door.position.x, v = Math.max(-16, Math.min(12, d * .35)); if (Math.abs(d) > .1) { M.Body.setVelocity(door, { x: v, y: 0 }); M.Body.setPosition(door, { x: door.position.x + v, y: door.position.y }); }
    } else if (door.fly) { const f = door.fly; f.vy += .6; door.position.x += f.vx; door.position.y += f.vy; f.rot += f.vr; if (door.position.y > 1200) door.fly = null; }
    M.Engine.update(eng, 1000 / 60);
    const c = cup();
    for (const it of items) if (it.yer === "" && it !== held) { const p = it.b.position; if (p.y > F + 60 || p.x < -60 || p.x > L.w + 200 || p.y < -400) { M.Body.setPosition(it.b, { x: L.kapi + 260, y: 300 }); M.Body.setVelocity(it.b, { x: 0, y: 0 }); } else if (!closed && !burst && p.x > door.position.x && p.x - it.w * .3 < door.position.x + 14) M.Body.setPosition(it.b, { x: p.x + 1.5, y: p.y }); }
    if (misafir) { const m = misafir; m.tm = tm; if (m.moving) { const sp = GUEST[g.g].hiz * 1.25; m.x += m.facing * sp * dt; m.walk += dt * sp * .05; } m.agiz = lerp(m.agiz, balon && !balon.kapida ? (S.on ? S.mouth() : Math.abs(Math.sin(tm * 17))) : 0, .5); m.uzan = lerp(m.uzan, m.hu || 0, .1); m.rot = lerp(m.rot, m.dus ? -1.45 : 0, .16); }
    if (tea) tea.t += dt;
  }

  /* ---- çizim ---- */
  function draw() {
    const p = P(x), R = ROOM[g.oda], X0 = -ox / sc - 20, X1 = X0 + W / sc + 40, Y0 = -oy / sc - 20, c = cup();
    x.save(); x.translate(ox + rnd(-shake, shake) * (calm ? 0 : .5), oy + rnd(-shake, shake) * (calm ? 0 : .5)); x.scale(sc, sc);
    p.rect(X0, Y0, X1 - X0, F - Y0, R[0]);
    if (g.oda === "koy") for (let y = 20 - 75 * 12; y < 460; y += 75) p.line(X0, y, X1, y, R[1], 7); else for (let q = Math.floor(X0 / 80) * 80; q < X1; q += 80) p.rect(q, Y0, 40, F - Y0, R[1]);
    const lam = dark(R[0], .1); p.rect(X0, 470, X1 - X0, F - 470, lam); for (let q = Math.floor(X0 / 92) * 92; q < X1; q += 92) p.srect(q + 12, 492, 68, 96, dark(lam, .07), 4);
    p.rect(X0, 462, X1 - X0, 12, "#fff4de"); p.line(X0, 475, X1, 475, alpha(INK, .18), 3); p.rect(X0, F - 16, X1 - X0, 16, "#fff4de");
    p.rect(X0, F, X1 - X0, 260, R[2]); const zk = dark(R[2], .18); for (let i = 0; i < 5; i++) { p.line(X0, F + 22 + i * 26, X1, F + 22 + i * 26, zk, 3); for (let q = Math.floor(X0 / 190) * 190 + (i % 2) * 90; q < X1; q += 190) p.line(q, F + i * 26 - 4, q, F + 22 + i * 26, zk, 3); }
    const gr = x.createLinearGradient(0, F, 0, F + 26); gr.addColorStop(0, alpha(INK, .28)); gr.addColorStop(1, alpha(INK, 0)); p.rect(X0, F, X1 - X0, 26, gr);
    /* pencere */
    const [px, py] = L.pen; p.poly([[px + 18, py + 174], [px + 158, py + 174], [px + 330, F], [px + 390, F + 100], [px + 98, F + 100], [px + 98, F]], "rgba(255,242,179,.13)");
    p.rect(px, py, 176, 176, "#fff"); p.rect(px + 10, py + 10, 156, 156, "#a8dcf0"); p.dot(px + 128, py + 48, 15, "#fff3b0"); p.rect(px + 12, py + 138, 152, 26, "#8cc98a");
    if (g.c) { for (const q of [px - 20, px + 160]) p.poly([[q, py - 8], [q + 36, py + 6], [q + 36, py + 172], [q, py + 186]], "rgba(255,255,255,.75)"); txt(x, `${winUse()}/${g.c}`, px + 88, py + 100, 38, winUse() < g.c ? "#8be28b" : "#ff8c69"); }
    else { p.rect(px + 84, py + 10, 8, 156, "#fff"); p.rect(px - 14, py - 12, 40, 206, R[3]); p.rect(px + 150, py - 12, 40, 206, R[3]); }
    /* saat, tablo, saksı */
    p.dot(L.saat, 250, 42, INK); p.dot(L.saat, 250, 36, "#fff"); { const a = -Math.PI / 2 - left * .105; p.line(L.saat, 250, L.saat + Math.cos(a) * 28, 250 + Math.sin(a) * 28, left < 11 ? "#ef476f" : INK, 5); p.dot(L.saat, 250, 5, INK); }
    if (!narrow) {
      if (g.oda === "salon") { p.rect(540, 210, 130, 96, INK); p.rect(548, 218, 114, 80, "#cdeac0"); p.dot(605, 272, 22, "#f2c19c"); p.dot(605, 252, 18, "#b9b4c2"); p.rect(548, 290, 114, 8, "#cdeac0"); }
      else if (g.oda === "koy") { p.box(520, 214, 170, 100, "#a8483c", 4); for (let i = 0; i < 5; i++) p.poly([[530 + i * 30, 264], [545 + i * 30, 236], [560 + i * 30, 264], [545 + i * 30, 292]], i % 2 ? SARI : "#fff4de"); }
      else { p.dot(605, 250, 56, INK); p.dot(605, 250, 50, "#e8f6ff"); p.line(580, 270, 625, 222, "#fff", 9); }
    }
    /* sokak kapısı */
    const kx = L.kapi, w = 120 * (1 - dopen * .85), u = w / 120, sx = Math.sin(wob * 55) * 5 * knock; p.rect(kx - 8, 340, 136, 280, INK); p.rect(kx, 348, 120, 272, "#8fd3f4"); p.dot(kx + 80, 390, 18, "#fff3b0"); p.rect(kx, 570, 120, 50, "#8cc98a");
    p.rect(kx + sx, 348, w, 272, "#7a4a2b"); p.srect(kx + sx + 14 * u, 520, 92 * u, 84, "#5f3820", 5); p.rect(kx + sx + 14 * u, 364, 92 * u, 104, INK); p.rect(kx + sx + 19 * u, 369, 82 * u, 94, "#d9eef5");
    if (dopen < .1) { const yk = phase === "bekle" ? .35 : Math.max(.35, Math.min(1, (22 - left) / 12)), gx = kx + 60 + sx + Math.sin(wob * 1.7) * 9, gy = 424 - yk * 6; x.save(); x.beginPath(); x.rect(kx + sx + 19, 369, 82, 94); x.clip(); p.dot(gx, gy, 14 + yk * 12, alpha(INK, .2 + yk * .5)); p.rect(gx - 16 - yk * 16, gy + 14 + yk * 6, 32 + yk * 32, 60, alpha(INK, .2 + yk * .5)); x.restore(); }
    for (let i = 0; i < 3; i++) p.line(kx + sx + (26 + i * 26) * u, 456, kx + sx + (44 + i * 26) * u, 376, "rgba(255,255,255,.35)", 3);
    p.line(kx + sx + w * .88, 496, kx + sx + w * .88 - 20 * u, 496, INK, 9); p.line(kx + sx + w * .88, 496, kx + sx + w * .88 - 20 * u, 496, SARI, 5);
    /* gölgeler, dolap içi */
    for (const it of items) if (it.yer === "" && !inCup(it)) { const k = Math.max(.15, 1 - (F - it.b.position.y) / 480); x.save(); x.translate(it.b.position.x, F + 5); x.scale(1, .17); p.dot(0, 0, Math.max(it.w, it.h) * .6 * (1.4 - k * .4), alpha(INK, .26 * k)); x.restore(); }
    cupBack(x, c);
    /* koltuk */
    if (L.sofa) {
      const [a, b] = L.sofa, k = R[3], lift = 10; p.rect(a + 8, F - 30 - lift, b - a - 16, 30 + lift, alpha(INK, .85));
      for (const it of items) if (it.yer === "koltuk") { p.dot(it.sx, F - 6, 9, it.col); p.dot(it.sx + 13, F - 5, 7, dark(it.col, .2)); }
      for (const q of [a + 12, b - 26]) p.rect(q, F - 16 - lift, 14, 16 + lift, "#6b3e1e"); p.box(a + 6, F - 158 - lift, b - a - 12, 120, dark(k, .18), 22); p.box(a, F - 78 - lift, b - a, 66, k, 16); p.line(605, F - 74 - lift, 605, F - 16 - lift, INK, 3);
    }
    /* halı */
    { const pts = []; for (let q = L.rug[0]; q <= L.rug[1]; q += 5) pts.push([q, F - 9 - rugH(q)]); const [mx, mh] = rugMax(), hot = mh > takil(); p.poly([...pts, [L.rug[1], F + 6], [L.rug[0], F + 6]], hot ? "#e0352b" : "#c1443c"); x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); for (let i = 4; i < pts.length - 2; i += 7) p.dot(pts[i][0], pts[i][1] + 8, 4, SARI); for (const q of [L.rug[0], L.rug[1]]) for (let k = 0; k < 3; k++) p.line(q, F - 6 + k * 4, q + (q === L.rug[0] ? -10 : 10), F - 6 + k * 4, SARI, 2); if (hot && phase === "sakla") txt(x, "!", mx, F - 24 - mh, 44, "#ff5a4d"); }
    if (!closed && !burst) p.line(L.park - 14, F - c.boy - 2, L.c0, F - c.boy - 2, alpha(INK, .45), 6);
    /* sıra: eşyalar, dolap önü, kapak, misafir */
    const put = it => { x.save(); x.translate(it.b.position.x, it.b.position.y); x.rotate(it.b.angle); item(x, it.id, it === held, it.col); x.restore(); };
    items.forEach(it => it.yer === "" && it !== held && put(it));
    cupFront(x, c, closed, press() / limit(), wob, ajar, closed && [T("Basınç", "Pressure"), T("%", "") + Math.round(press() * 100) + T("", "%"), T("sınır %", "limit ") + Math.round(limit() * 100) + T("", "%")]);
    if (!closed) { x.save(); x.translate(door.position.x, door.position.y); if (door.fly) x.rotate(door.fly.rot); if (!burst || door.fly) { p.box(-14, -c.boy / 2, 28, c.boy, CUP[g.dolap].r[1], 6); p.dot(0, 0, 9, SARI); if ((phase === "bekle" || phase === "sakla") && doorTo === null) { const o = 20 + (calm ? 0 : Math.sin(wob * 5) * 6); for (const y of [-60, 60]) p.poly([[o, y - 15], [o + 20, y], [o, y + 15]], SARI, 3); } } x.restore(); }
    if (dim > .02) { const gd = x.createRadialGradient(L.c0 - 40, 440, 120, L.c0 - 40, 440, 640); gd.addColorStop(0, "rgba(13,5,26,0)"); gd.addColorStop(1, `rgba(13,5,26,${dim * .82})`); p.rect(X0, Y0, X1 - X0, F + 300 - Y0, gd); }
    if (misafir) { x.save(); x.translate(misafir.x, F + 4); x.scale(1.12, 1.12); guest(x, misafir); x.restore(); }
    if (held) put(held);
    if (tea) { const bw = Math.min(420, L.w - 60), bx = Math.min(L.c0 - 40, L.w - bw / 2 - 30) - bw / 2, by = F + 30, v = .5 + .5 * Math.sin(tea.t * tea.h - Math.PI / 2); p.box(bx, by, bw, 34, "#c0392b", 8, 5); p.rect(bx + bw * (.5 - tea.y), by + 5, bw * tea.y * 2, 24, "#3fbf6c"); p.rect(bx + 6 + (bw - 12) * v - 6, by - 8, 12, 50, INK); p.rect(bx + 6 + (bw - 12) * v - 2.5, by - 5, 5, 44, "#fff"); }
    if (balon) bubble(p, balon.t[T(0, 1)], balon.kapida ? L.kapi + 60 : misafir ? misafir.x : 100, balon.kapida ? 330 : misafir && misafir.dus > .5 ? 470 : F - 270, X0, X1);
    if (hint) txt(x, hint.t, Math.max(X0 + 200, Math.min(X1 - 200, hint.x)), hint.y - (1.6 - Math.min(1.6, hint.s)) * 14, 28, "#fff");
    x.restore();
    if (phase === "sakla" && left < 11) { const k = (1 - left / 11) * .55 * (calm ? .7 : .6 + .4 * Math.abs(Math.sin(wob * (4 + (11 - left) * .3)))), gd = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .7); gd.addColorStop(0, "rgba(190,5,20,0)"); gd.addColorStop(1, `rgba(190,5,20,${k})`); x.fillStyle = gd; x.fillRect(0, 0, W, H); }
  }
  function bubble(p, s, tx, ty, X0, X1) {
    const size = narrow ? 30 : 26, mw = narrow ? 520 : 560; x.font = `${size}px "Russo One",sans-serif`; const ls = []; let l = "";
    for (const w of s.split(" ")) { if (l && x.measureText(l + " " + w).width > mw) { ls.push(l); l = w; } else l = l ? l + " " + w : w; } ls.push(l);
    const w = Math.max(...ls.map(q => x.measureText(q).width)) + 36, h = ls.length * size * 1.2 + 22, bx = Math.max(X0 + 32, Math.min(X1 - w - 32, tx - w / 2)), by = ty - h - 22;
    p.poly([[tx - 14, by + h - 4], [tx + 14, by + h - 4], [tx + 4, by + h + 22]], "#fff", 4); p.box(bx, by, w, h, "#fff", 18, 4); p.poly([[tx - 11, by + h - 6], [tx + 11, by + h - 6], [tx + 3, by + h + 14]], "#fff");
    x.fillStyle = INK; x.textAlign = "left"; ls.forEach((q, i) => x.fillText(q, bx + 18, by + 11 + size * .95 + i * size * 1.2));
  }

  let last = 0, acc = 0;
  function loop(t) { const dt = Math.min(.1, (t - last) / 1000); last = t; if (visible && !document.hidden) { acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 5) { acc -= 1 / 60; step(1 / 60); } if (n >= 5) acc = 0; draw(); } requestAnimationFrame(loop); }
  new IntersectionObserver(e => (visible = e[0].isIntersecting)).observe(cv);
  new ResizeObserver(layout).observe(hero);
  layout(); requestAnimationFrame(loop);
  document.fonts && document.fonts.load('20px "Russo One"', "MİSAFİRşğ").catch(() => {});
  /* deneme için */
  window.MG_T = { st: () => ({ phase, lv, left, closed, sus, press: press(), limit: limit(), ortada: ortada(), door: door.position.x, tea: !!tea, run, L, sc, ox, oy, rug: rugMax()[1], items: items.map(i => ({ id: i.id, yer: i.yer, x: i.b.position.x, y: i.b.position.y })) }), tea: () => tea && Math.abs(.5 * Math.sin(tea.t * tea.h - Math.PI / 2)) < tea.y * .5, ff: s => { for (let i = 0; i < s * 60; i++) step(1 / 60); }, git, visit };
})();
