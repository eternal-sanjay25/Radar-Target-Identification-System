export type TargetClassType = 
  | 'Commercial Aircraft'
  | 'Military Fighter'
  | 'Stealth Aircraft'
  | 'Hypersonic Glide Vehicle'
  | 'Medium Altitude UAV'
  | 'Micro Quadcopter Swarm'
  | 'Cruise Missile'
  | 'Ballistic Trajectory'
  | 'Naval Frigate'
  | 'Submarine Periscope'
  | 'Low Earth Satellite'
  | 'Weather Anomaly'
  | 'Biological (Bird Flock)'
  | 'Space Debris'
  | 'Electronic Countermeasure (Decoy)';

export type ThreatLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'NEUTRAL';

export type IFFStatus = 'FRIEND' | 'FOE' | 'NEUTRAL' | 'UNKNOWN';

export interface RadarTarget {
  id: string;
  callsign: string;
  class: TargetClassType;
  confidence: number; // e.g. 0.998
  threatLevel: ThreatLevel;
  iff: IFFStatus;
  lat: number;
  lng: number;
  altitudeFt: number;
  speedKnots: number;
  headingDeg: number;
  rcsDbsm: number; // Radar Cross Section in dBsm
  dopplerShiftKhz: number;
  distanceKm: number;
  azimuthDeg: number;
  elevationDeg: number;
  microDopplerSignature: string; // e.g. "Rotary 4-Blade 120Hz"
  lastUpdated: string;
  trajectory: Array<[number, number]>; // [lat, lng] history
  detectedSignalStrengthDbm: number;
}

export interface NeuralModel {
  id: string;
  name: string;
  version: string;
  architecture: string;
  accuracy: number; // e.g. 99.8
  inferenceLatencyMs: number; // e.g. 8.4
  parameterCount: string; // e.g. "48.2M"
  memoryFootprintMb: number; // e.g. 184
  targetClassesCount: number;
  status: 'ACTIVE_DEPLOYED' | 'STANDBY' | 'TRAINING' | 'BENCHMARKING';
  supportedBands: string[];
  description: string;
  f1Score: number;
  falseAlarmRate: number;
  lastUpdated: string;
}

export interface IntelligenceReport {
  id: string;
  reportNumber: string;
  title: string;
  timestamp: string;
  classification: 'TOP SECRET // NOFORN' | 'SECRET' | 'RESTRICTED' | 'UNCLASSIFIED';
  sector: string;
  summary: string;
  threatCount: number;
  highestThreatClass: TargetClassType;
  confidenceAverage: number;
  status: 'VERIFIED' | 'INVESTIGATING' | 'RESOLVED';
  keyInsights: string[];
}

export interface RadarConfig {
  radarBand: 'X-Band (8-12 GHz)' | 'S-Band (2-4 GHz)' | 'Ku-Band (12-18 GHz)' | 'L-Band (1-2 GHz)';
  sweepSpeedRpm: number;
  rangeScaleKm: number;
  sensitivityDb: number;
  clutterSuppression: boolean;
  microDopplerEnabled: boolean;
  soundEnabled: boolean;
  autoClassify: boolean;
  jammingFilter: boolean;
  activeModelId: string;
}
