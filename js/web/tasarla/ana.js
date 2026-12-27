import { addStem, countByKey, groupStems, MAX_STEMS, removeStem, stemLabel } from "../../src/core/bouquet.js";
import { COLORS, flowerById, paperById, VARIANTS } from "../../src/core/catalog.js";
import { designsOn } from "../../src/core/designs.js";
import { decodeDesign, decodeGift, designLink, encodeDesign, floristMessage, giftLink, giftMessage, wrapLabel } from "../../src/core/share.js";
import { wrapOf } from "../../src/core/wrap.js";
import { all, make, one, shareText, siteHere, whatsappLink } from "../dom.js";
import { flowerSrc, mountBouquet } from "../tanitim/cizim.js";
const EMPTY = { stems: [], paper: 'beyaz', shape: 'klasik' };
const NO_WORDS = { to: '', from: '', note: '' };
const describe = (design) => `${design.stems.length} saplık buket, ${wrapLabel(design)}`;
const sectionOf = ({ flower, color }) => (flowerById(flower).isGreen ? 'yesil' : color);
const showOnly = (id) => {
    for (const other of ['#tasarim', '#gosterim'])
        one(other).hidden = other !== id;
    scrollTo(0, 0);
};
const preview = mountBouquet(one('#gosterim-buket'));
let shown = EMPTY;
const openPreview = (design) => {
    shown = design;
    preview.show(design.stems, design.paper, describe(design), design.shape);
    one('#liste').replaceChildren(...groupStems(design.stems).map(({ label, count }) => make('li', {}, make('span', { textContent: label }), make('b', { textContent: `${count} sap` }))));
    one('#gosterim-ambalaj').textContent = wrapLabel(design);
    one('#gosterim-durum').textContent = '';
    showOnly('#gosterim');
};
one('#cicekciye').addEventListener('click', async () => { one('#gosterim-durum').textContent = await shareText(floristMessage(shown, designLink(shown, siteHere()))); });
const openEditor = (start) => {
    let design = start;
    const view = mountBouquet(one('#buket'));
    const sections = COLORS.map((color) => ({ color, items: VARIANTS.filter((item) => sectionOf(item) === color.id) }));
    const refreshers = [];
    const change = (part) => {
        design = { ...design, ...part };
        render();
    };
    const tile = (item) => {
        const full = stemLabel(item);
        const stem = { flower: item.flower, color: item.color };
        const add = make('button', { type: 'button', className: 'cicek' }, make('img', { src: flowerSrc(stem), alt: '', width: 78, height: 78, loading: 'lazy' }), make('b', { textContent: flowerById(item.flower).name }));
        const badge = make('span', { className: 'adet', hidden: true, ariaHidden: 'true' });
        const less = make('button', { type: 'button', className: 'eksi', hidden: true, ariaLabel: `Bir ${full} çıkar` });
        add.addEventListener('click', () => change({ stems: addStem(design.stems, stem) }));
        less.addEventListener('click', () => { change({ stems: removeStem(design.stems, stem) }); if (less.hidden)
            add.focus(); });
        refreshers.push((counts) => {
            const count = counts[item.key] ?? 0;
            badge.textContent = String(count);
            badge.hidden = less.hidden = count === 0;
            add.classList.toggle('secili', count > 0);
            add.ariaLabel = `${full}, ekle, bukette ${count}`;
        });
        return make('div', { className: 'hucre' }, add, badge, less);
    };
    const dot = (hex) => { const node = make('i', { className: 'nokta' }); node.style.background = hex; return node; };
    const chip = (value, label, hex) => make('label', { className: 'cip' }, make('input', { type: 'radio', name: 'suzgec', value, checked: value === '' }), make('span', {}, ...(hex ? [dot(hex)] : []), label));
    one('#suzgec').append(chip('', 'Hepsi'), ...sections.map(({ color }) => chip(color.id, color.name, color.hex)));
    const blocks = sections.map(({ color, items }) => {
        const node = make('section', {}, make('h2', {}, dot(color.hex), color.name), make('div', { className: 'izgara' }, ...items.map(tile)));
        node.dataset.renk = color.id;
        return node;
    });
    one('#cicekler').append(...blocks);
    one('#suzgec').addEventListener('change', (event) => {
        const { value } = event.target;
        blocks.forEach((node) => { node.hidden = value !== '' && node.dataset.renk !== value; });
    });
    one('#tasarimlar').append(...designsOn(new Date()).map(({ name, stems, paper }) => {
        const picture = make('div', { className: 'buket' });
        mountBouquet(picture).show(stems, paper, '');
        picture.ariaHidden = 'true';
        const card = make('button', { type: 'button', className: 'kart' }, picture, make('b', { textContent: name }));
        card.addEventListener('click', () => change({ stems, paper }));
        return card;
    }));
    const onRadio = (name, pick) => all(`input[name=${name}]`).forEach((input) => input.addEventListener('change', () => pick(input.value)));
    onRadio('kagit', (value) => change({ paper: paperById(value).id }));
    onRadio('ambalaj', (value) => change({ shape: wrapOf(value).id }));
    one('#sifirla').addEventListener('click', () => { if (confirm('Buket sıfırlansın mı?'))
        change(EMPTY); });
    const dialog = one('#yolla');
    const fields = { to: one('#kime'), from: one('#kimden'), note: one('#not') };
    const giftNow = () => ({ ...design, to: fields.to.value, from: fields.from.value, note: fields.note.value });
    const messageNow = () => { const gift = giftNow(); return giftMessage(gift, giftLink(gift, siteHere())); };
    const refreshLinks = () => {
        one('#whatsapp').href = whatsappLink(messageNow());
        one('#onizle').href = giftLink(giftNow(), siteHere());
    };
    const openSend = (words = NO_WORDS) => {
        if (words.to)
            fields.to.value = words.to;
        one('#yolla-durum').textContent = '';
        refreshLinks();
        dialog.showModal();
    };
    dialog.addEventListener('input', refreshLinks);
    [fields.to, fields.from].forEach((field) => field.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' || event.isComposing)
            return;
        event.preventDefault();
        field.blur();
    }));
    one('#baska').addEventListener('click', async () => { one('#yolla-durum').textContent = await shareText(messageNow()); });
    one('#gonder').addEventListener('click', () => openSend());
    one('#goster').addEventListener('click', () => openPreview(design));
    const render = () => {
        const { stems, paper, shape } = design;
        const isEmpty = stems.length === 0;
        view.show(stems, paper, describe(design), shape);
        const counts = countByKey(stems);
        refreshers.forEach((refresh) => refresh(counts));
        all('input[name=kagit],input[name=ambalaj]').forEach((input) => { input.checked = input.value === paper || input.value === shape; });
        one('#sap').textContent = isEmpty ? '' : stems.length >= MAX_STEMS ? `En fazla ${MAX_STEMS} sap` : `${stems.length} sap`;
        one('#sifirla').hidden = isEmpty;
        one('#ipucu').hidden = !isEmpty;
        one('#hazir').hidden = !isEmpty;
        one('#gonder').disabled = one('#goster').disabled = isEmpty;
        history.replaceState(null, '', isEmpty ? location.pathname : `#${encodeDesign(design)}`);
    };
    showOnly('#tasarim');
    render();
    return openSend;
};
const gift = decodeGift(location.hash);
const design = gift ?? decodeDesign(location.hash);
let isEditing = false;
const edit = () => {
    if (isEditing) {
        showOnly('#tasarim');
        return null;
    }
    isEditing = true;
    return openEditor(design ? { stems: design.stems, paper: design.paper, shape: design.shape } : EMPTY);
};
one('#duzenle').addEventListener('click', edit);
if (gift)
    edit()?.(gift);
else if (design)
    openPreview(design);
else
    edit();
addEventListener('hashchange', () => location.reload());
