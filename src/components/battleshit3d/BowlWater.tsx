'use client';

import type { ThreeEvent } from '@react-three/fiber';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CircleGeometry, Color, DataTexture, RedFormat, ShaderMaterial, Vector3 } from 'three';

import { BOARD_SIZE } from '@/constants/battleshit';
import { BOWL_DEPTH_SCALE, MAX_RIPPLES, RIPPLE_SECONDS, SCENE_COLORS, WATER_RADIUS } from '@/constants/battleshit3d';
import type { BattleshitGame } from '@/types/battleshit';
import { cellAt, cellCenter, cellStates } from '@/utils/battleshit3d';

interface BowlWaterProps {
  game: BattleshitGame;
  highlight: number | null;
  onHover: (cell: number | null) => void;
  onFire: (cell: number) => void;
}

const vertexShader = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPos = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uHighlight;
  uniform sampler2D uCells;
  uniform vec3 uRipples[${MAX_RIPPLES}];
  uniform vec3 uDeep;
  uniform vec3 uLight;
  uniform vec3 uFoam;
  uniform vec3 uHighlightColor;
  varying vec2 vPos;

  void main() {
    vec2 p = vPos;
    float wave = sin(p.x * 1.3 + uTime * 0.8) + sin(p.y * 1.7 - uTime * 0.6) + sin((p.x + p.y) * 0.9 + uTime * 0.5);
    vec3 color = wave > 1.7 ? mix(uDeep, uLight, 0.5) : uDeep;

    vec2 b = p + ${(BOARD_SIZE / 2).toFixed(1)};
    if (b.x >= 0.0 && b.y >= 0.0 && b.x < ${BOARD_SIZE.toFixed(1)} && b.y < ${BOARD_SIZE.toFixed(1)}) {
      vec2 cell = floor(b);
      vec2 f = fract(b);
      float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
      color = mix(color, uFoam, (1.0 - smoothstep(0.015, 0.035, edge)) * 0.35);

      float state = texture2D(uCells, (cell + 0.5) / ${BOARD_SIZE.toFixed(1)}).r * 255.0;
      if (state > 0.5 && state < 1.5) {
        float ring = 1.0 - smoothstep(0.03, 0.06, abs(length(f - 0.5) - 0.24));
        color = mix(color, uFoam, ring * 0.8);
      }
      if (abs(cell.y * ${BOARD_SIZE.toFixed(1)} + cell.x - uHighlight) < 0.5) {
        color = mix(color, uHighlightColor, 0.25 + 0.65 * (1.0 - smoothstep(0.035, 0.075, edge)));
      }
    }

    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec3 ripple = uRipples[i];
      float age = uTime - ripple.z;
      if (ripple.z < 0.0 || age < 0.0 || age > ${RIPPLE_SECONDS.toFixed(2)}) continue;
      float band = 1.0 - smoothstep(0.04, 0.1, abs(length(p - ripple.xy) - age * 1.6));
      color = mix(color, uFoam, band * 0.7 * (1.0 - age / ${RIPPLE_SECONDS.toFixed(2)}));
    }

    float rim = length(vec2(p.x, p.y / ${BOWL_DEPTH_SCALE.toFixed(2)})) / ${WATER_RADIUS.toFixed(2)};
    color = mix(color, uFoam, smoothstep(0.93, 0.98, rim) * 0.8);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const createUniforms = () => ({
  uTime: { value: 0 },
  uHighlight: { value: -1 },
  uCells: {
    value: new DataTexture(new Uint8Array(BOARD_SIZE * BOARD_SIZE), BOARD_SIZE, BOARD_SIZE, RedFormat)
  },
  uRipples: { value: Array.from({ length: MAX_RIPPLES }, () => new Vector3(0, 0, -1)) },
  uDeep: { value: new Color(SCENE_COLORS.waterDeep) },
  uLight: { value: new Color(SCENE_COLORS.waterLight) },
  uFoam: { value: new Color(SCENE_COLORS.foam) },
  uHighlightColor: { value: new Color(SCENE_COLORS.highlight) }
});

export const BowlWater = ({ game, highlight, onHover, onFire }: BowlWaterProps) => {
  const geometry = useMemo(
    () => new CircleGeometry(WATER_RADIUS, 96).rotateX(-Math.PI / 2).scale(1, 1, BOWL_DEPTH_SCALE),
    []
  );
  const [uniforms] = useState(createUniforms);
  const material = useRef<ShaderMaterial>(null);
  const nextRipple = useRef(0);
  const shownGame = useRef<BattleshitGame | null>(null);

  useEffect(() => () => geometry.dispose(), [geometry]);

  // Uniforms change here, on the render loop, so React never sees them mutate.
  useFrame(({ clock }) => {
    const current = material.current?.uniforms;
    if (!current) return;
    current.uTime.value = clock.elapsedTime;
    current.uHighlight.value = highlight ?? -1;
    if (shownGame.current === game) return;
    shownGame.current = game;
    const cells = current.uCells.value as DataTexture;
    (cells.image.data as Uint8Array).set(cellStates(game));
    cells.needsUpdate = true;
    if (game.lastCell === null) return;
    const [x, z] = cellCenter(game.lastCell);
    (current.uRipples.value as Vector3[])[nextRipple.current].set(x, z, clock.elapsedTime);
    nextRipple.current = (nextRipple.current + 1) % MAX_RIPPLES;
  });

  const cellOf = (event: ThreeEvent<PointerEvent | MouseEvent>) => cellAt(event.point.x, event.point.z);

  return (
    <mesh
      geometry={geometry}
      onPointerMove={event => onHover(cellOf(event))}
      onPointerLeave={() => onHover(null)}
      onClick={event => {
        const cell = cellOf(event);
        if (cell !== null) onFire(cell);
      }}
    >
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
};
