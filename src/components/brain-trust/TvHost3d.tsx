'use client';

import { useEffect, useRef } from 'react';

import {
  BRAIN_TRUST_BLINK,
  BRAIN_TRUST_FACE_MESHES,
  BRAIN_TRUST_FACE_SHEET,
  BRAIN_TRUST_HOST_CLIPS,
  BRAIN_TRUST_HOST_FRAMING,
  BRAIN_TRUST_HOST_HEIGHT_M,
  BRAIN_TRUST_HOST_TURN_RAD,
  BRAIN_TRUST_LOOPING_CLIPS,
  BRAIN_TRUST_TALK_STEP_S,
  BRAIN_TRUST_TOON
} from '@/constants/brainTrust3d';
import type { BrainTrustHostPose } from '@/types/brainTrust';
import {
  between,
  faceCellOffset,
  faceCells,
  hostCameraPlacement,
  hostFace,
  hostPoseClip,
  hostTalkClip,
  pickTalkMouth
} from '@/utils/brainTrustHost3d';

interface TvHost3dProps {
  model: string;
  pose: BrainTrustHostPose;
  speaking: boolean;
  onReady: () => void;
  onFail: () => void;
}

// The 3D host between the empty stage and the podium layer: cel shading, ink outline, smooth motion (D-15),
// swapped face decals (TJ-03). three.js loads only when this mounts.
export const TvHost3d = ({ model, pose, speaking, onReady, onFail }: TvHost3dProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ pose, speaking });
  const callbacks = useRef({ onReady, onFail });
  useEffect(() => {
    live.current = { pose, speaking };
    callbacks.current = { onReady, onFail };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const { OutlineEffect } = await import('three/addons/effects/OutlineEffect.js');
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        callbacks.current.onFail();
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, BRAIN_TRUST_TOON.maxPixelRatio));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const { thickness, color } = BRAIN_TRUST_TOON.outline;
      const effect = new OutlineEffect(renderer, { defaultThickness: thickness, defaultColor: color, defaultAlpha: 1 });

      const scene = new THREE.Scene();
      const h = BRAIN_TRUST_TOON.hemisphere;
      scene.add(new THREE.HemisphereLight(h.sky, h.ground, h.intensity));
      const key = new THREE.DirectionalLight(BRAIN_TRUST_TOON.key.color, BRAIN_TRUST_TOON.key.intensity);
      key.position.set(...BRAIN_TRUST_TOON.key.position);
      scene.add(key);

      const framing = BRAIN_TRUST_HOST_FRAMING;
      const placement = hostCameraPlacement(framing);
      const camera = new THREE.PerspectiveCamera(framing.fovDeg, framing.stageWidthPx / framing.stageHeightPx, 0.05, 50);
      camera.position.set(...placement.position);
      camera.lookAt(...placement.target);

      const ramp = new THREE.DataTexture(
        new Uint8Array(BRAIN_TRUST_TOON.bands.flatMap(v => [v, v, v, 255])),
        BRAIN_TRUST_TOON.bands.length,
        1,
        THREE.RGBAFormat
      );
      ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
      ramp.needsUpdate = true;

      let gltf: Awaited<ReturnType<InstanceType<typeof GLTFLoader>['loadAsync']>>;
      try {
        gltf = await new GLTFLoader().loadAsync(model);
      } catch {
        renderer.dispose();
        if (!disposed) callbacks.current.onFail();
        return;
      }
      if (disposed) {
        renderer.dispose();
        return;
      }

      const root = gltf.scene;
      const faceNames = [BRAIN_TRUST_FACE_MESHES.mouth, ...BRAIN_TRUST_FACE_MESHES.eyes];
      const faceMaps: Record<string, InstanceType<typeof THREE.Texture>> = {};
      root.traverse(o => {
        if (!(o instanceof THREE.Mesh)) return;
        const old = o.material as InstanceType<typeof THREE.MeshStandardMaterial>;
        if (faceNames.includes(o.name) && old.map) {
          // Each decal swaps cells on its own, so each gets its own copy of the sheet.
          const map = old.map.clone();
          map.generateMipmaps = false;
          map.minFilter = THREE.LinearFilter;
          map.needsUpdate = true;
          faceMaps[o.name] = map;
          o.material = new THREE.MeshToonMaterial({
            map,
            gradientMap: ramp,
            alphaTest: 0.5,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
          });
          o.material.userData.outlineParameters = { visible: false };
        } else {
          o.material = new THREE.MeshToonMaterial({
            map: old.map ?? null,
            color: old.map ? 0xffffff : old.color,
            gradientMap: ramp
          });
        }
        o.frustumCulled = false;
      });
      const box = new THREE.Box3().setFromObject(root);
      root.scale.setScalar(BRAIN_TRUST_HOST_HEIGHT_M / (box.max.y - box.min.y || BRAIN_TRUST_HOST_HEIGHT_M));
      const fitted = new THREE.Box3().setFromObject(root);
      root.position.set(-(fitted.min.x + fitted.max.x) / 2, -fitted.min.y, -(fitted.min.z + fitted.max.z) / 2);
      const turn = new THREE.Group();
      turn.add(root);
      turn.rotation.y = BRAIN_TRUST_HOST_TURN_RAD;
      scene.add(turn);

      const mixer = new THREE.AnimationMixer(root);
      const actions = Object.fromEntries(gltf.animations.map(c => [c.name, mixer.clipAction(c)]));
      let active: (typeof actions)[string] | null = null;
      const play = (name: string) => {
        const next = actions[name];
        if (!next || next === active) return;
        next.reset();
        next.setLoop(BRAIN_TRUST_LOOPING_CLIPS.includes(name) ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
        next.clampWhenFinished = true;
        next.play();
        if (active) active.crossFadeTo(next, BRAIN_TRUST_TOON.crossfadeS, false);
        active = next;
      };
      mixer.addEventListener('finished', () => play(hostPoseClip(live.current.pose)));
      play(BRAIN_TRUST_HOST_CLIPS.idle);

      const setCell = (name: string, cell: number, base: number) => {
        const map = faceMaps[name];
        if (map) map.offset.set(...faceCellOffset(cell, base, BRAIN_TRUST_FACE_SHEET.cols, BRAIN_TRUST_FACE_SHEET.rows));
      };

      const resize = () => {
        const { clientWidth: w, clientHeight: ht } = canvas;
        if (w && ht) renderer.setSize(w, ht, false);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      resize();

      let lastPose = live.current.pose;
      let lastSpeaking = false;
      let lines = 0;
      let nextBlink = between(BRAIN_TRUST_BLINK.minS, BRAIN_TRUST_BLINK.maxS);
      let blinkLeft = 0;
      let talkLeft = 0;
      let talkMouth = pickTalkMouth();
      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        const dt = Math.min(clock.getDelta(), 0.1);
        const { pose: p, speaking: s } = live.current;
        if (p !== lastPose) {
          play(hostPoseClip(p));
          lastPose = p;
        }
        if (s && !lastSpeaking && p === 'idle') play(hostTalkClip(lines++));
        lastSpeaking = s;

        nextBlink -= dt;
        if (blinkLeft > 0) blinkLeft -= dt;
        if (nextBlink <= 0) {
          blinkLeft = BRAIN_TRUST_BLINK.holdS;
          nextBlink = between(BRAIN_TRUST_BLINK.minS, BRAIN_TRUST_BLINK.maxS);
        }
        talkLeft -= dt;
        if (talkLeft <= 0) {
          talkMouth = pickTalkMouth();
          talkLeft = between(...BRAIN_TRUST_TALK_STEP_S);
        }
        const cells = faceCells(hostFace(p, s, blinkLeft > 0, talkMouth));
        setCell(BRAIN_TRUST_FACE_MESHES.mouth, cells.mouth, BRAIN_TRUST_FACE_SHEET.baseMouthCell);
        for (const eye of BRAIN_TRUST_FACE_MESHES.eyes) setCell(eye, cells.eyes, BRAIN_TRUST_FACE_SHEET.baseEyeCell);

        mixer.update(dt);
        effect.render(scene, camera);
      });
      callbacks.current.onReady();

      cleanup = () => {
        renderer.setAnimationLoop(null);
        observer.disconnect();
        mixer.stopAllAction();
        root.traverse(o => {
          if (o instanceof THREE.Mesh) {
            o.geometry.dispose();
            (o.material as InstanceType<typeof THREE.Material>).dispose();
          }
        });
        Object.values(faceMaps).forEach(m => m.dispose());
        ramp.dispose();
        renderer.dispose();
      };
    })().catch(() => {
      if (!disposed) callbacks.current.onFail();
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [model]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />;
};
