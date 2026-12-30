/* Misafir Geliyor! çizimleri: eşyalar, misafirler, dolaplar (oyundaki çizim kodunun tarayıcı karşılığı). */
(() => {
  "use strict";
  const INK = "#2b2233", TEN = "#f2c19c", KIR = "#d5d0dc", SARI = "#ffd166", TAU = Math.PI * 2;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = a => "#" + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
  const dark = (h, k) => hex(rgb(h).map(v => v * (1 - k)));
  const light = (h, k) => hex(rgb(h).map(v => v + (255 - v) * k));
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => lerp(v, y[i], k))); };
  const alpha = (h, a) => `rgba(${rgb(h).join(",")},${a})`;

  const P = c => ({
    c,
    rect(x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); },
    srect(x, y, w, h, s, k) { c.strokeStyle = s; c.lineWidth = k; c.strokeRect(x, y, w, h); },
    box(x, y, w, h, f, r = 10, k = 3) { c.beginPath(); c.roundRect(x + k / 2, y + k / 2, w - k, h - k, Math.min(r, w / 2, h / 2)); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = k; c.stroke(); },
    dot(x, y, r, f) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = f; c.fill(); },
    ball(x, y, r, f, k = 3) { this.dot(x, y, r, INK); this.dot(x, y, r - k, f); },
    top(x, y, r, f, k = 3) { this.dot(x, y, r + k, INK); this.dot(x, y, r, f); },
    line(a, b, d, e, s, k, cap = "butt") { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.strokeStyle = s; c.lineWidth = k; c.lineCap = cap; c.stroke(); },
    limb(a, b, d, e, s, k) { this.line(a, b, d, e, INK, k + 5, "round"); this.line(a, b, d, e, s, k, "round"); },
    arc(x, y, r, a, b, s, k) { c.beginPath(); c.arc(x, y, r, a, b); c.strokeStyle = s; c.lineWidth = k; c.lineCap = "butt"; c.stroke(); },
    poly(p, f, k = 0) { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (k) { c.strokeStyle = INK; c.lineWidth = k; c.lineJoin = "round"; c.stroke(); } }
  });

  /* id: en, boy, yassı kalınlık, renk, daire mi */
  const ITEM = {
    corap: [58, 34, 13, "#e85d75"], yastik: [112, 70, 48, "#5bb5c9"], tisort: [92, 62, 20, "#f2b134"], kot: [92, 60, 24, "#3f6fb5"],
    pizza: [124, 24, 14, "#d9a066"], tabak: [84, 18, 11, "#f4f1ea"], top: [84, 84, 80, "#ef6c35", 1], ayi: [88, 108, 70, "#a9714b"],
    kitap: [82, 28, 20, "#3a9d6e"], terlik: [74, 28, 18, "#d6418f"], gitar: [64, 190, 50, "#c9782f"], tencere: [104, 62, 58, "#9aa5b1"],
    karpuz: [96, 96, 90, "#3f9b4f", 1], battaniye: [136, 88, 44, "#c86bd1"], ordek: [62, 58, 50, "#ffd23f"], kavanoz: [50, 68, 46, "#a7c957"],
    robot: [70, 96, 64, "#5fa8d3"], kedi: [80, 54, 60, "#4b4a57"]
  };

  function item(ctx, id, held, tint) {
    const p = P(ctx), c = tint || ITEM[id][3], l = light(c, .35);
    switch (id) {
      case "corap": p.box(-29, -1, 56, 18, c, 9); p.box(-29, -17, 24, 34, c, 8); p.rect(-26, -14, 18, 7, "#fff"); p.rect(-24, 1, 40, 5, l); p.dot(20, 8, 5, l); break;
      case "yastik": p.box(-56, -35, 112, 70, c, 22); for (const x of [-30, 0, 30]) p.line(x, -28, x, 28, l, 6); p.dot(0, 0, 6, INK); break;
      case "tisort": p.poly([[-46, -20], [-20, -31], [20, -31], [46, -20], [38, 2], [26, -4], [26, 31], [-26, 31], [-26, -4], [-38, 2]], c, 3); p.dot(0, -31, 9, INK); p.dot(6, 10, 9, "#8a4b2a"); break;
      case "kot": p.box(-46, -30, 92, 24, c, 6); p.box(-46, -12, 42, 42, c, 6); p.box(4, -12, 42, 42, c, 6); p.dot(0, -20, 4, "#f2d16b"); break;
      case "pizza": p.box(-62, -12, 124, 24, c, 4); p.line(-58, -2, 58, -2, INK, 2); p.rect(-24, 1, 48, 7, "#c0392b"); break;
      case "tabak": p.box(-42, -9, 84, 12, c, 6); p.box(-22, 0, 44, 9, c, 4); p.dot(-12, -8, 6, "#c0392b"); p.dot(8, -8, 5, "#6a994e"); break;
      case "top": p.ball(0, 0, 42, c); p.line(-40, 0, 40, 0, INK, 3); p.line(0, -40, 0, 40, INK, 3); p.arc(-52, 0, 34, -.9, .9, INK, 3); p.arc(52, 0, 34, Math.PI - .9, Math.PI + .9, INK, 3); break;
      case "ayi": for (const [x, y, r] of [[-28, -44, 13], [28, -44, 13], [-34, 12, 14], [34, 12, 14], [-20, 40, 16], [20, 40, 16], [0, 18, 33], [0, -24, 32]]) p.ball(x, y, r, c);
        p.dot(0, 20, 19, l); p.dot(0, -15, 12, l); p.dot(0, -19, 5, INK); p.dot(-13, -30, 4, INK); p.dot(13, -30, 4, INK); break;
      case "kitap": p.box(-41, -14, 82, 28, c, 4); p.rect(-30, -8, 68, 16, "#fff8e7"); p.line(-30, 0, 38, 0, "#b8ad98", 2); break;
      case "terlik": p.box(-37, 2, 74, 12, l, 6); p.box(-2, -14, 34, 22, c, 10); p.ball(15, -11, 6, "#fff1a8"); break;
      case "gitar": p.box(-7, -95, 14, 110, "#6b3e1e", 3); p.box(-13, -95, 26, 22, INK, 4); p.ball(0, 20, 26, c); p.ball(0, 62, 32, c); p.dot(0, 24, 22, c); p.dot(0, 36, 11, INK); for (const x of [-3, 0, 3]) p.line(x, -80, x, 70, "#f5e6c8", 1); break;
      case "kedi": p.arc(-40, -8, 16, 1.2, 4.4, INK, 9); p.box(-38, -14, 64, 34, c, 16); for (const x of [-28, -12, 8, 18]) p.box(x, 12, 11, 15, c, 4);
        for (const k of [-1, 1]) p.poly([[24 + k * 15, -20], [24 + k * 13, -37], [24 + k * 3, -25]], INK); p.ball(24, -9, 18, c);
        for (const k of [-1, 1]) { p.dot(24 + k * 7, -11, 6, "#ffe14d"); p.dot(24 + k * 7, -11, held ? 5 : 2.5, INK); } p.dot(24, -4, 2.5, "#ff9eb5"); break;
      case "tencere": p.box(-52, -18, 104, 18, dark(c, .25), 8); p.box(-42, -22, 84, 53, c, 8); p.box(-46, -28, 92, 12, l, 5); p.ball(0, -30, 6, INK); p.rect(-30, -8, 8, 30, l); break;
      case "karpuz": p.ball(0, 0, 48, c); for (const k of [-28, -10, 10, 28]) p.line(k, -Math.sqrt(1900 - k * k), k * 1.15, Math.sqrt(1800 - k * k), "#1f6b33", 6); p.line(0, -46, 8, -58, INK, 5); break;
      case "battaniye": p.box(-68, -44, 136, 88, c, 14); for (const y of [-22, 0, 22]) p.line(-62, y, 62, y, l, 7); for (const x of [-40, -14, 14, 40]) { p.dot(x, -11, 6, SARI); p.dot(x, 11, 6, SARI); } break;
      case "ordek": p.ball(-4, 12, 25, c); p.ball(10, -12, 18, c); p.poly([[25, -16], [42, -9], [25, -3]], "#ef6c35"); p.dot(15, -16, 4, INK); p.arc(-8, 12, 12, .2, 2.6, INK, 3); break;
      case "kavanoz": p.box(-25, -24, 50, 58, c, 10); p.box(-21, -34, 42, 13, "#c0392b", 4); for (const [x, y] of [[-10, -4], [9, 4], [-6, 16], [10, 20]]) p.dot(x, y, 7, "#5b8c3a"); break;
      case "robot": p.line(0, -44, 0, -56, INK, 4); p.ball(0, -56, 6, "#ef476f"); p.box(-24, -46, 48, 34, c, 6); p.box(-30, -10, 60, 38, l, 6); p.box(-24, 28, 18, 20, c, 4); p.box(6, 28, 18, 20, c, 4); for (const k of [-10, 10]) p.dot(k, -30, 7, "#ffe14d"); p.rect(-14, 0, 28, 10, "#ef476f"); break;
    }
  }

  const GUEST = {
    hacer: { renk: "#8e3b7a", hiz: 185, takil: 40, gor: 0, pat: 1.0 },
    dede: { renk: "#4d6b57", hiz: 150, takil: 30, gor: 2600, pat: 1.15 },
    muzeyyen: { renk: "#e07a5f", hiz: 215, takil: 42, gor: 0, pat: .55 },
    riza: { renk: "#3b4a6b", hiz: 165, takil: 40, gor: 0, pat: .8 },
    nine: { renk: "#7d5ba6", hiz: 105, takil: 34, gor: 5000, pat: 1.2 }
  };

  /* s: {kisi, tm, walk, moving, mood, facing, agiz, uzan, bak, dizzy, rot} — ayak noktası (0,0) */
  function guest(ctx, s) {
    const p = P(ctx), k0 = s.kisi, c = GUEST[k0].renk, o = k0 === "nine" ? .82 : 1, tm = s.tm, f = s.facing || 1, mood = s.mood || 0, walk = s.walk || 0;
    const egik = k0 === "dede" || k0 === "nine" ? .1 : 0, erkek = k0 === "dede" || k0 === "riza";
    ctx.save(); ctx.save(); ctx.translate(0, 2); ctx.scale(1, .16); p.dot(0, 0, 58 * o, alpha(INK, .22)); ctx.restore();
    ctx.rotate(s.rot || 0);
    const b = s.moving ? Math.abs(Math.sin(walk)) * 5 : Math.sin(tm * 2.5) * 1.5;
    ctx.save(); ctx.scale(f * o, o);
    for (const k of [-1, 1]) { const q = s.moving ? Math.sin(walk) * 13 * k : 0; p.line(k * 13, -52, k * 13 + q, -8, erkek ? INK : "#e8b48f", erkek ? 17 : 12); p.dot(k * 13 + q + 5, -7, 9, erkek ? "#7a4a2b" : INK); }
    ctx.restore();
    ctx.translate(0, -50 * o); ctx.rotate(egik * f); ctx.scale(f * o, o);
    const y = 50 - b;
    p.limb(-22, -136 + y, -42, -92 + y, dark(c, .15), 13);
    const Y = a => a.map(([x, v]) => [x, v + y]);
    if (k0 === "hacer") { p.poly(Y([[-26, -150], [26, -150], [48, -38], [-48, -38]]), c, 4); for (const [x, v] of [[-14, -120], [12, -100], [-22, -76], [24, -62], [2, -54]]) { p.dot(x, v + y, 7, SARI); p.dot(x, v + y, 3, "#ef476f"); } p.rect(-66, -92 + y, 40, 30, INK); p.rect(-63, -89 + y, 34, 24, "#b5482f"); }
    else if (k0 === "dede") { p.poly(Y([[-27, -150], [27, -150], [34, -48], [-34, -48]]), c, 4); p.poly(Y([[-10, -150], [12, -150], [4, -92]]), "#fff"); for (let k = 0; k < 3; k++) p.dot(5, -84 + k * 13 + y, 3, INK); for (let k = 0; k < 2; k++) p.top(-16 + k * 8, -118 + y, 4, SARI); }
    else if (k0 === "muzeyyen") { p.poly(Y([[-30, -150], [30, -150], [52, -38], [-52, -38]]), c, 4); p.poly(Y([[-14, -128], [28, -128], [38, -46], [-20, -46]]), "#fff4de", 4); for (const [x, v] of [[2, -106], [20, -82], [0, -66]]) p.dot(x, v + y, 5, "#ef476f"); }
    else if (k0 === "riza") { p.poly(Y([[-32, -152], [32, -152], [54, -90], [40, -44], [-40, -44], [-42, -90]]), c, 4); p.poly(Y([[-6, -152], [22, -152], [32, -60], [10, -60]]), "#fff"); p.poly(Y([[4, -150], [14, -150], [23, -88], [15, -78], [9, -90]]), "#c0392b"); p.rect(-74, -94 + y, 46, 34, INK); p.rect(-71, -91 + y, 40, 28, "#7a4a2b"); }
    else { p.poly(Y([[-28, -150], [28, -150], [50, -30], [-50, -30]]), c, 4); p.poly(Y([[-34, -150], [34, -150], [44, -96], [0, -78], [-44, -96]]), "#4d8b87", 4); }
    let el = mood > 0 && k0 !== "nine" ? [52, -150 + y] : [44, -92 + y];
    if (k0 === "dede" || k0 === "nine") { el = mood === 0 ? [50, -96 + y] : [56, -120 + y]; const e = 62 + (s.moving ? Math.sin(walk) * 10 : 0); p.line(el[0], el[1], e, 38, INK, 10); p.line(el[0], el[1], e, 38, "#8a5a33", 5); }
    const u = s.uzan || 0; if (u > 0) el = [lerp(el[0], 74, u) + Math.sin(tm * 31) * 1.8 * u, lerp(el[1], -130 + y, u) + Math.cos(tm * 27) * 1.8 * u];
    p.limb(22, -138 + y, el[0], el[1], c, 13); p.dot(el[0], el[1], 9, TEN);
    if (k0 === "muzeyyen") p.rect(el[0] - 6, el[1] - 24, 15, 25, INK);
    const hx = 3, hy = -178 + y;
    if (k0 === "hacer") { p.top(hx - 13, hy - 36, 17, KIR); p.top(hx - 3, hy - 4, 34, KIR); }
    else if (k0 === "muzeyyen") { for (let k = 0; k < 6; k++) { const a = Math.PI + .1 + k * .52; p.top(hx + Math.cos(a) * 33, hy + Math.sin(a) * 33, 12, k % 2 ? "#c9553f" : "#f7b2c4"); } p.top(hx - 3, hy - 3, 33, "#a34a2a"); }
    else if (k0 === "nine") p.top(hx - 3, hy - 2, 38, "#ef6f6c");
    p.top(hx, hy + (erkek ? 0 : 2), 30, TEN);
    const H = a => a.map(([x, v]) => [x + hx, v + hy]);
    if (k0 === "dede") { p.poly(H([[-29, 4], [-16, 12], [12, 10], [28, 6], [18, 38], [-4, 46], [-24, 28]]), "#fff", 4); p.poly(H([[-30, -10], [-24, -34], [20, -36], [30, -12]]), "#fff4de", 4); for (let k = 0; k < 4; k++) p.dot(hx - 18 + k * 12, hy - 18, 3, "#c0392b"); }
    else if (k0 === "riza") { p.top(hx - 27, hy, 9, "#8a8494"); p.line(hx - 8, hy - 29, hx + 14, hy - 26, "#fff", 4); }
    else if (k0 === "nine") { for (let k = 0; k < 5; k++) { const a = Math.PI + .4 + k * .6; p.dot(hx + Math.cos(a) * 34, hy + Math.sin(a) * 34, 4, SARI); } for (let k = 0; k < 3; k++) p.line(hx - 20, hy + 6 + k * 6, hx - 11, hy + 7 + k * 5, "#c98e68", 2); }
    for (const x of [-6, 18]) {
      const gx = hx + x, gy = hy - 4;
      if (k0 === "hacer" || k0 === "dede" || k0 === "nine") p.dot(gx, gy, 12, INK);
      p.dot(gx, gy, 9, "#fff");
      if (s.dizzy) { p.line(gx - 5, gy - 5, gx + 5, gy + 5, INK, 3); p.line(gx + 5, gy - 5, gx - 5, gy + 5, INK, 3); }
      else if ((tm + .7) % 3.4 < .13 && mood < 2) { p.dot(gx, gy, 9, TEN); p.line(gx - 7, gy + 1, gx + 7, gy + 1, INK, 3); }
      else if (k0 === "nine" && mood < 2) p.line(gx - 6, gy + 1, gx + 6, gy + 1, INK, 4);
      else p.dot(gx + 2 + (s.bak || 0) * 4, gy, mood === 2 ? 3 : 4.5, INK);
      if (mood === 1 || k0 === "riza") p.line(gx - 9, gy + (x < 0 ? -15 : -10), gx + 9, gy + (x < 0 ? -10 : -15), INK, 5);
    }
    const ax = hx + 8, ay = hy + 19, ag = s.agiz || 0;
    if (ag > .06) { p.dot(ax, ay, 5 + ag * 7, INK); p.dot(ax, ay, 3 + ag * 7, "#7a1f2b"); if (ag > .45) p.dot(ax, ay + 4, ag * 4, "#e8727f"); }
    else if (mood === 2) p.dot(ax, ay, 8, "#7a1f2b");
    else if (mood === 1) p.line(ax - 8, ay + 2, ax + 9, ay - 2, INK, 4);
    else p.arc(ax, ay - 7, 9, .3, 2.8, INK, 3);
    if (k0 === "riza") for (const k of [-1, 1]) p.limb(hx + 8, hy + 10, hx + 8 + k * 16, hy + 14, "#5a5560", 6);
    else if (!erkek) p.dot(hx - 12, hy + 13, 6, alpha("#f28f8f", .7));
    p.dot(hx + 9, hy + 6, 5, "#e0a27c");
    if (s.dizzy) for (let k = 0; k < 3; k++) p.dot(hx + Math.cos(tm * 5 + k * 2.1) * 44, hy - 46 + Math.sin(tm * 5 + k * 2.1) * 12, 7, SARI);
    ctx.restore();
  }

  const CUP = {
    ahsap: { boy: 275, pat: 1, r: ["#9c6238", "#b97a4a", "#5b3a29"] }, sandik: { boy: 205, pat: 1, r: ["#6e3f22", "#a4602f", "#43281a"] },
    buz: { boy: 300, pat: 1, r: ["#b9d3dc", "#e9f4f7", "#8fb4c4"] }, demir: { boy: 285, pat: .85, r: ["#5d6d7e", "#8395a7", "#343f4b"] },
    bebek: { boy: 240, pat: .95, r: ["#d6638f", "#ff9ebb", "#8a3f63"] }, antika: { boy: 290, pat: .9, r: ["#4a2318", "#7b3f2a", "#2c1610"] },
    vitrin: { boy: 260, pat: .7, r: ["#8a5a33", "#bfe6ee", "#4b3222"] }
  };
  function star(p, x, y, r, f) { const a = []; for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, z = i % 2 ? r * .45 : r; a.push([x + Math.cos(q) * z, y + Math.sin(q) * z]); } p.poly(a, f); }
  /* g: {tur, x0, x1, F (zemin)} */
  function cupBack(ctx, g) {
    const p = P(ctx), d = CUP[g.tur], T = g.F - g.boy;
    p.rect(g.x0 - 12, T - 40, g.x1 - g.x0 + 52, g.boy + 40, INK); p.rect(g.x0 - 6, T, g.x1 - g.x0 + 6, g.boy, d.r[2]); p.line(g.x0, T + 16, g.x1, T + 16, "#8a8494", 5);
  }
  /* kapali: kapak kapalı mı, s: basınç/sınır, tm, ac: aralanma */
  function cupFront(ctx, g, kapali, s, tm, ac = 0, label) {
    const p = P(ctx), d = CUP[g.tur], x0 = g.x0, x1 = g.x1, F = g.F, h = g.boy, T = F - h, r = d.r, o = (x0 + x1) / 2 + 14, y = T - 40;
    p.rect(x0 - 12, T - 40, x1 - x0 + 52, 40, INK); p.rect(x0 - 7, T - 35, x1 - x0 + 42, 30, r[0]);
    if (g.tur === "antika") { p.poly([[x0 - 10, y], [o - 30, y - 34], [o, y - 48], [o + 30, y - 34], [x1 + 38, y]], INK); p.poly([[x0 + 8, y - 1], [o - 27, y - 28], [o, y - 41], [o + 27, y - 28], [x1 + 20, y - 1]], light(r[0], .1)); p.dot(o, y - 19, 9, SARI); }
    else if (g.tur === "buz") [SARI, "#ef476f", "#7bc950"].forEach((q, k) => p.box(x0 + 14 + k * 38, y - 26, 30, 28, q, 5));
    else if (g.tur === "bebek") for (let k = 0; k < Math.floor((x1 - x0 + 40) / 34); k++) p.dot(x0 + 6 + k * 34, y + 4, 13, k % 2 ? "#fff4de" : r[1]);
    else if (g.tur === "vitrin") for (let k = 0; k < 3; k++) p.line(o - 40 + k * 40, y, o - 40 + k * 40, y - 18, SARI, 7);
    p.rect(x1, T, 40, h, INK); p.rect(x1 + 5, T - 4, 30, h, dark(r[0], .12));
    if (!kapali) return;
    const j = Math.sin(tm * 40) * 3 * Math.min(1.5, s) * (s > .35 ? 1 : 0), bul = 26 * Math.min(1.6, s); let q = [];
    for (let i = 0; i < 13; i++) { const u = i / 12; q.push([x0 - Math.sin(u * Math.PI) * bul + j, T + u * h]); }
    q.push([x1 + 2, F], [x1 + 2, T]);
    if (ac > 0) q = q.map(([a, b]) => { const pay = (x1 + 2 - a) / (x1 + 2 - x0); return [x1 + 2 - (x1 + 2 - a) * (1 - ac * .86), b + (b - T - h / 2) * .1 * ac * pay]; });
    ctx.globalAlpha = g.tur === "vitrin" ? .55 : 1; p.poly(q, mix(r[1], "#e0352b", Math.max(0, Math.min(.7, s - .4)))); ctx.globalAlpha = 1; p.poly(q, null, 5);
    if (ac > 0) return;
    const w = x1 - x0 - 52, x = x0 + 26 + j, k0 = alpha(INK, .35);
    p.line(x0 + 15 + j, T + h / 2 - 18, x0 + 15 + j, T + h / 2 + 18, INK, 13, "round"); p.line(x0 + 15 + j, T + h / 2 - 18, x0 + 15 + j, T + h / 2 + 18, SARI, 7, "round");
    if (g.tur === "sandik") for (const u of [.14, .8]) { p.rect(x - 4, T + h * u, w + 14, 13, dark(SARI, .25)); for (let k = 0; k < 4; k++) p.dot(x + 6 + k * w / 3.2, T + h * u + 6, 3, INK); }
    else if (g.tur === "buz") { p.line(x - 22, T + 92, x1, T + 92, INK, 5); p.line(x + w - 4, T + 14, x + w - 4, T + 76, "#fff", 7); ["#ef476f", SARI, "#3f6fb5"].forEach((v, k) => p.dot(x + 12 + k * 26, T + 36 + (k % 2) * 18, 9, v)); }
    else if (g.tur === "demir") for (let k = 0; k < 5; k++) { p.line(x + 10, T + 26 + k * 13, x + w - 8, T + 26 + k * 13, alpha(INK, .6), 5); if (k < 3) p.line(x + 10, F - 28 - k * 13, x + w - 8, F - 28 - k * 13, alpha(INK, .6), 5); }
    else if (g.tur === "bebek") for (let k = 0; k < 6; k++) star(p, x + 14 + (k % 2) * (w - 28), T + 34 + k * (h - 66) / 5, 15, [SARI, "#fff", "#8fe3ff"][k % 3]);
    else if (g.tur === "antika") { p.arc(x + w / 2, T + 62, w / 2, Math.PI, TAU, "#d9a441", 5); p.srect(x, T + 62, w, h - 90, "#d9a441", 5); }
    else if (g.tur === "vitrin") { p.srect(x - 8, T + 14, w + 14, h - 28, r[0], 9); for (let k = 0; k < 2; k++) p.line(x + 14 + k * 20, T + 96, x + 58 + k * 20, T + 30, "rgba(255,255,255,.6)", 6); }
    else for (let k = 0; k < 2; k++) p.srect(x, T + 20 + k * 132, w, 106, k0, 4);
    if (label) {
      const cx = (x0 + x1) / 2 + 6 - bul * .3, cy = T + h / 2;
      txt(ctx, label[0], cx, cy - 26, 21, "#fff"); txt(ctx, label[1], cx, cy + 14, 40, s < 1 ? "#fff" : SARI); txt(ctx, label[2], cx, cy + 40, 18, "#ffe3a3");
    }
  }
  function txt(ctx, s, x, y, size, f = "#fff", al = "center") {
    ctx.font = `${size}px "Russo One",sans-serif`; ctx.textAlign = al; ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.lineWidth = size * .26; ctx.strokeText(s, x, y); ctx.fillStyle = f; ctx.fillText(s, x, y);
  }

  /* ---- ses ---- */
  let ac, master, an, buf = {}, voice, data;
  const S = {
    on: true,
    wake() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.connect(ac.destination); an = ac.createAnalyser(); an.fftSize = 512; an.connect(master); data = new Uint8Array(512); } if (ac.state === "suspended") ac.resume(); master.gain.value = S.on ? 1 : 0; },
    mute(m) { S.on = !m; if (master) master.gain.value = m ? 0 : 1; },
    load(u) { return buf[u] || (buf[u] = fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(() => null)); },
    async play(name, vol = .6, rate = 1) { if (!ac) return; const b = await S.load(`/assets/ses/${name}.mp3`); if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(master); s.start(); return s; },
    /* süreyi saniye olarak verir */
    async say(kisi, key) { if (!ac) return 0; const b = await S.load(`/assets/vo/${kisi}_${key}.mp3`); if (!b) return 0; S.hush(); voice = ac.createBufferSource(); voice.buffer = b; voice.connect(an); voice.start(); return b.duration; },
    hush() { try { voice && voice.stop(); } catch {} voice = null; },
    mouth() { if (!an || !S.on) return 0; an.getByteTimeDomainData(data); let m = 0; for (const v of data) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 70); }
  };
  window.MG = { P, ITEM, item, GUEST, guest, CUP, cupBack, cupFront, txt, star, S, INK, SARI, dark, light, alpha, lerp };
})();
