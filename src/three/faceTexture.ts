import * as THREE from 'three';
import type { CharacterConfig, EyebrowShape, EyeShape, MouthShape } from '../types/character';
import { adjustHex } from './materials';

function normalizeEyeShape(shape: EyeShape): string {
  switch (shape) {
    case 'round':
      return 'big_sparkle';
    case 'happy_arc':
      return 'wink_eye';
    case 'sparkle':
      return 'star_sparkle';
    case 'chic':
      return 'chic_half';
    case 'cat':
      return 'sharp_cat';
    case 'gentle':
      return 'puppy';
    default:
      return shape;
  }
}

function normalizeBrowShape(shape: EyebrowShape): string {
  switch (shape) {
    case 'normal':
      return 'relaxed_curve';
    case 'straight':
    case 'thick':
      return 'thick_straight';
    case 'raised':
      return 'surprised_high';
    case 'droopy':
      return 'droopy_soft';
    case 'arched':
      return 'bold_arch';
    default:
      return shape;
  }
}

function normalizeMouthShape(shape: MouthShape): string {
  switch (shape) {
    case 'smile':
      return 'smirk';
    case 'open_smile':
      return 'wide_d';
    case 'cat':
      return 'cat_w';
    case 'small':
      return 'cheeky_o';
    case 'flat':
      return 'cool_flat';
    case 'pout':
      return 'pout_triangle';
    default:
      return shape;
  }
}

