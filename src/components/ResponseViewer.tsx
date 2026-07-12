import { useState } from 'react'
import type { ApiResponse } from '../models/ApiResponse'
import { categorizeStatus } from '../models/ApiResponse'
import { tryPrettyPrintJson, formatBytes, formatDuration } from '../utils/jsonFormatter'
import { StatusBadge } from './StatusBadge'
import { Icon } from './Icon'

interface ResponseViewerProps {
  response: ApiResponse | null
  error: string | null
  isSending: boolean
}

type ResponseTab = 'body' | 'headers' | 'info'

// Mengubah 'clientError' -> 'client-error' supaya bisa dipakai sebagai
// suffix nama class CSS (response-panel--client-error).
function toKebabCase(text: string): string {
  return text.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export function ResponseViewer({ response, error, isSending }: ResponseViewerProps) {
  const [activeTab, setActiveTab] = useState<ResponseTab>('body')

  if (isSending) {
    return (
      <div className="response-panel response-panel--idle">
        <div className="response-panel__empty">
          <Icon name="refresh" size={22} className="icon-spin" />
          <p>Mengirim request…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="response-panel response-panel--error">
        <div className="response-panel__empty">
          <Icon name="alertTriangle" size={22} />
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!response) {
    return (
      <div className="response-panel response-panel--idle">
        <div className="response-panel__empty">
          <Icon name="globe" size={22} />
          <p>Kirim request untuk melihat response di sini.</p>
        </div>
      </div>
    )
  }

  const category = categorizeStatus(response.status)
  const { formatted, isJson } = tryPrettyPrintJson(response.body)
  const headerEntries = Object.entries(response.headers)

  return (
    <div className={`response-panel response-panel--${toKebabCase(category)}`}>
      <div className="response-panel__summary">
        <StatusBadge status={response.status} statusText={response.statusText} />
        <span className="response-panel__meta">{formatDuration(response.durationMs)}</span>
        <span className="response-panel__meta">{formatBytes(response.sizeBytes)}</span>
      </div>

      <div className="editor__tabs" role="tablist">
        <button
          type="button"
          role="tab"
          className={activeTab === 'body' ? 'tab tab--active' : 'tab'}
          aria-selected={activeTab === 'body'}
          onClick={() => setActiveTab('body')}
        >
          Body
        </button>
        <button
          type="button"
          role="tab"
          className={activeTab === 'headers' ? 'tab tab--active' : 'tab'}
          aria-selected={activeTab === 'headers'}
          onClick={() => setActiveTab('headers')}
        >
          Headers ({headerEntries.length})
        </button>
        <button
          type="button"
          role="tab"
          className={activeTab === 'info' ? 'tab tab--active' : 'tab'}
          aria-selected={activeTab === 'info'}
          onClick={() => setActiveTab('info')}
        >
          Info
        </button>
      </div>

      <div className="response-panel__tab-panel">
        {activeTab === 'body' && (
          <pre className="response-panel__body">
            {formatted || <span className="response-panel__empty-body">(response tidak memiliki body)</span>}
          </pre>
        )}

        {activeTab === 'headers' && (
          <div className="kv-list">
            {headerEntries.length === 0 && (
              <p className="kv-editor__empty">Tidak ada header pada response ini.</p>
            )}
            {headerEntries.map(([key, value]) => (
              <div className="kv-list__row" key={key}>
                <span className="kv-list__key">{key}</span>
                <span className="kv-list__value">{value}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'info' && (
          <div className="kv-list">
            <div className="kv-list__row">
              <span className="kv-list__key">Status</span>
              <span className="kv-list__value">
                {response.status} {response.statusText}
              </span>
            </div>
            <div className="kv-list__row">
              <span className="kv-list__key">Waktu response</span>
              <span className="kv-list__value">{formatDuration(response.durationMs)}</span>
            </div>
            <div className="kv-list__row">
              <span className="kv-list__key">Ukuran body</span>
              <span className="kv-list__value">{formatBytes(response.sizeBytes)}</span>
            </div>
            <div className="kv-list__row">
              <span className="kv-list__key">Format body</span>
              <span className="kv-list__value">
                {isJson ? 'JSON (di-pretty-print otomatis)' : 'Teks biasa / bukan JSON'}
              </span>
            </div>
            <div className="kv-list__row">
              <span className="kv-list__key">Diterima pada</span>
              <span className="kv-list__value">{new Date(response.receivedAt).toLocaleString('id-ID')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
