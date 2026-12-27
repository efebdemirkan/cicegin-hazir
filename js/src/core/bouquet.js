import { colorById, flowerById, FLOWERS, variantKey } from "./catalog.js";
import { RuleError } from "./errors.js";
export const MAX_STEMS = 26;
export const addStem = (stems, stem) => (stems.length >= MAX_STEMS ? [...stems] : [...stems, stem]);
export const removeStem = (stems, { flower, color }) => {
    const removed = stems.findLastIndex((s) => s.flower === flower && s.color === color);
    if (removed < 0)
        return [...stems];
    const { isGreen } = flowerById(flower);
    const outermost = stems.findLastIndex((s) => flowerById(s.flower).isGreen === isGreen);
    return stems.map((s, i) => (i === removed ? stems[outermost] : s)).filter((_, i) => i !== outermost);
};
const isStem = (value) => {
    const { flower, color } = (value ?? {});
    return FLOWERS.some((f) => f.id === flower && f.colors.some((c) => c === color));
};
export const readStems = (value) => {
    if (!Array.isArray(value) || value.length === 0)
        throw new RuleError('Bukete en az bir çiçek ekle.');
    if (value.length > MAX_STEMS)
        throw new RuleError(`Bir bukete en fazla ${MAX_STEMS} sap sığar.`);
    if (!value.every(isStem))
        throw new RuleError('Bukette tanımadığımız bir çiçek var.');
    return value.map(({ flower, color }) => ({ flower, color }));
};
export const countByKey = (stems) => {
    const counts = {};
    for (const s of stems)
        counts[variantKey(s.flower, s.color)] = (counts[variantKey(s.flower, s.color)] ?? 0) + 1;
    return counts;
};
export const stemLabel = ({ flower, color }) => {
    const { name, colors } = flowerById(flower);
    return colors.length > 1 ? `${name}, ${colorById(color).name.toLocaleLowerCase('tr')}` : name;
};
export const groupStems = (stems) => {
    const counts = countByKey(stems);
    const firsts = stems.filter((s, i) => stems.findIndex((x) => x.flower === s.flower && x.color === s.color) === i);
    return firsts.map((s) => ({ ...s, key: variantKey(s.flower, s.color), label: stemLabel(s), count: counts[variantKey(s.flower, s.color)] }));
};
const s = (flower, color) => ({ flower, color });
export const SAMPLE_STEMS = [
    s('sakayik', 'mercan'), s('gul', 'pudra'), s('gul', 'beyaz'), s('gul', 'kirmizi'), s('sakayik', 'pudra'), s('karanfil', 'pudra'),
    s('papatya', 'beyaz'), s('gul', 'fusya'), s('krizantem', 'beyaz'), s('gul', 'pudra'), s('gerbera', 'mercan'), s('papatya', 'beyaz'),
    s('okaliptus', 'yesil'), s('cipso', 'beyaz'), s('ruskus', 'yesil'), s('okaliptus', 'yesil'), s('cipso', 'beyaz'), s('ruskus', 'yesil'),
];
