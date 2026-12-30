import {
  BackSide,
  Color,
  DataTexture,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  MeshToonMaterial,
  type Object3D,
  RedFormat,
  Vector3
} from 'three';

const INK = '#2a1a1c';
const RAMP_SIZE = 64;
const SHADED = ['Skin', 'SkinBack', 'Hair', 'Hoodie'];
const LINE_WIDTHS: Record<string, number> = { Skin: 0.011, SkinBack: 0.011, Hair: 0.011, Hoodie: 0.013 };
export const OUTLINE = 'Outline';

/** Brightness, 0 to 1, of a surface facing the light by `facing` (-1 away, 1 straight on): two soft-edged steps. */
export const toonStep = (facing: number): number => {
  const ease = (from: number, to: number) => {
    const t = Math.min(1, Math.max(0, (facing - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  return 0.62 * ease(-0.02, 0.1) + 0.38 * ease(0.38, 0.6);
};

const createRamp = (): DataTexture => {
  const steps = Uint8Array.from({ length: RAMP_SIZE }, (_, i) => 255 * toonStep((i / (RAMP_SIZE - 1)) * 2 - 1));
  const ramp = new DataTexture(steps, RAMP_SIZE, 1, RedFormat);
  ramp.minFilter = LinearFilter;
  ramp.magFilter = LinearFilter;
  ramp.needsUpdate = true;
  return ramp;
};

const createOutline = (mesh: Mesh, width: number): Mesh => {
  const material = new MeshBasicMaterial({ color: new Color(INK), side: BackSide });
  const scale = mesh.getWorldScale(new Vector3()).x;
  material.onBeforeCompile = shader => {
    shader.uniforms.lineWidth = { value: width / scale };
    shader.vertexShader = `uniform float lineWidth;\n${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      'transformed += normalize(normal) * lineWidth;\n#include <project_vertex>'
    );
  };
  const outline = new Mesh(mesh.geometry, material);
  outline.name = OUTLINE;
  outline.frustumCulled = false;
  outline.morphTargetDictionary = mesh.morphTargetDictionary;
  outline.morphTargetInfluences = mesh.morphTargetInfluences;
  return outline;
};

/** Swaps the model's materials for cel shading with ink outlines. Safe to call again on the same model. */
export const applyToonLook = (scene: Object3D): void => {
  const meshes: Mesh[] = [];
  scene.updateMatrixWorld(true);
  scene.traverse(object => {
    object.frustumCulled = false;
    if (object instanceof Mesh && object.name !== OUTLINE && !object.userData.toon) meshes.push(object);
  });
  const ramp = createRamp();
  meshes.forEach(mesh => {
    const source = mesh.material as MeshStandardMaterial;
    const { name, map, color, side, transparent, opacity, vertexColors } = source;
    const shaded = SHADED.includes(name);
    const shared = { name, map, color, side, transparent, opacity, vertexColors, depthWrite: !transparent };
    mesh.material = shaded ? new MeshToonMaterial({ ...shared, gradientMap: ramp }) : new MeshBasicMaterial(shared);
    mesh.userData.toon = true;
    mesh.castShadow = shaded;
    mesh.receiveShadow = shaded && name !== 'Hair';
    if (shaded) mesh.add(createOutline(mesh, LINE_WIDTHS[name]));
  });
};

/** Keeps each outline on the same expression as the mesh it surrounds. */
export const syncOutlines = (mesh: Mesh): void => {
  mesh.children.forEach(child => {
    if (child.name === OUTLINE) (child as Mesh).morphTargetInfluences = mesh.morphTargetInfluences;
  });
};
