import { groupStems, readStems } from "./bouquet.js";
import { PAPERS, paperById, VARIANTS, variantKey } from "./catalog.js";
import { WRAPS, wrapOf } from "./wrap.js";
export const SITE = 'https://efebdemirkan.github.io/cicegin-hazir/';
export const GIFT_PAGE = 'hediye.html';
export const DESIGN_PAGE = 'tasarla.html';
export const LIMITS = { name: 24, note: 240 };
const MAX_NOTE_LINES = 8;
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const packDesign = ({ stems, paper, shape }) => {
    const keys = [...new Set(stems.map((s) => variantKey(s.flower, s.color)))];
    return `${keys.join('.')}/${stems.map((s) => LETTERS[keys.indexOf(variantKey(s.flower, s.color))]).join('')}/${paper}/${shape}`;
};
const unpackDesign = (text) => {
    const [keys = '', order = '', paper, shape, ...rest] = text.split('/');
    const variants = keys.split('.').map((key) => VARIANTS.find((v) => v.key === key));
    const paperId = PAPERS.find((p) => p.id === paper)?.id;
    const wrap = WRAPS.find((w) => w.id === shape);
    if (!paperId || !wrap || rest.length > 0)
        return null;
    try {
        return { stems: readStems([...order].map((letter) => variants[LETTERS.indexOf(letter)])), paper: paperId, shape: wrap.id };
    }
    catch {
        return null;
    }
};
export const cleanName = (text) => [...text.replace(/\s+/g, ' ').trim()].slice(0, LIMITS.name).join('');
export const cleanNote = (text) => [...text.replace(/\r\n?/g, '\n').trim().split('\n').slice(0, MAX_NOTE_LINES).join('\n')].slice(0, LIMITS.note).join('').trim();
const cleanWords = ({ to, from, note }) => ({ to: cleanName(to), from: cleanName(from), note: cleanNote(note) });
const packWords = (words) => {
    const { to, from, note } = cleanWords(words);
    const bytes = new TextEncoder().encode(`${to}\n${from}\n${note}`);
    return btoa(String.fromCharCode(...bytes)).replace(/=+$/, '').replaceAll('+', '-').replaceAll('/', '.');
};
const unpackWords = (text) => {
    try {
        const bytes = Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('.', '/')), (c) => c.charCodeAt(0));
        const [to, from, ...note] = new TextDecoder('utf-8', { fatal: true }).decode(bytes).split('\n');
        return from === undefined ? null : cleanWords({ to, from, note: note.join('\n') });
    }
    catch {
        return null;
    }
};
export const encodeDesign = (design) => `b=${packDesign(design)}`;
export const decodeDesign = (hash) => {
    const text = hash.match(/^#?b=([\w./-]+)$/)?.[1];
    return text === undefined ? null : unpackDesign(text);
};
export const encodeGift = (gift) => `h=${packWords(gift)}/${packDesign(gift)}`;
export const decodeGift = (hash) => {
    const [, text, rest] = hash.match(/^#?h=([\w.-]+)\/([\w./-]+)$/) ?? [];
    const words = text === undefined ? null : unpackWords(text);
    const design = rest === undefined ? null : unpackDesign(rest);
    return words && design ? { ...design, ...words } : null;
};
export const giftLink = (gift, site = SITE) => `${site}${GIFT_PAGE}#${encodeGift(gift)}`;
export const designLink = (design, site = SITE) => `${site}${DESIGN_PAGE}#${encodeDesign(design)}`;
export const giftMessage = (gift, link) => {
    const to = cleanName(gift.to);
    return `${to === '' ? 'Sana' : `${to}, sana`} bir buket hazırladım. Buradan aç: ${link}`;
};
export const wrapLabel = ({ paper, shape }) => `${wrapOf(shape).name} ambalaj, ${paperById(paper).name.toLocaleLowerCase('tr')} kâğıt`;
export const floristMessage = (design, link) => [
    'Merhaba, böyle bir buket istiyorum. Yapabilir misiniz, fiyatı ne olur?',
    ...groupStems(design.stems).map(({ count, label }) => `- ${count} sap ${label}`),
    `- ${wrapLabel(design)}`,
    `Buketi gör: ${link}`,
].join('\n');
