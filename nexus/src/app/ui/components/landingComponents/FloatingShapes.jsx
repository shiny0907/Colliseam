import { useRef } from "react";

import { useFrame } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { easing } from "maath";

// Debug
import { useControls } from "leva";
import { Perf } from "r3f-perf";
import { MeshStandardMaterial, Color } from "three";

const darkMaterial = new MeshStandardMaterial({
  color: new Color(0.012269552797079086, 0.0071920594200491905, 0.008593108505010605),
  metalness: 0.584,
  roughness: 0.15,
});

// FloatingShapes Component
const FloatingShapes = () => {
  const { perfVisible, lightIntensity, environmentPreset } = useControls({
    perfVisible: false,
    lightIntensity: {
      value: 0.1,
      min: -1,
      max: 1,
      step: 0.1,
    },
    environmentPreset: {
      value: "sunset", // Default value
      options: ["sunset", "city", "dawn", "night", "forest", "apartment", "studio", "warehouse", "park", "lobby"],
    },
  });

  return (
    <>
      {perfVisible && <Perf position="top-left" showGraph={false} />}
      <ambientLight intensity={lightIntensity} />
      <Environment preset={environmentPreset} />

      <CameraRig>
        <SpringMesh position={[23.5, 0, 0]} scale={1.8} rotation={[0, 0, -1.3]} />
        <CylinderMesh position={[-15, 3, 0]} scale={0.6} rotation={[-0.3, -0.2, 0]} />
        <RingMesh position={[-24, 5, 0]} scale={1} rotation={[1, 0.95, 0]} />
        <MomoMesh position={[-20, -2, 0]} scale={3.2} rotation={[0.01, -0.26, 1.7]} />
        <WaveMesh position={[19.5, 4, 0.3]} scale={0.8} rotation={[0.01, -0.26, 1.7]} />
        <ConnectorMesh position={[13, -1.3, 0]} scale={0.6} rotation={[-0.2, -0.59, 100]} />
        <Model7 position={[-12, -6, 3]} scale={0.6} rotation={[-2.8, 3, 0.5]} />
        <Model8 position={[18, -5, 0]} scale={0.6} rotation={[-0.4, -0.8, 0.2]} />
      </CameraRig>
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

  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Plane054.geometry} material={darkMaterial} />
    </group>
  );
}

export function RingMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model3.glb");

  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.BezierCircle.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export function WaveMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model5.glb");
  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Cube017.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export function MomoMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model4.glb");
  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Sphere026.geometry} material={darkMaterial} />
    </group>
  );
}

function CylinderMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model2.glb");

  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Circle001.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export function ConnectorMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model6.glb");
  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Retopo_Cylinder014.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export function Model7(props) {
  const { nodes, materials } = useGLTF("/3D/model7.glb");
  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Cube014.geometry} material={materials["Material.008"]} />
    </group>
  );
}

export function Model8(props) {
  const { nodes, materials } = useGLTF("/3D/model8.glb");
  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Retopo_Cylinder039.geometry} material={materials["Material.008"]} />
    </group>
  );
}

useGLTF.preload("/3D/model1.glb");
useGLTF.preload("/3D/model2.glb");
useGLTF.preload("/3D/model3.glb");
useGLTF.preload("/3D/model4.glb");
useGLTF.preload("/3D/model5.glb");
useGLTF.preload("/3D/model6.glb");
useGLTF.preload("/3D/model7.glb");
useGLTF.preload("/3D/model8.glb");

export default FloatingShapes;
