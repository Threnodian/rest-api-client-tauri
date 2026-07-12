import type { Environment, EnvironmentVariable } from '../models/Environment'
import { createEmptyEnvironment } from '../models/Environment'
import type { EnvironmentRepository } from '../repositories/EnvironmentRepository'
import { ValidationError } from '../errors/ValidationError'
import { resolveVariables } from '../utils/variableResolver'

export class EnvironmentService {
  private readonly repository: EnvironmentRepository

  constructor(repository: EnvironmentRepository) {
    this.repository = repository
  }

  async list(): Promise<Environment[]> {
    return this.repository.getAll()
  }

  async getById(id: string): Promise<Environment | undefined> {
    return this.repository.getById(id)
  }

  async create(name: string): Promise<Environment> {
    const trimmed = name.trim()
    if (!trimmed) throw new ValidationError('Nama environment tidak boleh kosong.')
    const environment = createEmptyEnvironment(trimmed)
    await this.repository.save(environment)
    return environment
  }

  async rename(id: string, name: string): Promise<void> {
    const trimmed = name.trim()
    if (!trimmed) throw new ValidationError('Nama environment tidak boleh kosong.')
    const environment = await this.repository.getById(id)
    if (!environment) throw new ValidationError('Environment tidak ditemukan.')
    await this.repository.save({ ...environment, name: trimmed })
  }

  async remove(id: string): Promise<void> {
    await this.repository.remove(id)
  }

  async setVariables(id: string, variables: EnvironmentVariable[]): Promise<void> {
    const environment = await this.repository.getById(id)
    if (!environment) throw new ValidationError('Environment tidak ditemukan.')
    await this.repository.save({ ...environment, variables })
  }

  /**
   * Mengganti semua `{{key}}` pada `text` dengan nilai dari environment yang
   * sedang aktif. Kalau `activeEnvironmentId` null (user memilih "No
   * Environment"), teks dikembalikan apa adanya.
   *
   * Dipanggil oleh RequestService untuk URL, tiap header, dan body - inilah
   * bagian dari arsitektur "RequestService -> EnvironmentService" yang
   * digambarkan di tutorial.
   */
  async resolve(text: string, activeEnvironmentId: string | null): Promise<string> {
    if (!activeEnvironmentId) return text
    const environment = await this.repository.getById(activeEnvironmentId)
    if (!environment) return text
    return resolveVariables(text, environment.variables)
  }
}
