# Kalkulator Konversi Bilangan

[![CI](https://github.com/thohafirdaus/konversi-bilangan/actions/workflows/ci.yml/badge.svg)](https://github.com/thohafirdaus/konversi-bilangan/actions/workflows/ci.yml)

**Kalkulator Konversi Bilangan** adalah aplikasi web untuk mengonversi angka antar basis bilangan: desimal, biner, oktal, dan heksadesimal. Aplikasi ini presisi untuk angka besar, bisa dipasang sebagai PWA, dan tetap berfungsi offline setelah kunjungan pertama.

## Fitur Utama

1. **Konversi Multibasis:** Mendukung Biner (2), Oktal (8), Desimal (10), dan Heksadesimal (16) dengan presisi `BigInt` tanpa kehilangan angka di atas `2^53` (batas aman UI: 10.000 digit).
2. **Input Mengikuti Basis:** Hanya digit yang valid untuk basis aktif yang diterima, dan mengganti basis akan mengonversi nilai yang sudah diketik.
3. **Output Interaktif:** Setiap hasil bisa disalin atau dijadikan input baru dengan satu klik.
4. **Two's Complement:** Mode bilangan bertanda 8/16/32/64-bit, termasuk pemotongan pola bit dan validasi rentang desimal.
5. **Pemisah Digit:** Biner/hex dikelompokkan per 4 digit, oktal per 3, desimal per 3. Penyalinan tetap memakai nilai mentah.
6. **Langkah Konversi:** Ekspansi posisional dan pembagian berulang ditampilkan agar prosesnya mudah dipelajari.
7. **Riwayat & Favorit:** Tersimpan otomatis di `localStorage`, bisa dimuat ulang, dibintangi, atau dihapus.
8. **Bagikan Tautan:** Seluruh state konversi disimpan di URL sehingga bisa dibagikan.
9. **Tema Terang/Gelap:** Mengikuti preferensi sistem dan bisa diubah manual.
10. **PWA & Offline:** Dapat dipasang ke layar utama dan memakai service worker untuk memuat aplikasi tanpa jaringan.

## Parameter URL

Contoh: `/?v=FB&b=16&w=8&tc=1&g=1`

| Parameter | Arti |
|---|---|
| `v` | Nilai input (tanpa pemisah digit) |
| `b` | Basis input: `2`, `8`, `10`, atau `16` |
| `w` | Lebar bit two's complement: `8`, `16`, `32`, atau `64` |
| `tc` | `1` mengaktifkan two's complement |
| `g` | `1` menampilkan pemisah digit, `0` tanpa pemisah |

# Lisensi

Aplikasi ini bersifat **open-source** dan tersedia di bawah Lisensi MIT.

## Anda diizinkan untuk:
- Menggunakan aplikasi ini untuk tujuan pribadi atau komersial.
- Memodifikasi kode sumber.
- Mendistribusikan ulang aplikasi ini.

**Namun, ada satu syarat penting:**
**Anda WAJIB mempertahankan atribusi (kredit) kepada pembuat aslinya (thohafirdaus) di dalam setiap salinan atau modifikasi aplikasi.**

Ini berarti Anda boleh mengambil, menggunakan, dan mengembangkan aplikasi ini lebih lanjut, tetapi jangan hapus atau ubah bagian yang menyebutkan Thoha Firdaus sebagai pengembang asli.

# Menjalankan Secara Lokal

**Prasyarat:** Node.js 20+

```bash
npm install
npm run dev
```

Tidak ada API key atau layanan eksternal yang dibutuhkan.

## Scripts

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan dev server Vite |
| `npm run typecheck` | Cek TypeScript tanpa menghasilkan output |
| `npm test` | Jalankan seluruh test sekali |
| `npm run test:watch` | Jalankan test dalam mode watch |
| `npm run test:coverage` | Jalankan test + laporan coverage |
| `npm run build` | Typecheck, build produksi ke `dist/`, dan generate service worker |
| `npm run preview` | Pratinjau hasil build (termasuk PWA) |
| `npm run icons` | Regenerasi ikon PWA dari script |

## Pengujian

Test memakai **Vitest**, **Testing Library**, dan **fast-check** untuk property-based testing.

- 41 test di 4 file: logika konversi, two's complement, langkah konversi, sanitasi, pengelompokan digit, storage, share URL, dan smoke test UI.
- Property test memverifikasi round-trip konversi pada bilangan acak besar, round-trip two's complement untuk setiap lebar bit, serta bahwa pemisah digit tidak mengubah nilai.
- Coverage utilitas inti berada di atas 90% (`utils/conversion.ts` ~99%).

```bash
npm test
npm run test:coverage
```

## PWA & Offline

Service worker dibuat otomatis oleh `vite-plugin-pwa` (mode `generateSW`) saat build.

```bash
npm run build
npm run preview
```

Buka hasil preview, lalu:
- Service worker aktif dan meng-cache seluruh aset inti (HTML, JS, CSS, ikon, manifest).
- Halaman tetap bisa dimuat dan dipakai setelah server dimatikan atau jaringan terputus.
- Versi baru otomatis diterapkan pada kunjungan berikutnya (`registerType: 'autoUpdate'`).
- Ikon 192/512 dan maskable dibuat oleh `scripts/generate-icons.mjs` tanpa dependensi biner tambahan.

## CI

`.github/workflows/ci.yml` menjalankan typecheck, test, dan build pada setiap push ke `main` serta setiap pull request.

## Deploy

Build menghasilkan situs statis di `dist/`, jadi bisa di-host di mana saja.

### Vercel
Import repo; `vercel.json` sudah menyetel framework, build command, output, dan cache header.

### Netlify
Hubungkan repo; `netlify.toml` sudah menyetel build, publish directory, dan cache header.

### Cloudflare Pages
- Build command: `npm run build`
- Output directory: `dist`
- Node.js 20+

### GitHub Pages
1. Buka **Settings → Pages** dan pilih **Source: GitHub Actions**.
2. Jalankan workflow **Deploy to GitHub Pages** secara manual dari tab Actions.
3. Workflow membaca `base_path` dari Pages dan meneruskannya sebagai `VITE_BASE`, sehingga aset, manifest, dan service worker tetap berada di subpath yang benar.

Workflow deploy sengaja manual agar push biasa tidak gagal ketika Pages belum diaktifkan.

Aplikasi ini dibuat dengan bantuan Google AI Studio.
