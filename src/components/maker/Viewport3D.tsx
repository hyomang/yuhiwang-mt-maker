import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Eye, Shuffle } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CharacterConfig } from '../../types/character';
import {
  buildCharacterGroup,
  disposeObject3D,
  type CharacterAnimationTargets,
} from '../../three/buildCharacter';

interface CharacterSceneProps {
  config: CharacterConfig;
}

const CharacterModel: React.FC<CharacterSceneProps> = ({ config }) => {
  const group = useMemo(() => buildCharacterGroup(config), [config]);

  useEffect(() => {
    return () => {
      disposeObject3D(group);
    };
  }, [group]);

  useFrame(({ clock }) => {
    const targets = group.userData.animTargets as CharacterAnimationTargets | undefined;
    if (!targets) return;
    const t = clock.getElapsedTime();
    const breath = Math.sin(t * 2.1) * 0.012;
    targets.headPivot.position.y = targets.baseHeadY + breath;
    targets.leftShoulderPivot.rotation.z = targets.baseLeftShoulderZ + Math.sin(t * 2.1) * 0.018;
    targets.rightShoulderPivot.rotation.z = targets.baseRightShoulderZ - Math.sin(t * 2.1) * 0.018;
  });

  return <primitive object={group} />;
};

interface CameraResetBridgeProps {
  resetSignal: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

const FRONT_POS: [number, number, number] = [0.55, 1.48, 5.0];
const FRONT_TARGET: [number, number, number] = [0, 1.08, 0];

const CameraResetBridge: React.FC<CameraResetBridgeProps> = ({ resetSignal, controlsRef }) => {
  const { camera } = useThree();

  useEffect(() => {
    if (resetSignal === 0) return;
    camera.position.set(...FRONT_POS);
    if (controlsRef.current) {
      controlsRef.current.target.set(...FRONT_TARGET);
      controlsRef.current.update();
    }
  }, [resetSignal, camera, controlsRef]);

  return null;
};

interface Viewport3DProps {
  config: CharacterConfig;
  onRandomize: () => void;
}

export const Viewport3D: React.FC<Viewport3DProps> = ({ config, onRandomize }) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [resetCounter, setResetCounter] = React.useState(0);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-violet-100/90 via-purple-50/70 to-violet-100/90">
      {/* Subtle decorative radial studio glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(167, 139, 250, 0.25) 0%, rgba(255,255,255,0) 68%)',
        }}
      />

      <Canvas
        shadows
        dpr={[1.5, 2]}
        camera={{ position: FRONT_POS, fov: 35, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true }}
        className="h-full w-full touch-none"
      >
        <ambientLight intensity={0.45} />
        <hemisphereLight args={['#ffffff', '#ddd6fe', 1.1]} position={[0, 6, 0]} />
        <directionalLight
          position={[3.5, 5.5, 4.5]}
          intensity={1.5}
          color="#fffdf9"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0002}
          shadow-normalBias={0.035}
        />
        <directionalLight position={[-4, 2.5, 3]} intensity={0.65} color="#e9d5ff" />
        <directionalLight position={[0.5, 3.5, -4.5]} intensity={0.6} color="#c4b5fd" />

        <CharacterModel config={config} />

        {/* Subtle turntable stage disc */}
        <mesh position={[0, -0.02, 0]} receiveShadow>
          <cylinderGeometry args={[1.05, 1.12, 0.04, 48]} />
          <meshStandardMaterial color="#ede9fe" roughness={0.8} metalness={0.05} />
        </mesh>

        <ContactShadows
          position={[0, 0.002, 0]}
          opacity={0.38}
          scale={4.2}
          blur={2.2}
          far={3}
          color="#4c1d95"
        />

        <OrbitControls
          ref={controlsRef}
          target={FRONT_TARGET}
          enablePan={false}
          minDistance={2.4}
          maxDistance={7.0}
          minPolarAngle={Math.PI * 0.18}
          maxPolarAngle={Math.PI * 0.56}
          enableDamping
          dampingFactor={0.08}
        />

        <CameraResetBridge resetSignal={resetCounter} controlsRef={controlsRef} />
      </Canvas>

      {/* Top-left hint badge (hidden on narrow mobile screens so it never obscures the character) */}
      <div className="pointer-events-none absolute left-3 top-3 hidden rounded-full border border-violet-200/80 bg-white/85 px-3 py-1 text-[11px] font-semibold text-violet-800 shadow-xs backdrop-blur-xs sm:block">
        드래그로 360° 회전 · 스크롤/핀치로 확대
      </div>

      {/* Bottom floating controls */}
      <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-2">
        <button
          type="button"
          onClick={() => setResetCounter((c) => c + 1)}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-violet-200 bg-white/95 px-3 py-1.5 text-[11px] font-bold text-violet-900 shadow-md shadow-violet-900/10 backdrop-blur-xs transition hover:border-violet-400 hover:bg-violet-50 active:scale-95 sm:px-3.5 sm:py-2 sm:text-xs"
        >
          <Eye className="h-3.5 w-3.5 shrink-0 text-violet-600" />
          <span>정면 보기</span>
        </button>

        <button
          type="button"
          onClick={onRandomize}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-md shadow-violet-600/30 transition hover:brightness-105 active:scale-95 sm:px-4 sm:py-2 sm:text-xs"
        >
          <Shuffle className="h-3.5 w-3.5 shrink-0" />
          <span>랜덤 생성</span>
        </button>
      </div>
    </div>
  );
};
