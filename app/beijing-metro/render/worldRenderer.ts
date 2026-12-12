import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { BeijingSubwayDataset, CameraMode, MetroLine, QualityPreset, SimTrain } from '../types/metro';
import type { MetroScheduleEngine } from '../sim/scheduleEngine';
import { sampleTrackPose, TRACK_HALF_SEPARATION_M, type BuiltLineTrack, type StationTrackPlacement } from '../sim/trackBuilder';
import {
  createMaterialBundle,
  createMetroEnvMap,
  createPidsTexture,
  createStationSignTexture,
  type MaterialBundle,
} from './textures';
import { buildDetailedTrainRig, updateDetailedTrainRig, type AnimatedTrainRig } from './trainMesh';

interface StationPsdRig {
  stationIndex: number;
  distanceM: number;
  doorsPlus: THREE.Mesh[];
  doorsMinus: THREE.Mesh[];
}

export interface PickResult {
  type: 'train' | 'station';
  id: string;
  lineId: string;
  stationName?: string;
}

export class MetroWorldRenderer {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private mats: MaterialBundle;

  private networkGroup = new THREE.Group();
  private detailGroup = new THREE.Group();
  private activeTrainGroup = new THREE.Group();
  private nearbyTrainsGroup = new THREE.Group();

  private dataset: BeijingSubwayDataset;
  private engine: MetroScheduleEngine;

  // Overview Instanced Trains
  private fleetMesh!: THREE.InstancedMesh;
  private fleetTrainIds: string[] = [];
  private stationPickMeshes: THREE.Mesh[] = [];
  private dummyObj = new THREE.Object3D();

  // Active detailed train rig
  private focusedTrainId: string | null = null;
  private focusedRig: AnimatedTrainRig | null = null;
  private nearbyRigs = new Map<string, { group: THREE.Group; lineId: string }>();

  // Streamed detail bubble state
  private builtDetailLineId: string | null = null;
  private builtDetailCenterDist = -999999;
  private detailDisposables: { dispose: () => void }[] = [];
  private stationPsdRigs: StationPsdRig[] = [];

  // Camera state
  public cameraMode: CameraMode = 'overview';
  public passengerPreset: 'window' | 'door' | 'aisle' = 'window';
  public platformViewStationIdx = 0;

  private overviewTarget = new THREE.Vector3(0, 0, 0);
  private overviewYaw = 0.38;
  private overviewPitch = 0.88; // radians above horizontal
  private overviewDist = 22000;

  private interiorYawOffset = 0;
  private interiorPitchOffset = 0;
  private chaseYawOffset = 0.28;
  private chasePitchOffset = 0.24;
  private chaseDist = 36;

  private isDragging = false;
  private dragButton = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private raycaster = new THREE.Raycaster();
  private onPick?: (pick: PickResult) => void;

  // Ambient / Directional sky lighting (modulated by underground vs elevated!)
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private ambientLight: THREE.AmbientLight;
  private fog: THREE.FogExp2;

  constructor(
    container: HTMLElement,
    dataset: BeijingSubwayDataset,
    engine: MetroScheduleEngine,
    onPick?: (pick: PickResult) => void
  ) {
    this.container = container;
    this.dataset = dataset;
    this.engine = engine;
    this.onPick = onPick;

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#04070e');
    this.fog = new THREE.FogExp2('#04070e', 0.000018);
    this.scene.fog = this.fog;

    const envMap = createMetroEnvMap(this.renderer);
    this.scene.environment = envMap;

    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.25, 130000);
    this.mats = createMaterialBundle();

    this.ambientLight = new THREE.AmbientLight('#8aa2c8', 0.35);
    this.hemiLight = new THREE.HemisphereLight('#b5d0f2', '#1c2432', 0.65);
    this.sunLight = new THREE.DirectionalLight('#fff5e4', 1.4);
    this.sunLight.position.set(8000, 14000, 6000);
    this.scene.add(this.ambientLight, this.hemiLight, this.sunLight);

    this.scene.add(this.networkGroup, this.detailGroup, this.activeTrainGroup, this.nearbyTrainsGroup);

