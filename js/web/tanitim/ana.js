import { groupStems, stemLabel } from "../../src/core/bouquet.js";
import { DESIGN_PAGE, encodeGift, giftLink, wrapLabel } from "../../src/core/share.js";
import { DEFAULT_SHAPE } from "../../src/core/wrap.js";
import { all, make, one, siteHere } from "../dom.js";
import { bouquetFor, cleanName, describe, lettersOf, MAX_NAME } from "./alfabe.js";
import { flowerSrc, isStill, mountBouquet } from "./cizim.js";
import { drawRibbon } from "./kurdele.js";
const DEMO_NAMES = ['Sude', 'Annem', 'Deniz', 'Babaannem', 'Zeynep', 'Sevgilim'];
const DEMO_EVERY_MS = 3800;
const input = one('#isim');
const views = ['#buket', '#son-buket', '#cep-buket'].map((id) => mountBouquet(one(id)));
let paper = 'beyaz';
let stems = [];
const showLetters = (name) => {
    const own = lettersOf(name);
    const firsts = own.filter(({ letter }, i) => own.findIndex((x) => x.letter === letter) === i);
    one('#harfler').replaceChildren(...firsts.map(({ letter, stem }) => make('li', {}, make('img', { src: flowerSrc(stem), alt: '', width: 384, height: 384 }), make('b', { textContent: letter }), ` ${stemLabel(stem)}`)));
};
const showSlip = () => {
    one('#fis').replaceChildren(...groupStems(stems).map(({ count, label }) => make('li', {}, make('span', { textContent: label }), make('b', { textContent: `${count} sap` }))));
    one('#fis-kagit').textContent = wrapLabel({ paper, shape: DEFAULT_SHAPE });
};
const showLinks = (name) => {
    const gift = { stems, paper, shape: DEFAULT_SHAPE, to: name, from: '', note: '' };
    const isEmpty = stems.length === 0;
    all('[data-gonder]').forEach((link) => { link.href = isEmpty ? DESIGN_PAGE : `${DESIGN_PAGE}#${encodeGift(gift)}`; });
    all('[data-izle]').forEach((link) => { link.hidden = isEmpty; link.href = giftLink({ ...gift, note: 'Bu buket senin için.' }, siteHere()); });
};
const render = () => {
    const name = cleanName(input.value).trim();
    stems = bouquetFor(name);
    const label = stems.length > 0 ? `${name} için buket: ${describe(stems)}` : 'Boş buket';
    views.forEach((view) => view.show(stems, paper, label));
    all('[data-isim]').forEach((node) => { node.textContent = name || 'Sevdiğin'; });
    document.documentElement.dataset.kagit = paper;
    showLetters(name);
    showSlip();
    showLinks(name);
};
let demo = 0;
const stopDemo = () => { clearInterval(demo); demo = 0; };
const startDemo = () => {
    let turn = 0;
    demo = window.setInterval(() => {
        if (document.hidden || scrollY > innerHeight / 2)
            return;
        turn = (turn + 1) % DEMO_NAMES.length;
        input.value = DEMO_NAMES[turn];
        render();
    }, DEMO_EVERY_MS);
};
const fromLink = () => {
    try {
        return cleanName(decodeURIComponent(location.hash.match(/^#isim=(.*)$/)?.[1] ?? ''));
    }
    catch {
        return '';
    }
};
input.addEventListener('focus', () => { stopDemo(); input.select(); });
input.addEventListener('input', () => {
    stopDemo();
    const clean = cleanName(input.value);
    if (clean !== input.value)
        input.value = clean;
    render();
});
input.addEventListener('keydown', (event) => { if (event.key === 'Enter')
    input.blur(); });
all('[name=kagit]').forEach((radio) => radio.addEventListener('change', () => { stopDemo(); paper = radio.value; render(); }));
const pocket = one('.cep');
all('[data-harf]').forEach((button) => button.addEventListener('click', () => {
    const letter = button.dataset.harf ?? '';
    const start = demo === 0 && input.value.length < MAX_NAME ? input.value : '';
    stopDemo();
    input.value = start === '' ? letter : start + letter.toLocaleLowerCase('tr');
    render();
    if (!isStill())
        pocket.animate([{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-2deg)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
}));
const linked = fromLink();
if (linked)
    input.value = linked;
render();
drawRibbon(one('.tezgah'));
if (!linked && !isStill())
    startDemo();
addEventListener('hashchange', () => { const name = fromLink(); if (name) {
    stopDemo();
    input.value = name;
    render();
    scrollTo(0, 0);
} });
const near = new Set();
const watcher = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => { if (isIntersecting)
        near.add(target);
    else
        near.delete(target); });
    pocket.hidden = near.size > 0;
});
all('.ust,.son,footer').forEach((node) => watcher.observe(node));
