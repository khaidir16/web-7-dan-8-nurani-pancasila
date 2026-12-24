/* Generator LKPD CTL dan VCT: pratinjau, cetak (window.print), dan unduh .doc. */
(function () {
  "use strict";
  const App = window.App;
  const { D, esc } = App;

  const LKPD_CSS = `body{font-family:"Times New Roman",serif;font-size:12pt;color:#000;line-height:1.5}
h1{text-align:center;font-size:16pt;margin:0 0 4px}h2{font-size:13pt;margin:16px 0 6px;border-bottom:1px solid #000}
.sub{text-align:center;margin-bottom:12px}table{border-collapse:collapse;width:100%;margin-bottom:8px}
th,td{border:1px solid #000;padding:6px 8px;vertical-align:top}.ident{width:auto}.ident td{border:none;padding:2px 6px}
.answer{border:1px solid #000;min-height:60px;padding:6px 8px;white-space:pre-wrap}.box{border:1px solid #000;padding:8px 10px;margin-bottom:8px}
.lines{border-bottom:1px dotted #000;height:26px}`;

  const ans = (filled, text, rows) => {
    if (filled && text) return `<div class="answer">${esc(text)}</div>`;
    return `<div>${'<div class="lines"></div>'.repeat(rows || 3)}</div>`;
  };
  const box = (b) => (b ? "☑" : "☐");
  const emptyRows = (n, cols) => `<tr>${"<td>&nbsp;</td>".repeat(cols)}</tr>`.repeat(n);

  function identity(filled, model) {
    const p = App.state.profile;
    const v = (x) => (filled && x ? esc(x) : "....................................................");
    return `<table class="ident"><tr><td>Nama kelompok</td><td>: ${v("")}</td></tr>
      <tr><td>Anggota</td><td>: ${filled && p.nama ? esc(p.nama) : v("")}</td></tr>
      <tr><td>Kelas</td><td>: ${v("")}</td></tr><tr><td>Hari/tanggal</td><td>: ${v("")}</td></tr>
      <tr><td>Model</td><td>: ${esc(model)}</td></tr></table>`;
  }

  function lkpdCtl(a, filled) {
    const st = (filled && App.state.ctl[a.id]) || {};
    const s1 = st.s1 || {};
    const s2 = st.s2 || {};
    const s3 = st.s3 || {};
    const s4 = st.s4 || {};
    const s5 = st.s5 || {};
    const s6 = st.s6 || {};
    const diskusi = filled && st.diskusi ? st.diskusi : [];
    const jurnal = filled && st.jurnal ? st.jurnal : [];
    const optLabel = (v) => (a.matching.options.find((o) => o.value === String(v)) || { label: "" }).label;
    const tiru = new Set(s5.tiru || []);
    return `<div class="lkpd">
      <h1>LEMBAR KERJA PESERTA DIDIK (LKPD)</h1>
      <p class="sub">Pendidikan Pancasila · ${esc(a.fase)} · Lingkungan ${esc(a.lingkungan)}<br><strong>${esc(a.judul)}</strong></p>
      ${identity(filled, "Contextual Teaching and Learning (CTL)")}
      <h2>Tujuan Pembelajaran</h2>
      <p>Melalui kegiatan ini, peserta didik dapat:</p>
      <ol><li>menceritakan pengalaman menaati aturan di lingkungan ${esc(a.lingkungan.toLowerCase())};</li><li>menemukan aturan dari situasi nyata dan akibatnya jika dilanggar;</li>
      <li>menanyakan alasan aturan kepada narasumber dan mendiskusikannya dalam kelompok; dan</li><li>menaati aturan dan mencatatnya dalam jurnal selama beberapa hari.</li></ol>
      <h2>Petunjuk</h2>
      <ol><li>Bacalah cerita bersama kelompokmu.</li><li>Kerjakan setiap langkah secara berurutan.</li><li>Isi jurnal dengan jujur di rumah.</li><li>Tanyakan kepada guru jika ada yang kurang jelas.</li></ol>
      <h2>Cerita</h2>
      <div class="box">${a.konteks.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      <h2>Langkah 1 — Ceritakan Pengalamanmu</h2>
      <p>Aturan apa yang pernah kamu jalani di ${esc(a.lingkungan.toLowerCase())}? Mengapa aturan itu ada?</p>${ans(filled, s1.pengalaman, 3)}
      <h2>Langkah 2 — Ayo Mengamati</h2>
      <table><thead><tr><th style="width:26%">Situasi</th><th>Yang terjadi</th></tr></thead><tbody>
      ${a.situasi.map((o) => `<tr><td>${esc(o.ikon)} ${esc(o.judul)}</td><td>${esc(o.isi)}</td></tr>`).join("")}</tbody></table>
      <p>a. Aturan yang kutemukan:</p>${ans(filled, s2.aturan && s2.aturan.map((x, i) => i + 1 + ". " + x).join("\n"), 3)}
      <p>b. ${esc(a.matching.instruksi)}</p>
      <table><thead><tr><th style="width:6%">No</th><th style="width:40%">Aturan</th><th>Akibat jika dilanggar</th></tr></thead><tbody>
      ${a.matching.items.map((it, i) => `<tr><td>${i + 1}</td><td>${esc(it.teks)}</td><td>${filled && s2.answers ? esc(optLabel(s2.answers[it.id])) : "&nbsp;"}</td></tr>`).join("")}</tbody></table>
      <p>Pilihan akibat: ${a.matching.options.map((o) => esc(o.label)).join("; ")}.</p>
      <h2>Langkah 3 — Ayo Bertanya</h2>
      <p>a. Pertanyaanku:</p>${ans(filled, s3.pertanyaan && s3.pertanyaan.map((q, i) => i + 1 + ". " + q).join("\n"), 2)}
      <p>b. Aku bertanya kepada: ${filled && s3.narasumber ? esc(s3.narasumber) : "...................................................."}</p>
      <p>c. Jawabannya:</p>${ans(filled, s3.jawaban, 2)}
      <h2>Langkah 4 — Ayo Berdiskusi</h2>
      <table><thead><tr><th style="width:30%">Nama anggota</th><th>Pendapat</th></tr></thead><tbody>
      ${diskusi.length ? diskusi.map((d) => `<tr><td>${esc(d.nama)}</td><td>${esc(d.pendapat)}</td></tr>`).join("") : emptyRows(4, 2)}</tbody></table>
      <p>Kesepakatan kelompok kami:</p>${ans(filled, s4.kesepakatan, 2)}
      <h2>Langkah 5 — Ayo Meniru Contoh</h2>
      <div class="box"><p><strong>${esc(a.model.tokoh)}</strong></p>${a.model.cerita.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      <p>Perilaku yang akan kutiru:</p>
      <ul style="list-style:none;padding-left:0">${a.model.perilaku.map((p, i) => `<li>${box(filled && tiru.has(i))} ${esc(p)}</li>`).join("")}</ul>
      <p>Caraku meniru:</p>${ans(filled, s5.langkah, 2)}
      <h2>Langkah 6 — Ayo Merenung</h2>
      <p>a. Pemahamanku sekarang tentang aturan ini:</p>${ans(filled, s6.pemahaman, 3)}
      <p>b. Rencanaku:</p>${ans(filled, s6.rencana, 2)}
      <h2>Langkah 7 — Jurnal Ketaatan Aturan</h2>
      <p>Beri tanda ☑ pada aturan yang kamu taati setiap hari.</p>
      <table><thead><tr><th style="width:16%">Tanggal</th>${a.matching.items.map((it) => `<th>${esc(it.teks)}</th>`).join("")}</tr></thead><tbody>
      ${
        jurnal.length
          ? jurnal.map((j) => `<tr><td>${esc(j.tanggal)}</td>${a.matching.items.map((it) => `<td style="text-align:center">${box((j.taat || []).includes(it.id))}</td>`).join("")}</tr>`).join("")
          : emptyRows(5, a.matching.items.length + 1)
      }</tbody></table>
      <table style="margin-top:20px"><tr><td style="width:50%">Nilai: </td><td>Paraf guru/orang tua:</td></tr></table>
    </div>`;
  }

  function lkpdVct(d, filled) {
    const st = (filled && App.state.vct[d.id]) || {};
    const s1 = st.s1 || {};
    const s2 = st.s2 || {};
    const s3 = st.s3 || {};
    const s4 = st.s4 || {};
    const s5 = st.s5 || {};
    const s6 = st.s6 || {};
    const kb = filled && st.kebiasaan ? st.kebiasaan : [];
    return `<div class="lkpd">
      <h1>LEMBAR KERJA PESERTA DIDIK (LKPD)</h1>
      <p class="sub">Pendidikan Pancasila · ${esc(d.fase)} · Nilai ${esc(d.nilai)}<br><strong>${esc(d.judul)}</strong></p>
      ${identity(filled, "Value Clarification Technique (VCT)")}
      <h2>Tujuan Pembelajaran</h2>
      <ol><li>Peserta didik dapat menentukan sikap terhadap dilema tentang ${esc(d.nilai.toLowerCase())}.</li>
      <li>Peserta didik dapat menimbang akibat beberapa pilihan bagi diri sendiri dan orang lain.</li>
      <li>Peserta didik dapat menyatakan sikap dan membiasakan perilaku ${esc(d.nilai.toLowerCase())}.</li></ol>
      <h2>Cerita Dilema</h2>
      <div class="box">${d.cerita.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      <h2>Langkah 1 — Pilihanku</h2>
      <p>a. Jika aku menjadi tokoh dalam cerita, aku akan:</p>${ans(filled, s1.pilihan, 2)}
      <p>b. Alasanku:</p>${ans(filled, s1.alasan, 2)}
      <h2>Langkah 2 dan 3 — Menimbang Pilihan</h2>
      <p>Tuliskan akibat setiap pilihan bagi dirimu dan orang lain, lalu beri tanda ☑ pada pilihan akhirmu.</p>
      <table><thead><tr><th style="width:38%">Pilihan</th><th>Akibatnya</th><th style="width:12%">Pilihanku</th></tr></thead><tbody>
      ${d.alternatif
        .map((a) => `<tr><td>${a.id.toUpperCase()}. ${esc(a.teks)}</td><td>${filled && st.s3 ? esc(a.konsekuensi) : "&nbsp;"}</td><td style="text-align:center">${box(filled && s3.pilihan === a.id)}</td></tr>`)
        .join("")}
      <tr><td>Pilihanku sendiri: ${filled && s2.altSendiri ? esc(s2.altSendiri) : ""}</td><td>${filled && s2.akibatSendiri ? esc(s2.akibatSendiri) : "&nbsp;"}</td><td></td></tr></tbody></table>
      <p>Alasan pilihan akhirku:</p>${ans(filled, s3.alasan, 2)}
      <h2>Langkah 4 — Menghargai Pilihanku</h2>
      <p>Seberapa yakin aku? ${D.CONFIDENCE.map((l, i) => `${box(filled && s4.yakin === i + 1)} ${esc(l)}`).join(" &nbsp; ")}</p>
      <p>Pilihan ini berharga bagiku karena:</p>${ans(filled, s4.berharga, 2)}
      <h2>Langkah 5 — Pernyataan Sikapku</h2>
      ${ans(filled, s5.pernyataan, 3)}
      <p>Aku menyampaikannya kepada: ${D.AUDIENCE.map((a) => `${box(filled && s5.kepada === a)} ${esc(a)}`).join(" &nbsp; ")}</p>
      <h2>Langkah 6 — Rencana Tindakanku</h2>
      <table><tr><td style="width:22%">Apa</td><td>${filled && s6.apa ? esc(s6.apa) : "&nbsp;"}</td></tr><tr><td>Kapan</td><td>${filled && s6.kapan ? esc(s6.kapan) : "&nbsp;"}</td></tr>
      <tr><td>Di mana</td><td>${filled && s6.dimana ? esc(s6.dimana) : "&nbsp;"}</td></tr><tr><td>Yang mengingatkan</td><td>${filled && s6.pendukung ? esc(s6.pendukung) : "&nbsp;"}</td></tr></table>
      <h2>Langkah 7 — Daftar Periksa Kebiasaan</h2>
      <table><thead><tr><th style="width:16%">Tanggal</th>${d.kebiasaan.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>
      ${
        kb.length
          ? kb.map((e) => `<tr><td>${esc(e.tanggal)}</td>${d.kebiasaan.map((h, i) => `<td style="text-align:center">${box((e.kb || []).map(Number).includes(i))}</td>`).join("")}</tr>`).join("")
          : emptyRows(5, d.kebiasaan.length + 1)
      }</tbody></table>
      <table style="margin-top:20px"><tr><td style="width:50%">Nilai: </td><td>Paraf guru/orang tua:</td></tr></table>
    </div>`;
  }

  function current() {
    const l = App.ui.lkpd;
    if (l.type === "vct") {
      const d = D.DILEMMAS.find((x) => x.id === l.vctId) || D.DILEMMAS[0];
      return { html: lkpdVct(d, l.filled), name: "LKPD-VCT-" + d.id };
    }
    const a = D.CTL_ACTIVITIES.find((x) => x.id === l.ctlId) || D.CTL_ACTIVITIES[0];
    return { html: lkpdCtl(a, l.filled), name: "LKPD-CTL-" + a.id };
  }
  App.lkpdHTML = () => current().html;

  App.pages.lkpd = function () {
    const l = App.ui.lkpd;
    const sel =
      l.type === "vct"
        ? `<div class="field"><label for="lk-item">Dilema</label><select id="lk-item" data-change="lkpd" data-key="vctId">${D.DILEMMAS.map((x) => `<option value="${x.id}" ${x.id === l.vctId ? "selected" : ""}>${esc(x.judul)}</option>`).join("")}</select></div>`
        : `<div class="field"><label for="lk-item">Kegiatan</label><select id="lk-item" data-change="lkpd" data-key="ctlId">${D.CTL_ACTIVITIES.map((x) => `<option value="${x.id}" ${x.id === l.ctlId ? "selected" : ""}>${esc(x.judul)}</option>`).join("")}</select></div>`;
    return `<div class="page-head"><h1>LKPD</h1><p>Lembar Kerja Peserta Didik siap cetak untuk siswa SD. Pilih versi kosong untuk dibagikan, atau versi terisi jawaban Anda sebagai contoh atau portofolio.</p></div>
      <div class="card"><div class="grid grid-3">
        <div class="field"><label for="lk-type">Jenis LKPD</label><select id="lk-type" data-change="lkpd" data-key="type">
          <option value="ctl" ${l.type === "ctl" ? "selected" : ""}>CTL — Aturan nyata</option><option value="vct" ${l.type === "vct" ? "selected" : ""}>VCT — Dilema nilai</option></select></div>
        ${sel}
        <div class="field"><span style="font-weight:600">Isi</span><label class="check"><input type="checkbox" data-change="lkpd" data-key="filled" ${l.filled ? "checked" : ""}><span>Isi dengan jawaban saya</span></label></div>
      </div>
      <div class="row"><button type="button" class="btn" data-action="lkpd-print">🖨️ Cetak / simpan PDF</button><button type="button" class="btn btn-secondary" data-action="lkpd-doc">⬇️ Unduh .doc (Word)</button></div></div>
      <h2 style="margin-top:20px">Pratinjau</h2><div class="lkpd-preview" id="lkpd-preview">${App.lkpdHTML()}</div>`;
  };

  App.changes.lkpd = (el) => {
    App.ui.lkpd[el.dataset.key] = el.type === "checkbox" ? el.checked : el.value;
    App.render({ focusSel: "#" + el.id });
  };

  App.printHTML = function (html) {
    const area = document.getElementById("print-area");
    area.innerHTML = html;
    const cleanup = () => {
      area.innerHTML = "";
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  };
  App.actions["lkpd-print"] = () => App.printHTML(App.lkpdHTML());
  App.actions["lkpd-doc"] = () => {
    const c = current();
    const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(c.name)}</title><style>@page{size:21cm 29.7cm;margin:2cm}${LKPD_CSS}</style></head><body>${c.html}</body></html>`;
    App.download(c.name + (App.ui.lkpd.filled ? "-terisi" : "") + ".doc", "\ufeff" + doc, "application/msword");
    App.toast("LKPD diunduh.");
  };
})();
