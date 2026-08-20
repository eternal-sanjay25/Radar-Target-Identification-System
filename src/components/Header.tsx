import React, { useState } from 'react';
import { radarAudio } from '../utils/audio';
import { RadarTarget } from '../types/radar';

interface HeaderProps {
  activeTab: 'Radar' | 'Models' | 'Predictions' | 'Reports';
  onTabChange: (tab: 'Radar' | 'Models' | 'Predictions' | 'Reports') => void;
  onOpenSettings: () => void;
  alerts: RadarTarget[];
  onSelectAlertTarget: (target: RadarTarget) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onOpenSettings,
  alerts,
  onSelectAlertTarget,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [soundActive, setSoundActive] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const toggleSound = () => {
    const next = !soundActive;
    setSoundActive(next);
    radarAudio.setEnabled(next);
    if (next) radarAudio.playSweepPing();
  };

  const navItems: Array<'Radar' | 'Models' | 'Predictions' | 'Reports'> = [
    'Radar',
    'Models',
    'Predictions',
    'Reports',
  ];

  return (
    <header className="bg-[#F5F2ED] border-b border-[#1A1A1A]/10 sticky top-0 z-40 w-full transition-colors">
      <div className="flex justify-between items-center w-full px-6 lg:px-12 h-16 max-w-[1440px] mx-auto">
        {/* Brand Logo */}
        <div 
          onClick={() => onTabChange('Radar')}
          className="flex items-center gap-3.5 cursor-pointer select-none group"
        >
          <div className="w-8 h-8 rounded-none border border-[#1A1A1A] bg-[#1A1A1A] text-[#F5F2ED] flex items-center justify-center group-hover:bg-transparent group-hover:text-[#1A1A1A] transition-all">
            <span className="material-symbols-outlined text-[18px]">
              radar
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-[0.3em] font-sans font-bold text-[#1A1A1A]/60 -mb-1">
              Archive • Vol. 04
            </span>
            <span className="text-xl italic font-serif font-normal text-[#1A1A1A] tracking-tight">
              Lumina Intelligence
            </span>
          </div>
        </div>

        {/* Center Navigation Links in Editorial Style */}
        <nav className="hidden md:flex gap-10 items-center h-full">
          {navItems.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => onTabChange(tab)}
                className={`h-full flex items-center text-[11px] uppercase tracking-[0.2em] font-medium font-sans transition-all relative ${
                  isActive
                    ? 'text-[#1A1A1A] font-bold'
                    : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
                }`}
              >
                {tab}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#1A1A1A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 relative font-sans">
          {/* Audio Telemetry Toggle */}
          <button
            onClick={toggleSound}
            title={soundActive ? 'Audio telemetry enabled' : 'Muted'}
            className={`w-8 h-8 border flex items-center justify-center transition-colors ${
              soundActive
                ? 'border-[#1A1A1A]/20 bg-[#E8E5DF] text-[#1A1A1A]'
                : 'border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {soundActive ? 'volume_up' : 'volume_off'}
            </span>
          </button>

          {/* Notifications Center */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="w-8 h-8 border border-transparent hover:border-[#1A1A1A]/20 flex items-center justify-center text-[#1A1A1A] hover:bg-[#E8E5DF] transition-colors relative"
              title="System Alerts"
            >
              <span className="material-symbols-outlined text-[19px]">notifications</span>
              {alerts.length > 0 && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#8B261E] rounded-full" />
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FBF9F5] border border-[#1A1A1A]/15 shadow-xl p-5 z-50 animate-in fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]/10">
                  <div className="text-xs uppercase tracking-[0.2em] font-sans font-bold text-[#1A1A1A]">
                    Threat Dossier
                  </div>
                  <span className="text-[10px] uppercase font-mono tracking-widest px-2 py-0.5 border border-[#1A1A1A]/20 bg-[#E8E5DF] text-[#1A1A1A]">
                    {alerts.length} Active
                  </span>
                </div>
                <div className="divide-y divide-[#1A1A1A]/10 max-h-72 overflow-y-auto mt-2">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      onClick={() => {
                        onSelectAlertTarget(alert);
                        setShowNotifications(false);
                      }}
                      className="py-3 px-2 hover:bg-[#E8E5DF]/60 cursor-pointer transition-colors flex items-start gap-3"
                    >
                      <div className={`mt-1.5 w-1.5 h-1.5 flex-shrink-0 ${
                        alert.threatLevel === 'CRITICAL' ? 'bg-[#8B261E]' : 'bg-[#9E6712]'
                      }`} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-serif italic font-bold text-[#1A1A1A]">{alert.callsign}</span>
                          <span className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/50 font-mono">{alert.lastUpdated}</span>
                        </div>
                        <p className="text-xs text-[#1A1A1A]/80 font-sans mt-0.5">
                          {alert.class} • {(alert.confidence * 100).toFixed(1)}% AI Confidence
                        </p>
                        <div className="text-[10px] text-[#1A1A1A]/60 font-mono mt-1">
                          Alt: {alert.altitudeFt.toLocaleString()} ft | Spd: {alert.speedKnots} kts
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#1A1A1A]/10 text-center">
                  <button
                    onClick={() => {
                      onTabChange('Predictions');
                      setShowNotifications(false);
                    }}
                    className="text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A] border-b border-[#1A1A1A] pb-0.5 hover:opacity-60 transition-opacity"
                  >
                    View Ingested Stream →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="w-8 h-8 border border-transparent hover:border-[#1A1A1A]/20 flex items-center justify-center text-[#1A1A1A] hover:bg-[#E8E5DF] transition-colors"
            title="Radar Calibration & Settings"
          >
            <span className="material-symbols-outlined text-[19px]">tune</span>
          </button>

          {/* User Profile Avatar with hotlinked image from template */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-8 h-8 rounded-full bg-[#E2DFD8] overflow-hidden border border-[#1A1A1A]/30 hover:border-[#1A1A1A] transition-all focus:outline-hidden"
            >
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDlvnfdSwgNx6mLo1fGsgE1_ndJvheVTZmqJxWTcl1q3_9pKRAX5GI-2a1mvFuYBSsEgXbPqDanhQhMmTUiLBuP57hv2QFUrFirH4ca30wS0H-1oj59alyYZnqL-XCMFofaLXT5rIO0kb9ztLUx7YPd5tnD06n208FXIPrDZvx3LvREFO_pa-p4CdbfniljyfcfTdgfEEeeyx3bdaLDDT4apLtO51Z91I5uw4RH6akWZF4sFBcf5XW_"
                alt="AI Radar Engineer"
                className="w-full h-full object-cover grayscale contrast-125"
              />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-60 bg-[#FBF9F5] border border-[#1A1A1A]/15 shadow-xl p-4 z-50 animate-in fade-in">
                <div className="pb-2.5 border-b border-[#1A1A1A]/10">
                  <div className="text-[10px] uppercase tracking-[0.2em] font-sans font-bold text-[#1A1A1A]">Officer In Charge</div>
                  <div className="text-xs font-serif italic text-[#1A1A1A] mt-0.5">Systems Architecture</div>
                  <div className="text-[10px] text-[#1A1A1A]/60 font-mono truncate mt-0.5">premavincent2020@gmail.com</div>
                </div>
                <div className="py-2 text-[11px] font-sans space-y-1">
                  <button 
                    onClick={() => { onTabChange('Models'); setShowUserMenu(false); }}
                    className="w-full text-left px-2 py-1.5 hover:bg-[#E8E5DF] text-[#1A1A1A] flex items-center justify-between transition-colors"
                  >
                    <span>Model Registry</span>
                    <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 font-mono">01</span>
                  </button>
                  <button 
                    onClick={() => { onTabChange('Reports'); setShowUserMenu(false); }}
                    className="w-full text-left px-2 py-1.5 hover:bg-[#E8E5DF] text-[#1A1A1A] flex items-center justify-between transition-colors"
                  >
                    <span>Mission Dossiers</span>
                    <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 font-mono">02</span>
                  </button>
                  <button 
                    onClick={() => { onOpenSettings(); setShowUserMenu(false); }}
                    className="w-full text-left px-2 py-1.5 hover:bg-[#E8E5DF] text-[#1A1A1A] flex items-center justify-between transition-colors"
                  >
                    <span>RF Calibration</span>
                    <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 font-mono">03</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
