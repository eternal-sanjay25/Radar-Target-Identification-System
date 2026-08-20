import React from 'react';
import { RadarConfig } from '../types/radar';
import { radarAudio } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: RadarConfig;
  onUpdateConfig: (newConfig: RadarConfig) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
}) => {
  if (!isOpen) return null;

  const handleBandChange = (band: RadarConfig['radarBand']) => {
    onUpdateConfig({ ...config, radarBand: band });
    radarAudio.playSweepPing(920);
  };

  const handleToggleSound = () => {
    const next = !config.soundEnabled;
    onUpdateConfig({ ...config, soundEnabled: next });
    radarAudio.setEnabled(next);
    if (next) radarAudio.playSweepPing();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#1A1A1A]/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FBF9F5] border border-[#1A1A1A]/20 shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-8 py-6 border-b border-[#1A1A1A]/10 flex items-center justify-between">
          <div>
            <div className="text-[9px] uppercase tracking-[0.3em] font-sans text-[#1A1A1A]/50">
              System Configuration / Parameters
            </div>
            <h3 className="text-2xl font-serif italic text-[#1A1A1A]">
              Sensor & DSP Tuning
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 border border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[#1A1A1A] flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-8 overflow-y-auto space-y-6">
          {/* Radar Band Selector */}
          <div>
            <label className="block text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50 mb-3">
              Operating Electromagnetic Band
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { band: 'X-Band (8-12 GHz)', desc: 'High-res target identification & fire control' },
                { band: 'Ku-Band (12-18 GHz)', desc: 'Micro-Doppler rotary blade resolution' },
                { band: 'S-Band (2-4 GHz)', desc: 'Long-range air surveillance & weather' },
                { band: 'L-Band (1-2 GHz)', desc: 'Anti-stealth long-range early warning' }
              ].map((item) => {
                const isSelected = config.radarBand === item.band;
                return (
                  <button
                    key={item.band}
                    type="button"
                    onClick={() => handleBandChange(item.band as RadarConfig['radarBand'])}
                    className={`p-3.5 border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1A1A1A] text-[#F5F2ED] border-[#1A1A1A]'
                        : 'bg-[#E8E5DF]/70 text-[#1A1A1A] border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30'
                    }`}
                  >
                    <div className="text-xs font-serif italic font-bold">{item.band}</div>
                    <div className={`text-[10px] font-sans mt-0.5 ${isSelected ? 'text-[#F5F2ED]/70' : 'text-[#1A1A1A]/60'}`}>{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sweep Speed Slider */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50">
                Antenna Scan Rate
              </label>
              <span className="text-xs font-mono font-bold text-[#1A1A1A]">
                {config.sweepSpeedRpm} RPM
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="45"
              step="1"
              value={config.sweepSpeedRpm}
              onChange={(e) => onUpdateConfig({ ...config, sweepSpeedRpm: parseInt(e.target.value) })}
              className="w-full h-1 bg-[#E8E5DF] rounded-none appearance-none cursor-pointer accent-[#1A1A1A]"
            />
            <div className="flex justify-between text-[9px] text-[#1A1A1A]/50 font-mono mt-1">
              <span>5 RPM (Surveillance)</span>
              <span>25 RPM (Standard)</span>
              <span>45 RPM (Rapid Track)</span>
            </div>
          </div>

          {/* Range Scale */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50">
                Instrumented Radar Range
              </label>
              <span className="text-xs font-mono font-bold text-[#1A1A1A]">
                {config.rangeScaleKm} km
              </span>
            </div>
            <input
              type="range"
              min="100"
              max="1500"
              step="50"
              value={config.rangeScaleKm}
              onChange={(e) => onUpdateConfig({ ...config, rangeScaleKm: parseInt(e.target.value) })}
              className="w-full h-1 bg-[#E8E5DF] rounded-none appearance-none cursor-pointer accent-[#1A1A1A]"
            />
          </div>

          {/* Toggle Switches */}
          <div className="space-y-3 pt-2 border-t border-[#1A1A1A]/10">
            <div className="flex items-center justify-between p-3.5 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
              <div>
                <div className="text-xs font-bold text-[#1A1A1A] font-sans">FPGA Clutter Suppression (STAP)</div>
                <div className="text-[10px] text-[#1A1A1A]/60">Cancels sea surface and ground backscatter reflections</div>
              </div>
              <input
                type="checkbox"
                checked={config.clutterSuppression}
                onChange={(e) => onUpdateConfig({ ...config, clutterSuppression: e.target.checked })}
                className="w-4 h-4 accent-[#1A1A1A]"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
              <div>
                <div className="text-xs font-bold text-[#1A1A1A] font-sans">Micro-Doppler Signature Extraction</div>
                <div className="text-[10px] text-[#1A1A1A]/60">Extracts rotor blade flashes and jet turbine spooling</div>
              </div>
              <input
                type="checkbox"
                checked={config.microDopplerEnabled}
                onChange={(e) => onUpdateConfig({ ...config, microDopplerEnabled: e.target.checked })}
                className="w-4 h-4 accent-[#1A1A1A]"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
              <div>
                <div className="text-xs font-bold text-[#1A1A1A] font-sans">Synthetic Jamming Cancellation</div>
                <div className="text-[10px] text-[#1A1A1A]/60">Suppresses DRFM deceptive ghost repeats</div>
              </div>
              <input
                type="checkbox"
                checked={config.jammingFilter}
                onChange={(e) => onUpdateConfig({ ...config, jammingFilter: e.target.checked })}
                className="w-4 h-4 accent-[#1A1A1A]"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
              <div>
                <div className="text-xs font-bold text-[#1A1A1A] font-sans">Audio Telemetry Pings</div>
                <div className="text-[10px] text-[#1A1A1A]/60">Synthesizes acoustic feedback for sweep and locks</div>
              </div>
              <button
                type="button"
                onClick={handleToggleSound}
                className={`px-3 py-1 text-[10px] uppercase tracking-wider font-mono font-bold transition-colors cursor-pointer ${
                  config.soundEnabled ? 'bg-[#1A1A1A] text-[#F5F2ED]' : 'bg-[#1A1A1A]/15 text-[#1A1A1A]'
                }`}
              >
                {config.soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-[#1A1A1A]/10 bg-[#F5F2ED] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#1A1A1A] text-[#F5F2ED] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold hover:bg-[#333333] transition-colors cursor-pointer"
          >
            Apply & Save
          </button>
        </div>
      </div>
    </div>
  );
};
