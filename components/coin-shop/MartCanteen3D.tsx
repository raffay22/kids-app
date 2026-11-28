"use client";

import { memo, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import PremiumToyModel from "@/components/coin-shop/PremiumToyModel";
import {
  CANTEEN_MENU_ITEMS,
  type SponsorProductConfig,
} from "@/utils/martSponsors";

interface MartCanteen3DProps {
  servedItems: SponsorProductConfig[];
  serverSpeech: string;
  onTapServer: () => void;
  onTapServedFood: (item: SponsorProductConfig) => void;
}

const CanteenFloor = memo(function CanteenFloor() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cols = 18;
  const rows = 14;

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dummy.position.set(-4.5 + c * 0.52, 0, -3.6 + r * 0.52);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        color.set((r + c) % 2 === 0 ? "#fff7ed" : "#fed7aa");
        mesh.setColorAt(idx, color);
        idx++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, cols * rows]} receiveShadow>
      <planeGeometry args={[0.51, 0.51]} />
      <meshStandardMaterial roughness={0.38} metalness={0.05} />
    </instancedMesh>
  );
});

/**
 * Friendly 3D Canteen Server / Chef Character who waves and asks:
 * "What would you like today? Give me your order!"
 */
const CanteenServer3D = memo(function CanteenServer3D({
  speech,
  onTap,
}: {
  speech: string;
  onTap: () => void;
}) {
  return (
    <group position={[0, 0, -1.65]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
      >
        {/* Legs & Shoes */}
        <RoundedBox args={[0.15, 0.52, 0.15]} radius={0.06} position={[-0.14, 0.26, 0]} castShadow>
          <meshStandardMaterial color="#1e293b" />
        </RoundedBox>
        <RoundedBox args={[0.15, 0.52, 0.15]} radius={0.06} position={[0.14, 0.26, 0]} castShadow>
          <meshStandardMaterial color="#1e293b" />
        </RoundedBox>

        {/* Chef Shirt + Crisp Red Canteen Apron */}
        <RoundedBox args={[0.52, 0.62, 0.32]} radius={0.12} position={[0, 0.8, 0]} castShadow>
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.44, 0.52, 0.34]} radius={0.06} position={[0, 0.74, 0.02]} castShadow>
          <meshStandardMaterial color="#dc2626" roughness={0.65} />
        </RoundedBox>

        {/* Calm Natural Resting Arms & Hands */}
        <RoundedBox args={[0.13, 0.44, 0.13]} radius={0.06} position={[-0.33, 0.8, 0.04]} rotation={[0, 0, 0.12]} castShadow>
          <meshStandardMaterial color="#ffffff" />
        </RoundedBox>
        <mesh position={[-0.36, 0.56, 0.05]}>
          <sphereGeometry args={[0.07, 14, 14]} />
          <meshStandardMaterial color="#f1b896" />
        </mesh>

        <RoundedBox args={[0.13, 0.44, 0.13]} radius={0.06} position={[0.33, 0.8, 0.04]} rotation={[0, 0, -0.12]} castShadow>
          <meshStandardMaterial color="#ffffff" />
        </RoundedBox>
        <mesh position={[0.36, 0.56, 0.05]}>
          <sphereGeometry args={[0.07, 14, 14]} />
          <meshStandardMaterial color="#f1b896" />
        </mesh>

        {/* Smiling Chef Head + Tall White Puffy Chef Hat */}
        <mesh position={[0, 1.32, 0.02]} castShadow>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color="#f1b896" roughness={0.65} />
        </mesh>
        <mesh position={[-0.08, 1.35, 0.23]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.08, 1.35, 0.23]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {/* Chef Toque Hat */}
        <mesh position={[0, 1.54, 0.01]} castShadow>
          <cylinderGeometry args={[0.21, 0.2, 0.16, 22]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 1.68, 0.01]} scale={[1.15, 0.8, 1.15]} castShadow>
          <sphereGeometry args={[0.22, 20, 20]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Speech Bubble Above the Server */}
      <Html position={[0, 2.15, 0]} center distanceFactor={8} zIndexRange={[20, 0]}>
        <button
          type="button"
          onClick={onTap}
          className="min-w-[210px] max-w-[280px] rounded-2xl border-2 border-amber-400 bg-white/95 px-3.5 py-2 text-center text-xs font-extrabold text-slate-800 shadow-xl"
        >
          👨‍🍳 {speech}
        </button>
      </Html>
    </group>
  );
});

