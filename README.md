<p align="center">
  <img src="assets/images/logo-no-text.png" alt="Cleanesia" width="80"/>
</p>

<h1 align="center">Cleanesia</h1>

<p align="center">
  <b>Aplikasi Pemetaan Sebaran Sampah Laut Berbasis Kecerdasan Buatan dan Partisipasi Warga Pesisir</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Android%20%7C%20iOS-00897F" alt="Platform"/>
  <img src="https://img.shields.io/badge/Flutter-Dart-00B4A7" alt="Flutter"/>
  <img src="https://img.shields.io/badge/Dasbor-Next.js%20%7C%20Vercel-0F8A7E" alt="Dasbor Web"/>
  <img src="https://img.shields.io/badge/AI-On--Device%20TFLite-04554F" alt="AI"/>
  <img src="https://img.shields.io/badge/GEMASTIK-XIX%202026-0C2C2A" alt="GEMASTIK"/>
</p>

---

## Ringkasan

Cleanesia menjadikan warga pesisir sebagai jaringan pelapor terdistribusi untuk memetakan sebaran sampah laut di Indonesia. Warga cukup memotret sampah di pantai, model kecerdasan buatan yang berjalan langsung di ponsel menandai setiap sampah pada foto beserta jenisnya dan menyarankan tingkat keparahan, tanpa memerlukan koneksi internet. Setiap laporan digabungkan menjadi peta kepadatan per area yang membantu komunitas kebersihan pantai dan pemerintah menentukan lokasi prioritas pembersihan.

Data yang terkumpul dapat dipantau melalui **dasbor web** (peta keparahan, tabel laporan, statistik) yang dilengkapi alat moderasi untuk admin, sehingga pengelola dapat menyaring laporan yang tidak layak tanpa merusak peta.

> Cleanesia berkontribusi pada Tujuan Pembangunan Berkelanjutan (SDG) nomor 14, Ekosistem Lautan, dengan mengurangi hambatan ketersediaan data lapangan dalam pemantauan sampah laut.

---

## Tangkapan Layar


| Layar Beranda | laporan (Deteksi AI) | Peta Sebaran |
|:---:|:---:|:---:|
| ![Beranda](docs/images/beranda.png) | ![Laporan](docs/images/draft-laporan.png) | ![Peta](docs/images/peta-sebaran.png) |

---

## Fitur Utama

- **Deteksi objek sampah di ponsel (offline mode).** Model YOLO26n (TensorFlow Lite) menandai setiap sampah dengan kotak dan mengenali lima jenisnya langsung di perangkat tanpa koneksi internet. Foto baru dikirim ke Firebase Storage setelah laporan dibuat, saat ada koneksi.
- **Saran tingkat keparahan otomatis.** AI memilihkan satu dari lima tingkat keparahan berdasarkan persentase foto yang tertutup sampah. Pelapor tetap dapat mengubahnya (*human-in-the-loop*), dan sumber keparahan (AI atau manual) ikut tercatat.
- **Peta sel keparahan.** Laporan digabung menjadi peta yang menandai keparahan terkini per area, dengan warna yang memudar seiring umur laporan dan penanda abu-abu untuk area yang belum terpantau.
- **Mode offline.** Laporan yang dibuat tanpa sinyal disimpan di antrean lokal dan tersinkron otomatis begitu perangkat kembali daring.
- **Riwayat & status sinkronisasi.** Pengguna dapat memantau laporannya sendiri beserta status "Terkirim" atau "Menunggu sinkron".
- **Lintas platform.** Satu basis kode berjalan di Android dan iOS.
- **Dasbor web pemantauan.** Peta keparahan per sel, tabel dan detail laporan dengan filter, serta statistik (tren, komposisi jenis sampah, distribusi keparahan, area dengan laporan terbanyak). Pemantau masuk dengan Google atau email.
- **Moderasi laporan oleh admin.** Admin dapat menyembunyikan dan memulihkan laporan (misalnya data uji coba, spam, atau lokasi tidak valid). Peta langsung terkoreksi ke laporan terlihat berikutnya, dan laporan yang disembunyikan tetap tampak bagi admin dengan penanda.
- **Pengelolaan peran dan jejak audit.** Admin mengatur peran pengguna dasbor, dan setiap aksi admin tercatat dalam jejak audit yang hanya dapat ditulis server.

