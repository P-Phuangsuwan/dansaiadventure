/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, Home, Sparkles, Volume2, Shield, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Zap, Target, Flame } from 'lucide-react';
import { GameSettings, CharacterPreset, GameStats } from '../types';
import { sound } from '../utils/audio';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';

interface GameCanvasProps {
  settings: GameSettings;
  characterPreset: CharacterPreset;
  onGameOver: (stats: GameStats) => void;
  onVictory: (stats: GameStats) => void;
  onBackToMenu: () => void;
}

interface Item3D {
  id: number;
  x: number;
  y: number;
  z: number;
  targetY: number;
  fallSpeed: number;
  collected: boolean;
  bobOffset: number;
}

interface Spirit3D {
  id: number;
  x: number;
  z: number;
  yOffset: number;
  knockbackX: number;
  knockbackZ: number;
  knockbackY: number;
  active: boolean;
  hp: number;
  maxHp: number;
  flashTimer: number;
  flashType: 'hit' | 'attack' | 'die';
  deathAnimActive: boolean;
  deathTimer: number;
  speed: number;
  angle: number;
  animFrame: number;
  animTimer: number;
  facingRight: boolean;
}

interface Grass3D {
  id: number;
  x: number;
  z: number;
  currentScaleY: number;
  targetScaleY: number;
}

interface Particle3D {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface Boss3D {
  active: boolean;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  scale: number;
  state: 'idle' | 'dash_in' | 'dash_out' | 'cast' | 'defeated';
  stateTimer: number;
  facingRight: boolean;
  flashTimer: number;
  animTimer: number;
  shootTimer: number;
  targetX: number;
  targetZ: number;
  domeHit: boolean;
}

interface Fireball3D {
  id: number;
  active: boolean;
  x: number;
  y: number;
  z: number;
  targetX: number;
  targetZ: number;
  state: 'flying_up' | 'falling';
  speedY: number;
  progress: number;
  startX: number;
  startY: number;
  startZ: number;
  shadowScale: number;
}

interface WarpPortal3D {
  active: boolean;
  x: number;
  z: number;
  scale: number;
  angle: number;
}

// Global Canvas-drawn Emoji Texture cache to ensure fast and offline texture generation
const makeEmojiTexture = (emoji: string) => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.font = '96px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

// Global loaded textures
const itemTexture = new THREE.TextureLoader().load('https://res.cloudinary.com/dum8ru9wi/image/upload/v1782439989/item_g2fqxk.png');
itemTexture.colorSpace = THREE.SRGBColorSpace;
itemTexture.magFilter = THREE.NearestFilter;
itemTexture.minFilter = THREE.NearestFilter;

const riceTexture = makeEmojiTexture('🌾');
const bellTexture = makeEmojiTexture('🔔');
const flowerTexture = makeEmojiTexture('🌸');
const ghostTexture = makeEmojiTexture('👻');

// Traditional Pagoda Component (Prathat Sri Song Rak)
function Pagoda({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Outer base platform */}
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <boxGeometry args={[6, 0.5, 6]} />
        <meshStandardMaterial color="#b45309" roughness={0.6} />
      </mesh>

      {/* Main white structure base */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[4.5, 1.0, 4.5]} />
        <meshStandardMaterial color="#f4f4f5" roughness={0.4} />
      </mesh>

      {/* Mid golden tier */}
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[1.8, 2.2, 0.6, 16]} />
        <meshStandardMaterial color="#eab308" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Golden bell dome */}
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[1.2, 1.8, 1.0, 16]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.15} metalness={0.9} />
      </mesh>

      {/* Spire tip */}
      <mesh position={[0, 4.4, 0]} castShadow>
        <coneGeometry args={[0.2, 2.6, 16]} />
        <meshStandardMaterial color="#fef08a" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* Spire tip glowing beacon */}
      <mesh position={[0, 5.7, 0]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>

      {/* Red Festive Flags/Ribbons */}
      <mesh position={[0.8, 3.2, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.05, 1.5, 0.3]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      <mesh position={[-0.8, 3.2, 0]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.05, 1.5, 0.3]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>

      {/* Spire Point Light for warm night radiance */}
      <pointLight position={[0, 5.7, 0]} color="#f59e0b" intensity={4} distance={15} decay={2} />
    </group>
  );
}

// Festive Lantern / Fire Torch Pole
function LanternPole({ position }: { position: [number, number, number] }) {
  const lightRef = useRef<THREE.PointLight | null>(null);

  useFrame((state) => {
    // Flicker torch light for realistic fire vibe
    if (lightRef.current) {
      lightRef.current.intensity = 2.0 + Math.sin(state.clock.getElapsedTime() * 12) * 0.4;
    }
  });

  return (
    <group position={position}>
      {/* Wood Pole */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 2.5, 8]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>

      {/* Red glowing cage */}
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.4, 8]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.3} emissive="#ef4444" emissiveIntensity={0.5} />
      </mesh>

      {/* Golden crown flame */}
      <mesh position={[0, 2.8, 0]}>
        <coneGeometry args={[0.12, 0.3, 8]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>

      {/* Fire Light */}
      <pointLight ref={lightRef} position={[0, 2.8, 0]} color="#f97316" intensity={2} distance={8} decay={1.5} />
    </group>
  );
}

// Festive Pine Trees
function PineTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Trunk */}
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1.6, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>

      {/* Foliage Tier 1 */}
      <mesh position={[0, 2.0, 0]} castShadow>
        <coneGeometry args={[1.2, 1.6, 8]} />
        <meshStandardMaterial color="#14532d" roughness={0.8} />
      </mesh>

      {/* Foliage Tier 2 */}
      <mesh position={[0, 3.0, 0]} castShadow>
        <coneGeometry args={[0.9, 1.2, 8]} />
        <meshStandardMaterial color="#166534" roughness={0.85} />
      </mesh>
    </group>
  );
}

