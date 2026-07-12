import type { HistoryEntry } from '../models/HistoryEntry'
import { MAX_HISTORY_ENTRIES } from '../models/HistoryEntry'
import { JsonFileRepository } from './JsonFileRepository'

export class HistoryRepository extends JsonFileRepository<HistoryEntry> {
  constructor() {
    super('history.json')
  }

  /** Entri terbaru selalu berada di index 0. */
  async getAll(): Promise<HistoryEntry[]> {
    return this.readAll()
  }

  /** Menambah satu entri di paling depan, lalu memotong daftar ke maksimal 50 entri. */
  async add(entry: HistoryEntry): Promise<void> {
    const all = await this.readAll()
    const updated = [entry, ...all].slice(0, MAX_HISTORY_ENTRIES)
    await this.writeAll(updated)
  }

  async clear(): Promise<void> {
    await this.writeAll([])
  }
}
