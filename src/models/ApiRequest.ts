
// Model ini menjelaskan "bentuk data" satu HTTP request yang disusun user di
// Request Editor, sekaligus yang disimpan di dalam Collection.
//
// Dibanding contoh di tutorial (`headers: Record<string, string>`), di sini
// header disimpan sebagai array `KeyValuePair[]`. Ini keputusan desain yang
// disengaja, bukan penyimpangan tanpa alasan:
//   - UI butuh setiap baris header punya identitas (`id`) yang stabil supaya
//     React tidak "kehilangan jejak" saat user mengubah nama key sebuah
//     header yang sedang diketik.
//   - User perlu bisa menonaktifkan sementara satu header tanpa menghapusnya
//     (field `enabled`), sesuatu yang tidak mungkin direpresentasikan oleh
//     `Record<string, string>` biasa.
// Saat request benar-benar dikirim, `RequestService` yang mengubah array ini
// menjadi `Record<string, string>` biasa untuk dikirim lewat fetch.

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']

export interface KeyValuePair {
  id: string
  key: string
  value: string
  enabled: boolean
}

export interface ApiRequest {
  id: string
  name: string
  method: HttpMethod
  url: string
  headers: KeyValuePair[]
  body: string
  /** null berarti request ini belum disimpan ke Collection mana pun (masih "draft"). */
  collectionId: string | null
  updatedAt: number
}

/** Factory kecil untuk bikin request kosong yang siap dipakai di editor. */
export function createEmptyApiRequest(overrides?: Partial<ApiRequest>): ApiRequest {
  return {
    id: overrides?.id ?? crypto.randomUUID(),
    name: overrides?.name ?? 'Request Baru',
    method: overrides?.method ?? 'GET',
    url: overrides?.url ?? '',
    headers: overrides?.headers ?? [],
    body: overrides?.body ?? '',
    collectionId: overrides?.collectionId ?? null,
    updatedAt: overrides?.updatedAt ?? Date.now(),
  }
}

export function createEmptyHeader(): KeyValuePair {
  return { id: crypto.randomUUID(), key: '', value: '', enabled: true }
}
