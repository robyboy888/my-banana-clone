import * as THREE from 'three';
import type { MetroLine, SimTrain } from '../types/metro';
import { createInCarRouteStripTexture, createTrainSideTexture, type MaterialBundle } from './textures';

export interface AnimatedTrainRig {
  root: THREE.Group;
  line: MetroLine;
  doorsLeft: THREE.Mesh[];
  doorsRight: THREE.Mesh[];
  doorLamps: THREE.Mesh[];
  leverPivot: THREE.Group;
  headlightLeft: THREE.SpotLight;
  headlightRight: THREE.SpotLight;
  headlightCones: THREE.Mesh[];
  cabConsoleTex: THREE.CanvasTexture;
  cabConsoleCtx: CanvasRenderingContext2D;
  routeStripMats: THREE.MeshBasicMaterial[];
  lastRouteStationIdx: number;
  dispose: () => void;
}

/**
 * Builds a photorealistic 1:1 multi-car Beijing Subway trainset with detailed cab,
 * walkable/viewable passenger saloon, animated doors, pantographs/bogies, and spotlights.
 */
export function buildDetailedTrainRig(line: MetroLine, mats: MaterialBundle): AnimatedTrainRig {
  const root = new THREE.Group();
  const spec = line.rollingStock;
  const cars = spec.cars;
  const carLen = spec.carLength;
  const gap = 0.72;
  const stride = carLen + gap;
  const totalLen = cars * carLen + (cars - 1) * gap;
  const w = spec.carWidth;
  const h = spec.carHeight;
  const floorY = 1.08; // height above railhead

  const sideTex = createTrainSideTexture(line);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: sideTex,
    metalness: 0.72,
    roughness: 0.24,
    envMapIntensity: 1.45,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: '#9aa3af',
    metalness: 0.55,
    roughness: 0.36,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: '#1b1f27',
    metalness: 0.6,
    roughness: 0.75,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: spec.stripeColor,
    metalness: 0.35,
    roughness: 0.35,
  });
  const interiorWallMat = new THREE.MeshStandardMaterial({
    color: '#e5e9ef',
    roughness: 0.55,
    metalness: 0.08,
  });
  const interiorFloorMat = new THREE.MeshStandardMaterial({
    color: '#3c434f',
    roughness: 0.65,
    metalness: 0.1,
  });
  const seatMat = new THREE.MeshStandardMaterial({
    color: spec.stripeColor,
    roughness: 0.45,
    metalness: 0.15,
  });
  const steelPoleMat = new THREE.MeshStandardMaterial({
    color: '#d8e0ea',
    metalness: 0.92,
    roughness: 0.16,
  });
  const doorPanelMat = new THREE.MeshStandardMaterial({
    color: '#cfd6df',
    metalness: 0.65,
    roughness: 0.26,
  });
  const doorLampMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
  const headlightBulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.1, 2.7) });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.2, 0.2) });

  // Dynamic cab console canvas
  const cabCanvas = document.createElement('canvas');
  cabCanvas.width = 512;
  cabCanvas.height = 256;
  const cabCtx = cabCanvas.getContext('2d')!;
  const cabConsoleTex = new THREE.CanvasTexture(cabCanvas);
  cabConsoleTex.colorSpace = THREE.SRGBColorSpace;
  const cabConsoleMat = new THREE.MeshBasicMaterial({ map: cabConsoleTex });

  const initialRouteTex = createInCarRouteStripTexture(line, 0, 1);
  const routeStripMat = new THREE.MeshBasicMaterial({ map: initialRouteTex });

  const doorsLeft: THREE.Mesh[] = [];
  const doorsRight: THREE.Mesh[] = [];
  const doorLamps: THREE.Mesh[] = [];
  const headlightCones: THREE.Mesh[] = [];
  const disposables: { dispose: () => void }[] = [
    sideTex,
    bodyMat,
    roofMat,
    chassisMat,
    accentMat,
    interiorWallMat,
    interiorFloorMat,
    seatMat,
    steelPoleMat,
    doorPanelMat,
    doorLampMat,
    headlightBulbMat,
    tailLightMat,
    cabConsoleTex,
    cabConsoleMat,
    initialRouteTex,
    routeStripMat,
  ];

  // Shared geometries
  const floorGeo = new THREE.BoxGeometry(w - 0.12, 0.14, carLen - 0.2);
  const roofGeo = new THREE.BoxGeometry(w - 0.14, 0.18, carLen - 0.25);
  const ceilingStripGeo = new THREE.BoxGeometry(0.14, 0.04, carLen - 1.2);
  const acUnitGeo = new THREE.BoxGeometry(1.75, 0.34, 3.2);
  const bogieGeo = new THREE.BoxGeometry(2.1, 0.55, 2.8);
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16);
  const doorGeo = new THREE.BoxGeometry(0.06, 1.92, 0.68);
  const doorWinGeo = new THREE.BoxGeometry(0.07, 0.85, 0.48);
  const pillarGeo = new THREE.BoxGeometry(0.12, h - floorY - 0.15, 1.4);
  const underWinWallGeo = new THREE.BoxGeometry(0.11, 0.92, carLen - 0.3);
  const upperWinWallGeo = new THREE.BoxGeometry(0.11, 0.48, carLen - 0.3);
  const glassBandGeo = new THREE.BoxGeometry(0.04, 1.15, carLen - 0.5);
  const seatGeo = new THREE.BoxGeometry(0.46, 0.42, 2.35);
  const poleGeo = new THREE.CylinderGeometry(0.022, 0.022, 2.15, 8);
  const handrailGeo = new THREE.CylinderGeometry(0.018, 0.018, carLen - 1.5, 8);
  const gangwayGeo = new THREE.BoxGeometry(1.65, 2.25, gap + 0.24);
  const lampGeo = new THREE.BoxGeometry(0.06, 0.06, 0.18);
  const routeStripGeo = new THREE.PlaneGeometry(1.35, 0.17);

  disposables.push(
    floorGeo,
    roofGeo,
    ceilingStripGeo,
    acUnitGeo,
    bogieGeo,
    wheelGeo,
    doorGeo,
    doorWinGeo,
    pillarGeo,
    underWinWallGeo,
    upperWinWallGeo,
    glassBandGeo,
    seatGeo,
    poleGeo,
    handrailGeo,
    gangwayGeo,
    lampGeo,
    routeStripGeo
  );

  let leverPivot = new THREE.Group();
  let headlightLeft = new THREE.SpotLight('#fff8e8', 42, 165, Math.PI / 6.5, 0.52, 1.25);
  let headlightRight = new THREE.SpotLight('#fff8e8', 42, 165, Math.PI / 6.5, 0.52, 1.25);

  const carDoorCount = carLen > 20 ? 5 : 4;
  const doorSlots: number[] = [];
  for (let d = 0; d < carDoorCount; d++) {
    doorSlots.push(((d + 0.5) / carDoorCount - 0.5) * (carLen - 2.6));
  }

  for (let c = 0; c < cars; c++) {
    // Car 0 is front (+Z forward); car (cars-1) is tail (-Z)
    const carCenterZ = totalLen * 0.5 - carLen * 0.5 - c * stride;
    const carGroup = new THREE.Group();
    carGroup.position.set(0, 0, carCenterZ);
    root.add(carGroup);

    const isLead = c === 0;
    const isTail = c === cars - 1;

    // Underframe & Bogies
    const chassis = new THREE.Mesh(floorGeo, chassisMat);
    chassis.position.set(0, floorY - 0.08, 0);
    carGroup.add(chassis);

    const salFloor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.22, 0.03, carLen - 0.3), interiorFloorMat);
    salFloor.position.set(0, floorY + 0.01, 0);
    carGroup.add(salFloor);

    for (const bz of [-carLen * 0.3, carLen * 0.3]) {
      const bogie = new THREE.Mesh(bogieGeo, chassisMat);
      bogie.position.set(0, 0.45, bz);
      carGroup.add(bogie);
      for (const wz of [-0.95, 0.95]) {
        for (const wx of [-0.74, 0.74]) {
          const wh = new THREE.Mesh(wheelGeo, mats.railSteelMat);
          wh.rotation.z = Math.PI / 2;
          wh.position.set(wx, 0.42, bz + wz);
          carGroup.add(wh);
        }
      }
    }

    // Roof + HVAC units + Ceiling LED light strips
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, h - 0.09, 0);
    carGroup.add(roof);

    for (const az of [-carLen * 0.24, carLen * 0.24]) {
      const ac = new THREE.Mesh(acUnitGeo, roofMat);
      ac.position.set(0, h + 0.14, az);
      carGroup.add(ac);
    }

    // Overhead Pantograph on alternating cars if overhead catenary
    if (spec.power === 'overhead_catenary' && (c === 1 || c === cars - 2)) {
      const pantoGroup = new THREE.Group();
      pantoGroup.position.set(0, h + 0.04, 0);
      const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.45), steelPoleMat);
      arm1.position.set(0, 0.38, -0.3);
      arm1.rotation.x = 0.5;
      const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.45), steelPoleMat);
      arm2.position.set(0, 0.98, 0.1);
      arm2.rotation.x = -0.45;
      const collector = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.05, 0.18), steelPoleMat);
      collector.position.set(0, 1.32, 0.48);
      pantoGroup.add(arm1, arm2, collector);
      carGroup.add(pantoGroup);
    }

    // Interior ceiling glowing LED strips
    for (const lx of [-0.52, 0.52]) {
      const led = new THREE.Mesh(ceilingStripGeo, mats.ceilingLedMat);
      led.position.set(lx, h - 0.22, 0);
      carGroup.add(led);
    }

    // Interior illumination (only in lead + car 1 & 2 for performance)
    if (c <= 2) {
      const carLight = new THREE.PointLight('#eef6ff', 7.5, 16, 1.4);
      carLight.position.set(0, h - 0.45, 0);
      carGroup.add(carLight);
    }

    // Lower & Upper Side Body Panels (with full-height door cutouts visual)
    for (const side of [-1, 1]) {
      const sx = side * (w * 0.5 - 0.055);
      const lower = new THREE.Mesh(underWinWallGeo, bodyMat);
      lower.position.set(sx, floorY + 0.46, 0);
      carGroup.add(lower);

      const upper = new THREE.Mesh(upperWinWallGeo, bodyMat);
      upper.position.set(sx, h - 0.34, 0);
      carGroup.add(upper);

      // Exterior color stripe strip
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.19, carLen - 0.28), accentMat);
      stripe.position.set(side * (w * 0.5 + 0.005), floorY + 0.78, 0);
      carGroup.add(stripe);

      // Window Glass band
      const glass = new THREE.Mesh(glassBandGeo, mats.windowGlassMat);
      glass.position.set(sx, floorY + 1.5, 0);
      carGroup.add(glass);

      // Pillars between windows & doors
      for (let p = 0; p < carDoorCount + 1; p++) {
        const pz = ((p / carDoorCount) - 0.5) * (carLen - 1.5);
        const pil = new THREE.Mesh(pillarGeo, bodyMat);
        pil.position.set(sx, floorY + (h - floorY) * 0.5 - 0.06, pz);
        carGroup.add(pil);
      }

      // Sliding Double-Leaf Doors + Amber Door Lamps + Above-Door LCD Route Strips
      for (const dz of doorSlots) {
        const doorLeafA = new THREE.Mesh(doorGeo, doorPanelMat);
        doorLeafA.position.set(side * (w * 0.5 - 0.01), floorY + 0.98, dz - 0.35);
        const winA = new THREE.Mesh(doorWinGeo, mats.windowGlassMat);
        winA.position.set(0, 0.26, 0);
        doorLeafA.add(winA);

        const doorLeafB = new THREE.Mesh(doorGeo, doorPanelMat);
        doorLeafB.position.set(side * (w * 0.5 - 0.01), floorY + 0.98, dz + 0.35);
        const winB = new THREE.Mesh(doorWinGeo, mats.windowGlassMat);
        winB.position.set(0, 0.26, 0);
        doorLeafB.add(winB);

        doorLeafA.userData.baseZ = dz - 0.35;
        doorLeafA.userData.slideDir = -1;
        doorLeafB.userData.baseZ = dz + 0.35;
        doorLeafB.userData.slideDir = 1;

        carGroup.add(doorLeafA, doorLeafB);
        if (side < 0) doorsLeft.push(doorLeafA, doorLeafB);
        else doorsRight.push(doorLeafA, doorLeafB);

        // Amber door warning lamp
        const lamp = new THREE.Mesh(lampGeo, doorLampMat);
        lamp.position.set(side * (w * 0.5 + 0.02), h - 0.38, dz);
        carGroup.add(lamp);
        doorLamps.push(lamp);

        // Interior LCD dynamic route strip above doors (cars 0, 1, 2)
        if (c <= 2) {
          const strip = new THREE.Mesh(routeStripGeo, routeStripMat);
          strip.position.set(side * (w * 0.5 - 0.14), floorY + 2.08, dz);
          strip.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          carGroup.add(strip);
        }
      }

      // Longitudinal passenger seats between doors
      for (let s = 0; s < carDoorCount - 1; s++) {
        const sz = (doorSlots[s] + doorSlots[s + 1]) * 0.5;
        const seat = new THREE.Mesh(seatGeo, seatMat);
        seat.position.set(side * (w * 0.5 - 0.34), floorY + 0.24, sz);
        carGroup.add(seat);
      }
    }

    // Interior vertical stanchions & overhead handrails with grab loops
    if (c <= 2) {
      for (const rz of doorSlots) {
        for (const rx of [-0.46, 0.46]) {
          const pole = new THREE.Mesh(poleGeo, steelPoleMat);
          pole.position.set(rx, floorY + 1.08, rz);
          carGroup.add(pole);
        }
      }
      for (const rx of [-0.56, 0.56]) {
        const rail = new THREE.Mesh(handrailGeo, steelPoleMat);
        rail.rotation.x = Math.PI / 2;
        rail.position.set(rx, floorY + 2.02, 0);
        carGroup.add(rail);
      }
    }

    // Articulated Gangway connecting to next car
    if (!isTail) {
      const gangway = new THREE.Mesh(gangwayGeo, chassisMat);
      gangway.position.set(0, floorY + 1.15, -carLen * 0.5 - gap * 0.5);
      carGroup.add(gangway);
    }

    // Nose / Driver Cab (Lead Car) or Tail Mask (Tail Car)
    if (isLead || isTail) {
      const endDir = isLead ? 1 : -1;
      const noseGroup = new THREE.Group();
      noseGroup.position.set(0, 0, endDir * (carLen * 0.5));
      if (!isLead) noseGroup.rotation.y = Math.PI;
      carGroup.add(noseGroup);

      const noseLen = spec.noseStyle === 'bullet' ? 2.4 : spec.noseStyle === 'aerodynamic' ? 1.5 : 0.95;
      const lowerMask = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 1.15, noseLen), bodyMat);
      lowerMask.position.set(0, floorY + 0.52, noseLen * 0.35);
      noseGroup.add(lowerMask);

      const frontStripe = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.22, noseLen * 0.72), accentMat);
      frontStripe.position.set(0, floorY + 0.78, noseLen * 0.42);
      noseGroup.add(frontStripe);

      // Sloped windshield frame & clear front glass (transparent so driver cab view looks right out!)
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#9ecae6',
        transparent: true,
        opacity: 0.16,
        roughness: 0.05,
        depthWrite: false,
      });
      disposables.push(glassMat);

      const windshield = new THREE.Mesh(new THREE.BoxGeometry(w - 0.28, 1.15, 0.05), glassMat);
      windshield.position.set(0, floorY + 1.65, noseLen * 0.55);
      windshield.rotation.x = spec.noseStyle === 'bullet' ? -0.35 : -0.14;
      noseGroup.add(windshield);

      // Windshield frame pillars
      for (const px of [-w * 0.46, w * 0.46]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.16), chassisMat);
        frame.position.set(px, floorY + 1.65, noseLen * 0.55);
        frame.rotation.x = spec.noseStyle === 'bullet' ? -0.35 : -0.14;
        noseGroup.add(frame);
      }

      // Twin Headlights & Tail Lights
      for (const hx of [-w * 0.33, w * 0.33]) {
        const bulb = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.16, 0.08),
          isLead ? headlightBulbMat : tailLightMat
        );
        bulb.position.set(hx, floorY + 0.48, noseLen * 0.86);
        noseGroup.add(bulb);
      }

      if (isLead) {
        // Detailed Driver Console inside front cab
        const desk = new THREE.Mesh(new THREE.BoxGeometry(w - 0.45, 0.72, 0.72), chassisMat);
        desk.position.set(0, floorY + 0.48, -0.35);
        noseGroup.add(desk);

        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.34), cabConsoleMat);
        screen.position.set(0, floorY + 0.88, -0.2);
        screen.rotation.x = -Math.PI * 0.36;
        screen.rotation.y = Math.PI; // face backward toward driver
        noseGroup.add(screen);

        // Moving Master Controller Lever (牵引/制动手柄)
        leverPivot = new THREE.Group();
        leverPivot.position.set(-0.42, floorY + 0.86, -0.28);
        const leverShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), steelPoleMat);
        leverShaft.position.set(0, 0.11, 0);
        const leverKnob = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), accentMat);
        leverKnob.position.set(0, 0.23, 0);
        leverPivot.add(leverShaft, leverKnob);
        noseGroup.add(leverPivot);

        // Cab interior bulkhead behind driver (keeps transparent window view unobstructed)
        const cabSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.75, 0.48), chassisMat);
        cabSeat.position.set(0, floorY + 0.42, -1.15);
        noseGroup.add(cabSeat);

        // Real SpotLights + Volumetric Light Cones shining down the tunnel ahead
        headlightLeft.position.set(-w * 0.32, floorY + 0.55, totalLen * 0.5 + noseLen * 0.85);
        headlightRight.position.set(w * 0.32, floorY + 0.55, totalLen * 0.5 + noseLen * 0.85);

        const targetL = new THREE.Object3D();
        targetL.position.set(-0.6, floorY - 0.8, totalLen * 0.5 + 75);
        const targetR = new THREE.Object3D();
        targetR.position.set(0.6, floorY - 0.8, totalLen * 0.5 + 75);
        root.add(targetL, targetR);
        headlightLeft.target = targetL;
        headlightRight.target = targetR;
        root.add(headlightLeft, headlightRight);
      }
    }
  }

  return {
    root,
    line,
    doorsLeft,
    doorsRight,
    doorLamps,
    leverPivot,
    headlightLeft,
    headlightRight,
    headlightCones,
    cabConsoleTex,
    cabConsoleCtx: cabCtx,
    routeStripMats: [routeStripMat],
    lastRouteStationIdx: -1,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}

