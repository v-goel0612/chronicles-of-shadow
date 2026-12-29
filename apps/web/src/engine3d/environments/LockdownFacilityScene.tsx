import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ColliderBox } from "../collision";
import { LOCKDOWN_CLUES } from "../lockdownClues";
import type { ActivePrompt } from "./ForgottenHouseScene";

interface LockdownFacilitySceneProps {
  playerPosRef: MutableRefObject<THREE.Vector3>;
  discoveredClueIds: string[];
  drawerOpen: boolean;
  cellarDoorUnlocked: boolean;
  cellarDoorOpen: boolean;
  hasCellarKey: boolean;
  onActivePromptChange: (prompt: ActivePrompt | null) => void;
}

const BLAST_DOOR_POS = new THREE.Vector3(2.8, 1.2, -4.1);

export function getLockdownColliders(blastDoorOpen: boolean): ColliderBox[] {
  return [
    // Outer Steel Facility Shell (16m x 16m)
    { id: "wall-north", minX: -8.2, maxX: 8.2, minZ: -8.2, maxZ: -7.5 },
    { id: "wall-south", minX: -8.2, maxX: 8.2, minZ: 7.5, maxZ: 8.2 },
    { id: "wall-west", minX: -8.2, maxX: -7.5, minZ: -8.2, maxZ: 8.2 },
    { id: "wall-east", minX: 7.5, maxX: 8.2, minZ: -8.2, maxZ: 8.2 },

    // Reinforced Wing Zero Glass Gallery Wall (Z = -4.1, blast doorway gap X: 1.9..3.7)
    { id: "glass-wall-left", minX: -7.6, maxX: 1.85, minZ: -4.35, maxZ: -3.85 },
    { id: "glass-wall-right", minX: 3.75, maxX: 7.6, minZ: -4.35, maxZ: -3.85 },

    // Motorized Wing Zero Steel Blast Door
    {
      id: "blast-door-collider",
      minX: 1.85,
      maxX: 3.75,
      minZ: -4.35,
      maxZ: -3.85,
      enabled: !blastDoorOpen,
    },

    // Security Dispatch & Chemistry Console
    { id: "dispatch-console", minX: -3.6, maxX: -0.7, minZ: -3.15, maxZ: -1.75 },
    // West Cryo-Storage Racks
    { id: "cryo-racks-west", minX: -7.5, maxX: -6.55, minZ: -2.6, maxZ: 3.4 },
    // Wing Zero Biosafety Lab Table
    { id: "wing-zero-table", minX: 1.9, maxX: 3.7, minZ: -6.7, maxZ: -5.5 },
    // Generator Relay Pillar (SE corner)
    { id: "generator-pillar", minX: 5.5, maxX: 6.7, minZ: 4.5, maxZ: 5.7 },
    // Central Quarantine Triage Bench
    { id: "triage-bench", minX: -0.8, maxX: 0.8, minZ: 1.8, maxZ: 3.2 },
  ];
}

/**
 * Stylized Roblox-inspired 3D horror facility for Theme 2: The Last Lockdown
 * (Meridian Bio-Academy East Wing & Biosafety Wing Zero).
 * Features pulsing red emergency lights, panning CCTV cameras, reinforced glass gallery,
 * sliding containment locker, and motorized steel blast door.
 */
