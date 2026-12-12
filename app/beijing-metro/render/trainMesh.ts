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
  cabConsoleTex: THREE.CanvasTexture;
  cabConsoleCtx: CanvasRenderingContext2D;
  ledMatrixTex: THREE.CanvasTexture;
  ledMatrixCtx: CanvasRenderingContext2D;
  routeStripMats: THREE.MeshBasicMaterial[];
  lastRouteStationIdx: number;
  lastLedText: string;
  dispose: () => void;
}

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
  const floorY = 1.08;

  const sideTex = createTrainSideTexture(line);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: sideTex,
    metalness: 0.74,
    roughness: 0.22,
    envMapIntensity: 1.55,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: '#171c24',
    metalness: 0.55,
    roughness: 0.42,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: '#aab3bf',
    metalness: 0.58,
    roughness: 0.34,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: '#1b1f27',
    metalness: 0.65,
    roughness: 0.72,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: spec.stripeColor,
    metalness: 0.35,
    roughness: 0.32,
  });
  const interiorFloorMat = new THREE.MeshStandardMaterial({
    color: '#38404d',
    roughness: 0.58,
    metalness: 0.14,
  });
  const seatMat = new THREE.MeshStandardMaterial({
    color: spec.stripeColor,
    roughness: 0.48,
    metalness: 0.12,
  });
  const steelPoleMat = new THREE.MeshStandardMaterial({
    color: '#dce4ee',
    metalness: 0.94,
    roughness: 0.14,
  });
  const doorPanelMat = new THREE.MeshStandardMaterial({
    color: '#d4dbe4',
    metalness: 0.68,
    roughness: 0.22,
  });
  const doorLampMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
  const headlightBulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.38, 1.2) });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.15, 0.15) });

  // Dynamic cab console canvas (Analog speed dial + Air gauge + CBTC digital panel)
  const cabCanvas = document.createElement('canvas');
  cabCanvas.width = 768;
  cabCanvas.height = 320;
  const cabCtx = cabCanvas.getContext('2d')!;
  const cabConsoleTex = new THREE.CanvasTexture(cabCanvas);
  cabConsoleTex.colorSpace = THREE.SRGBColorSpace;
  const cabConsoleMat = new THREE.MeshBasicMaterial({ map: cabConsoleTex, side: THREE.DoubleSide });

  // Glowing amber LED matrix display on train front
  const ledCanvas = document.createElement('canvas');
  ledCanvas.width = 512;
  ledCanvas.height = 96;
  const ledCtx = ledCanvas.getContext('2d')!;
  const ledMatrixTex = new THREE.CanvasTexture(ledCanvas);
  ledMatrixTex.colorSpace = THREE.SRGBColorSpace;
  const ledMatrixMat = new THREE.MeshBasicMaterial({ map: ledMatrixTex });

  const initialRouteTex = createInCarRouteStripTexture(line, 0, 1);
  const routeStripMat = new THREE.MeshBasicMaterial({ map: initialRouteTex });

  const doorsLeft: THREE.Mesh[] = [];
  const doorsRight: THREE.Mesh[] = [];
  const doorLamps: THREE.Mesh[] = [];
  const disposables: { dispose: () => void }[] = [
    sideTex,
    bodyMat,
    darkTrimMat,
    roofMat,
    chassisMat,
    accentMat,
    interiorFloorMat,
    seatMat,
    steelPoleMat,
    doorPanelMat,
    doorLampMat,
    headlightBulbMat,
    tailLightMat,
    cabConsoleTex,
    cabConsoleMat,
    ledMatrixTex,
    ledMatrixMat,
    initialRouteTex,
    routeStripMat,
  ];

  const floorGeo = new THREE.BoxGeometry(w - 0.12, 0.14, carLen - 0.2);
  const roofGeo = new THREE.BoxGeometry(w - 0.14, 0.18, carLen - 0.25);
  const ceilingStripGeo = new THREE.BoxGeometry(0.16, 0.04, carLen - 1.2);
  const acUnitGeo = new THREE.BoxGeometry(1.78, 0.34, 3.2);
  const bogieGeo = new THREE.BoxGeometry(2.12, 0.52, 2.85);
  const wheelGeo = new THREE.CylinderGeometry(0.43, 0.43, 0.14, 18);
  const airTankGeo = new THREE.CylinderGeometry(0.22, 0.22, 1.55, 12);
  const doorGeo = new THREE.BoxGeometry(0.06, 1.92, 0.68);
  const doorWinGeo = new THREE.BoxGeometry(0.07, 0.85, 0.48);
  const pillarGeo = new THREE.BoxGeometry(0.11, h - floorY - 0.15, 0.38);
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
    airTankGeo,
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
  const headlightLeft = new THREE.SpotLight('#fff7e6', 28, 165, Math.PI / 6.2, 0.58, 1.25);
  const headlightRight = new THREE.SpotLight('#fff7e6', 28, 165, Math.PI / 6.2, 0.58, 1.25);

  const carDoorCount = carLen > 20 ? 5 : 4;
  const doorSlots: number[] = [];
  for (let d = 0; d < carDoorCount; d++) {
    doorSlots.push(((d + 0.5) / carDoorCount - 0.5) * (carLen - 2.6));
  }

  for (let c = 0; c < cars; c++) {
    const carCenterZ = totalLen * 0.5 - carLen * 0.5 - c * stride;
    const carGroup = new THREE.Group();
    carGroup.position.set(0, 0, carCenterZ);
    root.add(carGroup);

    const isLead = c === 0;
    const isTail = c === cars - 1;

    // Underframe, Air Tanks & Bogies (with castShadow so train throws crisp shadow onto rails/sleepers!)
    const chassis = new THREE.Mesh(floorGeo, chassisMat);
    chassis.position.set(0, floorY - 0.08, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    carGroup.add(chassis);

    const airTank = new THREE.Mesh(airTankGeo, chassisMat);
    airTank.rotation.x = Math.PI / 2;
    airTank.position.set(0.55, floorY - 0.34, 0);
    carGroup.add(airTank);

    const salFloor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.22, 0.03, carLen - 0.3), interiorFloorMat);
    salFloor.position.set(0, floorY + 0.01, 0);
    carGroup.add(salFloor);

    for (const bz of [-carLen * 0.3, carLen * 0.3]) {
      const bogie = new THREE.Mesh(bogieGeo, chassisMat);
      bogie.position.set(0, 0.45, bz);
      bogie.castShadow = true;
      carGroup.add(bogie);
      for (const wz of [-0.95, 0.95]) {
        for (const wx of [-0.74, 0.74]) {
          const wh = new THREE.Mesh(wheelGeo, mats.railSteelMat);
          wh.rotation.z = Math.PI / 2;
          wh.position.set(wx, 0.43, bz + wz);
          carGroup.add(wh);
        }
      }
    }

    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, h - 0.09, 0);
    roof.castShadow = true;
    carGroup.add(roof);

    for (const az of [-carLen * 0.24, carLen * 0.24]) {
      const ac = new THREE.Mesh(acUnitGeo, roofMat);
      ac.position.set(0, h + 0.14, az);
      ac.castShadow = true;
      carGroup.add(ac);
    }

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

    for (const lx of [-0.52, 0.52]) {
      const led = new THREE.Mesh(ceilingStripGeo, mats.ceilingLedMat);
      led.position.set(lx, h - 0.22, 0);
      carGroup.add(led);
    }

    if (c <= 2) {
      const carLight = new THREE.PointLight('#eef6ff', 8.5, 16, 1.35);
      carLight.position.set(0, h - 0.45, 0);
      carGroup.add(carLight);
    }

    for (const side of [-1, 1]) {
      const sx = side * (w * 0.5 - 0.055);
      const lower = new THREE.Mesh(underWinWallGeo, bodyMat);
      lower.position.set(sx, floorY + 0.46, 0);
      lower.castShadow = true;
      carGroup.add(lower);

      const upper = new THREE.Mesh(upperWinWallGeo, bodyMat);
      upper.position.set(sx, h - 0.34, 0);
      upper.castShadow = true;
      carGroup.add(upper);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, carLen - 0.28), accentMat);
      stripe.position.set(side * (w * 0.5 + 0.006), floorY + 0.78, 0);
      carGroup.add(stripe);

      const glass = new THREE.Mesh(glassBandGeo, mats.windowGlassMat);
      glass.position.set(sx, floorY + 1.5, 0);
      carGroup.add(glass);

      // Sleek pillars placed cleanly between window bays (leaving big panoramic glass openings)
      for (let p = 0; p < carDoorCount + 1; p++) {
        const pz = (p / carDoorCount - 0.5) * (carLen - 1.2);
        const pil = new THREE.Mesh(pillarGeo, darkTrimMat);
        pil.position.set(sx, floorY + (h - floorY) * 0.5 - 0.06, pz);
        carGroup.add(pil);
      }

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

        const lamp = new THREE.Mesh(lampGeo, doorLampMat);
        lamp.position.set(side * (w * 0.5 + 0.025), h - 0.38, dz);
        carGroup.add(lamp);
        doorLamps.push(lamp);

        if (c <= 2) {
          const strip = new THREE.Mesh(routeStripGeo, routeStripMat);
          strip.position.set(side * (w * 0.5 - 0.14), floorY + 2.08, dz);
          strip.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          carGroup.add(strip);
        }
      }

      for (let s = 0; s < carDoorCount - 1; s++) {
        const sz = (doorSlots[s] + doorSlots[s + 1]) * 0.5;
        const seat = new THREE.Mesh(seatGeo, seatMat);
        seat.position.set(side * (w * 0.5 - 0.34), floorY + 0.24, sz);
        carGroup.add(seat);
      }
    }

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

    if (!isTail) {
      const gangway = new THREE.Mesh(gangwayGeo, chassisMat);
      gangway.position.set(0, floorY + 1.15, -carLen * 0.5 - gap * 0.5);
      carGroup.add(gangway);
    }

    // Photorealistic Front Cab Nose & Rear Tail Mask with Coupler, LED Matrix, Wiper & Lights
    if (isLead || isTail) {
      const endDir = isLead ? 1 : -1;
      const noseGroup = new THREE.Group();
      noseGroup.position.set(0, 0, endDir * (carLen * 0.5));
      if (!isLead) noseGroup.rotation.y = Math.PI;
      carGroup.add(noseGroup);

      const noseLen = spec.noseStyle === 'bullet' ? 2.2 : spec.noseStyle === 'aerodynamic' ? 1.45 : 0.92;
      const lowerMask = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.92, noseLen * 0.75), darkTrimMat);
      lowerMask.position.set(0, floorY + 0.42, noseLen * 0.52);
      lowerMask.castShadow = true;
      noseGroup.add(lowerMask);

      const frontStripe = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, 0.22, noseLen * 0.78), accentMat);
      frontStripe.position.set(0, floorY + 0.72, noseLen * 0.42);
      noseGroup.add(frontStripe);

      // Front Bumper + 3D Scharfenberg Automatic Coupler (车钩)!
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, 0.22, 0.34), chassisMat);
      bumper.position.set(0, floorY - 0.18, noseLen * 0.72);
      noseGroup.add(bumper);

      const couplerShaft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.65), chassisMat);
      couplerShaft.position.set(0, floorY - 0.22, noseLen * 0.92);
      const couplerHead = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.32), steelPoleMat);
      couplerHead.position.set(0, floorY - 0.22, noseLen * 1.18);
      const couplerCone = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.12, 12), darkTrimMat);
      couplerCone.rotation.x = Math.PI / 2;
      couplerCone.position.set(-0.08, floorY - 0.22, noseLen * 1.35);
      noseGroup.add(couplerShaft, couplerHead, couplerCone);

      // Sloped windshield + frame + wiper
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#a8d1ea',
        transparent: true,
        opacity: 0.15,
        roughness: 0.04,
        depthWrite: false,
      });
      disposables.push(glassMat);

      const windTilt = spec.noseStyle === 'bullet' ? -0.34 : -0.14;
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(w - 0.26, 1.18, 0.05), glassMat);
      windshield.position.set(0, floorY + 1.66, noseLen * 0.56);
      windshield.rotation.x = windTilt;
      noseGroup.add(windshield);

      for (const px of [-w * 0.46, w * 0.46]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.32, 0.18), darkTrimMat);
        frame.position.set(px, floorY + 1.66, noseLen * 0.56);
        frame.rotation.x = windTilt;
        noseGroup.add(frame);
      }

      // Header brow + glowing amber LED destination/train number display
      const headerBrow = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.28, noseLen * 0.65), darkTrimMat);
      headerBrow.position.set(0, h - 0.18, noseLen * 0.26);
      noseGroup.add(headerBrow);

      const ledScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.22), ledMatrixMat);
      ledScreen.position.set(0, floorY + 1.18, noseLen * 0.7);
      ledScreen.rotation.x = windTilt;
      noseGroup.add(ledScreen);

      // Windshield wiper
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.03), darkTrimMat);
      wiper.position.set(0.28, floorY + 1.52, noseLen * 0.61);
      wiper.rotation.set(windTilt, 0, -0.35);
      noseGroup.add(wiper);

      // Twin Headlight housings + inner bulbs + line color badge
      for (const hx of [-w * 0.34, w * 0.34]) {
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.1), chassisMat);
        housing.position.set(hx, floorY + 0.45, noseLen * 0.82);
        const bulb = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.15, 0.08),
          isLead ? headlightBulbMat : tailLightMat
        );
        bulb.position.set(hx, floorY + 0.45, noseLen * 0.85);
        noseGroup.add(housing, bulb);
      }

      if (isLead) {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(w - 0.42, 0.48, 0.62), darkTrimMat);
        desk.position.set(0, floorY + 0.28, -0.24);
        noseGroup.add(desk);

        const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.42), cabConsoleMat);
        screen.position.set(0, floorY + 0.86, -0.22);
        screen.rotation.order = 'YXZ';
        screen.rotation.y = Math.PI;
        screen.rotation.x = -0.56; // bottom closer to driver, top tilted toward windshield
        const consoleBack = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.46, 0.06), darkTrimMat);
        consoleBack.position.set(0, 0, -0.04); // directly behind screen
        screen.add(consoleBack);
        noseGroup.add(screen);

        // Moving Master Controller Lever (牵引/制动手柄)
        leverPivot = new THREE.Group();
        leverPivot.position.set(-0.42, floorY + 0.56, -0.36);
        const leverShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.30, 8), steelPoleMat);
        leverShaft.position.set(0, 0.14, 0);
        const leverKnob = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.055), accentMat);
        leverKnob.position.set(0, 0.29, 0);
        leverPivot.add(leverShaft, leverKnob);
        noseGroup.add(leverPivot);

        const cabSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.75, 0.48), chassisMat);
        cabSeat.position.set(0, floorY + 0.42, -1.15);
        noseGroup.add(cabSeat);

        headlightLeft.position.set(-w * 0.34, floorY + 0.55, totalLen * 0.5 + noseLen * 0.88);
        headlightRight.position.set(w * 0.34, floorY + 0.55, totalLen * 0.5 + noseLen * 0.88);

        const targetL = new THREE.Object3D();
        targetL.position.set(-0.6, floorY - 0.8, totalLen * 0.5 + 80);
        const targetR = new THREE.Object3D();
        targetR.position.set(0.6, floorY - 0.8, totalLen * 0.5 + 80);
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
    cabConsoleTex,
    cabConsoleCtx: cabCtx,
    ledMatrixTex,
    ledMatrixCtx: ledCtx,
    routeStripMats: [routeStripMat],
    lastRouteStationIdx: -1,
    lastLedText: '',
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}

