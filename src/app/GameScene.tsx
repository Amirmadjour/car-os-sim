"use client";

import React, { useRef, useState, useEffect, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Environment, Sky, ContactShadows, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type CarType = 'sedan' | 'suv' | 'truck';

interface GameSceneProps {
  carType: CarType;
  isPaused: boolean;
  onCollision?: () => void;
}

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

function KenneyCar({ type }: { type: CarType }) {
  const { scene } = useGLTF(`/models/${type}.glb`);

  const clonedScene = useMemo(() => {
    return scene.clone();
  }, [scene]);

  return <primitive object={clonedScene} scale={1.2} rotation={[0, 0, 0]} />;
}

function Car({ type, isPaused, collidables }: { type: CarType, isPaused: boolean, collidables: any[] }) {
  const meshRef = useRef<THREE.Group>(null);
  const steeringRef = useRef<THREE.Group>(null);
  const controls = useControls();

  const velocity = useRef(0);
  const angle = useRef(0);
  const currentRotation = useRef(0);

  // Smooth camera refs
  const camTarget = useRef(new THREE.Vector3());
  const camPos = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    if (!meshRef.current || isPaused) return;

    // Use a capped delta to prevent massive jumps on lag spikes
    const d = Math.min(delta, 0.1);

    const accel = 0.15 * d;
    const friction = 0.2 * d;
    const maxSpeed = type === 'suv' ? 0.5 : type === 'truck' ? 0.4 : (type as any === 'sedan-sports' ? 0.9 : 0.7);

    if (controls.forward) velocity.current = Math.min(velocity.current + accel, maxSpeed);
    else if (controls.backward) velocity.current = Math.max(velocity.current - accel, -maxSpeed * 0.4);
    else {
      if (velocity.current > 0) velocity.current = Math.max(velocity.current - friction, 0);
      else if (velocity.current < 0) velocity.current = Math.min(velocity.current + friction, 0);
    }

    // Smoother steering steering
    const steerSpeed = 4 * d;
    if (controls.left) angle.current = THREE.MathUtils.lerp(angle.current, 0.25, steerSpeed);
    else if (controls.right) angle.current = THREE.MathUtils.lerp(angle.current, -0.25, steerSpeed);
    else angle.current = THREE.MathUtils.lerp(angle.current, 0, steerSpeed * 1.5);

    const wheelbase = 3.0;
    const moveDistance = velocity.current * 100 * d;
    const turnAmount = (moveDistance / wheelbase) * Math.tan(angle.current);
    const nextRotation = currentRotation.current + turnAmount;

    const xDir = Math.sin(nextRotation);
    const zDir = Math.cos(nextRotation);

    const nextPos = meshRef.current.position.clone();
    nextPos.x += xDir * moveDistance;
    nextPos.z += zDir * moveDistance;

    let collided = false;
    for (const obj of collidables) {
      const dist = nextPos.distanceTo(obj.pos);
      if (dist < obj.radius + 1.5) {
        collided = true;
        break;
      }
    }

    if (!collided) {
      currentRotation.current = nextRotation;
      meshRef.current.position.copy(nextPos);
      meshRef.current.rotation.y = currentRotation.current;
    } else {
      velocity.current *= -0.3;
    }

    if (steeringRef.current) {
      steeringRef.current.rotation.y = angle.current * 1.5;
    }

    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, -angle.current * velocity.current * 0.4, 0.1);

    // --- Ideal camera target behind the car ---
    const idealPos = new THREE.Vector3(
      meshRef.current.position.x - xDir * 7, // chase distance
      meshRef.current.position.y + 3.5,     // height
      meshRef.current.position.z - zDir * 7
    );

    // --- Smooth the camera position using velocity-dependent damping ---
    const speedFactor = 1 / (1 + Math.abs(velocity.current) * 2); // high speed → smaller alpha
    const lerpAlpha = 1 - Math.exp(-5 * d * speedFactor);

    camPos.current.lerp(idealPos, lerpAlpha);
    state.camera.position.copy(camPos.current);

    // --- Smooth lookAt target ---
    const idealTarget = new THREE.Vector3(
      meshRef.current.position.x + xDir * 15,
      meshRef.current.position.y + 1.2,
      meshRef.current.position.z + zDir * 15
    );
    camTarget.current.lerp(idealTarget, lerpAlpha);

    // Force the camera to stay upright and look at the target
    state.camera.up.set(0, 1, 0);
    state.camera.lookAt(camTarget.current);

    // Apply the banking tilt safely using a local rotation
    // This prevents the "upside down world" Euler flip
    const tilt = -angle.current * velocity.current * 0.02;
    state.camera.rotateZ(tilt);

    // Keep FOV absolutely rigid
    const pCamera = state.camera as THREE.PerspectiveCamera;
    if (pCamera.isPerspectiveCamera) {
      if (pCamera.fov !== 65) {
        pCamera.fov = 65;
        pCamera.updateProjectionMatrix();
      }
    }

    (window as any).carSpeed = Math.floor(Math.abs(velocity.current) * 180);
  });

  return (
    <group ref={meshRef}>
      <Suspense fallback={null}>
        <KenneyCar type={type} />
      </Suspense>

      {/* Invisible anchor for steering wheel HUD if we wanted to overlay 3D elements */}
      <group ref={steeringRef} position={[0.4, 1.0, 0.4]} />
    </group>
  );
}

