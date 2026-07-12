import type { Environment } from '../models/Environment'
import { JsonFileRepository } from './JsonFileRepository'

export class EnvironmentRepository extends JsonFileRepository<Environment> {
  constructor() {
    super('environments.json')
  }

  async getAll(): Promise<Environment[]> {
    return this.readAll()
  }

  async getById(id: string): Promise<Environment | undefined> {
    const all = await this.readAll()
    return all.find((e) => e.id === id)
  }

  async save(environment: Environment): Promise<void> {
    const all = await this.readAll()
    const index = all.findIndex((e) => e.id === environment.id)
    if (index === -1) {
      all.push(environment)
    } else {
      all[index] = environment
    }
    await this.writeAll(all)
  }

  async remove(id: string): Promise<void> {
    const all = await this.readAll()
    await this.writeAll(all.filter((e) => e.id !== id))
  }

  /** Dipakai saat import: mengganti seluruh isi environments.json sekaligus. */
  async replaceAll(environments: Environment[]): Promise<void> {
    await this.writeAll(environments)
  }
}
