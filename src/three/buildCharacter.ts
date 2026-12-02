import * as THREE from 'three';
import type { CharacterConfig, FaceShape } from '../types/character';
import { getBodyMetrics } from './dimensions';
import { createFaceTexture } from './faceTexture';
import { adjustHex, createMatteMaterial, createRoundedBox } from './materials';

function createSculptedHeadGeometry(
  w: number,
  h: number,
  d: number,
  faceShape: FaceShape = 'square_soft',
): THREE.BufferGeometry {
  const radius = faceShape === 'round_chubby' ? Math.min(w, h, d) * 0.26 : 0.105;
  const geo = createRoundedBox(w, h, d, radius, 6);
  if (faceShape === 'square_soft') {
    return geo;
  }

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const ny = y / (h * 0.5); // -1..+1
    if (faceShape === 'round_chubby') {
      const cheekBoost = 1 + Math.max(0, 1 - ny * ny) * 0.08;
      const jawTaper = ny < -0.35 ? 1 - Math.abs(ny + 0.35) * 0.12 : 1;
      x *= cheekBoost * jawTaper;
      z *= 1 + Math.max(0, 1 - ny * ny) * 0.05;
    } else if (faceShape === 'slim_oval') {
      const taper = ny < 0 ? 1 - Math.abs(ny) * 0.19 : 1 - ny * 0.06;
      x *= taper * 0.94;
      y *= 1.03;
    } else if (faceShape === 'chibi_wide') {
      const mochi = ny < 0 ? 1 + Math.abs(ny) * 0.09 : 1 - ny * 0.1;
      x *= mochi;
    }

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}
import { buildAccessories } from './parts/accessories';
import { buildBottomParts } from './parts/bottoms';
import { buildHairGroup } from './parts/hair';
import { buildPropGroup } from './parts/props';
import { buildShoePair } from './parts/shoes';
import { buildTopParts } from './parts/tops';
import { getPoseSpec } from './poses';

export interface CharacterAnimationTargets {
  upperBodyPivot: THREE.Group;
  headPivot: THREE.Group;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  baseHeadY: number;
  baseLeftShoulderZ: number;
  baseRightShoulderZ: number;
}

