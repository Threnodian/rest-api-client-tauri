// Model hasil response HTTP. Sesuai arahan tutorial: "Jangan menyimpan
// response hanya sebagai string" - di sini status, header, body, durasi, dan
// ukuran semuanya disimpan terpisah agar ResponseViewer bisa menampilkan tiap
// bagian dengan rapi (tab Body / Headers / Info).

export interface ApiResponse {
  status: number
  statusText: string
  headers: Record<string, string>
  body: string
  durationMs: number
  sizeBytes: number
  receivedAt: number
}

export type StatusCategory = 'success' | 'redirect' | 'clientError' | 'serverError' | 'unknown'

/**
 * Mengelompokkan status code HTTP ke kategori 2xx/3xx/4xx/5xx.
 * Dipakai StatusBadge & ResponseViewer untuk menentukan warna indikator.
 */
export function categorizeStatus(status: number): StatusCategory {
  if (status >= 200 && status < 300) return 'success'
  if (status >= 300 && status < 400) return 'redirect'
  if (status >= 400 && status < 500) return 'clientError'
  if (status >= 500 && status < 600) return 'serverError'
  return 'unknown'
}
