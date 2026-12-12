import * as THREE from 'three';
import type { MetroLine, MetroStation } from '../types/metro';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(tex: THREE.CanvasTexture, repeatX = 1, repeatY = 1, srgb = true): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a realistic dark underground + linear-LED environment map for crisp
 * metallic reflections on steel rails, brushed aluminum car bodies, and PSD glass.
 */
export function createMetroEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#090d16');

  const floorGeo = new THREE.PlaneGeometry(40, 40);
  const floorMat = new THREE.MeshBasicMaterial({ color: '#101520', side: THREE.DoubleSide });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4;
  envScene.add(floor);

  // Bright overhead linear LED strips for realistic longitudinal reflections along train roofs/flanks
  const stripGeo = new THREE.PlaneGeometry(32, 0.7);
  const coolWhite = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.55, 2.8), side: THREE.DoubleSide });
  const warmAmber = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.45, 0.7), side: THREE.DoubleSide });

  for (const z of [-6, 0, 6]) {
    const s = new THREE.Mesh(stripGeo, coolWhite);
    s.position.set(0, 8, z);
    s.rotation.x = Math.PI / 2;
    envScene.add(s);
  }
  for (const x of [-10, 10]) {
    const sideLight = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 30), warmAmber);
    sideLight.position.set(x, 1.5, 0);
    sideLight.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    envScene.add(sideLight);
  }

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export interface MaterialBundle {
  shieldTunnelMat: THREE.MeshStandardMaterial;
  boxTunnelMat: THREE.MeshStandardMaterial;
  viaductConcreteMat: THREE.MeshStandardMaterial;
  graniteFloorMat: THREE.MeshStandardMaterial;
  tactileYellowMat: THREE.MeshStandardMaterial;
  trackBedMat: THREE.MeshStandardMaterial;
  railSteelMat: THREE.MeshStandardMaterial;
  thirdRailMat: THREE.MeshStandardMaterial;
  catenaryWireMat: THREE.MeshStandardMaterial;
  psdGlassMat: THREE.MeshPhysicalMaterial;
  psdSteelMat: THREE.MeshStandardMaterial;
  windowGlassMat: THREE.MeshPhysicalMaterial;
  tunnelWorkLightMat: THREE.MeshBasicMaterial;
  tunnelExitGreenMat: THREE.MeshBasicMaterial;
  stationCeilingMat: THREE.MeshStandardMaterial;
  ceilingLedMat: THREE.MeshBasicMaterial;
}

