import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei/core/Float.js";
import { strikes } from "./audio";
function StringLine({ n }) {
  const r = useRef();
  useFrame(() => {
    let t = performance.now() - strikes[n];
    r.current.position.x =
      (n - 1.5) * 0.092 + Math.sin(t * 0.075) * 0.052 * Math.exp(-t / 550);
  });
  return (
    <mesh ref={r} position={[0, 0.05, 0.655]}>
      <cylinderGeometry args={[0.009, 0.009, 5.3, 6]} />
      <meshBasicMaterial color="#ffe2a3" />
    </mesh>
  );
}
function Instrument() {
  const wood = "#9f451d",
    gold = "#ffc066";
  return (
    <Float speed={1.5} rotationIntensity={0.12} floatIntensity={0.3}>
      <group rotation={[0.12, -0.32, -0.43]}>
        <mesh position={[0, -1.91, 0]} scale={[1.08, 1.17, 0.68]}>
          <sphereGeometry args={[1, 40, 32]} />
          <meshStandardMaterial color={wood} roughness={0.29} />
        </mesh>
        <mesh position={[0, 0.77, 0.29]}>
          <cylinderGeometry args={[0.21, 0.34, 4.36, 24]} />
          <meshStandardMaterial color="#752b14" />
        </mesh>
        <mesh position={[0, -1.94, 0.52]} scale={[1, 1.06, 0.13]}>
          <sphereGeometry args={[1, 40, 20]} />
          <meshStandardMaterial color="#b45b29" />
        </mesh>
        {[0.91, 0.96, 0.47].map((n) => (
          <mesh key={n} position={[0, -1.94, n < 0.6 ? 0.644 : 0.58]}>
            <torusGeometry args={[n, 0.014, 6, 60]} />
            <meshStandardMaterial color={gold} />
          </mesh>
        ))}
        {Array.from({ length: 20 }, (_, j) => (
          <mesh
            key={j}
            position={[
              0.39 * Math.sin((j * Math.PI) / 10),
              -1.94 + 0.39 * Math.cos((j * Math.PI) / 10),
              0.65,
            ]}
            rotation={[0, 0, (-j * Math.PI) / 10]}
            scale={[0.033, 0.088, 0.02]}
          >
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial color={gold} />
          </mesh>
        ))}
        {[-2.47, -0.93, -0.82, 1.9, 2.01, 2.76].map((y) => (
          <mesh key={y} position={[0, y, 0.49]}>
            <boxGeometry args={[y < 0 ? 0.71 : 0.46, 0.066, 0.33]} />
            <meshStandardMaterial color={gold} />
          </mesh>
        ))}
        {[0, 1, 2, 3].map((n) => (
          <group key={n}>
            <StringLine n={n} />
            <mesh
              position={[n % 2 ? 0.36 : -0.36, 2.17 + n * 0.15, 0.31]}
              rotation={[0, 0, 1.57]}
            >
              <cylinderGeometry args={[0.09, 0.12, 0.42, 16]} />
              <meshStandardMaterial color={wood} />
            </mesh>
          </group>
        ))}
      </group>
    </Float>
  );
}
function Ribbon({ points }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    let p = ref.current.geometry.attributes.position;
    for (let j = 0; j < 120; j++) {
      let y = (points.current[j] ?? 0) * 0.18;
      for (let k = 0; k < 2; k++)
        p.setXYZ(
          j + 120 * k,
          (j - 60) * 0.14,
          y + (k - 0.5) * 0.25,
          Math.sin(j * 0.13 - clock.elapsedTime) * 0.42 + k * 0.12,
        );
    }
    p.needsUpdate = true;
  });
  return (
    <mesh ref={ref} frustumCulled={false}>
      <planeGeometry args={[16, 1, 119, 1]} />
      <meshBasicMaterial side={2} color="#ffbf68" />
    </mesh>
  );
}
function Camera() {
  useFrame(({ camera }) => {
    camera.position.x +=
      (Math.min(scrollY / 500, 1.6) - camera.position.x) * 0.05;
    camera.lookAt(0, 0, 0);
  });
  return null;
}
export default function Scene({ points }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8], fov: 46 }}>
      <ambientLight intensity={1.3} />
      <pointLight position={[3, 4, 4]} intensity={85} color="#ffdb99" />
      <pointLight position={[-3, -1, 2]} intensity={40} color="#ff9144" />
      {points ? (
        <Ribbon points={points} />
      ) : (
        <>
          <Instrument />
          <Camera />
        </>
      )}
    </Canvas>
  );
}
