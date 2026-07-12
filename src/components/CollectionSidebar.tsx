import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Collection } from '../models/Collection'
import type { ApiRequest } from '../models/ApiRequest'
import { MethodBadge } from './MethodBadge'
import { Icon } from './Icon'

interface CollectionSidebarProps {
  collections: Collection[]
  requestsByCollectionId: Record<string, ApiRequest[]>
  activeRequestId: string
  onCreateCollection: (name: string) => void
  onRenameCollection: (id: string, name: string) => void
  onDeleteCollection: (id: string) => void
  onOpenRequest: (request: ApiRequest) => void
  onRenameRequest: (request: ApiRequest, name: string) => void
  onDeleteRequest: (request: ApiRequest) => void
  onExport: () => void
  onImport: () => void
}

export function CollectionSidebar({
  collections,
  requestsByCollectionId,
  activeRequestId,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onOpenRequest,
  onRenameRequest,
  onDeleteRequest,
  onExport,
  onImport,
}: CollectionSidebarProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [newCollectionName, setNewCollectionName] = useState('')
  const [renamingCollectionId, setRenamingCollectionId] = useState<string | null>(null)
  const [renamingRequestId, setRenamingRequestId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleCreateSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = newCollectionName.trim()
    if (!trimmed) return
    onCreateCollection(trimmed)
    setNewCollectionName('')
  }

  function startRenamingCollection(collection: Collection) {
    setRenamingCollectionId(collection.id)
    setRenamingRequestId(null)
    setRenameDraft(collection.name)
  }

  function startRenamingRequest(request: ApiRequest) {
    setRenamingRequestId(request.id)
    setRenamingCollectionId(null)
    setRenameDraft(request.name)
  }

  function commitRename() {
    const trimmed = renameDraft.trim()
    if (trimmed) {
      if (renamingCollectionId) {
        onRenameCollection(renamingCollectionId, trimmed)
      }
      if (renamingRequestId) {
        const request = findRequestById(requestsByCollectionId, renamingRequestId)
        if (request) onRenameRequest(request, trimmed)
      }
    }
    setRenamingCollectionId(null)
    setRenamingRequestId(null)
  }

  function cancelRename() {
    setRenamingCollectionId(null)
    setRenamingRequestId(null)
  }

  return (
    <div className="sidebar-panel">
      <div className="sidebar-panel__header">
        <h2>Collections</h2>
        <div className="sidebar-panel__actions">
          <button type="button" className="icon-btn" onClick={onImport} title="Import collection dari file JSON">
            <Icon name="upload" size={16} />
          </button>
          <button type="button" className="icon-btn" onClick={onExport} title="Export semua collection ke file JSON">
            <Icon name="download" size={16} />
          </button>
        </div>
      </div>

      <form className="sidebar-panel__create-form" onSubmit={handleCreateSubmit}>
        <input
          value={newCollectionName}
          onChange={(e) => setNewCollectionName(e.target.value)}
          placeholder="Nama collection baru…"
          aria-label="Nama collection baru"
        />
        <button
          type="submit"
          className="icon-btn icon-btn--accent"
          aria-label="Buat collection"
          disabled={!newCollectionName.trim()}
        >
          <Icon name="plus" size={16} />
        </button>
      </form>

      {collections.length === 0 && (
        <p className="sidebar-panel__empty">
          Belum ada collection. Buat satu di atas, lalu simpan request dari Request Editor ke sana.
        </p>
      )}

      <ul className="collection-list">
        {collections.map((collection) => {
          const isExpanded = expandedIds.has(collection.id)
          const requests = requestsByCollectionId[collection.id] ?? []
          const isRenamingCollection = renamingCollectionId === collection.id

          return (
            <li key={collection.id} className="collection-list__item">
              <div className="collection-list__row">
                <button
                  type="button"
                  className="collection-list__toggle"
                  onClick={() => toggleExpanded(collection.id)}
                  aria-expanded={isExpanded}
                >
                  <Icon name={isExpanded ? 'chevronDown' : 'chevronRight'} size={15} />
                  <Icon name="folder" size={15} />
                  {isRenamingCollection ? (
                    <input
                      autoFocus
                      className="inline-rename-input"
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={commitRename}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename()
                        if (e.key === 'Escape') cancelRename()
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="collection-list__name">
                      {collection.name} <span className="collection-list__count">({requests.length})</span>
                    </span>
                  )}
                </button>
                <div className="collection-list__row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => startRenamingCollection(collection)}
                    aria-label="Rename collection"
                  >
                    <Icon name="pencil" size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => onDeleteCollection(collection.id)}
                    aria-label="Hapus collection"
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <ul className="request-list">
                  {requests.length === 0 && (
                    <li className="request-list__empty">Belum ada request tersimpan di sini.</li>
                  )}
                  {requests.map((request) => {
                    const isRenamingThis = renamingRequestId === request.id
                    const isActive = request.id === activeRequestId
                    return (
                      <li
                        key={request.id}
                        className={
                          isActive ? 'request-list__item request-list__item--active' : 'request-list__item'
                        }
                      >
                        <button type="button" className="request-list__open" onClick={() => onOpenRequest(request)}>
                          <MethodBadge method={request.method} />
                          {isRenamingThis ? (
                            <input
                              autoFocus
                              className="inline-rename-input"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              onBlur={commitRename}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitRename()
                                if (e.key === 'Escape') cancelRename()
                              }}
                              onClick={(e) => e.stopPropagation()}
                            />
                          ) : (
                            <span className="request-list__name">{request.name}</span>
                          )}
                        </button>
                        <div className="request-list__row-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => startRenamingRequest(request)}
                            aria-label="Rename request"
                          >
                            <Icon name="pencil" size={13} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn--danger"
                            onClick={() => onDeleteRequest(request)}
                            aria-label="Hapus request"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function findRequestById(map: Record<string, ApiRequest[]>, id: string): ApiRequest | undefined {
  for (const list of Object.values(map)) {
    const found = list.find((r) => r.id === id)
    if (found) return found
  }
  return undefined
}
