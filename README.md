# NURANI Pancasila — CTL & VCT Terpadu

Website laboratorium pembelajaran Contextual Teaching and Learning (CTL) dan Value Clarification Technique (VCT) terpadu untuk mata kuliah/praktik Pendidikan Pancasila SD. Pengguna: mahasiswa (calon guru SD) dan dosen.

| Model | Cocok untuk | Contoh materi di website |
|---|---|---|
| CTL | Mengaitkan materi dengan kehidupan nyata | 3 kegiatan aturan nyata: aturan di rumah, tata tertib kelas, serta aturan di jalan dan tempat umum (lalu lintas, antrean, fasilitas umum) |
| VCT | Menanamkan dan menjelaskan nilai moral | 3 dilema nilai: kejujuran (contekan saat ulangan), disiplin (bermain bola atau piket), dan saling menghargai (pendapat teman dan waktu salat) |

Alur terpadu: pengalaman nyata tentang aturan → memahami alasan aturan (CTL) → dilema nilai → memilih dan menegaskan nilai (VCT) → bertindak dan refleksi. Setiap kegiatan CTL menautkan ke dilema VCT yang relevan: aturan di rumah ke disiplin, tata tertib kelas ke kejujuran, dan aturan di tempat umum ke saling menghargai.

## Fitur

- **Materi**: konsep, tujuh komponen CTL (Depdiknas, Sanjaya), tiga tingkat dan tujuh langkah VCT (Raths, Harmin, dan Simon, dirujuk Djahiri), pemetaan integrasi, alokasi waktu, asesmen, nilai sila, aturan dan nilai, serta ringkasan CP.
- **Aturan nyata (CTL)**: 7 tahap berurutan yang terkunci; pengalaman awal dikunci permanen; kartu situasi nyata yang harus diamati; pencocokan aturan dengan akibatnya disertai umpan balik per baris dan jumlah percobaan; pertanyaan kepada narasumber; catatan diskusi dan kesepakatan kelompok; model perilaku taat aturan; refleksi dengan *diff* kata dari pengalaman awal ke pemahaman baru; jurnal ketaatan aturan minimal 3 hari.
- **Dilema nilai (VCT)**: 7 langkah berurutan; pilihan awal dikunci permanen; alternatif dari teman dan alternatif sendiri; kartu akibat setiap alternatif; umpan balik per pilihan yang menjelaskan akibat dan nilai (sejalan, sebagian sejalan, belum sejalan); tingkat keyakinan dan sila yang dijunjung; pernyataan sikap dengan *diff* terhadap pilihan awal; rencana tindakan; daftar periksa kebiasaan minimal 3 hari.
- **Kuis evaluasi**: 15 soal acak dengan pembahasan dan KKM 75.
- **Refleksi & penilaian sikap**: 8 pertanyaan refleksi, penilaian diri 6 dimensi Profil Pelajar Pancasila (skala 1–4, predikat), penilaian antarteman 4 aspek.
- **LKPD**: LKPD CTL dan VCT dalam versi kosong atau terisi, yang dapat dicetak atau disimpan sebagai PDF dan diunduh sebagai `.doc` (Word).
- **Portofolio**: ringkasan, rincian baca-saja, ekspor `.json` untuk dosen, pemulihan cadangan, impor umpan balik dosen, hapus data.
- **Mode dosen**: impor banyak portofolio, rubrik analitik 0–4 berbobot (CTL dan VCT, masing-masing 6 kriteria), nilai akhir (40% CTL + 40% VCT + 20% kuis terbaik), catatan, ekspor umpan balik `.json` dan rekap `.csv`.
- **Aksesibilitas**: ukuran teks, kontras tinggi, kurangi animasi, tombol "Bacakan" (Web Speech API browser, tanpa server).

Semua data tersimpan di `localStorage` browser (kunci `nurani.v1` dan `nurani.dosen.v1`, terpisah dari website lain). Tidak ada server, akun, atau API berbayar.

> Mode dosen tidak memakai login, sehingga data dosen hanya tersimpan di perangkat yang dipakai. Gunakan perangkat pribadi.

Arsitektur, tampilan, dan fondasi (router, penyimpanan, rubrik berbobot, diff kata, pencocokan, portofolio, mode dosen) mengikuti website PRAKARSA (PBL + PjBL) dan JELAJAH (Discovery + Inquiry) agar seragam. Tampilan NURANI mengikuti gaya ceria RAGAM (Group Investigation + Make a Match/TGT): garis tepi tebal, bayangan bergeser, warna cerah, papan judul berikon, dan maskot hati berbintang. Motif batik kawung, parang, dan mega mendung muncul tipis di latar, hero, papan judul, dan footer. Animasi ringan (maskot bergerak, kartu muncul bergiliran, kartu situasi berputar saat dibuka, progres terisi, dan konfeti saat kegiatan tuntas atau kuis lulus) mati otomatis jika opsi "Kurangi animasi" aktif.

## Menjalankan

Tanpa build. Buka `index.html` langsung di browser, atau jalankan server statis:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Deploy: unggah seluruh folder ke hosting statis (Vercel, Netlify, GitHub Pages).

## Struktur

```
index.html
css/style.css
assets/logo.svg
js/core.js            logika murni (diff, rubrik, kuis, pencocokan, sikap, jurnal, validasi, CSV)
js/data.js            konten (sila, sintaks, kegiatan CTL, dilema VCT, kuis, rubrik, refleksi, CP)
js/app/base.js        state, penyimpanan, helper UI, TTS
js/app/home.js        beranda, materi, pengaturan
js/app/ctl.js         kegiatan aturan nyata (CTL)
js/app/vct.js         dilema nilai (VCT)
js/app/evaluasi.js    kuis, refleksi, penilaian sikap
js/app/lkpd.js        generator LKPD
js/app/portofolio.js  portofolio & tampilan rincian
js/app/dosen.js       mode dosen
js/app/main.js        router & delegasi event
tests/test_app.py     uji Playwright (logika inti + alur E2E)
```

## Pengujian

Memerlukan Python dengan paket `playwright` dan Chromium:

```bash
python3 tests/test_app.py
BROWSER=webkit python3 tests/test_app.py   # mesin Safari (iPhone/iPad)
```

Tampilan sudah diperiksa di emulasi Pixel 7 dan Galaxy S8 (Chromium) serta iPhone 14 dan iPhone SE (WebKit). Di layar sempit, stepper bergulir ke samping dan menu tampil sebagai kisi dua kolom. Di iPhone/iPad, Safari dapat menghapus data situs yang tidak dibuka selama 7 hari, sehingga halaman Portofolio dan Pengaturan menampilkan pengingat untuk mengekspor portofolio secara berkala.

## Catatan konten

Komponen CTL merujuk Depdiknas (2002) dan Sanjaya (2006). Langkah VCT merujuk Raths, Harmin, dan Simon (1966) sebagaimana dirujuk Djahiri (1985). Kewajiban memakai helm merujuk UU No. 22 Tahun 2009. Ringkasan CP disusun berdasarkan Keputusan Kepala BSKAP No. 032/H/KR/2024; rujuk dokumen CP resmi terbaru dari Kemendikdasmen sebelum menyusun modul ajar.
