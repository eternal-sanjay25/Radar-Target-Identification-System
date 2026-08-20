import React, { useState } from 'react';

export const Footer: React.FC = () => {
  const [modalContent, setModalContent] = useState<{ title: string; content: string } | null>(null);

  const openInfo = (title: string, content: string) => {
    setModalContent({ title, content });
  };

  return (
    <footer className="bg-[#F5F2ED] border-t border-[#1A1A1A]/10 full-width py-10 mt-auto z-10 relative">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
        {/* Logo in Editorial Serif */}
        <div className="text-xl italic font-serif text-[#1A1A1A] flex items-center gap-2">
          <span className="material-symbols-outlined text-[#1A1A1A] text-[20px]">
            radar
          </span>
          Lumina Intelligence
        </div>

        {/* Links */}
        <div className="flex flex-wrap gap-8 justify-center">
          <button
            onClick={() => openInfo('Privacy Policy', 'Lumina Intelligence operates with sovereign air-gapped data retention. Radar sensor streams and classified target tracks are encrypted in transit and at rest adhering to FIPS 140-3 compliance.')}
            className="text-[10px] uppercase tracking-[0.2em] font-sans font-medium text-[#1A1A1A]/70 hover:text-[#1A1A1A] transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            onClick={() => openInfo('Terms of Service', 'Enterprise access granted for certified aerospace and defense operators. All AI classifications are produced via multi-static RF analysis.')}
            className="text-[10px] uppercase tracking-[0.2em] font-sans font-medium text-[#1A1A1A]/70 hover:text-[#1A1A1A] transition-colors cursor-pointer"
          >
            Terms of Service
          </button>
          <button
            onClick={() => openInfo('Security Protocols', 'Zero-trust architecture with hardware root-of-trust FPGA cryptography, real-time electronic anti-spoofing, and automated DRFM jamming filters.')}
            className="text-[10px] uppercase tracking-[0.2em] font-sans font-medium text-[#1A1A1A]/70 hover:text-[#1A1A1A] transition-colors cursor-pointer"
          >
            Security
          </button>
          <button
            onClick={() => openInfo('System Status', 'All Radar Subsystems Operational: GaN AESA Array Online (100%), TensorRT Classifier Cluster Uptime (99.999%), 1,240 Concurrent Tracks Active.')}
            className="text-[10px] uppercase tracking-[0.2em] font-sans font-medium text-[#1A1A1A]/70 hover:text-[#1A1A1A] transition-colors cursor-pointer flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 bg-[#2D5A43] inline-block" />
            Status: Operational
          </button>
        </div>

        {/* Copyright */}
        <div className="text-[10px] uppercase tracking-[0.15em] font-mono text-[#1A1A1A]/50">
          © 2024 Lumina Intelligence • All Rights Reserved
        </div>
      </div>

      {/* Info Dialog */}
      {modalContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#1A1A1A]/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#FBF9F5] border border-[#1A1A1A]/20 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]/10">
              <h4 className="text-xl font-serif italic text-[#1A1A1A]">{modalContent.title}</h4>
              <button
                onClick={() => setModalContent(null)}
                className="w-7 h-7 border border-[#1A1A1A]/20 text-[#1A1A1A] flex items-center justify-center hover:border-[#1A1A1A]"
              >
                <span className="material-symbols-outlined text-[14px]">close</span>
              </button>
            </div>
            <p className="text-xs text-[#1A1A1A]/80 leading-relaxed font-sans">
              {modalContent.content}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setModalContent(null)}
                className="px-5 py-2 bg-[#1A1A1A] text-[#F5F2ED] text-[10px] uppercase tracking-[0.2em] font-sans font-semibold hover:bg-[#333333]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