/**
 * Updates animated doors, master controller lever, headlights, and live digital cab gauges.
 */
export function updateDetailedTrainRig(
  rig: AnimatedTrainRig,
  train: SimTrain,
  nextStationName: string,
  distToNextM: number
): void {
  const slideOffset = train.doorProgress * 0.68;
  for (const d of rig.doorsLeft) {
    d.position.z = (d.userData.baseZ as number) + (d.userData.slideDir as number) * slideOffset;
  }
  for (const d of rig.doorsRight) {
    d.position.z = (d.userData.baseZ as number) + (d.userData.slideDir as number) * slideOffset;
  }

  // Blinking amber door lamps when opening/closing
  const lampOn =
    train.doorState === 'open' ||
    ((train.doorState === 'opening' || train.doorState === 'closing') && Math.floor(performance.now() / 220) % 2 === 0);
  for (const l of rig.doorLamps) {
    l.visible = lampOn;
  }

  // Master controller lever tilt (-5 EB .. +4 P4)
  rig.leverPivot.rotation.x = -(train.throttleNotch / 5) * 0.55;

  // Headlight intensity toggle
  const intensity = train.headlightHigh ? 52 : 20;
  rig.headlightLeft.intensity = intensity;
  rig.headlightRight.intensity = intensity;
  for (const c of rig.headlightCones) {
    c.visible = train.headlightHigh;
  }

  // Refresh digital cab ATP / Speedometer screen
  const ctx = rig.cabConsoleCtx;
  const kmh = Math.round(train.speedMps * 3.6);
  const limitKmh = Math.round(train.targetSpeedMps * 3.6);

  ctx.fillStyle = '#070c17';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 248);

  // Speed readout
  ctx.fillStyle = kmh > limitKmh + 2 ? '#ef4444' : '#38bdf8';
  ctx.font = 'bold 84px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(String(kmh).padStart(2, '0'), 28, 108);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('km/h', 142, 106);

  // ATP Target bar
  ctx.fillStyle = '#22c55e';
  ctx.font = '600 22px monospace';
  ctx.fillText(`ATP LIMIT: ${limitKmh} km/h`, 28, 152);
  ctx.fillStyle = train.atoEnabled ? '#38bdf8' : '#f59e0b';
  ctx.fillText(train.atoEnabled ? 'MODE: ATO AUTO' : 'MODE: MANUAL CBTC', 28, 190);

  // Next station panel on right
  ctx.fillStyle = '#111827';
  ctx.fillRect(285, 22, 205, 212);
  ctx.fillStyle = rig.line.color;
  ctx.fillRect(285, 22, 205, 10);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
  ctx.fillText(nextStationName.slice(0, 6), 300, 78);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(`${Math.round(distToNextM)} m`, 300, 128);
  ctx.fillStyle = train.doorState === 'closed' ? '#4ade80' : '#f97316';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(train.doorState === 'closed' ? 'DOORS CLOSED' : 'DOORS OPEN', 300, 185);
  rig.cabConsoleTex.needsUpdate = true;

  // Update in-car route strip when station changes
  if (rig.lastRouteStationIdx !== train.currentStationIdx) {
    rig.lastRouteStationIdx = train.currentStationIdx;
    const newTex = createInCarRouteStripTexture(rig.line, train.currentStationIdx, train.nextStationIdx);
    const oldTex = rig.routeStripMats[0].map;
    rig.routeStripMats[0].map = newTex;
    rig.routeStripMats[0].needsUpdate = true;
    oldTex?.dispose();
  }
}
