import type { Collection } from '../models/Collection'
import { createEmptyCollection } from '../models/Collection'
import type { ApiRequest } from '../models/ApiRequest'
import { createEmptyApiRequest } from '../models/ApiRequest'
import type { CollectionRepository } from '../repositories/CollectionRepository'
import type { RequestRepository } from '../repositories/RequestRepository'
import type { EnvironmentRepository } from '../repositories/EnvironmentRepository'
import { ValidationError } from '../errors/ValidationError'
import type { ExportPayload } from '../models/ExportPayload'
import { exportPayloadSchema, createExportPayload } from '../models/ExportPayload'

export class CollectionService {
  private readonly collectionRepository: CollectionRepository
  private readonly requestRepository: RequestRepository
  private readonly environmentRepository: EnvironmentRepository

  constructor(
    collectionRepository: CollectionRepository,
    requestRepository: RequestRepository,
    environmentRepository: EnvironmentRepository
  ) {
    this.collectionRepository = collectionRepository
    this.requestRepository = requestRepository
    this.environmentRepository = environmentRepository
  }

  async listCollections(): Promise<Collection[]> {
    return this.collectionRepository.getAll()
  }

  async createCollection(name: string): Promise<Collection> {
    const trimmed = name.trim()
    if (!trimmed) throw new ValidationError('Nama collection tidak boleh kosong.')

    const existing = await this.collectionRepository.getAll()
    const isDuplicate = existing.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())
    if (isDuplicate) {
      throw new ValidationError(`Collection dengan nama "${trimmed}" sudah ada.`)
    }

    const collection = createEmptyCollection(trimmed)
    await this.collectionRepository.save(collection)
    return collection
  }

  async renameCollection(id: string, name: string): Promise<void> {
    const trimmed = name.trim()
    if (!trimmed) throw new ValidationError('Nama collection tidak boleh kosong.')

    const collection = await this.collectionRepository.getById(id)
    if (!collection) throw new ValidationError('Collection tidak ditemukan.')

    await this.collectionRepository.save({ ...collection, name: trimmed })
  }

  async deleteCollection(id: string): Promise<void> {
    await this.requestRepository.removeByCollectionId(id)
    await this.collectionRepository.remove(id)
  }

  async listRequests(collectionId: string): Promise<ApiRequest[]> {
    return this.requestRepository.getByCollectionId(collectionId)
  }

  /** Menyimpan draft request (dari Request Editor) sebagai anggota baru sebuah collection. */
  async saveNewRequestToCollection(collectionId: string, requestDraft: ApiRequest): Promise<ApiRequest> {
    const collection = await this.collectionRepository.getById(collectionId)
    if (!collection) throw new ValidationError('Collection tidak ditemukan.')

    if (!requestDraft.name.trim()) {
      throw new ValidationError('Nama request tidak boleh kosong.')
    }

    const request = createEmptyApiRequest({ ...requestDraft, collectionId, updatedAt: Date.now() })
    await this.requestRepository.save(request)

    if (!collection.requestIds.includes(request.id)) {
      await this.collectionRepository.save({
        ...collection,
        requestIds: [...collection.requestIds, request.id],
      })
    }

    return request
  }

  /** Menimpa request yang sudah tersimpan (misalnya user mengubah URL lalu klik "Save" lagi). */
  async updateRequest(request: ApiRequest): Promise<void> {
    if (!request.name.trim()) {
      throw new ValidationError('Nama request tidak boleh kosong.')
    }
    await this.requestRepository.save({ ...request, updatedAt: Date.now() })
  }

  async renameRequest(request: ApiRequest, name: string): Promise<void> {
    const trimmed = name.trim()
    if (!trimmed) throw new ValidationError('Nama request tidak boleh kosong.')
    await this.requestRepository.save({ ...request, name: trimmed, updatedAt: Date.now() })
  }

  async deleteRequest(request: ApiRequest): Promise<void> {
    await this.requestRepository.remove(request.id)

    if (request.collectionId) {
      const collection = await this.collectionRepository.getById(request.collectionId)
      if (collection) {
        await this.collectionRepository.save({
          ...collection,
          requestIds: collection.requestIds.filter((id) => id !== request.id),
        })
      }
    }
  }

  /** Menggabungkan seluruh collection, request, dan environment jadi satu payload siap di-export ke file JSON. */
  async exportAll(): Promise<ExportPayload> {
    const [collections, requests, environments] = await Promise.all([
      this.collectionRepository.getAll(),
      this.requestRepository.getAll(),
      this.environmentRepository.getAll(),
    ])
    return createExportPayload(collections, requests, environments)
  }

  /**
   * Memvalidasi data mentah hasil `JSON.parse()` file yang dipilih user
   * lewat dialog import, lalu (kalau valid) MENIMPA seluruh data collection,
   * request, dan environment yang ada saat ini.
   */
  async importAll(rawData: unknown): Promise<void> {
    const result = exportPayloadSchema.safeParse(rawData)
    if (!result.success) {
      const firstIssue = result.error.issues[0]
      const location = firstIssue?.path.length ? ` (pada "${firstIssue.path.join('.')}")` : ''
      throw new ValidationError(
        `File tidak sesuai format export aplikasi ini${location}: ${firstIssue?.message ?? 'struktur tidak dikenali'}.`
      )
    }

    const payload = result.data
    await this.collectionRepository.replaceAll(payload.collections)
    await this.requestRepository.replaceAll(payload.requests as ApiRequest[])
    await this.environmentRepository.replaceAll(payload.environments)
  }
}
