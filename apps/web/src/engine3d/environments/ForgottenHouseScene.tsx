import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ColliderBox } from "../collision";
import { PROTOTYPE_CLUES, type PrototypeClue } from "../prototypeClues";

export interface ActivePrompt {
  kind: "clue" | "door" | "npc";
  id: string;
  label: string;
  clue?: PrototypeClue;
  npcSlotIndex?: number;
}

interface ForgottenHouseSceneProps {
  playerPosRef: MutableRefObject<THREE.Vector3>;
  discoveredClueIds: string[];
  drawerOpen: boolean;
  cellarDoorUnlocked: boolean;
  cellarDoorOpen: boolean;
  hasCellarKey: boolean;
  onActivePromptChange: (prompt: ActivePrompt | null) => void;
}

const CELLAR_DOOR_POS = new THREE.Vector3(2.8, 1.2, -4.1);

export function getHouseColliders(cellarDoorOpen: boolean): ColliderBox[] {
  return [
    // Outer House Shell (16m x 16m, X: -7.6..7.6, Z: -7.6..7.6)
    { id: "wall-north", minX: -8.2, maxX: 8.2, minZ: -8.2, maxZ: -7.5 },
    { id: "wall-south", minX: -8.2, maxX: 8.2, minZ: 7.5, maxZ: 8.2 },
    { id: "wall-west", minX: -8.2, maxX: -7.5, minZ: -8.2, maxZ: 8.2 },
    { id: "wall-east", minX: 7.5, maxX: 8.2, minZ: -8.2, maxZ: 8.2 },

    // Partition Wall separating Study & Locked Cellar Alcove (Z = -4.1, doorway gap at X: 1.9..3.7)
    { id: "partition-left", minX: -7.6, maxX: 1.85, minZ: -4.35, maxZ: -3.85 },
    { id: "partition-right", minX: 3.75, maxX: 7.6, minZ: -4.35, maxZ: -3.85 },

    // Cellar Alcove Door Collider (disables when opened!)
    {
      id: "cellar-door-collider",
      minX: 1.85,
      maxX: 3.75,
      minZ: -4.35,
      maxZ: -3.85,
      enabled: !cellarDoorOpen,
    },

    // Archivist Study Desk
    { id: "study-desk", minX: -3.6, maxX: -0.7, minZ: -3.15, maxZ: -1.75 },
    // West Bookshelves
    { id: "bookshelf-west", minX: -7.5, maxX: -6.55, minZ: -2.6, maxZ: 3.4 },
    // Cellar Evidence Table
    { id: "cellar-table", minX: 1.9, maxX: 3.7, minZ: -6.7, maxZ: -5.5 },
    // Grandfather Clock (SE corner)
    { id: "grandfather-clock", minX: 5.5, maxX: 6.7, minZ: 4.5, maxZ: 5.7 },
    // Foyer Center Pedestal Table
    { id: "foyer-table", minX: -0.8, maxX: 0.8, minZ: 1.8, maxZ: 3.2 },
  ];
}

/**
 * Stylized Roblox-inspired 3D horror house for The Forgotten Town (Kestrel Hollow).
 * Features flickering lantern lighting, moonlight window beams, sliding desk drawer,
 * unlockable swinging cellar door, and proximity-detected evidence props.
 */
