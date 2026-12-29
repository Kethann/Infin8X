import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/** Exact-contour, closed lens surfaces baked by scripts/build-rounded-ribbons.py and packed by scripts/pack-intro.mjs. */
export async function decodeRibbon(buffer: ArrayBuffer) {
  await MeshoptDecoder.ready;
  const [magic, count, indexCount, positionBytes, normalBytes, indexBytes] = new Uint32Array(buffer, 0, 6);
  if (magic !== 0x32424952 || buffer.byteLength !== 48 + positionBytes + normalBytes + indexBytes) throw new Error('Invalid ribbon geometry');
  const box = new Float32Array(buffer, 24, 6), bytes = new Uint8Array(buffer, 48);
  const packedPosition = new Uint8Array(count * 8), packedNormal = new Uint8Array(count * 8), index = new Uint8Array(indexCount * 4);
  MeshoptDecoder.decodeVertexBuffer(packedPosition, count, 8, bytes.subarray(0, positionBytes));
  MeshoptDecoder.decodeVertexBuffer(packedNormal, count, 8, bytes.subarray(positionBytes, positionBytes + normalBytes), 'OCTAHEDRAL');
  MeshoptDecoder.decodeIndexBuffer(index, indexCount, 4, bytes.subarray(positionBytes + normalBytes));
  const from = new Uint16Array(packedPosition.buffer), position = new Float32Array(count * 3), uv = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 3; k++) position[i * 3 + k] = from[i * 4 + k] / 16383 * (box[3 + k] - box[k]) + box[k];
    // the artwork is projected straight onto the surface: 1000 units wide, 2787 × 936 px
    uv[i * 2] = position[i * 3] / 1000 + .5; uv[i * 2 + 1] = position[i * 3 + 1] * 2.97756411e-3 + .5;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int16Array(packedNormal.buffer), 4), 3, 0, true));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(index.buffer), 1));
  geometry.computeBoundingSphere();
  return geometry;
}
