// Tiny synthesized sounds — no audio files, no network. Audio only after a user gesture.
let ctx: AudioContext | null = null
const KEY = 'azul-muted'
export function isMuted(): boolean { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
export function setMuted(m: boolean) { try { localStorage.setItem(KEY, m ? '1' : '0') } catch { /* ignore */ } }
function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (isMuted()) return null
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    if (!ctx) ctx = new AC()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch { return null }
}
function blip(freq: number, dur: number, type: OscillatorType, gain = 0.08, when = 0) {
  const c = ac(); if (!c) return
  const t = c.currentTime + when
  const o = c.createOscillator(); const g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur)
}
export function playPick() { blip(620, 0.07, 'triangle', 0.06); blip(930, 0.05, 'sine', 0.04, 0.03) }
export function playPlace() { blip(340, 0.09, 'triangle', 0.09); blip(180, 0.08, 'sine', 0.05, 0.02) }
export function playError() { blip(160, 0.12, 'square', 0.03) }
export function playRound() { blip(523, 0.14, 'sine', 0.06); blip(659, 0.14, 'sine', 0.06, 0.1); blip(784, 0.2, 'sine', 0.07, 0.2) }
export function playTurn() { blip(880, 0.08, 'sine', 0.04) }
