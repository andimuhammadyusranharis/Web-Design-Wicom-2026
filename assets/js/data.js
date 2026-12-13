/* SAPA Digital: data simulasi (tanpa backend) */

const CATEGORIES = [
  { id: "all", label: "Semua" },
  { id: "akses-publik", label: "Akses Publik" },
  { id: "akademik", label: "Akademik & Pers" },
  { id: "konservasi", label: "Konservasi" },
  { id: "fasilitas", label: "Fasilitas Publik" },
  { id: "legalitas", label: "Legalitas" }
];

/* Foto: Unsplash (lisensi Unsplash, bebas dipakai). */
const IMG = (id, w = 900, h = 0) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? "&h=" + h : ""}&q=70`;

const PHOTOS = {
  hero: "1749671232817-1f224147f0c9",
  stacks: "1549964336-67d7d7d74ac2",
  salinan: "1528569937393-ee892b976859",
  riset: "1758885698366-47d44c6ec6ba",
  restorasi: "1760822604160-9ac9f4ede24f",
  aula: "1572953109213-3be62398eb95",
  validasi: "1619418602850-35ad20aa1700",
  foto: "1784722237830-076dacaef6a6",
  naskah: "1602660187275-7275b639d7ea",
  peta: "1717343824623-06293a62a70d"
};

/* Meja arsip di hero: arsip pilihan yang ditumpuk sebagai kartu (tab = jenis arsip) */
const DESK = [
  { code: "LADS/MS/1824/017", tab: "Manuskrip", color: "brass", photo: "naskah", pages: "64 halaman lontar" },
  { code: "LADS/FT/1932/114", tab: "Foto", color: "sand", photo: "foto", pages: "Cetak perak, 18 x 24 cm" },
  { code: "LADS/PT/1909/006", tab: "Peta", color: "sage", photo: "peta", pages: "Litografi, skala 1:500.000" },
  { code: "LADS/DK/1946/008", tab: "Dokumen", color: "ink", photo: "restorasi", pages: "Ketikan, 112 lembar" }
];

/* Layanan yang paling cocok berdasarkan status arsip */
const MATCH = {
  "digital": { service: "salinan", text: "Arsip ini sudah terdigitalisasi, salinan resolusi tinggi bisa langsung diminta." },
  "ruang-baca": { service: "riset", text: "Naskah ini dibaca di ruang baca dengan pendampingan arsiparis. Ajukan izin riset lebih dulu." },
  "restorasi": { service: "restorasi", text: "Arsip sedang dirawat dan dialihmediakan. Konsultasikan kebutuhan Anda dengan tim konservasi." }
};

const SERVICES = [
  {
    id: "salinan",
    title: "Permohonan Salinan Arsip Sejarah",
    cat: "akses-publik",
    days: 2,
    icon: "i-image",
    desc: "Dapatkan salinan digital resolusi tinggi dari foto, naskah, peta, atau surat kabar lama tanpa menyentuh dokumen aslinya.",
    reqs: ["KTP / KTM", "Kode atau judul arsip"],
    keywords: "salinan copy foto arsip foto scan naskah peta reproduksi"
  },
  {
    id: "riset",
    title: "Izin Penelitian & Riset Arsip",
    cat: "akademik",
    days: 3,
    icon: "i-book",
    desc: "Akses koleksi untuk skripsi, tesis, liputan, atau penelitian. Termasuk jadwal ruang baca dan pendampingan arsiparis.",
    reqs: ["Surat pengantar kampus / redaksi", "Proposal singkat"],
    keywords: "izin riset penelitian skripsi tesis jurnalis liputan akademik ruang baca"
  },
  {
    id: "restorasi",
    title: "Konsultasi Restorasi & Alih Media Dokumen",
    cat: "konservasi",
    days: 5,
    icon: "i-layers",
    desc: "Konsultasi perawatan dokumen rusak dan alih media ke format digital agar arsip pribadi atau instansi tetap lestari.",
    reqs: ["Foto kondisi dokumen", "Surat permohonan"],
    keywords: "restorasi perbaikan dokumen rusak alih media digitalisasi konservasi scan"
  },
  {
    id: "aula",
    title: "Peminjaman Ruang Pameran & Aula Arsip",
    cat: "fasilitas",
    days: 2,
    icon: "i-landmark",
    desc: "Gunakan ruang pameran dan aula LADS untuk pameran sejarah, seminar, atau kegiatan edukasi publik.",
    reqs: ["Proposal kegiatan", "Surat pengantar instansi"],
    keywords: "peminjaman aula ruang pameran gedung acara seminar pameran"
  },
  {
    id: "validasi",
    title: "Validasi & Autentikasi Arsip",
    cat: "legalitas",
    days: 1,
    icon: "i-shield",
    desc: "Verifikasi keaslian salinan arsip dan penerbitan dokumen bertanda tangan elektronik (TTE) untuk keperluan hukum.",
    reqs: ["Salinan arsip yang divalidasi", "KTP pemohon"],
    keywords: "validasi autentikasi legalisir keaslian tte tanda tangan elektronik hukum"
  }
];

const ARCHIVES = [
  { code: "LADS/FT/1932/114", title: "Foto Pelabuhan Makassar", year: "1932", type: "Foto", status: "digital", cat: "akses-publik" },
  { code: "LADS/MS/1824/017", title: "Lontara Bilang Kerajaan Gowa", year: "1824", type: "Manuskrip", status: "ruang-baca", cat: "akademik" },
  { code: "LADS/PT/1909/006", title: "Peta Celebes Selatan", year: "1909", type: "Peta", status: "digital", cat: "akses-publik" },
  { code: "LADS/SK/1950/233", title: "Surat Kabar Pedoman Rakjat", year: "1950", type: "Surat kabar", status: "digital", cat: "akademik" },
  { code: "LADS/FT/1945/052", title: "Foto Proklamasi di Makassar", year: "1945", type: "Foto", status: "digital", cat: "akses-publik" },
  { code: "LADS/DK/1946/008", title: "Dokumen Konferensi Malino", year: "1946", type: "Dokumen", status: "restorasi", cat: "konservasi" },
  { code: "LADS/FT/1938/091", title: "Foto Benteng Fort Rotterdam", year: "1938", type: "Foto", status: "digital", cat: "akses-publik" },
  { code: "LADS/DK/1961/140", title: "Arsip Statistik Penduduk Sulawesi", year: "1961", type: "Dokumen", status: "ruang-baca", cat: "akademik" },
  { code: "LADS/PT/1917/011", title: "Peta Kota Makassar", year: "1917", type: "Peta", status: "restorasi", cat: "konservasi" },
  { code: "LADS/SK/1949/087", title: "Surat Kabar Harian Marhaen", year: "1949", type: "Surat kabar", status: "ruang-baca", cat: "akademik" }
];

/* Galeri arsip: gambar historis asli dari Wikimedia Commons (domain publik / CC BY 4.0, sumber dicantumkan)
   + 2 foto Unsplash untuk koleksi yang sedang dirawat. Kode LADS adalah kode simulasi. */
const WM = "https://upload.wikimedia.org/wikipedia/commons/";
const WT = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";
const GALLERY = [
  { code: "LADS/FT/1925/031", title: "Pelabuhan Makassar", year: "± 1925", type: "Foto", status: "digital", w: 2973, h: 2414,
    src: WT + "c/c4/Haven_te_Makassar%2C_KITLV_8586.tiff/lossy-page1-960px-Haven_te_Makassar%2C_KITLV_8586.tiff.jpg",
    credit: "KITLV 8586 via Wikimedia Commons", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Haven_te_Makassar,_KITLV_8586.tiff" },
  { code: "LADS/MS/1842/050", title: "Naskah Lontara Bugis", year: "Sebelum 1842", type: "Manuskrip", status: "ruang-baca", w: 640, h: 426,
    src: WM + "0/0e/Lontara_manuscript%2C_LOC_0050.jpg",
    credit: "Library of Congress via Wikimedia Commons", license: "Domain publik", url: "https://commons.wikimedia.org/wiki/File:Lontara_manuscript,_LOC_0050.jpg" },
  { code: "LADS/SK/1917/008", title: "Surat Kabar Pewarta Deli, 8 Agustus 1917", year: "1917", type: "Surat kabar", status: "digital", w: 1357, h: 926,
    src: WT + "b/b1/Pewarta_Deli_front_page_8_August_1917.jpg/960px-Pewarta_Deli_front_page_8_August_1917.jpg",
    credit: "Wikimedia Commons", license: "Domain publik", url: "https://commons.wikimedia.org/wiki/File:Pewarta_Deli_front_page_8_August_1917.jpg" },
  { code: "LADS/FT/1930/164", title: "Benteng Fort Rotterdam", year: "± 1930", type: "Foto", status: "digital", w: 4690, h: 3444,
    src: WT + "6/61/Fort_Rotterdam_te_Makassar%2C_KITLV_164462.tiff/lossy-page1-960px-Fort_Rotterdam_te_Makassar%2C_KITLV_164462.tiff.jpg",
    credit: "KITLV 164462 via Wikimedia Commons", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Fort_Rotterdam_te_Makassar,_KITLV_164462.tiff" },
  { code: "LADS/PT/1820/002", title: "Peta Bugis Kepulauan Nusantara", year: "± 1820", type: "Peta", status: "restorasi", w: 5679, h: 4025,
    src: WT + "c/cc/Buginese_chart_of_the_East_Indian_Archipelago_-_ca._1820_-_UB_Utrecht_%28cropped%29.jpg/960px-Buginese_chart_of_the_East_Indian_Archipelago_-_ca._1820_-_UB_Utrecht_%28cropped%29.jpg",
    credit: "UB Utrecht via Wikimedia Commons", license: "Domain publik", url: "https://commons.wikimedia.org/wiki/File:Buginese_chart_of_the_East_Indian_Archipelago_-_ca._1820_-_UB_Utrecht_(cropped).jpg" },
  { code: "LADS/FT/1935/087", title: "Kartu Pos Pelabuhan Makassar", year: "± 1935", type: "Foto", status: "digital", w: 1622, h: 1058,
    src: WT + "8/8a/KITLV_A564_-_Haven_te_Makassar%2C_KITLV_87386.tiff/lossy-page1-960px-KITLV_A564_-_Haven_te_Makassar%2C_KITLV_87386.tiff.jpg",
    credit: "KITLV 87386 via Wikimedia Commons", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:KITLV_A564_-_Haven_te_Makassar,_KITLV_87386.tiff" },
  { code: "LADS/DK/1946/008", title: "Dokumen Konferensi Malino", year: "1946", type: "Dokumen", status: "restorasi", w: 900, h: 1100,
    src: "", unsplash: "restorasi", credit: "Foto ilustrasi: Unsplash", license: "Lisensi Unsplash", url: "https://unsplash.com/license" },
  { code: "LADS/FT/1950/012", title: "Album Foto Keluarga Pedagang Makassar", year: "± 1950", type: "Foto", status: "ruang-baca", w: 900, h: 700,
    src: "", unsplash: "salinan", credit: "Foto ilustrasi: Unsplash", license: "Lisensi Unsplash", url: "https://unsplash.com/license" }
];

const ARCHIVE_STATUS = {
  "digital": "Tersedia digital",
  "ruang-baca": "Akses ruang baca",
  "restorasi": "Dalam restorasi"
};

const STEPS = [
  { title: "Diajukan", desc: "Berkas permohonan diterima sistem.", icon: "i-inbox" },
  { title: "Diverifikasi", desc: "Kelengkapan syarat diperiksa arsiparis.", icon: "i-clipboard" },
  { title: "Ditandatangani / Alih Media", desc: "Proses digitalisasi & Tanda Tangan Elektronik (TTE).", icon: "i-pen" },
  { title: "Selesai", desc: "Dokumen digital siap diunduh / jadwal terkonfirmasi.", icon: "i-check-circle" }
];

/* done = jumlah tahap yang sudah selesai (0–4). dates = waktu tiap tahap selesai. */
const TRACKINGS = {
  "LADS-2026-0891": {
    service: "riset",
    name: "Nurul Fadhilah",
    org: "Universitas Hasanuddin",
    submitted: "9 Des 2026",
    done: 2,
    dates: ["9 Des 2026, 10.12", "10 Des 2026, 14.40"]
  },
  "LADS-2026-0456": {
    service: "salinan",
    name: "Rahmat Hidayat",
    org: "Harian Fajar",
    submitted: "2 Des 2026",
    done: 4,
    dates: ["2 Des 2026, 08.30", "2 Des 2026, 13.05", "3 Des 2026, 11.20", "4 Des 2026, 09.15"]
  },
  "LADS-2026-1024": {
    service: "aula",
    name: "Andi Sitti Aisyah",
    org: "Komunitas Sejarah Makassar",
    submitted: "12 Des 2026",
    done: 1,
    dates: ["12 Des 2026, 16.48"]
  }
};

const DOWNLOADS = [
  { title: "Template Surat Permohonan Riset", desc: "Format resmi untuk Izin Penelitian & Riset Arsip.", file: "assets/docs/template-surat-permohonan-riset.docx", ext: "DOCX", size: "1,2 KB" },
  { title: "Formulir Hak Cipta Arsip", desc: "Pernyataan penggunaan & publikasi ulang arsip.", file: "assets/docs/formulir-hak-cipta-arsip.pdf", ext: "PDF", size: "1,4 KB" },
  { title: "SOP Peminjaman Ruang Pameran", desc: "Alur, ketentuan, dan jadwal peminjaman aula.", file: "assets/docs/sop-peminjaman-ruang-pameran.pdf", ext: "PDF", size: "1,4 KB" },
  { title: "Formulir Permohonan Salinan Arsip", desc: "Isi kode arsip dan format salinan yang diminta.", file: "assets/docs/formulir-permohonan-salinan-arsip.docx", ext: "DOCX", size: "1,1 KB" },
  { title: "Panduan Pengajuan Layanan Online", desc: "Langkah mengajukan dan melacak permohonan.", file: "assets/docs/panduan-pengajuan-layanan-online.pdf", ext: "PDF", size: "1,4 KB" }
];

const FAQS = [
  {
    q: "Apa saja syarat umum untuk mengajukan layanan?",
    a: "Siapkan identitas (KTP atau KTM) dan surat pengantar dari instansi, kampus, atau redaksi. Syarat khusus tiap layanan tercantum di kartu katalog dan di template pada Pusat Unduhan."
  },
  {
    q: "Apakah ada biaya layanan?",
    a: "Konsultasi, validasi, dan izin riset tidak dipungut biaya. Salinan arsip resolusi tinggi dan peminjaman aula dikenai tarif PNBP. Rincian biaya dikirim setelah berkas Anda diverifikasi, sebelum proses dilanjutkan."
  },
  {
    q: "Apakah dokumen bertanda tangan elektronik (TTE) sah?",
    a: "Ya. Dokumen diterbitkan dengan TTE tersertifikasi yang memiliki kekuatan hukum setara tanda tangan basah sesuai UU Informasi dan Transaksi Elektronik. Keasliannya dapat dicek dengan memindai kode QR pada dokumen."
  },
  {
    q: "Berapa lama permohonan diproses?",
    a: "Antara 1 sampai 5 hari kerja, tergantung jenis layanan. Estimasi untuk setiap layanan tertera di kartu katalog, dan setiap perubahan tahap bisa Anda pantau lewat fitur Lacak Status."
  },
  {
    q: "Bagaimana cara melacak permohonan saya?",
    a: "Setelah formulir terkirim, Anda menerima nomor resi berformat LADS-2026-XXXX. Masukkan nomor itu di bagian Lacak Status untuk melihat tahap proses secara langsung."
  },
  {
    q: "Bisakah saya melihat naskah aslinya?",
    a: "Arsip yang sudah dialihmediakan hanya diakses dalam bentuk digital agar naskah asli tidak rusak. Akses fisik diberikan untuk kebutuhan riset tertentu melalui Izin Penelitian, dengan pendampingan arsiparis."
  }
];
