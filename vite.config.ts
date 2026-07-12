import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Konfigurasi Vite ini mengikuti pola resmi "Tauri + Vite":
// https://v2.tauri.app/start/frontend/vite/
//
// Poin pentingnya:
// - port dev server dikunci ke 1420 dan harus sama persis dengan
//   `build.devUrl` di `src-tauri/tauri.conf.json`, karena window Tauri
//   akan membuka URL tersebut saat `npm run tauri dev` dijalankan.
// - folder `src-tauri` diabaikan dari watcher Vite supaya proses build Rust
//   (yang menulis banyak file di `src-tauri/target`) tidak memicu reload
//   frontend yang tidak perlu.
export default defineConfig(async () => ({
  plugins: [react()],

  // Mencegah Vite membersihkan layar terminal agar log error Rust dari Tauri
  // tetap terlihat.
  clearScreen: false,

  server: {
    port: 1420,
    strictPort: true,
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },

  // Agar import.meta.env dari variabel yang diawali TAURI_ dapat dibaca,
  // sesuai konvensi resmi Tauri.
  envPrefix: ['VITE_', 'TAURI_'],
}))
