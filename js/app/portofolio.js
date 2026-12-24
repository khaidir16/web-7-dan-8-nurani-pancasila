/* Portofolio mahasiswa: ringkasan, rincian, ekspor/impor, dan umpan balik dosen. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  const block = (label, text) => `<p class="small muted" style="margin:8px 0 2px">${esc(label)}</p><div class="locked-answer">${esc(text || "-")}</div>`;

  // ---------- Tampilan baca-saja (mahasiswa & dosen) ----------
  const N = () => App.STAGES;

  App.viewCtl = function (s) {
    const parts = D.CTL_ACTIVITIES.filter((a) => s.ctl[a.id] && (s.ctl[a.id].s1 || (s.ctl[a.id].opened || []).length)).map((a) => {
      const st = Object.assign({ opened: [], diskusi: [], jurnal: [] }, s.ctl[a.id]);
      const n = C.countDone(App.stagesDone(st), N());
      const optLabel = (v) => (a.matching.options.find((o) => o.value === String(v)) || { label: v || "-" }).label;
      const pct = App.ctlCompliance(a, st.jurnal);
      return `<details><summary>${esc(a.judul)} (${esc(a.lingkungan)}) — ${n}/${N()} tahap</summary>
        ${st.s1 ? `<h4>1. Konstruktivisme <span class="muted small">(${C.formatDate(st.s1.at)})</span></h4>${block("Pengalaman awal (terkunci)", st.s1.pengalaman)}` : ""}
        ${st.s2 ? `<h4>2. Inkuiri</h4><p class="small">Situasi diamati: ${st.opened.length}/${a.situasi.length} · Percobaan: ${st.tries2 || 1} · ${st.s2.firstCorrect ? '<span class="chip ok">Tepat pada percobaan pertama</span>' : '<span class="chip warn">Tepat setelah beberapa percobaan</span>'}</p>
          ${block("Aturan yang ditemukan", st.s2.aturan.join("\n"))}<ul class="small">${a.matching.items.map((it) => `<li>${esc(it.teks)} → ${esc(optLabel(st.s2.answers[it.id]))}</li>`).join("")}</ul>` : ""}
        ${st.s3 ? `<h4>3. Bertanya</h4>${block("Pertanyaan", st.s3.pertanyaan.join("\n"))}<p class="small">Narasumber: ${esc(st.s3.narasumber)}</p>${block("Jawaban", st.s3.jawaban)}` : ""}
        ${st.diskusi.length ? `<h4>4. Masyarakat belajar (${st.diskusi.length} pendapat)</h4><ul class="small">${st.diskusi.map((d) => `<li><strong>${esc(d.nama)}:</strong> ${esc(d.pendapat)}</li>`).join("")}</ul>${st.s4 ? block("Kesepakatan kelompok", st.s4.kesepakatan) : ""}` : ""}
        ${st.s5 ? `<h4>5. Pemodelan</h4><p class="small">Ditiru dari ${esc(a.model.tokoh)}: ${st.s5.tiru.map((i) => esc(a.model.perilaku[i])).join("; ")}</p>${block("Cara meniru", st.s5.langkah)}` : ""}
        ${st.s6 ? `<h4>6. Refleksi</h4><p class="small muted">Pemahaman baru dibandingkan pengalaman awal:</p>${App.renderDiff(st.s1.pengalaman, st.s6.pemahaman)}${block("Rencana penerapan", st.s6.rencana)}<p>${App.silaChips(st.s6.sila)}</p>` : ""}
        ${st.jurnal.length ? `<h4>7. Penilaian autentik</h4><p class="small">Jurnal ${C.distinctDays(st.jurnal)} hari · ketaatan ${pct === null ? "–" : pct + "%"}${st.s7 ? ' · <span class="chip ok">Selesai</span>' : ""}</p>
          <ul class="small">${st.jurnal.map((j) => `<li>${esc(j.tanggal)}: ${(j.taat || []).length}/${a.matching.items.length} aturan ditaati${j.catatan ? " — " + esc(j.catatan) : ""}</li>`).join("")}</ul>` : ""}
      </details>`;
    });
    return parts.join("") || `<p class="muted">Belum ada kegiatan CTL yang dikerjakan.</p>`;
  };

  App.viewVct = function (s) {
    const parts = D.DILEMMAS.filter((d) => s.vct[d.id] && s.vct[d.id].s1).map((d) => {
      const st = Object.assign({ opened: [], tries3: [], kebiasaan: [] }, s.vct[d.id]);
      const n = C.countDone(App.stagesDone(st), N());
      const alt = (id) => d.alternatif.find((a) => a.id === id);
      const pct = App.vctConsistency(d, st.kebiasaan);
      return `<details><summary>${esc(d.judul)} (${esc(d.nilai)}) — ${n}/${N()} langkah</summary>
        <h4>1. Memilih secara bebas <span class="muted small">(${C.formatDate(st.s1.at)})</span></h4>${block("Pilihan awal (terkunci)", st.s1.pilihan)}${block("Alasan", st.s1.alasan)}
        ${st.s2 ? `<h4>2. Memilih dari alternatif</h4><p class="small">Alternatif baru baginya: ${(st.s2.baru || []).map((x) => x.toUpperCase()).join(", ") || "-"}</p>${block("Alternatif sendiri", st.s2.altSendiri)}${block("Akibat yang dibayangkan", st.s2.akibatSendiri)}` : ""}
        ${st.tries3.length ? `<h4>3. Menimbang konsekuensi</h4><p class="small">Urutan pilihan: ${st.tries3.map((id) => `${id.toUpperCase()} ${App.valueChip((alt(id) || {}).kategori)}`).join(" → ")}</p>${st.s3 ? block("Alasan pilihan akhir", st.s3.alasan) : ""}` : ""}
        ${st.s4 ? `<h4>4. Menghargai pilihan</h4><p class="small">Keyakinan: ${st.s4.yakin}/4 (${esc(D.CONFIDENCE[st.s4.yakin - 1])}) ${App.silaChips(st.s4.sila)}</p>${block("Mengapa berharga", st.s4.berharga)}` : ""}
        ${st.s5 ? `<h4>5. Menegaskan pilihan</h4><p class="small muted">Pernyataan sikap dibandingkan pilihan awal (disampaikan kepada ${esc(st.s5.kepada)}):</p>${App.renderDiff(st.s1.pilihan, st.s5.pernyataan)}${st.s5.tanggapan ? block("Tanggapan", st.s5.tanggapan) : ""}` : ""}
        ${st.s6 ? `<h4>6. Bertindak</h4>${block("Rencana tindakan", `${st.s6.apa}\nKapan: ${st.s6.kapan}\nDi mana: ${st.s6.dimana}${st.s6.pendukung ? "\nPendukung: " + st.s6.pendukung : ""}`)}` : ""}
        ${st.kebiasaan.length ? `<h4>7. Kebiasaan</h4><p class="small">${C.distinctDays(st.kebiasaan)} hari tercatat · konsistensi ${pct === null ? "–" : pct + "%"}${st.s7 ? ' · <span class="chip ok">Selesai</span>' : ""}</p>
          <ul class="small">${st.kebiasaan.map((e) => `<li>${esc(e.tanggal)}: ${(e.kb || []).length}/${d.kebiasaan.length} kebiasaan${e.catatan ? " — " + esc(e.catatan) : ""}</li>`).join("")}</ul>` : ""}
      </details>`;
    });
    return parts.join("") || `<p class="muted">Belum ada dilema VCT yang dikerjakan.</p>`;
  };

  App.viewQuiz = function (s) {
    const a = s.quiz.attempts || [];
    if (!a.length) return `<p class="muted">Belum ada percobaan kuis.</p>`;
    return `<div class="table-wrap"><table><thead><tr><th>#</th><th>Waktu</th><th>Benar</th><th>Nilai</th></tr></thead><tbody>${a
      .map((x, i) => `<tr><td>${i + 1}</td><td>${C.formatDate(x.at)}</td><td>${x.correct}/${x.total}</td><td>${x.score}</td></tr>`)
      .join("")}</tbody></table></div>`;
  };

  App.viewRefleksi = function (s) {
    const ans = s.refleksi.answers || {};
    const ref = D.REFLECTION.map((r) => block(r.label, ans[r.id])).join("");
    return `<h3>Refleksi</h3>${ref}<h3 style="margin-top:16px">Penilaian diri</h3>${App.attitudeResult(s.sikap.self) || '<p class="muted">Belum lengkap.</p>'}
      <h3 style="margin-top:16px">Penilaian antarteman (diberikan)</h3>${App.peerTable(s.sikap.peers || [], false)}`;
  };

  // ---------- Halaman portofolio ----------
  App.pages.portofolio = function () {
    const s = App.state;
    const sum = App.summary(s);
    const p = s.profile;
    const fb = s.feedback;
    const fbHtml = fb
      ? `<section class="card accent"><h2>Umpan balik dosen</h2><p class="small muted">Diterima ${C.formatDate(fb.at)}</p>
        <div class="grid grid-3"><div><p class="muted small">Nilai CTL</p><p class="stat">${fb.ctl && fb.ctl.score !== null ? fb.ctl.score : "–"}</p></div>
        <div><p class="muted small">Nilai VCT</p><p class="stat">${fb.vct && fb.vct.score !== null ? fb.vct.score : "–"}</p></div>
        <div><p class="muted small">Nilai akhir</p><p class="stat">${fb.nilaiAkhir !== null && fb.nilaiAkhir !== undefined ? fb.nilaiAkhir + " (" + esc(fb.huruf) + ")" : "–"}</p></div></div>
        ${fb.catatan ? block("Catatan dosen", fb.catatan) : ""}</section>`
      : "";
    return `<div class="page-head"><h1>Portofolio</h1><p>Ringkasan seluruh kegiatan. Ekspor berkas portofolio (.json) untuk dikirim ke dosen, lalu impor berkas umpan balik dari dosen.</p></div>
      ${App.iosStorageNote()}
      <div class="grid grid-2">
        <section class="card"><h2>Identitas</h2>${
          p.nama && p.nim
            ? `<p><strong>${esc(p.nama)}</strong><br>NIM ${esc(p.nim)}${p.kelas ? " · " + esc(p.kelas) : ""}${p.prodi ? " · " + esc(p.prodi) : ""}</p>`
            : `<p class="alert alert-warn">Identitas belum diisi. Lengkapi di <a href="#/pengaturan">Pengaturan</a> sebelum mengekspor.</p>`
        }
          <div class="row"><button type="button" class="btn" data-action="export-portfolio">⬇️ Ekspor portofolio</button>
          <label class="btn btn-secondary">⬆️ Impor umpan balik dosen<input type="file" accept=".json,application/json" data-change="import-feedback" class="sr-only"></label></div>
          <details style="margin-top:14px"><summary>Cadangan & pemulihan</summary>
            <p class="small">Berkas portofolio juga berfungsi sebagai cadangan. Impor untuk memulihkan data di perangkat lain.</p>
            <div class="row"><label class="btn btn-ghost btn-sm">Pulihkan dari berkas<input type="file" accept=".json,application/json" data-change="import-portfolio" class="sr-only"></label>
            <button type="button" class="btn btn-danger btn-sm" data-action="reset-all">Hapus semua data saya</button></div></details>
        </section>
        <section class="card"><h2>Ringkasan</h2>
          <p>CTL: <strong>${sum.ctlDone}/${sum.ctlTotal}</strong> tahap · ${sum.ctlComplete} kegiatan tuntas</p>${App.progressBar(sum.ctlDone, sum.ctlTotal, "CTL")}
          <p style="margin-top:10px">VCT: <strong>${sum.vctDone}/${sum.vctTotal}</strong> langkah · ${sum.vctComplete} dilema tuntas</p>${App.progressBar(sum.vctDone, sum.vctTotal, "VCT")}
          <p style="margin-top:10px">Kuis terbaik: <strong>${sum.quizBest === null ? "–" : sum.quizBest}</strong> (${sum.quizCount} percobaan)</p>
          <p>Refleksi: <strong>${sum.refFilled}/${D.REFLECTION.length}</strong> · Penilaian diri: <strong>${sum.attitude.complete ? sum.attitude.overall : "belum lengkap"}</strong> · Antarteman: <strong>${sum.peers}</strong></p>
        </section>
      </div>
      ${fbHtml ? `<div style="margin-top:16px">${fbHtml}</div>` : ""}
      <h2 style="margin-top:24px">Rincian</h2>
      <section class="card stack"><h3>Aturan nyata (CTL)</h3>${App.viewCtl(s)}</section>
      <section class="card stack" style="margin-top:16px"><h3>Dilema nilai (VCT)</h3>${App.viewVct(s)}</section>
      <section class="card stack" style="margin-top:16px"><h3>Kuis</h3>${App.viewQuiz(s)}</section>
      <section class="card stack" style="margin-top:16px">${App.viewRefleksi(s)}</section>`;
  };

  App.actions["export-portfolio"] = function () {
    const s = App.state;
    if (!s.profile.nama || !s.profile.nim) {
      App.toast("Isi nama dan NIM terlebih dahulu.", true);
      location.hash = "#/pengaturan";
      return;
    }
    const data = JSON.parse(JSON.stringify(s));
    delete data.drafts;
    delete data.settings;
    const out = { app: C.APP_ID, type: "portfolio", version: C.SCHEMA_VERSION, exportedAt: App.now(), data };
    App.download(`portofolio-${App.slug(s.profile.nim)}-${App.slug(s.profile.nama)}.json`, JSON.stringify(out, null, 2), "application/json");
    App.toast("Portofolio diekspor. Kirim berkas ini ke dosen.");
  };

  async function readJSONFile(el) {
    const file = el.files && el.files[0];
    el.value = "";
    if (!file) return null;
    try {
      return JSON.parse(await App.readFile(file));
    } catch {
      App.toast("Berkas tidak dapat dibaca sebagai JSON.", true);
      return null;
    }
  }

  App.changes["import-feedback"] = async function (el) {
    const obj = await readJSONFile(el);
    if (!obj) return;
    const v = C.validateFeedback(obj, App.state.profile.nim);
    if (!v.ok) return App.toast(v.reason, true);
    App.state.feedback = obj;
    App.save();
    App.toast("Umpan balik dosen diterima.");
    App.render();
  };

  App.changes["import-portfolio"] = async function (el) {
    const obj = await readJSONFile(el);
    if (!obj) return;
    const v = C.validatePortfolio(obj);
    if (!v.ok) return App.toast(v.reason, true);
    if (!window.confirm(`Pulihkan portofolio milik ${obj.data.profile.nama || obj.data.profile.nim}? Data di perangkat ini akan diganti.`)) return;
    const settings = App.state.settings;
    App.state = App.mergeState(obj.data);
    App.state.settings = settings;
    App.save();
    App.toast("Portofolio dipulihkan.");
    App.render();
  };

  App.actions["reset-all"] = function () {
    if (!window.confirm("Hapus semua data belajar Anda di perangkat ini? Tindakan ini tidak dapat dibatalkan.")) return;
    App.resetState();
    App.ui.ctlStage = {};
    App.ui.vctStage = {};
    App.ui.quiz = null;
    App.toast("Semua data dihapus.");
    App.render();
  };
})();
