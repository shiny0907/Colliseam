import { OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";

function Model(props) {
  const { nodes, materials } = useGLTF("/clay.glb");
  return (
    <group {...props} dispose={null}>
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Plane054.geometry}
        material={materials["Material.008"]}
        position={[40.013, -0.003, 3.444]}
        rotation={[0.074, 0.08, 0.074]}
        scale={3}
      />
    </group>
  );
}

const FloatingShapes = () => {
  return (
    <div className="absolute left-0 top-0 z-50 h-screen w-full border border-red-500">
      <Canvas camera={{ fov: 70, position: [0, 0, 65] }}>
        <Model />
        {/* <Model2 /> */}
        {/* <Model3 />
        <Model4 />
        <Model5 />
        <Model6 />
        <Model7 />
        <Model8 /> */}

        <directionalLight visible position={[2, 0, 6]} />

        <ambientLight />
      </Canvas>
    </div>
  );
};

export default FloatingShapes;
