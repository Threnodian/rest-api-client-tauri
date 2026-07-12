import { exists, mkdir, readTextFile, writeTextFile, BaseDirectory } from '@tauri-apps/plugin-fs'
import { StorageError } from '../errors/StorageError'

const DATA_DIR = 'data'

/**
 * Base class abstrak untuk repository yang menyimpan data sebagai array JSON
 * di satu file, di dalam folder `data/` pada direktori AppData milik OS
 * (macOS: ~/Library/Application Support/<app>, Linux: ~/.local/share/<app>,
 * Windows: %APPDATA%/<app>).
 *
 * Ini adalah contoh ABSTRACTION + INHERITANCE yang paling jelas di proyek
 * ini: setiap repository konkret (CollectionRepository, RequestRepository,
 * dst) tidak perlu tahu ATAU peduli bagaimana caranya baca/tulis file,
 * membuat folder kalau belum ada, atau menangani error I/O. Mereka tinggal
 * memanggil `this.readAll()` / `this.writeAll()` yang sudah disediakan di
 * sini, lalu fokus ke logika spesifik masing-masing (cari by id, filter,
 * dst).
 *
 * Kalau suatu saat proyek ini ingin pindah dari file JSON ke SQLite, cukup
 * ganti isi class ini (atau buat `SqliteRepository<T>` baru dengan
 * `readAll`/`writeAll` yang sama), tanpa perlu menyentuh CollectionService,
 * EnvironmentService, dll sama sekali - itulah manfaat repository pattern
 * yang disebut di PANDUAN-PENGEMBANGAN-TS-TAURI.md.
 */
export abstract class JsonFileRepository<T> {
  private readonly fileName: string

  constructor(fileName: string) {
    this.fileName = fileName
  }

  private get filePath(): string {
    return `${DATA_DIR}/${this.fileName}`
  }

  private async ensureDataDirExists(): Promise<void> {
    const dirReady = await exists(DATA_DIR, { baseDir: BaseDirectory.AppData })
    if (!dirReady) {
      await mkdir(DATA_DIR, { baseDir: BaseDirectory.AppData, recursive: true })
    }
  }

  /** Baca seluruh isi file sebagai array. Mengembalikan `[]` kalau file belum pernah dibuat. */
  protected async readAll(): Promise<T[]> {
    try {
      await this.ensureDataDirExists()

      const fileReady = await exists(this.filePath, { baseDir: BaseDirectory.AppData })
      if (!fileReady) return []

      const raw = await readTextFile(this.filePath, { baseDir: BaseDirectory.AppData })
      if (!raw.trim()) return []

      return JSON.parse(raw) as T[]
    } catch (err) {
      throw new StorageError(`Gagal membaca data dari ${this.fileName}`, { cause: err })
    }
  }

  /** Timpa seluruh isi file dengan array yang baru. */
  protected async writeAll(items: T[]): Promise<void> {
    try {
      await this.ensureDataDirExists()
      await writeTextFile(this.filePath, JSON.stringify(items, null, 2), {
        baseDir: BaseDirectory.AppData,
      })
    } catch (err) {
      throw new StorageError(`Gagal menyimpan data ke ${this.fileName}`, { cause: err })
    }
  }
}