// Main 3D Interactive Game Module
function InnerThreeGame({
  settings,
  characterPreset,
  onStatsUpdate,
  onGameOverTrigger,
  onVictoryTrigger,
  isPaused,
  virtualKeys,
}: {
  settings: GameSettings;
  characterPreset: CharacterPreset;
  onStatsUpdate: (stats: GameStats, bossActive: boolean, bossHp: number, bossMaxHp: number, defeatedCount: number) => void;
  onGameOverTrigger: () => void;
  onVictoryTrigger: () => void;
  isPaused: boolean;
  virtualKeys: { [key: string]: boolean };
}) {
  const { camera } = useThree();

  // Load ground texture
  const groundTexture = useMemo(() => {
    const tex = new THREE.TextureLoader().load('https://res.cloudinary.com/dum8ru9wi/image/upload/v1782439990/ground_emjg4m.png');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(20, 20); // dense tiling
    return tex;
  }, []);

  // Load player texture sheet
  const playerTexture = useMemo(() => {
    const tex = new THREE.TextureLoader().load('https://res.cloudinary.com/dum8ru9wi/image/upload/v1782439991/player_mask_sjo73d.png');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(0.25, 0.25);
    return tex;
  }, []);

  // Load enemy (spirit) sprite sheet
  const enemyTexture = useMemo(() => {
    const tex = new THREE.TextureLoader().load('https://res.cloudinary.com/dum8ru9wi/image/upload/v1782439988/enemy2_jftwg3.png');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(0.25, 0.5); // 4 columns, 2 rows
    return tex;
  }, []);

  const spiritTextures = useMemo(() => {
    return Array.from({ length: 35 }, () => {
      const tex = enemyTexture.clone();
      tex.needsUpdate = true;
      return tex;
    });
  }, [enemyTexture]);

  // Load boss sprite sheet
  const bossTexture = useMemo(() => {
    const tex = new THREE.TextureLoader().load('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/boss_pblkge.png');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(1.0, 0.5); // 1 column, 2 rows (2 frames total)
    return tex;
  }, []);

  // Load grass texture
  const grassTexture = useMemo(() => {
    const tex = new THREE.TextureLoader().load('https://res.cloudinary.com/dum8ru9wi/image/upload/v1782439988/grass_2_zs01ms.png');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }, []);

  const playerMeshRef = useRef<THREE.Mesh | null>(null);
  
  // Game Mutable State Ref to keep loop at maximum speed
  const stateRef = useRef({
    player: {
      x: 0,
      y: 2.2, // Center-anchored height for the billboard to stand perfectly on the ground
      z: 18,
      facingRight: true,
      actionState: 'idle' as 'idle' | 'walk' | 'attack' | 'dance',
      actionTimer: 0,
      invulnTimer: 0,
    },
    keys: {
      w: false,
      s: false,
      a: false,
      d: false,
      arrowup: false,
      arrowdown: false,
      arrowleft: false,
      arrowright: false,
      p: false,
      o: false,
    },
    stats: {
      score: 0,
      itemsCollected: 0,
      lives: 5,
      maxLives: 5,
    },
    skillCircle: {
      active: false,
      radius: 0,
      maxRadius: 7.0,
      x: 0,
      z: 0,
    },
    collectibles: [] as Item3D[],
    spirits: [] as Spirit3D[],
    particles: [] as Particle3D[],
    grass: [] as Grass3D[],
    gameEnded: false,
    defeatedNormalCount: 0,
    enemySpawnTimer: 1.5,
    boss: {
      active: false,
      x: 0,
      y: 3.5,
      z: -22,
      hp: 15,
      maxHp: 15,
      scale: 4.5,
      state: 'idle' as 'idle' | 'dash_in' | 'dash_out' | 'cast' | 'defeated',
      stateTimer: 2.0,
      facingRight: true,
      flashTimer: 0,
      animTimer: 0,
      shootTimer: 0,
      targetX: 0,
      targetZ: 0,
      domeHit: false,
    },
    fireballs: Array.from({ length: 8 }, (_, idx) => ({
      id: idx,
      active: false,
      x: 0,
      y: 0,
      z: 0,
      targetX: 0,
      targetZ: 0,
      state: 'flying_up' as 'flying_up' | 'falling',
      speedY: 0,
      progress: 0,
      startX: 0,
      startY: 0,
      startZ: 0,
      shadowScale: 0,
    })),
    warpPortal: {
      active: false,
      x: 0,
      z: -22,
      scale: 0.0,
      angle: 0,
    },
  });

  const collectibleRefs = useRef<(THREE.Group | null)[]>([]);
  const spiritRefs = useRef<(THREE.Group | null)[]>([]);
  const grassRefs = useRef<(THREE.Group | null)[]>([]);
  const particleRefs = useRef<(THREE.Mesh | null)[]>([]);

  const bossRef = useRef<THREE.Group | null>(null);
  const fireballRefs = useRef<(THREE.Mesh | null)[]>([]);
  const warningRefs = useRef<(THREE.Mesh | null)[]>([]);
  const warpRef = useRef<THREE.Mesh | null>(null);

  // Key stats checkers to throttle React re-render triggers
  const lastScoreRef = useRef(-1);
  const lastLivesRef = useRef(-1);
  const lastItemsCollectedRef = useRef(-1);
  const lastDistanceRef = useRef(-1);
  const lastStatsUpdate = useRef(0);

  // Initialize Level entities in stateRef.current
  useEffect(() => {
    // Spawn 25 collectibles on the 50x50 map (falling from sky)
    const newCollectibles: Item3D[] = [];
    for (let i = 0; i < 25; i++) {
      newCollectibles.push({
        id: i,
        x: (Math.random() - 0.5) * 40,
        y: 12 + Math.random() * 15, // start high up to fall down
        z: -18 + Math.random() * 32,
        targetY: 0.7,
        fallSpeed: 0.05 + Math.random() * 0.05,
        collected: false,
        bobOffset: Math.random() * Math.PI * 2,
      });
    }
    stateRef.current.collectibles = newCollectibles;

    // Spawn 35 Wandering Spirits/Ghosts
    const newSpirits: Spirit3D[] = [];
    const diffMultiplier = settings.difficulty === 'easy' ? 0.7 : settings.difficulty === 'hard' ? 1.4 : 1.0;
    for (let i = 0; i < 35; i++) {
      newSpirits.push({
        id: i,
        x: (Math.random() - 0.5) * 36,
        z: -16 + Math.random() * 28,
        yOffset: 0,
        knockbackX: 0,
        knockbackZ: 0,
        knockbackY: 0,
        active: i < 6, // 6 active initially, others spawn in loop
        hp: 2,
        maxHp: 2,
        flashTimer: 0,
        flashType: 'hit',
        deathAnimActive: false,
        deathTimer: 0,
        speed: (0.04 + Math.random() * 0.03) * diffMultiplier,
        angle: Math.random() * Math.PI * 2,
        animFrame: 0,
        animTimer: Math.random() * 10,
        facingRight: Math.random() > 0.5,
      });
    }
    stateRef.current.spirits = newSpirits;

    // Spawn 40 Grass items across the ground
    const newGrass: Grass3D[] = [];
    for (let i = 0; i < 40; i++) {
      newGrass.push({
        id: i,
        x: (Math.random() - 0.5) * 44,
        z: (Math.random() - 0.5) * 44,
        currentScaleY: 1.0,
        targetScaleY: 1.0,
      });
    }
    stateRef.current.grass = newGrass;
    stateRef.current.particles = Array.from({ length: 60 }, (_, idx) => ({
      id: idx,
      x: 0,
      y: -100, // hidden initially
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      color: '#fff',
      size: 0.1,
      life: 0,
      maxLife: 1,
    }));
  }, [settings.difficulty]);

  // Handle keyboard capture
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused || stateRef.current.gameEnded) return;
      const code = e.code;
      const key = e.key.toLowerCase();
      
      // Support WASD (both English and Thai keyboard layouts 'ไ','ฟ','ห','ก' and case-insensitive)
      if (code === 'KeyW' || key === 'w' || key === 'ไ') {
        stateRef.current.keys.w = true;
      }
      if (key === 'arrowup') {
        stateRef.current.keys.arrowup = true;
      }

      if (code === 'KeyS' || key === 's' || key === 'ห') {
        stateRef.current.keys.s = true;
      }
      if (key === 'arrowdown') {
        stateRef.current.keys.arrowdown = true;
      }

      if (code === 'KeyA' || key === 'a' || key === 'ฟ') {
        stateRef.current.keys.a = true;
      }
      if (key === 'arrowleft') {
        stateRef.current.keys.arrowleft = true;
      }

      if (code === 'KeyD' || key === 'd' || key === 'ก') {
        stateRef.current.keys.d = true;
      }
      if (key === 'arrowright') {
        stateRef.current.keys.arrowright = true;
      }

      // Action abilities
      if (code === 'KeyP' || key === 'p' || key === 'ย') {
        triggerAttack();
      }
      if (code === 'KeyO' || key === 'o' || key === 'น') {
        triggerDance();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      const key = e.key.toLowerCase();

      if (code === 'KeyW' || key === 'w' || key === 'ไ') {
        stateRef.current.keys.w = false;
      }
      if (key === 'arrowup') {
        stateRef.current.keys.arrowup = false;
      }

      if (code === 'KeyS' || key === 's' || key === 'ห') {
        stateRef.current.keys.s = false;
      }
      if (key === 'arrowdown') {
        stateRef.current.keys.arrowdown = false;
      }

      if (code === 'KeyA' || key === 'a' || key === 'ฟ') {
        stateRef.current.keys.a = false;
      }
      if (key === 'arrowleft') {
        stateRef.current.keys.arrowleft = false;
      }

      if (code === 'KeyD' || key === 'd' || key === 'ก') {
        stateRef.current.keys.d = false;
      }
      if (key === 'arrowright') {
        stateRef.current.keys.arrowright = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPaused]);

  // Circular particle pool queue index
  const nextParticleIdx = useRef(0);

  // Particle spawning manager using fixed ref pool
  const spawnParticles = (x: number, y: number, z: number, color: string, count: number, speed: number) => {
    for (let i = 0; i < count; i++) {
      const idx = nextParticleIdx.current;
      stateRef.current.particles[idx] = {
        id: idx,
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * speed * 0.05,
        vy: (Math.random() * 0.5 + 0.2) * speed * 0.05,
        vz: (Math.random() - 0.5) * speed * 0.05,
        color,
        size: Math.random() * 0.12 + 0.06,
        life: 30 + Math.floor(Math.random() * 15),
        maxLife: 45,
      };
      nextParticleIdx.current = (nextParticleIdx.current + 1) % 60;
    }
  };

  // Trigger visual attack burst
  const triggerAttack = () => {
    const player = stateRef.current.player;
    if (player.actionState === 'attack') return;

    player.actionState = 'attack';
    player.actionTimer = 20; // 20 frames

    sound.playClick();

    // Spawns dust splash in front
    const faceDir = player.facingRight ? 1.5 : -1.5;
    spawnParticles(player.x + faceDir, player.y - 0.2, player.z, characterPreset.glowColor, 12, 6);

    // Defeat spirits in range
    stateRef.current.spirits.forEach(sp => {
      if (!sp.active || sp.deathAnimActive) return;
      const dx = sp.x - player.x;
      const dz = sp.z - player.z;
      const dist = Math.sqrt(dx * dx + dz * dz) || 1.0;
      
      // Attack range of 2.6 units
      if (dist < 2.6) {
        sound.playCollect();
        
        // Decrement HP
        sp.hp -= 1;
        sp.flashTimer = 25; // Flashes red
        sp.flashType = 'hit';
        
        const angle = Math.atan2(dz, dx);

        if (sp.hp <= 0) {
          // Second Hit: Defeated! Fly away and rapid flash white
          stateRef.current.stats.score += 250;
          stateRef.current.defeatedNormalCount++;
          spawnParticles(sp.x, 1.2, sp.z, '#ffffff', 20, 6);
          
          sp.deathAnimActive = true;
          sp.deathTimer = 45; // 45 frames of dramatic death sequence
          sp.knockbackX = Math.cos(angle) * 0.5;
          sp.knockbackZ = Math.sin(angle) * 0.5;
          sp.knockbackY = 0.25; // fly upwards!
        } else {
          // First Hit: Knockback opposite to direction
          stateRef.current.stats.score += 100;
          spawnParticles(sp.x, 1.2, sp.z, '#ef4444', 12, 4);
          
          sp.knockbackX = Math.cos(angle) * 0.35;
          sp.knockbackZ = Math.sin(angle) * 0.35;
        }
      }
    });

    // Damage Boss if active and in range
    const boss = stateRef.current.boss;
    if (boss.active && boss.state !== 'defeated') {
      const dx = boss.x - player.x;
      const dz = boss.z - player.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 3.8) {
        sound.playCollect();
        boss.hp -= 1;
        boss.flashTimer = 25;
        spawnParticles(boss.x, boss.y - 0.5, boss.z, '#ef4444', 18, 5);
        if (boss.hp <= 0) {
          boss.state = 'defeated';
          boss.stateTimer = 3.0; // 3 seconds of defeat animation
          stateRef.current.stats.score += 2000;
          spawnParticles(boss.x, boss.y, boss.z, '#f59e0b', 45, 12);
        }
      }
    }
  };

  // Trigger Dance skill wave
  const triggerDance = () => {
    const player = stateRef.current.player;
    if (player.actionState === 'dance') return;

    player.actionState = 'dance';
    player.actionTimer = 55; // ~0.9s duration

    sound.playJump();

    // Reset dome hit for boss
    stateRef.current.boss.domeHit = false;

    // Trigger glowing ground dome
    stateRef.current.skillCircle = {
      active: true,
      radius: 0.1,
      maxRadius: 7.0,
      x: player.x,
      z: player.z,
    };
  };

  // Handle Main Frame Updates
  useFrame((state, delta) => {
    if (isPaused || stateRef.current.gameEnded) return;

    const keys = stateRef.current.keys;
    const player = stateRef.current.player;
    const skill = stateRef.current.skillCircle;

    // 1. Process movement inputs (Physical keyboard + virtual controls merged)
    let moveX = 0;
    let moveZ = 0;

    if (keys.w || keys.arrowup || virtualKeys.w) moveZ -= 1;
    if (keys.s || keys.arrowdown || virtualKeys.s) moveZ += 1;
    if (keys.a || keys.arrowleft || virtualKeys.a) moveX -= 1;
    if (keys.d || keys.arrowright || virtualKeys.d) moveX += 1;

    // Diagonal Speed Normalization
    if (moveX !== 0 && moveZ !== 0) {
      const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
      moveX /= len;
      moveZ /= len;
    }

    const currentSpeed = characterPreset.speed * 0.024;
    
    // Smooth translation
    player.x += moveX * currentSpeed;
    player.z += moveZ * currentSpeed;

    // Frame boundaries clamping (50x50 field, boundaries at -24 and +24)
    player.x = Math.max(-24, Math.min(24, player.x));
    player.z = Math.max(-24, Math.min(24, player.z));

    // Update facing orientation
    if (moveX > 0.1) player.facingRight = true;
    else if (moveX < -0.1) player.facingRight = false;

    // 2. Manage Timers
    if (player.actionTimer > 0) {
      player.actionTimer--;
      if (player.actionTimer <= 0) {
        player.actionState = 'idle';
      }
    } else if (Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05) {
      player.actionState = 'walk';
    } else {
      player.actionState = 'idle';
    }

    if (player.invulnTimer > 0) {
      player.invulnTimer--;
    }

    // 3. Expand skill circle if active
    if (skill.active) {
      skill.radius += (skill.maxRadius - skill.radius) * 0.08;
      
      // Banish spirits intersecting the expanding dome
      stateRef.current.spirits.forEach(sp => {
        if (!sp.active || sp.deathAnimActive) return;
        const dx = sp.x - skill.x;
        const dz = sp.z - skill.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        
        if (dist < skill.radius) {
          sound.playCollect();
          
          sp.hp = 0; // instantly defeat
          stateRef.current.stats.score += 200;
          stateRef.current.defeatedNormalCount++;
          spawnParticles(sp.x, 1.2, sp.z, characterPreset.glowColor, 20, 7);
          
          const angle = Math.atan2(dz, dx);
          sp.deathAnimActive = true;
          sp.deathTimer = 45;
          sp.knockbackX = Math.cos(angle) * 0.5;
          sp.knockbackZ = Math.sin(angle) * 0.5;
          sp.knockbackY = 0.25;
        }
      });

      // Hit Boss inside expanding dome
      const bObj = stateRef.current.boss;
      if (bObj.active && bObj.state !== 'defeated' && !bObj.domeHit) {
        const dx = bObj.x - skill.x;
        const dz = bObj.z - skill.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < skill.radius) {
          bObj.domeHit = true;
          sound.playCollect();
          bObj.hp -= 3; // Huge damage from ritual dance!
          bObj.flashTimer = 25;
          spawnParticles(bObj.x, bObj.y - 0.5, bObj.z, characterPreset.glowColor, 25, 6);
          if (bObj.hp <= 0) {
            bObj.state = 'defeated';
            bObj.stateTimer = 3.0;
            stateRef.current.stats.score += 2000;
            spawnParticles(bObj.x, bObj.y, bObj.z, '#f59e0b', 45, 12);
          }
        }
      }

      if (skill.radius >= skill.maxRadius - 0.2) {
        skill.active = false;
      }
    }

    // 4. Update floating/wandering spirits tracking
    const ghostTrackSpeed = settings.difficulty === 'easy' ? 0.012 : settings.difficulty === 'hard' ? 0.034 : 0.022;
    stateRef.current.spirits.forEach(sp => {
      if (!sp.active) return;

      // Handle death animation
      if (sp.deathAnimActive) {
        sp.deathTimer--;
        
        // Fly away
        sp.x += sp.knockbackX;
        sp.z += sp.knockbackZ;
        sp.yOffset += sp.knockbackY;
        
        sp.knockbackX *= 0.95;
        sp.knockbackZ *= 0.95;
        sp.knockbackY -= 0.01; // gravity pull
        
        if (sp.deathTimer <= 0) {
          sp.active = false;
        }
        return;
      }

      // Knockback decay for standard hit
      sp.x += sp.knockbackX;
      sp.z += sp.knockbackZ;
      sp.knockbackX *= 0.88;
      sp.knockbackZ *= 0.88;

      // Slow track towards player position
      const dx = player.x - sp.x;
      const dz = player.z - sp.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      
      if (dist > 0.1) {
        const tx = (dx / dist) * ghostTrackSpeed;
        const tz = (dz / dist) * ghostTrackSpeed;
        sp.x += tx;
        sp.z += tz;
        
        if (tx > 0.01) sp.facingRight = true;
        else if (tx < -0.01) sp.facingRight = false;
      }

      // Damage Player on contact
      if (dist < 1.1 && player.invulnTimer <= 0) {
        player.invulnTimer = 75; // 1.25s recovery frames
        stateRef.current.stats.lives = Math.max(0, stateRef.current.stats.lives - 1);
        sound.playHit();
        
        // Rebound knockback away from spirit
        player.x -= (dx / dist) * 1.8;
        player.z -= (dz / dist) * 1.8;

        spawnParticles(player.x, player.y, player.z, '#ef4444', 25, 6);
        
        // Flash red on attack
        sp.flashTimer = 40;
        sp.flashType = 'attack';
      }

      // Decelerate flash timer
      if (sp.flashTimer > 0) {
        sp.flashTimer--;
      }
    });

    // 4a. Random Enemy Spawning Loop
    stateRef.current.enemySpawnTimer -= delta;
    if (stateRef.current.enemySpawnTimer <= 0) {
      // Set new random timer between 1.0 and 3.0 seconds (if boss is active, slower: 2.0 to 4.5s)
      const isBossActive = stateRef.current.boss.active;
      stateRef.current.enemySpawnTimer = isBossActive 
        ? 2.0 + Math.random() * 2.5 
        : 1.0 + Math.random() * 2.0;
      
      // Find an inactive spirit in the pool
      const inactiveSpirit = stateRef.current.spirits.find(sp => !sp.active);
      if (inactiveSpirit) {
        // Spawn at a random angle around the player, at distance of 14-22 units
        const angle = Math.random() * Math.PI * 2;
        const dist = 14 + Math.random() * 8;
        const spawnX = Math.max(-23, Math.min(23, player.x + Math.cos(angle) * dist));
        const spawnZ = Math.max(-23, Math.min(23, player.z + Math.sin(angle) * dist));
        const diffMultiplier = settings.difficulty === 'easy' ? 0.7 : settings.difficulty === 'hard' ? 1.4 : 1.0;

        inactiveSpirit.x = spawnX;
        inactiveSpirit.z = spawnZ;
        inactiveSpirit.yOffset = 0;
        inactiveSpirit.knockbackX = 0;
        inactiveSpirit.knockbackZ = 0;
        inactiveSpirit.knockbackY = 0;
        inactiveSpirit.active = true;
        inactiveSpirit.hp = 2;
        inactiveSpirit.maxHp = 2;
        inactiveSpirit.flashTimer = 0;
        inactiveSpirit.flashType = 'hit';
        inactiveSpirit.deathAnimActive = false;
        inactiveSpirit.deathTimer = 0;
        inactiveSpirit.speed = (0.04 + Math.random() * 0.03) * diffMultiplier;
        inactiveSpirit.angle = Math.random() * Math.PI * 2;
        inactiveSpirit.animFrame = 0;
        inactiveSpirit.animTimer = Math.random() * 10;
        inactiveSpirit.facingRight = Math.random() > 0.5;
        
        // Spawn entrance visual particles
        spawnParticles(spawnX, 1.2, spawnZ, '#ca8a04', 8, 3);
      }
    }

    // --- BOSS SYSTEM ---
    const boss = stateRef.current.boss;
    
    // Check if we should spawn the boss
    if (stateRef.current.defeatedNormalCount >= 10 && !boss.active && boss.state !== 'defeated' && !stateRef.current.warpPortal.active) {
      boss.active = true;
      boss.x = 0;
      boss.y = 3.5;
      boss.z = -22;
      boss.hp = 15;
      boss.maxHp = 15;
      boss.state = 'idle';
      boss.stateTimer = 2.0; // 2 seconds in idle
      
      // Clear out some existing spirits to give space for the boss fight!
      stateRef.current.spirits.forEach(sp => {
        if (sp.active && !sp.deathAnimActive) {
          sp.deathAnimActive = true;
          sp.deathTimer = 30;
          sp.knockbackX = (Math.random() - 0.5) * 0.4;
          sp.knockbackZ = (Math.random() - 0.5) * 0.4;
          sp.knockbackY = 0.2;
        }
      });
      
      // Giant particle explosion at the Pagoda where the boss spawns!
      spawnParticles(0, 3.5, -22, '#ca8a04', 40, 10);
      sound.playJump();
    }

    if (boss.active) {
      boss.stateTimer -= delta;
      
      if (boss.flashTimer > 0) {
        boss.flashTimer--;
      }

      // State transitions
      if (boss.stateTimer <= 0) {
        if (boss.state === 'idle') {
          // Transition to Dash-In (Close)
          boss.state = 'dash_in';
          boss.stateTimer = 1.5;
          boss.targetX = player.x;
          boss.targetZ = player.z;
        } else if (boss.state === 'dash_in') {
          // Transition to Cast (preparing to shoot)
          boss.state = 'cast';
          boss.stateTimer = 2.5;
          boss.shootTimer = 0.5; // Shoot first fireball in 0.5s
        } else if (boss.state === 'cast') {
          // Transition to Dash-Out (Far)
          boss.state = 'dash_out';
          boss.stateTimer = 1.5;
          boss.targetX = 0;
          boss.targetZ = -22; // fly back to Pagoda
        } else if (boss.state === 'dash_out') {
          // Transition back to Idle
          boss.state = 'idle';
          boss.stateTimer = 2.0;
        } else if (boss.state === 'defeated') {
          // Boss is completely dead
          boss.active = false;
          stateRef.current.warpPortal.active = true;
          stateRef.current.warpPortal.x = 0;
          stateRef.current.warpPortal.z = -22;
          spawnParticles(0, 1.8, -22, '#a855f7', 45, 8);
        }
      }

      // Behavior updates
      if (boss.state === 'idle') {
        boss.y = 3.5 + Math.sin(state.clock.getElapsedTime() * 3) * 0.3;
        boss.scale = 4.5;
      } else if (boss.state === 'dash_in') {
        boss.x += (boss.targetX - boss.x) * 0.08;
        boss.z += (boss.targetZ - boss.z) * 0.08;
        boss.y = 3.5 + Math.sin(state.clock.getElapsedTime() * 4) * 0.2;
        
        // Expand boss scale up to 5.5
        boss.scale += (5.5 - boss.scale) * 0.08;
        boss.facingRight = player.x > boss.x;
      } else if (boss.state === 'cast') {
        // Pulsing scale during cast
        boss.scale = 5.5 + Math.sin(state.clock.getElapsedTime() * 15) * 0.4;
        
        boss.shootTimer -= delta;
        if (boss.shootTimer <= 0) {
          boss.shootTimer = 0.7; // shoot next fireball
          
          // Targeting player with slight randomness
          const targetX = player.x + (Math.random() - 0.5) * 4.0;
          const targetZ = player.z + (Math.random() - 0.5) * 4.0;
          
          const inactiveFb = stateRef.current.fireballs.find(f => !f.active);
          if (inactiveFb) {
            inactiveFb.active = true;
            inactiveFb.x = boss.x;
            inactiveFb.y = boss.y;
            inactiveFb.z = boss.z;
            inactiveFb.startX = boss.x;
            inactiveFb.startY = boss.y;
            inactiveFb.startZ = boss.z;
            inactiveFb.targetX = targetX;
            inactiveFb.targetZ = targetZ;
            inactiveFb.state = 'flying_up';
            inactiveFb.progress = 0;
            
            sound.playHit();
          }
        }
      } else if (boss.state === 'dash_out') {
        boss.x += (boss.targetX - boss.x) * 0.08;
        boss.z += (boss.targetZ - boss.z) * 0.08;
        boss.y = 3.5 + Math.sin(state.clock.getElapsedTime() * 3) * 0.2;
        
        // Shrink boss scale back to 4.5
        boss.scale += (4.5 - boss.scale) * 0.08;
        boss.facingRight = boss.targetX > boss.x;
      } else if (boss.state === 'defeated') {
        boss.y += delta * 1.5;
        boss.scale += (0.1 - boss.scale) * 0.04;
      }

      // Synchronize boss Billboard ref
      if (bossRef.current) {
        bossRef.current.position.set(boss.x, boss.y, boss.z);
        bossRef.current.scale.set(boss.facingRight ? -boss.scale : boss.scale, boss.scale, 1.0);
        bossRef.current.visible = true;
        
        boss.animTimer += delta * 4;
        const bossFrame = Math.floor(boss.animTimer) % 2;
        bossTexture.offset.y = (1 - bossFrame) * 0.5;

        const bossMesh = bossRef.current.children[0] as THREE.Mesh | undefined;
        if (bossMesh && bossMesh.material) {
          const mat = bossMesh.material as THREE.MeshBasicMaterial;
          if (boss.state === 'defeated') {
            const flashOn = Math.floor(state.clock.getElapsedTime() * 30) % 2 === 0;
            mat.color.set(flashOn ? '#ffffff' : '#555555');
            mat.opacity = Math.max(0, boss.stateTimer / 3.0);
          } else if (boss.flashTimer > 0) {
            mat.color.set('#ff4444');
          } else {
            mat.color.set('#ffffff');
          }
        }
      }
    } else {
      if (bossRef.current) {
        bossRef.current.visible = false;
      }
    }

    // --- FIREBALL UPDATES ---
    stateRef.current.fireballs.forEach((fb, idx) => {
      const fbRef = fireballRefs.current[idx];
      const warnRef = warningRefs.current[idx];
      
      if (!fb.active) {
        if (fbRef) fbRef.visible = false;
        if (warnRef) warnRef.visible = false;
        return;
      }

      if (fb.state === 'flying_up') {
        fb.y += 0.45;
        if (fb.y >= 16) {
          fb.state = 'falling';
          fb.x = fb.targetX;
          fb.z = fb.targetZ;
        }
      } else if (fb.state === 'falling') {
        fb.y -= 0.32;
        if (fb.y <= 0.5) {
          fb.active = false;
          sound.playHit();
          spawnParticles(fb.targetX, 0.4, fb.targetZ, '#ef4444', 18, 5);
          
          const dx = player.x - fb.targetX;
          const dz = player.z - fb.targetZ;
          const dist = Math.sqrt(dx * dx + dz * dz);
          if (dist < 1.8 && player.invulnTimer <= 0) {
            player.invulnTimer = 75;
            stateRef.current.stats.lives = Math.max(0, stateRef.current.stats.lives - 1);
            sound.playHit();
            
            const pushAngle = Math.atan2(player.z - fb.targetZ, player.x - fb.targetX) || Math.random() * Math.PI * 2;
            player.x += Math.cos(pushAngle) * 2.2;
            player.z += Math.sin(pushAngle) * 2.2;
            spawnParticles(player.x, player.y, player.z, '#ef4444', 25, 6);
          }
        }
      }

      if (fbRef) {
        fbRef.position.set(fb.x, fb.y, fb.z);
        fbRef.visible = true;
      }

      if (warnRef) {
        warnRef.position.set(fb.targetX, 0.05, fb.targetZ);
        warnRef.visible = true;
        const pulse = 0.5 + Math.sin(state.clock.getElapsedTime() * 15) * 0.25;
        warnRef.scale.set(pulse, pulse, 1.0);
      }
    });

    // --- WARP PORTAL UPDATES ---
    const wp = stateRef.current.warpPortal;
    if (wp.active) {
      wp.scale += (1.0 - wp.scale) * 0.05;
      wp.angle += delta * 2.0;
      
      if (warpRef.current) {
        warpRef.current.position.set(wp.x, 1.8, wp.z);
        warpRef.current.scale.set(wp.scale, wp.scale, wp.scale);
        warpRef.current.rotation.y = wp.angle;
        warpRef.current.rotation.z = wp.angle * 0.5;
        warpRef.current.visible = true;
      }
      
      const dx = player.x - wp.x;
      const dz = player.z - wp.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 1.8 && !stateRef.current.gameEnded) {
        stateRef.current.gameEnded = true;
        sound.playVictory();
        onVictoryTrigger();
      }
    } else {
      if (warpRef.current) {
        warpRef.current.visible = false;
      }
    }

    // 4e. Sync visual meshes of spirits
    spiritRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      const sp = stateRef.current.spirits[idx];
      const tex = spiritTextures[idx];
      
      if (sp && sp.active) {
        ref.position.set(sp.x, 2.2 + sp.yOffset + Math.sin(state.clock.getElapsedTime() * 2 + sp.id) * 0.15, sp.z);
        ref.visible = true;

        // Scale flip based on facing direction (original sprite faces left, so flip scale.x if facingRight is true)
        const scaleVal = sp.deathAnimActive ? (sp.deathTimer / 45) * 2.2 : 2.2;
        ref.scale.set(sp.facingRight ? -scaleVal : scaleVal, scaleVal, 1.0);

        // Animate sprite frames (Walking vs Standing)
        sp.animTimer += delta * 8;
        const isWalking = !sp.deathAnimActive && (Math.abs(sp.knockbackX) > 0.05 || Math.abs(sp.knockbackZ) > 0.05 || true);
        const row = isWalking ? 1 : 0;
        const col = Math.floor(sp.animTimer) % 4;

        tex.offset.x = col * 0.25;
        tex.offset.y = (1 - row) * 0.5;

        // Tint and flashing
        const mesh = ref.children[0] as THREE.Mesh | undefined;
        if (mesh && mesh.material) {
          const material = mesh.material as THREE.MeshBasicMaterial;
          if (sp.deathAnimActive) {
            const flashOn = Math.floor(state.clock.getElapsedTime() * 30) % 2 === 0;
            material.color.set(flashOn ? '#ffffff' : '#333333');
            material.opacity = sp.deathTimer / 45;
          } else if (sp.flashTimer > 0) {
            if (sp.flashType === 'hit') {
              material.color.set('#ff4444');
              material.opacity = 1.0;
            } else {
              // attack flash
              const flashOn = Math.floor(state.clock.getElapsedTime() * 15) % 2 === 0;
              material.color.set(flashOn ? '#ff3333' : '#ffffff');
              material.opacity = 1.0;
            }
          } else {
            material.color.set('#ffffff');
            material.opacity = 1.0;
          }
        }
      } else {
        ref.visible = false;
      }
    });

    // 4c. Update Grass Scale
    stateRef.current.grass.forEach((g) => {
      const dx = g.x - player.x;
      const dz = g.z - player.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 1.1) {
        g.targetScaleY = 0.15;
      } else {
        g.targetScaleY = 1.0;
      }
      g.currentScaleY += (g.targetScaleY - g.currentScaleY) * 0.15;
    });

    // 4d. Sync visual meshes of grass
    grassRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      const g = stateRef.current.grass[idx];
      if (g) {
        ref.position.set(g.x, 1.4 * g.currentScaleY, g.z);
        ref.scale.set(2.8, 2.8 * g.currentScaleY, 1.0);
        ref.visible = true;
      } else {
        ref.visible = false;
      }
    });

    // 5. Update Collectible Pickups
    stateRef.current.collectibles.forEach(item => {
      // Let the item fall down if it is above its target height
      if (item.y > item.targetY) {
        item.y = Math.max(item.targetY, item.y - item.fallSpeed);
      }

      if (item.collected) return;
      
      const dx = item.x - player.x;
      const dz = item.z - player.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < 1.1) {
        item.collected = true;
        sound.playCollect();
        
        // Restore 1 life (เติมพลัง)
        if (stateRef.current.stats.lives < stateRef.current.stats.maxLives) {
          stateRef.current.stats.lives = Math.min(stateRef.current.stats.maxLives, stateRef.current.stats.lives + 1);
        }
        
        stateRef.current.stats.score += 300;
        stateRef.current.stats.itemsCollected += 1;

        // Visual flash color matching the glowing golden-orange item theme
        spawnParticles(item.x, item.y, item.z, '#fbbf24', 16, 5);
      }
    });

    // 5b. Sync visual meshes of collectibles
    collectibleRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      const item = stateRef.current.collectibles[idx];
      if (item && !item.collected) {
        const bob = Math.sin(state.clock.getElapsedTime() * 3 + item.bobOffset) * 0.12;
        ref.position.set(item.x, item.y + bob, item.z);
        ref.visible = true;
      } else {
        ref.visible = false;
      }
    });

    // 6. Update Particles velocities
    stateRef.current.particles.forEach(p => {
      if (p.life <= 0) return;
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;
      p.vy -= 0.003; // gravity drag
      p.life -= 1;
    });

    // 6b. Sync visual meshes of particles
    particleRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const p = stateRef.current.particles[idx];
      if (p && p.life > 0) {
        mesh.position.set(p.x, p.y, p.z);
        mesh.scale.set(p.size, p.size, p.size);
        (mesh.material as THREE.MeshBasicMaterial).color.set(p.color);
        (mesh.material as THREE.MeshBasicMaterial).opacity = p.life / p.maxLife;
        mesh.visible = true;
      } else {
        mesh.visible = false;
      }
    });

    // 7. Check Game Over / Victory Conditions
    if (stateRef.current.stats.lives <= 0 && !stateRef.current.gameEnded) {
      stateRef.current.gameEnded = true;
      sound.playGameOver();
      onGameOverTrigger();
    }

    // Touch the shrine of Prathat Sri Song Rak at Z = -22 to win!
    const shrineDist = Math.sqrt(player.x * player.x + (player.z - (-22)) * (player.z - (-22)));
    if (shrineDist < 2.5 && !stateRef.current.gameEnded) {
      stateRef.current.gameEnded = true;
      sound.playVictory();
      onVictoryTrigger();
    }

    // 8. Align Sprite Plane Facing Direction to face the camera
    if (playerMeshRef.current) {
      playerMeshRef.current.quaternion.copy(camera.quaternion);
      
      // Horizontal visual flip depending on facing orientation
      const scaleX = player.facingRight ? 2.2 : -2.2;
      playerMeshRef.current.scale.set(scaleX, 2.2, 1);

      // Interpolate mesh position to state position
      playerMeshRef.current.position.set(player.x, player.y, player.z);
    }

    // 9. Position Smooth Follow Camera
    const targetCamX = player.x;
    const targetCamY = player.y + 7.5;
    const targetCamZ = player.z + 9.5;
    camera.position.x += (targetCamX - camera.position.x) * 0.08;
    camera.position.y += (targetCamY - camera.position.y) * 0.08;
    camera.position.z += (targetCamZ - camera.position.z) * 0.08;
    camera.lookAt(player.x, player.y, player.z);

    // 10. Animation Offset Calculations
    let animRow = 0;
    let animSpeed = 4;
    if (player.actionState === 'attack') {
      animRow = 2;
      animSpeed = 12;
    } else if (player.actionState === 'dance') {
      animRow = 3;
      animSpeed = 10;
    } else if (player.actionState === 'walk') {
      animRow = 1;
      animSpeed = 11;
    } else {
      animRow = 0;
      animSpeed = 4;
    }

    const t = state.clock.getElapsedTime();
    const frameIdx = Math.floor(t * animSpeed) % 4;
    playerTexture.offset.x = frameIdx * 0.25;
    playerTexture.offset.y = (3 - animRow) * 0.25;

    // 11. Sync stats back to UI HUD efficiently
    // Distance mapped: Starts Z=20 (0m) to Z=-22 (1500m)
    const totalUnitsRange = 42; // 20 - (-22)
    const currentProgZ = 20 - player.z;
    const currentDistance = Math.min(1500, Math.max(0, Math.round((currentProgZ / totalUnitsRange) * 1500)));

    const now = state.clock.getElapsedTime();
    const curStats = stateRef.current.stats;
    if (
      now - lastStatsUpdate.current > 0.05 || // Update more frequently for smooth boss health bar
      curStats.score !== lastScoreRef.current ||
      curStats.lives !== lastLivesRef.current ||
      curStats.itemsCollected !== lastItemsCollectedRef.current ||
      currentDistance !== lastDistanceRef.current ||
      stateRef.current.boss.active ||
      stateRef.current.defeatedNormalCount !== lastScoreRef.current // trigger on defeat count change
    ) {
      onStatsUpdate(
        {
          score: curStats.score,
          itemsCollected: curStats.itemsCollected,
          lives: curStats.lives,
          maxLives: curStats.maxLives,
          distance: currentDistance,
          highScore: Math.max(curStats.score, parseInt(localStorage.getItem('dansai_highscore') || '0', 10)),
        },
        stateRef.current.boss.active,
        stateRef.current.boss.hp,
        stateRef.current.boss.maxHp,
        stateRef.current.defeatedNormalCount
      );
      lastStatsUpdate.current = now;
      lastScoreRef.current = curStats.score;
      lastLivesRef.current = curStats.lives;
      lastItemsCollectedRef.current = curStats.itemsCollected;
      lastDistanceRef.current = currentDistance;
    }
  });

  // Helper function to get collectible map statically
  const getCollectibleType = (idx: number) => {
    if (idx % 4 === 0) return 'flower';
    if (idx % 4 === 1) return 'bell';
    return 'rice';
  };

  return (
    <>
      {/* Ambient Lighting - Deep Cosmic Night Theme */}
      <ambientLight intensity={1.1} color="#1e1b4b" />
      <directionalLight position={[10, 20, 10]} intensity={1.4} color="#fdba74" castShadow />
      
      {/* Floor Ground plane size 50x50 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial map={groundTexture} roughness={0.85} />
      </mesh>

      {/* Boundary Fences / Mountains at borders */}
      <group>
        {/* Prathat Sri Song Rak shrine Pagoda */}
        <Pagoda position={[0, 0, -22]} />

        {/* Scattered Festival Torches / Lanterns */}
        <LanternPole position={[-8, 0, -18]} />
        <LanternPole position={[8, 0, -18]} />
        <LanternPole position={[-16, 0, -10]} />
        <LanternPole position={[16, 0, -10]} />
        <LanternPole position={[-12, 0, 2]} />
        <LanternPole position={[12, 0, 2]} />
        <LanternPole position={[-6, 0, 12]} />
        <LanternPole position={[6, 0, 12]} />

        {/* Border Trees */}
        <PineTree position={[-23, 0, -23]} />
        <PineTree position={[-18, 0, -24]} />
        <PineTree position={[18, 0, -24]} />
        <PineTree position={[23, 0, -23]} />
        <PineTree position={[-24, 0, -12]} />
        <PineTree position={[24, 0, -12]} />
        <PineTree position={[-24, 0, 0]} />
        <PineTree position={[24, 0, 0]} />
        <PineTree position={[-24, 0, 12]} />
        <PineTree position={[24, 0, 12]} />
        <PineTree position={[-18, 0, 24]} />
        <PineTree position={[18, 0, 24]} />
      </group>

      {/* 3D EXPANDING SKILL WAVE RING */}
      {stateRef.current.skillCircle.active && (
        <mesh position={[stateRef.current.skillCircle.x, 0.08, stateRef.current.skillCircle.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[stateRef.current.skillCircle.radius - 0.2, stateRef.current.skillCircle.radius + 0.1, 32]} />
          <meshBasicMaterial
            color={characterPreset.glowColor}
            transparent
            opacity={0.7 * (1 - stateRef.current.skillCircle.radius / stateRef.current.skillCircle.maxRadius)}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* PLAYER BILLBOARD CHARACTER */}
      <mesh ref={playerMeshRef} castShadow>
        <planeGeometry args={[2.0, 2.0]} />
        <meshBasicMaterial
          map={playerTexture}
          transparent
          alphaTest={0.4}
          depthWrite={true}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* FLOATING COLLECTIBLES USING REFS */}
      {Array.from({ length: 25 }).map((_, idx) => {
        return (
          <Billboard
            key={idx}
            ref={el => { collectibleRefs.current[idx] = el; }}
            scale={[2.4, 2.4, 1]}
            visible={false}
          >
            <mesh>
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial
                map={itemTexture}
                transparent
                depthWrite={false}
              />
            </mesh>
          </Billboard>
        );
      })}

      {/* GROUND GRASS ITEMS USING REFS */}
      {Array.from({ length: 40 }).map((_, idx) => (
        <Billboard
          key={`grass-${idx}`}
          ref={el => { grassRefs.current[idx] = el; }}
          scale={[2.8, 2.8, 1]}
          visible={false}
        >
          <mesh>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={grassTexture}
              transparent
              depthWrite={false}
            />
          </mesh>
        </Billboard>
      ))}

      {/* FLOATING WANDERING SPIRITS (ENEMIES) USING REFS */}
      {Array.from({ length: 35 }).map((_, idx) => (
        <Billboard
          key={`spirit-${idx}`}
          ref={el => { spiritRefs.current[idx] = el; }}
          scale={[2.2, 2.2, 1]}
          visible={false}
        >
          <mesh>
            <planeGeometry args={[2.0, 2.0]} />
            <meshBasicMaterial
              map={spiritTextures[idx]}
              transparent
              depthWrite={false}
            />
          </mesh>
        </Billboard>
      ))}

      {/* BOSS BILLBOARD CHARACTER */}
      <Billboard
        ref={bossRef}
        scale={[4.5, 4.5, 1]}
        visible={false}
      >
        <mesh>
          <planeGeometry args={[1.0, 1.0]} />
          <meshBasicMaterial
            map={bossTexture}
            transparent
            alphaTest={0.4}
            depthWrite={true}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Billboard>

      {/* BOSS FIREBALLS */}
      {Array.from({ length: 8 }).map((_, idx) => (
        <mesh
          key={`fireball-${idx}`}
          ref={el => { fireballRefs.current[idx] = el; }}
          visible={false}
          castShadow
        >
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshBasicMaterial color="#f97316" />
        </mesh>
      ))}

      {/* FIREBALL GROUND WARNING INDICATORS */}
      {Array.from({ length: 8 }).map((_, idx) => (
        <mesh
          key={`warning-${idx}`}
          ref={el => { warningRefs.current[idx] = el; }}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.05, 0]}
          visible={false}
        >
          <ringGeometry args={[0.1, 1.5, 32]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* WARP PORTAL TO ENDING */}
      <mesh
        ref={warpRef}
        position={[0, 1.8, -22]}
        visible={false}
      >
        <torusGeometry args={[1.5, 0.15, 16, 100]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.8} />
      </mesh>

      {/* 3D DESTRUCTION/SPARK PARTICLES USING REFS */}
      {Array.from({ length: 60 }).map((_, idx) => (
        <mesh
          key={`particle-${idx}`}
          ref={el => { particleRefs.current[idx] = el; }}
          visible={false}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial transparent depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

// Master Wrapper enclosing Game Canvas View and custom Heads Up Display (HUD)
export default function GameCanvas({
  settings,
  characterPreset,
  onGameOver,
  onVictory,
  onBackToMenu,
}: GameCanvasProps) {
  
  // Realtime state mirror for responsive UI overlay
  const [hudStats, setHudStats] = useState<GameStats>({
    score: 0,
    highScore: parseInt(localStorage.getItem('dansai_highscore') || '0', 10),
    distance: 0,
    itemsCollected: 0,
    lives: 5,
    maxLives: 5,
  });

  const [isPaused, setIsPaused] = useState(false);

  // Keyboard listener for Escape key to pause/resume the game
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        sound.playClick();
        setIsPaused(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Virtual controllers tracking for interactive touchscreens/iframe compatibility
  const [virtualKeys, setVirtualKeys] = useState<{ [key: string]: boolean }>({
    w: false,
    s: false,
    a: false,
    d: false,
  });

  const [bossActive, setBossActive] = useState(false);
  const [bossHp, setBossHp] = useState(15);
  const [bossMaxHp, setBossMaxHp] = useState(15);
  const [defeatedCount, setDefeatedCount] = useState(0);

  const handleStatsUpdate = (
    stats: GameStats,
    bActive: boolean,
    bHp: number,
    bMaxHp: number,
    defCount: number
  ) => {
    setHudStats(stats);
    setBossActive(bActive);
    setBossHp(bHp);
    setBossMaxHp(bMaxHp);
    setDefeatedCount(defCount);
  };

  const handleGameOver = () => {
    if (hudStats.score > hudStats.highScore) {
      localStorage.setItem('dansai_highscore', hudStats.score.toString());
    }
    onGameOver(hudStats);
  };

  const handleVictory = () => {
    if (hudStats.score > hudStats.highScore) {
      localStorage.setItem('dansai_highscore', hudStats.score.toString());
    }
    onVictory(hudStats);
  };

  return (
    <div className="min-h-screen game-bg text-white flex flex-col justify-between p-4 relative font-sans overflow-hidden select-none">
      
      {/* 1. TOP HUD ROW */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between gap-3 bg-red-950/15 backdrop-blur-md p-4 rounded-3xl border border-red-900/40 z-10">
        
        {/* Lives / Heart indicators */}
        <div className="flex items-center gap-1.5 bg-black/35 px-4 py-2 rounded-full border border-red-900/25">
          {Array.from({ length: hudStats.maxLives }).map((_, idx) => (
            <motion.span
              key={idx}
              animate={idx < hudStats.lives ? { scale: [1, 1.25, 1] } : { scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="text-lg md:text-xl drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]"
            >
              {idx < hudStats.lives ? '❤️' : '🖤'}
            </motion.span>
          ))}
          <span className="text-[10px] text-red-400 font-mono ml-2 font-bold hidden sm:inline tracking-wider">
            LIVES
          </span>
        </div>

        {/* Progress gauge toward the Pagoda */}
        <div className="flex-grow max-w-xs px-4 hidden md:block">
          <div className="flex justify-between text-[9px] text-zinc-400 font-mono mb-1.5 font-semibold">
            <span>START (ลานวัด)</span>
            <span className="text-amber-400 font-bold uppercase tracking-wider">พระธาตุศรีสองรัก 1500m</span>
          </div>
          <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden border border-red-900/30 relative">
            <div
              className="bg-gradient-to-r from-red-600 to-amber-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${(hudStats.distance / 1500) * 100}%` }}
            />
          </div>
        </div>

        {/* Dynamic statistics block */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="text-right bg-black/35 px-3 py-1.5 rounded-2xl border border-red-900/20">
            <div className="text-[8px] text-zinc-400 font-bold">DISTANCE</div>
            <div className="text-white font-bold text-sm">{hudStats.distance} <span className="text-red-500 text-[10px]">m</span></div>
          </div>
          <div className="text-right bg-black/35 px-3 py-1.5 rounded-2xl border border-red-900/20">
            <div className="text-[8px] text-amber-400 font-bold">ITEMS</div>
            <div className="text-amber-300 font-bold text-sm">🌾 x{hudStats.itemsCollected}</div>
          </div>
          <div className="text-right bg-red-950/30 border border-red-500/40 px-4 py-1.5 rounded-2xl shadow-[0_0_15px_rgba(239,68,68,0.15)]">
            <div className="text-[8px] text-red-400 font-bold">SCORE</div>
            <div className="text-base text-white font-black tracking-tight">{hudStats.score}</div>
          </div>
        </div>

      </div>

      {/* 2. THREEJS INTERACTIVE FRAME */}
      <div className="flex-grow flex items-center justify-center relative w-full max-w-4xl mx-auto my-3">
        <div className="w-full h-[55vh] rounded-3xl border-2 border-red-900/40 bg-black/70 shadow-2xl relative overflow-hidden">
          <Canvas shadows camera={{ position: [0, 8, 12], fov: 45 }}>
            <InnerThreeGame
              settings={settings}
              characterPreset={characterPreset}
              onStatsUpdate={handleStatsUpdate}
              onGameOverTrigger={handleGameOver}
              onVictoryTrigger={handleVictory}
              isPaused={isPaused}
              virtualKeys={virtualKeys}
            />
          </Canvas>

          {/* Boss Health Bar or Defeat progress */}
          {!bossActive && defeatedCount < 10 ? (
            <div className="absolute top-4 left-4 bg-black/60 border border-indigo-500/30 text-indigo-200 text-xs font-mono px-4 py-1.5 rounded-full flex items-center gap-2 shadow-lg backdrop-blur-md z-10">
              <span>💀 ปีศาจที่กำจัดแล้ว:</span>
              <span className="font-bold text-indigo-400">{defeatedCount} / 10</span>
            </div>
          ) : bossActive ? (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-80 max-w-[90%] bg-black/80 border border-red-500/40 p-2.5 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col gap-1 z-10">
              <div className="flex justify-between items-center text-[10px] sm:text-xs font-bold tracking-wider text-red-400">
                <span>👹 พญาด่านซ้าย (PHAYA DAN SAI)</span>
                <span>{bossHp}/{bossMaxHp} HP</span>
              </div>
              <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-red-900/30">
                <motion.div
                  className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400"
                  initial={{ width: '100%' }}
                  animate={{ width: `${(bossHp / bossMaxHp) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          ) : (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-purple-900/95 border border-purple-400 text-white font-bold text-xs px-4 py-2 rounded-full shadow-lg backdrop-blur-md animate-bounce z-10">
              🌌 กำจัดบอสสำเร็จแล้ว! เดินเข้าประตูมิติหมุนสีม่วงเพื่อพิชิตเกม 🌌
            </div>
          )}

          {/* Prompt banner close to Prathat (only shown if boss not defeated/no warp active) */}
          {hudStats.distance > 1100 && hudStats.distance < 1490 && defeatedCount < 10 && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-amber-600/90 border border-amber-400 text-white font-bold text-xs md:text-sm px-5 py-2.5 rounded-full shadow-lg backdrop-blur-md animate-pulse z-10">
              🕌 คุณมาถึงพระธาตุศรีสองรักแล้ว! ปราบวิญญาณ 10 ตัวเพื่อท้าดวลบอสใหญ่! 🕌
            </div>
          )}

          {/* Paused state dialog overlay */}
          {isPaused && (
            <div className="absolute inset-0 bg-black/85 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-6 z-20">
              <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-yellow-200 uppercase tracking-wide mb-2">เกมหยุดชั่วคราว (PAUSED)</h2>
              <p className="text-xs text-zinc-400 mb-6 font-mono tracking-widest">DAN SAI ADVENTURE • 3D ENVIRONMENT</p>
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    sound.playClick();
                    setIsPaused(false);
                  }}
                  className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-full text-sm font-bold shadow-lg shadow-red-950/40 transition cursor-pointer flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" /> เล่นต่อ
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onBackToMenu();
                  }}
                  className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-full text-sm font-bold border border-zinc-700 transition cursor-pointer flex items-center gap-2"
                >
                  <Home className="w-4 h-4" /> เมนูหลัก
                </button>
              </div>
            </div>
          )}

          {/* Toggle Pause Key */}
          <button
            onClick={() => {
              sound.playClick();
              setIsPaused(!isPaused);
            }}
            className="absolute top-4 right-4 bg-black/60 border border-red-900/30 p-2 px-3.5 rounded-full text-zinc-300 hover:text-white transition duration-200 cursor-pointer z-10 flex items-center gap-1.5"
            title="Pause game"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-current text-green-500" /> : <span className="font-mono text-[10px] font-black tracking-widest text-red-400">II PAUSE</span>}
          </button>
        </div>
      </div>

      {/* 3. DUAL-STICK TOUCH D-PADS (Mobile & Desktop Friendly) */}
      <div className="max-w-4xl mx-auto w-full bg-red-950/15 backdrop-blur-md p-4 rounded-3xl border border-red-900/40 z-10 grid grid-cols-2 gap-4">
        
        {/* Left Side: 8-Directional D-Pad Container */}
        <div className="flex items-center gap-3">
          <div className="grid grid-cols-3 gap-1 w-28 h-28 bg-black/40 p-2 rounded-full border border-red-900/20 relative">
            <div />
            {/* Up Button */}
            <button
              onMouseDown={() => setVirtualKeys(prev => ({ ...prev, w: true }))}
              onMouseUp={() => setVirtualKeys(prev => ({ ...prev, w: false }))}
              onMouseLeave={() => setVirtualKeys(prev => ({ ...prev, w: false }))}
              onTouchStart={(e) => { e.preventDefault(); setVirtualKeys(prev => ({ ...prev, w: true })); }}
              onTouchEnd={(e) => { e.preventDefault(); setVirtualKeys(prev => ({ ...prev, w: false })); }}
              className="w-8 h-8 bg-white/10 active:bg-red-500/30 border border-red-900/15 rounded-lg flex flex-col items-center justify-center text-zinc-400 hover:text-white cursor-pointer select-none mx-auto leading-none"
            >
              <span className="text-[10px] font-black text-amber-400">W</span>
              <ArrowUp className="w-2.5 h-2.5 -mt-0.5" />
            </button>
            <div />

            {/* Left Button */}
            <button
              onMouseDown={() => setVirtualKeys(prev => ({ ...prev, a: true }))}
              onMouseUp={() => setVirtualKeys(prev => ({ ...prev, a: false }))}
              onMouseLeave={() => setVirtualKeys(prev => ({ ...prev, a: false }))}
              onTouchStart={(e) => { e.preventDefault(); setVirtualKeys(prev => ({ ...prev, a: true })); }}
              onTouchEnd={(e) => { e.preventDefault(); setVirtualKeys(prev => ({ ...prev, a: false })); }}
              className="w-8 h-8 bg-white/10 active:bg-red-500/30 border border-red-900/15 rounded-lg flex flex-col items-center justify-center text-zinc-400 hover:text-white cursor-pointer select-none leading-none"
            >
              <span className="text-[10px] font-black text-amber-400">A</span>
              <ArrowLeft className="w-2.5 h-2.5 -mt-0.5" />
            </button>
            <div className="w-8 h-8 bg-red-600/10 rounded-full border border-red-500/20 flex items-center justify-center text-[10px] text-red-500 font-bold">PAD</div>
            {/* Right Button */}
            <button
              onMouseDown={() => setVirtualKeys(prev => ({ ...prev, d: true }))}
              onMouseUp={() => setVirtualKeys(prev => ({ ...prev, d: false }))}
              onMouseLeave={() => setVirtualKeys(prev => ({ ...prev, d: false }))}
              onTouchStart={(e) => { e.preventDefault(); setVirtualKeys(prev => ({ ...prev, d: true })); }}
              onTouchEnd={(e) => { e.preventDefault(); setVirtualKeys(prev => ({ ...prev, d: false })); }}
              className="w-8 h-8 bg-white/10 active:bg-red-500/30 border border-red-900/15 rounded-lg flex flex-col items-center justify-center text-zinc-400 hover:text-white cursor-pointer select-none leading-none"
            >
              <span className="text-[10px] font-black text-amber-400">D</span>
              <ArrowRight className="w-2.5 h-2.5 -mt-0.5" />
            </button>

            <div />
            {/* Down Button */}
            <button
              onMouseDown={() => setVirtualKeys(prev => ({ ...prev, s: true }))}
              onMouseUp={() => setVirtualKeys(prev => ({ ...prev, s: false }))}
              onMouseLeave={() => setVirtualKeys(prev => ({ ...prev, s: false }))}
              onTouchStart={(e) => { e.preventDefault(); setVirtualKeys(prev => ({ ...prev, s: true })); }}
              onTouchEnd={(e) => { e.preventDefault(); setVirtualKeys(prev => ({ ...prev, s: false })); }}
              className="w-8 h-8 bg-white/10 active:bg-red-500/30 border border-red-900/15 rounded-lg flex flex-col items-center justify-center text-zinc-400 hover:text-white cursor-pointer select-none mx-auto leading-none"
            >
              <span className="text-[10px] font-black text-amber-400">S</span>
              <ArrowDown className="w-2.5 h-2.5 -mt-0.5" />
            </button>
            <div />
          </div>

          <div className="text-left leading-tight hidden sm:block">
            <span className="text-xs text-zinc-400 font-bold block uppercase tracking-wider">ระบบบังคับ 8 ทิศ</span>
            <span className="text-[10px] text-zinc-500 font-mono">WASD / Arrow Keys</span>
          </div>
        </div>

        {/* Right Side: Skill & Punch Trigger Buttons */}
        <div className="flex items-center justify-end gap-3">
          
          {/* Punch/Attack Button */}
          <button
            onMouseDown={() => {
              const e = new KeyboardEvent('keydown', { key: 'p' });
              window.dispatchEvent(e);
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              const ev = new KeyboardEvent('keydown', { key: 'p' });
              window.dispatchEvent(ev);
            }}
            className="w-20 h-20 bg-amber-600/30 hover:bg-amber-600/50 border border-amber-500/50 rounded-full flex flex-col items-center justify-center gap-1 cursor-pointer select-none text-white transition-all shadow-lg hover:scale-105"
          >
            <Zap className="w-6 h-6 text-amber-400" />
            <span className="text-[9px] font-black uppercase tracking-wider">ปัดเป่า (P)</span>
          </button>

          {/* Dance Skill Button */}
          <button
            onMouseDown={() => {
              const e = new KeyboardEvent('keydown', { key: 'o' });
              window.dispatchEvent(e);
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              const ev = new KeyboardEvent('keydown', { key: 'o' });
              window.dispatchEvent(ev);
            }}
            className="w-24 h-20 bg-red-600/30 hover:bg-red-600/50 border border-red-500/50 rounded-full flex flex-col items-center justify-center gap-1 cursor-pointer select-none text-white transition-all shadow-lg hover:scale-105"
          >
            <Flame className="w-7 h-7 text-red-400 animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-wider">ระบำวิชา (O)</span>
          </button>

        </div>

      </div>

    </div>
  );
}
