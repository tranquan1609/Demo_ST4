"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Center, OrbitControls, useGLTF } from "@react-three/drei";

function GlbModel({ url }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

export default function GlbViewer({ url, className = "" }) {
  if (!url) return null;
  return (
    <div className={`overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${className}`}>
      <Canvas
        camera={{ position: [0, 1.2, 3.5], fov: 50 }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        className="h-[min(88vh,820px)] min-h-[420px] w-full touch-none"
      >
        <color attach="background" args={["#f1f5f9"]} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[5, 6, 4]} intensity={1.1} />
        <Suspense fallback={null}>
          <Center>
            <GlbModel url={url} />
          </Center>
        </Suspense>
        <OrbitControls enableDamping makeDefault minDistance={0.4} maxDistance={40} />
      </Canvas>
      <p className="border-t border-slate-200 bg-white px-3 py-2 text-center text-xs text-slate-500">
        Xoay/zoom bằng chuột hoặc chạm kéo
      </p>
    </div>
  );
}
