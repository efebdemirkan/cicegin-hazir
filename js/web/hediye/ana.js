import { decodeGift, wrapLabel } from "../../src/core/share.js";
import { one } from "../dom.js";
import { ENTER_MS, isStill, mountBouquet } from "../tanitim/cizim.js";
const STAGGER_MS = 230;
const PAUSE_MS = 350;
const open = (gift) => {
    const { stems, paper, shape, to, from, note } = gift;
    const label = `${stems.length} saplık buket, ${wrapLabel(gift)}`;
    const root = one('#hediye');
    const start = one('#ac');
    const card = one('#kart');
    const after = one('#sonra');
    const hasCard = note !== '' || from !== '';
    document.documentElement.dataset.kagit = paper;
    one('#baslik').textContent = to === '' ? 'Sana çiçek geldi' : `${to}, sana çiçek geldi`;
    one('#not').textContent = note;
    one('#not').hidden = note === '';
    one('#kimden').textContent = from;
    one('#kimden').hidden = from === '';
    const close = () => {
        root.dataset.hal = 'kapali';
        card.hidden = after.hidden = true;
        start.hidden = false;
        const view = mountBouquet(one('#buket'), { staggerMs: STAGGER_MS });
        view.show([], paper, 'Henüz açılmamış buket', shape);
        return view;
    };
    let view = close();
    let timer = 0;
    const play = () => {
        clearTimeout(timer);
        root.dataset.hal = 'acik';
        start.hidden = true;
        view.show(stems, paper, label, shape);
        timer = window.setTimeout(() => {
            card.hidden = !hasCard;
            after.hidden = false;
            (hasCard ? card : after).scrollIntoView({ block: 'nearest', behavior: isStill() ? 'auto' : 'smooth' });
        }, isStill() ? 0 : (stems.length - 1) * STAGGER_MS + ENTER_MS + PAUSE_MS);
    };
    start.addEventListener('click', play);
    one('#yine').addEventListener('click', () => { scrollTo(0, 0); view = close(); requestAnimationFrame(play); });
    root.hidden = false;
};
const gift = decodeGift(location.hash);
if (gift)
    open(gift);
else
    one('#bozuk').hidden = false;
addEventListener('hashchange', () => location.reload());
