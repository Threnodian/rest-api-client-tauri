import type { HistoryEntry } from '../models/HistoryEntry'
import { MethodBadge } from './MethodBadge'
import { StatusBadge } from './StatusBadge'
import { Icon } from './Icon'

interface HistoryPanelProps {
  entries: HistoryEntry[]
  onOpen: (entry: HistoryEntry) => void
  onClear: () => void
}

export function HistoryPanel({ entries, onOpen, onClear }: HistoryPanelProps) {
  return (
    <div className="sidebar-panel">
      <div className="sidebar-panel__header">
        <h2>History ({entries.length})</h2>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          onClick={onClear}
          disabled={entries.length === 0}
          title="Hapus semua history"
        >
          <Icon name="trash" size={16} />
        </button>
      </div>

      {entries.length === 0 && (
        <p className="sidebar-panel__empty">
          Belum ada request yang dikirim. Riwayat 50 request terakhir akan muncul di sini secara otomatis.
        </p>
      )}

      <ul className="history-list">
        {entries.map((entry) => (
          <li key={entry.id}>
            <button type="button" className="history-list__row" onClick={() => onOpen(entry)}>
              <div className="history-list__top">
                <MethodBadge method={entry.requestSnapshot.method} />
                <span className="history-list__url" title={entry.requestSnapshot.url}>
                  {entry.requestSnapshot.url || '(URL kosong)'}
                </span>
              </div>
              <div className="history-list__bottom">
                {entry.response ? (
                  <StatusBadge status={entry.response.status} />
                ) : (
                  <span className="status-badge status-badge--client-error">
                    <Icon name="alertTriangle" size={11} />
                    gagal
                  </span>
                )}
                <span className="history-list__time">{new Date(entry.sentAt).toLocaleTimeString('id-ID')}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