---

## Cara Kerja

Arsitektur Cleanesia memisahkan dua lapisan kerja: deteksi yang berjalan di ponsel dan agregasi data yang berjalan di server.

<p align="center">
  <img src="docs/images/arsitektur-cleanesia.png" alt="Arsitektur Cleanesia" width="820"/>
</p>

1. **Ponsel (offline mode):** foto diambil, model TFLite mendeteksi sampah dan menyarankan keparahan, pengguna mengoreksi bila perlu, lalu laporan masuk ke antrean lokal.
2. **Sinkronisasi:** saat daring, laporan terkirim otomatis ke Firebase dan fotonya diunggah ke Cloud Storage (`reports/{id}.jpg`).
3. **Server:** Cloud Firestore menyimpan laporan; Cloud Functions memperbarui data per sel dengan keparahan laporan terbaru; aplikasi membaca data sel yang ringan untuk menampilkan peta.
4. **Dasbor web:** membaca koleksi yang sama langsung dari Firestore. Semua perubahan oleh admin (menyembunyikan laporan, mengubah peran) hanya lewat Cloud Functions *callable* yang memverifikasi peran admin di server; *Security Rules* melarang penulisan langsung ke laporan dan sel.

---

## Model Kecerdasan Buatan

Model deteksi objek **YOLO26n** (Ultralytics) dilatih di Google Colab pada gabungan dataset publik **BePLi v2** (sampah plastik di pantai) dan **TACO**, dengan resolusi masukan 960 piksel, lalu diekspor ke **TensorFlow Lite** (FP32).

- **Kelas:** Plastik, Styrofoam, Logam, Kaca, Jaring (*ghost gear*)
- **Keluaran:** kotak pembatas (*bounding box*) per sampah beserta jenis dan skor keyakinannya; penyaringan (NMS) dilakukan di aplikasi
- **Ukuran model:** 9,6 MB
- **Data:** 5.222 foto (train 3.284, val 969, test 969)

### Hasil Pengujian (data test)

| Kelas | mAP50 |
|---|:---:|
| Plastik | 0,460 |
| Styrofoam | 0,248 |
| Logam | 0,261 |
| Kaca | 0,227 |
| Jaring | 0,207 |
| **Semua kelas** | **0,281** |

Presisi 0,371, recall 0,331, mAP50-95 0,173.

### Kecepatan (POCO F1, Snapdragon 845)

| Tahap | Waktu |
|---|:---:|
| Pra-pemrosesan | ~340 ms |
| Total per foto (termasuk pra-pemrosesan) | ~1,1–1,8 detik |

### Saran Tingkat Keparahan

Persentase tutupan dihitung dari luas gabungan kotak deteksi dibagi luas foto. Lima tingkat mengacu pada pembagian *Clean Coast Index* (Alkalay dkk., 2007), dengan batas yang dikalibrasi terhadap penilaian manual:

| Tutupan | Tingkat |
|---|---|
| < 5% | Sangat Rendah |
| 5–8% | Rendah |
| 8–15% | Sedang |
| 15–18% | Tinggi |
| ≥ 18% | Sangat Tinggi |

> Kelas Logam dan Kaca masih memiliki sedikit contoh, dan objek kecil (serpihan) masih sulit dideteksi. Batas keparahan dikalibrasi dari sampel kecil sehingga perlu diuji ulang dengan foto lapangan. Mekanisme koreksi manual oleh pelapor berperan sebagai penyaring kualitas sekaligus sumber data pelatihan tambahan.

---

## Logika Peta Sel

