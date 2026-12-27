const s = (flower, color) => ({ flower, color });
const OKALIPTUS = s('okaliptus', 'yesil');
const RUSKUS = s('ruskus', 'yesil');
const CIPSO = s('cipso', 'beyaz');
const RED_ROSE = s('gul', 'kirmizi');
const KOKINA = s('kokina', 'kirmizi');
const DAISY = s('papatya', 'beyaz');
export const DESIGNS = [
    {
        id: 'yilbasi', name: 'Yılbaşı', paper: 'kraft', month: 12,
        stems: [KOKINA, s('gul', 'beyaz'), KOKINA, s('gul', 'beyaz'), KOKINA, s('gul', 'beyaz'), KOKINA, s('gul', 'beyaz'), KOKINA, OKALIPTUS, RUSKUS, OKALIPTUS, RUSKUS, OKALIPTUS],
    },
    {
        id: 'sevgiliye', name: 'Sevgiliye', paper: 'siyah',
        stems: [RED_ROSE, RED_ROSE, RED_ROSE, RED_ROSE, RED_ROSE, RED_ROSE, RED_ROSE, RED_ROSE, RED_ROSE, CIPSO, RUSKUS, CIPSO, RUSKUS, CIPSO],
    },
    {
        id: 'dogum-gunu', name: 'Doğum günü', paper: 'beyaz',
        stems: [s('gerbera', 'mercan'), s('gul', 'fusya'), s('gerbera', 'sari'), DAISY, s('gerbera', 'fusya'), s('gul', 'sari'), DAISY, s('gerbera', 'mercan'), s('gul', 'fusya'), DAISY, RUSKUS, CIPSO, OKALIPTUS, RUSKUS],
    },
    {
        id: 'anneye', name: 'Anneye', paper: 'pudra',
        stems: [s('sakayik', 'pudra'), s('gul', 'pudra'), s('sakayik', 'beyaz'), s('gul', 'beyaz'), s('sakayik', 'pudra'), s('karanfil', 'pudra'), s('gul', 'pudra'), s('karanfil', 'beyaz'), OKALIPTUS, CIPSO, OKALIPTUS, CIPSO],
    },
    {
        id: 'gecmis-olsun', name: 'Geçmiş olsun', paper: 'kraft',
        stems: [s('gul', 'sari'), DAISY, s('krizantem', 'beyaz'), DAISY, s('gul', 'sari'), DAISY, s('krizantem', 'sari'), DAISY, s('gul', 'beyaz'), OKALIPTUS, RUSKUS, OKALIPTUS],
    },
    {
        id: 'tebrikler', name: 'Tebrikler', paper: 'adacayi',
        stems: [s('lilyum', 'beyaz'), s('gul', 'beyaz'), s('lilyum', 'beyaz'), s('gul', 'beyaz'), s('lilyum', 'beyaz'), s('gul', 'beyaz'), s('krizantem', 'beyaz'), OKALIPTUS, RUSKUS, OKALIPTUS, RUSKUS],
    },
    {
        id: 'tesekkurler', name: 'Teşekkürler', paper: 'lila',
        stems: [s('lale', 'lila'), s('gul', 'pudra'), s('lale', 'beyaz'), s('krizantem', 'lila'), s('lale', 'lila'), s('gul', 'pudra'), s('lale', 'beyaz'), s('krizantem', 'lila'), OKALIPTUS, CIPSO, OKALIPTUS],
    },
];
export const designsOn = (now) => DESIGNS.filter(({ month }) => month === undefined || month === now.getMonth() + 1);
