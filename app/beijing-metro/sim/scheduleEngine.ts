import type { BeijingSubwayDataset, MetroLine, SimTrain } from '../types/metro';
import { buildLineTrack, sampleTrackPose, type BuiltLineTrack, type StationTrackPlacement } from './trackBuilder';
import { getBeijingClockInfo } from './liveFeed';

export type TrainAudioEventType = 'arrived' | 'door_opening' | 'door_closing' | 'departed';

export interface TrainAudioEvent {
  type: TrainAudioEventType;
  trainId: string;
  stationName: string;
  stationEnName: string;
  nextStationName: string;
  nextStationEnName: string;
  terminalName: string;
  stopErrorCm?: number;
}

export class MetroScheduleEngine {
  public readonly tracks = new Map<string, BuiltLineTrack>();
  public readonly linesById = new Map<string, MetroLine>();
  public trains: SimTrain[] = [];
  public simTimeOffsetHours = 0; // 0 = true Beijing Time (UTC+8)
  public timeScale = 1;
  private lastHeadwayBucket = -1;
  private onAudioEvent?: (ev: TrainAudioEvent) => void;

  constructor(dataset: BeijingSubwayDataset, onAudioEvent?: (ev: TrainAudioEvent) => void) {
    this.onAudioEvent = onAudioEvent;
    for (const line of dataset.lines) {
      this.linesById.set(line.id, line);
      const track = buildLineTrack(line);
      this.tracks.set(line.id, track);
    }
    this.spawnScheduleTrains(true);
  }

  public updateDataset(dataset: BeijingSubwayDataset): void {
    for (const line of dataset.lines) {
      this.linesById.set(line.id, line);
      const existing = this.tracks.get(line.id);
      if (existing) {
        existing.line = line;
      }
    }
  }

  public setAudioCallback(cb: (ev: TrainAudioEvent) => void): void {
    this.onAudioEvent = cb;
  }

  /**
   * Populates all 27 Beijing Subway lines with active trains distributed according to
   * current Beijing Time headway (peak vs off-peak).
   */
  public spawnScheduleTrains(initial = false): void {
    const clock = getBeijingClockInfo(this.simTimeOffsetHours);
    const isPeak = clock.isRushHour;
    this.lastHeadwayBucket = isPeak ? 1 : 0;

    // Preserve player-driven train if one exists
    const existingPlayerTrain = !initial ? this.trains.find((t) => t.isPlayerDriven) : undefined;
    const spawned: SimTrain[] = [];

    let globalSeq = 101;
    for (const [lineId, track] of Array.from(this.tracks.entries())) {
      const line = track.line;
      const headwaySec = isPeak ? line.peakHeadwaySec : line.offPeakHeadwaySec;
      const maxMps = line.rollingStock.maxSpeedKmh / 3.6;
      const avgCommercialMps = Math.min(maxMps * 0.62, 14.5); // ~35-52 km/h commercial speed incl. stops
      const spacingM = Math.max(950, avgCommercialMps * headwaySec);

      const directions: (1 | -1)[] = line.isBalloonLoop ? [1] : [1, -1];

      for (const dir of directions) {
        const count = Math.max(2, Math.min(26, Math.floor(track.totalLengthM / spacingM)));
        // Phase offset derived from live Beijing Time seconds so train positions reflect current time of day
        const phaseM = ((clock.secOfDay * avgCommercialMps * (dir === 1 ? 1 : 0.87)) % spacingM);

        for (let k = 0; k < count; k++) {
          let dist = (k * (track.totalLengthM / count) + phaseM) % track.totalLengthM;
          if (!track.isClosedLoop) {
            dist = Math.max(120, Math.min(track.totalLengthM - 120, dist));
          }

          if (existingPlayerTrain && existingPlayerTrain.lineId === lineId && existingPlayerTrain.direction === dir && k === 0) {
            spawned.push(existingPlayerTrain);
            continue;
          }

          const pose = sampleTrackPose(track, dist, dir);
          const { currentIdx, nextIdx, nearStationIdx } = this.findNearestStations(track, dist, dir);
          const trainId = `${lineId}_${dir > 0 ? 'U' : 'D'}_${k}`;
          const linePrefix = line.shortName.replace(/[^\dA-Za-z]/g, '').slice(0, 2) || 'BJ';
          const trainNum = `${linePrefix}${String(globalSeq++).padStart(3, '0')}`;

          const docked = nearStationIdx !== null && Math.abs(dist - track.stationPlacements[nearStationIdx].distanceM) < 12;

          spawned.push({
            id: trainId,
            trainNumber: trainNum,
            lineId,
            direction: dir,
            distanceM: dist,
            speedMps: docked ? 0 : maxMps * 0.68,
            targetSpeedMps: maxMps * 0.82,
            throttleNotch: docked ? -2 : 2,
            doorState: docked ? 'open' : 'closed',
            doorProgress: docked ? 1 : 0,
            dwellTimerSec: docked ? 8 + ((k * 5) % 14) : 0,
            dwellTotalSec: 22,
            currentStationIdx: currentIdx,
            nextStationIdx: nextIdx,
            atStationIdx: docked ? nearStationIdx : null,
            headlightHigh: true,
            isPlayerDriven: false,
            atoEnabled: true,
            lastStopErrorCm: null,
            lastStopStationName: null,
            worldX: pose.x,
            worldY: pose.y,
            worldZ: pose.z,
            yawRad: pose.yawRad,
            pitchRad: pose.pitchRad,
            curvature: pose.curvature,
          });
        }
      }
    }

    this.trains = spawned;
  }

