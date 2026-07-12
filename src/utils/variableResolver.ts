import type { EnvironmentVariable } from '../models/Environment'

// Pola {{key}}, boleh ada spasi di dalam kurung seperti {{ base_url }}.
const VARIABLE_PATTERN = /{{\s*([a-zA-Z0-9_]+)\s*}}/g

/**
 * Mengganti semua kemunculan `{{key}}` pada `text` dengan nilai variabel yang
 * cocok dan sedang aktif (`enabled: true`).
 *
 * Keputusan desain yang sengaja berbeda dari contoh di tutorial: tutorial
 * memakai `vars[key] ?? ''` yang MENGOSONGKAN variabel yang tidak ditemukan.
 * Di aplikasi ini, `{{key}}` yang tidak dikenal dibiarkan APA ADANYA
 * (tidak diganti apa-apa), bukan diganti string kosong.
 *
 * Alasannya: kalau user salah ketik `{{base_urll}}` lalu variabel itu diam-
 * diam diganti jadi string kosong, request yang dikirim akan berubah jadi
 * URL yang terlihat "valid tapi salah" (misalnya cuma jadi "/users") dan
 * user akan bingung kenapa hasilnya 404. Dengan dibiarkan sebagai
 * "{{base_urll}}", saat request gagal, user langsung melihat literal tanda
 * kurung itu di pesan error/response, yang jauh lebih mudah didiagnosis.
 * Fungsi `findUnresolvedVariables` di bawah dipakai RequestService untuk
 * memberi peringatan lebih awal, sebelum request sempat dikirim.
 */
export function resolveVariables(text: string, variables: EnvironmentVariable[]): string {
  if (!text) return text

  const activeValues = new Map<string, string>()
  for (const variable of variables) {
    if (variable.enabled && variable.key.trim()) {
      activeValues.set(variable.key.trim(), variable.value)
    }
  }

  return text.replace(VARIABLE_PATTERN, (fullMatch, key: string) => {
    return activeValues.has(key) ? activeValues.get(key)! : fullMatch
  })
}

/** Mengembalikan daftar nama variabel `{{key}}` di `text` yang TIDAK ditemukan/aktif di `variables`. */
export function findUnresolvedVariables(text: string, variables: EnvironmentVariable[]): string[] {
  if (!text) return []

  const activeKeys = new Set(
    variables.filter((v) => v.enabled && v.key.trim()).map((v) => v.key.trim())
  )

  const unresolved = new Set<string>()
  for (const match of text.matchAll(VARIABLE_PATTERN)) {
    const key = match[1]
    if (!activeKeys.has(key)) unresolved.add(key)
  }
  return [...unresolved]
}
