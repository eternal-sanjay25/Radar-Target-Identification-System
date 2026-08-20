import React, { useEffect, useRef, useState, useMemo } from 'react';
import { RadarTarget } from '../types/radar';
import { radarAudio } from '../utils/audio';

interface GlobeRadarVisualizerProps {
  targets: RadarTarget[];
  selectedTargetId: string | null;
  onSelectTarget: (target: RadarTarget | null) => void;
  sweepSpeed?: number;
  autoRotate?: boolean;
}

export const GlobeRadarVisualizer: React.FC<GlobeRadarVisualizerProps> = ({
  targets,
  selectedTargetId,
  onSelectTarget,
  sweepSpeed = 1.0,
  autoRotate = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewMode, setViewMode] = useState<'3D_GLOBE' | '2D_TACTICAL'>('3D_GLOBE');
  const [rotationY, setRotationY] = useState(0);
  const [rotationX, setRotationX] = useState(0.2);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredTarget, setHoveredTarget] = useState<RadarTarget | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [showRings, setShowRings] = useState(true);
  const [showSatellites, setShowSatellites] = useState(true);

  // Generate sphere dot grid for world continents
  const spherePoints = useMemo(() => {
    const points: { lat: number; lng: number; isLand?: boolean }[] = [];
    for (let lat = -80; lat <= 80; lat += 10) {
      const radiusAtLat = Math.cos((lat * Math.PI) / 180);
      const step = Math.max(8, Math.round(12 / (radiusAtLat + 0.1)));
      for (let lng = -180; lng < 180; lng += step) {
        const isAmericas = lng >= -140 && lng <= -40 && lat >= -55 && lat <= 70;
        const isEurasia = lng >= -10 && lng <= 150 && lat >= 5 && lat <= 75;
        const isAfrica = lng >= -20 && lng <= 50 && lat >= -35 && lat <= 35;
        const isAustralia = lng >= 110 && lng <= 155 && lat >= -45 && lat <= -10;
        const isLand = isAmericas || isEurasia || isAfrica || isAustralia;

        points.push({ lat, lng, isLand });
      }
    }
    return points;
  }, []);

  // Animation frame loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let sweepAngle = 0;
    let localRotY = rotationY;
    let localRotX = rotationX;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = Math.min(width, height) * 0.42 * zoomLevel;

      ctx.clearRect(0, 0, width, height);

      // Advance sweep angle
      sweepAngle = (sweepAngle + 0.025 * sweepSpeed) % (Math.PI * 2);

      // Auto-rotation in 3D mode
      if (autoRotate && !isDragging) {
        localRotY += 0.0035;
      }

      if (viewMode === '3D_GLOBE') {
        // --- 3D GLOBE RENDERING (Editorial Aesthetic) ---

        // 1. Globe Ambient Background Glow in warm paper tones
        const bgGlow = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.2, centerX, centerY, baseRadius * 1.25);
        bgGlow.addColorStop(0, 'rgba(232, 229, 223, 0.8)');
        bgGlow.addColorStop(0.7, 'rgba(226, 223, 216, 0.4)');
        bgGlow.addColorStop(1, 'rgba(245, 242, 237, 0)');
        ctx.fillStyle = bgGlow;
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius * 1.25, 0, Math.PI * 2);
        ctx.fill();

        // 2. Base Globe Sphere Fill
        const sphereGrad = ctx.createRadialGradient(
          centerX - baseRadius * 0.3,
          centerY - baseRadius * 0.3,
          baseRadius * 0.1,
          centerX,
          centerY,
          baseRadius
        );
        sphereGrad.addColorStop(0, '#FAF8F5');
        sphereGrad.addColorStop(0.7, '#EFECE6');
        sphereGrad.addColorStop(1, '#E2DFD8');

        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
        ctx.fillStyle = sphereGrad;
        ctx.fill();
        ctx.lineWidth = 1.0;
        ctx.strokeStyle = 'rgba(26, 26, 26, 0.25)';
        ctx.stroke();

        // 3. Latitude & Longitude Wireframe Rings
        if (showRings) {
          ctx.lineWidth = 0.65;
          ctx.strokeStyle = 'rgba(26, 26, 26, 0.12)';

          [-45, -20, 0, 20, 45, 70].forEach((latDeg) => {
            const latRad = (latDeg * Math.PI) / 180;
            const ringRadius = baseRadius * Math.cos(latRad);
            const ringY = centerY - baseRadius * Math.sin(latRad) * Math.cos(localRotX);
            const heightFactor = Math.abs(Math.sin(localRotX));

            ctx.beginPath();
            ctx.ellipse(centerX, ringY, ringRadius, ringRadius * Math.max(0.15, heightFactor), 0, 0, Math.PI * 2);
            ctx.stroke();
          });
        }

        // 4. Dot Grid (Continents)
        spherePoints.forEach((pt) => {
          const latRad = (pt.lat * Math.PI) / 180;
          const lngRad = (pt.lng * Math.PI) / 180 + localRotY;

          const x3d = Math.cos(latRad) * Math.sin(lngRad);
          const y3d = Math.sin(latRad);
          const z3d = Math.cos(latRad) * Math.cos(lngRad);

          const yRot = y3d * Math.cos(localRotX) - z3d * Math.sin(localRotX);
          const zRot = y3d * Math.sin(localRotX) + z3d * Math.cos(localRotX);

          if (zRot > -0.15) {
            const screenX = centerX + x3d * baseRadius;
            const screenY = centerY - yRot * baseRadius;
            const alpha = Math.max(0.1, (zRot + 0.2) / 1.2);

            ctx.beginPath();
            ctx.arc(screenX, screenY, pt.isLand ? 1.75 : 0.85, 0, Math.PI * 2);
            ctx.fillStyle = pt.isLand
              ? `rgba(26, 26, 26, ${alpha * 0.75})`
              : `rgba(142, 139, 130, ${alpha * 0.35})`;
            ctx.fill();
          }
        });

        // 5. Radar Sweep Beam Arc
        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
        ctx.clip();

        const sweepGrad = ctx.createConicGradient(sweepAngle, centerX, centerY);
        sweepGrad.addColorStop(0, 'rgba(26, 26, 26, 0.25)');
        sweepGrad.addColorStop(0.12, 'rgba(26, 26, 26, 0.08)');
        sweepGrad.addColorStop(0.25, 'rgba(26, 26, 26, 0)');
        sweepGrad.addColorStop(1, 'rgba(26, 26, 26, 0)');

        ctx.fillStyle = sweepGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
        ctx.fill();

        // Sweep leading edge line
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(
          centerX + Math.cos(sweepAngle) * baseRadius,
          centerY + Math.sin(sweepAngle) * baseRadius
        );
        ctx.strokeStyle = 'rgba(26, 26, 26, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        // 6. Orbital Satellite Rings
        if (showSatellites) {
          ctx.save();
          ctx.strokeStyle = 'rgba(26, 26, 26, 0.2)';
          ctx.lineWidth = 0.85;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, baseRadius * 1.28, baseRadius * 0.45, Math.PI / 4, 0, Math.PI * 2);
          ctx.stroke();

          const satTime = (Date.now() * 0.001) % (Math.PI * 2);
          const orbitA = baseRadius * 1.28;
          const orbitB = baseRadius * 0.45;
          const satAngle = satTime;
          const unrotX = Math.cos(satAngle) * orbitA;
          const unrotY = Math.sin(satAngle) * orbitB;
          const rotAngle = Math.PI / 4;
          const satX = centerX + (unrotX * Math.cos(rotAngle) - unrotY * Math.sin(rotAngle));
          const satY = centerY + (unrotX * Math.sin(rotAngle) + unrotY * Math.cos(rotAngle));

          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(satX, satY, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = '#1A1A1A';
          ctx.fill();
          ctx.strokeStyle = '#F5F2ED';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.font = '9px "JetBrains Mono", monospace';
          ctx.fillStyle = '#1A1A1A';
          ctx.fillText('LEO-ORBIT-22', satX + 7, satY - 4);
          ctx.restore();
        }

        // 7. Radar Targets on Globe
        targets.forEach((target) => {
          const latRad = (target.lat * Math.PI) / 180;
          const lngRad = (target.lng * Math.PI) / 180 + localRotY;

          const x3d = Math.cos(latRad) * Math.sin(lngRad);
          const y3d = Math.sin(latRad);
          const z3d = Math.cos(latRad) * Math.cos(lngRad);

          const yRot = y3d * Math.cos(localRotX) - z3d * Math.sin(localRotX);
          const zRot = y3d * Math.sin(localRotX) + z3d * Math.cos(localRotX);

          if (zRot > -0.1) {
            const screenX = centerX + x3d * baseRadius;
            const screenY = centerY - yRot * baseRadius;
            const isSelected = target.id === selectedTargetId;

            let color = '#2D5A43'; // Forest sage neutral
            if (target.threatLevel === 'CRITICAL') color = '#8B261E'; // Ochre crimson
            else if (target.threatLevel === 'HIGH') color = '#9E6712'; // Warm Ochre
            else if (target.threatLevel === 'MEDIUM') color = '#434655'; // Charcoal

            // Subtle pulsing halo
            const pulse = (Math.sin(Date.now() * 0.006 + target.lat) + 1) * 0.5;
            ctx.beginPath();
            ctx.arc(screenX, screenY, 5 + pulse * 5, 0, Math.PI * 2);
            ctx.fillStyle = `${color}${Math.floor((0.35 - pulse * 0.25) * 255).toString(16).padStart(2, '0')}`;
            ctx.fill();

            // Target Core Point
            ctx.beginPath();
            ctx.arc(screenX, screenY, isSelected ? 5 : 3.5, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#FAF8F5';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Heading Vector Indicator
            const headRad = (target.headingDeg * Math.PI) / 180;
            const vectorLen = 12;
            ctx.beginPath();
            ctx.moveTo(screenX, screenY);
            ctx.lineTo(screenX + Math.sin(headRad) * vectorLen, screenY - Math.cos(headRad) * vectorLen);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.25;
            ctx.stroke();

            // Target Label
            ctx.font = 'bold 10px "Inter", sans-serif';
            ctx.fillStyle = '#1A1A1A';
            ctx.fillText(target.callsign, screenX + 8, screenY - 2);

            ctx.font = '8px "JetBrains Mono", monospace';
            ctx.fillStyle = '#55524B';
            ctx.fillText(`${(target.confidence * 100).toFixed(1)}% | ${target.class}`, screenX + 8, screenY + 9);

            // Editorial Selection Box
            if (isSelected) {
              ctx.strokeStyle = '#1A1A1A';
              ctx.lineWidth = 1.5;
              ctx.setLineDash([2, 2]);
              ctx.strokeRect(screenX - 10, screenY - 10, 20, 20);
              ctx.setLineDash([]);
            }
          }
        });

      } else {
        // --- 2D TACTICAL POLAR RADAR RENDERING ---

        // 1. Tactical Polar Background
        const polGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, baseRadius);
        polGrad.addColorStop(0, '#FAF8F5');
        polGrad.addColorStop(0.8, '#EFECE6');
        polGrad.addColorStop(1, '#E2DFD8');
        ctx.fillStyle = polGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#1A1A1A';
        ctx.stroke();

        // 2. Concentric Range Rings
        const ringSteps = [0.25, 0.5, 0.75, 1.0];
        const ringDistLabels = ['125 km', '250 km', '375 km', '500 km'];
        ringSteps.forEach((step, idx) => {
          const r = baseRadius * step;
          ctx.beginPath();
          ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(26, 26, 26, 0.15)';
          ctx.lineWidth = 0.85;
          ctx.stroke();

          ctx.font = '9px "JetBrains Mono", monospace';
          ctx.fillStyle = '#6E6B62';
          ctx.fillText(ringDistLabels[idx], centerX + 6, centerY - r + 11);
        });

        // 3. Crosshairs & Radial Azimuth Spokes
        for (let angleDeg = 0; angleDeg < 360; angleDeg += 30) {
          const rad = (angleDeg * Math.PI) / 180;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(centerX + Math.cos(rad) * baseRadius, centerY + Math.sin(rad) * baseRadius);
          ctx.strokeStyle = 'rgba(26, 26, 26, 0.1)';
          ctx.lineWidth = 0.75;
          ctx.stroke();

          const labelX = centerX + Math.cos(rad) * (baseRadius + 14);
          const labelY = centerY + Math.sin(rad) * (baseRadius + 14);
          ctx.font = '9px "JetBrains Mono", monospace';
          ctx.fillStyle = '#55524B';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${angleDeg}°`, labelX, labelY);
        }
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        // 4. Rotating Sweep Beam
        const sweepGrad2D = ctx.createConicGradient(sweepAngle, centerX, centerY);
        sweepGrad2D.addColorStop(0, 'rgba(26, 26, 26, 0.35)');
        sweepGrad2D.addColorStop(0.18, 'rgba(26, 26, 26, 0.1)');
        sweepGrad2D.addColorStop(0.35, 'rgba(26, 26, 26, 0)');
        sweepGrad2D.addColorStop(1, 'rgba(26, 26, 26, 0)');

        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = sweepGrad2D;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(
          centerX + Math.cos(sweepAngle) * baseRadius,
          centerY + Math.sin(sweepAngle) * baseRadius
        );
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 1.75;
        ctx.stroke();
        ctx.restore();

        // 5. Radar Targets in Polar Projection
        targets.forEach((target) => {
          const azRad = (target.azimuthDeg * Math.PI) / 180 - Math.PI / 2;
          const distFraction = Math.min(1.0, target.distanceKm / 500);
          const screenX = centerX + Math.cos(azRad) * (baseRadius * distFraction);
          const screenY = centerY + Math.sin(azRad) * (baseRadius * distFraction);
          const isSelected = target.id === selectedTargetId;

          let color = '#2D5A43';
          if (target.threatLevel === 'CRITICAL') color = '#8B261E';
          else if (target.threatLevel === 'HIGH') color = '#9E6712';
          else if (target.threatLevel === 'MEDIUM') color = '#434655';

          ctx.beginPath();
          ctx.arc(screenX, screenY, isSelected ? 5.5 : 4, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = '#FAF8F5';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          const headRad = (target.headingDeg * Math.PI) / 180 - Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(screenX, screenY);
          ctx.lineTo(screenX + Math.cos(headRad) * 14, screenY + Math.sin(headRad) * 14);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.font = 'bold 10px "Inter", sans-serif';
          ctx.fillStyle = '#1A1A1A';
          ctx.fillText(target.callsign, screenX + 8, screenY - 3);
          ctx.font = '8px "JetBrains Mono", monospace';
          ctx.fillStyle = '#55524B';
          ctx.fillText(`${target.distanceKm.toFixed(0)}km | ${target.speedKnots}kts`, screenX + 8, screenY + 8);
        });
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [spherePoints, targets, selectedTargetId, hoveredTarget, viewMode, rotationX, rotationY, zoomLevel, showRings, showSatellites, autoRotate, isDragging, sweepSpeed]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging && viewMode === '3D_GLOBE') {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      setRotationY((prev) => prev + deltaX * 0.008);
      setRotationX((prev) => Math.max(-1.2, Math.min(1.2, prev + deltaY * 0.008)));
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const baseRadius = Math.min(canvas.width, canvas.height) * 0.42 * zoomLevel;

    let clickedTarget: RadarTarget | null = null;

    targets.forEach((target) => {
      let screenX = 0;
      let screenY = 0;

      if (viewMode === '3D_GLOBE') {
        const latRad = (target.lat * Math.PI) / 180;
        const lngRad = (target.lng * Math.PI) / 180 + rotationY;
        const x3d = Math.cos(latRad) * Math.sin(lngRad);
        const y3d = Math.sin(latRad);
        const z3d = Math.cos(latRad) * Math.cos(lngRad);
        const yRot = y3d * Math.cos(rotationX) - z3d * Math.sin(rotationX);
        screenX = centerX + x3d * baseRadius;
        screenY = centerY - yRot * baseRadius;
      } else {
        const azRad = (target.azimuthDeg * Math.PI) / 180 - Math.PI / 2;
        const distFraction = Math.min(1.0, target.distanceKm / 500);
        screenX = centerX + Math.cos(azRad) * (baseRadius * distFraction);
        screenY = centerY + Math.sin(azRad) * (baseRadius * distFraction);
      }

      const dist = Math.hypot(clickX - screenX, clickY - screenY);
      if (dist < 20) {
        clickedTarget = target;
      }
    });

    if (clickedTarget) {
      radarAudio.playTargetLock();
      onSelectTarget(clickedTarget);
    }
  };

  return (
    <div className="relative w-full h-[480px] lg:h-[540px] flex items-center justify-center select-none group">
      {/* Outer Dashboard Frame with Editorial Aesthetic */}
      <div className="w-full h-full max-w-[520px] aspect-square rounded-full border border-[#1A1A1A]/15 bg-[#E8E5DF]/40 relative overflow-hidden flex items-center justify-center shadow-xs">
        
        {/* Animated Dashed Outer Perimeter Ring */}
        <div
          className="absolute inset-2 rounded-full border border-dashed border-[#1A1A1A]/15 animate-spin pointer-events-none"
          style={{ animationDuration: '32s' }}
        />
        <div
          className="absolute inset-7 rounded-full border border-[#1A1A1A]/10 pointer-events-none"
        />

        {/* Tactical Canvas */}
        <canvas
          ref={canvasRef}
          width={520}
          height={520}
          className="w-full h-full cursor-grab active:cursor-grabbing relative z-10"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={handleCanvasClick}
        />

        {/* View Mode & Overlay Floating Controls */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 bg-[#FBF9F5]/90 border border-[#1A1A1A]/15 px-3 py-2 shadow-xs">
          <div className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A]/60 font-sans">Perspective</div>
          <div className="flex items-center gap-1 bg-[#E8E5DF] p-0.5">
            <button
              onClick={() => setViewMode('3D_GLOBE')}
              className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold transition-all ${
                viewMode === '3D_GLOBE'
                  ? 'bg-[#1A1A1A] text-[#F5F2ED]'
                  : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
              }`}
            >
              3D Globe
            </button>
            <button
              onClick={() => setViewMode('2D_TACTICAL')}
              className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold transition-all ${
                viewMode === '2D_TACTICAL'
                  ? 'bg-[#1A1A1A] text-[#F5F2ED]'
                  : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
              }`}
            >
              2D Radar
            </button>
          </div>
        </div>

        {/* Zoom & Orbit Quick Actions */}
        <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 bg-[#FBF9F5]/90 border border-[#1A1A1A]/15 px-2.5 py-1 text-xs text-[#1A1A1A]">
          <button
            onClick={() => setZoomLevel((z) => Math.min(1.4, z + 0.1))}
            className="w-5 h-5 flex items-center justify-center hover:bg-[#E8E5DF] text-[#1A1A1A] font-bold text-xs"
            title="Zoom In"
          >
            +
          </button>
          <span className="font-mono text-[9px] text-[#1A1A1A]/70 w-8 text-center">{(zoomLevel * 100).toFixed(0)}%</span>
          <button
            onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.1))}
            className="w-5 h-5 flex items-center justify-center hover:bg-[#E8E5DF] text-[#1A1A1A] font-bold text-xs"
            title="Zoom Out"
          >
            -
          </button>
          <div className="w-[1px] h-3 bg-[#1A1A1A]/20 mx-1" />
          <button
            onClick={() => {
              setRotationX(0.2);
              setRotationY(0);
              setZoomLevel(1.0);
            }}
            className="px-1 text-[9px] uppercase tracking-wider font-mono hover:bg-[#E8E5DF] text-[#1A1A1A]"
            title="Reset Orientation"
          >
            Reset
          </button>
        </div>

        {/* Live Coordinate Status Banner */}
        <div className="absolute top-4 right-4 z-20 bg-[#FBF9F5]/90 px-3 py-1 border border-[#1A1A1A]/15 flex items-center gap-2 text-[9px] font-mono tracking-widest text-[#1A1A1A] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A] inline-block animate-pulse" />
          SWEEP: 360° • AZ
        </div>
      </div>
    </div>
  );
};
