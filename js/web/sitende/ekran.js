import { paperById, variantKey } from "../../src/core/catalog.js";
import { FRAME, layoutBouquet } from "../../src/core/layout.js";
import { flowerSrc, GREEN_STEM_FROM, GREEN_STEM_WIDTH, LEAF_TOP, leafSrc, paperSrc, STEM_WIDTH, stemLengthOf, TRAVEL } from "../tanitim/cizim.js";
export const SCREEN = { width: 1024, height: 768 };
const s = (flower, color) => ({ flower, color });
const DISPLAY = 'Baslik,system-ui,sans-serif';
const BODY = 'Metin,system-ui,sans-serif';
const ORDER = [0, 1, 2, 4, 0, 3, 1, 5, 2, 0, 4, 1, 5];
export const LOOKS = [
    {
        page: 'kraft', paper: 'pudra', background: '#ffffff', stage: '#f8d7e0', tile: '#fbeaf0', ink: '#1f1433', accent: '#b81d6f', onAccent: '#ffffff', font: `800 {} ${DISPLAY}`,
        palette: [s('sakayik', 'pudra'), s('gul', 'beyaz'), s('gul', 'fusya'), s('karanfil', 'pudra'), s('okaliptus', 'yesil'), s('cipso', 'beyaz')], order: ORDER,
    },
    {
        page: 'adacayi', paper: 'kraft', background: '#fbf5e4', stage: '#dfe5c8', tile: '#f0ecd3', ink: '#1c3526', accent: '#1f5b3e', onAccent: '#fbf5e4', font: '700 {} Georgia,"Times New Roman",serif',
        palette: [s('aycicegi', 'sari'), s('papatya', 'beyaz'), s('gerbera', 'mercan'), s('gul', 'sari'), s('ruskus', 'yesil'), s('solidago', 'sari')], order: ORDER,
    },
    {
        page: 'lila', paper: 'siyah', background: '#1a1022', stage: '#4b1c33', tile: '#2f1b3a', ink: '#ffffff', accent: '#f0b3bd', onAccent: '#1a1022', font: `600 {} ${BODY}`,
        palette: [s('gul', 'kirmizi'), s('anemon', 'beyaz'), s('gul', 'beyaz'), s('lale', 'kirmizi'), s('ruskus', 'yesil'), s('cipso', 'beyaz')], order: ORDER,
    },
];
const FIRST_AT = 900;
const STEP_MS = 850;
const POINT_MS = 420;
const FALL_MS = 620;
const SEND_WAIT_MS = 1100;
const DONE_MS = 3200;
export const lengthOf = ({ order }) => FIRST_AT + order.length * STEP_MS + SEND_WAIT_MS + DONE_MS;
const BOUQUET = { x: 520, y: 118, scale: 1.68 };
const TILE = { x: 52, y: 322, width: 138, height: 126, gap: 14 };
const BUTTON = { x: 52, y: 620, width: 442, height: 84 };
const tileAt = (i) => ({ x: TILE.x + (i % 3) * (TILE.width + TILE.gap), y: TILE.y + Math.floor(i / 3) * (TILE.height + TILE.gap) });
const REST = { x: 470, y: 560 };
const clamp = (value) => Math.min(1, Math.max(0, value));
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeBoth = (t) => { const c = clamp(t); return c * c * (3 - 2 * c); };
const mix = (a, b, t) => a + (b - a) * t;
const radians = (degrees) => (degrees * Math.PI) / 180;
const images = new Map();
const imageOf = (src) => {
    const known = images.get(src);
    if (known)
        return known;
    const img = new Image();
    img.src = src;
    images.set(src, img);
    return img;
};
export const makeScreen = () => {
    const canvas = Object.assign(document.createElement('canvas'), SCREEN);
    const context = canvas.getContext('2d');
    if (!context)
        throw new Error('Ekran çizilemiyor: 2d bağlamı yok');
    const c = context;
    const put = (src, x, y, width, height = width) => {
        const img = imageOf(src);
        if (img.complete && img.naturalWidth > 0)
            c.drawImage(img, x, y, width, height);
    };
    const box = (x, y, width, height, radius, fill) => {
        c.fillStyle = fill;
        c.beginPath();
        c.roundRect(x, y, width, height, radius);
        c.fill();
    };
    const write = (text, x, y, { font, size, fill, fit, align = 'left' }) => {
        c.font = font.replace('{}', `${size}px`);
        const width = c.measureText(text).width;
        if (fit && width > fit)
            c.font = font.replace('{}', `${Math.floor((size * fit) / width)}px`);
        c.fillStyle = fill;
        c.textAlign = align;
        c.textBaseline = 'middle';
        c.fillText(text, x, y);
    };
    const branch = (placed, fall) => {
        const { size, lean, leaf, isGreen } = placed;
        const width = isGreen ? GREEN_STEM_WIDTH : STEM_WIDTH;
        const top = isGreen ? size * (GREEN_STEM_FROM - 0.5) : 0;
        c.save();
        c.translate(placed.x, placed.y);
        c.rotate(radians(lean));
        c.translate(0, -TRAVEL * (1 - fall));
        c.globalAlpha = clamp(fall * 3);
        c.fillStyle = '#4f7238';
        c.fillRect(-width / 2, top, width, Math.max(0, stemLengthOf(placed) - top));
        if (leaf)
            put(leafSrc(leaf), -leaf.size / 2, -leaf.size * LEAF_TOP, leaf.size);
        c.rotate(radians(placed.rotation - lean));
        put(flowerSrc(placed, placed.tilted), -size / 2, -size / 2, size);
        c.restore();
    };
    const bouquet = (stems, paper, fall) => {
        const { items, zoom } = layoutBouquet(stems);
        const before = layoutBouquet(stems.slice(0, -1));
        const known = new Set(before.items.map(({ slot }) => slot));
        const scale = mix(before.zoom, zoom, fall);
        c.save();
        c.translate(BOUQUET.x, BOUQUET.y);
        c.scale(BOUQUET.scale, BOUQUET.scale);
        put(paperSrc(paper, 'arka'), 0, 0, FRAME.width, FRAME.height);
        c.save();
        c.translate(FRAME.width / 2, FRAME.tieY);
        c.scale(scale, scale);
        c.translate(-FRAME.width / 2, -FRAME.tieY);
        [...items].sort((a, b) => a.depth - b.depth).forEach((item) => branch(item, known.has(item.slot) ? 1 : fall));
        c.restore();
        put(paperSrc(paper, 'on'), 0, 0, FRAME.width, FRAME.height);
        c.restore();
    };
    const pointer = ({ x, y }, pressed) => {
        c.save();
        c.translate(x, y);
        const scale = pressed ? 2.1 : 2.5;
        c.scale(scale, scale);
        c.beginPath();
        [[0, 0], [0, 17], [4, 13.4], [6.8, 19.6], [9.6, 18.4], [6.9, 12.3], [12, 12]].forEach(([px, py]) => c.lineTo(px, py));
        c.closePath();
        c.fillStyle = '#fff';
        c.strokeStyle = '#1f1433';
        c.lineWidth = 1.6;
        c.lineJoin = 'round';
        c.fill();
        c.stroke();
        c.restore();
    };
    const draw = (look, shop, ms) => {
        const { palette, order, font, ink, accent, onAccent } = look;
        const running = ms - FIRST_AT;
        const step = Math.floor(running / STEP_MS);
        const inStep = running - step * STEP_MS;
        const pressAt = order.length * STEP_MS + SEND_WAIT_MS;
        const sent = running >= pressAt;
        c.fillStyle = look.background;
        c.fillRect(0, 0, SCREEN.width, SCREEN.height);
        c.fillStyle = look.stage;
        c.fillRect(BOUQUET.x + 4, 112, SCREEN.width, SCREEN.height);
        write(shop, 52, 64, { font, size: 46, fill: ink, fit: 450 });
        write('Çiçekler', 546, 66, { font: `600 {} ${BODY}`, size: 25, fill: ink });
        write('Buketini tasarla', 670, 66, { font: `600 {} ${BODY}`, size: 25, fill: ink });
        write('İletişim', 974, 66, { font: `600 {} ${BODY}`, size: 25, fill: ink, align: 'right' });
        box(670, 86, 186, 5, 2, accent);
        write('Buketini', 52, 186, { font, size: 70, fill: ink });
        write('kendin tasarla', 52, 258, { font, size: 70, fill: ink, fit: 444 });
        const added = Math.min(order.length, Math.max(0, inStep >= POINT_MS ? step + 1 : step));
        const active = step >= 0 && step < order.length ? order[step] : -1;
        const isPressing = inStep >= POINT_MS && inStep < POINT_MS + 160;
        palette.forEach((stem, i) => {
            const { x, y } = tileAt(i);
            const count = order.slice(0, added).filter((index) => index === i).length;
            const size = 112 * (i === active && isPressing ? 0.86 : 1);
            box(x, y, TILE.width, TILE.height, 20, look.tile);
            put(flowerSrc(stem), x + (TILE.width - size) / 2, y + (TILE.height - size) / 2, size);
            if (count === 0)
                return;
            box(x + TILE.width - 42, y + 6, 36, 36, 18, accent);
            write(String(count), x + TILE.width - 24, y + 25, { font: `600 {} ${BODY}`, size: 23, fill: onAccent, align: 'center' });
        });
        const isDown = running >= pressAt && running < pressAt + 180;
        const squeeze = isDown ? 5 : 0;
        box(BUTTON.x + squeeze, BUTTON.y + squeeze, BUTTON.width - squeeze * 2, BUTTON.height - squeeze * 2, 22, accent);
        write(sent ? 'Buketin dükkânımıza ulaştı' : 'Dükkâna yolla', BUTTON.x + BUTTON.width / 2, BUTTON.y + BUTTON.height / 2 + 2, { font: `600 {} ${BODY}`, size: 31, fill: onAccent, align: 'center' });
        const sinceAdded = running - (added - 1) * STEP_MS - POINT_MS;
        bouquet(order.slice(0, added).map((i) => palette[i]), look.paper, added === 0 ? 1 : easeOut(sinceAdded / FALL_MS));
        const spotOf = (i) => {
            if (i < 0)
                return REST;
            if (i >= order.length)
                return { x: BUTTON.x + BUTTON.width * 0.72, y: BUTTON.y + BUTTON.height * 0.55 };
            const { x, y } = tileAt(order[i]);
            return { x: x + TILE.width * 0.56, y: y + TILE.height * 0.56 };
        };
        const target = Math.min(order.length, step);
        const travel = step >= order.length ? easeBoth((running - order.length * STEP_MS) / (SEND_WAIT_MS * 0.8)) : easeBoth(inStep / POINT_MS);
        const from = spotOf(target - 1);
        const to = spotOf(target);
        pointer({ x: mix(from.x, to.x, travel), y: mix(from.y, to.y, travel) }, isDown || (active >= 0 && isPressing));
    };
    const load = async (src) => {
        try {
            await imageOf(src).decode();
        }
        catch (error) {
            console.error(`Görsel açılamadı: ${src}`, error);
        }
    };
    const sources = LOOKS.flatMap(({ palette, order, paper }) => [
        paperSrc(paperById(paper).id, 'arka'), paperSrc(paper, 'on'), ...palette.map((stem) => flowerSrc(stem)),
        ...layoutBouquet(order.map((i) => palette[i])).items.flatMap((item) => [flowerSrc(item, item.tilted), ...(item.leaf ? [leafSrc(item.leaf)] : [])]),
    ]);
    const ready = Promise.all([...[...new Set(sources)].map(load), document.fonts.load('800 40px Baslik', 'Çğış'), document.fonts.load('600 40px Metin', 'Çğış')]).then(() => undefined);
    return { canvas, ready, draw };
};
export const TIP_FLOWERS = [s('gerbera', 'fusya'), s('papatya', 'beyaz')].map((stem) => `cicek/${variantKey(stem.flower, stem.color)}-on.webp`);