export function LockdownFacilityScene({
  playerPosRef,
  discoveredClueIds,
  drawerOpen,
  cellarDoorUnlocked,
  cellarDoorOpen,
  hasCellarKey,
  onActivePromptChange,
}: LockdownFacilitySceneProps) {
  const emergencyLightRef = useRef<THREE.PointLight>(null);
  const cctvCameraRef = useRef<THREE.Group>(null);
  const lockerDrawerRef = useRef<THREE.Group>(null);
  const blastDoorRef = useRef<THREE.Mesh>(null);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastPromptKey = useRef<string>("");

  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    return () => onActivePromptChange(null);
  }, [onActivePromptChange]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // 1. Pulsing crimson emergency lockdown alert light
    if (emergencyLightRef.current) {
      emergencyLightRef.current.intensity = 1.8 + (0.5 + 0.5 * Math.sin(t * 3.4)) * 2.6;
    }

    // 2. Slowly panning overhead CCTV security camera
    if (cctvCameraRef.current) {
      cctvCameraRef.current.rotation.y = Math.sin(t * 0.75) * 0.65;
    }

    // 3. Sliding chemistry containment locker drawer
    if (lockerDrawerRef.current) {
      const targetZ = drawerOpen ? 0.48 : 0;
      lockerDrawerRef.current.position.z = THREE.MathUtils.lerp(
        lockerDrawerRef.current.position.z,
        targetZ,
        Math.min(1, dt * 8),
      );
    }

    // 4. Motorized steel blast door sliding sideways into bulkhead
    if (blastDoorRef.current) {
      const targetX = cellarDoorOpen ? 4.55 : 2.8;
      blastDoorRef.current.position.x = THREE.MathUtils.lerp(
        blastDoorRef.current.position.x,
        targetX,
        Math.min(1, dt * 5),
      );
    }

    // 5. Floating clue beacons
    beaconRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.y = 0.45 + Math.sin(t * 3.1 + idx) * 0.08;
      mesh.rotation.y = t * 1.6;
    });

    // 6. Proximity check for blast door & Wing Zero clues
    const p = playerPosRef.current;
    let bestPrompt: ActivePrompt | null = null;
    let bestDist = Infinity;

    const doorDist = Math.hypot(p.x - BLAST_DOOR_POS.x, p.z - BLAST_DOOR_POS.z);
    if (doorDist < 2.35) {
      bestDist = doorDist;
      bestPrompt = {
        kind: "door",
        id: "cellar-door",
        label: cellarDoorOpen
          ? "Seal Wing Zero Blast Door"
          : cellarDoorUnlocked
            ? "Open Wing Zero Blast Door"
            : hasCellarKey
              ? "Swipe Master Override Keycard"
              : "Try Locked Wing Zero Blast Door",
      };
    }

    for (const clue of LOCKDOWN_CLUES) {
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
      {/* Cold Quarantine Fog & Sterile Lighting */}
      <color attach="background" args={["#06070c"]} />
      <fog attach="fog" args={["#06070c", 6, 22]} />
      <ambientLight intensity={0.3} color="#94a3b8" />

      {/* Overhead Emergency Crimson Beacon */}
      <group position={[0, 4.55, 0.4]}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.24, 0.22, 12]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.5} />
        </mesh>
        <pointLight
          ref={emergencyLightRef}
          position={[0, -0.3, 0]}
          color="#ef4444"
          intensity={3.0}
          distance={14}
          decay={1.6}
          castShadow
        />
      </group>

      {/* Cold Clinical Teal Light inside Biosafety Wing Zero */}
      <pointLight
        position={[2.8, 3.8, -6.0]}
        color="#2dd4bf"
        intensity={2.8}
        distance={10}
        decay={1.6}
      />

      {/* Cool Fluorescent Light over Security Dispatch */}
      <pointLight position={[-2.2, 3.6, -2.2]} color="#bae6fd" intensity={2.2} distance={8} />

      {/* Steel Floor + Biohazard Warning Strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#181c24" roughness={0.65} metalness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.8, 0.015, -3.55]}>
        <planeGeometry args={[2.3, 0.4]} />
        <meshStandardMaterial color="#eab308" roughness={0.7} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.8, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#0f1218" roughness={0.9} />
      </mesh>

      {/* Outer Reinforced Concrete / Steel Walls */}
      <mesh position={[0, 2.4, -7.8]} receiveShadow>
        <boxGeometry args={[16, 4.8, 0.5]} />
        <meshStandardMaterial color="#1e2430" roughness={0.75} metalness={0.2} />
      </mesh>
      <mesh position={[0, 2.4, 7.8]} receiveShadow>
        <boxGeometry args={[16, 4.8, 0.5]} />
        <meshStandardMaterial color="#1e2430" roughness={0.75} metalness={0.2} />
      </mesh>
      <mesh position={[-7.8, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.5, 4.8, 16]} />
        <meshStandardMaterial color="#1e2430" roughness={0.75} metalness={0.2} />
      </mesh>
      <mesh position={[7.8, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.5, 4.8, 16]} />
        <meshStandardMaterial color="#1e2430" roughness={0.75} metalness={0.2} />
      </mesh>

      {/* Reinforced Observation Wall into Biosafety Wing Zero (Steel base + translucent glass!) */}
      <group position={[-2.9, 0, -4.1]}>
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.4, 1.3, 0.38]} />
          <meshStandardMaterial color="#272e3b" metalness={0.45} roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.35, 0]}>
          <boxGeometry args={[9.2, 2.1, 0.08]} />
          <meshStandardMaterial
            color="#5eead4"
            transparent
            opacity={0.22}
            roughness={0.1}
            metalness={0.3}
          />
        </mesh>
        <mesh position={[0, 4.1, 0]}>
          <boxGeometry args={[9.4, 1.4, 0.38]} />
          <meshStandardMaterial color="#1f2531" metalness={0.4} roughness={0.6} />
        </mesh>
      </group>

      {/* Right Partition & Doorway Lintel */}
      <mesh position={[5.7, 2.4, -4.1]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 4.8, 0.42]} />
        <meshStandardMaterial color="#272e3b" metalness={0.45} roughness={0.55} />
      </mesh>
      <mesh position={[2.8, 3.85, -4.1]} castShadow>
        <boxGeometry args={[2.1, 1.9, 0.44]} />
        <meshStandardMaterial color="#1f2531" metalness={0.45} roughness={0.55} />
      </mesh>

      {/* Motorized Sliding Steel Blast Door */}
      <mesh ref={blastDoorRef} position={[2.8, 1.45, -4.1]} castShadow receiveShadow>
        <boxGeometry args={[1.85, 2.9, 0.22]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Biometric Keypad beside Blast Door */}
      <mesh position={[1.7, 1.45, -3.86]}>
        <boxGeometry args={[0.24, 0.36, 0.08]} />
        <meshStandardMaterial
          color={cellarDoorUnlocked ? "#22c55e" : "#ef4444"}
          emissive={cellarDoorUnlocked ? "#16a34a" : "#dc2626"}
          emissiveIntensity={1.9}
        />
      </mesh>

      {/* Panning Wall-Mounted CCTV Security Camera */}
      <group position={[-6.8, 3.8, -3.5]}>
        <mesh>
          <boxGeometry args={[0.24, 0.16, 0.24]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <group ref={cctvCameraRef} position={[0.18, -0.1, 0.18]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.18, 0.45]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0.07, 0.05, 0.24]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={3} />
          </mesh>
        </group>
      </group>

      {/* Security Dispatch Console & Chemistry Containment Locker */}
      <group position={[-2.15, 0, -2.45]}>
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.14, 1.3]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
        </mesh>
        <mesh position={[-1.05, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.9, 1.15]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.55} />
        </mesh>
        <mesh position={[1.05, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.9, 1.15]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.55} />
        </mesh>

        {/* Glowing Security Dispatch Monitor */}
        <mesh position={[-0.95, 1.28, -0.35]} rotation={[0, 0.25, 0]}>
          <boxGeometry args={[0.72, 0.46, 0.06]} />
          <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={1.4} />
        </mesh>

        {/* CLUE 1: Wing Zero Biometric Access Printout */}
        <group position={[-0.25, 1.02, -0.05]} rotation={[0, 0.15, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.04, 0.36]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
          </mesh>
          {!isFound("clue-ll-badge-log") && (
            <mesh
              ref={(el) => {
                beaconRefs.current[0] = el;
              }}
              position={[0, 0.45, 0]}
            >
              <octahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={2.2} />
            </mesh>
          )}
        </group>

        {/* CLUE 2: Sliding Chemistry Containment Locker Drawer + Master Keycard */}
        <group ref={lockerDrawerRef} position={[1.05, 0.65, 0.1]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.22, 0.96]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.51]}>
            <boxGeometry args={[0.2, 0.04, 0.05]} />
            <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={0.8} />
          </mesh>
          {/* Glowing Master Keycard inside Locker */}
          <mesh position={[0, 0.12, 0.18]}>
            <boxGeometry args={[0.2, 0.03, 0.14]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#16a34a"
              emissiveIntensity={drawerOpen ? 2 : 0.6}
            />
          </mesh>
          {!isFound("clue-ll-master-card") && (
            <mesh
              ref={(el) => {
                beaconRefs.current[1] = el;
              }}
              position={[0, 0.45, 0.35]}
            >
              <octahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial color="#2dd4bf" emissive="#0d9488" emissiveIntensity={2.2} />
            </mesh>
          )}
        </group>
      </group>

      {/* CLUE 3: Corrupted Hallway C Security Monitor on East Wall */}
      <group position={[7.45, 2.0, -0.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.3, 0.9, 0.1]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.1, 0.7]} />
          <meshStandardMaterial color="#14b8a6" emissive="#0f766e" emissiveIntensity={1.2} />
        </mesh>
        {!isFound("clue-ll-cctv-still") && (
          <mesh
            ref={(el) => {
              beaconRefs.current[2] = el;
            }}
            position={[0, 0.45, 0.35]}
          >
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2} />
          </mesh>
        )}
      </group>

      {/* Wing Zero Cleanroom Biosafety Table + CLUE 4: Strain M-07 Blackbox Recorder */}
      <group position={[2.8, 0, -6.1]}>
        <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.7, 0.12, 1.0]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[-0.72, 0.42, -0.38]}>
          <boxGeometry args={[0.1, 0.84, 0.1]} />
          <meshStandardMaterial color="#475569" metalness={0.7} />
        </mesh>
        <mesh position={[0.72, 0.42, -0.38]}>
          <boxGeometry args={[0.1, 0.84, 0.1]} />
          <meshStandardMaterial color="#475569" metalness={0.7} />
        </mesh>
        <mesh position={[-0.72, 0.42, 0.38]}>
          <boxGeometry args={[0.1, 0.84, 0.1]} />
          <meshStandardMaterial color="#475569" metalness={0.7} />
        </mesh>
        <mesh position={[0.72, 0.42, 0.38]}>
          <boxGeometry args={[0.1, 0.84, 0.1]} />
          <meshStandardMaterial color="#475569" metalness={0.7} />
        </mesh>

        {/* Strain M-07 Blackbox Recorder */}
        <group position={[0, 0.98, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.14, 0.28]} />
            <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0.12, 0.08, 0.06]}>
            <boxGeometry args={[0.06, 0.04, 0.06]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.5} />
          </mesh>
          {!isFound("clue-ll-sample-drive") && (
            <mesh
              ref={(el) => {
                beaconRefs.current[3] = el;
              }}
              position={[0, 0.45, 0]}
            >
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.4} />
            </mesh>
          )}
        </group>
      </group>

      {/* West Bio-Cryo Storage Racks (Glowing Teal Cylinders) */}
      <group position={[-7.05, 0, 0.4]}>
        <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 3.7, 5.8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.5} />
        </mesh>
        {[-1.8, -0.6, 0.6, 1.8].map((zOff) => (
          <mesh key={zOff} position={[0.4, 1.6, zOff]}>
            <cylinderGeometry args={[0.14, 0.14, 1.1, 10]} />
            <meshStandardMaterial
              color="#2dd4bf"
              emissive="#0d9488"
              emissiveIntensity={1.1}
              transparent
              opacity={0.75}
            />
          </mesh>
        ))}
      </group>

      {/* Central Quarantine Triage Bench */}
      <group position={[0, 0, 2.5]}>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.4, 0.1, 1.1]} />
          <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[0.9, 0.76, 0.7]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.5} />
        </mesh>
      </group>

      {/* Backup Generator Relay Cabinet (SE Corner) */}
      <group position={[6.1, 0, 5.1]} rotation={[0, -0.65, 0]}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 3.0, 0.75]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.1, 0.4]}>
          <boxGeometry args={[0.55, 0.25, 0.04]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.5} />
        </mesh>
      </group>
    </group>
  );
}
