import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { HTTP_METHODS, createEmptyHeader } from '../models/ApiRequest'
import type { ApiRequest, HttpMethod, KeyValuePair } from '../models/ApiRequest'
import type { Collection } from '../models/Collection'
import { Icon } from './Icon'

interface RequestEditorProps {
  request: ApiRequest
  collections: Collection[]
  isSending: boolean
  onChange: (request: ApiRequest) => void
  onSend: () => void
  onSaveNew: (collectionId: string) => void
  onSaveExisting: () => void
}

const BODYLESS_METHODS: HttpMethod[] = ['GET', 'DELETE']

export function RequestEditor({
  request,
  collections,
  isSending,
  onChange,
  onSend,
  onSaveNew,
  onSaveExisting,
}: RequestEditorProps) {
  const [activeTab, setActiveTab] = useState<'headers' | 'body'>('headers')
  const [saveTargetId, setSaveTargetId] = useState('')

  // Setiap kali daftar collection berubah (misalnya baru dibuat pertama
  // kali), pastikan dropdown "simpan ke collection" punya nilai default
  // yang valid alih-alih kosong.
  useEffect(() => {
    const targetStillExists = collections.some((c) => c.id === saveTargetId)
    if (!targetStillExists) {
      setSaveTargetId(collections[0]?.id ?? '')
    }
  }, [collections, saveTargetId])

  const savedCollection = request.collectionId
    ? collections.find((c) => c.id === request.collectionId)
    : undefined

  const enabledHeaderCount = request.headers.filter((h) => h.enabled && h.key.trim()).length
  const isBodylessMethod = BODYLESS_METHODS.includes(request.method)

  function updateHeader(id: string, patch: Partial<KeyValuePair>) {
    onChange({
      ...request,
      headers: request.headers.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    })
  }

  function addHeader() {
    onChange({ ...request, headers: [...request.headers, createEmptyHeader()] })
  }

  function removeHeader(id: string) {
    onChange({ ...request, headers: request.headers.filter((h) => h.id !== id) })
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isSending) onSend()
  }

  return (
    <form className="editor" onSubmit={handleSubmit}>
      <div className="editor__name-row">
        <input
          className="editor__name-input"
          value={request.name}
          onChange={(e) => onChange({ ...request, name: e.target.value })}
          placeholder="Nama request (contoh: Get User by ID)"
          aria-label="Nama request"
        />
        {savedCollection ? (
          <span className="pill pill--saved">
            <Icon name="folder" size={13} />
            {savedCollection.name}
          </span>
        ) : (
          <span className="pill pill--draft">Belum disimpan</span>
        )}
      </div>

      <div className="editor__request-line">
        <select
          className={`editor__method-select method-select--${request.method.toLowerCase()}`}
          value={request.method}
          onChange={(e) => onChange({ ...request, method: e.target.value as HttpMethod })}
          aria-label="HTTP method"
        >
          {HTTP_METHODS.map((method) => (
            <option key={method} value={method}>
              {method}
            </option>
          ))}
        </select>
        <input
          className="editor__url-input"
          value={request.url}
          onChange={(e) => onChange({ ...request, url: e.target.value })}
          placeholder="https://jsonplaceholder.typicode.com/posts/1 atau {{base_url}}/users"
          spellCheck={false}
          aria-label="URL request"
        />
        <button className="btn btn--primary" type="submit" disabled={isSending}>
          <Icon name="send" size={15} />
          {isSending ? 'Mengirim…' : 'Send'}
        </button>
      </div>

      <div className="editor__tabs" role="tablist">
        <button
          type="button"
          role="tab"
          className={activeTab === 'headers' ? 'tab tab--active' : 'tab'}
          aria-selected={activeTab === 'headers'}
          onClick={() => setActiveTab('headers')}
        >
          Headers{enabledHeaderCount > 0 ? ` (${enabledHeaderCount})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          className={activeTab === 'body' ? 'tab tab--active' : 'tab'}
          aria-selected={activeTab === 'body'}
          onClick={() => setActiveTab('body')}
        >
          Body
        </button>
      </div>

      <div className="editor__tab-panel">
        {activeTab === 'headers' ? (
          <div className="kv-editor">
            {request.headers.length === 0 && (
              <p className="kv-editor__empty">Belum ada header. Tambahkan kalau endpoint butuh Authorization, Content-Type, dll.</p>
            )}
            {request.headers.map((header) => (
              <div className="kv-editor__row" key={header.id}>
                <input
                  type="checkbox"
                  checked={header.enabled}
                  onChange={(e) => updateHeader(header.id, { enabled: e.target.checked })}
                  aria-label="Aktifkan header"
                />
                <input
                  className="kv-editor__key"
                  placeholder="Key, mis. Authorization"
                  value={header.key}
                  onChange={(e) => updateHeader(header.id, { key: e.target.value })}
                />
                <input
                  className="kv-editor__value"
                  placeholder="Value, mis. Bearer {{token}}"
                  value={header.value}
                  onChange={(e) => updateHeader(header.id, { value: e.target.value })}
                />
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => removeHeader(header.id)}
                  aria-label="Hapus header ini"
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
            ))}
            <button type="button" className="btn btn--ghost btn--small" onClick={addHeader}>
              <Icon name="plus" size={14} />
              Tambah Header
            </button>
          </div>
        ) : (
          <div className="body-editor">
            {isBodylessMethod && (
              <p className="body-editor__hint">
                <Icon name="alertTriangle" size={13} />
                Method {request.method} tidak mengirim body. Isi di bawah tersimpan di draft tapi diabaikan saat dikirim.
              </p>
            )}
            <textarea
              className="body-editor__textarea"
              value={request.body}
              onChange={(e) => onChange({ ...request, body: e.target.value })}
              placeholder={'{\n  "title": "contoh body JSON"\n}'}
              spellCheck={false}
              aria-label="Body request"
            />
          </div>
        )}
      </div>

      <div className="editor__save-row">
        {savedCollection ? (
          <button type="button" className="btn btn--secondary btn--small" onClick={onSaveExisting}>
            <Icon name="check" size={14} />
            Simpan Perubahan
          </button>
        ) : (
          <>
            <select
              className="editor__save-target"
              value={saveTargetId}
              onChange={(e) => setSaveTargetId(e.target.value)}
              disabled={collections.length === 0}
              aria-label="Simpan ke collection"
            >
              {collections.length === 0 ? (
                <option value="">Buat collection dulu di sidebar →</option>
              ) : (
                collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </select>
            <button
              type="button"
              className="btn btn--secondary btn--small"
              disabled={!saveTargetId}
              onClick={() => onSaveNew(saveTargetId)}
            >
              <Icon name="check" size={14} />
              Simpan ke Collection
            </button>
          </>
        )}
      </div>
    </form>
  )
}
