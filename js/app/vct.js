/* Dilema VCT: tujuh langkah klarifikasi nilai dengan pilihan awal yang dikunci. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const TOTAL = 7;
  const MIN_HARI = 3;
  const CAT = D.VALUE_CATEGORY;
  const LETTER = (id) => id.toUpperCase();

  const findDil = (id) => D.DILEMMAS.find((d) => d.id === id);
  const dilState = (id) => {
    const st = (App.state.vct[id] = App.state.vct[id] || {});
    st.opened = st.opened || [];
    st.tries3 = st.tries3 || [];
    st.kebiasaan = st.kebiasaan || [];
    return st;
  };
  const withDefaults = (st) => Object.assign({ opened: [], tries3: [], kebiasaan: [] }, st);
  const fk = (id, n) => `vct:${id}:${n}`;
  const str = App.str;
  const stageLabel = (n) => "VCT · Tingkat " + D.VCT_SYNTAX[n - 1].tingkat;

  /** Persentase kebiasaan yang dicentang pada seluruh entri daftar periksa. */
  App.vctConsistency = function (d, list) {
    const total = (list || []).length * d.kebiasaan.length;
    if (!total) return null;
    const ticked = list.reduce((n, e) => n + (e.kb || []).length, 0);
    return Math.round((ticked / total) * 100);
  };
  App.valueChip = (kategori) => (CAT[kategori] ? `<span class="chip ${CAT[kategori].chip}">${CAT[kategori].label}</span>` : "");

  // ---------- Daftar dilema ----------
  App.pages.dilema = function (id) {
    if (id) return dilPage(id);
    const cards = D.DILEMMAS.map((d) => {
      const done = C.countDone(App.stagesDone(App.state.vct[d.id]), TOTAL);
      return `<a class="card card-link activity vct" href="#/dilema/${d.id}">
        <div class="card-banner" aria-hidden="true"><span class="banner-tag">VCT · ${esc(d.nilai)}</span><span class="banner-icon">${esc(d.ikon)}</span></div>
        <div class="card-body">
        <div class="row-between"><span class="chip info">Nilai: ${esc(d.nilai)}</span>${done === TOTAL ? '<span class="chip ok">Tuntas</span>' : ""}</div>
        <h3 style="margin-top:10px">${esc(d.judul)}</h3>
        <p class="small muted">${esc(d.ringkas)}</p>
        <p class="small"><strong>${esc(d.fase)}</strong></p>
        <p>${App.silaChips(d.sila)}</p>
        <p class="small muted">${done}/${TOTAL} langkah</p>${App.progressBar(done, TOTAL, "Progres " + d.judul)}
        </div>
      </a>`;
    }).join("");
    return `<div class="page-hero vct"><div class="hero-icon" aria-hidden="true">⚖️</div><div><h1>Dilema Nilai (VCT)</h1>
      <p>Hadapi dilema tentang kejujuran, disiplin, dan saling menghargai melalui tujuh langkah Value Clarification Technique: memilih, menghargai, lalu berbuat. Umpan balik menjelaskan akibat setiap pilihan dan nilai yang terkait.</p></div></div>
      <div class="grid grid-3">${cards}</div>`;
  };

  function dilPage(id) {
    const d = findDil(id);
    if (!d) return App.pages.notfound();
    const st = withDefaults(App.state.vct[id]);
    const access = C.stageAccess(TOTAL, App.stagesDone(st));
    const cur = App.pickStage(TOTAL, access, App.ui.vctStage[id]);
    App.ui.vctStage[id] = cur;
    const panel = [null, s1, s2, s3, s4, s5, s6, s7][cur](d, st);
    return `<p class="breadcrumb"><a href="#/dilema">Dilema Nilai</a> / ${esc(d.judul)}</p>
      <div class="page-hero vct"><div class="hero-icon" aria-hidden="true">${esc(d.ikon)}</div><div><h1>${esc(d.judul)}</h1><p class="row"><span class="chip">VCT · Nilai ${esc(d.nilai.toLowerCase())}</span><span class="chip">${esc(d.fase)}</span>${App.silaChips(d.sila)}</p></div></div>
      <section class="case-reader" aria-labelledby="dil-title">
        <div class="row-between"><h2 id="dil-title" style="font-size:1.1rem;margin:0">Cerita dilema</h2>${App.speakBtn("dil-text")}</div>
        <div id="dil-text">${d.cerita.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      </section>
      <details style="margin-top:12px"><summary>Pertanyaan pemantik</summary><ul>${d.pemantik.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></details>
      ${App.stepper(D.VCT_SYNTAX, access, cur, "vct-stage", id, "vct")}
      <section class="card accent" aria-labelledby="stage-title">${App.stageIntro(D.VCT_SYNTAX, cur, TOTAL, stageLabel(cur), "Langkah")}${panel}</section>`;
  }

  const next = (d, n) => App.nextBtn("vct-stage", d.id, n, TOTAL, "langkah");
  const savedNote = (x, d, n) => (x ? `<div class="alert alert-ok" style="margin-top:14px"><p>Tersimpan ${C.formatDate(x.at)}.</p>${next(d, n)}</div>` : "");
  const altList = (d) => `<div class="clue-grid">${d.alternatif.map((a) => `<div class="alt-card"><span class="alt-label">Alternatif ${LETTER(a.id)}</span><span>${esc(a.teks)}</span></div>`).join("")}</div>`;

  function s1(d, st) {
    if (st.s1) {
      return `<div class="alert alert-ok"><p><strong>Pilihan awal terkunci</strong> (${C.formatDate(st.s1.at)}). Pilihan ini akan dibandingkan dengan pernyataan sikapmu di langkah 5.</p></div>
        <h3>Pilihan awalku</h3><div class="locked-answer">${esc(st.s1.pilihan)}</div>
        <h3 style="margin-top:12px">Alasanku</h3><div class="locked-answer">${esc(st.s1.alasan)}</div>
        <p style="margin-top:14px">${next(d, 1)}</p>`;
    }
    const k = fk(d.id, 1);
    return `<p class="small muted">Tidak ada jawaban yang dinilai salah di langkah ini. Tulislah apa yang benar-benar akan kamu lakukan.</p>
      <form data-handler="vct1" data-form="${k}" data-id="${d.id}">
      ${App.textarea("pilihan", "Jika menjadi tokoh dalam cerita, apa yang akan kamu lakukan?", App.val(k, "pilihan"), { required: true, rows: 3, hint: "Minimal 5 kata." })}
      ${App.textarea("alasan", "Mengapa kamu memilih itu?", App.val(k, "alasan"), { required: true, rows: 3, hint: "Minimal 5 kata. Pilihan dan alasan dikunci permanen setelah dikirim." })}
      <button class="btn" type="submit">Kunci pilihan awal</button></form>`;
  }

  function s2(d, st) {
    const k = fk(d.id, 2);
    const x = st.s2 || {};
    const baru = new Set(x.baru || []);
    return `<p class="small muted">Berikut alternatif tindakan yang dipikirkan teman-teman sekelas. Tandai yang belum terpikir olehmu, lalu tambahkan alternatifmu sendiri.</p>
      ${altList(d)}
      <form data-handler="vct2" data-form="${k}" data-id="${d.id}">
      <fieldset><legend>Alternatif yang belum terpikir olehku sebelumnya (opsional)</legend>${d.alternatif
        .map((a) => `<label class="check"><input type="checkbox" name="baru" value="${a.id}" ${baru.has(a.id) ? "checked" : ""}><span>Alternatif ${LETTER(a.id)}</span></label>`)
        .join("")}</fieldset>
      ${App.textarea("altSendiri", "Alternatif lain menurutku", App.val(k, "altSendiri", x.altSendiri), { required: true, rows: 2, hint: "Minimal 5 kata." })}
      ${App.textarea("akibatSendiri", "Akibat yang kubayangkan dari alternatifku", App.val(k, "akibatSendiri", x.akibatSendiri), { required: true, rows: 2, hint: "Minimal 5 kata." })}
      <button class="btn" type="submit">${st.s2 ? "Perbarui" : "Simpan alternatif"}</button></form>${savedNote(st.s2, d, 2)}`;
  }

  function s3(d, st) {
    const k = fk(d.id, 3);
    const x = st.s3 || {};
    const opened = new Set(st.opened);
    const tried = new Set(st.tries3);
    const last = st.tries3[st.tries3.length - 1];
    const all = opened.size >= d.alternatif.length;
    const cards = d.alternatif
      .map((a) =>
        opened.has(a.id)
          ? `<div class="alt-card open"><span class="alt-label">Alternatif ${LETTER(a.id)}</span><span>${esc(a.teks)}</span><span class="small"><strong>Akibatnya:</strong> ${esc(a.konsekuensi)}</span></div>`
          : `<div class="alt-card"><span class="alt-label">Alternatif ${LETTER(a.id)}</span><span>${esc(a.teks)}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-action="vct-cons" data-id="${d.id}" data-alt="${a.id}" id="cons-${a.id}">Timbang akibat</button></div>`
      )
      .join("");
    const options = d.alternatif
      .map((a) => {
        const show = tried.has(a.id) || (st.s3 && st.s3.pilihan === a.id);
        const cls = show ? (a.kategori === "sejalan" ? "correct" : a.kategori === "kurang" ? "partial" : "wrong") : "";
        const fb = show ? `<div class="small" style="margin-top:6px">${App.valueChip(a.kategori)} ${esc(a.umpanBalik)}</div>` : "";
        return `<label class="option ${cls}"><input type="radio" name="pilihan" value="${a.id}" ${(x.pilihan || last) === a.id ? "checked" : ""} required>
          <span><strong>${LETTER(a.id)}.</strong> ${esc(a.teks)}${fb}</span></label>`;
      })
      .join("");
    const status = st.s3
      ? `<div class="alert alert-ok"><p>Pilihanmu sejalan dengan nilai ${esc(d.nilai.toLowerCase())}, diambil setelah ${st.tries3.length} kali menimbang.</p>${next(d, 3)}</div>`
      : st.tries3.length
        ? `<div class="alert alert-warn" role="status"><p>Baca umpan balik pilihanmu. Pertimbangkan siapa saja yang terdampak, lalu pilih lagi jika kamu berubah pikiran.</p></div>`
        : "";
    return `<p class="small muted">Timbang akibat setiap alternatif bagi dirimu dan orang lain, lalu tentukan pilihanmu.</p>
      <p class="small"><strong>${opened.size}/${d.alternatif.length}</strong> alternatif ditimbang</p>${App.progressBar(opened.size, d.alternatif.length, "Alternatif ditimbang")}
      <div class="clue-grid">${cards}</div>
      ${status}<form data-handler="vct3" data-form="${k}" data-id="${d.id}">
      <fieldset><legend>Setelah menimbang akibatnya, alternatif mana yang kamu pilih?</legend>${options}</fieldset>
      ${App.textarea("alasan", "Alasan pilihanmu berdasarkan akibatnya", App.val(k, "alasan", x.alasan), { required: true, rows: 3, hint: all ? "Minimal 8 kata." : "Timbang akibat semua alternatif terlebih dahulu." })}
      <button class="btn" type="submit" ${all ? "" : "disabled"}>${st.s3 ? "Perbarui alasan" : "Tetapkan pilihan"}</button></form>`;
  }

  function s4(d, st) {
    const k = fk(d.id, 4);
    const x = st.s4 || {};
    const pilih = st.s3 && d.alternatif.find((a) => a.id === st.s3.pilihan);
    const yakin = Number(x.yakin || App.draft(k, "yakin"));
    return `<h3>Pilihanmu</h3><div class="locked-answer">${pilih ? esc(LETTER(pilih.id) + ". " + pilih.teks) : "-"}</div>
      <form data-handler="vct4" data-form="${k}" data-id="${d.id}" style="margin-top:14px">
      <fieldset><legend>Seberapa yakin dan bangga kamu dengan pilihan ini?</legend>${D.CONFIDENCE.map(
        (l, i) => `<label class="check"><input type="radio" name="yakin" value="${i + 1}" ${yakin === i + 1 ? "checked" : ""} required><span>${i + 1} — ${esc(l)}</span></label>`
      ).join("")}</fieldset>
      ${App.textarea("berharga", "Mengapa pilihan ini berharga bagimu?", App.val(k, "berharga", x.berharga), { required: true, rows: 3, hint: "Minimal 8 kata." })}
      ${App.silaChecks("sila", x.sila || [], "Sila yang kamu junjung dengan pilihan ini")}
      <button class="btn" type="submit">${st.s4 ? "Perbarui" : "Simpan"}</button></form>${savedNote(st.s4, d, 4)}`;
  }

  function s5(d, st) {
    const k = fk(d.id, 5);
    const x = st.s5 || {};
    const awal = st.s1 ? st.s1.pilihan : "";
    const pernyataan = App.val(k, "pernyataan", x.pernyataan, awal);
    const kepada = x.kepada || App.draft(k, "kepada");
    return `<h3>Pilihan awal (terkunci)</h3><div class="locked-answer">${esc(awal)}</div>
      <form data-handler="vct5" data-form="${k}" data-id="${d.id}" style="margin-top:14px">
      ${App.textarea("pernyataan", "Pernyataan sikapku", pernyataan, { required: true, rows: 4, hint: "Minimal 12 kata. Contoh pembuka: " + d.pernyataanContoh })}
      <h3>Perubahan dari pilihan awal</h3><div id="diff-preview">${App.renderDiff(awal, pernyataan)}</div>
      <div class="field"><label for="vct-kepada">Kepada siapa kamu menyampaikan pernyataan ini?</label><select id="vct-kepada" name="kepada" required><option value="">Pilih…</option>${D.AUDIENCE.map(
        (a) => `<option ${kepada === a ? "selected" : ""}>${esc(a)}</option>`
      ).join("")}</select></div>
      ${App.textarea("tanggapan", "Tanggapan yang kamu terima (opsional)", App.val(k, "tanggapan", x.tanggapan), { rows: 2 })}
      <button class="btn" type="submit">${st.s5 ? "Perbarui pernyataan" : "Simpan pernyataan"}</button></form>${savedNote(st.s5, d, 5)}`;
  }

  function s6(d, st) {
    const k = fk(d.id, 6);
    const x = st.s6 || {};
    return `<form data-handler="vct6" data-form="${k}" data-id="${d.id}">
      ${App.textarea("apa", "Tindakan nyata yang akan kulakukan", App.val(k, "apa", x.apa), { required: true, rows: 2, hint: "Minimal 5 kata.", placeholder: d.kebiasaan[0] })}
      <div class="grid grid-2">
        ${App.input("kapan", "Kapan?", App.val(k, "kapan", x.kapan), { required: true, placeholder: "mis. setiap pagi sebelum berangkat" })}
        ${App.input("dimana", "Di mana?", App.val(k, "dimana", x.dimana), { required: true, placeholder: "mis. di sekolah" })}
      </div>
      ${App.input("pendukung", "Siapa yang dapat mengingatkan atau membantumu? (opsional)", App.val(k, "pendukung", x.pendukung))}
      <button class="btn" type="submit">${st.s6 ? "Perbarui rencana" : "Simpan rencana tindakan"}</button></form>${savedNote(st.s6, d, 6)}`;
  }

  function s7(d, st) {
    const k = fk(d.id, "kebiasaan");
    const days = C.distinctDays(st.kebiasaan);
    const pct = App.vctConsistency(d, st.kebiasaan);
    const rows = st.kebiasaan.length
      ? `<div class="table-wrap"><table class="habit-grid"><thead><tr><th>Tanggal</th>${d.kebiasaan.map((h) => `<th class="small">${esc(h)}</th>`).join("")}<th>Catatan</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${st.kebiasaan
          .map((e) => {
            const set = new Set((e.kb || []).map(Number));
            return `<tr><td>${esc(e.tanggal)}</td>${d.kebiasaan.map((h, i) => `<td>${set.has(i) ? '✓<span class="sr-only"> dilakukan</span>' : '–<span class="sr-only"> belum</span>'}</td>`).join("")}<td class="pre small">${esc(e.catatan || "-")}</td>
            <td><button type="button" class="btn btn-danger btn-sm" data-action="vct-habit-del" data-id="${d.id}" data-hid="${e.id}" aria-label="Hapus catatan ${esc(e.tanggal)}">✕</button></td></tr>`;
          })
          .join("")}</tbody></table></div>`
      : `<p class="muted">Belum ada catatan kebiasaan.</p>`;
    const ok = days >= MIN_HARI;
    const ctl = D.CTL_ACTIVITIES.find((a) => a.id === d.ctl);
    const done = st.s7
      ? `<div class="alert alert-ok" style="margin-top:14px"><p><strong>Dilema tuntas!</strong> Bandingkan nilai yang kamu tegaskan dengan rangkuman berikut.</p>
          <div class="locked-answer">${esc(d.nilaiModel)}</div>
          <div class="row" style="margin-top:10px"><a class="btn" href="#/refleksi">Refleksi &amp; sikap</a><a class="btn btn-secondary" href="#/portofolio">Portofolio</a>${
            ctl ? `<a class="btn btn-ghost" href="#/aturan/${ctl.id}">Kembali ke aturan: ${esc(ctl.judul)}</a>` : ""
          }</div></div>`
      : "";
    return `<p class="small muted">Centang kebiasaan yang benar-benar kamu lakukan setiap hari. Hari yang kosong pun boleh dicatat.</p>
      <div class="grid grid-2">
      <form class="card" data-handler="vctHabit" data-form="${k}" data-id="${d.id}"><h3>Catat kebiasaan hari ini</h3>
        ${App.input("tanggal", "Tanggal", App.val(k, "tanggal", null, App.today()), { type: "date", required: true })}
        <fieldset><legend>Kebiasaan yang kulakukan</legend>${d.kebiasaan
          .map((h, i) => `<label class="check"><input type="checkbox" name="kb" value="${i}"><span>${esc(h)}</span></label>`)
          .join("")}</fieldset>
        ${App.textarea("catatan", "Catatan (opsional)", App.val(k, "catatan"), { rows: 2 })}
        <button class="btn btn-secondary" type="submit">Tambah catatan</button></form>
      <div><h3>Ringkasan</h3><p class="stat">${days} hari</p><p class="small muted">Konsistensi: ${pct === null ? "–" : pct + "%"} dari kebiasaan yang dipantau</p>${App.progressBar(Math.min(days, MIN_HARI), MIN_HARI, "Hari tercatat")}</div></div>
      <h3 style="margin-top:18px">Daftar periksa kebiasaan (${st.kebiasaan.length})</h3>${rows}
      <div class="alert ${ok ? "alert-ok" : "alert-info"}" style="margin-top:14px"><p>Langkah ini dapat ditandai selesai setelah catatan mencakup minimal ${MIN_HARI} hari berbeda.</p>
      <div class="row"><button type="button" class="btn" data-action="vct7-done" data-id="${d.id}" ${ok ? "" : "disabled"}>${st.s7 ? "Pembiasaan selesai ✓" : "Tandai pembiasaan selesai"}</button></div></div>${done}`;
  }

  // ---------- Handler ----------
  function goStage(id, n) {
    App.ui.vctStage[id] = n;
    App.render({ focusSel: "#stage-title" });
  }
  function complete(id, key, data, msg, formKey) {
    const st = dilState(id);
    st[key] = Object.assign(data, { at: App.now() });
    if (formKey) App.clearDraft(formKey);
    App.save();
    App.toast(msg || "Tersimpan.");
    App.render({ focusSel: "#stage-title" });
  }
  const finish = (form, key, data, msg) => complete(form.dataset.id, key, data, msg, form.dataset.form);

  App.actions["vct-stage"] = (el) => goStage(el.dataset.id, Number(el.dataset.stage));

  App.forms.vct1 = function (form, fd) {
    const id = form.dataset.id;
    const st = dilState(id);
    if (st.s1) return App.toast("Pilihan awal sudah terkunci.", true);
    const pilihan = str(fd, "pilihan");
    const alasan = str(fd, "alasan");
    if (C.wordCount(pilihan) < 5) return App.toast("Pilihan awal minimal 5 kata.", true);
    if (C.wordCount(alasan) < 5) return App.toast("Alasan minimal 5 kata.", true);
    if (!window.confirm("Pilihan awal akan dikunci permanen dan tidak dapat diubah. Kirim sekarang?")) return;
    st.s1 = { pilihan, alasan, at: App.now() };
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Pilihan awal tersimpan dan dikunci.");
    goStage(id, 2);
  };

  App.forms.vct2 = function (form, fd) {
    const altSendiri = str(fd, "altSendiri");
    const akibatSendiri = str(fd, "akibatSendiri");
    if (C.wordCount(altSendiri) < 5) return App.toast("Alternatifmu minimal 5 kata.", true);
    if (C.wordCount(akibatSendiri) < 5) return App.toast("Akibat alternatifmu minimal 5 kata.", true);
    finish(form, "s2", { baru: fd.getAll("baru"), altSendiri, akibatSendiri }, "Alternatif tersimpan.");
  };

  App.actions["vct-cons"] = (el) => {
    const st = dilState(el.dataset.id);
    if (!st.opened.includes(el.dataset.alt)) st.opened.push(el.dataset.alt);
    App.save();
    const d = findDil(el.dataset.id);
    const nextClosed = d.alternatif.find((a) => !st.opened.includes(a.id));
    App.render({ focusSel: nextClosed ? "#cons-" + nextClosed.id : "input[name='pilihan']" });
  };

  App.forms.vct3 = function (form, fd) {
    const d = findDil(form.dataset.id);
    const st = dilState(d.id);
    if (st.opened.length < d.alternatif.length) return App.toast("Timbang akibat semua alternatif terlebih dahulu.", true);
    const pilihan = str(fd, "pilihan");
    const alasan = str(fd, "alasan");
    if (C.wordCount(alasan) < 8) return App.toast("Alasan minimal 8 kata.", true);
    if (st.s3) return finish(form, "s3", Object.assign(st.s3, { alasan }), "Alasan diperbarui.");
    const opt = d.alternatif.find((a) => a.id === pilihan);
    if (!opt) return App.toast("Pilih salah satu alternatif.", true);
    st.tries3.push(pilihan);
    if (opt.kategori === "sejalan") {
      finish(form, "s3", { pilihan, alasan, pilihanPertama: st.tries3[0], percobaan: st.tries3.length }, "Pilihan ditetapkan.");
      return;
    }
    App.setDraft(form.dataset.form, "alasan", alasan);
    App.save();
    App.toast(opt.kategori === "kurang" ? "Pilihan ini sebagian sejalan dengan nilai. Baca umpan baliknya." : "Pilihan ini belum sejalan dengan nilai. Baca akibatnya, lalu timbang lagi.", true);
    App.render({ focusSel: "#stage-title" });
  };

  App.forms.vct4 = function (form, fd) {
    const yakin = Number(fd.get("yakin"));
    const berharga = str(fd, "berharga");
    const sila = fd.getAll("sila").map(Number);
    if (!(yakin >= 1 && yakin <= D.CONFIDENCE.length)) return App.toast("Pilih tingkat keyakinanmu.", true);
    if (C.wordCount(berharga) < 8) return App.toast("Alasan pilihan berharga minimal 8 kata.", true);
    if (!sila.length) return App.toast("Pilih minimal satu sila.", true);
    finish(form, "s4", { yakin, berharga, sila }, "Penghargaan atas pilihan tersimpan.");
  };

  App.forms.vct5 = function (form, fd) {
    const st = dilState(form.dataset.id);
    const pernyataan = str(fd, "pernyataan");
    const kepada = str(fd, "kepada");
    if (C.wordCount(pernyataan) < 12) return App.toast("Pernyataan sikap minimal 12 kata.", true);
    if (!D.AUDIENCE.includes(kepada)) return App.toast("Pilih kepada siapa pernyataan disampaikan.", true);
    finish(form, "s5", { pernyataan, kepada, tanggapan: str(fd, "tanggapan"), diff: C.summarizeDiff(C.diffWords(st.s1.pilihan, pernyataan)) }, "Pernyataan sikap tersimpan.");
  };

  App.forms.vct6 = function (form, fd) {
    const apa = str(fd, "apa");
    const kapan = str(fd, "kapan");
    const dimana = str(fd, "dimana");
    if (C.wordCount(apa) < 5) return App.toast("Tindakan nyata minimal 5 kata.", true);
    if (!kapan || !dimana) return App.toast("Isi kapan dan di mana tindakan dilakukan.", true);
    finish(form, "s6", { apa, kapan, dimana, pendukung: str(fd, "pendukung") }, "Rencana tindakan tersimpan.");
  };

  App.forms.vctHabit = function (form, fd) {
    const tanggal = str(fd, "tanggal");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return App.toast("Isi tanggal catatan.", true);
    const st = dilState(form.dataset.id);
    if (st.kebiasaan.some((e) => e.tanggal === tanggal)) return App.toast("Tanggal ini sudah tercatat. Hapus catatan lama jika ingin menggantinya.", true);
    st.kebiasaan.push({ id: C.uid("h"), tanggal, kb: fd.getAll("kb").map(Number), catatan: str(fd, "catatan") });
    st.kebiasaan.sort((x, y) => x.tanggal.localeCompare(y.tanggal));
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Catatan kebiasaan ditambahkan.");
    App.render({ focusSel: "form[data-handler='vctHabit'] input[name='tanggal']" });
  };

  App.actions["vct-habit-del"] = (el) => {
    if (!window.confirm("Hapus catatan ini?")) return;
    const st = dilState(el.dataset.id);
    st.kebiasaan = st.kebiasaan.filter((e) => e.id !== el.dataset.hid);
    App.save();
    App.render();
  };

  App.actions["vct7-done"] = (el) => {
    const d = findDil(el.dataset.id);
    const st = dilState(d.id);
    const hari = C.distinctDays(st.kebiasaan);
    if (hari < MIN_HARI) return App.toast(`Catat kebiasaan minimal ${MIN_HARI} hari berbeda.`, true);
    complete(d.id, "s7", { hari, konsistensi: App.vctConsistency(d, st.kebiasaan) }, "Pembiasaan selesai. Dilema tuntas!");
  };

  App.draftHooks.vct5 = function (form, el) {
    if (el.name !== "pernyataan") return;
    const st = App.state.vct[form.dataset.id];
    const box = document.getElementById("diff-preview");
    if (st && st.s1 && box) box.innerHTML = App.renderDiff(st.s1.pilihan, el.value);
  };
})();
