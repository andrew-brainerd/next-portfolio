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
const RAMP_SIZE = 256;
const LINE_WIDTHS: Record<string, number> = {
  Skin: 0.015,
  SkinBack: 0.015,
  Hair: 0.012,
  Cap: 0.016,
  CapStrap: 0.014,
  Brim: 0.016,
  Frame: 0.01,
  Shirt: 0.016,
  Collar: 0.014,
  Pack: 0.016
};
const NO_SHADOW_ON = ['Hair', 'Frame'];
const LENS = 'Lens';
export const OUTLINE = 'Outline';

/** Brightness, 0 to 1, of a surface facing the light by `facing` (-1 away, 1 straight on): one crisp step. */
export const toonStep = (facing: number): number => {
  const t = Math.min(1, Math.max(0, (facing - 0.2) / 0.06));
  return t * t * (3 - 2 * t);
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
    const shaded = name in LINE_WIDTHS;
    const shared = { name, map, color, side, transparent, opacity, vertexColors, depthWrite: !transparent };
    mesh.material = shaded ? new MeshToonMaterial({ ...shared, gradientMap: ramp }) : new MeshBasicMaterial(shared);
    mesh.userData.toon = true;
    mesh.castShadow = shaded;
    mesh.receiveShadow = shaded && !NO_SHADOW_ON.includes(name);
    if (name === LENS) mesh.renderOrder = 2;
    if (shaded) mesh.add(createOutline(mesh, LINE_WIDTHS[name]));
  });
};

/** Keeps each outline on the same expression as the mesh it surrounds. */
export const syncOutlines = (mesh: Mesh): void => {
  mesh.children.forEach(child => {
    if (child.name === OUTLINE) (child as Mesh).morphTargetInfluences = mesh.morphTargetInfluences;
  });
};
