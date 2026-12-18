import { useEffect, useMemo, useState } from 'react'
import { normalizeRoomCode } from './room/protocol'
import { useAzulRoom, type RoomSession } from './room/useAzulRoom'
import { HomeScreen } from './screens/HomeScreen'
import { RoomScreen } from './screens/RoomScreen'
import { LocalScreen } from './screens/LocalScreen'
import './App.css'

function readRoomFromUrl() {
  const params = new URLSearchParams(window.location.search)
  return normalizeRoomCode(params.get('room'))
}

export default function App() {
  const initialCode = useMemo(() => readRoomFromUrl(), [])
  const [session, setSession] = useState<RoomSession | null>(null)
  const [local, setLocal] = useState(false)

  useEffect(() => {
    const root = document.getElementById('root')
    root?.classList.toggle('wide', Boolean(session || local))
    return () => root?.classList.remove('wide')
  }, [session, local])

  function enter(next: RoomSession) {
    const url = new URL(window.location.href)
    url.searchParams.set('room', next.roomCode)
    window.history.replaceState(null, '', url)
    setLocal(false); setSession(next)
  }
  function leave() {
    const url = new URL(window.location.href)
    url.searchParams.delete('room')
    window.history.replaceState(null, '', url)
    setSession(null); setLocal(false)
  }

  if (local) return <LocalScreen onLeave={leave} />
  if (!session) return <HomeScreen initialCode={initialCode} onEnter={enter} onLocal={() => setLocal(true)} />
  return <RoomGate session={session} onLeave={leave} />
}

function RoomGate({ session, onLeave }: { session: RoomSession; onLeave: () => void }) {
  const { state, error, status, send, disconnect } = useAzulRoom(session)
  function handleLeave() { disconnect(); onLeave() }
  if (status === 'connecting' || !state) {
    return (
      <section className="screen room">
        <p className="eyebrow">{session.roomCode}</p>
        <h1>{status === 'closed' ? "Couldn't connect" : 'Connecting…'}</h1>
        {error ? <p className="error-banner">{error} Online rooms need internet access to the game server, which this preview may block. You can go back and use “Play on this device” instead — it needs no network.</p> : <p className="hint">Reaching the game server… if this takes more than a few seconds, your network may be blocking it.</p>}
        <div className="actions row"><button type="button" className="btn primary" onClick={handleLeave}>Back home</button></div>
      </section>
    )
  }
  return <RoomScreen state={state} error={error} onSend={send} onLeave={handleLeave} />
}
