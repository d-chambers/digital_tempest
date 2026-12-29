// Sorts a machine's packed pictures into chunks: those that are wanted together are unpacked together.
import { packFrame } from './pack.js';

/** A pose through the turns by the eighth, or all of one facing's moves. */
const chunkOf = (part, turn, pose) => (pose === 'stand' || pose === 'recoil' ? `${part} ${pose} ${Math.floor(turn / 6)}` : `${part} moves ${turn}`);

export function createChunks() {
  const chunks = new Map();
  return {
    /** @param picture { x, y, w, h, tex, shadow }: where it lies from the middle, and what packFrame() takes */
    add(part, turn, pose, picture) {
      const name = chunkOf(part, turn, pose), bytes = packFrame(picture);
      if (!chunks.has(name)) chunks.set(name, { frames: {}, parts: [], bytes: 0 });
      const chunk = chunks.get(name);
      chunk.frames[`${part}|${turn}|${pose}`] = [chunk.bytes, picture.x, picture.y, picture.w, picture.h];
      chunk.parts.push(bytes);
      chunk.bytes += bytes.length;
    },
    /** The bytes of each chunk, in pieces. */
    bodies: () => [...chunks.values()].map((chunk) => chunk.parts),
    /** Where each picture is: { 'part|turn|pose': [chunk, offset, x, y, w, h] } */
    frames: () => Object.fromEntries([...chunks.values()].flatMap((chunk, n) => Object.entries(chunk.frames).map(([key, frame]) => [key, [n, ...frame]]))),
  };
}
