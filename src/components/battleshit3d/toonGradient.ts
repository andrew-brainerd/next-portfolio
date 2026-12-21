import { DataTexture, NearestFilter, RedFormat } from 'three';

// Three flat light bands for MeshToonMaterial (spec D-9)
export const toonGradient = new DataTexture(Uint8Array.from([90, 175, 255]), 3, 1, RedFormat);
toonGradient.minFilter = NearestFilter;
toonGradient.magFilter = NearestFilter;
toonGradient.needsUpdate = true;