  private findNearestStations(
    track: BuiltLineTrack,
    dist: number,
    dir: 1 | -1
  ): { currentIdx: number; nextIdx: number; nearStationIdx: number | null } {
    const pls = track.stationPlacements;
    const n = pls.length;
    if (n === 0) return { currentIdx: 0, nextIdx: 0, nearStationIdx: null };

    let bestIdx = 0;
    let bestAbs = Infinity;
    for (let i = 0; i < n; i++) {
      const d = Math.abs(pls[i].distanceM - dist);
      if (d < bestAbs) {
        bestAbs = d;
        bestIdx = i;
      }
    }

    let currentIdx = 0;
    if (dir === 1) {
      for (let i = n - 1; i >= 0; i--) {
        if (pls[i].distanceM <= dist + 1) {
          currentIdx = i;
          break;
        }
      }
    } else {
      currentIdx = n - 1;
      for (let i = 0; i < n; i++) {
        if (pls[i].distanceM >= dist - 1) {
          currentIdx = i;
          break;
        }
      }
    }

    const nextIdx = this.computeNextStationIdx(track, currentIdx, dir);
    return {
      currentIdx,
      nextIdx,
      nearStationIdx: bestAbs < 20 ? bestIdx : null,
    };
  }

  private computeNextStationIdx(track: BuiltLineTrack, currentIdx: number, dir: 1 | -1): number {
    const n = track.stationPlacements.length;
    if (track.isClosedLoop) {
      return (currentIdx + dir + n) % n;
    }
    return Math.max(0, Math.min(n - 1, currentIdx + dir));
  }

  public getNextStationPlacement(train: SimTrain): StationTrackPlacement | null {
    const track = this.tracks.get(train.lineId);
    if (!track) return null;
    return track.stationPlacements[train.nextStationIdx] ?? null;
  }

  public getDistanceToNextStation(train: SimTrain): number {
    const track = this.tracks.get(train.lineId);
    if (!track) return 0;
    const nextPl = track.stationPlacements[train.nextStationIdx];
    if (!nextPl) return 0;
    if (track.isClosedLoop) {
      if (train.direction === 1) {
        let d = nextPl.distanceM - train.distanceM;
        if (d < -10) d += track.totalLengthM;
        return Math.max(0, d);
      } else {
        let d = train.distanceM - nextPl.distanceM;
        if (d < -10) d += track.totalLengthM;
        return Math.max(0, d);
      }
    }
    return Math.max(0, (nextPl.distanceM - train.distanceM) * train.direction);
  }

  public getTerminalName(train: SimTrain): string {
    const track = this.tracks.get(train.lineId);
    if (!track) return '';
    const pls = track.stationPlacements;
    if (track.line.isLoop) {
      return train.direction === 1 ? '外环 · Outer Loop' : '内环 · Inner Loop';
    }
    if (track.line.isBalloonLoop) {
      return '首都机场环线 · Airport Loop';
    }
    return train.direction === 1 ? pls[pls.length - 1].station.name : pls[0].station.name;
  }

