/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Play, Settings, BookOpen, Volume2, Shield, Flame, Footprints, Sparkles } from 'lucide-react';
import { GameSettings, CharacterPreset, MaskColor } from '../types';
import { sound } from '../utils/audio';

interface MainMenuProps {
  settings: GameSettings;
  characterPresets: CharacterPreset[];
  onStartGame: () => void;
  onOpenOptions: () => void;
  onOpenInstructions: () => void;
  onSelectMask: (maskId: MaskColor) => void;
}

export default function MainMenu({
  settings,
  characterPresets,
  onStartGame,
  onOpenOptions,
  onOpenInstructions,
  onSelectMask,
}: MainMenuProps) {
  const selectedPreset = characterPresets.find(p => p.id === settings.selectedMask) || characterPresets[0];

  const handleStart = () => {
    sound.playClick();
    onStartGame();
  };

  const handleOptions = () => {
    sound.playClick();
    onOpenOptions();
  };

  const handleInstructions = () => {
    sound.playClick();
    onOpenInstructions();
  };

  const handleMaskSelect = (id: MaskColor) => {
    sound.playClick();
    onSelectMask(id);
  };

  return (
    <div className="min-h-screen game-bg text-white flex flex-col justify-between p-6 relative overflow-hidden font-sans">
      {/* Background Ambience / Particle Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/dark-matter.png')" }} />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-900/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-900/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        {/* Grid Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{ 
            backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '30px 30px'
          }} 
        />
      </div>

      {/* Header Info */}
      <div className="z-10 flex justify-between items-center max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2 text-red-500 font-mono text-sm tracking-widest bg-red-950/30 px-3 py-1.5 rounded-full border border-red-900/40">
          <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
          DAN SAI, THAILAND
        </div>
        <div className="text-gray-500 text-xs font-mono">
          V1.2.0 • VIBRANT PALETTE
        </div>
      </div>

      {/* Hero Content */}
      <div className="z-10 flex flex-col items-center justify-center flex-grow py-8 max-w-5xl mx-auto w-full">
        {/* Cloudinary Logo */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative mb-4 group"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-amber-500 rounded-2xl blur-lg opacity-40 group-hover:opacity-75 transition duration-500" />
          <img
            src="https://res.cloudinary.com/dum8ru9wi/image/upload/v1782439990/logo_yj6vbq.png"
            alt="Dan Sai Adventure Logo"
            className="h-36 md:h-44 object-contain relative rounded-xl drop-shadow-[0_0_30px_rgba(239,68,68,0.4)]"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </motion.div>

        {/* Game Title with Kanit Font & Pulse Glow */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl md:text-7xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-red-500 via-orange-400 to-yellow-200 uppercase title-glow">
            Dan Sai Adventure
          </h1>
          <p className="text-red-400/60 tracking-[0.25em] md:tracking-[0.4em] text-xs md:text-sm uppercase font-light mt-2">
            Explore the Mystery of the Masked Spirits
          </p>
        </motion.div>

        {/* Main Grid: Menu Actions + Character Selection */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 w-full">
          
          {/* Menu Options (Left Side) */}
          <div className="col-span-1 md:col-span-5 flex flex-col justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleStart}
              className="menu-btn flex items-center justify-between w-full bg-red-600/20 text-white font-semibold text-lg py-4 px-8 rounded-full shadow-lg shadow-red-950/40 border border-red-500/40 cursor-pointer"
              id="btn-start-game"
            >
              <span className="flex items-center gap-3">
                <Play className="w-5 h-5 fill-current text-white animate-pulse" />
                <span>เข้าสู่การผจญภัย</span>
              </span>
              <span className="text-xs bg-black/30 px-2.5 py-1 rounded-full text-amber-200 uppercase tracking-widest font-mono">Enter</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleOptions}
              className="menu-btn flex items-center justify-between w-full bg-white/5 text-white font-medium py-4 px-8 rounded-full border border-red-900/30 cursor-pointer"
              id="btn-options"
            >
              <span className="flex items-center gap-3">
                <Settings className="w-5 h-5 text-red-500" />
                <span>ตั้งค่าการบังคับ (Options)</span>
              </span>
              <span className="text-xs bg-white/10 px-2.5 py-1 rounded-full text-gray-300">Settings</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleInstructions}
              className="menu-btn flex items-center justify-between w-full bg-white/5 text-white font-medium py-4 px-8 rounded-full border border-red-900/30 cursor-pointer"
              id="btn-instructions"
            >
              <span className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-amber-500" />
                <span>วิธีการเล่น & เรื่องราว</span>
              </span>
              <span className="text-xs bg-white/10 px-2.5 py-1 rounded-full text-gray-300">Tutorial</span>
            </motion.button>
          </div>

          {/* Mask / Character Selector (Right Side - Vibrant glass style) */}
          <div className="col-span-1 md:col-span-7 bg-red-950/15 backdrop-blur-md border border-red-900/50 p-8 rounded-3xl shadow-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                เลือกหน้ากากผีตาโขนคู่ใจ
              </h3>

              <div className="grid grid-cols-4 gap-3 mb-6">
                {characterPresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleMaskSelect(preset.id)}
                    className={`relative aspect-square rounded-xl p-2 flex flex-col items-center justify-center border transition-all cursor-pointer ${
                      settings.selectedMask === preset.id
                        ? 'border-red-500 bg-red-950/20'
                        : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700'
                    }`}
                  >
                    {/* Visual representation of the mask */}
                    <div className="w-10 h-10 rounded-full flex items-center justify-center relative mb-1">
                      <div 
                        className="w-8 h-8 rounded-full border-2 transform rotate-45 flex items-center justify-center"
                        style={{ 
                          borderColor: preset.color,
                          boxShadow: `0 0 10px ${preset.glowColor}`
                        }}
                      >
                        {/* Eyes */}
                        <div className="flex gap-1.5 -rotate-45">
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        </div>
                      </div>
                      {/* Mask long nose indicator */}
                      <div 
                        className="absolute bottom-1 w-1 h-3 rounded-full" 
                        style={{ backgroundColor: preset.color }}
                      />
                    </div>
                    <span className="text-[10px] md:text-xs font-medium text-zinc-300 text-center truncate w-full">
                      {preset.name}
                    </span>

                    {settings.selectedMask === preset.id && (
                      <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-[8px] px-1.5 py-0.5 rounded-full text-white font-bold tracking-wide uppercase">
                        Active
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Mask Stats and Ability details */}
              <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-900">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-white flex items-center gap-2 text-base">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedPreset.color }} />
                    {selectedPreset.name}
                  </h4>
                  <span className="text-xs text-zinc-400 italic">
                    {selectedPreset.description}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-zinc-800/60">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-red-500" />ความเร็ว</span>
                      <span className="font-mono text-white font-semibold">{selectedPreset.speed} / 10</span>
                    </div>
                    <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-full rounded-full" style={{ width: `${selectedPreset.speed * 10}%` }} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="flex items-center gap-1.5"><Footprints className="w-3.5 h-3.5 text-amber-500" />แรงกระโดด</span>
                      <span className="font-mono text-white font-semibold">{selectedPreset.jumpForce} / 10</span>
                    </div>
                    <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: `${selectedPreset.jumpForce * 10}%` }} />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2 bg-red-950/20 p-2.5 rounded-lg border border-red-900/30">
                  <Shield className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-red-400 uppercase tracking-wider">
                      ความสามารถพิเศษ: {selectedPreset.ability}
                    </div>
                    <div className="text-[11px] text-zinc-300 mt-0.5">
                      {selectedPreset.abilityDesc}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-zinc-500 border-t border-zinc-900 pt-3 font-mono">
              <span className="flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5 text-zinc-400" /> Sound Synth Active
              </span>
              <span>ปรับปรุงปุ่มบังคับได้ที่เมนู Options</span>
            </div>
          </div>

        </div>
      </div>

      {/* Footer / Cultural credit */}
      <div className="z-10 text-center max-w-5xl mx-auto w-full pt-6 border-t border-zinc-900/60 mt-4">
        <p className="text-xs text-zinc-600 font-mono tracking-wide">
          PHI TA KHON FESTIVAL • DAN SAI DISTRICT • LOEI PROVINCE, THAILAND
        </p>
        <p className="text-[10px] text-zinc-700 mt-1 font-mono">
          Inspired by the sacred Bun Luang Festival (บุญหลวง). Crafted with pure React & HTML5 Canvas.
        </p>
      </div>
    </div>
  );
}
