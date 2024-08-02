import { Canvas } from "@react-three/fiber";

const FloatingShapes = () => {
  return (
    <div className="absolute left-0 top-0 h-screen w-full border border-red-500">
      <Canvas>
        <ambientLight intensity={0.1} />
        <directionalLight color="red" position={[0, 0, 5]} />
        <mesh>
          <boxGeometry />
          <meshNormalMaterial />
        </mesh>
      </Canvas>
    </div>
  );
};

export default FloatingShapes;
