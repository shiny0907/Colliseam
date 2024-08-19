import { useRef } from "react";

import { useFrame } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { easing } from "maath";

// Debug
import { folder, useControls } from "leva";
import { Perf } from "r3f-perf";
import { MeshStandardMaterial, Color } from "three";

// FloatingShapes Component
const FloatingShapes = () => {
  const { perfVisible } = useControls(
    "PerformanceOverlay",
    {
      perfVisible: false,
    },
    { collapsed: true },
  );

  const { lightIntensity, environmentPreset, lightColor } = useControls(
    "light",
    {
      lightColor: "#0000ff",
      lightIntensity: {
        value: 0.3,
        min: -1,
        max: 1,
        step: 0.1,
      },
      environmentPreset: {
        value: "sunset", // Default value
        options: ["sunset", "city", "dawn", "night", "forest", "apartment", "studio", "warehouse", "park", "lobby"],
      },
    },
    { collapsed: true },
  );
  const { blueColorIntensity, metalness, roughness } = useControls(
    "material",
    {
      blueColorIntensity: {
        value: 1,
        min: 0,
        max: 20,
        step: 0.5,
      },
      metalness: {
        value: 0.584,
        min: 0,
        max: 3,
        step: 0.1,
      },
      roughness: {
        value: 0.15,
        min: 0,
        max: 3,
        step: 0.1,
      },
    },
    { collapsed: true },
  );

  const darkMaterialColor = new Color(0.012269552797079086, 0.0071920594200491905, Math.min(0.008593108505010605 * blueColorIntensity, 1));
  const darkMaterial = new MeshStandardMaterial(
    {
      color: darkMaterialColor,
      metalness,
      roughness,
    },
    { collapsed: true },
  );
  const {
    springPosition,
    springScale,
    springRotation,
    momoPosition,
    momoScale,
    momoRotation,
    cylinderPosition,
    cylinderScale,
    cylinderRotation,
    ringPosition,
    ringScale,
    ringRotation,
    wavePosition,
    waveScale,
    waveRotation,
    plusPosition,
    plusScale,
    plusRotation,
    model7Position,
    model7Scale,
    model7Rotation,
    model8Position,
    model8Scale,
    model8Rotation,
  } = useControls("Layout", {
    springLayout: folder(
      {
        springPosition: [23.5, 0, 0],
        springRotation: [0, 0, -1.3],
        springScale: 1.8,
      },
      { collapsed: true },
    ),
    momoLayout: folder(
      {
        momoPosition: [-20, -2, 0],
        momoRotation: [0.01, -0.26, 1.7],
        momoScale: 3.2,
      },
      { collapsed: true },
    ),
    cylinderLayout: folder(
      {
        cylinderPosition: [-15, 3, 0],
        cylinderRotation: [-0.3, -0.2, 0],
        cylinderScale: 0.6,
      },
      { collapsed: true },
    ),
    ringLayout: folder(
      {
        ringPosition: [-24, 5, 0],
        ringRotation: [1, 0.95, 0],
        ringScale: 1,
      },
      { collapsed: true },
    ),
    waveLayout: folder(
      {
        wavePosition: [19.5, 4, 0.3],
        waveRotation: [0.01, -0.26, 1.7],
        waveScale: 0.8,
      },
      { collapsed: true },
    ),
    plusLayout: folder(
      {
        plusPosition: [13, -1.3, 0],
        plusRotation: [-0.2, -0.59, 100],
        plusScale: 0.6,
      },
      { collapsed: true },
    ),
    model7Layout: folder(
      {
        model7Position: [-12, -6, 3],
        model7Rotation: [-2.8, 3, 0.5],
        model7Scale: 0.6,
      },
      { collapsed: true },
    ),
    model8Layout: folder(
      {
        model8Position: [18, -5, 0],
        model8Rotation: [-0.4, -0.8, 0.2],
        model8Scale: 0.6,
      },
      { collapsed: true },
    ),
  });
  return (
    <>
      {perfVisible && <Perf position="top-left" showGraph={false} />}
      <ambientLight color={lightColor} intensity={lightIntensity} />
      <Environment preset={environmentPreset} />

      <CameraRig>
        <SpringMesh material={darkMaterial} position={springPosition} rotation={springRotation} scale={springScale} />
        <MomoMesh material={darkMaterial} position={momoPosition} rotation={momoRotation} scale={momoScale} />
        <CylinderMesh position={cylinderPosition} rotation={cylinderRotation} scale={cylinderScale} />
        <RingMesh position={ringPosition} rotation={ringRotation} scale={ringScale} />
        <WaveMesh position={wavePosition} rotation={waveRotation} scale={waveScale} />
        <ConnectorMesh position={plusPosition} rotation={plusRotation} scale={plusScale} />
        <Model7 position={model7Position} rotation={model7Rotation} scale={model7Scale} />
        <Model8 position={model8Position} rotation={model8Rotation} scale={model8Scale} />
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

function SpringMesh({ position, scale, rotation, material }) {
  const { nodes } = useGLTF("/3D/model1.glb");

  return (
    <group position={position} rotation={rotation} scale={scale} dispose={null}>
      <mesh geometry={nodes.Plane054.geometry} material={material} />
    </group>
  );
}

export function MomoMesh({ position, scale, rotation, material }) {
  const { nodes } = useGLTF("/3D/model4.glb");
  return (
    <group position={position} rotation={rotation} scale={scale} dispose={null}>
      <mesh geometry={nodes.Sphere026.geometry} material={material} />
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
