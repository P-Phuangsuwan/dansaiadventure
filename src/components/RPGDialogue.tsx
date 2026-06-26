/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Star, Shield, Footprints, Calendar, ArrowRight, Home } from 'lucide-react';
import { GameStats, CharacterPreset } from '../types';
import { sound } from '../utils/audio';

interface RPGDialogueProps {
  stats: GameStats;
  characterPreset: CharacterPreset;
  onBackToMenu: () => void;
}

interface DialogueLine {
  speaker: 'npc' | 'player';
  text: string;
}

// Helper to split Thai strings into visual grapheme clusters to prevent broken/missing combining marks
function splitThaiGraphemes(text: string): string[] {
  const graphemes: string[] = [];
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const code = char.charCodeAt(0);
    // Determine if it is a top/bottom vowel, tone mark or karan in Thai range
    const isCombining = (
      (code === 0x0e31) ||                  // Mai Han-Akat
      (code >= 0x0e34 && code <= 0x0e39) || // Sara I to Sara Uu
      (code >= 0x0e47 && code <= 0x0e4e)    // Tone marks, Mai Taikhru, Karan
    );

    if (isCombining && graphemes.length > 0) {
      graphemes[graphemes.length - 1] += char;
    } else {
      graphemes.push(char);
    }
  }
  return graphemes;
}

