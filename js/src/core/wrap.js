export const DEFAULT_SHAPE = 'klasik';
const PLAIN = { x: 1, up: 1, down: 1 };
export const WRAPS = [
    { id: 'klasik', name: 'Klasik', back: PLAIN, front: PLAIN, spread: 1, leafScale: 1 },
    { id: 'kucuk', name: 'Küçük', back: { x: 0.7, up: 0.62, down: 0.75 }, front: { x: 0.7, up: 0.66, down: 0.75 }, spread: 1, leafScale: 1 },
    { id: 'kulah', name: 'Külah', back: { x: 0.7, up: 1.12, down: 0.95 }, front: { x: 0.7, up: 1.18, down: 0.95 }, spread: 0.7, leafScale: 0.72 },
    { id: 'yuksek', name: 'Yüksek', back: { x: 1.05, up: 1.2, down: 1 }, front: { x: 1.05, up: 1.3, down: 1 }, spread: 1, leafScale: 1 },
];
export const wrapOf = (shape) => WRAPS.find((w) => w.id === shape) ?? WRAPS[0];
