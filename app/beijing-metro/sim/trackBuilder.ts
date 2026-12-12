import type { MetroLine, MetroStation } from '../types/metro';

export interface TrackSample {
  distanceM: number;
  x: number;
  y: number;
  z: number;
  tx: number; // unit tangent
  ty: number;
  tz: number;
  nx: number; // unit right-hand horizontal normal (+X right when facing forward)
  nz: number;
  curvature: number; // signed rad/m approx
}

export interface StationTrackPlacement {
  stationIndex: number;
  station: MetroStation;
  distanceM: number;
  x: number;
  y: number;
  z: number;
  tx: number;
  tz: number;
  nx: number;
  nz: number;
}

export interface BuiltLineTrack {
  line: MetroLine;
  samples: TrackSample[];
  totalLengthM: number;
  stationPlacements: StationTrackPlacement[];
  isClosedLoop: boolean;
  /** Distances along the spline (for quick binary search). */
  distances: Float64Array;
}

export interface TrackPose {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  nx: number;
  nz: number;
  yawRad: number;
  pitchRad: number;
  curvature: number;
}

const TRACK_HALF_SEPARATION_M = 2.35; // 4.7m track-center spacing

function cubicHermite(
  p0: [number, number, number],
  m0: [number, number, number],
  p1: [number, number, number],
  m1: [number, number, number],
  t: number
): [number, number, number] {
  const t2 = t * t;
  const t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;
  return [
    h00 * p0[0] + h10 * m0[0] + h01 * p1[0] + h11 * m1[0],
    h00 * p0[1] + h10 * m0[1] + h01 * p1[1] + h11 * m1[1],
    h00 * p0[2] + h10 * m0[2] + h01 * p1[2] + h11 * m1[2],
  ];
}

function norm2D(dx: number, dz: number): [number, number] {
  const len = Math.hypot(dx, dz);
  if (len < 1e-6) return [1, 0];
  return [dx / len, dz / len];
}

/**
 * Builds a tangent-continuous 1:1 metric track spline for a Beijing Subway line,
 * guaranteeing straight platform segments at every station so multi-car trains
 * dock flush against platform screen doors.
 */
