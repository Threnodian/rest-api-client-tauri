import type { ApiRequest } from './ApiRequest'
import type { ApiResponse } from './ApiResponse'

// Sesuai catatan tutorial: "History sebaiknya menyimpan snapshot request,
// bukan hanya referensi ke request. Tujuannya agar kalau request aslinya
// berubah, history lama tetap benar." Karena itu `requestSnapshot` adalah
// SALINAN utuh ApiRequest pada saat request itu dikirim, bukan sekadar
// `requestId`. Kalau user mengedit atau bahkan menghapus request aslinya,
// entri history ini tidak ikut berubah/rusak.
//
// `response` bisa `null` jika request gagal total sebelum sempat mendapat
// response (misalnya timeout atau server tidak bisa dihubungi) - dalam kasus
// itu `error` diisi pesan human-readable-nya.

export interface HistoryEntry {
  id: string
  requestSnapshot: ApiRequest
  response: ApiResponse | null
  error: string | null
  sentAt: number
}

export const MAX_HISTORY_ENTRIES = 50
