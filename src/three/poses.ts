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
      // Left arm bent cleanly upward so the V-fingers face broadside toward the viewer
      return {
        torsoTilt: { x: 0, y: -0.05, z: 0.02 },
        headTilt: { x: -0.03, y: 0.07, z: -0.05 },
        leftShoulder: { x: -0.35, y: 0, z: 0.48 },
        leftElbow: { x: -2.25, y: 0, z: -0.18 },
        rightShoulder: hasProp ? { x: -0.68, y: 0, z: -0.14 } : { x: 0.04, y: 0, z: -0.08 },
        rightElbow: hasProp ? { x: -0.45, y: 0, z: 0 } : { x: -0.14, y: 0, z: 0 },
        leftHip: { x: 0, y: 0, z: 0.02 },
        rightHip: { x: 0, y: 0, z: -0.02 },
        showPeaceFingers: true,
      };

    case 'wave':
      // Raised overhead left arm with gentle inward elbow bend (elbow.x = 0 avoids outward twist)
      return {
        torsoTilt: { x: 0, y: 0.04, z: -0.03 },
        headTilt: { x: -0.02, y: -0.05, z: 0.07 },
        leftShoulder: { x: -0.08, y: 0, z: 2.74 },
        leftElbow: { x: 0, y: 0, z: -0.28 },
        rightShoulder: hasProp ? { x: -0.68, y: 0, z: -0.14 } : { x: 0.05, y: 0, z: -0.09 },
        rightElbow: hasProp ? { x: -0.45, y: 0, z: 0 } : { x: -0.14, y: 0, z: 0 },
        leftHip: { x: 0, y: 0, z: 0.025 },
        rightHip: { x: 0, y: 0, z: -0.025 },
        showPeaceFingers: false,
      };

    case 'arms_crossed':
      return {
        torsoTilt: { x: -0.02, y: 0.04, z: 0 },
        headTilt: { x: 0.02, y: -0.04, z: 0 },
        leftShoulder: { x: -0.78, y: 0, z: 0.18 },
        leftElbow: { x: -0.36, y: 0, z: -1.24 },
        rightShoulder: hasProp
          ? { x: -0.75, y: 0, z: -0.22 }
          : { x: -0.88, y: 0, z: -0.18 },
        rightElbow: hasProp
          ? { x: -0.58, y: 0, z: 0.16 }
          : { x: -0.18, y: 0, z: 1.24 },
        leftHip: { x: 0, y: 0, z: 0.02 },
        rightHip: { x: 0, y: 0, z: -0.02 },
        showPeaceFingers: false,
      };

    case 'cheer':
      // Both arms raised high overhead curving slightly inward (elbow.x = 0 keeps arms natural)
      return {
        torsoTilt: { x: -0.02, y: 0, z: 0 },
        headTilt: { x: -0.05, y: 0, z: 0 },
        leftShoulder: { x: -0.06, y: 0, z: 2.86 },
        leftElbow: { x: 0, y: 0, z: -0.2 },
        rightShoulder: { x: -0.06, y: 0, z: -2.86 },
        rightElbow: { x: 0, y: 0, z: 0.2 },
        leftHip: { x: 0, y: 0, z: 0.05 },
        rightHip: { x: 0, y: 0, z: -0.05 },
        showPeaceFingers: false,
      };

    case 'hold_prop':
      return {
        torsoTilt: { x: 0, y: -0.07, z: 0 },
        headTilt: { x: -0.02, y: 0.07, z: 0 },
        leftShoulder: { x: 0.06, y: 0, z: 0.11 },
        leftElbow: { x: -0.16, y: 0, z: 0 },
        rightShoulder: { x: -0.88, y: 0, z: -0.18 },
        rightElbow: { x: -0.62, y: 0, z: 0.08 },
        leftHip: { x: 0, y: 0, z: 0.02 },
        rightHip: { x: 0, y: 0, z: -0.02 },
        showPeaceFingers: false,
      };

    case 'hands_on_hips':
      return {
        torsoTilt: { x: -0.02, y: 0, z: 0 },
        headTilt: { x: 0, y: 0, z: 0 },
        leftShoulder: { x: -0.12, y: 0, z: 0.56 },
        leftElbow: { x: -0.18, y: 0, z: -1.06 },
        rightShoulder: hasProp
          ? { x: -0.72, y: 0, z: -0.18 }
          : { x: -0.12, y: 0, z: -0.56 },
        rightElbow: hasProp
          ? { x: -0.52, y: 0, z: 0.08 }
          : { x: -0.18, y: 0, z: 1.06 },
        leftHip: { x: 0, y: 0, z: 0.035 },
        rightHip: { x: 0, y: 0, z: -0.035 },
        showPeaceFingers: false,
      };

    case 'idle':
    default:
      return {
        torsoTilt: ZERO,
        headTilt: ZERO,
        leftShoulder: { x: 0.03, y: 0, z: 0.08 },
        leftElbow: { x: -0.12, y: 0, z: 0 },
        rightShoulder: hasProp ? { x: -0.72, y: 0, z: -0.12 } : { x: 0.03, y: 0, z: -0.08 },
        rightElbow: hasProp ? { x: -0.52, y: 0, z: 0.06 } : { x: -0.12, y: 0, z: 0 },
        leftHip: { x: 0, y: 0, z: 0.015 },
        rightHip: { x: 0, y: 0, z: -0.015 },
        showPeaceFingers: false,
      };
  }
}
