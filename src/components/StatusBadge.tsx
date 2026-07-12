import { categorizeStatus } from '../models/ApiResponse'

const CATEGORY_CLASS: Record<ReturnType<typeof categorizeStatus>, string> = {
  success: 'status-badge status-badge--success',
  redirect: 'status-badge status-badge--redirect',
  clientError: 'status-badge status-badge--client-error',
  serverError: 'status-badge status-badge--server-error',
  unknown: 'status-badge status-badge--unknown',
}

interface StatusBadgeProps {
  status: number
  statusText?: string
}

export function StatusBadge({ status, statusText }: StatusBadgeProps) {
  const category = categorizeStatus(status)
  return (
    <span className={CATEGORY_CLASS[category]}>
      {status}
      {statusText ? ` ${statusText}` : ''}
    </span>
  )
}
