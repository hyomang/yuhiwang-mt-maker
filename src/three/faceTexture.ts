import * as THREE from 'three';
import type { CharacterConfig } from '../types/character';
import { adjustHex } from './materials';

export function createFaceTexture(config: CharacterConfig): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 1024);

  const cx = 512;
  const eyeY = 470;
  const eyeOffsetX = 165;
  const browY = 355;
  const mouthY = 675;

  // 1. Blush (drawn behind freckles & beard)
  if (config.blush !== 'none') {
    const blushY = 570;
    const drawSideBlush = (x: number, side: -1 | 1) => {
      ctx.save();
      ctx.translate(x, blushY);
      if (config.blush === 'soft') {
        const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 74);
        grad.addColorStop(0, 'rgba(255, 110, 145, 0.55)');
        grad.addColorStop(1, 'rgba(255, 110, 145, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 76, 46, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (config.blush === 'oval') {
        ctx.fillStyle = 'rgba(255, 120, 150, 0.48)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 58, 34, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (config.blush === 'vivid') {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 66, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 70, 110, 0.7)';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 22 - 8, 16);
          ctx.lineTo(i * 22 + 10 * side, -16);
          ctx.stroke();
        }
      }
      ctx.restore();
    };
    drawSideBlush(cx - 215, -1);
    drawSideBlush(cx + 215, 1);
  }

  // 2. Freckles
  if (config.freckles !== 'none') {
    const faceBase = config.syncFaceHandColor ? config.skinColor : config.faceColor;
    ctx.fillStyle = adjustHex(faceBase, -0.25);
    ctx.globalAlpha = 0.65;
    const spotsLight = [
      [-230, 550],
      [-195, 572],
      [-255, 578],
      [-170, 548],
      [230, 550],
      [195, 572],
      [255, 578],
      [170, 548],
    ];
    const spotsDense = [
      ...spotsLight,
      [-215, 598],
      [-275, 556],
      [-150, 576],
      [-70, 540],
      [0, 534],
      [70, 540],
      [215, 598],
      [275, 556],
      [150, 576],
    ];
    const spots = config.freckles === 'light' ? spotsLight : spotsDense;
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(cx + sx, sy, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 3. Cute subtle nose dot / shadow
  ctx.fillStyle = 'rgba(120, 72, 56, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, 555, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4. Beard / Mustache (under mouth or layered nicely)
  if (config.beard !== 'none') {
    const beardColor = adjustHex(config.hairColor, -0.05);
    ctx.save();
    if (config.beard === 'stubble') {
      ctx.fillStyle = beardColor;
      ctx.globalAlpha = 0.35;
      for (let x = -220; x <= 220; x += 24) {
        for (let y = 735; y <= 845; y += 22) {
          if (Math.abs(x) > 155 && y > 815) continue;
          ctx.beginPath();
          ctx.arc(cx + x + ((y % 44) === 0 ? 6 : -6), y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    } else if (config.beard === 'mustache') {
      ctx.fillStyle = beardColor;
      ctx.beginPath();
      ctx.moveTo(cx, 622);
      ctx.quadraticCurveTo(cx - 70, 595, cx - 115, 642);
      ctx.quadraticCurveTo(cx - 55, 658, cx, 636);
      ctx.quadraticCurveTo(cx + 55, 658, cx + 115, 642);
      ctx.quadraticCurveTo(cx + 70, 595, cx, 622);
      ctx.fill();
    } else if (config.beard === 'goatee') {
      ctx.fillStyle = beardColor;
      ctx.beginPath();
      ctx.moveTo(cx - 65, 738);
      ctx.quadraticCurveTo(cx, 720, cx + 65, 738);
      ctx.quadraticCurveTo(cx + 55, 845, cx, 862);
      ctx.quadraticCurveTo(cx - 55, 845, cx - 65, 738);
      ctx.fill();
    } else if (config.beard === 'full') {
      ctx.fillStyle = beardColor;
      ctx.beginPath();
      ctx.moveTo(cx - 255, 585);
      ctx.quadraticCurveTo(cx - 240, 860, cx, 880);
      ctx.quadraticCurveTo(cx + 240, 860, cx + 255, 585);
      ctx.lineTo(cx + 205, 595);
      ctx.quadraticCurveTo(cx + 150, 675, cx, 645);
      ctx.quadraticCurveTo(cx - 150, 675, cx - 205, 595);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Eyes
  const drawEye = (x: number, y: number, side: -1 | 1) => {
    ctx.save();
    ctx.translate(x, y);

    // Wink expression turns right eye (character's left, viewer's right) into cute wink arc
    if (config.expression === 'wink' && side === 1) {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-46, -24);
      ctx.lineTo(28, 0);
      ctx.lineTo(-46, 24);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (config.eyeShape === 'happy_arc') {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 14, 48, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const isSurprised = config.expression === 'surprised';
    const isAngry = config.expression === 'angry';
    const scaleY = isSurprised ? 1.15 : isAngry ? 0.82 : 1.0;
    const scaleX = isSurprised ? 1.12 : 1.0;

    ctx.scale(scaleX, scaleY);

    // Sclera
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    if (config.eyeShape === 'chic') {
      ctx.ellipse(0, 0, 56, 38, 0, 0, Math.PI * 2);
    } else if (config.eyeShape === 'cat') {
      ctx.ellipse(0, 0, 54, 48, side * -0.15, 0, Math.PI * 2);
    } else if (config.eyeShape === 'gentle') {
      ctx.ellipse(0, 4, 52, 46, side * 0.12, 0, Math.PI * 2);
    } else {
      ctx.ellipse(0, 0, 52, 54, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Iris
    ctx.fillStyle = config.eyeColor;
    const irisRadius = isSurprised ? 27 : 37;
    ctx.beginPath();
    ctx.arc(0, 2, irisRadius, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#0f0a19';
    ctx.beginPath();
    ctx.arc(0, 4, isSurprised ? 15 : 21, 0, Math.PI * 2);
    ctx.fill();

    // Specular highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-13, -15, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(14, 14, 5.5, 0, Math.PI * 2);
    ctx.fill();

    if (config.eyeShape === 'sparkle') {
      // Cute 4-point star sparkle
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(14, -18);
      ctx.lineTo(18, -10);
      ctx.lineTo(26, -6);
      ctx.lineTo(18, -2);
      ctx.lineTo(14, 6);
      ctx.lineTo(10, -2);
      ctx.lineTo(2, -6);
      ctx.lineTo(10, -10);
      ctx.closePath();
      ctx.fill();
    }

    // Upper eyelash / lid outline
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = config.eyeShape === 'chic' ? 14 : 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (config.eyeShape === 'chic') {
      ctx.moveTo(-58, -14);
      ctx.quadraticCurveTo(0, -40, 58, -14);
    } else if (config.eyeShape === 'cat') {
      ctx.arc(0, 0, 52, Math.PI * 1.05, Math.PI * 1.95);
    } else {
      ctx.arc(0, 0, 52, Math.PI * 1.08, Math.PI * 1.92);
    }
    ctx.stroke();

    // Angry upper lid clip line
    if (isAngry) {
      ctx.fillStyle = config.syncFaceHandColor ? config.skinColor : config.faceColor;
      ctx.beginPath();
      ctx.moveTo(-64, -64);
      ctx.lineTo(64, -64);
      ctx.lineTo(64, side === -1 ? -6 : -30);
      ctx.lineTo(-64, side === -1 ? -30 : -6);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(-58, side === -1 ? -28 : -4);
      ctx.lineTo(58, side === -1 ? -4 : -28);
      ctx.stroke();
    }

    ctx.restore();
  };

  drawEye(cx - eyeOffsetX, eyeY, -1);
  drawEye(cx + eyeOffsetX, eyeY, 1);

  // 6. Eyebrows
  const drawBrow = (x: number, y: number, side: -1 | 1) => {
    ctx.save();
    let yOffset = 0;
    let tilt = 0;

    if (config.expression === 'angry') {
      yOffset = 20;
      tilt = side * -0.35;
    } else if (config.expression === 'surprised') {
      yOffset = -28;
    } else if (config.expression === 'happy') {
      yOffset = -8;
    }

    ctx.translate(x, y + yOffset);
    ctx.rotate(tilt);

    ctx.strokeStyle = adjustHex(config.hairColor, -0.15);
    ctx.lineWidth = config.eyebrowShape === 'thick' ? 24 : 15;
    ctx.lineCap = 'round';

    ctx.beginPath();
    if (config.eyebrowShape === 'straight') {
      ctx.moveTo(-54, 0);
      ctx.lineTo(54, 0);
    } else if (config.eyebrowShape === 'raised') {
      ctx.moveTo(-52, side === -1 ? 10 : -14);
      ctx.quadraticCurveTo(0, -18, 52, side === -1 ? -14 : 10);
    } else if (config.eyebrowShape === 'droopy') {
      ctx.moveTo(-52, side === -1 ? 14 : -10);
      ctx.quadraticCurveTo(0, -4, 52, side === -1 ? -10 : 14);
    } else if (config.eyebrowShape === 'arched') {
      ctx.moveTo(-54, 12);
      ctx.quadraticCurveTo(0, -24, 54, 12);
    } else {
      ctx.moveTo(-52, 6);
      ctx.quadraticCurveTo(0, -12, 52, 6);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawBrow(cx - eyeOffsetX, browY, -1);
  drawBrow(cx + eyeOffsetX, browY, 1);

  // 7. Mouth
  ctx.save();
  ctx.translate(cx, mouthY);
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Determine effective mouth based on expression + mouthShape
  if (config.expression === 'surprised') {
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.ellipse(0, 10, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (config.expression === 'angry') {
    ctx.beginPath();
    ctx.moveTo(-56, 20);
    ctx.quadraticCurveTo(0, -18, 56, 20);
    ctx.stroke();
  } else if (config.expression === 'neutral' && config.mouthShape === 'smile') {
    ctx.beginPath();
    ctx.moveTo(-46, 6);
    ctx.lineTo(46, 6);
    ctx.stroke();
  } else {
    switch (config.mouthShape) {
      case 'smile':
        ctx.beginPath();
        ctx.moveTo(-56, -4);
        ctx.quadraticCurveTo(0, 42, 56, -4);
        ctx.stroke();
        break;
      case 'open_smile':
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.moveTo(-64, -10);
        ctx.lineTo(64, -10);
        ctx.quadraticCurveTo(56, 68, 0, 68);
        ctx.quadraticCurveTo(-56, 68, -64, -10);
        ctx.closePath();
        ctx.fill();
        // Tongue
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(0, 48, 34, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      case 'cat':
        ctx.beginPath();
        ctx.moveTo(-58, -4);
        ctx.quadraticCurveTo(-28, 30, 0, 2);
        ctx.quadraticCurveTo(28, 30, 58, -4);
        ctx.stroke();
        break;
      case 'small':
        ctx.beginPath();
        ctx.arc(0, -2, 22, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      case 'flat':
        ctx.beginPath();
        ctx.moveTo(-46, 8);
        ctx.lineTo(46, 8);
        ctx.stroke();
        break;
      case 'pout':
        ctx.beginPath();
        ctx.moveTo(-42, 16);
        ctx.quadraticCurveTo(0, -8, 42, 16);
        ctx.stroke();
        break;
    }
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
