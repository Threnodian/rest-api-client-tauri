import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Environment, EnvironmentVariable } from '../models/Environment'
import { Icon } from './Icon'

interface EnvironmentSelectorProps {
  environments: Environment[]
  activeEnvironmentId: string | null
  onSelect: (id: string | null) => void
  onCreate: (name: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
  onUpdateVariables: (id: string, variables: EnvironmentVariable[]) => void
}

export function EnvironmentSelector({
  environments,
  activeEnvironmentId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
  onUpdateVariables,
}: EnvironmentSelectorProps) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')

  const editingEnvironment = environments.find((e) => e.id === editingId) ?? null

  function handleCreateSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    onCreate(trimmed)
    setNewName('')
  }

  function startRename(env: Environment) {
    setRenamingId(env.id)
    setRenameDraft(env.name)
  }

  function commitRename() {
    const trimmed = renameDraft.trim()
    if (renamingId && trimmed) onRename(renamingId, trimmed)
    setRenamingId(null)
  }

  function updateVariableRow(index: number, patch: Partial<EnvironmentVariable>) {
    if (!editingEnvironment) return
    const next = editingEnvironment.variables.map((v, i) => (i === index ? { ...v, ...patch } : v))
    onUpdateVariables(editingEnvironment.id, next)
  }

  function addVariableRow() {
    if (!editingEnvironment) return
    onUpdateVariables(editingEnvironment.id, [...editingEnvironment.variables, { key: '', value: '', enabled: true }])
  }

  function removeVariableRow(index: number) {
    if (!editingEnvironment) return
    onUpdateVariables(
      editingEnvironment.id,
      editingEnvironment.variables.filter((_, i) => i !== index)
    )
  }

  return (
    <div className="sidebar-panel">
      <div className="sidebar-panel__header">
        <h2>Environments</h2>
      </div>

      <label className="env-quick-select">
        <span>Environment aktif</span>
        <select value={activeEnvironmentId ?? ''} onChange={(e) => onSelect(e.target.value || null)}>
          <option value="">Tanpa Environment</option>
          {environments.map((env) => (
            <option key={env.id} value={env.id}>
              {env.name}
            </option>
          ))}
        </select>
      </label>

      <form className="sidebar-panel__create-form" onSubmit={handleCreateSubmit}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nama environment baru (mis. Staging)…"
          aria-label="Nama environment baru"
        />
        <button
          type="submit"
          className="icon-btn icon-btn--accent"
          disabled={!newName.trim()}
          aria-label="Buat environment"
        >
          <Icon name="plus" size={16} />
        </button>
      </form>

      {environments.length === 0 && (
        <p className="sidebar-panel__empty">
          Belum ada environment. Buat satu untuk menyimpan variabel seperti base_url atau api_key.
        </p>
      )}

      <ul className="collection-list">
        {environments.map((env) => {
          const isEditingVariables = editingId === env.id
          const isRenaming = renamingId === env.id
          const activeVarCount = env.variables.filter((v) => v.enabled).length

          return (
            <li key={env.id} className="collection-list__item">
              <div className="collection-list__row">
                <button
                  type="button"
                  className="collection-list__toggle"
                  onClick={() => setEditingId(isEditingVariables ? null : env.id)}
                  aria-expanded={isEditingVariables}
                >
                  <Icon name={isEditingVariables ? 'chevronDown' : 'chevronRight'} size={15} />
                  {isRenaming ? (
                    <input
                      autoFocus
                      className="inline-rename-input"
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={commitRename}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename()
                        if (e.key === 'Escape') setRenamingId(null)
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="collection-list__name">
                      {env.name} <span className="collection-list__count">({activeVarCount} var)</span>
                    </span>
                  )}
                </button>
                <div className="collection-list__row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => startRename(env)}
                    aria-label="Rename environment"
                  >
                    <Icon name="pencil" size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => onDelete(env.id)}
                    aria-label="Hapus environment"
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </div>

              {isEditingVariables && (
                <div className="kv-editor kv-editor--nested">
                  {env.variables.length === 0 && (
                    <p className="kv-editor__empty">Belum ada variabel. Tambahkan mis. base_url, api_key.</p>
                  )}
                  {env.variables.map((variable, index) => (
                    <div className="kv-editor__row" key={index}>
                      <input
                        type="checkbox"
                        checked={variable.enabled}
                        onChange={(e) => updateVariableRow(index, { enabled: e.target.checked })}
                        aria-label="Aktifkan variabel"
                      />
                      <input
                        className="kv-editor__key"
                        placeholder="key, mis. base_url"
                        value={variable.key}
                        onChange={(e) => updateVariableRow(index, { key: e.target.value })}
                      />
                      <input
                        className="kv-editor__value"
                        placeholder="value"
                        value={variable.value}
                        onChange={(e) => updateVariableRow(index, { value: e.target.value })}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => removeVariableRow(index)}
                        aria-label="Hapus variabel"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  ))}
                  <button type="button" className="btn btn--ghost btn--small" onClick={addVariableRow}>
                    <Icon name="plus" size={13} />
                    Tambah Variabel
                  </button>
                  <p className="kv-editor__hint">
                    Pakai di URL / header / body dengan menulis <code>{'{{key}}'}</code>.
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
