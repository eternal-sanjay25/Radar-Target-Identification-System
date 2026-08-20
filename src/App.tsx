/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RadarView } from './components/RadarView';
import { ModelsView } from './components/ModelsView';
import { PredictionsView } from './components/PredictionsView';
import { ReportsView } from './components/ReportsView';
import { ArchitectureModal } from './components/ArchitectureModal';
import { SystemInitModal } from './components/SystemInitModal';
import { TargetDetailModal } from './components/TargetDetailModal';
import { SettingsModal } from './components/SettingsModal';
import { INITIAL_RADAR_TARGETS, INITIAL_RADAR_CONFIG } from './data/mockData';
import { RadarTarget, RadarConfig, TargetClassType, NeuralModel } from './types/radar';
import { radarAudio } from './utils/audio';

export default function App() {
  const [activeTab, setActiveTab] = useState<'Radar' | 'Models' | 'Predictions' | 'Reports'>('Radar');
  const [targets, setTargets] = useState<RadarTarget[]>(INITIAL_RADAR_TARGETS);
  const [selectedTarget, setSelectedTarget] = useState<RadarTarget | null>(null);
  const [isInitModalOpen, setIsInitModalOpen] = useState(false);
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [radarConfig, setRadarConfig] = useState<RadarConfig>(INITIAL_RADAR_CONFIG);

  // Derive high-priority alerts
  const alerts = targets.filter((t) => t.threatLevel === 'CRITICAL' || t.threatLevel === 'HIGH');

  // Real-time subtle target kinematic simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setTargets((prevTargets) =>
        prevTargets.map((target) => {
          // Dynamic heading drift and position advance based on speed
          const speedFactor = (target.speedKnots / 3600) * 0.005;
          const headRad = (target.headingDeg * Math.PI) / 180;
          const deltaLat = Math.cos(headRad) * speedFactor;
          const deltaLng = Math.sin(headRad) * speedFactor;

          const newLat = target.lat + deltaLat;
          const newLng = target.lng + deltaLng;
          const newDist = Math.max(10, target.distanceKm + (Math.random() - 0.5) * 0.8);
          const newDoppler = Number((target.dopplerShiftKhz + (Math.random() - 0.5) * 0.2).toFixed(2));

          return {
            ...target,
            lat: Number(newLat.toFixed(4)),
            lng: Number(newLng.toFixed(4)),
            distanceKm: Number(newDist.toFixed(1)),
            dopplerShiftKhz: newDoppler,
            lastUpdated: 'Just now',
          };
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Periodic subtle radar ping if sound enabled
  useEffect(() => {
    if (!radarConfig.soundEnabled) return;
    const pingTimer = setInterval(() => {
      if (activeTab === 'Radar') {
        radarAudio.playSweepPing(950);
      }
    }, 12000);
    return () => clearInterval(pingTimer);
  }, [activeTab, radarConfig.soundEnabled]);

  const handleInjectSyntheticSignal = (className: TargetClassType) => {
    const newId = `TRK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTarget: RadarTarget = {
      id: newId,
      callsign: `SYNTH-${className.substring(0, 5).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
      class: className,
      confidence: 0.998,
      threatLevel: className.includes('Hypersonic') || className.includes('Swarm') ? 'CRITICAL' : 'HIGH',
      iff: 'UNKNOWN',
      lat: Number((20 + Math.random() * 30).toFixed(4)),
      lng: Number((-130 + Math.random() * 60).toFixed(4)),
      altitudeFt: className.includes('Hypersonic') ? 85000 : className.includes('Swarm') ? 600 : 32000,
      speedKnots: className.includes('Hypersonic') ? 4800 : className.includes('Swarm') ? 40 : 620,
      headingDeg: Math.floor(Math.random() * 360),
      rcsDbsm: className.includes('Stealth') ? -28.0 : className.includes('Swarm') ? -35.0 : 12.0,
      dopplerShiftKhz: Number((5 + Math.random() * 45).toFixed(1)),
      distanceKm: Number((40 + Math.random() * 200).toFixed(1)),
      azimuthDeg: Number((Math.random() * 360).toFixed(1)),
      elevationDeg: Number((2 + Math.random() * 15).toFixed(1)),
      microDopplerSignature: `Synthesized ${className} RF Doppler Modulation (1.4 GHz BW)`,
      lastUpdated: 'Just now',
      trajectory: [],
      detectedSignalStrengthDbm: -65.4,
    };

    setTargets((prev) => [newTarget, ...prev]);
    setSelectedTarget(newTarget);
  };

  const handleSelectModelForDeployment = (model: NeuralModel) => {
    setRadarConfig((prev) => ({
      ...prev,
      activeModelId: model.id,
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2ED] text-[#1A1A1A] antialiased selection:bg-[#1A1A1A] selection:text-[#F5F2ED] font-sans">
      {/* Top Navigation Bar */}
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        alerts={alerts}
        onSelectAlertTarget={(target) => setSelectedTarget(target)}
      />

      {/* Main Screen Content */}
      <div className="flex-grow flex flex-col">
        {activeTab === 'Radar' && (
          <RadarView
            targets={targets}
            onInitializeSystem={() => setIsInitModalOpen(true)}
            onViewArchitecture={() => setIsArchModalOpen(true)}
            onSelectTarget={(target) => setSelectedTarget(target)}
            onInjectSyntheticSignal={handleInjectSyntheticSignal}
          />
        )}

        {activeTab === 'Models' && (
          <ModelsView onSelectModelForDeployment={handleSelectModelForDeployment} />
        )}

        {activeTab === 'Predictions' && (
          <PredictionsView
            targets={targets}
            onSelectTarget={(target) => setSelectedTarget(target)}
          />
        )}

        {activeTab === 'Reports' && <ReportsView />}
      </div>

      {/* Footer */}
      <Footer />

      {/* Modals & Dialogs */}
      <ArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
      />

      <SystemInitModal
        isOpen={isInitModalOpen}
        onClose={() => setIsInitModalOpen(false)}
        onInitialized={() => {
          radarAudio.playTargetLock();
        }}
      />

      <TargetDetailModal
        target={selectedTarget}
        onClose={() => setSelectedTarget(null)}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        config={radarConfig}
        onUpdateConfig={(newConfig) => setRadarConfig(newConfig)}
      />
    </div>
  );
}
