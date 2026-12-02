import * as THREE from 'three';
import type { BodyMetrics } from '../dimensions';
import type { CharacterConfig, HairStyle } from '../../types/character';
import { adjustHex, createMatteMaterial, createRoundedBox } from '../materials';

function normalizeHairStyle(style: HairStyle): string {
  switch (style) {
    case 'short':
      return 'twoblock_short';
    case 'long':
      return 'see_through_long';
    case 'parted':
      return 'comma_wave';
    case 'bangs':
      return 'hush_cut';
    case 'curly':
      return 'hippie_perm';
    case 'bob':
      return 'layered_bob';
    case 'ponytail':
      return 'high_ponytail';
    case 'twintails':
      return 'starpin_twintails';
    case 'bun':
      return 'pukka_buns';
    case 'sport':
      return 'twoblock_short';
    default:
      return style;
  }
}

function createStarMesh(radius: number, depth: number, mat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.46;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function buildHairGroup(config: CharacterConfig, m: BodyMetrics): THREE.Group {
  const group = new THREE.Group();
  group.name = 'hair';

  const style = normalizeHairStyle(config.hairStyle);
  if (style === 'none') {
    return group;
  }

  const hasCap = config.accessories.includes('cap');
  const hasBeanie = config.accessories.includes('beanie');
  const hasHat = hasCap || hasBeanie;

  // Matte toy-like hair shader (roughness 0.78~0.84)
  const mainMat = createMatteMaterial(config.hairColor, 0.79, 0.03);
  const darkMat = createMatteMaterial(adjustHex(config.hairColor, -0.07), 0.82, 0.03);
  const lightMat = createMatteMaterial(adjustHex(config.hairColor, 0.06), 0.77, 0.03);
  const twoToneMat = createMatteMaterial('#9333ea', 0.78, 0.04);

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
    radius = 0.045,
  ) => {
    const mesh = new THREE.Mesh(createRoundedBox(bw, bh, bd, radius), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Tapered hair lock (for layered feathered tips & bangs)
  const addLock = (
    topR: number,
    botR: number,
    len: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material = mainMat,
    rx = 0,
    ry = 0,
    rz = 0,
    sz = 0.52,
  ) => {
    const geo = new THREE.CylinderGeometry(topR, botR, len, 10);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.scale.set(1, 1, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Dynamic hair spike (for wolf cut / spiky hero / layered tips)
  const addSpike = (
    r: number,
    len: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material = mainMat,
    rx = 0,
    ry = 0,
    rz = 0,
    sz = 0.65,
  ) => {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, len, 10), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.scale.set(1, 1, sz);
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
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Base sculpted crown & back head shell (tucked when wearing a hat)
  if (!hasHat) {
    addBox(w + 0.08, 0.19, d + 0.08, 0, h / 2 + 0.025, -0.015, mainMat, 0, 0, 0, 0.085);
    // Soft center crown volume mounds
    addSphere(0.24, -0.13, h / 2 + 0.02, -0.02, lightMat, 1.05, 0.48, 1.25);
    addSphere(0.24, 0.13, h / 2 + 0.02, -0.02, mainMat, 1.05, 0.48, 1.25);
  } else {
    addBox(w + 0.05, 0.1, d + 0.05, 0, h / 2 - 0.06, -0.01, mainMat, 0, 0, 0, 0.04);
  }

  // Sculpted back & temple shell
  addBox(w + 0.07, h * 0.72, 0.14, 0, 0.04, -d / 2 - 0.025, mainMat, 0, 0, 0, 0.06);
  addBox(0.1, h * 0.56, d * 0.62, -w / 2 - 0.018, 0.08, -0.07, darkMat, 0, 0, 0, 0.04);
  addBox(0.1, h * 0.56, d * 0.62, w / 2 + 0.018, 0.08, -0.07, darkMat, 0, 0, 0, 0.04);

  const bangDrop = hasHat ? 0.085 : 0;
  const bangZ = hasHat ? d / 2 + 0.012 : d / 2 + 0.025;

  const addWispyBangs = (count = 5, length = 0.21, mat: THREE.Material = mainMat) => {
    const effLen = hasHat ? length * 0.72 : length;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      addLock(
        0.068,
        0.025,
        effLen + (i % 2 === 0 ? 0.02 : -0.02),
        t * (w * 0.37),
        h / 2 - effLen * 0.38 - bangDrop,
        bangZ,
        i % 2 === 0 ? mat : lightMat,
        -0.08,
        0,
        t * 0.12,
        0.48,
      );
    }
  };

  const addCurtainBangs = (sweepOut = 0.24, mat: THREE.Material = mainMat) => {
    const len1 = hasHat ? 0.19 : 0.27;
    const len2 = hasHat ? 0.22 : 0.31;
    for (const side of [-1, 1] as const) {
      addLock(0.1, 0.042, len1, side * 0.16, h / 2 - 0.06 - bangDrop, bangZ - 0.005, mat, -0.06, side * 0.25, side * -sweepOut, 0.45);
      addLock(0.075, 0.026, len2, side * 0.29, h / 2 - 0.12 - bangDrop, bangZ - 0.015, darkMat, -0.04, side * 0.35, side * -0.14, 0.45);
    }
  };

  switch (style) {
    case 'see_through_long': {
      addWispyBangs(5, 0.2, mainMat);
      // Long sleek drape behind torso + front framing strands
      addBox(w + 0.09, h * 1.16, 0.15, 0, -h * 0.54, -d / 2 - 0.065, mainMat, 0.06, 0, 0, 0.065);
      for (const side of [-1, 1] as const) {
        addLock(0.095, 0.045, h * 1.08, side * (w / 2 + 0.03), -h * 0.25, 0.08, darkMat, 0.04, 0, side * -0.05, 0.6);
        addLock(0.08, 0.03, h * 1.15, side * (w * 0.32), -h * 0.6, -d / 2 - 0.08, lightMat, 0.08, 0, side * -0.04, 0.55);
      }
      break;
    }

    case 'pukka_buns': {
      addCurtainBangs(0.28, mainMat);
      const bunAccent = createMatteMaterial(adjustHex(config.hairColor, 0.16), 0.78);
      for (const side of [-1, 1] as const) {
        // Long curled face-framing tendrils with subtle highlight
        addLock(0.055, 0.018, 0.42, side * (w / 2 + 0.025), -0.05, d * 0.22, bunAccent, -0.08, 0, side * 0.08, 0.55);
        if (!hasHat) {
          const bx = side * (w * 0.42);
          const by = h / 2 + 0.15;
          addSphere(0.16, bx, by, -0.03, mainMat, 1.0, 0.95, 0.95);
          // Braided ring wrap
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.042, 10, 18), bunAccent);
          ring.position.set(bx, by, -0.03);
          ring.rotation.set(0.3, side * 0.4, 0);
          ring.castShadow = true;
          group.add(ring);
        }
      }
      break;
    }

    case 'layered_bob': {
      addCurtainBangs(0.26, mainMat);
      // Soft feathered chin-length bob layers flipping gently outward
      for (const side of [-1, 1] as const) {
        addLock(0.13, 0.075, h * 0.92, side * (w / 2 + 0.045), -0.06, -0.02, mainMat, 0.02, 0, side * 0.14, 0.78);
        addSpike(0.07, 0.22, side * (w / 2 + 0.11), -h * 0.4, -0.04, lightMat, 0, 0, side * -2.35, 0.7);
      }
      addBox(w + 0.12, h * 0.92, 0.16, 0, -0.08, -d / 2 - 0.035, darkMat, 0.05, 0, 0, 0.065);
      break;
    }

    case 'ribbon_halfup': {
      addCurtainBangs(0.3, mainMat);
      // Soft wavy long lower locks
      addBox(w + 0.1, h * 1.12, 0.15, 0, -h * 0.52, -d / 2 - 0.065, mainMat, 0.08, 0, 0, 0.065);
      for (const side of [-1, 1] as const) {
        addLock(0.085, 0.035, h * 0.95, side * (w / 2 + 0.035), -h * 0.22, 0.05, lightMat, 0.05, 0, side * -0.08, 0.62);
      }
      // Half-up tail + cream ribbon bow at crown
      const tailY = hasHat ? -0.05 : h / 2 - 0.02;
      addLock(0.12, 0.06, 0.52, 0, tailY - 0.22, -d / 2 - 0.14, lightMat, 0.28, 0, 0, 0.65);
      if (!hasHat) {
        const bowMat = createMatteMaterial('#fef3c7', 0.6);
        const wingL = new THREE.Mesh(createRoundedBox(0.15, 0.09, 0.05, 0.03), bowMat);
        wingL.position.set(-0.08, h / 2 + 0.14, -0.14);
        wingL.rotation.z = 0.24;
        group.add(wingL);
        const wingR = new THREE.Mesh(createRoundedBox(0.15, 0.09, 0.05, 0.03), bowMat);
        wingR.position.set(0.08, h / 2 + 0.14, -0.14);
        wingR.rotation.z = -0.24;
        group.add(wingR);
      }
      break;
    }

    case 'comma_wave': {
      // Trendy curved comma bangs sweeping inward + layered wavy sides
      const bangLen = hasHat ? 0.2 : 0.28;
      for (const side of [-1, 1] as const) {
        addLock(0.1, 0.036, bangLen, side * 0.16, h / 2 - 0.06 - bangDrop, bangZ, mainMat, -0.06, 0, side * 0.36, 0.45);
        addLock(0.09, 0.04, 0.36, side * (w / 2 + 0.04), 0.02, 0.06, darkMat, 0, 0, side * 0.16, 0.62);
        addSpike(0.07, 0.2, side * (w / 2 + 0.09), -0.08, -0.12, lightMat, 0, 0, side * -2.2, 0.7);
      }
      addBox(w + 0.12, h * 0.88, 0.16, 0, -0.06, -d / 2 - 0.03, darkMat, 0.05, 0, 0, 0.06);
      break;
    }

    case 'twotone_wolf': {
      // Spiky messy top + layered long wolf mullet back with purple two-tone ends
      addWispyBangs(4, 0.23, mainMat);
      for (const side of [-1, 1] as const) {
        addSpike(0.075, 0.25, side * (w / 2 + 0.08), 0.08, 0.02, mainMat, 0.1, 0, side * -1.9, 0.65);
        addSpike(0.075, 0.28, side * (w / 2 + 0.09), -0.12, -0.08, darkMat, 0.1, 0, side * -2.1, 0.65);
        addSpike(0.08, 0.36, side * 0.22, -h * 0.56, -d / 2 - 0.08, twoToneMat, 0.15, 0, side * 2.95, 0.6);
      }
      addSpike(0.09, 0.38, 0, -h * 0.58, -d / 2 - 0.09, twoToneMat, 0.18, 0, Math.PI, 0.6);
      if (!hasHat) {
        addSpike(0.08, 0.24, -0.16, h / 2 + 0.12, 0.02, lightMat, 0.2, 0, 0.35);
        addSpike(0.08, 0.26, 0.14, h / 2 + 0.13, -0.02, mainMat, 0.1, 0, -0.35);
      }
      break;
    }

    case 'starpin_twintails': {
      addWispyBangs(5, 0.2, mainMat);
      const tailY = hasHat ? -0.04 : 0.08;
      const starColors = ['#fbcfe8', '#ddd6fe', '#fde68a'];
      for (const side of [-1, 1] as const) {
        addSphere(0.075, side * (w / 2 + 0.06), tailY, -0.08, createMatteMaterial('#c4b5fd', 0.6));
        addLock(0.11, 0.055, 0.5, side * (w / 2 + 0.15), tailY - 0.24, -0.09, mainMat, 0.08, 0, side * 0.18, 0.72);
        addSpike(0.07, 0.22, side * (w / 2 + 0.2), tailY - 0.49, -0.11, lightMat, 0.08, 0, side * -2.85, 0.7);
      }
      if (!hasHat) {
        // Pastel star hairpins on bangs
        const star1 = createStarMesh(0.058, 0.018, createMatteMaterial(starColors[0], 0.45));
        star1.position.set(-0.26, h / 2 - 0.08, d / 2 + 0.06);
        star1.rotation.z = 0.25;
        group.add(star1);

        const star2 = createStarMesh(0.052, 0.018, createMatteMaterial(starColors[1], 0.45));
        star2.position.set(0.24, h / 2 - 0.06, d / 2 + 0.06);
        star2.rotation.z = -0.2;
        group.add(star2);

        const star3 = createStarMesh(0.044, 0.018, createMatteMaterial(starColors[2], 0.45));
        star3.position.set(0.31, h / 2 - 0.13, d / 2 + 0.055);
        star3.rotation.z = 0.15;
        group.add(star3);
      }
      break;
    }

    case 'spiky_hero': {
      // Dynamic outward anime spikes
      addSpike(0.085, 0.26, -0.18, h / 2 - 0.08, d / 2 + 0.03, mainMat, 0.45, 0, 2.85);
      addSpike(0.09, 0.28, 0.02, h / 2 - 0.09, d / 2 + 0.035, lightMat, 0.48, 0, 3.05);
      addSpike(0.085, 0.25, 0.2, h / 2 - 0.08, d / 2 + 0.03, mainMat, 0.45, 0, -2.85);
      for (const side of [-1, 1] as const) {
        addSpike(0.09, 0.3, side * (w / 2 + 0.12), 0.16, 0.0, mainMat, 0, 0, side * -1.4);
        addSpike(0.085, 0.28, side * (w / 2 + 0.13), 0.0, -0.05, darkMat, 0, 0, side * -1.65);
        addSpike(0.08, 0.26, side * (w / 2 + 0.1), -0.16, -0.08, mainMat, 0, 0, side * -2.0);
      }
      if (!hasHat) {
        addSpike(0.1, 0.32, -0.16, h / 2 + 0.16, -0.02, mainMat, -0.15, 0, 0.55);
        addSpike(0.11, 0.35, 0.04, h / 2 + 0.19, -0.04, lightMat, -0.25, 0, -0.25);
        addSpike(0.095, 0.3, 0.22, h / 2 + 0.14, -0.03, darkMat, -0.15, 0, -0.6);
      }
      break;
    }

    case 'high_ponytail': {
      addCurtainBangs(0.24, mainMat);
      for (const side of [-1, 1] as const) {
        addLock(0.05, 0.016, 0.4, side * (w / 2 + 0.02), -0.05, d * 0.24, lightMat, -0.06, 0, side * 0.08, 0.5);
      }
      const tailY = hasHat ? -0.02 : h / 2 + 0.06;
      addSphere(0.08, 0, tailY, -d / 2 - 0.07, darkMat);
      addLock(0.13, 0.06, 0.56, 0, tailY - 0.24, -d / 2 - 0.19, mainMat, 0.26, 0, 0, 0.72);
      addSpike(0.075, 0.26, 0, tailY - 0.54, -d / 2 - 0.28, lightMat, 0.32, 0, Math.PI, 0.7);
      break;
    }

    case 'hippie_perm': {
      const curls: [number, number, number, number][] = [
        [-0.28, h / 2 - 0.02, d / 2, 0.13],
        [-0.1, h / 2, d / 2 + 0.02, 0.14],
        [0.1, h / 2, d / 2 + 0.02, 0.14],
        [0.28, h / 2 - 0.02, d / 2, 0.13],
        [-w / 2 - 0.06, 0.08, 0.08, 0.15],
        [w / 2 + 0.06, 0.08, 0.08, 0.15],
        [-w / 2 - 0.07, -0.1, -0.02, 0.15],
        [w / 2 + 0.07, -0.1, -0.02, 0.15],
        [-w / 2 - 0.05, -0.26, -0.06, 0.13],
        [w / 2 + 0.05, -0.26, -0.06, 0.13],
        [-0.22, -0.14, -d / 2 - 0.06, 0.16],
        [0.22, -0.14, -d / 2 - 0.06, 0.16],
        [0, -0.22, -d / 2 - 0.08, 0.16],
      ];
      if (!hasHat) {
        curls.push(
          [-0.24, h / 2 + 0.08, 0.02, 0.15],
          [0, h / 2 + 0.1, 0, 0.17],
          [0.24, h / 2 + 0.08, 0.02, 0.15],
          [-0.14, h / 2 + 0.06, -0.2, 0.15],
          [0.14, h / 2 + 0.06, -0.2, 0.15],
        );
      }
      curls.forEach(([px, py, pz, pr], idx) => {
        addSphere(pr, px, py, pz, idx % 2 === 0 ? mainMat : lightMat);
      });
      break;
    }

    case 'hush_cut': {
      addWispyBangs(6, 0.22, mainMat);
      for (const side of [-1, 1] as const) {
        addLock(0.11, 0.035, h * 0.96, side * (w / 2 + 0.035), -0.09, 0.04, mainMat, 0.04, 0, side * 0.1, 0.65);
        addSpike(0.07, 0.24, side * (w / 2 + 0.09), -h * 0.44, -0.08, lightMat, 0.06, 0, side * -2.65, 0.65);
      }
      addBox(w + 0.1, h * 0.96, 0.15, 0, -0.16, -d / 2 - 0.045, darkMat, 0.06, 0, 0, 0.06);
      break;
    }

    case 'twoblock_short':
    default: {
      // Shaved clean dark undercut sides + textured swept top
      addBox(0.06, h * 0.42, d * 0.56, -w / 2 - 0.005, 0.02, -0.08, darkMat, 0, 0, 0, 0.02);
      addBox(0.06, h * 0.42, d * 0.56, w / 2 + 0.005, 0.02, -0.08, darkMat, 0, 0, 0, 0.02);
      // Swept-over textured bangs
      addLock(0.1, 0.035, 0.25, -0.16, h / 2 - 0.05, d / 2 + 0.025, mainMat, -0.08, 0, 0.34, 0.45);
      addLock(0.1, 0.035, 0.27, 0.04, h / 2 - 0.05, d / 2 + 0.028, lightMat, -0.08, 0, 0.22, 0.45);
      addLock(0.09, 0.03, 0.22, 0.22, h / 2 - 0.04, d / 2 + 0.022, mainMat, -0.08, 0, -0.2, 0.45);
      if (!hasHat) {
        addSpike(0.09, 0.26, -0.14, h / 2 + 0.11, 0.04, lightMat, 0.25, 0, 0.45, 0.65);
        addSpike(0.09, 0.28, 0.06, h / 2 + 0.12, 0.02, mainMat, 0.22, 0, -0.25, 0.65);
      }
      break;
    }
  }

  return group;
}