export function buildLineTrack(line: MetroLine): BuiltLineTrack {
  // For Capital Airport Express balloon loop, build full round-trip route:
  // 北新桥 -> 东直门 -> 三元桥 -> 3号航站楼 -> 2号航站楼 -> 三元桥 -> 东直门 -> (loop back to 北新桥)
  const routeStations: MetroStation[] = line.isBalloonLoop && line.stations.length >= 5
    ? [
        line.stations[0],
        line.stations[1],
        line.stations[2],
        line.stations[3],
        line.stations[4],
        line.stations[2],
        line.stations[1],
      ]
    : line.stations;

  const isClosed = line.isLoop || line.isBalloonLoop;
  const n = routeStations.length;

  // Compute horizontal tangent at each station
  const tangents: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const prev = routeStations[(i - 1 + n) % n];
    const curr = routeStations[i];
    const next = routeStations[(i + 1) % n];
    if (!isClosed && i === 0) {
      tangents.push(norm2D(next.x - curr.x, next.z - curr.z));
    } else if (!isClosed && i === n - 1) {
      tangents.push(norm2D(curr.x - prev.x, curr.z - prev.z));
    } else {
      const [dx1, dz1] = norm2D(curr.x - prev.x, curr.z - prev.z);
      const [dx2, dz2] = norm2D(next.x - curr.x, next.z - curr.z);
      tangents.push(norm2D(dx1 + dx2, dz1 + dz2));
    }
  }

  // Straight platform half-length per station (capped so short segments never fold)
  const platformLength = Math.max(70, line.rollingStock.cars * line.rollingStock.carLength * 0.55);
  const halfPlat: number[] = [];
  for (let i = 0; i < n; i++) {
    const curr = routeStations[i];
    const prevDist =
      !isClosed && i === 0
        ? 1e6
        : Math.hypot(curr.x - routeStations[(i - 1 + n) % n].x, curr.z - routeStations[(i - 1 + n) % n].z);
    const nextDist =
      !isClosed && i === n - 1
        ? 1e6
        : Math.hypot(routeStations[(i + 1) % n].x - curr.x, routeStations[(i + 1) % n].z - curr.z);
    halfPlat.push(Math.min(platformLength, 0.24 * Math.min(prevDist, nextDist)));
  }

  // Build ordered raw 3D points along the entire line
  const rawPts: { x: number; y: number; z: number; stationIdx?: number }[] = [];
  const segCount = isClosed ? n : n - 1;

  for (let i = 0; i < n; i++) {
    const st = routeStations[i];
    const [tx, tz] = tangents[i];
    const hp = halfPlat[i];
    const entry: [number, number, number] = [st.x - tx * hp, st.y, st.z - tz * hp];
    const center: [number, number, number] = [st.x, st.y, st.z];
    const exit: [number, number, number] = [st.x + tx * hp, st.y, st.z + tz * hp];

    // Straight platform entry -> center -> exit (6 sub-steps so linear sampling is exact)
    const platSteps = 6;
    for (let k = 0; k <= platSteps; k++) {
      const u = k / platSteps;
      const x = entry[0] + (exit[0] - entry[0]) * u;
      const y = entry[1];
      const z = entry[2] + (exit[2] - entry[2]) * u;
      rawPts.push({ x, y, z, stationIdx: k === platSteps / 2 ? i : undefined });
    }

    // Curved inter-station section from exit of i to entry of next station
    if (i < segCount) {
      const nextIdx = (i + 1) % n;
      const nextSt = routeStations[nextIdx];
      const [ntx, ntz] = tangents[nextIdx];
      const nhp = halfPlat[nextIdx];
      const nextEntry: [number, number, number] = [nextSt.x - ntx * nhp, nextSt.y, nextSt.z - ntz * nhp];

      const chord = Math.hypot(nextEntry[0] - exit[0], nextEntry[2] - exit[2]);
      const tangentScale = chord * 0.42;
      const m0: [number, number, number] = [tx * tangentScale, 0, tz * tangentScale];
      const m1: [number, number, number] = [ntx * tangentScale, 0, ntz * tangentScale];

      const steps = Math.max(12, Math.min(64, Math.round(chord / 35)));
      for (let k = 1; k < steps; k++) {
        const t = k / steps;
        const [hx, hy, hz] = cubicHermite(exit, m0, nextEntry, m1, t);
        rawPts.push({ x: hx, y: hy, z: hz });
      }
    }
  }

  // If closed loop, connect back to very first point cleanly
  if (isClosed && rawPts.length > 0) {
    rawPts.push({ x: rawPts[0].x, y: rawPts[0].y, z: rawPts[0].z });
  }

  // Compute cumulative arc length, tangents, normals, and curvature
  const samples: TrackSample[] = [];
  const stationPlacements: StationTrackPlacement[] = [];
  let cumDist = 0;

  for (let i = 0; i < rawPts.length; i++) {
    const p = rawPts[i];
    if (i > 0) {
      const prev = rawPts[i - 1];
      cumDist += Math.hypot(p.x - prev.x, p.y - prev.y, p.z - prev.z);
    }
    const pPrev = rawPts[Math.max(0, i - 1)];
    const pNext = rawPts[Math.min(rawPts.length - 1, i + 1)];
    let dx = pNext.x - pPrev.x;
    let dy = pNext.y - pPrev.y;
    let dz = pNext.z - pPrev.z;
    const len3 = Math.hypot(dx, dy, dz) || 1;
    dx /= len3;
    dy /= len3;
    dz /= len3;

    // Right-hand horizontal normal in XZ plane (+X east, +Z south): rotate (tx, tz) clockwise by 90 deg -> (-tz, tx)
    const hLen = Math.hypot(dx, dz) || 1;
    const nx = -dz / hLen;
    const nz = dx / hLen;

    samples.push({
      distanceM: cumDist,
      x: p.x,
      y: p.y,
      z: p.z,
      tx: dx,
      ty: dy,
      tz: dz,
      nx,
      nz,
      curvature: 0,
    });

    if (p.stationIdx !== undefined) {
      stationPlacements.push({
        stationIndex: p.stationIdx,
        station: routeStations[p.stationIdx],
        distanceM: cumDist,
        x: p.x,
        y: p.y,
        z: p.z,
        tx: dx,
        tz: dz,
        nx,
        nz,
      });
    }
  }

  // Compute approximate horizontal curvature per sample
  for (let i = 1; i < samples.length - 1; i++) {
    const s0 = samples[i - 1];
    const s1 = samples[i + 1];
    const ds = Math.max(1, s1.distanceM - s0.distanceM);
    const a0 = Math.atan2(s0.tz, s0.tx);
    const a1 = Math.atan2(s1.tz, s1.tx);
    let da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    samples[i].curvature = da / ds;
  }

  const distances = new Float64Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    distances[i] = samples[i].distanceM;
  }

  return {
    line,
    samples,
    totalLengthM: cumDist,
    stationPlacements,
    isClosedLoop: isClosed,
    distances,
  };
}

