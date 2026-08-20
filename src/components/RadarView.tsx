import React, { useState } from 'react';
import { RadarTarget, TargetClassType } from '../types/radar';
import { GlobeRadarVisualizer } from './GlobeRadarVisualizer';
import { INITIAL_TARGET_CLASSES } from '../data/mockData';
import { radarAudio } from '../utils/audio';

interface RadarViewProps {
  targets: RadarTarget[];
  onInitializeSystem: () => void;
  onViewArchitecture: () => void;
  onSelectTarget: (target: RadarTarget) => void;
  onInjectSyntheticSignal: (targetClass: TargetClassType) => void;
}

export const RadarView: React.FC<RadarViewProps> = ({
  targets,
  onInitializeSystem,
  onViewArchitecture,
  onSelectTarget,
  onInjectSyntheticSignal,
}) => {
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'THREATS' | 'MILITARY' | 'UAV' | 'COMMERCIAL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showClassMatrix, setShowClassMatrix] = useState(false);
  const [injectedClassFeedback, setInjectedClassFeedback] = useState<string | null>(null);

  // Filtered targets
  const filteredTargets = targets.filter((target) => {
    const matchesSearch =
      target.callsign.toLowerCase().includes(searchQuery.toLowerCase()) ||
      target.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      target.class.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'THREATS') {
      return target.threatLevel === 'HIGH' || target.threatLevel === 'CRITICAL';
    }
    if (activeFilter === 'MILITARY') {
      return target.class === 'Military Fighter' || target.class === 'Stealth Aircraft' || target.class === 'Hypersonic Glide Vehicle' || target.class === 'Cruise Missile';
    }
    if (activeFilter === 'UAV') {
      return target.class === 'Micro Quadcopter Swarm' || target.class === 'Medium Altitude UAV';
    }
    if (activeFilter === 'COMMERCIAL') {
      return target.class === 'Commercial Aircraft';
    }
    return true;
  });

  const handleTargetClick = (target: RadarTarget) => {
    setSelectedTargetId(target.id);
    onSelectTarget(target);
  };

  const handleInjectSignal = (className: TargetClassType) => {
    radarAudio.playTargetLock();
    onInjectSyntheticSignal(className);
    setInjectedClassFeedback(className);
    setTimeout(() => {
      setInjectedClassFeedback(null);
    }, 3000);
  };

  return (
    <main className="flex-grow flex flex-col items-center justify-center relative z-10 px-6 lg:px-12 py-12 lg:py-16 w-full max-w-[1440px] mx-auto">
      {/* Hero Section */}
      <section className="w-full flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16 relative">
        {/* Text Content */}
        <div className="flex-1 flex flex-col items-start gap-4 z-20 max-w-2xl">
          {/* Issue & Edition Tag */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/60">
              Issue No. 042 / Seasonal Edition
            </span>
            <span className="h-2.5 w-px bg-[#1A1A1A]/20" />
            <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-[#1A1A1A]/50">
              System Online v3.4.1
            </span>
          </div>

          {/* Headline in Editorial Serif Italic */}
          <h1 className="text-5xl sm:text-6xl lg:text-[76px] leading-[0.9] italic font-light tracking-tight font-serif text-[#1A1A1A] mt-1">
            The Neural<br />
            Radar Ethos
          </h1>

          {/* Minimalist divider line */}
          <div className="h-px w-20 bg-[#1A1A1A] my-2" />

          {/* Body description */}
          <p className="text-sm sm:text-base text-[#1A1A1A]/80 max-w-md leading-relaxed font-sans">
            A curated synthesis of micro-Doppler physics and real-time tensor inference. Extracting definitive target geometry through silent spectral observation.
          </p>

          {/* Action Buttons in Editorial Aesthetic */}
          <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full sm:w-auto">
            <button
              onClick={onInitializeSystem}
              className="px-6 py-3.5 bg-[#1A1A1A] text-[#F5F2ED] hover:bg-[#333333] transition-colors flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em] font-sans font-semibold cursor-pointer border border-[#1A1A1A]"
            >
              <span>Initialize System</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
            <button
              onClick={onViewArchitecture}
              className="px-6 py-3.5 bg-transparent border border-[#1A1A1A]/30 hover:border-[#1A1A1A] hover:bg-[#E8E5DF]/50 text-[#1A1A1A] transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em] font-sans font-semibold cursor-pointer"
            >
              <span>View Architecture</span>
              <span className="text-xs italic font-serif opacity-60">P. 08</span>
            </button>
          </div>
        </div>

        {/* Globe Visualization Area */}
        <div className="flex-1 w-full flex items-center justify-center">
          <GlobeRadarVisualizer
            targets={targets}
            selectedTargetId={selectedTargetId}
            onSelectTarget={(target) => {
              if (target) {
                setSelectedTargetId(target.id);
                onSelectTarget(target);
              }
            }}
          />
        </div>
      </section>

      {/* KPI Grid in Editorial Framing */}
      <section className="w-full mt-16 lg:mt-20 z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#1A1A1A]/10 border border-[#1A1A1A]/10">
          {/* KPI 1 */}
          <div className="bg-[#FBF9F5] p-8 flex flex-col justify-between group transition-colors hover:bg-[#FFFFFF]">
            <div className="text-[9px] uppercase tracking-[0.25em] font-sans font-semibold text-[#1A1A1A]/60 flex items-center justify-between">
              <span>Detection Accuracy</span>
              <span className="text-[10px] font-mono text-[#1A1A1A]/40">01</span>
            </div>
            <div className="my-6">
              <div className="text-4xl lg:text-[46px] font-light italic font-serif text-[#1A1A1A] leading-none">
                99.8%
              </div>
            </div>
            <div className="text-[10px] font-mono text-[#1A1A1A]/50 uppercase tracking-widest border-t border-[#1A1A1A]/10 pt-3">
              BAYESIAN CALIBRATED
            </div>
          </div>

          {/* KPI 2 */}
          <div className="bg-[#FBF9F5] p-8 flex flex-col justify-between group transition-colors hover:bg-[#FFFFFF]">
            <div className="text-[9px] uppercase tracking-[0.25em] font-sans font-semibold text-[#1A1A1A]/60 flex items-center justify-between">
              <span>Active Radar Tracks</span>
              <span className="text-[10px] font-mono text-[#1A1A1A]/40">02</span>
            </div>
            <div className="my-6">
              <div className="text-4xl lg:text-[46px] font-light italic font-serif text-[#1A1A1A] leading-none">
                1,240
              </div>
            </div>
            <div className="text-[10px] font-mono text-[#1A1A1A]/50 uppercase tracking-widest border-t border-[#1A1A1A]/10 pt-3">
              CONCURRENT BEAMS
            </div>
          </div>

          {/* KPI 3 (Clickable to view Class Matrix) */}
          <div 
            onClick={() => setShowClassMatrix(true)}
            className="bg-[#FBF9F5] p-8 flex flex-col justify-between group transition-colors hover:bg-[#FFFFFF] cursor-pointer"
            title="Click to view all 15 supported target classes"
          >
            <div className="text-[9px] uppercase tracking-[0.25em] font-sans font-semibold text-[#1A1A1A]/60 flex items-center justify-between">
              <span>Target Classes</span>
              <span className="text-[10px] font-mono text-[#1A1A1A]/40">03</span>
            </div>
            <div className="my-6">
              <div className="text-4xl lg:text-[46px] font-light italic font-serif text-[#1A1A1A] leading-none">
                15
              </div>
            </div>
            <div className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#1A1A1A] border-b border-[#1A1A1A] inline-block self-start pb-0.5 group-hover:opacity-60">
              View Taxonomy →
            </div>
          </div>

          {/* KPI 4 */}
          <div className="bg-[#FBF9F5] p-8 flex flex-col justify-between group transition-colors hover:bg-[#FFFFFF]">
            <div className="text-[9px] uppercase tracking-[0.25em] font-sans font-semibold text-[#1A1A1A]/60 flex items-center justify-between">
              <span>Avg Inference Time</span>
              <span className="text-[10px] font-mono text-[#1A1A1A]/40">04</span>
            </div>
            <div className="my-6">
              <div className="text-4xl lg:text-[46px] font-light italic font-serif text-[#1A1A1A] leading-none flex items-baseline gap-1">
                12<span className="text-2xl font-light italic font-serif text-[#1A1A1A]/60">ms</span>
              </div>
            </div>
            <div className="text-[10px] font-mono text-[#1A1A1A]/50 uppercase tracking-widest border-t border-[#1A1A1A]/10 pt-3">
              FP8 TENSORRT ENGINE
            </div>
          </div>
        </div>
      </section>

      {/* Live Tactical Target Feed Section */}
      <section className="w-full mt-14 z-20 space-y-8">
        <div className="bg-[#FBF9F5] border border-[#1A1A1A]/15 p-6 lg:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-4 pb-4 border-b border-[#1A1A1A]/10">
            <div>
              <div className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50 mb-1">
                Index / Stream Feed
              </div>
              <h3 className="text-2xl font-serif italic font-normal text-[#1A1A1A]">
                Target Intercept Register
              </h3>
            </div>

            {/* Filter Tabs & Search */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="FILTER TRACK ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3 py-1.5 bg-[#E8E5DF] text-[10px] uppercase font-mono tracking-wider text-[#1A1A1A] border border-transparent focus:border-[#1A1A1A]/30 focus:outline-hidden transition-all w-44"
                />
              </div>

              {(['ALL', 'THREATS', 'MILITARY', 'UAV', 'COMMERCIAL'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1.5 text-[9px] uppercase tracking-[0.2em] font-sans font-semibold transition-all ${
                    activeFilter === filter
                      ? 'bg-[#1A1A1A] text-[#F5F2ED]'
                      : 'bg-[#E8E5DF] text-[#1A1A1A]/70 hover:bg-[#DED9D0]'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Target Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[#1A1A1A]/50 border-b border-[#1A1A1A]/10 font-mono text-[10px] tracking-wider uppercase">
                  <th className="pb-3 font-medium">TRACK / CALLSIGN</th>
                  <th className="pb-3 font-medium">CLASSIFICATION</th>
                  <th className="pb-3 font-medium">AI CONFIDENCE</th>
                  <th className="pb-3 font-medium">THREAT STATUS</th>
                  <th className="pb-3 font-medium">VELOCITY / ALT</th>
                  <th className="pb-3 font-medium">RCS</th>
                  <th className="pb-3 font-medium text-right">DOSSIER</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]/10">
                {filteredTargets.map((target) => {
                  const isSelected = target.id === selectedTargetId;
                  return (
                    <tr
                      key={target.id}
                      onClick={() => handleTargetClick(target)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#E8E5DF]' : 'hover:bg-[#EFECE6]'
                      }`}
                    >
                      <td className="py-4 pr-4">
                        <div className="font-serif italic font-bold text-sm text-[#1A1A1A] flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 ${
                            target.threatLevel === 'CRITICAL' ? 'bg-[#8B261E]' :
                            target.threatLevel === 'HIGH' ? 'bg-[#9E6712]' :
                            target.threatLevel === 'MEDIUM' ? 'bg-[#434655]' : 'bg-[#2D5A43]'
                          }`} />
                          {target.callsign}
                        </div>
                        <div className="text-[9px] text-[#1A1A1A]/50 font-mono tracking-widest uppercase">{target.id}</div>
                      </td>

                      <td className="py-4 pr-4">
                        <div className="font-sans font-medium text-xs text-[#1A1A1A]">{target.class}</div>
                        <div className="text-[10px] text-[#1A1A1A]/50 font-mono truncate max-w-[200px]">
                          {target.microDopplerSignature}
                        </div>
                      </td>

                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1 bg-[#E8E5DF] overflow-hidden">
                            <div
                              className="h-full bg-[#1A1A1A]"
                              style={{ width: `${target.confidence * 100}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#1A1A1A]">
                            {(target.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>

                      <td className="py-4 pr-4">
                        <span className={`px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider border ${
                          target.threatLevel === 'CRITICAL' ? 'border-[#8B261E]/40 text-[#8B261E] bg-[#8B261E]/5' :
                          target.threatLevel === 'HIGH' ? 'border-[#9E6712]/40 text-[#9E6712] bg-[#9E6712]/5' :
                          target.threatLevel === 'MEDIUM' ? 'border-[#434655]/40 text-[#434655] bg-[#434655]/5' :
                          'border-[#2D5A43]/40 text-[#2D5A43] bg-[#2D5A43]/5'
                        }`}>
                          {target.threatLevel}
                        </span>
                      </td>

                      <td className="py-4 pr-4 font-mono text-xs">
                        <div className="text-[#1A1A1A] font-semibold">{target.speedKnots} kts</div>
                        <div className="text-[#1A1A1A]/50 text-[10px]">
                          FL {Math.round(target.altitudeFt / 100)} ({target.altitudeFt.toLocaleString()} ft)
                        </div>
                      </td>

                      <td className="py-4 pr-4 font-mono text-xs text-[#1A1A1A]">
                        {target.rcsDbsm.toFixed(1)} dBsm
                      </td>

                      <td className="py-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTargetClick(target);
                          }}
                          className="text-[9px] uppercase tracking-[0.2em] text-[#1A1A1A] border-b border-[#1A1A1A] pb-0.5 hover:opacity-50 transition-opacity font-sans font-semibold"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Synthetic Signal Injection Strip (Inverted Editorial Block) */}
        <div className="bg-[#1A1A1A] text-[#F5F2ED] p-8 lg:p-10 border border-[#1A1A1A] flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-lg">
            <div className="text-[9px] uppercase tracking-[0.3em] font-sans text-[#F5F2ED]/50">
              Laboratory / Calibration
            </div>
            <h4 className="text-3xl italic font-serif font-light leading-tight">
              Synthetic RF Signal<br />Modulation Sandbox
            </h4>
            <p className="text-xs text-[#F5F2ED]/70 font-sans leading-relaxed">
              Inject simulated RF Doppler pulses directly into the Lumina pipeline to verify classification accuracy and micro-Doppler extraction in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {[
              'Stealth Aircraft',
              'Micro Quadcopter Swarm',
              'Hypersonic Glide Vehicle',
              'Electronic Countermeasure (Decoy)'
            ].map((cls) => (
              <button
                key={cls}
                onClick={() => handleInjectSignal(cls as TargetClassType)}
                className="px-4 py-2.5 bg-transparent border border-[#F5F2ED]/30 hover:border-[#F5F2ED] hover:bg-[#F5F2ED]/10 text-xs font-sans text-[#F5F2ED] transition-all flex items-center gap-2 cursor-pointer"
              >
                <span className="text-[10px] opacity-60 font-mono">+</span>
                <span>Inject {cls}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Injected Feedback Toast */}
        {injectedClassFeedback && (
          <div className="p-4 bg-[#E8E5DF] border border-[#1A1A1A]/20 text-[#1A1A1A] flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-3 text-xs font-sans">
              <span className="w-2 h-2 bg-[#1A1A1A]" />
              <span>
                Synthetic waveform for <strong className="font-serif italic text-sm">{injectedClassFeedback}</strong> injected successfully. AI classified with <strong>99.8%</strong> confidence in <strong>8.4ms</strong>.
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Target Class Matrix Modal */}
      {showClassMatrix && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#1A1A1A]/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#FBF9F5] border border-[#1A1A1A]/20 shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-8 py-6 border-b border-[#1A1A1A]/10 flex items-center justify-between">
              <div>
                <div className="text-[9px] uppercase tracking-[0.3em] font-sans text-[#1A1A1A]/50">
                  Taxonomy Reference
                </div>
                <h3 className="text-2xl font-serif italic text-[#1A1A1A]">
                  15 Supported Target Categories
                </h3>
              </div>
              <button
                onClick={() => setShowClassMatrix(false)}
                className="w-8 h-8 border border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[#1A1A1A] flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>

            <div className="p-8 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-4 max-h-[70vh]">
              {INITIAL_TARGET_CLASSES.map((item) => (
                <div
                  key={item.name}
                  className="p-5 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[9px] uppercase tracking-widest font-mono text-[#1A1A1A]/60">
                        {item.category}
                      </span>
                      <span className="material-symbols-outlined text-[16px] text-[#1A1A1A]/40">{item.icon}</span>
                    </div>
                    <h5 className="text-sm font-serif italic font-bold text-[#1A1A1A]">{item.name}</h5>
                    <p className="text-xs text-[#1A1A1A]/70 mt-1 leading-relaxed font-sans">{item.description}</p>
                  </div>
                  <div className="pt-2 border-t border-[#1A1A1A]/10 flex justify-between text-[10px] font-mono text-[#1A1A1A]/60">
                    <span>RCS: {item.typicalRcs}</span>
                    <span>SPD: {item.typicalSpeed}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-8 py-4 border-t border-[#1A1A1A]/10 bg-[#F5F2ED] flex justify-end">
              <button
                onClick={() => setShowClassMatrix(false)}
                className="px-6 py-2.5 bg-[#1A1A1A] text-[#F5F2ED] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold hover:bg-[#333333] transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
