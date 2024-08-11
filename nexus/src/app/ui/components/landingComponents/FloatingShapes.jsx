import { Environment, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import { Color } from "three";

import { easing } from "maath";
import { useRef } from "react";

// FloatingShapes Component
const FloatingShapes = () => {
  const { lightIntensity, rotation, position, scale } = useControls({
    lightIntensity: {
      value: 0.5,
      min: 0,
      max: 1,
      step: 0.1,
    },
    position: [19.5, 4, 0.3],
    rotation: [0.01, -0.26, 1.7],

    scale: {
      value: 1.8,
      min: 0.4,
      max: 3,
      step: 0.2,
    },
  });
  return (
    <>
      <ambientLight intensity={lightIntensity} />
      <CameraRig>
        <SpringMesh position={[23.5, 0, 0]} scale={1.8} rotation={[0, 0, -1.3]} />
        <CylinderMesh position={[-15, 3, 0]} scale={0.6} rotation={[-0.3, -0.2, 0]} />
        <RingMesh position={[-24, 5, 0]} scale={1} rotation={[1, 0.95, 0]} />
        <MomoMesh position={[-20, -2, 0]} scale={3.2} rotation={rotation} />
        <WaveMesh position={[19.5, 4, 0.3]} scale={0.8} rotation={[0.01, -0.26, 1.7]} />
      </CameraRig>
      <Environment preset="city" />
    </>
  );
};

function CameraRig({ children }) {
  const group = useRef();

  useFrame((state, delta) => {
    easing.damp3(state.camera.position, [0, 0, 40], 0.25, delta);
    easing.dampE(group.current.rotation, [state.pointer.y / 10, -state.pointer.x / 10, 0], 0.25, delta);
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

export function WaveMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model5.glb");
  return (
    <group {...props} dispose={null}>
      <mesh castShadow receiveShadow geometry={nodes.Cube017.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export default FloatingShapes;