- Koordinat tiap laporan dikuantisasi ke **sel grid** 0,001° (~111 m).
- Warna sel = **keparahan laporan terbaru** pada sel itu (bukan rata-rata, bukan jumlah laporan).
- Kesegaran warna **memudar** seiring bertambahnya umur laporan.
- Sel yang melewati ambang basi (21 hari) ditandai **abu-abu (belum terpantau)**.
- Laporan yang **disembunyikan admin** tidak dihitung: sel turun ke laporan terlihat terbaru berikutnya, atau kembali "belum terpantau" bila tidak ada lagi.

Pendekatan ini menghindari bias yang muncul apabila kepadatan dihitung dari banyaknya laporan warga pada suatu area.

---

## Teknologi

**Aplikasi (Frontend)**
- Flutter, Dart
- Riverpod (manajemen state)
- `tflite_flutter` + `image` (inferensi & pra-pemrosesan on-device)
- `flutter_map` + `latlong2` (peta, tile OpenStreetMap)
- `geolocator`, `image_picker`, `path_provider`

**Dashboard Web** (`dashboard/`)
- Next.js (App Router), React, TypeScript, Tailwind CSS v4
- Firebase Web SDK (Authentication Google dan email, Cloud Firestore)
- `react-leaflet` (peta sel), Recharts (grafik), Vitest (tes)
- Deploy di Vercel

**Backend & Infrastruktur**
- Firebase: Cloud Firestore, Authentication (anonim untuk aplikasi; Google dan email untuk dasbor), Cloud Functions
- Peran admin disimpan sebagai *custom claim* Firebase Auth; perubahan data admin lewat Cloud Functions *callable*
- Sinkronisasi luring melalui *offline persistence* Firestore

**Machine Learning**
- Python, Ultralytics, Google Colab (GPU T4)
- YOLO26n (deteksi objek) → TensorFlow Lite (FP32)
- Dataset: BePLi v2, TACO

---

## Memulai

### Prasyarat

