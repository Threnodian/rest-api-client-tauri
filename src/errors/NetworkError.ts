import { AppError } from './AppError'

/** Dilempar saat request gagal dikirim: server tidak bisa dihubungi, DNS gagal, atau timeout. */
export class NetworkError extends AppError {
  readonly code = 'NETWORK_ERROR'
  readonly isTimeout: boolean

  constructor(message: string, isTimeout: boolean, options?: ErrorOptions) {
    super(message, options)
    this.isTimeout = isTimeout
  }

  toUserMessage(): string {
    // Contoh polymorphism: subclass ini menghasilkan pesan yang berbeda
    // tergantung kondisi internalnya sendiri (timeout vs bukan), tapi
    // pemanggilnya (UI) tetap cukup memanggil `toUserMessage()` yang sama
    // seperti error jenis lain.
    return this.isTimeout
      ? `Request timeout: ${this.message}`
      : `Tidak bisa terhubung ke server: ${this.message}`
  }
}
