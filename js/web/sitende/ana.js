import { one } from "../dom.js";
import { isStill } from "../tanitim/cizim.js";
import { lengthOf, LOOKS, makeScreen } from "./ekran.js";
import { mountTelevision } from "./televizyon.js";
const SNOW_MS = 520;
const POWER_MS = 700;
const DRAW_MS = 1000 / 31;
const input = one('#dukkan');
const fallbackName = input.value;
const shopName = () => input.value.replace(/\s+/g, ' ').trim() || fallbackName;
const refreshMail = () => {
    const link = one('#yaz');
    const name = shopName();
    const who = name === fallbackName ? 'Merhaba,' : `Merhaba, dükkânımın adı ${name}.`;
    link.href = `${link.href.split('?')[0]}?subject=${encodeURIComponent('Buket tasarımını web sitemde istiyorum')}&body=${encodeURIComponent(`${who} Buket tasarlama sistemini kendi web sitemde görmek istiyorum.`)}`;
};
input.addEventListener('input', refreshMail);
input.addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.isComposing)
    input.blur(); });
refreshMail();
const start = async () => {
    const screen = makeScreen();
    const still = isStill();
    let channel = 0;
    let since = 0;
    let startedAt = null;
    const look = () => LOOKS[channel % LOOKS.length];
    const paintPage = () => {
        document.documentElement.dataset.kagit = look().page;
        one('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--zemin').trim();
    };
    const nextChannel = () => {
        channel += 1;
        since = performance.now();
        paintPage();
    };
    one('#kanal').addEventListener('click', nextChannel);
    await screen.ready;
    const host = one('#tv');
    let television = null;
    try {
        television = mountTelevision(host, screen.canvas, nextChannel);
    }
    catch (error) {
        console.error('Televizyon çizilemedi, ekran düz gösteriliyor', error);
        screen.canvas.className = 'duz-ekran';
        host.replaceChildren(screen.canvas);
    }
    let last = 0;
    const loop = (now) => {
        requestAnimationFrame(loop);
        startedAt ??= now;
        if (since === 0)
            since = now;
        if (!still && now - since > lengthOf(look()))
            nextChannel();
        const age = Math.max(0, now - since);
        const isFresh = now - last >= DRAW_MS;
        if (isFresh) {
            last = now;
            screen.draw(look(), shopName(), still ? lengthOf(look()) : age);
        }
        const isSnowing = channel > 0 && !still;
        television?.frame(now, { noise: isSnowing ? Math.max(0, 1 - age / SNOW_MS) : 0, power: still ? 1 : Math.min(1, (now - startedAt) / POWER_MS), channel, still, isFresh });
    };
    requestAnimationFrame(loop);
};
start().catch((error) => console.error('Televizyon başlatılamadı', error));