export default function RPGDialogue({
  stats,
  characterPreset,
  onBackToMenu,
}: RPGDialogueProps) {
  // 1. Scene States
  const [npcPhase, setNpcPhase] = useState<'walking' | 'idle'>('walking');
  const [npcX, setNpcX] = useState(120); // starts offscreen right (in percentage)
  const [npcFrame, setNpcFrame] = useState(0);
  const [playerFrame, setPlayerFrame] = useState(0);
  const [dialogueStarted, setDialogueStarted] = useState(false);
  const [currentLineIdx, setCurrentLineIdx] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Dialogue lines - exactly 8 scannable and evocative lines
  const dialogueLines: DialogueLine[] = [
    {
      speaker: 'npc',
      text: `โอ้! ท่านผู้กล้าในหน้ากาก ${characterPreset.name}! ในที่สุดท่านก็กำจัดผีร้ายและโค่นล้มพญาด่านซ้ายสำเร็จแล้ว!`,
    },
    {
      speaker: 'player',
      text: `ข้าทำไปก็เพื่อปกป้องความร่มเย็นเป็นสุข และสัจจะไมตรีอันดีงามของชาวด่านซ้ายทุกคนขอรับ!`,
    },
    {
      speaker: 'npc',
      text: `ช่างเป็นหัวใจที่ประเสริฐแท้! เทศกาลหน้ากากผีตาโขนอันศักดิ์สิทธิ์จะได้จัดขึ้นอย่างสง่างามไร้สิ่งรบกวนใดๆ`,
    },
    {
      speaker: 'player',
      text: `และข้าวของมงคล ดนตรีร่ายรำที่สูญหายไป ข้าก็ได้รวบรวมนำกลับคืนมาประดิษฐาน ณ พระธาตุศรีสองรัก ครบถ้วนแล้ว!`,
    },
    {
      speaker: 'npc',
      text: `เยี่ยมยอดเหลือเกิน! ดูออร่าประกายความดีงามแห่งหน้ากากของท่านสิ ส่องแสงอบอวลคุ้มครองด่านซ้ายได้อย่างน่าอัศจรรย์`,
    },
    {
      speaker: 'player',
      text: `ชาวเมืองทุกคนจะได้ร่วมใจร่ายรำในขบวนแห่ และเฉลิมฉลองอย่างปลอดภัยและสนุกสนานใต้ร่มเงานี้`,
    },
    {
      speaker: 'npc',
      text: `ความกล้าหาญและลีลาร่ายรำทักษะสูงส่งของท่าน จะได้รับการจารึกเล่าขานสืบต่อยาวนานชั่วลูกชั่วหลานด่านซ้าย...`,
    },
    {
      speaker: 'player',
      text: `ขอแรงศรัทธาพระธาตุคุ้มครองเมืองด่านซ้าย ข้าขอพรแด่ทุกท่านด้วยรอยยิ้ม แล้วพบกันใหม่ในงานบุญหลวงปีหน้า!`,
    },
  ];

  // Determine current speaker and highlights
  const currentLine = dialogueLines[currentLineIdx];
  const isNpcActive = dialogueStarted && !isFinished && currentLine?.speaker === 'npc';
  const isPlayerActive = dialogueStarted && !isFinished && currentLine?.speaker === 'player';

  // 2. Animate Sprite Frames - ONLY animate when active & typing, otherwise hold resting frame 0
  useEffect(() => {
    let npcTimer: NodeJS.Timeout | null = null;
    let playerTimer: NodeJS.Timeout | null = null;

    if (isNpcActive && isTyping) {
      npcTimer = setInterval(() => {
        setNpcFrame((f) => (f + 1) % 4);
      }, 160);
    } else {
      setNpcFrame(0);
    }

    if (isPlayerActive && isTyping) {
      playerTimer = setInterval(() => {
        setPlayerFrame((f) => (f + 1) % 4);
      }, 140);
    } else {
      setPlayerFrame(0);
    }

    return () => {
      if (npcTimer) clearInterval(npcTimer);
      if (playerTimer) clearInterval(playerTimer);
    };
  }, [isNpcActive, isPlayerActive, isTyping]);

  // 3. NPC Walk-in Movement
  useEffect(() => {
    if (npcPhase === 'walking') {
      const walkTimer = setInterval(() => {
        setNpcX((prev) => {
          if (prev <= 68) {
            clearInterval(walkTimer);
            setNpcPhase('idle');
            setDialogueStarted(true);
            return 68;
          }
          return prev - 1.2; // walk left
        });
      }, 30);
      return () => clearInterval(walkTimer);
    }
  }, [npcPhase]);

  // 4. Typewriter Effect for Dialogue text using safe Thai grapheme clusters
  useEffect(() => {
    if (!dialogueStarted || isFinished) return;

    const fullText = dialogueLines[currentLineIdx].text;
    const graphemes = splitThaiGraphemes(fullText);
    setDisplayedText('');
    setIsTyping(true);
    let graphemeIdx = 0;

    const typeTimer = setInterval(() => {
      if (graphemeIdx < graphemes.length) {
        setDisplayedText((prev) => prev + graphemes[graphemeIdx]);
        // Play subtle tick sound for typing
        if (graphemeIdx % 2 === 0) {
          try {
            sound.playClick();
          } catch (e) {
            // Safe fallback
          }
        }
        graphemeIdx++;
      } else {
        clearInterval(typeTimer);
        setIsTyping(false);
      }
    }, 35);

    return () => clearInterval(typeTimer);
  }, [currentLineIdx, dialogueStarted, isFinished]);

  // 5. Progression Handlers
  const handleNext = () => {
    if (isTyping) {
      // Complete line instantly if clicked during typing
      const fullText = dialogueLines[currentLineIdx].text;
      setDisplayedText(fullText);
      setIsTyping(false);
      return;
    }

    sound.playClick();

    if (currentLineIdx < dialogueLines.length - 1) {
      setCurrentLineIdx((prev) => prev + 1);
    } else {
      // End dialogue -> show final celebration
      setIsFinished(true);
      try {
        sound.playVictory();
      } catch (e) {}
    }
  };

  // Compute sprite background positions
  // NPC: 2x2 grid
  const npcCol = npcFrame % 2;
  const npcRow = Math.floor(npcFrame / 2);
  const npcBgPos = `${npcCol * 100}% ${npcRow * 100}%`;

  // Player: Row 3 is Dance loop, which is perfect for victory dialogue!
  // Col 0-3
  const playerCol = playerFrame % 4;
  const playerBgPos = `${(playerCol / 3) * 100}% 100%`; // Row index 3 (bottom) -> 100%

  return (
    <div className="min-h-screen game-bg text-white flex flex-col items-center justify-between p-4 md:p-6 relative overflow-hidden font-sans">
      
      {/* Cinematic Black Letterbox Bars */}
      <div className="absolute top-0 left-0 right-0 h-14 bg-black/90 border-b border-red-950/40 z-20 flex items-center justify-between px-6">
        <span className="text-xs font-bold tracking-widest text-zinc-500 font-mono">DAN SAI ADVENTURE • EPILOGUE</span>
        <span className="text-xs text-amber-500 font-bold bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">เนื้อเรื่องตอนจบ (Ending Act)</span>
      </div>

      {/* Decorative background temple vector shadow */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.05] pointer-events-none select-none z-0">
        <span className="text-[25vw] leading-none">🕌</span>
      </div>

      {/* ACT 1: DIALOGUE CUTSCENE */}
      {!isFinished ? (
        <div className="flex-grow w-full max-w-4xl flex flex-col justify-end pb-12 relative z-10 select-none">
          
          {/* Stage Area containing characters */}
          <div className="relative w-full h-[50vh] flex items-end justify-between overflow-hidden">
            
            {/* 1. Player Character Portrait (Left Side) */}
            <motion.div
              animate={{
                scale: isPlayerActive ? 1.05 : 0.92,
                filter: isPlayerActive ? 'brightness(1.1) drop-shadow(0 0 15px rgba(251,191,36,0.3))' : 'brightness(0.65)',
                x: 0,
              }}
              className="absolute bottom-4 left-[10%] md:left-[15%] flex flex-col items-center transition-all duration-300"
            >
              {/* Live Character Sprite from Sheet */}
              <div
                className="w-40 h-40 md:w-52 md:h-52 bg-no-repeat transition-all duration-100"
                style={{
                  backgroundImage: `url('https://res.cloudinary.com/dum8ru9wi/image/upload/v1782439991/player_mask_sjo73d.png')`,
                  backgroundSize: '400% 400%',
                  backgroundPosition: playerBgPos,
                  imageRendering: 'pixelated',
                }}
              />
              <span className="mt-2 text-xs font-extrabold uppercase bg-red-600 px-3.5 py-1 rounded-full text-white border border-red-400 tracking-wider">
                {characterPreset.name.split(' (')[0]}
              </span>
            </motion.div>

            {/* 2. NPC Character Portrait (Right Side, Walks In) */}
            <div
              className="absolute bottom-4 flex flex-col items-center transition-all duration-300"
              style={{
                left: `${npcX}%`,
                transform: 'translateX(-50%)',
              }}
            >
              {/* NPC Sprite from Sheet - Flipped horizontally (scaleX: -1) to face player */}
              <motion.div
                animate={{
                  scaleX: isNpcActive ? -1.05 : -0.92,
                  scaleY: isNpcActive ? 1.05 : 0.92,
                  filter: isNpcActive ? 'brightness(1.1) drop-shadow(0 0 15px rgba(245,158,11,0.3))' : 'brightness(0.65)',
                }}
                className="w-40 h-40 md:w-52 md:h-52 bg-no-repeat transition-all duration-100"
                style={{
                  backgroundImage: `url('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png')`,
                  backgroundSize: '200% 200%',
                  backgroundPosition: npcBgPos,
                  imageRendering: 'pixelated',
                }}
              />
              <span className="mt-2 text-xs font-extrabold uppercase bg-amber-600 px-3.5 py-1 rounded-full text-white border border-amber-400 tracking-wider">
                ผู้พิทักษ์พระธาตุ (Guardian)
              </span>
            </div>

          </div>

          {/* 3. RPG Dialogue speech box */}
          <AnimatePresence>
            {dialogueStarted && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                onClick={handleNext}
                className="w-full bg-zinc-950/85 hover:bg-zinc-950/90 border-2 border-amber-500/40 hover:border-amber-500/60 p-5 md:p-6 rounded-3xl shadow-2xl backdrop-blur-md relative cursor-pointer select-none transition duration-200 mt-6 min-h-[140px]"
              >
                {/* Speaker indicator tag */}
                <div className={`absolute -top-3 left-6 px-4 py-1.5 rounded-full text-xs font-bold border uppercase tracking-wider ${
                  isNpcActive 
                    ? 'bg-amber-500 text-black border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.4)]' 
                    : 'bg-red-600 text-white border-red-400 shadow-[0_0_10px_rgba(220,38,38,0.4)]'
                }`}>
                  {isNpcActive ? 'ผู้พิทักษ์พระธาตุ' : characterPreset.name.split(' (')[0]}
                </div>

                {/* Speech content */}
                <div className="text-zinc-100 text-sm md:text-base leading-relaxed mt-1 font-medium select-text">
                  {displayedText}
                  {isTyping && <span className="inline-block w-2.5 h-4 bg-amber-500 ml-1 animate-pulse" />}
                </div>

                {/* Skip / Next cue button at bottom-right */}
                <div className="absolute bottom-3 right-4 flex items-center gap-1.5 text-[10px] md:text-xs text-amber-500 font-mono font-bold uppercase animate-pulse">
                  <span>{isTyping ? 'ข้าม' : 'ถัดไป'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      ) : (
        /* ACT 2: FINISH CELEBRATION & STATS SCREEN */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="flex-grow w-full max-w-lg flex flex-col justify-center items-center relative z-10 pt-10"
        >
          
          {/* Confetti Glow Background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* Grand "Finish" Badge Title */}
          <motion.div
            initial={{ scale: 0.3, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', damping: 10, stiffness: 100 }}
            className="mb-6 text-center select-none"
          >
            <div className="inline-block bg-gradient-to-r from-yellow-500 via-amber-400 to-amber-600 text-black font-extrabold text-3xl md:text-5xl px-12 py-3 rounded-3xl border-4 border-yellow-300 shadow-[0_0_40px_rgba(245,158,11,0.5)] tracking-widest uppercase mb-1">
              Finish
            </div>
            <p className="text-xs text-amber-300/80 font-bold uppercase tracking-wider mt-2">
              ภารกิจประเพณีเสร็จสิ้นสมบูรณ์!
            </p>
          </motion.div>

          {/* Stats summary panel */}
          <div className="w-full bg-zinc-950/80 border border-purple-900/40 rounded-3xl p-6 shadow-2xl backdrop-blur-sm relative overflow-hidden">
            
            <h2 className="text-lg font-extrabold text-center text-amber-400 border-b border-purple-900/20 pb-4 mb-4 uppercase tracking-wide">
              เกียรติยศแห่งเมืองด่านซ้าย (Victory Log)
            </h2>

            {/* Main achievement row */}
            <div className="grid grid-cols-2 gap-3.5">
              
              <div className="bg-black/40 p-3.5 rounded-2xl border border-purple-900/15">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block">คะแนนสะสมรวม</span>
                <span className="text-2xl font-bold text-white font-mono">{stats.score}</span>
              </div>

              <div className="bg-black/40 p-3.5 rounded-2xl border border-purple-900/15">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block">สถิติสูงสุดสถิตไว้</span>
                <span className="text-2xl font-bold text-amber-400 font-mono">
                  {Math.max(stats.score, parseInt(localStorage.getItem('dansai_highscore') || '0', 10))}
                </span>
              </div>

              <div className="bg-black/40 p-3.5 rounded-2xl border border-purple-900/15 col-span-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Footprints className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-zinc-400 font-medium">ระยะทางวิบากร่วมเดินขบวน:</span>
                </div>
                <span className="text-sm font-bold font-mono text-zinc-200">{stats.distance} เมตร</span>
              </div>

              <div className="bg-black/40 p-3.5 rounded-2xl border border-purple-900/15 col-span-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400" />
                  <span className="text-xs text-zinc-400 font-medium">รวบรวมเครื่องมงคลได้:</span>
                </div>
                <span className="text-sm font-bold font-mono text-amber-300">🌾 {stats.itemsCollected} ชิ้น</span>
              </div>

            </div>

            {/* Wear mask detail */}
            <div className="mt-4 flex items-center justify-between bg-purple-950/20 px-4 py-2.5 rounded-full border border-purple-900/30 text-xs text-zinc-400 font-mono">
              <span className="flex items-center gap-1.5 font-bold text-zinc-300">
                <Shield className="w-3.5 h-3.5 text-red-500" />
                สวมหน้ากากทำพิธี:
              </span>
              <span className="font-extrabold text-white" style={{ color: characterPreset.color }}>
                {characterPreset.name.split(' (')[0]}
              </span>
            </div>

            {/* Praise description */}
            <p className="text-[11px] text-zinc-400 text-center leading-relaxed mt-4 bg-zinc-900/30 p-3 rounded-2xl border border-zinc-900/50">
              "ด้วยความกล้าหาญและการร่ายรำบูชาของท่าน ประชาชนด่านซ้ายจักได้รับสิริมงคลดลบันดาลแต่ความมั่งคั่งผาสุกอย่างแท้จริง ขอขอบพระคุณท่านผู้กล้า!"
            </p>

          </div>

          {/* Action button to return back to title screen */}
          <div className="w-full mt-6">
            <button
              onClick={() => {
                sound.playClick();
                onBackToMenu();
              }}
              className="w-full py-4 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold rounded-full cursor-pointer flex items-center justify-center gap-2.5 text-sm md:text-base border-t border-red-300/20 shadow-[0_4px_20px_rgba(220,38,38,0.25)] hover:shadow-[0_4px_25px_rgba(245,158,11,0.4)] transform hover:scale-[1.02] transition duration-200 active:scale-95"
            >
              <Home className="w-4 h-4 md:w-5 md:h-5" />
              <span>กลับสู่หน้า Title (Back to Title)</span>
            </button>
          </div>

        </motion.div>
      )}

      {/* Cinematic bottom bar */}
      <div className="absolute bottom-0 left-0 right-0 h-10 bg-black/90 border-t border-red-950/40 z-20 flex items-center justify-center">
        <span className="text-[9px] text-zinc-600 font-mono tracking-widest uppercase">
          © PHI TA KHON ADVENTURE OF DAN SAI • LOEI PROVINCE THAILAND
        </span>
      </div>

    </div>
  );
}
