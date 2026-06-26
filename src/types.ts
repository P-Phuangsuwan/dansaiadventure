/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KeyBindings {
  left: string;
  right: string;
  jump: string;
  action: string;
}

export type MaskColor = 'red' | 'green' | 'yellow' | 'purple';

export interface CharacterPreset {
  id: MaskColor;
  name: string;
  description: string;
  color: string;
  glowColor: string;
  speed: number;
  jumpForce: number;
  ability: string;
  abilityDesc: string;
}

export interface GameSettings {
  volume: number;
  soundEffects: boolean;
  difficulty: 'easy' | 'normal' | 'hard';
  keyBindings: KeyBindings;
  selectedMask: MaskColor;
}

export type ViewState = 'menu' | 'options' | 'instructions' | 'playing' | 'gameover' | 'victory';

export interface Obstacle {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'spike' | 'ghost' | 'rock' | 'spirit';
  speedX: number;
  frame: number;
}

export interface Collectible {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'rice' | 'bell' | 'flower' | 'mask_piece';
  collected: boolean;
  value: number;
  bobOffset: number;
}

export interface GameStats {
  score: number;
  highScore: number;
  distance: number;
  itemsCollected: number;
  lives: number;
  maxLives: number;
}
