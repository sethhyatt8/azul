import type { Factory } from '../game/types'
import type { TileColor } from '../game/types'
import { StartingMarker, Tile } from './Tile'

type FactoryDisplayProps = {
  factories: Factory[]
  center: TileColor[]
  centerHasStartingMarker: boolean
  interactive: boolean
  selectedFactoryIndex: number | null
  onSelectFactory?: (factoryIndex: number) => void
  onSelectCenter?: () => void
}

export function FactoryDisplay({ factories, center, centerHasStartingMarker, interactive, selectedFactoryIndex, onSelectFactory, onSelectCenter }: FactoryDisplayProps) {
  return (
    <div className="factory-area">
      <p className="hint factory-hint">Tap a plate or the center pot.</p>
      <div className="factory-grid">
        {factories.map((factory, index) => (
          <button key={index} type="button" className={`factory${selectedFactoryIndex === index ? ' selected' : ''}${factory.length === 0 ? ' cleared' : ''}`} disabled={!interactive || factory.length === 0} onClick={() => onSelectFactory?.(index)} aria-label={`Factory ${index + 1}${factory.length === 0 ? ', empty' : ''}`}>
            <span className="factory-num">{index + 1}</span>
            {factory.length === 0 ? <span className="factory-empty">Empty</span> : factory.map((color, tileIndex) => <Tile key={`${index}-${tileIndex}`} color={color} size={24} />)}
          </button>
        ))}
      </div>
      <div className="center-pool">
        <h3>Center pot</h3>
        {centerHasStartingMarker ? (<p className="hint center-marker-hint">First from center gets the <strong>1</strong> marker (−1 floor, starts next round).</p>) : null}
        <button type="button" className={`center-tiles center-select${selectedFactoryIndex === -1 ? ' selected' : ''}`} disabled={!interactive || (center.length === 0 && !centerHasStartingMarker)} onClick={() => onSelectCenter?.()} aria-label="Center pot">
          {centerHasStartingMarker ? <StartingMarker /> : null}
          {center.length === 0 && !centerHasStartingMarker ? <span className="factory-empty">Empty</span> : center.map((color, index) => <Tile key={`center-${index}`} color={color} size={24} />)}
        </button>
      </div>
    </div>
  )
}