  public takeControl(trainId: string, manualMode = true): SimTrain | null {
    for (const t of this.trains) {
      if (t.isPlayerDriven && t.id !== trainId) {
        t.isPlayerDriven = false;
        t.atoEnabled = true;
      }
    }
    const target = this.trains.find((t) => t.id === trainId) ?? null;
    if (target) {
      target.isPlayerDriven = true;
      target.atoEnabled = !manualMode;
    }
    return target;
  }

  public releaseControl(): void {
    for (const t of this.trains) {
      if (t.isPlayerDriven) {
        t.isPlayerDriven = false;
        t.atoEnabled = true;
      }
    }
  }

  public toggleDoorsForTrain(train: SimTrain): boolean {
    const track = this.tracks.get(train.lineId);
    if (!track || train.speedMps > 0.35) return false;

    // Check if near any station platform
    let nearPlIdx: number | null = null;
    let bestErr = Infinity;
    for (let i = 0; i < track.stationPlacements.length; i++) {
      const err = Math.abs(train.distanceM - track.stationPlacements[i].distanceM);
      if (err < 16 && err < bestErr) {
        bestErr = err;
        nearPlIdx = i;
      }
    }
    if (nearPlIdx === null) return false;

    const pl = track.stationPlacements[nearPlIdx];
    const signedErrCm = Math.round((train.distanceM - pl.distanceM) * train.direction * 100);
    train.lastStopErrorCm = signedErrCm;
    train.lastStopStationName = pl.station.name;
    train.atStationIdx = nearPlIdx;
    train.currentStationIdx = nearPlIdx;
    train.nextStationIdx = this.computeNextStationIdx(track, nearPlIdx, train.direction);

    if (train.doorState === 'closed' || train.doorState === 'closing') {
      train.doorState = 'opening';
      this.emitAudio(train, 'door_opening', pl.station.name, pl.station.enName);
      return true;
    } else if (train.doorState === 'open' || train.doorState === 'opening') {
      train.doorState = 'closing';
      this.emitAudio(train, 'door_closing', pl.station.name, pl.station.enName);
      return true;
    }
    return false;
  }

  private emitAudio(train: SimTrain, type: TrainAudioEventType, stName: string, stEn: string, errCm?: number): void {
    if (!this.onAudioEvent) return;
    const track = this.tracks.get(train.lineId);
    const nextPl = track?.stationPlacements[train.nextStationIdx];
    this.onAudioEvent({
      type,
      trainId: train.id,
      stationName: stName,
      stationEnName: stEn,
      nextStationName: nextPl?.station.name ?? stName,
      nextStationEnName: nextPl?.station.enName ?? stEn,
      terminalName: this.getTerminalName(train),
      stopErrorCm: errCm,
    });
  }

  public step(rawDtSec: number, focusedTrainId: string | null): void {
    const dt = Math.min(0.05, rawDtSec) * this.timeScale;
    if (dt <= 0) return;

    // Check if rush hour boundary crossed (only periodically)
    const clock = getBeijingClockInfo(this.simTimeOffsetHours);
    const bucket = clock.isRushHour ? 1 : 0;
    if (this.lastHeadwayBucket !== -1 && bucket !== this.lastHeadwayBucket) {
      this.lastHeadwayBucket = bucket;
    }

    for (const train of this.trains) {
      const track = this.tracks.get(train.lineId);
      if (!track) continue;
      const isFocused = train.id === focusedTrainId;
      this.stepSingleTrain(train, track, dt, isFocused);
    }
  }

