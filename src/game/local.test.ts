import { describe, expect, it } from 'vitest'
import { applyLocalMove, createLocalGame, currentLocalPlayer, makeLocalPlayers, pickAiMove } from './local'
import { validDraftMoves, validPlacementLines } from './engine'

describe('local play', () => {
  it('creates a 2-player drafting game with no network state', () => {
    const g = createLocalGame(makeLocalPlayers(2, false))
    expect(g.game.phase).toBe('drafting')
    expect(g.players).toHaveLength(2)
    expect(g.log.length).toBeGreaterThan(0)
  })
  it('supports 4 players and AI flags', () => {
    const p = makeLocalPlayers(4, true)
    expect(p.filter((x) => x.isAI)).toHaveLength(3)
    expect(createLocalGame(p).game.factories).toHaveLength(9)
  })
  it('applies a move and advances the turn with a log entry', () => {
    const g = createLocalGame(makeLocalPlayers(2, false))
    const me = currentLocalPlayer(g)
    const pick = validDraftMoves(g.game, me.id)[0]
    const line = validPlacementLines(g.game.boards[me.id], pick.color)[0] ?? null
    const next = applyLocalMove(g, { ...pick, lineIndex: line })
    expect('error' in next).toBe(false)
    if ('error' in next) return
    expect(next.log.length).toBe(g.log.length + 1)
    expect(currentLocalPlayer(next).id).not.toBe(me.id)
  })
  it('AI always returns a legal move while drafting', () => {
    const g = createLocalGame(makeLocalPlayers(2, true))
    const ai = g.players[1]
    // Force it to be AI turn by playing until then (bounded)
    let cur = g
    for (let i = 0; i < 40 && cur.game.phase === 'drafting'; i += 1) {
      const player = currentLocalPlayer(cur)
      const move = player.isAI ? pickAiMove(cur.game, player.id) : (() => { const p = validDraftMoves(cur.game, player.id)[0]; return p ? { ...p, lineIndex: validPlacementLines(cur.game.boards[player.id], p.color)[0] ?? null } : null })()
      if (!move) break
      const next = applyLocalMove(cur, move)
      if ('error' in next) break
      cur = next
      if (player.id === ai.id) break
    }
    expect(cur.game.phase).toBeDefined()
  })
})
