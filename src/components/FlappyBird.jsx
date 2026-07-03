import { useState, useEffect, useCallback, useRef } from 'react'

const W = 400
const H = 600
const BIRD_SIZE = 20
const PIPE_W = 52
const PIPE_GAP = 150
const GROUND_H = 40
const GRAVITY = 0.45
const FLAP = -7.5
const PIPE_SPEED = 2.5

function getHighScore() {
  try { return parseInt(localStorage.getItem('flappy-hs') || '0') } catch { return 0 }
}
function saveHighScore(s) {
  try { localStorage.setItem('flappy-hs', String(s)) } catch {}
}

export default function FlappyBird({ onBack }) {
  const canvasRef = useRef(null)
  const [started, setStarted] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [highScore, setHighScoreState] = useState(getHighScore)

  const gameRef = useRef({
    bird: { x: 80, y: H / 2, vel: 0 },
    pipes: [],
    frame: 0,
    score: 0,
    running: false,
    clouds: Array.from({ length: 6 }, () => ({ x: Math.random() * W, y: Math.random() * (H - 100), w: 40 + Math.random() * 60 })),
    groundX: 0,
  })

  const startGame = useCallback(() => {
    const g = gameRef.current
    g.bird = { x: 80, y: H / 2, vel: 0 }
    g.pipes = []
    g.frame = 0
    g.score = 0
    g.running = true
    g.clouds = Array.from({ length: 6 }, () => ({ x: Math.random() * W, y: Math.random() * (H - 100), w: 40 + Math.random() * 60 }))
    setScore(0)
    setGameOver(false)
    setStarted(true)
  }, [])

  const flap = useCallback(() => {
    if (gameOver) return
    gameRef.current.bird.vel = FLAP
  }, [gameOver])

  useEffect(() => {
    if (!started || gameOver) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId

    const loop = () => {
      const g = gameRef.current
      if (!g.running) return

      // Bird
      g.bird.vel += GRAVITY
      g.bird.y += g.bird.vel

      // Ground
      if (g.bird.y + BIRD_SIZE > H - GROUND_H) {
        g.bird.y = H - GROUND_H - BIRD_SIZE
        g.bird.vel = 0
      }
      if (g.bird.y < 0) { g.bird.y = 0; g.bird.vel = 0 }

      // Pipes
      g.frame++
      if (g.frame % 90 === 0) {
        const topH = 60 + Math.random() * (H - GROUND_H - PIPE_GAP - 120)
        g.pipes.push({ x: W, topH, scored: false })
      }

      g.pipes.forEach(p => { p.x -= PIPE_SPEED })
      g.pipes = g.pipes.filter(p => p.x > -PIPE_W)

      // Score
      g.pipes.forEach(p => {
        if (!p.scored && p.x + PIPE_W < g.bird.x) {
          p.scored = true
          g.score++
          setScore(g.score)
        }
      })

      // Collision
      for (const p of g.pipes) {
        if (g.bird.x + BIRD_SIZE > p.x && g.bird.x < p.x + PIPE_W) {
          if (g.bird.y < p.topH || g.bird.y + BIRD_SIZE > p.topH + PIPE_GAP) {
            g.running = false
            setGameOver(true)
            const hs = getHighScore()
            if (g.score > hs) { setHighScoreState(g.score); saveHighScore(g.score) }
            return
          }
        }
      }

      // Clouds
      g.clouds.forEach(c => { c.x -= 0.5; if (c.x + c.w < 0) { c.x = W; c.y = Math.random() * (H - 100) } })

      // ─── DRAW ───
      // Sky
      const grad = ctx.createLinearGradient(0, 0, 0, H)
      grad.addColorStop(0, '#0c1445')
      grad.addColorStop(0.6, '#1a237e')
      grad.addColorStop(1, '#0d47a1')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      // Stars
      ctx.fillStyle = 'rgba(255,255,255,0.4)'
      for (let i = 0; i < 30; i++) {
        ctx.fillRect((i * 47 + g.frame * 0.1) % W, (i * 31) % (H - 100), 1.5, 1.5)
      }

      // Clouds
      ctx.fillStyle = 'rgba(255,255,255,0.06)'
      g.clouds.forEach(c => {
        ctx.beginPath()
        ctx.arc(c.x + c.w / 2, c.y, c.w / 2, 0, Math.PI * 2)
        ctx.arc(c.x + c.w / 4, c.y - 10, c.w / 3, 0, Math.PI * 2)
        ctx.fill()
      })

      // Pipes
      g.pipes.forEach(p => {
        // Top pipe
        ctx.fillStyle = '#1b5e20'
        ctx.fillRect(p.x, 0, PIPE_W, p.topH)
        ctx.fillStyle = '#2e7d32'
        ctx.fillRect(p.x - 3, p.topH - 20, PIPE_W + 6, 20)
        // Bottom pipe
        ctx.fillStyle = '#1b5e20'
        ctx.fillRect(p.x, p.topH + PIPE_GAP, PIPE_W, H - p.topH - PIPE_GAP - GROUND_H)
        ctx.fillStyle = '#2e7d32'
        ctx.fillRect(p.x - 3, p.topH + PIPE_GAP, PIPE_W + 6, 20)
        // Neon border
        ctx.strokeStyle = '#00e676'
        ctx.lineWidth = 1.5
        ctx.strokeRect(p.x, 0, PIPE_W, p.topH)
        ctx.strokeRect(p.x, p.topH + PIPE_GAP, PIPE_W, H - p.topH - PIPE_GAP - GROUND_H)
      })

      // Ground
      ctx.fillStyle = '#33691e'
      ctx.fillRect(0, H - GROUND_H, W, GROUND_H)
      ctx.fillStyle = '#558b2f'
      for (let x = -((g.frame * PIPE_SPEED) % 20); x < W; x += 20) {
        ctx.fillRect(x, H - GROUND_H, 10, 4)
      }

      // Bird
      const b = g.bird
      // Body
      ctx.fillStyle = '#fdd835'
      ctx.beginPath()
      ctx.arc(b.x + BIRD_SIZE / 2, b.y + BIRD_SIZE / 2, BIRD_SIZE / 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#f9a825'
      ctx.lineWidth = 2
      ctx.stroke()
      // Eye
      ctx.fillStyle = 'white'
      ctx.beginPath()
      ctx.arc(b.x + BIRD_SIZE - 4, b.y + 5, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'black'
      ctx.beginPath()
      ctx.arc(b.x + BIRD_SIZE - 3, b.y + 6, 2.5, 0, Math.PI * 2)
      ctx.fill()
      // Beak
      ctx.fillStyle = '#ff6f00'
      ctx.beginPath()
      ctx.moveTo(b.x + BIRD_SIZE, b.y + BIRD_SIZE / 2)
      ctx.lineTo(b.x + BIRD_SIZE + 10, b.y + BIRD_SIZE / 2 + 2)
      ctx.lineTo(b.x + BIRD_SIZE, b.y + BIRD_SIZE / 2 + 6)
      ctx.fill()

      // Score
      ctx.fillStyle = 'white'
      ctx.font = 'bold 32px "Press Start 2P", monospace'
      ctx.textAlign = 'center'
      ctx.shadowColor = 'rgba(0,230,118,0.5)'
      ctx.shadowBlur = 10
      ctx.fillText(g.score, W / 2, 50)
      ctx.shadowBlur = 0

      animId = requestAnimationFrame(loop)
    }

    animId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animId)
  }, [started, gameOver])

  useEffect(() => {
    const h = (e) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); if (started && !gameOver) flap(); else if (gameOver) startGame() }
      if (e.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [started, gameOver, flap, startGame, onBack])

  // ─── MENU ───
  if (!started) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 relative">
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          {Array.from({ length: 40 }, (_, i) => (
            <div key={i} className="absolute rounded-full bg-white"
              style={{ left: `${Math.random()*100}%`, top: `${Math.random()*100}%`, width: Math.random()*2+1, height: Math.random()*2+1, opacity: 0.12, animation: `twinkle ${2+Math.random()*2}s ease-in-out ${Math.random()*3}s infinite` }} />
          ))}
        </div>
        <div className="relative z-10 text-center">
          <div className="text-7xl mb-4 animate-float">🐦</div>
          <h1 className="arcade-font text-4xl text-cyan-400 animate-glow mb-2">FLAPPY BIRD</h1>
          <p className="text-gray-400 text-sm mb-6">Uchib boring!</p>
          <button onClick={startGame}
            className="px-10 py-4 bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-400 hover:to-teal-500 rounded-none font-bold text-xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
            ▶ PLAY GAME
          </button>
        </div>
        <div className="relative z-10 mt-8 text-xs text-gray-500 flex gap-4">
          <span>Space / Click — uchish</span>
        </div>
        <style>{`@keyframes twinkle { 0%,100%{opacity:.08} 50%{opacity:.4} }`}</style>
      </div>
    )
  }

  // ─── GAME ───
  return (
    <div className="min-h-screen flex flex-col items-center gap-2 p-3 select-none relative">
      <div className="relative z-10 flex items-center w-full justify-between px-1" style={{ maxWidth: W }}>
        <button onClick={() => { gameRef.current.running = false; setStarted(false) }}
          className="px-3 py-1.5 bg-zinc-800/80 hover:bg-zinc-700 rounded-none text-xs text-zinc-300 transition-all border border-zinc-700/50">← Menyu</button>
        <div className="flex items-center gap-2">
          <span className="text-lg">🐦</span>
          <span className="arcade-font text-xs text-cyan-400">FLAPPY</span>
        </div>
        <div className="text-xs text-gray-400 px-3 py-1 bg-zinc-800/60 rounded-none border border-zinc-700/40">
          🏆 {highScore}
        </div>
      </div>

      <canvas ref={canvasRef} width={W} height={H}
        className="rounded-none border-2 border-cyan-500/20 shadow-[0_0_40px_rgba(6,182,212,0.1)] cursor-pointer"
        onClick={() => { if (!gameOver) flap(); else startGame() }} />

      <div className="relative z-10 text-[10px] text-gray-600">Space / Click — uchish</div>

      {gameOver && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center gap-4 z-30">
          <div className="text-6xl mb-1 animate-float">💀</div>
          <h2 className="arcade-font text-xl text-red-500 animate-glow">O'YIN TUGADI</h2>
          <div className="flex gap-6 mt-2">
            <div className="text-center px-5 py-3 bg-zinc-800/60 rounded-none border border-zinc-700/40">
              <div className="text-[10px] text-gray-500 uppercase">Ball</div>
              <div className="text-3xl font-black text-cyan-400">{score}</div>
            </div>
            <div className="text-center px-5 py-3 bg-zinc-800/60 rounded-none border border-zinc-700/40">
              <div className="text-[10px] text-gray-500 uppercase">Rekord</div>
              <div className="text-3xl font-black text-yellow-400">{highScore}</div>
            </div>
          </div>
          {score >= highScore && score > 0 && (
            <div className="px-4 py-2 bg-yellow-500/15 border border-yellow-500/30 rounded-none">
              <span className="arcade-font text-[10px] text-yellow-400">🏆 YANGI REKORD!</span>
            </div>
          )}
          <div className="flex gap-3 mt-3">
            <button onClick={startGame} className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-none font-bold transition-all hover:scale-105 shadow-lg shadow-cyan-500/25">🔄 Qayta o'ynash</button>
            <button onClick={() => { gameRef.current.running = false; setStarted(false) }} className="px-8 py-3 bg-zinc-700 hover:bg-zinc-600 rounded-none font-bold transition-all hover:scale-105">🏠 Menyu</button>
          </div>
          <p className="text-gray-600 text-[10px] mt-2">Space — qayta o'ynash</p>
        </div>
      )}

      <style>{`@keyframes twinkle { 0%,100%{opacity:.08} 50%{opacity:.4} }`}</style>
    </div>
  )
}
