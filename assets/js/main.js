/* SAPA Digital: interaksi halaman */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const catLabel = (id) => (CATEGORIES.find((c) => c.id === id) || {}).label || "";
  const serviceById = (id) => SERVICES.find((s) => s.id === id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollToEl = (el) => el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

  const state = { cat: "all", q: "" };

  /* ---------------- Header & navigasi ---------------- */
  const header = $("#site-header");
  const navToggle = $("#nav-toggle");
  const navMenu = $("#nav-menu");


  function setNav(open) {
    navMenu.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    navToggle.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
  }
  navToggle.addEventListener("click", () => setNav(!navMenu.classList.contains("is-open")));
  navMenu.addEventListener("click", (e) => { if (e.target.closest("a, button")) setNav(false); });
  document.addEventListener("click", (e) => {
    if (navMenu.classList.contains("is-open") && !e.target.closest("#nav-menu, #nav-toggle")) setNav(false);
  });

  // Tab navbar aktif = section yang tepat berada di bawah header.
  // Warna tab sama dengan badan section itu, jadi tab tampak "terbuka" ke section di bawahnya.
  const navLinks = $$(".nav-menu a[href^='#']");
  const sections = $$("main > section");
  // Unduhan & FAQ berbagi satu section: utamakan link yang terakhir diklik bila tujuannya ada di section itu
  let lastNav = null;
  navLinks.forEach((a) => a.addEventListener("click", () => { lastNav = a; }));
  const linkFor = (sec) =>
    (lastNav && sec.querySelector(lastNav.hash) ? lastNav : null) ||
    navLinks.find((a) => sec.id && a.hash === "#" + sec.id) || navLinks.find((a) => sec.querySelector(a.hash));
  // Posisi section dihitung sekali (dan saat resize), bukan dibaca ulang dari layout di setiap event scroll
  let headerH = header.offsetHeight, secTops = [];
  const measure = () => { headerH = header.offsetHeight; secTops = sections.map((s) => [s.offsetTop, s.offsetTop + s.offsetHeight]); };
  let activeLink;
  function updateActiveTab() {
    const y = window.scrollY, line = y + headerH + 8;
    header.classList.toggle("is-scrolled", y > 8);
    // Section saling menumpuk 28px; ambil yang paling akhir (yang tampil di atas)
    let idx = -1;
    secTops.forEach(([t, b], i) => { if (t <= line && b > line) idx = i; });
    const link = idx >= 0 ? linkFor(sections[idx]) : null;
    if (link === activeLink) return; // ubah class hanya saat tab berganti
    activeLink = link;
    navLinks.forEach((a) => a.classList.toggle("is-active", a === link));
  }
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; updateActiveTab(); });
  }, { passive: true });
  window.addEventListener("resize", () => { measure(); updateActiveTab(); });
  window.addEventListener("load", () => { measure(); updateActiveTab(); });
  if ("ResizeObserver" in window) new ResizeObserver(() => { measure(); updateActiveTab(); }).observe(document.querySelector("main"));
  measure();
  window.addEventListener("scrollend", updateActiveTab);
  window.addEventListener("hashchange", updateActiveTab);
  updateActiveTab();

  // Tab map tiap section naik saat section masuk layar (penanda perpindahan section)
  const folders = $$(".folder[data-tab]");
  if (reduceMotion) folders.forEach((f) => f.classList.add("is-tab-in"));
  else {
    const tabIo = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-tab-in"); tabIo.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -15% 0px" });
    folders.forEach((f) => tabIo.observe(f));
  }

  /* ---------------- Filter kategori pencarian (Fitur A) ---------------- */
  const catSelect = $("#search-cat");
  catSelect.innerHTML = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.id === "all" ? "Semua kategori" : c.label)}</option>`).join("");
  catSelect.addEventListener("change", () => {
    state.cat = catSelect.value;
    if ($("#search-input").value.trim()) { $("#search-input").focus(); runSearch(); }
  });

  /* ---------------- Katalog layanan (Fitur B) ---------------- */
  const grid = $("#service-grid");

  function matchService(s, q) {
    if (!q) return true;
    const hay = norm([s.title, catLabel(s.cat), s.keywords, s.desc].join(" "));
    return norm(q).split(/\s+/).every((w) => hay.includes(w));
  }

  /* Katalog = lemari katalog: laci (kiri) + kartu katalog laci yang ditarik (kanan). Semua 5 layanan selalu tampil. */
  let svcActive = null;
  const timeTag = (s) => `<span class="card-time">${icon("i-clock")}<span><span class="sr-only">Estimasi </span>${s.days} hari kerja</span></span>`;

  function renderPreview(s, n) {
    const p = $("#svc-preview");
    p.innerHTML = `
      <figure class="card-photo"><img decoding="async" src="${IMG(PHOTOS[s.id], 320, 240)}" alt="" width="320" height="240"></figure>
      <span class="card-code">LAYANAN ${n} · ${esc(catLabel(s.cat))}</span>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.desc)}</p>
      <ul class="card-reqs" aria-label="Syarat utama">${s.reqs.map((r) => `<li>${icon("i-check")}<span>${esc(r)}</span></li>`).join("")}</ul>
      <div class="index-foot">${timeTag(s)}<button type="button" class="btn btn-primary" data-open-form="${s.id}">Ajukan layanan ini</button></div>`;
    p.classList.remove("is-swap"); void p.offsetWidth; p.classList.add("is-swap");
  }

  function selectService(id) {
    if (svcActive === id) return;
    const i = SERVICES.findIndex((s) => s.id === id);
    if (i < 0) return;
    svcActive = id;
    $$(".drawer", grid).forEach((r) => {
      const on = r.dataset.svc === id;
      r.classList.toggle("is-active", on);
      $(".drawer-front", r).setAttribute("aria-pressed", String(on));
    });
    renderPreview(SERVICES[i], String(i + 1).padStart(2, "0"));
  }

  function renderCatalog() {
    grid.innerHTML = `<ol class="cabinet" aria-label="Daftar layanan">${SERVICES.map((s, i) => `
      <li class="drawer" id="svc-${s.id}" data-svc="${s.id}">
        <button type="button" class="drawer-front" aria-pressed="false" aria-controls="svc-preview">
          <span class="drawer-plate"><span class="svc-num">${String(i + 1).padStart(2, "0")}</span><span class="svc-title">${esc(s.title)}</span></span>
          <span class="drawer-pull" aria-hidden="true"></span>
        </button>
      </li>`).join("")}</ol>
      <article class="index-card" id="svc-preview" aria-live="polite" aria-label="Kartu layanan"></article>`;
    svcActive = null;
    selectService(SERVICES[0].id);
  }

  // Hover (mouse), fokus, atau klik laci: tarik laci dan tampilkan kartunya
  grid.addEventListener("click", (e) => { const m = e.target.closest(".drawer"); if (m) selectService(m.dataset.svc); });
  grid.addEventListener("focusin", (e) => { const r = e.target.closest(".drawer"); if (r) selectService(r.dataset.svc); });
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    grid.addEventListener("mouseover", (e) => { const r = e.target.closest(".drawer"); if (r) selectService(r.dataset.svc); });
  }

  function highlightCard(id) {
    const card = document.getElementById("svc-" + id);
    if (!card) return;
    selectService(id);
    scrollToEl(card);
    card.classList.remove("is-highlight");
    void card.offsetWidth;
    card.classList.add("is-highlight");
  }

  /* ---------------- Smart Search (Fitur A) ---------------- */
  const searchForm = $("#search-form");
  const searchInput = $("#search-input");
  const results = $("#search-results");
  let options = [];
  let activeIdx = -1;

  function mark(text, q) {
    const safe = esc(text);
    const words = norm(q).split(/\s+/).filter((w) => w.length > 1);
    if (!words.length) return safe;
    const re = new RegExp("(" + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
    return safe.replace(re, "<mark>$1</mark>");
  }

  // Kolom kosong + fokus: tampilkan pencarian populer di dropdown yang sama
  const POPULAR = ["Salinan Arsip Foto", "Izin Riset", "Restorasi", "Peminjaman Aula"];
  function showPopular() {
    options = POPULAR.map((p) => ({ type: "query", q: p }));
    results.innerHTML = `<div class="result-group" role="group" aria-label="Pencarian populer"><div class="result-group-title" aria-hidden="true">Pencarian populer</div>${
      options.map((o, i) => `<div class="result" role="option" id="opt-${i}" data-idx="${i}" aria-selected="false">
        <span class="result-icon">${icon("i-search")}</span><span class="result-body"><span class="result-title">${esc(o.q)}</span></span></div>`).join("")
    }</div>`;
    results.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    setActive(-1);
  }

  function runSearch() {
    const q = searchInput.value.trim();
    if (!q) { if (document.activeElement === searchInput) showPopular(); else closeResults(); return; }
    const qn = norm(q);
    const words = qn.split(/\s+/);
    const inCat = (c) => state.cat === "all" || c === state.cat;

    const svc = SERVICES.filter((s) => inCat(s.cat) && matchService(s, q));
    // arsip: cocok jika minimal satu kata cocok (pencarian lebih longgar)
    const arc = ARCHIVES.filter((a) => {
      if (!inCat(a.cat)) return false;
      const hay = norm([a.title, a.type, a.year, a.code].join(" "));
      return words.some((w) => w.length > 1 && hay.includes(w));
    }).slice(0, 5);

    options = [];
    let html = "";
    if (svc.length) {
      html += `<div class="result-group" role="group" aria-label="Layanan"><div class="result-group-title" aria-hidden="true">Layanan</div>`;
      svc.forEach((s) => {
        const i = options.push({ type: "service", id: s.id }) - 1;
        html += `<div class="result" role="option" id="opt-${i}" data-idx="${i}" aria-selected="false">
          <span class="result-icon">${icon(s.icon)}</span>
          <span class="result-body"><span class="result-title">${mark(s.title, q)}</span><span class="result-meta">${esc(catLabel(s.cat))} · ${s.days} hari kerja</span></span>
          ${icon("i-arrow")}
        </div>`;
      });
      html += `</div>`;
    }
    if (arc.length) {
      html += `<div class="result-group" role="group" aria-label="Arsip sejarah"><div class="result-group-title" aria-hidden="true">Arsip sejarah</div>`;
      arc.forEach((a) => {
        const i = options.push({ type: "archive", data: a }) - 1;
        html += `<div class="result" role="option" id="opt-${i}" data-idx="${i}" aria-selected="false">
          <span class="result-icon">${icon(a.type === "Foto" ? "i-image" : "i-file")}</span>
          <span class="result-body"><span class="result-title">${mark(a.title, q)} (${a.year})</span><span class="result-meta mono">${esc(a.code)}</span></span>
          <span class="result-badge badge-${a.status}">${ARCHIVE_STATUS[a.status]}</span>
        </div>`;
      });
      html += `</div>`;
    }
    if (!options.length) {
      html = `<div class="result-empty">Tidak ditemukan hasil untuk <strong>“${esc(q)}”</strong>${state.cat !== "all" ? " di kategori " + esc(catLabel(state.cat)) : ""}. Coba kata lain seperti <strong>riset</strong>, <strong>foto</strong>, atau <strong>aula</strong>.</div>`;
    }
    results.innerHTML = html;
    results.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    setActive(-1);
  }

  function closeResults() {
    results.hidden = true;
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.removeAttribute("aria-activedescendant");
    activeIdx = -1;
  }

  function setActive(i) {
    activeIdx = i;
    $$(".result", results).forEach((el) => {
      const on = Number(el.dataset.idx) === i;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-selected", String(on));
      if (on) el.scrollIntoView({ block: "nearest" });
    });
    if (i >= 0) searchInput.setAttribute("aria-activedescendant", "opt-" + i);
    else searchInput.removeAttribute("aria-activedescendant");
  }

  function choose(i) {
    const opt = options[i];
    if (!opt) return;
    if (opt.type === "query") { searchInput.value = opt.q; runSearch(); return; }
    closeResults();
    if (opt.type === "service") {
      highlightCard(opt.id);
    } else {
      const a = opt.data;
      const gi = GALLERY.findIndex((g) => g.code === a.code);
      if (gi >= 0) { openLightbox(gi); return; } // arsip yang ada di galeri: tampilkan gambarnya
      openForm("salinan", `Permintaan salinan: ${a.title} (${a.year}), kode ${a.code}`);
    }
  }

  searchInput.addEventListener("input", runSearch);
  searchInput.addEventListener("focus", runSearch);
  searchInput.addEventListener("keydown", (e) => {
    if (results.hidden) return;
    if (e.key === "ArrowDown") { e.preventDefault(); if (options.length) setActive((activeIdx + 1) % options.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (options.length) setActive(activeIdx <= 0 ? options.length - 1 : activeIdx - 1); }
    else if (e.key === "Escape") { e.preventDefault(); closeResults(); }
    else if (e.key === "Enter" && activeIdx >= 0) { e.preventDefault(); choose(activeIdx); }
  });
  results.addEventListener("mousedown", (e) => e.preventDefault()); // jaga fokus di input
  results.addEventListener("click", (e) => {
    const r = e.target.closest(".result");
    if (r) choose(Number(r.dataset.idx));
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#search")) closeResults(); });

  // Enter tanpa memilih hasil: buka layanan pertama yang cocok, atau arsip pertama yang cocok
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    if (!q) { searchInput.focus(); return; }
    const svc = SERVICES.find((s) => (state.cat === "all" || s.cat === state.cat) && matchService(s, q));
    const arc = options.find((o) => o.type === "archive");
    if (svc) { closeResults(); highlightCard(svc.id); }
    else if (arc) choose(options.indexOf(arc));
    else runSearch(); // tampilkan pesan "tidak ditemukan" di dropdown
  });

  $$("[data-query]").forEach((tag) => tag.addEventListener("click", () => {
    searchInput.value = tag.dataset.query;
    searchInput.focus();
    runSearch();
  }));

  // Shortcut "/" untuk fokus ke kotak pencarian
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
    if (modal.open) return;
    e.preventDefault();
    searchInput.focus({ preventScroll: true });
    searchInput.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  /* ---------------- Koleksi interaktif di hero ---------------- */
  /* Tumpukan map arsip: setiap kartu punya tab map berwarna (seperti map fisik).
     Klik tab atau kartu di belakang untuk menariknya ke depan. */
  const deskPile = $("#desk-pile");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const deskItems = DESK.map((d) => Object.assign({}, d, { a: ARCHIVES.find((x) => x.code === d.code) }));
  let deskActive = 0;

  const applyLabel = { salinan: "Minta salinan", riset: "Ajukan izin riset", restorasi: "Konsultasi restorasi" };
  deskPile.innerHTML = deskItems.map((d, i) => `
    <article class="pile-card p-${d.color}" id="desk-card-${i}" aria-labelledby="desk-tab-${i}" data-desk="${i}" data-pos="${i}" style="--tab-i:${i}">
      <button type="button" class="pile-tab" id="desk-tab-${i}" aria-pressed="${i === 0}" data-desk="${i}">${esc(d.tab)}</button>
      <div class="pile-photo">
        <img decoding="async" src="${IMG(PHOTOS[d.photo], 760, 320)}" alt="" ${i ? 'loading="lazy"' : ""} width="760" height="320">
        <span class="result-badge badge-${d.a.status}">${ARCHIVE_STATUS[d.a.status]}</span>
      </div>
      <div class="pile-info">
        <span class="pile-code">${esc(d.a.code)}</span>
        <h3 class="pile-title">${esc(d.a.title)}</h3>
        <p class="pile-meta">${esc(d.a.type)} · ${d.a.year} · ${esc(d.pages)}</p>
        <div class="pile-actions">
          <button type="button" class="btn btn-primary" data-desk-apply="${i}">${applyLabel[MATCH[d.a.status].service]}</button>
          <button type="button" class="btn btn-ghost" data-desk-similar="${esc(d.a.type.toLowerCase())}">${icon("i-search")} ${esc(d.a.type)} lain</button>
        </div>
        <img class="pile-seal" src="assets/img/seal.svg" alt="" width="92" height="92">
      </div>
    </article>`).join("");

  function setDesk(i, focusTab) {
    deskActive = i;
    const n = deskItems.length;
    $$(".pile-card", deskPile).forEach((c) => {
      const pos = (Number(c.dataset.desk) - i + n) % n;
      c.dataset.pos = pos;
      // Tab map selalu bisa difokus; isi kartu hanya bisa difokus bila kartu di depan
      $$(".pile-info button", c).forEach((b) => { b.tabIndex = pos === 0 ? 0 : -1; });
      $(".pile-info", c).setAttribute("aria-hidden", String(pos !== 0));
      $(".pile-tab", c).setAttribute("aria-pressed", String(pos === 0));
      c.style.removeProperty("--rx");
      c.style.removeProperty("--ry");
    });
    if (focusTab) $("#desk-tab-" + i).focus();
  }
  setDesk(0);

  deskPile.addEventListener("keydown", (e) => {
    if (!e.target.closest(".pile-tab")) return;
    const n = deskItems.length;
    const map = { ArrowRight: (deskActive + 1) % n, ArrowLeft: (deskActive - 1 + n) % n, Home: 0, End: n - 1 };
    if (e.key in map) { e.preventDefault(); setDesk(map[e.key], true); }
  });

  // Klik tab / kartu di belakang: tarik ke depan. Tombol di kartu depan: ajukan atau cari arsip sejenis.
  deskPile.addEventListener("click", (e) => {
    const apply = e.target.closest("[data-desk-apply]");
    if (apply) {
      const d = deskItems[Number(apply.dataset.deskApply)];
      openForm(MATCH[d.a.status].service, `Terkait arsip: ${d.a.title} (${d.a.year}), kode ${d.a.code}`);
      return;
    }
    const sim = e.target.closest("[data-desk-similar]");
    if (sim) {
      state.cat = "all"; catSelect.value = "all";
      searchInput.value = sim.dataset.deskSimilar;
      searchInput.focus();
      runSearch();
      return;
    }
    const card = e.target.closest(".pile-card");
    if (card && card.dataset.pos !== "0") setDesk(Number(card.dataset.desk));
  });

  // Tilt 3D halus pada kartu depan, hanya untuk perangkat ber-mouse dan tanpa reduced motion
  if (canHover && !reduceMotion) {
    deskPile.addEventListener("pointermove", (e) => {
      const card = e.target.closest('.pile-card[data-pos="0"]');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add("is-tilting");
      card.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
      card.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
    });
    deskPile.addEventListener("pointerleave", () => {
      $$(".pile-card", deskPile).forEach((c) => {
        c.classList.remove("is-tilting");
        c.style.removeProperty("--rx");
        c.style.removeProperty("--ry");
      });
    });
  }


  /* ---------------- Pelacakan status (Fitur C) ---------------- */
  const trackForm = $("#track-form");
  const trackInput = $("#track-input");
  const trackError = $("#track-error");
  const trackResult = $("#track-result");
  const RESI_RE = /^LADS-\d{4}-\d{4}$/;

  // Resi buatan pengguna disimpan di perangkat agar tetap bisa dilacak
  try {
    const saved = JSON.parse(localStorage.getItem("sapa-resi") || "{}");
    Object.assign(TRACKINGS, saved);
  } catch (err) { /* abaikan */ }

  function saveResi(code, data) {
    try {
      const saved = JSON.parse(localStorage.getItem("sapa-resi") || "{}");
      saved[code] = data;
      localStorage.setItem("sapa-resi", JSON.stringify(saved));
    } catch (err) { /* abaikan */ }
  }

  function setTrackError(msg) {
    trackError.innerHTML = msg ? `${msg}` : "";
    trackInput.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function track(code) {
    code = code.trim().toUpperCase().replace(/\s+/g, "");
    trackInput.value = code;
    if (!code) { setTrackError("Masukkan nomor resi terlebih dahulu."); trackInput.focus(); return; }
    if (!RESI_RE.test(code)) { setTrackError("Format nomor resi tidak sesuai. Gunakan format <span class='mono'>LADS-2026-0891</span>."); trackInput.focus(); return; }
    setTrackError("");

    trackResult.innerHTML = `<div class="track-loading" aria-label="Memuat status">
      <div class="skeleton" style="width:40%"></div><div class="skeleton" style="width:70%"></div><div class="skeleton" style="height:64px"></div></div>`;

    setTimeout(() => {
      const data = TRACKINGS[code];
      if (!data) {
        trackResult.innerHTML = `<div class="track-empty">${icon("i-alert")}<p><strong style="color:var(--ink)">Nomor resi ${esc(code)} tidak ditemukan.</strong><br>Periksa kembali nomor pada bukti pengajuan, atau coba salah satu nomor simulasi di atas.</p></div>`;
        return;
      }
      renderTracking(code, data);
    }, reduceMotion ? 0 : 650);
  }

  function renderTracking(code, d) {
    const svc = serviceById(d.service);
    const finished = d.done >= STEPS.length;
    const p = Math.min(d.done, STEPS.length - 1) / (STEPS.length - 1);
    // Tiap tahap = kolom pada lembar disposisi; tahap selesai mendapat cap stempel, tahap aktif cap yang sedang dibubuhkan
    const steps = STEPS.map((s, i) => {
      const st = i < d.done ? "is-done" : i === d.done ? "is-active" : "is-pending";
      const label = st === "is-done" ? "selesai" : st === "is-active" ? "sedang berjalan" : "menunggu";
      const date = st === "is-done" ? d.dates[i] : st === "is-active" ? "Sedang diproses" : "Menunggu";
      return `<li class="stamp-cell ${st}" style="--i:${i}" ${st === "is-active" ? 'aria-current="step"' : ""}>
        <span class="stamp-slot"><span class="stamp">${st === "is-pending" ? `<b>${i + 1}</b>` : icon(st === "is-done" ? "i-check" : s.icon)}</span></span>
        <span class="stamp-num">Tahap ${i + 1}<span class="sr-only">, ${label}</span></span>
        <h4>${esc(s.title)}</h4>
        <p>${esc(s.desc)}</p>
        <span class="stamp-date">${esc(date || "")}</span>
      </li>`;
    }).join("");

    const actions = finished
      ? `<p class="track-note">Dokumen ditandatangani elektronik dan siap diunduh.</p>
         <a class="btn btn-primary" href="assets/docs/contoh-dokumen-tte.pdf" download>${icon("i-download")} Unduh Dokumen</a>`
      : `<p class="track-note">Estimasi selesai: ${svc.days} hari kerja sejak diajukan.</p>
         <button type="button" class="btn btn-ghost" data-refresh="${code}">Perbarui status</button>`;

    trackResult.innerHTML = `
      <div class="slip-head">
        <div><span class="slip-label">Nomor resi</span><strong class="mono">${esc(code)}</strong></div>
        <p class="slip-status">${finished ? "Selesai, dokumen siap" : "Tahap " + (d.done + 1) + " dari 4, sedang diproses"}</p>
      </div>
      <dl class="slip-meta">
        <div><dt>Layanan</dt><dd>${esc(svc.title)}</dd></div>
        <div><dt>Pemohon</dt><dd>${esc(d.name)}, ${esc(d.org)}</dd></div>
        <div><dt>Diajukan</dt><dd>${esc(d.submitted)}</dd></div>
      </dl>
      <ol class="stamps" style="--p:0" aria-label="Tahapan permohonan ${esc(code)}">${steps}</ol>
      <div class="track-actions">${actions}</div>`;

    const tl = $(".stamps", trackResult);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      tl.style.setProperty("--p", p);
      tl.classList.add("is-in");
    }));
  }

  trackForm.addEventListener("submit", (e) => { e.preventDefault(); track(trackInput.value); });
  trackInput.addEventListener("input", () => { if (trackInput.getAttribute("aria-invalid") === "true") setTrackError(""); });
  $$(".resi-link").forEach((b) => b.addEventListener("click", () => track(b.dataset.resi)));
  trackResult.addEventListener("click", (e) => {
    const r = e.target.closest("[data-refresh]");
    if (r) track(r.dataset.refresh);
  });

  /* ---------------- Unduhan & FAQ (Fitur D) ---------------- */
  $("#downloads").innerHTML = DOWNLOADS.map((d) => `
    <li class="download">
      <span class="file-type ${d.ext.toLowerCase()}" aria-hidden="true">${d.ext}</span>
      <div class="download-body">
        <strong>${esc(d.title)}</strong>
        <span>${esc(d.desc)}</span>
        <span class="download-meta">${d.ext} · ${esc(d.size)}</span>
      </div>
      <a class="btn btn-ghost" href="${d.file}" download aria-label="Unduh ${esc(d.title)} (${d.ext}, ${esc(d.size)})">${icon("i-download")} Unduh</a>
    </li>`).join("");

  const faqList = $("#faq-list");
  faqList.innerHTML = FAQS.map((f, i) => `
    <div class="faq-item${i === 0 ? " is-open" : ""}">
      <h3 style="font-size:inherit;margin:0">
        <button type="button" class="faq-q" id="faq-q-${i}" aria-expanded="${i === 0}" aria-controls="faq-a-${i}">
          <span>${esc(f.q)}</span><span class="faq-sign" aria-hidden="true"></span>
        </button>
      </h3>
      <div class="faq-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}"><div><p>${esc(f.a)}</p></div></div>
    </div>`).join("");

  faqList.addEventListener("click", (e) => {
    const btn = e.target.closest(".faq-q");
    if (!btn) return;
    const item = btn.closest(".faq-item");
    const willOpen = !item.classList.contains("is-open");
    $$(".faq-item", faqList).forEach((it) => {
      it.classList.remove("is-open");
      $(".faq-q", it).setAttribute("aria-expanded", "false");
    });
    if (willOpen) { item.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
  });

  $("#footer-services").innerHTML = SERVICES.map((s) =>
    `<li><button type="button" data-open-form="${s.id}">${esc(s.title)}</button></li>`).join("");

  /* ---------------- Modal formulir (Fitur E) ---------------- */
  const modal = $("#apply-modal");
  const form = $("#apply-form");
  const success = $("#apply-success");
  const fLayanan = $("#f-layanan");
  const fNama = $("#f-nama");
  const fInst = $("#f-instansi");
  const fKet = $("#f-ket");
  const fFile = $("#f-file");
  const dropzone = $("#dropzone");
  const fileChip = $("#file-chip");
  const submitBtn = $("#apply-submit");
  const backBtn = $("#step-back");
  const svcOptions = $("#svc-options");
  const modalTitle = $("#modal-title");
  let chosenFile = null;
  let lastResi = null;
  let lastTrigger = null;
  let step = 1;

  // Langkah 1: pilihan layanan sebagai pelat bernomor (sama dengan laci katalog)
  svcOptions.innerHTML = SERVICES.map((s, i) => `
    <label class="svc-opt"><input type="radio" name="layanan-opt" value="${s.id}">
      <span class="svc-opt-num">${String(i + 1).padStart(2, "0")}</span><span class="svc-opt-title">${esc(s.title)}</span><span class="svc-opt-days">${s.days} hari</span>
    </label>`).join("");
  svcOptions.addEventListener("change", (e) => { fLayanan.value = e.target.value; validateField("layanan"); });

  // Satu pertanyaan per langkah; tab map di atas menunjukkan posisi dan bisa diklik untuk kembali
  const STEP_TITLES = ["Layanan apa yang Anda ajukan?", "Siapa yang mengajukan?", "Unggah surat pengantar"];
  const STEP_KEYS = [["layanan"], ["nama", "instansi"], ["file"]];
  function goStep(n, focus = true) {
    step = n;
    $$(".step-pane", form).forEach((p) => { p.hidden = Number(p.dataset.step) !== n; });
    $$(".form-tabs [data-goto]").forEach((b) => {
      const k = Number(b.dataset.goto);
      b.disabled = k > n;
      b.classList.toggle("is-done", k < n);
      if (k === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    modalTitle.textContent = STEP_TITLES[n - 1];
    backBtn.hidden = n === 1;
    submitBtn.textContent = n === 3 ? "Kirim Permohonan" : "Lanjut";
    if (!focus) return;
    const first = n === 1 ? ($("input:checked", svcOptions) || $("input", svcOptions)) : n === 2 ? fNama : fFile;
    (n === 3 ? modalTitle : first).focus();
  }
  $$(".form-tabs [data-goto]").forEach((b) => b.addEventListener("click", () => goStep(Number(b.dataset.goto))));
  backBtn.addEventListener("click", () => goStep(step - 1));

  function resetForm() {
    form.reset();
    fLayanan.value = "";
    fKet.value = "";
    chosenFile = null;
    showFile();
    ["layanan", "nama", "instansi", "file"].forEach((k) => setError(k, ""));
    form.hidden = false;
    success.hidden = true;
    submitBtn.disabled = false;
  }

  function openForm(serviceId, note) {
    lastTrigger = document.activeElement;
    resetForm();
    if (serviceId) {
      fLayanan.value = serviceId;
      $(`input[value="${serviceId}"]`, svcOptions).checked = true;
    }
    if (note) fKet.value = note;
    modal.showModal();
    goStep(serviceId ? 2 : 1); // layanan sudah dipilih dari katalog: langsung ke data pemohon
  }

  function closeForm() {
    modal.close();
  }
  modal.addEventListener("close", () => {
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
  });

  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open-form]");
    if (opener) { e.preventDefault(); openForm(opener.dataset.openForm || ""); }
    if (e.target.closest("[data-close-modal]")) closeForm();
  });
  // Klik di luar kotak (backdrop) menutup modal
  modal.addEventListener("click", (e) => { if (e.target === modal) closeForm(); });

  const errorEls = { layanan: "#e-layanan", nama: "#e-nama", instansi: "#e-instansi", file: "#e-file" };
  const inputEls = { layanan: svcOptions, nama: fNama, instansi: fInst, file: fFile };

  function setError(key, msg) {
    $(errorEls[key]).innerHTML = msg ? `${icon("i-alert")}<span>${msg}</span>` : "";
    inputEls[key].setAttribute("aria-invalid", msg ? "true" : "false");
    if (key === "file") dropzone.classList.toggle("is-invalid", !!msg);
  }

  function validateField(key) {
    let msg = "";
    if (key === "layanan" && !fLayanan.value) msg = "Pilih jenis layanan yang diajukan.";
    if (key === "nama") {
      const v = fNama.value.trim();
      if (!v) msg = "Nama pemohon wajib diisi.";
      else if (v.length < 3) msg = "Nama terlalu pendek, minimal 3 huruf.";
    }
    if (key === "instansi" && !fInst.value.trim()) msg = "Isi instansi atau asal Anda, mis. nama kampus.";
    if (key === "file" && !chosenFile) msg = "Unggah surat pengantar dalam format PDF, JPG, atau PNG.";
    setError(key, msg);
    return !msg;
  }
  fNama.addEventListener("blur", () => { if (fNama.value) validateField("nama"); });
  fInst.addEventListener("blur", () => { if (fInst.value) validateField("instansi"); });
  [fNama, fInst].forEach((el) => el.addEventListener("input", () => {
    if (el.getAttribute("aria-invalid") === "true") validateField(el === fNama ? "nama" : "instansi");
  }));

  const formatSize = (b) => b < 1024 * 1024 ? (b / 1024).toFixed(0) + " KB" : (b / 1024 / 1024).toFixed(1).replace(".", ",") + " MB";

  function acceptFile(file) {
    if (!file) return;
    const okType = /\.(pdf|jpe?g|png)$/i.test(file.name);
    if (!okType) { chosenFile = null; showFile(); setError("file", "Format tidak didukung. Gunakan PDF, JPG, atau PNG."); return; }
    if (file.size > 2 * 1024 * 1024) { chosenFile = null; showFile(); setError("file", `Ukuran file ${formatSize(file.size)} melebihi batas 2 MB.`); return; }
    chosenFile = file;
    showFile();
    setError("file", "");
  }

  function showFile() {
    if (chosenFile) {
      $("#file-name").textContent = chosenFile.name;
      $("#file-size").textContent = formatSize(chosenFile.size);
      fileChip.hidden = false;
      dropzone.hidden = true;
    } else {
      fileChip.hidden = true;
      dropzone.hidden = false;
      fFile.value = "";
    }
  }

  fFile.addEventListener("change", () => acceptFile(fFile.files[0]));
  $("#file-remove").addEventListener("click", () => { chosenFile = null; showFile(); fFile.focus(); });
  ["dragenter", "dragover"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("is-drag"); }));
  ["dragleave", "drop"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("is-drag"); }));
  dropzone.addEventListener("drop", (e) => acceptFile(e.dataTransfer.files[0]));

  function newResi() {
    let code;
    do { code = "LADS-2026-" + String(1100 + Math.floor(Math.random() * 8800)).padStart(4, "0"); } while (TRACKINGS[code]);
    return code;
  }

  function nowLabel() {
    const d = new Date();
    const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const pad = (n) => String(n).padStart(2, "0");
    return { date: `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`, time: `${pad(d.getHours())}.${pad(d.getMinutes())}` };
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const keys = STEP_KEYS[step - 1];
    const valid = keys.map(validateField);
    const firstBad = keys.find((k, i) => !valid[i]);
    if (firstBad) { (firstBad === "layanan" ? $("input", svcOptions) : inputEls[firstBad]).focus(); return; }
    if (step < 3) { goStep(step + 1); return; }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Mengirim…`;

    setTimeout(() => {
      const code = newResi();
      const t = nowLabel();
      const data = {
        service: fLayanan.value,
        name: fNama.value.trim(),
        org: fInst.value.trim(),
        submitted: t.date,
        done: 1,
        dates: [`${t.date}, ${t.time}`]
      };
      TRACKINGS[code] = data;
      saveResi(code, data);
      lastResi = code;

      $("#success-resi").textContent = code;
      $("#success-text").textContent = `${serviceById(data.service).title} atas nama ${data.name}.`;
      $("#copy-note").textContent = "";
      form.hidden = true;
      $$(".form-tabs [data-goto]").forEach((b) => { b.disabled = true; b.classList.add("is-done"); b.removeAttribute("aria-current"); });
      success.hidden = false;
      $("#success-title").focus();
    }, reduceMotion ? 0 : 900);
  });

  $("#copy-resi").addEventListener("click", async () => {
    const note = $("#copy-note");
    try {
      await navigator.clipboard.writeText(lastResi);
      note.textContent = "Nomor resi tersalin ke papan klip.";
    } catch (err) {
      note.textContent = "Salin manual: " + lastResi;
    }
  });

  $("#track-now").addEventListener("click", () => {
    lastTrigger = null;
    closeForm();
    scrollToEl($("#lacak"));
    track(lastResi);
  });

  /* ---------------- Animasi muncul saat scroll ---------------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  $("#year").textContent = new Date().getFullYear();

  renderCatalog();

  /* ---------------- Galeri arsip + lightbox ---------------- */
  const gSrc = (g, w) => g.src || IMG(PHOTOS[g.unsplash], w, Math.round(w * g.h / g.w));
  // Koleksi galeri ikut bisa dicari lewat Smart Search
  GALLERY.forEach((g) => {
    if (ARCHIVES.some((a) => a.code === g.code)) return;
    const cat = g.status === "restorasi" ? "konservasi" : /Manuskrip|Surat kabar/.test(g.type) ? "akademik" : "akses-publik";
    ARCHIVES.push({ code: g.code, title: g.title, year: g.year, type: g.type, status: g.status, cat });
  });
  $("#gallery").innerHTML = GALLERY.map((g, i) => `
    <li class="g-item">
      <button type="button" class="g-open" data-g="${i}" aria-label="Lihat ${esc(g.title)}">
        <span class="g-mat"><img src="${gSrc(g, 640)}" alt="" width="${g.w}" height="${g.h}" loading="lazy" decoding="async"></span>
        <span class="g-label"><span class="g-type mono">${esc(g.type)} · ${esc(g.year)}</span><span class="g-title">${esc(g.title)}</span></span>
      </button>
    </li>`).join("");

  const lb = $("#lightbox");
  let lbIdx = 0;
  function openLightbox(i) {
    lbIdx = (i + GALLERY.length) % GALLERY.length;
    const g = GALLERY[lbIdx];
    const img = $("#lb-img");
    img.src = gSrc(g, 1200); img.alt = g.title;
    $("#lb-code").textContent = g.code;
    $("#lb-title").textContent = g.title;
    $("#lb-meta").innerHTML = `<div><dt>Jenis</dt><dd>${esc(g.type)}</dd></div><div><dt>Tahun</dt><dd>${esc(g.year)}</dd></div><div><dt>Akses</dt><dd>${esc(ARCHIVE_STATUS[g.status])}</dd></div>`;
    $("#lb-request").textContent = g.status === "digital" ? "Minta salinan digital" : g.status === "ruang-baca" ? "Ajukan izin riset" : "Konsultasi restorasi";
    $("#lb-credit").innerHTML = `Sumber: <a href="${g.url}" target="_blank" rel="noopener">${esc(g.credit)}</a>, ${esc(g.license)}.`;
    $("#lb-count").textContent = `${lbIdx + 1} / ${GALLERY.length}`;
    if (!lb.open) { lastTrigger = document.activeElement; lb.showModal(); }
  }
  $("#gallery").addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (b) openLightbox(Number(b.dataset.g)); });
  $("#lb-prev").addEventListener("click", () => openLightbox(lbIdx - 1));
  $("#lb-next").addEventListener("click", () => openLightbox(lbIdx + 1));
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") openLightbox(lbIdx + 1);
    if (e.key === "ArrowLeft") openLightbox(lbIdx - 1);
  });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest("[data-lb-close]")) lb.close(); });
  lb.addEventListener("close", () => { if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true }); });
  $("#lb-request").addEventListener("click", () => {
    const g = GALLERY[lbIdx];
    lb.close();
    openForm(MATCH[g.status].service, `Terkait arsip: ${g.title} (${g.year}), kode ${g.code}`);
  });

  // Buka dengan #hash: konten dirender JS, jadi lompat ulang ke section tujuan setelah siap
  if (location.hash && document.querySelector(location.hash)) window.addEventListener("load", () => document.querySelector(location.hash).scrollIntoView({ behavior: "instant" }));

  // Animasi per section: tiap grup punya gaya masuk sendiri (laci ditarik, foto terbuka, kertas dicap, daftar berurutan)
  const animGroups = [["#service-grid", "catalog"], ["#gallery", "stagger"],[".alur-photo", "clip"], [".flow", "stagger"], ["#downloads", "stagger"], ["#faq-list", "stagger"], [".cta-visual", "cta"]];
  if (!reduceMotion && "IntersectionObserver" in window) {
    const animIo = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        animIo.unobserve(en.target);
        setTimeout(() => en.target.classList.add("anim-done"), 1600); // lepas transisi agar hover tetap responsif
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
    animGroups.forEach(([sel, type]) => {
      const el = $(sel);
      if (!el) return;
      el.dataset.anim = type;
      [...el.children].forEach((c, i) => c.style.setProperty("--i", i));
      if (type === "catalog") $$(".drawer", el).forEach((d, i) => d.style.setProperty("--i", i));
      animIo.observe(el);
    });
  }
  // Gambar di-decode di luar thread utama agar scroll tidak tersendat
  $$("img").forEach((img) => { img.decoding = "async"; });
})();
