import * as THREE from 'three';
import type { PropId } from '../../types/character';
import {
  createBoardgameBoxTexture,
  createGlossyMaterial,
  createMatteMaterial,
  createPlayingCardTexture,
  createRoundedBox,
} from '../materials';

export function buildPropGroup(propId: PropId): THREE.Group {
  const group = new THREE.Group();
  group.name = `prop_${propId}`;

  if (propId === 'none') {
    return group;
  }

  switch (propId) {
    case 'dice': {
      const whiteMat = createGlossyMaterial('#ffffff', 0.28, 0.05);
      const pipMat = createMatteMaterial('#6d28d9', 0.5);
      const size = 0.24;
      const cube = new THREE.Mesh(createRoundedBox(size, size, size, 0.04), whiteMat);
      cube.castShadow = true;
      group.add(cube);

      const pipGeo = new THREE.SphereGeometry(0.022, 10, 8);
      const half = size / 2 + 0.002;
      const addPip = (x: number, y: number, z: number) => {
        const pip = new THREE.Mesh(pipGeo, pipMat);
        pip.position.set(x, y, z);
        group.add(pip);
      };

      // Front face (5 pips)
      addPip(-0.055, 0.055, half);
      addPip(0.055, 0.055, half);
      addPip(0, 0, half);
      addPip(-0.055, -0.055, half);
      addPip(0.055, -0.055, half);
      // Top face (1 pip)
      addPip(0, half, 0);
      // Right face (3 pips)
      addPip(half, 0.055, -0.055);
      addPip(half, 0, 0);
      addPip(half, -0.055, 0.055);
      // Left face (4 pips)
      addPip(-half, 0.055, 0.055);
      addPip(-half, 0.055, -0.055);
      addPip(-half, -0.055, 0.055);
      addPip(-half, -0.055, -0.055);

      group.position.set(0, 0.02, 0.09);
      group.rotation.set(0.3, 0.5, 0.2);
      break;
    }

    case 'cards': {
      // Fan of 3 crisp playing cards
      const specs: Array<{ suit: '♠' | '♥' | '♦'; rank: string; color: string; rz: number; x: number; z: number }> = [
        { suit: '♠', rank: 'A', color: '#18181b', rz: 0.28, x: -0.055, z: 0.0 },
        { suit: '♥', rank: 'K', color: '#e11d48', rz: 0.0, x: 0.0, z: 0.012 },
        { suit: '♦', rank: 'Q', color: '#7c3aed', rz: -0.28, x: 0.055, z: 0.024 },
      ];
      for (const s of specs) {
        const tex = createPlayingCardTexture(s.suit, s.rank, s.color);
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.26, 0.008),
          [
            createMatteMaterial('#e2e8f0'),
            createMatteMaterial('#e2e8f0'),
            createMatteMaterial('#e2e8f0'),
            createMatteMaterial('#e2e8f0'),
            new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }),
            createMatteMaterial('#6d28d9'),
          ],
        );
        card.position.set(s.x, 0.08, s.z);
        card.rotation.z = s.rz;
        card.castShadow = true;
        group.add(card);
      }
      group.position.set(0, 0.03, 0.08);
      break;
    }

    case 'boardgame_box': {
      const boxTex = createBoardgameBoxTexture();
      const sideMat = createMatteMaterial('#4c1d95', 0.55);
      const frontMat = new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.45 });
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.32, 0.1),
        [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat],
      );
      box.castShadow = true;
      group.add(box);
      group.position.set(0.02, 0.04, 0.11);
      group.rotation.set(-0.15, -0.25, 0.1);
      break;
    }

    case 'chess_piece': {
      // Stylized King chess piece
      const mat = createGlossyMaterial('#f5f3ff', 0.25, 0.15);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.055, 16), mat);
      base.position.set(0, -0.05, 0);
      base.castShadow = true;
      group.add(base);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.18, 16), mat);
      stem.position.set(0, 0.06, 0);
      stem.castShadow = true;
      group.add(stem);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.035, 16), mat);
      collar.position.set(0, 0.16, 0);
      group.add(collar);

      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.07, 16), mat);
      crown.position.set(0, 0.205, 0);
      group.add(crown);

      const crossV = new THREE.Mesh(createRoundedBox(0.026, 0.085, 0.026, 0.008), mat);
      crossV.position.set(0, 0.275, 0);
      group.add(crossV);

      const crossH = new THREE.Mesh(createRoundedBox(0.07, 0.026, 0.026, 0.008), mat);
      crossH.position.set(0, 0.28, 0);
      group.add(crossH);

      group.position.set(0, 0.03, 0.09);
      break;
    }

    case 'controller': {
      const bodyMat = createGlossyMaterial('#1e1b4b', 0.35, 0.15);
      const accentMat = createGlossyMaterial('#a855f7', 0.3, 0.2);

      const center = new THREE.Mesh(createRoundedBox(0.28, 0.13, 0.06, 0.03), bodyMat);
      center.castShadow = true;
      group.add(center);

      for (const side of [-1, 1] as const) {
        const grip = new THREE.Mesh(createRoundedBox(0.085, 0.15, 0.065, 0.035), bodyMat);
        grip.position.set(side * 0.125, -0.06, 0.005);
        grip.rotation.z = side * 0.25;
        grip.castShadow = true;
        group.add(grip);
      }

      // D-pad & sticks
      const dpad = new THREE.Mesh(createRoundedBox(0.055, 0.055, 0.025, 0.008), accentMat);
      dpad.position.set(-0.085, 0.015, 0.03);
      group.add(dpad);

      // Colored ABXY buttons
      const btnColors = ['#22c55e', '#ef4444', '#3b82f6', '#eab308'];
      const btnOffsets = [
        [0.085, -0.012],
        [0.112, 0.015],
        [0.058, 0.015],
        [0.085, 0.042],
      ];
      btnOffsets.forEach(([bx, by], idx) => {
        const btn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10),
          createGlossyMaterial(btnColors[idx], 0.3, 0.1),
        );
        btn.rotation.x = Math.PI / 2;
        btn.position.set(bx, by, 0.032);
        group.add(btn);
      });

      group.position.set(0, 0.03, 0.1);
      group.rotation.set(-0.4, 0, 0);
      break;
    }

    case 'drink': {
      // Iced soda cup / sparkling drink with straw
      const cupMat = new THREE.MeshStandardMaterial({
        color: '#c084fc',
        roughness: 0.2,
        metalness: 0.05,
        transparent: true,
        opacity: 0.88,
      });
      const lidMat = createMatteMaterial('#f8fafc', 0.4);
      const strawMat = createMatteMaterial('#f43f5e', 0.45);

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.072, 0.24, 18), cupMat);
      cup.position.set(0, 0.05, 0);
      cup.castShadow = true;
      group.add(cup);

      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), lidMat);
      lid.position.set(0, 0.165, 0);
      group.add(lid);

      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), strawMat);
      straw.position.set(0.025, 0.24, 0);
      straw.rotation.z = -0.18;
      group.add(straw);

      group.position.set(0, 0, 0.08);
      break;
    }

    case 'coffee': {
      // Takeaway hot coffee cup with kraft sleeve & lid
      const cupMat = createMatteMaterial('#f8fafc', 0.65);
      const sleeveMat = createMatteMaterial('#b45309', 0.82);
      const lidMat = createMatteMaterial('#27272a', 0.5);

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.068, 0.22, 18), cupMat);
      cup.position.set(0, 0.04, 0);
      cup.castShadow = true;
      group.add(cup);

      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.1, 18), sleeveMat);
      sleeve.position.set(0, 0.035, 0);
      group.add(sleeve);

      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.032, 18), lidMat);
      lid.position.set(0, 0.16, 0);
      group.add(lid);

      group.position.set(0, 0.01, 0.08);
      break;
    }

    case 'book': {
      // Boardgame rulebook / hardcover book
      const coverMat = createMatteMaterial('#7c3aed', 0.58);
      const pagesMat = createMatteMaterial('#fef3c7', 0.85);
      const goldMat = createGlossyMaterial('#fbbf24', 0.25, 0.7);

      const pages = new THREE.Mesh(createRoundedBox(0.22, 0.28, 0.052, 0.01), pagesMat);
      group.add(pages);

      const frontCover = new THREE.Mesh(createRoundedBox(0.235, 0.295, 0.016, 0.01), coverMat);
      frontCover.position.set(0, 0, 0.03);
      frontCover.castShadow = true;
      group.add(frontCover);

      const backCover = new THREE.Mesh(createRoundedBox(0.235, 0.295, 0.016, 0.01), coverMat);
      backCover.position.set(0, 0, -0.03);
      group.add(backCover);

      const spine = new THREE.Mesh(createRoundedBox(0.025, 0.295, 0.075, 0.01), coverMat);
      spine.position.set(-0.11, 0, 0);
      group.add(spine);

      const badge = new THREE.Mesh(createRoundedBox(0.11, 0.11, 0.01, 0.02), goldMat);
      badge.position.set(0.01, 0.03, 0.038);
      group.add(badge);

      group.position.set(0.02, 0.04, 0.09);
      group.rotation.set(-0.18, -0.35, 0.12);
      break;
    }
  }

  return group;
}