export function createMaterialBundle(): MaterialBundle {
  // 1. Precast concrete shield tunnel ring texture
  const [tCanvas, tCtx] = makeCanvas(1024, 1024);
  const [tbCanvas, tbCtx] = makeCanvas(1024, 1024);

  tCtx.fillStyle = '#3c4047';
  tCtx.fillRect(0, 0, 1024, 1024);
  tbCtx.fillStyle = '#888888';
  tbCtx.fillRect(0, 0, 1024, 1024);

  // Subtle concrete mottling + seepage streaks
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 2 + Math.random() * 12;
    const v = 45 + Math.floor(Math.random() * 34);
    tCtx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.18)`;
    tCtx.beginPath();
    tCtx.arc(x, y, r, 0, Math.PI * 2);
    tCtx.fill();

    const bv = 110 + Math.floor(Math.random() * 50);
    tbCtx.fillStyle = `rgba(${bv},${bv},${bv},0.16)`;
    tbCtx.fillRect(x, y, r * 0.7, r * 0.7);
  }

  // Ring circumferential joints (4 rings per tile)
  for (let r = 0; r < 4; r++) {
    const y = r * 256;
    tCtx.fillStyle = '#202328';
    tCtx.fillRect(0, y, 1024, 7);
    tCtx.fillStyle = '#4e545d';
    tCtx.fillRect(0, y + 7, 1024, 3);

    tbCtx.fillStyle = '#181818';
    tbCtx.fillRect(0, y, 1024, 8);

    // Staggered radial segment seams & bolt pockets
    const offset = (r % 2) * 85;
    for (let s = 0; s < 6; s++) {
      const sx = (s * 170 + offset) % 1024;
      tCtx.fillStyle = '#23262c';
      tCtx.fillRect(sx, y, 5, 256);
      tbCtx.fillStyle = '#202020';
      tbCtx.fillRect(sx, y, 5, 256);

      // Bolt pockets on either side of joint
      for (const by of [y + 64, y + 192]) {
        tCtx.fillStyle = '#1b1e23';
        tCtx.fillRect((sx + 16) % 1024, by, 14, 10);
        tCtx.fillRect((sx - 28 + 1024) % 1024, by, 14, 10);
        tbCtx.fillStyle = '#101010';
        tbCtx.fillRect((sx + 16) % 1024, by, 14, 10);
      }
    }
  }

  // Cable tray brackets along lower tunnel wall (near U=0.18 and U=0.82)
  for (const bx of [190, 834]) {
    tCtx.fillStyle = '#1f242c';
    tCtx.fillRect(bx - 14, 0, 28, 1024);
    for (let c = -8; c <= 8; c += 8) {
      tCtx.fillStyle = '#2f3540';
      tCtx.fillRect(bx + c - 2, 0, 4, 1024);
    }
  }

  const tunnelMap = configureTexture(new THREE.CanvasTexture(tCanvas), 1, 6, true);
  const tunnelBump = configureTexture(new THREE.CanvasTexture(tbCanvas), 1, 6, false);

  const shieldTunnelMat = new THREE.MeshStandardMaterial({
    map: tunnelMap,
    bumpMap: tunnelBump,
    bumpScale: 0.045,
    roughness: 0.85,
    metalness: 0.08,
    side: THREE.BackSide,
  });

  // 2. Box cut-and-cover tunnel concrete
  const [bxCanvas, bxCtx] = makeCanvas(512, 512);
  bxCtx.fillStyle = '#363b42';
  bxCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    bxCtx.fillStyle = '#272a30';
    bxCtx.fillRect(0, y, 512, 3);
    for (let x = 0; x < 512; x += 128) {
      bxCtx.fillRect(x, y, 2, 64);
      bxCtx.fillStyle = '#22252b';
      bxCtx.beginPath();
      bxCtx.arc(x + 64, y + 32, 3, 0, Math.PI * 2);
      bxCtx.fill();
      bxCtx.fillStyle = '#272a30';
    }
  }
  const boxTunnelMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(bxCanvas), 2, 12, true),
    roughness: 0.88,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });

  // 3. Elevated concrete viaduct
  const viaductConcreteMat = new THREE.MeshStandardMaterial({
    color: '#6e7580',
    roughness: 0.86,
    metalness: 0.06,
  });

  // 4. Polished speckled Beijing granite floor
  const [gCanvas, gCtx] = makeCanvas(512, 512);
  const [grCanvas, grCtx] = makeCanvas(512, 512);
  gCtx.fillStyle = '#8b9098';
  gCtx.fillRect(0, 0, 512, 512);
  grCtx.fillStyle = '#484848'; // low roughness (~0.28) for polished specular reflection!
  grCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const tone = Math.random();
    gCtx.fillStyle = tone < 0.35 ? 'rgba(42,46,52,0.55)' : tone < 0.7 ? 'rgba(218,222,228,0.5)' : 'rgba(130,136,144,0.45)';
    gCtx.fillRect(x, y, 2, 2);
  }
  // 8x8 tile grid grout lines
  gCtx.strokeStyle = 'rgba(45,50,58,0.65)';
  gCtx.lineWidth = 2;
  grCtx.strokeStyle = '#d8d8d8'; // matte grout
  grCtx.lineWidth = 3;
  for (let k = 0; k <= 512; k += 64) {
    gCtx.beginPath();
    gCtx.moveTo(k, 0);
    gCtx.lineTo(k, 512);
    gCtx.stroke();
    gCtx.beginPath();
    gCtx.moveTo(0, k);
    gCtx.lineTo(512, k);
    gCtx.stroke();

    grCtx.beginPath();
    grCtx.moveTo(k, 0);
    grCtx.lineTo(k, 512);
    grCtx.stroke();
    grCtx.beginPath();
    grCtx.moveTo(0, k);
    grCtx.lineTo(512, k);
    grCtx.stroke();
  }

  const graniteFloorMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(gCanvas), 2, 28, true),
    roughnessMap: configureTexture(new THREE.CanvasTexture(grCanvas), 2, 28, false),
    roughness: 0.75,
    metalness: 0.12,
    envMapIntensity: 1.25,
  });

  // 5. Tactile yellow blind path
  const [tacCanvas, tacCtx] = makeCanvas(128, 256);
  tacCtx.fillStyle = '#eab308';
  tacCtx.fillRect(0, 0, 128, 256);
  for (let y = 12; y < 256; y += 32) {
    for (let x = 14; x < 128; x += 26) {
      tacCtx.fillStyle = '#facc15';
      tacCtx.fillRect(x, y, 10, 18);
      tacCtx.fillStyle = '#a16207';
      tacCtx.fillRect(x + 2, y + 18, 10, 3);
    }
  }
  const tactileYellowMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(tacCanvas), 1, 90, true),
    roughness: 0.55,
    metalness: 0.05,
  });

  // 6. Concrete slab track bed with sleepers
  const [trCanvas, trCtx] = makeCanvas(512, 512);
  trCtx.fillStyle = '#25282e';
  trCtx.fillRect(0, 0, 512, 512);
  // Central drainage channel
  trCtx.fillStyle = '#181a1f';
  trCtx.fillRect(228, 0, 56, 512);
  // Concrete sleeper blocks every 64px (~0.625m)
  for (let y = 0; y < 512; y += 64) {
    trCtx.fillStyle = '#40454e';
    trCtx.fillRect(46, y + 10, 174, 28);
    trCtx.fillRect(292, y + 10, 174, 28);
    trCtx.fillStyle = '#2d3138';
    trCtx.fillRect(46, y + 38, 174, 6);
    trCtx.fillRect(292, y + 38, 174, 6);
    // Pandrol clips
    trCtx.fillStyle = '#5c4d3c';
    trCtx.fillRect(102, y + 16, 18, 16);
    trCtx.fillRect(392, y + 16, 18, 16);
  }
  const trackBedMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(trCanvas), 1, 140, true),
    roughness: 0.9,
    metalness: 0.08,
  });

  // 7. Polished steel railheads
  const railSteelMat = new THREE.MeshStandardMaterial({
    color: '#c2ccd6',
    metalness: 0.92,
    roughness: 0.2,
    envMapIntensity: 1.6,
  });

  const thirdRailMat = new THREE.MeshStandardMaterial({
    color: '#d97706',
    metalness: 0.4,
    roughness: 0.45,
  });

  const catenaryWireMat = new THREE.MeshStandardMaterial({
    color: '#9fb0c4',
    metalness: 0.85,
    roughness: 0.25,
  });

  const psdGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#bde0f5',
    transparent: true,
    opacity: 0.26,
    roughness: 0.06,
    metalness: 0.1,
    reflectivity: 0.9,
    ior: 1.5,
    depthWrite: false,
  });

  const psdSteelMat = new THREE.MeshStandardMaterial({
    color: '#b8c0ca',
    metalness: 0.86,
    roughness: 0.24,
    envMapIntensity: 1.4,
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#8bb8d6',
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.15,
    reflectivity: 0.95,
    depthWrite: false,
  });

  const tunnelWorkLightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 1.85, 1.05),
  });

  const tunnelExitGreenMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.35, 2.2, 0.85),
  });

  const stationCeilingMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.42,
    metalness: 0.25,
  });

  const ceilingLedMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.1, 2.25, 2.5),
  });

  return {
    shieldTunnelMat,
    boxTunnelMat,
    viaductConcreteMat,
    graniteFloorMat,
    tactileYellowMat,
    trackBedMat,
    railSteelMat,
    thirdRailMat,
    catenaryWireMat,
    psdGlassMat,
    psdSteelMat,
    windowGlassMat,
    tunnelWorkLightMat,
    tunnelExitGreenMat,
    stationCeilingMat,
    ceilingLedMat,
  };
}

/**
 * Generates brushed-metal + line livery PBR texture for a train side flank.
 */
export function createTrainSideTexture(line: MetroLine): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = line.rollingStock.bodyColor;
  ctx.fillRect(0, 0, 1024, 256);

  // Fine brushed stainless-steel horizontal micro-grain
  for (let y = 0; y < 256; y += 2) {
    const a = 0.02 + Math.random() * 0.04;
    ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(15,23,42,${a})`;
    ctx.fillRect(0, y, 1024, 1);
  }

  // Dark upper window band
  ctx.fillStyle = '#18202c';
  ctx.fillRect(0, 48, 1024, 94);

  // Signature Beijing Subway color waist stripe
  ctx.fillStyle = line.rollingStock.stripeColor;
  ctx.fillRect(0, 148, 1024, 24);

  // Subtle lower skirt shadow
  const grad = ctx.createLinearGradient(0, 210, 0, 256);
  grad.addColorStop(0, 'rgba(15,23,42,0)');
  grad.addColorStop(1, 'rgba(15,23,42,0.38)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 210, 1024, 46);

  // Line emblem & badge
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 18px "Microsoft YaHei", sans-serif';
  ctx.fillText(`北京地铁 ${line.shortName}`, 32, 198);

  return configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true);
}

