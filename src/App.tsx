import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music, Trophy, Gamepad2, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  url: string;
  cover: string;
  isAI?: boolean;
}

interface Point {
  x: number;
  y: number;
}

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 150;

const TRACKS: Track[] = [
  {
    id: 'ai-1',
    title: 'Neon Nexus',
    artist: 'Gemini AI',
    album: 'Digital Dreams',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=400&h=400&fit=crop',
    isAI: true
  },
  {
    id: 'ai-2',
    title: 'Digital Ghost',
    artist: 'Gemini AI',
    album: 'Synthetic Soul',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=400&fit=crop',
    isAI: true
  },
  {
    id: 'ai-3',
    title: 'Electric Pulse',
    artist: 'Gemini AI',
    album: 'Circuit Breaker',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=400&fit=crop',
    isAI: true
  },
  // Related to MJ (using placeholders for audio as real MJ audio is restricted, but metadata is real)
  {
    id: 'mj-1',
    title: 'Billie Jean',
    artist: 'Michael Jackson',
    album: 'Thriller',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', // Placeholder audio
    cover: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=400&h=400&fit=crop',
  },
  {
    id: 'mj-2',
    title: 'Beat It',
    artist: 'Michael Jackson',
    album: 'Thriller',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', // Placeholder audio
    cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop',
  },
  {
    id: 'mj-3',
    title: 'Smooth Criminal',
    artist: 'Michael Jackson',
    album: 'Bad',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', // Placeholder audio
    cover: 'https://images.unsplash.com/photo-1514525253361-b83f85df025c?w=400&h=400&fit=crop',
  }
];

