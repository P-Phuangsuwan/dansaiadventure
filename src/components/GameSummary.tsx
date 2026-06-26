/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, RotateCcw, Home, Skull, ShieldCheck, Star, Calendar } from 'lucide-react';
import { GameStats, CharacterPreset } from '../types';
import { sound } from '../utils/audio';

interface GameSummaryProps {
  type: 'gameover' | 'victory';
  stats: GameStats;
  characterPreset: CharacterPreset;
  onRestart: () => void;
  onBackToMenu: () => void;
}

export default function GameSummary({
  type,
  stats,
  characterPreset,
  onRestart,
  onBackToMenu,
}: GameSummaryProps) {
  const isVictory = type === 'victory';

  // Check and update local storage high score
  useEffect(() => {
    const localHighScore = parseInt(localStorage.getItem('dansai_highscore') || '0', 10);
    if (stats.score > localHighScore) {
      localStorage.setItem('dansai_highscore', stats.score.toString());
    }
  }, [stats.score]);

  return (
    <div className="min-h-screen game-bg text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/dark-matter.png')" }} />
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-3xl opacity-20 ${
          isVictory ? 'bg-amber-600' : 'bg-red-800'
        }`} />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-red-950/15 backdrop-blur-md border border-red-900/50 rounded-3xl p-8 max-w-lg w-full text-center relative z-10 shadow-2xl"
      >
        {/* Decorative Badge Icon */}
        <div className="flex justify-center mb-6">
          <div className={`w-20 h-20 rounded-2xl flex items-center justify-center relative ${
            isVictory ? 'bg-amber-500/10 border border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.2)]' : 'bg-red-500/10 border border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
          }`}>
            {isVictory ? (
              <Trophy className="w-10 h-10 text-amber-500 animate-bounce" />
            ) : (
              <Skull className="w-10 h-10 text-red-500" />
            )}
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-red-500 via-orange-400 to-yellow-200 uppercase title-glow">
          {isVictory ? 'ฉลองชัยชนะ!' : 'สิ้นสุดการเดินทาง'}
        </h1>
        
        <p className={`text-sm mt-2 font-medium ${isVictory ? 'text-amber-400' : 'text-red-400/80'}`}>
          {isVictory 
            ? 'รวบรวมเครื่องเทศกาลกลับด่านซ้ายสำเร็จเสร็จสิ้นพิธี!' 
            : 'คุณพลังหมดระหว่างทางในหุบเขาแห่งด่านซ้าย'
          }
        </p>

        {/* Cultural/Lore explanation */}
        <p className="text-zinc-400 text-xs leading-relaxed mt-4 max-w-sm mx-auto">
          {isVictory 
            ? `ขอบคุณวิชาร่ายรำของหน้ากาก ${characterPreset.name} ที่ช่วยนำของมงคลกลับคืนประดิษฐาน ณ พระธาตุศรีสองรัก เทศกาลเริ่มขึ้นด้วยความศิวิไลซ์!`
            : 'เหล่าผีร้ายด่านซ้ายยังจับกลุ่มล้อเลียนเสียงดัง ลองปรับปุ่มการบังคับตัวละครหรือเลือกหน้ากากอื่นที่มีค่าสเตตัสสูงขึ้นเพื่อลองใหม่อีกครั้ง!'
          }
        </p>

        {/* Scoring Details Grid */}
        <div className="grid grid-cols-2 gap-4 mt-8 bg-black/40 p-5 rounded-2xl border border-red-900/20">
          
          <div className="text-left border-r border-red-900/10 pr-2">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-bold">สรุปคะแนน (Total Score)</span>
            <span className="text-2xl font-bold font-mono text-white tracking-tight">{stats.score}</span>
          </div>

          <div className="text-left pl-2">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-bold">สถิติสูงสุด (High Score)</span>
            <span className="text-2xl font-bold font-mono text-amber-500 tracking-tight">
              {Math.max(stats.score, parseInt(localStorage.getItem('dansai_highscore') || '0', 10))}
            </span>
          </div>

          <div className="text-left border-r border-red-900/10 pr-2 pt-3 border-t">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-bold">ระยะทางที่วิ่ง</span>
            <span className="text-sm font-bold font-mono text-zinc-300">{Math.round(stats.distance)} เมตร</span>
          </div>

          <div className="text-left pl-2 pt-3 border-t">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-bold">ของมงคลเก็บได้</span>
            <span className="text-sm font-bold font-mono text-zinc-300">🌾 {stats.itemsCollected} ชิ้น</span>
          </div>

        </div>

        {/* Preset Character details */}
        <div className="mt-5 flex items-center justify-between bg-black/40 p-3 rounded-full border border-red-900/10 text-xs text-zinc-400 font-mono">
          <span>สวมใส่หน้ากาก:</span>
          <span className="flex items-center gap-1.5 font-bold text-white">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: characterPreset.color }} />
            {characterPreset.name}
          </span>
        </div>

        {/* Interactive options */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          <button
            onClick={() => {
              sound.playClick();
              onRestart();
            }}
            className="menu-btn flex-grow py-3.5 px-6 bg-red-600/20 text-white font-bold rounded-full cursor-pointer flex items-center justify-center gap-2 text-sm"
          >
            <RotateCcw className="w-4 h-4 animate-spin-slow" />
            <span>เริ่มเล่นใหม่อีกรอบ</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onBackToMenu();
            }}
            className="px-6 py-3.5 bg-black/40 hover:bg-black/60 text-zinc-300 rounded-full border border-red-900/30 hover:border-red-500/50 font-semibold transition duration-200 cursor-pointer flex items-center justify-center gap-2 text-sm"
          >
            <Home className="w-4 h-4" />
            <span>กลับหน้าหลัก</span>
          </button>
        </div>

      </motion.div>

      {/* Culture Banner bottom */}
      <div className="text-center mt-12 text-zinc-700 text-[10px] font-mono tracking-widest uppercase">
        Phi Ta Khon Festival of Loei Thailand • Dan Sai Adventure 2D
      </div>
    </div>
  );
}
