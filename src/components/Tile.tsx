import type { TileColor } from '../game/types'

const LABELS: Record<TileColor, string> = {
  blue: 'Blue diamond tile',
  yellow: 'Yellow sun tile',
  red: 'Red triangle tile',
  black: 'Black cross tile',
  white: 'White star tile',
}

// Distinct geometric pattern per color so tiles stay readable without relying on hue alone.
function Pattern({ color }: { color: TileColor }) {
  switch (color) {
    case 'blue':
      return (<><rect width="100" height="100" fill="#1d5fae" /><path d="M50 8 L92 50 L50 92 L8 50 Z" fill="none" stroke="#bcd8f5" strokeWidth="7" /><path d="M50 28 L72 50 L50 72 L28 50 Z" fill="#7fb2e5" /><circle cx="50" cy="50" r="7" fill="#eaf3fd" /></>)
    case 'yellow':
      return (<><rect width="100" height="100" fill="#d9a514" /><circle cx="50" cy="50" r="19" fill="#ffe27a" stroke="#8a5f00" strokeWidth="4" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (<line key={a} x1="50" y1="50" x2={50 + 38 * Math.cos((a * Math.PI) / 180)} y2={50 + 38 * Math.sin((a * Math.PI) / 180)} stroke="#8a5f00" strokeWidth="5" />))}<circle cx="50" cy="50" r="8" fill="#8a5f00" /></>)
    case 'red':
      return (<><rect width="100" height="100" fill="#b5362c" /><path d="M50 10 L90 86 L10 86 Z" fill="none" stroke="#ffd9c9" strokeWidth="7" strokeLinejoin="round" /><path d="M50 36 L72 78 L28 78 Z" fill="#e88a6e" /><circle cx="50" cy="66" r="6" fill="#fff1e6" /></>)
    case 'black':
      return (<><rect width="100" height="100" fill="#23272e" /><path d="M14 14 L86 86 M86 14 L14 86" stroke="#d7dee8" strokeWidth="9" strokeLinecap="round" /><rect x="36" y="36" width="28" height="28" fill="#f2f5f9" /><rect x="44" y="44" width="12" height="12" fill="#23272e" /></>)
    case 'white':
      return (<><rect width="100" height="100" fill="#e9e2d2" /><path d="M50 6 L60 36 L92 36 L66 55 L76 88 L50 68 L24 88 L34 55 L8 36 L40 36 Z" fill="#2f6db0" stroke="#173d63" strokeWidth="3" strokeLinejoin="round" /><circle cx="50" cy="50" r="7" fill="#d9a514" /></>)
  }
}

type TileProps = {
  color: TileColor
  size?: number
  onClick?: () => void
  selected?: boolean
  faded?: boolean
}

export function Tile({ color, size = 28, onClick, selected, faded }: TileProps) {
  const cls = `tile tile-${color}${selected ? ' selected' : ''}${faded ? ' faded' : ''}`
  const svg = (
    <svg className="tile-art" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={LABELS[color]}>
      <Pattern color={color} />
      <rect x="2" y="2" width="96" height="96" rx="10" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="3" />
      <path d="M8 22 Q50 4 92 20 L92 34 Q50 18 8 34 Z" fill="rgba(255,255,255,0.18)" />
    </svg>
  )
  if (onClick) {
    return (<button type="button" className={cls} data-size={size} onClick={onClick} title={LABELS[color]} aria-label={LABELS[color]}>{svg}</button>)
  }
  return (<span className={cls} data-size={size} title={LABELS[color]}>{svg}</span>)
}

export function StartingMarker({ size = 28 }: { size?: number }) {
  return (
    <span className="starting-marker" data-size={size} title="First-player marker (-1 on the floor at round end)">
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="First-player marker">
        <circle cx="50" cy="50" r="44" fill="#fdf6d8" stroke="#8a5f00" strokeWidth="6" />
        <text x="50" y="64" textAnchor="middle" fontSize="44" fontWeight="700" fill="#8a5f00">1</text>
      </svg>
    </span>
  )
}
