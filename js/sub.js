(() => {
  "use strict";
  let lang; try { lang = localStorage.getItem("mg-lang"); } catch {}
  if (lang !== "tr" && lang !== "en") lang = (navigator.language || "tr").toLowerCase().startsWith("tr") ? "tr" : "en";
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('a[href="../"],a[href="/en/"]').forEach(a => a.setAttribute("href", lang === "en" ? "/en/" : "../"));
    document.querySelectorAll("[data-en]").forEach(e => { if (e.dataset.tr === undefined) e.dataset.tr = e.textContent; e.textContent = lang === "en" ? e.dataset.en : e.dataset.tr; });
    document.querySelectorAll("[data-lang-block]").forEach(e => (e.hidden = e.dataset.langBlock !== lang));
    document.querySelectorAll("[data-lang-toggle]").forEach(b => (b.innerHTML = lang === "en" ? "TR/<b>EN</b>" : "<b>TR</b>/EN"));
  }
  document.querySelectorAll("[data-lang-toggle]").forEach(b => (b.onclick = () => { lang = lang === "en" ? "tr" : "en"; try { localStorage.setItem("mg-lang", lang); } catch {} apply(); }));
  apply();
})();
