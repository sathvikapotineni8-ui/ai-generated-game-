import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, AudioLines, Gamepad2, VolumeX, Terminal } from 'lucide-react';

const GRID_SIZE = 20;

const TRACKS = [
  { id: 1, title: 'CYBERNETIC_HORIZON.EXE', artist: 'NEURAL_SYNTH_01', src: 'https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3' },
  { id: 2, title: 'NEON_CORRUPTION.BIN', artist: 'GENERATIVE_WAVE_XX', src: 'https://assets.mixkit.co/music/preview/mixkit-hip-hop-02-738.mp3' },
  { id: 3, title: 'DIGITAL_LABYRINTH.SYS', artist: 'ALGORITHM_0XFF', src: 'https://assets.mixkit.co/music/preview/mixkit-dreaming-big-31.mp3' }
];

type GameState = 'IDLE' | 'PLAYING' | 'GAME_OVER';

export default function App() {
  const [snake, setSnake] = useState([{x: Math.floor(GRID_SIZE/2), y: Math.floor(GRID_SIZE/2)}]);
  const [dir, setDir] = useState({x: 0, y: -1});
  const [food, setFood] = useState({x: 5, y: 5});
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameState, setGameState] = useState<GameState>('IDLE');

  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);

  const snakeRef = useRef(snake);
  const dirRef = useRef(dir);
  const foodRef = useRef(food);
  const gameStateRef = useRef(gameState);

  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { dirRef.current = dir; }, [dir]);
  useEffect(() => { foodRef.current = food; }, [food]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = useCallback(() => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
  }, []);
  
  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        gameStateRef.current === 'PLAYING' && 
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)
      ) {
        e.preventDefault();
      }

      if (gameStateRef.current !== 'PLAYING') return;

      const currentDir = dirRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y === 0) setDir({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y === 0) setDir({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x === 0) setDir({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x === 0) setDir({ x: 1, y: 0 });
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (gameState !== 'PLAYING') {
      if (gameState === 'GAME_OVER' && score > highScore) {
        setHighScore(score);
      }
      return;
    }
    
    const moveSnake = () => {
      const currentSnake = snakeRef.current;
      const currentDir = dirRef.current;
      const currentFood = foodRef.current;

      const head = currentSnake[0];
      const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE || 
        newHead.y < 0 || newHead.y >= GRID_SIZE
      ) {
        setGameState('GAME_OVER');
        return;
      }

      if (currentSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameState('GAME_OVER');
        return;
      }

      const newSnake = [newHead, ...currentSnake];

      if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
        setScore(s => s + 10);
        let newX = 0, newY = 0;
        let spawned = false;
        while (!spawned) {
          newX = Math.floor(Math.random() * GRID_SIZE);
          newY = Math.floor(Math.random() * GRID_SIZE);
          if (!newSnake.some(s => s.x === newX && s.y === newY)) {
             spawned = true;
          }
        }
        setFood({ x: newX, y: newY });
      } else {
        newSnake.pop();
      }

      setSnake(newSnake);
    };

    const intervalId = setInterval(moveSnake, 70);
    return () => clearInterval(intervalId);
  }, [gameState, score, highScore]);

  const startGame = () => {
    const startX = Math.floor(GRID_SIZE / 2);
    const startY = Math.floor(GRID_SIZE / 2);
    setSnake([
      {x: startX, y: startY}, 
      {x: startX, y: startY + 1}, 
      {x: startX, y: startY + 2}
    ]);
    setDir({x: 0, y: -1});
    setScore(0);
    
    let fx = Math.floor(Math.random() * GRID_SIZE);
    let fy = Math.floor(Math.random() * (GRID_SIZE / 2 - 2));
    setFood({x: fx, y: fy});
    
    setGameState('PLAYING');
  };

  return (
    <div className="min-h-screen bg-[var(--color-void)] font-raw text-[var(--color-cyan)] p-4 relative overflow-x-hidden flex flex-col items-center justify-center selection:bg-[var(--color-magenta)] selection:text-white">
      
      <audio ref={audioRef} src={TRACKS[currentTrack].src} onEnded={nextTrack} />

      {/* Tearing overlay container */}
      <div className="static-overlay mix-blend-screen pointer-events-none"></div>

      <div className="w-full max-w-5xl z-10 animate-screen-tear flex flex-col items-center">
        
        <h1 className="text-6xl md:text-8xl font-bold mb-12 uppercase tracking-widest text-[var(--color-white)] glitch text-center" data-text="SYS.CRASH//">
          SYS.CRASH//
        </h1>

        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8 items-stretch">
          
          {/* ================================== */}
          {/* GAME CONSOLE PANEL */}
          {/* ================================== */}
          <div className="lg:col-span-2 flex flex-col items-center bg-[var(--color-sys-bg)] p-6 brutal-border relative">
            <div className="absolute top-0 left-0 bg-[var(--color-cyan)] text-[var(--color-void)] px-2 py-1 font-bold text-sm tracking-widest border-b-2 border-r-2 border-[var(--color-magenta)]">
              PID_SNAKE.EXE
            </div>

            <div className="w-full max-w-[440px] flex justify-between items-center mb-6 mt-4 font-bold text-2xl tracking-wider">
              <div className="text-[var(--color-cyan)]">
                DAT:[{score.toString().padStart(4, '0')}]
              </div>
              <div className="text-[var(--color-magenta)]">
                MAX:[{highScore.toString().padStart(4, '0')}]
              </div>
            </div>
            
            <div 
              className="w-full max-w-[440px] aspect-square bg-[var(--color-void)] border-4 border-[var(--color-cyan)] overflow-hidden relative shadow-[8px_8px_0_var(--color-magenta)]"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
              }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.05)_1px,transparent_1px)] bg-[size:100%_20px] pointer-events-none"></div>

              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const snakeIndex = snake.findIndex(s => s.x === x && s.y === y);
                const isHead = snakeIndex === 0;
                const isSnake = snakeIndex > 0;
                const isFood = food.x === x && food.y === y;
                
                let tailStyle = {};
                if (isSnake) {
                  const opacity = Math.max(0.4, 1 - (snakeIndex / snake.length));
                  tailStyle = {
                    backgroundColor: `rgba(255, 0, 255, ${opacity})`,
                    boxShadow: `inset 0 0 0 1px var(--color-void)`
                  };
                }
                
                return (
                  <div 
                    key={i} 
                    className={`w-full h-full relative z-10 ${
                      isHead ? 'bg-[var(--color-cyan)] shadow-[0_0_0_2px_var(--color-void)_inset,0_0_15px_#00ffff]' :
                      isFood ? 'bg-[var(--color-white)] shadow-[0_0_10px_#ff00ff,inset_0_0_5px_#00ffff] animate-ping' :
                      ''
                    }`}
                    style={isSnake ? tailStyle : undefined}
                  />
                );
              })}

              {gameState !== 'PLAYING' && (
                <div className="absolute inset-0 bg-[var(--color-void)]/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 z-20 brutal-border border-0">
                  {gameState === 'GAME_OVER' && (
                    <div className="text-center mb-10 w-full">
                      <div className="bg-[var(--color-magenta)] text-[var(--color-void)] font-bold text-lg px-2 py-1 inline-block mb-4 -skew-x-[15deg]">ERROR_CODE_0XFF</div>
                      <h2 data-text="FATAL_EXCEPTION" className="text-5xl md:text-6xl text-[var(--color-cyan)] uppercase mb-4 glitch whitespace-nowrap overflow-visible leading-tight">
                        FATAL_EXCEPTION
                      </h2>
                      <p className="text-[var(--color-white)] text-2xl bg-[var(--color-sys-bg)] border border-[var(--color-cyan)] shadow-[2px_2px_0_#ff00ff] inline-block px-4 py-2">MEMORY LEAK: {score} BYTES</p>
                    </div>
                  )}
                  
                  <button 
                    onClick={startGame}
                    className="brutal-btn px-8 py-4 text-2xl uppercase tracking-widest flex items-center gap-3 font-bold group"
                  >
                    <Terminal className="w-8 h-8 group-hover:animate-bounce" />
                    {gameState === 'IDLE' ? 'EXECUTE INIT' : 'REBOOT SYSTEM'}
                  </button>
                </div>
              )}
            </div>
            
            <div className="mt-8 text-sm text-[var(--color-magenta)] uppercase tracking-widest bg-[var(--color-void)] px-4 py-2 border border-[var(--color-cyan)]">
               INPUT_OVERRIDE: [W A S D] / [ARROWS]
            </div>
          </div>

          {/* ================================== */}
          {/* MUSIC PLAYER PANEL */}
          {/* ================================== */}
          <div className="flex flex-col justify-between bg-[var(--color-sys-bg)] p-6 brutal-border h-full min-h-[450px] relative">
            <div className="absolute top-0 right-0 bg-[var(--color-magenta)] text-[var(--color-void)] px-2 py-1 font-bold text-sm tracking-widest border-b-2 border-l-2 border-[var(--color-cyan)]">
              AUDIO.SYS_V2
            </div>

            <div>
              <div className="flex items-center gap-4 mb-8 border-b-4 border-[var(--color-cyan)] pb-6 mt-4">
                <div className="p-3 bg-[var(--color-white)] shadow-[4px_4px_0_var(--color-magenta)] border-2 border-[var(--color-void)] text-[var(--color-void)]">
                  <AudioLines className={`w-8 h-8 ${isPlaying ? 'animate-pulse' : ''}`} />
                </div>
                <h2 className="text-3xl font-bold tracking-widest uppercase text-[var(--color-white)] glitch" data-text="AUDIO_DAC">AUDIO_DAC</h2>
              </div>

              <div className="mb-10 p-4 border-2 border-[var(--color-cyan)] bg-[var(--color-void)] shadow-[4px_4px_0_var(--color-magenta)] relative">
                <div className="absolute -top-3 -left-2 bg-[var(--color-sys-bg)] px-2 text-[var(--color-cyan)] font-bold">STATUS</div>
                <div className="text-lg text-[var(--color-magenta)] mb-2 uppercase tracking-[0.3em] flex items-center gap-3">
                  <span className={`w-4 h-4 border-2 border-[var(--color-magenta)] ${isPlaying ? 'bg-[var(--color-cyan)] animate-pulse border-transparent' : 'bg-transparent'}`}></span>
                  {isPlaying ? 'STREAM_ACTIVE' : 'AWAITING_INPUT'}
                </div>
                <div className="text-2xl font-bold text-[var(--color-white)] mb-2 line-clamp-2 uppercase mt-4">
                  &gt; {TRACKS[currentTrack].title}
                </div>
                <div className="text-xl text-[var(--color-cyan)] tracking-widest uppercase opacity-80">
                  // {TRACKS[currentTrack].artist}
                </div>
              </div>
              
              {/* Brutal Audio Visualizer */}
              <div className="flex items-end gap-1 h-20 mb-10 mx-1 border-b-4 border-[var(--color-magenta)] pb-1">
                 {Array.from({length: 16}).map((_, i) => (
                   <div 
                    key={i} 
                    className={`w-full origin-bottom border border-[var(--color-void)] ${isPlaying ? 'animate-music-bar shadow-[-2px_0_0_#ff00ff]' : 'h-[10%] bg-[var(--color-cyan)]'}`}
                    style={{ 
                      animationDuration: `${0.1 + Math.random() * 0.4}s`, 
                      animationDelay: `-${Math.random() * 2}s`
                    }}
                   ></div>
                 ))}
              </div>
            </div>

            <div className="p-4 border-2 border-[var(--color-magenta)] bg-[var(--color-void)] shadow-[-4px_4px_0_var(--color-cyan)]">
              {/* Playback Controls */}
              <div className="flex items-center justify-between mb-8 px-2">
                <button 
                  onClick={prevTrack} 
                  className="p-3 bg-[var(--color-sys-bg)] text-[var(--color-cyan)] border-2 border-[var(--color-cyan)] hover:bg-[var(--color-magenta)] hover:border-[var(--color-magenta)] hover:text-white transition-none active:translate-y-1 active:translate-x-1 shadow-[2px_2px_0_var(--color-white)] cursor-pointer"
                >
                  <SkipBack className="w-8 h-8" />
                </button>
                <button 
                  onClick={togglePlay} 
                  className="p-5 bg-[var(--color-cyan)] border-4 border-[var(--color-void)] text-[var(--color-void)] hover:bg-[var(--color-white)] transition-none active:scale-95 shadow-[6px_6px_0_var(--color-magenta)] cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
                </button>
                <button 
                  onClick={nextTrack} 
                  className="p-3 bg-[var(--color-sys-bg)] text-[var(--color-cyan)] border-2 border-[var(--color-cyan)] hover:bg-[var(--color-magenta)] hover:border-[var(--color-magenta)] hover:text-white transition-none active:translate-y-1 active:translate-x-1 shadow-[2px_2px_0_var(--color-white)] cursor-pointer"
                >
                  <SkipForward className="w-8 h-8" />
                </button>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-4 text-[var(--color-white)] px-2 py-4 bg-[var(--color-sys-bg)] border border-[var(--color-cyan)]">
                {volume === 0 ? <VolumeX className="w-6 h-6 flex-shrink-0 text-[var(--color-magenta)]" /> : <Volume2 className="w-6 h-6 flex-shrink-0 text-[var(--color-magenta)]" />}
                <input 
                  type="range" 
                  min="0" max="1" step="0.01" 
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full h-4 bg-[var(--color-void)] border border-[var(--color-magenta)] appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-8 [&::-webkit-slider-thumb]:bg-[var(--color-cyan)] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--color-void)] [&::-webkit-slider-thumb]:cursor-pointer cursor-crosshair"
                />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
