import type { PoseId, PropId } from '../types/character';

export interface JointEuler {
  x: number;
  y: number;
  z: number;
}

export interface CharacterPoseSpec {
  torsoTilt: JointEuler;
  headTilt: JointEuler;
  leftShoulder: JointEuler;
  leftElbow: JointEuler;
  rightShoulder: JointEuler;
  rightElbow: JointEuler;
  leftHip: JointEuler;
  rightHip: JointEuler;
  showPeaceFingers: boolean;
}

const ZERO: JointEuler = { x: 0, y: 0, z: 0 };

export function getPoseSpec(pose: PoseId, prop: PropId): CharacterPoseSpec {
  const hasProp = prop !== 'none';

  switch (pose) {
    case 'peace':
      return {
        torsoTilt: { x: 0, y: -0.06, z: 0.03 },
        headTilt: { x: -0.04, y: 0.08, z: -0.06 },
        leftShoulder: { x: -0.95, y: 0.15, z: 0.55 },
        leftElbow: { x: -0.95, y: 0.1, z: -0.22 },
        rightShoulder: hasProp ? { x: -0.65, y: 0, z: -0.18 } : { x: 0.06, y: 0, z: -0.12 },
        rightElbow: hasProp ? { x: -0.45, y: 0, z: 0 } : { x: -0.15, y: 0, z: 0 },
        leftHip: { x: 0, y: 0, z: 0.03 },
        rightHip: { x: 0, y: 0, z: -0.03 },
        showPeaceFingers: true,
      };

    case 'wave':
      return {
        torsoTilt: { x: 0, y: 0.05, z: -0.04 },
        headTilt: { x: -0.03, y: -0.06, z: 0.08 },
        leftShoulder: { x: -0.25, y: 0, z: 2.35 },
        leftElbow: { x: -0.25, y: 0, z: -0.35 },
        rightShoulder: hasProp ? { x: -0.65, y: 0, z: -0.16 } : { x: 0.08, y: 0, z: -0.14 },
        rightElbow: hasProp ? { x: -0.45, y: 0, z: 0 } : { x: -0.15, y: 0, z: 0 },
        leftHip: { x: 0, y: 0, z: 0.03 },
        rightHip: { x: 0, y: 0, z: -0.03 },
        showPeaceFingers: false,
      };

    case 'arms_crossed':
      return {
        torsoTilt: { x: -0.02, y: 0.04, z: 0 },
        headTilt: { x: 0.02, y: -0.04, z: 0 },
        leftShoulder: { x: -0.82, y: 0, z: 0.24 },
        leftElbow: { x: -0.42, y: 0, z: -1.18 },
        rightShoulder: hasProp
          ? { x: -0.78, y: 0, z: -0.28 }
          : { x: -0.92, y: 0, z: -0.24 },
        rightElbow: hasProp
          ? { x: -0.62, y: 0, z: 0.22 }
          : { x: -0.22, y: 0, z: 1.18 },
        leftHip: { x: 0, y: 0, z: 0.025 },
        rightHip: { x: 0, y: 0, z: -0.025 },
        showPeaceFingers: false,
      };

    case 'cheer':
      return {
        torsoTilt: { x: -0.03, y: 0, z: 0 },
        headTilt: { x: -0.06, y: 0, z: 0 },
        leftShoulder: { x: -0.2, y: 0, z: 2.55 },
        leftElbow: { x: -0.15, y: 0, z: -0.22 },
        rightShoulder: { x: -0.2, y: 0, z: -2.55 },
        rightElbow: { x: -0.15, y: 0, z: 0.22 },
        leftHip: { x: 0, y: 0, z: 0.06 },
        rightHip: { x: 0, y: 0, z: -0.06 },
        showPeaceFingers: false,
      };

    case 'hold_prop':
      return {
        torsoTilt: { x: 0, y: -0.08, z: 0 },
        headTilt: { x: -0.02, y: 0.08, z: 0 },
        leftShoulder: { x: 0.08, y: 0, z: 0.14 },
        leftElbow: { x: -0.18, y: 0, z: 0 },
        rightShoulder: { x: -0.95, y: 0, z: -0.24 },
        rightElbow: { x: -0.58, y: 0, z: 0.08 },
        leftHip: { x: 0, y: 0, z: 0.02 },
        rightHip: { x: 0, y: 0, z: -0.02 },
        showPeaceFingers: false,
      };

    case 'hands_on_hips':
      return {
        torsoTilt: { x: -0.02, y: 0, z: 0 },
        headTilt: { x: 0, y: 0, z: 0 },
        leftShoulder: { x: -0.15, y: 0, z: 0.65 },
        leftElbow: { x: -0.22, y: 0, z: -1.12 },
        rightShoulder: hasProp
          ? { x: -0.75, y: 0, z: -0.22 }
          : { x: -0.15, y: 0, z: -0.65 },
        rightElbow: hasProp
          ? { x: -0.55, y: 0, z: 0.1 }
          : { x: -0.22, y: 0, z: 1.12 },
        leftHip: { x: 0, y: 0, z: 0.04 },
        rightHip: { x: 0, y: 0, z: -0.04 },
        showPeaceFingers: false,
      };

    case 'idle':
    default:
      return {
        torsoTilt: ZERO,
        headTilt: ZERO,
        leftShoulder: { x: 0.04, y: 0, z: 0.11 },
        leftElbow: { x: -0.14, y: 0, z: 0 },
        rightShoulder: hasProp ? { x: -0.72, y: 0, z: -0.16 } : { x: 0.04, y: 0, z: -0.11 },
        rightElbow: hasProp ? { x: -0.52, y: 0, z: 0.06 } : { x: -0.14, y: 0, z: 0 },
        leftHip: { x: 0, y: 0, z: 0.015 },
        rightHip: { x: 0, y: 0, z: -0.015 },
        showPeaceFingers: false,
      };
  }
}
