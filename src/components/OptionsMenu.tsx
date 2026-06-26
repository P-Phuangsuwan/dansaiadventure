/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Keyboard, Volume2, Gamepad2, ArrowLeft, RefreshCw, VolumeX, Check } from 'lucide-react';
import { GameSettings, KeyBindings } from '../types';
import { sound } from '../utils/audio';

interface OptionsMenuProps {
  settings: GameSettings;
  onSaveSettings: (settings: GameSettings) => void;
  onBack: () => void;
}

const DEFAULT_BINDINGS: KeyBindings = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'Space',
  action: 'KeyF',
};

export default function OptionsMenu({ settings, onSaveSettings, onBack }: OptionsMenuProps) {
  const [volume, setVolume] = useState(settings.volume);
  const [soundEffects, setSoundEffects] = useState(settings.soundEffects);
  const [difficulty, setDifficulty] = useState(settings.difficulty);
  const [keyBindings, setKeyBindings] = useState<KeyBindings>({ ...settings.keyBindings });
  const [listeningFor, setListeningFor] = useState<keyof KeyBindings | null>(null);

  useEffect(() => {
    sound.setVolume(volume);
    sound.setEnabled(soundEffects);
  }, [volume, soundEffects]);

  // Listener for rebinding keys
  useEffect(() => {
    if (!listeningFor) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      const newKey = e.code === 'Space' ? 'Space' : e.code;
      
      setKeyBindings(prev => ({
        ...prev,
        [listeningFor]: newKey,
      }));
      setListeningFor(null);
      sound.playCollect(); // Confirmation chime
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [listeningFor]);

  const handleSave = () => {
    sound.playClick();
    onSaveSettings({
      ...settings,
      volume,
      soundEffects,
      difficulty,
      keyBindings,
    });
    onBack();
  };

  const handleResetDefaults = () => {
    sound.playClick();
    setKeyBindings(DEFAULT_BINDINGS);
    setVolume(0.5);
    setSoundEffects(true);
    setDifficulty('normal');
  };

  const formatKeyDisplay = (code: string) => {
    if (code === 'Space') return 'Spacebar';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Arrow')) return code.slice(5);
    if (code.startsWith('Digit')) return code.slice(5);
    return code;
  };

  return (
    <div className="min-h-screen game-bg text-white flex flex-col justify-between p-6 relative overflow-hidden font-sans">
      {/* Ambience background glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/dark-matter.png')" }} />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-red-950/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-amber-950/10 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="z-10 flex items-center justify-between max-w-4xl mx-auto w-full border-b border-red-900/30 pb-4">
        <button
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition duration-200 text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ย้อนกลับ</span>
        </button>
        <h1 className="text-xl md:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-yellow-200 font-sans uppercase">
          ตั้งค่าการบังคับ & ตัวเลือก
        </h1>
        <button
          onClick={handleResetDefaults}
          className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-400 transition cursor-pointer font-mono"
          title="คืนค่าโรงงาน"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">คืนค่าเริ่มต้น</span>
        </button>
      </div>

      {/* Main Settings Panel */}
      <div className="z-10 flex-grow max-w-4xl mx-auto w-full py-8 overflow-y-auto pr-2 max-h-[75vh]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Controls Keybinding Section */}
          <div className="bg-red-950/15 backdrop-blur-md border border-red-900/50 rounded-3xl p-8 shadow-2xl">
            <h2 className="text-base font-semibold text-white mb-6 flex items-center gap-2.5 border-b border-red-900/20 pb-3">
              <Keyboard className="w-5 h-5 text-red-500" />
              การปรับค่าปุ่มตัวละคร
            </h2>

            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              คลิกที่ช่องปุ่มควบคุมที่ต้องการเปลี่ยน จากนั้นกดปุ่มใหม่บนคีย์บอร์ดเพื่อบันทึก
            </p>

            <div className="space-y-4">
              {/* Left Key */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-300 font-medium">เดินซ้าย (Move Left)</span>
                <button
                  onClick={() => {
                    sound.playClick();
                    setListeningFor('left');
                  }}
                  className={`min-w-32 px-5 py-2.5 rounded-full border text-sm font-mono tracking-wide font-semibold transition-all cursor-pointer text-center ${
                    listeningFor === 'left'
                      ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse scale-105 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                      : 'bg-black/40 border-red-900/30 hover:border-red-500/50 text-white'
                  }`}
                >
                  {listeningFor === 'left' ? 'กดปุ่มใหม่...' : formatKeyDisplay(keyBindings.left)}
                </button>
              </div>

              {/* Right Key */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-300 font-medium">เดินขวา (Move Right)</span>
                <button
                  onClick={() => {
                    sound.playClick();
                    setListeningFor('right');
                  }}
                  className={`min-w-32 px-5 py-2.5 rounded-full border text-sm font-mono tracking-wide font-semibold transition-all cursor-pointer text-center ${
                    listeningFor === 'right'
                      ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse scale-105 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                      : 'bg-black/40 border-red-900/30 hover:border-red-500/50 text-white'
                  }`}
                >
                  {listeningFor === 'right' ? 'กดปุ่มใหม่...' : formatKeyDisplay(keyBindings.right)}
                </button>
              </div>

              {/* Jump Key */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-300 font-medium">กระโดด (Jump / Double Jump)</span>
                <button
                  onClick={() => {
                    sound.playClick();
                    setListeningFor('jump');
                  }}
                  className={`min-w-32 px-5 py-2.5 rounded-full border text-sm font-mono tracking-wide font-semibold transition-all cursor-pointer text-center ${
                    listeningFor === 'jump'
                      ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse scale-105 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                      : 'bg-black/40 border-red-900/30 hover:border-red-500/50 text-white'
                  }`}
                >
                  {listeningFor === 'jump' ? 'กดปุ่มใหม่...' : formatKeyDisplay(keyBindings.jump)}
                </button>
              </div>

              {/* Action Key */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-300 font-medium">ปาของ / ใช้วิชา (Action/Throw)</span>
                <button
                  onClick={() => {
                    sound.playClick();
                    setListeningFor('action');
                  }}
                  className={`min-w-32 px-5 py-2.5 rounded-full border text-sm font-mono tracking-wide font-semibold transition-all cursor-pointer text-center ${
                    listeningFor === 'action'
                      ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse scale-105 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                      : 'bg-black/40 border-red-900/30 hover:border-red-500/50 text-white'
                  }`}
                >
                  {listeningFor === 'action' ? 'กดปุ่มใหม่...' : formatKeyDisplay(keyBindings.action)}
                </button>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-red-900/20 flex justify-between items-center text-xs text-zinc-500 font-mono">
              <span>* รองรับเมาส์ / ทัชสกรีนในเกมด้วย</span>
              <span>กด Esc เพื่อยกเลิก</span>
            </div>
          </div>

          {/* Sound & Game Settings Section */}
          <div className="space-y-6">
            
            {/* Audio Settings */}
            <div className="bg-red-950/15 backdrop-blur-md border border-red-900/50 rounded-3xl p-8 shadow-2xl">
              <h2 className="text-base font-semibold text-white mb-6 flex items-center gap-2.5 border-b border-red-900/20 pb-3">
                <Volume2 className="w-5 h-5 text-amber-500" />
                ตั้งค่าระบบเสียง (Audio Setting)
              </h2>

              <div className="space-y-6">
                {/* Audio Master Switch */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-300 font-medium">เปิดเสียงประกอบ (SFX Toggle)</span>
                  <button
                    onClick={() => {
                      const updated = !soundEffects;
                      setSoundEffects(updated);
                      sound.setEnabled(updated);
                      if (updated) sound.playClick();
                    }}
                    className={`relative w-14 h-7 rounded-full transition-colors cursor-pointer ${
                      soundEffects ? 'bg-red-600' : 'bg-zinc-800'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 bg-white w-5 h-5 rounded-full shadow transition-transform ${
                        soundEffects ? 'translate-x-7' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Master Volume Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-zinc-300">
                    <span className="font-medium">ระดับเสียงดังเบา (Volume)</span>
                    <span className="font-mono text-xs">{Math.round(volume * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <VolumeX className="w-4 h-4 text-zinc-500" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={volume}
                      disabled={!soundEffects}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setVolume(val);
                        sound.setVolume(val);
                      }}
                      className="w-full accent-red-600 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
                    />
                    <Volume2 className="w-4 h-4 text-zinc-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Game difficulty settings */}
            <div className="bg-red-950/15 backdrop-blur-md border border-red-900/50 rounded-3xl p-8 shadow-2xl">
              <h2 className="text-base font-semibold text-white mb-6 flex items-center gap-2.5 border-b border-red-900/20 pb-3">
                <Gamepad2 className="w-5 h-5 text-red-500" />
                ระดับความยาก (Difficulty)
              </h2>

              <div className="grid grid-cols-3 gap-3">
                {(['easy', 'normal', 'hard'] as const).map((diff) => (
                  <button
                    key={diff}
                    onClick={() => {
                      sound.playClick();
                      setDifficulty(diff);
                    }}
                    className={`py-3 px-4 rounded-full border text-sm font-semibold capitalize transition-all cursor-pointer text-center ${
                      difficulty === diff
                        ? 'bg-red-500/20 border-red-500 text-white shadow-lg shadow-red-950/20'
                        : 'bg-black/40 border-red-900/30 hover:border-red-500/30 text-zinc-400'
                    }`}
                  >
                    {diff === 'easy' ? 'ง่าย' : diff === 'normal' ? 'ปกติ' : 'ยาก'}
                  </button>
                ))}
              </div>

              <div className="text-xs text-zinc-500 mt-4 leading-relaxed font-mono">
                {difficulty === 'easy' && '• เพิ่มเกจชีวิตเริ่มต้น 5 หัวใจ | ศัตรูเคลื่อนที่ช้าลง'}
                {difficulty === 'normal' && '• ความเร็วสมดุล | เกจชีวิตเริ่มต้น 3 หัวใจ'}
                {difficulty === 'hard' && '• ความไวสูงสุด | เกจชีวิตเริ่มต้น 2 หัวใจ | ได้รับคะแนนคูณสอง!'}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Action Footer */}
      <div className="z-10 max-w-4xl mx-auto w-full border-t border-red-900/20 pt-5 flex justify-end gap-3">
        <button
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="px-6 py-3 rounded-full bg-black/40 text-zinc-400 hover:text-white border border-red-900/30 hover:border-red-500/50 transition cursor-pointer text-sm font-semibold"
        >
          ยกเลิก
        </button>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          className="menu-btn px-8 py-3 rounded-full bg-red-600/20 text-white font-semibold flex items-center gap-2 border border-red-500/40 cursor-pointer text-sm"
          id="btn-save-settings"
        >
          <Check className="w-4 h-4" />
          <span>บันทึกตั้งค่า</span>
        </motion.button>
      </div>
    </div>
  );
}
