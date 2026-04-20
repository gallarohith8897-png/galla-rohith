/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import { Track } from '../types';

export const TRACKS: Track[] = [
  {
    id: '1',
    title: 'Cyber Pulse',
    artist: 'AI Gen • Synth',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverUrl: 'https://picsum.photos/seed/synth1/200/200',
  },
  {
    id: '2',
    title: 'Midnight Echo',
    artist: 'AI Gen • Lo-Fi',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    coverUrl: 'https://picsum.photos/seed/synth2/200/200',
  },
  {
    id: '3',
    title: 'Neon Horizon',
    artist: 'AI Gen • Vapor',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    coverUrl: 'https://picsum.photos/seed/synth3/200/200',
  },
];

interface MusicPlayerProps {
  isPlaying: boolean;
  currentIndex: number;
  onProgress: (progress: number, currentTime: number, duration: number) => void;
  onEnded: () => void;
}

export default function MusicPlayer({ isPlaying, currentIndex, onProgress, onEnded }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = TRACKS[currentIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("Playback error:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentIndex]);

  const onTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      onProgress(p || 0, audioRef.current.currentTime, audioRef.current.duration);
    }
  };

  return (
    <audio
      ref={audioRef}
      src={currentTrack.url}
      onTimeUpdate={onTimeUpdate}
      onEnded={onEnded}
    />
  );
}
