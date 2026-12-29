/**
 * Lightweight AABB (Axis-Aligned Bounding Box) collision helper for 3D rooms.
 * Resolves X and Z separately so characters smoothly slide along walls and furniture.
 */

export interface ColliderBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional toggle for doors that become walkable once unlocked. */
  enabled?: boolean;
}

function overlapsBox(x: number, z: number, radius: number, box: ColliderBox): boolean {
  if (box.enabled === false) return false;
  return (
    x + radius > box.minX &&
    x - radius < box.maxX &&
    z + radius > box.minZ &&
    z - radius < box.maxZ
  );
}

export function resolveHorizontalCollision(
  currentX: number,
  currentZ: number,
  desiredX: number,
  desiredZ: number,
  radius: number,
  colliders: ColliderBox[],
): { x: number; z: number } {
  let finalX = desiredX;
  let finalZ = desiredZ;

  // Test X-axis movement independently
  for (const box of colliders) {
    if (overlapsBox(finalX, currentZ, radius, box)) {
      finalX = currentX;
      break;
    }
  }

  // Test Z-axis movement independently (with resolved X)
  for (const box of colliders) {
    if (overlapsBox(finalX, finalZ, radius, box)) {
      finalZ = currentZ;
      break;
    }
  }

  return { x: finalX, z: finalZ };
}
