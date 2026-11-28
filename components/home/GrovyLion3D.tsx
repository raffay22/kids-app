"use client";

import { memo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { GrovyMood } from "@/utils/grovy";

interface GrovyLion3DProps {
  mood: GrovyMood;
  speechText: string | null;
  isNight: boolean;
  onTapGrovy: () => void;
}

/**
 * Memoized 3D Sculpted Grovy the Lion Cub!
 * Lives inside the 3D House on the right side of the room floor.
 * Animates in useFrame with zero React re-renders on room furniture!
 */
const GrovyLion3D = memo(function GrovyLion3D({
  mood,
  speechText,
  isNight,
  onTapGrovy,
}: GrovyLion3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const root = rootRef.current;
    const head = headRef.current;
    const rArm = rightArmRef.current;
    const lArm = leftArmRef.current;
    const tail = tailRef.current;
    if (!root || !head || !rArm || !lArm || !tail) return;

    if (isNight || mood === "sleep") {
      root.position.y = 0;
      root.rotation.y = -0.35;
      head.rotation.set(0.25, 0, 0.12);
      rArm.rotation.set(0, 0, -0.3);
      lArm.rotation.set(0, 0, 0.3);
      tail.rotation.z = Math.sin(t * 1.2) * 0.12;
      return;
    }

    // Gentle tail wag always
    tail.rotation.z = Math.sin(t * 4.2) * 0.35;

    if (mood === "cheer" || mood === "surprise") {
      root.position.y = Math.abs(Math.sin(t * 7.5)) * 0.28;
      root.rotation.y =
        mood === "surprise" ? -0.35 + Math.sin(t * 6) * 0.45 : -0.35;
      rArm.rotation.set(0, 0, 2.35 + Math.sin(t * 10) * 0.25);
      lArm.rotation.set(0, 0, -2.35 - Math.sin(t * 10) * 0.25);
      head.rotation.set(-0.1, Math.sin(t * 5) * 0.15, 0);
    } else if (mood === "wave") {
      root.position.y = Math.abs(Math.sin(t * 3.5)) * 0.05;
      root.rotation.y = -0.35;
      rArm.rotation.set(0, 0, 2.25 + Math.sin(t * 9) * 0.38);
      lArm.rotation.set(0, 0, 0.35);
      head.rotation.set(0, Math.sin(t * 3) * 0.12, 0.08);
    } else if (mood === "think") {
      root.position.y = 0;
      root.rotation.y = -0.35;
      head.rotation.set(0.05, 0.18, 0.26);
      rArm.rotation.set(-0.6, 0, 1.3);
      lArm.rotation.set(0, 0, 0.35);
    } else if (mood === "eat") {
      root.position.y = Math.abs(Math.sin(t * 5)) * 0.03;
      root.rotation.y = -0.35;
      head.rotation.set(0.18 + Math.sin(t * 8) * 0.08, 0, 0);
      rArm.rotation.set(-0.8, 0, 1.1);
      lArm.rotation.set(-0.8, 0, -1.1);
    } else if (mood === "caring") {
      root.position.y = 0;
      root.rotation.y = -0.35 + Math.sin(t * 2) * 0.12;
      head.rotation.set(0, 0, Math.sin(t * 2.5) * 0.16);
      rArm.rotation.set(-0.4, 0, 0.9);
      lArm.rotation.set(-0.4, 0, -0.9);
    } else {
      // Cozy idle breathing
      root.position.y = Math.sin(t * 2.4) * 0.025;
      root.rotation.y = -0.35 + Math.sin(t * 1.1) * 0.08;
      head.rotation.set(0, Math.sin(t * 1.4) * 0.1, 0);
      rArm.rotation.set(0, 0, -0.38);
      lArm.rotation.set(0, 0, 0.38);
    }
  });

  const sleeping = isNight || mood === "sleep";

  return (
    <group position={[2.85, 0, 1.25]}>
      {/* Cozy Soft Cushion Mat for Grovy */}
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <cylinderGeometry args={[0.68, 0.72, 0.05, 28]} />
        <meshStandardMaterial color="#fde68a" roughness={0.85} />
      </mesh>

      <group
        ref={rootRef}
        onClick={(e) => {
          e.stopPropagation();
          onTapGrovy();
        }}
      >
        {/* Feet / Hind Paws */}
        <mesh position={[-0.18, 0.11, 0.06]} castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.75} />
        </mesh>
        <mesh position={[0.18, 0.11, 0.06]} castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.75} />
        </mesh>

        {/* Chubby Golden Cub Torso + Cream Belly */}
        <mesh position={[0, 0.38, 0]} scale={[1, 1.12, 0.92]} castShadow receiveShadow>
          <sphereGeometry args={[0.29, 24, 24]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.37, 0.21]} scale={[0.72, 0.85, 0.45]}>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.8} />
        </mesh>

        {/* Left & Right Arms / Paws */}
        <group ref={leftArmRef} position={[-0.27, 0.48, 0.04]}>
          <RoundedBox args={[0.13, 0.3, 0.13]} radius={0.06} position={[-0.04, -0.1, 0]} castShadow>
            <meshStandardMaterial color="#f59e0b" roughness={0.75} />
          </RoundedBox>
        </group>
        <group ref={rightArmRef} position={[0.27, 0.48, 0.04]}>
          <RoundedBox args={[0.13, 0.3, 0.13]} radius={0.06} position={[0.04, -0.1, 0]} castShadow>
            <meshStandardMaterial color="#f59e0b" roughness={0.75} />
          </RoundedBox>
        </group>

        {/* Tufted Lion Tail */}
        <group ref={tailRef} position={[0, 0.24, -0.25]}>
          <mesh position={[0, 0.16, -0.14]} rotation={[-0.6, 0, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.04, 0.36, 12]} />
            <meshStandardMaterial color="#d97706" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.32, -0.25]} castShadow>
            <sphereGeometry args={[0.085, 14, 14]} />
            <meshStandardMaterial color="#92400e" roughness={0.85} />
          </mesh>
        </group>

        {/* Expressive Cub Head + Fluffy Petal Mane */}
        <group ref={headRef} position={[0, 0.82, 0.04]}>
          {/* Fluffy Scalloped Chestnut Mane Ring */}
          {Array.from({ length: 12 }, (_, idx) => {
            const angle = (idx * Math.PI * 2) / 12;
            return (
              <mesh
                key={idx}
                position={[
                  Math.cos(angle) * 0.31,
                  Math.sin(angle) * 0.31,
                  -0.05,
                ]}
                castShadow
              >
                <sphereGeometry args={[0.145, 14, 14]} />
                <meshStandardMaterial color="#92400e" roughness={0.88} />
              </mesh>
            );
          })}

          {/* Golden Lion Cub Face */}
          <mesh castShadow>
            <sphereGeometry args={[0.28, 24, 24]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.7} />
          </mesh>

          {/* Round Cub Ears */}
          <mesh position={[-0.24, 0.25, 0.02]} castShadow>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.75} />
          </mesh>
          <mesh position={[-0.24, 0.25, 0.09]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#fda4af" roughness={0.8} />
          </mesh>
          <mesh position={[0.24, 0.25, 0.02]} castShadow>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.75} />
          </mesh>
          <mesh position={[0.24, 0.25, 0.09]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#fda4af" roughness={0.8} />
          </mesh>

          {/* Cream Snout / Muzzle + Cute Pink Nose */}
          <mesh position={[0, -0.06, 0.24]} scale={[1.15, 0.85, 0.7]}>
            <sphereGeometry args={[0.12, 18, 18]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.01, 0.32]}>
            <sphereGeometry args={[0.042, 14, 14]} />
            <meshStandardMaterial color="#be123c" roughness={0.45} />
          </mesh>

          {/* Eyes (Closed arcs when sleeping at night; glossy eyes with catchlights by day!) */}
          {sleeping ? (
            <>
              <RoundedBox args={[0.09, 0.022, 0.02]} radius={0.01} position={[-0.1, 0.05, 0.26]}>
                <meshStandardMaterial color="#451a03" />
              </RoundedBox>
              <RoundedBox args={[0.09, 0.022, 0.02]} radius={0.01} position={[0.1, 0.05, 0.26]}>
                <meshStandardMaterial color="#451a03" />
              </RoundedBox>
            </>
          ) : (
            <>
              <mesh position={[-0.1, 0.06, 0.25]}>
                <sphereGeometry args={[0.048, 16, 16]} />
                <meshStandardMaterial color="#1e1b4b" roughness={0.15} />
              </mesh>
              <mesh position={[-0.085, 0.078, 0.29]}>
                <sphereGeometry args={[0.016, 10, 10]} />
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
              </mesh>
              <mesh position={[0.1, 0.06, 0.25]}>
                <sphereGeometry args={[0.048, 16, 16]} />
                <meshStandardMaterial color="#1e1b4b" roughness={0.15} />
              </mesh>
              <mesh position={[0.115, 0.078, 0.29]}>
                <sphereGeometry args={[0.016, 10, 10]} />
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
              </mesh>
            </>
          )}

          {/* Rosy Cheeks */}
          <mesh position={[-0.17, -0.03, 0.23]}>
            <sphereGeometry args={[0.038, 12, 12]} />
            <meshStandardMaterial color="#fb7185" roughness={0.8} />
          </mesh>
          <mesh position={[0.17, -0.03, 0.23]}>
            <sphereGeometry args={[0.038, 12, 12]} />
            <meshStandardMaterial color="#fb7185" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Speech Bubble floating cleanly above 3D Grovy */}
      {(speechText || sleeping) && (
        <Html position={[0, 1.48, 0]} center distanceFactor={8} zIndexRange={[20, 0]}>
          <div className="pointer-events-none min-w-[150px] max-w-[220px] rounded-2xl border-2 border-amber-300 bg-white/95 px-3 py-1.5 text-center text-xs font-extrabold text-slate-800 shadow-xl">
            {speechText ?? "Zzz... 🌙"}
          </div>
        </Html>
      )}
    </group>
  );
});

export default GrovyLion3D;
