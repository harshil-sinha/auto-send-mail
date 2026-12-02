import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Float } from '@react-three/drei';

function LoaderCore() {
  const mesh = useRef();
  
  useFrame((state) => {
    if (mesh.current) {
        mesh.current.rotation.x = state.clock.getElapsedTime() * 0.5;
        mesh.current.rotation.y = state.clock.getElapsedTime() * 0.2;
    }
  });

  return (
    <Float speed={5} rotationIntensity={2} floatIntensity={2}>
      <mesh ref={mesh}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial
          color="#6366f1"
          speed={3}
          distort={0.4}
          radius={1}
        />
      </mesh>
    </Float>
  );
}

export default function Loading3D() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 9999,
      background: 'rgba(2, 6, 23, 0.7)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: 'white'
    }}>
      <div style={{ width: '200px', height: '200px' }}>
        <Canvas camera={{ position: [0, 0, 3] }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} />
          <LoaderCore />
        </Canvas>
      </div>
      <p style={{ 
        marginTop: '1rem', 
        fontSize: '1rem', 
        fontWeight: '500',
        letterSpacing: '0.1em',
        textTransform: 'uppercase'
      }}>
        Processing...
      </p>
    </div>
  );
}
