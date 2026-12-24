/* Fondasi aplikasi: penyimpanan, helper UI, TTS, dan registri halaman/aksi. */
(function () {
  "use strict";
  const C = window.Core;
  const D = window.DATA;
  const esc = C.esc;
  const KEY = "nurani.v1";
  const DOSEN_KEY = "nurani.dosen.v1";

  const App = (window.App = {
    C,
    D,
    esc,
    pages: {},
    forms: {},
    actions: {},
    changes: {},
    inputs: {},
    ui: {
      ctlStage: {},
      vctStage: {},
      quiz: null,
      refTab: "refleksi",
      materiTab: "ctl",
      dosenTab: "penilaian",
      lkpd: { type: "ctl", ctlId: D.CTL_ACTIVITIES[0].id, vctId: D.DILEMMAS[0].id, filled: false },
    },
  });

  function defaultState() {
    return {
      version: C.SCHEMA_VERSION,
      profile: { nama: "", nim: "", kelas: "", prodi: "PGSD" },
      settings: { scale: 1, contrast: false, motion: false, ttsRate: 0.95 },
      ctl: {},
      vct: {},
      quiz: { attempts: [] },
      refleksi: { answers: {}, savedAt: null },
      sikap: { self: {}, savedAt: null, peers: [] },
      feedback: null,
      drafts: {},
      updatedAt: null,
    };
  }

  function merge(base, incoming) {
    const out = Object.assign(base, incoming || {});
    const fresh = defaultState();
    for (const k of ["profile", "settings", "quiz", "refleksi", "sikap"]) {
      out[k] = Object.assign(fresh[k], (incoming && incoming[k]) || {});
    }
    for (const k of ["ctl", "vct", "drafts"]) if (!out[k] || typeof out[k] !== "object") out[k] = {};
    if (!Array.isArray(out.quiz.attempts)) out.quiz.attempts = [];
    if (!Array.isArray(out.sikap.peers)) out.sikap.peers = [];
    return out;
  }

  function readJSON(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      App.toast("Gagal menyimpan: penyimpanan browser penuh atau diblokir.", true);
      return false;
    }
  }

  App.defaultState = defaultState;
  App.mergeState = (incoming) => merge(defaultState(), incoming);
  App.state = merge(defaultState(), readJSON(KEY));
  App.dosen = Object.assign({ students: {}, grades: {} }, readJSON(DOSEN_KEY) || {});

  App.save = function () {
    App.state.updatedAt = new Date().toISOString();
    return writeJSON(KEY, App.state);
  };
  App.saveDosen = () => writeJSON(DOSEN_KEY, App.dosen);
  App.resetState = function () {
    const settings = App.state.settings;
    App.state = defaultState();
    App.state.settings = settings;
    App.save();
  };
  App.storageBytes = function () {
    let total = 0;
    for (const k of [KEY, DOSEN_KEY]) total += (localStorage.getItem(k) || "").length;
    return total;
  };

  App.now = () => new Date().toISOString();
  App.today = () => new Date().toISOString().slice(0, 10);

  // ---------- Draf otomatis ----------
  let draftTimer = null;
  App.draft = (formKey, name) => (App.state.drafts[formKey] || {})[name];
  App.setDraft = function (formKey, name, value) {
    (App.state.drafts[formKey] = App.state.drafts[formKey] || {})[name] = value;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(App.save, 400);
  };
  App.clearDraft = function (formKey) {
    delete App.state.drafts[formKey];
  };
  /** Nilai tersimpan lebih diutamakan daripada draf, lalu nilai bawaan. */
  App.val = function (formKey, name, saved, fallback) {
    if (saved !== undefined && saved !== null) return saved;
    const d = App.draft(formKey, name);
    return d !== undefined ? d : fallback || "";
  };

  // ---------- Komponen form ----------
  let fieldSeq = 0;
  App.textarea = function (name, label, value, opts) {
    const o = opts || {};
    const id = "f-" + name + "-" + ++fieldSeq;
    return `<div class="field"><label for="${id}">${esc(label)}${o.required ? ' <span aria-hidden="true" class="muted">*</span>' : ""}</label>${
      o.hint ? `<span class="hint" id="${id}-h">${esc(o.hint)}</span>` : ""
    }<textarea id="${id}" name="${name}" rows="${o.rows || 4}" ${o.required ? "required" : ""} ${o.hint ? `aria-describedby="${id}-h"` : ""} ${
      o.readonly ? "readonly" : "data-draft"
    } ${o.placeholder ? `placeholder="${esc(o.placeholder)}"` : ""}>${esc(value || "")}</textarea></div>`;
  };
  App.input = function (name, label, value, opts) {
    const o = opts || {};
    const id = "f-" + name + "-" + ++fieldSeq;
    return `<div class="field"><label for="${id}">${esc(label)}${o.required ? ' <span aria-hidden="true" class="muted">*</span>' : ""}</label>${
      o.hint ? `<span class="hint" id="${id}-h">${esc(o.hint)}</span>` : ""
    }<input id="${id}" type="${o.type || "text"}" name="${name}" value="${esc(value || "")}" ${o.required ? "required" : ""} ${
      o.hint ? `aria-describedby="${id}-h"` : ""
    } ${o.draft === false ? "" : "data-draft"} ${o.placeholder ? `placeholder="${esc(o.placeholder)}"` : ""} ${o.autocomplete ? `autocomplete="${o.autocomplete}"` : ""}></div>`;
  };
  App.silaChecks = function (name, selected, legend) {
    const set = new Set((selected || []).map(Number));
    return `<fieldset><legend>${esc(legend)}</legend>${D.SILA.map(
      (s) => `<label class="check"><input type="checkbox" name="${name}" value="${s.n}" ${set.has(s.n) ? "checked" : ""}><span>${s.ikon} <strong>Sila ${s.n}</strong> — ${esc(s.nama)}</span></label>`
    ).join("")}</fieldset>`;
  };
  App.silaChips = (list) => (list || []).map((n) => `<span class="chip gold" title="${esc(D.SILA[n - 1].nama)}">Sila ${n}</span>`).join(" ");
  App.progressBar = (done, total, label) => {
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(label || "Progres")}"><span style="width:${pct}%"></span></div>`;
  };
  App.lines = (text) => String(text || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

  App.stepper = function (syntax, access, current, action, id, theme) {
    return `<ol class="stepper ${theme || ""}" aria-label="Tahapan sintaks">${syntax
      .map((s, i) => {
        const a = access[i];
        const cls = [a.done ? "done" : "", current === s.n ? "current" : ""].join(" ");
        return `<li><button type="button" class="${cls}" data-action="${action}" data-id="${esc(id)}" data-stage="${s.n}" ${a.available ? "" : "disabled"} ${
          current === s.n ? 'aria-current="step"' : ""
        }><span class="num" aria-hidden="true">${a.done ? "✓" : s.n}</span><span>${esc(s.nama)}${a.available ? "" : ' <span aria-hidden="true">🔒</span><span class="sr-only">(terkunci)</span>'}${
          a.done ? '<span class="sr-only">(selesai)</span>' : ""
        }</span></button></li>`;
      })
      .join("")}</ol>`;
  };
  App.pickStage = function (total, access, chosen) {
    if (chosen && access[chosen - 1] && access[chosen - 1].available) return chosen;
    const open = access.find((a) => a.available && !a.done);
    return open ? open.n : total;
  };
  App.stageIntro = function (syntax, n, total, model, unit) {
    const s = syntax[n - 1];
    return `<p class="muted small">${model} · ${unit || "Tahap"} ${n} dari ${total}</p><h2 id="stage-title" tabindex="-1">${esc(s.nama)}</h2>
      <div class="alert alert-info small"><strong>Peran guru:</strong> ${esc(s.guru)}<br><strong>Aktivitas siswa:</strong> ${esc(s.siswa)}</div>`;
  };
  App.speakBtn = (targetId) => `<button type="button" class="btn btn-ghost btn-sm" data-action="speak" data-target="${targetId}" aria-pressed="false">🔊 Bacakan</button>`;

  // ---------- Notifikasi & unduhan ----------
  let toastTimer = null;
  App.toast = function (msg, isError) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "toast show" + (isError ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.className = "toast"), 3500);
  };
  App.download = function (filename, content, mime) {
    const blob = new Blob([content], { type: mime || "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  App.slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "tanpa-nama";
  App.readFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });

  // ---------- Pengaturan tampilan ----------
  App.applySettings = function () {
    const s = App.state.settings;
    const root = document.documentElement;
    root.style.setProperty("--scale", String(s.scale || 1));
    root.classList.toggle("contrast", Boolean(s.contrast));
    root.classList.toggle("reduce-motion", Boolean(s.motion));
  };

  // ---------- Perangkat ----------
  App.isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  App.iosStorageNote = () =>
    App.isIOS()
      ? `<p class="alert alert-warn small">Di iPhone/iPad, Safari dapat menghapus data situs yang tidak dibuka selama 7 hari. Ekspor portofolio secara berkala sebagai cadangan.</p>`
      : "";

  // ---------- Konfeti perayaan ----------
  App.reducedMotion = () =>
    Boolean(App.state.settings.motion) || (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  App.confetti = function () {
    if (App.reducedMotion()) return;
    const colors = ["#d97706", "#be185d", "#15803d", "#0369a1", "#0f766e", "#fbbf24"];
    const box = document.createElement("div");
    box.className = "confetti";
    box.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 70; i += 1) {
      const piece = document.createElement("i");
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = Math.random() * 0.6 + "s";
      piece.style.transform = "rotate(" + Math.round(Math.random() * 360) + "deg)";
      box.appendChild(piece);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3600);
  };

  // ---------- Bacakan (Web Speech API, tanpa server) ----------
  let speakingBtn = null;
  function resetSpeakBtn() {
    if (speakingBtn) {
      speakingBtn.setAttribute("aria-pressed", "false");
      speakingBtn.textContent = "🔊 Bacakan";
    }
    speakingBtn = null;
  }
  App.speak = function (text, btn) {
    if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") {
      App.toast("Browser ini tidak mendukung fitur bacakan.", true);
      return;
    }
    const synth = window.speechSynthesis;
    const wasSame = speakingBtn === btn;
    synth.cancel();
    resetSpeakBtn();
    if (wasSame) return;
    // Kalimat dibacakan satu per satu: utterance panjang sering terpotong di Chrome.
    // Tanpa regex lookbehind, yang baru didukung Safari iOS 16.4.
    const parts = String(text).replace(/([.!?])\s+/g, "$1\n").split(/\n+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return;
    const voice = synth.getVoices().find((v) => /^(id|in)[-_]/i.test(v.lang));
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = voice ? voice.lang : "id-ID";
      if (voice) u.voice = voice;
      u.rate = Number(App.state.settings.ttsRate) || 0.95;
      if (i === parts.length - 1) u.onend = resetSpeakBtn;
      u.onerror = resetSpeakBtn;
      synth.speak(u);
    });
    speakingBtn = btn;
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "⏹ Hentikan";
  };
  App.stopSpeaking = function () {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    resetSpeakBtn();
  };

  // ---------- Ringkasan progres (dipakai mahasiswa & dosen) ----------
  App.STAGES = 7;
  App.stagesDone = (x) => {
    const m = {};
    for (let i = 1; i <= App.STAGES; i += 1) m[i] = !!(x && x["s" + i]);
    return m;
  };
  App.summary = function (s) {
    const count = (list, store) => {
      let done = 0;
      let complete = 0;
      for (const it of list) {
        const n = C.countDone(App.stagesDone(store[it.id]), App.STAGES);
        done += n;
        if (n === App.STAGES) complete += 1;
      }
      return { done, total: list.length * App.STAGES, complete };
    };
    const ctl = count(D.CTL_ACTIVITIES, s.ctl || {});
    const vct = count(D.DILEMMAS, s.vct || {});
    const scores = (s.quiz.attempts || []).map((a) => a.score);
    const quizBest = scores.length ? Math.max(...scores) : null;
    const refFilled = D.REFLECTION.filter((r) => String((s.refleksi.answers || {})[r.id] || "").trim()).length;
    const att = C.attitudeScore(D.ATTITUDE, D.DIMENSIONS, s.sikap.self);
    return {
      ctlDone: ctl.done,
      ctlTotal: ctl.total,
      ctlComplete: ctl.complete,
      vctDone: vct.done,
      vctTotal: vct.total,
      vctComplete: vct.complete,
      quizBest,
      quizCount: scores.length,
      refFilled,
      attitude: att,
      peers: (s.sikap.peers || []).length,
    };
  };

  // Kait pratinjau langsung saat mengetik, dipilih menurut handler form.
  App.draftHooks = {};
  App.onDraftInput = function (el) {
    const form = el.closest("form");
    const hook = form && App.draftHooks[form.dataset.handler];
    if (hook) hook(form, el);
  };

  App.str = (fd, name) => String(fd.get(name) || "").trim();
  App.renderDiff = function (before, after) {
    const segs = C.diffWords(before, after);
    const sum = C.summarizeDiff(segs);
    const html = segs.map((s) => (s.op === "insert" ? `<ins>${esc(s.text)}</ins>` : s.op === "delete" ? `<del>${esc(s.text)}</del>` : esc(s.text))).join("");
    return `<div class="diff" aria-label="Perbandingan jawaban awal dan revisi">${html || "<span class='muted'>(kosong)</span>"}</div>
      <p class="small muted">+${sum.added} kata ditambahkan · −${sum.removed} kata dihapus · ${Math.round(sum.changeRatio * 100)}% berubah</p>`;
  };
  App.nextBtn = (action, id, n, total, unit) =>
    n < total ? `<button type="button" class="btn" data-action="${action}" data-id="${esc(id)}" data-stage="${n + 1}">Lanjut ke ${unit || "tahap"} ${n + 1} →</button>` : "";

  /** Pilihan pencocokan berbentuk select. Hasil percobaan terakhir menandai baris benar/salah. */
  App.matchingRows = function (prefix, items, options, saved, lastResult, locked) {
    return items
      .map((it) => {
        const d = lastResult && lastResult.detail.find((x) => x.id === it.id);
        const cls = d ? (d.ok ? "correct" : "wrong") : "";
        const id = `${prefix}-${it.id}`;
        const cur = saved ? saved[it.id] : undefined;
        return `<div class="match-row ${cls}"><label class="item" for="${id}">${esc(it.teks)}</label>
          <div><select id="${id}" name="${it.id}" required ${locked ? "disabled" : ""}><option value="">Pilih…</option>${options
            .map((o) => `<option value="${esc(o.value)}" ${String(cur) === String(o.value) ? "selected" : ""}>${esc(o.label)}</option>`)
            .join("")}</select>${d ? `<span class="small">${d.ok ? "✓ Benar" : "✗ Belum tepat"}</span>` : ""}${locked && it.alasan ? `<div class="small muted">${esc(it.alasan)}</div>` : ""}</div></div>`;
      })
      .join("");
  };
})();