- Flutter SDK (Android + iOS)
- Android Studio / Xcode (sesuai target)
- Akun Firebase (Firestore, Authentication, Cloud Functions)
- Node.js 24 (Cloud Functions) dan [Firebase CLI](https://firebase.google.com/docs/cli)
- Node.js dan [pnpm](https://pnpm.io) (dasbor web)

### Menjalankan secara lokal

```bash
# 1. Klon repositori
git clone https://github.com/dimaswirabakti/cleanesia.git
cd cleanesia

# 2. Pasang dependency
flutter pub get

# 3. Konfigurasikan Firebase (menghasilkan firebase_options.dart & berkas konfigurasi platform)
dart pub global activate flutterfire_cli
flutterfire configure

# 4. (iOS) pasang pod
cd ios && pod install && cd ..

# 5. Jalankan
flutter run
```

Di Firebase Console, aktifkan **Cloud Firestore** dan **Authentication** dengan penyedia **Anonymous** (aplikasi mobile), serta **Google** dan **Email/Password** (dasbor web). Aplikasi mobile masuk anonim saat dibuka karena *Security Rules* mensyaratkan pengguna terautentikasi.

Deploy aturan, indeks, dan Cloud Functions (agregasi peta serta fungsi admin):

```bash
firebase login
firebase deploy --only firestore        # firestore.rules dan firestore.indexes.json
firebase deploy --only storage          # storage.rules (aktifkan Storage di Firebase Console lebih dulu)
cd functions && npm install && cd ..
firebase deploy --only functions
```

> Catatan: model deteksi objek (`assets/model/model_deteksi_fp32.tflite`, YOLO26n) sudah tertanam di aplikasi, sehingga deteksi sampah berjalan tanpa konfigurasi tambahan.

### Menjalankan dasbor web

```bash
cd dashboard
pnpm install
cp .env.local.example .env.local   # isi 6 variabel NEXT_PUBLIC_FIREBASE_* dari Firebase Console
pnpm dev                           # http://localhost:3000
```

Panduan lengkap (peran, struktur, deploy ke Vercel) ada di [`dashboard/README.md`](dashboard/README.md).

### Membuat Super Admin

Setiap akun dasbor berperan **Pemantau** secara bawaan. **Super Admin** (otoritas tertinggi, hanya satu) dibuat sekali lewat skrip yang memakai Admin SDK, setelah akun itu masuk ke dasbor satu kali:

```bash
gcloud auth application-default login
cd functions
node scripts/bootstrap-admin.js email-anda@contoh.com --super
```

Skrip menolak bila sudah ada Super Admin lain. Setelah dijalankan, keluar lalu masuk lagi di dasbor agar claim baru terbaca.

Admin biasa diangkat oleh Super Admin dari halaman **Pengguna** di dasbor. Super Admin tidak dapat dicabut atau diubah dari dasbor, dan admin biasa tidak dapat mengelola peran. Tanpa `--super`, skrip yang sama membuat admin biasa (berguna bila dasbor belum bisa dipakai). Jangan menyimpan kunci *service account* di repositori maupun di Vercel.

### Membangun APK Rilis

```bash
flutter build apk --release --split-per-abi
```

APK untuk perangkat Android 64-bit modern tersedia di:

```
build/app/outputs/flutter-apk/app-arm64-v8a-release.apk
```

Untuk memasang APK, aktifkan izin *Install from Unknown Sources* pada perangkat Android.

---

## Struktur Repositori

```
lib/                 aplikasi Flutter (fitur, model, deteksi objek TFLite, logika geo)
functions/           Cloud Functions: agregasiLaporan, setReportHidden, setUserRole
dashboard/           dasbor web Next.js (lihat dashboard/README.md)
shared/              geo-fixtures.json: fixture acuan untuk logika grid sel
test/                tes Flutter (paritas geo)
firestore.rules      Security Rules
storage.rules        Security Rules Cloud Storage (foto laporan)
firestore.indexes.json  indeks komposit
assets/ docs/        model, gambar, dan dokumentasi
```

Logika grid sel ada di tiga bahasa (`lib/core/geo.dart`, `functions/geo.js`, `dashboard/src/lib/geo.ts`) dan dijaga satu fixture agar hasilnya identik.

---

## Pengujian

```bash
flutter test test/geo_parity_test.dart     # paritas geo (Dart)
cd functions && npm test                   # paritas geo (JS) dan logika sel
cd dashboard && pnpm test:run              # paritas geo (TS) dan palet warna
```

---

## Rencana Pengembangan

- Kalibrasi ulang batas keparahan dengan foto lapangan di pantai.
- Pengayaan dataset lapangan, terutama kelas Styrofoam dan Jaring.

---

## Tim

Universitas Gadjah Mada

- Nyoman Dimas Wira Bakti
- Khayr Nouredine Yunus
- Rafa Irhamniyansyah Achmad

---

## Lisensi

Proyek ini dilisensikan di bawah **MIT License**, lihat berkas [LICENSE](LICENSE) untuk selengkapnya.

Copyright (c) 2026 Nyoman Dimas Wira Bakti, Khayr Nouredine Yunus, dan Rafa Irhamniyansyah Achmad (Tim Mencari Jati Diri, Universitas Gadjah Mada).

---

## Ucapan Terima Kasih & Kredit Data

- **TACO**: Trash Annotations in Context ([tacodataset.org](http://tacodataset.org))
- **BePLi Dataset v2**: Beach Plastic Litter dataset (CC BY-NC-SA 4.0)
- **Ultralytics YOLO**: [docs.ultralytics.com](https://docs.ultralytics.com)
- **Clean Coast Index**: Alkalay dkk., Marine Pollution Bulletin, 2007
- **OpenStreetMap**: kontributor peta ([openstreetmap.org](https://www.openstreetmap.org))
- Data pesisir Bantul dirujuk dari penelitian Mutaqin dkk. (Jurnal Ilmu Lingkungan, 2025)

<p align="center">
  <i>Dibuat untuk lingkungan laut Indonesia.</i>
</p>