"use client";

import { useEffect, useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { GroceryShape } from "@/utils/trolleyCatalog";

function Glossy({
  color,
  roughness = 0.24,
  metalness = 0.04,
  clearcoat = 0.85,
}: {
  color: string;
  roughness?: number;
  metalness?: number;
  clearcoat?: number;
}) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      clearcoat={clearcoat}
      clearcoatRoughness={0.18}
      sheen={0.5}
      sheenRoughness={0.45}
      sheenColor="#ffffff"
      envMapIntensity={1.3}
    />
  );
}

function Matte({
  color,
  roughness = 0.65,
}: {
  color: string;
  roughness?: number;
}) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={0.02} />;
}

function Chrome({ color = "#e2e8f0" }: { color?: string }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={0.9}
      roughness={0.18}
      clearcoat={0.35}
    />
  );
}

const packageBadgeCache = new Map<string, THREE.CanvasTexture>();

function usePackageBadgeTexture(letter: string, accent: string) {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const key = `pkg-${letter}-${accent}`;
    const hit = packageBadgeCache.get(key);
    if (hit) return hit;
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = 192;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.roundRect(10, 10, 172, 172, 34);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = accent;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(96, 96, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 90px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter || "★", 96, 102);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    packageBadgeCache.set(key, tex);
    return tex;
  }, [accent, letter]);
}

/**
 * Premium Coin-Shop-Quality 3D Grocery Models for the Supermarket Trolley Game!
 * Uses glossy beveled RoundedBoxes, multi-part sculpted fruits/baked goods,
 * chrome tin rims, bottle caps, and crisp front package emblems.
 */
