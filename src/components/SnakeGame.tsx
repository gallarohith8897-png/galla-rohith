/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Play } from 'lucide-react';
import { Point, GameStatus } from '../types';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

interface SnakeGameProps {
  onScoreUpdate: (score: number) => void;
  onHighScoreUpdate: (highScore: number) => void;
  onStatusUpdate: (status: GameStatus) => void;
}

export default function SnakeGame({ onScoreUpdate, onHighScoreUpdate, onStatusUpdate }: SnakeGameProps) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [status, setStatus] = useState<GameStatus>('idle');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  // Sync internal state to parent
  useEffect(() => { onScoreUpdate(score); }, [score, onScoreUpdate]);
  useEffect(() => { onHighScoreUpdate(highScore); }, [highScore, onHighScoreUpdate]);
  useEffect(() => { onStatusUpdate(status); }, [status, onStatusUpdate]);

  // Load high score
  useEffect(() => {
    const saved = localStorage.getItem('snake-high-score');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  // Handle high score updates
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snake-high-score', score.toString());
    }
  }, [score, highScore]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setStatus('playing');
    generateFood(INITIAL_SNAKE);
  };

  const gameOver = () => {
    setStatus('gameover');
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
  };

  const moveSnake = useCallback(() => {
    if (status !== 'playing') return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + direction.x,
        y: head.y + direction.y,
      };

      // Collision Walls
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        gameOver();
        return prevSnake;
      }

      // Collision Self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        gameOver();
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Eat Food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, status, generateFood]);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  // Game Loop
  useEffect(() => {
    const loop = (time: number) => {
      const deltaTime = time - lastUpdateRef.current;
      const currentSpeed = Math.max(70, INITIAL_SPEED - Math.floor(score / 50) * 5);

      if (deltaTime > currentSpeed) {
        moveSnake();
        lastUpdateRef.current = time;
      }
      gameLoopRef.current = requestAnimationFrame(loop);
    };

    if (status === 'playing') {
      gameLoopRef.current = requestAnimationFrame(loop);
    }

    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [status, moveSnake, score]);

  // Render Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Background matching Design HTML
    ctx.fillStyle = '#0c0c0c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines (subtle)
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Food (Magenta per design)
    ctx.fillStyle = '#ff007a';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff007a';
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 2.5,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Snake (Cyan per design)
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? '#00f3ff' : '#00f3ff';
      ctx.globalAlpha = isHead ? 1 : 1 - (index / snake.length) * 0.6;
      ctx.shadowBlur = isHead ? 20 : 0;
      ctx.shadowColor = '#00f3ff';

      const padding = 1;
      ctx.fillRect(
        segment.x * cellSize + padding,
        segment.y * cellSize + padding,
        cellSize - padding * 2,
        cellSize - padding * 2
      );
    });

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }, [snake, food]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        {/* Bezel from Design HTML */}
        <div className="relative bg-[#0c0c0c] border border-[#222] shadow-[0_0_60px_rgba(0,0,0,0.5)] p-0">
          <canvas
            ref={canvasRef}
            width={480}
            height={480}
            className="block"
          />

          <AnimatePresence>
            {status === 'idle' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
              >
                <div className="text-[#00f3ff] font-sans text-3xl mb-8 tracking-tighter font-black italic uppercase">
                  SONIC SNAKE
                </div>
                <button
                  onClick={resetGame}
                  className="px-10 py-4 border border-[#00f3ff] text-[#00f3ff] font-bold uppercase tracking-widest hover:bg-[#00f3ff]/10 transition-all active:scale-95 flex items-center gap-3"
                >
                  <Play size={20} fill="#00f3ff" /> INITIALIZE_PLAY
                </button>
              </motion.div>
            )}

            {status === 'gameover' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md p-8 text-center"
              >
                <div className="text-[#ff007a] text-5xl font-black mb-2 tracking-tighter italic uppercase">GAME OVER</div>
                <div className="text-zinc-600 text-xs mb-10 font-mono tracking-widest">NEURAL_CONNECTION_LOST</div>
                
                <div className="bg-[#111] border border-[#222] p-6 mb-10 w-full max-w-[280px]">
                  <div className="text-[#444] text-[10px] uppercase tracking-widest mb-2 font-bold font-sans">Stored Data Points</div>
                  <div className="text-4xl font-mono font-black text-white">{score.toString().padStart(3, '0')}</div>
                </div>

                <button
                  onClick={resetGame}
                  className="flex items-center gap-3 px-10 py-5 bg-[#00f3ff] text-black font-black uppercase tracking-widest hover:bg-[#00f3ff]/80 transition-colors active:scale-95"
                >
                  <RotateCcw size={20} /> REBOOT_SYSTEM
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* HUD Info Label from Design HTML */}
        <div className="absolute bottom-4 right-4 text-[10px] text-[#333] font-mono uppercase">
          Field: 20x20_v0.4
        </div>
      </div>
    </div>
  );
}