/**
 * Crisp Beijing Subway station signboard texture (used on PSD fascia & platform columns).
 */
export function createStationSignTexture(
  station: MetroStation,
  line: MetroLine,
  prevName: string,
  nextName: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 1024, 256);

  // Top line color bar
  ctx.fillStyle = line.color;
  ctx.fillRect(0, 0, 1024, 26);
  ctx.fillRect(0, 242, 1024, 14);

  // Line badge pill on left
  ctx.fillStyle = line.color;
  ctx.beginPath();
  ctx.roundRect(36, 56, 150, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(line.shortName, 111, 99);

  // Station Chinese + English name centered
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 64px "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(station.name, 540, 120);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 28px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(station.enName, 540, 165);

  // Previous / Next directional hints
  ctx.font = '500 24px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  if (prevName) ctx.fillText(`← ${prevName}`, 40, 214);
  ctx.textAlign = 'right';
  if (nextName) ctx.fillText(`${nextName} →`, 984, 214);

  return configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true);
}

/**
 * Overhead Platform PIDS (Passenger Information Display System) texture.
 */
export function createPidsTexture(line: MetroLine, station: MetroStation, nextTerminal: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, 512, 192);

  // Border frame
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 186);

  // Header bar in line color
  ctx.fillStyle = line.color;
  ctx.fillRect(10, 10, 492, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
  ctx.fillText(`${line.name}  开往 ${nextTerminal}`, 22, 39);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
  ctx.fillText(`本站: ${station.name}`, 24, 92);

  ctx.fillStyle = '#facc15';
  ctx.font = '600 22px "Microsoft YaHei", sans-serif';
  ctx.fillText('本次列车  即将进站 / Arriving', 24, 134);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px "Microsoft YaHei", sans-serif';
  ctx.fillText('下次列车  约 2 分 30 秒 · 请站在黄线内候车', 24, 168);

  return configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true);
}

