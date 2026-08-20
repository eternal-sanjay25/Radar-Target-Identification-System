import React, { useState } from 'react';
import { NeuralModel } from '../types/radar';
import { NEURAL_MODELS_DATA } from '../data/mockData';
import { radarAudio } from '../utils/audio';

interface ModelsViewProps {
  onSelectModelForDeployment?: (model: NeuralModel) => void;
}

export const ModelsView: React.FC<ModelsViewProps> = ({ onSelectModelForDeployment }) => {
  const [models, setModels] = useState<NeuralModel[]>(NEURAL_MODELS_DATA);
  const [selectedModelId, setSelectedModelId] = useState<string>('model-lumina-v4');
  const [deploySuccess, setDeploySuccess] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const selectedModel = models.find((m) => m.id === selectedModelId) || models[0];

  const handleDeploy = (model: NeuralModel) => {
    radarAudio.playTargetLock();
    setModels((prev) =>
      prev.map((m) => ({
        ...m,
        status: m.id === model.id ? 'ACTIVE_DEPLOYED' : 'STANDBY'
      }))
    );
    setDeploySuccess(`Model ${model.name} (${model.version}) successfully deployed to active radar inference pipeline.`);
    if (onSelectModelForDeployment) onSelectModelForDeployment(model);

    setTimeout(() => {
      setDeploySuccess(null);
    }, 4000);
  };

  const handleExport = (format: string) => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert(`Model ${selectedModel.name} exported successfully in ${format} format with FP8 calibration tensor tables.`);
    }, 1200);
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-12 py-12 space-y-10 animate-in fade-in">
      {/* Header Banner in Editorial Style */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#1A1A1A]/10">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/60 mb-1">
            Section 02 / Weights & Topologies
          </div>
          <h2 className="text-4xl sm:text-5xl font-serif italic font-light text-[#1A1A1A] tracking-tight">
            Neural Classifier Zoo
          </h2>
          <div className="h-px w-16 bg-[#1A1A1A] my-3" />
          <p className="text-sm text-[#1A1A1A]/80 max-w-2xl font-sans leading-relaxed">
            Enterprise micro-Doppler classification, 3D point-cloud spatial reconstruction, and hypersonic glide trajectory prediction engines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#FBF9F5] px-4 py-2 border border-[#1A1A1A]/15 flex items-center gap-3">
            <div className="text-left font-mono">
              <div className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/40">Active Inference Engine</div>
              <div className="text-xs font-serif italic font-bold text-[#1A1A1A]">Lumina-ResDoppler-v4</div>
            </div>
            <span className="w-1.5 h-1.5 bg-[#2D5A43]" />
          </div>
        </div>
      </div>

      {deploySuccess && (
        <div className="p-4 bg-[#E8E5DF] border border-[#1A1A1A]/20 text-[#1A1A1A] flex items-center gap-3 animate-in fade-in">
          <span className="w-2 h-2 bg-[#1A1A1A]" />
          <span className="text-xs font-sans">{deploySuccess}</span>
        </div>
      )}

      {/* Model Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Model List Cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50">
            Model Registry & Checkpoint Benchmarks
          </div>

          <div className="space-y-3">
            {models.map((model) => {
              const isSelected = model.id === selectedModelId;
              const isDeployed = model.status === 'ACTIVE_DEPLOYED';

              return (
                <div
                  key={model.id}
                  onClick={() => setSelectedModelId(model.id)}
                  className={`p-6 border transition-all cursor-pointer relative flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                    isSelected
                      ? 'bg-[#FBF9F5] border-[#1A1A1A] shadow-xs ring-1 ring-[#1A1A1A]/10'
                      : 'bg-[#FAF8F5]/60 border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 hover:bg-[#FBF9F5]'
                  }`}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="text-xl font-serif italic text-[#1A1A1A]">
                        {model.name}
                      </h4>
                      <span className="text-[9px] font-mono tracking-widest px-2 py-0.5 border border-[#1A1A1A]/20 text-[#1A1A1A]/70">
                        v{model.version}
                      </span>
                      {isDeployed && (
                        <span className="text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 bg-[#1A1A1A] text-[#F5F2ED] flex items-center gap-1.5">
                          <span className="w-1 h-1 bg-[#2D5A43] rounded-full" />
                          Active Deployment
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#1A1A1A]/60 font-mono">
                      {model.architecture}
                    </div>
                    <p className="text-xs text-[#1A1A1A]/75 font-sans line-clamp-2 leading-relaxed">
                      {model.description}
                    </p>
                  </div>

                  {/* Benchmark Badges */}
                  <div className="flex items-center gap-4 bg-[#E8E5DF]/70 p-3 border border-[#1A1A1A]/10 flex-shrink-0">
                    <div className="text-center font-mono">
                      <div className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/40">ACCURACY</div>
                      <div className="text-xs font-bold text-[#1A1A1A]">{model.accuracy}%</div>
                    </div>
                    <div className="w-[1px] h-5 bg-[#1A1A1A]/15" />
                    <div className="text-center font-mono">
                      <div className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/40">LATENCY</div>
                      <div className="text-xs font-bold text-[#1A1A1A]">{model.inferenceLatencyMs}ms</div>
                    </div>
                    <div className="w-[1px] h-5 bg-[#1A1A1A]/15" />
                    <div className="text-center font-mono">
                      <div className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/40">PARAMS</div>
                      <div className="text-xs font-bold text-[#1A1A1A]">{model.parameterCount}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Model Deep Dive & Deployment Card */}
        <div className="space-y-4">
          <div className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/50">
            Inspector & Pipeline Runtime
          </div>

          <div className="bg-[#FBF9F5] border border-[#1A1A1A]/15 p-6 space-y-6">
            <div className="flex items-start justify-between border-b border-[#1A1A1A]/10 pb-4">
              <div>
                <span className="text-[9px] font-mono tracking-widest uppercase text-[#1A1A1A]/50">Topology Spec</span>
                <h3 className="text-2xl font-serif italic text-[#1A1A1A]">{selectedModel.name}</h3>
                <p className="text-xs text-[#1A1A1A]/60 font-mono mt-0.5">{selectedModel.architecture}</p>
              </div>
              <span className={`px-2 py-0.5 text-[9px] font-mono uppercase tracking-widest border ${
                selectedModel.status === 'ACTIVE_DEPLOYED' ? 'border-[#1A1A1A] bg-[#1A1A1A] text-[#F5F2ED]' : 'border-[#1A1A1A]/20 text-[#1A1A1A]'
              }`}>
                {selectedModel.status}
              </span>
            </div>

            {/* Performance Stats */}
            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="p-3 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
                <div className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50">F1-SCORE</div>
                <div className="text-sm font-bold text-[#1A1A1A] mt-0.5">{selectedModel.f1Score}</div>
              </div>
              <div className="p-3 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
                <div className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50">FALSE ALARM</div>
                <div className="text-sm font-bold text-[#1A1A1A] mt-0.5">{(selectedModel.falseAlarmRate * 100).toFixed(3)}%</div>
              </div>
              <div className="p-3 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
                <div className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50">VRAM FOOTPRINT</div>
                <div className="text-sm font-bold text-[#1A1A1A] mt-0.5">{selectedModel.memoryFootprintMb} MB</div>
              </div>
              <div className="p-3 bg-[#E8E5DF]/60 border border-[#1A1A1A]/10">
                <div className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50">CATEGORIES</div>
                <div className="text-sm font-bold text-[#1A1A1A] mt-0.5">{selectedModel.targetClassesCount} Classes</div>
              </div>
            </div>

            {/* Supported RF Spectra */}
            <div>
              <div className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A]/60 font-sans mb-2">Supported RF Spectra</div>
              <div className="flex flex-wrap gap-1.5">
                {selectedModel.supportedBands.map((band) => (
                  <span key={band} className="px-2 py-0.5 bg-[#E8E5DF] text-[#1A1A1A] text-[10px] font-mono border border-[#1A1A1A]/10">
                    {band}
                  </span>
                ))}
              </div>
            </div>

            {/* Deploy & Export Actions */}
            <div className="space-y-2 pt-4 border-t border-[#1A1A1A]/10">
              <button
                onClick={() => handleDeploy(selectedModel)}
                disabled={selectedModel.status === 'ACTIVE_DEPLOYED'}
                className={`w-full py-3.5 text-[10px] uppercase tracking-[0.2em] font-sans font-semibold transition-all flex items-center justify-center gap-2 ${
                  selectedModel.status === 'ACTIVE_DEPLOYED'
                    ? 'bg-[#E8E5DF] text-[#1A1A1A]/60 border border-[#1A1A1A]/20 cursor-default'
                    : 'bg-[#1A1A1A] hover:bg-[#333333] text-[#F5F2ED] border border-[#1A1A1A] cursor-pointer'
                }`}
              >
                <span>{selectedModel.status === 'ACTIVE_DEPLOYED' ? 'Currently Running in Production' : 'Deploy to Active Inference'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => handleExport('ONNX FP8')}
                  disabled={isExporting}
                  className="py-2.5 px-3 bg-transparent hover:bg-[#E8E5DF] border border-[#1A1A1A]/20 text-[#1A1A1A] font-sans text-[10px] uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">download</span>
                  Export ONNX
                </button>
                <button
                  onClick={() => handleExport('TensorRT Plan')}
                  disabled={isExporting}
                  className="py-2.5 px-3 bg-transparent hover:bg-[#E8E5DF] border border-[#1A1A1A]/20 text-[#1A1A1A] font-sans text-[10px] uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">tune</span>
                  TensorRT Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
