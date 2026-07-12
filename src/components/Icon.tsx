// Kumpulan kecil ikon SVG inline (stroke, 24x24, pakai currentColor supaya
// warnanya otomatis ikut CSS `color` dari elemen pembungkusnya). Dibuat
// sendiri (bukan pakai library icon) supaya proyek tidak menambah dependency
// hanya untuk beberapa ikon sederhana - sejalan dengan arahan tutorial:
// "menggunakan library berat tanpa memahami kebutuhan" masuk daftar yang
// sebaiknya dihindari.

export type IconName =
  | 'chevronRight'
  | 'chevronDown'
  | 'trash'
  | 'pencil'
  | 'plus'
  | 'x'
  | 'send'
  | 'download'
  | 'upload'
  | 'refresh'
  | 'check'
  | 'alertTriangle'
  | 'history'
  | 'globe'
  | 'folder'

const ICON_PATHS: Record<IconName, string> = {
  chevronRight: 'M9 6l6 6-6 6',
  chevronDown: 'M6 9l6 6 6-6',
  trash: 'M4 7h16M9 7V4h6v3m-8 0 1 13a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-13',
  pencil: 'M12 20h9M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z',
  plus: 'M12 5v14M5 12h14',
  x: 'M18 6 6 18M6 6l12 12',
  send: 'M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z',
  download: 'M12 3v12m0 0 4-4m-4 4-4-4M4 19h16',
  upload: 'M12 21V9m0 0 4 4m-4-4-4 4M4 5h16',
  refresh: 'M3 12a9 9 0 0 1 15.3-6.7M21 12a9 9 0 0 1-15.3 6.7M3 4v5h5M21 20v-5h-5',
  check: 'M5 12l4 4 10-10',
  alertTriangle: 'M12 9v4m0 4h.01M10.3 3.9 2.6 17a1.6 1.6 0 0 0 1.4 2.5h16a1.6 1.6 0 0 0 1.4-2.5L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z',
  history: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l4 2',
  globe: 'M12 3a15 15 0 0 0 0 18M12 3a15 15 0 0 1 0 18M3 12h18M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
}

interface IconProps {
  name: IconName
  size?: number
  className?: string
}

export function Icon({ name, size = 18, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  )
}
