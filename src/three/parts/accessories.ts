import * as THREE from 'three';
import type { BodyMetrics } from '../dimensions';
import type { AccessoryId, CharacterConfig } from '../../types/character';
import { DEFAULT_ACCESSORY_COLORS } from '../../types/character';
import { adjustHex, createGlossyMaterial, createMatteMaterial, createRoundedBox } from '../materials';

export interface AccessoriesBuildResult {
  headAccessories: THREE.Group;
  torsoAccessories: THREE.Group;
}

export function buildAccessories(config: CharacterConfig, m: BodyMetrics): AccessoriesBuildResult {
  const headAccessories = new THREE.Group();
  headAccessories.name = 'head_accessories';

  const torsoAccessories = new THREE.Group();
  torsoAccessories.name = 'torso_accessories';

  const colorOf = (id: AccessoryId) =>
    config.accessoryColors?.[id] || DEFAULT_ACCESSORY_COLORS[id];

  const hasHair = config.hairStyle !== 'none';
  const hasHat = config.accessories.includes('cap') || config.accessories.includes('beanie');
  const hairTopLift = hasHair && !hasHat ? 0.07 : 0.02;

  for (const id of config.accessories) {
    const col = colorOf(id);

    switch (id) {
      case 'glasses': {
        const g = new THREE.Group();
        const frameMat = createGlossyMaterial(col, 0.3, 0.45);
        const lensMat = new THREE.MeshStandardMaterial({
          color: '#e0f2fe',
          transparent: true,
          opacity: 0.32,
          roughness: 0.1,
          metalness: 0.1,
        });

        const zFront = m.headD / 2 + 0.036;
        const eyeY = 0.015;
        const eyeX = m.headW * 0.235;

        for (const side of [-1, 1] as const) {
          // Outer frame ring
          const ring = new THREE.Mesh(createRoundedBox(0.24, 0.19, 0.026, 0.04), frameMat);
          ring.position.set(side * eyeX, eyeY, zFront);
          ring.castShadow = true;
          g.add(ring);

          // Inner clear lens
          const lens = new THREE.Mesh(createRoundedBox(0.195, 0.145, 0.03, 0.025), lensMat);
          lens.position.set(side * eyeX, eyeY, zFront + 0.002);
          g.add(lens);

          // Side arm (temple) clearing side hair
          const arm = new THREE.Mesh(createRoundedBox(0.022, 0.024, m.headD * 0.65, 0.008), frameMat);
          arm.position.set(side * (m.headW / 2 + 0.045), eyeY + 0.015, 0.04);
          g.add(arm);

          // Corner connector
          const hinge = new THREE.Mesh(createRoundedBox(0.1, 0.024, 0.026, 0.008), frameMat);
          hinge.position.set(side * (m.headW / 2 + 0.005), eyeY + 0.015, zFront - 0.01);
          g.add(hinge);
        }

        // Nose bridge
        const bridge = new THREE.Mesh(createRoundedBox(0.12, 0.024, 0.024, 0.008), frameMat);
        bridge.position.set(0, eyeY + 0.025, zFront);
        g.add(bridge);

        headAccessories.add(g);
        break;
      }

      case 'sunglasses': {
        const g = new THREE.Group();
        const frameMat = createGlossyMaterial(col, 0.25, 0.35);
        const darkLensMat = createGlossyMaterial('#09090b', 0.1, 0.55);

        const zFront = m.headD / 2 + 0.04;
        const eyeY = 0.025;
        const eyeX = m.headW * 0.23;

        for (const side of [-1, 1] as const) {
          const lens = new THREE.Mesh(createRoundedBox(0.24, 0.155, 0.032, 0.038), frameMat);
          lens.position.set(side * eyeX, eyeY, zFront);
          lens.castShadow = true;
          g.add(lens);

          const shade = new THREE.Mesh(createRoundedBox(0.2, 0.12, 0.036, 0.028), darkLensMat);
          shade.position.set(side * eyeX, eyeY, zFront + 0.003);
          g.add(shade);

          const arm = new THREE.Mesh(createRoundedBox(0.026, 0.03, m.headD * 0.66, 0.01), frameMat);
          arm.position.set(side * (m.headW / 2 + 0.048), eyeY + 0.02, 0.04);
          g.add(arm);
        }

        const browBar = new THREE.Mesh(createRoundedBox(m.headW * 0.66, 0.028, 0.03, 0.01), frameMat);
        browBar.position.set(0, eyeY + 0.055, zFront);
        g.add(browBar);

        headAccessories.add(g);
        break;
      }

      case 'cap': {
        const g = new THREE.Group();
        const capMat = createMatteMaterial(col, 0.65, 0.04);
        const brimMat = createMatteMaterial(adjustHex(col, -0.1), 0.65, 0.04);

        // Crown shell
        const crown = new THREE.Mesh(
          createRoundedBox(m.headW + 0.1, 0.22, m.headD + 0.1, 0.08),
          capMat,
        );
        crown.position.set(0, m.headH / 2 + 0.02, -0.01);
        crown.castShadow = true;
        g.add(crown);

        // Top button
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), brimMat);
        btn.position.set(0, m.headH / 2 + 0.135, -0.01);
        g.add(btn);

        // Front curved visor above brows
        const visor = new THREE.Mesh(
          createRoundedBox(m.headW * 0.92, 0.045, 0.32, 0.02),
          brimMat,
        );
        visor.position.set(0, m.headH / 2 - 0.065, m.headD / 2 + 0.14);
        visor.rotation.x = 0.08;
        visor.castShadow = true;
        g.add(visor);

        headAccessories.add(g);
        break;
      }

      case 'beanie': {
        const g = new THREE.Group();
        const mainMat = createMatteMaterial(col, 0.85, 0.02);
        const cuffMat = createMatteMaterial(adjustHex(col, -0.1), 0.85, 0.02);

        const cuff = new THREE.Mesh(
          createRoundedBox(m.headW + 0.12, 0.13, m.headD + 0.12, 0.05),
          cuffMat,
        );
        cuff.position.set(0, m.headH / 2 - 0.03, -0.01);
        cuff.castShadow = true;
        g.add(cuff);

        const dome = new THREE.Mesh(
          createRoundedBox(m.headW + 0.08, 0.22, m.headD + 0.08, 0.095),
          mainMat,
        );
        dome.position.set(0, m.headH / 2 + 0.08, -0.01);
        dome.castShadow = true;
        g.add(dome);

        const pom = new THREE.Mesh(
          new THREE.SphereGeometry(0.1, 14, 12),
          createMatteMaterial('#f8fafc', 0.9),
        );
        pom.position.set(0, m.headH / 2 + 0.23, -0.02);
        pom.castShadow = true;
        g.add(pom);

        headAccessories.add(g);
        break;
      }

      case 'headset': {
        const g = new THREE.Group();
        const shellMat = createGlossyMaterial(col, 0.35, 0.2);
        const padMat = createMatteMaterial('#27272a', 0.75, 0.05);

        const earX = m.headW / 2 + 0.065;
        const earY = -0.01;
        for (const side of [-1, 1] as const) {
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.065, 18), padMat);
          pad.rotation.z = Math.PI / 2;
          pad.position.set(side * earX, earY, 0);
          pad.castShadow = true;
          g.add(pad);

          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 18), shellMat);
          cup.rotation.z = Math.PI / 2;
          cup.position.set(side * (earX + 0.03), earY, 0);
          cup.castShadow = true;
          g.add(cup);

          // Side arm up to top band
          const sideStem = new THREE.Mesh(createRoundedBox(0.035, m.headH * 0.56 + hairTopLift, 0.05, 0.015), shellMat);
          sideStem.position.set(side * (earX + 0.015), m.headH * 0.26 + hairTopLift * 0.5, 0);
          g.add(sideStem);
        }

        // Top arch band
        const topBand = new THREE.Mesh(
          createRoundedBox(m.headW + 0.17, 0.055, 0.09, 0.025),
          shellMat,
        );
        topBand.position.set(0, m.headH / 2 + 0.045 + hairTopLift, 0);
        topBand.castShadow = true;
        g.add(topBand);

        headAccessories.add(g);
        break;
      }

      case 'headband': {
        const g = new THREE.Group();
        const bandMat = createMatteMaterial(col, 0.55, 0.08);
        const bandY = m.headH / 2 + 0.02 + hairTopLift;

        const topBar = new THREE.Mesh(createRoundedBox(m.headW + 0.12, 0.05, 0.08, 0.02), bandMat);
        topBar.position.set(0, bandY, 0.06);
        topBar.castShadow = true;
        g.add(topBar);

        for (const side of [-1, 1] as const) {
          const leg = new THREE.Mesh(createRoundedBox(0.04, m.headH * 0.45, 0.075, 0.015), bandMat);
          leg.position.set(side * (m.headW / 2 + 0.055), bandY - m.headH * 0.22, 0.06);
          g.add(leg);
        }

        headAccessories.add(g);
        break;
      }

      case 'ribbon': {
        const ribMat = createMatteMaterial(col, 0.52, 0.05);
        const centerMat = createMatteMaterial(adjustHex(col, -0.15), 0.52, 0.05);

        const bow = new THREE.Group();
        const wingL = new THREE.Mesh(createRoundedBox(0.14, 0.1, 0.05, 0.03), ribMat);
        wingL.position.set(-0.08, 0, 0);
        wingL.rotation.z = 0.24;
        bow.add(wingL);

        const wingR = new THREE.Mesh(createRoundedBox(0.14, 0.1, 0.05, 0.03), ribMat);
        wingR.position.set(0.08, 0, 0);
        wingR.rotation.z = -0.24;
        bow.add(wingR);

        const knot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), centerMat);
        bow.add(knot);

        if (hasHat) {
          // Place neatly on chest collar when wearing a hat
          bow.position.set(0, m.torsoTopY - 0.05, m.torsoD / 2 + 0.05);
          torsoAccessories.add(bow);
        } else {
          bow.position.set(m.headW * 0.35, m.headH / 2 + 0.05 + hairTopLift, 0.1);
          bow.rotation.set(0.15, 0.25, -0.25);
          headAccessories.add(bow);
        }
        break;
      }

      case 'earrings': {
        const earMat = createGlossyMaterial(col, 0.2, 0.75);
        const earX = m.headW / 2 + 0.048;
        const earY = -0.14;
        for (const side of [-1, 1] as const) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.013, 10, 18), earMat);
          ring.rotation.y = Math.PI / 2;
          ring.position.set(side * earX, earY, 0.02);
          ring.castShadow = true;
          headAccessories.add(ring);
        }
        break;
      }

      case 'necklace': {
        const g = new THREE.Group();
        const chainMat = createGlossyMaterial(col, 0.22, 0.75);
        const pendantMat = createGlossyMaterial(adjustHex(col, 0.12), 0.15, 0.8);

        const chain = new THREE.Mesh(
          new THREE.TorusGeometry(m.torsoW * 0.24, 0.016, 10, 24),
          chainMat,
        );
        chain.rotation.x = Math.PI * 0.42;
        chain.position.set(0, m.torsoTopY + 0.005, 0.04);
        g.add(chain);

        const charm = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), pendantMat);
        charm.position.set(0, m.torsoTopY - 0.075, m.torsoD / 2 + 0.045);
        charm.castShadow = true;
        g.add(charm);

        torsoAccessories.add(g);
        break;
      }

      case 'bag': {
        // Cute crossbody satchel resting at left hip with diagonal strap
        const g = new THREE.Group();
        const bagMat = createMatteMaterial(col, 0.6, 0.08);
        const flapMat = createMatteMaterial(adjustHex(col, -0.12), 0.58, 0.08);
        const buckleMat = createGlossyMaterial('#fbbf24', 0.25, 0.75);

        // Diagonal strap across front & back
        const strap = new THREE.Mesh(
          createRoundedBox(0.065, m.torsoH * 1.15, m.torsoD + 0.11, 0.02),
          flapMat,
        );
        strap.position.set(0, m.torsoCenterY - 0.03, 0);
        strap.rotation.z = -0.58;
        g.add(strap);

        // Satchel pouch on left hip (viewer's left, character's right-side clearance)
        const pouchX = -m.torsoW / 2 - 0.095;
        const pouchY = m.hipY + 0.06;
        const pouch = new THREE.Mesh(createRoundedBox(0.14, 0.26, 0.28, 0.035), bagMat);
        pouch.position.set(pouchX, pouchY, 0.04);
        pouch.castShadow = true;
        g.add(pouch);

        const flap = new THREE.Mesh(createRoundedBox(0.155, 0.13, 0.29, 0.03), flapMat);
        flap.position.set(pouchX - 0.005, pouchY + 0.065, 0.04);
        flap.castShadow = true;
        g.add(flap);

        const clasp = new THREE.Mesh(createRoundedBox(0.03, 0.045, 0.055, 0.01), buckleMat);
        clasp.position.set(pouchX - 0.078, pouchY + 0.015, 0.04);
        g.add(clasp);

        torsoAccessories.add(g);
        break;
      }
    }
  }

  return { headAccessories, torsoAccessories };
}
