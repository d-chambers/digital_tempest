// The Retch: the Hiveswarm's middle beast. A lopsided dome of plates, one upright mouth, and somebody's
// gun barrel sticking out of its back.
import { beast, pairs } from '../kits/beast.js';

export const retch = beast({
  id: 'retch',
  // Laid by hand like roof tiles: each leans back over the one behind.
  slabs: [
    { at: [1.12, 3.19, 1.66], n: [0.305, 0.753, 0.584], size: 0.95, thick: 0.16, off: 0.00 },
    { at: [-1.44, 3.17, 1.84], n: [-0.263, 0.743, 0.616], size: 1.03, thick: 0.18, off: 0.02 },
    { at: [2.20, 2.53, 1.27], n: [0.624, 0.522, 0.582], size: 0.90, thick: 0.14, off: -0.02 },
    { at: [-2.63, 2.53, 1.40], n: [-0.603, 0.516, 0.608], size: 0.99, thick: 0.16, off: 0.00 },
    { at: [0.10, 3.81, 0.35], n: [0.072, 0.951, 0.302], size: 1.12, thick: 0.20, off: 0.05 },
    { at: [1.83, 3.26, 0.00], n: [0.487, 0.829, 0.274], size: 0.99, thick: 0.16, off: 0.00 },
    { at: [-2.08, 3.40, 0.15], n: [-0.413, 0.862, 0.292], size: 1.17, thick: 0.26, off: 0.12 },
    { at: [2.62, 2.35, -0.30], n: [0.833, 0.488, 0.261], size: 1.03, thick: 0.15, off: -0.02 },
    { at: [-3.11, 2.39, -0.15], n: [-0.814, 0.500, 0.295], size: 1.08, thick: 0.20, off: 0.04 },
    { at: [-1.07, 3.66, -1.17], n: [-0.185, 0.982, 0.032], size: 1.30, thick: 0.36, off: 0.24 },
    { at: [1.15, 3.42, -1.40], n: [0.342, 0.940, -0.016], size: 1.03, thick: 0.20, off: 0.05 },
    { at: [-2.49, 2.82, -1.51], n: [-0.648, 0.761, -0.046], size: 1.22, thick: 0.32, off: 0.18 },
    { at: [2.15, 2.42, -1.77], n: [0.790, 0.600, -0.127], size: 0.99, thick: 0.18, off: 0.00 },
    { at: [1.86, 1.94, 2.10], n: [0.560, 0.220, 0.799], size: 0.99, thick: 0.18, off: 0.00 },
    { at: [-2.00, 1.92, 2.44], n: [-0.457, 0.208, 0.865], size: 1.03, thick: 0.20, off: 0.00 },
    { at: [0.23, 2.68, 2.68], n: [0.112, 0.551, 0.827], size: 1.12, thick: 0.18, off: 0.02 },
    { at: [0.05, 1.54, 3.02], n: [0.078, 0.007, 0.997], size: 0.95, thick: 0.16, off: -0.04 },
    { at: [-0.12, 3.14, -2.55], n: [0.038, 0.950, -0.310], size: 1.12, thick: 0.26, off: 0.10 },
    { at: [-1.64, 2.55, -2.71], n: [-0.500, 0.747, -0.438], size: 1.08, thick: 0.24, off: 0.06 },
    { at: [1.15, 2.50, -2.74], n: [0.515, 0.727, -0.454], size: 0.99, thick: 0.20, off: 0.00 },
    { at: [-0.25, 2.12, -3.30], n: [0.000, 0.572, -0.820], size: 1.03, thick: 0.20, off: 0.00 },
  ],
  flesh: 'float flesh(vec3 q){ return egg(q-vec3(-.25,1.75,-.15),vec3(3.+.1*uSwell,2.1+.16*uSwell,3.2)); }',
  legs: pairs({ count: 5, hipX: 2.3, hipY: 1.15, span: 4.48, reach: 4.35 }),
  mouths: [{ at: [0, 1.85, 2.45] }],
  always: 'swallowed(q,vec3(-1.6,2.2,-1.4),vec3(-2.7,4.7,-2.6),.24); U(max(cyx(q-vec3(1.7,2.9,-1.2),.62,.16),.36-length((q-vec3(1.7,2.9,-1.2)).yz)),5.,q);',
  bound: [[-0.2, 2.2, 0], [5, 2.9, 4.8]], centre: 1.9, half: 5.2,
  mounts: { guns: [{ at: [0.1, 1.9, 3.7] }] },
  body: { centre: 2.0, radius: [4.6, 3.6, 4.6] },
});
