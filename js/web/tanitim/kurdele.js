import { isStill } from "./cizim.js";
const RIBBON_END = { x: 0.522, y: 0.86 };
const DRAWN_AT = 0.72;
const curve = (from, to) => { const half = (to.y - from.y) / 2; return `C${from.x} ${from.y + half} ${to.x} ${to.y - half} ${to.x} ${to.y}`; };
export const drawRibbon = (section) => {
    const svg = section.querySelector('.kurdele');
    const photo = section.querySelector('.foto img');
    const steps = [...section.querySelectorAll('ol > li')];
    if (!svg || !photo)
        return;
    const paths = [...svg.querySelectorAll('path')];
    let length = 0;
    let start = 0;
    let end = 1;
    const advance = () => {
        const seen = innerHeight * DRAWN_AT - section.getBoundingClientRect().top;
        const share = isStill() ? 1 : Math.min(1, Math.max(0, (seen - start) / (end - start)));
        paths.forEach((path) => { path.style.strokeDashoffset = String(length * (1 - share)); });
    };
    const measure = () => {
        const base = section.getBoundingClientRect();
        const inside = (node) => { const r = node.getBoundingClientRect(); return { left: r.left - base.left, top: r.top - base.top, width: r.width, height: r.height }; };
        const image = inside(photo);
        const first = { x: image.left + image.width * RIBBON_END.x, y: image.top + image.height * RIBBON_END.y };
        const middle = base.width / 2;
        const points = steps.map((step, i) => {
            const box = inside(step);
            if (i === steps.length - 1)
                return { x: middle, y: box.top };
            const onRight = step.classList.contains('sag');
            const wide = box.width < base.width * 0.6;
            const x = wide ? (onRight ? box.left + 30 : box.left + box.width - 30) : middle + (onRight ? 1 : -1) * box.width * 0.42;
            return { x, y: box.top + box.height / 2 };
        });
        const d = `M${first.x} ${first.y}${points.map((point, i) => curve(i === 0 ? first : points[i - 1], point)).join('')}`;
        svg.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
        paths.forEach((path) => path.setAttribute('d', d));
        length = paths[0].getTotalLength();
        start = first.y;
        end = points[points.length - 1].y;
        paths.forEach((path) => { path.style.strokeDasharray = `${length}`; });
        advance();
    };
    new ResizeObserver(measure).observe(section);
    addEventListener('scroll', advance, { passive: true });
};
