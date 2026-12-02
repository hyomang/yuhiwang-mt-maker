import * as THREE from 'three';
import type { CharacterConfig } from '../types/character';
import { buildCharacterGroup, disposeObject3D } from './buildCharacter';

export const EXPORT_PNG_SIZE = 2048;

export interface ExportPngResult {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  transparentVerified: boolean;
}

function addCanonicalLights(scene: THREE.Scene): void {
  const hemi = new THREE.HemisphereLight('#ffffff', '#ddd6fe', 1.15);
  hemi.position.set(0, 5, 0);
  scene.add(hemi);

  const key = new THREE.DirectionalLight('#fffdf9', 1.55);
  key.position.set(3.2, 5.2, 4.8);
  scene.add(key);

  const fill = new THREE.DirectionalLight('#e9d5ff', 0.72);
  fill.position.set(-4.0, 2.5, 3.0);
  scene.add(fill);

  const rim = new THREE.DirectionalLight('#c4b5fd', 0.68);
  rim.position.set(0.5, 3.5, -4.5);
  scene.add(rim);

  const ambient = new THREE.AmbientLight('#ffffff', 0.35);
  scene.add(ambient);
}

export async function exportCharacterPng(config: CharacterConfig): Promise<ExportPngResult> {
  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_PNG_SIZE;
  canvas.height = EXPORT_PNG_SIZE;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(EXPORT_PNG_SIZE, EXPORT_PNG_SIZE, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.background = null;
  addCanonicalLights(scene);

  const character = buildCharacterGroup(config);
  scene.add(character);
  character.updateMatrixWorld(true);

  // Canonical 3/4 view angle & unified baseline framing
  const target = new THREE.Vector3(0, 1.24, 0);
  const camDir = new THREE.Vector3(2.4, 0.85, 5.8).normalize();
  const camDist = 8.0;

  let halfExtent = 1.62;
  const camera = new THREE.OrthographicCamera(
    -halfExtent,
    halfExtent,
    halfExtent,
    -halfExtent,
    0.1,
    30,
  );
  camera.position.copy(target).addScaledVector(camDir, camDist);
  camera.lookAt(target);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();

  // Safety check: ensure all 8 bounding-box corners fit inside [-0.90, +0.90] NDC
  const box = new THREE.Box3().setFromObject(character);
  const corners = [
    new THREE.Vector3(box.min.x, box.min.y, box.min.z),
    new THREE.Vector3(box.min.x, box.min.y, box.max.z),
    new THREE.Vector3(box.min.x, box.max.y, box.min.z),
    new THREE.Vector3(box.min.x, box.max.y, box.max.z),
    new THREE.Vector3(box.max.x, box.min.y, box.min.z),
    new THREE.Vector3(box.max.x, box.min.y, box.max.z),
    new THREE.Vector3(box.max.x, box.max.y, box.min.z),
    new THREE.Vector3(box.max.x, box.max.y, box.max.z),
  ];

  let maxAbsNdc = 0;
  for (const c of corners) {
    const projected = c.clone().project(camera);
    maxAbsNdc = Math.max(maxAbsNdc, Math.abs(projected.x), Math.abs(projected.y));
  }

  if (maxAbsNdc > 0.9) {
    halfExtent *= maxAbsNdc / 0.88;
    camera.left = -halfExtent;
    camera.right = halfExtent;
    camera.top = halfExtent;
    camera.bottom = -halfExtent;
    camera.updateProjectionMatrix();
  }

  renderer.clear(true, true, true);
  renderer.render(scene, camera);

  // Verify corner alpha channel is genuinely 0 (transparent)
  const gl = renderer.getContext();
  const px = new Uint8Array(4);
  const sampleCoords: [number, number][] = [
    [0, 0],
    [EXPORT_PNG_SIZE - 1, 0],
    [0, EXPORT_PNG_SIZE - 1],
    [EXPORT_PNG_SIZE - 1, EXPORT_PNG_SIZE - 1],
  ];
  let transparentVerified = true;
  for (const [sx, sy] of sampleCoords) {
    gl.readPixels(sx, sy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (px[3] !== 0) {
      transparentVerified = false;
      break;
    }
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('PNG 이미지 생성에 실패했습니다.'));
      },
      'image/png',
      1.0,
    );
  });

  const dataUrl = canvas.toDataURL('image/png');

  disposeObject3D(character);
  renderer.dispose();

  return {
    blob,
    dataUrl,
    width: EXPORT_PNG_SIZE,
    height: EXPORT_PNG_SIZE,
    transparentVerified,
  };
}
