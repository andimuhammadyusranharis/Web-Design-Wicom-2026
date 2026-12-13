# SAPA Digital

Portal Layanan Administrasi & Kearsipan Terpadu untuk Lembaga Arsip & Dokumentasi Sejarah (LADS).
Karya Web Design Competition 2026, tema "Merancang Website Inovatif Menuju Transformasi Digital".

## Konsep: Modern Heritage
"Kertas arsip bertemu layar digital". Latar krem seperti kertas tua, hijau tinta yang berwibawa, aksen kuningan seperti stempel dan bingkai museum.

| Token | Hex |
| --- | --- |
| Ink | #1F3A34 |
| Brass | #B08D57 |
| Parchment | #F6F1E7 |
| Paper | #FFFDF8 |

Tipografi: Fraunces (judul), Plus Jakarta Sans (isi), JetBrains Mono (nomor resi, kode arsip, ukuran file).

## Fitur
- **Hero berfoto + koleksi interaktif:** foto ruang arsip dengan lapisan gelap. Kartu Foto Sejarah, Manuskrip & Dokumen, serta Peta & Surat Kabar membuka rekomendasi arsip saat di-hover, difokus, atau diketuk. Rekomendasi bisa langsung diajukan atau dicari.
- **A. Smart Search:** hasil langsung saat mengetik (layanan + arsip), tag populer, filter kategori, navigasi keyboard, shortcut `/`.
- **B. Katalog layanan:** 5 layanan dengan kategori, syarat, estimasi waktu, dan tombol Ajukan.
- **C. Lacak status:** timeline 4 tahap (horizontal di desktop, vertikal di mobile). Resi simulasi: `LADS-2026-0891`, `LADS-2026-0456`, `LADS-2026-1024`.
- **D. Pusat unduhan & FAQ:** file PDF/DOCX yang benar-benar bisa diunduh, FAQ accordion.
- **E. Formulir pengajuan (modal):** validasi, unggah drag & drop (PDF/JPG/PNG maks. 2 MB), lalu muncul nomor resi baru yang bisa langsung dilacak.

## Teknologi
HTML, CSS, dan JavaScript murni tanpa framework dan tanpa build step. Data simulasi ada di `assets/js/data.js`, tanpa backend.

## Menjalankan
Buka `index.html` lewat server statis apa pun, misalnya:

```
python -m http.server 8000
```

## Aset
- Ikon: jalur bergaya Lucide (lisensi ISC), digambar ulang sebagai sprite SVG.
- Logo: SVG buatan sendiri.
- Foto: [Unsplash](https://unsplash.com/license) (lisensi Unsplash, bebas dipakai), dimuat langsung dari images.unsplash.com. ID foto ada di `PHOTOS` pada `assets/js/data.js`.
- Galeri arsip: gambar historis dari Wikimedia Commons. Domain publik: naskah Lontara (Library of Congress), peta Bugis ±1820 (UB Utrecht), surat kabar Pewarta Deli 1917. CC BY 4.0 (wajib atribusi, sudah dicantumkan di lightbox): foto KITLV 8586, 164462, 87386. Kode LADS pada galeri adalah kode simulasi.
- Font: Google Fonts (SIL Open Font License).
- Semua nama, nomor resi, dan data arsip bersifat fiktif untuk simulasi.