/**
 * Evaluates 1:1 track pose at `distanceM` along the line, with `direction` (+1 forward, -1 reverse)
 * and lateral track offset (right-hand running: direction * TRACK_HALF_SEPARATION_M).
 */
export function sampleTrackPose(
  track: BuiltLineTrack,
  distanceM: number,
  direction: 1 | -1,
  extraLateralM = 0
): TrackPose {
  const { samples, distances, totalLengthM, isClosedLoop } = track;
  let d = distanceM;
  if (isClosedLoop) {
    d = ((d % totalLengthM) + totalLengthM) % totalLengthM;
  } else {
    d = Math.max(0, Math.min(totalLengthM, d));
  }

  // Binary search in distances
  let lo = 0;
  let hi = distances.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (distances[mid] <= d) lo = mid;
    else hi = mid;
  }

  const s0 = samples[lo];
  const s1 = samples[Math.min(samples.length - 1, lo + 1)];
  const span = Math.max(1e-6, s1.distanceM - s0.distanceM);
  const t = Math.max(0, Math.min(1, (d - s0.distanceM) / span));

  const cx = s0.x + (s1.x - s0.x) * t;
  const cy = s0.y + (s1.y - s0.y) * t;
  const cz = s0.z + (s1.z - s0.z) * t;

  let tx = s0.tx + (s1.tx - s0.tx) * t;
  let ty = s0.ty + (s1.ty - s0.ty) * t;
  let tz = s0.tz + (s1.tz - s0.tz) * t;
  const tLen = Math.hypot(tx, ty, tz) || 1;
  tx /= tLen;
  ty /= tLen;
  tz /= tLen;

  const hLen = Math.hypot(tx, tz) || 1;
  const baseNx = -tz / hLen;
  const baseNz = tx / hLen;

  // Beijing Subway runs on the right-hand track
  const lateral = direction * TRACK_HALF_SEPARATION_M + extraLateralM;
  const x = cx + baseNx * lateral;
  const y = cy;
  const z = cz + baseNz * lateral;

  const dirTx = tx * direction;
  const dirTy = ty * direction;
  const dirTz = tz * direction;
  const dirNx = baseNx * direction;
  const dirNz = baseNz * direction;

  const yawRad = Math.atan2(dirTx, dirTz); // +Z forward convention for Three.js Object3D
  const pitchRad = Math.asin(Math.max(-1, Math.min(1, dirTy)));
  const curvature = s0.curvature + (s1.curvature - s0.curvature) * t;

  return {
    x,
    y,
    z,
    tx: dirTx,
    ty: dirTy,
    tz: dirTz,
    nx: dirNx,
    nz: dirNz,
    yawRad,
    pitchRad,
    curvature,
  };
}

export { TRACK_HALF_SEPARATION_M };