export function updateDetailedTrainRig(
  rig: AnimatedTrainRig,
  train: SimTrain,
  nextStationName: string,
  distToNextM: number,
  terminalName: string
): void {
  const slideOffset = train.doorProgress * 0.68;
  for (const d of rig.doorsLeft) {
    d.position.z = (d.userData.baseZ as number) + (d.userData.slideDir as number) * slideOffset;
  }
  for (const d of rig.doorsRight) {
    d.position.z = (d.userData.baseZ as number) + (d.userData.slideDir as number) * slideOffset;
  }

  const lampOn =
    train.doorState === 'open' ||
    ((train.doorState === 'opening' || train.doorState === 'closing') && Math.floor(performance.now() / 220) % 2 === 0);
  for (const l of rig.doorLamps) {
    l.visible = lampOn;
  }

  rig.leverPivot.rotation.x = -(train.throttleNotch / 5) * 0.55;

  const intensity = train.headlightHigh ? 30 : 12;
  rig.headlightLeft.intensity = intensity;
  rig.headlightRight.intensity = intensity;

  // Update Front LED Matrix Sign (`1105  开往 环球度假区`)
  const ledKey = `${train.trainNumber}_${terminalName}`;
  if (rig.lastLedText !== ledKey) {
    rig.lastLedText = ledKey;
    const lctx = rig.ledMatrixCtx;
    lctx.fillStyle = '#07090f';
    lctx.fillRect(0, 0, 512, 96);
    lctx.fillStyle = '#f59e0b';
    lctx.font = 'bold 42px monospace';
    lctx.textAlign = 'left';
    lctx.fillText(train.trainNumber, 18, 62);
    lctx.fillStyle = '#fbbf24';
    lctx.font = 'bold 34px "Microsoft YaHei", sans-serif';
    lctx.fillText(terminalName.slice(0, 8), 155, 60);
    rig.ledMatrixTex.needsUpdate = true;
  }

  // Refresh Analog Speed Dial + Pressure Gauge + CBTC Panel
  const ctx = rig.cabConsoleCtx;
  const kmh = Math.round(train.speedMps * 3.6);
  const limitKmh = Math.round(train.targetSpeedMps * 3.6);

  ctx.fillStyle = '#0a0f1a';
  ctx.fillRect(0, 0, 768, 320);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 760, 312);

  // Analog Speedometer Dial on Left
  const cx = 155;
  const cy = 165;
  const rad = 110;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fillStyle = '#060911';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#475569';
  ctx.stroke();

  const maxDial = Math.max(100, rig.line.rollingStock.maxSpeedKmh);
  for (let v = 0; v <= maxDial; v += 20) {
    const ang = Math.PI * 0.75 + (v / maxDial) * Math.PI * 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * (rad - 18), cy + Math.sin(ang) * (rad - 18));
    ctx.lineTo(cx + Math.cos(ang) * (rad - 4), cy + Math.sin(ang) * (rad - 4));
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  const needleAng = Math.PI * 0.75 + Math.min(1, kmh / maxDial) * Math.PI * 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needleAng) * (rad - 20), cy + Math.sin(needleAng) * (rad - 20));
  ctx.strokeStyle = kmh > limitKmh + 2 ? '#ef4444' : '#f97316';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 46px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(kmh).padStart(2, '0'), cx, cy + 62);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('km/h', cx, cy + 86);

  // Center CBTC ATP Panel & Glowing Status Lamps
  ctx.textAlign = 'left';
  ctx.fillStyle = '#22c55e';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(`ATP LIMIT: ${limitKmh} km/h`, 305, 68);
  ctx.fillStyle = train.atoEnabled ? '#38bdf8' : '#f59e0b';
  ctx.fillText(train.atoEnabled ? 'MODE: ATO AUTO' : 'MODE: MANUAL CBTC', 305, 112);

  // Glowing Door / Brake / Ready indicators
  const lamps = [
    { label: 'PORTES / 门闭', on: train.doorState === 'closed', color: '#22c55e' },
    { label: 'FREIN / 制动', on: train.throttleNotch < 0, color: '#f97316' },
    { label: 'DÉPART / 发车', on: train.doorState === 'closed' && train.atStationIdx === null, color: '#38bdf8' },
  ];
  lamps.forEach((lp, i) => {
    const lx = 305 + i * 145;
    ctx.fillStyle = lp.on ? lp.color : '#1e293b';
    ctx.fillRect(lx, 138, 132, 42);
    ctx.fillStyle = lp.on ? '#04070e' : '#64748b';
    ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
    ctx.fillText(lp.label, lx + 10, 165);
  });

  // Next Station Box
  ctx.fillStyle = '#111827';
  ctx.fillRect(305, 200, 435, 92);
  ctx.fillStyle = rig.line.color;
  ctx.fillRect(305, 200, 10, 92);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
  ctx.fillText(`下一站: ${nextStationName.slice(0, 7)}`, 328, 242);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(`DIST ${Math.round(distToNextM)} m`, 328, 278);

  rig.cabConsoleTex.needsUpdate = true;

  if (rig.lastRouteStationIdx !== train.currentStationIdx) {
    rig.lastRouteStationIdx = train.currentStationIdx;
    const newTex = createInCarRouteStripTexture(rig.line, train.currentStationIdx, train.nextStationIdx);
    const oldTex = rig.routeStripMats[0].map;
    rig.routeStripMats[0].map = newTex;
    rig.routeStripMats[0].needsUpdate = true;
    oldTex?.dispose();
  }
}
