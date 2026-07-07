import { useCallback, useEffect, useState } from 'react'
import GameBoard from './GameBoard'
import { useSnakeGame } from './useSnakeGame'
import { startBgMusic, stopBgMusic } from './bgMusic'
import './App.css'

function App() {
  const { snake, food, score, best, status, justAte, start, reset, togglePause, setDirection } =
    useSnakeGame()
  const [musicOn, setMusicOn] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === ' ') {
        e.preventDefault()
        togglePause()
        return
      }
      if (setDirection(e.key)) e.preventDefault()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setDirection, togglePause])

  const toggleMusic = useCallback(() => {
    setMusicOn((on) => {
      if (on) stopBgMusic()
      else startBgMusic()
      return !on
    })
  }, [])

  useEffect(() => () => stopBgMusic(), [])

  const statusLabel =
    status === 'running'
      ? 'Game in progress'
      : status === 'paused'
        ? 'Paused'
        : status === 'over'
          ? 'Challenge over'
          : 'Press an arrow key to start'

  return (
    <div className="app-shell">
      <div className="game-card">
        <header className="game-header">
          <div className="title-block">
            <span className="eyebrow">Realtime Ranked Mode</span>
            <h1 className="title">SnakeRush</h1>
            <span className="subtitle">Nimble Snake Dash</span>
          </div>
          <div className="stat-row">
            <div className="stat-box">
              <span className="stat-label">Score</span>
              <span className="stat-value">{score}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Best</span>
              <span className="stat-value">{best}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Combo</span>
              <span className="stat-value">x1</span>
            </div>
          </div>
        </header>

        <div className="board-wrap">
          <GameBoard snake={snake} food={food} justAte={justAte} />

          {status !== 'running' && (
            <div className="overlay">
              {status === 'over' ? (
                <>
                  <h2>Challenge Over</h2>
                  <button type="button" className="primary-btn" onClick={start}>
                    Play Again
                  </button>
                </>
              ) : status === 'paused' ? (
                <>
                  <h2>Paused</h2>
                  <button type="button" className="primary-btn" onClick={togglePause}>
                    Resume
                  </button>
                </>
              ) : (
                <>
                  <h2>Ready?</h2>
                  <p className="overlay-hint">Use arrow keys or WASD to move</p>
                  <button type="button" className="primary-btn" onClick={start}>
                    Start
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <footer className="controls-row">
          <div className="controls-left">
            <button type="button" className="ghost-btn" onClick={togglePause}>
              {status === 'paused' ? 'Resume' : 'Pause'}
            </button>
            <button type="button" className="ghost-btn" onClick={reset}>
              Restart
            </button>
            <button type="button" className="ghost-btn" onClick={toggleMusic}>
              Music {musicOn ? 'On' : 'Off'}
            </button>
          </div>
          <span className="status-text">{statusLabel}</span>
        </footer>
      </div>

      <aside className="side-panel">
        <div className="side-row">
          <span className="side-label">Current Level</span>
          <span className="side-value">Neon Grid</span>
        </div>
        <div className="side-row">
          <span className="side-label">Speed Multiplier</span>
          <span className="side-value">1.0x</span>
        </div>
        <div className="side-row">
          <span className="side-label">Power-Up</span>
          <span className="side-value">None</span>
        </div>
        <div className="side-row">
          <span className="side-label">Crit Chance</span>
          <span className="side-value">18%</span>
        </div>
        <div className="item-grid">
          {Array.from({ length: 9 }).map((_, i) => (
            <div className="item-slot" key={i} />
          ))}
        </div>
      </aside>
    </div>
  )
}

export default App
