import * as THREE from 'three';
import type { BodyMetrics } from '../dimensions';
import type { CharacterConfig } from '../../types/character';
import {
  adjustHex,
  createClubEmblemTexture,
  createKnitTexture,
  createMatteMaterial,
  createRoundedBox,
} from '../materials';

export interface TopBuildResult {
  torsoGroup: THREE.Group;
  leftUpperSleeve: THREE.Group;
  leftForearmSleeve: THREE.Group;
  rightUpperSleeve: THREE.Group;
  rightForearmSleeve: THREE.Group;
}

export function buildTopParts(config: CharacterConfig, m: BodyMetrics): TopBuildResult {
  const torsoGroup = new THREE.Group();
  torsoGroup.name = 'top_torso';

  const mainMat =
    config.topStyle === 'knit'
      ? new THREE.MeshStandardMaterial({
          map: createKnitTexture(
            config.topColor,
            3 * (m.torsoW / 0.74),
            3 * (m.torsoH / 0.76),
          ),
          roughness: 0.85,
          metalness: 0.02,
        })
      : createMatteMaterial(config.topColor, 0.68, 0.04);

  const accentMat = createMatteMaterial(config.topAccentColor, 0.62, 0.05);
  const darkTrimMat = createMatteMaterial(adjustHex(config.topColor, -0.14), 0.72, 0.04);
  const whiteMat = createMatteMaterial('#f8fafc', 0.6, 0.03);

  const shellW = m.torsoW + 0.045;
  const shellH = m.torsoH + 0.015;
  const shellD = m.torsoD + 0.045;

  const addTorsoBox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    rx = 0,
    ry = 0,
    rz = 0,
    radius = 0.03,
  ) => {
    const mesh = new THREE.Mesh(createRoundedBox(w, h, d, radius), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    torsoGroup.add(mesh);
    return mesh;
  };

  // Base torso garment shell
  addTorsoBox(shellW, shellH, shellD, 0, m.torsoCenterY, 0, mainMat, 0, 0, 0, 0.055);

  const topY = m.torsoTopY;
  const botY = m.hipY - 0.015;

  switch (config.topStyle) {
    case 'tshirt': {
      // Crew neck collar ring
      addTorsoBox(m.torsoW * 0.44, 0.06, m.torsoD * 0.62, 0, topY + 0.01, 0, accentMat, 0, 0, 0, 0.02);
      // Chest pocket / stripe accent
      addTorsoBox(m.torsoW * 0.2, 0.14, 0.03, m.torsoW * 0.22, m.torsoCenterY + 0.1, shellD / 2 + 0.005, accentMat, 0, 0, 0, 0.012);
      break;
    }

    case 'longsleeve': {
      addTorsoBox(m.torsoW * 0.44, 0.06, m.torsoD * 0.62, 0, topY + 0.01, 0, accentMat, 0, 0, 0, 0.02);
      // Horizontal rugby/stripe accent across chest
      addTorsoBox(shellW + 0.01, 0.12, shellD + 0.01, 0, m.torsoCenterY + 0.08, 0, accentMat, 0, 0, 0, 0.02);
      break;
    }

    case 'hoodie': {
      // Kangaroo pocket
      addTorsoBox(shellW * 0.72, 0.22, 0.05, 0, botY + 0.18, shellD / 2 + 0.015, darkTrimMat, 0, 0, 0, 0.02);
      // Ribbed bottom hem
      addTorsoBox(shellW + 0.015, 0.08, shellD + 0.015, 0, botY + 0.04, 0, accentMat, 0, 0, 0, 0.025);
      // Drawstrings
      addTorsoBox(0.025, 0.18, 0.025, -0.08, topY - 0.1, shellD / 2 + 0.02, accentMat, 0, 0, 0, 0.01);
      addTorsoBox(0.025, 0.18, 0.025, 0.08, topY - 0.1, shellD / 2 + 0.02, accentMat, 0, 0, 0, 0.01);
      // Folded hood collar resting behind neck (cleared from head)
      addTorsoBox(m.torsoW * 0.62, 0.13, m.torsoD * 0.66, 0, topY + 0.03, -0.05, darkTrimMat, -0.18, 0, 0, 0.045);
      break;
    }

    case 'sweatshirt': {
      // Ribbed collar, V-stitch, ribbed hem
      addTorsoBox(m.torsoW * 0.48, 0.07, m.torsoD * 0.66, 0, topY + 0.01, 0, accentMat, 0, 0, 0, 0.025);
      addTorsoBox(shellW + 0.015, 0.08, shellD + 0.015, 0, botY + 0.04, 0, accentMat, 0, 0, 0, 0.025);
      // Center graphic emblem block
      addTorsoBox(m.torsoW * 0.42, 0.2, 0.025, 0, m.torsoCenterY + 0.08, shellD / 2 + 0.008, accentMat, 0, 0, 0, 0.02);
      break;
    }

    case 'shirt': {
      // Button placket
      addTorsoBox(0.08, shellH * 0.94, 0.025, 0, m.torsoCenterY, shellD / 2 + 0.008, darkTrimMat, 0, 0, 0, 0.01);
      // Collar flaps
      addTorsoBox(0.18, 0.09, 0.08, -0.11, topY + 0.01, shellD * 0.25, accentMat, 0.2, 0, -0.25, 0.02);
      addTorsoBox(0.18, 0.09, 0.08, 0.11, topY + 0.01, shellD * 0.25, accentMat, 0.2, 0, 0.25, 0.02);
      // Buttons
      for (let i = 0; i < 4; i++) {
        addTorsoBox(0.032, 0.032, 0.025, 0, topY - 0.14 - i * 0.14, shellD / 2 + 0.02, accentMat, 0, 0, 0, 0.012);
      }
      break;
    }

    case 'suit': {
      // Inner white dress shirt V-front
      addTorsoBox(m.torsoW * 0.34, shellH * 0.65, 0.03, 0, m.torsoCenterY + 0.13, shellD / 2 + 0.006, whiteMat, 0, 0, 0, 0.01);
      // Necktie in accent color
      addTorsoBox(0.085, 0.34, 0.035, 0, m.torsoCenterY + 0.1, shellD / 2 + 0.02, accentMat, 0, 0, 0, 0.015);
      // Blazer lapels
      addTorsoBox(0.13, 0.42, 0.035, -0.14, m.torsoCenterY + 0.14, shellD / 2 + 0.016, darkTrimMat, 0, 0, -0.2, 0.015);
      addTorsoBox(0.13, 0.42, 0.035, 0.14, m.torsoCenterY + 0.14, shellD / 2 + 0.016, darkTrimMat, 0, 0, 0.2, 0.015);
      break;
    }

    case 'jacket': {
      // Open zipper jacket with inner accent shirt
      addTorsoBox(m.torsoW * 0.34, shellH * 0.94, 0.028, 0, m.torsoCenterY, shellD / 2 + 0.006, accentMat, 0, 0, 0, 0.015);
      // Stand collar
      addTorsoBox(m.torsoW * 0.56, 0.1, m.torsoD * 0.72, 0, topY + 0.02, -0.01, darkTrimMat, 0, 0, 0, 0.03);
      // Hem band
      addTorsoBox(shellW + 0.015, 0.075, shellD + 0.015, 0, botY + 0.038, 0, darkTrimMat, 0, 0, 0, 0.02);
      break;
    }

    case 'knit': {
      // Ribbed V-neck collar & bottom band
      addTorsoBox(m.torsoW * 0.48, 0.07, m.torsoD * 0.65, 0, topY + 0.01, 0, accentMat, 0, 0, 0, 0.025);
      addTorsoBox(shellW + 0.015, 0.085, shellD + 0.015, 0, botY + 0.042, 0, accentMat, 0, 0, 0, 0.025);
      break;
    }

    case 'club_uniform': {
      // Varsity club uniform: ribbed trim + aspect-corrected crisp 👾 '유희왕 MT' chest crest
      addTorsoBox(m.torsoW * 0.52, 0.075, m.torsoD * 0.68, 0, topY + 0.01, 0, accentMat, 0, 0, 0, 0.025);
      addTorsoBox(shellW + 0.015, 0.085, shellD + 0.015, 0, botY + 0.042, 0, accentMat, 0, 0, 0, 0.025);

      const emblemW = m.torsoW * 0.76;
      const emblemH = m.torsoH * 0.68;
      const emblemTex = createClubEmblemTexture(
        config.topColor,
        config.topAccentColor,
        emblemW / emblemH,
      );
      const emblemPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(emblemW, emblemH),
        new THREE.MeshStandardMaterial({ map: emblemTex, roughness: 0.6, metalness: 0.04 }),
      );
      emblemPlane.position.set(0, m.torsoCenterY + 0.03, shellD / 2 + 0.004);
      torsoGroup.add(emblemPlane);
      break;
    }
  }

  // Sleeve builder for upper arm and forearm pivots
  const isShortSleeve = config.topStyle === 'tshirt';
  const useAccentSleeves = config.topStyle === 'club_uniform' || config.topStyle === 'jacket';
  const sleeveMat = useAccentSleeves ? accentMat : mainMat;
  const cuffMat = useAccentSleeves ? mainMat : accentMat;

  const makeSleeves = (): { upper: THREE.Group; forearm: THREE.Group } => {
    const upper = new THREE.Group();
    const forearm = new THREE.Group();

    const sW = m.armW + 0.036;
    const sD = m.armD + 0.036;

    if (isShortSleeve) {
      const shortLen = m.upperArmLen * 0.68;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(sW * 0.5, 14, 12), sleeveMat);
      cap.position.set(0, 0, 0);
      cap.castShadow = true;
      upper.add(cap);

      const sleeve = new THREE.Mesh(createRoundedBox(sW, shortLen, sD, 0.035), sleeveMat);
      sleeve.position.set(0, -shortLen / 2, 0);
      sleeve.castShadow = true;
      sleeve.receiveShadow = true;
      upper.add(sleeve);

      const hem = new THREE.Mesh(createRoundedBox(sW + 0.01, 0.04, sD + 0.01, 0.015), cuffMat);
      hem.position.set(0, -shortLen, 0);
      upper.add(hem);
    } else {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(sW * 0.5, 14, 12), sleeveMat);
      cap.position.set(0, 0, 0);
      cap.castShadow = true;
      upper.add(cap);

      const upperMesh = new THREE.Mesh(createRoundedBox(sW, m.upperArmLen + 0.02, sD, 0.035), sleeveMat);
      upperMesh.position.set(0, -m.upperArmLen / 2, 0);
      upperMesh.castShadow = true;
      upperMesh.receiveShadow = true;
      upper.add(upperMesh);

      const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(sW * 0.48, 14, 12), sleeveMat);
      elbowCap.position.set(0, 0, 0);
      elbowCap.castShadow = true;
      forearm.add(elbowCap);

      const forearmMesh = new THREE.Mesh(createRoundedBox(sW, m.forearmLen * 0.92, sD, 0.035), sleeveMat);
      forearmMesh.position.set(0, -m.forearmLen * 0.46, 0);
      forearmMesh.castShadow = true;
      forearmMesh.receiveShadow = true;
      forearm.add(forearmMesh);

      const cuff = new THREE.Mesh(createRoundedBox(sW + 0.012, 0.055, sD + 0.012, 0.02), cuffMat);
      cuff.position.set(0, -m.forearmLen * 0.9, 0);
      cuff.castShadow = true;
      forearm.add(cuff);
    }

    return { upper, forearm };
  };

  const left = makeSleeves();
  const right = makeSleeves();

  return {
    torsoGroup,
    leftUpperSleeve: left.upper,
    leftForearmSleeve: left.forearm,
    rightUpperSleeve: right.upper,
    rightForearmSleeve: right.forearm,
  };
}
