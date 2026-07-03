import { useState } from 'react'
import FlappyBird from './components/FlappyBird'

export default function App() {
  const [gameStarted, setGameStarted] = useState(false)

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-8">
        <h1
          className="text-4xl md:text-5xl text-[#00ffff] neon-text"
          style={{ fontFamily: '"Press Start 2P", monospace' }}
        >
          FLAPPY BIRD
        </h1>
        <div className="w-32 h-32 relative">
          <div className="absolute inset-0 bg-yellow-400 rounded-full border-4 border-yellow-500 animate-bounce" />
          <div className="absolute top-6 right-6 w-5 h-5 bg-white rounded-full border-2 border-black">
            <div className="absolute top-1 right-1 w-2 h-2 bg-black rounded-full" />
          </div>
          <div className="absolute top-12 right-0 w-6 h-3 bg-orange-400 border border-orange-500" style={{ borderRadius: '0 4px 4px 0' }} />
        </div>
        <button
          onClick={() => setGameStarted(true)}
          className="neon-border bg-transparent text-[#00ffff] px-8 py-4 text-sm hover:bg-[#00ffff] hover:text-black transition-colors rounded-none cursor-pointer"
          style={{ fontFamily: '"Press Start 2P", monospace' }}
        >
          PLAY GAME
        </button>
        <p
          className="text-[10px] text-cyan-700 mt-4"
          style={{ fontFamily: '"Press Start 2P", monospace' }}
        >
          SPACE / CLICK / TAP TO FLAP
        </p>
      </div>
    )
  }

  return <FlappyBird onBack={() => setGameStarted(false)} />
}
