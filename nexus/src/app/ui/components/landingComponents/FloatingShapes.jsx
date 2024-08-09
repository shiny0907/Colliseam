import { Environment, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import { Color } from "three";

import * as THREE from "three";

import { easing } from "maath";
import { useRef } from "react";

// FloatingShapes Component
const FloatingShapes = () => {
  const { lightIntensity, rotation, position, scale } = useControls({
    lightIntensity: {
      value: 0.6,
      min: 0,
      max: 1,
      step: 0.1,
    },
    position: [-22, 0, 0],
    rotation: [1, 0.95, 0],

    scale: {
      value: 1,
      min: 0.4,
      max: 3,
      step: 0.2,
    },
  });
  return (
    <div className="absolute left-0 top-0 z-[300] h-screen w-full border border-red-500">
      <Canvas camera={{ position: [0, 0, 2.5], fov: 35 }}>
        <ambientLight intensity={lightIntensity} />

        <CameraRig>
          <SpringMesh position={[23, 0, 0]} scale={1.7} rotation={[0, 0, -1.3]} />
          <CylinderMesh position={[-15, 3, 0]} scale={0.6} rotation={[-0.3, -0.2, 0]} />
          <RingMesh position={[-24, 6, 0]} scale={1} rotation={[1, 0.95, 0]} />
          <MomoMesh position={position} scale={2.8} rotation={rotation} />
        </CameraRig>
        <Environment preset="city" />
      </Canvas>
    </div>
  );
};

function CameraRig({ children }) {
  const group = useRef();

  useFrame((state, delta) => {
    easing.damp3(state.camera.position, [0, 0, 40], 0.25, delta);
    easing.dampE(group.current.rotation, [state.pointer.y / 10, -state.pointer.x / 5, 0], 0.25, delta);
  });
  return <group ref={group}>{children}</group>;
}

function SpringMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model1.glb");

  // Darkening the material's color
  const darkenedColor = new Color(materials["Material.008"].color).multiplyScalar(0.4); // Darken by 50%
  materials["Material.008"].color = darkenedColor;

  return (
    <group {...props} dispose={null}>
      <mesh castShadow receiveShadow geometry={nodes.Plane054.geometry} material={materials["Material.008"]} />
    </group>
  );
}

function CylinderMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model2.glb");

  // Darkening the material's color
  const darkenedColor = new Color(materials["Material.008"].color).multiplyScalar(0.3); // Darken by 50%
  materials["Material.008"].color = darkenedColor;

  return (
    <group {...props} dispose={null}>
      <mesh castShadow receiveShadow geometry={nodes.Circle001.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export function RingMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model3.glb");

  return (
    <group {...props} dispose={null}>
      <mesh castShadow receiveShadow geometry={nodes.BezierCircle.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export function MomoMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model4.glb");
  return (
    <group {...props} dispose={null}>
      <mesh castShadow receiveShadow geometry={nodes.Sphere026.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export default FloatingShapes;
