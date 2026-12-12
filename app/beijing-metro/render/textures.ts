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
 * Generates an atmospheric dusk/tunnel reflection cubemap via PMREMGenerator so steel rails,
 * train aluminum flanks, granite floors, and glass doors reflect realistic highlights.
 */
export function createMetroEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#131c2e');

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(30, 16, 12),
    new THREE.MeshBasicMaterial({ color: '#3b4f73', side: THREE.BackSide })
  );
  envScene.add(skyDome);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 50),
    new THREE.MeshBasicMaterial({ color: '#141923', side: THREE.DoubleSide })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4;
  envScene.add(floor);

  // Warm sunset horizon glow + cool overhead station luminaires
  const stripGeo = new THREE.PlaneGeometry(34, 0.9);
  const coolWhite = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.75, 3.0), side: THREE.DoubleSide });
  const warmHorizon = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.55, 0.85), side: THREE.DoubleSide });

  for (const z of [-7, 0, 7]) {
    const s = new THREE.Mesh(stripGeo, coolWhite);
    s.position.set(0, 9, z);
    s.rotation.x = Math.PI / 2;
    envScene.add(s);
  }
  for (const x of [-12, 12]) {
    const sideLight = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 34), warmHorizon);
    sideLight.position.set(x, 2, 0);
    sideLight.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    envScene.add(sideLight);
  }

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

export interface MaterialBundle {
  shieldTunnelMat: THREE.MeshStandardMaterial;
  boxTunnelMat: THREE.MeshStandardMaterial;
  viaductConcreteMat: THREE.MeshStandardMaterial;
  ceramicTileWallMat: THREE.MeshStandardMaterial;
  graniteFloorMat: THREE.MeshStandardMaterial;
  tactileYellowMat: THREE.MeshStandardMaterial;
  ballastBedMat: THREE.MeshStandardMaterial;
  sleeperConcreteMat: THREE.MeshStandardMaterial;
  railSteelMat: THREE.MeshStandardMaterial;
  thirdRailMat: THREE.MeshStandardMaterial;
  catenaryWireMat: THREE.MeshStandardMaterial;
  psdGlassMat: THREE.MeshPhysicalMaterial;
  psdSteelMat: THREE.MeshStandardMaterial;
  windowGlassMat: THREE.MeshPhysicalMaterial;
  tunnelWorkLightMat: THREE.MeshBasicMaterial;
  tunnelExitGreenMat: THREE.MeshBasicMaterial;
  stationCeilingMat: THREE.MeshStandardMaterial;
  canopyMetalMat: THREE.MeshStandardMaterial;
  ceilingLedMat: THREE.MeshBasicMaterial;
  buildingFacadeMat: THREE.MeshStandardMaterial;
  urbanGroundMat: THREE.MeshStandardMaterial;
  posterMats: THREE.MeshBasicMaterial[];
}