    // Post-processing pipeline with UnrealBloomPass
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.36, 0.32, 0.88);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.buildBeijingCityContext();
    this.buildNetworkOverview();
    this.bindEvents();
  }

  public setQuality(q: QualityPreset): void {
    const dpr = q === 'ultra' ? Math.min(window.devicePixelRatio, 2) : q === 'high' ? 1.5 : 1;
    this.renderer.setPixelRatio(dpr);
    this.bloomPass.enabled = q !== 'balanced';
    this.handleResize();
  }

  public setFocusTrain(trainId: string | null): void {
    if (this.focusedTrainId === trainId) return;
    this.focusedTrainId = trainId;
    if (this.focusedRig) {
      this.activeTrainGroup.remove(this.focusedRig.root);
      this.focusedRig.dispose();
      this.focusedRig = null;
    }
    this.interiorYawOffset = 0;
    this.interiorPitchOffset = 0;

    if (!trainId) return;
    const train = this.engine.trains.find((t) => t.id === trainId);
    if (!train) return;
    const line = this.engine.linesById.get(train.lineId);
    if (!line) return;

    this.focusedRig = buildDetailedTrainRig(line, this.mats);
    this.activeTrainGroup.add(this.focusedRig.root);
    this.ensureDetailBubble(train.lineId, train.distanceM, true);
  }

  public setCameraMode(mode: CameraMode, stationIdx?: number): void {
    this.cameraMode = mode;
    if (stationIdx !== undefined) this.platformViewStationIdx = stationIdx;
    this.interiorYawOffset = 0;
    this.interiorPitchOffset = 0;
  }

  public flyOverviewTo(x: number, z: number, dist = 6500): void {
    this.cameraMode = 'overview';
    this.overviewTarget.set(x, 0, z);
    this.overviewDist = dist;
  }

  private buildBeijingCityContext(): void {
    // Subtle dark architectural ground plane
    const groundGeo = new THREE.PlaneGeometry(140000, 140000);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#060a12',
      roughness: 0.94,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.35;
    this.networkGroup.add(ground);

    // Subtle Beijing architectural grid & Ring Roads (2nd, 3rd, 4th, 5th Ring)
    const ringMat = new THREE.LineBasicMaterial({ color: '#1b2942', transparent: true, opacity: 0.52 });
    const rings = [
      { rx: 4300, rz: 3600 }, // 2nd Ring
      { rx: 7100, rz: 6600 }, // 3rd Ring
      { rx: 9800, rz: 9400 }, // 4th Ring
      { rx: 14800, rz: 14200 }, // 5th Ring
    ];
    for (const r of rings) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        // Slightly squarish superellipse matching Beijing's rectangular ring roads
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.58) * r.rx;
        const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.58) * r.rz;
        pts.push(new THREE.Vector3(sx, -0.1, sz));
      }
      this.networkGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
    }

    // Chang'an Avenue & Central North-South Axis
    const axisMat = new THREE.LineBasicMaterial({ color: '#2b3e5e', transparent: true, opacity: 0.6 });
    const ewPts = [new THREE.Vector3(-26000, 0, 0), new THREE.Vector3(28000, 0, 0)];
    const nsPts = [new THREE.Vector3(0, 0, -24000), new THREE.Vector3(0, 0, 22000)];
    this.networkGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ewPts), axisMat));
    this.networkGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(nsPts), axisMat));

    // Forbidden City (故宫) architectural footprint just north of Tiananmen (0, 0)
    const palaceMat = new THREE.MeshStandardMaterial({
      color: '#3f221b',
      emissive: '#4a1d12',
      emissiveIntensity: 0.35,
      roughness: 0.8,
    });
    const palace = new THREE.Mesh(new THREE.BoxGeometry(750, 6, 960), palaceMat);
    palace.position.set(0, 2.5, -1050);
    this.networkGroup.add(palace);

    // CBD Skyscraper cluster around Guomao (China Zun 528m + CCTV HQ silhouette)
    const cbdMat = new THREE.MeshStandardMaterial({
      color: '#172236',
      emissive: '#0e1b30',
      emissiveIntensity: 0.5,
      metalness: 0.7,
      roughness: 0.3,
    });
    const chinaZun = new THREE.Mesh(new THREE.CylinderGeometry(28, 38, 528, 12), cbdMat);
    chinaZun.position.set(5700, 264, -150);
    const cctv = new THREE.Mesh(new THREE.BoxGeometry(110, 234, 110), cbdMat);
    cctv.position.set(5450, 117, -420);
    this.networkGroup.add(chinaZun, cctv);
  }

  private buildNetworkOverview(): void {
    // 27 glowing 3D subway line ribbons + station nodes
    const stationGeo = new THREE.CylinderGeometry(42, 42, 16, 16);
    const xferRingGeo = new THREE.RingGeometry(56, 78, 24);
    xferRingGeo.rotateX(-Math.PI / 2);

    const seenStationCoords = new Set<string>();

    for (const [lineId, track] of Array.from(this.engine.tracks.entries())) {
      const line = track.line;
      const lineColor = new THREE.Color(line.color);

      // Build glowing tube/ribbon for overview
      const pts = track.samples.map((s: { x: number; y: number; z: number }) => new THREE.Vector3(s.x, s.y, s.z));
      const curve = new THREE.CatmullRomCurve3(pts, track.isClosedLoop);
      const segs = Math.min(480, Math.max(80, track.samples.length * 2));
      const tubeGeo = new THREE.TubeGeometry(curve, segs, 14, 5, track.isClosedLoop);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: lineColor,
        transparent: true,
        opacity: 0.85,
      });
      this.networkGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      // Station beacon nodes
      for (const pl of track.stationPlacements) {
        const key = `${Math.round(pl.x / 20)}_${Math.round(pl.z / 20)}`;
        const stMat = new THREE.MeshBasicMaterial({
          color: pl.station.isOpen ? '#f8fafc' : '#64748b',
        });
        const marker = new THREE.Mesh(stationGeo, stMat);
        marker.position.set(pl.x, pl.y + 8, pl.z);
        marker.userData = { pickType: 'station', id: pl.station.id, lineId, stationName: pl.station.name };
        this.networkGroup.add(marker);
        this.stationPickMeshes.push(marker);

        if (pl.station.transfers.length > 1 && !seenStationCoords.has(key)) {
          seenStationCoords.add(key);
          const ringMat = new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide });
          const ring = new THREE.Mesh(xferRingGeo, ringMat);
          ring.position.set(pl.x, pl.y + 18, pl.z);
          this.networkGroup.add(ring);
        }
      }
    }

    // InstancedMesh for ALL ~220+ live trains on the overview map
    const count = Math.max(1, this.engine.trains.length);
    const fleetGeo = new THREE.BoxGeometry(22, 16, 115);
    const fleetMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    this.fleetMesh = new THREE.InstancedMesh(fleetGeo, fleetMat, count);
    this.fleetMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this.fleetTrainIds = this.engine.trains.map((t) => t.id);
    this.engine.trains.forEach((t, i) => {
      const line = this.engine.linesById.get(t.lineId);
      this.fleetMesh.setColorAt(i, new THREE.Color(line?.color ?? '#38bdf8').multiplyScalar(1.35));
    });
    if (this.fleetMesh.instanceColor) this.fleetMesh.instanceColor.needsUpdate = true;
    this.networkGroup.add(this.fleetMesh);
  }

  /**
   * Streams 1:1 photorealistic track, rails, tunnels/viaducts, and full stations
   * within ±1350m around `centerDistM` on `lineId`.
   */
  private ensureDetailBubble(lineId: string, centerDistM: number, force = false): void {
    if (!force && this.builtDetailLineId === lineId && Math.abs(centerDistM - this.builtDetailCenterDist) < 420) {
      return;
    }
    this.builtDetailLineId = lineId;
    this.builtDetailCenterDist = centerDistM;

    // Dispose previous detail bubble
    for (const d of this.detailDisposables) d.dispose();
    this.detailDisposables = [];
    this.detailGroup.clear();
    this.stationPsdRigs = [];

    const track = this.engine.tracks.get(lineId);
    if (!track) return;

    const halfWin = 1350;
    const minD = centerDistM - halfWin;
    const maxD = centerDistM + halfWin;
    const stepM = 12;

    // Collect station ranges to carve out clean station halls instead of narrow tunnel tubes
    const stationRanges = track.stationPlacements.map((pl) => ({
      pl,
      start: pl.distanceM - 82,
      end: pl.distanceM + 82,
    }));

    const isInsideStation = (d: number) => {
      for (const sr of stationRanges) {
        if (track.isClosedLoop) {
          const dd = Math.abs((((d - sr.pl.distanceM + track.totalLengthM * 1.5) % track.totalLengthM) - track.totalLengthM * 0.5));
          if (dd < 82) return true;
        } else if (d >= sr.start && d <= sr.end) {
          return true;
        }
      }
      return false;
    };

    // Build continuous dual-track bed & 4 polished steel rails along window
    const poses: ReturnType<typeof sampleTrackPose>[] = [];
    const dists: number[] = [];
    for (let d = minD; d <= maxD; d += stepM) {
      if (!track.isClosedLoop && (d < 0 || d > track.totalLengthM)) continue;
      poses.push(sampleTrackPose(track, d, 1, -TRACK_HALF_SEPARATION_M)); // centerline (lateral=0)
      dists.push(d);
    }

    if (poses.length >= 2) {
      this.buildContinuousTrackGeometry(track, poses, dists, isInsideStation);
    }

    // Build full 1:1 station halls for stations inside window
    for (let idx = 0; idx < track.stationPlacements.length; idx++) {
      const pl = track.stationPlacements[idx];
      let delta = Math.abs(pl.distanceM - centerDistM);
      if (track.isClosedLoop) {
        delta = Math.min(delta, track.totalLengthM - delta);
      }
      if (delta <= halfWin + 120) {
        this.buildStationHall(track, idx, pl);
      }
    }
  }

  private buildContinuousTrackGeometry(
    track: BuiltLineTrack,
    centerPoses: ReturnType<typeof sampleTrackPose>[],
    dists: number[],
    isInsideStation: (d: number) => boolean
  ): void {
    const line = track.line;
    const n = centerPoses.length;

    // 1. Concrete Slab Trackbed Ribbon (width 8.8m covering both ±2.35m tracks)
    const bedVerts: number[] = [];
    const bedUvs: number[] = [];
    const bedIndices: number[] = [];
    const bedHalfW = 4.4;

    // 4 Continuous Steel Rails (two per track at ±2.35m ± 0.7175m)
    const railOffsets = [
      -TRACK_HALF_SEPARATION_M - 0.7175,
      -TRACK_HALF_SEPARATION_M + 0.7175,
      TRACK_HALF_SEPARATION_M - 0.7175,
      TRACK_HALF_SEPARATION_M + 0.7175,
    ];
    const railVerts: number[][] = railOffsets.map(() => []);
    const railIndices: number[][] = railOffsets.map(() => []);

    for (let i = 0; i < n; i++) {
      const p = centerPoses[i];
      const vCoord = dists[i] * 0.2;
      bedVerts.push(p.x - p.nx * bedHalfW, p.y - 0.12, p.z - p.nz * bedHalfW);
      bedVerts.push(p.x + p.nx * bedHalfW, p.y - 0.12, p.z + p.nz * bedHalfW);
      bedUvs.push(0, vCoord, 1, vCoord);

      if (i < n - 1) {
        const b = i * 2;
        bedIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }

      // Rail strip (elevated 0.02m above bed, 0.08m wide top face + subtle sides via 2-tri strip)
      for (let r = 0; r < 4; r++) {
        const ro = railOffsets[r];
        const rx = p.x + p.nx * ro;
        const rz = p.z + p.nz * ro;
        railVerts[r].push(rx - p.nx * 0.045, p.y + 0.02, rz - p.nz * 0.045);
        railVerts[r].push(rx + p.nx * 0.045, p.y + 0.02, rz + p.nz * 0.045);
        if (i < n - 1) {
          const b = i * 2;
          railIndices[r].push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
    }

    const bedGeo = new THREE.BufferGeometry();
    bedGeo.setAttribute('position', new THREE.Float32BufferAttribute(bedVerts, 3));
    bedGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bedUvs, 2));
    bedGeo.setIndex(bedIndices);
    bedGeo.computeVertexNormals();
    this.detailDisposables.push(bedGeo);
    this.detailGroup.add(new THREE.Mesh(bedGeo, this.mats.trackBedMat));

    for (let r = 0; r < 4; r++) {
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.Float32BufferAttribute(railVerts[r], 3));
      rGeo.setIndex(railIndices[r]);
      rGeo.computeVertexNormals();
      this.detailDisposables.push(rGeo);
      this.detailGroup.add(new THREE.Mesh(rGeo, this.mats.railSteelMat));
    }

    // 2. Tunnel Vaults (Underground) & Elevated Viaducts (Above ground)
    const ringSegs = 18;
    const tunnelRadius = 5.45;
    const isBoxTunnel = line.rollingStock.tunnelStyle === 'box';

    const tunVerts: number[] = [];
    const tunUvs: number[] = [];
    const tunIndices: number[] = [];
    let tunRingCount = 0;

    const viaVerts: number[] = [];
    const viaIndices: number[] = [];
    let viaRingCount = 0;

    // Overhead catenary contact wire if needed
    const catVerts: number[] = [];

    for (let i = 0; i < n; i++) {
      const p = centerPoses[i];
      const d = dists[i];
      const inStation = isInsideStation(d);
      const isUnderground = p.y < -1.5;
      const isElevated = p.y > 2.2;

      if (line.rollingStock.power === 'overhead_catenary') {
        catVerts.push(p.x - p.nx * TRACK_HALF_SEPARATION_M, p.y + 5.15, p.z - p.nz * TRACK_HALF_SEPARATION_M);
      }

      if (isUnderground && !inStation) {
        const ringIdx = tunRingCount++;
        const vUv = d * 0.04;
        for (let k = 0; k <= ringSegs; k++) {
          const theta = -0.25 + (k / ringSegs) * (Math.PI + 0.5); // horseshoe arch from floor to floor
          let lx: number;
          let ly: number;
          if (isBoxTunnel) {
            // Rectangular box cut-and-cover profile
            const u = k / ringSegs;
            if (u < 0.25) {
              lx = -5.4;
              ly = (u / 0.25) * 5.2;
            } else if (u <= 0.75) {
              lx = -5.4 + ((u - 0.25) / 0.5) * 10.8;
              ly = 5.2;
            } else {
              lx = 5.4;
              ly = 5.2 - ((u - 0.75) / 0.25) * 5.2;
            }
          } else {
            lx = Math.cos(theta) * tunnelRadius;
            ly = 2.1 + Math.sin(theta) * (tunnelRadius * 0.88);
          }
          tunVerts.push(p.x - p.nx * lx, p.y + ly - 0.12, p.z - p.nz * lx);
          tunUvs.push(k / ringSegs, vUv);
        }

        // Connect to previous ring only if continuous (no station gap)
        if (i > 0 && !isInsideStation(dists[i - 1]) && centerPoses[i - 1].y < -1.5) {
          const stride = ringSegs + 1;
          const prevBase = (ringIdx - 1) * stride;
          const currBase = ringIdx * stride;
          for (let k = 0; k < ringSegs; k++) {
            tunIndices.push(prevBase + k, currBase + k, prevBase + k + 1);
            tunIndices.push(currBase + k, currBase + k + 1, prevBase + k + 1);
          }
        }

        // Tunnel warm work lights every ~36m + green exit signs every ~96m
        if (i % 3 === 0) {
          const side = (i / 3) % 2 === 0 ? 1 : -1;
          const lightFixture = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.14, 0.7),
            this.mats.tunnelWorkLightMat
          );
          lightFixture.position.set(p.x + p.nx * side * 4.55, p.y + 3.4, p.z + p.nz * side * 4.55);
          lightFixture.rotation.y = p.yawRad;
          this.detailGroup.add(lightFixture);
        }
        if (i % 8 === 0) {
          const exitSign = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.6), this.mats.tunnelExitGreenMat);
          exitSign.position.set(p.x + p.nx * 4.85, p.y + 1.8, p.z + p.nz * 4.85);
          exitSign.rotation.y = p.yawRad;
          this.detailGroup.add(exitSign);
        }
        // Central concrete columns in box cut-and-cover tunnels (Lines 1/2)
        if (isBoxTunnel && i % 2 === 0) {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), this.mats.viaductConcreteMat);
          col.position.set(p.x, p.y + 2.5, p.z);
          col.rotation.y = p.yawRad;
          this.detailGroup.add(col);
        }
      } else if (isElevated && !inStation) {
        // Elevated concrete viaduct parapet walls + piers
        const vIdx = viaRingCount++;
        const parapetPts = [
          [-4.8, 1.35],
          [-4.5, -1.6],
          [4.5, -1.6],
          [4.8, 1.35],
        ];
        for (const [lx, ly] of parapetPts) {
          viaVerts.push(p.x + p.nx * lx, p.y + ly, p.z + p.nz * lx);
        }
        if (i > 0 && !isInsideStation(dists[i - 1]) && centerPoses[i - 1].y > 2.2) {
          const pb = (vIdx - 1) * 4;
          const cb = vIdx * 4;
          for (let k = 0; k < 3; k++) {
            viaIndices.push(pb + k, cb + k, pb + k + 1, cb + k, cb + k + 1, pb + k + 1);
          }
        }
        if (i % 4 === 0) {
          const pierH = Math.max(2, p.y - 0.5);
          const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, pierH, 1.8), this.mats.viaductConcreteMat);
          pier.position.set(p.x, p.y - pierH * 0.5 - 1.5, p.z);
          pier.rotation.y = p.yawRad;
          this.detailGroup.add(pier);
        }
      }
    }

    if (tunIndices.length > 0) {
      const tunGeo = new THREE.BufferGeometry();
      tunGeo.setAttribute('position', new THREE.Float32BufferAttribute(tunVerts, 3));
      tunGeo.setAttribute('uv', new THREE.Float32BufferAttribute(tunUvs, 2));
      tunGeo.setIndex(tunIndices);
      tunGeo.computeVertexNormals();
      this.detailDisposables.push(tunGeo);
      this.detailGroup.add(
        new THREE.Mesh(tunGeo, isBoxTunnel ? this.mats.boxTunnelMat : this.mats.shieldTunnelMat)
      );
    }

    if (viaIndices.length > 0) {
      const viaGeo = new THREE.BufferGeometry();
      viaGeo.setAttribute('position', new THREE.Float32BufferAttribute(viaVerts, 3));
      viaGeo.setIndex(viaIndices);
      viaGeo.computeVertexNormals();
      this.detailDisposables.push(viaGeo);
      this.detailGroup.add(new THREE.Mesh(viaGeo, this.mats.viaductConcreteMat));
    }

    if (catVerts.length >= 6) {
      const catGeo = new THREE.BufferGeometry();
      catGeo.setAttribute('position', new THREE.Float32BufferAttribute(catVerts, 3));
      this.detailDisposables.push(catGeo);
      this.detailGroup.add(new THREE.Line(catGeo, this.mats.catenaryWireMat));
    }
  }

  /**
   * Builds a 1:1 photorealistic Beijing Metro station hall (155m platforms, tactile paving,
   * animated Platform Screen Doors, coffered LED ceiling, bilingual signboards & PIDS).
   */
  private buildStationHall(track: BuiltLineTrack, stationIdx: number, pl: StationTrackPlacement): void {
    const line = track.line;
    const station = pl.station;
    const group = new THREE.Group();
    group.position.set(pl.x, pl.y, pl.z);
    group.rotation.y = Math.atan2(pl.tx, pl.tz);

    const platLen = 156;
    const trackEdgeX = TRACK_HALF_SEPARATION_M + line.rollingStock.carWidth * 0.5 + 0.18;
    const platWidth = 5.4;
    const platY = 1.05; // platform deck flush with train floor!
    const roofY = 5.65;

    // Platform Granite Decks (both sides of the twin tracks)
    const deckGeo = new THREE.BoxGeometry(platWidth, 1.25, platLen);
    const tactileGeo = new THREE.BoxGeometry(0.55, 0.02, platLen);
    const edgeLedGeo = new THREE.BoxGeometry(0.1, 0.03, platLen);
    const backWallGeo = new THREE.BoxGeometry(0.35, roofY - platY, platLen);
    const roofSlabGeo = new THREE.BoxGeometry(trackEdgeX * 2 + platWidth * 2, 0.35, platLen);
    const ledStripGeo = new THREE.BoxGeometry(0.38, 0.06, platLen - 6);
    this.detailDisposables.push(deckGeo, tactileGeo, edgeLedGeo, backWallGeo, roofSlabGeo, ledStripGeo);

    const edgeLedMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(line.color).multiplyScalar(1.5) });
    this.detailDisposables.push(edgeLedMat);

    // Station Name Signboard & PIDS Textures
    const prevName = track.stationPlacements[(stationIdx - 1 + track.stationPlacements.length) % track.stationPlacements.length]?.station.name ?? '';
    const nextName = track.stationPlacements[(stationIdx + 1) % track.stationPlacements.length]?.station.name ?? '';
    const signTex = createStationSignTexture(station, line, prevName, nextName);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const pidsTex = createPidsTexture(line, station, nextName || station.name);
    const pidsMat = new THREE.MeshBasicMaterial({ map: pidsTex });
    const accentMat = new THREE.MeshStandardMaterial({ color: line.color, roughness: 0.35, metalness: 0.2 });
    this.detailDisposables.push(signTex, signMat, pidsTex, pidsMat, accentMat);

    const doorsPlus: THREE.Mesh[] = [];
    const doorsMinus: THREE.Mesh[] = [];

    const psdDoorGeo = new THREE.BoxGeometry(0.06, 2.15, 0.85);
    const psdPillarGeo = new THREE.BoxGeometry(0.14, 2.95, 1.35);
    const colGeo = new THREE.BoxGeometry(0.58, roofY - platY, 0.58);
    const signGeo = new THREE.PlaneGeometry(3.4, 0.85);
    const pidsGeo = new THREE.BoxGeometry(1.7, 0.64, 0.14);
    this.detailDisposables.push(psdDoorGeo, psdPillarGeo, colGeo, signGeo, pidsGeo);

    for (const side of [-1, 1]) {
      const cx = side * (trackEdgeX + platWidth * 0.5);
      const deck = new THREE.Mesh(deckGeo, this.mats.graniteFloorMat);
      deck.position.set(cx, platY - 0.625, 0);
      group.add(deck);

      // Tactile yellow path 0.85m behind edge
      const tac = new THREE.Mesh(tactileGeo, this.mats.tactileYellowMat);
      tac.position.set(side * (trackEdgeX + 0.92), platY + 0.015, 0);
      group.add(tac);

      // Glowing platform edge warning strip
      const edgeLed = new THREE.Mesh(edgeLedGeo, edgeLedMat);
      edgeLed.position.set(side * (trackEdgeX + 0.08), platY + 0.015, 0);
      group.add(edgeLed);

      // Back wall (underground halls) or tinted acoustic canopy screen (elevated)
      if (pl.y < 1) {
        const backWall = new THREE.Mesh(backWallGeo, this.mats.stationCeilingMat);
        backWall.position.set(side * (trackEdgeX + platWidth - 0.15), platY + (roofY - platY) * 0.5, 0);
        group.add(backWall);

        // Illuminated station signboards mounted along back wall
        for (const sz of [-48, -16, 16, 48]) {
          const sign = new THREE.Mesh(signGeo, signMat);
          sign.position.set(side * (trackEdgeX + platWidth - 0.36), platY + 2.45, sz);
          sign.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          group.add(sign);
        }
      }

      // Platform Screen Door (PSD) Header Fascia + Sliding Glass Doors
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, platLen - 8), accentMat);
      fascia.position.set(side * (trackEdgeX + 0.06), platY + 2.75, 0);
      group.add(fascia);

      for (let z = -66; z <= 66; z += 4.2) {
        const pil = new THREE.Mesh(psdPillarGeo, this.mats.psdSteelMat);
        pil.position.set(side * (trackEdgeX + 0.06), platY + 1.48, z);
        group.add(pil);

        if (z < 64) {
          const dA = new THREE.Mesh(psdDoorGeo, this.mats.psdGlassMat);
          dA.position.set(side * (trackEdgeX + 0.03), platY + 1.1, z + 1.65);
          dA.userData.baseZ = z + 1.65;
          dA.userData.slideDir = -1;

          const dB = new THREE.Mesh(psdDoorGeo, this.mats.psdGlassMat);
          dB.position.set(side * (trackEdgeX + 0.03), platY + 1.1, z + 2.55);
          dB.userData.baseZ = z + 2.55;
          dB.userData.slideDir = 1;

          group.add(dA, dB);
          if (side > 0) doorsPlus.push(dA, dB);
          else doorsMinus.push(dA, dB);
        }
      }

      // Structural columns & Overhead PIDS screens
      for (const cz of [-56, -28, 0, 28, 56]) {
        const col = new THREE.Mesh(colGeo, this.mats.psdSteelMat);
        col.position.set(side * (trackEdgeX + 3.2), platY + (roofY - platY) * 0.5, cz);
        group.add(col);
      }

      for (const pz of [-34, 34]) {
        const pids = new THREE.Mesh(pidsGeo, pidsMat);
        pids.position.set(side * (trackEdgeX + 2.1), platY + 3.25, pz);
        group.add(pids);
      }

      // Linear LED Ceiling Strips + Station PointLights
      const ledStrip = new THREE.Mesh(ledStripGeo, this.mats.ceilingLedMat);
      ledStrip.position.set(side * (trackEdgeX + 2.4), roofY - 0.24, 0);
      group.add(ledStrip);

      // Stylized waiting commuters behind yellow line
      for (let p = 0; p < 5; p++) {
        const pz = -42 + p * 21 + side * 4;
        const commuter = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.18, 1.15, 4, 8),
          new THREE.MeshStandardMaterial({ color: p % 2 === 0 ? '#334155' : '#475569', roughness: 0.7 })
        );
        commuter.position.set(side * (trackEdgeX + 1.55), platY + 0.78, pz);
        group.add(commuter);
      }
    }

    // Coffered Station Roof & Bright Station PointLights
    const roof = new THREE.Mesh(roofSlabGeo, this.mats.stationCeilingMat);
    roof.position.set(0, roofY, 0);
    group.add(roof);

    for (const lz of [-44, 0, 44]) {
      const stLight = new THREE.PointLight('#eef5ff', 38, 65, 1.35);
      stLight.position.set(0, roofY - 0.65, lz);
      group.add(stLight);
    }

    this.detailGroup.add(group);
    this.stationPsdRigs.push({
      stationIndex: stationIdx,
      distanceM: pl.distanceM,
      doorsPlus,
      doorsMinus,
    });
  }

  private syncNearbyTrains(focusedTrain: SimTrain | undefined): void {
    if (!focusedTrain || this.cameraMode === 'overview') {
      this.nearbyTrainsGroup.clear();
      return;
    }

    const activeIds = new Set<string>();
    const track = this.engine.tracks.get(focusedTrain.lineId);
    if (!track) return;

    for (const t of this.engine.trains) {
      if (t.id === focusedTrain.id || t.lineId !== focusedTrain.lineId) continue;
      let delta = Math.abs(t.distanceM - focusedTrain.distanceM);
      if (track.isClosedLoop) delta = Math.min(delta, track.totalLengthM - delta);
      if (delta < 1600) {
        activeIds.add(t.id);
        let entry = this.nearbyRigs.get(t.id);
        if (!entry) {
          const line = this.engine.linesById.get(t.lineId)!;
          const group = this.buildSimpleExteriorTrain(line);
          entry = { group, lineId: t.lineId };
          this.nearbyRigs.set(t.id, entry);
          this.nearbyTrainsGroup.add(group);
        }
        entry.group.position.set(t.worldX, t.worldY, t.worldZ);
        entry.group.rotation.set(-t.pitchRad, t.yawRad, 0, 'YXZ');
      }
    }

    for (const [id, entry] of Array.from(this.nearbyRigs.entries())) {
      if (!activeIds.has(id)) {
        this.nearbyTrainsGroup.remove(entry.group);
        this.nearbyRigs.delete(id);
      }
    }
  }

  private buildSimpleExteriorTrain(line: MetroLine): THREE.Group {
    const g = new THREE.Group();
    const spec = line.rollingStock;
    const totalLen = spec.cars * spec.carLength + (spec.cars - 1) * 0.6;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(spec.carWidth, spec.carHeight - 0.8, totalLen),
      new THREE.MeshStandardMaterial({ color: spec.bodyColor, metalness: 0.7, roughness: 0.25 })
    );
    body.position.y = 2.5;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(spec.carWidth + 0.04, 0.24, totalLen - 0.4),
      new THREE.MeshBasicMaterial({ color: spec.stripeColor })
    );
    stripe.position.y = 1.85;
    const hl = new THREE.Mesh(
      new THREE.BoxGeometry(spec.carWidth * 0.7, 0.2, 0.15),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.0, 2.4) })
    );
    hl.position.set(0, 1.55, totalLen * 0.5 + 0.05);
    const tl = new THREE.Mesh(
      new THREE.BoxGeometry(spec.carWidth * 0.7, 0.18, 0.15),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.2, 0.2) })
    );
    tl.position.set(0, 1.55, -totalLen * 0.5 - 0.05);
    g.add(body, stripe, hl, tl);
    return g;
  }

  public renderFrame(): void {
    // 1. Update Instanced Overview Fleet
    const trains = this.engine.trains;
    for (let i = 0; i < trains.length && i < this.fleetMesh.count; i++) {
      const t = trains[i];
      this.dummyObj.position.set(t.worldX, t.worldY + 12, t.worldZ);
      this.dummyObj.rotation.set(-t.pitchRad, t.yawRad, 0, 'YXZ');
      this.dummyObj.updateMatrix();
      this.fleetMesh.setMatrixAt(i, this.dummyObj.matrix);
    }
    this.fleetMesh.instanceMatrix.needsUpdate = true;

    const focused = this.focusedTrainId ? trains.find((t) => t.id === this.focusedTrainId) : undefined;

    // 2. Toggle Overview vs 1:1 Detail Bubble visibility & environment lighting
    const isOverview = this.cameraMode === 'overview';
    this.networkGroup.visible = isOverview;
    this.fleetMesh.visible = isOverview;
    this.detailGroup.visible = !isOverview;
    this.activeTrainGroup.visible = !isOverview && !!focused;

    if (!isOverview && focused) {
      const track = this.engine.tracks.get(focused.lineId);
      const bubbleCenterDist =
        this.cameraMode === 'platform' && track?.stationPlacements[this.platformViewStationIdx]
          ? track.stationPlacements[this.platformViewStationIdx].distanceM
          : focused.distanceM;
      this.ensureDetailBubble(focused.lineId, bubbleCenterDist);
      this.syncNearbyTrains(focused);

      if (this.focusedRig) {
        this.focusedRig.root.position.set(focused.worldX, focused.worldY, focused.worldZ);
        this.focusedRig.root.rotation.set(-focused.pitchRad, focused.yawRad, 0, 'YXZ');

        const nextPl = this.engine.getNextStationPlacement(focused);
        const distNext = this.engine.getDistanceToNextStation(focused);
        updateDetailedTrainRig(this.focusedRig, focused, nextPl?.station.name ?? '', distNext);
      }

      // Sync Platform Screen Doors with focused train doors
      for (const psd of this.stationPsdRigs) {
        const isDockedHere = focused.atStationIdx === psd.stationIndex || Math.abs(focused.distanceM - psd.distanceM) < 16;
        const openAmt = isDockedHere ? focused.doorProgress * 0.82 : 0;
        const activeSideDoors = focused.direction > 0 ? psd.doorsPlus : psd.doorsMinus;
        for (const d of activeSideDoors) {
          d.position.z = (d.userData.baseZ as number) + (d.userData.slideDir as number) * openAmt;
        }
      }

      // Modulate sunlight vs dark tunnel atmosphere based on active camera/station elevation!
      const refY =
        this.cameraMode === 'platform' && track?.stationPlacements[this.platformViewStationIdx]
          ? track.stationPlacements[this.platformViewStationIdx].y
          : focused.worldY;
      const isUnderground = refY < -1.0;
      const bgColor = isUnderground ? '#03050a' : '#0b182e';
      (this.scene.background as THREE.Color).set(bgColor);
      this.fog.color.set(bgColor);
      this.fog.density = isUnderground ? 0.0042 : 0.00055;
      this.sunLight.intensity = isUnderground ? 0.04 : 1.75;
      this.hemiLight.intensity = isUnderground ? 0.14 : 0.85;
    } else {
      (this.scene.background as THREE.Color).set('#04070e');
      this.fog.color.set('#04070e');
      this.fog.density = 0.000018;
      this.sunLight.intensity = 1.4;
      this.hemiLight.intensity = 0.65;
    }

    this.updateCamera(focused);
    this.composer.render();
  }

  private updateCamera(focused: SimTrain | undefined): void {
    if (this.cameraMode === 'overview' || !focused) {
      const cosP = Math.cos(this.overviewPitch);
      const sinP = Math.sin(this.overviewPitch);
      this.camera.position.set(
        this.overviewTarget.x + Math.sin(this.overviewYaw) * cosP * this.overviewDist,
        this.overviewTarget.y + sinP * this.overviewDist,
        this.overviewTarget.z + Math.cos(this.overviewYaw) * cosP * this.overviewDist
      );
      this.camera.lookAt(this.overviewTarget);
      return;
    }

    const line = this.engine.linesById.get(focused.lineId);
    const spec = line?.rollingStock;
    const cars = spec?.cars ?? 6;
    const carLen = spec?.carLength ?? 19;
    const stride = carLen + 0.72;
    const totalLen = cars * carLen + (cars - 1) * 0.72;

    const fwd = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(-focused.pitchRad, focused.yawRad, 0, 'YXZ'));
    const right = new THREE.Vector3(-1, 0, 0).applyEuler(new THREE.Euler(-focused.pitchRad, focused.yawRad, 0, 'YXZ'));
    const up = new THREE.Vector3(0, 1, 0);

    if (this.cameraMode === 'cab') {
      const cabPos = new THREE.Vector3(focused.worldX, focused.worldY, focused.worldZ)
        .addScaledVector(fwd, totalLen * 0.5 - 0.55)
        .addScaledVector(up, 2.58);
      this.camera.position.copy(cabPos);
      const lookDir = fwd
        .clone()
        .applyAxisAngle(up, this.interiorYawOffset)
        .addScaledVector(up, this.interiorPitchOffset * 0.6);
      this.camera.lookAt(cabPos.clone().addScaledVector(lookDir, 30));
    } else if (this.cameraMode === 'passenger') {
      // Inside Car 2 (index 1) looking diagonally out panoramic window or down aisle
      const car2Offset = totalLen * 0.5 - carLen * 0.5 - stride;
      let lateral = 0.0;
      let lookAngle = 0.15;
      let alongOffset = 0.0;
      if (this.passengerPreset === 'window') {
        lateral = (spec?.carWidth ?? 2.8) * 0.14;
        lookAngle = -Math.PI * 0.24;
        alongOffset = 1.4;
      } else if (this.passengerPreset === 'door') {
        lateral = (spec?.carWidth ?? 2.8) * 0.18;
        lookAngle = Math.PI * 0.32;
        alongOffset = 0.2;
      }
      const passPos = new THREE.Vector3(focused.worldX, focused.worldY, focused.worldZ)
        .addScaledVector(fwd, car2Offset + alongOffset)
        .addScaledVector(right, lateral)
        .addScaledVector(up, 2.54);
      this.camera.position.copy(passPos);
      const lookDir = fwd
        .clone()
        .applyAxisAngle(up, lookAngle + this.interiorYawOffset)
        .addScaledVector(up, this.interiorPitchOffset * 0.5);
      this.camera.lookAt(passPos.clone().addScaledVector(lookDir, 20));
    } else if (this.cameraMode === 'platform') {
      const track = this.engine.tracks.get(focused.lineId);
      const pl = track?.stationPlacements[this.platformViewStationIdx] ?? track?.stationPlacements[focused.nextStationIdx];
      if (pl) {
        const side = focused.direction > 0 ? 1 : -1;
        const edgeX = TRACK_HALF_SEPARATION_M + (spec?.carWidth ?? 2.8) * 0.5 + 2.25;
        // Stand slightly forward along the platform (away from z=0 columns) for a clear 3/4 view of arriving train & PSDs
        const camPos = new THREE.Vector3(
          pl.x + pl.nx * side * edgeX + pl.tx * focused.direction * 14,
          pl.y + 2.68,
          pl.z + pl.nz * side * edgeX + pl.tz * focused.direction * 14
        );
        this.camera.position.copy(camPos);
        const lookAtDist = Math.abs(focused.distanceM - pl.distanceM) < 90;
        if (lookAtDist) {
          this.camera.lookAt(focused.worldX, focused.worldY + 2.25, focused.worldZ);
        } else {
          // Look down the illuminated platform & tracks toward incoming train
          this.camera.lookAt(
            pl.x + pl.nx * side * 1.2 - pl.tx * focused.direction * 22,
            pl.y + 2.35,
            pl.z + pl.nz * side * 1.2 - pl.tz * focused.direction * 22
          );
        }
      }
    } else if (this.cameraMode === 'chase') {
      const trainCenter = new THREE.Vector3(focused.worldX, focused.worldY + 3.2, focused.worldZ);
      const offset = new THREE.Vector3(
        Math.sin(focused.yawRad + this.chaseYawOffset) * Math.cos(this.chasePitchOffset) * -this.chaseDist,
        Math.sin(this.chasePitchOffset) * this.chaseDist + 2.5,
        Math.cos(focused.yawRad + this.chaseYawOffset) * Math.cos(this.chasePitchOffset) * -this.chaseDist
      );
      this.camera.position.copy(trainCenter).add(offset);
      this.camera.lookAt(trainCenter);
    }
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;

    dom.addEventListener('contextmenu', (e) => e.preventDefault());
    dom.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragButton = e.button;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.pointerDownX = e.clientX;
      this.pointerDownY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      if (this.cameraMode === 'overview') {
        if (this.dragButton === 2 || e.shiftKey) {
          // Pan along ground plane
          const panSpeed = this.overviewDist * 0.0014;
          const sinY = Math.sin(this.overviewYaw);
          const cosY = Math.cos(this.overviewYaw);
          this.overviewTarget.x -= (dx * cosY + dy * sinY) * panSpeed;
          this.overviewTarget.z -= (-dx * sinY + dy * cosY) * panSpeed;
        } else {
          this.overviewYaw -= dx * 0.0055;
          this.overviewPitch = Math.max(0.15, Math.min(1.48, this.overviewPitch + dy * 0.0055));
        }
      } else if (this.cameraMode === 'cab' || this.cameraMode === 'passenger') {
        this.interiorYawOffset = Math.max(-1.6, Math.min(1.6, this.interiorYawOffset - dx * 0.004));
        this.interiorPitchOffset = Math.max(-0.5, Math.min(0.5, this.interiorPitchOffset - dy * 0.004));
      } else if (this.cameraMode === 'chase') {
        this.chaseYawOffset -= dx * 0.006;
        this.chasePitchOffset = Math.max(0.05, Math.min(1.2, this.chasePitchOffset + dy * 0.005));
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      const moveDist = Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY);
      if (moveDist < 5 && this.cameraMode === 'overview' && this.onPick) {
        this.handleOverviewPick(e.clientX, e.clientY);
      }
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (this.cameraMode === 'overview') {
          const factor = e.deltaY > 0 ? 1.14 : 0.88;
          this.overviewDist = Math.max(550, Math.min(68000, this.overviewDist * factor));
        } else if (this.cameraMode === 'chase') {
          const factor = e.deltaY > 0 ? 1.12 : 0.89;
          this.chaseDist = Math.max(12, Math.min(140, this.chaseDist * factor));
        }
      },
      { passive: false }
    );

    window.addEventListener('resize', this.handleResize);
  }

  private handleOverviewPick(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    const trainHits = this.raycaster.intersectObject(this.fleetMesh, false);
    if (trainHits.length > 0 && trainHits[0].instanceId !== undefined) {
      const idx = trainHits[0].instanceId;
      const tid = this.fleetTrainIds[idx];
      const train = this.engine.trains.find((t) => t.id === tid);
      if (train && this.onPick) {
        this.onPick({ type: 'train', id: train.id, lineId: train.lineId });
        return;
      }
    }

    const stHits = this.raycaster.intersectObjects(this.stationPickMeshes, false);
    if (stHits.length > 0) {
      const ud = stHits[0].object.userData;
      if (ud?.pickType === 'station' && this.onPick) {
        this.onPick({ type: 'station', id: ud.id, lineId: ud.lineId, stationName: ud.stationName });
      }
    }
  }

  public handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  };

  public dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    for (const d of this.detailDisposables) d.dispose();
    if (this.focusedRig) this.focusedRig.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
