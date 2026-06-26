/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, BookOpen, Shield, Flame, Target, Trophy, Info } from 'lucide-react';
import { GameSettings } from '../types';
import { sound } from '../utils/audio';

interface InstructionsMenuProps {
  settings: GameSettings;
  onBack: () => void;
}

export default function InstructionsMenu({ settings, onBack }: InstructionsMenuProps) {
  const bindings = settings.keyBindings;

  const formatKeyDisplay = (code: string) => {
    if (code === 'Space') return 'Spacebar';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Arrow')) return code.slice(5);
    return code;
  };

  return (
    <div className="min-h-screen game-bg text-white flex flex-col justify-between p-6 relative overflow-hidden font-sans">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/dark-matter.png')" }} />
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-red-950/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-950/10 rounded-full blur-3xl" />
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
        <h1 className="text-xl md:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-yellow-200 uppercase font-sans">
          วิธีการเล่น & เรื่องราว
        </h1>
        <div className="text-xs text-red-500 font-mono tracking-widest flex items-center gap-1 bg-red-950/30 px-3 py-1.5 rounded-full border border-red-900/40">
          <Info className="w-3.5 h-3.5" />
          <span>TUTORIAL</span>
        </div>
      </div>

      {/* Content */}
      <div className="z-10 flex-grow max-w-4xl mx-auto w-full py-8 overflow-y-auto pr-2 max-h-[75vh]">
        <div className="space-y-8">
          
          {/* Legend/Story section */}
          <section className="bg-red-950/15 backdrop-blur-md border border-red-900/50 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <BookOpen className="w-44 h-44 text-white" />
            </div>
            <h2 className="text-lg font-bold text-red-500 mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
              ตำนานด่านซ้าย: ศึกผีตาโขนคู่บัลลังก์
            </h2>
            <p className="text-zinc-300 text-sm leading-relaxed mb-4 font-normal">
              เทศกาลบุญหลวงแห่งอำเภอด่านซ้าย จังหวัดเลย กำลังจะเริ่มต้นขึ้น! ทว่าเหล่าวิญญาณป่าแสนซนที่ตื่นขึ้นมาจากหุบเขาภูเรือได้พากันแกล้งขโมยเครื่องเทศกาลศักดิ์สิทธิ์กระจายไปทั่วดอย 
              ผู้พิทักษ์ด่านซ้ายจะต้องสวมหน้ากากผีตาโขนศักดิ์สิทธิ์ แล้วเร่งออกวิ่งตะลุยหลบหลีกอุปสรรค กระโดดข้ามหุบเขา คอยรวบรวมเครื่องมงคลเหล่านี้กลับคืนมา เพื่อเริ่มพิธีแห่พระเวสสันดรชาดกให้ทันเวลา!
            </p>
          </section>

          {/* Gameplay mechanisms grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Control Guide */}
            <div className="bg-red-950/15 backdrop-blur-md border border-red-900/50 rounded-3xl p-8 shadow-2xl">
              <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2 border-b border-red-900/20 pb-2">
                <Target className="w-4 h-4 text-amber-500" />
                ปุ่มบังคับและท่าทาง (Controls)
              </h3>
              <div className="space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between py-2 border-b border-red-900/10">
                  <span className="text-zinc-400">เดินซ้าย / ขวา:</span>
                  <div className="flex gap-1.5">
                    <kbd className="px-3 py-1 bg-black/40 border border-red-900/30 rounded-lg text-red-400 font-bold">{formatKeyDisplay(bindings.left)}</kbd>
                    <kbd className="px-3 py-1 bg-black/40 border border-red-900/30 rounded-lg text-red-400 font-bold">{formatKeyDisplay(bindings.right)}</kbd>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-red-900/10">
                  <span className="text-zinc-400">กระโดด (สามารถเบิ้ลจัมป์ได้):</span>
                  <kbd className="px-3 py-1 bg-black/40 border border-red-900/30 rounded-lg text-red-400 font-bold">{formatKeyDisplay(bindings.jump)}</kbd>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-red-900/10">
                  <span className="text-zinc-400">ใช้วิชาปัดเป่า / ขว้างกระติบ:</span>
                  <kbd className="px-3 py-1 bg-black/40 border border-red-900/30 rounded-lg text-red-400 font-bold">{formatKeyDisplay(bindings.action)}</kbd>
                </div>
              </div>

              <div className="bg-amber-950/15 border border-amber-900/30 p-3.5 rounded-2xl mt-5 text-xs text-amber-300 leading-relaxed">
                <strong>💡 คำแนะนำเพิ่มเติม:</strong> ผู้เล่นสามารถกระโดดซ้ำกลางอากาศ (Double Jump) เพื่อสปริงตัวข้ามหลุมบ่อขนาดใหญ่และหลบหลีกศัตรูที่ลอยฟ้าอยู่ได้อย่างมีประสิทธิภาพ!
              </div>
            </div>

            {/* Collectibles items details */}
            <div className="bg-red-950/15 backdrop-blur-md border border-red-900/50 rounded-3xl p-8 shadow-2xl">
              <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2 border-b border-red-900/20 pb-2">
                <Trophy className="w-4 h-4 text-red-500" />
                สิ่งที่ต้องเก็บรวบรวม (Collectibles)
              </h3>
              <div className="space-y-3">
                {/* Sticky rice */}
                <div className="flex items-start gap-3 p-3 bg-black/30 rounded-2xl border border-red-900/20">
                  <span className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-bold text-amber-400 text-sm font-mono shrink-0">
                    🌾
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-amber-400">กระติบข้าวเหนียวมงคล (Sticky Rice Basket)</h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">ข้าวเหนียวเติมกำลังกาย ช่วยเพิ่มคะแนนโบนัส +100 แต้มเมื่อเก็บสะสมได้</p>
                  </div>
                </div>

                {/* Bells */}
                <div className="flex items-start gap-3 p-3 bg-black/30 rounded-2xl border border-red-900/20">
                  <span className="w-8 h-8 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center font-bold text-red-400 text-sm font-mono shrink-0">
                    🔔
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-red-400">หมากกะแหล่ง / กระดิ่งคอวัว (Sacred Bell)</h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">กระดิ่งส่งสัญญาณปัดเป่าวิญญาณชั่วร้าย ได้รับ +250 แต้มและอัดเกจเพิ่มพลัง</p>
                  </div>
                </div>

                {/* Flower */}
                <div className="flex items-start gap-3 p-3 bg-black/30 rounded-2xl border border-red-900/20">
                  <span className="w-8 h-8 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center font-bold text-purple-400 text-sm font-mono shrink-0">
                    🌸
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-purple-400">ดอกพนมไพรด่านซ้าย (Sacred Flower)</h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">หายากที่สุด ทั่วป่าด่านซ้าย มอบแต้มพิเศษสูงสุด +500 แต้มทันที!</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Enemy & Threats */}
          <section className="bg-red-950/15 backdrop-blur-md border border-red-900/50 rounded-3xl p-8 shadow-2xl">
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">
              หลีกเลี่ยงภัยอันตราย
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-black/30 border border-red-900/20 rounded-2xl flex items-center gap-3">
                <span className="text-2xl shrink-0">🌵</span>
                <div>
                  <h4 className="text-xs font-bold text-red-400">พุ่มหนามป่าและหลุมลึก (Spikes & Pitfalls)</h4>
                  <p className="text-[11px] text-zinc-400">การตกลงไปหรือเหยียบหนาม จะทำให้ลดหัวใจ (Lives) ลง 1 ดวงทันที</p>
                </div>
              </div>
              <div className="p-4 bg-black/30 border border-red-900/20 rounded-2xl flex items-center gap-3">
                <span className="text-2xl shrink-0">👻</span>
                <div>
                  <h4 className="text-xs font-bold text-red-400">วิญญาณร้ายภูผา (Mischievous Spirits)</h4>
                  <p className="text-[11px] text-zinc-400">วิญญาณที่คอยบินรบกวนปัดเป่าความดี สามารถใช้วิชาขว้างกระติบเพื่อทำลายหรือกระโดดหลบหลีก</p>
                </div>
              </div>
            </div>
          </section>

        </div>
      </div>

      {/* Footer / Back button */}
      <div className="z-10 max-w-4xl mx-auto w-full border-t border-red-900/20 pt-5 flex justify-center">
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="menu-btn px-8 py-3 rounded-full bg-red-600/20 text-white font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-red-950/40 text-sm"
        >
          <span>รับทราบและเริ่มเล่น!</span>
        </motion.button>
      </div>
    </div>
  );
}
