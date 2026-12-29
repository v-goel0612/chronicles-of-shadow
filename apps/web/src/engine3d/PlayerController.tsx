import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { AvatarTransformPayload } from "@mystery/shared";
import { soundEngine } from "../audio/SoundEngine";
import { BlockyAvatar } from "./BlockyAvatar";
import { resolveHorizontalCollision, type ColliderBox } from "./collision";

export type CameraMode = "third_person" | "first_person";

interface PlayerControllerProps {
  initialPosition?: [number, number, number];
  accentColor?: string;
  colliders: ColliderBox[];
  cameraMode: CameraMode;
  controlsSuspended: boolean;
  playerPosRef: MutableRefObject<THREE.Vector3>;
  onPointerLockChange?: (locked: boolean) => void;
  onTransformSync?: (payload: AvatarTransformPayload) => void;
}

const WALK_SPEED = 4.4;
const SPRINT_SPEED = 6.8;
const JUMP_VELOCITY = 6.2;
const GRAVITY = 17.5;
const PLAYER_RADIUS = 0.42;

/**
 * Responsive Roblox-inspired 3D character movement and camera controller.
 * - W/A/S/D + Arrow keys for camera-relative movement
 * - Shift to sprint, Space to jump
 * - Mouse rotation via Pointer Lock (click 3D view) OR click-drag fallback
 * - Smooth Third-Person follow camera and First-Person horror camera
 */