/**
 * Round 3D Cafe Dining Table + Colorful Kids Cafe Chairs
 */
function CafeDiningTable({
  position,
  chairColor,
}: {
  position: [number, number, number];
  chairColor: string;
}) {
  return (
    <group position={position}>
      {/* Central Pedestal Base & Column */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[0.38, 0.42, 0.06, 24]} />
        <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.72, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.25} />
      </mesh>
      {/* Round Glossy Cafe Tabletop (top at y = 0.77) */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 0.86, 0.06, 32]} />
        <meshStandardMaterial color="#fffbeb" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <torusGeometry args={[0.87, 0.025, 12, 36]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>

      {/* Left & Right Cafe Chairs */}
      {[-1.02, 1.02].map((cx, idx) => (
        <group
          key={idx}
          position={[cx, 0, 0]}
          rotation={[0, cx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <RoundedBox args={[0.46, 0.06, 0.46]} radius={0.03} position={[0, 0.44, 0]} castShadow>
            <meshStandardMaterial color={chairColor} />
          </RoundedBox>
          <RoundedBox args={[0.46, 0.48, 0.06]} radius={0.04} position={[0, 0.7, -0.2]} castShadow>
            <meshStandardMaterial color={chairColor} />
          </RoundedBox>
          {[
            [-0.18, 0.22, -0.18],
            [0.18, 0.22, -0.18],
            [-0.18, 0.22, 0.18],
            [0.18, 0.22, 0.18],
          ].map(([lx, ly, lz], li) => (
            <mesh key={li} position={[lx, ly, lz]} castShadow>
              <cylinderGeometry args={[0.025, 0.02, 0.44, 10]} />
              <meshStandardMaterial color="#475569" metalness={0.5} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * Friendly 3D Seated Cafe Diner enjoying snacks at a side table!
 */
function SeatedCafeGuest({
  position,
  facingY,
  shirtColor,
  hairColor,
  skinColor = "#f1b896",
}: {
  position: [number, number, number];
  facingY: number;
  shirtColor: string;
  hairColor: string;
  skinColor?: string;
}) {
  return (
    <group position={position} rotation={[0, facingY, 0]}>
      {/* Seated Thighs & Lower Legs on the Chair */}
      <RoundedBox args={[0.28, 0.12, 0.34]} radius={0.05} position={[0, 0.5, 0.06]} castShadow>
        <meshStandardMaterial color="#334155" />
      </RoundedBox>
      <RoundedBox args={[0.11, 0.34, 0.11]} radius={0.04} position={[-0.08, 0.28, 0.2]} castShadow>
        <meshStandardMaterial color="#334155" />
      </RoundedBox>
      <RoundedBox args={[0.11, 0.34, 0.11]} radius={0.04} position={[0.08, 0.28, 0.2]} castShadow>
        <meshStandardMaterial color="#334155" />
      </RoundedBox>

      {/* Torso */}
      <RoundedBox args={[0.38, 0.48, 0.24]} radius={0.1} position={[0, 0.78, -0.02]} castShadow>
        <meshStandardMaterial color={shirtColor} roughness={0.65} />
      </RoundedBox>

      {/* Arms resting forward toward the cafe table */}
      <RoundedBox
        args={[0.1, 0.32, 0.1]}
        radius={0.04}
        position={[-0.22, 0.82, 0.12]}
        rotation={[-0.85, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color={shirtColor} />
      </RoundedBox>
      <RoundedBox
        args={[0.1, 0.32, 0.1]}
        radius={0.04}
        position={[0.22, 0.82, 0.12]}
        rotation={[-0.85, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color={shirtColor} />
      </RoundedBox>

      {/* Smiling Head + Hair */}
      <mesh position={[0, 1.18, 0]} castShadow>
        <sphereGeometry args={[0.19, 22, 22]} />
        <meshStandardMaterial color={skinColor} roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.25, -0.03]} scale={[1.06, 0.92, 1.08]} castShadow>
        <sphereGeometry args={[0.19, 20, 20]} />
        <meshStandardMaterial color={hairColor} roughness={0.8} />
      </mesh>
      <mesh position={[-0.065, 1.2, 0.17]}>
        <sphereGeometry args={[0.024, 10, 10]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.065, 1.2, 0.17]}>
        <sphereGeometry args={[0.024, 10, 10]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

export default function MartCanteen3D({
  servedItems,
  serverSpeech,
  onTapServer,
  onTapServedFood,
}: MartCanteen3DProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 3.65, 5.95], fov: 48, near: 0.1, far: 80 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
    >
      <color attach="background" args={["#fef3c7"]} />
      <hemisphereLight args={["#fffdf4", "#cbd5e1", 0.95]} />
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[6, 11, 7]}
        intensity={1.55}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
      />
      <ContactShadows position={[0, 0.005, 0]} opacity={0.42} scale={14} blur={2.1} far={6} />

      <CanteenFloor />

      {/* Back Canteen Wall + Striped Red & Gold Cafe Awning */}
      <RoundedBox args={[9.4, 3.6, 0.22]} radius={0.03} position={[0, 1.8, -3.4]} receiveShadow>
        <meshStandardMaterial color="#fff1f2" roughness={0.85} />
      </RoundedBox>
      {Array.from({ length: 11 }, (_, idx) => (
        <RoundedBox
          key={idx}
          args={[0.82, 0.34, 0.85]}
          radius={0.06}
          position={[-4.1 + idx * 0.82, 3.22, -2.95]}
          rotation={[0.32, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color={idx % 2 === 0 ? "#dc2626" : "#fef08a"} />
        </RoundedBox>
      ))}

      {/* Canteen Service Counter & Sponsor-Ready Brand Showcase Cooler */}
      <RoundedBox args={[5.2, 1.02, 0.92]} radius={0.06} position={[0, 0.51, -2.55]} castShadow receiveShadow>
        <meshStandardMaterial color="#f59e0b" roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[5.35, 0.09, 1.02]} radius={0.03} position={[0, 1.05, -2.55]} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </RoundedBox>

      {/* Sponsor-Ready Chilled Display Showcase on Left Back Wall (Dairy, Biscuits, Chocolates!) */}
      <group position={[-3.35, 0, -2.65]}>
        <RoundedBox args={[1.65, 2.25, 0.72]} radius={0.07} position={[0, 1.12, 0]} castShadow>
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </RoundedBox>
        {[0.58, 1.18, 1.74].map((sy, sIdx) => (
          <RoundedBox key={sIdx} args={[1.48, 0.05, 0.62]} radius={0.01} position={[0, sy, 0.04]}>
            <meshStandardMaterial color="#e0f2fe" />
          </RoundedBox>
        ))}
        {/* Live 3D Sponsor Showcase Products Inside Cooler */}
        {CANTEEN_MENU_ITEMS.slice(0, 6).map((prod, idx) => {
          const row = Math.floor(idx / 2);
          const col = idx % 2;
          return (
            <group
              key={prod.id}
              position={[-0.34 + col * 0.68, 0.68 + row * 0.58, 0.12]}
            >
              <PremiumToyModel
                kind={prod.packageStyle}
                color={prod.primaryColor}
                accent={prod.accentColor}
                scale={0.78}
              />
            </group>
          );
        })}
      </group>

      {/* Warm Glowing Pizza & Bakery Oven on Right Back Wall */}
      <group position={[3.35, 0, -2.65]}>
        <RoundedBox args={[1.65, 2.15, 0.78]} radius={0.08} position={[0, 1.08, 0]} castShadow>
          <meshStandardMaterial color="#c2410c" roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[1.05, 0.68, 0.2]} radius={0.28} position={[0, 1.12, 0.34]}>
          <meshStandardMaterial color="#292524" />
        </RoundedBox>
        <mesh position={[0, 0.96, 0.38]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Friendly 3D Canteen Server Asking for the Kid's Order! */}
      <CanteenServer3D speech={serverSpeech} onTap={onTapServer} />

      {/* ==================== 3 REAL 3D CAFE DINING TABLES & CHAIRS ==================== */}
      {/* CENTER TABLE: Left 100% EMPTY & RESERVED for the kid playing the game! */}
      <CafeDiningTable position={[0, 0, 0.95]} chairColor="#ec4899" />

      {/* LEFT SIDE TABLE: Cozy family/friends seated enjoying pizza & juice! */}
      <CafeDiningTable position={[-2.65, 0, 0.35]} chairColor="#38bdf8" />
      <SeatedCafeGuest
        position={[-3.67, 0, 0.35]}
        facingY={Math.PI / 2}
        shirtColor="#6366f1"
        hairColor="#3b2314"
      />
      <SeatedCafeGuest
        position={[-1.63, 0, 0.35]}
        facingY={-Math.PI / 2}
        shirtColor="#f43f5e"
        hairColor="#5c2c16"
        skinColor="#f4bfa0"
      />
      <group position={[-2.78, 0.84, 0.35]}>
        <PremiumToyModel kind="pizza-box" color="#ea580c" accent="#fde047" scale={0.95} />
      </group>
      <group position={[-2.42, 0.84, 0.25]}>
        <PremiumToyModel kind="juice-box" color="#f97316" accent="#22c55e" scale={0.85} />
      </group>

      {/* RIGHT SIDE TABLE: Friendly guests seated enjoying milk & cream biscuits! */}
      <CafeDiningTable position={[2.65, 0, 0.35]} chairColor="#22c55e" />
      <SeatedCafeGuest
        position={[1.63, 0, 0.35]}
        facingY={Math.PI / 2}
        shirtColor="#0ea5e9"
        hairColor="#1e293b"
      />
      <SeatedCafeGuest
        position={[3.67, 0, 0.35]}
        facingY={-Math.PI / 2}
        shirtColor="#f59e0b"
        hairColor="#78350f"
        skinColor="#e6ab8a"
      />
      <group position={[2.5, 0.84, 0.35]}>
        <PremiumToyModel kind="biscuit-pack" color="#eab308" accent="#dc2626" scale={0.95} />
      </group>
      <group position={[2.82, 0.84, 0.26]}>
        <PremiumToyModel kind="milk-carton" color="#dc2626" accent="#fef08a" scale={0.85} />
      </group>

      {/* Served 3D Food, Pizza, Milk, Biscuits & Chocolates Placed Right on the Kid's Center Table! */}
      {servedItems.slice(-4).map((item, idx) => {
        const offsets: [number, number][] = [
          [0, 0.14],
          [-0.36, -0.18],
          [0.36, -0.18],
          [0, -0.34],
        ];
        const [ox, oz] = offsets[idx % offsets.length];
        return (
          <group
            key={`${item.id}-${idx}`}
            position={[ox, 0.84, 0.95 + oz]}
            onClick={(e) => {
              e.stopPropagation();
              onTapServedFood(item);
            }}
          >
            <PremiumToyModel
              kind={item.packageStyle}
              color={item.primaryColor}
              accent={item.accentColor}
              scale={1.08}
            />
          </group>
        );
      })}
    </Canvas>
  );
}
