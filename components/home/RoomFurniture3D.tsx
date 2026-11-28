"use client";

import { memo } from "react";
import { RoundedBox } from "@react-three/drei";
import PremiumToyModel from "@/components/coin-shop/PremiumToyModel";
import { SHOP_TOYS } from "@/utils/coinShop";
import type { RoomItemDef } from "@/utils/rooms/items";

interface RoomFurniture3DProps {
  item: RoomItemDef;
}

function Wood({ color = "#b45309" }: { color?: string }) {
  return <meshStandardMaterial color={color} roughness={0.62} metalness={0.04} />;
}

function Fabric({ color }: { color: string }) {
  return <meshStandardMaterial color={color} roughness={0.86} metalness={0.02} />;
}

function Gloss({ color }: { color: string }) {
  return <meshStandardMaterial color={color} roughness={0.28} metalness={0.12} />;
}

/**
 * Real 3D Three.js Furniture & Coin Mart Toy Renderer!
 * - All floor items have their feet planted cleanly at y = 0.
 * - All rug items lie flat on the floor around y = 0.015.
 * - All wall items have their back flush at z = 0 (mounted onto the 3D room wall).
 * - All Coin Mart toys reuse the exact sculpted 3D <PremiumToyModel> from /games/coin-shop!
 */
const RoomFurniture3D = memo(function RoomFurniture3D({
  item,
}: RoomFurniture3DProps) {
  // 1) Check if this item is one of the 60 sculpted 3D Coin Mart toys!
  const baseToyId = item.id.replace(/-r\d+-s\d+$/, "");
  const martToy = SHOP_TOYS.find((t) => t.id === baseToyId);

  if (martToy) {
    // Wall-mounted Mart items (e.g. Star Guitar, Rainbow Kite, Golden Wall Crest)
    if (item.slot === "wall") {
      return (
        <group position={[0, 0, 0.14]}>
          {/* Wooden Wall Plaque Backing so it mounts naturally onto the wall */}
          <RoundedBox args={[0.92, 0.92, 0.06]} radius={0.08} position={[0, 0, -0.08]} castShadow>
            <Wood color="#fef3c7" />
          </RoundedBox>
          <PremiumToyModel
            kind={martToy.kind}
            color={martToy.color}
            accent={martToy.accent}
            scale={0.85}
          />
        </group>
      );
    }

    const scaleBySize =
      item.size === "large" ? 1.38 : item.size === "medium" ? 1.12 : 0.88;

    return (
      <group position={[0, 0.36 * scaleBySize, 0]}>
        <PremiumToyModel
          kind={martToy.kind}
          color={martToy.color}
          accent={martToy.accent}
          scale={scaleBySize}
        />
      </group>
    );
  }

  // 2) Real Sculpted 3D Home Furniture Models (Feet anchored at y = 0!)
  switch (item.id) {
    case "demo-blue-sofa":
    case "demo-sunny-sofa": {
      const mainColor = item.id === "demo-blue-sofa" ? "#3b82f6" : "#f59e0b";
      const cushionColor = item.id === "demo-blue-sofa" ? "#60a5fa" : "#fbbf24";
      const pillowColor = item.id === "demo-blue-sofa" ? "#fde047" : "#fb7185";
      return (
        <group>
          {/* 4 Wooden Sofa Legs */}
          {[
            [-0.95, 0.08, -0.34],
            [0.95, 0.08, -0.34],
            [-0.95, 0.08, 0.34],
            [0.95, 0.08, 0.34],
          ].map(([lx, ly, lz], i) => (
            <mesh key={i} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.045, 0.035, 0.16, 12]} />
              <Wood color="#78350f" />
            </mesh>
          ))}
          {/* Base Frame */}
          <RoundedBox args={[2.16, 0.24, 0.88]} radius={0.07} position={[0, 0.26, 0]} castShadow receiveShadow>
            <Fabric color={mainColor} />
          </RoundedBox>
          {/* Two Plush Seat Cushions */}
          <RoundedBox args={[0.9, 0.18, 0.74]} radius={0.07} position={[-0.46, 0.44, 0.05]} castShadow receiveShadow>
            <Fabric color={cushionColor} />
          </RoundedBox>
          <RoundedBox args={[0.9, 0.18, 0.74]} radius={0.07} position={[0.46, 0.44, 0.05]} castShadow receiveShadow>
            <Fabric color={cushionColor} />
          </RoundedBox>
          {/* Tufted Backrest */}
          <RoundedBox args={[2.14, 0.62, 0.24]} radius={0.1} position={[0, 0.68, -0.32]} castShadow receiveShadow>
            <Fabric color={mainColor} />
          </RoundedBox>
          {/* Left & Right Rolled Armrests */}
          <RoundedBox args={[0.24, 0.44, 0.88]} radius={0.1} position={[-1.02, 0.52, 0]} castShadow>
            <Fabric color={mainColor} />
          </RoundedBox>
          <RoundedBox args={[0.24, 0.44, 0.88]} radius={0.1} position={[1.02, 0.52, 0]} castShadow>
            <Fabric color={mainColor} />
          </RoundedBox>
          {/* Cozy Throw Pillows */}
          <RoundedBox
            args={[0.32, 0.32, 0.14]}
            radius={0.08}
            position={[-0.76, 0.64, -0.1]}
            rotation={[0.15, 0.25, -0.15]}
            castShadow
          >
            <Fabric color={pillowColor} />
          </RoundedBox>
          <RoundedBox
            args={[0.32, 0.32, 0.14]}
            radius={0.08}
            position={[0.76, 0.64, -0.1]}
            rotation={[0.15, -0.25, 0.15]}
            castShadow
          >
            <Fabric color="#ffffff" />
          </RoundedBox>
        </group>
      );
    }

    case "demo-cozy-armchair":
      return (
        <group>
          {[
            [-0.42, 0.08, -0.34],
            [0.42, 0.08, -0.34],
            [-0.42, 0.08, 0.34],
            [0.42, 0.08, 0.34],
          ].map(([lx, ly, lz], i) => (
            <mesh key={i} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.04, 0.03, 0.16, 12]} />
              <Wood color="#78350f" />
            </mesh>
          ))}
          <RoundedBox args={[1.08, 0.24, 0.88]} radius={0.08} position={[0, 0.26, 0]} castShadow receiveShadow>
            <Fabric color="#ec4899" />
          </RoundedBox>
          <RoundedBox args={[0.78, 0.18, 0.72]} radius={0.07} position={[0, 0.44, 0.05]} castShadow>
            <Fabric color="#f9a8d4" />
          </RoundedBox>
          <RoundedBox args={[1.06, 0.62, 0.24]} radius={0.1} position={[0, 0.68, -0.32]} castShadow>
            <Fabric color="#ec4899" />
          </RoundedBox>
          <RoundedBox args={[0.22, 0.44, 0.86]} radius={0.09} position={[-0.48, 0.52, 0]} castShadow>
            <Fabric color="#db2777" />
          </RoundedBox>
          <RoundedBox args={[0.22, 0.44, 0.86]} radius={0.09} position={[0.48, 0.52, 0]} castShadow>
            <Fabric color="#db2777" />
          </RoundedBox>
        </group>
      );

    case "demo-bookshelf": {
      const bookColors = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];
      return (
        <group>
          {/* Back Panel */}
          <RoundedBox args={[1.36, 1.76, 0.06]} radius={0.02} position={[0, 0.88, -0.2]} castShadow receiveShadow>
            <Wood color="#92400e" />
          </RoundedBox>
          {/* Left & Right Side Uprights */}
          <RoundedBox args={[0.08, 1.76, 0.46]} radius={0.02} position={[-0.64, 0.88, 0]} castShadow>
            <Wood color="#b45309" />
          </RoundedBox>
          <RoundedBox args={[0.08, 1.76, 0.46]} radius={0.02} position={[0.64, 0.88, 0]} castShadow>
            <Wood color="#b45309" />
          </RoundedBox>
          {/* 4 Shelves + Top Crown */}
          {[0.08, 0.52, 0.96, 1.38, 1.74].map((sy, idx) => (
            <RoundedBox key={idx} args={[1.36, 0.06, 0.46]} radius={0.02} position={[0, sy, 0]} castShadow receiveShadow>
              <Wood color="#d97706" />
            </RoundedBox>
          ))}
          {/* Colorful Standing 3D Books on Shelves */}
          {[0.26, 0.7, 1.14].map((rowY, rIdx) =>
            Array.from({ length: 6 }, (_, bIdx) => (
              <RoundedBox
                key={`${rIdx}-${bIdx}`}
                args={[0.09, 0.28 - (bIdx % 2) * 0.04, 0.3]}
                radius={0.015}
                position={[-0.44 + bIdx * 0.16, rowY, 0.02]}
                castShadow
              >
                <Gloss color={bookColors[(rIdx * 3 + bIdx) % bookColors.length]} />
              </RoundedBox>
            )),
          )}
        </group>
      );
    }

    case "demo-rainbow-rug":
      return (
        <group position={[0, 0.01, 0]}>
          {[
            { r: 1.35, y: 0.004, c: "#f43f5e" },
            { r: 1.12, y: 0.008, c: "#fb923c" },
            { r: 0.88, y: 0.012, c: "#facc15" },
            { r: 0.64, y: 0.016, c: "#4ade80" },
            { r: 0.4, y: 0.02, c: "#38bdf8" },
          ].map((ring, idx) => (
            <mesh key={idx} position={[0, ring.y, 0]} scale={[1.35, 1, 0.95]} receiveShadow>
              <cylinderGeometry args={[ring.r, ring.r, 0.015, 36]} />
              <Fabric color={ring.c} />
            </mesh>
          ))}
        </group>
      );

    case "demo-cloud-rug":
      return (
        <group position={[0, 0.012, 0]}>
          {[
            [0, 0, 0.95],
            [-0.65, 0.08, 0.68],
            [0.65, 0.08, 0.68],
            [-0.35, -0.25, 0.62],
            [0.35, -0.25, 0.62],
          ].map(([cx, cz, cr], idx) => (
            <mesh key={idx} position={[cx, 0.008, cz]} receiveShadow>
              <cylinderGeometry args={[cr, cr, 0.022, 28]} />
              <Fabric color={idx === 0 ? "#e0f2fe" : "#ffffff"} />
            </mesh>
          ))}
        </group>
      );

    case "demo-star-rug":
      return (
        <group position={[0, 0.012, 0]}>
          <mesh position={[0, 0.006, 0]} scale={[1.25, 1, 1]} receiveShadow>
            <cylinderGeometry args={[1.1, 1.1, 0.02, 36]} />
            <Fabric color="#fef3c7" />
          </mesh>
          <mesh position={[0, 0.014, 0]} scale={[1.25, 1, 1]} receiveShadow>
            <cylinderGeometry args={[0.92, 0.92, 0.018, 36]} />
            <Fabric color="#fde68a" />
          </mesh>
          <mesh position={[0, 0.022, 0]} rotation={[0, 0.3, 0]} receiveShadow>
            <cylinderGeometry args={[0.48, 0.48, 0.018, 5]} />
            <Fabric color="#f59e0b" />
          </mesh>
        </group>
      );

    case "demo-warm-lamp":
      return (
        <group>
          {/* Weighted Brass Base */}
          <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.3, 0.08, 24]} />
            <Gloss color="#d97706" />
          </mesh>
          {/* Tall Brass Pole */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.04, 1.44, 16]} />
            <Gloss color="#f59e0b" />
          </mesh>
          {/* Glowing Fabric Shade */}
          <mesh position={[0, 1.48, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.4, 0.42, 24]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#fbbf24"
              emissiveIntensity={0.85}
              roughness={0.5}
            />
          </mesh>
          <pointLight position={[0, 1.38, 0]} color="#fde68a" intensity={1.2} distance={4.5} />
        </group>
      );

    case "demo-leafy-plant":
      return (
        <group>
          {/* Terracotta Pot */}
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.19, 0.44, 20]} />
            <Wood color="#ea580c" />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.29, 0.29, 0.07, 20]} />
            <Wood color="#c2410c" />
          </mesh>
          {/* Soil */}
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.03, 18]} />
            <Wood color="#451a03" />
          </mesh>
          {/* Lush 3D Leaves */}
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const angle = (idx * Math.PI * 2) / 6;
            return (
              <group key={idx} position={[0, 0.48, 0]} rotation={[0, angle, 0]}>
                <RoundedBox
                  args={[0.16, 0.42, 0.04]}
                  radius={0.06}
                  position={[0, 0.22, 0.16]}
                  rotation={[0.48, 0, 0]}
                  castShadow
                >
                  <Gloss color={idx % 2 === 0 ? "#16a34a" : "#22c55e"} />
                </RoundedBox>
              </group>
            );
          })}
        </group>
      );

    case "demo-toy-box":
      return (
        <group>
          <RoundedBox args={[1.05, 0.56, 0.64]} radius={0.06} position={[0, 0.28, 0]} castShadow receiveShadow>
            <Wood color="#8b5cf6" />
          </RoundedBox>
          <RoundedBox args={[1.1, 0.12, 0.68]} radius={0.05} position={[0, 0.58, 0]} castShadow>
            <Wood color="#f59e0b" />
          </RoundedBox>
          {/* Gold Clasp */}
          <RoundedBox args={[0.16, 0.14, 0.06]} radius={0.03} position={[0, 0.52, 0.34]} castShadow>
            <Gloss color="#fde047" />
          </RoundedBox>
        </group>
      );

    case "demo-coffee-table":
      return (
        <group>
          {[
            [-0.58, 0.2, -0.3],
            [0.58, 0.2, -0.3],
            [-0.58, 0.2, 0.3],
            [0.58, 0.2, 0.3],
          ].map(([lx, ly, lz], idx) => (
            <mesh key={idx} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.04, 0.03, 0.4, 12]} />
              <Wood color="#78350f" />
            </mesh>
          ))}
          <RoundedBox args={[1.45, 0.09, 0.82]} radius={0.04} position={[0, 0.43, 0]} castShadow receiveShadow>
            <Wood color="#d97706" />
          </RoundedBox>
        </group>
      );

    case "demo-kitchen-table":
      return (
        <group>
          {[
            [-0.78, 0.34, -0.42],
            [0.78, 0.34, -0.42],
            [-0.78, 0.34, 0.42],
            [0.78, 0.34, 0.42],
          ].map(([lx, ly, lz], idx) => (
            <mesh key={idx} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.045, 0.035, 0.68, 12]} />
              <Wood color="#92400e" />
            </mesh>
          ))}
          <RoundedBox args={[1.85, 0.1, 1.05]} radius={0.04} position={[0, 0.7, 0]} castShadow receiveShadow>
            <Wood color="#f59e0b" />
          </RoundedBox>
          {/* Two Cute Kitchen Stools */}
          {[-0.5, 0.5].map((sx, i) => (
            <group key={i} position={[sx, 0, 0.72]}>
              <mesh position={[0, 0.22, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.06, 0.44, 12]} />
                <Wood color="#78350f" />
              </mesh>
              <mesh position={[0, 0.45, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.24, 0.07, 20]} />
                <Fabric color={i === 0 ? "#38bdf8" : "#fb7185"} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case "demo-kitchen-counter":
      return (
        <group>
          <RoundedBox args={[2.1, 0.88, 0.78]} radius={0.05} position={[0, 0.44, 0]} castShadow receiveShadow>
            <Wood color="#a7f3d0" />
          </RoundedBox>
          <RoundedBox args={[2.18, 0.08, 0.84]} radius={0.03} position={[0, 0.9, 0]} castShadow receiveShadow>
            <Wood color="#d97706" />
          </RoundedBox>
          {/* Stainless Sink Basin & Faucet */}
          <RoundedBox args={[0.62, 0.04, 0.48]} radius={0.02} position={[-0.45, 0.94, 0]}>
            <Gloss color="#cbd5e1" />
          </RoundedBox>
          <mesh position={[-0.45, 1.08, -0.2]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.28, 12]} />
            <Gloss color="#94a3b8" />
          </mesh>
        </group>
      );

    case "demo-kitchen-stove":
      return (
        <group>
          {/* Retro Red/Cream Oven Body */}
          <RoundedBox args={[1.08, 0.88, 0.78]} radius={0.06} position={[0, 0.44, 0]} castShadow receiveShadow>
            <Gloss color="#f87171" />
          </RoundedBox>
          {/* White Stovetop */}
          <RoundedBox args={[1.12, 0.06, 0.82]} radius={0.03} position={[0, 0.9, 0]} castShadow receiveShadow>
            <Gloss color="#f8fafc" />
          </RoundedBox>
          {/* Oven Window & Handle */}
          <RoundedBox args={[0.76, 0.44, 0.04]} radius={0.04} position={[0, 0.38, 0.39]}>
            <Gloss color="#1e293b" />
          </RoundedBox>
          <RoundedBox args={[0.8, 0.05, 0.06]} radius={0.02} position={[0, 0.68, 0.41]} castShadow>
            <Gloss color="#e2e8f0" />
          </RoundedBox>
          {/* 4 Burner Rings + Cute Cooking Pot */}
          {[
            [-0.28, -0.18],
            [0.28, -0.18],
            [-0.28, 0.18],
            [0.28, 0.18],
          ].map(([bx, bz], idx) => (
            <mesh key={idx} position={[bx, 0.94, bz]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.02, 20]} />
              <Gloss color="#334155" />
            </mesh>
          ))}
          <mesh position={[-0.28, 1.04, 0.18]} castShadow>
            <cylinderGeometry args={[0.15, 0.14, 0.18, 20]} />
            <Gloss color="#fbbf24" />
          </mesh>
        </group>
      );

    case "demo-kitchen-cabinet":
      return (
        <group>
          <RoundedBox args={[1.28, 1.82, 0.62]} radius={0.06} position={[0, 0.91, 0]} castShadow receiveShadow>
            <Wood color="#d97706" />
          </RoundedBox>
          {/* Upper Glass Pantry Doors */}
          <RoundedBox args={[0.52, 0.78, 0.05]} radius={0.03} position={[-0.29, 1.34, 0.31]}>
            <Gloss color="#e0f2fe" />
          </RoundedBox>
          <RoundedBox args={[0.52, 0.78, 0.05]} radius={0.03} position={[0.29, 1.34, 0.31]}>
            <Gloss color="#e0f2fe" />
          </RoundedBox>
          {/* Lower Wooden Cupboard Doors */}
          <RoundedBox args={[0.52, 0.74, 0.05]} radius={0.03} position={[-0.29, 0.48, 0.31]} castShadow>
            <Wood color="#fef3c7" />
          </RoundedBox>
          <RoundedBox args={[0.52, 0.74, 0.05]} radius={0.03} position={[0.29, 0.48, 0.31]} castShadow>
            <Wood color="#fef3c7" />
          </RoundedBox>
        </group>
      );

    case "demo-play-table":
      return (
        <group>
          {[
            [-0.56, 0.24, -0.36],
            [0.56, 0.24, -0.36],
            [-0.56, 0.24, 0.36],
            [0.56, 0.24, 0.36],
          ].map(([lx, ly, lz], idx) => (
            <mesh key={idx} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.045, 0.04, 0.48, 14]} />
              <Gloss color={idx % 2 === 0 ? "#38bdf8" : "#f43f5e"} />
            </mesh>
          ))}
          <RoundedBox args={[1.42, 0.09, 0.96]} radius={0.06} position={[0, 0.5, 0]} castShadow receiveShadow>
            <Gloss color="#fde047" />
          </RoundedBox>
        </group>
      );

    case "demo-bean-bag":
      return (
        <group>
          <mesh position={[0, 0.28, 0]} scale={[1.15, 0.72, 1.15]} castShadow receiveShadow>
            <sphereGeometry args={[0.48, 22, 18]} />
            <Fabric color="#facc15" />
          </mesh>
          <mesh position={[0, 0.46, -0.18]} scale={[0.85, 0.75, 0.65]} castShadow>
            <sphereGeometry args={[0.36, 18, 16]} />
            <Fabric color="#f59e0b" />
          </mesh>
        </group>
      );

    case "demo-play-tent":
      return (
        <group>
          <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
            <coneGeometry args={[0.92, 1.64, 5]} />
            <Fabric color="#ddd6fe" />
          </mesh>
          <mesh position={[0, 0.03, 0]} receiveShadow>
            <cylinderGeometry args={[0.88, 0.88, 0.05, 24]} />
            <Fabric color="#fbcfe8" />
          </mesh>
          <mesh position={[0, 1.68, 0]}>
            <sphereGeometry args={[0.09, 14, 14]} />
            <Wood color="#f59e0b" />
          </mesh>
        </group>
      );

    case "demo-retro-fridge":
      return (
        <group>
          <RoundedBox args={[0.96, 1.88, 0.84]} radius={0.09} position={[0, 0.94, 0]} castShadow receiveShadow>
            <Gloss color="#7dd3fc" />
          </RoundedBox>
          {/* Freezer Divider Line */}
          <RoundedBox args={[0.98, 0.03, 0.86]} radius={0.01} position={[0, 1.28, 0]}>
            <Gloss color="#ffffff" />
          </RoundedBox>
          {/* Chrome Handles */}
          <RoundedBox args={[0.05, 0.34, 0.06]} radius={0.02} position={[-0.32, 1.52, 0.44]} castShadow>
            <Gloss color="#f8fafc" />
          </RoundedBox>
          <RoundedBox args={[0.05, 0.48, 0.06]} radius={0.02} position={[-0.32, 0.88, 0.44]} castShadow>
            <Gloss color="#f8fafc" />
          </RoundedBox>
        </group>
      );

    case "demo-kitchen-shelf":
      return (
        <group position={[0, 0, 0.14]}>
          <RoundedBox args={[1.25, 0.08, 0.32]} radius={0.02} position={[0, -0.14, 0]} castShadow>
            <Wood color="#d97706" />
          </RoundedBox>
          {/* 4 Cute Spice & Honey Jars */}
          {[-0.4, -0.14, 0.14, 0.4].map((jx, idx) => {
            const jarColors = ["#f43f5e", "#facc15", "#38bdf8", "#4ade80"];
            return (
              <group key={idx} position={[jx, 0.04, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.09, 0.09, 0.24, 16]} />
                  <Gloss color={jarColors[idx]} />
                </mesh>
                <mesh position={[0, 0.14, 0]}>
                  <cylinderGeometry args={[0.095, 0.095, 0.05, 16]} />
                  <Wood color="#78350f" />
                </mesh>
              </group>
            );
          })}
        </group>
      );

    case "demo-cozy-bed":
      return (
        <group>
          {/* 4 Wooden Bed Legs */}
          {[
            [-0.78, 0.1, -0.92],
            [0.78, 0.1, -0.92],
            [-0.78, 0.1, 0.92],
            [0.78, 0.1, 0.92],
          ].map(([lx, ly, lz], idx) => (
            <mesh key={idx} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.05, 0.04, 0.2, 12]} />
              <Wood color="#92400e" />
            </mesh>
          ))}
          {/* Wooden Bed Frame */}
          <RoundedBox args={[1.74, 0.22, 2.04]} radius={0.05} position={[0, 0.24, 0]} castShadow receiveShadow>
            <Wood color="#d97706" />
          </RoundedBox>
          {/* Tall Cozy Headboard */}
          <RoundedBox args={[1.76, 0.96, 0.14]} radius={0.08} position={[0, 0.62, -0.96]} castShadow>
            <Wood color="#b45309" />
          </RoundedBox>
          {/* White Mattress + Pastel Pink Quilt Blanket */}
          <RoundedBox args={[1.62, 0.2, 1.88]} radius={0.07} position={[0, 0.42, 0.02]} castShadow receiveShadow>
            <Fabric color="#ffffff" />
          </RoundedBox>
          <RoundedBox args={[1.64, 0.21, 1.28]} radius={0.08} position={[0, 0.43, 0.32]} castShadow receiveShadow>
            <Fabric color="#f472b6" />
          </RoundedBox>
          {/* Two Plump Pillows */}
          <RoundedBox args={[0.64, 0.16, 0.4]} radius={0.08} position={[-0.4, 0.56, -0.64]} castShadow>
            <Fabric color="#fef3c7" />
          </RoundedBox>
          <RoundedBox args={[0.64, 0.16, 0.4]} radius={0.08} position={[0.4, 0.56, -0.64]} castShadow>
            <Fabric color="#e0f2fe" />
          </RoundedBox>
        </group>
      );

    case "demo-dressing-vanity":
      return (
        <group>
          {/* 4 Vanity Legs */}
          {[
            [-0.52, 0.3, -0.24],
            [0.52, 0.3, -0.24],
            [-0.52, 0.3, 0.24],
            [0.52, 0.3, 0.24],
          ].map(([lx, ly, lz], idx) => (
            <mesh key={idx} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.035, 0.028, 0.6, 12]} />
              <Wood color="#fbcfe8" />
            </mesh>
          ))}
          {/* Vanity Tabletop with Drawer */}
          <RoundedBox args={[1.22, 0.16, 0.62]} radius={0.04} position={[0, 0.64, 0]} castShadow receiveShadow>
            <Gloss color="#fdf2f8" />
          </RoundedBox>
          {/* Oval Glowing Dressing Mirror */}
          <RoundedBox args={[0.76, 0.82, 0.07]} radius={0.36} position={[0, 1.12, -0.24]} castShadow>
            <Gloss color="#f472b6" />
          </RoundedBox>
          <RoundedBox args={[0.62, 0.68, 0.08]} radius={0.3} position={[0, 1.12, -0.23]}>
            <meshStandardMaterial color="#e0f2fe" metalness={0.55} roughness={0.12} />
          </RoundedBox>
          {/* Cute Pink Dressing Stool in front */}
          <mesh position={[0, 0.18, 0.52]} castShadow>
            <cylinderGeometry args={[0.04, 0.06, 0.36, 12]} />
            <Wood color="#f9a8d4" />
          </mesh>
          <mesh position={[0, 0.38, 0.52]} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.08, 20]} />
            <Fabric color="#ec4899" />
          </mesh>
        </group>
      );

    case "demo-wardrobe":
      return (
        <group>
          <RoundedBox args={[1.38, 1.88, 0.68]} radius={0.06} position={[0, 0.94, 0]} castShadow receiveShadow>
            <Wood color="#818cf8" />
          </RoundedBox>
          {/* Double Closet Doors */}
          <RoundedBox args={[0.6, 1.66, 0.05]} radius={0.03} position={[-0.32, 0.94, 0.34]} castShadow>
            <Gloss color="#e0e7ff" />
          </RoundedBox>
          <RoundedBox args={[0.6, 1.66, 0.05]} radius={0.03} position={[0.32, 0.94, 0.34]} castShadow>
            <Gloss color="#e0e7ff" />
          </RoundedBox>
          {/* Gold Door Knobs */}
          <mesh position={[-0.08, 0.94, 0.39]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <Gloss color="#facc15" />
          </mesh>
          <mesh position={[0.08, 0.94, 0.39]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <Gloss color="#facc15" />
          </mesh>
        </group>
      );

    case "demo-nightstand":
      return (
        <group>
          <RoundedBox args={[0.62, 0.52, 0.52]} radius={0.05} position={[0, 0.26, 0]} castShadow receiveShadow>
            <Wood color="#f59e0b" />
          </RoundedBox>
          <RoundedBox args={[0.48, 0.18, 0.04]} radius={0.02} position={[0, 0.32, 0.26]}>
            <Gloss color="#fef3c7" />
          </RoundedBox>
          {/* Mini Cozy Night Lamp on top */}
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.07, 0.16, 14]} />
            <Wood color="#b45309" />
          </mesh>
          <mesh position={[0, 0.76, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.2, 0.22, 18]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={0.9} />
          </mesh>
        </group>
      );

    case "demo-wall-clock":
      return (
        <group position={[0, 0, 0.05]}>
          {/* Wooden Clock Rim */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.08, 32]} />
            <Wood color="#4f46e5" />
          </mesh>
          {/* White Clock Face */}
          <mesh position={[0, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 0.02, 32]} />
            <Gloss color="#ffffff" />
          </mesh>
          {/* Clock Hands */}
          <RoundedBox args={[0.035, 0.2, 0.02]} radius={0.01} position={[0, 0.07, 0.06]}>
            <Gloss color="#1e293b" />
          </RoundedBox>
          <RoundedBox
            args={[0.16, 0.035, 0.02]}
            radius={0.01}
            position={[0.06, 0, 0.06]}
          >
            <Gloss color="#ef4444" />
          </RoundedBox>
        </group>
      );

    case "demo-picture-frames":
    default:
      return (
        <group position={[0, 0, 0.05]}>
          {/* Frame 1: Sunny Landscape */}
          <group position={[-0.36, 0.04, 0]}>
            <RoundedBox args={[0.58, 0.68, 0.06]} radius={0.03} castShadow>
              <Wood color="#b45309" />
            </RoundedBox>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[0.46, 0.56]} />
              <meshStandardMaterial color="#bae6fd" />
            </mesh>
            <mesh position={[0.1, 0.14, 0.04]}>
              <circleGeometry args={[0.08, 20]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
            <mesh position={[0, -0.14, 0.04]}>
              <planeGeometry args={[0.46, 0.24]} />
              <meshStandardMaterial color="#4ade80" />
            </mesh>
          </group>

          {/* Frame 2: Cozy Heart Art */}
          <group position={[0.36, -0.04, 0]}>
            <RoundedBox args={[0.52, 0.58, 0.06]} radius={0.03} castShadow>
              <Wood color="#e11d48" />
            </RoundedBox>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[0.4, 0.46]} />
              <meshStandardMaterial color="#ffe4e6" />
            </mesh>
            <mesh position={[0, 0.02, 0.04]}>
              <circleGeometry args={[0.12, 24]} />
              <meshStandardMaterial color="#fb7185" />
            </mesh>
          </group>
        </group>
      );
  }
});

export default RoomFurniture3D;
