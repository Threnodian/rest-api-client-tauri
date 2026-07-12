import type { Collection } from '../models/Collection'
import { JsonFileRepository } from './JsonFileRepository'

export class CollectionRepository extends JsonFileRepository<Collection> {
  constructor() {
    super('collections.json')
  }

  async getAll(): Promise<Collection[]> {
    return this.readAll()
  }

  async getById(id: string): Promise<Collection | undefined> {
    const all = await this.readAll()
    return all.find((c) => c.id === id)
  }

  async save(collection: Collection): Promise<void> {
    const all = await this.readAll()
    const index = all.findIndex((c) => c.id === collection.id)
    if (index === -1) {
      all.push(collection)
    } else {
      all[index] = collection
    }
    await this.writeAll(all)
  }

  async remove(id: string): Promise<void> {
    const all = await this.readAll()
    await this.writeAll(all.filter((c) => c.id !== id))
  }

  /** Dipakai saat import: mengganti seluruh isi collections.json sekaligus. */
  async replaceAll(collections: Collection[]): Promise<void> {
    await this.writeAll(collections)
  }
}
