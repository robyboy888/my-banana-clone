export type PowerType = 'third_rail' | 'overhead_catenary' | 'maglev';
export type TunnelStyle = 'shield' | 'box' | 'viaduct' | 'surface';
export type NoseStyle = 'classic' | 'sloped' | 'modern' | 'aerodynamic' | 'bullet' | 'panoramic' | 'tram';
export type MotorTone =
  | 'gto_classic'
  | 'igbt_mid'
  | 'igbt_fast'
  | 'sic_modern'
  | 'high_speed'
  | 'linear_motor'
  | 'maglev_hum';

export interface RollingStockSpec {
  model: string;
  carType: string;
  cars: number;
  carLength: number;
  carWidth: number;
  carHeight: number;
  maxSpeedKmh: number;
  power: PowerType;
  tunnelStyle: TunnelStyle;
  bodyColor: string;
  stripeColor: string;
  noseStyle: NoseStyle;
  motorTone: MotorTone;
}

export interface StationTimetable {
  toward: string;
  firstTrain: string;
  lastTrain: string;
}

export interface MetroStation {
  id: string;
  name: string;
  enName: string;
  lat: number;
  lng: number;
  x: number;
  y: number;
  z: number;
  isOpen: boolean;
  transfers: string[];
  timetables: StationTimetable[];
}

export interface MetroLine {
  id: string;
  name: string;
  shortName: string;
  enName: string;
  color: string;
  isLoop: boolean;
  isBalloonLoop: boolean;
  rollingStock: RollingStockSpec;
  peakHeadwaySec: number;
  offPeakHeadwaySec: number;
  stations: MetroStation[];
}

export interface StationRegistryEntry {
  name: string;
  enName: string;
  x: number;
  z: number;
  lat: number;
  lng: number;
  lines: string[];
}

export interface BeijingSubwayDataset {
  source: string;
  generatedAt: string;
  origin: { name: string; lat: number; lng: number };
  lineCount: number;
  uniqueStationCount: number;
  lines: MetroLine[];
  stationsRegistry: StationRegistryEntry[];
}

export type TrainDoorState = 'closed' | 'opening' | 'open' | 'closing';

export interface SimTrain {
  id: string;
  trainNumber: string;
  lineId: string;
  direction: 1 | -1; // 1 = forward along stations, -1 = reverse
  distanceM: number; // distance along single-line track spline (0 .. totalLengthM)
  speedMps: number; // signed scalar velocity along track direction (magnitude >= 0)
  targetSpeedMps: number;
  throttleNotch: number; // -5 (EB) .. -1 (B1..B4) .. 0 (N) .. +4 (P1..P4)
  doorState: TrainDoorState;
  doorProgress: number; // 0 = closed, 1 = open
  dwellTimerSec: number;
  dwellTotalSec: number;
  currentStationIdx: number;
  nextStationIdx: number;
  atStationIdx: number | null; // non-null when docked at platform
  headlightHigh: boolean;
  isPlayerDriven: boolean;
  atoEnabled: boolean;
  lastStopErrorCm: number | null;
  lastStopStationName: string | null;
  worldX: number;
  worldY: number;
  worldZ: number;
  yawRad: number;
  pitchRad: number;
  curvature: number;
}

export type CameraMode = 'overview' | 'cab' | 'passenger' | 'platform' | 'chase';

export type QualityPreset = 'ultra' | 'high' | 'balanced';
