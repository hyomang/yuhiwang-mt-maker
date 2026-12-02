import * as THREE from 'three';
import type { BodyMetrics } from '../dimensions';
import type { CharacterConfig } from '../../types/character';
import { adjustHex, createGlossyMaterial, createMatteMaterial, createRoundedBox } from '../materials';

export function buildShoePair(
  config: CharacterConfig,
  m: BodyMetrics,
  skinColor: string,
): { leftShoe: THREE.Group; rightShoe: THREE.Group } {
  const makeShoe = (side: -1 | 1): THREE.Group => {
    const g = new THREE.Group();
    const footW = m.legW * 1.08;
    const footD = m.legD * 1.32;
    const mainColor = config.shoeColor;
    const soleColor = config.shoeStyle === 'dress_shoes' ? '#18181b' : '#f8fafc';
    const accentColor = adjustHex(mainColor, -0.18);

    const shoeMat =
      config.shoeStyle === 'dress_shoes'
        ? createGlossyMaterial(mainColor, 0.22, 0.18)
        : createMatteMaterial(mainColor, 0.62, 0.05);
    const soleMat = createMatteMaterial(soleColor, 0.78, 0.02);
    const accentMat = createMatteMaterial(accentColor, 0.65, 0.05);

    const addPart = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      radius = 0.025,
    ) => {
      const mesh = new THREE.Mesh(createRoundedBox(w, h, d, radius), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
    };

    switch (config.shoeStyle) {
      case 'sneakers': {
        // Chunky white sole sitting at y = 0..0.045
        addPart(footW + 0.02, 0.05, footD + 0.02, 0, 0.025, 0.04, soleMat, 0.02);
        // Main sneaker body
        addPart(footW, 0.12, footD, 0, 0.1, 0.035, shoeMat, 0.035);
        // White toe cap & tongue
        addPart(footW * 0.94, 0.06, footD * 0.34, 0, 0.075, footD * 0.36, soleMat, 0.02);
        addPart(footW * 0.56, 0.07, 0.07, 0, 0.145, 0.04, accentMat, 0.02);
        break;
      }

      case 'dress_shoes': {
        addPart(footW * 0.98, 0.04, footD * 1.04, 0, 0.02, 0.045, soleMat, 0.015);
        addPart(footW * 0.94, 0.1, footD * 1.02, 0, 0.085, 0.045, shoeMat, 0.03);
        // Subtle buckle/strap
        addPart(footW * 0.96, 0.025, 0.05, 0, 0.125, 0.05, createGlossyMaterial('#fbbf24', 0.25, 0.7), 0.01);
        break;
      }

      case 'boots': {
        // Lugged sole
        addPart(footW + 0.03, 0.055, footD + 0.03, 0, 0.0275, 0.04, createMatteMaterial('#18181b', 0.8), 0.02);
        // Foot base
        addPart(footW + 0.01, 0.12, footD + 0.01, 0, 0.1, 0.04, shoeMat, 0.03);
        // Tall shaft covering lower shin cleanly
        addPart(m.legW + 0.045, 0.24, m.legD + 0.045, 0, 0.23, 0, shoeMat, 0.03);
        addPart(m.legW + 0.055, 0.04, m.legD + 0.055, 0, 0.33, 0, accentMat, 0.015);
        break;
      }

      case 'slippers': {
        const skinMat = createMatteMaterial(skinColor, 0.72, 0.02);
        const strapWhiteMat = createMatteMaterial('#f8fafc', 0.55, 0.03);
        // Slipper sole uses selected shoe color
        addPart(footW + 0.01, 0.042, footD, 0, 0.021, 0.035, shoeMat, 0.015);
        // Visible bare foot / toes resting on slipper
        addPart(footW * 0.86, 0.08, footD * 0.88, 0, 0.075, 0.035, skinMat, 0.03);
        // Slide strap fixed in crisp white
        addPart(footW + 0.02, 0.055, footD * 0.42, 0, 0.098, 0.05, strapWhiteMat, 0.022);
        break;
      }
    }

    // Tiny subtle asymmetry tag if needed later
    g.name = side === -1 ? 'left_shoe' : 'right_shoe';
    return g;
  };

  return {
    leftShoe: makeShoe(-1),
    rightShoe: makeShoe(1),
  };
}
