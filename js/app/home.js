/* Halaman Beranda, Materi, dan Pengaturan. */
(function () {
  "use strict";
  const App = window.App;
  const { D, esc } = App;

  App.profileForm = function (title) {
    const p = App.state.profile;
    return `<form class="card" data-handler="profile" aria-labelledby="profile-title">
      <h2 id="profile-title">${esc(title || "Identitas mahasiswa")}</h2>
      <p class="muted small">Identitas dipakai pada portofolio, LKPD terisi, dan umpan balik dosen.</p>
      <div class="grid grid-2">
        ${App.input("nama", "Nama lengkap", p.nama, { required: true, draft: false, autocomplete: "name" })}
        ${App.input("nim", "NIM", p.nim, { required: true, draft: false })}
        ${App.input("kelas", "Kelas/rombel", p.kelas, { draft: false, placeholder: "mis. PGSD 5A" })}
        ${App.input("prodi", "Program studi", p.prodi, { draft: false })}
      </div>
      <button class="btn" type="submit">Simpan identitas</button>
    </form>`;
  };

  App.forms.profile = function (form, fd) {
    const nama = App.str(fd, "nama");
    const nim = App.str(fd, "nim");
    if (!nama || !nim) return App.toast("Nama dan NIM wajib diisi.", true);
    Object.assign(App.state.profile, { nama, nim, kelas: App.str(fd, "kelas"), prodi: App.str(fd, "prodi") });
    App.save();
    App.toast("Identitas tersimpan.");
    App.render();
  };

  // Maskot hero disisipkan langsung agar bagian tubuhnya dapat dianimasikan dengan CSS.
  const MASCOT = `<svg class="mascot" viewBox="0 0 220 220" aria-hidden="true" focusable="false">
  <ellipse class="m-shadow" cx="100" cy="210" rx="64" ry="8" fill="#1f2544" opacity=".15"/>
  <path class="m-arm-l" d="M34 122c-16 2-24 14-24 26" fill="none" stroke="#1f2544" stroke-width="7" stroke-linecap="round"/>
  <g class="m-arm-r">
    <path d="M166 116c14-8 22-22 22-38" fill="none" stroke="#1f2544" stroke-width="7" stroke-linecap="round"/>
    <g class="m-scale" stroke="#1f2544" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M188 80V52" fill="none"/><path d="M170 52h36" fill="none"/>
      <path d="M170 52l-8 16h16z" fill="#fbbf24"/><path d="M206 52l-8 16h16z" fill="#fbbf24"/>
    </g>
  </g>
  <path d="M100 200S26 160 26 100c0-26 18-44 41-44 15 0 26 8 33 20 7-12 18-20 33-20 23 0 41 18 41 44 0 60-74 100-74 100z" fill="#fff" stroke="#1f2544" stroke-width="7" stroke-linejoin="round"/>
  <path class="m-star" d="M100 6l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#fbbf24" stroke="#1f2544" stroke-width="5" stroke-linejoin="round"/>
  <g class="m-eye"><circle cx="76" cy="112" r="9" fill="#1f2544"/><circle cx="79" cy="109" r="3" fill="#fff"/></g>
  <g class="m-eye"><circle cx="124" cy="112" r="9" fill="#1f2544"/><circle cx="127" cy="109" r="3" fill="#fff"/></g>
  <circle cx="60" cy="132" r="9" fill="#fb7185" opacity=".6"/><circle cx="140" cy="132" r="9" fill="#fb7185" opacity=".6"/>
  <path d="M82 136c10 14 28 14 36 0" fill="none" stroke="#1f2544" stroke-width="6" stroke-linecap="round"/>
  <g class="m-dots"><circle cx="72" cy="166" r="6" fill="#d97706"/><circle cx="86" cy="172" r="6" fill="#be185d"/><circle cx="100" cy="175" r="6" fill="#15803d"/><circle cx="114" cy="172" r="6" fill="#0369a1"/><circle cx="128" cy="166" r="6" fill="#0f766e"/></g>
  </svg>`;

  // Pos peta belajar: tujuan tautan dan syarat selesai untuk setiap langkah alur terpadu.
  const anyStage = (store, list, key) => list.some((x) => store[x.id] && store[x.id][key]);
  const STATIONS = [
    { href: "#/aturan", emo: "🏠", done: (s) => anyStage(s.ctl, D.CTL_ACTIVITIES, "s2") },
    { href: "#/aturan", emo: "🗣️", done: (s) => anyStage(s.ctl, D.CTL_ACTIVITIES, "s5") },
    { href: "#/dilema", emo: "⚖️", done: (s) => anyStage(s.vct, D.DILEMMAS, "s3") },
    { href: "#/dilema", emo: "📣", done: (s) => anyStage(s.vct, D.DILEMMAS, "s5") },
    { href: "#/refleksi", emo: "🌱", done: (s) => anyStage(s.ctl, D.CTL_ACTIVITIES, "s7") && anyStage(s.vct, D.DILEMMAS, "s7") },
  ];
  const flowHTML = () =>
    D.INTEGRATION_FLOW.map((f, i) => {
      const st = STATIONS[i];
      const done = st.done(App.state);
      return `<a class="flow-step ${done ? "done" : ""}" href="${st.href}"><span class="emo" aria-hidden="true">${st.emo}</span><strong>${esc(f.label)}</strong><span class="small">${esc(f.detail)}</span>
        <span class="done-tag">${done ? "✓ Selesai" : "Belum selesai"}</span></a>`;
    }).join("");
  const ring = (done, total, color) => {
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `<div class="ring" style="--p:${pct};--rc:${color}" aria-hidden="true"><span>${pct}%</span></div>`;
  };

  App.pages.beranda = function () {
    const s = App.summary(App.state);
    const p = App.state.profile;
    const cards = [
      ["#/materi", "📘", "Materi", "Konsep, sintaks, dan alur integrasi CTL–VCT beserta nilai sila dan CP."],
      ["#/aturan", "🚦", "Aturan Nyata", `${D.CTL_ACTIVITIES.length} kegiatan CTL: aturan di rumah, sekolah, dan masyarakat.`],
      ["#/dilema", "⚖️", "Dilema Nilai", `${D.DILEMMAS.length} dilema VCT: kejujuran, disiplin, dan saling menghargai.`],
      ["#/kuis", "📝", "Kuis Evaluasi", `${D.QUIZ.length} soal dengan pembahasan, KKM ${D.QUIZ_KKM}.`],
      ["#/refleksi", "💭", "Refleksi & Sikap", "Refleksi terstruktur, penilaian diri, dan penilaian antarteman."],
      ["#/lkpd", "🖨️", "LKPD", "Cetak atau unduh LKPD CTL dan VCT untuk siswa SD."],
      ["#/portofolio", "📂", "Portofolio", "Ringkasan progres, ekspor untuk dosen, dan impor umpan balik."],
      ["#/dosen", "🎓", "Mode Dosen", "Impor portofolio mahasiswa, nilai dengan rubrik, dan ekspor rekap."],
    ]
      .map(([href, e, t, d]) => `<a class="card card-link feature" href="${href}"><span class="emo" aria-hidden="true">${e}</span><h3>${esc(t)}</h3><p class="muted small">${esc(d)}</p></a>`)
      .join("");
    const pc = (r, label, value, note) => `<div class="card progress-card">${r}<div><p class="muted small" style="margin:0">${label}</p><p class="stat">${value}</p><p class="small muted" style="margin:0">${note}</p></div></div>`;
    return `
      <section class="hero">
        <div>
          <span class="eyebrow">Pendidikan Pancasila SD · Model Terpadu</span>
          <h1>Laboratorium <span class="hl">CTL</span> &amp; <span class="hl">VCT</span> Terpadu</h1>
          <p>Kaitkan aturan di rumah, sekolah, dan masyarakat dengan kehidupan nyata melalui Contextual Teaching and Learning,
          lalu gali nilai kejujuran, disiplin, dan saling menghargai di balik aturan itu melalui Value Clarification Technique.</p>
          <div class="row">
            <a class="btn" href="#/aturan">🚦 Mulai dari aturan nyata</a>
            <a class="btn btn-secondary" href="#/dilema">⚖️ Coba dilema nilai</a>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          ${MASCOT}
          <span class="float f1">🏠</span><span class="float f2">🏫</span><span class="float f3">🚦</span><span class="float f4">🤝</span>
        </div>
      </section>
      ${
        p.nama && p.nim
          ? `<div class="alert alert-ok welcome"><img src="assets/maskot.svg" alt=""><p>Selamat datang, <strong>${esc(p.nama)}</strong> (${esc(p.nim)})! <a href="#/pengaturan">Ubah identitas</a></p></div>`
          : App.profileForm("Mulai dengan mengisi identitas")
      }
      <section class="stack" aria-labelledby="alur-title">
        <h2 id="alur-title" class="section-title"><span class="tag" aria-hidden="true">🗺️</span>Peta belajar terpadu</h2>
        <div class="flow">${flowHTML()}</div>
        <p class="small muted">Aturan yang dipahami alasannya dan nilai yang diyakini sendiri lebih mungkin ditaati tanpa pengawasan. Karena itu CTL dan VCT dijalankan berurutan.</p>
      </section>
      <section class="stack" aria-labelledby="progres-title" style="margin-top:30px">
        <h2 id="progres-title" class="section-title"><span class="tag" aria-hidden="true">📈</span>Progres Anda</h2>
        <div class="grid grid-4">
          ${pc(ring(s.ctlDone, s.ctlTotal, "var(--s4)"), "Tahap CTL selesai", `${s.ctlDone}/${s.ctlTotal}`, `${s.ctlComplete} kegiatan tuntas`)}
          ${pc(ring(s.vctDone, s.vctTotal, "var(--s2)"), "Langkah VCT selesai", `${s.vctDone}/${s.vctTotal}`, `${s.vctComplete} dilema tuntas`)}
          ${pc(ring(s.quizBest || 0, 100, "var(--s1)"), "Kuis terbaik", s.quizBest === null ? "–" : s.quizBest, `${s.quizCount} percobaan · KKM ${D.QUIZ_KKM}`)}
          ${pc(ring(s.refFilled, D.REFLECTION.length, "var(--s3)"), "Refleksi & sikap", `${s.refFilled}/${D.REFLECTION.length}`, `Penilaian diri: ${s.attitude.complete ? "lengkap" : "belum lengkap"} · ${s.peers} penilaian teman`)}
        </div>
      </section>
      <section class="stack" aria-labelledby="fitur-title" style="margin-top:30px">
        <h2 id="fitur-title" class="section-title"><span class="tag" aria-hidden="true">🧰</span>Fitur</h2>
        <div class="grid grid-features">${cards}</div>
      </section>`;
  };

  // ---------- Materi ----------
  function syntaxTable(syntax, caption, withLevel) {
    return `<div class="table-wrap"><table><caption class="sr-only">${esc(caption)}</caption><thead><tr>${withLevel ? "<th>Tingkat</th>" : ""}<th>Tahap</th><th>Kegiatan guru</th><th>Kegiatan siswa</th></tr></thead><tbody>${syntax
      .map((s) => `<tr>${withLevel ? `<td>${esc(s.tingkat)}</td>` : ""}<td><strong>${s.n}. ${esc(s.nama)}</strong></td><td>${esc(s.guru)}</td><td>${esc(s.siswa)}</td></tr>`)
      .join("")}</tbody></table></div>`;
  }

  const MATERI = {
    ctl: {
      label: "Konsep CTL",
      html: () => `
        <h2>Contextual Teaching and Learning (CTL)</h2>
        <p>CTL adalah model pembelajaran yang mengaitkan materi dengan situasi nyata siswa sehingga siswa menghubungkan pengetahuan dengan
        penerapannya dalam kehidupan sehari-hari sebagai anggota keluarga, warga sekolah, dan warga masyarakat. Dalam Pendidikan Pancasila, CTL cocok untuk materi aturan:
        siswa tidak menghafal bunyi aturan, tetapi menemukan aturan yang berlaku di sekitarnya, menanyakan alasannya, dan mempraktikkannya.</p>
        <div class="grid grid-2">
          <div class="card gold"><h3>Ciri utama</h3><ul><li>Berangkat dari pengalaman dan lingkungan siswa.</li><li>Siswa menemukan sendiri, bukan menerima jadi.</li><li>Belajar bersama dalam kelompok dan dari model.</li><li>Dinilai dari kinerja nyata, bukan hanya tes.</li></ul></div>
          <div class="card gold"><h3>Cocok untuk</h3><p>Mengaitkan materi dengan kehidupan nyata.</p><p class="small muted">Contoh materi: aturan di rumah, sekolah, dan masyarakat.</p></div>
        </div>
        <h3 style="margin-top:20px">Tujuh komponen CTL</h3>${syntaxTable(D.CTL_SYNTAX, "Komponen CTL")}
        <p class="small muted">Rujukan: Depdiknas (2002), <em>Pendekatan Kontekstual (Contextual Teaching and Learning)</em>; Sanjaya (2006), <em>Strategi Pembelajaran Berorientasi Standar Proses Pendidikan</em>.</p>`,
    },
    vct: {
      label: "Konsep VCT",
      html: () => `
        <h2>Value Clarification Technique (VCT)</h2>
        <p>VCT adalah teknik pembelajaran nilai yang membantu siswa mencari, menimbang, dan menegaskan nilai yang dianggap baik ketika menghadapi
        suatu masalah, biasanya berupa cerita dilema. Guru tidak memaksakan jawaban. Guru mengajukan pertanyaan yang membuat siswa menimbang akibat setiap pilihan,
        lalu meyakini dan menjalankan nilai yang dipilihnya.</p>
        <div class="grid grid-2">
          <div class="card gold"><h3>Ciri utama</h3><ul><li>Bertolak dari cerita dilema yang dekat dengan siswa.</li><li>Siswa bebas memilih, lalu menimbang alternatif dan akibatnya.</li><li>Umpan balik menjelaskan akibat dan nilai, bukan sekadar benar atau salah.</li><li>Berakhir pada tindakan yang diulang menjadi kebiasaan.</li></ul></div>
          <div class="card gold"><h3>Cocok untuk</h3><p>Menanamkan dan menjelaskan nilai moral.</p><p class="small muted">Contoh materi: kejujuran, disiplin, dan saling menghargai.</p></div>
        </div>
        <h3 style="margin-top:20px">Tiga tingkat dan tujuh langkah klarifikasi nilai</h3>${syntaxTable(D.VCT_SYNTAX, "Langkah VCT", true)}
        <p class="small muted">Rujukan: Raths, Harmin, &amp; Simon (1966), <em>Values and Teaching</em>; Djahiri (1985), <em>Strategi Pengajaran Afektif-Nilai-Moral VCT dan Games dalam VCT</em>.
        Djahiri mengembangkan beberapa bentuk VCT, antara lain analisis cerita dilema, daftar atau matriks, dan kartu keyakinan. NURANI memakai bentuk analisis cerita dilema.</p>
        <h3>Nilai yang dibahas</h3>
        <div class="table-wrap"><table><thead><tr><th>Nilai</th><th>Makna</th><th>Contoh perilaku</th></tr></thead><tbody>${D.NILAI.map((n) => `<tr><td><strong>${esc(n.nama)}</strong></td><td>${esc(n.makna)}</td><td>${esc(n.contoh)}</td></tr>`).join("")}</tbody></table></div>`,
    },
    terpadu: {
      label: "Integrasi CTL–VCT",
      html: () => `
        <h2>Mengapa CTL dan VCT digabung?</h2>
        <p>CTL membuat siswa memahami aturan dari kehidupan nyata: aturan apa yang berlaku, mengapa ada, dan apa akibatnya jika dilanggar. VCT melanjutkan ke
        nilai di balik aturan itu: ketika aturan berbenturan dengan keinginan pribadi, siswa menimbang pilihan, menegaskan nilai, lalu membiasakannya.
        Aturan yang dipahami alasannya dan nilai yang diyakini sendiri lebih mungkin ditaati tanpa pengawasan.</p>
        <div class="flow" style="margin:16px 0">${flowHTML()}</div>
        <h3>Pemetaan sintaks</h3>
        <div class="table-wrap"><table><thead><tr><th>Fase terpadu</th><th>Komponen CTL</th><th>Langkah VCT</th><th>Produk/bukti</th></tr></thead><tbody>
          <tr><td>1. Pengalaman nyata tentang aturan</td><td>1. Konstruktivisme<br>2. Inkuiri</td><td>–</td><td>Pengalaman awal (terkunci), catatan observasi, pasangan aturan–akibat</td></tr>
          <tr><td>2. Memahami alasan aturan</td><td>3. Bertanya<br>4. Masyarakat belajar<br>5. Pemodelan</td><td>–</td><td>Pertanyaan dan jawaban narasumber, catatan diskusi, kesepakatan kelompok, perilaku yang ditiru</td></tr>
          <tr><td>3. Dilema nilai</td><td>–</td><td>1. Memilih secara bebas<br>2. Memilih dari alternatif<br>3. Menimbang konsekuensi</td><td>Pilihan awal (terkunci), alternatif sendiri, pilihan akhir dan alasannya</td></tr>
          <tr><td>4. Memilih dan menegaskan nilai</td><td>–</td><td>4. Menghargai pilihan<br>5. Menegaskan di depan orang lain</td><td>Tingkat keyakinan, sila yang dijunjung, pernyataan sikap dibandingkan pilihan awal</td></tr>
          <tr><td>5. Bertindak dan refleksi</td><td>6. Refleksi<br>7. Penilaian autentik</td><td>6. Bertindak<br>7. Mengulang menjadi kebiasaan</td><td>Revisi pemahaman, jurnal ketaatan aturan, rencana tindakan, daftar periksa kebiasaan</td></tr>
        </tbody></table></div>
        <p class="small muted">Setiap kegiatan CTL menautkan ke dilema VCT yang relevan: aturan di rumah → disiplin, tata tertib sekolah → kejujuran, aturan di tempat umum → saling menghargai.</p>
        <h3 style="margin-top:20px">Contoh alokasi waktu (1 JP SD = 35 menit)</h3>
        <ul><li><strong>Pertemuan 1 (2 JP):</strong> CTL komponen 1–4 (pengalaman awal, observasi, bertanya, diskusi kelompok).</li><li><strong>Pertemuan 2 (2 JP):</strong> CTL komponen 5–6, lalu VCT langkah 1–3.</li>
        <li><strong>Pertemuan 3 (2 JP):</strong> VCT langkah 4–6, termasuk menyampaikan pernyataan sikap di depan kelas.</li><li><strong>Antarpertemuan (± 1 minggu):</strong> CTL komponen 7 (jurnal ketaatan aturan) dan VCT langkah 7 (daftar periksa kebiasaan), ditutup refleksi.</li></ul>
        <h3>Asesmen</h3>
        <div class="table-wrap"><table><thead><tr><th>Jenis</th><th>Instrumen di NURANI</th></tr></thead><tbody>
          <tr><td>Diagnostik</td><td>Pengalaman awal tentang aturan (CTL 1) dan pilihan awal dalam dilema (VCT 1)</td></tr>
          <tr><td>Formatif</td><td>Pasangan aturan–akibat, umpan balik setiap alternatif, catatan diskusi, dan pernyataan sikap</td></tr>
          <tr><td>Sumatif</td><td>Rubrik CTL, rubrik VCT (0–4 berbobot), dan kuis evaluasi</td></tr>
          <tr><td>Autentik dan sikap</td><td>Jurnal ketaatan aturan, daftar periksa kebiasaan, penilaian diri dimensi Profil Pelajar Pancasila, dan penilaian antarteman</td></tr>
        </tbody></table></div>`,
    },
    pancasila: {
      label: "Sila & CP",
      html: () => `
        <h2>Nilai sila, aturan, dan capaian pembelajaran</h2>
        <div class="grid grid-5">${D.SILA.map((s) => `<div class="card sila-card"><div class="ikon" aria-hidden="true">${s.ikon}</div><h3>Sila ${s.n}</h3><p class="small">${esc(s.nama)}</p><p class="small muted">${esc(s.nilai)}</p></div>`).join("")}</div>
        <h3 style="margin-top:20px">Aturan dan nilai</h3>
        <p><strong>Aturan</strong> adalah ketentuan yang dibuat atau disepakati untuk mengatur perilaku orang dalam suatu lingkungan, seperti keluarga, sekolah, atau masyarakat.
        <strong>Nilai</strong> adalah sesuatu yang dianggap baik dan berharga sehingga menjadi dasar sikap dan perilaku. Setiap aturan menyimpan nilai, misalnya
        aturan antre menyimpan nilai keadilan dan saling menghargai.</p>
        <h3 style="margin-top:20px">${esc(D.CP.judul)}</h3>
        <ul>${D.CP.poin.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <p class="alert alert-warn small">${esc(D.CP.catatan)}</p>
        <h3>Dimensi Profil Pelajar Pancasila</h3>
        <ol>${D.DIMENSIONS.map((d) => `<li>${esc(d.label)}</li>`).join("")}</ol>`,
    },
  };

  App.pages.materi = function () {
    const tab = MATERI[App.ui.materiTab] ? App.ui.materiTab : "ctl";
    return `<div class="page-head"><h1>Materi</h1><p>Landasan konsep sebelum mempraktikkan kegiatan aturan nyata dan dilema nilai.</p></div>
      <div class="tabs" role="tablist" aria-label="Bagian materi">${Object.entries(MATERI)
        .map(([k, m]) => `<button type="button" role="tab" id="tab-${k}" aria-selected="${k === tab}" aria-controls="materi-panel" data-action="materi-tab" data-tab="${k}">${esc(m.label)}</button>`)
        .join("")}</div>
      <section class="card" id="materi-panel" role="tabpanel" aria-labelledby="tab-${tab}">
        <div class="row" style="justify-content:flex-end">${App.speakBtn("materi-text")}</div>
        <div id="materi-text">${MATERI[tab].html()}</div>
      </section>`;
  };
  App.actions["materi-tab"] = (el) => {
    App.ui.materiTab = el.dataset.tab;
    App.render({ focusSel: "#tab-" + el.dataset.tab });
  };

  // ---------- Pengaturan ----------
  App.pages.pengaturan = function () {
    const s = App.state.settings;
    const kb = (App.storageBytes() / 1024).toFixed(1);
    const opt = (v, cur, label) => `<option value="${v}" ${Number(cur) === v ? "selected" : ""}>${label}</option>`;
    return `<div class="page-head"><h1>Pengaturan</h1><p>Identitas, aksesibilitas, dan penyimpanan.</p></div>
      <div class="grid grid-2">
        ${App.profileForm()}
        <section class="card" aria-labelledby="a11y-title">
          <h2 id="a11y-title">Aksesibilitas</h2>
          <div class="field"><label for="set-scale">Ukuran teks</label><select id="set-scale" data-change="setting" data-key="scale">
            ${opt(1, s.scale, "Normal (100%)")}${opt(1.15, s.scale, "Besar (115%)")}${opt(1.3, s.scale, "Sangat besar (130%)")}</select></div>
          <label class="check"><input type="checkbox" data-change="setting" data-key="contrast" ${s.contrast ? "checked" : ""}><span>Kontras tinggi</span></label>
          <label class="check"><input type="checkbox" data-change="setting" data-key="motion" ${s.motion ? "checked" : ""}><span>Kurangi animasi</span></label>
          <div class="field" style="margin-top:10px"><label for="set-tts">Kecepatan suara bacakan</label><select id="set-tts" data-change="setting" data-key="ttsRate">
            ${opt(0.8, s.ttsRate, "Lambat")}${opt(0.95, s.ttsRate, "Normal")}${opt(1.15, s.ttsRate, "Cepat")}</select>
            <span class="hint">Fitur bacakan memakai suara bawaan browser, sehingga teks tidak dikirim ke server.</span></div>
          <h3>Penyimpanan</h3>
          <p class="small">Data tersimpan di browser ini (± ${kb} KB). Data akan hilang jika riwayat atau data situs dihapus. Cadangkan lewat <a href="#/portofolio">Portofolio</a>.</p>${App.iosStorageNote()}
        </section>
      </div>`;
  };
  App.changes.setting = function (el) {
    const key = el.dataset.key;
    App.state.settings[key] = el.type === "checkbox" ? el.checked : Number(el.value);
    App.save();
    App.applySettings();
  };
})();
