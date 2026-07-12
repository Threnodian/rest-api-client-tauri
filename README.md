# REST API Client — Early Bird (TypeScript + Tauri)

Aplikasi desktop REST API Client sederhana ("Postman-lite") yang dibangun dengan
TypeScript, React, dan Tauri, sebagai tugas Early Bird mata kuliah
Pemrograman Berorientasi Objek.

Aplikasi ini membantu developer menyusun HTTP request, mengirimkannya, dan
melihat response dengan rapi — lengkap dengan Collection, Environment
Variable, dan History, tanpa perlu menulis `curl` panjang setiap kali menguji
sebuah endpoint.

> Penjelasan lebih dalam tentang arsitektur, alasan setiap keputusan desain,
> serta panduan menjalankan langkah-demi-langkah ada di file terpisah
> `PENJELASAN-DAN-CARA-MENJALANKAN.md` yang menyertai proyek ini.

## Fitur

### MVP (wajib)

- [x] Composer request: method `GET/POST/PUT/DELETE/PATCH`, URL, header (key-value, bisa dinonaktifkan), body raw text/JSON
- [x] Kirim request lewat `fetch`, dengan timeout 10 detik (`AbortController`)
- [x] Tampilan response: status code berwarna (hijau 2xx, kuning 3xx, oranye 4xx, merah 5xx), waktu response, ukuran body, body (JSON di-pretty-print otomatis / teks biasa kalau bukan JSON), header response
- [x] Collection: buat, rename, hapus, simpan request ke dalamnya, buka lagi dari sidebar
- [x] Import & export collection ke file JSON (skema sendiri) lewat dialog native OS
- [x] Environment Variable: banyak environment, variabel `{{key}}` bisa dipakai di URL/header/body, substitusi otomatis saat request dikirim
- [x] History: otomatis tersimpan, maksimal 50 entri terakhir, bisa dibuka lagi
- [x] Semua data (collection, request, environment, history) persisten di file JSON pada folder AppData — tetap ada setelah aplikasi ditutup dan dibuka lagi

### Stretch goals (belum diimplementasikan)

- [ ] Authentication helper (Basic Auth / Bearer Token / API Key terpisah dari header manual)
- [ ] Syntax highlighting body response
- [ ] Response diff antar dua request
- [ ] Pre-request script

Lihat bagian "Kemungkinan Pengembangan Lanjutan" di `PENJELASAN-DAN-CARA-MENJALANKAN.md`
untuk saran kalau ingin mengerjakan salah satu stretch goal di atas.

## Teknologi yang Dipakai

| Bagian | Teknologi |
|---|---|
| Bahasa | TypeScript (strict mode) |
| UI | React 19 + Vite |
| Desktop shell | Tauri v2 |
| HTTP client | `fetch` bawaan browser/webview |
| Persistensi | File JSON lewat `@tauri-apps/plugin-fs`, disimpan di folder AppData OS |
| Dialog native | `@tauri-apps/plugin-dialog` (untuk import/export) |
| Validasi data import | `zod` |

Tidak ada database eksternal (SQLite dsb) yang dipakai — sesuai saran tutorial,
untuk skala data MVP ini, file JSON di folder AppData sudah cukup dan lebih
sederhana untuk dijelaskan.

## Instalasi

### Prasyarat

1. **Node.js** versi 20 atau lebih baru — cek dengan `node --version`
2. **Rust toolchain** (`rustc` + `cargo`) — cek dengan `rustc --version`. Kalau
   belum ada, install dari <https://rustup.rs>
3. **Dependensi sistem Tauri** sesuai OS kamu — ikuti
   <https://v2.tauri.app/start/prerequisites/> (Windows perlu Microsoft C++
   Build Tools & WebView2; Linux perlu `libwebkit2gtk-4.1-dev` dkk; macOS
   perlu Xcode Command Line Tools)

### Langkah instalasi

```bash
# 1. Masuk ke folder proyek
cd rest-api-client-tauri

# 2. Install dependency Node.js
npm install
```

## Menjalankan Aplikasi

```bash
npm run tauri dev
```

Perintah ini akan menjalankan Vite dev server DAN membuka window aplikasi
Tauri sekaligus. Build pertama kali akan memakan waktu beberapa menit karena
Rust meng-compile seluruh dependency — build berikutnya jauh lebih cepat.

Untuk build versi rilis (installer/executable):

```bash
npm run tauri build
```

## Struktur Folder

