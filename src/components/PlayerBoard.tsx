import { WALL_PATTERN, type PlayerBoard } from '../game/types'
import { StartingMarker, Tile } from './Tile'

const FLOOR_PENALTIES = [-1, -1, -2, -2, -2, -3, -3]

type PlayerBoardViewProps = {
  board: PlayerBoard
  name: string
  compact?: boolean
  highlight?: boolean
  selectableLines?: number[]
  onSelectLine?: (lineIndex: number) => void
  isCurrent?: boolean
  onSelectFloor?: () => void
  floorSelectable?: boolean
}

export function PlayerBoardView({ board, name, compact, highlight, selectableLines, onSelectLine, isCurrent, onSelectFloor, floorSelectable }: PlayerBoardViewProps) {
  const picking = Boolean(onSelectLine && selectableLines)
  const tileSize = compact ? 22 : 26
  const floorSize = compact ? 20 : 24
  return (
    <div className={`player-board${compact ? ' compact' : ''}${highlight ? ' highlight' : ''}${isCurrent ? ' current' : ''}`} data-testid="player-board">
      <div className="player-board-header">
        <h3>{name}{isCurrent ? <span className="turn-dot" title="Current turn"> ● to play</span> : null}</h3>
        <span className="score">{board.score} pts</span>
      </div>
      <div className="board-labels" aria-hidden="true"><span>Pattern lines</span><span>Wall</span></div>
      <div className="board-rows">
        {board.patternLines.map((line, row) => {
          const canPick = selectableLines?.includes(row)
          const slotOffset = 5 - (row + 1)
          return (
            <div key={row} className={`board-row${canPick ? ' selectable' : ''}${picking && !canPick ? ' dimmed' : ''}`}>
              <button type="button" className="pattern-line-hit" disabled={!canPick} onClick={() => onSelectLine?.(row)} aria-label={`Place on pattern line ${row + 1}`}>
                {Array.from({ length: 5 }, (_, col) => {
                  if (col < slotOffset) return <span key={col} className="pattern-spacer" aria-hidden="true" />
                  const slot = col - slotOffset
                  return (<span key={col} className={`pattern-slot${slot < line.tiles ? ' filled' : ''}`}>{slot < line.tiles && line.color ? <Tile color={line.color} size={tileSize} /> : null}</span>)
                })}
              </button>
              <span className="board-row-gap" aria-hidden="true" />
              {board.wall[row].map((filled, colIndex) => {
                const color = WALL_PATTERN[row][colIndex]
                return (<span key={colIndex} className={`wall-cell${filled ? ' filled' : ' ghost'}`} data-wall-color={color}><Tile color={color} size={tileSize} faded={!filled} /></span>)
              })}
            </div>
          )
        })}
      </div>
      <div className={`floor-line${floorSelectable ? ' selectable' : ''}`}>
        <span className="floor-label">Floor</span>
        <button type="button" className="floor-hit" disabled={!floorSelectable} onClick={onSelectFloor} aria-label="Place tiles on the floor line">
          <span className="floor-slots">
            {board.hasStartingMarker ? <StartingMarker size={floorSize} /> : null}
            {board.floorLine.map((color, index) => (<span key={index} className="floor-slot"><Tile color={color} size={floorSize} /><span className="floor-pen">{FLOOR_PENALTIES[index] ?? -3}</span></span>))}
            {Array.from({ length: Math.max(0, 7 - board.floorLine.length - (board.hasStartingMarker ? 1 : 0)) }, (_, i) => {
              const idx = board.floorLine.length + (board.hasStartingMarker ? 1 : 0) + i
              return (<span key={`e${i}`} className="floor-slot empty"><span className="floor-pen">{FLOOR_PENALTIES[idx] ?? ''}</span></span>)
            })}
          </span>
          {floorSelectable ? <span className="floor-cta">Tap to place here</span> : null}
        </button>
      </div>
    </div>
  )
}
