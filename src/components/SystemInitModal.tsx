import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { radarAudio } from '../utils/audio';

interface SystemInitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInitialized?: () => void;
}

interface InitTask {
  id: string;
  name: string;
  subsystem: string;
  durationMs: number;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED';
}

export const SystemInitModal: React.FC<SystemInitModalProps> = ({ isOpen, onClose, onInitialized }) => {
  const [, setCurrentStepIdx] = useState(0);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const [tasks, setTasks] = useState<InitTask[]>([
    { id: 't1', name: 'GaN AESA Active Phased Array Frequency Lock', subsystem: 'RF Frontend', durationMs: 700, status: 'PENDING' },
    { id: 't2', name: 'FPGA STAP Doppler Filter Bank Synchronization', subsystem: 'DSP Pipeline', durationMs: 650, status: 'PENDING' },
    { id: 't3', name: 'Lumina-ResDoppler-v4 Neural Weights Verification (FP8)', subsystem: 'TensorRT Engine', durationMs: 800, status: 'PENDING' },
    { id: 't4', name: 'Micro-Doppler Time-Frequency Wavelet Calibration', subsystem: 'Signal Classifier', durationMs: 600, status: 'PENDING' },
    { id: 't5', name: 'Global ADS-B & IFF Cryptographic Transponder Link', subsystem: 'Tactical Deconfliction', durationMs: 500, status: 'PENDING' },
    { id: 't6', name: 'Omni-Directional 360° Sweep Array Calibration', subsystem: 'Antenna Control', durationMs: 550, status: 'PENDING' }
  ]);

  const startSequence = () => {
    setIsInitializing(true);
    setIsDone(false);
    setCurrentStepIdx(0);
    radarAudio.playSweepPing(650);

    let idx = 0;
    const runNext = () => {
      if (idx >= tasks.length) {
        setIsInitializing(false);
        setIsDone(true);
        radarAudio.playTargetLock();
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 }
        });
        if (onInitialized) onInitialized();
        return;
      }

      setTasks((prev) =>
        prev.map((t, i) => {
          if (i === idx) return { ...t, status: 'RUNNING' };
          if (i < idx) return { ...t, status: 'COMPLETED' };
          return t;
        })
      );
      setCurrentStepIdx(idx);

      setTimeout(() => {
        setTasks((prev) =>
          prev.map((t, i) => (i === idx ? { ...t, status: 'COMPLETED' } : t))
        );
        radarAudio.playSweepPing(800 + idx * 120);
        idx++;
        runNext();
      }, tasks[idx].durationMs);
    };

    runNext();
  };

  useEffect(() => {
    if (isOpen && !isInitializing && !isDone) {
      startSequence();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const progressPercent = Math.round((completedCount / tasks.length) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#1A1A1A]/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FBF9F5] border border-[#1A1A1A]/20 shadow-2xl w-full max-w-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-[#1A1A1A]/10 flex items-center justify-between">
          <div>
            <div className="text-[9px] uppercase tracking-[0.3em] font-sans text-[#1A1A1A]/50">
              Protocol / Sequence
            </div>
            <h3 className="text-2xl font-serif italic text-[#1A1A1A]">
              System Calibration Sequence
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 border border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[#1A1A1A] flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-5 pb-2">
          <div className="flex justify-between items-center text-xs font-semibold mb-2">
            <span className="text-[#1A1A1A]/70 font-mono text-[10px] uppercase tracking-wider">
              {isDone ? 'SYSTEM ARMED & CALIBRATED' : 'DIAGNOSTIC TEST IN PROGRESS...'}
            </span>
            <span className="text-[#1A1A1A] font-bold font-mono">{progressPercent}%</span>
          </div>
          <div className="w-full h-1 bg-[#E8E5DF]">
            <div
              className="h-full bg-[#1A1A1A] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Diagnostic Steps List */}
        <div className="p-6 space-y-2.5 max-h-80 overflow-y-auto">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`p-3.5 border flex items-center justify-between transition-all ${
                task.status === 'COMPLETED'
                  ? 'bg-[#E8E5DF]/70 border-[#1A1A1A]/15 text-[#1A1A1A]'
                  : task.status === 'RUNNING'
                  ? 'bg-[#1A1A1A] text-[#F5F2ED] border-[#1A1A1A]'
                  : 'bg-[#FAF8F5] border-[#1A1A1A]/10 text-[#1A1A1A]/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center">
                  {task.status === 'COMPLETED' ? (
                    <span className="w-2 h-2 bg-[#2D5A43]" />
                  ) : task.status === 'RUNNING' ? (
                    <span className="w-2 h-2 bg-[#F5F2ED] animate-ping" />
                  ) : (
                    <span className="w-2 h-2 border border-[#1A1A1A]/30" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-serif italic font-bold leading-tight">
                    {task.name}
                  </div>
                  <div className={`text-[9px] font-mono ${task.status === 'RUNNING' ? 'text-[#F5F2ED]/60' : 'text-[#1A1A1A]/50'}`}>
                    Subsystem: {task.subsystem}
                  </div>
                </div>
              </div>

              <div className="text-right font-mono text-[9px] uppercase tracking-widest">
                {task.status === 'COMPLETED' && (
                  <span className="text-[#2D5A43] font-bold">
                    OK
                  </span>
                )}
                {task.status === 'RUNNING' && (
                  <span className="text-[#F5F2ED] font-bold">
                    RUNNING
                  </span>
                )}
                {task.status === 'PENDING' && (
                  <span className="text-[#1A1A1A]/40">QUEUED</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#1A1A1A]/10 bg-[#F5F2ED] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[#1A1A1A]/70 font-mono text-[10px]">
            <span className="w-1.5 h-1.5 bg-[#2D5A43]" />
            <span>Radar Target Matrix Ready</span>
          </div>

          <div className="flex gap-2">
            {!isDone ? (
              <button
                disabled={isInitializing}
                onClick={startSequence}
                className="px-4 py-2 bg-[#1A1A1A] text-[#F5F2ED] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold hover:bg-[#333333] transition-colors disabled:opacity-50 cursor-pointer"
              >
                Restart Test
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-[#1A1A1A] text-[#F5F2ED] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold hover:bg-[#333333] transition-all flex items-center gap-2 cursor-pointer border border-[#1A1A1A]"
              >
                <span>Engage Live Radar</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
