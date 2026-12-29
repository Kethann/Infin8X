// Packs the intro's files for the web: node scripts/pack-intro.mjs (after build-rounded-ribbons.py).
// The two ribbon meshes were 10.8 MB, more than a phone could fetch before the intro's time limit. Positions are kept to
// 1/16383 of the logo, normals to 11 bits, triangles are only reordered within the front sheet and within the back sheet (front first matters while the logo is
// see-through; within one sheet nothing overlaps).
// Texture coordinates are not stored: they are exact functions of the position (see src/hero/roundedRibbon.ts).
// Files are cached for a year: when one changes, bump the folder's version here and in src/hero/introAssets.ts.
import fs from 'node:fs';
import { MeshoptEncoder as E, MeshoptDecoder as D } from 'meshoptimizer';
await E.ready; await D.ready;
const source = 'source-assets/logo-mesh/', out = 'public/brand/intro-v2/';
for (const name of ['front', 'rear']) {
  const file = fs.readFileSync(`${source}ribbon-${name}.bin`), buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.length);
  const [, count, indexCount] = new Uint32Array(buffer, 0, 3);
  const position = new Float32Array(buffer, 12, count * 3), normal = new Float32Array(buffer, 12 + count * 12, count * 3);
  const index = new Uint32Array(buffer, 12 + count * 32, indexCount).slice(), half = indexCount / 2;
  const facing = (t) => { const [a, b, c] = [index[t], index[t + 1], index[t + 2]].map((v) => v * 3); return (position[b] - position[a]) * (position[c + 1] - position[a + 1]) - (position[b + 1] - position[a + 1]) * (position[c] - position[a]); };
  for (let t = 0; t < indexCount; t += 3) if ((facing(t) > 0) !== (t < half)) throw new Error('Expected the front sheet, then the back sheet');
  for (const start of [0, half]) {
    // numbered from zero for the optimiser, then put back
    const part = index.slice(start, start + half), ids = new Map(), back = [];
    for (let i = 0; i < half; i++) { let id = ids.get(part[i]); if (id === undefined) { id = back.length; ids.set(part[i], id); back.push(part[i]); } part[i] = id; }
    const [moved] = E.reorderMesh(part, true, true), old = new Uint32Array(back.length);
    moved.forEach((to, from) => { if (to !== 0xffffffff) old[to] = back[from]; });
    for (let i = 0; i < half; i++) index[start + i] = old[part[i]];
  }
  const key = (a, t) => { const v = [a[t], a[t + 1], a[t + 2]], m = v.indexOf(Math.min(...v)); return `${v[m]},${v[(m + 1) % 3]},${v[(m + 2) % 3]}`; };
  const original = new Uint32Array(buffer, 12 + count * 32, indexCount);
  for (const start of [0, half]) { const set = new Set(); for (let t = start; t < start + half; t += 3) set.add(key(original, t)); for (let t = start; t < start + half; t += 3) if (!set.delete(key(index, t))) throw new Error('A triangle changed'); if (set.size) throw new Error('A triangle is missing'); }
  // vertices in the order the triangles use them (compresses far better); the triangles keep theirs
  const remap = new Int32Array(count).fill(-1); let used = 0;
  for (let i = 0; i < indexCount; i++) { if (remap[index[i]] < 0) remap[index[i]] = used++; index[i] = remap[index[i]]; }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < position.length; i++) { lo[i % 3] = Math.min(lo[i % 3], position[i]); hi[i % 3] = Math.max(hi[i % 3], position[i]); }
  const q = new Uint16Array(used * 4), n = new Float32Array(used * 4);
  for (let i = 0; i < count; i++) {
    const j = remap[i]; if (j < 0) continue;
    for (let k = 0; k < 3; k++) { q[j * 4 + k] = Math.round((position[i * 3 + k] - lo[k]) / (hi[k] - lo[k]) * 16383); n[j * 4 + k] = normal[i * 3 + k]; }
  }
  const parts = [E.encodeVertexBuffer(new Uint8Array(q.buffer), used, 8), E.encodeVertexBuffer(E.encodeFilterOct(n, used, 8, 11), used, 8), E.encodeIndexBuffer(new Uint8Array(index.buffer), indexCount, 4)];
  const head = new ArrayBuffer(48), u32 = new Uint32Array(head), f32 = new Float32Array(head);
  u32.set([0x32424952, used, indexCount, ...parts.map((p) => p.length)]); f32.set([...lo, ...hi], 6);
  const packed = Buffer.concat([Buffer.from(head), ...parts]);
  fs.writeFileSync(`${out}ribbon-${name}.bin`, packed);
  // check against the source
  const p2 = new Uint8Array(used * 8), n2 = new Uint8Array(used * 8), i2 = new Uint8Array(indexCount * 4);
  D.decodeVertexBuffer(p2, used, 8, parts[0]); D.decodeVertexBuffer(n2, used, 8, parts[1], 'OCTAHEDRAL'); D.decodeIndexBuffer(i2, indexCount, 4, parts[2]);
  const P = new Uint16Array(p2.buffer), N = new Int16Array(n2.buffer), I = new Uint32Array(i2.buffer); let ep = 0, en = 1, bad = 0;
  for (let i = 0; i < count; i++) { const j = remap[i]; if (j < 0) continue;
    for (let k = 0; k < 3; k++) ep = Math.max(ep, Math.abs(P[j * 4 + k] / 16383 * (hi[k] - lo[k]) + lo[k] - position[i * 3 + k]));
    const l = Math.hypot(N[j * 4], N[j * 4 + 1], N[j * 4 + 2]); en = Math.min(en, (N[j * 4] * normal[i * 3] + N[j * 4 + 1] * normal[i * 3 + 1] + N[j * 4 + 2] * normal[i * 3 + 2]) / l); }
  for (let t = 0; t < indexCount; t += 3) { const a = [index[t], index[t + 1], index[t + 2]], b = [I[t], I[t + 1], I[t + 2]], s = a.indexOf(b[0]); if (s < 0 || a[(s + 1) % 3] !== b[1] || a[(s + 2) % 3] !== b[2]) bad++; }
  console.log(name, `${(file.length / 1e6).toFixed(2)} → ${(packed.length / 1e6).toFixed(2)} MB`, 'unused vertices', count - used, '| worst position', ep.toFixed(4), 'units of 1000, worst normal', (Math.acos(Math.min(1, en)) * 180 / Math.PI).toFixed(2) + '°, wrong triangles', bad);
}
