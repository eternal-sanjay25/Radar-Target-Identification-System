import React, { useState, useEffect, useRef } from 'react';
import { RadarTarget, TargetClassType } from '../types/radar';
import { radarAudio } from '../utils/audio';

interface PredictionsViewProps {
  targets: RadarTarget[];
  onSelectTarget: (target: RadarTarget) => void;
}

export const PredictionsView: React.FC<PredictionsViewProps> = ({ targets, onSelectTarget }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<RadarTarget>(targets[0]);
  const [clutterFilterOn, setClutterFilterOn] = useState(true);
  const [snrThreshold] = useState(18);
  const [analyzingSignal, setAnalyzingSignal] = useState(false);

  // Doppler Spectrogram Waterfall Canvas Animation in Warm Editorial Tone
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;
    const rows = 120;
    const cols = 64;

    const renderWaterfall = () => {
      time += 0.05;
      const width = canvas.width;
      const height = canvas.height;
      const cellWidth = width / cols;
      const cellHeight = height / rows;

      // Draw synthetic spectrogram heat map with editorial monochrome/sepia palette
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const freqOffset = (c - cols / 2) / 8;
          const harmonic = Math.sin(freqOffset * 3 + time + (selectedTarget?.lat || 0)) * Math.cos(r * 0.1);
          const noise = Math.random() * (clutterFilterOn ? 0.15 : 0.6);
          const intensity = Math.max(0, Math.min(1, (harmonic + 1) * 0.4 + noise));

          let color = `rgb(245, 242, 237)`; // Background base
          if (intensity > 0.75) {
            color = `rgb(26, 26, 26)`; // Deep black hot
          } else if (intensity > 0.5) {
            color = `rgb(139, 38, 30)`; // Terracotta / Crimson peak
          } else if (intensity > 0.3) {
            color = `rgb(158, 103, 18)`; // Warm Ochre
          } else if (intensity > 0.15) {
            color = `rgb(209, 206, 198)`; // Stone
          } else {
            color = `rgb(232, 229, 223)`; // Warm paper
          }

          ctx.fillStyle = color;
          ctx.fillRect(c * cellWidth, r * cellHeight, cellWidth, cellHeight);
        }
      }

      // Draw Center Zero-Doppler Line
      ctx.strokeStyle = 'rgba(139, 38, 30, 0.7)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();
      ctx.setLineDash([]);

      animId = requestAnimationFrame(renderWaterfall);
    };

    renderWaterfall();

    return () => cancelAnimationFrame(animId);
  }, [selectedTarget, clutterFilterOn]);

  const handleTestClassification = (clsName: TargetClassType) => {
    setAnalyzingSignal(true);
    radarAudio.playSweepPing(1100);

    setTimeout(() => {
      setAnalyzingSignal(false);
      radarAudio.playTargetLock();
      const matched = targets.find((t) => t.class === clsName) || {
        ...selectedTarget,
        class: clsName,
        confidence: 0.997,
        callsign: `TEST-${clsName.substring(0, 4).toUpperCase()}`
      };
      setSelectedTarget(matched);
    }, 600);
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-12 py-12 space-y-10 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#1A1A1A]/10">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/60 mb-1">
            Section 03 / Continuous Time-Frequency
          </div>
          <h2 className="text-4xl sm:text-5xl font-serif italic font-light text-[#1A1A1A] tracking-tight">
            Micro-Doppler Spectrograms
          </h2>
          <div className="h-px w-16 bg-[#1A1A1A] my-3" />
          <p className="text-sm text-[#1A1A1A]/80 max-w-2xl font-sans leading-relaxed">
            Real-time continuous time-frequency spectrogram waterfall, harmonic blade decomposition, and Bayesian confidence scoring.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setClutterFilterOn(!clutterFilterOn)}
            className={`px-4 py-2 text-[10px] font-sans uppercase tracking-[0.2em] font-bold transition-all border flex items-center gap-2 cursor-pointer ${
              clutterFilterOn
                ? 'bg-[#1A1A1A] text-[#F5F2ED] border-[#1A1A1A]'
                : 'bg-[#E8E5DF] text-[#1A1A1A] border-[#1A1A1A]/20'
            }`}
          >
            <span>STAP Suppression: {clutterFilterOn ? 'ON (-55dB)' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Main Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Interactive Doppler Spectrogram Waterfall */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#FBF9F5] border border-[#1A1A1A]/15 p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-[#1A1A1A]/10">
              <div>
                <h3 className="text-xl font-serif italic text-[#1A1A1A]">
                  High-Resolution Doppler Waterfall (STFT)
                </h3>
                <p className="text-xs text-[#1A1A1A]/60 font-mono mt-0.5">
                  Track: {selectedTarget.callsign} • Ref: {selectedTarget.microDopplerSignature}
                </p>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2.5 py-1 bg-[#E8E5DF] text-[#1A1A1A] border border-[#1A1A1A]/10 font-bold">
                  Shift: +{selectedTarget.dopplerShiftKhz} kHz
                </span>
              </div>
            </div>

            {/* Canvas Spectrogram Waterfall */}
            <div className="relative border border-[#1A1A1A]/20 bg-[#F5F2ED] h-72 overflow-hidden">
              <canvas
                ref={canvasRef}
                width={700}
                height={288}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 bg-[#FBF9F5]/90 border border-[#1A1A1A]/20 px-2.5 py-1 text-[9px] font-mono tracking-widest text-[#1A1A1A]">
                4,096-PT FFT RESOLUTION
              </div>
              <div className="absolute bottom-3 right-3 bg-[#FBF9F5]/90 border border-[#1A1A1A]/20 px-2.5 py-1 text-[9px] font-mono tracking-widest text-[#1A1A1A]">
                RF: X-BAND (10.4 GHz)
              </div>
            </div>

            {/* Spectrogram Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-[#E8E5DF]/60 p-4 border border-[#1A1A1A]/10">
                <div className="text-[9px] font-mono uppercase tracking-widest text-[#1A1A1A]/50">SNR THRESHOLD</div>
                <div className="text-sm font-bold text-[#1A1A1A] font-mono mt-1">
                  {snrThreshold} dB <span className="text-[10px] text-[#2D5A43]">(Optimal)</span>
                </div>
              </div>
              <div className="bg-[#E8E5DF]/60 p-4 border border-[#1A1A1A]/10">
                <div className="text-[9px] font-mono uppercase tracking-widest text-[#1A1A1A]/50">RADAR CROSS SECTION</div>
                <div className="text-sm font-bold text-[#1A1A1A] font-mono mt-1">{selectedTarget.rcsDbsm} dBsm</div>
              </div>
              <div className="bg-[#E8E5DF]/60 p-4 border border-[#1A1A1A]/10">
                <div className="text-[9px] font-mono uppercase tracking-widest text-[#1A1A1A]/50">INFERENCE LATENCY</div>
                <div className="text-sm font-bold text-[#1A1A1A] font-mono mt-1">8.4 ms (TensorRT)</div>
              </div>
            </div>
          </div>

          {/* Quick Target Selector Tabs */}
          <div className="space-y-3">
            <div className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50">
              Select Intercepted Target To Analyze
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {targets.map((target) => (
                <button
                  key={target.id}
                  onClick={() => {
                    setSelectedTarget(target);
                    radarAudio.playSweepPing(750);
                  }}
                  className={`p-3 text-left border transition-all cursor-pointer ${
                    selectedTarget.id === target.id
                      ? 'bg-[#1A1A1A] text-[#F5F2ED] border-[#1A1A1A]'
                      : 'bg-[#FBF9F5] text-[#1A1A1A] border-[#1A1A1A]/15 hover:bg-[#E8E5DF]'
                  }`}
                >
                  <div className="text-xs font-serif italic font-bold truncate">{target.callsign}</div>
                  <div className={`text-[9px] font-mono truncate mt-0.5 ${
                    selectedTarget.id === target.id ? 'text-[#F5F2ED]/70' : 'text-[#1A1A1A]/50'
                  }`}>
                    {target.class}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Real-Time Prediction Breakdown */}
        <div className="space-y-4">
          <div className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50">
            Bayesian Probability Decomposition
          </div>

          <div className="bg-[#FBF9F5] border border-[#1A1A1A]/15 p-6 space-y-6">
            <div className="border-b border-[#1A1A1A]/10 pb-4">
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#1A1A1A]/50">Inferred Class</span>
              <h3 className="text-2xl font-serif italic text-[#1A1A1A]">{selectedTarget.class}</h3>
              <p className="text-xs text-[#1A1A1A]/60 font-mono mt-0.5">Callsign: {selectedTarget.callsign}</p>
            </div>

            {/* Top Predicted Classes Meter */}
            <div className="space-y-4">
              {[
                { name: selectedTarget.class, prob: selectedTarget.confidence * 100 },
                { name: 'Military Fighter', prob: selectedTarget.class === 'Military Fighter' ? 99.6 : 0.28 },
                { name: 'Stealth Aircraft', prob: selectedTarget.class === 'Stealth Aircraft' ? 99.8 : 0.05 },
                { name: 'Weather Anomaly', prob: selectedTarget.class === 'Weather Anomaly' ? 99.1 : 0.01 }
              ].map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-sans">
                    <span className="text-[#1A1A1A] font-medium">{item.name}</span>
                    <span className="font-mono text-[#1A1A1A] font-bold">{item.prob.toFixed(2)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#E8E5DF]">
                    <div
                      className="h-full bg-[#1A1A1A] transition-all duration-500"
                      style={{ width: `${item.prob}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Signature Classification Sandbox */}
            <div className="pt-4 border-t border-[#1A1A1A]/10 space-y-3">
              <div className="text-[10px] uppercase tracking-[0.2em] font-sans font-bold text-[#1A1A1A]/60">
                Simulate Target Signature
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  'Hypersonic Glide Vehicle',
                  'Micro Quadcopter Swarm',
                  'Stealth Aircraft',
                  'Naval Frigate'
                ].map((name) => (
                  <button
                    key={name}
                    onClick={() => handleTestClassification(name as TargetClassType)}
                    disabled={analyzingSignal}
                    className="p-2.5 bg-[#E8E5DF] hover:bg-[#DED9D0] border border-[#1A1A1A]/15 text-[#1A1A1A] text-[10px] uppercase tracking-wider font-semibold transition-all text-left truncate cursor-pointer"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => onSelectTarget(selectedTarget)}
              className="w-full py-3.5 bg-[#1A1A1A] hover:bg-[#333333] text-[#F5F2ED] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer border border-[#1A1A1A]"
            >
              <span>View Full Target Telemetry</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