export function PlayerController({
  initialPosition = [0, 0, 5.2],
  accentColor = "#d99b43",
  colliders,
  cameraMode,
  controlsSuspended,
  playerPosRef,
  onPointerLockChange,
  onTransformSync,
}: PlayerControllerProps) {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const netSyncTimer = useRef(0);
  const lastSentMoving = useRef(false);

  const keys = useRef<Record<string, boolean>>({});
  const pos = useRef(new THREE.Vector3(...initialPosition));
  const verticalVel = useRef(0);
  const grounded = useRef(true);

  const yaw = useRef(Math.PI); // Start facing into the house (-Z)
  const pitch = useRef(0.22);
  const characterFacing = useRef(Math.PI);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const footstepTimer = useRef(0);

  const [animState, setAnimState] = useState({
    isMoving: false,
    isSprinting: false,
    isJumping: false,
  });

  // Sync initial position into shared ref immediately
  useEffect(() => {
    playerPosRef.current.copy(pos.current);
  }, [playerPosRef]);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (controlsSuspended) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      keys.current[e.code] = true;
      if (e.code === "Space" && grounded.current) {
        verticalVel.current = JUMP_VELOCITY;
        grounded.current = false;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [controlsSuspended]);

  // Clear stuck keys whenever an overlay (Notebook / Inspection modal) opens
  useEffect(() => {
    if (controlsSuspended) {
      keys.current = {};
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock();
      }
    }
  }, [controlsSuspended, gl.domElement]);

  // Mouse rotation: supports both Pointer Lock and click-drag fallback
  useEffect(() => {
    const dom = gl.domElement;

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === dom;
      onPointerLockChange?.(locked);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (controlsSuspended) return;
      isDragging.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging.current = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (controlsSuspended) return;

      const isLocked = document.pointerLockElement === dom;
      if (!isLocked && !isDragging.current) return;

      const dx = isLocked ? e.movementX : e.clientX - lastMouse.current.x;
      const dy = isLocked ? e.movementY : e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };

      const sensitivity = isLocked ? 0.0024 : 0.0052;
      yaw.current -= dx * sensitivity;
      pitch.current = THREE.MathUtils.clamp(
        pitch.current + dy * sensitivity,
        cameraMode === "first_person" ? -0.95 : -0.25,
        cameraMode === "first_person" ? 1.05 : 0.95,
      );
    };

    document.addEventListener("pointerlockchange", handlePointerLockChange);
    dom.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
      dom.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [cameraMode, controlsSuspended, gl.domElement, onPointerLockChange]);

  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveDir = useRef(new THREE.Vector3());
  const desiredCamPos = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // 1. Movement vector relative to camera yaw
    const k = keys.current;
    const forwardInput = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    const strafeInput = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    const isSprinting = Boolean(k.ShiftLeft || k.ShiftRight);
    const isMoving = !controlsSuspended && (forwardInput !== 0 || strafeInput !== 0);

    if (isMoving) {
      forwardVec.current.set(Math.sin(yaw.current), 0, Math.cos(yaw.current)).normalize();
      rightVec.current.set(-Math.cos(yaw.current), 0, Math.sin(yaw.current)).normalize();

      moveDir.current
        .set(0, 0, 0)
        .addScaledVector(forwardVec.current, forwardInput)
        .addScaledVector(rightVec.current, strafeInput)
        .normalize();

      const speed = isSprinting ? SPRINT_SPEED : WALK_SPEED;
      const targetX = pos.current.x + moveDir.current.x * speed * dt;
      const targetZ = pos.current.z + moveDir.current.z * speed * dt;

      const resolved = resolveHorizontalCollision(
        pos.current.x,
        pos.current.z,
        targetX,
        targetZ,
        PLAYER_RADIUS,
        colliders,
      );
      pos.current.x = resolved.x;
      pos.current.z = resolved.z;

      // Smoothly rotate character toward direction of travel (in third person)
      const targetAngle = Math.atan2(moveDir.current.x, moveDir.current.z);
      let diff = targetAngle - characterFacing.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      characterFacing.current += diff * Math.min(1, dt * 12);

      // Rhythmic footsteps while walking on the floor
      if (grounded.current) {
        footstepTimer.current -= dt;
        if (footstepTimer.current <= 0) {
          soundEngine.playFootstep(isSprinting);
          footstepTimer.current = isSprinting ? 0.29 : 0.42;
        }
      }
    } else {
      footstepTimer.current = 0.08;
    }

    // 2. Vertical gravity & jump
    if (!grounded.current || verticalVel.current !== 0) {
      verticalVel.current -= GRAVITY * dt;
      pos.current.y += verticalVel.current * dt;
      if (pos.current.y <= 0) {
        pos.current.y = 0;
        verticalVel.current = 0;
        grounded.current = true;
      }
    }

    // Update avatar group & shared proximity position ref
    playerPosRef.current.copy(pos.current);
    if (groupRef.current) {
      groupRef.current.position.copy(pos.current);
      groupRef.current.rotation.y =
        cameraMode === "first_person" ? yaw.current : characterFacing.current;
    }

    // Only trigger React state update when animation booleans actually change
    const nextJumping = !grounded.current;
    if (
      animState.isMoving !== isMoving ||
      animState.isSprinting !== isSprinting ||
      animState.isJumping !== nextJumping
    ) {
      setAnimState({ isMoving, isSprinting, isJumping: nextJumping });
    }

    // Throttled ~15Hz network transform sync for live Colyseus multiplayer
    if (onTransformSync) {
      netSyncTimer.current -= dt;
      const stoppedNow = lastSentMoving.current && !isMoving;
      if (netSyncTimer.current <= 0 || stoppedNow) {
        netSyncTimer.current = 0.066;
        lastSentMoving.current = isMoving;
        onTransformSync({
          x: Number(pos.current.x.toFixed(3)),
          y: Number(pos.current.y.toFixed(3)),
          z: Number(pos.current.z.toFixed(3)),
          rotY: Number((cameraMode === "first_person" ? yaw.current : characterFacing.current).toFixed(3)),
          isMoving,
          isSprinting,
          isJumping: nextJumping,
        });
      }
    }

    // 3. Camera positioning (Third-Person Follow vs First-Person Eye Level)
    if (cameraMode === "first_person") {
      desiredCamPos.current.set(pos.current.x, pos.current.y + 1.66, pos.current.z);
      camera.position.lerp(desiredCamPos.current, 0.45);

      lookTarget.current.set(
        pos.current.x + Math.sin(yaw.current) * Math.cos(pitch.current) * 6,
        pos.current.y + 1.66 - Math.sin(pitch.current) * 6,
        pos.current.z + Math.cos(yaw.current) * Math.cos(pitch.current) * 6,
      );
      camera.lookAt(lookTarget.current);
    } else {
      const dist = 4.1;
      const camX = pos.current.x - Math.sin(yaw.current) * Math.cos(pitch.current) * dist;
      const camY = Math.max(0.7, pos.current.y + 1.65 + Math.sin(pitch.current) * dist);
      const camZ = pos.current.z - Math.cos(yaw.current) * Math.cos(pitch.current) * dist;

      // Clamp camera cleanly inside the outer room shell so walls never block your view
      desiredCamPos.current.set(
        THREE.MathUtils.clamp(camX, -7.4, 7.4),
        THREE.MathUtils.clamp(camY, 0.8, 4.4),
        THREE.MathUtils.clamp(camZ, -7.4, 7.4),
      );
      camera.position.lerp(desiredCamPos.current, Math.min(1, dt * 10));

      lookTarget.current.set(pos.current.x, pos.current.y + 1.45, pos.current.z);
      camera.lookAt(lookTarget.current);
    }
  });

  return (
    <group ref={groupRef} position={initialPosition}>
      <BlockyAvatar
        accentColor={accentColor}
        isMoving={animState.isMoving}
        isSprinting={animState.isSprinting}
        isJumping={animState.isJumping}
        hidden={cameraMode === "first_person"}
        holdLantern
      />
    </group>
  );
}
