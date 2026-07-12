import { AppError } from './AppError'

/** Dilempar saat repository gagal membaca/menulis file data (collections, environments, history, requests). */
export class StorageError extends AppError {
  readonly code = 'STORAGE_ERROR'

  toUserMessage(): string {
    return `Gagal menyimpan atau membaca data aplikasi: ${this.message}`
  }
}