export function GroceryModel({
  shape,
  color,
  word = "",
  scale = 1,
}: {
  shape: GroceryShape;
  color: string;
  word?: string;
  scale?: number;
}) {
  const lower = word.toLowerCase();
  const initial = word ? word.charAt(0).toUpperCase() : "★";
  const badgeTex = usePackageBadgeTexture(initial, color === "#f8fafc" ? "#0284c7" : color);

  return (
    <group scale={scale}>
      {/* ==================== 1. APPLE & SCULPTED ORCHARD FRUITS ==================== */}
      {shape === "apple" &&
        (lower.includes("mushroom") ? (
          <group>
            {/* Cute Toadstool Stem + Spotted Dome Cap */}
            <mesh position={[0, -0.06, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.095, 0.2, 18]} />
              <Matte color="#fff7ed" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.06, 0]} scale={[1.15, 0.78, 1.15]} castShadow>
              <sphereGeometry args={[0.16, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <Glossy color="#ef4444" />
            </mesh>
            {[
              [-0.06, 0.14, 0.07],
              [0.07, 0.13, 0.05],
              [0, 0.17, -0.05],
              [-0.07, 0.12, -0.06],
            ].map(([sx, sy, sz], i) => (
              <mesh key={i} position={[sx, sy, sz]}>
                <sphereGeometry args={[0.024, 10, 10]} />
                <Matte color="#ffffff" />
              </mesh>
            ))}
          </group>
        ) : lower.includes("lollipop") ? (
          <group>
            {/* Candy Stick + Glossy Rainbow Swirl Lollipop */}
            <mesh position={[0, -0.1, 0]} castShadow>
              <cylinderGeometry args={[0.016, 0.016, 0.24, 12]} />
              <Glossy color="#ffffff" />
            </mesh>
            <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.05, 24]} />
              <Glossy color={color} clearcoat={1} />
            </mesh>
            <mesh position={[0, 0.08, 0.026]}>
              <torusGeometry args={[0.075, 0.018, 10, 22]} />
              <Glossy color="#fde047" clearcoat={1} />
            </mesh>
          </group>
        ) : (
          <group>
            {/* Plump Sculpted Orchard Fruit with Crown Dimple, Woody Stem & Twin Green Leaves */}
            <mesh position={[-0.03, -0.01, 0]} scale={[0.92, 1.02, 0.96]} castShadow>
              <sphereGeometry args={[0.17, 24, 20]} />
              <Glossy color={color} clearcoat={0.95} />
            </mesh>
            <mesh position={[0.03, -0.01, 0]} scale={[0.92, 1.02, 0.96]} castShadow>
              <sphereGeometry args={[0.17, 24, 20]} />
              <Glossy color={color} clearcoat={0.95} />
            </mesh>
            {lower.includes("watermelon") &&
              [-0.45, 0, 0.45].map((ry, idx) => (
                <mesh key={idx} rotation={[0, ry, 0]} scale={[1.03, 1.03, 0.32]}>
                  <sphereGeometry args={[0.175, 18, 16]} />
                  <Glossy color="#14532d" />
                </mesh>
              ))}
            {/* Curved Brown Stem */}
            <mesh position={[0, 0.18, 0]} rotation={[0, 0, -0.18]} castShadow>
              <cylinderGeometry args={[0.014, 0.022, 0.09, 10]} />
              <Matte color="#5c2d16" roughness={0.75} />
            </mesh>
            {/* Sculpted Twin Green Leaves */}
            <mesh position={[0.055, 0.185, 0.01]} rotation={[0.25, 0.2, -0.55]} scale={[1.35, 0.45, 0.7]} castShadow>
              <sphereGeometry args={[0.052, 14, 12]} />
              <Glossy color="#22c55e" roughness={0.32} />
            </mesh>
            <mesh position={[-0.045, 0.175, -0.01]} rotation={[-0.2, -0.2, 0.5]} scale={[1.1, 0.4, 0.6]} castShadow>
              <sphereGeometry args={[0.044, 14, 12]} />
              <Glossy color="#16a34a" roughness={0.32} />
            </mesh>
          </group>
        ))}

      {/* ==================== 2. LUSH CLUSTERED BERRY / GRAPE BUNCH ==================== */}
      {shape === "berry" && (
        <group>
          {[
            [0, -0.11, 0, 0.075],
            [-0.065, -0.03, 0.045, 0.08],
            [0.065, -0.03, 0.045, 0.08],
            [0, -0.02, -0.06, 0.08],
            [-0.08, 0.065, -0.01, 0.082],
            [0.08, 0.065, -0.01, 0.082],
            [0, 0.075, 0.065, 0.084],
          ].map(([bx, by, bz, br], idx) => (
            <mesh key={idx} position={[bx, by, bz]} castShadow>
              <sphereGeometry args={[br, 16, 14]} />
              <Glossy color={color} clearcoat={1} />
            </mesh>
          ))}
          {/* Green Leafy Calyx Crown & Stem */}
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              position={[0, 0.155, 0]}
              rotation={[0.35, (i * Math.PI) / 2, 0]}
              scale={[1.2, 0.35, 0.55]}
            >
              <sphereGeometry args={[0.065, 12, 10]} />
              <Glossy color="#16a34a" />
            </mesh>
          ))}
          <mesh position={[0, 0.19, 0]}>
            <cylinderGeometry args={[0.014, 0.018, 0.07, 8]} />
            <Matte color="#15803d" />
          </mesh>
        </group>
      )}

      {/* ==================== 3. CURVED 3D GOLDEN BANANA BUNCH ==================== */}
      {shape === "banana" && (
        <group position={[0, 0.02, 0]} rotation={[0.15, 0.35, 0]}>
          {[-0.055, 0, 0.055].map((offset, idx) => (
            <group key={idx} position={[offset, idx === 1 ? 0.015 : 0, Math.abs(offset) * 0.3]} rotation={[0, offset * 2.2, 0]}>
              <mesh rotation={[0, 0, -Math.PI * 0.22]} castShadow>
                <torusGeometry args={[0.165, 0.042, 14, 24, Math.PI * 0.72]} />
                <Glossy color={color} roughness={0.32} />
              </mesh>
              <mesh position={[-0.105, -0.125, 0]}>
                <sphereGeometry args={[0.022, 10, 10]} />
                <Matte color="#451a03" />
              </mesh>
            </group>
          ))}
          {/* Greenish-Brown Bunch Crown Stem */}
          <RoundedBox args={[0.13, 0.055, 0.065]} radius={0.02} position={[0.11, 0.145, 0.01]} rotation={[0, 0, -0.35]} castShadow>
            <Glossy color="#65a30d" roughness={0.45} />
          </RoundedBox>
        </group>
      )}

      {/* ==================== 4. GABLE-TOP DAIRY MILK / YOGURT CARTON ==================== */}
      {shape === "carton" && (
        <group>
          <RoundedBox args={[0.24, 0.28, 0.22]} radius={0.025} position={[0, -0.03, 0]} castShadow>
            <Glossy color={color} />
          </RoundedBox>
          {/* Colored Bottom Band */}
          <RoundedBox args={[0.246, 0.08, 0.226]} radius={0.018} position={[0, -0.11, 0]}>
            <Glossy color={lower.includes("yogurt") ? "#ec4899" : "#38bdf8"} />
          </RoundedBox>
          {/* Gable Roof */}
          <mesh position={[0, 0.16, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.165, 0.12, 4]} />
            <Glossy color={lower.includes("yogurt") ? "#f472b6" : "#0284c7"} />
          </mesh>
          {/* Pour Spout Cap */}
          <mesh position={[0.045, 0.175, 0.045]} rotation={[0.35, 0, -0.25]} castShadow>
            <cylinderGeometry args={[0.026, 0.026, 0.038, 14]} />
            <Glossy color="#ef4444" />
          </mesh>
          {badgeTex && (
            <mesh position={[0, -0.01, 0.113]}>
              <planeGeometry args={[0.16, 0.16]} />
              <meshBasicMaterial map={badgeTex} transparent />
            </mesh>
          )}
        </group>
      )}

      {/* ==================== 5. GLOSSY SUPERMARKET BOTTLE / HONEY / JAM JAR ==================== */}
      {shape === "bottle" && (
        <group>
          <mesh position={[0, -0.04, 0]} castShadow>
            <cylinderGeometry args={[0.105, 0.115, 0.24, 22]} />
            <Glossy color={color} clearcoat={1} />
          </mesh>
          {/* Rounded Bottle Shoulder */}
          <mesh position={[0, 0.08, 0]} scale={[1, 0.65, 1]} castShadow>
            <sphereGeometry args={[0.105, 20, 16]} />
            <Glossy color={color} clearcoat={1} />
          </mesh>
          {/* Bottle Neck + Ribbed Screw Cap */}
          <mesh position={[0, 0.15, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.052, 0.08, 16]} />
            <Glossy color={color} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.045, 18]} />
            <Glossy color="#dc2626" />
          </mesh>
          {/* Wrap-Around White Label Band */}
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.113, 0.117, 0.11, 22]} />
            <Glossy color="#fffbeb" roughness={0.35} />
          </mesh>
          {badgeTex && (
            <mesh position={[0, -0.04, 0.118]}>
              <planeGeometry args={[0.1, 0.1]} />
              <meshBasicMaterial map={badgeTex} transparent />
            </mesh>
          )}
        </group>
      )}

      {/* ==================== 6. METALLIC RIM SOUP / SODA CAN ==================== */}
      {shape === "can" && (
        <group>
          <mesh position={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[0.115, 0.115, 0.27, 24]} />
            <Glossy color={color} clearcoat={1} />
          </mesh>
          {/* Brushed Chrome Top & Bottom Rims + Pull Tab */}
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.022, 24]} />
            <Chrome />
          </mesh>
          <mesh position={[0, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.022, 24]} />
            <Chrome />
          </mesh>
          <mesh position={[0.02, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.026, 0.006, 8, 16]} />
            <Chrome />
          </mesh>
          {/* Cream Label Stripe */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.118, 0.118, 0.11, 24]} />
            <Glossy color="#fffbeb" />
          </mesh>
          {badgeTex && (
            <mesh position={[0, 0, 0.12]}>
              <planeGeometry args={[0.1, 0.1]} />
              <meshBasicMaterial map={badgeTex} transparent />
            </mesh>
          )}
        </group>
      )}

      {/* ==================== 7. RETAIL CEREAL / CHEESE / FRIES / SANDWICH BOX ==================== */}
      {shape === "box" &&
        (lower.includes("fries") ? (
          <group>
            <RoundedBox args={[0.22, 0.2, 0.13]} radius={0.025} position={[0, -0.05, 0]} castShadow>
              <Glossy color="#dc2626" />
            </RoundedBox>
            {[-0.06, -0.03, 0, 0.03, 0.06].map((fx, idx) => (
              <RoundedBox
                key={idx}
                args={[0.026, 0.18, 0.026]}
                radius={0.006}
                position={[fx, 0.09 + (idx % 2) * 0.02, (idx % 3 - 1) * 0.02]}
                rotation={[0, 0, fx * -0.6]}
                castShadow
              >
                <Glossy color="#facc15" roughness={0.4} />
              </RoundedBox>
            ))}
          </group>
        ) : lower.includes("cheese") ? (
          <group rotation={[0, 0.35, 0]}>
            {/* Sculpted Swiss Cheese Wedge with Cheese Holes */}
            <mesh position={[0, -0.02, 0]} rotation={[0, Math.PI / 6, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 0.16, 3]} />
              <Glossy color="#facc15" roughness={0.38} />
            </mesh>
            {[
              [-0.04, 0.065, 0.03],
              [0.05, 0.065, -0.02],
              [0, -0.01, 0.09],
            ].map(([hx, hy, hz], idx) => (
              <mesh key={idx} position={[hx, hy, hz]}>
                <sphereGeometry args={[0.024, 12, 12]} />
                <Matte color="#d97706" />
              </mesh>
            ))}
          </group>
        ) : lower.includes("sandwich") ? (
          <group>
            <RoundedBox args={[0.26, 0.045, 0.24]} radius={0.015} position={[0, -0.06, 0]} castShadow>
              <Matte color="#fde68a" />
            </RoundedBox>
            <RoundedBox args={[0.27, 0.028, 0.25]} radius={0.01} position={[0, -0.02, 0]}>
              <Glossy color="#22c55e" />
            </RoundedBox>
            <RoundedBox args={[0.25, 0.028, 0.23]} radius={0.01} position={[0, 0.01, 0]}>
              <Glossy color="#ef4444" />
            </RoundedBox>
            <RoundedBox args={[0.26, 0.022, 0.24]} radius={0.008} position={[0, 0.035, 0]}>
              <Glossy color="#facc15" />
            </RoundedBox>
            <RoundedBox args={[0.26, 0.05, 0.24]} radius={0.018} position={[0, 0.072, 0]} castShadow>
              <Matte color="#f59e0b" />
            </RoundedBox>
          </group>
        ) : (
          <group>
            <RoundedBox args={[0.26, 0.32, 0.14]} radius={0.026} position={[0, 0, 0]} castShadow>
              <Glossy color={color} clearcoat={0.9} />
            </RoundedBox>
            {/* Contrasting Top Box Lid Banner */}
            <RoundedBox args={[0.266, 0.065, 0.146]} radius={0.02} position={[0, 0.13, 0]}>
              <Glossy color="#facc15" />
            </RoundedBox>
            {badgeTex && (
              <mesh position={[0, -0.02, 0.073]}>
                <planeGeometry args={[0.18, 0.18]} />
                <meshBasicMaterial map={badgeTex} transparent />
              </mesh>
            )}
          </group>
        ))}

      {/* ==================== 8. ARTISAN GOLDEN BAKERY BREAD LOAF ==================== */}
      {shape === "loaf" && (
        <group>
          <RoundedBox args={[0.3, 0.14, 0.18]} radius={0.045} position={[0, -0.04, 0]} castShadow>
            <Matte color="#f59e0b" roughness={0.68} />
          </RoundedBox>
          <mesh position={[0, 0.04, 0]} scale={[1.38, 0.62, 0.85]} castShadow>
            <sphereGeometry args={[0.115, 22, 16]} />
            <Matte color="#d97706" roughness={0.62} />
          </mesh>
          {/* 3 Scored Golden Bakery Crust Slashes */}
          {[-0.065, 0, 0.065].map((sx, idx) => (
            <RoundedBox
              key={idx}
              args={[0.022, 0.02, 0.095]}
              radius={0.008}
              position={[sx, 0.105, 0]}
              rotation={[0, 0.35, 0]}
            >
              <Matte color="#fef3c7" />
            </RoundedBox>
          ))}
          {/* Paper Bakery Belly Band */}
          <RoundedBox args={[0.09, 0.165, 0.19]} radius={0.02} position={[0, -0.02, 0]}>
            <Glossy color="#ef4444" roughness={0.4} />
          </RoundedBox>
        </group>
      )}

      {/* ==================== 9. STAND-UP CRINKLE SNACK POUCH / POPCORN TUB ==================== */}
      {shape === "bag" &&
        (lower.includes("popcorn") ? (
          <group>
            <mesh position={[0, -0.04, 0]} castShadow>
              <cylinderGeometry args={[0.125, 0.095, 0.22, 20]} />
              <Glossy color="#ef4444" />
            </mesh>
            {[
              [0, 0.09, 0],
              [-0.055, 0.08, 0.04],
              [0.055, 0.08, 0.04],
              [-0.045, 0.085, -0.045],
              [0.045, 0.085, -0.045],
              [0, 0.13, 0.02],
            ].map(([px, py, pz], idx) => (
              <mesh key={idx} position={[px, py, pz]} castShadow>
                <sphereGeometry args={[0.048, 12, 12]} />
                <Matte color={idx % 2 === 0 ? "#fef9c3" : "#fde047"} roughness={0.75} />
              </mesh>
            ))}
          </group>
        ) : (
          <group>
            {/* Pillowed Stand-Up Snack Pouch + Top & Bottom Heat-Seal Crimps */}
            <RoundedBox args={[0.23, 0.26, 0.11]} radius={0.045} position={[0, 0, 0]} castShadow>
              <Glossy color={color} clearcoat={0.95} />
            </RoundedBox>
            <RoundedBox args={[0.25, 0.032, 0.04]} radius={0.01} position={[0, 0.145, 0]} castShadow>
              <Glossy color="#f59e0b" />
            </RoundedBox>
            <RoundedBox args={[0.25, 0.028, 0.04]} radius={0.01} position={[0, -0.14, 0]}>
              <Glossy color="#f59e0b" />
            </RoundedBox>
            {badgeTex && (
              <mesh position={[0, 0, 0.058]}>
                <planeGeometry args={[0.15, 0.15]} />
                <meshBasicMaterial map={badgeTex} transparent />
              </mesh>
            )}
          </group>
        ))}

      {/* ==================== 10. CRISP GARDEN CARROT WITH LEAFY GREEN TOP ==================== */}
      {shape === "cone" && (
        <group rotation={[0, 0, 0.22]}>
          {/* Plump Tapered Carrot Root Pointing Downward */}
          <mesh position={[0, -0.03, 0]} rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[0.095, 0.3, 20]} />
            <Glossy color={color} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.11, 0]} scale={[1, 0.55, 1]} castShadow>
            <sphereGeometry args={[0.094, 18, 14]} />
            <Glossy color={color} roughness={0.35} />
          </mesh>
          {/* 3 Feathery Green Leaf Fronds */}
          {[-0.35, 0, 0.35].map((tilt, idx) => (
            <mesh
              key={idx}
              position={[tilt * 0.08, 0.2, 0]}
              rotation={[0, 0, -tilt]}
              scale={[0.45, 1.35, 0.45]}
              castShadow
            >
              <sphereGeometry args={[0.058, 12, 10]} />
              <Glossy color="#16a34a" />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== 11. COOKIES / MUFFINS / HOT DOGS / FRESH ROLLS ==================== */}
      {shape === "cylinder" &&
        (lower.includes("cookie") ? (
          <group>
            {/* Two Stacked Chunky Chocolate-Chip Cookies */}
            {[
              [-0.03, -0.03, 0.02, 0.1],
              [0.03, 0.035, -0.01, -0.15],
            ].map(([cx, cy, cz, rotZ], cIdx) => (
              <group key={cIdx} position={[cx, cy, cz]} rotation={[0.35, 0, rotZ]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.13, 0.135, 0.042, 22]} />
                  <Matte color="#d97706" roughness={0.72} />
                </mesh>
                {[
                  [-0.05, 0.024, 0.03],
                  [0.04, 0.024, 0.04],
                  [0.01, 0.024, -0.05],
                  [-0.04, 0.024, -0.04],
                  [0.06, 0.024, -0.02],
                ].map(([px, py, pz], pIdx) => (
                  <mesh key={pIdx} position={[px, py, pz]}>
                    <sphereGeometry args={[0.018, 10, 10]} />
                    <Glossy color="#3b1806" roughness={0.3} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        ) : lower.includes("muffin") ? (
          <group>
            <mesh position={[0, -0.06, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.085, 0.14, 18]} />
              <Matte color="#fbcfe8" />
            </mesh>
            <mesh position={[0, 0.05, 0]} scale={[1.12, 0.78, 1.12]} castShadow>
              <sphereGeometry args={[0.125, 20, 16]} />
              <Matte color="#b45309" roughness={0.65} />
            </mesh>
            {[-0.04, 0.04, 0].map((bx, idx) => (
              <mesh key={idx} position={[bx, 0.12, idx === 2 ? 0.04 : -0.02]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <Glossy color="#1d4ed8" />
              </mesh>
            ))}
          </group>
        ) : lower.includes("hot dog") ? (
          <group rotation={[0.2, 0.25, 0]}>
            <RoundedBox args={[0.3, 0.09, 0.15]} radius={0.045} position={[0, -0.01, 0]} castShadow>
              <Matte color="#f59e0b" />
            </RoundedBox>
            <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.038, 0.24, 10, 16]} />
              <Glossy color="#dc2626" roughness={0.35} />
            </mesh>
            <RoundedBox args={[0.24, 0.016, 0.022]} radius={0.008} position={[0, 0.072, 0]}>
              <Glossy color="#facc15" />
            </RoundedBox>
          </group>
        ) : (
          <group rotation={[0, 0.2, 0.12]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.082, 0.18, 12, 20]} />
              <Glossy color={color} roughness={0.36} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.086, 0.086, 0.07, 20]} />
              <Glossy color="#fef3c7" />
            </mesh>
          </group>
        ))}

      {/* ==================== 12. LAYERED GARDEN LEAFY GREENS ROSETTE ==================== */}
      {shape === "leaf" && (
        <group>
          <mesh position={[0, -0.02, 0]} castShadow>
            <sphereGeometry args={[0.1, 16, 14]} />
            <Glossy color="#bbf7d0" roughness={0.4} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const ang = (idx * Math.PI * 2) / 6;
            return (
              <group key={idx} rotation={[0, ang, 0]}>
                <mesh
                  position={[0, 0.02, 0.095]}
                  rotation={[0.52, 0, 0]}
                  scale={[1.05, 1.35, 0.35]}
                  castShadow
                >
                  <sphereGeometry args={[0.095, 14, 12]} />
                  <Glossy color={idx % 2 === 0 ? color : "#22c55e"} roughness={0.38} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* ==================== 13. 6-PACK FARM FRESH EGG CARTON ==================== */}
      {shape === "egg" && (
        <group>
          <RoundedBox args={[0.3, 0.065, 0.2]} radius={0.022} position={[0, -0.05, 0]} castShadow>
            <Matte color="#fde68a" roughness={0.78} />
          </RoundedBox>
          {[
            [-0.085, -0.045],
            [0, -0.045],
            [0.085, -0.045],
            [-0.085, 0.045],
            [0, 0.045],
            [0.085, 0.045],
          ].map(([ex, ez], idx) => (
            <mesh key={idx} position={[ex, 0.015, ez]} scale={[0.95, 1.28, 0.95]} castShadow>
              <sphereGeometry args={[0.038, 16, 14]} />
              <Glossy color={idx % 2 === 0 ? "#fffbeb" : "#fed7aa"} roughness={0.3} />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== 14. GLAZED SPRINKLE DONUT / GOLDEN BAGEL ==================== */}
      {shape === "donut" && (
        <group rotation={[0.68, 0, 0]}>
          {/* Golden Bakery Dough Base */}
          <mesh castShadow>
            <torusGeometry args={[0.125, 0.058, 16, 28]} />
            <Matte color="#d97706" roughness={0.62} />
          </mesh>
          {/* Glossy Icing Glaze Layer */}
          <mesh position={[0, 0, 0.018]}>
            <torusGeometry args={[0.125, 0.05, 14, 28]} />
            <Glossy color={lower.includes("bagel") ? "#f59e0b" : color} clearcoat={1} />
          </mesh>
          {/* Colorful 3D Sprinkles / Seeds */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const ang = (i * Math.PI * 2) / 8;
            const sprinkleColors = ["#ef4444", "#38bdf8", "#facc15", "#4ade80"];
            return (
              <RoundedBox
                key={i}
                args={[0.032, 0.012, 0.012]}
                radius={0.005}
                position={[Math.cos(ang) * 0.125, Math.sin(ang) * 0.125, 0.068]}
                rotation={[0, 0, ang + 0.5]}
              >
                <Glossy
                  color={
                    lower.includes("bagel")
                      ? "#fef3c7"
                      : sprinkleColors[i % sprinkleColors.length]
                  }
                />
              </RoundedBox>
            );
          })}
        </group>
      )}

      {/* ==================== 15. HOT CHEESY PEPPERONI PIZZA ==================== */}
      {shape === "pizza" && (
        <group rotation={[0.55, 0, 0]}>
          {/* Golden Crust Rim */}
          <mesh castShadow>
            <cylinderGeometry args={[0.195, 0.195, 0.036, 28]} />
            <Matte color="#d97706" roughness={0.62} />
          </mesh>
          {/* Melted Golden Mozzarella-Cheddar Layer */}
          <mesh position={[0, 0.016, 0]}>
            <cylinderGeometry args={[0.168, 0.168, 0.018, 26]} />
            <Glossy color="#fde047" roughness={0.35} />
          </mesh>
          {/* Rich Pepperoni Rounds & Green Basil Bits */}
          {[
            [-0.07, 0.05],
            [0.07, 0.04],
            [0, -0.075],
            [-0.06, -0.05],
            [0.06, -0.055],
            [0, 0.02],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 0.028, pz]}>
              <cylinderGeometry args={[0.028, 0.028, 0.01, 14]} />
              <Glossy color={color} roughness={0.35} />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== 16. DOUBLE-SCOOP WAFFLE CONE ICE CREAM & CHERRY ==================== */}
      {shape === "ice" && (
        <group>
          {/* Golden Waffle Cone Pointing Downward + Waffle Collar */}
          <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[0.092, 0.22, 18]} />
            <Matte color="#d97706" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.088, 0.018, 10, 20]} />
            <Matte color="#b45309" />
          </mesh>
          {/* First Creamy Scoop */}
          <mesh position={[0, 0.075, 0]} castShadow>
            <sphereGeometry args={[0.105, 20, 16]} />
            <Glossy color={color} roughness={0.35} />
          </mesh>
          {/* Second Vanilla/Berry Swirl Scoop + Glossy Red Cherry on Top */}
          <mesh position={[0, 0.175, 0]} castShadow>
            <sphereGeometry args={[0.082, 18, 14]} />
            <Glossy color="#fffbeb" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.26, 0]} castShadow>
            <sphereGeometry args={[0.028, 12, 12]} />
            <Glossy color="#e11d48" clearcoat={1} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function ShelfLabel({
  word,
  side = -1,
  onTrigger,
}: {
  word: string;
  /** -1 = left shelf, +1 = right shelf */
  side?: -1 | 1;
  onTrigger?: () => void;
}) {
  const texture = useMemo(() => {
    const W = 768;
    const H = 192;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.clearRect(0, 0, W, H);

    // Crisp wide supermarket shelf tag with bold amber border & generous inner padding
    ctx.fillStyle = "#fffef7";
    ctx.beginPath();
    ctx.roundRect(10, 12, W - 20, H - 24, 34);
    ctx.fill();

    ctx.lineWidth = 12;
    ctx.strokeStyle = "#f59e0b";
    ctx.beginPath();
    ctx.roundRect(10, 12, W - 20, H - 24, 34);
    ctx.stroke();

    // Auto-fit font size so 100% of the complete product spelling always fits with wide margins!
    const maxTextWidth = W - 96;
    let fontSize = 96;
    ctx.font = `900 ${fontSize}px sans-serif`;
    while (fontSize > 44 && ctx.measureText(word).width > maxTextWidth) {
      fontSize -= 4;
      ctx.font = `900 ${fontSize}px sans-serif`;
    }

    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(word, W / 2, H / 2 + 3);

    const next = new THREE.CanvasTexture(canvas);
    next.colorSpace = THREE.SRGBColorSpace;
    next.anisotropy = 4;
    next.needsUpdate = true;
    return next;
  }, [word]);

  useEffect(() => {
    return () => texture?.dispose();
  }, [texture]);

  if (!texture) return null;

  // Suspended cleanly below its own plank (y = -0.155) and out in front of the shelf rail (zero wood/item clipping on any letter!)
  return (
    <mesh
      position={[-side * 0.46, -0.155, 0.16]}
      rotation={[-0.05, -side * 0.48, 0]}
      onClick={
        onTrigger
          ? (e) => {
              e.stopPropagation();
              onTrigger();
            }
          : undefined
      }
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <planeGeometry args={[1.04, 0.26]} />
      <meshBasicMaterial map={texture} transparent />
    </mesh>
  );
}
