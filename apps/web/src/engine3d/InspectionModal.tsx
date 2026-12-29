import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { BookMarked, CheckCircle2, KeyRound, Rotate3d, X } from "lucide-react";
import type * as THREE from "three";
import type { PrototypeClue } from "./prototypeClues";

interface InspectionModalProps {
  clue: PrototypeClue | null;
  existingObservation: string;
  onSaveObservation: (clueId: string, observation: string) => void;
  onClose: () => void;
}

function CluePreviewMesh({ visualType }: { visualType: PrototypeClue["visualType"] }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group ref={groupRef}>
      {visualType === "ledger" && (
        <group rotation={[0.35, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.6, 0.24, 1.15]} />
            <meshStandardMaterial color="#78350f" roughness={0.65} />
          </mesh>
          <mesh position={[0.04, 0.14, 0]}>
            <boxGeometry args={[1.45, 0.06, 1.02]} />
            <meshStandardMaterial color="#efe3c8" roughness={0.9} />
          </mesh>
        </group>
      )}

      {visualType === "watch" && (
        <group rotation={[0.6, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.72, 0.72, 0.22, 32]} />
            <meshStandardMaterial color="#d99b43" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.58, 0.58, 0.03, 32]} />
            <meshStandardMaterial color="#f5eedc" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, -0.82]}>
            <torusGeometry args={[0.16, 0.04, 12, 24]} />
            <meshStandardMaterial color="#d99b43" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      )}

      {visualType === "cassette" && (
        <group rotation={[0.35, 0.2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.5, 0.36, 0.95]} />
            <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.19, -0.05]}>
            <boxGeometry args={[0.92, 0.04, 0.45]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} />
          </mesh>
          <mesh position={[0.5, 0.2, 0.26]}>
            <boxGeometry args={[0.18, 0.08, 0.16]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.6} />
          </mesh>
        </group>
      )}

      {visualType === "photo" && (
        <group rotation={[0.15, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.7, 1.25, 0.14]} />
            <meshStandardMaterial color="#422a1b" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[1.42, 0.98]} />
            <meshStandardMaterial color="#b5a387" roughness={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Interactive 3D Clue Inspection Overlay.
 * Lets the player rotate the evidence object in 3D, read its detailed transcript/text,
 * and jot a private observation directly into their Detective Notebook.
 */
export function InspectionModal({
  clue,
  existingObservation,
  onSaveObservation,
  onClose,
}: InspectionModalProps) {
  const [noteDraft, setNoteDraft] = useState(existingObservation);

  if (!clue) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-amber-400/35 bg-[#0b0f18] shadow-2xl md:grid-cols-12">
        {/* Left: Interactive 3D Close-Up Viewer */}
        <div className="relative h-64 border-b border-white/10 bg-[#060910] md:col-span-5 md:h-auto md:border-b-0 md:border-r">
          <Canvas camera={{ position: [0, 1.3, 2.8], fov: 42 }}>
            <ambientLight intensity={0.65} />
            <pointLight position={[3, 4, 3]} intensity={2.6} color="#ffd594" />
            <pointLight position={[-3, -2, -2]} intensity={1.2} color="#60a5fa" />
            <CluePreviewMesh visualType={clue.visualType} />
            <OrbitControls enableZoom={false} enablePan={false} />
          </Canvas>

          <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/65 px-3 py-1 font-mono text-[10px] text-slate-300">
            <Rotate3d className="h-3.5 w-3.5 text-amber-300" />
            Drag to inspect 3D object
          </div>
        </div>

        {/* Right: Evidence Details & Private Observation */}
        <div className="flex flex-col justify-between p-6 md:col-span-7 space-y-5 max-h-[82vh] overflow-y-auto">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    Era · {clue.eraLabel}
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                    {clue.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Logged to Notebook
                  </span>
                </div>

                <h2 className="mt-2 font-display text-3xl font-semibold text-[#f7f2e7]">
                  {clue.title}
                </h2>
                <p className="font-mono text-[11px] text-slate-400">
                  {clue.locationName} · {clue.timestampLabel}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSaveObservation(clue.id, noteDraft);
                  onClose();
                }}
                className="rounded-lg border border-white/10 bg-white/[0.06] p-2 text-slate-300 transition hover:bg-white/[0.12] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {clue.grantsCellarKey && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                <KeyRound className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>
                  <strong>Item Acquired:</strong> Iron Cellar Key — you can now unlock the Cellar
                  Archive Door on the north wall.
                </span>
              </div>
            )}

            <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-[#070a10] p-4 font-mono text-xs leading-relaxed text-amber-100/90">
              {clue.detailedContent}
            </pre>

            {/* Quick Private Observation Box */}
            <div>
              <label
                htmlFor="clue-observation"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1.5"
              >
                <BookMarked className="h-3.5 w-3.5 text-amber-300" />
                Private Observation (Saved Only to Your Notebook)
              </label>
              <textarea
                id="clue-observation"
                rows={3}
                value={noteDraft}
                onChange={(e) => {
                  setNoteDraft(e.target.value);
                  onSaveObservation(clue.id, e.target.value);
                }}
                placeholder="Write a private theory, suspicion, or connection about this clue..."
                className="w-full rounded-xl border border-white/15 bg-[#070a10] p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => {
                onSaveObservation(clue.id, noteDraft);
                onClose();
              }}
              className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-950 transition hover:bg-amber-400 cursor-pointer"
            >
              Return to 3D Investigation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
