"""Uji NURANI dengan Playwright (Chromium).

Jalankan dari akar proyek:  python3 tests/test_app.py
Server statis dijalankan otomatis pada port acak.
Untuk menguji mesin Safari (iPhone/iPad): BROWSER=webkit python3 tests/test_app.py
"""
import functools
import http.server
import json
import os
import socketserver
import tempfile
import threading
import unittest

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ThreadedServer(socketserver.ThreadingTCPServer):
    """WebKit dapat menahan koneksi tetap terbuka, sehingga server berutas tunggal macet."""

    daemon_threads = True


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = ThreadedServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = start_server()
        cls.url = f"http://127.0.0.1:{cls.httpd.server_address[1]}/index.html"
        cls.pw = sync_playwright().start()
        cls.browser = getattr(cls.pw, os.environ.get("BROWSER", "chromium")).launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def new_page(self):
        ctx = self.browser.new_context(accept_downloads=True)
        page = ctx.new_page()
        self.errors = []
        page.on("pageerror", lambda e: self.errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and self.errors.append(m.text))
        page.on("dialog", lambda d: d.accept())
        page.goto(self.url)
        return ctx, page


def go(page, url, route):
    """Pindah rute lalu tunggu render selesai; WebKit menjalankan hashchange setelah goto kembali."""
    page.goto(url + "#/" + route)
    page.wait_for_function("r => document.getElementById('app').dataset.route === r", arg="#/" + route)


class CoreLogic(Base):
    def test_logic_and_data(self):
        ctx, page = self.new_page()
        r = page.evaluate(
            """() => {
          const C = window.Core;
          const items = [{id:'a', key:'kantuk'}, {id:'b', key:'sakit'}, {id:'c', key:'cemas'}];
          const keysOk = (list, opts) => list.every(it => opts.some(o => o.value === String(it.key)));
          return {
            partial: C.scoreMatching(items, {a: 'kantuk', b: 'cemas'}),
            full: C.scoreMatching(items, {a: 'kantuk', b: 'sakit', c: 'cemas'}),
            days: C.distinctDays([{tanggal: '2026-01-05'}, {tanggal: '2026-01-05'}, {tanggal: '2026-01-06'}, {tanggal: 'kemarin'}, {}]),
            ctlValid: DATA.CTL_ACTIVITIES.every(a => keysOk(a.matching.items, a.matching.options)),
            vctValid: DATA.DILEMMAS.every(d => d.alternatif.some(x => x.kategori === 'sejalan')
              && d.alternatif.every(x => DATA.VALUE_CATEGORY[x.kategori] && x.konsekuensi && x.umpanBalik)),
            links: DATA.CTL_ACTIVITIES.every(a => DATA.DILEMMAS.some(d => d.id === a.vct))
              && DATA.DILEMMAS.every(d => DATA.CTL_ACTIVITIES.some(a => a.id === d.ctl)),
            stages: [DATA.CTL_SYNTAX.length, DATA.VCT_SYNTAX.length, App.STAGES],
            counts: [DATA.QUIZ.length, DATA.RUBRIC_CTL.length, DATA.RUBRIC_VCT.length, DATA.ATTITUDE.length, DATA.REFLECTION.length, DATA.PEER_ASPECTS.length],
            quizValid: DATA.QUIZ.every(q => q.answer >= 0 && q.answer < q.opsi.length && q.bahas),
            weights: Object.values(DATA.FINAL_WEIGHTS).reduce((a, b) => a + b, 0),
            final: C.finalScore({ctl: 100, vct: 75, kuis: 100}, DATA.FINAL_WEIGHTS),
            appId: C.APP_ID,
          };
        }"""
        )
        p = r["partial"]
        self.assertEqual((p["correct"], p["answered"], p["complete"], p["allCorrect"]), (1, 2, False, False))
        self.assertTrue(r["full"]["allCorrect"])
        self.assertEqual(r["days"], 2)
        self.assertTrue(r["ctlValid"])
        self.assertTrue(r["vctValid"])
        self.assertTrue(r["links"])
        self.assertEqual(r["stages"], [7, 7, 7])
        self.assertEqual(r["counts"], [15, 6, 6, 12, 8, 4])
        self.assertTrue(r["quizValid"])
        self.assertAlmostEqual(r["weights"], 1.0)
        self.assertEqual(r["final"], 90)
        self.assertEqual(r["appId"], "nurani-pancasila")
        self.assertEqual(self.errors, [])
        ctx.close()


