import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BlockyAvatarProps {
  accentColor?: string;
  coatColor?: string;
  skinColor?: string;
  isMoving: boolean;
  isSprinting: boolean;
  isJumping: boolean;
  hidden?: boolean;
  holdLantern?: boolean;
  castLanternLight?: boolean;
}

/**
 * Generates an original stylized face texture on an HTML canvas
 * (Roblox horror inspired, 100% original art).
 */
function createStylizedFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Warm stylized skin tone background
    ctx.fillStyle = "#e8c4a2";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle cheek shading
    ctx.fillStyle = "rgba(180, 110, 90, 0.16)";
    ctx.beginPath();
    ctx.arc(64, 154, 24, 0, Math.PI * 2);
    ctx.arc(192, 154, 24, 0, Math.PI * 2);
    ctx.fill();

    // Determined detective eyebrows
    ctx.strokeStyle = "#2b211a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(56, 88);
    ctx.lineTo(106, 98);
    ctx.moveTo(200, 88);
    ctx.lineTo(150, 98);
    ctx.stroke();

    // Expressive eyes
    ctx.fillStyle = "#161922";
    ctx.beginPath();
    ctx.ellipse(84, 126, 14, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(172, 126, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye highlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(89, 119, 4.5, 0, Math.PI * 2);
    ctx.arc(177, 119, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle serious detective mouth
    ctx.strokeStyle = "#3a261e";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(104, 184);
    ctx.quadraticCurveTo(128, 178, 152, 186);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Stylized blocky 3D character inspired by Roblox horror experiences.
 * Features articulated limbs, detective coat, fedora hat, expressive face,
 * and a warm handheld brass lantern.
 */
export function BlockyAvatar({
  accentColor = "#d99b43",
  coatColor = "#232a38",
  skinColor = "#e8c4a2",
  isMoving,
  isSprinting,
  isJumping,
  hidden = false,
  holdLantern = true,
  castLanternLight = true,
}: BlockyAvatarProps) {
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const bodyGroupRef = useRef<THREE.Group>(null);
  const walkClock = useRef(0);

  const faceTexture = useMemo(() => createStylizedFaceTexture(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = isSprinting ? 12 : 8.5;

    if (isMoving && !isJumping) {
      walkClock.current += dt * speed;
    } else {
      walkClock.current += dt * 1.8;
    }

    const swing = isMoving && !isJumping ? Math.sin(walkClock.current) * (isSprinting ? 0.78 : 0.55) : 0;
    const idleBob = !isMoving && !isJumping ? Math.sin(walkClock.current) * 0.025 : 0;

    if (bodyGroupRef.current) {
      bodyGroupRef.current.position.y = THREE.MathUtils.lerp(
        bodyGroupRef.current.position.y,
        idleBob + (isMoving && !isJumping ? Math.abs(Math.sin(walkClock.current)) * 0.05 : 0),
        0.2,
      );
    }

    if (leftLegRef.current && rightLegRef.current) {
      const targetLeftLeg = isJumping ? 0.35 : swing;
      const targetRightLeg = isJumping ? -0.25 : -swing;
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, targetLeftLeg, 0.22);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, targetRightLeg, 0.22);
    }

    if (leftArmRef.current && rightArmRef.current) {
      const targetLeftArm = isJumping ? -0.45 : -swing * 0.85;
      // Right arm holds the lantern slightly forward so it lights the dark room naturally
      const targetRightArm = holdLantern ? -0.75 + swing * 0.18 : swing * 0.85;
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, targetLeftArm, 0.22);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, targetRightArm, 0.22);
    }
  });

  if (hidden) return null;

  return (
    <group ref={bodyGroupRef}>
      {/* Head + Expressive Face + Detective Hat */}
      <group position={[0, 1.62, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.48, 0.48]} />
          <meshStandardMaterial attach="material-0" color={skinColor} roughness={0.65} />
          <meshStandardMaterial attach="material-1" color={skinColor} roughness={0.65} />
          <meshStandardMaterial attach="material-2" color="#261f1b" roughness={0.8} />
          <meshStandardMaterial attach="material-3" color={skinColor} roughness={0.65} />
          {/* +Z is front face in local avatar space */}
          <meshStandardMaterial attach="material-4" map={faceTexture} roughness={0.55} />
          <meshStandardMaterial attach="material-5" color="#261f1b" roughness={0.8} />
        </mesh>

        {/* Stylized Noir Detective Fedora */}
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.72, 0.06, 0.72]} />
          <meshStandardMaterial color="#181b24" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.5, 0.18, 0.5]} />
          <meshStandardMaterial color="#1d222e" roughness={0.75} />
        </mesh>
        {/* Hat Ribbon Accent */}
        <mesh position={[0, 0.285, 0]}>
          <boxGeometry args={[0.52, 0.05, 0.52]} />
          <meshStandardMaterial color={accentColor} roughness={0.45} metalness={0.2} />
        </mesh>
      </group>

      {/* Torso / Detective Trench Coat */}
      <group position={[0, 1.02, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.74, 0.38]} />
          <meshStandardMaterial color={coatColor} roughness={0.75} />
        </mesh>
        {/* Scarf / Collar Accent */}
        <mesh position={[0, 0.32, 0.02]}>
          <boxGeometry args={[0.52, 0.12, 0.41]} />
          <meshStandardMaterial color={accentColor} roughness={0.55} />
        </mesh>
        {/* Coat Lapel & Brass Buttons */}
        <mesh position={[0, -0.02, 0.2]}>
          <boxGeometry args={[0.14, 0.58, 0.03]} />
          <meshStandardMaterial color="#161b25" roughness={0.8} />
        </mesh>
        <mesh position={[0.03, 0.12, 0.22]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color="#e6b65c" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0.03, -0.04, 0.22]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color="#e6b65c" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>

      {/* Left Arm (Pivot at shoulder) */}
      <group ref={leftArmRef} position={[-0.45, 1.32, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <boxGeometry args={[0.22, 0.62, 0.24]} />
          <meshStandardMaterial color={coatColor} roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.62, 0]} castShadow>
          <boxGeometry args={[0.2, 0.14, 0.2]} />
          <meshStandardMaterial color={skinColor} roughness={0.65} />
        </mesh>
      </group>

      {/* Right Arm + Handheld Detective Lantern */}
      <group ref={rightArmRef} position={[0.45, 1.32, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <boxGeometry args={[0.22, 0.62, 0.24]} />
          <meshStandardMaterial color={coatColor} roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.62, 0]} castShadow>
          <boxGeometry args={[0.2, 0.14, 0.2]} />
          <meshStandardMaterial color={skinColor} roughness={0.65} />
        </mesh>

        {holdLantern && (
          <group position={[0, -0.78, 0.14]}>
            {/* Brass Lantern Frame */}
            <mesh castShadow>
              <boxGeometry args={[0.16, 0.24, 0.16]} />
              <meshStandardMaterial
                color="#fbbf24"
                emissive="#f59e0b"
                emissiveIntensity={2.2}
                roughness={0.2}
              />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[0.2, 0.05, 0.2]} />
              <meshStandardMaterial color="#3b2f1d" metalness={0.7} roughness={0.35} />
            </mesh>
            {castLanternLight && (
              <pointLight color="#ffbe6b" intensity={3.2} distance={8.5} decay={1.8} />
            )}
          </group>
        )}
      </group>

      {/* Left Leg (Pivot at hip) */}
      <group ref={leftLegRef} position={[-0.17, 0.64, 0]}>
        <mesh position={[0, -0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.52, 0.28]} />
          <meshStandardMaterial color="#141820" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.56, 0.03]} castShadow>
          <boxGeometry args={[0.27, 0.14, 0.34]} />
          <meshStandardMaterial color="#2c1f16" roughness={0.8} />
        </mesh>
      </group>

      {/* Right Leg (Pivot at hip) */}
      <group ref={rightLegRef} position={[0.17, 0.64, 0]}>
        <mesh position={[0, -0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.52, 0.28]} />
          <meshStandardMaterial color="#141820" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.56, 0.03]} castShadow>
          <boxGeometry args={[0.27, 0.14, 0.34]} />
          <meshStandardMaterial color="#2c1f16" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
