import type { HttpMethod } from '../models/ApiRequest'

// Setiap method HTTP diberi warna yang konsisten dipakai di seluruh app
// (Request Editor, Collection Sidebar, History Panel) supaya user bisa
// langsung mengenali method dari warnanya tanpa harus membaca teksnya -
// pola yang sama seperti Postman/Insomnia.
const METHOD_CLASS: Record<HttpMethod, string> = {
  GET: 'method-badge method-badge--get',
  POST: 'method-badge method-badge--post',
  PUT: 'method-badge method-badge--put',
  PATCH: 'method-badge method-badge--patch',
  DELETE: 'method-badge method-badge--delete',
}

interface MethodBadgeProps {
  method: HttpMethod
  className?: string
}

export function MethodBadge({ method, className }: MethodBadgeProps) {
  const classes = className ? `${METHOD_CLASS[method]} ${className}` : METHOD_CLASS[method]
  return <span className={classes}>{method}</span>
}