class EndToEnd(Base):
    def submit(self, page, handler):
        page.click(f"form[data-handler='{handler}'] button[type='submit']")

    def stage(self, page, n):
        page.click(f".stepper button[data-stage='{n}']")

    def test_full_flow(self):
        ctx, page = self.new_page()
        tmp = tempfile.mkdtemp()

        # Identitas (dengan upaya XSS untuk memastikan escape)
        page.fill("input[name='nama']", "Nisa <img src=x onerror=alert(1)>")
        page.fill("input[name='nim']", "2201007")
        self.submit(page, "profile")
        self.assertIn("Selamat datang", page.inner_text("#app"))
        self.assertEqual(page.locator("#app img[src='x']").count(), 0)
        self.assertIn("Nisa <img src=x onerror=alert(1)>", page.inner_text("#app"))

        # ---- CTL: tata tertib sekolah ----
        go(page, self.url, "aturan/sekolah")
        self.assertTrue(page.locator(".stepper button[data-stage='2']").is_disabled())
        page.fill("textarea[name='pengalaman']", "Harus datang pagi")
        self.submit(page, "ctl1")
        self.assertIn("Tahap 1 dari 7", page.inner_text("#app"))  # ditolak: < 8 kata
        awal = "Di sekolah saya harus datang sebelum bel supaya tidak dimarahi guru"
        page.fill("textarea[name='pengalaman']", awal)
        self.submit(page, "ctl1")
        self.assertIn("Tahap 2 dari 7", page.inner_text("#app"))

        self.assertTrue(page.locator("form[data-handler='ctl2'] button[type='submit']").is_disabled())
        for o in ["o1", "o2", "o3", "o4"]:
            page.click(f"#obs-{o}")
        self.assertIn("4/4", page.inner_text("#app"))
        page.fill("textarea[name='aturan']", "Datang sebelum bel\nPiket sesuai jadwal\nKerjakan ulangan sendiri")
        wrong = {"m1": "beban", "m2": "tertinggal", "m3": "gaduh", "m4": "penyakit", "m5": "palsu"}
        for k, v in wrong.items():
            page.select_option(f"#at-{k}", v)
        self.submit(page, "ctl2")
        self.assertIn("3/5 pasangan tepat", page.inner_text("#app"))
        self.assertEqual(page.locator(".match-row.wrong").count(), 2)
        self.assertTrue(page.locator(".stepper button[data-stage='3']").is_disabled())
        page.select_option("#at-m1", "tertinggal")
        page.select_option("#at-m2", "beban")
        self.submit(page, "ctl2")
        self.assertIn("tepat dalam 2 percobaan", page.inner_text("#app"))

        self.stage(page, 3)
        page.fill("textarea[name='pertanyaan']", "Mengapa piket harus bergiliran?\nMengapa ulangan dikerjakan sendiri?")
        page.select_option("#ctl-nara", "Guru")
        page.fill("textarea[name='jawaban']", "Agar adil dan guru tahu kemampuan setiap siswa")
        self.submit(page, "ctl3")
        self.assertIn("Tersimpan", page.inner_text("#app"))

        self.stage(page, 4)
        self.assertTrue(page.locator("form[data-handler='ctl4'] button[type='submit']").is_disabled())
        for nama, pendapat in [("Ayu", "Piket harus adil untuk semua"), ("Bimo", "Datang pagi agar tidak ketinggalan <b>x</b>")]:
            page.fill("form[data-handler='ctlDiskusi'] input[name='nama']", nama)
            page.fill("form[data-handler='ctlDiskusi'] textarea[name='pendapat']", pendapat)
            self.submit(page, "ctlDiskusi")
        self.assertEqual(page.locator("#app td b").count(), 0)
        page.fill("textarea[name='kesepakatan']", "Kami sepakat piket bergiliran setiap hari agar kelas bersih dan adil")
        self.submit(page, "ctl4")
        self.assertIn("Tersimpan", page.inner_text("#app"))

        self.stage(page, 5)
        page.check("input[name='tiru'][value='0']")
        page.fill("textarea[name='langkah']", "Saya berangkat lebih pagi setiap hari")
        self.submit(page, "ctl5")

        self.stage(page, 6)
        self.assertEqual(page.input_value("textarea[name='pemahaman']"), awal)
        page.fill("textarea[name='pemahaman']", awal + " dan agar pelajaran tidak terganggu serta teman tidak dirugikan")
        self.assertIn("ins", page.inner_html("#diff-preview"))
        page.fill("textarea[name='rencana']", "Datang sebelum pukul tujuh setiap hari")
        page.check("input[name='sila'][value='4']")
        self.submit(page, "ctl6")

        self.stage(page, 7)
        self.assertTrue(page.locator("button[data-action='ctl7-done']").is_disabled())
        for day, ticks in [("2026-01-05", ["m1", "m2"]), ("2026-01-06", ["m1"]), ("2026-01-07", ["m1", "m2", "m3"])]:
            page.fill("form[data-handler='ctlJurnal'] input[name='tanggal']", day)
            for t in ticks:
                page.check(f"form[data-handler='ctlJurnal'] input[name='taat'][value='{t}']")
            self.submit(page, "ctlJurnal")
        page.fill("form[data-handler='ctlJurnal'] input[name='tanggal']", "2026-01-07")
        self.submit(page, "ctlJurnal")
        page.wait_for_selector("#toast.show")
        self.assertIn("sudah tercatat", page.inner_text("#toast"))
        self.assertIn("3 hari", page.inner_text("#app"))
        page.click("button[data-action='ctl7-done']")
        self.assertIn("Kegiatan tuntas", page.inner_text("#app"))
        ctl = page.evaluate("() => JSON.parse(localStorage.getItem('nurani.v1')).ctl.sekolah")
        self.assertEqual(ctl["s1"]["pengalaman"], awal)  # pengalaman awal tetap utuh
        self.assertFalse(ctl["s2"]["firstCorrect"])
        self.assertEqual(ctl["tries2"], 2)
        self.assertEqual(len(ctl["jurnal"]), 3)

        # ---- VCT: dari tautan CTL ke dilema kejujuran ----
        page.click("a[href='#/dilema/kejujuran']")
        page.wait_for_function("location.hash === '#/dilema/kejujuran'")
        pilihan = "Saya akan melihat sedikit jawaban Ayu"
        page.fill("textarea[name='pilihan']", pilihan)
        page.fill("form[data-handler='vct1'] textarea[name='alasan']", "Karena takut dimarahi kalau nilai jelek")
        self.submit(page, "vct1")
        self.assertIn("Langkah 2 dari 7", page.inner_text("#app"))
        page.check("input[name='baru'][value='d']")
        page.fill("textarea[name='altSendiri']", "Menutup mata dan berdoa lalu mengerjakan sendiri")
        page.fill("textarea[name='akibatSendiri']", "Hati tenang walaupun nilai belum tentu bagus")
        self.submit(page, "vct2")

        self.stage(page, 3)
        self.assertTrue(page.locator("form[data-handler='vct3'] button[type='submit']").is_disabled())
        for a in ["a", "b", "c", "d"]:
            page.click(f"#cons-{a}")
        self.assertIn("4/4", page.inner_text("#app"))
        alasan = "Saya menimbang bahwa menyontek merugikan saya dan Ayu sekaligus"
        page.check("input[name='pilihan'][value='a']")
        page.fill("form[data-handler='vct3'] textarea[name='alasan']", alasan)
        self.submit(page, "vct3")
        self.assertIn("Belum sejalan dengan nilai", page.inner_text("#app"))
        self.assertEqual(page.locator(".option.wrong").count(), 1)
        self.assertTrue(page.locator(".stepper button[data-stage='4']").is_disabled())
        self.assertEqual(page.input_value("form[data-handler='vct3'] textarea[name='alasan']"), alasan)
        page.check("input[name='pilihan'][value='c']")
        self.submit(page, "vct3")
        self.assertEqual(page.locator(".option.partial").count(), 1)
        page.check("input[name='pilihan'][value='b']")
        self.submit(page, "vct3")
        self.assertIn("setelah 3 kali menimbang", page.inner_text("#app"))

        self.stage(page, 4)
        page.check("input[name='yakin'][value='4']")
        page.fill("textarea[name='berharga']", "Nilai yang jujur membuat guru tahu kemampuan saya sebenarnya")
        page.check("input[name='sila'][value='1']")
        self.submit(page, "vct4")

        self.stage(page, 5)
        self.assertEqual(page.input_value("textarea[name='pernyataan']"), pilihan)
        page.fill("textarea[name='pernyataan']", "Saya memilih mengerjakan ulangan sendiri walaupun belum belajar karena kejujuran lebih berharga")
        self.assertIn("del", page.inner_html("#diff-preview"))
        page.select_option("#vct-kepada", "Teman sekelas")
        self.submit(page, "vct5")

        self.stage(page, 6)
        page.fill("textarea[name='apa']", "Mengerjakan semua tugas dan ulangan sendiri")
        page.fill("input[name='kapan']", "Setiap ada tugas")
        page.fill("input[name='dimana']", "Di sekolah dan rumah")
        self.submit(page, "vct6")

        self.stage(page, 7)
        for day in ["2026-01-08", "2026-01-09", "2026-01-10"]:
            page.fill("form[data-handler='vctHabit'] input[name='tanggal']", day)
            page.check("form[data-handler='vctHabit'] input[name='kb'][value='0']")
            self.submit(page, "vctHabit")
        page.click("button[data-action='vct7-done']")
        self.assertIn("Dilema tuntas", page.inner_text("#app"))
        vct = page.evaluate("() => JSON.parse(localStorage.getItem('nurani.v1')).vct.kejujuran")
        self.assertEqual(vct["s1"]["pilihan"], pilihan)  # pilihan awal tetap utuh
        self.assertEqual(vct["tries3"], ["a", "c", "b"])
        self.assertEqual(vct["s7"]["hari"], 3)

        # ---- Kuis (jawab semua benar) ----
        go(page, self.url, "kuis")
        page.click("button[data-action='quiz-start']")
        answers = page.evaluate("() => Object.fromEntries(DATA.QUIZ.map(q => [q.id, q.answer]))")
        for qid, ans in answers.items():
            page.check(f"#q-{qid}-{ans}")
        self.submit(page, "quiz")
        self.assertIn("Tuntas", page.inner_text("#app"))

        # ---- Refleksi & sikap ----
        go(page, self.url, "refleksi")
        page.fill("textarea[name='r1']", "CTL mengaitkan aturan dengan kehidupan, VCT menggali nilainya")
        self.submit(page, "refleksi")
        page.click("#rtab-sikap")
        for i in range(1, 13):
            page.check(f"#sk-s{i}-4")
        self.submit(page, "sikap")
        self.assertIn("Sangat Baik", page.inner_text("#app"))

        # ---- Beranda menampilkan progres ----
        go(page, self.url, "beranda")
        self.assertEqual(page.inner_text("#app").count("7/21"), 2)

        # ---- LKPD ----
        go(page, self.url, "lkpd")
        self.assertIn("Aturan di Rumah Dina", page.inner_text("#lkpd-preview"))
        page.select_option("#lk-item", "sekolah")
        page.check("input[data-key='filled']")
        self.assertIn("Tertinggal pelajaran dan mengganggu kelas", page.inner_text("#lkpd-preview"))
        page.select_option("#lk-type", "vct")
        page.select_option("#lk-item", "kejujuran")
        self.assertIn("kejujuran lebih berharga", page.inner_text("#lkpd-preview"))
        with page.expect_download() as dl:
            page.click("button[data-action='lkpd-doc']")
        self.assertTrue(dl.value.suggested_filename.endswith("-terisi.doc"))

        # ---- Ekspor portofolio ----
        go(page, self.url, "portofolio")
        self.assertIn("Tata Tertib Kelas 4 (Sekolah) — 7/7 tahap", page.inner_text("#app"))
        self.assertIn("Lembar Jawaban di Meja Sebelah (Kejujuran) — 7/7 langkah", page.inner_text("#app"))
        with page.expect_download() as dl:
            page.click("button[data-action='export-portfolio']")
        pf_path = os.path.join(tmp, dl.value.suggested_filename)
        dl.value.save_as(pf_path)
        with open(pf_path, encoding="utf-8") as fh:
            pf = json.load(fh)
        self.assertEqual((pf["app"], pf["type"]), ("nurani-pancasila", "portfolio"))
        self.assertNotIn("drafts", pf["data"])

        # ---- Dosen ----
        dctx, dpage = self.new_page()
        go(dpage, self.url, "dosen")
        dpage.set_input_files("input[data-change='dosen-import']", pf_path)
        self.assertIn("2201007", dpage.inner_text("#app"))
        self.assertEqual(dpage.locator("#app td img").count(), 0)
        go(dpage, self.url, "dosen/2201007")
        for c in ["c1", "c2", "c3", "c4", "c5", "c6"]:
            dpage.check(f"#rb-ctl-{c}-4")
        for c in ["v1", "v2", "v3", "v4", "v5", "v6"]:
            dpage.check(f"#rb-vct-{c}-3")
        # CTL 100, VCT 75, kuis 100 -> 0.4*100 + 0.4*75 + 0.2*100 = 90
        self.assertIn("90", dpage.inner_text(".grid .card:nth-child(3) .stat"))
        dpage.fill("form[data-handler='dosen-catatan'] textarea", "Pernyataan sikap sudah baik, perpanjang jurnal.")
        self.submit(dpage, "dosen-catatan")
        dpage.click("#dtab-vct")
        self.assertIn("Lembar Jawaban di Meja Sebelah", dpage.inner_text("#dosen-panel"))
        dpage.click("#dtab-penilaian")
        with dpage.expect_download() as dl:
            dpage.click("button[data-action='dosen-feedback']")
        fb_path = os.path.join(tmp, dl.value.suggested_filename)
        dl.value.save_as(fb_path)
        go(dpage, self.url, "dosen")
        with dpage.expect_download() as dl:
            dpage.click("button[data-action='dosen-csv']")
        csv_path = os.path.join(tmp, "rekap.csv")
        dl.value.save_as(csv_path)
        with open(csv_path, encoding="utf-8-sig") as fh:
            csv_text = fh.read()
        self.assertIn("2201007", csv_text)
        self.assertIn(",90,A,", csv_text)
        self.assertEqual(self.errors, [])
        dctx.close()

        # ---- Mahasiswa impor umpan balik ----
        go(page, self.url, "portofolio")
        page.set_input_files("input[data-change='import-feedback']", fb_path)
        page.wait_for_selector("text=Umpan balik dosen")
        self.assertIn("perpanjang jurnal", page.inner_text("#app"))
        self.assertIn("90 (A)", page.inner_text("#app"))

        # Berkas portofolio aplikasi lain ditolak
        other = os.path.join(tmp, "lain.json")
        with open(other, "w", encoding="utf-8") as fh:
            json.dump({"app": "jelajah-pancasila", "type": "portfolio", "data": {"profile": {"nim": "1"}}}, fh)
        page.set_input_files("input[data-change='import-portfolio']", other)
        page.wait_for_selector("#toast.show")
        self.assertIn("bukan portofolio NURANI", page.inner_text("#toast"))

        # ---- Aksesibilitas ----
        go(page, self.url, "pengaturan")
        page.select_option("#set-scale", "1.3")
        page.check("input[data-key='contrast']")
        self.assertTrue(page.evaluate("document.documentElement.classList.contains('contrast')"))
        page.reload()
        self.assertEqual(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--scale').trim()"), "1.3")

        for route in ["beranda", "materi", "aturan", "dilema", "kuis", "refleksi", "lkpd", "portofolio", "dosen", "pengaturan", "tidak-ada"]:
            go(page, self.url, route)
            self.assertTrue(page.inner_text("#app h1"))

        self.assertEqual(self.errors, [])
        ctx.close()


if __name__ == "__main__":
    unittest.main(verbosity=2)
