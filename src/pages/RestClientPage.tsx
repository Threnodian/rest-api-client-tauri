import { useEffect, useState } from 'react'
import { open, save } from '@tauri-apps/plugin-dialog'
import { readTextFile, writeTextFile } from '@tauri-apps/plugin-fs'

import type { ApiRequest } from '../models/ApiRequest'
import { createEmptyApiRequest } from '../models/ApiRequest'
import type { ApiResponse } from '../models/ApiResponse'
import type { Collection } from '../models/Collection'
import type { Environment, EnvironmentVariable } from '../models/Environment'
import type { HistoryEntry } from '../models/HistoryEntry'

import { AppError } from '../errors/AppError'
import { ValidationError } from '../errors/ValidationError'

import { collectionService, environmentService, historyService, requestService } from '../services/container'

import { RequestEditor } from '../components/RequestEditor'
import { ResponseViewer } from '../components/ResponseViewer'
import { CollectionSidebar } from '../components/CollectionSidebar'
import { EnvironmentSelector } from '../components/EnvironmentSelector'
import { HistoryPanel } from '../components/HistoryPanel'
import { Icon } from '../components/Icon'

type SidebarView = 'collections' | 'history' | 'environments'
type Toast = { kind: 'success' | 'error'; message: string }

/** Mengubah error apa pun (AppError ataupun bukan) jadi pesan yang aman ditampilkan ke user. */
function describeError(err: unknown): string {
  if (err instanceof AppError) return err.toUserMessage()
  if (err instanceof Error) return err.message
  return 'Terjadi kesalahan yang tidak diketahui.'
}

/**
 * RestClientPage adalah satu-satunya komponen yang tahu tentang service
 * (RequestService, CollectionService, EnvironmentService, HistoryService).
 * Semua komponen anak (RequestEditor, ResponseViewer, CollectionSidebar,
 * dst) murni presentational: mereka menerima data lewat props dan
 * memberitahu perubahan lewat callback, TANPA pernah memanggil service atau
 * repository secara langsung. Ini yang dimaksud panduan dengan "UI
 * sebaiknya tidak berisi logika panjang seperti parsing response, query
 * database, atau koneksi eksternal."
 */
