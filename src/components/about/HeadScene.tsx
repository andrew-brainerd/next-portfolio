'use client';

import { useAnimations, useGLTF } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { type Mesh, type MeshStandardMaterial, type Object3D, PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { Point } from '@/types/headPortrait';
import { easeFactor, gazeToward } from '@/utils/headGaze';
import { layerMorphs } from '@/utils/headMorphs';

interface HeadSceneProps {
  visible: boolean;
  smiling: boolean;
  onReady: () => void;
}

interface HeadProps {
  smiling: boolean;
  reducedMotion: boolean;
  onReady: () => void;
}

const MODEL = '/models/head.glb';
const SMILE = { smileL: 0.62, smileR: 0.55, upperUp: 0.08, browUpL: 0.35, browUpR: 0.25 };
const SMILE_SQUINT = 0.12;
const HAIR_MATERIALS = ['Hair', 'Strands'];
const LOOK_AWAY_MS = 4000;

const Lighting = () => {
  const getState = useThree(state => state.get);

  useEffect(() => {
    const { gl, scene } = getState();
    const generator = new PMREMGenerator(gl);
    const environment = generator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      environment.dispose();
      generator.dispose();
    };
  }, [getState]);

  return (
    <>
      <directionalLight
        position={[-2, 2.5, 4]}
        intensity={2.6}
        color="#fff1e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.02}
        shadow-radius={4}
      >
        <orthographicCamera attach="shadow-camera" args={[-2, 2, 2, -2, 0.5, 10]} />
      </directionalLight>
      <directionalLight position={[2.5, 1.2, -5]} intensity={0.45} color="#c3d6f5" />
    </>
  );
};

const Head = ({ smiling, reducedMotion, onReady }: HeadProps) => {
  const { scene, animations } = useGLTF(MODEL, false, true);
  const { actions } = useAnimations(animations, scene);
  const canvas = useThree(state => state.gl.domElement);
  const invalidate = useThree(state => state.invalidate);
  const pointer = useRef<(Point & { at: number }) | null>(null);
  const smile = useRef(0);
  const poses = useRef(new Map<Mesh, number[]>());
  const gaze = useRef({ headYaw: 0, headPitch: 0, eyeYaw: 0, eyePitch: 0 });

  useEffect(() => {
    scene.traverse((object: Object3D) => {
      object.frustumCulled = false;
      const material = (object as Mesh).material as MeshStandardMaterial | undefined;
      if (!material) return;
      object.castShadow = !material.transparent;
      object.receiveShadow = !HAIR_MATERIALS.includes(material.name);
    });
    onReady();
  }, [scene, onReady]);

  useEffect(() => {
    if (reducedMotion) {
      actions.Idle?.stop();
      return;
    }
    actions.Idle?.play();
    const track = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY, at: performance.now() };
    };
    window.addEventListener('pointermove', track, { passive: true });
    window.addEventListener('pointerdown', track, { passive: true });
    return () => {
      window.removeEventListener('pointermove', track);
      window.removeEventListener('pointerdown', track);
    };
  }, [actions, reducedMotion]);

  useEffect(() => invalidate(), [invalidate, smiling]);

  useFrame(() => {
    poses.current.forEach((pose, mesh) => {
      mesh.morphTargetInfluences = [...pose];
    });
  }, -1);

  useFrame((_, delta) => {
    const face = scene.getObjectByName('Face');
    const look = scene.getObjectByName('Look');
    if (!face || !look) return;

    const faces: Mesh[] = [];
    face.traverse(object => {
      if ((object as Mesh).morphTargetInfluences) faces.push(object as Mesh);
    });
    if (reducedMotion) faces.forEach(mesh => mesh.morphTargetInfluences?.fill(0));

    const target = pointer.current;
    const box = canvas.getBoundingClientRect();
    const center = { x: box.left + box.width / 2, y: box.top + box.height * 0.45 };
    const following = target && performance.now() - target.at < LOOK_AWAY_MS;
    const goal = gazeToward(following ? target : center, center);
    const current = gaze.current;
    const headEase = easeFactor(delta, 4);
    const eyeEase = easeFactor(delta, 14);
    current.headYaw += (goal.headYaw - current.headYaw) * headEase;
    current.headPitch += (goal.headPitch - current.headPitch) * headEase;
    current.eyeYaw += (goal.eyeYaw - current.eyeYaw) * eyeEase;
    current.eyePitch += (goal.eyePitch - current.eyePitch) * eyeEase;
    smile.current += ((smiling ? 1 : 0) - smile.current) * (reducedMotion ? 1 : easeFactor(delta, 7));

    look.rotation.set(current.headPitch, current.headYaw, 0);
    ['EyeL', 'EyeR'].forEach(name => scene.getObjectByName(name)?.rotation.set(current.eyePitch, current.eyeYaw, 0));
    faces.forEach(mesh => {
      const pose = [...(mesh.morphTargetInfluences ?? [])];
      const names = mesh.morphTargetDictionary ?? {};
      const eyesOpen = 1 - Math.max(pose[names.blinkL] ?? 0, pose[names.blinkR] ?? 0);
      const smiles = Object.entries(SMILE).map(([name, amount]) => [name, amount * smile.current]);
      poses.current.set(mesh, pose);
      mesh.morphTargetInfluences = layerMorphs(pose, names, {
        ...Object.fromEntries(smiles),
        squint: SMILE_SQUINT * smile.current * eyesOpen,
        lookDown: Math.max(0, current.eyePitch) * 0.9 * eyesOpen,
        lookUp: Math.max(0, -current.eyePitch) * 0.9
      });
    });
  });

  return <primitive object={scene} />;
};

export const HeadScene = ({ visible, smiling, onReady }: HeadSceneProps) => {
  const reducedMotion = usePrefersReducedMotion();
  const activeLoop = reducedMotion ? 'demand' : 'always';

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      frameloop={visible ? activeLoop : 'never'}
      camera={{ fov: 24, near: 0.1, far: 50, position: [0, -0.05, 8.4] }}
      gl={{ alpha: true, toneMappingExposure: 0.82 }}
      onCreated={({ camera }) => camera.lookAt(0, -0.05, 0)}
      aria-hidden
    >
      <Lighting />
      <Head smiling={smiling} reducedMotion={reducedMotion} onReady={onReady} />
    </Canvas>
  );
};
