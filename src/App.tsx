/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer, { TRACKS } from './components/MusicPlayer';
import { GameStatus } from './types';
import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';

export default function App() {
  // Game State
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameStatus, setGameStatus] = useState<GameStatus>('idle');

  // Music State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const currentTrack = TRACKS[currentIndex];

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % TRACKS.length);
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  const onMusicProgress = useCallback((p: number, ct: number, d: number) => {
    setProgress(p);
    setCurrentTime(ct);
    setDuration(d);
  }, []);

  return (
    <div className="w-screen h-screen bg-[#050505] text-white flex font-sans overflow-hidden">
      <MusicPlayer 
        isPlaying={isPlaying} 
        currentIndex={currentIndex} 
        onProgress={onMusicProgress}
        onEnded={handleNext}
      />

      {/* Left Sidebar: Playlist & High Score */}
      <aside className="w-72 bg-[#0a0a0a] border-r border-[#1a1a1a] flex flex-col z-20">
        <div className="p-8">
          <h1 className="text-2xl font-bold tracking-tighter text-[#00f3ff] mb-1 italic">SONIC SNAKE</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#555] font-semibold">Vibe & Play Engine</p>
        </div>
        
        <nav className="flex-1 px-4 overflow-y-auto">
          <div className="space-y-1">
            <p className="px-4 py-2 text-[10px] text-[#444] uppercase tracking-widest font-bold">Live Playlist</p>
            
            {TRACKS.map((track, index) => (
              <div 
                key={track.id}
                onClick={() => { setCurrentIndex(index); setIsPlaying(true); }}
                className={`group p-4 flex items-center gap-4 cursor-pointer transition-all border-l-2 ${
                  currentIndex === index 
                  ? 'bg-[#111] border-[#00f3ff]' 
                  : 'border-transparent hover:bg-[#0f0f0f]'
                }`}
              >
                <div className={`w-10 h-10 rounded flex items-center justify-center transition-colors ${
                  currentIndex === index ? 'bg-[#222] text-[#00f3ff]' : 'bg-[#1a1a1a] text-[#444]'
                }`}>
                  <Play size={16} fill={currentIndex === index ? "#00f3ff" : "none"} />
                </div>
                <div>
                  <p className={`text-sm font-medium transition-colors ${currentIndex === index ? 'text-white' : 'text-[#888]'}`}>
                    {track.title}
                  </p>
                  <p className={`text-xs transition-colors ${currentIndex === index ? 'text-[#666]' : 'text-[#444]'}`}>
                    {track.artist}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </nav>

        <div className="p-6 border-t border-[#1a1a1a]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] uppercase font-bold text-[#444] tracking-widest">High Score</span>
            <span className="text-[#ff007a] font-mono font-bold text-lg drop-shadow-[0_0_8px_rgba(255,0,122,0.3)]">
              {highScore.toString().padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
            </span>
          </div>
          <div className="h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#ff007a] transition-all duration-500 shadow-[0_0_10px_#ff007a]" 
              style={{ width: `${Math.min(100, (score / (highScore || 1)) * 100)}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Main Viewport: Game Window */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-20 flex items-center justify-between px-10 border-b border-[#1a1a1a] bg-[#050505]/50 backdrop-blur-sm z-10">
          <div className="flex gap-12">
            <div className="flex flex-col">
              <span className="text-[10px] text-[#555] uppercase tracking-widest font-bold">Current Score</span>
              <span className="text-3xl font-mono text-white leading-none mt-1">
                {score.toString().padStart(3, '0')}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-[#555] uppercase tracking-widest font-bold">Multiplayer</span>
              <span className="text-3xl font-mono text-[#00f3ff] leading-none mt-1">x1.5</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-[#39ff14] shadow-[0_0_8px_#39ff14] animate-pulse"></div>
            <span className="text-[10px] font-bold text-[#666] tracking-tighter uppercase font-mono">LIVE_CONNECTION_STABLE</span>
          </div>
        </header>

        {/* The Grid Area */}
        <div className="flex-1 flex items-center justify-center bg-[radial-gradient(circle_at_center,_#111_0%,_#050505_100%)] relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#00f3ff]/10 blur-[150px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#ff007a]/10 blur-[130px] rounded-full" />
          </div>

          <SnakeGame 
            onScoreUpdate={setScore}
            onHighScoreUpdate={setHighScore}
            onStatusUpdate={setGameStatus}
          />
        </div>

        {/* Bottom Music Controls */}
        <footer className="h-24 bg-[#0a0a0a] border-t border-[#1a1a1a] flex items-center px-10 gap-10 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={handlePrev}
              className="text-[#444] hover:text-white transition-colors p-2"
            >
              <SkipBack size={20} fill="currentColor" />
            </button>
            <button 
              onClick={togglePlay}
              className="w-12 h-12 rounded-full border border-[#00f3ff] flex items-center justify-center text-[#00f3ff] shadow-[0_0_10px_rgba(0,243,255,0.2)] hover:shadow-[0_0_15px_rgba(0,243,255,0.4)] transition-all active:scale-90"
            >
              {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
            </button>
            <button 
              onClick={handleNext}
              className="text-[#444] hover:text-white transition-colors p-2"
            >
              <SkipForward size={20} fill="currentColor" />
            </button>
          </div>
          
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex justify-between text-[10px] font-mono font-bold">
              <span className="text-[#888] tracking-widest">
                {currentTrack.title.toUpperCase()} <span className="text-[#444] mx-2">—</span> {currentTrack.artist.toUpperCase()}
              </span>
              <span className="text-[#555]">{formatTime(currentTime)} / {formatTime(duration)}</span>
            </div>
            <div className="h-1.5 w-full bg-[#1a1a1a] rounded-full relative overflow-hidden group cursor-pointer">
              <div 
                className="absolute top-0 left-0 h-full bg-[#00f3ff] shadow-[0_0_10px_#00f3ff] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="w-40 flex items-center gap-4 group">
            <Volume2 size={16} className="text-[#444] group-hover:text-[#00f3ff] transition-colors" />
            <div className="h-1 flex-1 bg-[#1a1a1a] rounded-full overflow-hidden">
              <div className="w-[80%] h-full bg-[#444] group-hover:bg-[#00f3ff] transition-colors"></div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

