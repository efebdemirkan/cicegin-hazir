import { flowerById } from "./catalog.js";
import { DEFAULT_SHAPE, wrapOf } from "./wrap.js";
export const FRAME = { width: 300, height: 360, tieY: 300 };
const CENTER_X = FRAME.width / 2;
const BLOOM_SIZE = 95;
const GREEN_SIZE = 128;
const LEAF_SIZE = 126;
const EDGE_LEAF_SIZE = 92;
const EDGE_FROM_X = 60;
const EDGE_AT_X = 95;
const SLOTS = [
    [-3, 148], [33, 106], [-32, 100], [54, 146], [-57, 143], [4, 60], [78, 90], [-78, 86], [47, 62], [-43, 56], [96, 111], [-98, 107], [24, 20],
    [-21, 14], [91, 66], [-88, 59], [66, 24], [-63, 17], [113, 72], [-114, 67], [3, -22], [44, -12], [-41, -18], [102, 34], [-101, 27], [82, 0],
];
const GREEN_SLOTS = [
    [-19, 0], [21, 4], [-3, 6], [29, -6], [-28, -4], [10, 6], [-11, 4], [25, 4], [-24, 2], [4, 0], [33, -14], [-33, -14], [15, 8],
];
const NEXT_ROUND = { lean: 3.5, reach: -20 };
const GREEN_CLEARANCE = 8;
const FIRST_GREEN_REACH = 178;
const FULL_ZOOM = 0.78;
const ZOOM_FROM = 3;
const ZOOM_UNTIL = 24;
const TILT_ABOVE_Y = 30;
const TILT_BESIDE_X = 72;
const TURN_PER_LEAN = 2;
const FACE_TURN = 28;
const FAR_SCALE = 0.9;
const NEAR_Y = 150;
const FAR_Y = -30;
const NARROW_LEAVES = ['karanfil', 'krizantem', 'gerbera', 'papatya', 'sebboy', 'alstromerya', 'anemon', 'husnuyusuf', 'craspedia', 'protea'];
const STRAP_LEAVES = ['lale', 'nergis', 'sumbul', 'frezya', 'glayol', 'iris', 'gala', 'orkide', 'starlice'];
const leafKind = (flower) => (STRAP_LEAVES.includes(flower) ? 'serit' : NARROW_LEAVES.includes(flower) ? 'ince' : 'genis');
const degrees = (radians) => (radians * 180) / Math.PI;
const radians = (angle) => (angle * Math.PI) / 180;
const share = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));
const leanTo = (x, y) => degrees(Math.atan2(x, FRAME.tieY - y));
const placeBloom = ({ flower, color }, i, { spread, leafScale }) => {
    const [slotX, y] = SLOTS[i % SLOTS.length];
    const x = slotX * spread;
    const lean = leanTo(x, y);
    const tilted = y < TILT_ABOVE_Y || Math.abs(slotX) > TILT_BESIDE_X;
    const far = 1 - share(y, FAR_Y, NEAR_Y);
    return {
        slot: `c${i}`, flower, color, isGreen: false, x: CENTER_X + x, y, lean, tilted,
        rotation: flowerById(flower).isUpright ? lean : tilted ? lean * TURN_PER_LEAN : ((i * 47) % (2 * FACE_TURN)) - FACE_TURN,
        size: BLOOM_SIZE * flowerById(flower).size * (1 - far * (1 - FAR_SCALE)),
        depth: Math.round(y - FAR_Y) + GREEN_SLOTS.length + 1,
        leaf: { kind: leafKind(flower), seed: i % 2 === 0 ? 0 : 1, size: leafScale * (LEAF_SIZE - (LEAF_SIZE - EDGE_LEAF_SIZE) * share(Math.abs(slotX), EDGE_FROM_X, EDGE_AT_X)) },
    };
};
const placeGreen = ({ flower, color }, i, farthest, { spread }) => {
    const [slotLean, slotReach] = GREEN_SLOTS[i % GREEN_SLOTS.length];
    const round = Math.floor(i / GREEN_SLOTS.length);
    const lean = (slotLean + round * NEXT_ROUND.lean) * spread;
    const reach = slotReach + round * NEXT_ROUND.reach;
    const distance = Math.max(FIRST_GREEN_REACH, farthest + GREEN_CLEARANCE) + reach;
    return {
        slot: `y${i}`, flower, color, isGreen: true, x: CENTER_X + distance * Math.sin(radians(lean)), y: FRAME.tieY - distance * Math.cos(radians(lean)),
        lean, rotation: lean, size: GREEN_SIZE, tilted: false, depth: i % GREEN_SLOTS.length, leaf: null,
    };
};
export const layoutBouquet = (stems, shape = DEFAULT_SHAPE) => {
    const wrap = wrapOf(shape);
    const heads = stems.filter((s) => !flowerById(s.flower).isGreen);
    const greens = stems.filter((s) => flowerById(s.flower).isGreen);
    const farthest = Math.max(0, ...SLOTS.slice(0, heads.length).map(([x, y]) => Math.hypot(x, FRAME.tieY - y)));
    return {
        items: [...greens.map((g, i) => placeGreen(g, i, farthest, wrap)), ...heads.map((stem, i) => placeBloom(stem, i, wrap))],
        zoom: 1 - (1 - FULL_ZOOM) * share(heads.length, ZOOM_FROM, ZOOM_UNTIL) ** 0.8,
    };
};
