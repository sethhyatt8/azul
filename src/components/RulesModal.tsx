import { useEffect, useRef } from 'react'
import { Tile } from './Tile'
import { TILE_COLORS } from '../game/types'

export function RulesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    ref.current?.querySelector<HTMLElement>('button')?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div ref={ref} className="modal" role="dialog" aria-modal="true" aria-labelledby="rules-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 id="rules-title">How to play Azul</h2>
          <button type="button" className="btn ghost compact" onClick={onClose} aria-label="Close rules">Close ✕</button>
        </div>
        <div className="modal-body">
          <section><h3>Goal</h3><p>Draft colorful tiles, fill pattern lines, and move completed lines onto your wall. The player with the most points when someone finishes a full horizontal wall row wins.</p></section>
          <section><h3>The five tiles</h3><p>Each color has its own pattern, so you can tell them apart even without color:</p>
            <div className="rules-tiles">{TILE_COLORS.map((c) => (<span key={c} className="rules-tile"><Tile color={c} size={36} /><span>{c}</span></span>))}</div>
          </section>
          <section><h3>1 · Drafting</h3><p>On your turn, pick a factory plate (or the center pot) and take <strong>all tiles of one color</strong> there. The rest of that factory's tiles spill into the center. The first player to take from the center each round also takes the <strong>1</strong> first-player marker — it sits on their floor and costs 1 point, but they start the next round.</p></section>
          <section><h3>2 · Pattern lines</h3><p>Place the tiles you took on one pattern line (rows hold 1–5 tiles). A line can hold only one color, and you can't place a color that's already on your wall in that row. Overflow tiles fall to your floor line. If no pattern line can hold that color, all the tiles go to your floor.</p></section>
          <section><h3>3 · Wall tiling &amp; scoring</h3><p>When every factory and the center are empty, the round ends. Each full pattern line moves one tile to its printed spot on the wall. Score <strong>1 point plus 1 per touching tile in its row and column</strong> — a lone tile scores 1, a tile joining a row of 3 and a column of 2 scores 5, and so on. The other tiles from that line are discarded.</p></section>
          <section><h3>Floor penalties</h3><p>Each tile left on your floor costs points, left to right: <strong>−1, −1, −2, −2, −2, −3, −3</strong>. The first-player marker counts as one floor tile. Your score never drops below zero.</p></section>
          <section><h3>End of the game</h3><p>The game ends after the round in which someone completes a horizontal wall row. Final bonuses: <strong>+2</strong> per completed row, <strong>+7</strong> per completed column, <strong>+10</strong> per color you've placed all five of. Most points wins; ties share the win.</p></section>
        </div>
      </div>
    </div>
  )
}
