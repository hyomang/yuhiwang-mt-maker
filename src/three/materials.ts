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

export function createClubEmblemTexture(
  bgColor: string,
  accentColor: string,
  aspectRatio = 1,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 1024, 1024);

  // Varsity chest stripe
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.18;
  ctx.fillRect(0, 340, 1024, 320);
  ctx.globalAlpha = 1;

  // Compensate for plane aspect ratio so badge & 👾 mascot never stretch when bodyWidthScale/heightScale change
  ctx.save();
  ctx.translate(512, 470);
  const scaleX = aspectRatio > 1 ? 1 / aspectRatio : 1;
  const scaleY = aspectRatio < 1 ? aspectRatio : 1;
  ctx.scale(scaleX, scaleY);

  // Outer badge ring
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(0, 0, 224, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2e1065';
  ctx.beginPath();
  ctx.arc(0, 0, 192, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 11x8 pixel-art 👾 Space Invader mascot
  const invaderRows = [
    '..1.....1..',
    '...1...1...',
    '..1111111..',
    '.11.111.11.',
    '11111111111',
    '1.1111111.1',
    '1.1.....1.1',
    '...11.11...',
  ];
  const cell = 22;
  const gridW = 11 * cell;
  const gridH = 8 * cell;
  const startX = -gridW / 2;
  const startY = -gridH / 2 - 14;

  // Main alien body in bright lavender-violet
  ctx.fillStyle = '#c084fc';
  for (let r = 0; r < invaderRows.length; r++) {
    for (let c = 0; c < invaderRows[r].length; c++) {
      if (invaderRows[r][c] === '1') {
        ctx.fillRect(startX + c * cell, startY + r * cell, cell + 0.5, cell + 0.5);
      }
    }
  }

  // Cute glowing cyan-white eyes inside row 3
  ctx.fillStyle = '#fde047';
  ctx.fillRect(startX + 3 * cell, startY + 3 * cell, cell + 0.5, cell + 0.5);
  ctx.fillRect(startX + 7 * cell, startY + 3 * cell, cell + 0.5, cell + 0.5);

  // Club text
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 74px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('유희왕 MT', 0, 295);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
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
  ctx.fillText('YUHI-KING', 256, 330);
  ctx.fillStyle = '#e9d5ff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('BOARD GAME MT', 256, 392);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createKnitTexture(baseColor: string, repeatX = 3, repeatY = 3): THREE.CanvasTexture {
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
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
