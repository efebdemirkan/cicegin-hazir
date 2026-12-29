import * as THREE from 'three';
const FOLDER = 'model/';
const linearOf = Uint16Array.from({ length: 256 }, (_, i) => {
    const c = i / 255;
    return Math.round((c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * 65535);
});
export const readModel = (buffer) => {
    const headBytes = new DataView(buffer).getUint32(0, true);
    const { v, i, scale, colors } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headBytes)));
    const start = 4 + headBytes;
    const position = new THREE.BufferAttribute(new Int16Array(buffer, start, v * 4), 4, true);
    const normal = new THREE.BufferAttribute(new Int8Array(buffer, start + v * 8, v * 4), 4, true);
    const index = new THREE.BufferAttribute(new Uint16Array(buffer, start + v * 12, i), 1);
    const paintAt = start + v * 12 + Math.ceil((i * 2) / 4) * 4;
    const made = new Map();
    const geometry = (color) => {
        const known = made.get(color);
        if (known)
            return known;
        const order = colors.indexOf(color);
        if (order < 0)
            throw new Error(`Modelde bu renk yok: ${color}`);
        const paint = Uint16Array.from(new Uint8Array(buffer, paintAt + order * v * 4, v * 4), (value) => linearOf[value]);
        const next = new THREE.BufferGeometry();
        next.setAttribute('position', position);
        next.setAttribute('normal', normal);
        next.setAttribute('color', new THREE.BufferAttribute(paint, 4, true));
        next.setIndex(index);
        made.set(color, next);
        return next;
    };
    return { geometry, scale };
};
const pending = new Map();
export const loadModel = (name) => {
    const known = pending.get(name);
    if (known)
        return known;
    const load = (async () => {
        const answer = await fetch(`${FOLDER}${name}.bin`);
        if (!answer.ok)
            throw new Error(`Model inemedi: ${name} (${answer.status})`);
        return readModel(await answer.arrayBuffer());
    })();
    pending.set(name, load);
    load.catch(() => pending.delete(name));
    return load;
};
