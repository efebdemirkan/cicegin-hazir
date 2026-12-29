import { FRAME } from "../../src/core/layout.js";
const UNIT = 100;
export const TIE = [0, (FRAME.height / 2 - FRAME.tieY) / UNIT, 0];
const BLOOM_VIEW = 2.5;
const GREEN_VIEW = 2.75;
const LEAF_VIEW = 2.85;
const GREEN_ROOT = 1.3;
const STEM_RADIUS = 0.02;
const GREEN_STEM_RADIUS = 0.013;
const FRONT_Z = 0.62;
const FRONT_Y = 0.3;
const SLOPE = 0.3;
const SIDE_CURVE = 0.2;
const GREEN_Z = -0.32;
const GREEN_CURVE = 0.26;
const NECK = 0.05;
const LEAF_BELOW = 0.16;
const LEAF_BEHIND = 0.1;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const lengthOf = (v) => Math.hypot(...v);
export const unit = (v) => { const l = lengthOf(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const radians = (degrees) => (degrees * Math.PI) / 180;
export const depthOf = ({ spread, front }) => spread / Math.max(1, front.up);
export const placeInSpace = ({ x: px, y: py, size, isGreen, isUpright, rotation, lean, leaf }, depth = 1) => {
    const x = (px - FRAME.width / 2) / UNIT;
    const y = (FRAME.height / 2 - py) / UNIT;
    const head = [x, y, depth * (isGreen ? GREEN_Z + GREEN_CURVE * x * x : FRONT_Z - SLOPE * (y - FRONT_Y) - SIDE_CURVE * x * x)];
    const reach = add(head, TIE, -1);
    const along = unit(reach);
    if (isGreen) {
        const scale = size / UNIT / GREEN_VIEW;
        const root = GREEN_ROOT * scale;
        return { bloom: { at: add(head, along, -root), axis: along, spin: 0, scale }, leaf: null, stem: { axis: along, length: Math.max(0, lengthOf(reach) - root), radius: GREEN_STEM_RADIUS } };
    }
    const axis = isUpright ? unit(add(along, [0, 0, 0.55])) : unit([x * 0.62, (y - 0.35) * 0.42 + 0.16, 1]);
    return {
        bloom: { at: head, axis, spin: radians(-(rotation - (isUpright ? lean : 0))), scale: size / UNIT / BLOOM_VIEW },
        leaf: leaf ? { at: add(add(head, along, -LEAF_BELOW), [0, 0, -LEAF_BEHIND]), axis: along, spin: radians(rotation), scale: leaf.size / UNIT / LEAF_VIEW } : null,
        stem: { axis: along, length: Math.max(0, lengthOf(reach) - NECK), radius: STEM_RADIUS },
    };
};
