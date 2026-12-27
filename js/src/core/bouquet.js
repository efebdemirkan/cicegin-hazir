import { colorById, flowerById, FLOWERS, variantKey } from "./catalog.js";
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
    if (!Array.isArray(value) || value.length > MAX_STEMS || !value.every(isStem))
        return [];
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
