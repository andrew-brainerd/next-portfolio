import { BoxGeometry, Mesh, MeshStandardMaterial, MeshToonMaterial, Object3D } from 'three';
import { describe, expect, it } from 'vitest';

import { applyToonLook, OUTLINE, syncOutlines, toonStep } from './toonHead';

const createModel = () => {
  const material = new MeshStandardMaterial();
  material.name = 'Skin';
  const mesh = new Mesh(new BoxGeometry(), material);
  const scene = new Object3D();
  scene.add(mesh);
  return { scene, mesh };
};

describe('toonStep', () => {
  it('goes from dark through a flat middle tone to full light', () => {
    expect(toonStep(-1)).toBe(0);
    expect(toonStep(0.2)).toBeCloseTo(0.62);
    expect(toonStep(0.35)).toBeCloseTo(0.62);
    expect(toonStep(1)).toBeCloseTo(1);
  });
});

describe('applyToonLook', () => {
  it('shades the mesh and adds one outline, even when applied twice', () => {
    const { scene, mesh } = createModel();
    applyToonLook(scene);
    applyToonLook(scene);
    expect(mesh.material).toBeInstanceOf(MeshToonMaterial);
    expect(mesh.children.map(child => child.name)).toEqual([OUTLINE]);
  });
});

describe('syncOutlines', () => {
  it('gives the outline the expression of its mesh', () => {
    const { scene, mesh } = createModel();
    applyToonLook(scene);
    mesh.morphTargetInfluences = [0.4];
    syncOutlines(mesh);
    expect((mesh.children[0] as Mesh).morphTargetInfluences).toEqual([0.4]);
  });
});
