import { Environment, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import { useState, useEffect } from "react";
import { useSpring, useMotionValue } from "framer-motion";

// Model Components
function SpringMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model1.glb");
  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Plane054.geometry} material={materials["Material.008"]} />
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

export function RingMesh(props) {
  const { nodes, materials } = useGLTF("/3D/model3.glb");

  return (
    <group {...props} dispose={null} position={[-13, 5, 0]}>
      <mesh geometry={nodes.BezierCircle.geometry} material={materials["Material.008"]} />
    </group>
  );
}

// CameraController Component
const CameraController = () => {
  const { maxFollowDistance } = useControls({
    maxFollowDistance: {
      value: 0.06,
      min: 0.01,
      max: 0.08,
    },
    ease: {
      value: 25,
      min: 5,
      max: 50,
    },
  });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Framer Motion motion values
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Framer Motion springs
  const springX = useSpring(x, { stiffness: 200, damping: 25 });
  const springY = useSpring(y, { stiffness: 200, damping: 25 });

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const xValue = (clientX / innerWidth) * 2 - 1;
    const yValue = -(clientY / innerHeight) * 2 + 1;
    setMousePos({ x: xValue, y: yValue });
  };

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Update motion values directly
  useEffect(() => {
    x.set(mousePos.x * maxFollowDistance);
    y.set(mousePos.y * -maxFollowDistance);
  }, [mousePos, x, y]);

  useFrame(({ camera }) => {
    camera.rotation.x = springY.get();
    camera.rotation.y = springX.get();
  });

  return null;
};

// FloatingShapes Component
const FloatingShapes = () => {
  const { lightIntensity } = useControls({
    lightIntensity: {
      value: 0.6,
      min: 0,
      max: 1,
    },
  });

  return (
    <div className="absolute left-0 top-0 z-50 h-screen w-full border border-red-500">
      <Canvas camera={{ position: [0, 0, 40], fov: 30 }}>
        <ambientLight intensity={lightIntensity} />
        <SpringMesh position={[10, 0, 0]} />
        <CylinderMesh position={[-22, 0, 0]} rotation={[180, 0, 0]} />
        <RingMesh position={[0, 8, 0]} />
        <Environment preset="city" />
        <CameraController /> {/* Include CameraController inside Canvas */}
      </Canvas>
    </div>
  );
};

export default FloatingShapes;
