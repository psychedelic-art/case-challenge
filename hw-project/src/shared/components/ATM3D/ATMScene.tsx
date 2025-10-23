'use client';

import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ATMMachine } from './ATMMachine';

interface ATMSceneProps {
  highlightedCard?: string | null;
  screenContent?: React.ReactNode;
}

const CAMERA_ANGLE = 75;
const CAMERA_DISTANCE = 8;
const CAMERA_HEIGHT = 1.5;
const FOV = 50;

export const ATMScene: React.FC<ATMSceneProps> = ({ highlightedCard, screenContent }) => {
  const cameraPosition = useMemo(() => {
    const angleRad = (CAMERA_ANGLE * Math.PI) / 180;
    return [
      CAMERA_DISTANCE * Math.cos(angleRad),
      CAMERA_HEIGHT,
      CAMERA_DISTANCE * Math.sin(angleRad)
    ] as [number, number, number];
  }, []);

  return (
    <div className="w-full h-screen bg-[#9f80ac]">
      <Canvas
        camera={{ position: cameraPosition, fov: FOV }}
        gl={{ antialias: true }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={8.0} castShadow />
        <directionalLight position={[-5, 5, -5]} intensity={0.3} />
        <pointLight position={[-5, 5, 5]} intensity={0.4} />

        <ATMMachine highlightedCard={highlightedCard} screenContent={screenContent} />

        <OrbitControls
          enablePan={false}
          enableRotate={true}
          minDistance={0}
          maxDistance={20}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>
    </div>
  );
};
