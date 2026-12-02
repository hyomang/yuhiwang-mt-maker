import * as THREE from 'three';
import type { BodyMetrics } from '../dimensions';
import type { CharacterConfig } from '../../types/character';
import { adjustHex, createMatteMaterial, createRoundedBox } from '../materials';

export function buildHairGroup(config: CharacterConfig, m: BodyMetrics): THREE.Group {
  const group = new THREE.Group();
  group.name = 'hair';

  if (config.hairStyle === 'none') {
    return group;
  }

  const hasCap = config.accessories.includes('cap');
  const hasBeanie = config.accessories.includes('beanie');
  const hasHat = hasCap || hasBeanie;

  const mainMat = createMatteMaterial(config.hairColor, 0.72, 0.03);
  const darkMat = createMatteMaterial(adjustHex(config.hairColor, -0.07), 0.76, 0.03);
  const bandMat = createMatteMaterial('#7c3aed', 0.5, 0.05);

  const w = m.headW;
  const h = m.headH;
  const d = m.headD;

  const addBox = (
    bw: number,
    bh: number,
    bd: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material = mainMat,
    rx = 0,
    ry = 0,
    rz = 0,
    radius = 0.04,
  ) => {
    const mesh = new THREE.Mesh(createRoundedBox(bw, bh, bd, radius), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const addSphere = (
    r: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material = mainMat,
    sx = 1,
    sy = 1,
    sz = 1,
  ) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Base cap/crown covering top & back of head cleanly (tucked low when wearing a hat)
  if (!hasHat) {
    if (config.hairStyle === 'sport') {
      // Short buzz cut hugging head closely
      addBox(w + 0.04, 0.14, d + 0.04, 0, h / 2 - 0.01, -0.01, mainMat, 0, 0, 0, 0.05);
      addBox(w + 0.04, h * 0.62, 0.12, 0, 0.08, -d / 2 - 0.01, mainMat, 0, 0, 0, 0.04);
      addBox(0.08, h * 0.48, d * 0.7, -w / 2 - 0.01, 0.12, -0.06, darkMat, 0, 0, 0, 0.03);
      addBox(0.08, h * 0.48, d * 0.7, w / 2 + 0.01, 0.12, -0.06, darkMat, 0, 0, 0, 0.03);
      return group;
    }

    // Standard crown top
    addBox(w + 0.07, 0.17, d + 0.07, 0, h / 2 + 0.02, -0.01, mainMat, 0, 0, 0, 0.065);
  } else {
    // Low hair rim under hat
    addBox(w + 0.05, 0.1, d + 0.05, 0, h / 2 - 0.06, -0.01, mainMat, 0, 0, 0, 0.04);
  }

  // Back hair base panel (covers back of head without touching torso)
  addBox(w + 0.06, h * 0.74, 0.14, 0, 0.04, -d / 2 - 0.02, mainMat, 0, 0, 0, 0.05);
  // Sideburns / temple coverage
  addBox(0.09, h * 0.56, d * 0.62, -w / 2 - 0.015, 0.09, -0.07, darkMat, 0, 0, 0, 0.035);
  addBox(0.09, h * 0.56, d * 0.62, w / 2 + 0.015, 0.09, -0.07, darkMat, 0, 0, 0, 0.035);

  switch (config.hairStyle) {
    case 'short': {
      // Textured short locks at front
      addBox(w * 0.42, 0.16, 0.12, -0.14, h / 2 - 0.05, d / 2 + 0.01, mainMat, -0.1, 0, 0.15, 0.04);
      addBox(w * 0.46, 0.18, 0.12, 0.12, h / 2 - 0.04, d / 2 + 0.015, mainMat, -0.1, 0, -0.12, 0.04);
      if (!hasHat) {
        addBox(0.18, 0.12, 0.16, 0.06, h / 2 + 0.08, 0.05, darkMat, 0.15, 0, -0.2, 0.04);
      }
      break;
    }

    case 'parted': {
      // Neat 6:4 curtain bangs framing forehead
      addBox(w * 0.46, 0.22, 0.12, -0.17, h / 2 - 0.08, d / 2 + 0.015, mainMat, -0.08, 0.12, 0.26, 0.045);
      addBox(w * 0.44, 0.2, 0.12, 0.17, h / 2 - 0.07, d / 2 + 0.015, darkMat, -0.08, -0.12, -0.26, 0.045);
      break;
    }

    case 'bangs': {
      // Full straight cute bangs across forehead
      addBox(w + 0.05, 0.2, 0.12, 0, h / 2 - 0.06, d / 2 + 0.018, mainMat, 0, 0, 0, 0.045);
      // Side framing strands
      addBox(0.12, h * 0.58, 0.14, -w / 2 - 0.01, -0.04, d * 0.18, darkMat, 0, 0, 0, 0.04);
      addBox(0.12, h * 0.58, 0.14, w / 2 + 0.01, -0.04, d * 0.18, darkMat, 0, 0, 0, 0.04);
      break;
    }

    case 'long': {
      // Bangs + long flowing back hair extending gently down back behind shoulders
      addBox(w * 0.46, 0.2, 0.11, -0.17, h / 2 - 0.07, d / 2 + 0.015, mainMat, 0, 0, 0.18, 0.04);
      addBox(w * 0.46, 0.2, 0.11, 0.17, h / 2 - 0.07, d / 2 + 0.015, mainMat, 0, 0, -0.18, 0.04);
      // Long back drape cleared behind torso (z = -d/2 - 0.07)
      addBox(w + 0.08, h * 1.15, 0.16, 0, -h * 0.52, -d / 2 - 0.06, mainMat, 0.06, 0, 0, 0.06);
      // Side front framing locks outside shoulders
      addBox(0.13, h * 0.9, 0.14, -w / 2 - 0.03, -h * 0.25, 0.06, darkMat, 0, 0, 0.06, 0.045);
      addBox(0.13, h * 0.9, 0.14, w / 2 + 0.03, -h * 0.25, 0.06, darkMat, 0, 0, -0.06, 0.045);
      break;
    }

    case 'bob': {
      // Classic rounded bob cut
      addBox(w + 0.04, 0.19, 0.12, 0, h / 2 - 0.06, d / 2 + 0.015, mainMat, 0, 0, 0, 0.045);
      addBox(0.15, h * 0.92, d * 0.85, -w / 2 - 0.03, -0.06, -0.04, mainMat, 0, 0, 0.06, 0.06);
      addBox(0.15, h * 0.92, d * 0.85, w / 2 + 0.03, -0.06, -0.04, mainMat, 0, 0, -0.06, 0.06);
      addBox(w + 0.1, h * 0.94, 0.16, 0, -0.08, -d / 2 - 0.03, darkMat, 0.04, 0, 0, 0.06);
      break;
    }

    case 'curly': {
      // Fluffy curls around crown, temples, and sides
      const puffPositions: [number, number, number, number][] = [
        [-0.25, h / 2 - 0.03, d / 2 - 0.02, 0.14],
        [0.0, h / 2 - 0.01, d / 2 - 0.01, 0.15],
        [0.25, h / 2 - 0.03, d / 2 - 0.02, 0.14],
        [-w / 2 - 0.04, 0.06, 0.06, 0.15],
        [w / 2 + 0.04, 0.06, 0.06, 0.15],
        [-w / 2 - 0.05, -0.1, -0.08, 0.14],
        [w / 2 + 0.05, -0.1, -0.08, 0.14],
        [-0.2, -0.05, -d / 2 - 0.05, 0.16],
        [0.2, -0.05, -d / 2 - 0.05, 0.16],
      ];
      if (!hasHat) {
        puffPositions.push(
          [-0.22, h / 2 + 0.07, 0.02, 0.16],
          [0.0, h / 2 + 0.09, 0.0, 0.17],
          [0.22, h / 2 + 0.07, 0.02, 0.16],
          [0.0, h / 2 + 0.05, -0.2, 0.16],
        );
      }
      for (const [px, py, pz, pr] of puffPositions) {
        addSphere(pr, px, py, pz, mainMat);
      }
      break;
    }

    case 'ponytail': {
      // Front swept bangs + high/mid back ponytail
      addBox(w * 0.46, 0.18, 0.11, -0.16, h / 2 - 0.06, d / 2 + 0.015, mainMat, 0, 0, 0.2, 0.04);
      addBox(w * 0.46, 0.18, 0.11, 0.16, h / 2 - 0.06, d / 2 + 0.015, mainMat, 0, 0, -0.2, 0.04);

      const tailY = hasHat ? -0.04 : 0.14;
      // Hair tie
      addSphere(0.08, 0, tailY, -d / 2 - 0.09, bandMat);
      // Flowing tail
      addBox(0.22, 0.48, 0.2, 0, tailY - 0.24, -d / 2 - 0.17, mainMat, 0.22, 0, 0, 0.08);
      addBox(0.16, 0.26, 0.15, 0, tailY - 0.48, -d / 2 - 0.24, darkMat, 0.3, 0, 0, 0.06);
      break;
    }

    case 'twintails': {
      // Cute bangs + twin tails on left and right
      addBox(w + 0.03, 0.18, 0.11, 0, h / 2 - 0.06, d / 2 + 0.015, mainMat, 0, 0, 0, 0.04);
      const sideY = hasHat ? -0.02 : 0.1;
      for (const side of [-1, 1] as const) {
        addSphere(0.075, side * (w / 2 + 0.07), sideY, -0.08, bandMat);
        addBox(0.18, 0.5, 0.18, side * (w / 2 + 0.14), sideY - 0.25, -0.1, mainMat, 0.06, 0, side * -0.15, 0.075);
      }
      break;
    }

    case 'bun': {
      addBox(w * 0.45, 0.18, 0.11, -0.16, h / 2 - 0.06, d / 2 + 0.015, mainMat, 0, 0, 0.2, 0.04);
      addBox(w * 0.45, 0.18, 0.11, 0.16, h / 2 - 0.06, d / 2 + 0.015, mainMat, 0, 0, -0.2, 0.04);
      if (!hasHat) {
        addSphere(0.085, 0, h / 2 + 0.11, -0.06, bandMat, 1.2, 0.5, 1.2);
        addSphere(0.18, 0, h / 2 + 0.22, -0.07, mainMat, 1.05, 0.9, 1.05);
      } else {
        // Low bun behind hat
        addSphere(0.16, 0, -0.08, -d / 2 - 0.12, mainMat, 1.0, 0.95, 0.9);
      }
      break;
    }
  }

  return group;
}
