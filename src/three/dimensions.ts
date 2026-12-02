import type { BodyType } from '../types/character';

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

export function getBodyMetrics(bodyType: BodyType): BodyMetrics {
  const presets: Record<
    BodyType,
    { torsoW: number; torsoH: number; torsoD: number; legH: number; armW: number; headScale: number }
  > = {
    standard: { torsoW: 0.74, torsoH: 0.76, torsoD: 0.44, legH: 0.66, armW: 0.25, headScale: 1.0 },
    slim: { torsoW: 0.62, torsoH: 0.78, torsoD: 0.37, legH: 0.7, armW: 0.21, headScale: 0.97 },
    chubby: { torsoW: 0.88, torsoH: 0.74, torsoD: 0.52, legH: 0.62, armW: 0.28, headScale: 1.04 },
    tall: { torsoW: 0.72, torsoH: 0.84, torsoD: 0.42, legH: 0.76, armW: 0.24, headScale: 0.98 },
  };

  const p = presets[bodyType];
  const legW = p.torsoW * 0.42;
  const legD = p.torsoD * 0.8;
  const legX = p.torsoW * 0.25;

  const hipY = p.legH;
  const torsoCenterY = hipY + p.torsoH / 2 - 0.02;
  const torsoTopY = hipY + p.torsoH - 0.02;

  const headW = 0.72 * p.headScale;
  const headH = 0.66 * p.headScale;
  const headD = 0.64 * p.headScale;
  const neckGap = 0.05;
  const headCenterY = torsoTopY + neckGap + headH / 2;
  const headTopY = headCenterY + headH / 2;

  const armScale = p.torsoH / 0.76;
  const upperArmLen = 0.33 * armScale;
  const forearmLen = 0.32 * armScale;
  const armD = p.armW * 0.96;

  // Offset shoulder outward enough so jacket/hoodie shells never intersect torso
  const shoulderX = p.torsoW / 2 + p.armW / 2 + 0.05;
  const shoulderY = torsoTopY - 0.11;

  const handW = p.armW * 0.88;
  const handH = 0.16;
  const handD = armD * 0.88;

  return {
    torsoW: p.torsoW,
    torsoH: p.torsoH,
    torsoD: p.torsoD,
    legH: p.legH,
    legW,
    legD,
    legX,
    armW: p.armW,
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
