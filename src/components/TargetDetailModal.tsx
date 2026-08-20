import React from 'react';
import { RadarTarget } from '../types/radar';

interface TargetDetailModalProps {
  target: RadarTarget | null;
  onClose: () => void;
}

export const TargetDetailModal: React.FC<TargetDetailModalProps> = ({ target, onClose }) => {
  if (!target) return null;

  const machSpeed = (target.speedKnots / 661.47).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#1A1A1A]/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FBF9F5] border border-[#1A1A1A]/20 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-8 py-6 border-b border-[#1A1A1A]/10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] uppercase tracking-[0.3em] font-sans text-[#1A1A1A]/50">
                Target File Dossier / {target.id}
              </span>
              <span className={`text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 border ${
                target.threatLevel === 'CRITICAL' ? 'border-[#8B261E]/40 text-[#8B261E]' :
                target.threatLevel === 'HIGH' ? 'border-[#9E6712]/40 text-[#9E6712]' :
                target.threatLevel === 'MEDIUM' ? 'border-[#434655]/40 text-[#434655]' :
                'border-[#2D5A43]/40 text-[#2D5A43]'
              }`}>
                {target.threatLevel} THREAT
              </span>
            </div>
            <h3 className="text-3xl font-serif italic text-[#1A1A1A]">
              {target.callsign}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 border border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[#1A1A1A] flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto space-y-6">
          {/* AI Classification Hero Box (Dark Editorial Box) */}
          <div className="p-6 bg-[#1A1A1A] text-[#F5F2ED] flex flex-col sm:flex-row items-center justify-between gap-6 border border-[#1A1A1A]">
            <div>
              <div className="text-[9px] text-[#F5F2ED]/60 font-mono uppercase tracking-widest">
                Neural Signature Classification
              </div>
              <h4 className="text-2xl font-serif italic text-[#F5F2ED] mt-0.5">{target.class}</h4>
              <p className="text-xs text-[#F5F2ED]/70 mt-1 font-sans">
                IFF Cryptographic Status: <span className="font-bold text-[#F5F2ED] font-mono">{target.iff}</span>
              </p>
            </div>
            <div className="text-center sm:text-right border-l border-[#F5F2ED]/20 pl-6">
              <div className="text-[9px] text-[#F5F2ED]/50 font-mono uppercase tracking-widest">AI CONFIDENCE</div>
              <div className="text-3xl font-light italic font-serif text-[#F5F2ED] mt-0.5">
                {(target.confidence * 100).toFixed(2)}%
              </div>
            </div>
          </div>

          {/* Telemetry Metrics Grid */}
          <div>
            <div className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50 mb-3">
              Kinematic & Radar Telemetry
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
                <div className="text-[9px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest">VELOCITY</div>
                <div className="text-base font-bold text-[#1A1A1A] font-mono mt-0.5">
                  {target.speedKnots} <span className="text-xs font-normal text-[#1A1A1A]/60">kts</span>
                </div>
                <div className="text-[10px] text-[#1A1A1A]/70 font-mono mt-0.5">Mach {machSpeed}</div>
              </div>

              <div className="p-4 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
                <div className="text-[9px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest">ALTITUDE</div>
                <div className="text-base font-bold text-[#1A1A1A] font-mono mt-0.5">
                  {target.altitudeFt.toLocaleString()} <span className="text-xs font-normal text-[#1A1A1A]/60">ft</span>
                </div>
                <div className="text-[10px] text-[#1A1A1A]/70 font-mono mt-0.5">FL {Math.round(target.altitudeFt / 100)}</div>
              </div>

              <div className="p-4 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
                <div className="text-[9px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest">RANGE / BEARING</div>
                <div className="text-base font-bold text-[#1A1A1A] font-mono mt-0.5">
                  {target.distanceKm.toFixed(1)} <span className="text-xs font-normal text-[#1A1A1A]/60">km</span>
                </div>
                <div className="text-[10px] text-[#1A1A1A]/70 font-mono mt-0.5">{target.azimuthDeg.toFixed(1)}° Azimuth</div>
              </div>

              <div className="p-4 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
                <div className="text-[9px] text-[#1A1A1A]/50 font-mono uppercase tracking-widest">RCS & DOPPLER</div>
                <div className="text-base font-bold text-[#1A1A1A] font-mono mt-0.5">
                  {target.rcsDbsm.toFixed(1)} <span className="text-xs font-normal text-[#1A1A1A]/60">dBsm</span>
                </div>
                <div className="text-[10px] text-[#1A1A1A]/70 font-mono mt-0.5">+{target.dopplerShiftKhz} kHz</div>
              </div>
            </div>
          </div>

          {/* Micro-Doppler Spectral Analysis */}
          <div className="p-5 bg-[#FAF8F5] border border-[#1A1A1A]/15 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold text-[#1A1A1A]/60 font-sans uppercase tracking-[0.2em]">
                Micro-Doppler Harmonic Feature
              </span>
              <span className="text-[10px] font-mono text-[#1A1A1A]/60">
                SNR: {(Math.abs(target.detectedSignalStrengthDbm)).toFixed(1)} dB
              </span>
            </div>
            <div className="text-xs text-[#1A1A1A]/85 bg-[#E8E5DF]/50 p-3 border border-[#1A1A1A]/10 font-mono">
              {target.microDopplerSignature}
            </div>
          </div>

          {/* Tactical Position Coordinates */}
          <div className="p-4 bg-[#E8E5DF]/70 border border-[#1A1A1A]/10 flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-[#1A1A1A]/50">Position:</span>{' '}
              <span className="font-bold text-[#1A1A1A]">
                {target.lat.toFixed(4)}° N, {Math.abs(target.lng).toFixed(4)}° {target.lng >= 0 ? 'E' : 'W'}
              </span>
            </div>
            <div>
              <span className="text-[#1A1A1A]/50">Heading:</span>{' '}
              <span className="font-bold text-[#1A1A1A]">{target.headingDeg}° True</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-[#1A1A1A]/10 bg-[#F5F2ED] flex items-center justify-between">
          <span className="text-[10px] text-[#1A1A1A]/50 font-mono">
            Direct Link-16 Stream Available
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold transition-colors cursor-pointer"
            >
              Dismiss
            </button>
            <button
              onClick={() => {
                onClose();
              }}
              className="px-5 py-2 bg-[#1A1A1A] hover:bg-[#333333] text-[#F5F2ED] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold transition-colors cursor-pointer"
            >
              Maintain Continuous Lock
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
