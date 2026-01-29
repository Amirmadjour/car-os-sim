"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Environment, Stars, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

function useControls() {
  const [keys, setKeys] = useState({ forward: false, backward: false, left: false, right: false });
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w") setKeys(k => ({ ...k, forward: true }));
      if (e.key === "ArrowDown" || e.key === "s") setKeys(k => ({ ...k, backward: true }));
      if (e.key === "ArrowLeft" || e.key === "a") setKeys(k => ({ ...k, left: true }));
      if (e.key === "ArrowRight" || e.key === "d") setKeys(k => ({ ...k, right: true }));
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w") setKeys(k => ({ ...k, forward: false }));
      if (e.key === "ArrowDown" || e.key === "s") setKeys(k => ({ ...k, backward: false }));
      if (e.key === "ArrowLeft" || e.key === "a") setKeys(k => ({ ...k, left: false }));
      if (e.key === "ArrowRight" || e.key === "d") setKeys(k => ({ ...k, right: false }));
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);
  return keys;
}

function Car() {
  const meshRef = useRef<THREE.Group>(null);
  const steeringRef = useRef<THREE.Group>(null);
  const controls = useControls();
  
  const velocity = useRef(0);
  const angle = useRef(0);
  const currentRotation = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current || !steeringRef.current) return;

    // 1. IMPROVED PHYSICS: Real Speed Handling
    const accel = 0.4 * delta;
    const friction = 0.2 * delta;
    const maxSpeed = 0.6;

    if (controls.forward) velocity.current = Math.min(velocity.current + accel, maxSpeed);
    else if (controls.backward) velocity.current = Math.max(velocity.current - accel, -maxSpeed * 0.5);
    else {
      if (velocity.current > 0) velocity.current = Math.max(velocity.current - friction, 0);
      else if (velocity.current < 0) velocity.current = Math.min(velocity.current + friction, 0);
    }

    // 2. STEERING: Real turning circle
    const turnSpeed = 1.5 * delta;
    if (controls.left) angle.current = THREE.MathUtils.lerp(angle.current, 0.6, 0.1);
    else if (controls.right) angle.current = THREE.MathUtils.lerp(angle.current, -0.6, 0.1);
    else angle.current = THREE.MathUtils.lerp(angle.current, 0, 0.1);

    currentRotation.current += angle.current * velocity.current * 2;
    meshRef.current.rotation.y = currentRotation.current;

    const xDir = Math.sin(currentRotation.current);
    const zDir = Math.cos(currentRotation.current);
    
    meshRef.current.position.x += xDir * velocity.current * 100 * delta;
    meshRef.current.position.z += zDir * velocity.current * 100 * delta;

    // 3. STEERING WHEEL FIX: Facing Driver (Upwards/Forward)
    // We rotate it on X so it faces the camera, then Z for turning
    steeringRef.current.rotation.y = angle.current * 1.5;

    // Camera Placement: Behind Windshield (Dash perspective)
    state.camera.position.set(
      meshRef.current.position.x - xDir * 0.1,
      1.1,
      meshRef.current.position.z - zDir * 0.1
    );
    state.camera.lookAt(
      meshRef.current.position.x + xDir * 20,
      1,
      meshRef.current.position.z + zDir * 20
    );

    // Sync speed to global (MPH scale)
    (window as any).carSpeed = Math.floor(Math.abs(velocity.current) * 160);
  });

  return (
    <group ref={meshRef}>
      {/* Hood (Visible looking forward) */}
      <mesh position={[0, 0.7, 1.2]} receiveShadow castShadow>
        <boxGeometry args={[1.6, 0.2, 2]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Steering Wheel (Facing correctly now) */}
      <group position={[0.4, 1.0, 0.4]} rotation={[0.4, Math.PI, 0]}>
         <group ref={steeringRef}>
            <mesh rotation={[Math.PI/2, 0, 0]}>
              <torusGeometry args={[0.18, 0.02, 16, 40]} />
              <meshStandardMaterial color="#050505" />
            </mesh>
            <mesh>
              <boxGeometry args={[0.02, 0.35, 0.02]} />
              <meshStandardMaterial color="#050505" />
            </mesh>
         </group>
      </group>

      <spotLight position={[0.6, 0.8, 2]} intensity={5} angle={0.4} penumbra={1} castShadow />
      <spotLight position={[-0.6, 0.8, 2]} intensity={5} angle={0.4} penumbra={1} castShadow />
    </group>
  );
}

function City() {
  const cubes = useMemo(() => {
    return Array.from({ length: 150 }).map((_, i) => ({
      pos: [(Math.random() - 0.5) * 500, 10, (Math.random() - 0.5) * 500],
      scale: [5 + Math.random() * 10, 20 + Math.random() * 50, 5 + Math.random() * 10]
    }));
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial color="#020202" />
      </mesh>
      <gridHelper args={[1000, 100, 0x333333, 0x111111]} />
      {cubes.map((c, i) => (
        <mesh key={i} position={c.pos as any}>
          <boxGeometry args={c.scale as any} />
          <meshStandardMaterial color="#0a0a0c" />
        </mesh>
      ))}
    </group>
  );
}

export default function GameScene() {
  return (
    <div className="fixed inset-0 z-0 bg-black">
      <Canvas shadows>
        <PerspectiveCamera makeDefault fov={65} />
        <Stars radius={300} depth={60} count={20000} factor={7} saturation={0} fade speed={1} />
        <Environment preset="city" />
        <fog attach="fog" args={["#000", 10, 200]} />
        <ambientLight intensity={0.2} />
        <Car />
        <City />
        <ContactShadows opacity={0.5} scale={20} blur={2.5} far={4} />
      </Canvas>
    </div>
  );
}
