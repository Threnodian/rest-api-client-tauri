import type { ApiRequest, HttpMethod } from '../models/ApiRequest'
import type { ApiResponse } from '../models/ApiResponse'
import { byteSizeOf } from '../utils/jsonFormatter'
import { findUnresolvedVariables } from '../utils/variableResolver'
import { ValidationError } from '../errors/ValidationError'
import { NetworkError } from '../errors/NetworkError'
import type { EnvironmentService } from './EnvironmentService'
import type { HistoryService } from './HistoryService'

const REQUEST_TIMEOUT_MS = 10_000
const METHODS_WITHOUT_BODY: HttpMethod[] = ['GET', 'DELETE']

/**
 * RequestService adalah "otak" pengiriman request, mengikuti alur yang
 * digambarkan di tutorial:
 *
 *   RestClientPage -> RequestService -> EnvironmentService -> fetch -> HistoryService
 *
 * Komponen UI (RestClientPage) tidak pernah memanggil `fetch` secara
 * langsung, tidak tahu cara variabel `{{...}}` diganti, dan tidak tahu
 * bagaimana history dicatat - semua detail itu ada di sini. UI hanya perlu
 * memanggil `sendRequest()` lalu menampilkan hasil atau menangkap error.
 */
export class RequestService {
  private readonly environmentService: EnvironmentService
  private readonly historyService: HistoryService

  constructor(environmentService: EnvironmentService, historyService: HistoryService) {
    this.environmentService = environmentService
    this.historyService = historyService
  }

  async sendRequest(request: ApiRequest, activeEnvironmentId: string | null): Promise<ApiResponse> {
    this.validateBeforeSend(request)

    const resolvedUrl = await this.resolveAndCheck(request.url.trim(), activeEnvironmentId, 'URL')

    let parsedUrl: URL
    try {
      parsedUrl = new URL(resolvedUrl)
    } catch {
      throw new ValidationError(
        `URL tidak valid: "${resolvedUrl}". Pastikan URL lengkap, contoh: https://api.contoh.com/users`
      )
    }

    const resolvedHeaders: Record<string, string> = {}
    for (const header of request.headers) {
      if (!header.enabled || !header.key.trim()) continue
      const key = await this.resolveAndCheck(header.key, activeEnvironmentId, `nama header "${header.key}"`)
      const value = await this.resolveAndCheck(header.value, activeEnvironmentId, `value header "${header.key}"`)
      resolvedHeaders[key] = value
    }

    const shouldSendBody = !METHODS_WITHOUT_BODY.includes(request.method) && request.body.trim().length > 0
    const resolvedBody = shouldSendBody
      ? await this.resolveAndCheck(request.body, activeEnvironmentId, 'body')
      : undefined

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    let response: ApiResponse | null = null
    let errorMessage: string | null = null
    const startedAt = performance.now()

    try {
      const rawResponse = await fetch(parsedUrl.toString(), {
        method: request.method,
        headers: resolvedHeaders,
        body: resolvedBody,
        signal: controller.signal,
      })
      const bodyText = await rawResponse.text()
      const durationMs = performance.now() - startedAt

      response = {
        status: rawResponse.status,
        statusText: rawResponse.statusText,
        headers: (() => {
          const h: Record<string, string> = {}
          rawResponse.headers.forEach((v, k) => { h[k] = v })
          return h
        })(),
        body: bodyText,
        durationMs,
        sizeBytes: byteSizeOf(bodyText),
        receivedAt: Date.now(),
      }
      return response
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        errorMessage = `Request timeout setelah ${REQUEST_TIMEOUT_MS / 1000} detik.`
        throw new NetworkError(errorMessage, true, { cause: err })
      }
      const reason = err instanceof Error ? err.message : String(err)
      errorMessage = `Tidak bisa menghubungi ${parsedUrl.hostname}: ${reason}`
      throw new NetworkError(errorMessage, false, { cause: err })
    } finally {
      clearTimeout(timeoutId)
      try {
        await this.historyService.record(request, response, errorMessage)
      } catch {
        // Kegagalan menyimpan history sengaja tidak dilempar ke pemanggil:
        // hasil request utama (sukses/gagal) lebih penting daripada
        // history-nya, jadi tidak boleh saling menutupi.
      }
    }
  }

  /** Resolve `text` lewat EnvironmentService, lalu pastikan tidak ada `{{...}}` yang tersisa (belum terdefinisi). */
  private async resolveAndCheck(text: string, activeEnvironmentId: string | null, label: string): Promise<string> {
    const resolved = await this.environmentService.resolve(text, activeEnvironmentId)
    const stillUnresolved = findUnresolvedVariables(resolved, [])
    if (stillUnresolved.length > 0) {
      const names = stillUnresolved.map((key) => `{{${key}}}`).join(', ')
      throw new ValidationError(`Variabel belum terdefinisi pada ${label}: ${names}`)
    }
    return resolved
  }

  private validateBeforeSend(request: ApiRequest): void {
    if (!request.url || !request.url.trim()) {
      throw new ValidationError('URL tidak boleh kosong.')
    }
  }
}
