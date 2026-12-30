/* Sayfanın geri kalanı: dil, misafirler, dolap denemesi, görüntüler. */
(() => {
  "use strict";
  const { P, ITEM, item, guest, CUP, cupBack, cupFront, txt, S } = window.MG, $ = s => document.getElementById(s);
  /* dil adresten gelir: / Türkçe, /en/ İngilizce */
  const lang = document.documentElement.lang === "en" ? "en" : "tr"; if (lang === "en") try { localStorage.setItem("mg-lang", "en"); } catch {}
  const t = a => a[lang === "en" ? 1 : 0], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* misafirler */
  const K = [
    ["hacer", ["Kaynana Hacer, 71", "Hacer the mother-in-law, 71"], ["Haber vermeden gelir. Tozu ilk o görür.", "Comes unannounced. Spots dust first."]],
    ["dede", ["Hilmi Dede, 84", "Grandpa Hilmi, 84"], ["Gözlüğünü kaybetti ama bastonu her tümseği bulur.", "Lost his glasses, but his cane finds every bump."]],
    ["muzeyyen", ["Komşu Müzeyyen, 68", "Neighbour Müzeyyen, 68"], ["Kapalı dolap görünce gece uyuyamaz.", "A closed cupboard keeps her up at night."]],
    ["riza", ["Ev Sahibi Rıza, 73", "Rıza the landlord, 73"], ["Koltuğun altına da bakar.", "He checks under the sofa too."]],
    ["nine", ["Satı Nine, 102", "Granny Satı, 102"], ["Kulağı duymaz ama kediye alerjisi var.", "Can't hear a thing, but she's allergic to cats."]]
  ];
  let soz = null, biten = 0, konusan = null, tur = 0;
  const kart = K.map(([k, ad, huy], i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "kisi"; b.setAttribute("aria-pressed", "false"); b.innerHTML = "<canvas aria-hidden=\"true\"></canvas><b></b><span></span>"; $("kisiler").appendChild(b);
    const o = { k, ad, huy, b, c: b.firstChild, s: { kisi: k, tm: i * .8, walk: 0, moving: false, mood: 0, facing: i > 2 ? -1 : 1, agiz: 0, uzan: 0, bak: 0 }, son: [] };
    b.onclick = async () => {
      S.wake(); const keys = Object.keys(window.MG_SOZ[k]).filter(q => /^(azar|gor)/.test(q) && !o.son.includes(q)), key = keys[Math.floor(Math.random() * keys.length)]; o.son.push(key); if (o.son.length > 5) o.son.shift();
      const n = ++tur; soz = window.MG_SOZ[k][key]; konusan = o; $("laf").textContent = t(soz); kart.forEach(q => q.b.setAttribute("aria-pressed", String(q === o))); biten = performance.now() + 4000;
      const d = await S.say(k, key); if (n === tur) biten = performance.now() + (d || 2) * 1000;
    };
    return o;
  });

  /* dolap denemesi */
  const D = { ahsap: ["Ahşap", "Wooden", "Bildiğin dolap. Sağlam.", "Your everyday cupboard. Sturdy."], sandik: ["Çeyiz sandığı", "Dowry chest", "Alçak ama sağlam.", "Low, but sturdy."], buz: ["Buzdolabı", "Fridge", "Geniş ama kapağı yaylı.", "Roomy, but the door springs back."], demir: ["Demir", "Metal", "Tenekesi ince, erken patlar.", "Thin tin, bursts early."], bebek: ["Oyuncak", "Toy", "Küçücük, iyi yerleştir.", "Tiny, so pack well."], antika: ["Antika", "Antique", "Kilidi bozuk, güvenme.", "The lock is broken. Don't trust it."], vitrin: ["Camlı vitrin", "Glass cabinet", "Camı narin, az basınca dayanır.", "Fragile glass, takes little pressure."] };
  const ids = Object.keys(ITEM).filter(i => i !== "kedi" && i !== "gitar"), dc = $("dolap"); let sec = "ahsap", ic = [], yuk = 0, patladi = false, zip = 0, par = [], giren = null, rekor = {};
  const but = Object.keys(D).map(k => { const b = document.createElement("button"); b.type = "button"; b.onclick = () => { sec = k; bosalt(); }; $("dolap-sec").appendChild(b); return [k, b]; });
  const sinir = () => CUP[sec].pat;
  function yaz() {
    but.forEach(([k, b]) => { b.textContent = D[k][lang === "en" ? 1 : 0]; b.setAttribute("aria-pressed", String(k === sec)); });
    $("huy").textContent = D[sec][lang === "en" ? 3 : 2]; $("tik").disabled = false;
    const n = ic.length, r = rekor[sec];
    $("skor").textContent = patladi ? (lang === "en" ? `It burst on item ${n}!` : `${n}. eşyada patladı!`) : n ? (lang === "en" ? `${n} ${n === 1 ? "item" : "items"} inside${r ? `, your best is ${r}` : ""}` : `İçeride ${n} eşya${r ? `, rekorun ${r}` : ""}`) : "";
  }
  function bosalt() { ic = []; yuk = 0; patladi = false; par = []; giren = null; yaz(); }
  $("bosalt").onclick = bosalt;
  $("tik").onclick = () => {
    S.wake(); if (patladi) { bosalt(); } const id = ids[Math.floor(Math.random() * ids.length)], [w, h] = ITEM[id]; ic.push(id); yuk += w * h * (.75 + Math.random() * .3); zip = 1; giren = { id, u: 0 };
    const p = basinc(); if (p > sinir()) { patladi = true; S.play("patla", .8); par = ic.slice(-16).map((q, i) => ({ id: q, x: 250, y: 380 - i * 14, vx: -4 - Math.random() * 9, vy: -6 - Math.random() * 10, a: Math.random() * 6, va: Math.random() * .3 - .15 })); if (calm) par.forEach((q, i) => { q.x = 40 + (i % 5) * 44; q.y = 500; q.vx = q.vy = q.va = 0; }); }
    else { S.play(["pat1", "pat2", "boing2"][ic.length % 3], .5); if (p > sinir() * .7) S.play("gicir2", .5); rekor[sec] = Math.max(rekor[sec] || 0, ic.length); }
    yaz();
  };
  const basinc = () => Math.max(0, yuk / (200 * CUP[sec].boy) - .15) / 1.05;

  const fit = c => { const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };
  function cizKisi(dt) {
    const now = performance.now(); if (konusan && now > biten) { konusan.b.setAttribute("aria-pressed", "false"); konusan.s.mood = 0; konusan = null; }
    kart.forEach((o, i) => { const [x, w, h] = fit(o.c), s = o.s; s.tm += dt; const on = o === konusan; if (on) s.mood = 1; s.agiz += ((on ? (S.on ? S.mouth() : Math.abs(Math.sin(s.tm * 17))) : 0) - s.agiz) * .5; s.bak = konusan && !on ? Math.sign(kart.indexOf(konusan) - i) * s.facing : 0; x.translate(w / 2, h - 16); const k = Math.min(1.32, w / 160); x.scale(k, k); guest(x, s); });
  }
  let tm = 0;
  function cizDolap(dt) {
    const [x, w, h] = fit(dc), g = { tur: sec, x0: 210, x1: 410, F: 500, boy: CUP[sec].boy }, k = Math.min(w / 480, h / 540), p = P(x); tm += dt; zip = Math.max(0, zip - dt * 3);
    x.translate(w / 2 - 260 * k, h - 540 * k); x.scale(k, k); dc.closest("section").style.setProperty("--z", 40 * k + 2 + "px");
    cupBack(x, g); const s = basinc() / sinir(), pct = v => (lang === "en" ? Math.round(v * 100) + "%" : "%" + Math.round(v * 100));
    x.save(); if (!calm) x.translate(Math.sin(zip * 30) * zip * 4, 0);
    cupFront(x, g, !patladi, calm ? Math.min(s, .34) + Math.max(0, s - .34) : s, calm ? 0 : tm, 0, [lang === "en" ? "Pressure" : "Basınç", pct(basinc()), (lang === "en" ? "limit " : "sınır ") + pct(sinir())]); x.restore();
    if (giren && !patladi) { giren.u += dt * 3.2; if (giren.u < 1) { x.save(); x.translate(20 + giren.u * 190, 380 - Math.sin(giren.u * Math.PI) * 120); x.rotate(giren.u * 3); const z = 1 - giren.u * .5; x.scale(z, z); item(x, giren.id); x.restore(); } }
    for (const q of par) { q.vy += .55; q.x += q.vx; q.y += q.vy; q.a += q.va; if (q.y > 470) { q.y = 470; q.vy *= -.35; q.vx *= .7; q.va *= .5; } if (q.x < -40) { q.x = -40; q.vx *= -.5; } x.save(); x.translate(q.x, q.y); x.rotate(q.a); item(x, q.id); x.restore(); }
  }
  const gor = new Map(); const io = new IntersectionObserver(es => es.forEach(e => gor.set(e.target, e.isIntersecting))); io.observe($("kisiler")); io.observe(dc);
  let son = 0; const dongu = q => { const dt = Math.min(.05, (q - son) / 1000); son = q; if (!document.hidden) { if (gor.get($("kisiler"))) cizKisi(calm && !konusan ? 0 : dt); if (gor.get(dc)) cizDolap(dt); } requestAnimationFrame(dongu); }; requestAnimationFrame(dongu);

  /* görüntüler: sahne açıklamalarıyla */
  const SH = [["Kapı çalmadan önce: ortalık oyuncak dolu", "Before the bell: toys everywhere"], ["Kaynana kapıda, evi süzüyor", "The mother-in-law inspects the room"], ["Müzeyyen dolabın kulpuna uzanıyor, çay zamanı", "Müzeyyen reaches for the handle, time for tea"], ["Dolap patladı, Hilmi Dede yerde", "The cupboard burst, Grandpa Hilmi is down"], ["Son dört saniye", "Four seconds left"]];
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach(e => { if (e.dataset.tr === undefined) e.dataset.tr = e.textContent; e.textContent = lang === "en" ? e.dataset.en : e.dataset.tr; });
    document.querySelectorAll("[data-lang-toggle]").forEach(b => (b.innerHTML = lang === "en" ? "TR/<b>EN</b>" : "<b>TR</b>/EN"));
    kart.forEach(o => { o.b.children[1].textContent = t(o.ad); o.b.children[2].textContent = t(o.huy); }); if (soz) $("laf").textContent = t(soz);
    $("strip").innerHTML = SH.map((a, i) => `<img src="/assets/shots/${lang}_${i + 1}.webp" alt="${t(a)}" width="1100" height="619" loading="lazy">`).join("");
    const l = $("logo").firstElementChild; l.src = `/assets/img/logo_${lang}.webp`; l.alt = lang === "en" ? "Guests Are Coming!" : "Misafir Geliyor!";
    document.title = lang === "en" ? "Guests Are Coming: Hide It! | Hide the mess, open the door" : "Misafir Geliyor! | Dağınıklığı sakla, kapıyı aç";
    yaz(); window.MG_REFRESH && window.MG_REFRESH();
  }
  document.querySelectorAll("[data-lang-toggle]").forEach(b => (b.onclick = () => { const y = lang === "en" ? "tr" : "en"; try { localStorage.setItem("mg-lang", y); } catch {} location.href = y === "en" ? "/en/" : "/"; }));
  apply();
  if (lang === "tr" && !/^tr/i.test(navigator.language || "tr")) document.querySelectorAll("[data-lang-toggle]").forEach(b => { b.textContent = "Read in English"; b.style.background = "#ffd166"; });
})();
