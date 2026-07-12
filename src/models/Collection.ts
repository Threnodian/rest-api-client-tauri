// Collection = "folder" yang menyimpan urutan ApiRequest milik user.
//
// Perhatikan: Collection sendiri hanya menyimpan `requestIds` (daftar ID),
// BUKAN objek ApiRequest lengkap. Objek ApiRequest yang sebenarnya disimpan
// terpisah oleh RequestRepository (lihat catatan di RequestRepository.ts
// tentang kenapa repository ini perlu ditambahkan meski tidak disebut
// eksplisit di tutorial). Pemisahan ini mengikuti prinsip single source of
// truth: satu ApiRequest hanya punya satu salinan data, Collection hanya
// "menunjuk" ke sana lewat ID.

export interface Collection {
  id: string
  name: string
  requestIds: string[]
  createdAt: number
}

export function createEmptyCollection(name: string): Collection {
  return {
    id: crypto.randomUUID(),
    name,
    requestIds: [],
    createdAt: Date.now(),
  }
}
