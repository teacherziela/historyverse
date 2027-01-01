# HistoryVerse 360 — PDPR Tingkatan 2, M1 (4–8 Januari 2027)
Misi orientasi ringan: memori khazanah, urutan rutin harian, minat dan azam. Tiga cop penyertaan, bukan TP atau markah akademik. Tiada data sebenar dalam repo.

## Cuba dahulu
Buka index.html pada telefon/komputer. Mode latihan tidak menghantar rekod, gunakan nama ujian sahaja. Ujian sebenar memerlukan Apps Script.

## Aktifkan Google Drive (pemilik akaun guru)
1. Di https://script.google.com/home, cipta projek Apps Script baharu. Namakan HistoryVerse PDPR 2027.
2. Salin Code.gs ke Code.gs. Tambah fail HTML bernama index dan salin index.html.
3. Jalankan fungsi setup_ sekali dari editor, luluskan akses Google Sheets dan Drive. Ia menghasilkan folder peribadi PDPR SEJARAH TINGKATAN 2 – 2027, workbook, dashboard, senarai murid dan lapan tab kelas. Buka URL dalam log. Jangan kongsi workbook dengan murid.
4. Isikan nama dan kelas sahaja dalam Senarai Murid (A–B), tanpa IC. Semak tiada nama berganda dalam kelas. Jalankan generateCodes_ (kod sedia ada kekal). Beri kod kepada setiap murid secara peribadi, bukan melalui senarai awam.
5. Deploy > New deployment > Web app. Execute as Me. Pilih akses yang dibenarkan oleh polisi sekolah (akses tanpa login hanya jika dibenarkan). Jangan ubah perkongsian fail Drive. Uji dengan satu nama ujian berdaftar sebelum berkongsi; buang data ujian daripada tab kelas dan Senarai Murid selepas pengesahan.
6. Gunakan URL /exec sebagai kad PDPR Minggu 1 dalam HistoryVerse. Jangan gunakan HTML latihan sebagai pautan tugasan. Aplikasi hanya memberi resit setelah penulisan berjaya; penghantaran berulang dengan nama+kelas+minggu mengembalikan resit lama. Nama disemak pada server dengan kod peribadi.
7. Minggu seterusnya perlu misi dan pengesahan server baharu. Simpan kod murid secara sulit. Dashboard hanya untuk guru yang mempunyai akses workbook.

## Batas
Skrin permainan berjalan dalam sesi aktif; sambungan terputus ketika penghantaran boleh dicuba semula tanpa menutup halaman. Tidak menyimpan nama di localStorage, dan tiada senarai nama awam. Data cop untuk penyertaan, bukan bukti penguasaan akademik; hasil permainan dihantar daripada klien dan bukan penilaian terkawal.