/**
 * Dynamic above-door LCD route strip inside passenger cars.
 */
export function createInCarRouteStripTexture(line: MetroLine, currentIdx: number, nextIdx: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 128);
  ctx.fillStyle = '#0c1322';
  ctx.fillRect(0, 0, 1024, 128);

  ctx.fillStyle = line.color;
  ctx.fillRect(0, 0, 1024, 10);

  const stations = line.stations;
  const maxShow = 9;
  const start = Math.max(0, Math.min(stations.length - maxShow, currentIdx - 2));
  const slice = stations.slice(start, start + maxShow);

  // Line bar
  ctx.fillStyle = line.color;
  ctx.fillRect(56, 56, 912, 8);

  slice.forEach((st, i) => {
    const absIdx = start + i;
    const x = 64 + (i / Math.max(1, slice.length - 1)) * 896;
    const isNext = absIdx === nextIdx;
    const isCurr = absIdx === currentIdx;

    ctx.beginPath();
    ctx.arc(x, 60, isNext ? 11 : 8, 0, Math.PI * 2);
    ctx.fillStyle = isNext ? '#22c55e' : isCurr ? '#facc15' : '#e2e8f0';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = line.color;
    ctx.stroke();

    ctx.fillStyle = isNext ? '#4ade80' : isCurr ? '#fde047' : '#cbd5e1';
    ctx.font = `${isNext || isCurr ? 'bold ' : ''}18px "Microsoft YaHei", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(st.name.slice(0, 5), x, i % 2 === 0 ? 36 : 102);
  });

  return configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true);
}
