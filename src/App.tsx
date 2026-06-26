/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GameSettings, CharacterPreset, ViewState, GameStats, MaskColor } from './types';
import MainMenu from './components/MainMenu';
import OptionsMenu from './components/OptionsMenu';
import InstructionsMenu from './components/InstructionsMenu';
import GameCanvas from './components/GameCanvas';
import GameSummary from './components/GameSummary';
import RPGDialogue from './components/RPGDialogue';
import { sound } from './utils/audio';

const CHARACTER_PRESETS: CharacterPreset[] = [
  {
    id: 'red',
    name: 'ผีตาโขนแดงโบราณ (Classic Red)',
    description: 'หน้ากากเพ้นท์สีแดงชาดโบราณ พลังสมดุล คลาสสิกยอดนิยม',
    color: '#dc2626',
    glowColor: '#f87171',
    speed: 7,
    jumpForce: 7,
    ability: 'ยันต์ปัตตานีศักดิ์สิทธิ์',
    abilityDesc: 'ความเร็วการวิ่งและการกระโดดสมดุลมากที่สุด เล่นง่ายและเก็บคะแนนได้อย่างมั่นคง',
  },
  {
    id: 'green',
    name: 'ผีตาโขนเขียวพนาลัย (Forest Green)',
    description: 'ทำจากกิ่งไม้รังโบราณจากป่าภูเรือ น้ำหนักเบาเป็นพิเศษ',
    color: '#16a34a',
    glowColor: '#4ade80',
    speed: 9,
    jumpForce: 5,
    ability: 'วายุเหินหาว',
    abilityDesc: 'เคลื่อนที่รวดเร็วว่องไวที่สุด คอยเร่งสปีดหลบศัตรูสายฟ้าแลบได้อย่างฉับพลัน',
  },
  {
    id: 'yellow',
    name: 'ผีตาโขนสีทองทศ (Royal Gold)',
    description: 'แกะสลักลวดลายไทยปิดทองแท้ มอบสิริมงคลปกปักรักษาดวงชะตา',
    color: '#ca8a04',
    glowColor: '#fde047',
    speed: 5,
    jumpForce: 6,
    ability: 'เกราะโพธิสัตว์',
    abilityDesc: 'มอบหัวใจชีวิตสูงสุดเพิ่มเป็นพิเศษอีก 1 ดวงตั้งแต่เริ่มสตาร์ทเกม!',
  },
  {
    id: 'purple',
    name: 'ผีตาโขนครามราตรี (Twilight Purple)',
    description: 'หน้ากากลึกลับทาสีครามเข้มจากก้อนแร่ศักดิ์สิทธิ์ด่านซ้าย',
    color: '#7c3aed',
    glowColor: '#a78bfa',
    speed: 6,
    jumpForce: 9,
    ability: 'สปริงเก้าชั้นฟ้า',
    abilityDesc: 'แรงดีดขากระโดดสูงเหนือเมฆ ช่วยให้การเบิ้ลจัมป์ (Double Jump) พุ่งได้ไกลยิ่งขึ้น',
  },
];

const DEFAULT_SETTINGS: GameSettings = {
  volume: 0.5,
  soundEffects: true,
  difficulty: 'normal',
  keyBindings: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'Space',
    action: 'KeyF',
  },
  selectedMask: 'red',
};

export default function App() {
  const [view, setView] = useState<ViewState>('menu');
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [currentStats, setCurrentStats] = useState<GameStats | null>(null);

  // Load settings from localStorage on initial mount
  useEffect(() => {
    const saved = localStorage.getItem('dansai_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings(parsed);
        // Sync audio state to sound controller
        sound.setVolume(parsed.volume);
        sound.setEnabled(parsed.soundEffects);
      } catch (e) {
        console.error('Error parsing saved settings, falling back to defaults.', e);
      }
    } else {
      sound.setVolume(DEFAULT_SETTINGS.volume);
      sound.setEnabled(DEFAULT_SETTINGS.soundEffects);
    }
  }, []);

  // Save settings helper
  const handleSaveSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    localStorage.setItem('dansai_settings', JSON.stringify(newSettings));
  };

  const handleSelectMask = (maskId: MaskColor) => {
    const updated = { ...settings, selectedMask: maskId };
    setSettings(updated);
    localStorage.setItem('dansai_settings', JSON.stringify(updated));
  };

  // Select current character preset
  const selectedPreset = CHARACTER_PRESETS.find(p => p.id === settings.selectedMask) || CHARACTER_PRESETS[0];

  // Adjust characters selection stats dynamically based on difficulty
  const activePreset = { ...selectedPreset };
  if (settings.difficulty === 'easy') {
    activePreset.speed = Math.max(2, activePreset.speed - 1);
  } else if (settings.difficulty === 'hard') {
    activePreset.speed += 1;
  }

  // Handle game end states
  const handleGameOver = (stats: GameStats) => {
    setCurrentStats(stats);
    setView('gameover');
  };

  const handleVictory = (stats: GameStats) => {
    setCurrentStats(stats);
    setView('victory');
  };

  return (
    <div className="bg-black text-white min-h-screen">
      {view === 'menu' && (
        <MainMenu
          settings={settings}
          characterPresets={CHARACTER_PRESETS}
          onStartGame={() => setView('playing')}
          onOpenOptions={() => setView('options')}
          onOpenInstructions={() => setView('instructions')}
          onSelectMask={handleSelectMask}
        />
      )}

      {view === 'options' && (
        <OptionsMenu
          settings={settings}
          onSaveSettings={handleSaveSettings}
          onBack={() => setView('menu')}
        />
      )}

      {view === 'instructions' && (
        <InstructionsMenu
          settings={settings}
          onBack={() => setView('menu')}
        />
      )}

      {view === 'playing' && (
        <GameCanvas
          settings={settings}
          characterPreset={activePreset}
          onGameOver={handleGameOver}
          onVictory={handleVictory}
          onBackToMenu={() => setView('menu')}
        />
      )}

      {view === 'gameover' && currentStats && (
        <GameSummary
          type="gameover"
          stats={currentStats}
          characterPreset={selectedPreset}
          onRestart={() => setView('playing')}
          onBackToMenu={() => setView('menu')}
        />
      )}

      {view === 'victory' && currentStats && (
        <RPGDialogue
          stats={currentStats}
          characterPreset={selectedPreset}
          onBackToMenu={() => setView('menu')}
        />
      )}
    </div>
  );
}
