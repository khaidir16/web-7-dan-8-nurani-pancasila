/* Konten pembelajaran NURANI: CTL + VCT terpadu untuk Pendidikan Pancasila SD. */
(function (root) {
  "use strict";

  const SILA = [
    { n: 1, nama: "Ketuhanan Yang Maha Esa", simbol: "Bintang", ikon: "★", nilai: "Jujur, bertakwa, dan menghormati teman yang beribadah menurut agama dan kepercayaannya." },
    { n: 2, nama: "Kemanusiaan yang Adil dan Beradab", simbol: "Rantai", ikon: "⛓", nilai: "Sopan, menyayangi sesama, dan tidak merugikan orang lain." },
    { n: 3, nama: "Persatuan Indonesia", simbol: "Pohon Beringin", ikon: "🌳", nilai: "Rukun dengan siapa saja dan mau bekerja sama dalam keberagaman." },
    { n: 4, nama: "Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan", simbol: "Kepala Banteng", ikon: "🐂", nilai: "Bermusyawarah, menghargai pendapat, dan menaati kesepakatan bersama." },
    { n: 5, nama: "Keadilan Sosial bagi Seluruh Rakyat Indonesia", simbol: "Padi dan Kapas", ikon: "🌾", nilai: "Adil, disiplin menjalankan kewajiban, dan menghormati hak orang lain." },
  ];

  // Tujuh komponen CTL (Depdiknas, 2002; Sanjaya, 2006).
  const CTL_SYNTAX = [
    { n: 1, nama: "Konstruktivisme", guru: "Menggali pengalaman dan pengetahuan awal siswa tentang aturan sebagai dasar membangun pemahaman baru.", siswa: "Menceritakan pengalaman sendiri tentang aturan yang pernah dijalani." },
    { n: 2, nama: "Inkuiri", guru: "Mengajak siswa mengamati situasi nyata dan menemukan sendiri aturan yang berlaku beserta akibatnya.", siswa: "Mengamati situasi, mencatat aturan, dan memasangkan aturan dengan akibat jika dilanggar." },
    { n: 3, nama: "Bertanya", guru: "Mendorong siswa bertanya dan membimbing mereka mencari jawaban dari narasumber.", siswa: "Menyusun pertanyaan tentang alasan aturan dan menanyakannya kepada orang tua, guru, atau tokoh masyarakat." },
    { n: 4, nama: "Masyarakat belajar", guru: "Membentuk kelompok heterogen dan memfasilitasi siswa saling berbagi temuan.", siswa: "Berdiskusi, mencatat pendapat teman, dan menyusun kesepakatan kelompok." },
    { n: 5, nama: "Pemodelan", guru: "Menghadirkan contoh perilaku taat aturan dari guru, tokoh, atau teman sebaya.", siswa: "Mengamati model dan menentukan perilaku yang akan ditiru." },
    { n: 6, nama: "Refleksi", guru: "Mengajak siswa meninjau ulang pemahaman awal dan apa yang sudah dipelajari.", siswa: "Merevisi pemahaman tentang aturan dan menyusun rencana penerapan." },
    { n: 7, nama: "Penilaian autentik", guru: "Menilai proses dan hasil dari kinerja nyata, misalnya jurnal ketaatan aturan.", siswa: "Mencatat ketaatan aturan selama beberapa hari dalam jurnal." },
  ];

  // Tujuh langkah klarifikasi nilai (Raths, Harmin, & Simon, 1966; dirujuk Djahiri, 1985).
  const VCT_SYNTAX = [
    { n: 1, tingkat: "Memilih", nama: "Memilih secara bebas", guru: "Menyajikan cerita dilema dan memberi kebebasan siswa menentukan sikap tanpa tekanan.", siswa: "Menentukan pilihan awal dan alasannya." },
    { n: 2, tingkat: "Memilih", nama: "Memilih dari beberapa alternatif", guru: "Menyajikan beberapa alternatif tindakan dan mendorong siswa menambahkan alternatif lain.", siswa: "Mengkaji alternatif yang tersedia dan menulis alternatif sendiri." },
    { n: 3, tingkat: "Memilih", nama: "Memilih setelah menimbang konsekuensi", guru: "Membimbing siswa menimbang akibat setiap alternatif bagi diri sendiri dan orang lain.", siswa: "Memilih alternatif setelah menimbang akibatnya dan menulis alasannya." },
    { n: 4, tingkat: "Menghargai", nama: "Menghargai dan bangga atas pilihan", guru: "Menanyakan perasaan siswa terhadap pilihannya dan menguatkan pilihan yang sejalan dengan nilai.", siswa: "Menyatakan tingkat keyakinan atas pilihannya dan nilai yang dijunjung." },
    { n: 5, tingkat: "Menghargai", nama: "Menegaskan pilihan di depan orang lain", guru: "Memberi kesempatan siswa menyampaikan pilihannya di depan kelas atau keluarga.", siswa: "Menyusun dan menyampaikan pernyataan sikap." },
    { n: 6, tingkat: "Berbuat", nama: "Bertindak sesuai pilihan", guru: "Membantu siswa merancang tindakan nyata yang sesuai dengan pilihannya.", siswa: "Menyusun rencana tindakan: apa, kapan, dan di mana." },
    { n: 7, tingkat: "Berbuat", nama: "Mengulang tindakan menjadi kebiasaan", guru: "Memantau dan menguatkan tindakan yang dilakukan berulang kali.", siswa: "Mencatat kebiasaan selama beberapa hari dalam daftar periksa." },
  ];

  const INTEGRATION_FLOW = [
    { model: "ctl", label: "Pengalaman nyata tentang aturan", detail: "Menggali pengalaman dan mengamati aturan di rumah, sekolah, dan masyarakat (CTL 1–2)" },
    { model: "ctl", label: "Memahami alasan aturan", detail: "Bertanya, berdiskusi, dan mengamati model perilaku taat aturan (CTL 3–5)" },
    { model: "vct", label: "Dilema nilai", detail: "Menghadapi dilema serta menimbang alternatif dan akibatnya (VCT 1–3)" },
    { model: "vct", label: "Memilih dan menegaskan nilai", detail: "Menghargai pilihan dan menyatakan sikap di depan orang lain (VCT 4–5)" },
    { model: "both", label: "Bertindak dan refleksi", detail: "Refleksi, jurnal ketaatan aturan, dan pembiasaan nilai (CTL 6–7, VCT 6–7)" },
  ];

  const NARASUMBER = ["Orang tua", "Guru", "Teman", "Tokoh masyarakat/petugas"];

  // ---------- Kegiatan CTL ----------
  const CTL_ACTIVITIES = [
    {
      id: "rumah",
      judul: "Aturan di Rumah Dina",
      ikon: "🏠",
      lingkungan: "Rumah",
      fase: "Fase A–B (Kelas 1–4)",
      sila: [2, 5],
      ringkas: "Mengenali aturan di rumah, alasan di baliknya, dan akibatnya jika dilanggar.",
      konteks: [
        "Di rumah Dina ada papan kecil di dekat pintu dapur. Isinya: tidur paling lambat pukul 21.00, cuci tangan sebelum makan, kembalikan mainan ke tempatnya, pamit sebelum bermain ke luar, dan main gawai paling lama satu jam sehari.",
        "Kemarin Dina bermain gawai sampai larut malam. Pagi ini ia bangun kesiangan dan mengantuk di kelas. Dina bertanya-tanya, mengapa rumahnya punya begitu banyak aturan?",
      ],
      pemantik: ["Aturan apa saja yang berlaku di rumahmu?", "Siapa yang membuat aturan itu, dan mengapa?", "Apa yang terjadi jika aturan di rumah dilanggar?"],
      situasi: [
        { id: "o1", ikon: "🍽️", judul: "Waktu makan malam", isi: "Sebelum makan, Ayah meminta semua anggota keluarga mencuci tangan. Adik yang lupa diminta kembali ke wastafel." },
        { id: "o2", ikon: "🧸", judul: "Ruang keluarga", isi: "Mainan adik berserakan di lantai. Ibu hampir terpeleset karena menginjak mobil-mobilan." },
        { id: "o3", ikon: "🚪", judul: "Sore hari", isi: "Kakak berpamitan kepada Ibu dan menyebutkan ke rumah siapa ia bermain serta pukul berapa ia pulang." },
        { id: "o4", ikon: "📱", judul: "Malam hari", isi: "Pukul 20.00 Ibu menyimpan gawai di meja ruang tengah. Anak-anak lalu membaca buku dan tidur." },
      ],
      matching: {
        instruksi: "Pasangkan setiap aturan dengan akibat yang mungkin terjadi jika aturan itu dilanggar.",
        options: [
          { value: "kantuk", label: "Bangun kesiangan dan mengantuk di sekolah" },
          { value: "sakit", label: "Kuman ikut termakan sehingga mudah sakit perut" },
          { value: "celaka", label: "Mainan rusak atau hilang dan orang bisa terpeleset" },
          { value: "cemas", label: "Orang tua cemas karena tidak tahu anaknya di mana" },
          { value: "mata", label: "Mata lelah dan waktu belajar berkurang" },
        ],
        items: [
          { id: "m1", teks: "Tidur paling lambat pukul 21.00", key: "kantuk", alasan: "Anak SD perlu tidur cukup agar segar keesokan harinya." },
          { id: "m2", teks: "Mencuci tangan sebelum makan", key: "sakit", alasan: "Tangan yang kotor membawa kuman ke makanan." },
          { id: "m3", teks: "Mengembalikan mainan ke tempatnya", key: "celaka", alasan: "Barang yang rapi aman dan mudah ditemukan." },
          { id: "m4", teks: "Pamit sebelum bermain ke luar", key: "cemas", alasan: "Orang tua perlu tahu keberadaan anak agar tenang." },
          { id: "m5", teks: "Bermain gawai paling lama satu jam sehari", key: "mata", alasan: "Waktu layar yang dibatasi menjaga mata dan waktu belajar." },
        ],
      },
      model: {
        tokoh: "Kak Raka, kakak Dina (kelas 6)",
        avatar: "🧑🏽",
        cerita: [
          "Setiap pulang sekolah Kak Raka meletakkan sepatu di rak, mengganti seragam, lalu mencuci tangan sebelum makan.",
          "Pukul 20.00 ia menyerahkan gawainya kepada Ibu tanpa diminta. Saat Dina bertanya mengapa, Kak Raka menjawab, \"Aturan ini kita sepakati bersama. Kalau aku menaatinya, Ayah dan Ibu percaya padaku.\"",
        ],
        perilaku: ["Meletakkan barang pada tempatnya", "Mencuci tangan sebelum makan", "Menyerahkan gawai sesuai waktu yang disepakati", "Menjelaskan alasan aturan kepada adik"],
      },
      aksiContoh: "Menyimpan gawai pukul 20.00 dan tidur pukul 21.00 selama satu minggu.",
      kesimpulanModel: "Aturan di rumah dibuat dan disepakati keluarga agar semua anggota sehat, aman, dan tenteram. Setiap aturan punya alasan: tidur cukup menjaga tubuh tetap segar, mencuci tangan mencegah penyakit, merapikan mainan mencegah celaka, dan berpamitan membuat orang tua tenang. Menaati aturan di rumah berarti menghormati anggota keluarga lain.",
      vct: "disiplin",
    },
    {
      id: "sekolah",
      judul: "Tata Tertib Kelas 4",
      ikon: "🏫",
      lingkungan: "Sekolah",
      fase: "Fase B (Kelas 3–4)",
      sila: [4, 5],
      ringkas: "Menemukan alasan tata tertib kelas dan siapa yang dirugikan jika tata tertib dilanggar.",
      konteks: [
        "Pada awal semester, kelas 4 SD Nusantara menyusun tata tertib kelas bersama Bu Sari. Hasilnya ditempel di dinding: datang sebelum pukul 07.00, piket sesuai jadwal, angkat tangan sebelum berbicara, buang sampah ke tempatnya, dan kerjakan ulangan sendiri.",
        "Dua minggu kemudian kelas mulai kotor karena beberapa anak tidak piket, dan saat ulangan ada yang mencoba melihat jawaban teman. Bu Sari mengajak kelas mengamati apa yang terjadi.",
      ],
      pemantik: ["Mengapa tata tertib kelas disusun bersama?", "Siapa yang dirugikan jika satu anak tidak piket?", "Bagaimana perasaanmu jika teman melanggar tata tertib?"],
      situasi: [
        { id: "o1", ikon: "🔔", judul: "Pukul 07.10", isi: "Bimo masuk kelas saat Bu Sari sedang menjelaskan. Teman-teman menoleh dan penjelasan terhenti." },
        { id: "o2", ikon: "🧹", judul: "Jadwal piket hari Rabu", isi: "Dari lima petugas, hanya dua yang datang lebih pagi. Mereka menyapu seluruh kelas berdua dan kelelahan." },
        { id: "o3", ikon: "✋", judul: "Diskusi kelas", isi: "Beberapa anak berbicara bersamaan. Pendapat Sinta yang bersuara pelan tidak terdengar." },
        { id: "o4", ikon: "📝", judul: "Ulangan harian", isi: "Seorang siswa melirik lembar jawaban teman. Nilainya tinggi, tetapi ia tetap belum paham materinya." },
      ],
      matching: {
        instruksi: "Pasangkan setiap butir tata tertib dengan akibat yang mungkin terjadi jika butir itu dilanggar.",
        options: [
          { value: "tertinggal", label: "Tertinggal pelajaran dan mengganggu kelas yang sudah mulai" },
          { value: "beban", label: "Kelas kotor dan teman lain menanggung pekerjaan" },
          { value: "gaduh", label: "Kelas gaduh dan pendapat teman tidak terdengar" },
          { value: "penyakit", label: "Lingkungan kotor dan menjadi sarang penyakit" },
          { value: "palsu", label: "Nilai tidak menunjukkan kemampuan yang sebenarnya" },
        ],
        items: [
          { id: "m1", teks: "Datang sebelum pukul 07.00", key: "tertinggal", alasan: "Pelajaran dimulai bersama agar tidak ada yang tertinggal atau terganggu." },
          { id: "m2", teks: "Melaksanakan piket sesuai jadwal", key: "beban", alasan: "Piket dibagi rata agar adil bagi semua siswa." },
          { id: "m3", teks: "Mengangkat tangan sebelum berbicara", key: "gaduh", alasan: "Bergiliran berbicara membuat setiap pendapat terdengar." },
          { id: "m4", teks: "Membuang sampah ke tempatnya", key: "penyakit", alasan: "Kelas yang bersih membuat belajar nyaman dan sehat." },
          { id: "m5", teks: "Mengerjakan ulangan sendiri", key: "palsu", alasan: "Nilai yang jujur membantu guru mengetahui bagian yang perlu diajarkan ulang." },
        ],
      },
      model: {
        tokoh: "Bu Sari, wali kelas 4",
        avatar: "👩🏽‍🏫",
        cerita: [
          "Bu Sari selalu tiba di kelas sebelum bel berbunyi. Saat melihat sampah di lantai, ia memungutnya tanpa menunggu siswa.",
          "Ketika ingin berbicara dalam rapat kelas, Bu Sari ikut mengangkat tangan dan menunggu giliran. \"Aturan yang kita sepakati berlaku untuk semua, termasuk Ibu,\" katanya.",
        ],
        perilaku: ["Datang tepat waktu", "Memungut sampah tanpa disuruh", "Menunggu giliran berbicara", "Menaati kesepakatan yang dibuat bersama"],
      },
      aksiContoh: "Datang sebelum pukul 07.00 dan melaksanakan piket setiap hari Rabu.",
      kesimpulanModel: "Tata tertib sekolah disusun agar kegiatan belajar berjalan tertib, bersih, dan adil bagi semua warga kelas. Jika satu orang melanggar, orang lain ikut dirugikan: pelajaran terganggu, teman menanggung piket, atau nilai menjadi tidak jujur. Tata tertib yang disepakati bersama wajib ditaati semua anggota kelas, termasuk guru.",
      vct: "kejujuran",
    },
    {
      id: "masyarakat",
      judul: "Aturan di Jalan dan Tempat Umum",
      ikon: "🚦",
      lingkungan: "Masyarakat",
      fase: "Fase B–C (Kelas 4–6)",
      sila: [2, 5],
      ringkas: "Mengamati aturan lalu lintas, antrean, dan fasilitas umum serta akibatnya bagi orang banyak.",
      konteks: [
        "Sabtu pagi Raka dan Ayah pergi ke pasar dengan sepeda motor, lalu mampir ke stasiun dan halte untuk menjemput Nenek.",
        "Di perjalanan Raka melihat banyak aturan: lampu lalu lintas, zebra cross, antrean di loket, dan papan \"Dilarang mencoret fasilitas umum\". Ada orang yang menaatinya, ada juga yang tidak.",
      ],
      pemantik: ["Aturan apa saja yang kamu lihat di jalan dan tempat umum?", "Mengapa aturan di tempat umum harus ditaati semua orang?", "Siapa yang dirugikan jika seseorang menyerobot antrean?"],
      situasi: [
        { id: "o1", ikon: "🚦", judul: "Perempatan", isi: "Lampu merah menyala. Sebagian besar pengendara berhenti, tetapi satu sepeda motor menerobos dan hampir menabrak pejalan kaki." },
        { id: "o2", ikon: "🎟️", judul: "Loket stasiun", isi: "Penumpang berbaris rapi. Seorang bapak menyerobot ke depan sehingga petugas memintanya kembali ke belakang." },
        { id: "o3", ikon: "🚏", judul: "Halte bus", isi: "Dinding halte penuh coretan dan bangkunya patah. Nenek harus berdiri selama menunggu." },
        { id: "o4", ikon: "🌙", judul: "Malam di kompleks", isi: "Seorang tetangga memutar musik keras pukul 22.00. Bayi di rumah sebelah terbangun dan menangis." },
      ],
      matching: {
        instruksi: "Pasangkan setiap aturan dengan akibat yang mungkin terjadi jika aturan itu dilanggar.",
        options: [
          { value: "tabrak", label: "Kecelakaan dan orang lain terluka" },
          { value: "rebut", label: "Berdesakan dan orang yang datang lebih dulu dirugikan" },
          { value: "cedera", label: "Kepala cedera parah jika terjatuh" },
          { value: "rusak", label: "Fasilitas rusak sehingga semua warga rugi" },
          { value: "terganggu", label: "Tetangga terganggu istirahatnya" },
        ],
        items: [
          { id: "m1", teks: "Berhenti saat lampu merah menyala", key: "tabrak", alasan: "Lampu lalu lintas mengatur giliran agar pengguna jalan selamat." },
          { id: "m2", teks: "Antre sesuai urutan kedatangan", key: "rebut", alasan: "Yang datang lebih dulu berhak dilayani lebih dulu." },
          { id: "m3", teks: "Memakai helm saat dibonceng sepeda motor", key: "cedera", alasan: "UU No. 22 Tahun 2009 mewajibkan pengendara dan penumpang sepeda motor memakai helm SNI." },
          { id: "m4", teks: "Tidak mencoret dan merusak fasilitas umum", key: "rusak", alasan: "Fasilitas umum dibangun dari uang rakyat untuk dipakai bersama." },
          { id: "m5", teks: "Mengecilkan suara pada malam hari", key: "terganggu", alasan: "Setiap warga berhak beristirahat dengan tenang." },
        ],
      },
      model: {
        tokoh: "Pak Joko, polisi lalu lintas di dekat sekolah",
        avatar: "👮🏽",
        cerita: [
          "Setiap pagi Pak Joko membantu anak-anak menyeberang. Ia mengajak mereka menunggu lampu pejalan kaki menyala hijau, lalu menyeberang bersama di zebra cross.",
          "Saat membeli tiket kereta, Pak Joko tetap antre walaupun berseragam. \"Polisi juga warga. Aturan berlaku untuk semua orang,\" katanya.",
        ],
        perilaku: ["Menyeberang di zebra cross", "Menunggu lampu hijau", "Tetap antre walaupun punya kedudukan", "Membantu orang lain menaati aturan"],
      },
      aksiContoh: "Memakai helm setiap dibonceng dan antre di kantin sekolah selama satu minggu.",
      kesimpulanModel: "Aturan di jalan dan tempat umum melindungi keselamatan dan hak semua orang. Lampu lalu lintas dan helm mencegah kecelakaan, antrean menjamin yang datang lebih dulu dilayani lebih dulu, dan fasilitas umum yang terawat dapat dipakai bersama. Aturan berlaku untuk semua warga tanpa memandang kedudukan.",
      vct: "menghargai",
    },
  ];

  // ---------- Dilema VCT ----------
  // kategori: sejalan = sejalan dengan nilai, kurang = sebagian sejalan, belum = belum sejalan.
  const DILEMMAS = [
    {
      id: "kejujuran",
      judul: "Lembar Jawaban di Meja Sebelah",
      ikon: "📝",
      nilai: "Kejujuran",
      fase: "Fase B (Kelas 3–4)",
      sila: [1, 2],
      ringkas: "Saat ulangan, Nisa bisa melihat jawaban sahabatnya. Apa yang sebaiknya ia lakukan?",
      cerita: [
        "Hari ini ulangan matematika. Semalam Nisa tidak belajar karena menonton pertandingan sepak bola bersama keluarga.",
        "Di tengah ulangan, Bu Sari keluar kelas sebentar. Lembar jawaban Ayu, sahabat Nisa, terbuka lebar di meja sebelah. Ayu berbisik, \"Lihat saja punyaku, tidak apa-apa.\"",
        "Nisa ingin nilainya bagus agar tidak dimarahi. Namun ia ingat tata tertib kelas: kerjakan ulangan sendiri.",
      ],
      pemantik: ["Apa yang dirasakan Nisa saat itu?", "Apakah memberi contekan termasuk menolong teman?", "Apa yang akan kamu lakukan jika menjadi Nisa?"],
      alternatif: [
        { id: "a", teks: "Melihat jawaban Ayu karena Ayu sendiri yang menawarkan.", kategori: "belum", konsekuensi: "Nilai Nisa mungkin bagus, tetapi ia tetap belum paham materinya. Jika ketahuan, Nisa dan Ayu sama-sama mendapat sanksi, dan guru tidak tahu bagian mana yang perlu diajarkan ulang.", umpanBalik: "Pilihan ini wajar terpikir saat takut nilai jelek. Namun pilihan ini mengorbankan kejujuran dan ikut merugikan Ayu. Timbang lagi akibatnya bagi kalian berdua." },
        { id: "b", teks: "Menolak dengan sopan, lalu mengerjakan soal semampunya sendiri.", kategori: "sejalan", konsekuensi: "Nilai Nisa mungkin kurang bagus, tetapi nilai itu jujur. Guru tahu bagian yang belum Nisa pahami dan dapat membantunya. Ayu juga terhindar dari pelanggaran.", umpanBalik: "Pilihan ini menjunjung kejujuran dan menjaga sahabat dari pelanggaran. Nilai yang jujur membantu guru dan orang tua menolong Nisa belajar." },
        { id: "c", teks: "Tidak menyontek, tetapi pura-pura sakit agar boleh ikut ulangan susulan.", kategori: "kurang", konsekuensi: "Nisa tidak menyontek dan punya waktu belajar, tetapi ia berbohong tentang sakit. Satu masalah dihindari dengan kebohongan baru.", umpanBalik: "Pilihan ini menghindari menyontek, dan itu langkah baik. Namun berpura-pura sakit juga tidak jujur. Jujur berarti berkata dan berbuat apa adanya." },
        { id: "d", teks: "Mengerjakan sendiri, lalu setelah ulangan berterus terang kepada Bu Sari bahwa ia belum belajar dan meminta bimbingan.", kategori: "sejalan", konsekuensi: "Nisa mendapat nilai yang jujur dan bimbingan tambahan. Bu Sari menghargai keterusterangannya.", umpanBalik: "Pilihan ini menunjukkan kejujuran sekaligus tanggung jawab untuk memperbaiki diri." },
      ],
      nilaiModel: "Jujur berarti berkata dan berbuat apa adanya, termasuk saat tidak ada yang melihat. Nilai yang jujur membantu guru dan orang tua mengetahui kemampuan kita yang sebenarnya sehingga mereka dapat menolong kita belajar.",
      pernyataanContoh: "Saya memilih mengerjakan ulangan sendiri walaupun belum belajar, karena …",
      kebiasaan: ["Mengerjakan tugas dan ulangan sendiri", "Berkata jujur kepada orang tua tentang kegiatan hari ini", "Mengembalikan barang yang bukan milikku", "Mengakui kesalahan dan meminta maaf"],
      ctl: "sekolah",
    },
    {
      id: "disiplin",
      judul: "Bermain Bola atau Piket?",
      ikon: "⏰",
      nilai: "Disiplin",
      fase: "Fase A–B (Kelas 2–4)",
      sila: [2, 5],
      ringkas: "Bayu diajak bermain bola padahal hari ini jadwal piketnya. Kemarin ia sudah terlambat.",
      cerita: [
        "Rabu adalah jadwal piket Bayu. Aturan di rumahnya jelas: berangkat sekolah paling lambat pukul 06.15. Kemarin Bayu terlambat karena bermain, dan Ibu sudah mengingatkannya.",
        "Pukul 06.05, saat Bayu memakai sepatu, teman-temannya memanggil dari lapangan dekat rumah. \"Main bola sebentar, Bay! Nanti kita lari ke sekolah bersama.\"",
        "Bayu sangat suka bermain bola, dan ia tidak ingin dianggap sombong oleh teman-temannya.",
      ],
      pemantik: ["Apa yang membuat pilihan Bayu sulit?", "Siapa saja yang terdampak oleh keputusan Bayu?", "Bisakah Bayu tetap bermain tanpa melanggar aturan?"],
      alternatif: [
        { id: "a", teks: "Ikut bermain bola sebentar, nanti berlari ke sekolah.", kategori: "belum", konsekuensi: "Bayu kemungkinan terlambat lagi dan tidak sempat piket. Teman satu regu piket menanggung pekerjaannya, dan Ibu merasa diabaikan.", umpanBalik: "Ingin bermain bersama teman itu wajar. Namun pilihan ini mengorbankan janji piket dan aturan rumah. Timbang siapa saja yang dirugikan." },
        { id: "b", teks: "Menolak dengan ramah, berangkat tepat waktu, lalu mengajak teman bermain sepulang sekolah.", kategori: "sejalan", konsekuensi: "Bayu tiba tepat waktu dan piket selesai bersama regunya. Ia tetap bisa bermain bersama teman pada waktu yang tepat.", umpanBalik: "Pilihan ini menunjukkan disiplin: menepati jadwal tanpa kehilangan waktu bermain. Bayu juga menghargai teman regu piketnya." },
        { id: "c", teks: "Tidak ikut bermain, tetapi berangkat santai dan tiba setelah piket selesai.", kategori: "kurang", konsekuensi: "Bayu tidak bermain, tetapi kewajiban piketnya tetap tidak dijalankan. Teman regu piket kecewa.", umpanBalik: "Menolak ajakan bermain sudah merupakan langkah baik. Disiplin juga berarti menjalankan kewajiban tepat waktu." },
        { id: "d", teks: "Ikut bermain, lalu meminta Ibu menulis surat izin bahwa Bayu sakit.", kategori: "belum", konsekuensi: "Bayu meminta orang tuanya berbohong. Piket tetap terbengkalai, dan guru kehilangan kepercayaan jika kebohongan itu ketahuan.", umpanBalik: "Pilihan ini menambah masalah baru, yaitu ketidakjujuran. Disiplin dan kejujuran saling berkaitan." },
      ],
      nilaiModel: "Disiplin berarti taat pada aturan dan jadwal yang sudah disepakati, walaupun ada ajakan yang menyenangkan. Orang yang disiplin tetap bisa bermain, tetapi pada waktunya.",
      pernyataanContoh: "Saya memilih berangkat tepat waktu dan melaksanakan piket, karena …",
      kebiasaan: ["Berangkat sekolah sesuai waktu yang disepakati", "Melaksanakan piket sesuai jadwal", "Mengerjakan PR sebelum bermain", "Tidur sesuai jam tidur di rumah"],
      ctl: "rumah",
    },
    {
      id: "menghargai",
      judul: "Pendapat Sinta dan Waktu Salat Rudi",
      ikon: "🤝",
      nilai: "Saling menghargai",
      fase: "Fase B–C (Kelas 4–6)",
      sila: [1, 3, 4],
      ringkas: "Lala, ketua kelompok, harus bersikap ketika usulan Sinta ditertawakan dan Rudi meminta waktu salat.",
      cerita: [
        "Lala, Sinta, Rudi, dan Made membuat poster \"Tertib di Tempat Umum\" di rumah Lala. Sinta mengusulkan gambar orang antre di loket, tetapi Lala dan Made menertawakannya. \"Ah, itu membosankan!\"",
        "Pukul 15.20 Rudi meminta izin salat Asar sebentar. Made menggerutu karena pekerjaan jadi tertunda. Sebagai ketua kelompok, Lala harus memutuskan sikap.",
      ],
      pemantik: ["Bagaimana perasaan Sinta saat usulannya ditertawakan?", "Apa hak Rudi sebagai pemeluk agama?", "Apa yang akan kamu lakukan jika menjadi Lala?"],
      alternatif: [
        { id: "a", teks: "Melanjutkan tanpa Rudi dan memakai ide Lala sendiri agar cepat selesai.", kategori: "belum", konsekuensi: "Tugas mungkin cepat selesai, tetapi Sinta dan Rudi merasa tidak dihargai. Kelompok tidak kompak dan poster bukan lagi karya bersama.", umpanBalik: "Ingin tugas cepat selesai itu wajar. Namun mengabaikan pendapat dan kebutuhan beribadah teman tidak sejalan dengan sikap saling menghargai." },
        { id: "b", teks: "Mempersilakan Rudi salat, meminta maaf kepada Sinta, lalu bermusyawarah memilih ide poster.", kategori: "sejalan", konsekuensi: "Rudi beribadah dengan tenang, Sinta merasa didengar, dan keputusan diambil bersama. Pekerjaan tertunda sebentar, tetapi kelompok lebih kompak.", umpanBalik: "Pilihan ini menghormati kebebasan beribadah (sila 1), menjaga persatuan kelompok (sila 3), dan mengutamakan musyawarah (sila 4)." },
        { id: "c", teks: "Mempersilakan Rudi salat, tetapi tetap memilih ide Lala tanpa bertanya kepada anggota lain.", kategori: "kurang", konsekuensi: "Rudi merasa dihargai, tetapi Sinta dan Made tidak dilibatkan dalam keputusan kelompok.", umpanBalik: "Menghormati ibadah Rudi sudah tepat. Menghargai juga berarti memberi setiap anggota kesempatan menyampaikan pendapat." },
        { id: "d", teks: "Meminta Rudi menunda salat sampai poster selesai.", kategori: "belum", konsekuensi: "Rudi tidak bebas menjalankan ibadahnya dan bisa kehilangan waktu salat. Ia merasa tidak dihormati oleh kelompoknya.", umpanBalik: "Pilihan ini membatasi kebebasan beribadah teman. Setiap orang berhak beribadah menurut agama dan kepercayaannya." },
      ],
      nilaiModel: "Saling menghargai berarti memberi setiap orang kesempatan menyampaikan pendapat dan menjalankan ibadahnya, walaupun berbeda dari kita. Sikap ini membuat kelompok rukun dan keputusan menjadi milik bersama.",
      pernyataanContoh: "Saya memilih mendengarkan pendapat setiap teman dan menghormati waktu ibadahnya, karena …",
      kebiasaan: ["Mendengarkan teman berbicara sampai selesai", "Tidak menertawakan pendapat yang berbeda", "Menghormati teman yang sedang beribadah", "Mengajak teman yang pendiam ikut berpendapat"],
      ctl: "masyarakat",
    },
  ];

  const VALUE_CATEGORY = {
    sejalan: { chip: "ok", label: "Sejalan dengan nilai" },
    kurang: { chip: "warn", label: "Sebagian sejalan" },
    belum: { chip: "err", label: "Belum sejalan dengan nilai" },
  };
  const CONFIDENCE = ["Masih ragu", "Cukup yakin", "Yakin", "Sangat yakin dan bangga"];
  const AUDIENCE = ["Teman sekelas", "Guru", "Keluarga"];

  const QUIZ = [
    { id: "q1", soal: "Berikut ini yang bukan termasuk tujuh komponen CTL adalah …", opsi: ["Konstruktivisme", "Masyarakat belajar", "Pemodelan", "Hafalan terpimpin"], answer: 3, bahas: "Tujuh komponen CTL: konstruktivisme, inkuiri, bertanya, masyarakat belajar, pemodelan, refleksi, dan penilaian autentik. Hafalan terpimpin tidak termasuk." },
    { id: "q2", soal: "Komponen CTL yang menekankan siswa membangun pemahaman dari pengalaman yang sudah dimiliki adalah …", opsi: ["Konstruktivisme", "Pemodelan", "Penilaian autentik", "Bertanya"], answer: 0, bahas: "Konstruktivisme memandang pengetahuan dibangun siswa sendiri dari pengalaman, bukan dipindahkan utuh dari guru." },
    { id: "q3", soal: "Guru meminta siswa mencatat ketaatan aturan di rumah selama satu minggu. Kegiatan ini termasuk komponen CTL …", opsi: ["Bertanya", "Penilaian autentik", "Masyarakat belajar", "Konstruktivisme"], answer: 1, bahas: "Penilaian autentik menilai kinerja nyata siswa dalam kehidupan sehari-hari, misalnya lewat jurnal." },
    { id: "q4", soal: "Bu Sari ikut mengangkat tangan sebelum berbicara di rapat kelas agar ditiru siswa. Komponen CTL yang tampak adalah …", opsi: ["Pemodelan", "Inkuiri", "Refleksi", "Konstruktivisme"], answer: 0, bahas: "Pemodelan menghadirkan contoh perilaku yang dapat ditiru siswa." },
    { id: "q5", soal: "Tujuan utama CTL dalam materi aturan adalah …", opsi: ["Siswa menghafal bunyi tata tertib", "Siswa mengaitkan aturan dengan kehidupan nyata di rumah, sekolah, dan masyarakat", "Siswa hanya mendengarkan ceramah", "Guru menentukan hukuman bagi pelanggar"], answer: 1, bahas: "CTL mengaitkan materi dengan situasi nyata siswa agar aturan dipahami alasannya dan diterapkan." },
    { id: "q6", soal: "Tiga tingkat klarifikasi nilai menurut Raths, Harmin, dan Simon adalah …", opsi: ["Mengamati, menanya, mencoba", "Memilih, menghargai, berbuat", "Membaca, menulis, berhitung", "Merencanakan, melaksanakan, menilai"], answer: 1, bahas: "Tingkat memilih (langkah 1–3), menghargai (langkah 4–5), dan berbuat (langkah 6–7)." },
    { id: "q7", soal: "Langkah VCT \"memilih setelah menimbang konsekuensi\" berarti siswa …", opsi: ["Memilih secepat mungkin", "Mengikuti pilihan teman terbanyak", "Memikirkan akibat setiap alternatif bagi diri dan orang lain sebelum memilih", "Menunggu guru menentukan pilihan"], answer: 2, bahas: "Pilihan nilai yang matang diambil setelah akibat setiap alternatif dipikirkan." },
    { id: "q8", soal: "Dalam VCT, tanggapan guru terhadap pilihan siswa sebaiknya …", opsi: ["Langsung menyalahkan dan menghukum", "Menjelaskan akibat pilihan dan nilai yang terkait, lalu mengajak siswa menimbang ulang", "Mengabaikan pilihan siswa", "Memberi nilai nol pada pilihan yang berbeda"], answer: 1, bahas: "VCT membantu siswa menemukan dan meyakini nilai, sehingga guru menjelaskan akibat dan nilai, bukan sekadar menyatakan benar atau salah." },
    { id: "q9", soal: "Menyampaikan pernyataan sikap di depan kelas termasuk langkah VCT …", opsi: ["Memilih secara bebas", "Menegaskan pilihan di depan orang lain", "Memilih dari beberapa alternatif", "Mengulang tindakan"], answer: 1, bahas: "Langkah 5 (tingkat menghargai): siswa bersedia menegaskan pilihannya di depan orang lain." },
    { id: "q10", soal: "Mencatat kebiasaan berkata jujur selama beberapa hari termasuk tingkat VCT …", opsi: ["Memilih", "Menghargai", "Berbuat", "Menimbang"], answer: 2, bahas: "Tingkat berbuat mencakup bertindak sesuai pilihan dan mengulanginya hingga menjadi kebiasaan." },
    { id: "q11", soal: "Akibat yang paling mungkin jika siswa tidak melaksanakan piket sesuai jadwal adalah …", opsi: ["Kelas menjadi lebih bersih", "Teman lain menanggung pekerjaan dan kelas kotor", "Nilai ulangan naik", "Guru datang lebih pagi"], answer: 1, bahas: "Piket dibagi rata. Jika seseorang lalai, temannya menanggung pekerjaan tambahan." },
    { id: "q12", soal: "Aturan memakai helm saat dibonceng sepeda motor bertujuan …", opsi: ["Agar terlihat gagah", "Melindungi kepala dari cedera saat terjatuh", "Agar boleh menerobos lampu merah", "Menghindari panas matahari saja"], answer: 1, bahas: "Helm melindungi kepala. UU No. 22 Tahun 2009 mewajibkan pengendara dan penumpang sepeda motor memakai helm SNI." },
    { id: "q13", soal: "Nisa menolak contekan sahabatnya dan mengerjakan ulangan sendiri. Nilai yang ia tunjukkan adalah …", opsi: ["Disiplin waktu", "Kejujuran", "Gotong royong", "Cinta tanah air"], answer: 1, bahas: "Mengerjakan ulangan sendiri walaupun ada kesempatan menyontek menunjukkan kejujuran." },
    { id: "q14", soal: "Mempersilakan teman yang berbeda agama beribadah saat kerja kelompok mencerminkan sila ke- …", opsi: ["1", "2", "4", "5"], answer: 0, bahas: "Menghormati kebebasan beribadah merupakan pengamalan sila ke-1, Ketuhanan Yang Maha Esa." },
    { id: "q15", soal: "Dalam pembelajaran terpadu CTL–VCT, VCT berperan untuk …", opsi: ["Menggantikan kegiatan mengamati aturan", "Menggali dan menegaskan nilai di balik aturan melalui dilema", "Menghafal pasal undang-undang", "Menilai kerapian tulisan"], answer: 1, bahas: "CTL mengaitkan aturan dengan kehidupan nyata. VCT menggali nilai di balik aturan itu melalui dilema hingga siswa memilih, menghargai, dan berbuat." },
  ];
  const QUIZ_KKM = 75;

  const LEVELS = ["Tidak terlihat", "Sangat terbatas", "Berkembang", "Baik", "Sangat baik"];
  const mk = (id, judul, fokus, weight, d) => ({ id, judul, fokus, weight, levels: d.map((descriptor, score) => ({ score, label: LEVELS[score], descriptor })) });

  const RUBRIC_CTL = [
    mk("c1", "Pengalaman awal & keterkaitan", "Mengaitkan aturan dengan pengalaman nyata.", 1, [
      "Tidak menceritakan pengalaman.", "Pengalaman tidak berkaitan dengan aturan.", "Pengalaman berkaitan tetapi umum.", "Pengalaman nyata dan berkaitan dengan aturan.", "Pengalaman nyata, rinci, dan memuat alasan aturan."]),
    mk("c2", "Inkuiri aturan & akibat", "Menemukan aturan dari situasi nyata dan memasangkannya dengan akibat.", 1.5, [
      "Tidak menemukan aturan.", "Aturan yang ditemukan keliru.", "Sebagian aturan tepat setelah banyak percobaan.", "Aturan dan akibat tepat.", "Aturan dan akibat tepat dengan penjelasan alasan."]),
    mk("c3", "Bertanya & menggali informasi", "Mengajukan pertanyaan bermutu kepada narasumber yang sesuai.", 1, [
      "Tidak bertanya.", "Pertanyaan tidak relevan.", "Pertanyaan relevan tetapi sederhana.", "Pertanyaan relevan dan jawaban narasumber tercatat.", "Pertanyaan tajam tentang alasan aturan dengan jawaban yang rinci."]),
    mk("c4", "Masyarakat belajar", "Berbagi temuan dan menyusun kesepakatan kelompok.", 1, [
      "Tidak berdiskusi.", "Hanya mencatat pendapat sendiri.", "Mencatat pendapat teman tanpa kesepakatan.", "Pendapat teman tercatat dan ada kesepakatan.", "Diskusi beragam dengan kesepakatan yang jelas dan adil."]),
    mk("c5", "Pemodelan & refleksi", "Meniru model perilaku dan merevisi pemahaman.", 1, [
      "Tidak ada pemodelan atau refleksi.", "Refleksi tidak menunjukkan perubahan.", "Ada perubahan pemahaman yang kecil.", "Perubahan pemahaman jelas dengan rencana penerapan.", "Revisi mendalam, rencana konkret, dan kaitan dengan sila."]),
    mk("c6", "Penilaian autentik (jurnal)", "Konsistensi menaati aturan yang tercatat di jurnal.", 1.5, [
      "Tidak ada jurnal.", "Jurnal satu hari.", "Jurnal beberapa hari dengan banyak aturan terlewat.", "Jurnal minimal tiga hari dengan ketaatan baik.", "Jurnal lengkap dengan catatan kendala dan perbaikan."]),
  ];

  const RUBRIC_VCT = [
    mk("v1", "Pilihan awal & alasan", "Menyatakan pilihan awal secara bebas beserta alasannya.", 1, [
      "Tidak ada pilihan.", "Pilihan tanpa alasan.", "Pilihan dengan alasan sederhana.", "Pilihan dengan alasan yang jelas.", "Pilihan dengan alasan yang jelas dan menyebut nilai."]),
    mk("v2", "Mengkaji alternatif", "Mempertimbangkan beberapa alternatif dan menambah alternatif sendiri.", 1, [
      "Tidak mengkaji alternatif.", "Hanya membaca alternatif.", "Menambah alternatif yang kurang relevan.", "Menambah alternatif yang relevan.", "Alternatif sendiri relevan, kreatif, dan disertai akibatnya."]),
    mk("v3", "Menimbang konsekuensi", "Memilih setelah menimbang akibat bagi diri dan orang lain.", 1.5, [
      "Tidak menimbang akibat.", "Pilihan belum sejalan dengan nilai.", "Pilihan sejalan setelah banyak percobaan.", "Pilihan sejalan dengan alasan berbasis akibat.", "Alasan menimbang akibat bagi diri dan orang lain secara mendalam."]),
    mk("v4", "Menghargai & menegaskan", "Meyakini pilihan dan menyampaikan pernyataan sikap.", 1, [
      "Tidak ada pernyataan sikap.", "Pernyataan tidak sesuai pilihan.", "Pernyataan sesuai tetapi umum.", "Pernyataan jelas dan disampaikan kepada orang lain.", "Pernyataan meyakinkan, menyebut nilai, dan menunjukkan perubahan dari pilihan awal."]),
    mk("v5", "Rencana tindakan", "Merancang tindakan nyata yang sesuai pilihan.", 1, [
      "Tidak ada rencana.", "Rencana tidak berhubungan.", "Rencana umum tanpa waktu dan tempat.", "Rencana konkret: apa, kapan, dan di mana.", "Rencana konkret, realistis, dan melibatkan pendukung."]),
    mk("v6", "Pembiasaan nilai", "Mengulang tindakan hingga menjadi kebiasaan.", 1.5, [
      "Tidak ada catatan kebiasaan.", "Catatan satu hari.", "Catatan beberapa hari dengan sedikit kebiasaan.", "Catatan minimal tiga hari dengan kebiasaan konsisten.", "Catatan lengkap, konsisten, dan disertai refleksi."]),
  ];

  const FINAL_WEIGHTS = { ctl: 0.4, vct: 0.4, kuis: 0.2 };

  const DIMENSIONS = [
    { id: "iman", label: "Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia" },
    { id: "bineka", label: "Berkebinekaan global" },
    { id: "gotong", label: "Bergotong royong" },
    { id: "mandiri", label: "Mandiri" },
    { id: "kritis", label: "Bernalar kritis" },
    { id: "kreatif", label: "Kreatif" },
  ];

  const ATTITUDE = [
    { id: "s1", dim: "iman", teks: "Saya berkata jujur walaupun tidak ada yang melihat." },
    { id: "s2", dim: "iman", teks: "Saya menghormati teman yang sedang beribadah." },
    { id: "s3", dim: "bineka", teks: "Saya menghargai pendapat teman yang berbeda dengan saya." },
    { id: "s4", dim: "bineka", teks: "Saya mau bekerja sama dengan teman yang berbeda suku atau agama." },
    { id: "s5", dim: "gotong", teks: "Saya melaksanakan bagian tugas kelompok sampai selesai." },
    { id: "s6", dim: "gotong", teks: "Saya membantu teman menaati aturan tanpa mempermalukannya." },
    { id: "s7", dim: "mandiri", teks: "Saya menaati aturan tanpa harus diingatkan." },
    { id: "s8", dim: "mandiri", teks: "Saya mencatat kebiasaan baik saya secara teratur." },
    { id: "s9", dim: "kritis", teks: "Saya menimbang akibat sebuah pilihan sebelum bertindak." },
    { id: "s10", dim: "kritis", teks: "Saya menanyakan alasan sebuah aturan sebelum menilainya." },
    { id: "s11", dim: "kreatif", teks: "Saya memikirkan pilihan lain ketika menghadapi dilema." },
    { id: "s12", dim: "kreatif", teks: "Saya mencari cara baru agar aturan mudah ditaati teman-teman." },
  ];
  const SCALE = ["Tidak pernah", "Kadang-kadang", "Sering", "Selalu"];
  const PEER_ASPECTS = [
    { id: "kerjasama", label: "Kerja sama" },
    { id: "tanggung", label: "Tanggung jawab" },
    { id: "menghargai", label: "Menghargai pendapat" },
    { id: "jujur", label: "Kejujuran" },
  ];

  const REFLECTION = [
    { id: "r1", label: "Apa yang saya pahami tentang CTL dan VCT setelah kegiatan ini?" },
    { id: "r2", label: "Tahap mana yang paling menantang, dan mengapa?" },
    { id: "r3", label: "Bagaimana pemahaman awal saya tentang aturan berubah?" },
    { id: "r4", label: "Aturan apa yang paling sulit saya taati, dan apa penyebabnya?" },
    { id: "r5", label: "Nilai apa yang saya tegaskan dalam dilema, dan mengapa saya yakin?" },
    { id: "r6", label: "Bagaimana kontribusi saya dalam diskusi kelompok?" },
    { id: "r7", label: "Bagaimana saya akan menerapkan CTL–VCT saat mengajar di SD?" },
    { id: "r8", label: "Kebiasaan apa yang akan saya teruskan setelah kegiatan ini?" },
  ];

  const NILAI = [
    { nama: "Kejujuran", makna: "Berkata dan berbuat apa adanya, termasuk saat tidak ada yang melihat.", contoh: "Mengerjakan ulangan sendiri, mengembalikan barang temuan, mengakui kesalahan." },
    { nama: "Disiplin", makna: "Taat pada aturan, jadwal, dan kesepakatan secara konsisten.", contoh: "Datang tepat waktu, piket sesuai jadwal, tidur sesuai jam tidur." },
    { nama: "Saling menghargai", makna: "Memberi tempat bagi pendapat, kepercayaan, dan hak orang lain.", contoh: "Mendengarkan teman, tidak menertawakan pendapat, menghormati teman yang beribadah." },
  ];

  const CP = {
    judul: "Capaian Pembelajaran Pendidikan Pancasila tentang aturan (ringkasan)",
    poin: [
      "Fase A (Kelas 1–2): mengenal aturan di lingkungan keluarga, menceritakan contoh sikap mematuhinya, dan menunjukkan perilaku mematuhi aturan di lingkungan keluarga.",
      "Fase B (Kelas 3–4): mengidentifikasi dan melaksanakan aturan di sekolah dan lingkungan tempat tinggal, serta hak dan kewajiban sebagai anggota keluarga dan warga sekolah.",
      "Fase C (Kelas 5–6): menganalisis bentuk norma, hak, dan kewajiban sebagai anggota keluarga, warga sekolah, dan bagian dari masyarakat, serta menunjukkan perilaku yang sesuai.",
      "Pada setiap fase, peserta didik menerapkan nilai Pancasila, misalnya jujur, disiplin, dan saling menghargai, dalam kehidupan sehari-hari.",
    ],
    catatan: "Ringkasan disusun untuk keperluan perkuliahan berdasarkan Keputusan Kepala BSKAP No. 032/H/KR/2024. Rujuk dokumen CP resmi terbaru dari Kemendikdasmen sebelum menyusun modul ajar.",
  };

  root.DATA = {
    SILA,
    CTL_SYNTAX,
    VCT_SYNTAX,
    INTEGRATION_FLOW,
    NARASUMBER,
    CTL_ACTIVITIES,
    DILEMMAS,
    VALUE_CATEGORY,
    CONFIDENCE,
    AUDIENCE,
    QUIZ,
    QUIZ_KKM,
    RUBRIC_CTL,
    RUBRIC_VCT,
    FINAL_WEIGHTS,
    DIMENSIONS,
    ATTITUDE,
    SCALE,
    PEER_ASPECTS,
    REFLECTION,
    NILAI,
    CP,
  };
})(typeof self !== "undefined" ? self : this);
