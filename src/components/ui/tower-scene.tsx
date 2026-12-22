import { Component, Suspense, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF, ContactShadows } from '@react-three/drei';
import type { Group } from 'three';

function Building({ paused }: { paused: boolean }) {
 const { scene } = useGLTF('/assets/cyrune-tower.glb');
 const group = useRef<Group>(null);
 useFrame(({ pointer }, delta) => {
  if (!group.current) return;
  const target = paused ? 0 : pointer.x * .09;
  group.current.rotation.y += (target - group.current.rotation.y) * Math.min(delta * 3, 1);
 });
 return <group ref={group} position={[0, -2.75, 0]} scale={.046}><primitive object={scene} /></group>;
}
function Studio() {
 return <Environment resolution={128} frames={1}>
  <Lightformer form="rect" intensity={3} color="#FAF8F3" position={[-5, 5, 4]} scale={[5, 10, 1]} rotation-y={Math.PI / 4} />
  <Lightformer form="rect" intensity={4} color="#FAF8F3" position={[5, 2, 1]} scale={[2, 10, 1]} rotation-y={-Math.PI / 3} />
  <Lightformer form="rect" intensity={1} color="#FAF8F3" position={[0, 8, 0]} scale={[8, 8, 1]} rotation-x={Math.PI / 2} />
 </Environment>;
}
class SceneBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
 state = { failed: false };
 static getDerivedStateFromError() { return { failed: true }; }
 render() { return this.state.failed ? null : this.props.children; }
}
export default function TowerScene({ paused }: { paused: boolean }) {
 return <SceneBoundary><Canvas orthographic camera={{ position: [12, 6, 18], zoom: 76, near: .1, far: 100 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} fallback={null} aria-hidden="true">
  <Suspense fallback={null}><ambientLight intensity={.65} /><directionalLight position={[3, 8, 5]} intensity={2.5} color="#FAF8F3" /><Studio /><Building paused={paused} /><ContactShadows position={[0,-2.77,0]} opacity={.18} scale={12} blur={2.8} far={5} resolution={256} frames={1} /></Suspense>
 </Canvas></SceneBoundary>;
}
