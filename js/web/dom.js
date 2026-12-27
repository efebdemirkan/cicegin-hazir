export const one = (selector) => {
    const found = document.querySelector(selector);
    if (!found)
        throw new Error(`Sayfada yok: ${selector}`);
    return found;
};
export const all = (selector) => [...document.querySelectorAll(selector)];
export const make = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
};
export const siteHere = () => new URL('.', location.href).href.split(/[?#]/)[0];
export const shareText = async (text) => {
    if (navigator.share) {
        try {
            await navigator.share({ text });
            return '';
        }
        catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError')
                return '';
            console.error('Paylaşılamadı', error);
        }
    }
    try {
        await navigator.clipboard.writeText(text);
        return 'Kopyalandı. İstediğin yere yapıştır.';
    }
    catch (error) {
        console.error('Kopyalanamadı', error);
        return 'Kopyalayamadık. WhatsApp düğmesini dene.';
    }
};
export const whatsappLink = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