export function ForgottenHouseScene({
  playerPosRef,
  discoveredClueIds,
  drawerOpen,
  cellarDoorUnlocked,
  cellarDoorOpen,
  hasCellarKey,
  onActivePromptChange,
}: ForgottenHouseSceneProps) {
  const hangingLightRef = useRef<THREE.PointLight>(null);
  const deskLampRef = useRef<THREE.PointLight>(null);
  const pendulumRef = useRef<THREE.Mesh>(null);
  const drawerGroupRef = useRef<THREE.Group>(null);
  const doorPivotRef = useRef<THREE.Group>(null);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastPromptKey = useRef<string>("");

  const tempVec = useMemo(() => new THREE.Vector3(), []);

  // Ensure initial prompt clears cleanly on unmount
  useEffect(() => {
    return () => onActivePromptChange(null);
  }, [onActivePromptChange]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // 1. Subtle eerie horror lantern flicker
    if (hangingLightRef.current) {
      const flicker = 3.2 + Math.sin(t * 7.5) * 0.22 + Math.sin(t * 19.3) * 0.14;
      hangingLightRef.current.intensity = flicker;
    }
    if (deskLampRef.current) {
      deskLampRef.current.intensity = 2.6 + Math.sin(t * 5.2 + 1.2) * 0.15;
    }

    // 2. Grandfather clock swinging pendulum
    if (pendulumRef.current) {
      pendulumRef.current.rotation.z = Math.sin(t * 2.4) * 0.22;
    }

    // 3. Smooth sliding desk drawer animation
    if (drawerGroupRef.current) {
      const targetZ = drawerOpen ? 0.48 : 0;
      drawerGroupRef.current.position.z = THREE.MathUtils.lerp(
        drawerGroupRef.current.position.z,
        targetZ,
        Math.min(1, dt * 8),
      );
    }

    // 4. Smooth swinging cellar door animation
    if (doorPivotRef.current) {
      const targetRotY = cellarDoorOpen ? -1.45 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.y,
        targetRotY,
        Math.min(1, dt * 5),
      );
    }

    // 5. Gentle hover animation on clue discovery beacons
    beaconRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.y = 0.45 + Math.sin(t * 2.8 + idx) * 0.08;
      mesh.rotation.y = t * 1.4;
    });

    // 6. Proximity check against clues & cellar door (zero React overhead unless target changes)
    const p = playerPosRef.current;
    let bestPrompt: ActivePrompt | null = null;
    let bestDist = Infinity;

    // Check Cellar Door interaction
    const doorDist = Math.hypot(p.x - CELLAR_DOOR_POS.x, p.z - CELLAR_DOOR_POS.z);
    if (doorDist < 2.35) {
      bestDist = doorDist;
      bestPrompt = {
        kind: "door",
        id: "cellar-door",
        label: cellarDoorOpen
          ? "Close Cellar Door"
          : cellarDoorUnlocked
            ? "Open Cellar Alcove Door"
            : hasCellarKey
              ? "Unlock Cellar Door (Use Iron Key)"
              : "Try Locked Cellar Door",
      };
    }

    // Check interactive evidence objects
    for (const clue of PROTOTYPE_CLUES) {
      // Cassette is inside the locked cellar — only reachable once door is open or player is inside
      if (clue.requiresUnlockKey && !cellarDoorOpen && p.z > -4.2) continue;

      tempVec.set(clue.position[0], 0, clue.position[2]);
      const d = Math.hypot(p.x - tempVec.x, p.z - tempVec.z);
      if (d < clue.interactRadius && d < bestDist) {
        bestDist = d;
        const alreadyFound = discoveredClueIds.includes(clue.id);
        bestPrompt = {
          kind: "clue",
          id: clue.id,
          label: alreadyFound ? `Re-inspect ${clue.title}` : clue.promptLabel,
          clue,
        };
      }
    }

    const nextKey = bestPrompt ? `${bestPrompt.kind}:${bestPrompt.id}:${bestPrompt.label}` : "";
    if (nextKey !== lastPromptKey.current) {
      lastPromptKey.current = nextKey;
      onActivePromptChange(bestPrompt);
    }
  });

  const isFound = (id: string) => discoveredClueIds.includes(id);

  return (
    <group>
      {/* Atmospheric Fog & Ambient Moonlight */}
      <color attach="background" args={["#060911"]} />
      <fog attach="fog" args={["#060911", 6, 22]} />
      <ambientLight intensity={0.28} color="#8ba6d6" />

      {/* Cool Moonlight Beam Casting Shadows */}
      <directionalLight
        position={[6, 9, 5]}
        intensity={0.55}
        color="#93c5fd"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Hanging Study Chandelier Light */}
      <group position={[0, 4.3, 0.2]}>
        <mesh>
          <cylinderGeometry args={[0.04, 0.04, 1.1, 8]} />
          <meshStandardMaterial color="#27272a" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.58, 0]}>
          <boxGeometry args={[0.42, 0.32, 0.42]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#d97706"
            emissiveIntensity={1.8}
            roughness={0.25}
          />
        </mesh>
        <pointLight
          ref={hangingLightRef}
          position={[0, -0.75, 0]}
          color="#ffb75e"
          intensity={3.2}
          distance={14}
          decay={1.6}
          castShadow
        />
      </group>

      {/* Cellar Alcove Eerie Cold Blue Light */}
      <pointLight position={[2.8, 3.6, -6.0]} color="#60a5fa" intensity={2.1} distance={9} decay={1.8} />

      {/* Floor (Stylized Dark Oak Planks) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#1f1914" roughness={0.88} />
      </mesh>

      {/* Decorative Study Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.4, 0.015, 0.2]} receiveShadow>
        <planeGeometry args={[5.8, 4.2]} />
        <meshStandardMaterial color="#3c181d" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.4, 0.018, 0.2]}>
        <ringGeometry args={[1.35, 1.5, 4]} />
        <meshStandardMaterial color="#855b26" roughness={0.9} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.8, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#11131a" roughness={0.95} />
      </mesh>

      {/* Outer Walls */}
      <mesh position={[0, 2.4, -7.8]} receiveShadow>
        <boxGeometry args={[16, 4.8, 0.5]} />
        <meshStandardMaterial color="#1a1f2b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.4, 7.8]} receiveShadow>
        <boxGeometry args={[16, 4.8, 0.5]} />
        <meshStandardMaterial color="#1a1f2b" roughness={0.9} />
      </mesh>
      <mesh position={[-7.8, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.5, 4.8, 16]} />
        <meshStandardMaterial color="#1a1f2b" roughness={0.9} />
      </mesh>
      <mesh position={[7.8, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.5, 4.8, 16]} />
        <meshStandardMaterial color="#1a1f2b" roughness={0.9} />
      </mesh>

      {/* Tall Barred Moonlit Window on South-East Wall */}
      <group position={[7.52, 2.4, 2.5]}>
        <mesh>
          <boxGeometry args={[0.08, 2.4, 2.0]} />
          <meshStandardMaterial color="#38bdf8" emissive="#1d4ed8" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[-0.06, 0, 0]}>
          <boxGeometry args={[0.08, 2.45, 0.1]} />
          <meshStandardMaterial color="#0f1219" />
        </mesh>
        <mesh position={[-0.06, 0, 0]}>
          <boxGeometry args={[0.08, 0.1, 2.05]} />
          <meshStandardMaterial color="#0f1219" />
        </mesh>
      </group>

      {/* Cellar Partition Wall (Left & Right of Doorway + Lintel) */}
      <mesh position={[-2.9, 2.4, -4.1]} castShadow receiveShadow>
        <boxGeometry args={[9.4, 4.8, 0.42]} />
        <meshStandardMaterial color="#171b24" roughness={0.9} />
      </mesh>
      <mesh position={[5.7, 2.4, -4.1]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 4.8, 0.42]} />
        <meshStandardMaterial color="#171b24" roughness={0.9} />
      </mesh>
      <mesh position={[2.8, 3.85, -4.1]} castShadow>
        <boxGeometry args={[2.0, 1.9, 0.42]} />
        <meshStandardMaterial color="#171b24" roughness={0.9} />
      </mesh>

      {/* Interactive Swinging Cellar Archive Door (Hinged at X = 1.9, Z = -4.1) */}
      <group ref={doorPivotRef} position={[1.9, 0, -4.1]}>
        <mesh position={[0.9, 1.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 2.9, 0.18]} />
          <meshStandardMaterial color="#362419" roughness={0.82} />
        </mesh>
        {/* Iron Lock Plate */}
        <mesh position={[1.55, 1.35, 0.12]}>
          <boxGeometry args={[0.18, 0.3, 0.08]} />
          <meshStandardMaterial
            color={cellarDoorUnlocked ? "#22c55e" : "#ef4444"}
            emissive={cellarDoorUnlocked ? "#16a34a" : "#b91c1c"}
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>

      {/* Archivist Study Desk + Interactive Sliding Drawer */}
      <group position={[-2.15, 0, -2.45]}>
        {/* Tabletop */}
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.14, 1.3]} />
          <meshStandardMaterial color="#422c1d" roughness={0.75} />
        </mesh>
        {/* Left & Right Pedestals */}
        <mesh position={[-1.05, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.9, 1.15]} />
          <meshStandardMaterial color="#312015" roughness={0.82} />
        </mesh>
        <mesh position={[1.05, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.9, 1.15]} />
          <meshStandardMaterial color="#312015" roughness={0.82} />
        </mesh>

        {/* Warm Flickering Desk Lamp */}
        <group position={[-1.05, 1.0, -0.35]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.04, 0.12, 0.36, 8]} />
            <meshStandardMaterial color="#926c31" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <coneGeometry args={[0.24, 0.2, 8]} />
            <meshStandardMaterial color="#14532d" emissive="#166534" emissiveIntensity={0.6} />
          </mesh>
          <pointLight ref={deskLampRef} position={[0, 0.28, 0.15]} color="#ffd28a" intensity={2.6} distance={5.5} />
        </group>

        {/* CLUE 1: Torn 1986 Quarry Ledger sitting on Desk */}
        <group position={[-0.25, 1.02, -0.05]} rotation={[0, 0.18, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.52, 0.08, 0.38]} />
            <meshStandardMaterial color="#78350f" roughness={0.7} />
          </mesh>
          <mesh position={[0.02, 0.045, 0]}>
            <boxGeometry args={[0.46, 0.02, 0.33]} />
            <meshStandardMaterial color="#e7dcc4" roughness={0.9} />
          </mesh>
          {!isFound("clue-1986-ledger") && (
            <mesh
              ref={(el) => {
                beaconRefs.current[0] = el;
              }}
              position={[0, 0.45, 0]}
            >
              <octahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2} />
            </mesh>
          )}
        </group>

        {/* CLUE 2: Sliding Right Desk Drawer containing Brass Pocket Watch ('2052') */}
        <group ref={drawerGroupRef} position={[1.05, 0.65, 0.1]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.22, 0.96]} />
            <meshStandardMaterial color="#4a3121" roughness={0.78} />
          </mesh>
          {/* Brass Handle */}
          <mesh position={[0, 0, 0.51]}>
            <boxGeometry args={[0.18, 0.04, 0.05]} />
            <meshStandardMaterial color="#d99b43" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Pocket Watch inside Drawer */}
          <mesh position={[0, 0.12, 0.18]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.04, 16]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#d97706"
              emissiveIntensity={drawerOpen ? 1.5 : 0.4}
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>
          {!isFound("clue-2052-watch") && (
            <mesh
              ref={(el) => {
                beaconRefs.current[1] = el;
              }}
              position={[0, 0.45, 0.35]}
            >
              <octahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2} />
            </mesh>
          )}
        </group>
      </group>

      {/* CLUE 3: Framed 1986 Quarry Survey Photograph on East Wall */}
      <group position={[7.45, 2.0, -0.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.25, 0.92, 0.08]} />
          <meshStandardMaterial color="#3b2618" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.05, 0.72]} />
          <meshStandardMaterial color="#a8987e" roughness={0.85} />
        </mesh>
        {!isFound("clue-photo-1986") && (
          <mesh
            ref={(el) => {
              beaconRefs.current[2] = el;
            }}
            position={[0, 0.45, 0.35]}
          >
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={2} />
          </mesh>
        )}
      </group>

      {/* Cellar Archive Table + CLUE 4: Blackout Microcassette Recorder */}
      <group position={[2.8, 0, -6.1]}>
        <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.7, 0.12, 1.0]} />
          <meshStandardMaterial color="#27272a" roughness={0.7} metalness={0.35} />
        </mesh>
        <mesh position={[-0.72, 0.42, -0.38]}>
          <boxGeometry args={[0.1, 0.84, 0.1]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} />
        </mesh>
        <mesh position={[0.72, 0.42, -0.38]}>
          <boxGeometry args={[0.1, 0.84, 0.1]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} />
        </mesh>
        <mesh position={[-0.72, 0.42, 0.38]}>
          <boxGeometry args={[0.1, 0.84, 0.1]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} />
        </mesh>
        <mesh position={[0.72, 0.42, 0.38]}>
          <boxGeometry args={[0.1, 0.84, 0.1]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} />
        </mesh>

        {/* Microcassette Recorder */}
        <group position={[0, 0.98, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.1, 0.24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.5} />
          </mesh>
          <mesh position={[0.12, 0.06, 0.06]}>
            <boxGeometry args={[0.05, 0.03, 0.05]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} />
          </mesh>
          {!isFound("clue-cassette-tape") && (
            <mesh
              ref={(el) => {
                beaconRefs.current[3] = el;
              }}
              position={[0, 0.45, 0]}
            >
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={2.2} />
            </mesh>
          )}
        </group>
      </group>

      {/* Tall West Bookshelves */}
      <group position={[-7.05, 0, 0.4]}>
        <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 3.7, 5.8]} />
          <meshStandardMaterial color="#2b1d14" roughness={0.85} />
        </mesh>
        {[-1.8, -0.6, 0.6, 1.8].map((zOff, i) => (
          <mesh key={zOff} position={[0.35, 1.2 + (i % 2) * 0.9, zOff]} castShadow>
            <boxGeometry args={[0.25, 0.42, 0.85]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#7c2d12" : "#1e3a5f"}
              roughness={0.8}
            />
          </mesh>
        ))}
      </group>

      {/* Foyer Pedestal Table */}
      <group position={[0, 0, 2.5]}>
        <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.72, 0.1, 12]} />
          <meshStandardMaterial color="#3b2619" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.34, 0.8, 10]} />
          <meshStandardMaterial color="#2b1b12" roughness={0.82} />
        </mesh>
      </group>

      {/* Grandfather Clock (SE Corner) */}
      <group position={[6.1, 0, 5.1]} rotation={[0, -0.65, 0]}>
        <mesh position={[0, 1.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 3.3, 0.68]} />
          <meshStandardMaterial color="#2b1a10" roughness={0.78} />
        </mesh>
        {/* Clock Face */}
        <mesh position={[0, 2.65, 0.36]}>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 20]} />
          <meshStandardMaterial color="#e7dcc4" roughness={0.5} />
        </mesh>
        {/* Swinging Brass Pendulum */}
        <mesh ref={pendulumRef} position={[0, 1.45, 0.36]}>
          <boxGeometry args={[0.06, 0.9, 0.04]} />
          <meshStandardMaterial color="#d99b43" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
