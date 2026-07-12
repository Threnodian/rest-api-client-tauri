# Penjelasan & Cara Menjalankan — REST API Client (TypeScript + Tauri)

Dokumen ini menemani file `rest-api-client-tauri.zip`. Isinya dua hal yang
kamu minta: **cara kerja** aplikasinya (supaya kamu benar-benar paham, bukan
cuma punya kode yang jalan), dan **langkah-langkah** menjalankannya di
komputermu sendiri.

Cara pakai yang disarankan: extract zip-nya, buka folder proyek di VS Code,
lalu baca dokumen ini SAMBIL sesekali membuka file kode yang dirujuk. Semua
file kode juga sudah diberi komentar yang menjelaskan alasan di baliknya,
jadi dokumen ini lebih ke "peta"-nya, bukan pengulangan komentar tersebut.

---

## Daftar Isi

1. [Ringkasan Apa yang Dibangun](#1-ringkasan-apa-yang-dibangun)
2. [Prasyarat & Instalasi](#2-prasyarat--instalasi)
3. [Cara Menjalankan](#3-cara-menjalankan)
4. [Arsitektur: Peta Folder dan Tanggung Jawabnya](#4-arsitektur-peta-folder-dan-tanggung-jawabnya)
5. [Prinsip OOP: Di Mana Letaknya di Kode Ini](#5-prinsip-oop-di-mana-letaknya-di-kode-ini)
6. [Alur Data #1: Mengirim Request, Selangkah Demi Selangkah](#6-alur-data-1-mengirim-request-selangkah-demi-selangkah)
7. [Alur Data #2: Bagaimana Data Bisa "Nempel" Setelah Restart](#7-alur-data-2-bagaimana-data-bisa-nempel-setelah-restart)
8. [Keputusan Desain yang Sengaja Berbeda dari Tutorial](#8-keputusan-desain-yang-sengaja-berbeda-dari-tutorial)
9. [Class Diagram](#9-class-diagram)
10. [Troubleshooting](#10-troubleshooting)
11. [Kalau Ingin Mengerjakan Stretch Goal](#11-kalau-ingin-mengerjakan-stretch-goal)
12. [Supaya Kamu Bisa Menjelaskan Ini Saat Demo](#12-supaya-kamu-bisa-menjelaskan-ini-saat-demo)

---

## 1. Ringkasan Apa yang Dibangun

Semua fitur MVP di spesifikasi tugas sudah diimplementasikan:

- Composer request (method, URL, header, body) + tombol Send
- Response viewer (status berwarna, waktu, ukuran, body JSON di-pretty-print, header)
- Collection: create/rename/delete, simpan & buka request
- Import/export collection ke file JSON lewat dialog native OS
- Environment variable `{{key}}` dengan banyak environment
- History otomatis, maksimal 50 entri
- Semua data persisten (bertahan setelah aplikasi ditutup)
- Error handling: URL kosong, URL salah, timeout, response non-JSON, file import rusak

Yang **belum** dikerjakan (stretch goal, opsional): Authentication helper
khusus, syntax highlighting, response diff, pre-request script. Lihat
[bagian 11](#11-kalau-ingin-mengerjakan-stretch-goal) kalau tertarik
menambahkannya sendiri.

Stack: **TypeScript 6 + React 19 + Vite 8** untuk frontend, **Tauri v2**
sebagai desktop shell, **`@tauri-apps/plugin-fs`** untuk baca/tulis file
JSON, **`@tauri-apps/plugin-dialog`** untuk dialog Open/Save native, dan
**`zod`** untuk memvalidasi file yang di-import. Versi-versi ini sengaja
disebutkan karena cukup baru — kalau kamu mencari referensi tambahan di
internet dan menemukan tutorial Tauri v1 atau React 18, beberapa detail API
(terutama sistem permission Tauri) sudah berbeda.

## 2. Prasyarat & Instalasi

Kamu butuh tiga hal terpasang di komputer:

1. **Node.js** 20+ — cek dengan `node --version`
2. **Rust** (`rustc` + `cargo`) — cek dengan `rustc --version`. Kalau belum
   ada, install lewat <https://rustup.rs> (satu baris perintah, ikuti
   instruksi di web-nya).
3. **Dependensi sistem Tauri** — ini yang paling sering kelewatan:

   - **Windows**: install "Microsoft C++ Build Tools" (lewat Visual Studio
     Installer, centang "Desktop development with C++") dan pastikan
     WebView2 Runtime sudah ada (biasanya sudah bawaan Windows 10/11 versi
     baru).
   - **macOS**: install Xcode Command Line Tools: `xcode-select --install`
   - **Linux (Ubuntu/Debian)**:
     ```bash
     sudo apt update
     sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
       libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
     ```
     Distro lain (Fedora, Arch) punya daftar paket serupa dengan nama
     berbeda — lihat daftar lengkap di
     <https://v2.tauri.app/start/prerequisites/>.

Setelah semua di atas terpasang:

```bash
cd rest-api-client-tauri
npm install
```

`npm install` HANYA memasang dependency Node.js (React, Vite, dst). Dependency
Rust (`tauri`, `tauri-plugin-fs`, `tauri-plugin-dialog`) otomatis di-download
`cargo` saat pertama kali kamu menjalankan `npm run tauri dev` — jangan
kaget kalau perintah itu terasa "diam" cukup lama di awal, itu proses compile
Rust yang memang makan waktu (1 kali saja, sesudahnya jauh lebih cepat).

## 3. Cara Menjalankan

```bash
npm run tauri dev
```

Yang terjadi di belakang layar (urutannya, biar kamu tahu kalau ada yang
"nyangkut" di step mana):

1. Tauri CLI menjalankan `beforeDevCommand` dari `src-tauri/tauri.conf.json`, yaitu `npm run dev` → menyalakan Vite dev server di `http://localhost:1420`.
2. Tauri CLI meng-compile backend Rust (`cargo build`) — proses ini yang lama di percobaan pertama.
3. Setelah compile selesai, Tauri membuka window native yang isinya adalah `http://localhost:1420` tadi (jadi UI-nya React biasa, cuma dibungkus window native, bukan browser).
4. Karena masih dev mode, perubahan pada file di `src/` langsung ter-reload di window (hot reload khas Vite) tanpa perlu restart.

Untuk build installer/executable jadi (versi "rilis"):

```bash
npm run tauri build
```

Hasilnya ada di `src-tauri/target/release/bundle/`.

## 4. Arsitektur: Peta Folder dan Tanggung Jawabnya

Alur ketergantungan mengikuti persis yang digambarkan di
`01-tutorial-rest-api-client-tauri.md`:

```text
RestClientPage (src/pages)
  → RequestService ──→ EnvironmentService ──→ EnvironmentRepository
       │                                            │
       ├──→ fetch (Web API bawaan)                  ↓
       │                                     data/environments.json
       └──→ HistoryService ──→ HistoryRepository ──→ data/history.json

RestClientPage
  → CollectionService ──→ CollectionRepository ──→ data/collections.json
                     └──→ RequestRepository    ──→ data/requests.json
```

Penjelasan tiap folder:

| Folder | Isi | Contoh file |
|---|---|---|
| `models/` | Bentuk data murni (type/interface), tanpa logika | `ApiRequest.ts`, `Collection.ts` |
| `errors/` | Custom error class, satu hierarki dari `AppError` | `NetworkError.ts` |
| `utils/` | Fungsi murni tanpa state, bisa dites sendiri-sendiri | `variableResolver.ts` |
| `repositories/` | SATU-SATUNYA lapisan yang tahu cara baca/tulis file | `JsonFileRepository.ts` |
| `services/` | Logika bisnis: validasi, orkestrasi, aturan aplikasi | `RequestService.ts` |
| `components/` | UI kecil, hanya terima props & panggil callback | `RequestEditor.tsx` |
| `pages/` | Satu halaman yang merangkai semua komponen + service | `RestClientPage.tsx` |

Aturan yang dipegang konsisten di seluruh kode: **komponen UI TIDAK PERNAH
memanggil repository atau `fetch` secara langsung.** Semua lewat service.
Kalau kamu grep `fetch(` di seluruh folder `src/`, satu-satunya kemunculan
ada di `RequestService.ts`. Ini yang membuat, misalnya, `ResponseViewer.tsx`
bisa dites/dipakai ulang tanpa perlu tahu apa pun soal jaringan.

## 5. Prinsip OOP: Di Mana Letaknya di Kode Ini

Karena ini tugas OOP, kamu perlu bisa menunjuk lokasi persis tiap prinsip
saat demo. Berikut petanya:

**Encapsulation** — tiap class membungkus data + perilakunya sendiri, dan
menyembunyikan detail lewat `private`. Contoh: `JsonFileRepository` punya
field `private readonly fileName` dan method `private ensureDataDirExists()`
yang tidak bisa/perlu diakses dari luar — pemanggil cukup tahu
`readAll()`/`writeAll()`.

**Abstraction** — dua tempat paling jelas:
- `AppError` (`src/errors/AppError.ts`) mendeklarasikan `abstract
  toUserMessage()`. Kode yang menangkap error tidak perlu tahu jenis error
  apa itu, cukup panggil method ini.
- `JsonFileRepository<T>` (`src/repositories/JsonFileRepository.ts`)
  menyembunyikan SELURUH detail cara data disimpan (folder AppData, format
  JSON, cara membuat folder kalau belum ada) dari service yang memakainya.

**Inheritance** — dua hierarki:
- `ValidationError`, `NetworkError`, `StorageError` semuanya `extends
  AppError`.
- `CollectionRepository`, `RequestRepository`, `EnvironmentRepository`,
  `HistoryRepository` semuanya `extends JsonFileRepository<T>` — lihat betapa
  pendeknya masing-masing (kebanyakan cuma menambahkan method
  `getById`/`getByX` di atas `readAll`/`writeAll` yang sudah ada).

**Polymorphism** — panggil `error.toUserMessage()` pada `ValidationError`,
`NetworkError`, atau `StorageError` dan kamu akan dapat pesan yang berbeda
formatnya (lihat `NetworkError.toUserMessage()` yang membedakan pesan
timeout vs gagal konek), padahal kode pemanggilnya (`describeError()` di
`RestClientPage.tsx`) sama sekali tidak perlu tahu/peduli jenis error yang
sebenarnya.

## 6. Alur Data #1: Mengirim Request, Selangkah Demi Selangkah

Ini alur paling penting untuk dipahami. Ikuti sambil buka
`src/services/RequestService.ts`:

1. User mengetik di `RequestEditor` → tiap keystroke memanggil
   `onChange({ ...request, url: ... })` → naik ke `RestClientPage` →
   `setActiveRequest(...)` → state React ter-update → `RequestEditor`
   menerima `request` prop yang baru. Ini pola "controlled component" biasa
   di React, request TIDAK disimpan sebagai state lokal di dalam
   `RequestEditor`.

2. User klik **Send** → `<form onSubmit>` di `RequestEditor` mencegah
   reload halaman lalu memanggil `onSend()` → `RestClientPage.handleSend()`.

3. `handleSend()` set `isSending = true`, kosongkan error lama, lalu panggil:
   ```ts
   const response = await requestService.sendRequest(activeRequest, activeEnvironmentId)
   ```

4. Di dalam `RequestService.sendRequest(...)`:
   1. `validateBeforeSend()` — cek URL tidak kosong. Kalau kosong, langsung
      `throw new ValidationError(...)` dan proses berhenti di sini.
   2. `resolveAndCheck(url, ...)` memanggil `environmentService.resolve()`,
      yang mencari `Environment` aktif lewat `EnvironmentRepository`, lalu
      memanggil `resolveVariables()` (di `utils/variableResolver.ts`) untuk
      mengganti semua `{{key}}` dengan nilainya.
   3. Sesudah diganti, `findUnresolvedVariables()` dipanggil LAGI pada hasil
      substitusi untuk memastikan tidak ada `{{...}}` yang tersisa (artinya
      variabel itu tidak terdefinisi/aktif). Kalau masih ada, request
      dibatalkan dengan pesan error yang menyebutkan nama variabelnya.
   4. `new URL(resolvedUrl)` — kalau formatnya tidak valid, `URL` constructor
      bawaan JavaScript akan melempar error, ditangkap dan diubah jadi
      `ValidationError` dengan pesan yang lebih ramah.
   5. Proses yang sama (resolve + cek unresolved) diulang untuk setiap
      header yang aktif, dan untuk body (kecuali method `GET`/`DELETE` atau
      body kosong).
   6. `AbortController` + `setTimeout(..., 10_000)` disiapkan supaya request
      yang menggantung otomatis dibatalkan setelah 10 detik.
   7. `fetch(url, { method, headers, body, signal })` dipanggil. Waktu mulai
      dicatat dengan `performance.now()` SEBELUM fetch, dan durasi dihitung
      sesudah `response.text()` selesai dibaca (bukan cuma sampai header
      diterima, supaya durasi mencerminkan waktu sampai body benar-benar
      lengkap).
   8. Hasilnya dirangkai jadi objek `ApiResponse` (status, header diubah dari
      `Headers` object jadi `Record<string,string>` biasa lewat
      `Object.fromEntries(...)`, body, durasi, ukuran lewat
      `byteSizeOf()`).
   9. **Apa pun hasilnya** (sukses atau lempar `NetworkError`), blok
      `finally` selalu jalan dan memanggil
      `historyService.record(request, response, errorMessage)` — inilah
      sebabnya history mencatat request yang GAGAL juga, tidak cuma yang
      berhasil.

5. Balik di `RestClientPage.handleSend()`: kalau sukses,
   `setActiveResponse(response)`. Kalau `RequestService` melempar error,
   `catch` menangkapnya dan memanggil `describeError(err)` — fungsi kecil
   yang mengecek `err instanceof AppError` lalu memanggil
   `err.toUserMessage()` (ini polymorphism yang disebut di bagian 5),
   hasilnya disimpan di `sendError`.

6. `finally`: `isSending = false`, dan `refreshHistory()` dipanggil supaya
   tab History di sidebar langsung menampilkan entri yang baru saja dicatat.

7. `ResponseViewer` menerima `response`/`error`/`isSending` yang baru,
   me-render ulang: warna border kiri mengikuti kategori status
   (`categorizeStatus()` di `models/ApiResponse.ts`), body di-pretty-print
   lewat `tryPrettyPrintJson()` kalau memang JSON valid.

## 7. Alur Data #2: Bagaimana Data Bisa "Nempel" Setelah Restart

Ikuti sambil buka `src/repositories/JsonFileRepository.ts`:

1. Saat aplikasi pertama kali dibuka, `RestClientPage` punya `useEffect`
   yang memanggil `refreshCollections()`, `refreshEnvironments()`, dan
   `refreshHistory()`.
2. Masing-masing berujung memanggil `readAll()` di repository terkait, yang:
   - Memastikan folder `data/` ada di dalam AppData (`mkdir` dengan
     `recursive: true` lewat `@tauri-apps/plugin-fs` — aman dipanggil
     berkali-kali, tidak error walau foldernya sudah ada).
   - Cek apakah file JSON-nya (`collections.json`, dst) sudah ada dengan
     `exists()`. Kalau BELUM ada (pemakaian pertama kali), kembalikan array
     kosong `[]` — bukan error.
   - Kalau sudah ada, baca isinya dengan `readTextFile()` lalu
     `JSON.parse()`.
3. Setiap kali user melakukan perubahan (buat collection, kirim request,
   ubah variabel environment, dst), method `save()`/`add()` di repository
   terkait dipanggil, yang pada akhirnya memanggil `writeAll()`:
   - Baca DULU seluruh array yang ada sekarang (`readAll()`).
   - Ubah array itu di memory (tambah/ganti/hapus satu item).
   - Tulis ULANG SELURUH array itu ke file dengan `writeTextFile()`.

   Pola "baca semua → ubah di memory → tulis semua lagi" ini sengaja dipilih
   karena SEDERHANA untuk dijelaskan dan cukup cepat untuk skala data
   proyek ini (paling banyak puluhan/ratusan request). Ini trade-off yang
   layak kamu sebutkan kalau ditanya "kenapa bukan database": untuk data
   sebesar ini, overhead-nya tidak terasa, dan kita menghindari kompleksitas
   schema/migrasi SQLite untuk MVP.

4. Karena SEMUA repository mewarisi `readAll()`/`writeAll()` yang sama dari
   `JsonFileRepository`, kalau suatu saat kamu ingin pindah ke SQLite, kamu
   HANYA perlu mengubah isi `JsonFileRepository` (atau bikin
   `SqliteRepository` baru dengan API yang sama) — `CollectionService`,
   `EnvironmentService`, dst sama sekali tidak perlu disentuh. Ini contoh
   nyata kenapa repository pattern disebut di
   `PANDUAN-PENGEMBANGAN-TS-TAURI.md` sebagai cara membuat "cara penyimpanan
   bisa diganti tanpa mengubah seluruh aplikasi."

## 8. Keputusan Desain yang Sengaja Berbeda dari Tutorial

Tutorial memang tidak memberi seluruh source code supaya kamu merancang
sendiri — jadi beberapa hal di proyek ini SENGAJA sedikit berbeda dari
contoh paling sederhana di tutorial. Ini bukan kesalahan; ini justru bagian
yang paling penting untuk bisa kamu jelaskan sebagai "keputusan desain yang
dibuat" (salah satu poin yang dinilai menurut `PANDUAN-PENGEMBANGAN-TS-TAURI.md`).

1. **Header disimpan sebagai `KeyValuePair[]`, bukan `Record<string,
   string>`.** Array memberi tiap baris identitas (`id`) yang stabil untuk
   React, dan memungkinkan header dinonaktifkan sementara tanpa dihapus
   (`enabled: boolean`) — dua hal yang tidak bisa direpresentasikan
   `Record` biasa. Lihat komentar di `models/ApiRequest.ts`.

2. **Ada `RequestRepository` tambahan** yang tidak disebut eksplisit di
   tutorial. Karena `Collection` cuma menyimpan `requestIds: string[]`,
   objek `ApiRequest` yang sebenarnya tetap harus disimpan di suatu tempat
   — repository ini yang menjawab kebutuhan itu. Lihat komentar di
   `repositories/RequestRepository.ts`.

3. **Variabel `{{key}}` yang tidak ditemukan DIBIARKAN apa adanya**, bukan
   diganti string kosong seperti contoh kode di tutorial
   (`vars[key] ?? ''`). Alasannya: kalau salah ketik nama variabel lalu
   diam-diam diganti kosong, request yang terkirim jadi "terlihat valid
   padahal salah" dan sulit didiagnosis. Lihat komentar panjang di
   `utils/variableResolver.ts`.

4. **Semua class TIDAK memakai "constructor parameter properties"**
   (`constructor(private x: Foo)`), padahal itu pola umum di banyak
   tutorial TypeScript/OOP lain. Ini karena `tsconfig.app.json` proyek ini
   mengaktifkan `erasableSyntaxOnly` (fitur TypeScript yang cukup baru),
   yang melarang sintaks yang butuh transformasi kode saat di-compile.
   Solusinya: field dideklarasikan eksplisit di awal class, baru diisi di
   dalam constructor. Sedikit lebih panjang, tapi lebih eksplisit — dan
   memaksa kita mengerti persis field apa saja yang dimiliki tiap class.

5. **Izin (permission) Tauri untuk fitur export/import TIDAK dibuat
   super-longgar** (misalnya mengizinkan akses ke seluruh home folder).
   Sebagai gantinya, proyek ini memanfaatkan perilaku resmi Tauri v2: path
   yang dipilih user lewat dialog Open/Save otomatis mendapat izin
   sementara untuk operasi baca/tulis tersebut saja. Detail izin ada di
   `src-tauri/capabilities/default.json` — perhatikan izin baca/tulis hanya
   di-scope eksplisit ke `$APPDATA/**` untuk data aplikasi sendiri.

## 9. Class Diagram

```mermaid
classDiagram
  class AppError {
    <<abstract>>
    +code: string
    +toUserMessage()* string
  }
  class ValidationError
  class NetworkError {
    +isTimeout: boolean
  }
  class StorageError

  class JsonFileRepository~T~ {
    <<abstract>>
    -fileName: string
    #readAll() T[]
    #writeAll(items: T[])
  }
  class CollectionRepository
  class RequestRepository
  class EnvironmentRepository
  class HistoryRepository

  class EnvironmentService
  class HistoryService
  class RequestService
  class CollectionService

  class RestClientPage

  class ApiRequest
  class ApiResponse
  class Collection
  class Environment
  class HistoryEntry

  AppError <|-- ValidationError
  AppError <|-- NetworkError
  AppError <|-- StorageError

  JsonFileRepository <|-- CollectionRepository
  JsonFileRepository <|-- RequestRepository
  JsonFileRepository <|-- EnvironmentRepository
  JsonFileRepository <|-- HistoryRepository

  CollectionRepository ..> Collection
  RequestRepository ..> ApiRequest
  EnvironmentRepository ..> Environment
  HistoryRepository ..> HistoryEntry

  RequestService --> EnvironmentService
  RequestService --> HistoryService
  CollectionService --> CollectionRepository
  CollectionService --> RequestRepository
  CollectionService --> EnvironmentRepository
  EnvironmentService --> EnvironmentRepository
  HistoryService --> HistoryRepository

  RestClientPage --> RequestService
  RestClientPage --> CollectionService
  RestClientPage --> EnvironmentService
  RestClientPage --> HistoryService

  Collection "1" --> "many" ApiRequest : requestIds
```

Kalau mau lihat versi renderednya, tempel kode di atas ke
<https://mermaid.live>, atau buka file ini di GitHub/editor yang mendukung
Mermaid (VS Code dengan extension "Markdown Preview Mermaid Support").

## 10. Troubleshooting

**`npm run tauri dev` macet lama tanpa output apa pun** — normal untuk
percobaan pertama (Rust sedang compile dependency, bisa beberapa menit).
Kalau lebih dari ~10 menit dan tidak ada progress sama sekali, kemungkinan
koneksi ke crates.io bermasalah — cek koneksi internet.

**Error yang menyebut `webkit2gtk` / `glib` / linker saat build (Linux)** —
berarti dependensi sistem di [bagian 2](#2-prasyarat--instalasi) belum
lengkap terpasang. Jalankan ulang perintah `apt install` di atas.

**Error `fs.write_text_file not allowed` atau sejenisnya saat menyimpan
data** — berarti ada ketidakcocokan permission di
`src-tauri/capabilities/default.json` (misalnya kamu memindahkan lokasi
file data ke folder yang belum di-scope). Pesan error Tauri biasanya
sudah menyebutkan persis permission identifier mana yang perlu
ditambahkan — tambahkan sesuai format yang sudah ada di file tersebut.
Dokumentasi resminya: <https://v2.tauri.app/plugin/file-system/#security>.

**Port 1420 sudah dipakai** — tutup proses lain yang memakai port itu, atau
ubah `server.port` di `vite.config.ts` DAN `build.devUrl` di
`src-tauri/tauri.conf.json` supaya tetap sama satu sama lain.

**Window aplikasi terbuka tapi blank/putih** — buka DevTools di window itu
(klik kanan → Inspect, atau `Ctrl+Shift+I`) dan lihat tab Console untuk
error JavaScript. Biasanya ini error dari kode React, bukan dari Rust.

**Ingin melihat isi file data mentah** — lihat lokasi persis di bagian "Di
Mana Data Disimpan?" pada `README.md`.

## 11. Kalau Ingin Mengerjakan Stretch Goal

Beberapa saran arah kalau ingin lanjut mengerjakan salah satu stretch goal:

- **Authentication helper** — tambah field `auth` di `ApiRequest` (mis.
  `{ type: 'none' | 'basic' | 'bearer' | 'apiKey', ... }`), lalu di
  `RequestService.sendRequest()`, sebelum fetch, konversi `auth` itu jadi
  header `Authorization` yang sesuai. Tidak perlu mengubah repository sama
  sekali karena ini murni logika di service + tambahan field model.
- **Syntax highlighting** — ganti elemen `<pre>` di
  `ResponseViewer.tsx` dengan library seperti `prismjs` atau
  `shiki`, cukup untuk tab Body saja.
- **Response diff** — akan butuh state baru di `RestClientPage` untuk
  menyimpan 2 `HistoryEntry` yang dipilih untuk dibandingkan, lalu komponen
  baru `ResponseDiffViewer.tsx`.
- **Pre-request script** — paling kompleks: butuh cara menjalankan
  JavaScript milik user dengan aman (`new Function(...)` minimal, atau
  library sandbox) yang bisa membaca/menulis variabel environment sebelum
  request dikirim.

Semuanya bisa ditambahkan tanpa mengubah struktur folder atau arsitektur
yang sudah ada — itulah tandanya arsitektur layer (model/service/
repository/UI) bekerja dengan baik.

## 12. Supaya Kamu Bisa Menjelaskan Ini Saat Demo

Panduan tugas menyebutkan mahasiswa harus bisa menjelaskan keputusan desain
dan cara kerja aplikasinya. Ini daftar pertanyaan yang kemungkinan besar
akan ditanyakan, dan di mana jawabannya ada di dokumen/kode ini:

- *"Kenapa strukturnya dipisah model/service/repository/component?"* → lihat
  [bagian 4](#4-arsitektur-peta-folder-dan-tanggung-jawabnya).
- *"Tunjukkan encapsulation/abstraction/inheritance/polymorphism-nya di
  mana?"* → [bagian 5](#5-prinsip-oop-di-mana-letaknya-di-kode-ini).
- *"Apa yang terjadi kalau saya klik Send?"* → [bagian
  6](#6-alur-data-1-mengirim-request-selangkah-demi-selangkah), bisa
  sekalian dipraktikkan sambil buka DevTools.
- *"Di mana data disimpan, dan kenapa bukan database?"* → [bagian
  7](#7-alur-data-2-bagaimana-data-bisa-nempel-setelah-restart) dan bagian
  "Di Mana Data Disimpan?" di `README.md`.
- *"Kenapa desainnya begini, bukan seperti di tutorial?"* → [bagian
  8](#8-keputusan-desain-yang-sengaja-berbeda-dari-tutorial).

Sebelum demo, coba jalankan sendiri seluruh
[Checklist Manual Testing di `README.md`](./README.md#checklist-manual-testing)
dan catat mana yang lulus/gagal — ini persis dokumentasi yang diminta
`PANDUAN-PENGEMBANGAN-TS-TAURI.md` bagian 9.5, dan sekaligus cara paling
efektif untuk benar-benar memahami tiap fitur sebelum menjelaskannya ke
orang lain.
