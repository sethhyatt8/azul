import { useMemo, useState } from 'react'
import { MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS, ROOM_CODE_LENGTH, normalizeRoomCode, sanitizeName } from '../room/protocol'
import { generateRoomCode } from '../room/roomCode'
import type { RoomSession } from '../room/useAzulRoom'
import { RulesModal } from '../components/RulesModal'
import { Tile } from '../components/Tile'
import { TILE_COLORS } from '../game/types'

type HomeScreenProps = { initialCode?: string; onEnter: (session: RoomSession) => void; onLocal: () => void }

export function HomeScreen({ initialCode = '', onEnter, onLocal }: HomeScreenProps) {
  const [name, setName] = useState(() => localStorage.getItem('azul-name') ?? '')
  const [code, setCode] = useState(initialCode)
  const [mode, setMode] = useState<'choose' | 'join'>(initialCode ? 'join' : 'choose')
  const [rulesOpen, setRulesOpen] = useState(false)
  const cleanedName = useMemo(() => sanitizeName(name), [name])
  const cleanedCode = useMemo(() => normalizeRoomCode(code), [code])
  function persistName() { localStorage.setItem('azul-name', cleanedName) }
  function createRoom() { persistName(); onEnter({ intent: 'create', name: cleanedName, roomCode: generateRoomCode() }) }
  function joinRoom() { if (cleanedCode.length !== ROOM_CODE_LENGTH) return; persistName(); onEnter({ intent: 'join', name: cleanedName, roomCode: cleanedCode }) }

  return (
    <section className="screen home">
      <div className="home-hero">
        <p className="eyebrow">Portuguese tile drafting · 2–4 players</p>
        <h1>Azul</h1>
        <div className="hero-tiles" aria-hidden="true">{TILE_COLORS.map((c) => <Tile key={c} color={c} size={44} />)}</div>
        <p className="lede">Draft tiles from ceramic factory plates, fill your pattern lines, and build your wall. Every color has its own pattern, so the game stays readable for everyone.</p>
        <button type="button" className="btn ghost compact rules-btn" onClick={() => setRulesOpen(true)}>How to play</button>
      </div>

      <div className="panel local-card">
        <h2>Play on this device</h2>
        <p>Pass-and-play for 2–4 players, or practice against the computer. No network, no code, no waiting — it just works, even where online rooms are blocked.</p>
        <button type="button" className="btn primary big" onClick={onLocal}>▶ Play on this device</button>
      </div>

      <div className="panel online-card">
        <h2>Play online with friends</h2>
        <label className="field">Your name<input value={name} maxLength={MAX_NAME_LENGTH} onChange={(e) => setName(e.target.value)} placeholder="Player" /></label>
        {mode === 'choose' ? (
          <div className="actions">
            <button type="button" className="btn primary" onClick={createRoom}>Create room</button>
            <button type="button" className="btn ghost" onClick={() => setMode('join')}>Join with a code</button>
          </div>
        ) : (
          <form className="join-form" onSubmit={(e) => { e.preventDefault(); joinRoom() }}>
            <label className="field">Room code<input value={code} maxLength={ROOM_CODE_LENGTH} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ABCD" /></label>
            <div className="actions">
              <button type="submit" className="btn primary" disabled={cleanedCode.length !== ROOM_CODE_LENGTH}>Join room</button>
              <button type="button" className="btn ghost" onClick={() => setMode('choose')}>Back</button>
            </div>
          </form>
        )}
        <p className="hint">{MIN_PLAYERS}–{MAX_PLAYERS} players. No accounts needed. Online play needs an internet connection to the game server — if it can't connect, local play above always works.</p>
      </div>
      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </section>
  )
}
