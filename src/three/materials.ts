import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function createRoundedBox(
  width: number,
  height: number,
  depth: number,
  radius = 0.04,
  segments = 4,
): RoundedBoxGeometry {
  const safeRadius = Math.min(radius, width * 0.45, height * 0.45, depth * 0.45);
  return new RoundedBoxGeometry(width, height, depth, segments, safeRadius);
}

export function createMatteMaterial(color: string, roughness = 0.68, metalness = 0.04): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness,
    metalness,
  });
}

export function createGlossyMaterial(color: string, roughness = 0.25, metalness = 0.25): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness,
    metalness,
  });
}

export function adjustHex(hex: string, amount: number): string {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l + amount, 0.04, 0.97));
  return `#${c.getHexString()}`;
}

export function createClubEmblemTexture(bgColor: string, accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 512);

  // Varsity chest stripe
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.18;
  ctx.fillRect(0, 170, 512, 160);
  ctx.globalAlpha = 1;

  // Center shield badge
  ctx.save();
  ctx.translate(256, 230);
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2e1065';
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fill();

  // Dice icon inside badge
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-38, -42, 76, 76, 14);
  ctx.fill();

  ctx.fillStyle = '#7c3aed';
  const pips = [
    [-18, -22],
    [18, -22],
    [0, -4],
    [-18, 14],
    [18, 14],
  ];
  for (const [px, py] of pips) {
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Club text
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('유희왕 MT', 0, 145);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createPlayingCardTexture(suit: '♠' | '♥' | '♦' | '♣', rank: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 360);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 236, 340);

  ctx.fillStyle = color;
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(rank, 28, 66);
  ctx.font = '44px sans-serif';
  ctx.fillText(suit, 26, 114);

  ctx.font = '110px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(suit, 128, 190);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createBoardgameBoxTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#5b21b6');
  grad.addColorStop(1, '#9333ea');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Decorative border
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 464, 464);

  // Cute dice & meeple artwork
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(140, 120, 110, 110, 18);
  ctx.fill();
  ctx.fillStyle = '#6d28d9';
  ctx.beginPath();
  ctx.arc(195, 175, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(330, 185, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b21b6';
  ctx.font = '900 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 330, 202);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 58px sans-serif';
  ctx.fillText('YU-HI-WANG', 256, 330);
  ctx.fillStyle = '#e9d5ff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('BOARD GAME MT', 256, 392);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createKnitTexture(baseColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  const light = adjustHex(baseColor, 0.08);
  const dark = adjustHex(baseColor, -0.08);
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 16) {
      ctx.strokeStyle = light;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 2);
      ctx.lineTo(x + 8, y + 12);
      ctx.stroke();

      ctx.strokeStyle = dark;
      ctx.beginPath();
      ctx.moveTo(x + 13, y + 2);
      ctx.lineTo(x + 8, y + 12);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.needsUpdate = true;
  return texture;
}
