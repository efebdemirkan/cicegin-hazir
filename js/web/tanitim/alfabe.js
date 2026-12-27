import { groupStems, MAX_STEMS } from "../../src/core/bouquet.js";
const l = (letter, flower, color) => ({ letter, stem: { flower, color } });
export const ALPHABET = [
    l('A', 'anemon', 'kirmizi'), l('B', 'gul', 'beyaz'), l('C', 'craspedia', 'sari'), l('Ç', 'cardakgul', 'fusya'), l('D', 'dugun', 'mercan'),
    l('E', 'aycicegi', 'sari'), l('F', 'frezya', 'sari'), l('G', 'gul', 'kirmizi'), l('Ğ', 'kapaligul', 'pudra'), l('H', 'husnuyusuf', 'fusya'),
    l('I', 'lisyantus', 'lila'), l('İ', 'iris', 'mavi'), l('J', 'protea', 'pudra'), l('K', 'karanfil', 'fusya'), l('L', 'lale', 'lila'),
    l('M', 'ortanca', 'mavi'), l('N', 'nergis', 'beyaz'), l('O', 'orkide', 'fusya'), l('Ö', 'ortanca', 'pudra'), l('P', 'papatya', 'beyaz'),
    l('R', 'gerbera', 'mercan'), l('S', 'sumbul', 'pudra'), l('Ş', 'sakayik', 'pudra'), l('T', 'glayol', 'pudra'), l('U', 'antoryum', 'kirmizi'),
    l('Ü', 'alstromerya', 'mercan'), l('V', 'krizantem', 'lila'), l('Y', 'lilyum', 'pudra'), l('Z', 'gala', 'beyaz'),
];
const BY_LETTER = new Map(ALPHABET.map(({ letter, stem }) => [letter, stem]));
const NEAREST = { Â: 'A', Î: 'İ', Û: 'U', Q: 'K', W: 'V', X: 'K' };
export const MAX_NAME = 14;
const FULL_FROM = 8;
const GREENS = [
    { flower: 'okaliptus', color: 'yesil' }, { flower: 'cipso', color: 'beyaz' }, { flower: 'ruskus', color: 'yesil' },
    { flower: 'okaliptus', color: 'yesil' }, { flower: 'cipso', color: 'beyaz' }, { flower: 'ruskus', color: 'yesil' },
];
export const cleanName = (text) => text.normalize('NFC').replace(/[^\p{L} -]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, MAX_NAME);
export const lettersOf = (name) => [...name.toLocaleUpperCase('tr')].flatMap((char) => {
    const letter = NEAREST[char] ?? char;
    const stem = BY_LETTER.get(letter);
    return stem ? [{ letter, stem }] : [];
});
export const bouquetFor = (name) => {
    const own = lettersOf(name).map(({ stem }) => stem);
    if (own.length === 0)
        return [];
    const rounds = Math.ceil(FULL_FROM / own.length);
    const blooms = Array.from({ length: rounds }, () => own).flat();
    return [...blooms, ...GREENS].slice(0, MAX_STEMS);
};
export const describe = (stems) => groupStems(stems).map(({ count, label }) => `${count} ${label.toLocaleLowerCase('tr')}`).join('; ');
