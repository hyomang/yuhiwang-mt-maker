import * as THREE from 'three';
import type { BodyMetrics } from '../dimensions';
import type { CharacterConfig } from '../../types/character';
import { adjustHex, createMatteMaterial, createRoundedBox } from '../materials';

export interface BottomBuildResult {
  hipGroup: THREE.Group;
  leftLegCover: THREE.Group;
  rightLegCover: THREE.Group;
}

export function buildBottomParts(config: CharacterConfig, m: BodyMetrics): BottomBuildResult {
  const hipGroup = new THREE.Group();
  hipGroup.name = 'bottom_hip';

  const mainMat = createMatteMaterial(config.bottomColor, 0.72, 0.04);
  const seamMat = createMatteMaterial(adjustHex(config.bottomColor, -0.15), 0.76, 0.04);
  const stripeMat = createMatteMaterial('#f8fafc', 0.6, 0.04);

  // Pelvis / waistband connecting waist cleanly to legs
  const waistMesh = new THREE.Mesh(
    createRoundedBox(m.torsoW + 0.03, 0.13, m.torsoD + 0.03, 0.035),
    mainMat,
  );
  waistMesh.position.set(0, -0.02, 0);
  waistMesh.castShadow = true;
  waistMesh.receiveShadow = true;
  hipGroup.add(waistMesh);

  if (config.bottomStyle === 'slacks' || config.bottomStyle === 'jeans') {
    const beltMat = createMatteMaterial('#27272a', 0.55, 0.12);
    const belt = new THREE.Mesh(
      createRoundedBox(m.torsoW + 0.042, 0.045, m.torsoD + 0.042, 0.015),
      beltMat,
    );
    belt.position.set(0, 0.025, 0);
    hipGroup.add(belt);

    const buckle = new THREE.Mesh(
      createRoundedBox(0.08, 0.055, 0.03, 0.01),
      createMatteMaterial('#fbbf24', 0.3, 0.7),
    );
    buckle.position.set(0, 0.025, (m.torsoD + 0.045) / 2 + 0.005);
    hipGroup.add(buckle);
  }

  if (config.bottomStyle === 'skirt') {
    // Flared pleated skirt wrapping hip & upper thighs cleanly
    const skirtH = m.legH * 0.5;
    const skirtGeom = new THREE.CylinderGeometry(
      m.torsoW * 0.53,
      m.torsoW * 0.72,
      skirtH,
      8,
    );
    const skirtMesh = new THREE.Mesh(skirtGeom, mainMat);
    skirtMesh.scale.set(1.0, 1.0, (m.torsoD / m.torsoW) * 1.18);
    skirtMesh.position.set(0, -skirtH * 0.45, 0);
    skirtMesh.castShadow = true;
    skirtMesh.receiveShadow = true;
    hipGroup.add(skirtMesh);

    // Cute hem trim
    const trimGeom = new THREE.CylinderGeometry(
      m.torsoW * 0.7,
      m.torsoW * 0.725,
      0.035,
      8,
    );
    const trimMesh = new THREE.Mesh(trimGeom, seamMat);
    trimMesh.scale.set(1.0, 1.0, (m.torsoD / m.torsoW) * 1.18);
    trimMesh.position.set(0, -skirtH * 0.92, 0);
    hipGroup.add(trimMesh);
  }

  const makeLegCover = (side: -1 | 1): THREE.Group => {
    const legGroup = new THREE.Group();
    const coverW = m.legW + 0.026;
    const coverD = m.legD + 0.026;

    if (config.bottomStyle === 'skirt') {
      // Safety shorts under skirt
      const shortLen = m.legH * 0.32;
      const inner = new THREE.Mesh(createRoundedBox(coverW, shortLen, coverD, 0.03), seamMat);
      inner.position.set(0, -shortLen / 2, 0);
      legGroup.add(inner);
      return legGroup;
    }

    if (config.bottomStyle === 'shorts') {
      const shortLen = m.legH * 0.46;
      const shortMesh = new THREE.Mesh(createRoundedBox(coverW + 0.01, shortLen, coverD + 0.01, 0.03), mainMat);
      shortMesh.position.set(0, -shortLen / 2, 0);
      shortMesh.castShadow = true;
      shortMesh.receiveShadow = true;
      legGroup.add(shortMesh);

      const cuff = new THREE.Mesh(createRoundedBox(coverW + 0.02, 0.04, coverD + 0.02, 0.015), seamMat);
      cuff.position.set(0, -shortLen + 0.02, 0);
      legGroup.add(cuff);
      return legGroup;
    }

    // Full-length trousers (jeans, slacks, trackpants, cargo) stopping cleanly at ankle (y = -m.legH + 0.1)
    const pantLen = m.legH - 0.1;
    const pantMesh = new THREE.Mesh(createRoundedBox(coverW, pantLen, coverD, 0.032), mainMat);
    pantMesh.position.set(0, -pantLen / 2, 0);
    pantMesh.castShadow = true;
    pantMesh.receiveShadow = true;
    legGroup.add(pantMesh);

    if (config.bottomStyle === 'jeans') {
      // Turned-up denim cuff
      const cuff = new THREE.Mesh(createRoundedBox(coverW + 0.015, 0.06, coverD + 0.015, 0.018), seamMat);
      cuff.position.set(0, -pantLen + 0.03, 0);
      legGroup.add(cuff);
    } else if (config.bottomStyle === 'trackpants') {
      // Sporty outer side stripe
      const stripe = new THREE.Mesh(createRoundedBox(0.035, pantLen - 0.04, 0.045, 0.01), stripeMat);
      stripe.position.set(side * (coverW / 2 + 0.002), -pantLen / 2, 0);
      legGroup.add(stripe);
    } else if (config.bottomStyle === 'cargo') {
      // Side cargo pocket on outer thigh
      const pocket = new THREE.Mesh(
        createRoundedBox(0.055, pantLen * 0.34, coverD * 0.62, 0.02),
        seamMat,
      );
      pocket.position.set(side * (coverW / 2 + 0.015), -pantLen * 0.38, 0);
      pocket.castShadow = true;
      legGroup.add(pocket);
    }

    return legGroup;
  };

  return {
    hipGroup,
    leftLegCover: makeLegCover(-1),
    rightLegCover: makeLegCover(1),
  };
}
