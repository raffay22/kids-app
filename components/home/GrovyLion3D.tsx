"use client";

import { memo, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { GrovyMood } from "@/utils/grovy";
import type { PlacedItemEntry } from "@/utils/rooms/storage";

interface GrovyLion3DProps {
  mood: GrovyMood;
  speechText: string | null;
  isNight: boolean;
  placed: PlacedItemEntry[];
  /** Optional target [worldX, supportY, worldZ] set when the child taps to place/call Grovy! */
  customTarget: [number, number, number] | null;
  onTapGrovy: () => void;
}

const SEAT_FURNITURE_IDS = new Set([
  "demo-blue-sofa",
  "demo-sunny-sofa",
  "demo-cozy-armchair",
  "demo-cozy-bed",
]);

function itemToWorldXZ(x: number, y: number): [number, number] {
  const wx = (x - 0.5) * 7.6;
  const wz = -2.25 + ((y - 0.52) / 0.36) * 4.4;
  return [wx, wz];
}

/**
 * Finds a safe, open spot (or a cozy Sofa/Bed cushion!) away from blocking floor furniture.
 */
function pickSafeRoamSpot(
  placed: PlacedItemEntry[],
  curX: number,
  curZ: number,
): [number, number, number] {
  // 30% chance to playfully jump onto a placed Sofa or Bed if one is in the room!
  const seats = placed.filter((p) => SEAT_FURNITURE_IDS.has(p.itemId));
  if (seats.length > 0 && Math.random() < 0.32) {
    const chosen = seats[Math.floor(Math.random() * seats.length)];
    const [sx, sz] = itemToWorldXZ(chosen.x, chosen.y);
    return [sx, 0.52, sz + 0.05];
  }

  for (let attempt = 0; attempt < 14; attempt++) {
    const tx = (Math.random() - 0.5) * 6.2;
    const tz = -1.2 + Math.random() * 3.1;
    if (Math.hypot(tx - curX, tz - curZ) < 0.9) continue;

    const collides = placed.some((p) => {
      if (p.itemId.includes("rug") || p.itemId.includes("clock") || p.itemId.includes("frames")) {
        return false;
      }
      const [px, pz] = itemToWorldXZ(p.x, p.y);
      return Math.hypot(tx - px, tz - pz) < 1.05;
    });

    if (!collides) {
      return [tx, 0, tz];
    }
  }

  return [2.75, 0, 1.45];
}

/**
 * Beautiful, Natural 4-Legged Baby Lion Cub Grovy!
 * - Walks smoothly around the room on 4 articulated paws (never a static statue!).
 * - Automatically hops & moves out of the way if any furniture touches his spot!
 * - Jumps in a smooth 3D arc onto Sofas, Armchairs, Beds, or anywhere the child places him!
 */
const GrovyLion3D = memo(function GrovyLion3D({
  mood,
  speechText,
  isNight,
  placed,
  customTarget,
  onTapGrovy,
}: GrovyLion3DProps) {
  const moverRef = useRef<THREE.Group>(null);
  const bodyBounceRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const flLegRef = useRef<THREE.Group>(null);
  const frLegRef = useRef<THREE.Group>(null);
  const blLegRef = useRef<THREE.Group>(null);
  const brLegRef = useRef<THREE.Group>(null);

  // Live kinematic state (pure refs -> 60fps, zero React re-renders!)
  const posRef = useRef(new THREE.Vector3(2.4, 0, 1.25));
  const startJumpPos = useRef(new THREE.Vector3(2.4, 0, 1.25));
  const targetPos = useRef(new THREE.Vector3(-1.4, 0, 0.85));
  const yawRef = useRef(-1.2);
  const roamTimerRef = useRef(0.25);
  const jumpProgressRef = useRef<number | null>(null);
  const isMovingRef = useRef(true);

  // 1) When the child explicitly places/calls Grovy anywhere (including onto a Sofa or Bed!), jump/trot there!
  useEffect(() => {
    if (!customTarget || isNight) return;
    startJumpPos.current.copy(posRef.current);
    targetPos.current.set(customTarget[0], customTarget[1], customTarget[2]);
    // Trigger a playful jump arc when climbing up/down or hopping to a chosen spot!
    jumpProgressRef.current = 0;
    roamTimerRef.current = 6.5;
  }, [customTarget, isNight]);

  // 2) Whenever furniture is placed or moved onto Grovy's current spot, Grovy immediately dodges away!
  useEffect(() => {
    if (isNight) return;
    const gx = posRef.current.x;
    const gy = posRef.current.y;
    const gz = posRef.current.z;

    // If Grovy is standing on the floor (gy < 0.2) and a non-rug floor item overlaps him, step aside!
    if (gy < 0.2) {
      const touchedByItem = placed.some((p) => {
        if (
          p.itemId.includes("rug") ||
          p.itemId.includes("clock") ||
          p.itemId.includes("frames") ||
          p.itemId.includes("kite") ||
          p.itemId.includes("shelf")
        ) {
          return false;
        }
        const [px, pz] = itemToWorldXZ(p.x, p.y);
        return Math.hypot(gx - px, gz - pz) < 0.98;
      });

      if (touchedByItem) {
        const [nx, ny, nz] = pickSafeRoamSpot(placed, gx, gz);
        startJumpPos.current.copy(posRef.current);
        targetPos.current.set(nx, ny, nz);
        jumpProgressRef.current = 0;
        roamTimerRef.current = 4.5;
      }
    } else {
      // If Grovy was sitting on a Sofa/Bed that just got removed to the tray, hop smoothly down to the floor!
      const stillHasSeatUnderneath = placed.some((p) => {
        if (!SEAT_FURNITURE_IDS.has(p.itemId)) return false;
        const [px, pz] = itemToWorldXZ(p.x, p.y);
        return Math.hypot(gx - px, gz - pz) < 0.95;
      });
      if (!stillHasSeatUnderneath) {
        startJumpPos.current.copy(posRef.current);
        targetPos.current.set(gx, 0, Math.min(2.0, gz + 0.7));
        jumpProgressRef.current = 0;
      }
    }
  }, [isNight, placed]);

  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime();
    const mover = moverRef.current;
    const body = bodyBounceRef.current;
    const head = headRef.current;
    const tail = tailRef.current;
    const fl = flLegRef.current;
    const fr = frLegRef.current;
    const bl = blLegRef.current;
    const br = brLegRef.current;
    if (!mover || !body || !head || !tail || !fl || !fr || !bl || !br) return;

    const safeDt = Math.min(0.05, dt);

    // Night sleep pose (curled peacefully)
    if (isNight || mood === "sleep") {
      mover.position.copy(posRef.current);
      body.position.y = -0.1;
      head.rotation.set(0.28, 0.2, 0.15);
      fl.rotation.x = -1.1;
      fr.rotation.x = -1.1;
      bl.rotation.x = 1.1;
      br.rotation.x = 1.1;
      tail.rotation.z = Math.sin(t * 1.2) * 0.12;
      return;
    }

    // Autonomous happy strolling around the room every few seconds
    roamTimerRef.current -= safeDt;
    if (roamTimerRef.current <= 0 && jumpProgressRef.current === null) {
      const [nx, ny, nz] = pickSafeRoamSpot(
        placed,
        posRef.current.x,
        posRef.current.z,
      );
      startJumpPos.current.copy(posRef.current);
      targetPos.current.set(nx, ny, nz);
      // Use jump arc if climbing onto/off furniture height change!
      if (Math.abs(ny - posRef.current.y) > 0.15) {
        jumpProgressRef.current = 0;
      }
      roamTimerRef.current = 3.2 + Math.random() * 2.8;
    }

    // Parabolic 3D Jump Arc (onto Sofa / Bed / Dodging!)
    if (jumpProgressRef.current !== null) {
      jumpProgressRef.current = Math.min(1, jumpProgressRef.current + safeDt * 1.9);
      const p = jumpProgressRef.current;
      posRef.current.lerpVectors(startJumpPos.current, targetPos.current, p);
      const jumpArc = Math.sin(p * Math.PI) * 0.78;
      mover.position.set(
        posRef.current.x,
        posRef.current.y + jumpArc,
        posRef.current.z,
      );

      const dx = targetPos.current.x - startJumpPos.current.x;
      const dz = targetPos.current.z - startJumpPos.current.z;
      if (Math.hypot(dx, dz) > 0.05) {
        yawRef.current = Math.atan2(dx, dz);
      }
      mover.rotation.y = yawRef.current;

      // Extended leaping cub legs!
      fl.rotation.x = -0.65;
      fr.rotation.x = -0.55;
      bl.rotation.x = 0.65;
      br.rotation.x = 0.55;
      body.rotation.x = -Math.cos(p * Math.PI) * 0.28;

      if (p >= 1) {
        jumpProgressRef.current = null;
        body.rotation.x = 0;
      }
      isMovingRef.current = true;
    } else {
      // Natural 4-legged walking gait toward targetPos on same surface
      const dx = targetPos.current.x - posRef.current.x;
      const dz = targetPos.current.z - posRef.current.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.06) {
        isMovingRef.current = true;
        const walkSpeed = 1.85;
        const step = Math.min(dist, walkSpeed * safeDt);
        posRef.current.x += (dx / dist) * step;
        posRef.current.z += (dz / dist) * step;
        posRef.current.y = THREE.MathUtils.lerp(
          posRef.current.y,
          targetPos.current.y,
          safeDt * 8,
        );

        const desiredYaw = Math.atan2(dx, dz);
        yawRef.current = THREE.MathUtils.lerp(yawRef.current, desiredYaw, safeDt * 7);

        // Authentic diagonal quadruped trot cycle
        const stride = t * 10.5;
        fl.rotation.x = Math.sin(stride) * 0.52;
        br.rotation.x = Math.sin(stride) * 0.52;
        fr.rotation.x = -Math.sin(stride) * 0.52;
        bl.rotation.x = -Math.sin(stride) * 0.52;
        body.position.y = Math.abs(Math.sin(stride * 2)) * 0.035;
      } else {
        isMovingRef.current = false;
        // Gently face toward the camera when resting/greeting!
        yawRef.current = THREE.MathUtils.lerp(yawRef.current, -0.25, safeDt * 3.5);
        fl.rotation.x = THREE.MathUtils.lerp(fl.rotation.x, 0, safeDt * 8);
        fr.rotation.x = THREE.MathUtils.lerp(fr.rotation.x, 0, safeDt * 8);
        bl.rotation.x = THREE.MathUtils.lerp(bl.rotation.x, 0, safeDt * 8);
        br.rotation.x = THREE.MathUtils.lerp(br.rotation.x, 0, safeDt * 8);

        if (mood === "cheer" || mood === "surprise") {
          body.position.y = Math.abs(Math.sin(t * 8.5)) * 0.22;
          fl.rotation.x = -0.5;
          fr.rotation.x = -0.5;
        } else {
          body.position.y = Math.sin(t * 2.5) * 0.018;
        }
      }

      mover.position.copy(posRef.current);
      mover.rotation.y = yawRef.current;
    }

    // Expressive cub head & happy swishing tail
    tail.rotation.z = Math.sin(t * (isMovingRef.current ? 7 : 3.8)) * 0.42;
    tail.rotation.x = 0.45 + Math.cos(t * 2.5) * 0.12;
    head.rotation.y = Math.sin(t * 1.8) * 0.16;
    head.rotation.z = mood === "think" ? 0.24 : Math.sin(t * 1.3) * 0.06;
  });

  const sleeping = isNight || mood === "sleep";

  return (
    <group ref={moverRef} position={[2.6, 0, 1.35]}>
      <group
        ref={bodyBounceRef}
        onClick={(e) => {
          e.stopPropagation();
          onTapGrovy();
        }}
      >
        {/* ==================== SLEEK 4-LEGGED BABY LION CUB BODY ==================== */}
        {/* Supple Tawny-Gold Feline Torso + Soft Cream Chest & Belly */}
        <mesh position={[0, 0.34, 0]} scale={[0.88, 0.85, 1.38]} castShadow receiveShadow>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color="#eab308" roughness={0.68} />
        </mesh>
        {/* Warm Fluffy Chest Ruff */}
        <mesh position={[0, 0.38, 0.22]} scale={[0.92, 0.95, 0.85]} castShadow>
          <sphereGeometry args={[0.21, 20, 20]} />
          <meshStandardMaterial color="#fef08a" roughness={0.78} />
        </mesh>

        {/* 4 Articulated Feline Legs + Cream Paws */}
        <group ref={flLegRef} position={[-0.13, 0.28, 0.2]}>
          <RoundedBox args={[0.1, 0.28, 0.1]} radius={0.05} position={[0, -0.12, 0]} castShadow>
            <meshStandardMaterial color="#eab308" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0.03]} scale={[1, 0.65, 1.25]} castShadow>
            <sphereGeometry args={[0.068, 14, 14]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.75} />
          </mesh>
        </group>

        <group ref={frLegRef} position={[0.13, 0.28, 0.2]}>
          <RoundedBox args={[0.1, 0.28, 0.1]} radius={0.05} position={[0, -0.12, 0]} castShadow>
            <meshStandardMaterial color="#eab308" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0.03]} scale={[1, 0.65, 1.25]} castShadow>
            <sphereGeometry args={[0.068, 14, 14]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.75} />
          </mesh>
        </group>

        <group ref={blLegRef} position={[-0.14, 0.28, -0.2]}>
          <RoundedBox args={[0.11, 0.28, 0.11]} radius={0.05} position={[0, -0.12, 0]} castShadow>
            <meshStandardMaterial color="#ca8a04" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0.03]} scale={[1, 0.65, 1.25]} castShadow>
            <sphereGeometry args={[0.068, 14, 14]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.75} />
          </mesh>
        </group>

        <group ref={brLegRef} position={[0.14, 0.28, -0.2]}>
          <RoundedBox args={[0.11, 0.28, 0.11]} radius={0.05} position={[0, -0.12, 0]} castShadow>
            <meshStandardMaterial color="#ca8a04" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0.03]} scale={[1, 0.65, 1.25]} castShadow>
            <sphereGeometry args={[0.068, 14, 14]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.75} />
          </mesh>
        </group>

        {/* Graceful Curved Lion Cub Tail with Warm Chestnut Tip Tuft */}
        <group ref={tailRef} position={[0, 0.38, -0.32]}>
          <mesh position={[0, 0.16, -0.14]} rotation={[-0.55, 0, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.035, 0.38, 12]} />
            <meshStandardMaterial color="#ca8a04" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.33, -0.25]} scale={[0.9, 1.2, 0.9]} castShadow>
            <sphereGeometry args={[0.068, 14, 14]} />
            <meshStandardMaterial color="#78350f" roughness={0.85} />
          </mesh>
        </group>

        {/* ==================== ADORABLE BABY LION CUB HEAD ==================== */}
        <group ref={headRef} position={[0, 0.58, 0.3]}>
          {/* Soft Baby-Cub Cheek Tufts & Crown Fluff (Natural cub look, not a stiff ring!) */}
          <mesh position={[-0.2, -0.02, -0.02]} scale={[0.8, 0.9, 0.7]} castShadow>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshStandardMaterial color="#fde047" roughness={0.82} />
          </mesh>
          <mesh position={[0.2, -0.02, -0.02]} scale={[0.8, 0.9, 0.7]} castShadow>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshStandardMaterial color="#fde047" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.22, -0.02]} scale={[1.1, 0.65, 0.85]} castShadow>
            <sphereGeometry args={[0.14, 14, 14]} />
            <meshStandardMaterial color="#b45309" roughness={0.85} />
          </mesh>

          {/* Sculpted Golden Cub Head */}
          <mesh scale={[1.05, 0.98, 1.02]} castShadow>
            <sphereGeometry args={[0.24, 24, 24]} />
            <meshStandardMaterial color="#facc15" roughness={0.65} />
          </mesh>

          {/* Big Rounded Baby Lion Cub Ears with Dark Rim Spots & Soft Inner Ears */}
          <group position={[-0.19, 0.21, -0.02]} rotation={[0, 0, 0.25]}>
            <mesh castShadow>
              <sphereGeometry args={[0.095, 16, 16]} />
              <meshStandardMaterial color="#ca8a04" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.03, -0.04]} scale={[0.7, 0.7, 0.5]}>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#78350f" roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.01, 0.065]} scale={[0.65, 0.65, 0.4]}>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#fecdd3" roughness={0.8} />
            </mesh>
          </group>

          <group position={[0.19, 0.21, -0.02]} rotation={[0, 0, -0.25]}>
            <mesh castShadow>
              <sphereGeometry args={[0.095, 16, 16]} />
              <meshStandardMaterial color="#ca8a04" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.03, -0.04]} scale={[0.7, 0.7, 0.5]}>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#78350f" roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.01, 0.065]} scale={[0.65, 0.65, 0.4]}>
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#fecdd3" roughness={0.8} />
            </mesh>
          </group>

          {/* Two Soft Cream Feline Muzzle Pads + Chin + Velvety Pink-Brown Cub Nose */}
          <mesh position={[-0.055, -0.065, 0.21]} scale={[1, 0.85, 0.8]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.78} />
          </mesh>
          <mesh position={[0.055, -0.065, 0.21]} scale={[1, 0.85, 0.8]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.11, 0.19]} scale={[0.9, 0.65, 0.7]}>
            <sphereGeometry args={[0.065, 14, 14]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.02, 0.27]} scale={[1.2, 0.85, 0.75]}>
            <sphereGeometry args={[0.038, 14, 14]} />
            <meshStandardMaterial color="#9f1239" roughness={0.4} />
          </mesh>

          {/* Soulful Warm Amber-Brown Cub Eyes with Dual Sparkle Catchlights */}
          {sleeping ? (
            <>
              <RoundedBox args={[0.08, 0.02, 0.02]} radius={0.01} position={[-0.095, 0.04, 0.22]}>
                <meshStandardMaterial color="#451a03" />
              </RoundedBox>
              <RoundedBox args={[0.08, 0.02, 0.02]} radius={0.01} position={[0.095, 0.04, 0.22]}>
                <meshStandardMaterial color="#451a03" />
              </RoundedBox>
            </>
          ) : (
            <>
              {/* Left Eye */}
              <mesh position={[-0.095, 0.048, 0.2]}>
                <sphereGeometry args={[0.052, 18, 18]} />
                <meshStandardMaterial color="#451a03" roughness={0.12} />
              </mesh>
              <mesh position={[-0.082, 0.065, 0.246]}>
                <sphereGeometry args={[0.017, 10, 10]} />
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.7} />
              </mesh>
              {/* Right Eye */}
              <mesh position={[0.095, 0.048, 0.2]}>
                <sphereGeometry args={[0.052, 18, 18]} />
                <meshStandardMaterial color="#451a03" roughness={0.12} />
              </mesh>
              <mesh position={[0.108, 0.065, 0.246]}>
                <sphereGeometry args={[0.017, 10, 10]} />
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.7} />
              </mesh>
            </>
          )}
        </group>
      </group>

      {/* Speech Bubble floating cleanly above Grovy */}
      {(speechText || sleeping) && (
        <Html position={[0, 1.18, 0]} center distanceFactor={8} zIndexRange={[20, 0]}>
          <div className="pointer-events-none min-w-[140px] max-w-[210px] rounded-2xl border-2 border-amber-300 bg-white/95 px-3 py-1.5 text-center text-xs font-extrabold text-slate-800 shadow-xl">
            {speechText ?? "Zzz... 🌙"}
          </div>
        </Html>
      )}
    </group>
  );
});

export default GrovyLion3D;
