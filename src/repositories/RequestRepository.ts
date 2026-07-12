import type { ApiRequest } from '../models/ApiRequest'
import { JsonFileRepository } from './JsonFileRepository'

/**
 * Catatan desain: repository ini TIDAK disebutkan secara eksplisit di daftar
 * repository pada tutorial (yang hanya menyebut CollectionRepository,
 * EnvironmentRepository, HistoryRepository). Tapi kalau diperhatikan lagi,
 * model `Collection` di tutorial hanya menyimpan `requestIds: string[]`
 * (daftar ID), bukan objek ApiRequest lengkap - artinya objek ApiRequest itu
 * sendiri tetap harus disimpan persisten di suatu tempat. RequestRepository
 * ini mengisi kebutuhan tersebut, dengan pola yang sama persis dengan
 * repository lain (extends JsonFileRepository<T>). Ini contoh keputusan
 * desain yang wajar dijelaskan saat presentasi/demo tugas.
 */
export class RequestRepository extends JsonFileRepository<ApiRequest> {
  constructor() {
    super('requests.json')
  }

  async getAll(): Promise<ApiRequest[]> {
    return this.readAll()
  }

  async getById(id: string): Promise<ApiRequest | undefined> {
    const all = await this.readAll()
    return all.find((r) => r.id === id)
  }

  async getByCollectionId(collectionId: string): Promise<ApiRequest[]> {
    const all = await this.readAll()
    return all.filter((r) => r.collectionId === collectionId)
  }

  async save(request: ApiRequest): Promise<void> {
    const all = await this.readAll()
    const index = all.findIndex((r) => r.id === request.id)
    if (index === -1) {
      all.push(request)
    } else {
      all[index] = request
    }
    await this.writeAll(all)
  }

  async remove(id: string): Promise<void> {
    const all = await this.readAll()
    await this.writeAll(all.filter((r) => r.id !== id))
  }

  async removeByCollectionId(collectionId: string): Promise<void> {
    const all = await this.readAll()
    await this.writeAll(all.filter((r) => r.collectionId !== collectionId))
  }

  /** Dipakai saat import: mengganti seluruh isi requests.json sekaligus. */
  async replaceAll(requests: ApiRequest[]): Promise<void> {
    await this.writeAll(requests)
  }
}