```text
src/
  components/     komponen UI kecil (RequestEditor, ResponseViewer, dst)
  pages/          halaman utama (RestClientPage — merangkai semua komponen & service)
  models/         bentuk data (ApiRequest, ApiResponse, Collection, Environment, HistoryEntry)
  services/       logika utama aplikasi (RequestService, CollectionService, dst)
  repositories/   baca/tulis data persisten (JsonFileRepository dan turunannya)
  utils/          fungsi bantu (resolveVariables, tryPrettyPrintJson, dst)
  errors/         custom error (ValidationError, NetworkError, StorageError)
src-tauri/
  src/            kode Rust minimal (hanya mendaftarkan plugin fs & dialog)
  capabilities/   konfigurasi izin Tauri (fs & dialog)
  tauri.conf.json konfigurasi utama aplikasi Tauri
```

## Di Mana Data Disimpan?

Collection, request, environment, dan history disimpan sebagai file JSON di
folder `data/` di dalam AppData milik OS:

- **Linux**: `~/.local/share/com.earlybird.restclient/data/`
- **macOS**: `~/Library/Application Support/com.earlybird.restclient/data/`
- **Windows**: `%APPDATA%\com.earlybird.restclient\data\`

Silakan buka file-file itu langsung untuk memverifikasi data benar-benar
tersimpan (bukan cuma di memory/state React).

## Checklist Manual Testing

| ID | Fitur | Langkah | Hasil yang diharapkan | Status |
|----|-------|---------|------------------------|--------|
| TC-01 | Kirim GET | Isi URL `https://jsonplaceholder.typicode.com/posts/1`, klik Send | Response 200 tampil, body JSON rapi | ⬜ |
| TC-02 | Kirim POST + body | Method POST, isi body JSON, kirim ke `https://jsonplaceholder.typicode.com/posts` | Response 201 tampil | ⬜ |
| TC-03 | Response non-JSON | GET ke endpoint yang balas HTML/teks | Body tampil sebagai teks biasa, tidak error | ⬜ |
| TC-04 | URL kosong | Kosongkan URL, klik Send | Muncul pesan error "URL tidak boleh kosong", app tidak crash | ⬜ |
| TC-05 | URL salah / tidak bisa dihubungi | Isi URL domain acak yang tidak ada | Pesan error jaringan yang jelas, bukan crash | ⬜ |
| TC-06 | Timeout | Isi URL endpoint yang sengaja lambat (>10 detik) | Pesan "Request timeout" muncul | ⬜ |
| TC-07 | Simpan request ke Collection | Susun request, pilih collection, klik "Simpan ke Collection" | Request muncul di sidebar dalam collection tsb | ⬜ |
| TC-08 | Data bertahan setelah restart | Simpan collection & environment, tutup aplikasi, buka lagi | Data yang tadi disimpan masih ada | ⬜ |
| TC-09 | Environment variable tersubstitusi | Buat environment dgn `base_url`, pakai `{{base_url}}/todos/1` di URL | Request terkirim ke URL yang sudah tersubstitusi | ⬜ |
| TC-10 | Variabel belum terdefinisi | Pakai `{{tidak_ada}}` di URL tanpa mendefinisikannya | Muncul pesan error jelas sebelum request dikirim | ⬜ |
| TC-11 | History maksimal 50 | Kirim >50 request berbeda | Jumlah entri history tidak lebih dari 50 | ⬜ |
| TC-12 | Export collection | Klik tombol export, pilih lokasi file | File JSON berhasil dibuat berisi collections/requests/environments | ⬜ |
| TC-13 | Import collection | Import file hasil export tadi (di instalasi lain/setelah clear data) | Collection, request, environment kembali seperti semula | ⬜ |
| TC-14 | Import file rusak | Import file JSON yang bukan format aplikasi ini | Muncul pesan error validasi, bukan crash | ⬜ |
| TC-15 | Rename & delete | Rename lalu hapus sebuah collection/request | Perubahan langsung terlihat & tersimpan | ⬜ |

## Known Issues / Keterbatasan

- Body request hanya mendukung raw text/JSON — form-data belum diimplementasikan (stretch goal).
- Belum ada helper Authentication khusus (Basic Auth/Bearer/API Key) — untuk sekarang, isi manual lewat header `Authorization`.
- Belum ada syntax highlighting pada body response (ditampilkan sebagai teks pre-formatted biasa).
- Timeout request di-hardcode 10 detik (`REQUEST_TIMEOUT_MS` di `RequestService.ts`), belum bisa diatur dari UI.
- Satu request hanya bisa berada di satu collection dalam satu waktu; memindahkan ke collection lain saat ini dilakukan dengan hapus lalu simpan ulang.
