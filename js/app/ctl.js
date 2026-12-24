/* Kegiatan CTL: tujuh komponen berurutan dengan pengalaman awal yang dikunci. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const TOTAL = 7;
  const MIN_DISKUSI = 2;
  const MIN_HARI = 3;
  App.CTL_MIN_HARI = MIN_HARI;

  const findAct = (id) => D.CTL_ACTIVITIES.find((a) => a.id === id);
  const actState = (id) => {
    const st = (App.state.ctl[id] = App.state.ctl[id] || {});
    st.opened = st.opened || [];
    st.diskusi = st.diskusi || [];
    st.jurnal = st.jurnal || [];
    return st;
  };
  const withDefaults = (st) => Object.assign({ opened: [], diskusi: [], jurnal: [] }, st);
  const fk = (id, n) => `ctl:${id}:${n}`;
  const str = App.str;

  /** Persentase centang aturan yang ditaati pada seluruh entri jurnal. */
  App.ctlCompliance = function (a, jurnal) {
    const total = (jurnal || []).length * a.matching.items.length;
    if (!total) return null;
    const ticked = jurnal.reduce((n, j) => n + (j.taat || []).length, 0);
    return Math.round((ticked / total) * 100);
  };

  // ---------- Daftar kegiatan ----------
  App.pages.aturan = function (id) {
    if (id) return actPage(id);
    const cards = D.CTL_ACTIVITIES.map((a) => {
      const done = C.countDone(App.stagesDone(App.state.ctl[a.id]), TOTAL);
      const vct = D.DILEMMAS.find((d) => d.id === a.vct);
      return `<a class="card card-link activity ctl" href="#/aturan/${a.id}">
        <div class="card-banner" aria-hidden="true"><span class="banner-tag">CTL · ${esc(a.lingkungan)}</span><span class="banner-icon">${esc(a.ikon)}</span></div>
        <div class="card-body">
        <div class="row-between"><span class="chip info">Lingkungan ${esc(a.lingkungan)}</span>${done === TOTAL ? '<span class="chip ok">Tuntas</span>' : ""}</div>
        <h3 style="margin-top:10px">${esc(a.judul)}</h3>
        <p class="small muted">${esc(a.ringkas)}</p>
        <p class="small"><strong>${esc(a.fase)}</strong>${vct ? ` · Lanjut ke dilema: ${esc(vct.nilai)}` : ""}</p>
        <p>${App.silaChips(a.sila)}</p>
        <p class="small muted">${done}/${TOTAL} tahap</p>${App.progressBar(done, TOTAL, "Progres " + a.judul)}
        </div>
      </a>`;
    }).join("");
    return `<div class="page-hero ctl"><div class="hero-icon" aria-hidden="true">🏠</div><div><h1>Aturan Nyata (CTL)</h1>
      <p>Kaitkan aturan di rumah, sekolah, dan masyarakat dengan pengalaman nyata melalui tujuh komponen Contextual Teaching and Learning. Tahap berikutnya terbuka setelah tahap sebelumnya selesai.</p></div></div>
      <div class="grid grid-3">${cards}</div>`;
  };

  function actPage(id) {
    const a = findAct(id);
    if (!a) return App.pages.notfound();
    const st = withDefaults(App.state.ctl[id]);
    const access = C.stageAccess(TOTAL, App.stagesDone(st));
    const cur = App.pickStage(TOTAL, access, App.ui.ctlStage[id]);
    App.ui.ctlStage[id] = cur;
    const panel = [null, s1, s2, s3, s4, s5, s6, s7][cur](a, st);
    return `<p class="breadcrumb"><a href="#/aturan">Aturan Nyata</a> / ${esc(a.judul)}</p>
      <div class="page-hero ctl"><div class="hero-icon" aria-hidden="true">${esc(a.ikon)}</div><div><h1>${esc(a.judul)}</h1><p class="row"><span class="chip">CTL · Lingkungan ${esc(a.lingkungan)}</span><span class="chip">${esc(a.fase)}</span>${App.silaChips(a.sila)}</p></div></div>
      <section class="case-reader" aria-labelledby="ctx-title">
        <div class="row-between"><h2 id="ctx-title" style="font-size:1.1rem;margin:0">Konteks nyata</h2>${App.speakBtn("ctx-text")}</div>
        <div id="ctx-text">${a.konteks.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      </section>
      <details style="margin-top:12px"><summary>Pertanyaan pemantik</summary><ul>${a.pemantik.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></details>
      ${App.stepper(D.CTL_SYNTAX, access, cur, "ctl-stage", id)}
      <section class="card violet" aria-labelledby="stage-title">${App.stageIntro(D.CTL_SYNTAX, cur, TOTAL, "CTL")}${panel}</section>`;
  }

  const next = (a, n) => App.nextBtn("ctl-stage", a.id, n, TOTAL);
  const savedNote = (x, a, n) => (x ? `<div class="alert alert-ok" style="margin-top:14px"><p>Tersimpan ${C.formatDate(x.at)}.</p>${next(a, n)}</div>` : "");

  function s1(a, st) {
    if (st.s1) {
      return `<div class="alert alert-ok"><p><strong>Pengalaman awal terkunci</strong> (${C.formatDate(st.s1.at)}). Pengalaman ini akan dibandingkan dengan pemahamanmu di tahap 6.</p></div>
        <h3>Pengalamanku tentang aturan</h3><div class="locked-answer">${esc(st.s1.pengalaman)}</div>
        <p style="margin-top:14px">${next(a, 1)}</p>`;
    }
    const k = fk(a.id, 1);
    return `<form data-handler="ctl1" data-form="${k}" data-id="${a.id}">
      ${App.textarea("pengalaman", `Ceritakan aturan yang pernah kamu jalani di lingkungan ${a.lingkungan.toLowerCase()} dan mengapa menurutmu aturan itu ada`, App.val(k, "pengalaman"), {
        required: true,
        rows: 4,
        hint: "Minimal 8 kata. Tidak apa-apa jika belum tepat. Jawaban dikunci permanen setelah dikirim agar dapat dibandingkan nanti.",
      })}
      <button class="btn" type="submit">Kunci pengalaman awal</button></form>`;
  }

  function s2(a, st) {
    const k = fk(a.id, 2);
    const x = st.s2 || {};
    const opened = new Set(st.opened);
    const cards = a.situasi
      .map((o) =>
        opened.has(o.id)
          ? `<div class="clue open"><div class="clue-title"><span class="clue-ikon" aria-hidden="true">${esc(o.ikon)}</span>${esc(o.judul)}</div><p class="small" style="margin:0">${esc(o.isi)}</p></div>`
          : `<div class="clue"><div class="clue-title"><span class="clue-ikon" aria-hidden="true">👀</span>${esc(o.judul)}</div>
            <button type="button" class="btn btn-secondary btn-sm" data-action="ctl-obs" data-id="${a.id}" data-obs="${o.id}" id="obs-${o.id}">Amati situasi</button></div>`
      )
      .join("");
    const all = opened.size >= a.situasi.length;
    const tryAns = st.s2 ? st.s2.answers : st.try2 && st.try2.answers;
    const result = tryAns ? C.scoreMatching(a.matching.items, tryAns) : null;
    const status = st.s2
      ? `<div class="alert alert-ok"><p>Semua pasangan aturan dan akibat tepat dalam ${st.tries2 || 1} percobaan${st.s2.firstCorrect ? " (langsung tepat pada percobaan pertama)" : ""}.</p></div>`
      : result
        ? `<div class="alert alert-warn" role="status"><p>${result.correct}/${result.total} pasangan tepat. Baca lagi situasi yang kamu amati, lalu perbaiki yang belum tepat.</p></div>`
        : "";
    return `<p class="small muted">Amati semua situasi nyata, catat aturan yang berlaku, lalu pasangkan aturan dengan akibatnya.</p>
      <p class="small"><strong>${opened.size}/${a.situasi.length}</strong> situasi diamati</p>${App.progressBar(opened.size, a.situasi.length, "Situasi diamati")}
      <div class="clue-grid">${cards}</div>
      ${status}<form data-handler="ctl2" data-form="${k}" data-id="${a.id}">
      ${App.textarea("aturan", "Aturan yang kamu temukan (satu per baris)", App.val(k, "aturan", x.aturan && x.aturan.join("\n")), { required: true, rows: 4, hint: all ? "Minimal 3 aturan." : "Amati semua situasi terlebih dahulu." })}
      <fieldset><legend>${esc(a.matching.instruksi)}</legend>${App.matchingRows("at", a.matching.items, a.matching.options, tryAns, result, Boolean(st.s2))}</fieldset>
      <button class="btn" type="submit" ${all ? "" : "disabled"}>${st.s2 ? "Perbarui catatan aturan" : "Periksa pasangan"}</button></form>${st.s2 ? `<p style="margin-top:14px">${next(a, 2)}</p>` : ""}`;
  }

  function s3(a, st) {
    const k = fk(a.id, 3);
    const x = st.s3 || {};
    const nara = x.narasumber || App.draft(k, "narasumber");
    return `<form data-handler="ctl3" data-form="${k}" data-id="${a.id}">
      ${App.textarea("pertanyaan", "Pertanyaan tentang alasan aturan (satu per baris)", App.val(k, "pertanyaan", x.pertanyaan && x.pertanyaan.join("\n")), {
        required: true,
        rows: 3,
        hint: "Minimal 2 pertanyaan, misalnya “Mengapa kita harus pamit sebelum bermain?”",
      })}
      <div class="field"><label for="ctl-nara">Kepada siapa kamu bertanya?</label><select id="ctl-nara" name="narasumber" required><option value="">Pilih…</option>${D.NARASUMBER.map(
        (n) => `<option ${nara === n ? "selected" : ""}>${esc(n)}</option>`
      ).join("")}</select></div>
      ${App.textarea("jawaban", "Jawaban yang kamu peroleh", App.val(k, "jawaban", x.jawaban), { required: true, rows: 3, hint: "Minimal 5 kata. Tulis dengan kalimatmu sendiri." })}
      <button class="btn" type="submit">${st.s3 ? "Perbarui" : "Simpan pertanyaan dan jawaban"}</button></form>${savedNote(st.s3, a, 3)}`;
  }

  function s4(a, st) {
    const kd = fk(a.id, "diskusi");
    const k = fk(a.id, 4);
    const x = st.s4 || {};
    const rows = st.diskusi.length
      ? `<div class="table-wrap"><table><thead><tr><th>Anggota</th><th>Pendapat/temuan</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${st.diskusi
          .map(
            (d) => `<tr><td>${esc(d.nama)}</td><td class="pre">${esc(d.pendapat)}</td>
            <td><button type="button" class="btn btn-danger btn-sm" data-action="ctl-diskusi-del" data-id="${a.id}" data-did="${d.id}" aria-label="Hapus pendapat ${esc(d.nama)}">✕</button></td></tr>`
          )
          .join("")}</tbody></table></div>`
      : `<p class="muted">Belum ada pendapat yang dicatat.</p>`;
    const ok = st.diskusi.length >= MIN_DISKUSI;
    return `<div class="grid grid-2">
      <form class="card" data-handler="ctlDiskusi" data-form="${kd}" data-id="${a.id}"><h3>Catat pendapat anggota kelompok</h3>
        ${App.input("nama", "Nama anggota", App.val(kd, "nama"), { required: true })}
        ${App.textarea("pendapat", "Pendapat atau temuannya tentang aturan", App.val(kd, "pendapat"), { required: true, rows: 2 })}
        <button class="btn btn-secondary" type="submit">Tambah pendapat</button></form>
      <div><h3>Catatan diskusi (${st.diskusi.length})</h3>${rows}</div></div>
      <form data-handler="ctl4" data-form="${k}" data-id="${a.id}" style="margin-top:16px">
      ${App.textarea("kesepakatan", "Kesepakatan kelompok tentang aturan yang paling penting dan alasannya", App.val(k, "kesepakatan", x.kesepakatan), {
        required: true,
        rows: 3,
        hint: `Minimal 8 kata. Tahap ini dapat disimpan setelah minimal ${MIN_DISKUSI} pendapat anggota tercatat.`,
      })}
      <button class="btn" type="submit" ${ok ? "" : "disabled"}>${st.s4 ? "Perbarui kesepakatan" : "Simpan kesepakatan"}</button></form>${savedNote(st.s4, a, 4)}`;
  }

  function s5(a, st) {
    const k = fk(a.id, 5);
    const x = st.s5 || {};
    const tiru = new Set(x.tiru || []);
    return `<div class="model-card"><div class="avatar" aria-hidden="true">${esc(a.model.avatar)}</div><div>
      <div class="row-between"><h3 style="margin:0">Model: ${esc(a.model.tokoh)}</h3>${App.speakBtn("model-text")}</div>
      <div id="model-text">${a.model.cerita.map((p) => `<p>${esc(p)}</p>`).join("")}</div></div></div>
      <form data-handler="ctl5" data-form="${k}" data-id="${a.id}">
      <fieldset><legend>Perilaku taat aturan yang akan kamu tiru dari model</legend>${a.model.perilaku
        .map((p, i) => `<label class="check"><input type="checkbox" name="tiru" value="${i}" ${tiru.has(i) ? "checked" : ""}><span>${esc(p)}</span></label>`)
        .join("")}</fieldset>
      ${App.textarea("langkah", "Bagaimana caramu meniru perilaku itu?", App.val(k, "langkah", x.langkah), { required: true, rows: 3, hint: "Minimal 5 kata." })}
      <button class="btn" type="submit">${st.s5 ? "Perbarui" : "Simpan pemodelan"}</button></form>${savedNote(st.s5, a, 5)}`;
  }

  function s6(a, st) {
    const k = fk(a.id, 6);
    const x = st.s6 || {};
    const awal = st.s1 ? st.s1.pengalaman : "";
    const pemahaman = App.val(k, "pemahaman", x.pemahaman, awal);
    return `<h3>Pengalaman awal (terkunci)</h3><div class="locked-answer">${esc(awal)}</div>
      <form data-handler="ctl6" data-form="${k}" data-id="${a.id}" style="margin-top:14px">
      ${App.textarea("pemahaman", "Pemahamanku sekarang tentang aturan ini dan alasannya", pemahaman, {
        required: true,
        rows: 4,
        hint: "Minimal 12 kata. Pemahaman baru disimpan terpisah; pengalaman awal tetap utuh.",
      })}
      <h3>Perubahan dari pengalaman awal</h3><div id="diff-preview">${App.renderDiff(awal, pemahaman)}</div>
      ${App.textarea("rencana", "Rencana penerapan di rumah, sekolah, atau masyarakat", App.val(k, "rencana", x.rencana), { required: true, rows: 3, placeholder: a.aksiContoh })}
      ${App.silaChecks("sila", x.sila || [], "Nilai Pancasila yang tercermin dari aturan ini")}
      <button class="btn" type="submit">${st.s6 ? "Perbarui refleksi" : "Simpan refleksi"}</button></form>${savedNote(st.s6, a, 6)}`;
  }

  function s7(a, st) {
    const k = fk(a.id, "jurnal");
    const days = C.distinctDays(st.jurnal);
    const pct = App.ctlCompliance(a, st.jurnal);
    const rows = st.jurnal.length
      ? `<div class="table-wrap"><table class="habit-grid"><thead><tr><th>Tanggal</th>${a.matching.items.map((it) => `<th class="small">${esc(it.teks)}</th>`).join("")}<th>Catatan</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${st.jurnal
          .map((j) => {
            const set = new Set(j.taat || []);
            return `<tr><td>${esc(j.tanggal)}</td>${a.matching.items.map((it) => `<td>${set.has(it.id) ? '✓<span class="sr-only"> ditaati</span>' : '–<span class="sr-only"> belum</span>'}</td>`).join("")}<td class="pre small">${esc(j.catatan || "-")}</td>
            <td><button type="button" class="btn btn-danger btn-sm" data-action="ctl-jurnal-del" data-id="${a.id}" data-jid="${j.id}" aria-label="Hapus jurnal ${esc(j.tanggal)}">✕</button></td></tr>`;
          })
          .join("")}</tbody></table></div>`
      : `<p class="muted">Belum ada entri jurnal.</p>`;
    const ok = days >= MIN_HARI;
    const vct = D.DILEMMAS.find((d) => d.id === a.vct);
    const done = st.s7
      ? `<div class="alert alert-ok" style="margin-top:14px"><p><strong>Kegiatan tuntas!</strong> Bandingkan pemahamanmu dengan rangkuman berikut.</p>
          <div class="locked-answer">${esc(a.kesimpulanModel)}</div>
          <p style="margin-top:10px">Aturan ini menyimpan nilai yang dapat kamu uji lewat dilema.</p>
          <div class="row">${vct ? `<a class="btn" href="#/dilema/${vct.id}">Lanjut ke dilema ${esc(vct.nilai.toLowerCase())}: ${esc(vct.judul)} →</a>` : ""}<a class="btn btn-ghost" href="#/refleksi">Isi refleksi</a></div></div>`
      : "";
    return `<p class="small muted">Catat aturan yang kamu taati setiap hari. Jurnal yang jujur lebih berharga daripada jurnal yang serba centang.</p>
      <div class="grid grid-2">
      <form class="card" data-handler="ctlJurnal" data-form="${k}" data-id="${a.id}"><h3>Tambah entri jurnal</h3>
        ${App.input("tanggal", "Tanggal", App.val(k, "tanggal", null, App.today()), { type: "date", required: true })}
        <fieldset><legend>Aturan yang kutaati hari ini</legend>${a.matching.items
          .map((it) => `<label class="check"><input type="checkbox" name="taat" value="${it.id}"><span>${esc(it.teks)}</span></label>`)
          .join("")}</fieldset>
        ${App.textarea("catatan", "Catatan atau kendala (opsional)", App.val(k, "catatan"), { rows: 2 })}
        <button class="btn btn-secondary" type="submit">Tambah ke jurnal</button></form>
      <div><h3>Ringkasan</h3><p class="stat">${days} hari</p><p class="small muted">Ketaatan: ${pct === null ? "–" : pct + "%"} dari aturan yang dipantau</p>${App.progressBar(Math.min(days, MIN_HARI), MIN_HARI, "Hari jurnal")}</div></div>
      <h3 style="margin-top:18px">Jurnal ketaatan aturan (${st.jurnal.length})</h3>${rows}
      <div class="alert ${ok ? "alert-ok" : "alert-info"}" style="margin-top:14px"><p>Tahap ini dapat ditandai selesai setelah jurnal mencakup minimal ${MIN_HARI} hari berbeda.</p>
      <div class="row"><button type="button" class="btn" data-action="ctl7-done" data-id="${a.id}" ${ok ? "" : "disabled"}>${st.s7 ? "Penilaian autentik selesai ✓" : "Tandai jurnal selesai"}</button></div></div>${done}`;
  }

  // ---------- Handler ----------
  function goStage(id, n) {
    App.ui.ctlStage[id] = n;
    App.render({ focusSel: "#stage-title" });
  }
  function complete(id, key, data, msg, formKey) {
    const st = actState(id);
    st[key] = Object.assign(data, { at: App.now() });
    if (formKey) App.clearDraft(formKey);
    App.save();
    App.toast(msg || "Tersimpan.");
    App.render({ focusSel: "#stage-title" });
  }
  const finish = (form, key, data, msg) => complete(form.dataset.id, key, data, msg, form.dataset.form);

  App.actions["ctl-stage"] = (el) => goStage(el.dataset.id, Number(el.dataset.stage));

  App.forms.ctl1 = function (form, fd) {
    const id = form.dataset.id;
    const st = actState(id);
    if (st.s1) return App.toast("Pengalaman awal sudah terkunci.", true);
    const pengalaman = str(fd, "pengalaman");
    if (C.wordCount(pengalaman) < 8) return App.toast("Ceritakan pengalamanmu minimal 8 kata.", true);
    if (!window.confirm("Pengalaman awal akan dikunci permanen dan tidak dapat diubah. Kirim sekarang?")) return;
    st.s1 = { pengalaman, at: App.now() };
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Pengalaman awal tersimpan dan dikunci.");
    goStage(id, 2);
  };

  App.actions["ctl-obs"] = (el) => {
    const st = actState(el.dataset.id);
    if (!st.opened.includes(el.dataset.obs)) st.opened.push(el.dataset.obs);
    App.save();
    const a = findAct(el.dataset.id);
    const nextClosed = a.situasi.find((o) => !st.opened.includes(o.id));
    App.render({ focusSel: nextClosed ? "#obs-" + nextClosed.id : "textarea[name='aturan']" });
  };

  App.forms.ctl2 = function (form, fd) {
    const a = findAct(form.dataset.id);
    const st = actState(a.id);
    if (st.opened.length < a.situasi.length) return App.toast("Amati semua situasi terlebih dahulu.", true);
    const aturan = App.lines(fd.get("aturan"));
    if (aturan.length < 3) return App.toast("Tulis minimal 3 aturan (satu per baris).", true);
    // Select yang terkunci tidak ikut FormData, jadi pembaruan memakai jawaban tersimpan.
    if (st.s2) return finish(form, "s2", Object.assign(st.s2, { aturan }), "Catatan aturan diperbarui.");
    const answers = {};
    a.matching.items.forEach((it) => (answers[it.id] = str(fd, it.id)));
    const r = C.scoreMatching(a.matching.items, answers);
    if (!r.complete) return App.toast("Pasangkan semua aturan terlebih dahulu.", true);
    st.tries2 = (st.tries2 || 0) + 1;
    if (r.allCorrect) {
      delete st.try2;
      finish(form, "s2", { aturan, answers, firstCorrect: st.tries2 === 1, tries: st.tries2 }, "Semua pasangan tepat!");
      return;
    }
    st.try2 = { answers, at: App.now() };
    App.setDraft(form.dataset.form, "aturan", aturan.join("\n"));
    App.save();
    App.toast(`${r.correct}/${r.total} tepat. Perbaiki yang ditandai.`, true);
    App.render({ focusSel: "#stage-title" });
  };

  App.forms.ctl3 = function (form, fd) {
    const pertanyaan = App.lines(fd.get("pertanyaan"));
    const narasumber = str(fd, "narasumber");
    const jawaban = str(fd, "jawaban");
    if (pertanyaan.length < 2) return App.toast("Tulis minimal 2 pertanyaan (satu per baris).", true);
    if (!D.NARASUMBER.includes(narasumber)) return App.toast("Pilih narasumber.", true);
    if (C.wordCount(jawaban) < 5) return App.toast("Jawaban narasumber minimal 5 kata.", true);
    finish(form, "s3", { pertanyaan, narasumber, jawaban }, "Pertanyaan dan jawaban tersimpan.");
  };

  App.forms.ctlDiskusi = function (form, fd) {
    const nama = str(fd, "nama");
    const pendapat = str(fd, "pendapat");
    if (!nama) return App.toast("Nama anggota wajib diisi.", true);
    if (C.wordCount(pendapat) < 3) return App.toast("Pendapat minimal 3 kata.", true);
    const st = actState(form.dataset.id);
    st.diskusi.push({ id: C.uid("d"), nama, pendapat, at: App.now() });
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Pendapat ditambahkan.");
    App.render({ focusSel: "form[data-handler='ctlDiskusi'] input[name='nama']" });
  };

  App.actions["ctl-diskusi-del"] = (el) => {
    if (!window.confirm("Hapus pendapat ini?")) return;
    const st = actState(el.dataset.id);
    st.diskusi = st.diskusi.filter((d) => d.id !== el.dataset.did);
    App.save();
    App.render();
  };

  App.forms.ctl4 = function (form, fd) {
    const st = actState(form.dataset.id);
    if (st.diskusi.length < MIN_DISKUSI) return App.toast(`Catat minimal ${MIN_DISKUSI} pendapat anggota.`, true);
    const kesepakatan = str(fd, "kesepakatan");
    if (C.wordCount(kesepakatan) < 8) return App.toast("Kesepakatan kelompok minimal 8 kata.", true);
    finish(form, "s4", { kesepakatan, jumlah: st.diskusi.length }, "Kesepakatan kelompok tersimpan.");
  };

  App.forms.ctl5 = function (form, fd) {
    const tiru = fd.getAll("tiru").map(Number);
    const langkah = str(fd, "langkah");
    if (!tiru.length) return App.toast("Pilih minimal satu perilaku yang akan kamu tiru.", true);
    if (C.wordCount(langkah) < 5) return App.toast("Cara meniru minimal 5 kata.", true);
    finish(form, "s5", { tiru, langkah }, "Pemodelan tersimpan.");
  };

  App.forms.ctl6 = function (form, fd) {
    const st = actState(form.dataset.id);
    const pemahaman = str(fd, "pemahaman");
    const rencana = str(fd, "rencana");
    const sila = fd.getAll("sila").map(Number);
    if (C.wordCount(pemahaman) < 12) return App.toast("Pemahaman baru minimal 12 kata.", true);
    if (C.wordCount(rencana) < 5) return App.toast("Rencana penerapan minimal 5 kata.", true);
    if (!sila.length) return App.toast("Pilih minimal satu sila.", true);
    finish(form, "s6", { pemahaman, rencana, sila, diff: C.summarizeDiff(C.diffWords(st.s1.pengalaman, pemahaman)) }, "Refleksi tersimpan.");
  };

  App.forms.ctlJurnal = function (form, fd) {
    const tanggal = str(fd, "tanggal");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return App.toast("Isi tanggal jurnal.", true);
    const st = actState(form.dataset.id);
    if (st.jurnal.some((j) => j.tanggal === tanggal)) return App.toast("Tanggal ini sudah tercatat. Hapus entri lama jika ingin menggantinya.", true);
    st.jurnal.push({ id: C.uid("j"), tanggal, taat: fd.getAll("taat"), catatan: str(fd, "catatan") });
    st.jurnal.sort((x, y) => x.tanggal.localeCompare(y.tanggal));
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Jurnal ditambahkan.");
    App.render({ focusSel: "form[data-handler='ctlJurnal'] input[name='tanggal']" });
  };

  App.actions["ctl-jurnal-del"] = (el) => {
    if (!window.confirm("Hapus entri jurnal ini?")) return;
    const st = actState(el.dataset.id);
    st.jurnal = st.jurnal.filter((j) => j.id !== el.dataset.jid);
    App.save();
    App.render();
  };

  App.actions["ctl7-done"] = (el) => {
    const a = findAct(el.dataset.id);
    const st = actState(a.id);
    const hari = C.distinctDays(st.jurnal);
    if (hari < MIN_HARI) return App.toast(`Isi jurnal minimal ${MIN_HARI} hari berbeda.`, true);
    complete(a.id, "s7", { hari, ketaatan: App.ctlCompliance(a, st.jurnal) }, "Jurnal selesai. Kegiatan CTL tuntas!");
  };

  App.draftHooks.ctl6 = function (form, el) {
    if (el.name !== "pemahaman") return;
    const st = App.state.ctl[form.dataset.id];
    const box = document.getElementById("diff-preview");
    if (st && st.s1 && box) box.innerHTML = App.renderDiff(st.s1.pengalaman, el.value);
  };
})();
