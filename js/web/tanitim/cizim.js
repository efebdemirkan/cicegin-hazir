import { firstScene, nextScene, pushBy, withoutBranch } from "../../src/core/bouquetScene.js";
import { variantKey } from "../../src/core/catalog.js";
import { FRAME, layoutBouquet } from "../../src/core/layout.js";
import { DEFAULT_SHAPE, wrapOf } from "../../src/core/wrap.js";
const STEM_WIDTH = 4;
const GREEN_STEM_WIDTH = 2.5;
const GREEN_STEM_FROM = 0.94;
const LEAF_TOP = 0.2;
const STEM_COLOR = '#4f7238';
const TRAVEL = 92;
const TURN_IN = 5;
export const ENTER_MS = 720;
const STAGGER_MS = 55;
const LEAVE_MS = 260;
const TOUCH_MS = 230;
const GIVE_MS = 620;
const SLIDE_IN = 'cubic-bezier(.35,.05,.15,1)';
const NO_TILTED = new Set(['okaliptus', 'ruskus', 'cipso', 'solidago', 'statis', 'lavanta', 'hiperikum']);
export const flowerSrc = ({ flower, color }, tilted = false) => `cicek/${variantKey(flower, color)}${NO_TILTED.has(flower) ? '' : tilted ? '-yan' : '-on'}.webp`;
const paperSrc = (paper, side) => `cicek/kagit-${paper}-${side}.webp`;
const leafSrc = ({ kind, seed }) => `cicek/yaprak-${kind}-${seed}.webp`;
export const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const picture = (src, style) => {
    const img = new Image();
    img.src = src;
    img.alt = '';
    img.decoding = 'async';
    Object.assign(img.style, style);
    return img;
};
const layer = (className) => Object.assign(document.createElement('div'), { className });
const px = (value) => `${value}px`;
const stemLengthOf = ({ x, y }) => Math.hypot(x - FRAME.width / 2, FRAME.tieY - y);
const placeOf = ({ x, y, lean }) => `translate(${x}px,${y}px) rotate(${lean}deg)`;
const drawBranch = (placed) => {
    const { size, lean, leaf } = placed;
    const length = stemLengthOf(placed);
    const width = Math.max(size, leaf?.size ?? 0);
    const branch = layer('dal');
    Object.assign(branch.style, { width: px(width), height: px(size / 2 + length), left: px(-width / 2), top: px(-size / 2), transformOrigin: `50% ${size / 2}px`, zIndex: String(placed.depth), transform: placeOf(placed) });
    const body = layer('govde');
    const stemWidth = placed.isGreen ? GREEN_STEM_WIDTH : STEM_WIDTH;
    const stemTop = placed.isGreen ? size * GREEN_STEM_FROM : size / 2;
    const stem = layer('sap');
    Object.assign(stem.style, { width: px(stemWidth), left: px((width - stemWidth) / 2), top: px(stemTop), height: px(Math.max(0, size / 2 + length - stemTop)) });
    body.append(stem);
    if (leaf)
        body.append(picture(leafSrc(leaf), { left: px((width - leaf.size) / 2), top: px(size / 2 - leaf.size * LEAF_TOP), width: px(leaf.size), height: px(leaf.size) }));
    body.append(picture(flowerSrc(placed, placed.tilted), { left: px((width - size) / 2), top: '0', width: px(size), height: px(size), transform: `rotate(${placed.rotation - lean}deg)` }));
    branch.append(body);
    return branch;
};
const SEAM = 1;
const makeSheet = () => {
    const parts = [`inset(0 0 ${px(FRAME.height - FRAME.tieY - SEAM)} 0)`, `inset(${px(FRAME.tieY)} 0 0 0)`].map((clipPath) => {
        const img = picture('', { clipPath, transformOrigin: `50% ${FRAME.tieY}px` });
        img.removeAttribute('src');
        img.className = 'kagit';
        img.decoding = 'sync';
        return img;
    });
    const show = (src, { x, up, down }) => parts.forEach((img, i) => {
        img.src = src;
        img.style.transform = `scale(${x},${i === 0 ? up : down})`;
    });
    return { parts, show };
};
const enterFrames = ({ lean }) => [
    { transform: `translateY(${-TRAVEL}px) rotate(${lean < 0 ? -TURN_IN : TURN_IN}deg)`, opacity: 0 },
    { opacity: 1, offset: 0.25 },
    { transform: 'none', opacity: 1 },
];
export const mountBouquet = (host, { staggerMs = STAGGER_MS } = {}) => {
    const stage = layer('sahne');
    const back = makeSheet();
    const front = makeSheet();
    const branches = layer('dallar');
    branches.style.transformOrigin = `50% ${FRAME.tieY}px`;
    stage.append(...back.parts, branches, ...front.parts);
    host.replaceChildren(stage);
    host.setAttribute('role', 'img');
    new ResizeObserver(() => { stage.style.transform = `scale(${host.clientWidth / FRAME.width})`; }).observe(host);
    let scene = null;
    const nodes = new Map();
    const enter = (branch, node) => {
        if (branch.order === null || isStill())
            return;
        node.firstElementChild?.animate(enterFrames(branch.placed), { duration: ENTER_MS, delay: branch.order * staggerMs, easing: SLIDE_IN, fill: 'backwards' });
    };
    const forget = (id) => {
        nodes.get(id)?.remove();
        nodes.delete(id);
        if (scene)
            scene = withoutBranch(scene, id);
    };
    const leave = (id, node) => {
        if (node.dataset.leaving)
            return;
        node.dataset.leaving = '1';
        if (isStill()) {
            forget(id);
            return;
        }
        const move = node.firstElementChild?.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-TRAVEL}px)`, opacity: 0 }], { duration: LEAVE_MS, easing: 'ease-in', fill: 'forwards' });
        if (move)
            move.onfinish = () => forget(id);
    };
    const giveWay = (newcomer, branch, node) => {
        const push = newcomer.id === branch.id || isStill() ? null : pushBy(newcomer.placed, branch.placed);
        if (push)
            node.firstElementChild?.animate([{ translate: '0 0' }, { translate: `${push.x}px ${push.y}px`, offset: 0.22 }, { translate: '0 0' }], { duration: GIVE_MS, delay: TOUCH_MS, easing: 'ease-out' });
    };
    const show = (stems, paper, label, shape = DEFAULT_SHAPE) => {
        const { items, zoom } = layoutBouquet(stems, shape);
        const wrap = wrapOf(shape);
        scene = scene ? nextScene(scene, items) : firstScene(items);
        host.setAttribute('aria-label', label);
        back.show(paperSrc(paper, 'arka'), wrap.back);
        front.show(paperSrc(paper, 'on'), wrap.front);
        branches.style.transform = `scale(${zoom})`;
        const { branches: shown, newcomer } = scene;
        for (const branch of shown) {
            const known = nodes.get(branch.id);
            if (branch.leaving) {
                if (known)
                    leave(branch.id, known);
                continue;
            }
            if (known) {
                known.style.transform = placeOf(branch.placed);
                if (newcomer)
                    giveWay(newcomer, branch, known);
                continue;
            }
            const node = drawBranch(branch.placed);
            nodes.set(branch.id, node);
            branches.append(node);
            enter(branch, node);
        }
    };
    return { show };
};
