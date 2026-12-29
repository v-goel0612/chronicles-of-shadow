import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { LobbySlotView } from "@mystery/shared";
import { BlockyAvatar } from "./BlockyAvatar";

interface RemoteAvatarProps {
  slot: LobbySlotView;
}

const COAT_PALETTE = [
  "#232a38",
  "#2c2420",
  "#1e2d2b",
  "#2d2233",
  "#25282e",
  "#332325",
  "#1f2b23",
  "#2c2633",
];

/**
 * Smoothly interpolated 3D avatar for other human players and autonomous AI characters
 * synchronized over Colyseus RoomState, with a Roblox-inspired floating nametag.
 */
export function RemoteAvatar({ slot }: RemoteAvatarProps) {
  const groupRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3(slot.posX, slot.posY, slot.posZ));
  const currentYaw = useRef(slot.rotY);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpAlpha = Math.min(1, dt * 11);

    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, slot.posX, lerpAlpha);
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, slot.posY, lerpAlpha);
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, slot.posZ, lerpAlpha);

    // Shortest-angle yaw interpolation
    let diff = slot.rotY - currentYaw.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    currentYaw.current += diff * lerpAlpha;

    if (groupRef.current) {
      groupRef.current.position.copy(currentPos.current);
      groupRef.current.rotation.y = currentYaw.current;
    }
  });

  const coatColor = COAT_PALETTE[slot.slotIndex % COAT_PALETTE.length];
  const isBot = slot.controlType === "bot";

  return (
    <group ref={groupRef} position={[slot.posX, slot.posY, slot.posZ]}>
      <BlockyAvatar
        accentColor={slot.accentColor}
        coatColor={coatColor}
        isMoving={slot.isMoving}
        isSprinting={slot.isSprinting}
        isJumping={slot.isJumping}
        holdLantern
        castLanternLight={false}
      />

      {/* Roblox-Inspired Floating Nametag */}
      <Html
        position={[0, 2.32, 0]}
        center
        distanceFactor={9}
        style={{ pointerEvents: "none" }}
      >
        <div className="flex flex-col items-center whitespace-nowrap rounded-xl border border-white/15 bg-[#080c14]/88 px-2.5 py-1 text-center shadow-lg backdrop-blur-sm">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBot ? "bg-sky-400" : "bg-emerald-400"
              }`}
            />
            <span className="text-[11px] font-semibold text-[#f7f2e7]">
              {slot.displayName || slot.archetypeTitle}
            </span>
          </div>
          <span
            className="font-mono text-[9px] uppercase tracking-wider"
            style={{ color: slot.accentColor }}
          >
            {slot.archetypeTitle} · {isBot ? "AI" : "Player"}
          </span>
        </div>
      </Html>
    </group>
  );
}