export function createFaceTexture(config: CharacterConfig): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 1024);

  const cx = 512;
  const eyeScale = config.eyeScale ?? 1.0;
  const eyeSpacing = config.eyeSpacing ?? 1.0;
  const eyeHeightShift = (config.eyeHeight ?? 0) * -420;
  const browScale = config.browScale ?? 1.0;
  const noseScale = config.noseScale ?? 1.0;
  const mouthScale = config.mouthScale ?? 1.0;
  const mouthHeightShift = (config.mouthHeight ?? 0) * -420;

  const eyeY = 470 + eyeHeightShift;
  const eyeOffsetX = 212 * eyeSpacing;
  const browY = 300 + eyeHeightShift - (eyeScale - 1) * 45;
  const noseY = 595 + eyeHeightShift * 0.4 + mouthHeightShift * 0.35;
  const mouthY = 735 + mouthHeightShift;

  const faceSkin = config.syncFaceHandColor ? config.skinColor : config.faceColor;
  const eyeType = normalizeEyeShape(config.eyeShape);
  const browType = normalizeBrowShape(config.eyebrowShape);
  const mouthType = normalizeMouthShape(config.mouthShape);
  const noseType = config.noseShape || 'shadow';

  // 1. Blush
  if (config.blush !== 'none') {
    const blushY = 605;
    const drawSideBlush = (x: number, side: -1 | 1) => {
      ctx.save();
      ctx.translate(x, blushY);
      if (config.blush === 'soft') {
        const grad = ctx.createRadialGradient(0, 0, 14, 0, 0, 96);
        grad.addColorStop(0, 'rgba(255, 105, 145, 0.58)');
        grad.addColorStop(1, 'rgba(255, 105, 145, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 98, 56, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (config.blush === 'oval') {
        ctx.fillStyle = 'rgba(255, 118, 155, 0.55)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 74, 42, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (config.blush === 'vivid') {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 82, 46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 70, 115, 0.8)';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 28 - 10, 20);
          ctx.lineTo(i * 28 + 12 * side, -20);
          ctx.stroke();
        }
      }
      ctx.restore();
    };
    drawSideBlush(cx - 285, -1);
    drawSideBlush(cx + 285, 1);
  }

  // 2. Freckles
  if (config.freckles !== 'none') {
    ctx.fillStyle = adjustHex(faceSkin, -0.26);
    ctx.globalAlpha = 0.72;
    const spotsLight = [
      [-285, 585],
      [-245, 610],
      [-315, 615],
      [-215, 582],
      [285, 585],
      [245, 610],
      [315, 615],
      [215, 582],
    ];
    const spotsDense = [
      ...spotsLight,
      [-270, 640],
      [-338, 588],
      [-190, 614],
      [-85, 575],
      [0, 568],
      [85, 575],
      [270, 640],
      [338, 588],
      [190, 614],
    ];
    const spots = config.freckles === 'light' ? spotsLight : spotsDense;
    for (const [sx, sy] of spots) {
      ctx.beginPath();
      ctx.arc(cx + sx, sy, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 3. Nose (4 styles)
  if (noseType !== 'none') {
    ctx.save();
    ctx.translate(cx, noseY);
    ctx.scale(noseScale, noseScale);
    if (noseType === 'shadow') {
      ctx.fillStyle = adjustHex(faceSkin, -0.18);
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (noseType === 'triangle') {
      ctx.fillStyle = adjustHex(faceSkin, -0.14);
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 11;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(28, 22);
      ctx.lineTo(0, 32);
      ctx.lineTo(-28, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (noseType === 'round') {
      ctx.fillStyle = adjustHex(faceSkin, -0.12);
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(-13, 6, 4.5, 0, Math.PI * 2);
      ctx.arc(13, 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Beard / Mustache
  if (config.beard !== 'none') {
    const beardColor = adjustHex(config.hairColor, -0.05);
    ctx.save();
    if (config.beard === 'stubble') {
      ctx.fillStyle = beardColor;
      ctx.globalAlpha = 0.38;
      for (let x = -270; x <= 270; x += 28) {
        for (let y = 805; y <= 920; y += 24) {
          if (Math.abs(x) > 190 && y > 885) continue;
          ctx.beginPath();
          ctx.arc(cx + x + ((y % 48) === 0 ? 7 : -7), y, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    } else if (config.beard === 'mustache') {
      ctx.fillStyle = beardColor;
      ctx.beginPath();
      ctx.moveTo(cx, 668);
      ctx.quadraticCurveTo(cx - 90, 635, cx - 145, 692);
      ctx.quadraticCurveTo(cx - 70, 710, cx, 684);
      ctx.quadraticCurveTo(cx + 70, 710, cx + 145, 692);
      ctx.quadraticCurveTo(cx + 90, 635, cx, 668);
      ctx.fill();
    } else if (config.beard === 'goatee') {
      ctx.fillStyle = beardColor;
      ctx.beginPath();
      ctx.moveTo(cx - 82, 815);
      ctx.quadraticCurveTo(cx, 795, cx + 82, 815);
      ctx.quadraticCurveTo(cx + 70, 935, cx, 955);
      ctx.quadraticCurveTo(cx - 70, 935, cx - 82, 815);
      ctx.fill();
    } else if (config.beard === 'full') {
      ctx.fillStyle = beardColor;
      ctx.beginPath();
      ctx.moveTo(cx - 320, 635);
      ctx.quadraticCurveTo(cx - 300, 945, cx, 970);
      ctx.quadraticCurveTo(cx + 300, 945, cx + 320, 635);
      ctx.lineTo(cx + 260, 645);
      ctx.quadraticCurveTo(cx + 190, 735, cx, 700);
      ctx.quadraticCurveTo(cx - 190, 735, cx - 260, 645);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Eyes (Bold 1.8x-2x scale, crisp black outlines, full eyeColor linkage)
  const drawIrisAndHighlights = (
    irisX: number,
    irisY: number,
    rx: number,
    ry: number,
    variant: 'normal' | 'star' | 'heart' = 'normal',
  ) => {
    const irisGrad = ctx.createLinearGradient(irisX, irisY - ry, irisX, irisY + ry);
    irisGrad.addColorStop(0, adjustHex(config.eyeColor, -0.14));
    irisGrad.addColorStop(0.65, config.eyeColor);
    irisGrad.addColorStop(1, adjustHex(config.eyeColor, 0.2));

    ctx.fillStyle = irisGrad;
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(irisX, irisY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (variant === 'star') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      const spikes = 4;
      const outer = rx * 0.72;
      const inner = rx * 0.28;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        const px = irisX + Math.cos(a) * r;
        const py = irisY + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(irisX - rx * 0.42, irisY - ry * 0.42, rx * 0.22, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (variant === 'heart') {
      ctx.fillStyle = '#f472b6';
      const hs = rx * 0.55;
      ctx.beginPath();
      ctx.moveTo(irisX, irisY + hs * 0.75);
      ctx.bezierCurveTo(irisX - hs * 1.4, irisY - hs * 0.2, irisX - hs * 0.6, irisY - hs * 1.0, irisX, irisY - hs * 0.35);
      ctx.bezierCurveTo(irisX + hs * 0.6, irisY - hs * 1.0, irisX + hs * 1.4, irisY - hs * 0.2, irisX, irisY + hs * 0.75);
      ctx.fill();
    } else {
      // Dark pupil
      ctx.fillStyle = '#0f0a19';
      ctx.beginPath();
      ctx.ellipse(irisX, irisY + 2, rx * 0.48, ry * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp dual white catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(irisX - rx * 0.36, irisY - ry * 0.34, rx * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(irisX + rx * 0.34, irisY + ry * 0.32, rx * 0.16, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawSingleEye = (x: number, y: number, side: -1 | 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(eyeScale, eyeScale);

    // Expression wink OR wink_eye draws cute "<" on viewer's right eye (ㅇ<)
    if ((config.expression === 'wink' || eyeType === 'wink_eye') && side === 1) {
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(60, -32);
      ctx.quadraticCurveTo(-18, -6, -58, 2);
      ctx.quadraticCurveTo(-14, 18, 58, 40);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const isSurprised = config.expression === 'surprised';
    const isAngry = config.expression === 'angry';
    const sy = isSurprised ? 1.12 : isAngry ? 0.92 : 1.0;
    const sx = isSurprised ? 1.08 : 1.0;
    ctx.scale(sx, sy);

    if (eyeType === 'playful_x') {
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-58, -58);
      ctx.lineTo(58, 58);
      ctx.moveTo(58, -58);
      ctx.lineTo(-58, 58);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (eyeType === 'dizzy') {
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 5.5; t += 0.15) {
        const r = t * 5.0;
        const px = Math.cos(t * side) * r;
        const py = Math.sin(t * side) * r;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (eyeType === 'chic_half' || eyeType === 'sleepy') {
      const topDrop = eyeType === 'sleepy' ? -10 : -24;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 14;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-88, topDrop);
      ctx.quadraticCurveTo(0, topDrop + 10, 88, topDrop);
      ctx.quadraticCurveTo(84, 64, 0, 68);
      ctx.quadraticCurveTo(-84, 64, -88, topDrop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.clip();
      drawIrisAndHighlights(side * -4, 16, 46, 48, 'normal');
      ctx.restore();

      // Thick upper lash lid
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-94, topDrop - 2);
      ctx.quadraticCurveTo(0, topDrop + 12, 94, topDrop - 2);
      ctx.stroke();

      if (eyeType === 'sleepy') {
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-54, 84);
        ctx.quadraticCurveTo(0, 96, 54, 84);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (eyeType === 'side_glance') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-88, -18);
      ctx.quadraticCurveTo(0, -34, 88, -14);
      ctx.quadraticCurveTo(82, 56, 0, 58);
      ctx.quadraticCurveTo(-82, 56, -88, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.clip();
      drawIrisAndHighlights(-32, 10, 42, 46, 'normal');
      ctx.restore();

      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-96, -20);
      ctx.quadraticCurveTo(0, -36, 96, -16);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (eyeType === 'sharp_cat' || eyeType === 'hero') {
      const outerLift = eyeType === 'hero' ? -66 : -54;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 14;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(side * -86, -12);
      ctx.quadraticCurveTo(0, -54, side * 90, outerLift);
      ctx.quadraticCurveTo(side * 86, 56, 0, 62);
      ctx.quadraticCurveTo(side * -82, 52, side * -86, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.clip();
      drawIrisAndHighlights(0, 6, 48, 52, 'normal');
      ctx.restore();

      // Bold angled wing lash
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * -88, -12);
      ctx.quadraticCurveTo(0, -56, side * 102, outerLift - 12);
      ctx.stroke();

      if (eyeType === 'hero') {
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(side * 76, outerLift + 26);
        ctx.lineTo(side * 106, outerLift + 16);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Default rounded big expressive eyes: big_sparkle, star_sparkle, heart_eye, puppy, wink_eye left
    const rx = 82;
    const ry = eyeType === 'puppy' ? 92 : 88;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.clip();
    const irisVariant =
      eyeType === 'star_sparkle' ? 'star' : eyeType === 'heart_eye' ? 'heart' : 'normal';
    drawIrisAndHighlights(0, 4, 56, 62, irisVariant);
    ctx.restore();

    // Bold upper eyelash arc + cute wing
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + 2, ry + 2, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Cute side lash flick
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(side * (rx - 4), -22);
    ctx.lineTo(side * (rx + 22), -38);
    ctx.stroke();

    if (eyeType === 'star_sparkle') {
      ctx.fillStyle = config.eyeColor;
      for (const [sx2, sy2] of [
        [side * 86, 56],
        [side * 108, 22],
      ]) {
        ctx.beginPath();
        ctx.moveTo(sx2, sy2 - 14);
        ctx.lineTo(sx2 + 5, sy2 - 5);
        ctx.lineTo(sx2 + 14, sy2);
        ctx.lineTo(sx2 + 5, sy2 + 5);
        ctx.lineTo(sx2, sy2 + 14);
        ctx.lineTo(sx2 - 5, sy2 + 5);
        ctx.lineTo(sx2 - 14, sy2);
        ctx.lineTo(sx2 - 5, sy2 - 5);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (isAngry) {
      ctx.fillStyle = faceSkin;
      ctx.beginPath();
      ctx.moveTo(-100, -105);
      ctx.lineTo(100, -105);
      ctx.lineTo(100, side === -1 ? -6 : -48);
      ctx.lineTo(-100, side === -1 ? -48 : -6);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(-90, side === -1 ? -46 : -6);
      ctx.lineTo(90, side === -1 ? -6 : -46);
      ctx.stroke();
    }

    ctx.restore();
  };

  drawSingleEye(cx - eyeOffsetX, eyeY, -1);
  drawSingleEye(cx + eyeOffsetX, eyeY, 1);

  // 6. Eyebrows (Bold 10 styles)
  const drawBrow = (x: number, y: number, side: -1 | 1) => {
    ctx.save();
    let yOffset = 0;
    let tilt = 0;
    if (config.expression === 'angry') {
      yOffset = 22;
      tilt = side * -0.32;
    } else if (config.expression === 'surprised') {
      yOffset = -30;
    } else if (config.expression === 'happy') {
      yOffset = -6;
    }

    ctx.translate(x, y + yOffset);
    ctx.rotate(tilt);
    ctx.scale(browScale, browScale);

    ctx.strokeStyle = '#111111';
    ctx.fillStyle = '#111111';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (browType) {
      case 'thick_straight':
        ctx.lineWidth = 34;
        ctx.beginPath();
        ctx.moveTo(-82, 4);
        ctx.lineTo(82, -2);
        ctx.stroke();
        break;
      case 'smirk_asym':
        ctx.lineWidth = 28;
        ctx.beginPath();
        if (side === -1) {
          ctx.moveTo(-80, 12);
          ctx.quadraticCurveTo(-15, -24, 78, 8);
        } else {
          ctx.moveTo(-78, 18);
          ctx.quadraticCurveTo(10, 6, 80, 2);
        }
        ctx.stroke();
        break;
      case 'frown_v':
        ctx.lineWidth = 30;
        ctx.beginPath();
        ctx.moveTo(side * -76, 18);
        ctx.lineTo(side * 78, -22);
        ctx.stroke();
        break;
      case 'bold_arch':
        ctx.lineWidth = 28;
        ctx.beginPath();
        ctx.moveTo(-78, 22);
        ctx.quadraticCurveTo(0, -34, 78, 22);
        ctx.stroke();
        break;
      case 'droopy_soft':
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.moveTo(side * -72, -10);
        ctx.quadraticCurveTo(0, 0, side * 74, 24);
        ctx.stroke();
        break;
      case 'surprised_high':
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.moveTo(-72, 2);
        ctx.quadraticCurveTo(0, -48, 72, 2);
        ctx.stroke();
        break;
      case 'sharp_angle':
        ctx.lineWidth = 26;
        ctx.beginPath();
        ctx.moveTo(side * -78, 14);
        ctx.lineTo(side * 12, -24);
        ctx.lineTo(side * 82, 6);
        ctx.stroke();
        break;
      case 'wavy_playful':
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(-76, 8);
        ctx.bezierCurveTo(-30, -24, 30, 26, 76, -8);
        ctx.stroke();
        break;
      case 'mini_dot':
        ctx.lineWidth = 28;
        ctx.beginPath();
        ctx.moveTo(-42, 4);
        ctx.lineTo(42, 4);
        ctx.stroke();
        break;
      case 'relaxed_curve':
      default:
        ctx.lineWidth = 26;
        ctx.beginPath();
        ctx.moveTo(-76, 12);
        ctx.quadraticCurveTo(0, -20, 76, 12);
        ctx.stroke();
        break;
    }

    ctx.restore();
  };

  drawBrow(cx - eyeOffsetX, browY, -1);
  drawBrow(cx + eyeOffsetX, browY, 1);

  // 7. Mouth (Bold 12 styles)
  ctx.save();
  ctx.translate(cx, mouthY);
  ctx.scale(mouthScale, mouthScale);
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (config.expression === 'surprised' && mouthType !== 'bubblegum' && mouthType !== 'lollipop') {
    ctx.fillStyle = '#4c0519';
    ctx.beginPath();
    ctx.ellipse(0, 12, 56, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, 48, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (config.expression === 'angry' && mouthType === 'smirk') {
    ctx.beginPath();
    ctx.moveTo(-105, 24);
    ctx.quadraticCurveTo(0, -32, 105, 24);
    ctx.stroke();
  } else {
    switch (mouthType) {
      case 'smirk':
        ctx.beginPath();
        ctx.moveTo(-105, 10);
        ctx.quadraticCurveTo(20, 40, 108, -28);
        ctx.stroke();
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(95, -40);
        ctx.lineTo(118, -16);
        ctx.stroke();
        break;

      case 'fang_grin':
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-125, -24);
        ctx.quadraticCurveTo(0, 6, 125, -24);
        ctx.quadraticCurveTo(106, 72, 0, 72);
        ctx.quadraticCurveTo(-106, 72, -125, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cute fang on right side
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(68, -14);
        ctx.lineTo(94, -18);
        ctx.lineTo(82, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'cat_w':
        ctx.beginPath();
        ctx.moveTo(-108, -10);
        ctx.quadraticCurveTo(-54, 48, 0, -4);
        ctx.quadraticCurveTo(54, 48, 108, -10);
        ctx.stroke();
        break;

      case 'tongue_out':
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.moveTo(-112, -22);
        ctx.quadraticCurveTo(0, -4, 112, -22);
        ctx.quadraticCurveTo(96, 56, 0, 56);
        ctx.quadraticCurveTo(-96, 56, -112, -22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Top teeth
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-90, -16);
        ctx.lineTo(90, -16);
        ctx.lineTo(80, 6);
        ctx.lineTo(-80, 6);
        ctx.closePath();
        ctx.fill();
        // Cute pink tongue
        ctx.fillStyle = '#ff6b9d';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(-42, 20);
        ctx.quadraticCurveTo(0, 96, 42, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'cool_flat':
        ctx.beginPath();
        ctx.moveTo(-96, 6);
        ctx.quadraticCurveTo(25, 10, 96, -8);
        ctx.stroke();
        break;

      case 'surprised_o':
        ctx.fillStyle = '#4c0519';
        ctx.beginPath();
        ctx.ellipse(0, 12, 52, 66, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, -26, 32, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(0, 48, 30, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'bubblegum':
        // Cute pursed lips + glossy pink bubble
        ctx.beginPath();
        ctx.moveTo(-54, 0);
        ctx.quadraticCurveTo(0, 26, 54, 0);
        ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(54, 16, 78, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.ellipse(26, -18, 22, 12, -0.5, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'lollipop':
        ctx.beginPath();
        ctx.moveTo(-102, -10);
        ctx.quadraticCurveTo(0, 56, 102, -10);
        ctx.stroke();
        // Stick
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(-36, 22);
        ctx.lineTo(-118, 88);
        ctx.stroke();
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 7;
        ctx.stroke();
        // Candy ball
        ctx.fillStyle = '#ec4899';
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.arc(-28, 16, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.arc(-40, 4, 10, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'pout_triangle':
        ctx.fillStyle = '#be123c';
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(36, 40);
        ctx.lineTo(-36, 40);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'wide_d':
        ctx.fillStyle = '#4c0519';
        ctx.beginPath();
        ctx.moveTo(-116, -24);
        ctx.quadraticCurveTo(0, -8, 116, -24);
        ctx.quadraticCurveTo(104, 78, 0, 78);
        ctx.quadraticCurveTo(-104, 78, -116, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-98, -18);
        ctx.quadraticCurveTo(0, -6, 98, -18);
        ctx.lineTo(90, 12);
        ctx.lineTo(-90, 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(0, 50, 56, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'wavy_nervous':
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.moveTo(-104, 12);
        ctx.quadraticCurveTo(-54, -22, 0, 2);
        ctx.quadraticCurveTo(54, -22, 104, 12);
        ctx.quadraticCurveTo(72, 56, 0, 48);
        ctx.quadraticCurveTo(-72, 56, -104, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'cheeky_o':
      default:
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.moveTo(-36, -6);
        ctx.quadraticCurveTo(0, 62, 36, -6);
        ctx.quadraticCurveTo(0, 8, -36, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
    }
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}
