// Titik masuk logika aplikasi Tauri.
//
// File ini sengaja sangat pendek. Semua logika bisnis (model, service,
// repository, UI) ada di sisi TypeScript pada folder `src/`. Tugas Rust di
// sini hanya dua:
//   1. Membuat window aplikasi.
//   2. Mendaftarkan plugin resmi Tauri yang dibutuhkan:
//      - tauri_plugin_fs   -> baca/tulis file JSON (collections, environments,
//                             history, requests) yang dipakai repository.
//      - tauri_plugin_dialog -> kotak dialog "Open"/"Save" bawaan OS untuk
//                             fitur import/export collection.
//
// `#[cfg_attr(mobile, tauri::mobile_entry_point)]` membuat fungsi `run()` ini
// juga bisa dipakai sebagai entry point saat proyek di-build ke Android/iOS.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
