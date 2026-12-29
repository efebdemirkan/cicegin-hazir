import { DEFAULT_SHAPE } from "../../src/core/wrap.js";
import { make } from "../dom.js";
import { mountBouquet } from "../tanitim/cizim.js";
const savesData = () => navigator.connection?.saveData === true;
export const mountTurnable = (host) => {
    const flat = mountBouquet(host);
    const place = host.parentElement;
    let latest = null;
    let solid = null;
    let isLive = false;
    let isStarted = false;
    const canvas = make('canvas', { className: 'cevrilen', tabIndex: 0 });
    Object.entries({ role: 'slider', 'aria-label': 'Buketi çevir', 'aria-valuemin': '0', 'aria-valuemax': '359' }).forEach(([name, value]) => canvas.setAttribute(name, value));
    const hint = make('p', { className: 'ipucu', textContent: 'Çevirmek için sürükle', hidden: true });
    const fallBack = (error) => {
        console.error('3B buket açılamadı, düz buket gösteriliyor', error);
        solid?.dispose();
        solid = null;
        isLive = false;
        canvas.remove();
        hint.remove();
        host.classList.remove('arkada');
        if (latest)
            flat.show(...latest);
    };
    const paint = async () => {
        if (!solid || !latest)
            return;
        const [stems, paper, , shape = DEFAULT_SHAPE] = latest;
        try {
            await solid.show(stems, paper, shape);
        }
        catch (error) {
            fallBack(error);
            return;
        }
        if (!isLive) {
            isLive = true;
            canvas.classList.add('hazir');
            host.classList.add('arkada');
        }
        if (hint.hidden && hint.isConnected && latest[0].length > 0) {
            hint.hidden = false;
            solid?.nudge();
        }
    };
    const start = async () => {
        if (isStarted || !place || savesData())
            return;
        isStarted = true;
        try {
            const { mountSolid } = await import("./buket3b.js");
            place.append(canvas, hint);
            solid = mountSolid(canvas, host, { onFirstDrag: () => hint.remove(), onLost: () => fallBack(new Error('Ekran kartı bağlantısı koptu')) });
        }
        catch (error) {
            fallBack(error);
            return;
        }
        await paint();
    };
    const show = (...next) => {
        latest = next;
        if (isLive)
            host.setAttribute('aria-label', next[2]);
        else
            flat.show(...next);
        if (isStarted)
            void paint();
        else
            void start();
    };
    const warm = (flower) => {
        if (!solid)
            return;
        import("./model.js").then(({ loadModel }) => loadModel(flower)).catch((error) => console.warn('Çiçek önden inemedi', error));
    };
    return { show, warm };
};