export function buildCharacterGroup(config: CharacterConfig): THREE.Group {
  const root = new THREE.Group();
  root.name = 'character_root';

  const m = getBodyMetrics(config.bodyType, {
    headScale: config.headScale ?? 1.0,
    bodyWidthScale: config.bodyWidthScale ?? 1.0,
    heightScale: config.heightScale ?? 1.0,
  });
  const pose = getPoseSpec(config.pose, config.prop);

  const skinColor = config.skinColor;
  const faceColor = config.syncFaceHandColor ? skinColor : config.faceColor;
  const handColor = config.syncFaceHandColor ? skinColor : config.handColor;

  const skinMat = createMatteMaterial(skinColor, 0.72, 0.02);
  const faceMat = createMatteMaterial(faceColor, 0.72, 0.02);
  const handMat = createMatteMaterial(handColor, 0.72, 0.02);

  // 1. Hip / Lower Body Group (anchored at y = m.hipY)
  const lowerBodyGroup = new THREE.Group();
  lowerBodyGroup.position.set(0, m.hipY, 0);
  root.add(lowerBodyGroup);

  const bottomParts = buildBottomParts(config, m);
  lowerBodyGroup.add(bottomParts.hipGroup);

  const shoes = buildShoePair(config, m, skinColor);

  const buildLeg = (side: -1 | 1) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * m.legX, 0, 0);
    const hipRot = side === -1 ? pose.rightHip : pose.leftHip;
    hipPivot.rotation.set(hipRot.x, hipRot.y, hipRot.z);

    // Base skin leg shaft
    const legMesh = new THREE.Mesh(
      createRoundedBox(m.legW, m.legH - 0.06, m.legD, 0.03),
      skinMat,
    );
    legMesh.position.set(0, -(m.legH - 0.06) / 2, 0);
    legMesh.castShadow = true;
    legMesh.receiveShadow = true;
    hipPivot.add(legMesh);

    // Pants / shorts cover
    const cover = side === -1 ? bottomParts.leftLegCover : bottomParts.rightLegCover;
    hipPivot.add(cover);

    // Shoe resting cleanly at bottom of leg (y = -m.legH)
    const shoe = side === -1 ? shoes.leftShoe : shoes.rightShoe;
    shoe.position.set(0, -m.legH, 0);
    hipPivot.add(shoe);

    lowerBodyGroup.add(hipPivot);
  };

  // Note: viewer's left is -X (character's right), viewer's right is +X (character's left)
  buildLeg(-1);
  buildLeg(1);

  // 2. Upper Body Pivot (at hipY)
  const upperBodyPivot = new THREE.Group();
  upperBodyPivot.position.set(0, m.hipY, 0);
  upperBodyPivot.rotation.set(pose.torsoTilt.x, pose.torsoTilt.y, pose.torsoTilt.z);
  root.add(upperBodyPivot);

  // Local Y inside upperBodyPivot is offset by -m.hipY
  const torsoLocalY = m.torsoCenterY - m.hipY;
  const torsoTopLocalY = m.torsoTopY - m.hipY;
  const shoulderLocalY = m.shoulderY - m.hipY;
  const headLocalY = m.headCenterY - m.hipY;

  // Base torso core
  const torsoCore = new THREE.Mesh(
    createRoundedBox(m.torsoW, m.torsoH, m.torsoD, 0.05),
    skinMat,
  );
  torsoCore.position.set(0, torsoLocalY, 0);
  torsoCore.castShadow = true;
  torsoCore.receiveShadow = true;
  upperBodyPivot.add(torsoCore);

  // Neck connector
  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.14, 16),
    skinMat,
  );
  neckMesh.position.set(0, torsoTopLocalY + 0.04, 0);
  neckMesh.castShadow = true;
  upperBodyPivot.add(neckMesh);

  // Top clothing
  const topParts = buildTopParts(config, m);
  topParts.torsoGroup.position.set(0, -m.hipY, 0);
  upperBodyPivot.add(topParts.torsoGroup);

  // 3. Head Pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, headLocalY, 0);
  headPivot.rotation.set(pose.headTilt.x, pose.headTilt.y, pose.headTilt.z);
  upperBodyPivot.add(headPivot);

  const headMesh = new THREE.Mesh(
    createSculptedHeadGeometry(m.headW, m.headH, m.headD, config.faceShape || 'square_soft'),
    faceMat,
  );
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Cute blocky ears
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(createRoundedBox(0.06, 0.12, 0.09, 0.025), faceMat);
    ear.position.set(side * (m.headW / 2 + 0.012), -0.02, 0);
    ear.castShadow = true;
    headPivot.add(ear);
  }

  // Crisp 1024x1024 Face Decal Plane curved cleanly to match sculpted faceShape
  const faceTex = createFaceTexture(config);
  const facePlaneGeo = new THREE.PlaneGeometry(m.headW * 0.84, m.headH * 0.8, 12, 12);
  if (config.faceShape === 'round_chubby') {
    const p = facePlaneGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const ny = p.getY(i) / (m.headH * 0.5);
      const bulge = Math.max(0, 1 - ny * ny) * (m.headD * 0.028);
      p.setZ(i, bulge);
    }
    p.needsUpdate = true;
    facePlaneGeo.computeVertexNormals();
  }
  const facePlane = new THREE.Mesh(
    facePlaneGeo,
    new THREE.MeshStandardMaterial({
      map: faceTex,
      transparent: true,
      alphaTest: 0.02,
      roughness: 0.65,
      metalness: 0,
      depthWrite: false,
    }),
  );
  facePlane.position.set(0, 0.01, m.headD / 2 + 0.005);
  headPivot.add(facePlane);

  // Hair
  const hairGroup = buildHairGroup(config, m);
  headPivot.add(hairGroup);

  // Accessories
  const acc = buildAccessories(config, m);
  headPivot.add(acc.headAccessories);
  acc.torsoAccessories.position.set(0, -m.hipY, 0);
  upperBodyPivot.add(acc.torsoAccessories);

  // 4. Articulated Arms (Character Left = +X, Character Right = -X)
  const buildArm = (isCharLeft: boolean) => {
    const xSign = isCharLeft ? 1 : -1;
    const shoulderRot = isCharLeft ? pose.leftShoulder : pose.rightShoulder;
    const elbowRot = isCharLeft ? pose.leftElbow : pose.rightElbow;
    const upperSleeve = isCharLeft ? topParts.leftUpperSleeve : topParts.rightUpperSleeve;
    const forearmSleeve = isCharLeft ? topParts.leftForearmSleeve : topParts.rightForearmSleeve;

    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(xSign * m.shoulderX, shoulderLocalY, 0);
    shoulderPivot.rotation.set(shoulderRot.x, shoulderRot.y, shoulderRot.z);
    upperBodyPivot.add(shoulderPivot);

    // Shoulder joint cap
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(m.armW * 0.48, 14, 12), skinMat);
    shoulderCap.castShadow = true;
    shoulderPivot.add(shoulderCap);

    // Upper arm core
    const upperMesh = new THREE.Mesh(
      createRoundedBox(m.armW, m.upperArmLen, m.armD, 0.035),
      skinMat,
    );
    upperMesh.position.set(0, -m.upperArmLen / 2, 0);
    upperMesh.castShadow = true;
    upperMesh.receiveShadow = true;
    shoulderPivot.add(upperMesh);
    shoulderPivot.add(upperSleeve);

    // Elbow Pivot
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -m.upperArmLen, 0);
    elbowPivot.rotation.set(elbowRot.x, elbowRot.y, elbowRot.z);
    shoulderPivot.add(elbowPivot);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(m.armW * 0.46, 14, 12), skinMat);
    elbowCap.castShadow = true;
    elbowPivot.add(elbowCap);

    // Forearm core
    const forearmMesh = new THREE.Mesh(
      createRoundedBox(m.armW * 0.96, m.forearmLen, m.armD * 0.96, 0.035),
      skinMat,
    );
    forearmMesh.position.set(0, -m.forearmLen / 2, 0);
    forearmMesh.castShadow = true;
    forearmMesh.receiveShadow = true;
    elbowPivot.add(forearmMesh);
    elbowPivot.add(forearmSleeve);

    // Hand
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -m.forearmLen - m.handH * 0.36, 0);
    elbowPivot.add(handGroup);

    const palm = new THREE.Mesh(
      createRoundedBox(m.handW, m.handH, m.handD, 0.045),
      handMat,
    );
    palm.castShadow = true;
    palm.receiveShadow = true;
    handGroup.add(palm);

    // Cute thumb nub
    const thumb = new THREE.Mesh(createRoundedBox(0.055, 0.08, 0.055, 0.02), handMat);
    thumb.position.set(-xSign * (m.handW * 0.48), 0.01, m.handD * 0.25);
    thumb.rotation.z = xSign * 0.35;
    handGroup.add(thumb);

    // Peace V-fingers on left hand when pose === 'peace'
    if (isCharLeft && pose.showPeaceFingers) {
      const creaseMat = createMatteMaterial(adjustHex(handColor, -0.14), 0.72, 0.02);
      const foldedPad = new THREE.Mesh(
        createRoundedBox(m.handW * 0.85, 0.075, m.handD * 0.65, 0.025),
        creaseMat,
      );
      foldedPad.position.set(0, -m.handH * 0.25, m.handD * 0.22);
      handGroup.add(foldedPad);

      const fingerA = new THREE.Mesh(createRoundedBox(0.056, 0.175, 0.056, 0.024), handMat);
      fingerA.position.set(-0.055, -m.handH * 0.68, -0.01);
      fingerA.rotation.z = -0.28;
      fingerA.castShadow = true;
      handGroup.add(fingerA);

      const fingerB = new THREE.Mesh(createRoundedBox(0.056, 0.175, 0.056, 0.024), handMat);
      fingerB.position.set(0.055, -m.handH * 0.68, -0.01);
      fingerB.rotation.z = 0.28;
      fingerB.castShadow = true;
      handGroup.add(fingerB);
    }

    // Attach prop to Character Right hand (xSign === -1, viewer's left)
    if (!isCharLeft && config.prop !== 'none') {
      const propGroup = buildPropGroup(config.prop);
      const grip = new THREE.Group();
      grip.position.set(0, -0.02, 0.02);
      // Counter-rotate slightly so held props face upright/front nicely
      if (config.pose === 'cheer') {
        grip.rotation.set(0, 0, Math.PI);
      } else if (config.pose === 'idle' || config.pose === 'hold_prop' || config.pose === 'peace' || config.pose === 'wave') {
        grip.rotation.set(1.25, 0, 0);
      } else {
        grip.rotation.set(0.9, 0, 0);
      }
      grip.add(propGroup);
      handGroup.add(grip);
    }

    return shoulderPivot;
  };

  const rightShoulderPivot = buildArm(false);
  const leftShoulderPivot = buildArm(true);

  const animTargets: CharacterAnimationTargets = {
    upperBodyPivot,
    headPivot,
    leftShoulderPivot,
    rightShoulderPivot,
    baseHeadY: headLocalY,
    baseLeftShoulderZ: pose.leftShoulder.z,
    baseRightShoulderZ: pose.rightShoulder.z,
  };
  root.userData.animTargets = animTargets;

  return root;
}

export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry) geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        materials.add(mat);
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) textures.add(std.map);
      }
    }
  });

  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
}
