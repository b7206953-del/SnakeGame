// Tiny procedural background loop (no audio assets needed).
let ctx = null
let gainNode = null
let stepTimer = null

const NOTES = [220, 277.18, 329.63, 277.18, 392, 329.63, 277.18, 220]
let step = 0

function ensureContext() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    gainNode = ctx.createGain()
    gainNode.gain.value = 0.05
    gainNode.connect(ctx.destination)
  }
  return ctx
}

function playNote(freq) {
  const osc = ctx.createOscillator()
  const noteGain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.value = freq
  noteGain.gain.value = 0.001
  osc.connect(noteGain)
  noteGain.connect(gainNode)

  const now = ctx.currentTime
  noteGain.gain.linearRampToValueAtTime(1, now + 0.02)
  noteGain.gain.linearRampToValueAtTime(0.001, now + 0.22)

  osc.start(now)
  osc.stop(now + 0.25)
}

export function startBgMusic() {
  ensureContext()
  if (ctx.state === 'suspended') ctx.resume()
  if (stepTimer) return

  stepTimer = setInterval(() => {
    playNote(NOTES[step % NOTES.length])
    step += 1
  }, 260)
}

export function stopBgMusic() {
  if (stepTimer) {
    clearInterval(stepTimer)
    stepTimer = null
  }
}