// --- Snake Game Component ---
const SnakeGame = ({ onScoreChange }: { onScoreChange: (score: number) => void }) => {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    setFood(newFood);
  }, []);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE
      };

      // Check collision with self
      if (prevSnake.some((segment, index) => index !== 0 && segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        setIsPaused(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          onScoreChange(newScore);
          return newScore;
        });
        generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, generateFood, onScoreChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      switch (key) {
        case 'arrowup':
        case 'w':
          if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'arrowdown':
        case 's':
          if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'arrowleft':
        case 'a':
          if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'arrowright':
        case 'd':
          if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
        case 'r': resetGame(); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  const tick = useCallback((timestamp: number) => {
    if (!isPaused && !gameOver) {
      if (timestamp - lastUpdateRef.current > GAME_SPEED) {
        moveSnake();
        lastUpdateRef.current = timestamp;
      }
    }
    gameLoopRef.current = requestAnimationFrame(tick);
  }, [isPaused, gameOver, moveSnake]);

  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(tick);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [tick]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setGameOver(false);
    setScore(0);
    onScoreChange(0);
    setIsPaused(false);
    generateFood(INITIAL_SNAKE);
  };

  return (
    <div id="snake-container" className="relative group p-1 bg-black/40 neon-border-cyan rounded-lg backdrop-blur-md">
      <div 
        className="grid bg-bg-grid relative overflow-hidden rounded-md" 
        style={{ 
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          width: 'min(85vw, 500px)',
          height: 'min(85vw, 500px)',
          border: '1px solid #111'
        }}
      >
        {/* Food */}
        <div 
          className="absolute w-[5%] h-[5%] bg-neon-green rounded-full animate-pulse shadow-[0_0_10px_#00ff00]"
          style={{ 
            left: `${food.x * (100 / GRID_SIZE)}%`, 
            top: `${food.y * (100 / GRID_SIZE)}%` 
          }}
        />
        
        {/* Snake */}
        {snake.map((segment, i) => (
          <div 
            key={i}
            className={`absolute w-[5%] h-[5%] ${i === 0 ? 'bg-neon-magenta z-10' : 'bg-neon-cyan'} rounded-sm border border-bg-deep`}
            style={{ 
              left: `${segment.x * (100 / GRID_SIZE)}%`, 
              top: `${segment.y * (100 / GRID_SIZE)}%`,
              boxShadow: i === 0 ? '0 0 15px #ff00ff' : 'none'
            }}
          />
        ))}

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
            <h2 className="text-neon-magenta text-4xl font-black italic uppercase tracking-tighter mb-4 neon-text-magenta">GRID COLLAPSE</h2>
            <button 
              onClick={resetGame}
              className="px-8 py-2 bg-transparent border-2 border-neon-cyan text-neon-cyan font-bold uppercase tracking-widest hover:bg-neon-cyan hover:text-black transition-all"
            >
              Reboot Core
            </button>
          </div>
        )}

        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center z-40 backdrop-blur-sm">
            <button 
              onClick={() => setIsPaused(false)}
              className="text-neon-cyan hover:scale-125 transition-transform"
            >
              <Play size={80} fill="currentColor" />
            </button>
            <p className="mt-6 text-neon-cyan font-bold tracking-[0.3em] uppercase text-[10px] opacity-60">System Standby // Press Space</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [globalScore, setGlobalScore] = useState(0);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleEnded = () => {
      skipForward();
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const skipBack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  return (
    <div id="app-root" className="min-h-screen bg-bg-deep text-white font-sans flex flex-col p-8 overflow-hidden pattern-dots">
      <audio ref={audioRef} src={currentTrack.url} />
      
      {/* Header */}
      <header className="flex justify-between items-end border-b border-zinc-800 pb-6 mb-8 z-10">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.3em] text-zinc-500 uppercase font-bold mb-1">Project Neon-Moon</span>
          <h1 className="text-4xl font-black neon-text-cyan tracking-tighter uppercase">
            SYNTH-SNAKE <span className="text-zinc-500 font-light">// MJ EDITION</span>
          </h1>
        </div>
        
        <div className="flex space-x-12">
          <div className="text-right">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Global Score</p>
            <p className="text-3xl font-mono neon-text-magenta">{globalScore.toString().padStart(6, '0')}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Session Rank</p>
            <p className="text-3xl font-mono text-white">#01</p>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 grid grid-cols-12 gap-8 min-h-0 z-10">
        
        {/* Left Sidebar: Playlist */}
        <div className="col-span-3 flex flex-col space-y-6">
          <h2 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">MJ Holographic Playlist</h2>
          <div className="space-y-3 overflow-y-auto max-h-[40vh] pr-2 custom-scrollbar">
            {TRACKS.map((track, idx) => (
              <div 
                key={track.id}
                onClick={() => { setCurrentTrackIndex(idx); setIsPlaying(true); }}
                className={`glass p-4 rounded-lg cursor-pointer transition-all ${idx === currentTrackIndex ? 'border-l-4 border-cyan-400 opacity-100 scale-[1.02]' : 'opacity-40 hover:opacity-70'}`}
              >
                <p className="text-sm font-bold truncate">{track.title}</p>
                <p className="text-[10px] text-zinc-400 uppercase tracking-wider">{track.artist} {track.isAI ? '(AI)' : ''}</p>
              </div>
            ))}
          </div>

          <div className="mt-auto glass p-5 rounded-xl border border-cyan-500/10">
            <div className="flex items-center space-x-4 mb-4">
              <motion.div 
                key={currentTrack.id}
                animate={isPlaying ? { rotate: 360 } : {}}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 bg-cyan-500/20 rounded-full flex items-center justify-center overflow-hidden border border-cyan-500/30"
              >
                <img src={currentTrack.cover} alt="cover" className="w-full h-full object-cover opacity-60" referrerPolicy="no-referrer" />
              </motion.div>
              <div>
                <p className="text-xs font-bold text-white truncate w-32">{currentTrack.title}</p>
                <p className="text-[10px] text-zinc-500 font-mono tracking-tighter">
                  {audioRef.current ? Math.floor(audioRef.current.currentTime / 60) : 0}:{(audioRef.current ? Math.floor(audioRef.current.currentTime % 60) : 0).toString().padStart(2, '0')} 
                  <span className="mx-1">/</span> 
                  {audioRef.current ? Math.floor(audioRef.current.duration / 60) : 0}:{(audioRef.current ? Math.floor(audioRef.current.duration % 60) : 0).toString().padStart(2, '0')}
                </p>
              </div>
            </div>
            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-cyan-400 shadow-[0_0_8px_#00ffff]"
                animate={{ width: `${progress}%` }}
                transition={{ type: "tween" }}
              />
            </div>
          </div>
        </div>

        {/* Center Canvas: Snake */}
        <div className="col-span-6 flex flex-col items-center justify-center">
          <SnakeGame onScoreChange={setGlobalScore} />
        </div>

        {/* Right Sidebar: Stats & Controls */}
        <div className="col-span-3 flex flex-col space-y-6">
          <div className="glass p-6 rounded-2xl flex flex-col items-center text-center shadow-lg">
            <span className="text-[10px] text-zinc-500 uppercase tracking-[0.3em] font-bold mb-2">Multipliers</span>
            <div className="text-6xl font-black text-white italic">
              {(1 + globalScore / 1000).toFixed(1)}<span className="text-cyan-400 uppercase text-2xl ml-1">x</span>
            </div>
            <p className="text-[10px] text-zinc-500 mt-3 uppercase tracking-widest font-medium">Flow Rate: Optimal</p>
          </div>

          <div className="flex-1 glass p-8 rounded-2xl border-dashed border border-zinc-800">
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-6">System Protocol</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center group">
                <span className="text-xs text-zinc-400 group-hover:text-cyan-400 transition-colors">Snake Nav</span>
                <span className="px-3 py-1.5 bg-zinc-900 text-[10px] rounded border border-zinc-800 font-mono text-zinc-300">ARROWS</span>
              </div>
              <div className="flex justify-between items-center group">
                <span className="text-xs text-zinc-400 group-hover:text-cyan-400 transition-colors">Pulse State</span>
                <span className="px-3 py-1.5 bg-zinc-900 text-[10px] rounded border border-zinc-800 font-mono text-zinc-300">SPACE</span>
              </div>
              <div className="flex justify-between items-center group">
                <span className="text-xs text-zinc-400 group-hover:text-cyan-400 transition-colors">Restart Core</span>
                <span className="px-3 py-1.5 bg-zinc-900 text-[10px] rounded border border-zinc-800 font-mono text-zinc-300">R KEY</span>
              </div>
            </div>
            
            <div className="mt-12 p-4 bg-zinc-900/40 rounded-lg border border-white/5">
               <p className="text-[10px] text-zinc-500 italic leading-relaxed">
                 \"The rhythm is what keeps the grid stable. Do not break the moonwalk sequence.\"
               </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Interface */}
      <footer className="h-20 flex items-center justify-between border-t border-zinc-800 z-10">
        <div className="flex items-center space-x-8 text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em]">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span>Shuffle Off</span>
          </div>
          <span>•</span>
          <span>Spotify Cloud Active</span>
        </div>

        <div className="flex items-center space-x-10">
          <button 
            onClick={skipBack}
            className="text-zinc-500 hover:text-white transition-all text-xs font-bold tracking-widest uppercase hover:scale-110"
          >
            Prev
          </button>
          <button 
            onClick={togglePlay}
            className="w-14 h-14 rounded-full border-2 border-cyan-400 flex items-center justify-center neon-text-cyan hover:bg-cyan-400/10 transition-all font-bold text-xs uppercase cursor-pointer hover:scale-105"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button 
            onClick={skipForward}
            className="text-zinc-500 hover:text-white transition-all text-xs font-bold tracking-widest uppercase hover:scale-110"
          >
            Next
          </button>
        </div>

        <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest flex items-center gap-4">
           <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
           <span className="opacity-30">|</span>
           <span>v2.049-RC</span>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 255, 255, 0.3);
        }
      `}} />
    </div>
  );
}
