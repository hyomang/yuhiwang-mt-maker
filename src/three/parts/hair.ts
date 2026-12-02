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

/**
 * Creates a smooth sculpted head-hugging hair cap (no boxy seams)
 * covering crown, sides, and back while leaving the front face open.
 */
function createHairCapGeometry(
  w: number,
  h: number,
  d: number,
  hasHat: boolean,
): THREE.BufferGeometry {
  // Start from an outer rounded shell strictly larger than the head (+0.044 all around)
  const pad = hasHat ? 0.055 : 0.088;
  const geo = createRoundedBox(w + pad, h + pad, d + pad, 0.13, 8);
  const pos = geo.attributes.position;

  const hairlineY = h * (hasHat ? 0.24 : 0.31);
  const frontZThreshold = d * 0.26;
  const maxCrownY = h * (hasHat ? 0.48 : 0.56);

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Clamp top height when wearing a hat so crown never pokes above hat
    if (hasHat && y > maxCrownY) {
      y = maxCrownY;
    }

    // Soft organic crown dome + gentle center part crease on top
    if (!hasHat && y > h * 0.42) {
      const nx = x / (w * 0.54);
      const nz = z / (d * 0.54);
      const dome = Math.max(0, 1 - (nx * nx + nz * nz) * 0.45) * 0.045;
      const partDip = Math.exp(-(x * x) / 0.008) * 0.015;
      y += dome - partDip;
    }

    // Open the front face below the hairline cleanly without ever dipping inside the head
    if (z > frontZThreshold && y < hairlineY) {
      y = hairlineY;
    }

    // Taper lower sides/back slightly inward toward nape so cap silhouette looks sculpted
    if (y < -h * 0.1 && z < 0) {
      x *= 0.98;
    }

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a smooth curved, tapered 3D hair lock ribbon along a CatmullRom spline.
 * Replaces blocky cylinders and sharp cones with organic sculpted vinyl-toy strands.
 */
function createHairRibbonGeometry(
  points: THREE.Vector3[],
  baseWidth: number,
  baseThickness: number,
  options?: {
    tubularSegments?: number;
    radialSegments?: number;
    tipWidthRatio?: number;
    midBulge?: number;
    outwardHint?: THREE.Vector3;
  },
): THREE.BufferGeometry {
  const tubularSegments = options?.tubularSegments ?? 18;
  const radialSegments = options?.radialSegments ?? 10;
  const tipWidthRatio = options?.tipWidthRatio ?? 0.08;
  const midBulge = options?.midBulge ?? 1.12;
  const outwardHint = (options?.outwardHint ?? new THREE.Vector3(0, 0, 1)).clone().normalize();

  const curve = new THREE.CatmullRomCurve3(points);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const pt = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tangent).normalize();

    // Stabilized frame using outwardHint (prevents twisting along curve)
    binormal.crossVectors(tangent, outwardHint);
    if (binormal.lengthSq() < 1e-4) {
      binormal.crossVectors(tangent, new THREE.Vector3(1, 0, 0));
    }
    binormal.normalize();
    normal.crossVectors(binormal, tangent).normalize();

    // Smooth taper: slight swell in upper-middle, tapering to soft rounded tip
    const taper =
      Math.pow(1 - t, 0.72) * (1 - tipWidthRatio) + tipWidthRatio;
    const swell = 1 + Math.sin(t * Math.PI) * (midBulge - 1);
    const w = baseWidth * 0.5 * taper * swell;
    const th = baseThickness * 0.5 * taper * swell;

    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      // Almond-shaped cross-section for sculpted hair ridge feel
      const vx = pt.x + binormal.x * cos * w + normal.x * sin * th;
      const vy = pt.y + binormal.y * cos * w + normal.y * sin * th;
      const vz = pt.z + binormal.z * cos * w + normal.z * sin * th;

      positions.push(vx, vy, vz);
      uvs.push(j / radialSegments, t);
    }
  }

  const rowStride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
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

  const mainMat = createMatteMaterial(config.hairColor, 0.78, 0.03);
  const darkMat = createMatteMaterial(adjustHex(config.hairColor, -0.06), 0.82, 0.03);
  const lightMat = createMatteMaterial(adjustHex(config.hairColor, 0.06), 0.76, 0.03);
  const twoToneMat = createMatteMaterial(config.hairAccentColor || '#9333EA', 0.78, 0.04);

  const w = m.headW;
  const h = m.headH;
  const d = m.headD;

  // 1. Seamless sculpted head-hugging cap
  const capMesh = new THREE.Mesh(createHairCapGeometry(w, h, d, hasHat), mainMat);
  capMesh.castShadow = true;
  capMesh.receiveShadow = true;
  group.add(capMesh);

  const addRibbon = (
    pts: [number, number, number][],
    width: number,
    thickness: number,
    mat: THREE.Material = mainMat,
    outward: [number, number, number] = [0, 0, 1],
    midBulge = 1.15,
  ) => {
    const geo = createHairRibbonGeometry(
      pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      width,
      thickness,
      {
        outwardHint: new THREE.Vector3(...outward),
        midBulge,
      },
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Back nape hair drape built from layered curved ribbons (no boxy rectangles!)
  const addCurvedBackDrape = (lengthFactor: number, mat: THREE.Material = mainMat, tipMat?: THREE.Material) => {
    const cols = [-0.28, -0.15, 0, 0.15, 0.28];
    const bottomY = -h * (0.35 + lengthFactor * 0.78);
    cols.forEach((nx, idx) => {
      const x = nx * w;
      const zStart = -d * 0.44 + Math.abs(nx) * 0.06;
      const zMid = zStart - 0.09;
      const zEnd = zStart - 0.05;
      addRibbon(
        [
          [x, h * 0.22, zStart],
          [x * 1.06, -h * 0.1, zMid],
          [x * 1.1, bottomY, zEnd],
        ],
        w * 0.34,
        0.13,
        idx % 2 === 0 ? mat : tipMat || darkMat,
        [nx * 0.4, 0.15, -1],
        1.14,
      );
    });
  };

  // Hat-aware bang roots so bangs tuck cleanly under cap/beanie brim
  const topAnchorY = hasHat ? h * 0.34 : h * 0.48;
  const frontZ = hasHat ? d * 0.51 : d * 0.535;

  const addWispyBangs = (count = 5, drop = 0.22, mat: THREE.Material = mainMat) => {
    const effDrop = hasHat ? drop * 0.72 : drop;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const x = t * w * 0.34;
      addRibbon(
        [
          [x * 0.75, topAnchorY, frontZ - 0.05],
          [x * 0.95, topAnchorY - effDrop * 0.48, frontZ + 0.02],
          [x * 1.05, topAnchorY - effDrop, frontZ + 0.01],
        ],
        w * 0.22,
        0.075,
        i % 2 === 0 ? mat : lightMat,
        [0, 0.2, 1],
        1.1,
      );
    }
  };

  const addCurtainBangs = (sweep = 1.0, mat: THREE.Material = mainMat) => {
    const drop = hasHat ? 0.21 : 0.3;
    for (const side of [-1, 1] as const) {
      addRibbon(
        [
          [side * w * 0.04, topAnchorY + 0.01, frontZ - 0.04],
          [side * w * 0.26 * sweep, topAnchorY - drop * 0.42, frontZ + 0.025],
          [side * w * 0.46 * sweep, topAnchorY - drop, frontZ - 0.03],
        ],
        w * 0.28,
        0.095,
        mat,
        [side * 0.3, 0.2, 1],
        1.18,
      );
      // Outer temple cheek-framing strand
      addRibbon(
        [
          [side * w * 0.38, topAnchorY - 0.05, d * 0.28],
          [side * w * 0.54, 0.02, d * 0.2],
          [side * w * 0.49, -h * 0.42, d * 0.14],
        ],
        w * 0.2,
        0.085,
        darkMat,
        [side, 0, 0.4],
      );
    }
  };

  switch (style) {
    case 'see_through_long': {
      addWispyBangs(5, 0.21, mainMat);
      addCurvedBackDrape(0.85, mainMat, darkMat);
      for (const side of [-1, 1] as const) {
        addRibbon(
          [
            [side * w * 0.48, h * 0.24, d * 0.18],
            [side * w * 0.58, -h * 0.2, d * 0.1],
            [side * w * 0.55, -h * 0.85, d * 0.04],
          ],
          w * 0.26,
          0.11,
          darkMat,
          [side, 0, 0.2],
        );
      }
      break;
    }

    case 'pukka_buns': {
      addCurtainBangs(0.95, mainMat);
      addCurvedBackDrape(0.18, darkMat);
      const bunAccent = createMatteMaterial(adjustHex(config.hairColor, 0.15), 0.78);
      for (const side of [-1, 1] as const) {
        // S-curved face tendrils
        addRibbon(
          [
            [side * w * 0.44, h * 0.18, d * 0.26],
            [side * w * 0.55, -h * 0.12, d * 0.22],
            [side * w * 0.47, -h * 0.48, d * 0.28],
          ],
          w * 0.14,
          0.065,
          bunAccent,
          [side, 0, 0.5],
        );
        if (!hasHat) {
          // Swirled braided space buns using coiled ribbon rings
          const bx = side * w * 0.43;
          const by = h * 0.62;
          const bz = -0.02;
          const coil1 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.068, 12, 20), mainMat);
          coil1.position.set(bx, by, bz);
          coil1.rotation.set(0.35, side * 0.45, 0);
          coil1.castShadow = true;
          group.add(coil1);

          const coil2 = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.052, 10, 18), bunAccent);
          coil2.position.set(bx + side * 0.02, by + 0.03, bz + 0.02);
          coil2.rotation.set(0.55, side * 0.55, 0.2);
          coil2.castShadow = true;
          group.add(coil2);
        }
      }
      break;
    }

    case 'layered_bob': {
      addCurtainBangs(1.0, mainMat);
      addCurvedBackDrape(0.34, darkMat, lightMat);
      // C-curl inward/outward feathered bob sides
      for (const side of [-1, 1] as const) {
        addRibbon(
          [
            [side * w * 0.48, h * 0.28, d * 0.14],
            [side * w * 0.62, -h * 0.08, d * 0.02],
            [side * w * 0.54, -h * 0.48, d * 0.08],
          ],
          w * 0.34,
          0.13,
          mainMat,
          [side, 0, 0.2],
          1.16,
        );
      }
      break;
    }

    case 'ribbon_halfup': {
      addCurtainBangs(1.05, mainMat);
      addCurvedBackDrape(0.75, mainMat, lightMat);
      const tailY = hasHat ? h * 0.05 : h * 0.42;
      addRibbon(
        [
          [0, tailY, -d * 0.48],
          [0.02, tailY - h * 0.45, -d * 0.72],
          [-0.02, tailY - h * 0.95, -d * 0.64],
        ],
        w * 0.38,
        0.15,
        lightMat,
        [0, 0.2, -1],
        1.18,
      );
      if (!hasHat) {
        const bowMat = createMatteMaterial('#fef3c7', 0.6);
        const wingL = new THREE.Mesh(createRoundedBox(0.15, 0.085, 0.05, 0.03), bowMat);
        wingL.position.set(-0.08, h * 0.55, -d * 0.28);
        wingL.rotation.z = 0.24;
        group.add(wingL);
        const wingR = new THREE.Mesh(createRoundedBox(0.15, 0.085, 0.05, 0.03), bowMat);
        wingR.position.set(0.08, h * 0.55, -d * 0.28);
        wingR.rotation.z = -0.24;
        group.add(wingR);
      }
      break;
    }

    case 'comma_wave': {
      addCurvedBackDrape(0.28, darkMat);
      const drop = hasHat ? 0.14 : 0.17;
      for (const side of [-1, 1] as const) {
        // Curved inward comma bangs sitting cleanly above eyebrows & eyes
        addRibbon(
          [
            [side * w * 0.04, topAnchorY + 0.02, frontZ - 0.04],
            [side * w * 0.3, topAnchorY - drop * 0.48, frontZ + 0.03],
            [side * w * 0.16, topAnchorY - drop, frontZ + 0.02],
          ],
          w * 0.25,
          0.08,
          mainMat,
          [side * 0.2, 0.2, 1],
          1.18,
        );
        // Wavy layered side hair framing cheeks outside the eyes
        addRibbon(
          [
            [side * w * 0.46, h * 0.3, d * 0.14],
            [side * w * 0.61, 0.02, 0],
            [side * w * 0.53, -h * 0.36, -0.08],
          ],
          w * 0.3,
          0.12,
          lightMat,
          [side, 0, 0],
        );
      }
      break;
    }

    case 'twotone_wolf': {
      addWispyBangs(5, 0.23, mainMat);
      addCurvedBackDrape(0.55, darkMat, twoToneMat);
      for (const side of [-1, 1] as const) {
        // Feathered outward side flicks
        addRibbon(
          [
            [side * w * 0.44, h * 0.26, d * 0.05],
            [side * w * 0.62, 0.04, -0.04],
            [side * w * 0.7, -h * 0.16, -0.1],
          ],
          w * 0.22,
          0.095,
          mainMat,
          [side, 0.3, 0],
        );
        // Two-tone purple wolf mullet tips
        addRibbon(
          [
            [side * w * 0.32, -h * 0.12, -d * 0.42],
            [side * w * 0.42, -h * 0.45, -d * 0.48],
            [side * w * 0.48, -h * 0.72, -d * 0.38],
          ],
          w * 0.24,
          0.095,
          twoToneMat,
          [side * 0.5, 0, -1],
        );
      }
      break;
    }

    case 'starpin_twintails': {
      addWispyBangs(5, 0.2, mainMat);
      addCurvedBackDrape(0.16, darkMat);
      const tailY = hasHat ? 0.02 : h * 0.18;
      const starColors = ['#fbcfe8', '#ddd6fe', '#fde68a'];
      for (const side of [-1, 1] as const) {
        // S-wave twin tails
        addRibbon(
          [
            [side * w * 0.48, tailY, -d * 0.1],
            [side * w * 0.68, tailY - h * 0.32, -d * 0.08],
            [side * w * 0.58, tailY - h * 0.65, -d * 0.14],
            [side * w * 0.68, tailY - h * 0.92, -d * 0.05],
          ],
          w * 0.28,
          0.14,
          mainMat,
          [side, 0.1, 0],
          1.2,
        );
      }
      if (!hasHat) {
        const star1 = createStarMesh(0.058, 0.018, createMatteMaterial(starColors[0], 0.45));
        star1.position.set(-w * 0.35, h * 0.33, d * 0.56);
        star1.rotation.z = 0.25;
        group.add(star1);

        const star2 = createStarMesh(0.052, 0.018, createMatteMaterial(starColors[1], 0.45));
        star2.position.set(w * 0.32, h * 0.36, d * 0.56);
        star2.rotation.z = -0.2;
        group.add(star2);

        const star3 = createStarMesh(0.044, 0.018, createMatteMaterial(starColors[2], 0.45));
        star3.position.set(w * 0.41, h * 0.27, d * 0.54);
        star3.rotation.z = 0.15;
        group.add(star3);
      }
      break;
    }

    case 'spiky_hero': {
      addCurvedBackDrape(0.22, darkMat);
      // Dynamic curved spikes radiating smoothly from the crown
      const spikeSpecs: Array<[number, number, number, number, number, number]> = [
        [-w * 0.26, topAnchorY, frontZ - 0.05, -w * 0.38, topAnchorY - 0.22, frontZ + 0.06],
        [0, topAnchorY + 0.02, frontZ - 0.04, -0.04, topAnchorY - 0.24, frontZ + 0.07],
        [w * 0.26, topAnchorY, frontZ - 0.05, w * 0.38, topAnchorY - 0.22, frontZ + 0.06],
      ];
      spikeSpecs.forEach(([x0, y0, z0, x1, y1, z1], idx) => {
        addRibbon(
          [
            [x0, y0, z0],
            [(x0 + x1) * 0.5, (y0 + y1) * 0.5 + 0.02, (z0 + z1) * 0.5 + 0.03],
            [x1, y1, z1],
          ],
          w * 0.22,
          0.085,
          idx === 1 ? lightMat : mainMat,
          [0, 0.3, 1],
        );
      });
      for (const side of [-1, 1] as const) {
        addRibbon(
          [
            [side * w * 0.42, h * 0.28, 0.04],
            [side * w * 0.62, h * 0.22, -0.02],
            [side * w * 0.74, h * 0.08, -0.08],
          ],
          w * 0.22,
          0.1,
          mainMat,
          [side, 0.5, 0],
        );
        addRibbon(
          [
            [side * w * 0.42, h * 0.1, -0.02],
            [side * w * 0.6, -0.02, -0.08],
            [side * w * 0.68, -0.18, -0.12],
          ],
          w * 0.2,
          0.095,
          darkMat,
          [side, 0.3, 0],
        );
      }
      if (!hasHat) {
        addRibbon(
          [
            [0, h * 0.46, -0.06],
            [-0.08, h * 0.66, -0.08],
            [-0.2, h * 0.82, -0.04],
          ],
          w * 0.24,
          0.11,
          lightMat,
          [0, 1, 0.3],
        );
        addRibbon(
          [
            [0.08, h * 0.44, -0.08],
            [0.2, h * 0.64, -0.06],
            [0.32, h * 0.75, -0.02],
          ],
          w * 0.21,
          0.1,
          mainMat,
          [0.3, 1, 0.2],
        );
      }
      break;
    }

    case 'high_ponytail': {
      addCurtainBangs(0.95, mainMat);
      addCurvedBackDrape(0.14, darkMat);
      const tailY = hasHat ? 0.04 : h * 0.44;
      // Sweeping S-curved high ponytail
      addRibbon(
        [
          [0, tailY, -d * 0.46],
          [0, tailY + 0.08, -d * 0.74],
          [0.04, tailY - h * 0.42, -d * 0.86],
          [0.06, tailY - h * 0.96, -d * 0.74],
        ],
        w * 0.38,
        0.18,
        mainMat,
        [0, 0.3, -1],
        1.15,
      );
      break;
    }

    case 'hippie_perm': {
      addCurvedBackDrape(0.45, mainMat, lightMat);
      // Coiled curly wave strands framing forehead above eyes + fuller side curls
      const waveCols = [-0.47, -0.31, -0.15, 0.15, 0.31, 0.47];
      waveCols.forEach((nx, idx) => {
        const side = nx < 0 ? -1 : 1;
        const x = nx * w;
        const isSide = Math.abs(nx) > 0.38;
        const zBase = isSide ? 0.1 : frontZ - 0.02;
        const drop = isSide ? h * 0.48 : hasHat ? 0.12 : 0.145;
        addRibbon(
          [
            [x * 0.9, topAnchorY - (isSide ? 0.06 : 0), zBase],
            [x + side * 0.04, topAnchorY - drop * 0.52, zBase + 0.035],
            [x - side * 0.02, topAnchorY - drop, zBase + 0.015],
          ],
          w * 0.21,
          0.1,
          idx % 2 === 0 ? mainMat : lightMat,
          [side * 0.4, 0.2, 1],
          1.2,
        );
      });
      break;
    }

    case 'hush_cut': {
      addWispyBangs(6, 0.22, mainMat);
      addCurvedBackDrape(0.54, darkMat, lightMat);
      for (const side of [-1, 1] as const) {
        addRibbon(
          [
            [side * w * 0.46, h * 0.24, d * 0.18],
            [side * w * 0.56, -h * 0.12, d * 0.12],
            [side * w * 0.46, -h * 0.55, d * 0.16],
          ],
          w * 0.24,
          0.095,
          mainMat,
          [side, 0, 0.3],
        );
      }
      break;
    }

    case 'twoblock_short':
    default: {
      addCurvedBackDrape(0.1, darkMat);
      // Swept-over layered textured fringe kept cleanly above eyes
      const drop = hasHat ? 0.12 : 0.145;
      addRibbon(
        [
          [-w * 0.22, topAnchorY + 0.02, frontZ - 0.04],
          [-w * 0.02, topAnchorY - drop * 0.48, frontZ + 0.03],
          [w * 0.22, topAnchorY - drop * 0.95, frontZ + 0.01],
        ],
        w * 0.3,
        0.09,
        mainMat,
        [0, 0.2, 1],
        1.12,
      );
      addRibbon(
        [
          [-w * 0.36, topAnchorY, frontZ - 0.05],
          [-w * 0.26, topAnchorY - drop * 0.52, frontZ + 0.02],
          [-w * 0.08, topAnchorY - drop, frontZ + 0.01],
        ],
        w * 0.22,
        0.085,
        lightMat,
        [-0.2, 0.2, 1],
      );
      if (!hasHat) {
        addRibbon(
          [
            [-w * 0.16, h * 0.48, 0.04],
            [0.02, h * 0.58, 0.02],
            [w * 0.22, h * 0.54, -0.02],
          ],
          w * 0.28,
          0.11,
          lightMat,
          [0, 1, 0.2],
        );
      }
      break;
    }
  }

  return group;
}
