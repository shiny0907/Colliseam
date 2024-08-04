import { OrbitControls, Stage, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";

function Model(props) {
  const { nodes, materials } = useGLTF("/3D/model1.glb");
  return (
    <group {...props} dispose={null}>
      <mesh castShadow receiveShadow geometry={nodes.Plane054.geometry} material={materials["Material.008"]} position={[45, 0, 0]} scale={3} />
    </group>
  );
}
function Modeltwo(props) {
  const { nodes, materials } = useGLTF("/3D/model2.glb");
  return (
    <group {...props} dispose={null}>
      <mesh castShadow receiveShadow geometry={nodes.Circle001.geometry} material={materials["Material.008"]} position={[-5, 20, 0]} scale={1} />
    </group>
  );
}

export function Modelthree(props) {
  const { nodes, materials } = useGLTF("/3D/model3.glb");
  return (
    <group {...props} castShadow={false} receiveShadow={false} dispose={null}>
      <mesh
        castShadow={false}
        receiveShadow={false}
        geometry={nodes.BezierCircle.geometry}
        material={materials["Material.008"]}
        position={[-30, 0, 0]}
        rotation={[10, 3, 2]}
        scale={4}
      />
    </group>
  );
}

const FloatingShapes = () => {
  return (
    <div className="absolute left-0 top-0 z-50 h-screen w-full border border-red-500">
      <Canvas dpr={[1, 2]} camera={{ fov: 50 }}>
        <Suspense fallback={null}>
          <Stage preset="rembrandt" intensity={1} environment="park">
            false
            <Model />
            <Modeltwo />
            <Modelthree />
            false
          </Stage>
        </Suspense>
        <OrbitControls autoRotate enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
};

export default FloatingShapes;
