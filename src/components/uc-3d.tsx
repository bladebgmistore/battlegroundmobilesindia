"use client";

/**
 * UC 3D MODEL — homepage hero centerpiece.
 *
 * Authentic-model upgrade path: if `public/models/uc.glb` exists (e.g. the
 * CC-BY "UC Pubg Mobile Currency" GLB by BilloXD on Sketchfab, with credit),
 * it is loaded via `useGLTF` and replaces the procedural coin automatically.
 * Until then, the coin below is **procedural React Three Fiber geometry**
 * (hand-written code — NOT an AI-generated model or image) with a
 * canvas-drawn "UC" face, orbiting mini-coins, gyroscope rings, gold
 * sparkles and pointer parallax. Zero asset weight, works offline.
 */
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, ContactShadows, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const GLB_PATH = "/models/uc.glb";

function makeUcTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(256, 256, 40, 256, 256, 256);
  g.addColorStop(0, "#fde68a");
  g.addColorStop(0.55, "#fbbf24");
  g.addColorStop(1, "#b45309");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "rgba(120,53,15,.85)";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(256, 256, 205, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255,251,235,.7)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(256, 256, 188, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#451a03";
  ctx.font = "900 190px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(255,251,235,.9)";
  ctx.shadowBlur = 18;
  ctx.fillText("UC", 256, 262);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(69,26,3,.9)";
  for (const [x, y, r] of [[256, 92, 16], [110, 256, 12], [402, 256, 12], [256, 420, 16]] as const) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ProceduralUcCoin({ position = [0, 0, 0] as const, scale = 1, speed = 1 }: { position?: [number, number, number]; scale?: number; speed?: number }) {
  const ref = useRef<THREE.Group>(null!);
  const tex = useMemo(() => makeUcTexture(), []);
  const side = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#d97706", metalness: 1, roughness: 0.3 }),
    []
  );
  const face = useMemo(
    () => new THREE.MeshStandardMaterial({ map: tex, metalness: 0.85, roughness: 0.28 }),
    [tex]
  );
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 1.4 * speed;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh material={[side, face, face]}>
        <cylinderGeometry args={[1.15, 1.15, 0.32, 64]} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.15, 0.045, 16, 80]} />
        <meshStandardMaterial color="#fde68a" metalness={1} roughness={0.18} />
      </mesh>
    </group>
  );
}

function GlbUcModel() {
  const { scene } = useGLTF(GLB_PATH);
  const ref = useRef<THREE.Group>(null!);
  const model = useMemo(() => scene.clone(), [scene]);
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.9;
  });
  return (
    <group ref={ref}>
      <primitive object={model} scale={0.02} />
    </group>
  );
}

function GyroRings() {
  const a = useRef<THREE.Group>(null!);
  const b = useRef<THREE.Group>(null!);
  const c = useRef<THREE.Group>(null!);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    a.current.rotation.set(t * 0.5, t * 0.35, 0);
    b.current.rotation.set(t * -0.4, 0.6, t * 0.45);
    c.current.rotation.set(0.9, t * 0.6, t * -0.3);
  });
  const ring = (color: string, opacity: number) => (
    <mesh>
      <torusGeometry args={[1.85, 0.018, 8, 120]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  );
  return (
    <group>
      <group ref={a}>{ring("#c8ff3d", 0.8)}</group>
      <group ref={b}>{ring("#35e6d0", 0.55)}</group>
      <group ref={c}>{ring("#ffc233", 0.45)}</group>
    </group>
  );
}

function Rig({ useGlb }: { useGlb: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame((state) => {
    const p = state.pointer;
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, p.x * 0.55, 0.06);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -p.y * 0.35, 0.06);
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.12;
  });
  return (
    <group ref={ref}>
      {useGlb ? (
        <Suspense fallback={<ProceduralUcCoin />}>
          <GlbUcModel />
        </Suspense>
      ) : (
        <ProceduralUcCoin />
      )}
      <Float speed={2.2} rotationIntensity={0.6} floatIntensity={1.4} position={[1.9, 1.05, -0.4]}>
        <ProceduralUcCoin scale={0.42} speed={1.6} />
      </Float>
      <Float speed={2.8} rotationIntensity={0.8} floatIntensity={1.6} position={[-1.85, -0.85, -0.3]}>
        <ProceduralUcCoin scale={0.34} speed={-1.4} />
      </Float>
      <Float speed={1.8} rotationIntensity={0.5} floatIntensity={1.2} position={[-1.55, 1.15, 0.5]}>
        <ProceduralUcCoin scale={0.26} speed={2} />
      </Float>
      <GyroRings />
    </group>
  );
}

export default function Uc3DScene({ className = "" }: { className?: string }) {
  const [useGlb, setUseGlb] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(GLB_PATH, { method: "HEAD" })
      .then((r) => { if (!cancelled && r.ok) setUseGlb(true); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return (
    <div className={className} aria-hidden>
      <Canvas
        camera={{ position: [0, 0.4, 5.2], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.42} />
        <directionalLight position={[4, 6, 4]} intensity={2.6} color="#fff5d6" />
        <directionalLight position={[-5, -2, -3]} intensity={0.95} color="#35e6d0" />
        <pointLight position={[0, 3, 3]} intensity={14} color="#c8ff3d" />
        <pointLight position={[-3, -3, 2]} intensity={9} color="#ffc233" />
        <Rig useGlb={useGlb} />
        <Sparkles count={90} scale={[7, 5, 3]} size={3.5} speed={0.5} color="#ffd67a" opacity={0.65} />
        <Sparkles count={50} scale={[8, 6, 4]} size={1.8} speed={0.3} color="#c8ff3d" opacity={0.4} />
        <ContactShadows position={[0, -2.1, 0]} opacity={0.55} scale={9} blur={2.6} far={3} color="#000000" />
      </Canvas>
    </div>
  );
}
