const isSameVariant = (a, b) => a.flower === b.flower && a.color === b.color;
const isSamePlace = (a, b) => a.slot === b.slot && a.x === b.x && a.y === b.y;
export const firstScene = (items) => ({
    branches: items.map((placed, id) => ({ id, placed, leaving: false, order: null })), nextId: items.length, newcomer: null,
});
export const nextScene = (scene, items) => {
    const present = scene.branches.filter((b) => !b.leaving);
    const inPlace = new Map(items.flatMap((item) => {
        const same = present.find((b) => b.placed.slot === item.slot && isSameVariant(b.placed, item));
        return same ? [[item, same]] : [];
    }));
    const kept = items.reduce((found, item) => {
        if (found.has(item))
            return found;
        const taken = new Set(found.values());
        const mover = present.find((b) => !taken.has(b) && isSameVariant(b.placed, item));
        return mover ? new Map(found).set(item, mover) : found;
    }, inPlace);
    const arrivals = items.filter((item) => !kept.has(item)).map((placed, order) => ({ id: scene.nextId + order, placed, leaving: false, order }));
    const stayers = [...kept].map(([item, b]) => (isSamePlace(b.placed, item) ? b : { ...b, placed: item }));
    const staying = new Set([...kept.values()].map((b) => b.id));
    const leavers = scene.branches.filter((b) => !staying.has(b.id)).map((b) => (b.leaving ? b : { ...b, leaving: true }));
    return {
        branches: [...stayers, ...arrivals, ...leavers].sort((a, b) => a.id - b.id),
        nextId: scene.nextId + arrivals.length,
        newcomer: arrivals.length === 1 ? arrivals[0] : null,
    };
};
export const withoutBranch = (scene, id) => ({ ...scene, branches: scene.branches.filter((b) => b.id !== id) });
const PUSH_RANGE = 80;
const PUSH = 7;
export const pushBy = (newcomer, neighbour) => {
    const dx = neighbour.x - newcomer.x;
    const dy = neighbour.y - newcomer.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0 || distance >= PUSH_RANGE)
        return null;
    const amount = (PUSH * (1 - distance / PUSH_RANGE)) / distance;
    return { x: dx * amount, y: dy * amount };
};
