import { useEffect, useMemo, useRef, useState } from 'react'
import { FactoryDisplay } from '../components/FactoryDisplay'
import { PlayerBoardView } from '../components/PlayerBoard'
import { RulesModal } from '../components/RulesModal'
import { ScoreSummary } from '../components/ScoreSummary'
import { Tile } from '../components/Tile'
import { centerColorOptions, emptyBoard, factoryColorOptions, validPlacementLines } from '../game/engine'
import { applyLocalMove, createLocalGame, currentLocalPlayer, makeLocalPlayers, pickAiMove, type LocalGame, type LocalPlayer } from '../game/local'
import type { TileColor } from '../game/types'
import { isMuted, playPick, playPlace, playRound, setMuted } from '../lib/sound'

type DraftStep =
  | { kind: 'pick-source' }
  | { kind: 'pick-color'; source: 'factory' | 'center'; factoryIndex?: number }
  | { kind: 'pick-line'; source: 'factory' | 'center'; factoryIndex?: number; color: TileColor }

function colorLabel(c: TileColor) { return c.charAt(0).toUpperCase() + c.slice(1) }

export function LocalScreen({ onLeave }: { onLeave: () => void }) {
  const [count, setCount] = useState(2)
  const [vsAI, setVsAI] = useState(false)
  const [names, setNames] = useState<string[]>(['Player 1', 'Player 2', 'Player 3', 'Player 4'])
  const [lg, setLg] = useState<LocalGame | null>(null)
  const [draftStep, setDraftStep] = useState<DraftStep>({ kind: 'pick-source' })
  const [rulesOpen, setRulesOpen] = useState(false)
  const [muted, setMutedState] = useState(isMuted())
  const [handoverFor, setHandoverFor] = useState<string | null>(null)
  const prevRound = useRef(1)

  const game = lg?.game
  const current = lg ? currentLocalPlayer(lg) : null
  const isAiTurn = Boolean(current?.isAI && game?.phase === 'drafting')
  const turnKey = game ? `${game.round}-${game.currentPlayerIndex}-${lg?.log.length ?? 0}` : ''
  const humans = lg?.players.filter((p) => !p.isAI) ?? []
  const needHandover = Boolean(lg && current && !current.isAI && humans.length > 1 && handoverFor !== turnKey && game?.phase === 'drafting')

  useEffect(() => {
    if (!lg || !isAiTurn) return
    const t = window.setTimeout(() => {
      setLg((prev) => {
        if (!prev) return prev
        const cur = currentLocalPlayer(prev)
        if (!cur.isAI || prev.game.phase !== 'drafting') return prev
        const move = pickAiMove(prev.game, cur.id)
        if (!move) return prev
        const next = applyLocalMove(prev, move)
        return 'error' in next ? prev : next
      })
      playPlace()
    }, 700)
    return () => window.clearTimeout(t)
  }, [lg, isAiTurn, turnKey])

  useEffect(() => {
    if (game && game.round !== prevRound.current) { prevRound.current = game.round; playRound() }
  }, [game])

  const myBoard = current && game ? game.boards[current.id] ?? emptyBoard() : emptyBoard()
  const colorChoices = useMemo(() => {
    if (!game || draftStep.kind !== 'pick-color') return []
    if (draftStep.source === 'factory' && draftStep.factoryIndex !== undefined) return factoryColorOptions(game.factories[draftStep.factoryIndex] ?? [])
    if (draftStep.source === 'center') return centerColorOptions(game.center ?? [])
    return []
  }, [draftStep, game])
  const lineChoices = useMemo(() => {
    if (!game || draftStep.kind !== 'pick-line' || !current) return []
    return validPlacementLines(myBoard, draftStep.color)
  }, [draftStep, game, myBoard, current])

  function start() {
    const base = makeLocalPlayers(count, vsAI)
    const players: LocalPlayer[] = base.map((p, i) => ({ ...p, name: p.isAI ? p.name : (names[i]?.trim() || p.name) }))
    setLg(createLocalGame(players)); setDraftStep({ kind: 'pick-source' }); setHandoverFor(null); prevRound.current = 1
  }
  function submit(move: { source: 'factory' | 'center'; factoryIndex?: number; color: TileColor; lineIndex: number | null }) {
    if (!lg) return
    const next = applyLocalMove(lg, move)
    if ('error' in next) return
    playPlace(); setLg(next); setDraftStep({ kind: 'pick-source' })
  }
  function selectColor(color: TileColor) {
    if (draftStep.kind !== 'pick-color' || !current || !game) return
    playPick()
    const lines = validPlacementLines(myBoard, color)
    if (lines.length === 0) { submit({ source: draftStep.source, factoryIndex: draftStep.factoryIndex, color, lineIndex: null }); return }
    if (lines.length === 1) { submit({ source: draftStep.source, factoryIndex: draftStep.factoryIndex, color, lineIndex: lines[0] }); return }
    setDraftStep({ kind: 'pick-line', source: draftStep.source, factoryIndex: draftStep.factoryIndex, color })
  }
  function toggleMute() { const next = !muted; setMuted(next); setMutedState(next) }

  const toolbar = (
    <div className="toolbar">
      <button type="button" className="btn ghost compact" onClick={() => setRulesOpen(true)}>Rules</button>
      <button type="button" className="btn ghost compact" onClick={toggleMute} aria-pressed={muted}>{muted ? '🔇 Unmute' : '🔊 Sound on'}</button>
      <button type="button" className="btn ghost compact" onClick={onLeave}>Leave</button>
    </div>
  )

  if (!lg || !game || !current) {
    return (
      <section className="screen local-setup">
        <div className="room-header"><div><p className="eyebrow">Local play · no network needed</p><h1>Play on this device</h1><p className="lede">Pass-and-play for 2–4 players, or practice against the computer. Everything runs in your browser.</p></div>{toolbar}</div>
        <div className="panel setup-panel">
          <label className="field">Players
            <span className="seg" role="group" aria-label="Number of players">{[2, 3, 4].map((n) => (<button key={n} type="button" className={`seg-btn${count === n ? ' on' : ''}`} onClick={() => setCount(n)} aria-pressed={count === n}>{n}</button>))}</span>
          </label>
          <label className="check"><input type="checkbox" checked={vsAI} onChange={(e) => setVsAI(e.target.checked)} /> Play against the computer (you are Player 1)</label>
          {!vsAI ? Array.from({ length: count }, (_, i) => (
            <label key={i} className="field">Player {i + 1} name<input value={names[i]} maxLength={20} onChange={(e) => setNames((prev) => prev.map((v, j) => (j === i ? e.target.value : v)))} /></label>
          )) : (<label className="field">Your name<input value={names[0]} maxLength={20} onChange={(e) => setNames((prev) => [e.target.value, ...prev.slice(1)])} /></label>)}
          <button type="button" className="btn primary big" onClick={start}>Start local game</button>
          <p className="hint">Tip: between turns the game shows a “pass the device” screen so nobody sees a prompt meant for someone else. Single-player vs computer skips it.</p>
        </div>
        <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
      </section>
    )
  }

  const selectedFactoryIndex = draftStep.kind !== 'pick-source' ? (draftStep.source === 'center' ? -1 : (draftStep.factoryIndex ?? null)) : null
  const orderedPlayers = [current, ...lg.players.filter((p) => p.id !== current.id)]
  const isGameOver = game.phase === 'gameOver'
  const winnerNames = (game.winnerIds ?? []).map((id) => lg.players.find((p) => p.id === id)?.name ?? 'Player')
  const gameOverLabel = winnerNames.length > 1 ? `Game over — tie: ${winnerNames.join(' & ')}` : winnerNames.length === 1 ? `Game over — ${winnerNames[0]} wins!` : 'Game over'

  return (
    <section className="screen room in-game local-game">
      <div className={`top-bar${!isGameOver && !current.isAI ? ' your-turn' : ''}`} role="status">
        <span className="status-round">Local · Round {game.round}{isGameOver ? ' · Final' : ''}</span>
        <strong className="your-turn-label">{isGameOver ? gameOverLabel : current.isAI ? `${current.name} is thinking…` : humans.length <= 1 ? 'Your turn' : `${current.name}'s turn`}</strong>
        {!isGameOver ? <span className="hud-hint">{draftStep.kind === 'pick-source' && !isAiTurn ? 'Step 1: choose a factory or the center.' : draftStep.kind === 'pick-color' ? 'Step 2: choose a color.' : draftStep.kind === 'pick-line' ? `Step 3: choose a pattern line for ${colorLabel((draftStep as { color: TileColor }).color)}.` : ''}</span> : <span className="hud-hint">Final scores below.</span>}
        <div className="player-chips" aria-label="Scores">
          {lg.players.map((p) => (<span key={p.id} className={`player-chip${!isGameOver && p.id === current.id ? ' active' : ''}`}>{p.name}{p.isAI ? ' 🤖' : ''} · {game.boards[p.id]?.score ?? 0} pts</span>))}
        </div>
        {toolbar}
      </div>

      {needHandover ? (
        <div className="handover" role="dialog" aria-label={`Pass to ${current.name}`}>
          <h2>Pass to {current.name}</h2><p>Hand the device to {current.name}, then tap Ready. It's their turn in Round {game.round}.</p>
          <div className="handover-scores">{lg.players.map((p) => (<span key={p.id} className="player-chip">{p.name} · {game.boards[p.id]?.score ?? 0}</span>))}</div>
          <button type="button" className="btn primary big" onClick={() => setHandoverFor(turnKey)}>I'm {current.name} — Ready</button>
        </div>
      ) : null}

      {game.phase === 'gameOver' ? (
        <div className="panel finale">
          <h2>Game over</h2>
          <p>{(game.winnerIds?.length ?? 0) > 1 ? 'Tie game!' : `${lg.players.find((p) => p.id === game.winnerIds?.[0])?.name ?? 'Someone'} wins!`}</p>
          <ScoreSummary game={game} playerNames={Object.fromEntries(lg.players.map((p) => [p.id, p.name]))} />
          <ul className="leaderboard">{[...lg.players].sort((a, b) => (game.boards[b.id]?.score ?? 0) - (game.boards[a.id]?.score ?? 0)).map((p, i) => (<li key={p.id}><span className="rank">{i + 1}</span><span>{p.name}{p.isAI ? ' 🤖' : ''}</span><span>{game.boards[p.id]?.score ?? 0}</span></li>))}</ul>
          <div className="actions row"><button type="button" className="btn primary" onClick={start}>Play again</button><button type="button" className="btn ghost" onClick={() => setLg(null)}>Change players</button></div>
        </div>
      ) : (
        <>
          {!needHandover && !isAiTurn && draftStep.kind === 'pick-color' ? (
            <div className="draft-strip"><span className="draft-strip-label">Take all of one color:</span>
              <div className="color-choices">{colorChoices.map(({ color, count: n }) => (<button key={color} type="button" className="color-choice" onClick={() => selectColor(color)}><Tile color={color} size={24} /><span>{colorLabel(color)} ×{n}</span></button>))}</div>
              <button type="button" className="btn ghost compact" onClick={() => setDraftStep({ kind: 'pick-source' })}>Back</button>
            </div>
          ) : null}
          {!needHandover && !isAiTurn && draftStep.kind === 'pick-line' ? (<div className="draft-strip"><span className="draft-strip-label">Highlighted lines on {current.name}&apos;s board can hold {colorLabel(draftStep.color)}.</span><button type="button" className="btn ghost compact" onClick={() => setDraftStep({ kind: 'pick-color', source: draftStep.source, factoryIndex: draftStep.factoryIndex })}>Back</button></div>) : null}

          <div className="game-layout">
            <div className={needHandover ? 'blurred factory-col' : 'factory-col'} aria-hidden={needHandover || undefined}>
              <FactoryDisplay factories={game.factories ?? []} center={game.center ?? []} centerHasStartingMarker={game.centerHasStartingMarker} interactive={!isAiTurn && !needHandover && draftStep.kind === 'pick-source'} selectedFactoryIndex={selectedFactoryIndex} onSelectFactory={(i) => setDraftStep({ kind: 'pick-color', source: 'factory', factoryIndex: i })} onSelectCenter={() => setDraftStep({ kind: 'pick-color', source: 'center' })} />
            </div>
            <div className="boards-col">
              <div className="boards-stack">
                {orderedPlayers.map((p) => (<PlayerBoardView key={p.id} name={p.name + (p.isAI ? ' 🤖' : '')} board={game.boards[p.id] ?? emptyBoard()} compact={p.id !== current.id} highlight={p.id === current.id} isCurrent={p.id === current.id && game.phase === 'drafting'} selectableLines={!isAiTurn && !needHandover && p.id === current.id && draftStep.kind === 'pick-line' ? lineChoices : undefined} onSelectLine={!isAiTurn && !needHandover && p.id === current.id && draftStep.kind === 'pick-line' ? (line) => submit({ source: draftStep.source, factoryIndex: draftStep.factoryIndex, color: draftStep.color, lineIndex: line }) : undefined} />))}
              </div>
              <details className="log-details"><summary>Move log ({lg.log.length})</summary><ol className="move-log">{[...lg.log].reverse().slice(0, 8).map((entry, i) => (<li key={`${i}-${entry}`}>{entry}</li>))}</ol></details>
            </div>
          </div>
        </>
      )}
      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </section>
  )
}
