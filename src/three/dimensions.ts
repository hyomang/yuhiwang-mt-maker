import type { BodyType, CharacterConfig } from '../types/character';

export interface BodyMetrics {
  torsoW: number;
  torsoH: number;
  torsoD: number;
  legH: number;
  legW: number;
  legD: number;
  legX: number;
  armW: number;
  armD: number;
  upperArmLen: number;
  forearmLen: number;
  shoulderX: number;
  shoulderY: number;
  hipY: number;
  torsoCenterY: number;
  torsoTopY: number;
  headW: number;
  headH: number;
  headD: number;
  headCenterY: number;
  headTopY: number;
  handW: number;
  handH: number;
  handD: number;
}

export function getBodyMetrics(
  bodyType: BodyType,
  overrides?: Pick<CharacterConfig, 'headScale' | 'bodyWidthScale' | 'heightScale'>,
): BodyMetrics {
  const presets: Record<
    BodyType,
    { torsoW: number; torsoH: number; torsoD: number; legH: number; armW: number; headScale: number }
  > = {
    standard: { torsoW: 0.74, torsoH: 0.76, torsoD: 0.44, legH: 0.66, armW: 0.24, headScale: 1.0 },
    slim: { torsoW: 0.62, torsoH: 0.78, torsoD: 0.37, legH: 0.7, armW: 0.21, headScale: 0.97 },
    chubby: { torsoW: 0.88, torsoH: 0.74, torsoD: 0.52, legH: 0.62, armW: 0.27, headScale: 1.04 },
    tall: { torsoW: 0.72, torsoH: 0.84, torsoD: 0.42, legH: 0.76, armW: 0.23, headScale: 0.98 },
  };

  const p = presets[bodyType];
  const widthMul = overrides?.bodyWidthScale ?? 1.0;
  const heightMul = overrides?.heightScale ?? 1.0;
  const headMul = overrides?.headScale ?? 1.0;

  const torsoW = p.torsoW * widthMul;
  const torsoD = p.torsoD * (0.5 + 0.5 * widthMul);
  const torsoH = p.torsoH * heightMul;
  const legH = p.legH * heightMul;
  const armW = p.armW * (0.65 + 0.35 * widthMul);

  const legW = torsoW * 0.42;
  const legD = torsoD * 0.8;
  const legX = torsoW * 0.25;

  const hipY = legH;
  const torsoCenterY = hipY + torsoH / 2 - 0.02;
  const torsoTopY = hipY + torsoH - 0.02;

  const headW = 0.72 * p.headScale * headMul;
  const headH = 0.66 * p.headScale * headMul;
  const headD = 0.64 * p.headScale * headMul;
  const neckGap = 0.045;
  const headCenterY = torsoTopY + neckGap + headH / 2;
  const headTopY = headCenterY + headH / 2;

  const armScale = torsoH / 0.76;
  const upperArmLen = 0.32 * armScale;
  const forearmLen = 0.31 * armScale;
  const armD = armW * 0.96;

  // Snug shoulder attachment so arms seamlessly meet torso
  const shoulderX = torsoW / 2 + armW / 2 + 0.025;
  const shoulderY = torsoTopY - 0.11;

  const handW = armW * 0.88;
  const handH = 0.155;
  const handD = armD * 0.88;

  return {
    torsoW,
    torsoH,
    torsoD,
    legH,
    legW,
    legD,
    legX,
    armW,
    armD,
    upperArmLen,
    forearmLen,
    shoulderX,
    shoulderY,
    hipY,
    torsoCenterY,
    torsoTopY,
    headW,
    headH,
    headD,
    headCenterY,
    headTopY,
    handW,
    handH,
    handD,
  };
}
