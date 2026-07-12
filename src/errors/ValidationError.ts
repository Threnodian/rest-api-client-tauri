import { AppError } from './AppError'

/** Dilempar saat input dari user tidak valid: URL kosong, JSON import rusak, nama collection kosong, dll. */
export class ValidationError extends AppError {
  readonly code = 'VALIDATION_ERROR'

  toUserMessage(): string {
    return this.message
  }
}
