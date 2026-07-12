import { RestClientPage } from './pages/RestClientPage'
import './App.css'

// App.tsx sengaja sangat tipis: hanya merender satu halaman (RestClientPage).
// Kalau nanti proyek berkembang (misalnya menambah halaman Settings),
// routing bisa ditambahkan di sini tanpa mengubah RestClientPage sama sekali.
function App() {
  return <RestClientPage />
}

export default App
