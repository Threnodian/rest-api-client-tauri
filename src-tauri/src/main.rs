// Mencegah jendela console tambahan muncul di Windows saat build rilis
// (di mode debug, console tetap muncul supaya kamu bisa lihat log).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    rest_api_client_tauri_lib::run();
}