export function createMaterialBundle(): MaterialBundle {
  // 1. Precast concrete shield tunnel ring texture
  const [tCanvas, tCtx] = makeCanvas(1024, 1024);
  const [tbCanvas, tbCtx] = makeCanvas(1024, 1024);
  tCtx.fillStyle = '#3b4048';
  tCtx.fillRect(0, 0, 1024, 1024);
  tbCtx.fillStyle = '#888888';
  tbCtx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 7000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 2 + Math.random() * 10;
    const v = 42 + Math.floor(Math.random() * 34);
    tCtx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.2)`;
    tCtx.beginPath();
    tCtx.arc(x, y, r, 0, Math.PI * 2);
    tCtx.fill();
    const bv = 105 + Math.floor(Math.random() * 55);
    tbCtx.fillStyle = `rgba(${bv},${bv},${bv},0.18)`;
    tbCtx.fillRect(x, y, r * 0.7, r * 0.7);
  }

  for (let r = 0; r < 4; r++) {
    const y = r * 256;
    tCtx.fillStyle = '#1e2126';
    tCtx.fillRect(0, y, 1024, 8);
    tCtx.fillStyle = '#515862';
    tCtx.fillRect(0, y + 8, 1024, 3);
    tbCtx.fillStyle = '#181818';
    tbCtx.fillRect(0, y, 1024, 8);

    const offset = (r % 2) * 85;
    for (let s = 0; s < 6; s++) {
      const sx = (s * 170 + offset) % 1024;
      tCtx.fillStyle = '#22262c';
      tCtx.fillRect(sx, y, 5, 256);
      tbCtx.fillStyle = '#222222';
      tbCtx.fillRect(sx, y, 5, 256);
      for (const by of [y + 64, y + 192]) {
        tCtx.fillStyle = '#191c22';
        tCtx.fillRect((sx + 16) % 1024, by, 14, 10);
      }
    }
  }
  for (const bx of [190, 834]) {
    tCtx.fillStyle = '#1c222a';
    tCtx.fillRect(bx - 16, 0, 32, 1024);
    for (let c = -9; c <= 9; c += 9) {
      tCtx.fillStyle = '#333b48';
      tCtx.fillRect(bx + c - 2, 0, 4, 1024);
    }
  }

  const shieldTunnelMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(tCanvas), 1, 6, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(tbCanvas), 1, 6, false),
    bumpScale: 0.055,
    roughness: 0.85,
    metalness: 0.08,
    side: THREE.BackSide,
  });

  // 2. Box cut-and-cover tunnel concrete
  const [bxCanvas, bxCtx] = makeCanvas(512, 512);
  bxCtx.fillStyle = '#383d45';
  bxCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    bxCtx.fillStyle = '#252930';
    bxCtx.fillRect(0, y, 512, 3);
    for (let x = 0; x < 512; x += 128) {
      bxCtx.fillRect(x, y, 2, 64);
    }
  }
  const boxTunnelMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(bxCanvas), 2, 12, true),
    roughness: 0.86,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  // 3. Beveled White/Light-Grey Subway Ceramic Tile Wall (signature crisp metro station tiles!)
  const [tileC, tileCtx] = makeCanvas(512, 512);
  const [tileB, tileBCtx] = makeCanvas(512, 512);
  tileCtx.fillStyle = '#cfd6df';
  tileCtx.fillRect(0, 0, 512, 512);
  tileBCtx.fillStyle = '#d8d8d8';
  tileBCtx.fillRect(0, 0, 512, 512);
  const tw = 64;
  const th = 32;
  for (let row = 0; row < 512 / th; row++) {
    const y = row * th;
    const shift = (row % 2) * (tw / 2);
    for (let col = -1; col <= 512 / tw; col++) {
      const x = col * tw + shift;
      const shade = 216 + Math.floor(Math.random() * 20);
      tileCtx.fillStyle = `rgb(${shade},${shade + 3},${shade + 7})`;
      tileCtx.fillRect(x + 2, y + 2, tw - 4, th - 4);
      // subtle top highlight bevel
      tileCtx.fillStyle = 'rgba(255,255,255,0.42)';
      tileCtx.fillRect(x + 2, y + 2, tw - 4, 3);
      // grout shadow
      tileCtx.fillStyle = '#7d8590';
      tileCtx.fillRect(x, y, tw, 2);
      tileCtx.fillRect(x, y, 2, th);

      tileBCtx.fillStyle = '#383838';
      tileBCtx.fillRect(x, y, tw, 2);
      tileBCtx.fillRect(x, y, 2, th);
    }
  }
  const ceramicTileWallMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(tileC), 24, 3, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(tileB), 24, 3, false),
    bumpScale: 0.025,
    roughness: 0.24,
    metalness: 0.1,
    envMapIntensity: 1.35,
  });

  // 4. Polished speckled Beijing granite floor (high specular reflection!)
  const [gCanvas, gCtx] = makeCanvas(512, 512);
  const [grCanvas, grCtx] = makeCanvas(512, 512);
  gCtx.fillStyle = '#8b919a';
  gCtx.fillRect(0, 0, 512, 512);
  grCtx.fillStyle = '#363636'; // glossy polished stone!
  grCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 10000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const tone = Math.random();
    gCtx.fillStyle = tone < 0.35 ? 'rgba(40,44,52,0.55)' : tone < 0.7 ? 'rgba(225,229,235,0.52)' : 'rgba(130,136,144,0.45)';
    gCtx.fillRect(x, y, 2, 2);
  }
  gCtx.strokeStyle = 'rgba(42,48,56,0.7)';
  gCtx.lineWidth = 2;
  grCtx.strokeStyle = '#d4d4d4';
  grCtx.lineWidth = 3;
  for (let k = 0; k <= 512; k += 64) {
    gCtx.beginPath(); gCtx.moveTo(k, 0); gCtx.lineTo(k, 512); gCtx.stroke();
    gCtx.beginPath(); gCtx.moveTo(0, k); gCtx.lineTo(512, k); gCtx.stroke();
    grCtx.beginPath(); grCtx.moveTo(k, 0); grCtx.lineTo(k, 512); grCtx.stroke();
    grCtx.beginPath(); grCtx.moveTo(0, k); grCtx.lineTo(512, k); grCtx.stroke();
  }

  const graniteFloorMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(gCanvas), 2, 28, true),
    roughnessMap: configureTexture(new THREE.CanvasTexture(grCanvas), 2, 28, false),
    roughness: 0.65,
    metalness: 0.16,
    envMapIntensity: 1.5,
  });

  // 5. Tactile yellow blind path
  const [tacCanvas, tacCtx] = makeCanvas(128, 256);
  tacCtx.fillStyle = '#eab308';
  tacCtx.fillRect(0, 0, 128, 256);
  for (let y = 12; y < 256; y += 32) {
    for (let x = 14; x < 128; x += 26) {
      tacCtx.fillStyle = '#facc15';
      tacCtx.fillRect(x, y, 10, 18);
      tacCtx.fillStyle = '#92400e';
      tacCtx.fillRect(x + 2, y + 18, 10, 3);
    }
  }
  const tactileYellowMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(tacCanvas), 1, 90, true),
    roughness: 0.52,
    metalness: 0.05,
  });

  // 6. Crushed-Stone Ballast & Trackbed Texture
  const [balC, balCtx] = makeCanvas(512, 512);
  const [balB, balBCtx] = makeCanvas(512, 512);
  balCtx.fillStyle = '#25282e';
  balCtx.fillRect(0, 0, 512, 512);
  balBCtx.fillStyle = '#707070';
  balBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const sz = 2 + Math.random() * 5;
    const g = 34 + Math.floor(Math.random() * 48);
    balCtx.fillStyle = `rgb(${g},${g + 2},${g + 4})`;
    balCtx.fillRect(x, y, sz, sz * 0.85);
    const bg = 60 + Math.floor(Math.random() * 140);
    balBCtx.fillStyle = `rgb(${bg},${bg},${bg})`;
    balBCtx.fillRect(x, y, sz, sz * 0.85);
  }
  const ballastBedMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(balC), 2, 160, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(balB), 2, 160, false),
    bumpScale: 0.06,
    roughness: 0.94,
    metalness: 0.04,
  });

  const sleeperConcreteMat = new THREE.MeshStandardMaterial({
    color: '#5a606a',
    roughness: 0.88,
    metalness: 0.06,
  });

  const viaductConcreteMat = new THREE.MeshStandardMaterial({
    color: '#6b727d',
    roughness: 0.84,
    metalness: 0.08,
  });

  // 7. Glossy steel railheads & guideways
  const railSteelMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    metalness: 0.94,
    roughness: 0.16,
    envMapIntensity: 1.85,
  });

  const thirdRailMat = new THREE.MeshStandardMaterial({
    color: '#b4bcc7',
    metalness: 0.86,
    roughness: 0.25,
    envMapIntensity: 1.4,
  });

  const catenaryWireMat = new THREE.MeshStandardMaterial({
    color: '#9fb0c4',
    metalness: 0.85,
    roughness: 0.25,
  });

  const psdGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#cce8fa',
    transparent: true,
    opacity: 0.24,
    roughness: 0.05,
    metalness: 0.1,
    reflectivity: 0.92,
    ior: 1.5,
    depthWrite: false,
  });

  const psdSteelMat = new THREE.MeshStandardMaterial({
    color: '#c2cad4',
    metalness: 0.86,
    roughness: 0.22,
    envMapIntensity: 1.45,
  });

  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#9ac5e0',
    transparent: true,
    opacity: 0.28,
    roughness: 0.06,
    metalness: 0.18,
    reflectivity: 0.95,
    depthWrite: false,
  });

  const tunnelWorkLightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.4, 1.15, 0.78),
  });

  const tunnelExitGreenMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.25, 1.35, 0.55),
  });

  const stationCeilingMat = new THREE.MeshStandardMaterial({
    color: '#9aa4b2',
    roughness: 0.68,
    metalness: 0.18,
  });

  const canopyMetalMat = new THREE.MeshStandardMaterial({
    color: '#8f9aa8',
    roughness: 0.55,
    metalness: 0.35,
    envMapIntensity: 0.95,
  });

  const ceilingLedMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.15, 1.2, 1.28),
  });

  // 8. Urban Ground Road/Block Texture & Illuminated City Building Facade Texture
  const [ugC, ugCtx] = makeCanvas(512, 512);
  ugCtx.fillStyle = '#181e28';
  ugCtx.fillRect(0, 0, 512, 512);
  ugCtx.strokeStyle = '#252e3d';
  ugCtx.lineWidth = 6;
  for (let k = 0; k < 512; k += 128) {
    ugCtx.beginPath(); ugCtx.moveTo(k, 0); ugCtx.lineTo(k, 512); ugCtx.stroke();
    ugCtx.beginPath(); ugCtx.moveTo(0, k); ugCtx.lineTo(512, k); ugCtx.stroke();
  }
  const urbanGroundMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(ugC), 40, 40, true),
    roughness: 0.95,
    metalness: 0.04,
  });

  const [bfC, bfCtx] = makeCanvas(256, 512);
  bfCtx.fillStyle = '#1a2230';
  bfCtx.fillRect(0, 0, 256, 512);
  for (let y = 12; y < 500; y += 20) {
    for (let x = 10; x < 246; x += 22) {
      const lit = Math.random() < 0.36;
      bfCtx.fillStyle = lit
        ? Math.random() < 0.7 ? 'rgba(253, 224, 150, 0.75)' : 'rgba(186, 230, 253, 0.65)'
        : 'rgba(15, 23, 42, 0.9)';
      bfCtx.fillRect(x, y, 12, 11);
    }
  }
  const buildingFacadeMat = new THREE.MeshStandardMaterial({
    map: configureTexture(new THREE.CanvasTexture(bfC), 2, 3, true),
    roughness: 0.75,
    metalness: 0.15,
  });

  // 8. Illuminated Beijing Cultural / City Poster Lightboxes on station walls
  const posterThemes = [
    { bg: '#13312d', fg: '#facc15', title: '故宫博物院 · 紫禁之巅', sub: 'THE PALACE MUSEUM · BEIJING' },
    { bg: '#1e1b4b', fg: '#38bdf8', title: '中轴线世界文化遗产', sub: 'BEIJING CENTRAL AXIS' },
    { bg: '#3b1518', fg: '#fb923c', title: '京剧国粹 · 梅兰芳大剧院', sub: 'PEKING OPERA HERITAGE' },
  ];
  const posterMats = posterThemes.map((p) => {
    const [pc, pctx] = makeCanvas(512, 768);
    pctx.fillStyle = p.bg;
    pctx.fillRect(0, 0, 512, 768);
    const grad = pctx.createRadialGradient(256, 300, 20, 256, 320, 280);
    grad.addColorStop(0, p.fg);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    pctx.globalAlpha = 0.28;
    pctx.fillStyle = grad;
    pctx.fillRect(0, 0, 512, 768);
    pctx.globalAlpha = 1;

    // Architectural graphic motif
    pctx.strokeStyle = p.fg;
    pctx.lineWidth = 5;
    pctx.strokeRect(24, 24, 464, 720);
    pctx.beginPath();
    pctx.arc(256, 310, 125, 0, Math.PI * 2);
    pctx.stroke();

    pctx.fillStyle = '#f8fafc';
    pctx.font = 'bold 36px "Microsoft YaHei", sans-serif';
    pctx.textAlign = 'center';
    pctx.fillText(p.title, 256, 560);
    pctx.fillStyle = p.fg;
    pctx.font = 'bold 20px sans-serif';
    pctx.fillText(p.sub, 256, 615);
    return new THREE.MeshBasicMaterial({ map: configureTexture(new THREE.CanvasTexture(pc), 1, 1, true) });
  });

  return {
    shieldTunnelMat,
    boxTunnelMat,
    viaductConcreteMat,
    ceramicTileWallMat,
    graniteFloorMat,
    tactileYellowMat,
    ballastBedMat,
    sleeperConcreteMat,
    railSteelMat,
    thirdRailMat,
    catenaryWireMat,
    psdGlassMat,
    psdSteelMat,
    windowGlassMat,
    tunnelWorkLightMat,
    tunnelExitGreenMat,
    stationCeilingMat,
    canopyMetalMat,
    ceilingLedMat,
    buildingFacadeMat,
    urbanGroundMat,
    posterMats,
  };
}

export function createTrainSideTexture(line: MetroLine): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = line.rollingStock.bodyColor;
  ctx.fillRect(0, 0, 1024, 256);

  for (let y = 0; y < 256; y += 2) {
    const a = 0.02 + Math.random() * 0.04;
    ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(15,23,42,${a})`;
    ctx.fillRect(0, y, 1024, 1);
  }

  // Dark upper window band
  ctx.fillStyle = '#141a24';
  ctx.fillRect(0, 44, 1024, 98);

  // Signature Beijing Subway color waist stripe
  ctx.fillStyle = line.rollingStock.stripeColor;
  ctx.fillRect(0, 148, 1024, 24);

  const grad = ctx.createLinearGradient(0, 210, 0, 256);
  grad.addColorStop(0, 'rgba(15,23,42,0)');
  grad.addColorStop(1, 'rgba(15,23,42,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 210, 1024, 46);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 18px "Microsoft YaHei", sans-serif';
  ctx.fillText(`北京地铁 ${line.shortName}`, 32, 198);

  return configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true);
}

export function createStationSignTexture(
  station: MetroStation,
  line: MetroLine,
  prevName: string,
  nextName: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  // Crisp deep Beijing Metro enamel navy/charcoal plaque
  ctx.fillStyle = '#0f1c38';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 1012, 244);

  ctx.fillStyle = line.color;
  ctx.fillRect(14, 14, 996, 18);

  ctx.fillStyle = line.color;
  ctx.beginPath();
  ctx.roundRect(38, 58, 146, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(line.shortName, 111, 101);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 68px "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(station.name, 540, 122);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 28px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(station.enName, 540, 168);

  ctx.font = '500 24px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.textAlign = 'left';
  if (prevName) ctx.fillText(`← ${prevName}`, 42, 218);
  ctx.textAlign = 'right';
  if (nextName) ctx.fillText(`${nextName} →`, 982, 218);

  return configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true);
}

export function createPidsTexture(line: MetroLine, station: MetroStation, nextTerminal: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 186);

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