function Building({ position, color, size, rotation }: { position: [number, number, number], color: string, size: [number, number, number], rotation: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, size[1] + size[1] / 4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[size[0] * 0.8, size[1] / 2, 4]} />
        <meshStandardMaterial color="#795548" />
      </mesh>
    </group>
  );
}

export default function GameScene({ carType, isPaused }: GameSceneProps) {
  const worldData = useMemo(() => {
    const getOffroadX = () => {
      const minDistance = 18;
      const side = Math.random() > 0.5 ? 1 : -1;
      return (minDistance + Math.random() * 200) * side;
    };
    const buildings = Array.from({ length: 40 }).map((_, i) => {
      const x = getOffroadX();
      return {
        pos: [x, 0, (Math.random() - 0.5) * 400] as [number, number, number],
        color: ["#efebe9", "#d7ccc8", "#f5f5f5", "#fff3e0"][Math.floor(Math.random() * 4)],
        size: [6 + Math.random() * 4, 4 + Math.random() * 3, 6 + Math.random() * 4] as [number, number, number],
        rotation: x > 0 ? -Math.PI / 2 : Math.PI / 2
      };
    });
    const trees = Array.from({ length: 120 }).map(() => [getOffroadX(), 0, (Math.random() - 0.5) * 500] as [number, number, number]);
    const fences = [];
    for (let z = -1000; z < 1000; z += 10) {
      fences.push({ pos: [7, 0, z] as [number, number, number] });
      fences.push({ pos: [-7, 0, z] as [number, number, number] });
    }
    const collidables = [
      ...buildings.map(b => ({ pos: new THREE.Vector3(b.pos[0], 0, b.pos[2]), radius: b.size[0] / 2 + 1 })),
      ...trees.map(p => ({ pos: new THREE.Vector3(p[0], 0, p[2]), radius: 0.8 })),
      ...fences.map(f => ({ pos: new THREE.Vector3(f.pos[0], 0, f.pos[2]), radius: 0.3 }))
    ];
    const markings = [];
    for (let z = -1000; z < 1000; z += 5) {
      markings.push(z);
    }
    return { trees, buildings, fences, collidables, markings };
  }, []);

  return (
    <div className="fixed inset-0 z-0 bg-sky-400">
      <Canvas
        shadows
        gl={{
          antialias: true,
          logarithmicDepthBuffer: true,
          powerPreference: "high-performance"
        }}
      >
        <PerspectiveCamera makeDefault fov={65} />
        <Sky sunPosition={[100, 20, 100]} />
        <Environment preset="park" />
        <directionalLight position={[100, 100, 50]} intensity={1.5} castShadow />
        <ambientLight intensity={0.4} />
        <Car type={carType} isPaused={isPaused} collidables={worldData.collidables} />
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2000, 2000]} /><meshStandardMaterial color="#4caf50" /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[12, 2000]} /><meshStandardMaterial color="#444" /></mesh>

          {/* Road Markings */}
          {worldData.markings.map((z, i) => (
            <mesh key={`mark-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
              <planeGeometry args={[0.2, 2.5]} />
              <meshStandardMaterial color="white" toneMapped={false} />
            </mesh>
          ))}

          {/* Rest of the world */}
          {worldData.buildings.map((b, i) => (<Building key={`building-${i}`} position={b.pos} color={b.color} size={b.size} rotation={b.rotation} />))}
          {worldData.trees.map((pos, i) => (
            <group key={`tree-${i}`} position={pos}>
              <mesh position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[0.3, 0.4, 3]} /><meshStandardMaterial color="#5d4037" /></mesh>
              <mesh position={[0, 4, 0]} castShadow><coneGeometry args={[2, 4, 8]} /><meshStandardMaterial color="#2e7d32" /></mesh>
            </group>
          ))}
          {worldData.fences.map((f, i) => (
            <group key={`fence-${i}`} position={f.pos}>
              <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.2, 1, 0.2]} /><meshStandardMaterial color="#5d4037" /></mesh>
            </group>
          ))}
        </group>
        <ContactShadows opacity={0.6} scale={15} blur={2} far={10} color="#000" />
      </Canvas>
    </div>
  );
}

// Preload models for immediate switching
useGLTF.preload('/models/sedan.glb');
useGLTF.preload('/models/suv.glb');
useGLTF.preload('/models/truck.glb');
