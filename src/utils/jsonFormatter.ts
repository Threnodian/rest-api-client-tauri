/**
 * Mencoba mem-pretty-print `text` sebagai JSON. Kalau gagal (response bukan
 * JSON), kembalikan teks aslinya apa adanya, sesuai arahan tutorial:
 * "Response tidak selalu JSON... Jika parse gagal, tampilkan sebagai text
 * biasa."
 */
export function tryPrettyPrintJson(text: string): { formatted: string; isJson: boolean } {
  if (!text.trim()) return { formatted: '', isJson: false }

  try {
    const parsed: unknown = JSON.parse(text)
    return { formatted: JSON.stringify(parsed, null, 2), isJson: true }
  } catch {
    return { formatted: text, isJson: false }
  }
}

/** Ukuran teks dalam bytes (UTF-8), dipakai untuk menampilkan ukuran response. */
export function byteSizeOf(text: string): number {
  return new TextEncoder().encode(text).length
}

/** Format angka bytes jadi label yang enak dibaca: 842 B, 3.4 KB, 1.2 MB. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Format durasi ms jadi label: 842 ms, 1.4 s. */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${(ms / 1000).toFixed(2)} s`
}
