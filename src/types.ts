/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  coverUrl: string;
}

export type GameStatus = "idle" | "playing" | "paused" | "gameover";

export interface Point {
  x: number;
  y: number;
}

export interface MusicState {
  isPlaying: boolean;
  currentIndex: number;
  progress: number;
  currentTrack: Track;
}