  private stepSingleTrain(train: SimTrain, track: BuiltLineTrack, dt: number, isFocused: boolean): void {
    const line = track.line;
    const maxLineMps = line.rollingStock.maxSpeedKmh / 3.6;

    // Door animation progression
    if (train.doorState === 'opening') {
      train.doorProgress = Math.min(1, train.doorProgress + dt / 1.4);
      if (train.doorProgress >= 1) train.doorState = 'open';
    } else if (train.doorState === 'closing') {
      train.doorProgress = Math.max(0, train.doorProgress - dt / 1.8);
      if (train.doorProgress <= 0) {
        train.doorState = 'closed';
        if (train.atStationIdx !== null) {
          const st = track.stationPlacements[train.atStationIdx]?.station;
          if (isFocused && st) {
            this.emitAudio(train, 'departed', st.name, st.enName);
          }
          train.atStationIdx = null;
        }
      }
    }

    // Handle ATO / AI driving or manual driving
    if (!train.isPlayerDriven || train.atoEnabled) {
      this.stepAtoTrain(train, track, maxLineMps, dt, isFocused);
    } else {
      this.stepManualTrain(train, track, maxLineMps, dt, isFocused);
    }

    // Advance position along track spline
    if (train.doorState === 'closed' || train.speedMps > 0.01) {
      train.distanceM += train.direction * train.speedMps * dt;
    }

    // Wrap loops or reverse at non-loop terminals
    if (track.isClosedLoop) {
      train.distanceM = ((train.distanceM % track.totalLengthM) + track.totalLengthM) % track.totalLengthM;
    } else {
      const firstDist = track.stationPlacements[0].distanceM;
      const lastDist = track.stationPlacements[track.stationPlacements.length - 1].distanceM;
      if (train.direction === 1 && train.distanceM >= lastDist) {
        train.distanceM = lastDist;
        train.speedMps = 0;
        if (train.atStationIdx === null && train.doorState === 'closed') {
          this.dockTrainAtStation(train, track, track.stationPlacements.length - 1, isFocused);
        }
        if (!train.isPlayerDriven && train.dwellTimerSec <= 0 && train.doorState === 'closed') {
          train.direction = -1;
          train.nextStationIdx = Math.max(0, track.stationPlacements.length - 2);
        }
      } else if (train.direction === -1 && train.distanceM <= firstDist) {
        train.distanceM = firstDist;
        train.speedMps = 0;
        if (train.atStationIdx === null && train.doorState === 'closed') {
          this.dockTrainAtStation(train, track, 0, isFocused);
        }
        if (!train.isPlayerDriven && train.dwellTimerSec <= 0 && train.doorState === 'closed') {
          train.direction = 1;
          train.nextStationIdx = Math.min(track.stationPlacements.length - 1, 1);
        }
      }
    }

    // Update 1:1 3D world pose
    const pose = sampleTrackPose(track, train.distanceM, train.direction);
    train.worldX = pose.x;
    train.worldY = pose.y;
    train.worldZ = pose.z;
    train.yawRad = pose.yawRad;
    train.pitchRad = pose.pitchRad;
    train.curvature = pose.curvature;
  }

  private dockTrainAtStation(train: SimTrain, track: BuiltLineTrack, stIdx: number, isFocused: boolean): void {
    const pl = track.stationPlacements[stIdx];
    const signedErrCm = Math.round((train.distanceM - pl.distanceM) * train.direction * 100);
    train.lastStopErrorCm = signedErrCm;
    train.lastStopStationName = pl.station.name;
    train.atStationIdx = stIdx;
    train.currentStationIdx = stIdx;
    train.nextStationIdx = this.computeNextStationIdx(track, stIdx, train.direction);
    train.dwellTotalSec = 18;
    train.dwellTimerSec = train.dwellTotalSec;
    train.doorState = 'opening';
    train.throttleNotch = -2;
    if (isFocused) {
      this.emitAudio(train, 'arrived', pl.station.name, pl.station.enName, signedErrCm);
      this.emitAudio(train, 'door_opening', pl.station.name, pl.station.enName, signedErrCm);
    }
  }