export function RestClientPage() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [requestsByCollectionId, setRequestsByCollectionId] = useState<Record<string, ApiRequest[]>>({})
  const [environments, setEnvironments] = useState<Environment[]>([])
  const [activeEnvironmentId, setActiveEnvironmentId] = useState<string | null>(null)
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>([])

  const [activeRequest, setActiveRequest] = useState<ApiRequest>(() => createEmptyApiRequest())
  const [activeResponse, setActiveResponse] = useState<ApiResponse | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)

  const [sidebarView, setSidebarView] = useState<SidebarView>('collections')
  const [isLoading, setIsLoading] = useState(true)
  const [toast, setToast] = useState<Toast | null>(null)

  function showToast(kind: Toast['kind'], message: string) {
    setToast({ kind, message })
    window.setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current))
    }, 4000)
  }

  async function refreshCollections() {
    const cols = await collectionService.listCollections()
    setCollections(cols)

    const grouped: Record<string, ApiRequest[]> = {}
    await Promise.all(
      cols.map(async (col) => {
        grouped[col.id] = await collectionService.listRequests(col.id)
      })
    )
    setRequestsByCollectionId(grouped)
  }

  async function refreshEnvironments() {
    setEnvironments(await environmentService.list())
  }

  async function refreshHistory() {
    setHistoryEntries(await historyService.list())
  }

  // Muat semua data tersimpan sekali saat aplikasi pertama kali dibuka.
  useEffect(() => {
    let cancelled = false

    async function loadInitialData() {
      try {
        await Promise.all([refreshCollections(), refreshEnvironments(), refreshHistory()])
      } catch (err) {
        if (!cancelled) showToast('error', describeError(err))
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadInitialData()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Request aktif (draft di Request Editor) ----

  function handleNewRequest() {
    setActiveRequest(createEmptyApiRequest())
    setActiveResponse(null)
    setSendError(null)
  }

  function handleOpenRequest(request: ApiRequest) {
    setActiveRequest(structuredClone(request))
    setActiveResponse(null)
    setSendError(null)
  }

  function handleOpenHistoryEntry(entry: HistoryEntry) {
    setActiveRequest(structuredClone(entry.requestSnapshot))
    setActiveResponse(entry.response)
    setSendError(entry.error)
  }

  async function handleSend() {
    setIsSending(true)
    setSendError(null)
    try {
      const response = await requestService.sendRequest(activeRequest, activeEnvironmentId)
      setActiveResponse(response)
    } catch (err) {
      setActiveResponse(null)
      setSendError(describeError(err))
    } finally {
      setIsSending(false)
      await refreshHistory()
    }
  }

  // ---- Collection & Request tersimpan ----

  async function handleCreateCollection(name: string) {
    try {
      await collectionService.createCollection(name)
      await refreshCollections()
      showToast('success', `Collection "${name}" dibuat.`)
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleRenameCollection(id: string, name: string) {
    try {
      await collectionService.renameCollection(id, name)
      await refreshCollections()
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleDeleteCollection(id: string) {
    try {
      await collectionService.deleteCollection(id)
      if (activeRequest.collectionId === id) handleNewRequest()
      await refreshCollections()
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleRenameRequest(request: ApiRequest, name: string) {
    try {
      await collectionService.renameRequest(request, name)
      if (activeRequest.id === request.id) {
        setActiveRequest((prev) => ({ ...prev, name }))
      }
      await refreshCollections()
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleDeleteRequest(request: ApiRequest) {
    try {
      await collectionService.deleteRequest(request)
      if (activeRequest.id === request.id) handleNewRequest()
      await refreshCollections()
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleSaveNewRequest(collectionId: string) {
    if (!collectionId) {
      showToast('error', 'Pilih collection tujuan terlebih dahulu.')
      return
    }
    try {
      const saved = await collectionService.saveNewRequestToCollection(collectionId, activeRequest)
      setActiveRequest(saved)
      await refreshCollections()
      showToast('success', 'Request disimpan ke collection.')
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleSaveExistingRequest() {
    try {
      await collectionService.updateRequest(activeRequest)
      await refreshCollections()
      showToast('success', 'Perubahan disimpan.')
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  // ---- Environment ----

  async function handleCreateEnvironment(name: string) {
    try {
      await environmentService.create(name)
      await refreshEnvironments()
      showToast('success', `Environment "${name}" dibuat.`)
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleRenameEnvironment(id: string, name: string) {
    try {
      await environmentService.rename(id, name)
      await refreshEnvironments()
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleDeleteEnvironment(id: string) {
    try {
      await environmentService.remove(id)
      if (activeEnvironmentId === id) setActiveEnvironmentId(null)
      await refreshEnvironments()
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleUpdateEnvironmentVariables(id: string, variables: EnvironmentVariable[]) {
    try {
      await environmentService.setVariables(id, variables)
      await refreshEnvironments()
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  // ---- History ----

  async function handleClearHistory() {
    try {
      await historyService.clear()
      await refreshHistory()
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  // ---- Import / Export (pakai dialog native OS lewat @tauri-apps/plugin-dialog) ----

  async function handleExport() {
    try {
      const payload = await collectionService.exportAll()
      const targetPath = await save({
        title: 'Export Collection',
        defaultPath: 'rest-api-client-export.json',
        filters: [{ name: 'JSON', extensions: ['json'] }],
      })
      if (!targetPath) return // user membatalkan dialog

      await writeTextFile(targetPath, JSON.stringify(payload, null, 2))
      showToast('success', 'Collection berhasil di-export.')
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  async function handleImport() {
    try {
      const sourcePath = await open({
        title: 'Import Collection',
        multiple: false,
        filters: [{ name: 'JSON', extensions: ['json'] }],
      })
      if (!sourcePath || Array.isArray(sourcePath)) return // user membatalkan dialog

      const content = await readTextFile(sourcePath)

      let rawData: unknown
      try {
        rawData = JSON.parse(content)
      } catch {
        throw new ValidationError('File yang dipilih bukan JSON yang valid.')
      }

      await collectionService.importAll(rawData)
      await Promise.all([refreshCollections(), refreshEnvironments()])
      showToast('success', 'Collection berhasil di-import.')
    } catch (err) {
      showToast('error', describeError(err))
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="sidebar__brand-mark" aria-hidden="true">
            ›_
          </span>
          <div>
            <p className="sidebar__brand-title">REST API Client</p>
            <p className="sidebar__brand-subtitle">Early Bird · TypeScript + Tauri</p>
          </div>
        </div>

        <nav className="sidebar__tabs">
          <button
            type="button"
            className={sidebarView === 'collections' ? 'sidebar__tab sidebar__tab--active' : 'sidebar__tab'}
            onClick={() => setSidebarView('collections')}
          >
            <Icon name="folder" size={15} />
            Collections
          </button>
          <button
            type="button"
            className={sidebarView === 'history' ? 'sidebar__tab sidebar__tab--active' : 'sidebar__tab'}
            onClick={() => setSidebarView('history')}
          >
            <Icon name="history" size={15} />
            History
          </button>
          <button
            type="button"
            className={sidebarView === 'environments' ? 'sidebar__tab sidebar__tab--active' : 'sidebar__tab'}
            onClick={() => setSidebarView('environments')}
          >
            <Icon name="globe" size={15} />
            Env
          </button>
        </nav>

        <div className="sidebar__content">
          {sidebarView === 'collections' && (
            <CollectionSidebar
              collections={collections}
              requestsByCollectionId={requestsByCollectionId}
              activeRequestId={activeRequest.id}
              onCreateCollection={handleCreateCollection}
              onRenameCollection={handleRenameCollection}
              onDeleteCollection={handleDeleteCollection}
              onOpenRequest={handleOpenRequest}
              onRenameRequest={handleRenameRequest}
              onDeleteRequest={handleDeleteRequest}
              onExport={handleExport}
              onImport={handleImport}
            />
          )}
          {sidebarView === 'history' && (
            <HistoryPanel entries={historyEntries} onOpen={handleOpenHistoryEntry} onClear={handleClearHistory} />
          )}
          {sidebarView === 'environments' && (
            <EnvironmentSelector
              environments={environments}
              activeEnvironmentId={activeEnvironmentId}
              onSelect={setActiveEnvironmentId}
              onCreate={handleCreateEnvironment}
              onRename={handleRenameEnvironment}
              onDelete={handleDeleteEnvironment}
              onUpdateVariables={handleUpdateEnvironmentVariables}
            />
          )}
        </div>
      </aside>

      <main className="workspace">
        <header className="workspace__topbar">
          <button type="button" className="btn btn--ghost btn--small" onClick={handleNewRequest}>
            <Icon name="plus" size={14} />
            Request Baru
          </button>
          <label className="env-quick-select env-quick-select--compact">
            <Icon name="globe" size={14} />
            <select
              value={activeEnvironmentId ?? ''}
              onChange={(e) => setActiveEnvironmentId(e.target.value || null)}
              aria-label="Pilih environment aktif"
            >
              <option value="">Tanpa Environment</option>
              {environments.map((env) => (
                <option key={env.id} value={env.id}>
                  {env.name}
                </option>
              ))}
            </select>
          </label>
        </header>

        <section className="workspace__composer">
          <RequestEditor
            request={activeRequest}
            collections={collections}
            isSending={isSending}
            onChange={setActiveRequest}
            onSend={handleSend}
            onSaveNew={handleSaveNewRequest}
            onSaveExisting={handleSaveExistingRequest}
          />
        </section>

        <section className="workspace__response">
          <ResponseViewer response={activeResponse} error={sendError} isSending={isSending} />
        </section>
      </main>

      {toast && (
        <div className={`toast toast--${toast.kind}`} role="status">
          <Icon name={toast.kind === 'success' ? 'check' : 'alertTriangle'} size={15} />
          {toast.message}
        </div>
      )}

      {isLoading && (
        <div className="loading-overlay">
          <Icon name="refresh" size={22} className="icon-spin" />
          <p>Memuat data tersimpan…</p>
        </div>
      )}
    </div>
  )
}
