import { applyDraft, startGame, validDraftMoves, validPlacementLines, type DraftMove } from './engine'
import type { GameState, TileColor } from './types'

export type LocalPlayer = { id: string; name: string; isAI: boolean }
export type LocalGame = { players: LocalPlayer[]; game: GameState; log: string[]; passes: number }

const NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4']

export function makeLocalPlayers(count: number, vsAI: boolean): LocalPlayer[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `local-${i + 1}`,
    name: vsAI && i > 0 ? `Computer ${i}` : NAMES[i],
    isAI: vsAI && i > 0,
  }))
}

export function createLocalGame(players: LocalPlayer[]): LocalGame {
  const game = startGame(players.map((p) => p.id))
  const first = players.find((p) => p.id === game.playerOrder[game.currentPlayerIndex])
  return { players, game, log: [`Round 1 started. ${first?.name ?? 'Someone'} goes first.`], passes: 0 }
}

export function currentLocalPlayer(g: LocalGame): LocalPlayer {
  const id = g.game.playerOrder[g.game.currentPlayerIndex]
  return g.players.find((p) => p.id === id) ?? g.players[0]
}

function describe(players: LocalPlayer[], playerId: string, move: DraftMove, count: number): string {
  const name = players.find((p) => p.id === playerId)?.name ?? 'Player'
  const src = move.source === 'center' ? 'the center' : `factory ${move.factoryIndex !== undefined ? move.factoryIndex + 1 : ''}`.trim()
  const dest = move.lineIndex === null ? 'the floor' : `pattern line ${move.lineIndex + 1}`
  return `${name} took ${count} ${move.color} from ${src} → ${dest}.`
}

// Count tiles a move would take, for the log line.
function takenCount(game: GameState, move: DraftMove): number {
  if (move.source === 'center') return game.center.filter((t) => t === move.color).length
  const f = game.factories[move.factoryIndex ?? -1] ?? []
  return f.filter((t) => t === move.color).length
}

export function applyLocalMove(g: LocalGame, move: DraftMove): LocalGame | { error: string } {
  const playerId = g.game.playerOrder[g.game.currentPlayerIndex]
  const count = takenCount(g.game, move)
  const prevRound = g.game.round
  const next = applyDraft(g.game, playerId, move)
  if ('error' in next) return next
  const log = [...g.log, describe(g.players, playerId, move, count)]
  if (next.round !== prevRound) log.push(`Round ${prevRound} scored. Round ${next.round} begins.`)
  if (next.phase === 'gameOver') log.push('Game over!')
  return { ...g, game: next, log: log.slice(-30) }
}

// Very small helper: rows where placing scores more next round end are preferred; floor is last resort.
export function pickAiMove(game: GameState, playerId: string): DraftMove | null {
  const picks = validDraftMoves(game, playerId)
  if (picks.length === 0) return null
  const board = game.boards[playerId]
  let best: DraftMove | null = null
  let bestScore = -Infinity
  for (const pick of picks) {
    const lines = validPlacementLines(board, pick.color as TileColor)
    const count = takenCount(game, { ...pick, lineIndex: null })
    if (lines.length === 0) {
      const s = -5 - count
      if (s > bestScore) { bestScore = s; best = { ...pick, lineIndex: null } }
      continue
    }
    for (const line of lines) {
      const cap = line + 1
      const cur = board.patternLines[line]
      const fill = Math.min(count, cap - cur.tiles)
      const overflow = count - fill
      // prefer completing a line, filling more, less overflow; slight preference for higher rows
      const s = fill * 2 + (fill + cur.tiles === cap ? 6 : 0) - overflow * 3 + line * 0.1
      if (s > bestScore) { bestScore = s; best = { ...pick, lineIndex: line } }
    }
  }
  return best
}