  private stepAtoTrain(
    train: SimTrain,
    track: BuiltLineTrack,
    maxLineMps: number,
    dt: number,
    isFocused: boolean
  ): void {
    // Dwell countdown at station
    if (train.atStationIdx !== null) {
      train.speedMps = 0;
      train.throttleNotch = -2;
      train.dwellTimerSec -= dt;
      if (train.dwellTimerSec <= 2.3 && train.doorState === 'open') {
        train.doorState = 'closing';
        const st = track.stationPlacements[train.atStationIdx]?.station;
        if (isFocused && st) {
          this.emitAudio(train, 'door_closing', st.name, st.enName);
        }
      }
      // Handle non-loop turnaround at terminal before departing
      if (!track.isClosedLoop) {
        const lastIdx = track.stationPlacements.length - 1;
        if (train.atStationIdx === lastIdx && train.direction === 1 && train.dwellTimerSec <= 0.1) {
          train.direction = -1;
          train.nextStationIdx = Math.max(0, lastIdx - 1);
        } else if (train.atStationIdx === 0 && train.direction === -1 && train.dwellTimerSec <= 0.1) {
          train.direction = 1;
          train.nextStationIdx = Math.min(lastIdx, 1);
        }
      }
      return;
    }

    if (train.doorState !== 'closed') {
      train.speedMps = 0;
      return;
    }

    // Distance to next station
    const distToNext = this.getDistanceToNextStation(train);
    const curveLimitMps =
      Math.abs(train.curvature) > 0.0008
        ? Math.min(maxLineMps, Math.sqrt(0.95 / Math.abs(train.curvature)))
        : maxLineMps;

    // Comfortable braking distance v^2 / (2 * 0.92) + 8m margin
    const brakeDecel = 0.92;
    const stopSpeedAllowed = Math.sqrt(Math.max(0, 2 * brakeDecel * Math.max(0, distToNext - 1.5)));
    const targetMps = Math.min(maxLineMps, curveLimitMps, stopSpeedAllowed);
    train.targetSpeedMps = targetMps;

    const maxAccel = 1.08;
    const maxDecel = 1.15;

    if (distToNext <= 1.8 && train.speedMps < 2.2) {
      // Snap cleanly to platform center
      const nextPl = track.stationPlacements[train.nextStationIdx];
      if (nextPl) {
        train.distanceM = nextPl.distanceM;
        train.speedMps = 0;
        this.dockTrainAtStation(train, track, train.nextStationIdx, isFocused);
        return;
      }
    }

    if (train.speedMps < targetMps - 0.35) {
      train.speedMps = Math.min(targetMps, train.speedMps + maxAccel * dt);
      train.throttleNotch = train.speedMps < maxLineMps * 0.5 ? 4 : 2;
    } else if (train.speedMps > targetMps + 0.25) {
      train.speedMps = Math.max(targetMps, train.speedMps - maxDecel * dt);
      train.throttleNotch = -3;
    } else {
      train.throttleNotch = 0;
    }
  }

  private stepManualTrain(
    train: SimTrain,
    track: BuiltLineTrack,
    maxLineMps: number,
    dt: number,
    isFocused: boolean
  ): void {
    // Doors interlock: cannot apply traction while doors are not closed
    if (train.doorState !== 'closed') {
      train.speedMps = Math.max(0, train.speedMps - 1.6 * dt);
      return;
    }

    const distToNext = this.getDistanceToNextStation(train);
    const curveLimitMps =
      Math.abs(train.curvature) > 0.0008
        ? Math.min(maxLineMps, Math.sqrt(0.95 / Math.abs(train.curvature)))
        : maxLineMps;
    train.targetSpeedMps = Math.min(maxLineMps, curveLimitMps);

    // Master controller physics
    const notch = train.throttleNotch;
    let accel = 0;
    if (notch > 0) {
      // P1..P4 traction (0.3 .. 1.15 m/s^2)
      accel = (notch / 4) * 1.15;
    } else if (notch === 0) {
      // Coasting aerodynamic & rolling resistance
      accel = -0.025 - 0.00028 * train.speedMps * train.speedMps;
    } else if (notch >= -4) {
      // B1..B4 service brake (-0.32 .. -1.25 m/s^2)
      accel = (notch / 4) * 1.25;
    } else {
      // EB emergency brake (-1.65 m/s^2)
      accel = -1.65;
    }

    // ATP overspeed protection: if exceeding target speed + 4 km/h, enforce automatic brake
    if (train.speedMps > train.targetSpeedMps + 1.1 && notch >= 0) {
      accel = -1.1;
    }

    train.speedMps = Math.max(0, Math.min(maxLineMps * 1.05, train.speedMps + accel * dt));

    // Update current/next station progression when passing through a station without stopping
    const nextPl = track.stationPlacements[train.nextStationIdx];
    if (nextPl) {
      const signedDelta = (train.distanceM - nextPl.distanceM) * train.direction;
      if (signedDelta > 28) {
        train.currentStationIdx = train.nextStationIdx;
        train.nextStationIdx = this.computeNextStationIdx(track, train.currentStationIdx, train.direction);
      } else if (Math.abs(signedDelta) <= 12 && train.speedMps <= 0.05 && train.atStationIdx === null) {
        // Player stopped neatly inside platform zone! Record stopping accuracy!
        const errCm = Math.round(signedDelta * 100);
        train.lastStopErrorCm = errCm;
        train.lastStopStationName = nextPl.station.name;
        if (isFocused) {
          this.emitAudio(train, 'arrived', nextPl.station.name, nextPl.station.enName, errCm);
        }
      }
    }

    void distToNext;
  }
}
