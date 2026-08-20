import React, { useState } from 'react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PipelineStep {
  id: string;
  stepNumber: string;
  title: string;
  category: string;
  icon: string;
  latency: string;
  description: string;
  technicalSpecs: string[];
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ isOpen, onClose }) => {
  const [selectedStepIndex, setSelectedStepIndex] = useState(0);

  if (!isOpen) return null;

  const pipelineSteps: PipelineStep[] = [
    {
      id: 'rf-front',
      stepNumber: '01',
      title: 'Active Phased Array RF Front-End',
      category: 'Signal Ingestion',
      icon: 'cell_tower',
      latency: '0.2 ms',
      description: 'GaN AESA (Active Electronically Scanned Array) transceiver tiles capture raw I/Q electromagnetic pulses across X and Ku bands with sub-nanosecond phase synchronization.',
      technicalSpecs: [
        'Dynamic range: >110 dB with adaptive low-noise amplification',
        'Multi-beam synthesis: Up to 16 concurrent steering beams',
        'Direct RF digital sampling at 8.0 GSPS (Giga-samples per second)'
      ]
    },
    {
      id: 'digital-beamforming',
      stepNumber: '02',
      title: 'FPGA Digital Beamforming & STAP',
      category: 'Hardware Pre-Processing',
      icon: 'memory',
      latency: '1.4 ms',
      description: 'UltraScale+ FPGA accelerators execute Space-Time Adaptive Processing (STAP) to suppress severe ground/sea clutter and cancel hostile electronic warfare jamming.',
      technicalSpecs: [
        'Real-time Doppler filter bank: 4,096 FFT bins per azimuth cell',
        'Clutter cancellation ratio: >55 dB attenuation on moving targets',
        'Constant False Alarm Rate (CFAR) cell-averaging matrix'
      ]
    },
    {
      id: 'micro-doppler',
      stepNumber: '03',
      title: 'Micro-Doppler Time-Frequency Analyzer',
      category: 'Signature Extraction',
      icon: 'graphic_eq',
      latency: '2.1 ms',
      description: 'Continuous Wavelet Transform (CWT) and Wigner-Ville Distribution isolate fine blade flashes, turbine spool resonances, and airframe vibrations.',
      technicalSpecs: [
        'Harmonic micro-motion resolution: 0.1 Hz frequency separation',
        'Rotary blade count & RPM estimation engine',
        'Polarimetric phase difference matrix extraction (HH, VV, HV, VH)'
      ]
    },
    {
      id: 'ai-classifier',
      stepNumber: '04',
      title: 'Lumina-ResDoppler Neural Ensemble',
      category: 'AI Inference Core',
      icon: 'psychology',
      latency: '4.7 ms',
      description: 'Dual-branch Vision Transformer (ViT) paired with temporal graph recurrent networks to classify 15 complex aerospace & maritime target categories simultaneously.',
      technicalSpecs: [
        'TensorRT-LLM optimized FP8 inference on NVIDIA H100/Thor',
        'Zero-shot out-of-distribution anomaly detector',
        'Real-time Bayesian confidence calibration matrix'
      ]
    },
    {
      id: 'kinematic-tracker',
      stepNumber: '05',
      title: 'Multi-Hypothesis Kinematic Tracker',
      category: 'Trajectory Fusion',
      icon: 'radar',
      latency: '1.8 ms',
      description: 'Interacting Multiple Model (IMM) Extended Kalman Filter fuses multi-static radar feeds, computing 6-DOF velocity vectors, G-load limits, and projected impact points.',
      technicalSpecs: [
        'Tracks up to 10,000 simultaneous targets without dropped frames',
        'Hypersonic non-ballistic trajectory curvature predictor',
        'Automated ADS-B / Mode 5 IFF cryptographic cross-reference'
      ]
    },
    {
      id: 'tactical-bus',
      stepNumber: '06',
      title: 'Tactical Command Defense Bus',
      category: 'Action & Telemetry Dispatch',
      icon: 'share_windows',
      latency: '1.8 ms',
      description: 'Low-latency gRPC and WebSocket streams broadcast target classifications, threat scores, and electronic countermeasure recommendations to battle management hubs.',
      technicalSpecs: [
        'End-to-End Latency: <12.0 ms (Sensor to Screen)',
        'STANAG 4607 / Link-16 / CoT interoperable data formatting',
        'Automated defensive countermeasure cueing logic'
      ]
    }
  ];

  const currentStep = pipelineSteps[selectedStepIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#1A1A1A]/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FBF9F5] border border-[#1A1A1A]/20 shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-8 py-6 border-b border-[#1A1A1A]/10 flex items-center justify-between">
          <div>
            <div className="text-[9px] uppercase tracking-[0.3em] font-sans text-[#1A1A1A]/50">
              Technical Blueprint / P. 08
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif italic text-[#1A1A1A]">
              System Pipeline Architecture
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 border border-[#1A1A1A]/20 hover:border-[#1A1A1A] text-[#1A1A1A] flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-8 overflow-y-auto space-y-8">
          {/* Latency Banner in Editorial Black/White */}
          <div className="bg-[#1A1A1A] p-6 text-[#F5F2ED] flex flex-col md:flex-row items-center justify-between gap-6 border border-[#1A1A1A]">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-[#F5F2ED]/60">
                End-to-End Execution Profile
              </span>
              <h3 className="text-2xl font-serif italic text-[#F5F2ED] mt-1">12.0 ms Sensor-to-Display</h3>
              <p className="text-xs text-[#F5F2ED]/70 font-sans max-w-lg mt-1 leading-relaxed">
                From physical electromagnetic pulse impingement on AESA array to classified target vector display.
              </p>
            </div>
            <div className="flex gap-6 items-center border-l border-[#F5F2ED]/20 pl-6">
              <div className="text-center font-mono">
                <div className="text-[9px] text-[#F5F2ED]/50 uppercase tracking-widest">THROUGHPUT</div>
                <div className="text-base font-bold text-[#F5F2ED] mt-0.5">1,420 fps</div>
              </div>
              <div className="text-center font-mono">
                <div className="text-[9px] text-[#F5F2ED]/50 uppercase tracking-widest">ACCURACY</div>
                <div className="text-base font-bold text-[#F5F2ED] mt-0.5">99.8%</div>
              </div>
            </div>
          </div>

          {/* Interactive Pipeline Stage Selector */}
          <div>
            <div className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50 mb-3">
              Sequential Signal Processing Stages
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5">
              {pipelineSteps.map((step, idx) => {
                const isSelected = idx === selectedStepIndex;
                return (
                  <button
                    key={step.id}
                    onClick={() => setSelectedStepIndex(idx)}
                    className={`p-3 border text-left transition-all relative flex flex-col justify-between h-28 cursor-pointer ${
                      isSelected
                        ? 'bg-[#1A1A1A] text-[#F5F2ED] border-[#1A1A1A]'
                        : 'bg-[#E8E5DF]/70 text-[#1A1A1A] border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`text-[9px] font-bold font-mono px-1 py-0.5 ${
                        isSelected ? 'bg-[#F5F2ED] text-[#1A1A1A]' : 'bg-[#1A1A1A]/10 text-[#1A1A1A]'
                      }`}>
                        {step.stepNumber}
                      </span>
                      <span className="material-symbols-outlined text-[16px] opacity-60">
                        {step.icon}
                      </span>
                    </div>
                    <div>
                      <div className="text-[10px] font-serif italic font-bold leading-tight line-clamp-2">
                        {step.title}
                      </div>
                      <div className="text-[9px] font-mono mt-1 opacity-70">
                        {step.latency}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Stage Detail Card */}
          <div className="bg-[#FAF8F5] p-6 border border-[#1A1A1A]/15 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-[#1A1A1A]/10">
              <div>
                <div className="text-[9px] font-mono uppercase tracking-widest text-[#1A1A1A]/50">
                  Stage {currentStep.stepNumber} • {currentStep.category}
                </div>
                <h3 className="text-xl font-serif italic text-[#1A1A1A]">
                  {currentStep.title}
                </h3>
              </div>
              <div className="text-[10px] font-mono text-[#1A1A1A] bg-[#E8E5DF] px-2.5 py-1 border border-[#1A1A1A]/10 font-bold">
                Latency: {currentStep.latency}
              </div>
            </div>

            <p className="text-xs text-[#1A1A1A]/85 leading-relaxed font-sans">
              {currentStep.description}
            </p>

            <div className="bg-[#E8E5DF]/60 p-4 border border-[#1A1A1A]/10 space-y-2">
              <div className="text-[9px] font-bold text-[#1A1A1A]/60 uppercase tracking-[0.2em] font-sans">
                Technical Specifications:
              </div>
              <ul className="space-y-1.5">
                {currentStep.technicalSpecs.map((spec, i) => (
                  <li key={i} className="text-xs text-[#1A1A1A]/85 flex items-start gap-2 font-sans">
                    <span className="w-1.5 h-1.5 bg-[#1A1A1A] mt-1.5" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-[#1A1A1A]/10 bg-[#F5F2ED] flex items-center justify-between">
          <span className="text-[10px] text-[#1A1A1A]/50 font-mono">
            Hardware target: FPGA + NVIDIA TensorRT Acceleration Hub
          </span>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#1A1A1A] text-[#F5F2ED] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold hover:bg-[#333333] transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
