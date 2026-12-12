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
  signalGreenPlus: THREE.Mesh;
  signalRedPlus: THREE.Mesh;
}

export type TimeOfDayMood = 'dusk' | 'day' | 'night';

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
  private skyDomeMesh: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;

  private dataset: BeijingSubwayDataset;
  private engine: MetroScheduleEngine;

  private fleetMesh!: THREE.InstancedMesh;
  private fleetTrainIds: string[] = [];
  private stationPickMeshes: THREE.Mesh[] = [];
  private dummyObj = new THREE.Object3D();

  private focusedTrainId: string | null = null;
  private focusedRig: AnimatedTrainRig | null = null;
  private nearbyRigs = new Map<string, { group: THREE.Group; lineId: string }>();

  private builtDetailLineId: string | null = null;
  private builtDetailCenterDist = -999999;
  private detailDisposables: { dispose: () => void }[] = [];
  private stationPsdRigs: StationPsdRig[] = [];

  public cameraMode: CameraMode = 'chase';
  public passengerPreset: 'window' | 'door' | 'aisle' = 'aisle';
  public cabPreset: 'seat' | 'windscreen' | 'instruments' = 'seat';
  public platformViewStationIdx = 0;
  public timeMood: TimeOfDayMood = 'dusk';

  private overviewTarget = new THREE.Vector3(0, 0, 0);
  private overviewYaw = 0.38;
  private overviewPitch = 0.88;
  private overviewDist = 22000;

  private interiorYawOffset = 0;
  private interiorPitchOffset = 0;
  private chaseYawOffset = 0.18;
  private chasePitchOffset = 0.08;
  private chaseDist = 20;

  private isDragging = false;
  private dragButton = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private raycaster = new THREE.Raycaster();
  private onPick?: (pick: PickResult) => void;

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
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#090f1d');
    this.fog = new THREE.FogExp2('#1d273b', 0.0005);
    this.scene.fog = this.fog;

    const envMap = createMetroEnvMap(this.renderer);
    this.scene.environment = envMap;

    this.camera = new THREE.PerspectiveCamera(56, w / h, 0.22, 130000);
    this.mats = createMaterialBundle();

    // Atmospheric Procedural Sky Dome (Dusk / Day / Night)
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#1f3256') },
        midColor: { value: new THREE.Color('#6a7c9e') },
        horizonColor: { value: new THREE.Color('#e0a37e') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos - cameraPosition).y, 0.0, 1.0);
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.25, h));
          col = mix(col, topColor, smoothstep(0.22, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDomeMesh = new THREE.Mesh(new THREE.SphereGeometry(24000, 24, 16), this.skyMat);
    this.scene.add(this.skyDomeMesh);

    this.ambientLight = new THREE.AmbientLight('#9cb4d8', 0.38);
    this.hemiLight = new THREE.HemisphereLight('#bfd6f6', '#242c3b', 0.8);
    this.sunLight = new THREE.DirectionalLight('#ffedd5', 2.2);
    this.sunLight.position.set(160, 140, 110);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 450;
    this.sunLight.shadow.camera.left = -120;
    this.sunLight.shadow.camera.right = 120;
    this.sunLight.shadow.camera.top = 120;
    this.sunLight.shadow.camera.bottom = -120;
    this.sunLight.shadow.bias = -0.0004;
    this.scene.add(this.ambientLight, this.hemiLight, this.sunLight, this.sunLight.target);

    this.scene.add(this.networkGroup, this.detailGroup, this.activeTrainGroup, this.nearbyTrainsGroup);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.16, 0.18, 1.05);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.buildBeijingCityContext();
    this.buildNetworkOverview();
    this.bindEvents();
  }

  public setQuality(q: QualityPreset): void {
    const dpr = q === 'ultra' ? Math.min(window.devicePixelRatio, 2) : q === 'high' ? 1.5 : 1;
    this.renderer.setPixelRatio(dpr);
    this.renderer.shadowMap.enabled = q !== 'balanced';
    this.bloomPass.enabled = q !== 'balanced';
    this.handleResize();
  }

  public setTimeMood(mood: TimeOfDayMood): void {
    this.timeMood = mood;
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

    const ringMat = new THREE.LineBasicMaterial({ color: '#1b2942', transparent: true, opacity: 0.52 });
    const rings = [
      { rx: 4300, rz: 3600 },
      { rx: 7100, rz: 6600 },
      { rx: 9800, rz: 9400 },
      { rx: 14800, rz: 14200 },
    ];
    for (const r of rings) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.58) * r.rx;
        const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.58) * r.rz;
        pts.push(new THREE.Vector3(sx, -0.1, sz));
      }
      this.networkGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
    }

    const axisMat = new THREE.LineBasicMaterial({ color: '#2b3e5e', transparent: true, opacity: 0.6 });
    this.networkGroup.add(
      new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-26000, 0, 0), new THREE.Vector3(28000, 0, 0)]), axisMat),
      new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -24000), new THREE.Vector3(0, 0, 22000)]), axisMat)
    );

    const palace = new THREE.Mesh(
      new THREE.BoxGeometry(750, 6, 960),
      new THREE.MeshStandardMaterial({ color: '#3f221b', emissive: '#4a1d12', emissiveIntensity: 0.35, roughness: 0.8 })
    );
    palace.position.set(0, 2.5, -1050);
    this.networkGroup.add(palace);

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
    const stationGeo = new THREE.CylinderGeometry(42, 42, 16, 16);
    const xferRingGeo = new THREE.RingGeometry(56, 78, 24);
    xferRingGeo.rotateX(-Math.PI / 2);
    const seenStationCoords = new Set<string>();

    for (const [lineId, track] of Array.from(this.engine.tracks.entries())) {
      const line = track.line;
      const lineColor = new THREE.Color(line.color);
      const pts = track.samples.map((s: { x: number; y: number; z: number }) => new THREE.Vector3(s.x, s.y, s.z));
      const curve = new THREE.CatmullRomCurve3(pts, track.isClosedLoop);
      const segs = Math.min(480, Math.max(80, track.samples.length * 2));
      const tubeGeo = new THREE.TubeGeometry(curve, segs, 14, 5, track.isClosedLoop);
      const tubeMat = new THREE.MeshBasicMaterial({ color: lineColor, transparent: true, opacity: 0.85 });
      this.networkGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      for (const pl of track.stationPlacements) {
        const key = `${Math.round(pl.x / 20)}_${Math.round(pl.z / 20)}`;
        const marker = new THREE.Mesh(
          stationGeo,
          new THREE.MeshBasicMaterial({ color: pl.station.isOpen ? '#f8fafc' : '#64748b' })
        );
        marker.position.set(pl.x, pl.y + 8, pl.z);
        marker.userData = { pickType: 'station', id: pl.station.id, lineId, stationName: pl.station.name };
        this.networkGroup.add(marker);
        this.stationPickMeshes.push(marker);

        if (pl.station.transfers.length > 1 && !seenStationCoords.has(key)) {
          seenStationCoords.add(key);
          const ring = new THREE.Mesh(
            xferRingGeo,
            new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
          );
          ring.position.set(pl.x, pl.y + 18, pl.z);
          this.networkGroup.add(ring);
        }
      }
    }

    const count = Math.max(1, this.engine.trains.length);
    this.fleetMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(22, 16, 115), new THREE.MeshBasicMaterial({ color: '#ffffff' }), count);
    this.fleetMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.fleetTrainIds = this.engine.trains.map((t) => t.id);
    this.engine.trains.forEach((t, i) => {
      const line = this.engine.linesById.get(t.lineId);
      this.fleetMesh.setColorAt(i, new THREE.Color(line?.color ?? '#38bdf8').multiplyScalar(1.35));
    });
    if (this.fleetMesh.instanceColor) this.fleetMesh.instanceColor.needsUpdate = true;
    this.networkGroup.add(this.fleetMesh);
  }

  private ensureDetailBubble(lineId: string, centerDistM: number, force = false): void {
    if (!force && this.builtDetailLineId === lineId && Math.abs(centerDistM - this.builtDetailCenterDist) < 420) {
      return;
    }
    this.builtDetailLineId = lineId;
    this.builtDetailCenterDist = centerDistM;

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

    const poses: ReturnType<typeof sampleTrackPose>[] = [];
    const dists: number[] = [];
    for (let d = minD; d <= maxD; d += stepM) {
      if (!track.isClosedLoop && (d < 0 || d > track.totalLengthM)) continue;
      poses.push(sampleTrackPose(track, d, 1, -TRACK_HALF_SEPARATION_M));
      dists.push(d);
    }

    if (poses.length >= 2) {
      this.buildContinuousTrackGeometry(track, poses, dists, isInsideStation, minD, maxD);
    }

    for (let idx = 0; idx < track.stationPlacements.length; idx++) {
      const pl = track.stationPlacements[idx];
      let delta = Math.abs(pl.distanceM - centerDistM);
      if (track.isClosedLoop) delta = Math.min(delta, track.totalLengthM - delta);
      if (delta <= halfWin + 120) {
        this.buildStationHall(track, idx, pl);
      }
    }
  }

  private buildContinuousTrackGeometry(
    track: BuiltLineTrack,
    centerPoses: ReturnType<typeof sampleTrackPose>[],
    dists: number[],
    isInsideStation: (d: number) => boolean,
    minD: number,
    maxD: number
  ): void {
    const line = track.line;
    const n = centerPoses.length;

    // 1. Crushed-stone Ballast & Slab Trackbed
    const bedVerts: number[] = [];
    const bedUvs: number[] = [];
    const bedIndices: number[] = [];
    const bedHalfW = 4.6;

    // 4 Real 3D Extruded Steel Rails (cross-section: left side, top railhead, right side)
    const railOffsets = [
      -TRACK_HALF_SEPARATION_M - 0.7175,
      -TRACK_HALF_SEPARATION_M + 0.7175,
      TRACK_HALF_SEPARATION_M - 0.7175,
      TRACK_HALF_SEPARATION_M + 0.7175,
    ];
    const railVerts: number[][] = railOffsets.map(() => []);
    const railIndices: number[][] = railOffsets.map(() => []);

    // 2 Third-Rail / Guideway Conductor Beams
    const thirdRailOffsets = [-TRACK_HALF_SEPARATION_M - 1.18, TRACK_HALF_SEPARATION_M + 1.18];
    const trVerts: number[][] = thirdRailOffsets.map(() => []);
    const trIndices: number[][] = thirdRailOffsets.map(() => []);

    for (let i = 0; i < n; i++) {
      const p = centerPoses[i];
      const vCoord = dists[i] * 0.2;
      bedVerts.push(p.x - p.nx * bedHalfW, p.y - 0.16, p.z - p.nz * bedHalfW);
      bedVerts.push(p.x + p.nx * bedHalfW, p.y - 0.16, p.z + p.nz * bedHalfW);
      bedUvs.push(0, vCoord, 1, vCoord);

      if (i < n - 1) {
        const b = i * 2;
        bedIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }

      // 3D Rail Profile (4 vertices per cross-section: outer-bot, outer-top, inner-top, inner-bot)
      for (let r = 0; r < 4; r++) {
        const ro = railOffsets[r];
        const rx = p.x + p.nx * ro;
        const rz = p.z + p.nz * ro;
        const hw = 0.044;
        railVerts[r].push(
          rx - p.nx * hw, p.y - 0.06, rz - p.nz * hw,
          rx - p.nx * hw, p.y + 0.07, rz - p.nz * hw,
          rx + p.nx * hw, p.y + 0.07, rz + p.nz * hw,
          rx + p.nx * hw, p.y - 0.06, rz + p.nz * hw
        );
        if (i < n - 1) {
          const b = i * 4;
          const nb = (i + 1) * 4;
          for (let f = 0; f < 3; f++) {
            railIndices[r].push(b + f, nb + f, b + f + 1, nb + f, nb + f + 1, b + f + 1);
          }
        }
      }

      // 3D Power Conductor / Guideway Beams
      if (line.rollingStock.power === 'third_rail' || line.rollingStock.power === 'maglev') {
        for (let r = 0; r < 2; r++) {
          const ro = thirdRailOffsets[r];
          const rx = p.x + p.nx * ro;
          const rz = p.z + p.nz * ro;
          const hw = 0.09;
          trVerts[r].push(
            rx - p.nx * hw, p.y + 0.04, rz - p.nz * hw,
            rx - p.nx * hw, p.y + 0.24, rz - p.nz * hw,
            rx + p.nx * hw, p.y + 0.24, rz + p.nz * hw,
            rx + p.nx * hw, p.y + 0.04, rz + p.nz * hw
          );
          if (i < n - 1) {
            const b = i * 4;
            const nb = (i + 1) * 4;
            for (let f = 0; f < 3; f++) {
              trIndices[r].push(b + f, nb + f, b + f + 1, nb + f, nb + f + 1, b + f + 1);
            }
          }
        }
      }
    }

    const bedGeo = new THREE.BufferGeometry();
    bedGeo.setAttribute('position', new THREE.Float32BufferAttribute(bedVerts, 3));
    bedGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bedUvs, 2));
    bedGeo.setIndex(bedIndices);
    bedGeo.computeVertexNormals();
    const bedMesh = new THREE.Mesh(bedGeo, this.mats.ballastBedMat);
    bedMesh.receiveShadow = true;
    this.detailDisposables.push(bedGeo);
    this.detailGroup.add(bedMesh);

    for (let r = 0; r < 4; r++) {
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.Float32BufferAttribute(railVerts[r], 3));
      rGeo.setIndex(railIndices[r]);
      rGeo.computeVertexNormals();
      this.detailDisposables.push(rGeo);
      const rMesh = new THREE.Mesh(rGeo, this.mats.railSteelMat);
      rMesh.castShadow = true;
      rMesh.receiveShadow = true;
      this.detailGroup.add(rMesh);
    }

    for (let r = 0; r < 2; r++) {
      if (trIndices[r].length > 0) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(trVerts[r], 3));
        g.setIndex(trIndices[r]);
        g.computeVertexNormals();
        this.detailDisposables.push(g);
        this.detailGroup.add(new THREE.Mesh(g, this.mats.thirdRailMat));
      }
    }

    // 2. Instanced 3D Concrete Sleepers (轨枕) every 0.78m on both tracks!
    const sleeperGeo = new THREE.BoxGeometry(2.35, 0.14, 0.24);
    this.detailDisposables.push(sleeperGeo);
    const sleeperStep = 0.85;
    const estSleepers = Math.ceil((maxD - minD) / sleeperStep) * 2 + 20;
    const sleeperInst = new THREE.InstancedMesh(sleeperGeo, this.mats.sleeperConcreteMat, estSleepers);
    sleeperInst.receiveShadow = true;
    let sCount = 0;
    const dummy = new THREE.Object3D();

    for (let d = minD; d <= maxD; d += sleeperStep) {
      if (!track.isClosedLoop && (d < 0 || d > track.totalLengthM)) continue;
      for (const dir of [-1, 1] as const) {
        const sp = sampleTrackPose(track, d, dir);
        dummy.position.set(sp.x, sp.y - 0.1, sp.z);
        dummy.rotation.set(-sp.pitchRad, sp.yawRad, 0, 'YXZ');
        dummy.updateMatrix();
        if (sCount < estSleepers) {
          sleeperInst.setMatrixAt(sCount++, dummy.matrix);
        }
      }
    }
    sleeperInst.count = sCount;
    sleeperInst.instanceMatrix.needsUpdate = true;
    this.detailGroup.add(sleeperInst);

    // 3. Tunnel Vaults (Underground) & Elevated Viaducts + Urban Context (Above ground)
    const ringSegs = 18;
    const tunnelRadius = 5.55;
    const isBoxTunnel = line.rollingStock.tunnelStyle === 'box';

    const tunVerts: number[] = [];
    const tunUvs: number[] = [];
    const tunIndices: number[] = [];
    let tunRingCount = 0;

    const viaVerts: number[] = [];
    const viaIndices: number[] = [];
    let viaRingCount = 0;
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
          const theta = -0.25 + (k / ringSegs) * (Math.PI + 0.5);
          let lx: number;
          let ly: number;
          if (isBoxTunnel) {
            const u = k / ringSegs;
            if (u < 0.25) {
              lx = -5.45;
              ly = (u / 0.25) * 5.2;
            } else if (u <= 0.75) {
              lx = -5.45 + ((u - 0.25) / 0.5) * 10.9;
              ly = 5.2;
            } else {
              lx = 5.45;
              ly = 5.2 - ((u - 0.75) / 0.25) * 5.2;
            }
          } else {
            lx = Math.cos(theta) * tunnelRadius;
            ly = 2.1 + Math.sin(theta) * (tunnelRadius * 0.88);
          }
          tunVerts.push(p.x - p.nx * lx, p.y + ly - 0.14, p.z - p.nz * lx);
          tunUvs.push(k / ringSegs, vUv);
        }

        if (i > 0 && !isInsideStation(dists[i - 1]) && centerPoses[i - 1].y < -1.5) {
          const stride = ringSegs + 1;
          const prevBase = (ringIdx - 1) * stride;
          const currBase = ringIdx * stride;
          for (let k = 0; k < ringSegs; k++) {
            tunIndices.push(prevBase + k, currBase + k, prevBase + k + 1);
            tunIndices.push(currBase + k, currBase + k + 1, prevBase + k + 1);
          }
        }

        if (i % 3 === 0) {
          const side = (i / 3) % 2 === 0 ? 1 : -1;
          const lightFixture = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.14, 0.75),
            this.mats.tunnelWorkLightMat
          );
          lightFixture.position.set(p.x + p.nx * side * 4.65, p.y + 3.45, p.z + p.nz * side * 4.65);
          lightFixture.rotation.y = p.yawRad;
          this.detailGroup.add(lightFixture);
        }
        if (i % 8 === 0) {
          const exitSign = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.65), this.mats.tunnelExitGreenMat);
          exitSign.position.set(p.x + p.nx * 4.9, p.y + 1.85, p.z + p.nz * 4.9);
          exitSign.rotation.y = p.yawRad;
          this.detailGroup.add(exitSign);
        }
        if (isBoxTunnel && i % 2 === 0) {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), this.mats.viaductConcreteMat);
          col.position.set(p.x, p.y + 2.5, p.z);
          col.rotation.y = p.yawRad;
          this.detailGroup.add(col);
        }
      } else if (isElevated && !inStation) {
        const vIdx = viaRingCount++;
        const parapetPts = [
          [-4.9, 0.42],
          [-4.6, -1.6],
          [4.6, -1.6],
          [4.9, 0.42],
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
          const pier = new THREE.Mesh(new THREE.BoxGeometry(2.5, pierH, 1.9), this.mats.viaductConcreteMat);
          pier.position.set(p.x, p.y - pierH * 0.5 - 1.5, p.z);
          pier.rotation.y = p.yawRad;
          pier.castShadow = true;
          pier.receiveShadow = true;
          this.detailGroup.add(pier);
        }

        // Illuminated Beijing City Blocks along elevated viaducts for real skyline depth!
        if (i % 7 === 0) {
          for (const bSide of [-1, 1]) {
            const bDist = 48 + ((i * 19) % 45);
            const bh = 28 + ((i * 13 + (bSide > 0 ? 11 : 3)) % 46);
            const bw = 20 + ((i * 7) % 16);
            const bldg = new THREE.Mesh(
              new THREE.BoxGeometry(bw, bh, bw * 1.3),
              this.mats.buildingFacadeMat
            );
            bldg.position.set(p.x + p.nx * bSide * bDist, bh * 0.5 - 0.4, p.z + p.nz * bSide * bDist);
            bldg.rotation.y = p.yawRad;
            this.detailGroup.add(bldg);
          }
        }
      }
    }

    // Add dark textured urban ground plane below elevated sections
    const midPose = centerPoses[Math.floor(n / 2)];
    if (midPose && midPose.y > 0) {
      const groundGeo = new THREE.PlaneGeometry(5000, 5000);
      const groundMesh = new THREE.Mesh(groundGeo, this.mats.urbanGroundMat);
      groundMesh.rotation.x = -Math.PI / 2;
      groundMesh.position.set(midPose.x, -0.35, midPose.z);
      groundMesh.receiveShadow = true;
      this.detailDisposables.push(groundGeo);
      this.detailGroup.add(groundMesh);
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
      const viaMesh = new THREE.Mesh(viaGeo, this.mats.viaductConcreteMat);
      viaMesh.receiveShadow = true;
      this.detailDisposables.push(viaGeo);
      this.detailGroup.add(viaMesh);
    }

    if (catVerts.length >= 6) {
      const catGeo = new THREE.BufferGeometry();
      catGeo.setAttribute('position', new THREE.Float32BufferAttribute(catVerts, 3));
      this.detailDisposables.push(catGeo);
      this.detailGroup.add(new THREE.Line(catGeo, this.mats.catenaryWireMat));
    }
  }

  private buildStationHall(track: BuiltLineTrack, stationIdx: number, pl: StationTrackPlacement): void {
    const line = track.line;
    const station = pl.station;
    const group = new THREE.Group();
    group.position.set(pl.x, pl.y, pl.z);
    group.rotation.y = Math.atan2(pl.tx, pl.tz);

    const platLen = 156;
    const trackEdgeX = TRACK_HALF_SEPARATION_M + line.rollingStock.carWidth * 0.5 + 0.18;
    const platWidth = 5.6;
    const platY = 1.05;
    const roofY = 5.75;
    const isUnderground = pl.y < 1.0;

    const deckGeo = new THREE.BoxGeometry(platWidth, 1.25, platLen);
    const tactileGeo = new THREE.BoxGeometry(0.55, 0.02, platLen);
    const edgeLedGeo = new THREE.BoxGeometry(0.1, 0.03, platLen);
    const backWallGeo = new THREE.BoxGeometry(0.35, roofY - platY, platLen);
    const roofSlabGeo = new THREE.BoxGeometry(trackEdgeX * 2 + platWidth * 2, 0.35, platLen);
    const canopyWingGeo = new THREE.BoxGeometry(platWidth + 1.4, 0.18, platLen);
    const ledStripGeo = new THREE.BoxGeometry(0.45, 0.08, platLen - 6);
    this.detailDisposables.push(deckGeo, tactileGeo, edgeLedGeo, backWallGeo, roofSlabGeo, canopyWingGeo, ledStripGeo);

    const edgeLedMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(line.color).multiplyScalar(1.45) });
    const benchMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.35, metalness: 0.15 });
    const binMat = new THREE.MeshStandardMaterial({ color: '#1e3a2f', roughness: 0.45, metalness: 0.3 });
    this.detailDisposables.push(edgeLedMat, benchMat, binMat);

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
    const psdPillarGeo = new THREE.BoxGeometry(0.14, isUnderground ? 2.95 : 1.45, 1.35);
    const colGeo = new THREE.CylinderGeometry(0.22, 0.26, roofY - platY, 12);
    const signGeo = new THREE.PlaneGeometry(3.8, 0.95);
    const posterGeo = new THREE.PlaneGeometry(1.75, 2.55);
    const pidsGeo = new THREE.BoxGeometry(1.75, 0.65, 0.14);
    this.detailDisposables.push(psdDoorGeo, psdPillarGeo, colGeo, signGeo, posterGeo, pidsGeo);

    for (const side of [-1, 1]) {
      const cx = side * (trackEdgeX + platWidth * 0.5);
      const deck = new THREE.Mesh(deckGeo, this.mats.graniteFloorMat);
      deck.position.set(cx, platY - 0.625, 0);
      deck.receiveShadow = true;
      group.add(deck);

      const tac = new THREE.Mesh(tactileGeo, this.mats.tactileYellowMat);
      tac.position.set(side * (trackEdgeX + 0.92), platY + 0.015, 0);
      tac.receiveShadow = true;
      group.add(tac);

      const edgeLed = new THREE.Mesh(edgeLedGeo, edgeLedMat);
      edgeLed.position.set(side * (trackEdgeX + 0.08), platY + 0.015, 0);
      group.add(edgeLed);

      // Ceramic tiled back walls on both underground and outdoor retaining side!
      const wallH = isUnderground ? roofY - platY : 3.9;
      const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, wallH, platLen),
        this.mats.ceramicTileWallMat
      );
      backWall.position.set(side * (trackEdgeX + platWidth - 0.15), platY + wallH * 0.5, 0);
      backWall.receiveShadow = true;
      group.add(backWall);

      // Illuminated Station Name Plaques & Cultural Poster Lightboxes along ceramic tile wall
      for (const sz of [-52, -18, 18, 52]) {
        const sign = new THREE.Mesh(signGeo, signMat);
        sign.position.set(side * (trackEdgeX + platWidth - 0.36), platY + 2.55, sz);
        sign.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(sign);
      }

      for (let pi = 0; pi < 3; pi++) {
        const pz = -35 + pi * 35;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 1.9), this.mats.psdSteelMat);
        frame.position.set(side * (trackEdgeX + platWidth - 0.34), platY + 1.9, pz);
        const poster = new THREE.Mesh(posterGeo, this.mats.posterMats[pi % this.mats.posterMats.length]);
        poster.position.set(side * (trackEdgeX + platWidth - 0.41), platY + 1.9, pz);
        poster.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(frame, poster);
      }

      // Contoured Waiting Benches & Waste Bins
      for (const bz of [-42, -10, 24, 54]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 2.6), benchMat);
        bench.position.set(side * (trackEdgeX + platWidth - 0.85), platY + 0.24, bz);
        bench.castShadow = true;
        group.add(bench);

        const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.88, 12), binMat);
        bin.position.set(side * (trackEdgeX + platWidth - 0.72), platY + 0.44, bz + 2.2);
        bin.castShadow = true;
        group.add(bin);
      }

      // Platform Screen Doors (Full-height underground, Half-height elevated!)
      if (isUnderground) {
        const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, platLen - 8), accentMat);
        fascia.position.set(side * (trackEdgeX + 0.06), platY + 2.75, 0);
        group.add(fascia);
      }

      const doorH = isUnderground ? 2.15 : 1.38;
      for (let z = -66; z <= 66; z += 4.2) {
        const pil = new THREE.Mesh(psdPillarGeo, this.mats.psdSteelMat);
        pil.position.set(side * (trackEdgeX + 0.06), platY + (isUnderground ? 1.48 : 0.72), z);
        group.add(pil);

        if (z < 64) {
          const dA = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH, 0.85), this.mats.psdGlassMat);
          dA.position.set(side * (trackEdgeX + 0.03), platY + doorH * 0.5 + 0.04, z + 1.65);
          dA.userData.baseZ = z + 1.65;
          dA.userData.slideDir = -1;

          const dB = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH, 0.85), this.mats.psdGlassMat);
          dB.position.set(side * (trackEdgeX + 0.03), platY + doorH * 0.5 + 0.04, z + 2.55);
          dB.userData.baseZ = z + 2.55;
          dB.userData.slideDir = 1;

          group.add(dA, dB);
          if (side > 0) doorsPlus.push(dA, dB);
          else doorsMinus.push(dA, dB);
        }
      }

      // Structural Columns (skip z=0 so platform camera is never blocked) + Overhead Canopy / Ceiling
      for (const cz of [-56, -28, 28, 56]) {
        const col = new THREE.Mesh(colGeo, this.mats.psdSteelMat);
        col.position.set(side * (trackEdgeX + 3.4), platY + (roofY - platY) * 0.5, cz);
        col.castShadow = true;
        group.add(col);
      }

      for (const pz of [-34, 34]) {
        const pids = new THREE.Mesh(pidsGeo, pidsMat);
        pids.position.set(side * (trackEdgeX + 2.2), platY + 3.35, pz);
        group.add(pids);
      }

      // Ribbed Platform Canopy Wing for elevated stations (open sky above center tracks!)
      if (!isUnderground) {
        const wing = new THREE.Mesh(canopyWingGeo, this.mats.canopyMetalMat);
        wing.position.set(side * (trackEdgeX + platWidth * 0.5 - 0.3), roofY - 0.4, 0);
        wing.rotation.z = side * -0.06;
        wing.castShadow = true;
        group.add(wing);
      }

      // Linear LED Luminaire Bars
      const ledStrip = new THREE.Mesh(ledStripGeo, this.mats.ceilingLedMat);
      ledStrip.position.set(side * (trackEdgeX + 2.3), roofY - (isUnderground ? 0.25 : 0.72), 0);
      group.add(ledStrip);

      // Stylized waiting commuters (torso + head)
      for (let p = 0; p < 3; p++) {
        const pz = -38 + p * 34 + side * 4;
        const commGroup = new THREE.Group();
        commGroup.position.set(side * (trackEdgeX + 1.85), platY, pz);
        const coatMat = new THREE.MeshStandardMaterial({
          color: p === 0 ? '#1e293b' : p === 1 ? '#334155' : '#3f2e26',
          roughness: 0.75,
        });
        const legs = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.22), new THREE.MeshStandardMaterial({ color: '#0f172a' }));
        legs.position.y = 0.425;
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.62, 0.24), coatMat);
        torso.position.y = 1.15;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshStandardMaterial({ color: '#d4a373', roughness: 0.6 }));
        head.position.y = 1.58;
        commGroup.add(legs, torso, head);
        group.add(commGroup);
      }
    }

    // Supporting concrete viaduct piers & crossbeams under elevated stations
    if (!isUnderground) {
      const pierH = Math.max(2, pl.y - 0.5);
      for (const pz of [-60, -20, 20, 60]) {
        const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(trackEdgeX * 2 + platWidth * 2 - 1, 1.1, 1.8), this.mats.viaductConcreteMat);
        crossBeam.position.set(0, -0.7, pz);
        const pL = new THREE.Mesh(new THREE.BoxGeometry(1.8, pierH, 1.8), this.mats.viaductConcreteMat);
        pL.position.set(-5.2, -pierH * 0.5 - 1.1, pz);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(1.8, pierH, 1.8), this.mats.viaductConcreteMat);
        pR.position.set(5.2, -pierH * 0.5 - 1.1, pz);
        group.add(crossBeam, pL, pR);
      }
    }

    if (isUnderground) {
      const roof = new THREE.Mesh(roofSlabGeo, this.mats.stationCeilingMat);
      roof.position.set(0, roofY, 0);
      group.add(roof);
    }

    for (const lz of [-44, 0, 44]) {
      const stLight = new THREE.PointLight('#eef6ff', isUnderground ? 42 : 24, 65, 1.35);
      stLight.position.set(0, roofY - 0.85, lz);
      group.add(stLight);
    }

    // Trackside 3-Aspect CBTC Signal Mast at departure end of platform (+Z)
    const sigGroup = new THREE.Group();
    sigGroup.position.set(TRACK_HALF_SEPARATION_M + 1.55, 0.3, 76);
    const sigPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.4, 8), this.mats.psdSteelMat);
    sigPole.position.y = 1.7;
    const sigBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.3), new THREE.MeshStandardMaterial({ color: '#111827' }));
    sigBox.position.y = 3.2;
    const signalGreenPlus = new THREE.Mesh(
      new THREE.CircleGeometry(0.12, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.8, 0.7) })
    );
    signalGreenPlus.position.set(0, 3.45, -0.16);
    signalGreenPlus.rotation.y = Math.PI;
    const signalRedPlus = new THREE.Mesh(
      new THREE.CircleGeometry(0.12, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 0.2, 0.2) })
    );
    signalRedPlus.position.set(0, 2.95, -0.16);
    signalRedPlus.rotation.y = Math.PI;
    sigGroup.add(sigPole, sigBox, signalGreenPlus, signalRedPlus);
    group.add(sigGroup);

    this.detailGroup.add(group);
    this.stationPsdRigs.push({
      stationIndex: stationIdx,
      distanceM: pl.distanceM,
      doorsPlus,
      doorsMinus,
      signalGreenPlus,
      signalRedPlus,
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
      new THREE.MeshStandardMaterial({ color: spec.bodyColor, metalness: 0.72, roughness: 0.24 })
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
        const term = this.engine.getTerminalName(focused);
        updateDetailedTrainRig(this.focusedRig, focused, nextPl?.station.name ?? '', distNext, term);
      }

      for (const psd of this.stationPsdRigs) {
        const isDockedHere = focused.atStationIdx === psd.stationIndex || Math.abs(focused.distanceM - psd.distanceM) < 16;
        const openAmt = isDockedHere ? focused.doorProgress * 0.82 : 0;
        const activeSideDoors = focused.direction > 0 ? psd.doorsPlus : psd.doorsMinus;
        for (const d of activeSideDoors) {
          d.position.z = (d.userData.baseZ as number) + (d.userData.slideDir as number) * openAmt;
        }
        // Trackside signal turns green when doors are closed, red while docked with doors open!
        const greenOn = !(isDockedHere && focused.doorState !== 'closed');
        psd.signalGreenPlus.visible = greenOn;
        psd.signalRedPlus.visible = !greenOn;
      }

      const refY =
        this.cameraMode === 'platform' && track?.stationPlacements[this.platformViewStationIdx]
          ? track.stationPlacements[this.platformViewStationIdx].y
          : focused.worldY;
      const isUnderground = refY < -1.0;

      // Sky & Lighting Adaptation (Underground vs Dusk/Day/Night Elevated!)
      this.skyDomeMesh.visible = !isUnderground;
      this.skyDomeMesh.position.copy(this.camera.position);

      if (isUnderground) {
        (this.scene.background as THREE.Color).set('#03050a');
        this.fog.color.set('#03050a');
        this.fog.density = 0.0038;
        this.sunLight.intensity = 0.06;
        this.hemiLight.intensity = 0.22;
      } else {
        if (this.timeMood === 'day') {
          this.skyMat.uniforms.topColor.value.set('#2563eb');
          this.skyMat.uniforms.midColor.value.set('#60a5fa');
          this.skyMat.uniforms.horizonColor.value.set('#dbeafe');
          this.fog.color.set('#9bb9dc');
          this.sunLight.color.set('#fffbeb');
          this.sunLight.intensity = 2.6;
          this.hemiLight.intensity = 1.1;
        } else if (this.timeMood === 'night') {
          this.skyMat.uniforms.topColor.value.set('#040814');
          this.skyMat.uniforms.midColor.value.set('#0f1a33');
          this.skyMat.uniforms.horizonColor.value.set('#1e2b4a');
          this.fog.color.set('#0d1629');
          this.sunLight.color.set('#93c5fd');
          this.sunLight.intensity = 0.45;
          this.hemiLight.intensity = 0.35;
        } else {
          // Iconic cinematic dusk / golden hour matching the reference!
          this.skyMat.uniforms.topColor.value.set('#1e3156');
          this.skyMat.uniforms.midColor.value.set('#687ba0');
          this.skyMat.uniforms.horizonColor.value.set('#dfb191');
          this.fog.color.set('#7a849c');
          this.sunLight.color.set('#ffebd2');
          this.sunLight.intensity = 2.1;
          this.hemiLight.intensity = 0.85;
        }
        this.fog.density = 0.00048;
      }

      // Keep shadow frustum centered around active train/station
      this.sunLight.position.set(focused.worldX + 95, focused.worldY + 110, focused.worldZ + 75);
      this.sunLight.target.position.set(focused.worldX, focused.worldY, focused.worldZ);
      this.sunLight.target.updateMatrixWorld();
    } else {
      this.skyDomeMesh.visible = false;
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
      let along = totalLen * 0.5 - 1.02;
      let height = 2.60;
      let pitchLook = -0.24;
      if (this.cabPreset === 'windscreen') {
        along = totalLen * 0.5 - 0.05;
        height = 2.72;
        pitchLook = -0.02;
      } else if (this.cabPreset === 'instruments') {
        along = totalLen * 0.5 - 0.86;
        height = 2.46;
        pitchLook = -0.58;
      }
      const cabPos = new THREE.Vector3(focused.worldX, focused.worldY, focused.worldZ)
        .addScaledVector(fwd, along)
        .addScaledVector(up, height);
      this.camera.position.copy(cabPos);
      const lookDir = fwd
        .clone()
        .applyAxisAngle(up, this.interiorYawOffset)
        .addScaledVector(up, pitchLook + this.interiorPitchOffset * 0.6);
      this.camera.lookAt(cabPos.clone().addScaledVector(lookDir, 30));
    } else if (this.cameraMode === 'passenger') {
      const car2Offset = totalLen * 0.5 - carLen * 0.5 - stride;
      let lateral = 0.0;
      let lookAngle = 0.06;
      let alongOffset = 0.0;
      if (this.passengerPreset === 'window') {
        lateral = (spec?.carWidth ?? 2.8) * 0.16;
        lookAngle = -Math.PI * 0.28;
        alongOffset = 1.6;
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
        const edgeX = TRACK_HALF_SEPARATION_M + (spec?.carWidth ?? 2.8) * 0.5 + 2.3;
        const camPos = new THREE.Vector3(
          pl.x + pl.nx * side * edgeX + pl.tx * focused.direction * 14,
          pl.y + 2.75,
          pl.z + pl.nz * side * edgeX + pl.tz * focused.direction * 14
        );
        this.camera.position.copy(camPos);
        const lookAtDist = Math.abs(focused.distanceM - pl.distanceM) < 95;
        if (lookAtDist) {
          this.camera.lookAt(focused.worldX, focused.worldY + 2.25, focused.worldZ);
        } else {
          this.camera.lookAt(
            pl.x + pl.nx * side * 0.8 - pl.tx * focused.direction * 24,
            pl.y + 2.35,
            pl.z + pl.nz * side * 0.8 - pl.tz * focused.direction * 24
          );
        }
      }
    } else if (this.cameraMode === 'chase') {
      // Dramatic 3/4 low trackside hero view framed cleanly between the rails showing coupler, headlights, rails & canopies!
      const trainFront = new THREE.Vector3(focused.worldX, focused.worldY, focused.worldZ)
        .addScaledVector(fwd, totalLen * 0.5 + 1.2);
      const offset = new THREE.Vector3(
        Math.sin(focused.yawRad + this.chaseYawOffset) * Math.cos(this.chasePitchOffset) * this.chaseDist,
        Math.sin(this.chasePitchOffset) * this.chaseDist + 2.35,
        Math.cos(focused.yawRad + this.chaseYawOffset) * Math.cos(this.chasePitchOffset) * this.chaseDist
      );
      this.camera.position.copy(trainFront).add(offset);
      this.camera.lookAt(
        trainFront.x - fwd.x * 12,
        trainFront.y + 2.15,
        trainFront.z - fwd.z * 12
      );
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
        this.chasePitchOffset = Math.max(0.03, Math.min(0.9, this.chasePitchOffset + dy * 0.005));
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
          this.chaseDist = Math.max(12, Math.min(120, this.chaseDist * factor));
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
