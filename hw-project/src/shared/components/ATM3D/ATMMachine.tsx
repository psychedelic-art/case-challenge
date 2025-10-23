'use client';

import { useRef } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface ATMMachineProps {
  highlightedCard?: string | null;
  screenContent?: React.ReactNode;
}

const ATM_DIMENSIONS = {
  width: 2,
  height: 3,
  depth: 0.5,
};

const BANNER_POSITION = [0, 1.25, 0.26] as [number, number, number];
const CARD_LOGOS_POSITION = [0, 0.65, 0.27] as [number, number, number];
const SCREEN_POSITION = [0, -0.1, 0.27] as [number, number, number];
const BOTTOM_SECTION_POSITION = [0, -1.15, 0.26] as [number, number, number];
const STICKER_POSITION = [0, -1.4, 0.28] as [number, number, number];

export const ATMMachine: React.FC<ATMMachineProps> = ({ highlightedCard, screenContent }) => {
  const machineRef = useRef<THREE.Group>(null);

  return (
    <group ref={machineRef}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[ATM_DIMENSIONS.width, ATM_DIMENSIONS.height, ATM_DIMENSIONS.depth]}  />
        <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>

      <Html
        position={BANNER_POSITION}
        transform
        distanceFactor={1}
        style={{
          width: '1000px',
          height: '300px',
          pointerEvents: 'none',
        }}
      >
        <div
          className="relative w-full h-full rounded-3xl overflow-visible"
          style={{
            transform: 'perspective(1000px) rotateX(2deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            className="absolute inset-0 bg-[#126cae] flex items-center justify-center px-8 py-12 rounded-3xl"
            style={{
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 15px 30px -15px rgba(0, 0, 0, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.2)',
              transform: 'translateZ(10px)',
              zIndex: 1,
            }}
          >
            <div className="bg-[#126cae] p-1 w-full h-full flex items-center justify-center rounded-2xl">
              <img
                src="/assets/atm_sign.png"
                alt="ATM 24 Hour Banking"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
            <div
              className="absolute top-4 left-4"
              style={{
                zIndex: 100,
                transform: 'translateZ(20px) translateX(430px) translateY(-80px)',
              }}
            >
              <img
                  src="/assets/graffiti.png"
                  alt="Graffiti"
                  className="w-96 h-96 object-contain"
                  style={{ filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))' }}
                />
          </div>
          {/* Bottom Shadow Effect */}
          <div
            className="absolute left-0 right-0 h-8 bg-gradient-to-b from-black/10 to-transparent rounded-b-3xl"
            style={{
              bottom: '-32px',
              filter: 'blur(8px)',
              transform: 'scaleY(0.5)',
            }}
          ></div>
        </div>
      </Html>

      <Html
        position={CARD_LOGOS_POSITION}
        transform
        distanceFactor={1}
        style={{
          width: '100%',
          height: '100px',
          pointerEvents: 'none',
        }}
      >
        <div className="w-full h-full flex items-center justify-center px-8">
          <img
            src="/assets/creditcard_sprite.png"
            alt="Accepted Cards"
            className="h-3/4 object-contain"
            style={{
              imageRendering: 'crisp-edges',
              maxWidth: '100%'
            }}
          />
        </div>
      </Html>

      <Html
        position={SCREEN_POSITION}
        transform
        distanceFactor={0.8}
        style={{
          width: '800px',
          height: '600px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div className="w-full h-full flex items-center justify-center" style={{ padding: '0 100px' }}>
          <div
            className="w-full h-full bg-[#5b9fc7] flex items-center justify-center text-white rounded-lg overflow-visible"
            style={{
              boxShadow: 'inset 0 4px 12px rgba(0, 0, 0, 0.3), inset 0 2px 6px rgba(0, 0, 0, 0.2)',
              border: '2px solid #4a8aae',
            }}
          >
            <div className="w-full h-full p-4 flex items-center justify-center overflow-visible">
              {screenContent || (
                <div className="text-center text-white">
                  <h2 className="text-5xl font-bold mb-2 text-white">Welcome to the ATM</h2>
                  <p className="text-xl text-white">Enter PIN</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Html>

      <mesh position={BOTTOM_SECTION_POSITION}>
        <boxGeometry args={[2, 0.7, 0.02]} />
        <meshStandardMaterial color="#d8d4c8" />
      </mesh>

      <Html
        position={STICKER_POSITION}
        transform
        distanceFactor={1.4}
        style={{
          width: '180px',
          height: '100px',
          pointerEvents: 'none',
          zIndex: 11,
        }}
      >
        <div className="absolute top-0 left-0" style={{
          transform: 'translateZ(20px) translateX(-180px) translateY(-160px)',
        }}>
          <img
            src="/assets/sticker_graf.png"
            alt="Sticker"
            className="w-full h-full object-contain"
            style={{ zIndex: 11 }}
          />
        </div>
      </Html>
    </group>
  );
};
