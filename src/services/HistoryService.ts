import type { ApiRequest } from '../models/ApiRequest'
import type { ApiResponse } from '../models/ApiResponse'
import type { HistoryEntry } from '../models/HistoryEntry'
import type { HistoryRepository } from '../repositories/HistoryRepository'

export class HistoryService {
  private readonly repository: HistoryRepository

  constructor(repository: HistoryRepository) {
    this.repository = repository
  }

  /** Terbaru duluan (index 0), maksimal 50 entri (lihat HistoryRepository.add). */
  async list(): Promise<HistoryEntry[]> {
    return this.repository.getAll()
  }

  /**
   * Dipanggil RequestService setiap kali sebuah request SELESAI dicoba,
   * baik berhasil (response terisi, error null) maupun gagal (response
   * null, error terisi pesan singkatnya). `request` di-clone dalam bentuk
   * snapshot supaya perubahan/penghapusan request aslinya di masa depan
   * tidak memengaruhi entri history yang sudah tercatat.
   */
  async record(request: ApiRequest, response: ApiResponse | null, error: string | null): Promise<void> {
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      requestSnapshot: structuredClone(request),
      response,
      error,
      sentAt: Date.now(),
    }
    await this.repository.add(entry)
  }

  async clear(): Promise<void> {
    await this.repository.clear()
  }
}
