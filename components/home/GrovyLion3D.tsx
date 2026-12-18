"use client";

import { memo, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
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
 * Draws a crisp, word-wrapped speech bubble onto an offscreen 2D canvas
 * so Grovy's 3D bubble avoids drei <Html> nested React roots & DOM unmount races.
 */
function drawSpeechBubble(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const measureAndWrap = (fontSize: number, maxTextW: number) => {
    ctx.font = `800 ${fontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    const words = text.trim().split(/\s+/);
    const lines: string[] = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxTextW) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  };

  let fontSize = 34;
  const padX = 42;
  const maxBoxW = w - 48;
  let lines = measureAndWrap(fontSize, maxBoxW - padX * 2);
  if (lines.length > 2) {
    fontSize = 28;
    lines = measureAndWrap(fontSize, maxBoxW - padX * 2).slice(0, 3);
  }

  let widestLine = 0;
  ctx.font = `800 ${fontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  for (const line of lines) {
    widestLine = Math.max(widestLine, ctx.measureText(line).width);
  }

  const lineHeight = fontSize * 1.24;
  const boxW = Math.max(240, Math.min(maxBoxW, widestLine + padX * 2));
  const boxH = Math.max(82, lines.length * lineHeight + 38);
  const bx = (w - boxW) / 2;
  const by = Math.max(12, h - 38 - boxH);
  const radius = Math.min(34, boxH / 2);

  // Bubble shape + pointer tail with soft shadow
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.moveTo(bx + radius, by);
  ctx.lineTo(bx + boxW - radius, by);
  ctx.quadraticCurveTo(bx + boxW, by, bx + boxW, by + radius);
  ctx.lineTo(bx + boxW, by + boxH - radius);
  ctx.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - radius, by + boxH);
  ctx.lineTo(w / 2 + 16, by + boxH);
  ctx.lineTo(w / 2, by + boxH + 18);
  ctx.lineTo(w / 2 - 16, by + boxH);
  ctx.lineTo(bx + radius, by + boxH);
  ctx.quadraticCurveTo(bx, by + boxH, bx, by + boxH - radius);
  ctx.lineTo(bx, by + radius);
  ctx.quadraticCurveTo(bx, by, bx + radius, by);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.97)";
  ctx.fill();
  ctx.restore();

  // Warm amber border matching Grovy's UI palette
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#fcd34d";
  ctx.stroke();

  // Centered bold text
  ctx.fillStyle = "#1e293b";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const startY = by + boxH / 2 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineHeight);
  });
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
  const [bubbleTexture, setBubbleTexture] = useState<THREE.CanvasTexture | null>(null);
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
  const bubbleText = speechText ?? (sleeping ? "Zzz... 🌙" : null);

  useEffect(() => {
    if (!bubbleText || typeof document === "undefined") {
      setBubbleTexture(null);
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 240;
    drawSpeechBubble(canvas, bubbleText);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    setBubbleTexture(tex);
    return () => {
      tex.dispose();
    };
  }, [bubbleText]);

  return (
    <group ref={moverRef} position={[2.6, 0, 1.35]}>
      <group
        ref={bodyBounceRef}
        onClick={(e) => {
          e.stopPropagation();
          onTapGrovy();
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        {/* Invisible Toddler-Friendly Touch Hitbox so tapping Grovy while walking always works! */}
        <mesh position={[0, 0.45, 0.05]}>
          <cylinderGeometry args={[0.48, 0.48, 0.92, 14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {/* ==================== REAL GOLDEN BABY LION CUB BODY (SIMBA-STYLE!) ==================== */}
        {/* Supple Warm Tawny-Gold Feline Torso (Lithesome cat posture, wider chest, tapered lion waist) */}
        <mesh position={[0, 0.35, -0.02]} scale={[0.88, 0.84, 1.42]} castShadow receiveShadow>
          <sphereGeometry args={[0.24, 26, 26]} />
          <meshStandardMaterial color="#e59524" roughness={0.68} />
        </mesh>
        {/* Soft Cream Lion Cub Belly */}
        <mesh position={[0, 0.25, 0.02]} scale={[0.7, 0.55, 1.18]}>
          <sphereGeometry args={[0.21, 20, 20]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.82} />
        </mesh>

        {/* Lush Fluffy Golden-Amber Lion Chest Mane Bib */}
        <mesh position={[0, 0.4, 0.24]} scale={[1.05, 1.08, 0.92]} castShadow>
          <sphereGeometry args={[0.21, 22, 22]} />
          <meshStandardMaterial color="#b45309" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.37, 0.28]} scale={[0.82, 0.88, 0.65]} castShadow>
          <sphereGeometry args={[0.18, 18, 18]} />
          <meshStandardMaterial color="#fef08a" roughness={0.82} />
        </mesh>

        {/* 4 Articulated Feline Lion Legs + Chunky Paws with 3 Sculpted Toe Pads */}
        <group ref={flLegRef} position={[-0.135, 0.29, 0.2]}>
          <RoundedBox args={[0.105, 0.28, 0.105]} radius={0.052} position={[0, -0.12, 0]} castShadow>
            <meshStandardMaterial color="#e59524" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0.035]} scale={[1.12, 0.68, 1.32]} castShadow>
            <sphereGeometry args={[0.072, 16, 16]} />
            <meshStandardMaterial color="#fde68a" roughness={0.76} />
          </mesh>
          {[-0.036, 0, 0.036].map((tx, ti) => (
            <mesh key={ti} position={[tx, -0.26, 0.105]}>
              <sphereGeometry args={[0.021, 10, 10]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.8} />
            </mesh>
          ))}
        </group>

        <group ref={frLegRef} position={[0.135, 0.29, 0.2]}>
          <RoundedBox args={[0.105, 0.28, 0.105]} radius={0.052} position={[0, -0.12, 0]} castShadow>
            <meshStandardMaterial color="#e59524" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0.035]} scale={[1.12, 0.68, 1.32]} castShadow>
            <sphereGeometry args={[0.072, 16, 16]} />
            <meshStandardMaterial color="#fde68a" roughness={0.76} />
          </mesh>
          {[-0.036, 0, 0.036].map((tx, ti) => (
            <mesh key={ti} position={[tx, -0.26, 0.105]}>
              <sphereGeometry args={[0.021, 10, 10]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.8} />
            </mesh>
          ))}
        </group>

        <group ref={blLegRef} position={[-0.145, 0.29, -0.21]}>
          <mesh position={[0, -0.04, -0.01]} scale={[0.9, 1.15, 1.15]} castShadow>
            <sphereGeometry args={[0.095, 14, 14]} />
            <meshStandardMaterial color="#d97706" roughness={0.72} />
          </mesh>
          <RoundedBox args={[0.105, 0.27, 0.105]} radius={0.052} position={[0, -0.13, 0]} castShadow>
            <meshStandardMaterial color="#d97706" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0.035]} scale={[1.12, 0.68, 1.32]} castShadow>
            <sphereGeometry args={[0.072, 16, 16]} />
            <meshStandardMaterial color="#fde68a" roughness={0.76} />
          </mesh>
          {[-0.036, 0, 0.036].map((tx, ti) => (
            <mesh key={ti} position={[tx, -0.26, 0.105]}>
              <sphereGeometry args={[0.021, 10, 10]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.8} />
            </mesh>
          ))}
        </group>

        <group ref={brLegRef} position={[0.145, 0.29, -0.21]}>
          <mesh position={[0, -0.04, -0.01]} scale={[0.9, 1.15, 1.15]} castShadow>
            <sphereGeometry args={[0.095, 14, 14]} />
            <meshStandardMaterial color="#d97706" roughness={0.72} />
          </mesh>
          <RoundedBox args={[0.105, 0.27, 0.105]} radius={0.052} position={[0, -0.13, 0]} castShadow>
            <meshStandardMaterial color="#d97706" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, -0.25, 0.035]} scale={[1.12, 0.68, 1.32]} castShadow>
            <sphereGeometry args={[0.072, 16, 16]} />
            <meshStandardMaterial color="#fde68a" roughness={0.76} />
          </mesh>
          {[-0.036, 0, 0.036].map((tx, ti) => (
            <mesh key={ti} position={[tx, -0.26, 0.105]}>
              <sphereGeometry args={[0.021, 10, 10]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.8} />
            </mesh>
          ))}
        </group>

        {/* Signature Long S-Curved Feline Lion Tail with Big Dark-Chocolate Teardrop Brush Tuft! */}
        <group ref={tailRef} position={[0, 0.39, -0.34]}>
          <mesh position={[0, 0.12, -0.14]} rotation={[-0.78, 0, 0]} castShadow>
            <cylinderGeometry args={[0.026, 0.034, 0.34, 12]} />
            <meshStandardMaterial color="#d97706" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.28, -0.28]} rotation={[-0.22, 0, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.026, 0.24, 12]} />
            <meshStandardMaterial color="#d97706" roughness={0.72} />
          </mesh>
          {/* Iconic Fluffy Lion Tail Brush Tip */}
          <mesh position={[0, 0.42, -0.33]} scale={[0.95, 1.35, 0.95]} castShadow>
            <sphereGeometry args={[0.072, 16, 16]} />
            <meshStandardMaterial color="#5c2808" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.49, -0.34]} rotation={[-0.15, 0, 0]} castShadow>
            <coneGeometry args={[0.052, 0.09, 14]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
        </group>

        {/* ==================== UNMISTAKABLE ROYAL LION CUB HEAD & FLUFFY MANE ==================== */}
        <group ref={headRef} position={[0, 0.6, 0.31]}>
          {/* Sculpted 10-Petal Fluffy Lion Cub Mane Ruff Framing the Entire Face! */}
          {Array.from({ length: 10 }, (_, idx) => {
            const angle = (idx / 10) * Math.PI * 2;
            const mx = Math.cos(angle) * 0.235;
            const my = Math.sin(angle) * 0.225 + 0.01;
            const isTopOrBottom = Math.abs(Math.sin(angle)) > 0.7;
            return (
              <mesh
                key={idx}
                position={[mx, my, -0.055]}
                scale={[isTopOrBottom ? 1.15 : 0.95, isTopOrBottom ? 0.95 : 1.12, 0.85]}
                castShadow
              >
                <sphereGeometry args={[0.125, 14, 14]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#b45309" : "#92400e"}
                  roughness={0.88}
                />
              </mesh>
            );
          })}

          {/* Fluffy Baby Lion Cheek Ruffs (Left & Right Feline Whisker-Cheek Fluff) */}
          <mesh position={[-0.22, -0.03, 0.05]} scale={[0.92, 0.82, 0.72]} castShadow>
            <sphereGeometry args={[0.12, 14, 14]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.82} />
          </mesh>
          <mesh position={[0.22, -0.03, 0.05]} scale={[0.92, 0.82, 0.72]} castShadow>
            <sphereGeometry args={[0.12, 14, 14]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.82} />
          </mesh>

          {/* Signature Lion Cub Forehead Crown Tuft */}
          <mesh position={[0, 0.24, 0.06]} rotation={[0.25, 0, 0]} scale={[1.15, 0.85, 0.9]} castShadow>
            <sphereGeometry args={[0.105, 14, 14]} />
            <meshStandardMaterial color="#b45309" roughness={0.85} />
          </mesh>
          <mesh position={[0.03, 0.29, 0.08]} rotation={[-0.2, 0, -0.18]} castShadow>
            <coneGeometry args={[0.065, 0.11, 12]} />
            <meshStandardMaterial color="#92400e" roughness={0.88} />
          </mesh>

          {/* Broad, Short Feline Golden Lion Cub Cranium (Wider than tall = Cat/Lion, never dog!) */}
          <mesh scale={[1.14, 0.96, 0.96]} castShadow>
            <sphereGeometry args={[0.235, 26, 26]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.64} />
          </mesh>

          {/* Big Wide Round Saucer Lion Cub Ears (Set wide & angled outward like Simba!) */}
          <group position={[-0.235, 0.2, -0.01]} rotation={[0.08, 0.15, 0.48]}>
            {/* Thick Golden Outer Lion Ear Disc */}
            <mesh scale={[1.08, 1.05, 0.48]} castShadow>
              <sphereGeometry args={[0.115, 18, 18]} />
              <meshStandardMaterial color="#d97706" roughness={0.72} />
            </mesh>
            {/* Dark Chocolate Lion Dorsal Ear Rim */}
            <mesh position={[0, 0.03, -0.025]} scale={[0.92, 0.85, 0.42]}>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial color="#5c2808" roughness={0.86} />
            </mesh>
            {/* Soft Warm Cream Inner Lion Ear Fluff */}
            <mesh position={[0, -0.01, 0.038]} scale={[0.72, 0.72, 0.35]}>
              <sphereGeometry args={[0.095, 14, 14]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.82} />
            </mesh>
          </group>

          <group position={[0.235, 0.2, -0.01]} rotation={[0.08, -0.15, -0.48]}>
            <mesh scale={[1.08, 1.05, 0.48]} castShadow>
              <sphereGeometry args={[0.115, 18, 18]} />
              <meshStandardMaterial color="#d97706" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.03, -0.025]} scale={[0.92, 0.85, 0.42]}>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial color="#5c2808" roughness={0.86} />
            </mesh>
            <mesh position={[0, -0.01, 0.038]} scale={[0.72, 0.72, 0.35]}>
              <sphereGeometry args={[0.095, 14, 14]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.82} />
            </mesh>
          </group>

          {/* Broad Tawny Feline Nose Bridge (Flat & wide like a real lion cub, NOT a pointy dog snout!) */}
          <RoundedBox
            args={[0.11, 0.1, 0.08]}
            radius={0.04}
            position={[0, 0.015, 0.2]}
          >
            <meshStandardMaterial color="#eab308" roughness={0.68} />
          </RoundedBox>

          {/* Two Plump Round Cream Feline "Peanut" Whisker Pads + Soft White Lion Chin */}
          <mesh position={[-0.068, -0.058, 0.205]} scale={[1.15, 0.88, 0.68]}>
            <sphereGeometry args={[0.076, 18, 18]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.78} />
          </mesh>
          <mesh position={[0.068, -0.058, 0.205]} scale={[1.15, 0.88, 0.68]}>
            <sphereGeometry args={[0.076, 18, 18]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.112, 0.185]} scale={[1.05, 0.62, 0.62]}>
            <sphereGeometry args={[0.068, 14, 14]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.82} />
          </mesh>

          {/* Broad Feline Triangular Terracotta-Pink Lion Nose (Flat top, pointed bottom!) */}
          <mesh
            position={[0, -0.012, 0.248]}
            rotation={[Math.PI / 2, Math.PI, 0]}
            scale={[1.25, 0.55, 0.85]}
          >
            <coneGeometry args={[0.046, 0.052, 3]} />
            <meshStandardMaterial color="#be185d" roughness={0.38} />
          </mesh>
          {/* Feline Vertical Philtrum Line under Nose */}
          <RoundedBox args={[0.012, 0.042, 0.012]} radius={0.005} position={[0, -0.052, 0.248]}>
            <meshStandardMaterial color="#78350f" />
          </RoundedBox>

          {/* 6 Delicate White Feline Cat Whiskers (3 Left, 3 Right) */}
          {([-1, 1] as const).map((s) =>
            [-0.14, 0, 0.14].map((tilt, wi) => (
              <mesh
                key={`${s}-${wi}`}
                position={[s * 0.155, -0.058 + wi * 0.012 - 0.012, 0.215]}
                rotation={[0, -s * 0.22, Math.PI / 2 + s * tilt]}
              >
                <cylinderGeometry args={[0.0035, 0.002, 0.13, 6]} />
                <meshStandardMaterial color="#ffffff" roughness={0.3} />
              </mesh>
            )),
          )}

          {/* Cream Lion Cub Brow Patches + Expressive Amber-Gold Feline Eyes */}
          <mesh position={[-0.1, 0.095, 0.19]} scale={[1.1, 0.55, 0.35]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.8} />
          </mesh>
          <mesh position={[0.1, 0.095, 0.19]} scale={[1.1, 0.55, 0.35]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.8} />
          </mesh>

          {sleeping ? (
            <>
              <RoundedBox args={[0.085, 0.02, 0.02]} radius={0.01} position={[-0.1, 0.045, 0.21]}>
                <meshStandardMaterial color="#451a03" />
              </RoundedBox>
              <RoundedBox args={[0.085, 0.02, 0.02]} radius={0.01} position={[0.1, 0.045, 0.21]}>
                <meshStandardMaterial color="#451a03" />
              </RoundedBox>
            </>
          ) : (
            <>
              {/* Left Feline Eye (Sclera + Warm Golden-Amber Iris + Pupil + Sparkle) */}
              <group position={[-0.1, 0.048, 0.195]}>
                <mesh scale={[1.05, 1.08, 0.7]}>
                  <sphereGeometry args={[0.056, 18, 18]} />
                  <meshStandardMaterial color="#fffbeb" roughness={0.18} />
                </mesh>
                <mesh position={[0.006, 0, 0.022]} scale={[0.85, 0.92, 0.55]}>
                  <sphereGeometry args={[0.046, 16, 16]} />
                  <meshStandardMaterial color="#b45309" roughness={0.14} />
                </mesh>
                <mesh position={[0.008, 0, 0.036]} scale={[0.72, 0.85, 0.45]}>
                  <sphereGeometry args={[0.034, 14, 14]} />
                  <meshStandardMaterial color="#1c1917" roughness={0.1} />
                </mesh>
                <mesh position={[0.02, 0.018, 0.05]}>
                  <sphereGeometry args={[0.014, 10, 10]} />
                  <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.8} />
                </mesh>
              </group>

              {/* Right Feline Eye */}
              <group position={[0.1, 0.048, 0.195]}>
                <mesh scale={[1.05, 1.08, 0.7]}>
                  <sphereGeometry args={[0.056, 18, 18]} />
                  <meshStandardMaterial color="#fffbeb" roughness={0.18} />
                </mesh>
                <mesh position={[-0.006, 0, 0.022]} scale={[0.85, 0.92, 0.55]}>
                  <sphereGeometry args={[0.046, 16, 16]} />
                  <meshStandardMaterial color="#b45309" roughness={0.14} />
                </mesh>
                <mesh position={[-0.008, 0, 0.036]} scale={[0.72, 0.85, 0.45]}>
                  <sphereGeometry args={[0.034, 14, 14]} />
                  <meshStandardMaterial color="#1c1917" roughness={0.1} />
                </mesh>
                <mesh position={[0.008, 0.018, 0.05]}>
                  <sphereGeometry args={[0.014, 10, 10]} />
                  <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.8} />
                </mesh>
              </group>
            </>
          )}
        </group>
      </group>

      {/* Speech Bubble floating cleanly above Grovy (pure Three.js Sprite — zero nested React roots) */}
      {bubbleTexture && (
        <sprite
          position={[0, 1.24, 0]}
          scale={[2.35, 0.88, 1]}
          renderOrder={12}
          raycast={() => null}
        >
          <spriteMaterial
            map={bubbleTexture}
            transparent
            depthWrite={false}
            depthTest={false}
          />
        </sprite>
      )}
    </group>
  );
});

export default GrovyLion3D;
