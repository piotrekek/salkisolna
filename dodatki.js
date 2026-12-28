// Rysunki instrumentów, miesięczne podsumowanie ćwiczenia i opcje deweloperskie.
// Plik wczytuje się przed script.js, a z jego funkcji korzysta dopiero po starcie aplikacji.

// ===== Rysunki instrumentów (pole 360 × 170, ciemny kształt na zielonej karcie) =====
const JASNY = 'var(--wolna)', BLADY = '#d9ffe5';
const gra = (ruch, i, tresc, dodatki = '') => `<g class="gra" data-ruch="${ruch}" data-i="${i}" ${dodatki}>${tresc}</g>`;
const klapka = (x, y, r, i) => gra('klapka', i, `<circle cx="${x}" cy="${y}" r="${r}" fill="${JASNY}"/><circle cx="${x}" cy="${y}" r="${(r * .5).toFixed(1)}" fill="currentColor"/>`);
const powietrze = d => `<path class="powietrze" d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
const strunaRys = (x1, y1, x2, y2, gr, i, kolor = JASNY) => gra('struna', i, `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="transparent" stroke-width="13"/><path class="linia" data-p="${[x1, y1, x2, y2]}" d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="${kolor}" stroke-width="${gr}"/>`);
const ciag = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// Rura o zmiennej grubości wzdłuż krzywej: korpus saksofonu, czary trąbki i waltorni.
function rura(punkt, grubosc, n = 48) {
    const lewa = [], prawa = [];
    for (let i = 0; i <= n; i++) {
        const t = i / n, [x, y] = punkt(t), [a, b] = punkt(Math.max(0, t - .01)), [c, d] = punkt(Math.min(1, t + .01));
        const dl = Math.hypot(c - a, d - b) || 1, g = grubosc(t) / 2, nx = -(d - b) / dl * g, ny = (c - a) / dl * g;
        lewa.push(`${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}`); prawa.unshift(`${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}`);
    }
    return `<path d="M${lewa.concat(prawa).join('L')}Z" fill="currentColor"/>`;
}
const prosta = (x1, y1, x2, y2) => t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
// Obrys pudła rysujemy w górnej połowie i odbijamy, żeby był symetryczny. Każdy wiersz to krzywa: dwa punkty sterujące i koniec.
function obrys(x0, krzywe) {
    const o = y => 170 - y, pkt = krzywe.map(k => [...k]);
    let d = `M${x0} 85`, z = [x0, 85];
    const wstecz = [];
    pkt.forEach(k => { d += `C${k.join(' ')}`; wstecz.unshift([k[2], o(k[3]), k[0], o(k[1]), ...z.map((v, i) => i ? o(v) : v)]); z = [k[4], k[5]]; });
    wstecz.forEach(k => { d += `C${k.join(' ')}`; });
    return d + 'Z';
}
const PUDLA = {
    skrzypce: obrys(92, [[92, 44, 112, 33, 140, 33], [160, 33, 172, 42, 187, 33], [184, 47, 196, 56, 214, 56], [231, 56, 240, 45, 237, 24], [252, 28, 264, 16, 294, 16], [334, 16, 354, 48, 354, 85]]),
    kontrabas: obrys(92, [[104, 78, 116, 44, 146, 38], [164, 35, 174, 42, 187, 35], [184, 47, 196, 54, 214, 54], [231, 54, 240, 43, 237, 20], [252, 24, 264, 12, 296, 12], [338, 12, 358, 46, 358, 85]])
};
const PUDLO = PUDLA.skrzypce;
const EFY = kolor => [1, -1].map(z => `<g transform="translate(252 ${85 + z * 33}) scale(1 ${z}) rotate(-7)"><path d="M-19 -5C-27 -5 -28 5 -20 6C-8 7 8 -6 20 -5C28 -4 27 6 19 6" fill="none" stroke="${kolor}" stroke-width="3.400" stroke-linecap="round"/><circle cx="-18" cy="-3" r="3.300" fill="${kolor}"/><circle cx="18" cy="4" r="3.300" fill="${kolor}"/><path d="M-1 -5L1 5" stroke="${kolor}" stroke-width="2"/></g>`).join('');

function smyczkowy(ktory) {
    const [gr, pudlo, skala] = { skrzypce: [1, 'skrzypce', 1], altowka: [1.25, 'skrzypce', 1.05], wiolonczela: [1.7, 'skrzypce', 1.1], kontrabas: [2.2, 'kontrabas', 1.12] }[ktory], duzy = gr > 1.5;
    return `<g transform="translate(200 85) scale(${skala}) translate(-200 -85)">
        ${duzy ? '<path d="M350 85H384" stroke="currentColor" stroke-width="6"/>' : ''}
        <path d="${PUDLA[pudlo]}" fill="currentColor"/><path d="${PUDLA[pudlo]}" transform="translate(222 85) scale(.93 .9) translate(-222 -85)" fill="none" stroke="${JASNY}" stroke-width="1.600" opacity=".55"/>
        ${EFY(JASNY)}
        <path d="M-30 76L98 74V96L-30 94Z" fill="currentColor"/><path d="M-30 75L196 70Q200 85 196 100L-30 95Z" fill="#0d4a25"/><path d="M-30 75L196 70" stroke="${JASNY}" stroke-width="1" opacity=".6"/>
        <path d="M284 76C300 70 318 72 330 79Q334 85 330 91C318 98 300 100 284 94Z" fill="#0d4a25" stroke="${JASNY}" stroke-width="1.200"/><path d="M330 85H352" stroke="${JASNY}" stroke-width="2"/>${duzy ? '' : '<path d="M322 98C318 122 340 128 350 110C354 102 346 96 338 97Z" fill="#0d4a25"/>'}
        <path d="M250 64C255 70 255 100 250 106L257 106C260 98 260 72 257 64Z" fill="${BLADY}"/>
        ${ciag(4, i => strunaRys(-30, 78.5 + i * 4.3, 288, 77 + i * 5.4, (1 + i * .4) * gr, i))}</g>
        ${gra('smyczek', 0, `<path d="M205 -32C213 40 222 120 229 204" fill="none" stroke="currentColor" stroke-width="${10 + gr * 2}" stroke-linecap="round"/><path d="M203 -32C211 40 220 120 227 204" fill="none" stroke="#0d4a25" stroke-width="${4 + gr}"/><path d="M210 -32L234 204" stroke="${BLADY}" stroke-width="${2.6 * gr}"/>`)}`;
}
function gitaraRys() {
    const pudlo = obrys(134, [[134, 42, 150, 26, 178, 26], [204, 26, 208, 40, 226, 40], [248, 40, 254, 2, 304, 2], [352, 2, 384, 40, 384, 85]]);
    return `<path d="${pudlo}" fill="currentColor"/><path d="${pudlo}" transform="translate(260 85) scale(.95 .93) translate(-260 -85)" fill="none" stroke="${JASNY}" stroke-width="1.800" opacity=".55"/>
        <circle cx="222" cy="85" r="33" fill="none" stroke="${JASNY}" stroke-width="5" stroke-dasharray="3 3"/><circle cx="222" cy="85" r="27" fill="#0d4a25"/>
        <path d="M-12 66H190V104H-12Z" fill="#0d4a25"/>${ciag(9, i => `<path d="M${(186 - 210 * (1 - Math.pow(.9, i))).toFixed(1)} 66V104" stroke="${JASNY}" stroke-width="2" opacity=".7"/>`)}${[2, 4, 6].map(i => `<circle cx="${(186 - 210 * (1 - Math.pow(.9, i + .5))).toFixed(1)}" cy="85" r="3" fill="${BLADY}"/>`).join('')}
        <path d="M300 58h14q5 27 0 54h-14z" fill="#0d4a25" stroke="${JASNY}" stroke-width="1.500"/>
        ${ciag(6, i => strunaRys(-12, 69 + i * 6.4, 306, 66 + i * 7.6, 1.2 + i * .35, i))}`;
}
function basRys() {
    return `<path d="M176 58C160 34 134 32 128 14C150 0 196 12 226 24C262 34 300 4 336 14C374 26 384 70 376 108C368 152 322 172 288 160C254 148 240 132 214 138C186 146 170 158 152 148C158 128 176 124 178 112Z" fill="currentColor"/>
        <path d="M206 34C252 48 262 26 300 40C318 96 270 140 226 122Z" fill="#0d4a25"/><path d="M-12 68H222V102H-12Z" fill="#0d4a25" stroke="currentColor" stroke-width="3"/>
        ${ciag(9, i => `<path d="M${(216 - 250 * (1 - Math.pow(.9, i))).toFixed(1)} 68V102" stroke="${JASNY}" stroke-width="2" opacity=".7"/>`)}${[2, 4, 6].map(i => `<circle cx="${(216 - 250 * (1 - Math.pow(.9, i + .5))).toFixed(1)}" cy="85" r="3" fill="${BLADY}"/>`).join('')}
        ${[240, 278].map(x => `<rect x="${x}" y="56" width="17" height="58" rx="5" fill="currentColor" stroke="${JASNY}" stroke-width="1.500"/>`).join('')}<rect x="322" y="58" width="22" height="54" rx="4" fill="${JASNY}"/>${klapka(300, 138, 8, 5)}${klapka(324, 134, 8, 6)}
        ${ciag(4, i => strunaRys(-12, 72.5 + i * 8.3, 332, 66 + i * 12.6, 1.8 + i * .7, i))}`;
}
function klawisze(n, gora, wys, biale, czarne, start = 0) {
    const s = 360 / n, k = [];
    for (let i = 0; i < n; i++) k.push(gra('klawisz', start + i, `<rect x="${(i * s + 1).toFixed(1)}" y="${gora}" width="${(s - 2).toFixed(1)}" height="${wys}" rx="5" fill="${biale}"/>`));
    for (let i = 0; i < n - 1; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) k.push(gra('klawisz', start + i + .5, `<rect x="${((i + 1) * s - s * .29).toFixed(1)}" y="${gora - 4}" width="${(s * .58).toFixed(1)}" height="${(wys * .58).toFixed(1)}" rx="4" fill="${czarne}"/>`));
    return k.join('');
}
const nuta = (x, y, i, para) => gra('nuta', i, `<ellipse cx="${x}" cy="${y}" rx="10" ry="7.500" transform="rotate(-20 ${x} ${y})" fill="currentColor"/><path d="M${x + 9} ${y - 3}V${y - 50}${para ? `H${x + 53}` : 'c2 14 14 14 13 28'}" fill="none" stroke="currentColor" stroke-width="${para ? 5 : 4}"/>${para ? `<ellipse cx="${x + 44}" cy="${y}" rx="10" ry="7.500" transform="rotate(-20 ${x + 44} ${y})" fill="currentColor"/><path d="M${x + 53} ${y - 3}V${y - 50}" stroke="currentColor" stroke-width="4"/>` : ''}`);

const RYSUNKI = {
    skrzypce: () => smyczkowy('skrzypce'), altowka: () => smyczkowy('altowka'), wiolonczela: () => smyczkowy('wiolonczela'), kontrabas: () => smyczkowy('kontrabas'),
    gitara: () => gitaraRys(), bas: () => basRys(),
    harfa: () => `<path d="M34 176L296 60" stroke="currentColor" stroke-width="20" stroke-linecap="round"/><path d="M30 178C30 60 40 6 96 10S190 58 300 52" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><circle cx="302" cy="54" r="15" fill="currentColor"/>
        ${ciag(17, i => { const x = 58 + i * 13.4, t = i / 16, y = 14 + 42 * Math.sin(Math.min(1, t * 1.1) * Math.PI / 2); return strunaRys(x, y, x, 176 - (x - 34) * .443 - 8, 2.4, i, 'currentColor'); })}`,
    fortepian: () => klawisze(12, 34, 150, BLADY, 'currentColor'),
    klawesyn: () => klawisze(14, 20, 66, 'currentColor', BLADY) + klawisze(14, 98, 86, 'currentColor', BLADY, 5),
    organy: () => ciag(15, i => { const h = 74 + 84 * Math.abs(i - 7) / 7, x = 7 + i * 23.4; return gra('piszczalka', Math.abs(i - 7), `<path d="M${x} ${176 - h}a9 7 0 0 1 18 0V178H${x}Z" fill="currentColor"/><path d="M${x + 3} 142h12l-3 9h-6z" fill="${JASNY}"/>`); }),
    akordeon: () => {
        // Miech układa się w łuk, więc każda fałda to klin między dwoma promieniami.
        const p = (a, r) => `${(180 + r * Math.sin(a)).toFixed(1)} ${(312 - r * Math.cos(a)).toFixed(1)}`, n = 14, kat = .37;
        const faldy = ciag(n, i => { const a = -kat + 2 * kat * i / n, k = 2 * kat / n;
            return `<path d="M${p(a, 282)}L${p(a + k / 2, 292)}L${p(a + k / 2, 168)}L${p(a, 178)}Z" fill="currentColor"/><path d="M${p(a + k / 2, 292)}L${p(a + k, 282)}L${p(a + k, 178)}L${p(a + k / 2, 168)}Z" fill="#0d4a25"/>`; });
        return `${gra('miech', 0, faldy)}
        <g transform="rotate(-17 96 100)"><rect x="22" y="32" width="80" height="128" rx="15" fill="currentColor"/><path d="M80 48V144" stroke="${JASNY}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/>
            <rect x="8" y="30" width="54" height="132" rx="7" fill="currentColor"/>${ciag(8, i => gra('klapka', i, `<rect x="11" y="${33 + i * 15.8}" width="47" height="14.300" rx="3" fill="${BLADY}"/>`))}${[0, 1, 3, 4, 5].map(i => `<rect x="30" y="${43.5 + i * 15.8}" width="29" height="9" rx="2.500" fill="currentColor"/>`).join('')}</g>
        <g transform="rotate(17 264 100)"><rect x="258" y="32" width="84" height="128" rx="15" fill="currentColor"/>${ciag(24, i => klapka(278 + (i % 4) * 14 + (Math.floor(i / 4) % 2) * 5, 50 + Math.floor(i / 4) * 18.500, 5, i / 2))}<path d="M344 46C358 74 358 118 344 146" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></g>`;
    },
    flet: () => `<rect x="14" y="76" width="360" height="24" rx="5" fill="currentColor"/><rect x="8" y="73" width="16" height="30" rx="5" fill="currentColor"/><ellipse cx="72" cy="78" rx="30" ry="13" fill="currentColor"/><ellipse cx="72" cy="76" rx="11" ry="5" fill="${JASNY}"/>
        ${[116, 300].map(x => `<rect x="${x}" y="72" width="16" height="32" rx="4" fill="currentColor"/>`).join('')}<path d="M144 68H292M316 68H360" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
        ${ciag(6, i => klapka(154 + i * 25, 88, 10, i))}${klapka(330, 88, 9, 6)}${klapka(352, 88, 9, 7)}${powietrze('M40 22C56 30 66 44 71 68')}${powietrze('M78 18C76 34 74 48 73 68')}`,
    klarnet: () => `<path d="M0 91L44 73V103L8 98Z" fill="currentColor"/><path d="M3 88L36 76" stroke="${BLADY}" stroke-width="4" stroke-linecap="round"/><path d="M24 78V101" stroke="${JASNY}" stroke-width="3"/><path d="M46 71Q63 66 80 71V105Q63 110 46 105Z" fill="currentColor"/>${rura(prosta(82, 88, 354, 88), t => 23 + 5 * t + 66 * Math.pow(t, 9))}
        ${[84, 196, 300].map(x => `<path d="M${x} 73V103" stroke="${JASNY}" stroke-width="5"/>`).join('')}<path d="M98 69H188M206 68H290" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>${[100, 142, 186, 208, 250, 288].map(x => `<path d="M${x} 69V80" stroke="currentColor" stroke-width="5"/>`).join('')}
        ${[106, 130, 154, 176].map((x, i) => klapka(x, 88, 8, i)).join('')}${[216, 242, 268].map((x, i) => klapka(x, 88, 9, i + 4)).join('')}
        ${[[122, 60], [160, 60], [230, 59], [270, 59]].map(([x, y], i) => gra('klapka', i + 7, `<ellipse cx="${x}" cy="${y}" rx="13" ry="6" fill="currentColor"/>`)).join('')}${powietrze('M350 48C358 34 358 22 352 8')}${powietrze('M350 128C358 142 358 154 352 166')}`,
    oboj: () => `<path d="M0 82L30 86V92L0 96Z" fill="${BLADY}"/><path d="M26 89H66" stroke="currentColor" stroke-width="7"/><path d="M32 85V93M37 85V93" stroke="${JASNY}" stroke-width="2"/><path d="M60 80Q70 76 80 80V98Q70 102 60 98Z" fill="currentColor"/>${rura(prosta(78, 89, 350, 89), t => 15 + 9 * t + (t > .8 ? 26 * Math.sin((t - .8) / .2 * 2.7) : 0))}
        ${[170, 286].map(x => `<path d="M${x} 77V101" stroke="${JASNY}" stroke-width="5"/>`).join('')}<path d="M92 72H164M178 70H280" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>${[94, 128, 162, 180, 230, 278].map(x => `<path d="M${x} 72V84" stroke="currentColor" stroke-width="4.500"/>`).join('')}
        ${ciag(8, i => klapka(98 + i * 22 + (i > 2 ? 14 : 0), 89, 6.500, i))}${[[110, 64], [146, 64], [204, 62], [254, 62]].map(([x, y], i) => gra('klapka', i + 8, `<ellipse cx="${x}" cy="${y}" rx="12" ry="5" fill="currentColor"/>`)).join('')}${powietrze('M352 68C358 52 358 40 352 26')}${powietrze('M352 110C358 126 358 138 352 152')}`,
    fagot: () => `<rect x="60" y="44" width="272" height="25" rx="5" fill="currentColor"/><path d="M318 38h20v37h-20z" fill="currentColor"/><path d="M337 36h11v41h-11z" fill="${BLADY}"/><rect x="60" y="82" width="196" height="21" rx="5" fill="currentColor"/>
        <path d="M34 40H118V108H34A20 34 0 0 1 34 40Z" fill="currentColor"/>${[60, 104, 178, 262].map(x => `<rect x="${x}" y="40" width="6" height="${x < 118 ? 68 : 33}" fill="${JASNY}" opacity=".65"/>`).join('')}
        <path d="M254 92C292 92 294 98 298 116S312 146 332 146" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M330 142L352 137V155L330 150Z" fill="${BLADY}"/><path d="M126 34H306M132 114H236" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>
        ${[136, 158, 204, 228, 284, 304].map((x, i) => klapka(x, 56.5, 8, i)).join('')}${[142, 164, 186, 212, 234].map((x, i) => klapka(x, 92.5, 6.500, i + 6)).join('')}${[46, 80, 94].map((x, i) => klapka(x, 74, 7, i + 11)).join('')}${powietrze('M350 28C342 16 330 12 316 14')}`,
    saksofon: () => {
        // Skośny korpus, łuk na dole i czara skierowana w górę.
        const tor = t => {
            const s = t * 380;
            if (s < 237) return [18 + 220 * s / 237, 30 + 88 * s / 237];
            if (s < 300) { const a = 1.94 - (s - 237) / 30; return [249 + 30 * Math.cos(a), 90 + 30 * Math.sin(a)]; }
            return [279 + (s - 300) * .06, 85 - (s - 300) * .95];
        };
        return `<path d="M-6 44L18 28" stroke="currentColor" stroke-width="13" stroke-linecap="round"/>${rura(tor, t => 9 + 30 * t + 52 * Math.pow(t, 11), 90)}
            ${ciag(8, i => { const [x, y] = tor(.1 + i * .066); return klapka(x + 1, y, 5 + i * .75, i); })}<path d="M60 26L236 92" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>${ciag(3, i => gra('klapka', 8 + i, `<rect x="${96 + i * 34}" y="${88 + i * 13}" width="22" height="9" rx="4.500" transform="rotate(21 ${96 + i * 34} ${88 + i * 13})" fill="currentColor"/>`))}${powietrze('M262 4C258 -8 252 -16 242 -22')}`;
    },
    trabka: () => `<path d="M6 60h10l6 7v-0h20" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/>${rura(prosta(24, 66, 350, 66), t => 9 + 5 * t + 92 * Math.pow(t, 9))}<rect x="70" y="66" width="200" height="54" rx="27" fill="none" stroke="currentColor" stroke-width="10"/>
        ${ciag(3, i => `<rect x="${132 + i * 30}" y="50" width="24" height="96" rx="6" fill="currentColor"/>${gra('wentyl', i, `<path d="M${144 + i * 30} 50V30" stroke="currentColor" stroke-width="6"/><rect x="${134 + i * 30}" y="22" width="20" height="9" rx="4.500" fill="currentColor"/>`)}<path d="M${137 + i * 30} 128h14" stroke="${JASNY}" stroke-width="3"/>`)}${powietrze('M356 40C362 30 362 20 358 8')}${powietrze('M356 92C362 102 362 114 358 126')}`,
    puzon: () => `${rura(prosta(40, 44, 236, 44), t => 9 + 8 * t + 78 * Math.pow(t, 6))}<path d="M44 44A30 30 0 0 0 44 104" fill="none" stroke="currentColor" stroke-width="9"/><path d="M44 104H246M84 138H246" stroke="currentColor" stroke-width="7"/><path d="M66 130h14l8 5v6l-8 5H66z" fill="currentColor"/><path d="M120 104V138M150 104V138" stroke="currentColor" stroke-width="6"/>
        ${gra('suwak', 0, '<path d="M176 104H296A17 17 0 0 1 296 138H176" fill="none" stroke="currentColor" stroke-width="12"/><path d="M196 104V138" stroke="currentColor" stroke-width="7"/>')}`,
    waltornia: () => {
        const tor = t => [136 + 196 * t, 131 - 44 * t * t];
        return `${[56, 42].map(r => `<circle cx="136" cy="78" r="${r}" fill="none" stroke="currentColor" stroke-width="9"/>`).join('')}${rura(tor, t => 9 + 9 * t + 88 * Math.pow(t, 6), 60)}<path d="M136 22C100 14 80 8 42 16" fill="none" stroke="currentColor" stroke-width="7"/><path d="M26 10l18 3v8l-18 5z" fill="currentColor"/>
            ${ciag(3, i => gra('klapka', i, `<circle cx="${116 + i * 20}" cy="${70 + i * 9}" r="13" fill="currentColor"/><circle cx="${116 + i * 20}" cy="${70 + i * 9}" r="6" fill="${JASNY}"/>`))}`;
    },
    perkusja: () => [[72, 92, 58], [188, 104, 46], [286, 78, 62]].map(([x, y, r], i) => `<circle class="fala-bebna" data-b="${i}" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="4" opacity="0"/>${gra('beben', i, i === 2
        ? ciag(6, k => `<circle cx="${x}" cy="${y}" r="${r - k * 10}" fill="${k ? 'none' : 'currentColor'}" stroke="${JASNY}" stroke-width="1.500" opacity="${k ? .7 : 1}"/>`) + `<circle cx="${x}" cy="${y}" r="7" fill="${JASNY}"/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/><circle cx="${x}" cy="${y}" r="${r - 8}" fill="${BLADY}"/><circle cx="${x}" cy="${y}" r="${r * .3}" fill="currentColor" opacity=".12"/>${ciag(8, k => `<circle cx="${(x + (r - 4) * Math.cos(k * .785)).toFixed(1)}" cy="${(y + (r - 4) * Math.sin(k * .785)).toFixed(1)}" r="2.500" fill="${JASNY}"/>`)}`)}`).join(''),
    spiew: () => ciag(30, i => { const h = 14 + 140 * Math.pow(Math.sin((i + .5) / 30 * Math.PI), 1.4) * (.45 + .55 * Math.abs(Math.sin(i * 1.7))); return gra('fala', i, `<rect class="oddech" style="--i:${i}" x="${4 + i * 12}" y="${(85 - h / 2).toFixed(1)}" width="7" height="${h.toFixed(1)}" rx="3.500" fill="currentColor"/>`); }),
    lutnictwo: () => `<path class="kreslone" pathLength="1" d="${PUDLO}" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="5"/>${EFY('currentColor')}<path d="M70 85H372M210 4V166" stroke="currentColor" stroke-width="2" stroke-dasharray="7 7"/>
        ${gra('dluto', 0, '<path d="M18 26L62 70" stroke="currentColor" stroke-width="16" stroke-linecap="round"/><path d="M62 62L98 98L78 92L56 76Z" fill="currentColor"/>')}`,
    dyrygentura: () => `<path d="M150 18V128C146 152 116 136 64 96C110 122 190 126 250 94C214 100 176 60 154 22" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" opacity=".2"/><path class="kreslone petla" pathLength="1" d="M150 18V128C146 152 116 136 64 96C110 122 190 126 250 94C214 100 176 60 154 22" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        ${[[150, 136], [62, 95], [254, 93], [152, 18]].map(([x, y], i) => gra('beben', i, `<circle cx="${x}" cy="${y}" r="16" fill="currentColor"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${JASNY}">${i + 1}</text>`)).join('')}
        ${gra('smyczek', 0, `<path d="M330 156L262 26L336 150Z" fill="${BLADY}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><ellipse cx="337" cy="162" rx="11" ry="17" transform="rotate(-28 337 162)" fill="currentColor"/>`)}`,
    realizator: () => ciag(9, i => { const y = [70, 44, 96, 60, 30, 84, 52, 108, 66][i], x = 22 + i * 39.500; return `<path d="M${x} 14V158" stroke="currentColor" stroke-width="7" stroke-linecap="round" opacity=".28"/><path d="M${x} ${y}V158" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>${gra('fader', i, `<rect x="${x - 14}" y="${y - 11}" width="28" height="22" rx="7" fill="currentColor"/><path d="M${x - 8} ${y}h16" stroke="${JASNY}" stroke-width="3"/>`)}`; }),
    rytmika: () => `<path d="M14 156L66 92" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><path class="kreslone petla" pathLength="1" d="M66 92C62 40 116 14 132 50S92 110 128 128S196 96 176 56S196 6 224 26" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><path d="M66 92C62 40 116 14 132 50S92 110 128 128S196 96 176 56S196 6 224 26" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" opacity=".2"/>
        <circle class="fala-bebna" cx="276" cy="98" r="66" fill="none" stroke="currentColor" stroke-width="4" opacity="0"/>${gra('beben', 0, `<circle cx="276" cy="98" r="66" fill="currentColor"/><circle cx="276" cy="98" r="50" fill="${BLADY}"/><circle cx="276" cy="98" r="20" fill="currentColor" opacity=".12"/>`)}${ciag(8, i => { const a = i * .785 + .39; return klapka((276 + 58 * Math.cos(a)).toFixed(1), (98 + 58 * Math.sin(a)).toFixed(1), 8, i + 1); })}`,
    jazz: () => `<g transform="rotate(-24 130 88)"><rect x="196" y="74" width="150" height="26" rx="13" fill="currentColor"/><rect x="180" y="62" width="30" height="50" rx="9" fill="currentColor"/><path d="M186 70V104M204 70V104" stroke="${JASNY}" stroke-width="2"/><rect x="34" y="34" width="152" height="106" rx="53" fill="currentColor"/><rect x="42" y="42" width="136" height="90" rx="45" fill="none" stroke="${JASNY}" stroke-width="3"/>
        ${ciag(7, i => gra('fala', i, `<rect x="${64 + i * 14.500}" y="${[62, 54, 51, 50, 51, 54, 62][i]}" width="7" height="${[50, 66, 72, 74, 72, 66, 50][i]}" rx="3.500" fill="${JASNY}"/>`))}<path d="M40 87H180" stroke="currentColor" stroke-width="9"/><path d="M40 87H180" stroke="${JASNY}" stroke-width="2.500"/></g>${nuta(262, 128, 7, true)}${nuta(24, 60, 9)}`,
    nuty: () => ciag(5, i => `<path d="M0 ${48 + i * 20}H360" stroke="currentColor" stroke-width="2.500" opacity=".5"/>`) + nuta(48, 108, 0) + nuta(112, 88, 1, true) + nuta(212, 118, 2) + nuta(270, 78, 3, true)
};

// Nazwy w bazie bywają skrócone albo z literówką, dlatego szukamy po początkach słów. Wygrywa ta, która jest pierwsza.
const ROZPOZNAWANIE = [['skrzypce', 'skrzyp'], ['altowka', 'altow'], ['wiolonczela', 'wiol[oa]n'], ['kontrabas', 'kontrab'], ['bas', 'git\\w*\\.? (bas|bass)|bas(owa|s|$)'], ['gitara', 'git'], ['harfa', 'harf'], ['klawesyn', 'klawes'],
    ['organy', 'organ'], ['akordeon', 'akord'], ['fortepian', 'fort|pian'], ['flet', 'flet'], ['klarnet', 'klarn'], ['oboj', 'oboj'], ['fagot', 'fagot'], ['saksofon', 'sak[sc]?'], ['trabka', 'trab'], ['puzon', 'puzon'], ['waltornia', 'walt|rog|tub|eufon'],
    ['perkusja', 'perk|marimb|wibraf'], ['spiew', 'spiew|wokal|chor'], ['lutnictwo', 'lutni'], ['dyrygentura', 'dyryg'], ['realizator', 'realiz|dzwiek'], ['rytmika', 'rytm'], ['nuty', 'kompoz|teori']];
function rozpoznajInstrument(nazwa) {
    const t = usunPolskieZnaki(nazwa);
    return ROZPOZNAWANIE.map(([id, wzor]) => [id, t.search(new RegExp('(^|[^a-z])(' + wzor + ')'))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).map(x => x[0])[0] || (t.includes('jazz') ? 'jazz' : 'nuty');
}

function drgajStrune(g, sila = 7) {
    const linia = g.querySelector('.linia'), [x1, y1, x2, y2] = linia.dataset.p.split(',').map(Number), start = performance.now();
    const pion = x1 === x2;
    linia.dataset.od = start;
    const krok = t => {
        if (+linia.dataset.od !== start || !linia.isConnected) return;
        const s = (t - start) / 1000, w = sila * Math.exp(-s * 3.2) * Math.sin(s * 52) * 2;
        const ruch = s > 0 && s < 1.6 ? w : 0;
        linia.setAttribute('d', `M${x1} ${y1}Q${(x1 + x2) / 2 + (pion ? ruch : 0)} ${(y1 + y2) / 2 + (pion ? 0 : ruch)} ${x2} ${y2}`);
        if (s < 1.6) requestAnimationFrame(krok);
    };
    requestAnimationFrame(krok);
}
const RUCHY = {
    klapka: ['scale(1)', 'scale(.7)', 'scale(1)', 340], klawisz: ['none', 'translateY(9px)', 'none', 420], piszczalka: ['none', 'translateY(-9px)', 'none', 620], wentyl: ['none', 'translateY(15px)', 'none', 380],
    suwak: ['none', 'translateX(52px)', 'translateX(16px)', 'translateX(40px)', 'none', 2400], miech: ['scaleX(1)', 'scaleX(.8)', 'scaleX(1)', 1700], smyczek: ['translate(-8px,-14px)', 'translate(14px,16px)', 'translate(-4px,-10px)', 'none', 2200],
    beben: ['scale(1)', 'scale(.9)', 'scale(1.03)', 'scale(1)', 420], fala: ['scaleY(1)', 'scaleY(.25)', 'scaleY(1.15)', 'scaleY(1)', 700], fader: ['none', 'translateY(-16px)', 'translateY(10px)', 'none', 1100], nuta: ['none', 'translateY(-16px)', 'none', 520], dluto: ['none', 'translate(10px,10px)', 'none', 'translate(10px,10px)', 'none', 1200]
};
function rusz(g, po = 0) {
    if (bezRuchu.matches) return;
    const ruch = g.dataset.ruch;
    if (ruch === 'struna') { setTimeout(() => drgajStrune(g), po); return; }
    const kl = RUCHY[ruch], czas = kl[kl.length - 1];
    if (g.getAnimations().some(a => a.playState === 'running')) return;
    g.animate(kl.slice(0, -1).map(transform => ({ transform })), { duration: czas, delay: po, easing: 'ease-in-out' });
    const fala = ruch === 'beben' && g.previousElementSibling;
    if (fala && fala.classList.contains('fala-bebna')) fala.animate([{ transform: 'scale(1)', opacity: .7 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 900, delay: po + 90, easing: 'ease-out' });
}
function zagrajInstrument() {
    document.querySelectorAll('#rysunek-instrumentu .gra').forEach(g => rusz(g, 250 + g.dataset.i * 85));
}
let narysowany = '';
function narysujInstrument(nazwa) {
    const id = rozpoznajInstrument(nazwa), pole = document.getElementById('rysunek-instrumentu');
    if (narysowany === id) return;
    narysowany = id;
    pole.innerHTML = `<svg viewBox="0 0 360 170" data-instrument="${id}">${RYSUNKI[id]()}</svg>`;
}
window.addEventListener('DOMContentLoaded', () => {
    const karta = document.getElementById('plytka-instrument');
    let ostatni = null;
    const dotyk = e => {
        const g = (document.elementFromPoint(e.clientX, e.clientY) || karta).closest('.gra');
        if (g && g !== ostatni) rusz(g);
        ostatni = g;
        return g;
    };
    karta.addEventListener('pointermove', dotyk);
    karta.addEventListener('pointerdown', e => { ostatni = null; if (!dotyk(e)) zagrajInstrument(); });
});

// ===== Podsumowanie miesiąca =====
const MIESIACE = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const MIESIACA = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const MIESIACU = ['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
const DNI_PODSUMOWANIA = 3;
let podsumowanie = null, probnyBaner = false;

const odmiana = (n, jeden, kilka, wiele) => n === 1 ? jeden : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? kilka : wiele);
const liczbaPL = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const czasSlownie = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} godz.${m % 60 ? ` ${m % 60} min` : ''}`;
const nazwaSali = nr => /^\d/.test(nr) ? 'sala ' + nr : nr;
const duzaLitera = t => t.charAt(0).toUpperCase() + t.slice(1);
function poprzedniMiesiac(ms) { const d = new Date(ms); d.setDate(1); d.setMonth(d.getMonth() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }

// Od 1. do 3. dnia miesiąca czytamy własne podsumowanie, które policzyła portiernia.
async function sprawdzPodsumowanie() {
    if (czyKontoToPracownik(zalogowanyUczen)) return;
    const teraz = czasSerwera();
    if (new Date(teraz).getDate() <= DNI_PODSUMOWANIA) {
        const miesiac = poprzedniMiesiac(teraz);
        try {
            const dane = (await db.ref(`podsumowania/${miesiac}/${zalogowanyUid}`).once('value')).val();
            if (dane && dane.minuty > 0) podsumowanie = { ...dane, miesiac };
        } catch (e) { /* Stare reguły bazy albo brak sieci: po prostu nie ma podsumowania. */ }
    }
    renderujBanery();
}

function renderujBanery() {
    const dane = podsumowanie || (probnyBaner && losoweStatystyki()), pracownik = czyKontoToPracownik(zalogowanyUczen);
    const teraz = new Date(czasSerwera()), zostalo = Math.max(1, DNI_PODSUMOWANIA + 1 - teraz.getDate());
    const paski = `<span class="baner-paski" aria-hidden="true">${ciag(16, i => `<i style="--i:${i}"></i>`)}</span>`;
    const html = !dane ? '' : `<button type="button" class="baner" style="${Object.entries(zmienneMiesiaca(+dane.miesiac.slice(5) - 1)).map(x => x.join(':')).join(';')}" onclick="otworzPodsumowanie()">${paski}<b>Twój ${MIESIACE[+dane.miesiac.slice(5) - 1]}</b><span>${probnyBaner && !podsumowanie ? 'Podgląd z losowymi danymi' : `Zobacz podsumowanie, ${zostalo === 1 ? 'dziś ostatni dzień' : `jeszcze ${zostalo} dni`}`}</span></button>`;
    document.getElementById('baner-salki').innerHTML = html;
    const nastepny = new Date(teraz.getFullYear(), teraz.getMonth() + 1, 1);
    document.getElementById('baner-konto').innerHTML = html || (pracownik ? '' : `<div class="plytka"><p>Następne podsumowanie ćwiczenia</p><b>1 ${MIESIACA[nastepny.getMonth()]}</b><p>Będzie widoczne przez trzy dni.</p></div>`);
}

// Typy nazwane od form muzycznych. Pierwszy pasujący wygrywa.
const TYPY = {
    nokturn: ['Nokturn', 'Najwięcej grasz wieczorem, kiedy szkoła już cichnie.', '#1c1e5c', '#ffd21f', 'nokturn', 'Limelight'],
    aubada: ['Aubada', 'Tak nazywa się muzyka na powitanie poranka. Ty też zaczynasz wcześnie.', '#ff8a1f', '#3b1300', 'aubada', 'Caprasimo'],
    symfonia: ['Symfonia', 'Jak już siadasz do ćwiczenia, to na długo i na poważnie.', '#ff4b2b', '#2b0500', 'symfonia', 'Abril Fatface'],
    ostinato: ['Ostinato', 'Dzień po dniu ten sam motyw: przychodzisz i grasz.', '#2fdc6c', '#03200d', 'ostinato', 'Righteous'],
    fantazja: ['Fantazja', 'Prawie za każdym razem inna sala. Nie lubisz się powtarzać.', '#ff9ecb', '#4a0030', 'fantazja', 'Style Script'],
    leitmotiv: ['Leitmotiv', 'Zawsze wracasz do tej samej sali.', '#8fd3ff', '#00263f', 'leitmotiv', 'Monoton'],
    presto: ['Presto', 'Krótko, szybko i do celu.', '#ffd21f', '#231a00', 'presto', 'Faster One'],
    sonata: ['Sonata', 'Wszystko w równowadze: pora, tempo i długość.', '#dfe3e8', '#0b1a2b', 'sonata', 'Bodoni Moda']
};
function typGracza(d) {
    if (d.typ) return d.typ;
    const suma = d.godziny.reduce((a, b) => a + b, 0) || 1, czesc = (od, doG) => d.godziny.slice(od, doG).reduce((a, b) => a + b, 0) / suma;
    if (czesc(18, 24) > .5) return 'nokturn';
    if (czesc(0, 11) > .45) return 'aubada';
    if (d.najdluzsza.min >= 150) return 'symfonia';
    if (d.seria >= 8) return 'ostinato';
    if (d.ileSal >= 7 && d.ileSal / d.sesje > .55) return 'fantazja';
    if (d.sesje >= 4 && d.sale[0].min / d.minuty > .65) return 'leitmotiv';
    if (d.minuty / d.sesje < 40) return 'presto';
    return 'sonata';
}

function losoweStatystyki(wariant = 'losowe', ktory = '') {
    const los = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), miesiac = ktory ? new Date().getFullYear() - (+ktory > new Date().getMonth() + 1 ? 1 : 0) + '-' + ktory : poprzedniMiesiac(Date.now()), [rok, m] = miesiac.split('-').map(Number), ileDni = new Date(rok, m, 0).getDate();
    const typ = TYPY[wariant] ? wariant : null, malo = wariant === 'malo', rekord = wariant === 'rekord';
    const pora = typ === 'nokturn' ? [18, 19] : typ === 'aubada' ? [7, 9] : [12, 18];
    const pula = [...saleIIst, ...saleIst].sort(() => Math.random() - .5).slice(0, malo ? 1 : typ === 'fantazja' ? 14 : typ === 'leitmotiv' ? 2 : los(4, 8));
    const d = { miesiac, minuty: 0, sesje: 0, ileSal: 0, seria: 0, najdluzsza: { min: 0 }, dni: {}, godziny: Array(24).fill(0), tydzien: Array(7).fill(0), sale: [], lista: [] }, sale = {};
    let seria = 0;
    const szansa = malo ? 0 : rekord || typ === 'ostinato' ? .97 : Math.random() * .4 + .4;
    for (let dz = 1; dz <= ileDni; dz++) {
        const tyg = (new Date(rok, m - 1, dz).getDay() + 6) % 7;
        if (malo ? dz !== 14 : Math.random() > (tyg > 4 ? szansa * .4 : szansa)) { if (tyg < 5) seria = 0; continue; }
        const min = malo ? 45 : typ === 'presto' ? los(15, 38) : rekord || typ === 'symfonia' ? los(100, 230) : los(35, 140);
        const nr = typ === 'leitmotiv' ? pula[Math.random() < .85 ? 0 : 1] : pula[Math.floor(Math.pow(Math.random(), typ === 'fantazja' ? 1 : 1.8) * pula.length)], start = los(...pora) * 60 + los(0, 50);
        for (let i = 0; i < min; i++) d.godziny[Math.min(23, Math.floor((start + i) / 60))]++;
        d.dni['d' + dz] = min; d.minuty += min; d.sesje++; d.tydzien[tyg] += min; d.lista.push({ d: dz, g: start, nr, min }); sale[nr] = (sale[nr] || 0) + min;
        d.seria = Math.max(d.seria, ++seria);
        if (min > d.najdluzsza.min) d.najdluzsza = { min, dzien: dz, sala: nr };
    }
    if (!d.minuty) return losoweStatystyki(wariant, ktory);
    d.sale = Object.entries(sale).map(([nr, min]) => ({ nr, min })).sort((a, b) => b.min - a.min); d.ileSal = d.sale.length; d.sale = d.sale.slice(0, 5);
    d.percentyl = malo ? 8 : rekord ? 99 : los(35, 96);
    if (!malo) d.poprzednio = Math.round(d.minuty * (.6 + Math.random() * .7));
    if (typ) d.typ = typ;
    return d;
}

const literki = (t, od = 0) => `<span class="litery" aria-label="${ucieczkaHtml(t)}">${t.split(' ').map(sl => `<span class="wyraz" aria-hidden="true">${[...sl].map(l => `<i style="--i:${od++}">${ucieczkaHtml(l)}</i>`).join('')}</span>`).join(' ')}</span>`;
// Znak każdego typu mówi, skąd wzięła się nazwa: księżyc, wschód, rzędy orkiestry, zapętlony krąg i tak dalej.
const gwiazda = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
const biegun = (a, r, y0 = 0) => [(r * Math.cos(a)).toFixed(1), (y0 + r * Math.sin(a)).toFixed(1)];
const EMBLEMATY = {
    nokturn: k => `<g class="em-kolysz"><path d="M34 -100A104 104 0 1 0 100 34A84 84 0 1 1 34 -100Z" fill="${k}"/></g>${[[62, -62, 26], [104, -98, 13], [20, -30, 12], [96, -16, 15], [50, 14, 8]].map(([x, y, r], i) => `<path class="em-mig" style="--i:${i}" d="${gwiazda(x, y, r)}" fill="${k}"/>`).join('')}`,
    aubada: k => `<path class="em-wschod" d="M-54 34A54 54 0 0 1 54 34Z" fill="${k}"/>${ciag(13, i => { const a = Math.PI + i * Math.PI / 12, [x1, y1] = biegun(a, 70, 34), [x2, y2] = biegun(a, i % 2 ? 100 : 128, 34); return `<path class="em-promien" style="--i:${i}" pathLength="1" d="M${x1} ${y1}L${x2} ${y2}" stroke="${k}" stroke-width="8" stroke-linecap="round"/>`; })}${ciag(4, i => `<path class="em-fala" style="--i:${i}" d="M${-118 + i * 24} ${52 + i * 18}H${118 - i * 24}" stroke="${k}" stroke-width="${8 - i}" stroke-linecap="round"/>`)}`,
    symfonia: k => `<circle class="em-puls" style="--i:0" cx="0" cy="84" r="13" fill="${k}"/>${[[6, 46], [10, 78], [14, 110], [18, 142], [21, 174]].map(([n, r], w) => ciag(n, i => { const a = Math.PI + .28 + i * (Math.PI - .56) / (n - 1), [x, y] = biegun(a, r, 84); return `<circle class="em-puls" style="--i:${w * 2 + 1}" cx="${(x * .72).toFixed(1)}" cy="${y}" r="${(7.4 - w * .5).toFixed(1)}" fill="${k}"/>`; })).join('')}`,
    ostinato: k => `<g class="em-obrot">${ciag(16, i => `<g transform="rotate(${i * 22.5})"><rect class="em-kolej" style="--i:${i}" x="-14" y="-118" width="28" height="${i % 4 ? 34 : 56}" rx="10" fill="${k}"/></g>`)}</g><circle r="30" fill="none" stroke="${k}" stroke-width="10"/>`,
    fantazja: k => `<g class="em-obrot">${ciag(7, i => `<g transform="rotate(${i * 180 / 7})"><ellipse class="em-platek" style="--i:${i}" rx="120" ry="30" fill="none" stroke="${k}" stroke-width="5"/></g>`)}</g><g class="em-obrot wstecz">${ciag(9, i => { const [x, y] = biegun(i * .698, 58); return `<circle class="em-puls" style="--i:${i}" cx="${x}" cy="${y}" r="7" fill="${k}"/>`; })}</g><circle r="17" fill="${k}"/>`,
    leitmotiv: k => ciag(7, i => { const s = 1 - Math.abs(i - 3) * .13; return `<g transform="translate(0 ${(i - 3) * 32}) scale(${s.toFixed(2)})"><path class="em-motyw" style="--i:${i}" pathLength="1" d="M-120 8C-96 -34 -74 -34 -56 4S-14 40 6 0S46 -38 62 2S100 26 120 -8" fill="none" stroke="${k}" stroke-width="${i === 3 ? 15 : 6}" stroke-linecap="round"/></g>`; }),
    presto: k => `${ciag(3, i => `<path class="em-pedz" style="--i:${i}" d="M${-34 + i * 50} -84H${2 + i * 50}L${54 + i * 50 - 12} 0L${2 + i * 50} 84H${-34 + i * 50}L${6 + i * 50} 0Z" fill="${k}"/>`)}${[[-128, -62, 66], [-112, -30, 74], [-128, 0, 92], [-104, 30, 66], [-128, 62, 66]].map(([x, y, w], i) => `<path class="em-smuga" style="--i:${i}" d="M${x} ${y}h${w}" stroke="${k}" stroke-width="8" stroke-linecap="round"/>`).join('')}`,
    sonata: k => `<path class="em-motyw" style="--i:1" pathLength="1" d="M-78 -30A78 78 0 0 1 78 -30" fill="none" stroke="${k}" stroke-width="7" stroke-linecap="round"/><path class="em-motyw" style="--i:3" pathLength="1" d="M-78 66A78 60 0 0 0 78 66" fill="none" stroke="${k}" stroke-width="7" stroke-linecap="round"/><circle class="em-puls" style="--i:0" cx="-80" cy="18" r="42" fill="${k}"/><circle class="em-puls" style="--i:4" cx="80" cy="18" r="42" fill="${k}"/><g transform="translate(0 18)"><rect class="em-cwierc" x="-27" y="-27" width="54" height="54" rx="6" fill="none" stroke="${k}" stroke-width="9"/></g>`
};
// Sylwetki do losowania typu: ta sama liczba punktów, więc jedna przechodzi płynnie w drugą.
const SYLWETKI = { nokturn: a => 100 - 46 * Math.max(0, Math.cos(a + .7)) ** 2, aubada: a => 74 + 36 * Math.abs(Math.cos(a * 6)), symfonia: a => 112 - 40 * Math.max(0, Math.sin(a)), ostinato: a => 92 + 14 * Math.tanh(5 * Math.cos(a * 8)), fantazja: a => 72 + 42 * Math.cos(a * 7), leitmotiv: a => 88 + 22 * Math.sin(a * 3), presto: a => 66 / Math.cos(((a + 6.2832) % 2.0944) - 1.0472), sonata: a => 80 / Math.pow(Math.abs(Math.cos(a)) ** 6 + Math.abs(Math.sin(a)) ** 6, 1 / 6) };
function sylwetka(z, na, p) { return 'M' + ciag(180, i => { const a = i / 180 * 6.2832, r = Math.min(122, SYLWETKI[z](a) * (1 - p) + SYLWETKI[na](a) * p); return (i ? 'L' : '') + biegun(a, r).join(' '); }) + 'Z'; }
// Orientacyjne czasy wykonań w minutach. Co miesiąc wypadają inne trzy: długi, średni i krótki.
const CZASY_UTWOROW = [
    [['IX symfonia Beethovena', 70], ['„Cztery pory roku” Vivaldiego', 42], ['„Planety” Holsta', 50], ['I koncert fortepianowy Chopina', 40], ['Symfonia „Z nowego świata” Dvořáka', 42], ['„Obrazki z wystawy” Musorgskiego', 35], ['V symfonia Beethovena', 33], ['Requiem Mozarta', 55]],
    [['„Bolero” Ravela', 15], ['„Karnawał zwierząt” Saint-Saënsa', 23], ['„Błękitna rapsodia” Gershwina', 17], ['Suita „Peer Gynt” nr 1 Griega', 15], ['„Eine kleine Nachtmusik” Mozarta', 17], ['„Wełtawa” Smetany', 12]],
    [['„Dla Elizy” Beethovena', 3], ['„Marsz turecki” Mozarta', 3.5], ['Kanon Pachelbela', 5], ['„Lot trzmiela” Rimskiego-Korsakowa', 1.5], ['Toccata i fuga d-moll Bacha', 9], ['„Gymnopedia nr 1” Satiego', 3], ['„W grocie Króla Gór” Griega', 2.5]]
];
function porownaniaUtworow(min, nr) {
    return CZASY_UTWOROW.map(z => { const pasuja = z.filter(x => x[1] <= min); if (!pasuja.length) return null; const x = z[nr % z.length][1] <= min ? z[nr % z.length] : pasuja[nr % pasuja.length]; return [Math.floor(min / x[1]), x[0]]; }).filter(Boolean);
}

// Czcionki podsumowania siedzą w jednym pliku, który wczytuje się dopiero przy otwarciu.
const PISMA = ['Style Script', 'Anton', 'Shrikhand', 'Caprasimo', 'Unbounded', 'DynaPuff', 'Righteous', 'Bungee', 'Faster One', 'Limelight', 'Monoton', 'Instrument Serif', 'Abril Fatface', 'Bodoni Moda', 'VT323', 'Caveat Brush'];
const WAGA_PISMA = { Unbounded: 800, DynaPuff: 700, 'Bodoni Moda': 700 };
const krojPisma = p => `${WAGA_PISMA[p] || 400} 40px "${p}"`;
let czcionkiGotowe = false, czcionkiObietnica = null;
function wczytajCzcionki() {
    if (!czcionkiObietnica) czcionkiObietnica = new Promise(r => {
        const l = document.createElement('link');
        l.rel = 'stylesheet'; l.href = 'czcionki.css?v=10';
        l.onload = () => Promise.all(PISMA.map(p => document.fonts.load(krojPisma(p), 'Aąłż1'))).then(r, r);
        l.onerror = () => { l.remove(); czcionkiObietnica = null; r(); };
        document.head.appendChild(l);
    }).then(() => { czcionkiGotowe = true; });
    return czcionkiObietnica;
}
// ===== Każdy miesiąc wygląda inaczej: kolory, czcionki, przejścia, powitanie, drobiny w powietrzu i podkład =====
// Sześć kolorów tła i kolor nocy. Odcienie i kolory napisów liczą się same, żeby wszystko było czytelne.
const TEMATY = [
    { k: ['#7fe3ff', '#ff5a5f', '#eaf4ff', '#1b2cc1', '#cbb9ff', '#a9f0e0'], noc: '#060b1f', wejscie: 'szron', drobiny: 'snieg', przejscia: ['romb', 'zaluzje', 'kolo'], witaj: 'Ciepłe powitanie,', zdanie: 'Na szybach mróz, a w salach grał Twój styczeń.', barwa: 'dzwonki' },
    { k: ['#ff5cab', '#ff3b2f', '#ffd166', '#5a1fd1', '#ffb8dc', '#8fe4ff'], noc: '#1d0619', wejscie: 'serpentyny', drobiny: 'konfetti', przejscia: ['skos', 'klawisze', 'romb'], witaj: 'Karnawałowe cześć,', zdanie: 'Serpentyny w górę. Oto luty w Twoim wykonaniu.', barwa: 'gitara' },
    { k: ['#a6ee4d', '#ff7a59', '#fff07a', '#00685e', '#ffc2e2', '#9fe8ff'], noc: '#04140f', wejscie: 'kra', drobiny: 'okruchy', przejscia: ['drzwi', 'kolo', 'fala'], witaj: 'Lód puścił,', zdanie: 'Kra ruszyła, a razem z nią Twój marzec.', barwa: 'pizz' },
    { k: ['#5cbcff', '#ff6b9a', '#ffe94a', '#0a3fd1', '#e3c8ff', '#a8f0c6'], noc: '#07101f', wejscie: 'parasol', drobiny: 'deszcz', przejscia: ['zaluzje', 'kolo', 'skos'], witaj: 'Zapraszamy pod parasol,', zdanie: 'Kwiecień plecień, a muzyka gra w każdą pogodę.', barwa: 'fortepian' },
    { k: ['#ff9ad5', '#f4442e', '#fff0a8', '#0f6b3a', '#d3f58f', '#b4dcff'], noc: '#0c1508', wejscie: 'kwiat', drobiny: 'platki', przejscia: ['kolo', 'fala', 'romb'], witaj: 'Pięknie dziś kwitnie,', zdanie: 'Maj rozwinął się nuta po nucie.', barwa: 'harfa' },
    { k: ['#ff6a4f', '#ff9d2e', '#ffe14a', '#006fcc', '#ffc4b8', '#8df0d6'], noc: '#1c0806', wejscie: 'kurtyna', drobiny: 'swietliki', przejscia: ['klawisze', 'skos', 'drzwi'], witaj: 'Kurtyna w górę,', zdanie: 'Ostatni akt roku szkolnego. Przed Tobą czerwiec.', barwa: 'gitara' },
    { k: ['#16d5d0', '#ff7440', '#ffdf5e', '#0051c9', '#ffd0a6', '#b2f2ff'], noc: '#021420', wejscie: 'morze', drobiny: 'banki', przejscia: ['fala', 'kolo', 'zaluzje'], witaj: 'Ahoj,', zdanie: 'Fala odpłynęła i odsłoniła Twój lipiec.', barwa: 'marimba' },
    { k: ['#ffb800', '#f0532f', '#ffe9a8', '#3a1c9c', '#ffa98f', '#b7e26a'], noc: '#140b26', wejscie: 'perseidy', drobiny: 'gwiazdy', przejscia: ['kolo', 'romb', 'skos'], witaj: 'Pomyśl życzenie,', zdanie: 'Spadają gwiazdy, a pod nimi Twój sierpień.', barwa: 'dzwonki' },
    { k: ['#f7c531', '#ea5237', '#fff5d6', '#1d5c43', '#f3b7a1', '#a9d3f5'], noc: '#0e1a15', wejscie: 'tablica', drobiny: 'samoloty', przejscia: ['skos', 'drzwi', 'klawisze'], witaj: 'Dzień dobry po wakacjach,', zdanie: 'Tablica starta. Zaczynamy od września.', barwa: 'fortepian' },
    { k: ['#ff8a1f', '#dd3a26', '#ffcf3d', '#5b1a3a', '#f7b58c', '#c9d66b'], noc: '#1a0d05', wejscie: 'liscie', drobiny: 'liscie', przejscia: ['fala', 'skos', 'kolo'], witaj: 'Wiatr rozwiał liście,', zdanie: 'Pod spodem leżał Twój październik.', barwa: 'pizz' },
    { k: ['#ffcb85', '#ff6240', '#f1e9d2', '#2a3a8f', '#d9b8ff', '#a5c7cf'], noc: '#0d0f17', wejscie: 'latarnia', drobiny: 'mgla', przejscia: ['drzwi', 'romb', 'fala'], witaj: 'Wejdź do ciepła,', zdanie: 'Za oknem mgła, a tu świeci Twój listopad.', barwa: 'fortepian' },
    { k: ['#ff5148', '#2fc277', '#ffd86b', '#0b4a38', '#ffc9c2', '#cfeeff'], noc: '#051a14', wejscie: 'prezent', drobiny: 'snieg', przejscia: ['kolo', 'klawisze', 'zaluzje'], witaj: 'Szczęśliwego nowego roku,', zdanie: 'Ale najpierw rozpakuj swój grudzień.', barwa: 'dzwonki' }
];
const naRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const zmieszaj = (a, b, ile) => { const x = naRgb(a), y = naRgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * ile).toString(16).padStart(2, '0')).join(''); };
const jasnosc = h => { const [r, g, b] = naRgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const tuszDo = h => jasnosc(h) > .19 ? zmieszaj(h, '#000000', .87) : '#ffffff';
const SLOTY_TYPOW = { nokturn: 3, aubada: 2, symfonia: 1, ostinato: 0, fantazja: 4, leitmotiv: 5, presto: 2, sonata: 5 };
function typMiesiaca(id, m) { const t = [...TYPY[id]]; t[2] = TEMATY[m].k[SLOTY_TYPOW[id]]; t[3] = tuszDo(t[2]); return t; }
function zmienneMiesiaca(m) {
    const w = { '--noc': TEMATY[m].noc, '--wolna': TEMATY[m].k[0] };
    TEMATY[m].k.forEach((k, i) => { const n = i + 1; w['--m' + n] = k; w['--t' + n] = tuszDo(k); w['--l' + n] = zmieszaj(k, '#ffffff', .72); w['--d' + n] = zmieszaj(k, '#000000', jasnosc(k) > .19 ? .74 : .5); });
    return w;
}
// Te same ekrany co miesiąc dostają inne czcionki: szerokie zamieniają się między sobą, wąskie między sobą.
const KROJE_SZEROKIE = ['Unbounded', 'Bungee', 'Shrikhand', 'DynaPuff', 'Righteous'], KROJE_WASKIE = ['Anton', 'Abril Fatface', 'Instrument Serif', 'Limelight', 'Bodoni Moda', 'Caveat Brush'];
function pismoMiesiaca(p, m) { for (const g of [KROJE_SZEROKIE, KROJE_WASKIE]) { const i = g.indexOf(p); if (i >= 0) return g[(i + m) % g.length]; } return p; }

// Przejścia między ekranami jako kształty, które rosną od 0 do 1.
const wielokat = pkt => `polygon(${pkt.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`;
const PRZEJSCIA = {
    klawisze: p => { const w = [[0, 0]]; for (let i = 0; i < 7; i++) { const h = 100 * Math.min(1, Math.max(0, p * 1.9 - i * .15)); w.push([i * 14.29, h], [(i + 1) * 14.29 + .1, h]); } return wielokat([...w, [101, 0]]); },
    skos: p => { const b = 160 * p; return wielokat([[0, 0], [b, 0], [b - 60, 100], [0, 100]]); },
    zaluzje: p => { const w = []; for (let i = 0; i < 8; i++) { const s = 101 * Math.min(1, Math.max(0, p * 1.7 - i * .1)); w.push([0, i * 12.5], [s, i * 12.5], [s, (i + 1) * 12.5 + .1], [0, (i + 1) * 12.5 + .1]); } return wielokat(w); },
    romb: p => { const r = 105 * p; return wielokat([[50, 50 - r], [50 + r * 1.2, 50], [50, 50 + r], [50 - r * 1.2, 50]]); },
    fala: p => { const w = [[0, 101]]; for (let i = 0; i <= 16; i++) w.push([i * 6.25, 108 - 122 * p + 6 * Math.sin(i * .8 + p * 7)]); return wielokat([...w, [100, 101]]); },
    drzwi: p => wielokat([[50 - 51 * p, 0], [50 + 51 * p, 0], [50 + 51 * p, 100], [50 - 51 * p, 100]])
};

// Płótno na całym ekranie podsumowania. rysuj dostaje kontekst, sekundy od wejścia i rozmiar.
function plotno(el, rysuj, klasa = '') {
    const r = wrOkno().querySelector('.wr-ramka'), W = r.clientWidth, H = r.clientHeight, s = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas');
    c.className = 'plotno ' + klasa; c.width = W * s; c.height = H * s; c.setAttribute('aria-hidden', 'true'); el.appendChild(c);
    const x = c.getContext('2d');
    klatki(el, 90000, p => { x.setTransform(s, 0, 0, s, 0, 0); x.clearRect(0, 0, W, H); rysuj(x, p * 90, W, H); });
    return c;
}
const kolo2 = (x, a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 6.2832); x.fill(); };
const DROBINY = {
    snieg: { ile: 34, r: [3, 9], vy: 34, vx: 6, kolysz: 16, obrot: .5, kol: ['#ffffff'], f: (x, r) => { x.lineWidth = r * .24; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.0472, c = Math.cos(a), s = Math.sin(a); x.moveTo(0, 0); x.lineTo(c * r, s * r); x.moveTo(c * r * .55, s * r * .55); x.lineTo(Math.cos(a + .5) * r * .85, Math.sin(a + .5) * r * .85); x.moveTo(c * r * .55, s * r * .55); x.lineTo(Math.cos(a - .5) * r * .85, Math.sin(a - .5) * r * .85); } x.stroke(); } },
    konfetti: { ile: 34, r: [4, 8], vy: 62, vx: 0, kolysz: 24, obrot: 3, f: (x, r, t) => { x.scale(1, Math.cos(t * 4)); x.fillRect(-r * .6, -r, r * 1.2, r * 2); } },
    okruchy: { ile: 20, r: [5, 12], vy: 26, vx: 16, kolysz: 8, obrot: .8, kol: ['#ffffff', '#d8f6ff'], alfa: .75, f: (x, r) => { x.beginPath(); x.moveTo(-r, -r * .3); x.lineTo(r * .2, -r); x.lineTo(r, r * .2); x.lineTo(-r * .2, r * .8); x.fill(); } },
    deszcz: { ile: 46, r: [7, 14], vy: 420, vx: -50, kolysz: 0, obrot: 0, kol: ['#ffffff'], alfa: .6, f: (x, r) => { x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(r * .12, -r); x.lineTo(0, r); x.stroke(); } },
    platki: { ile: 26, r: [6, 11], vy: 38, vx: 14, kolysz: 26, obrot: 1.2, kol: ['#ffffff', '#ffd9ee'], f: (x, r, t) => { x.scale(1, .55 + .45 * Math.cos(t * 2)); x.beginPath(); x.moveTo(0, r); x.quadraticCurveTo(-r, 0, 0, -r); x.quadraticCurveTo(r, 0, 0, r); x.fill(); } },
    swietliki: { ile: 24, r: [2, 4], vy: -14, vx: 5, kolysz: 34, obrot: 0, kol: ['#fff7b0', '#ffffff'], f: (x, r, t) => { const a = x.globalAlpha * (.35 + .65 * Math.sin(t * 2.4) ** 2); x.globalAlpha = a * .25; kolo2(x, 0, 0, r * 3.2); x.globalAlpha = a; kolo2(x, 0, 0, r); } },
    banki: { ile: 22, r: [5, 16], vy: -40, vx: 0, kolysz: 14, obrot: 0, kol: ['#ffffff'], alfa: .8, f: (x, r) => { x.lineWidth = 1.6; x.beginPath(); x.arc(0, 0, r, 0, 6.2832); x.stroke(); x.beginPath(); x.arc(0, 0, r * .66, 3.5, 4.5); x.stroke(); } },
    gwiazdy: { ile: 34, r: [3, 9], vy: 5, vx: 3, kolysz: 2, obrot: 0, kol: ['#ffffff', '#ffe9a8'], f: (x, r, t) => { x.globalAlpha *= .3 + .7 * Math.sin(t * 1.7) ** 2; x.fill(new Path2D(gwiazda(0, 0, r))); } },
    samoloty: { ile: 9, r: [11, 19], vy: 16, vx: 60, kolysz: 22, obrot: 0, kol: ['#ffffff'], f: (x, r, t) => { x.rotate(.12 + .18 * Math.sin(t * 1.3)); x.beginPath(); x.moveTo(r, 0); x.lineTo(-r, -r * .62); x.lineTo(-r * .55, 0); x.lineTo(-r, r * .5); x.fill(); } },
    liscie: { ile: 24, r: [8, 15], vy: 46, vx: 22, kolysz: 34, obrot: 1.4, f: (x, r) => { x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(r * .95, -r * .2, 0, r * .8); x.quadraticCurveTo(-r * .95, -r * .2, 0, -r); x.fill(); x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, -r * .5); x.lineTo(0, r * 1.25); x.stroke(); } },
    mgla: { ile: 9, r: [60, 120], vy: 0, vx: 13, kolysz: 10, obrot: 0, kol: ['#ffffff'], alfa: .5, f: (x, r) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; kolo2(x, 0, 0, r); } }
};
// Rozrzut oparty na numerze, a nie na losowaniu: każda klatka rysuje te same drobiny.
const rozrzut = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
function rysujDrobiny(x, t, W, H, m, alfa = 1) {
    const d = DROBINY[TEMATY[m].drobiny], kol = d.kol || TEMATY[m].k.filter((_, i) => i !== 3), zap = 40, SW = W + 2 * zap, SH = H + 2 * zap;
    for (let i = 0; i < d.ile; i++) {
        const r = d.r[0] + (d.r[1] - d.r[0]) * rozrzut(i, 1), szyb = .6 + .8 * rozrzut(i, 2), tt = t + rozrzut(i, 3) * 20;
        const px = ((rozrzut(i, 4) * SW + d.vx * szyb * t + d.kolysz * Math.sin(tt * 1.1)) % SW + SW) % SW - zap, py = ((rozrzut(i, 5) * SH + d.vy * szyb * t) % SH + SH) % SH - zap;
        x.save(); x.globalAlpha = alfa * (d.alfa || .9); x.fillStyle = x.strokeStyle = kol[i % kol.length]; x.translate(px, py); if (d.obrot) x.rotate(tt * d.obrot); d.f(x, r, tt); x.restore();
    }
}

// ===== Wejścia: każdy miesiąc odsłania instrument po swojemu. t to sekundy, o rośnie od 0 do 1 między 2. a 4,3 sekundy =====
const lagodnie = p => p * p * (3 - 2 * p), odcinek = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const dziura = (x, f) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = x.strokeStyle = '#000'; f(); x.restore(); };
const WEJSCIA = {
    szron: (x, o, t, W, H, k) => {
        x.fillStyle = zmieszaj(k[0], '#ffffff', .62); x.fillRect(0, 0, W, H); x.strokeStyle = '#fff'; x.lineCap = 'round';
        for (let i = 0; i < 26; i++) { const dl = (60 + 90 * rozrzut(i, 1)) * lagodnie(odcinek(t, i * .05, 1.1 + i * .05)), kat = rozrzut(i, 2) * 6.28; x.save(); x.translate(rozrzut(i, 3) * W, rozrzut(i, 4) * H); x.rotate(kat); x.lineWidth = 2.4; for (let r = 0; r < 6; r++) { x.rotate(1.0472); x.beginPath(); x.moveTo(0, 0); x.lineTo(dl, 0); for (let g = 1; g < 5; g++) { const q = dl * g / 5, w = dl * .24 * (1 - g / 6); x.moveTo(q, 0); x.lineTo(q + w, w); x.moveTo(q, 0); x.lineTo(q + w, -w); } x.stroke(); } x.restore(); }
        dziura(x, () => { for (let i = 0; i < 15; i++) { const p = .55 * rozrzut(i, 8); kolo2(x, W * ((i % 3) + .5) / 3, H * (Math.floor(i / 3) + .5) / 5, lagodnie(odcinek(o, p, p + .44)) * Math.hypot(W / 3, H / 5) * .95); } });
    },
    serpentyny: (x, o, t, W, H, k) => { const n = 11, sz = W / n; for (let i = 0; i < n; i++) { const s = lagodnie(odcinek(o, (i * 5 % n) * .045, .55 + (i * 5 % n) * .045)), y0 = s * H * 1.25; x.fillStyle = k[[0, 2, 3, 5, 1, 4][i % 6]]; x.beginPath(); for (let j = 0; j <= 24; j++) x.lineTo(i * sz + Math.sin(j * .55 + t * 3 + i) * 7 * odcinek(j, 0, 6), y0 - 30 + j * (H + 60) / 24); for (let j = 24; j >= 0; j--) x.lineTo((i + 1) * sz + 8 + Math.sin(j * .55 + t * 3 + i) * 7 * odcinek(j, 0, 6), y0 - 30 + j * (H + 60) / 24); x.fill(); } },
    kra: (x, o, t, W, H, k) => {
        const K = 5, R = 9, wez = (i, j) => [W * (i + (i && i < K ? (rozrzut(i + j * 9, 1) - .5) * .8 : 0)) / K, H * (j + (j && j < R ? (rozrzut(i + j * 9, 2) - .5) * .8 : 0)) / R];
        for (let i = 0; i < K; i++) for (let j = 0; j < R; j++) {
            const p = [wez(i, j), wez(i + 1, j), wez(i + 1, j + 1), wez(i, j + 1)], cx = (p[0][0] + p[2][0]) / 2, cy = (p[0][1] + p[2][1]) / 2, start = .5 * rozrzut(i + j * 7, 3), s = odcinek(o, start, start + .5), pek = odcinek(t, .3 + rozrzut(i + j * 5, 4) * 1.1, 1.7);
            x.save(); x.translate(cx, cy + s * s * H * 1.2); x.rotate(s * (rozrzut(i + j, 5) - .5) * 3); x.scale(1 - .035 * pek, 1 - .035 * pek); x.fillStyle = zmieszaj(k[5], '#ffffff', .25 + .6 * rozrzut(i + j * 3, 6)); x.beginPath(); p.forEach(q => x.lineTo(q[0] - cx, q[1] - cy)); x.closePath(); x.fill(); if (!pek) { x.strokeStyle = x.fillStyle; x.lineWidth = 2; x.stroke(); } x.restore();
        }
    },
    parasol: (x, o, t, W, H, k) => { const D = Math.hypot(W, H) * .56, s = 1 - lagodnie(o); if (s <= .002) return; x.save(); x.translate(W / 2, H * .45 - o * H * .1); x.rotate(t * .35 + o * 5); x.scale(s, s); for (let i = 0; i < 8; i++) { const a = i * .7854, b = a + .7854; x.fillStyle = i % 2 ? k[1] : k[2]; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * D * 1.15, Math.sin(a) * D * 1.15); x.quadraticCurveTo(Math.cos(a + .39) * D * .98, Math.sin(a + .39) * D * .98, Math.cos(b) * D * 1.15, Math.sin(b) * D * 1.15); x.fill(); } x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 3; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(i * .7854) * D * 1.15, Math.sin(i * .7854) * D * 1.15); x.stroke(); } x.fillStyle = tuszDo(k[2]); kolo2(x, 0, 0, 13); x.restore(); },
    kwiat: (x, o, t, W, H, k) => { const D = Math.hypot(W, H) * .62; for (let w = 1; w >= 0; w--) for (let i = 0; i < 8; i++) { const a = i * .7854 + w * .3927 + t * .05, s = lagodnie(odcinek(o, w ? .22 : 0, w ? 1 : .85)), wys = s * D * 1.5; x.save(); x.translate(W / 2, H * .45); x.rotate(a + s * .8); x.translate(wys, 0); x.scale(1, 1 + .04 * Math.sin(t * 2 + i)); x.fillStyle = w ? k[2] : i % 2 ? k[0] : zmieszaj(k[0], '#ffffff', .28); x.beginPath(); x.moveTo(-14, 0); x.bezierCurveTo(D * .3, -D * .62, D * 1.1, -D * .5, D * 1.15, 0); x.bezierCurveTo(D * 1.1, D * .5, D * .3, D * .62, -14, 0); x.fill(); x.restore(); } const r = 34 * (1 - lagodnie(odcinek(o, .1, .5))); x.fillStyle = k[2]; if (r > 0) kolo2(x, W / 2, H * .45, r); },
    morze: (x, o, t, W, H, k) => { const kol = [zmieszaj(k[0], '#ffffff', .55), k[0], zmieszaj(k[0], k[3], .5), k[3]]; for (let i = 0; i < 4; i++) { const s = lagodnie(odcinek(o, .26 - i * .08, .74 + i * .085)), y = -60 + i * 26 + s * (H + 150); x.fillStyle = kol[i]; x.beginPath(); x.moveTo(0, H + 5); for (let j = 0; j <= 30; j++) x.lineTo(j * W / 30, y + Math.sin(j * .5 + t * (1.8 + i * .3) + i * 2) * 15); x.lineTo(W, H + 5); x.fill(); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 4; x.beginPath(); for (let j = 0; j <= 30; j++) x.lineTo(j * W / 30, y + Math.sin(j * .5 + t * (1.8 + i * .3) + i * 2) * 15); x.stroke(); } },
    perseidy: (x, o, t, W, H, k, noc) => {
        x.fillStyle = noc; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) { x.globalAlpha = .3 + .7 * Math.sin(t * 1.5 + i) ** 2; x.fillStyle = i % 5 ? '#fff' : k[2]; kolo2(x, rozrzut(i, 1) * W, rozrzut(i, 2) * H, .7 + rozrzut(i, 3) * 1.6); } x.globalAlpha = 1;
        for (let i = 0; i < 7; i++) { const s = odcinek(t, .3 + i * .36, 1 + i * .36); if (s <= 0 || s >= 1) continue; const px = W * (1.1 - .15 * i) - s * W * .9, py = H * (.02 + .11 * i) + s * H * .42, g = x.createLinearGradient(px, py, px + 130, py - 90); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.strokeStyle = g; x.lineWidth = 3.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 130, py - 90); x.stroke(); }
        const r = 44; x.fillStyle = k[2]; kolo2(x, W * .5, H * .4, r); dziura(x, () => { const s = lagodnie(o) * Math.hypot(W, H); if (s > 0) kolo2(x, W * .5, H * .4, s); });
    },
    tablica: (x, o, t, W, H, k) => {
        x.fillStyle = k[3]; x.fillRect(0, 0, W, H); x.strokeStyle = x.fillStyle = 'rgba(255,255,255,.88)'; x.lineCap = 'round'; x.lineWidth = 3;
        const p = lagodnie(odcinek(t, .1, 1.7)); for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(W * .08, H * .36 + i * 22); x.lineTo(W * (.08 + .84 * Math.min(1, p * 1.6 - i * .08 > 0 ? p * 1.6 - i * .08 : 0)), H * .36 + i * 22); x.stroke(); }
        for (let i = 0; i < 6; i++) { if (p < .3 + i * .11) continue; const nx = W * (.2 + i * .13), ny = H * .36 + [66, 44, 55, 22, 33, 11][i]; x.save(); x.translate(nx, ny); x.rotate(-.35); x.beginPath(); x.ellipse(0, 0, 13, 9, 0, 0, 7); x.fill(); x.restore(); x.beginPath(); x.moveTo(nx + 11, ny - 3); x.lineTo(nx + 11, ny - 62); x.stroke(); }
        dziura(x, () => { const n = 7, h = H / (n - .5), dl = o * (n * W * 1.35); x.lineWidth = h * 1.35; x.lineCap = 'round'; x.lineJoin = 'round'; x.setLineDash([Math.max(.01, dl), 1e5]); x.beginPath(); for (let i = 0; i < n; i++) { x.lineTo(i % 2 ? W * 1.1 : -W * .1, i * h); x.lineTo(i % 2 ? -W * .1 : W * 1.1, i * h + h * .5); } if (o > 0) x.stroke(); });
        if (o > .985) x.clearRect(0, 0, W, H);
    },
    liscie: (x, o, t, W, H, k) => { const kol = [k[0], k[1], k[2], k[4], k[5], zmieszaj(k[1], '#000000', .25)]; if (o < .02) { x.fillStyle = kol[5]; x.fillRect(0, 0, W, H); } for (let i = 0; i < 230; i++) { const sx = (i % 12 + rozrzut(i, 1)) / 12, sy = (Math.floor(i / 12) + rozrzut(i, 2)) / 19, a = .45 * sx * .8 + .15 * rozrzut(i, 3), s = odcinek(o, a, a + .42), r = 34 + 22 * rozrzut(i, 4); x.save(); x.translate(sx * W + s * s * W * 1.6, sy * H - s * H * .5 * rozrzut(i, 5) + Math.sin(s * 8 + i) * 26 * s); x.rotate(rozrzut(i, 6) * 6.28 + s * 7 + Math.sin(t * 2 + i) * .06); x.fillStyle = kol[i % 6]; x.strokeStyle = 'rgba(0,0,0,.2)'; DROBINY.liscie.f(x, r); x.restore(); } },
    latarnia: (x, o, t, W, H, k, noc) => { const s = lagodnie(odcinek(t, 0, 1.8)), px = W * (.15 + .35 * s + .06 * Math.sin(t * 2)), py = H * (.7 - .3 * s), r = 60 + 30 * s + lagodnie(o) * Math.hypot(W, H); x.fillStyle = noc; x.fillRect(0, 0, W, H); x.save(); x.globalCompositeOperation = 'destination-out'; const g = x.createRadialGradient(px, py, 0, px, py, r * 1.5); g.addColorStop(0, '#000'); g.addColorStop(.6, 'rgba(0,0,0,.96)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); if (o > .97) x.clearRect(0, 0, W, H); },
    prezent: (x, o, t, W, H, k) => {
        const wst = lagodnie(odcinek(t, 1.2, 2.3)), s = lagodnie(odcinek(o, .12, 1)), drz = o > 0 ? 0 : Math.sin(t * 34) * 2.5 * odcinek(t, .3, 1.2);
        for (const z of [-1, 1]) { x.save(); x.beginPath(); x.rect(z < 0 ? -s * W * .62 : W / 2 + s * W * .62, 0, W / 2 + 1, H); x.clip(); x.translate(z * s * W * .62 + drz, 0); x.fillStyle = k[0]; x.fillRect(-5, 0, W + 10, H); x.fillStyle = zmieszaj(k[0], '#ffffff', .5); for (let i = 0; i < 70; i++) x.fill(new Path2D(gwiazda((i % 7 + (Math.floor(i / 7) % 2) * .5 + .25) * W / 7, (Math.floor(i / 7) + .5) * H / 10, 13))); x.restore(); }
        if (wst < 1) { x.fillStyle = k[2]; const g = 54; x.fillRect(W / 2 - g / 2 + drz, -wst * H * 1.1, g, H); x.fillRect(wst * W * 1.1, H * .45 - g / 2, W, g); x.save(); x.translate(W / 2 + drz, H * .45 - wst * H * .8); x.rotate(wst * 2); for (const z of [-1, 1]) { x.save(); x.scale(z, 1); x.fillStyle = zmieszaj(k[2], '#ffffff', .35); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(30, -100, 150, -90, 120, -14); x.bezierCurveTo(105, 30, 40, 22, 0, 0); x.fill(); x.fillStyle = k[2]; x.beginPath(); x.moveTo(0, 0); x.lineTo(74, 104); x.lineTo(48, 100); x.lineTo(34, 122); x.fill(); x.restore(); } x.fillStyle = zmieszaj(k[2], '#000000', .2); kolo2(x, 0, 0, 21); x.restore(); }
    }
};

// ===== Dźwięk podsumowania. Wszystko gra syntezator w przeglądarce, więc nie ma tu żadnych plików ani nagrań =====
const dzwiek = { wl: localStorage.getItem('posm_dzwiek') !== '0', ctx: null, grane: null, licznik: 0 };
// Barwy: siła kolejnych alikwotów, atak i wybrzmienie w sekundach, wibrato (Hz, centy) i filtr.
const BARWY = {
    smyczek: { h: [1, .6, .45, .32, .25, .18, .13, .1, .07, .05], a: .07, r: .16, vib: [5.4, 9], f: 3400, dwa: 5, s: .5 },
    flet: { h: [1, .28, .08, .03], a: .05, r: .1, vib: [5, 9], f: 5000, s: .8, dech: .05 },
    klarnet: { h: [1, .04, .55, .04, .28, .03, .14, .02, .07], a: .04, r: .1, f: 3800, s: .6 },
    oboj: { h: [.6, .8, 1, .7, .4, .35, .2, .12], a: .04, r: .09, vib: [5.2, 7], f: 4200, s: .42 },
    fagot: { h: [.55, 1, .85, .5, .5, .28, .15, .1, .06], a: .03, r: .08, f: 2600, s: .62 },
    saksofon: { h: [1, .8, .65, .55, .35, .3, .2, .15, .1, .07], a: .05, r: .1, vib: [5, 12], f: 2900, s: .5 },
    trabka: { h: [.8, 1, .95, .8, .6, .45, .3, .2, .12, .08], a: .03, r: .08, f: 4600, s: .4, blysk: 1 },
    puzon: { h: [1, .9, .7, .5, .3, .18, .1, .06], a: .045, r: .1, f: 2600, s: .55, blysk: 1 },
    waltornia: { h: [1, .6, .28, .12, .05], a: .06, r: .16, f: 1900, s: .75 },
    organy: { h: [1, .7, .35, .6, .1, .3, .02, .4], a: .015, r: .12, f: 6000, s: .42 },
    akordeon: { h: [1, .55, .6, .35, .4, .22, .2, .15], a: .04, r: .08, f: 4200, dwa: 13, s: .36 },
    spiew: { h: [1, .85, .3, .12, .22, .28, .1, .04], a: .09, r: .16, vib: [5.6, 24], f: 3200, dwa: 4, s: .5 },
    synt: { h: [1, .5, .33, .25, .2, .16, .14, .12, .11, .1], a: .006, r: .2, f: 900, dwa: 8, s: .5, blysk: 3 },
    fortepian: { h: [1, .5, .3, .18, .1, .06, .04, .02], a: .004, zanik: 1.5, f: 3600, dwa: 1.5, s: .75 },
    dzwonki: { h: [1, 0, 0, .3, 0, 0, 0, 0, 0, .12], a: .002, zanik: .9, f: 9000, s: .5 },
    marimba: { h: [1, 0, 0, .32, 0, 0, 0, 0, 0, .06], a: .002, zanik: .35, f: 4000, s: .85 },
    // Barwy podkładu: miękka poduszka, piano elektryczne i okrągły bas.
    poduszka: { h: [1, .34, .16, .07, .03], a: .5, r: 1.4, f: 900, dwa: 9, s: .6 },
    rodos: { h: [1, .16, .05, .12, .02], a: .006, zanik: 2, f: 1700, dwa: 3, s: .8, blysk: .5 },
    podbas: { h: [1, .3, .06], a: .02, zanik: 1.5, f: 420, s: .9 },
    gitara: { struna: [.5, .996] }, harfa: { struna: [.45, .9975] }, klawesyn: { struna: [1, .996] }, bas: { struna: [.3, .997] }, pizz: { struna: [.35, .985] }
};
const GLOS_INSTRUMENTU = { skrzypce: 'smyczek', altowka: 'smyczek', wiolonczela: 'smyczek', kontrabas: 'smyczek', bas: 'bas', gitara: 'gitara', harfa: 'harfa', klawesyn: 'klawesyn', organy: 'organy', akordeon: 'akordeon', fortepian: 'fortepian', flet: 'flet', klarnet: 'klarnet', oboj: 'oboj', fagot: 'fagot', saksofon: 'saksofon', trabka: 'trabka', puzon: 'puzon', waltornia: 'waltornia', perkusja: 'marimba', spiew: 'spiew', lutnictwo: 'smyczek', dyrygentura: 'smyczek', realizator: 'synt', rytmika: 'fortepian', jazz: 'rodos', nuty: 'fortepian' };
// Utwory z domeny publicznej. Zapis: nuta:długość w szesnastkach (bez liczby to jedna szesnastka), R to pauza. g to melodia, d to akompaniament.
const WALC = (b, a) => `${b}:4 ${a}:4 ${a}:4`;
const razy = (n, z) => Array(n).fill(z).join(' ');
const przesun = (z, o) => z.replace(/([A-G])(#?)(\d)/g, (_, n, k, okt) => { const m = 12 * okt + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n] + (k ? 1 : 0) + o; return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][m % 12] + Math.floor(m / 12); });
const wolniej = (z, s) => z.split(' ').map(x => { const [n, d = 1] = x.split(':'); return `${n}:${+(d * s).toFixed(3)}`; }).join(' ');
const TRZMIEL = 'E5 D#5 D5 C#5 C5 F5 E5 D#5 E5 D#5 D5 C#5 C5 C#5 D5 D#5 E5 D#5 D5 C#5 D5 C#5 C5 B4 C5 C#5 D5 D#5 E5 F5 E5 D#5';
const KANKAN = 'D5:8 E5:2 G5:2 F#5:2 E5:2 A5:4 A5:4 A5:2 B5:2 F#5:2 G5:2 E5:4 E5:4 E5:2 G5:2 F#5:2 E5:2';
const WILHELM = 'D4 D4 D4:2 D4 D4 D4:2 D4 D4 G4:2 A4:2 B4:2 D4 D4 D4:2 D4 D4 G4:2 B4 B4 A4:2 F#4:2 D4:2 D4 D4 D4:2 D4 D4 D4:2 D4 D4 G4:2 A4:2 B4:2 G4 B4 D5:5 C5 B4 A4 G4:2 B4:2 G4:2';
const PROMENADA = 'G4:4 F4:4 A#4:4 C5:2 F5:2 D5:4 C5:2 F5:2 D5:4 A#4:4 C5:4 G4:4 F4:4';
const EROICA = 'D#4:8 G4:4 D#4:8 A#3:4 D#4:4 G4:4 A#4:4';
const GRANVALS = 'E5:2 D5:2 F#4:4 G#4:4 C#5:2 B4:2 D4:4 E4:4 B4:2 A4:2 C#4:4 E4:4 A4:12';
const ENTERTAINER = 'D4 D#4 E4 C5:2 E4 C5:2 E4 C5:6 C5 D5 D#5 E5 C5 D5 E5:2 B4 D5:2 ';
const WIESZCZKA = 'R:2 G5 E5 G5:2 F#5:2 D#5:2 E5:2 D5 D5 D5:2 C#5 C#5 C#5:2 C5 C5 C5:2 B4 E5 C5 E5';
const JAKUB = razy(2, 'C4:4 D4:4 E4:4 C4:4') + ' ' + razy(2, 'E4:4 F4:4 G4:8') + ' ' + razy(2, 'G4:2 A4:2 G4:2 F4:2 E4:4 C4:4') + ' ' + razy(2, 'C4:4 G3:4 C4:8');
const MELODIE = {
    wiosna: { t: 'Wiosna', k: 'Antonio Vivaldi', bpm: 100, g: 'E5:2 G#5:2 G#5:2 G#5:2 F#5 E5 B5:6 B5 A5 G#5:2 G#5:2 G#5:2 F#5 E5 B5:6 B5 A5 G#5:2 A5 B5 A5:2 G#5:2 F#5:6', d: 'R:2 E3+B3+G#4:8 E3+B3+G#4:8 E3+B3+G#4:8 E3+B3+G#4:8 E3+B3+G#4:8 B2+F#3+D#4:6' },
    nocna: { t: 'Eine kleine Nachtmusik', k: 'Wolfgang Amadeus Mozart', bpm: 132, g: 'G4:4 R:2 D4:2 G4:4 R:2 D4:2 G4:2 D4:2 G4:2 B4:2 D5:4 R:4 C5:4 R:2 A4:2 C5:4 R:2 A4:2 C5:2 A4:2 F#4:2 A4:2 D4:4', d: 'G3:4 R:2 D3:2 G3:4 R:2 D3:2 G3:2 D3:2 G3:2 B3:2 D4:4 R:4 C4:4 R:2 A3:2 C4:4 R:2 A3:2 C4:2 A3:2 F#3:2 A3:2 D3:4' },
    suita: { t: 'Preludium z I suity', k: 'Johann Sebastian Bach', bpm: 72, g: ['G2 D3 B3 A3 B3 D3 B3 D3', 'G2 E3 C4 B3 C4 E3 C4 E3', 'G2 F#3 C4 B3 C4 F#3 C4 F#3'].map(x => x + ' ' + x).join(' ') + ' G2 G3 B3 A3 B3 G3 B3 G3 G2 G3 B3 A3 B3 G3 B3 F#3 G2+D3+B3+G4:10' },
    mahler: { t: 'I symfonia, część trzecia', k: 'Gustav Mahler', bpm: 88, g: 'D3:4 E3:4 F3:4 D3:4 D3:4 E3:4 F3:4 D3:4 F3:4 G3:4 A3:8 F3:4 G3:4 A3:8 A3:3 A#3 A3:2 G3:2 F3:4 D3:4 A3:3 A#3 A3:2 G3:2 F3:4 D3:4 D3:4 A2:4 D3:8', d: Array(14).fill('D2+D3:4 A2:4').join(' ') },
    kanonBas: { t: 'Kanon D-dur', k: 'Johann Pachelbel', bpm: 84, g: 'D3:2 F#3:2 A2:2 C#3:2 B2:2 D3:2 F#2:2 A2:2 G2:2 B2:2 D3:2 F#2:2 G2:2 B2:2 A2:2 C#3:2 D3:2 F#3:2 A2:2 C#3:2 B2:2 D3:2 F#2:2 A2:2 G2:2 B2:2 D3:2 F#2:2 G2:2 B2:2 A2:2 C#3:2 D3:8', d: 'F#4:4 E4:4 D4:4 C#4:4 B3:4 A3:4 B3:4 C#4:4 D4:4 C#4:4 B3:4 A3:4 G3:4 F#3:4 G3:4 E3:4 F#3+A3+D4:8' },
    greensleeves: { t: 'Greensleeves', k: 'melodia dawna', bpm: 100, g: 'A4:2 C5:4 D5:2 E5:3 F5 E5:2 D5:4 B4:2 G4:3 A4 B4:2 C5:4 A4:2 A4:3 G#4 A4:2 B4:4 G#4:2 E4:4 A4:2 C5:4 D5:2 E5:3 F5 E5:2 D5:4 B4:2 G4:3 A4 B4:2 C5:3 B4 A4:2 G#4:3 F#4 G#4:2 A4:12', d: 'R:2 A2:2 E3:2 A3:2 C4:2 A3:2 E3:2 G2:2 D3:2 G3:2 B3:2 G3:2 D3:2 A2:2 E3:2 A3:2 C4:2 A3:2 E3:2 E3:2 G#3:2 B3:2 E3:2 G#3:2 B3:2 A2:2 E3:2 A3:2 C4:2 A3:2 E3:2 G2:2 D3:2 G3:2 B3:2 G3:2 D3:2 A2:2 E3:2 A3:2 E3:2 G#3:2 B3:2 A2+E3+A3+C4:12' },
    weltawa: { t: 'Wełtawa', k: 'Bedřich Smetana', bpm: 104, g: 'B4:2 E5:4 F#5:2 G5:4 A5:2 B5:6 B5:4 B5:2 C6:6 C6:4 C6:2 B5:12 A5:6 A5:4 A5:2 G5:6 G5:4 G5:2 F#5:6 F#5:4 F#5:2 E5:12', d: 'R:2 ' + ['E3 B3 E4 G4 E4 B3', 'E3 B3 E4 G4 E4 B3', 'C3 G3 C4 E4 C4 G3', 'E3 B3 E4 G4 E4 B3', 'A2 E3 A3 C4 A3 E3', 'E3 B3 E4 G4 E4 B3', 'B2 F#3 B3 D#4 B3 F#3', 'E3 B3 E4 G4 E4 B3'].map(x => x.split(' ').map(n => n + ':2').join(' ')).join(' ') },
    menuet: { t: 'Menuet G-dur', k: 'Christian Petzold', bpm: 120, g: 'D5:4 G4:2 A4:2 B4:2 C5:2 D5:4 G4:4 G4:4 E5:4 C5:2 D5:2 E5:2 F#5:2 G5:4 G4:4 G4:4 C5:4 D5:2 C5:2 B4:2 A4:2 B4:4 C5:2 B4:2 A4:2 G4:2 A4:4 B4:2 A4:2 G4:2 F#4:2 G4:12', d: 'G3+B3+D4:8 A3:4 B3:12 C4:12 B3:12 A3:12 G3:12 C3:4 D3:8 G3:12' },
    toccata: { t: 'Toccata i fuga d-moll', k: 'Johann Sebastian Bach', bpm: 60, g: 'A5 G5 A5:9 R:2 G5 F5 E5 D5 C#5:3 D5:7 R:3 A4 G4 A4:7 R:2 E4:2 F4:2 C#4:2 D4:7 R:2 D4+F#4+A4+D5:12', d: 'A4 G4 A4:9 R:2 G4 F4 E4 D4 C#4:3 D4:7 R:3 A3 G3 A3:7 R:2 E3:2 F3:2 C#3:2 D3:7 R:2 D2+D3+A3:12' },
    dunaj: { t: 'Nad pięknym modrym Dunajem', k: 'Johann Strauss (syn)', bpm: 172, g: 'D4:4 D4:4 F#4:4 A4:4 A4:8 A5:4 A5:8 F#5:4 F#5:8 D4:4 D4:4 F#4:4 A4:4 A4:8 A5:4 A5:8 G5:4 G5:8 C#4:4 C#4:4 E4:4 B4:4 B4:8 B5:4 B5:8 G5:4 G5:8 C#4:4 C#4:4 E4:4 B4:4 B4:8 B5:4 B5:8 F#5:4 F#5:8', d: 'R:4 ' + [...Array(6).fill(WALC('D3', 'F#3+A3')), ...Array(8).fill(WALC('A2', 'G3+C#4')), WALC('D3', 'F#3+A3'), 'D3+F#3+A3:8'].join(' ') },
    elizy: { t: 'Dla Elizy', k: 'Ludwig van Beethoven', bpm: 72, g: 'E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 R C4 E4 A4 B4:2 R E4 G#4 B4 C5:2 R E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 R C4 E4 A4 B4:2 R E4 C5 B4 A4:6', d: 'R:8 A2 E3 A3 R:3 E2 E3 G#3 R:3 A2 E3 A3 R:9 A2 E3 A3 R:3 E2 E3 G#3 R:3 A2 E3 A3:4' },
    poranek: { t: 'Poranek', k: 'Edvard Grieg', bpm: 92, g: 'B5:2 G#5:2 F#5:2 E5:2 F#5:2 G#5:2 B5:2 G#5:2 F#5:2 E5:2 F#5 G#5 F#5 G#5 B5:2 G#5:2 B5:2 C#6:2 G#5:2 C#6:2 B5:2 G#5:2 F#5:2 E5:8', d: 'E3+B3+G#4:24 C#3+G#3+E4:12 E3+B3+G#4:14' },
    kolysanka: { t: 'Kołysanka', k: 'Johannes Brahms', bpm: 80, g: 'E4:2 E4:2 G4:6 E4:2 E4:4 G4:8 E4:2 G4:2 C5:4 B4:6 A4:2 A4:4 G4:4 D4:2 E4:2 F4:4 D4:4 D4:2 E4:2 F4:8 D4:2 F4:2 B4:2 A4:2 G4:4 B4:4 C5:12', d: 'R:4 C3+G3+E4:12 C3+G3+E4:12 C3+G3+E4:12 C3+G3+E4:12 G2+D3+B3:12 G2+D3+B3:12 G2+F3+B3:12 C3+G3+E4:12' },
    jezioro: { t: 'Jezioro łabędzie', k: 'Piotr Czajkowski', bpm: 86, g: 'F#5:8 B4:2 C#5:2 D5:2 E5:2 F#5:6 D5:2 F#5:6 D5:2 F#5:6 B4:2 D5:2 B4:2 G4:2 D5:2 B4:14', d: 'B2+F#3+D4:16 B2+F#3+D4:16 B2+F#3+D4:8 G2+D3+B3:8 B2+F#3+D4:14' },
    grota: { t: 'W grocie Króla Gór', k: 'Edvard Grieg', bpm: 132, krotko: .55, g: 'B2:2 C#3:2 D3:2 E3:2 F#3:2 D3:2 F#3:4 F3:2 C#3:2 F3:4 E3:2 C3:2 E3:4 B2:2 C#3:2 D3:2 E3:2 F#3:2 D3:2 F#3:2 B3:2 A3:2 F#3:2 D3:2 F#3:2 A3:8 B3:2 C#4:2 D4:2 E4:2 F#4:2 D4:2 F#4:4 F4:2 C#4:2 F4:4 E4:2 C4:2 E4:4 B3:2 C#4:2 D4:2 E4:2 F#4:2 D4:2 F#4:2 B4:2 A4:2 F#4:2 D4:2 F#4:2 B4:8', d: Array(16).fill('B2:2 R:2 F#3:2 R:2').join(' '), db: 'pizz' },
    bolero: { t: 'Bolero', k: 'Maurice Ravel', bpm: 76, g: 'C5:5 B4 C5 D5 C5 B4 A4 C5 C5 A4 C5:5 B4 C5 A4 G4 E4 F4 G4:11', d: 'C3+G3:2 R:2 G3:2 R:2 G3:2 R:2 C3+G3:2 R:2 G3:2 R:2 G3:2 R:2 C3+G3:2 R:2 G3:2 R:2 C3+G3:4', db: 'pizz', bebny: 'bolero' },
    saints: { t: 'When the Saints Go Marching In', k: 'melodia tradycyjna', bpm: 184, g: 'C4:4 E4:4 F4:4 G4:16 R:4 C4:4 E4:4 F4:4 G4:16 R:4 C4:4 E4:4 F4:4 G4:8 E4:8 C4:8 E4:8 D4:16 R:4 E4:4 E4:4 D4:4 C4:12 C4:4 E4:8 G4:8 G4:4 F4:12 R:8 E4:4 F4:4 G4:8 E4:8 C4:8 D4:8 C4:16', d: 'R:12 ' + [...'CCCCCCGGCCFFCGC'].map(a => ({ C: 'C3:4 E3+G3:4 G2:4 E3+G3:4', G: 'G2:4 F3+B3:4 D3:4 F3+B3:4', F: 'F2:4 F3+A3:4 C3:4 F3+A3:4' })[a]).join(' '), db: 'fortepian', bebny: 'swing' },
    walkirie: { t: 'Cwał Walkirii', k: 'Richard Wagner', bpm: 132, g: 'F#3:2 B3:3 F#3 B3:2 D4:6 B3:6 D4:3 B3 D4:2 F#4:6 D4:6 F#4:3 D4 F#4:2 A4:6 A3:6 D4:3 A3 D4:2 F#4:16', d: 'R:2 B2+F#3:18 B2+F#3+B3:18 D3+F#3+A3:18 D3+A3+D4:22', db: 'smyczek' },
    largo: { t: 'Largo z IX symfonii', k: 'Antonín Dvořák', bpm: 60, g: 'E4:3 G4 G4:4 E4:3 D4 C4:4 D4:3 E4 G4:3 E4 D4:8 E4:3 G4 G4:4 E4:3 D4 C4:4 D4:3 E4 D4:3 C4 C4:8', d: 'C3+G3:16 G2+D3+B3:16 C3+G3:16 G2+D3+B3:8 C3+G3+E4:8', db: 'smyczek' },
    rytmBolera: { t: 'rytm z „Bolera”', k: 'Maurice Ravel', bpm: 80, g: 'C5:5 B4 C5 D5 C5 B4 A4 C5 C5 A4 C5:5 B4 C5 A4 G4 E4 F4 G4:11', bebny: 'bolero' },
    oda: { t: 'Oda do radości', k: 'Ludwig van Beethoven', bpm: 138, g: 'F#4:4 F#4:4 G4:4 A4:4 A4:4 G4:4 F#4:4 E4:4 D4:4 D4:4 E4:4 F#4:4 F#4:6 E4:2 E4:8 F#4:4 F#4:4 G4:4 A4:4 A4:4 G4:4 F#4:4 E4:4 D4:4 D4:4 E4:4 F#4:4 E4:6 D4:2 D4:10', d: 'D3+A3+D4:16 A2+E3+C#4:16 D3+A3+D4:16 A2+E3+C#4:16 D3+A3+D4:16 A2+E3+C#4:16 D3+A3+D4:16 A2+G3+C#4:6 D3+A3+D4:12' },
    kaprys: { t: 'Kaprys nr 24', k: 'Niccolò Paganini', bpm: 100, g: 'A4:3 A4 A4 C5 B4 A4 E5:3 E4 E4 G#4 F#4 E4 A4:3 A4 A4 C5 B4 A4 E5:3 E4 E4 G#4 F#4 E4 A4:8', d: 'A2+E3+C4:8 E3+G#3+B3:8 A2+E3+C4:8 E3+G#3+B3:8 A2+E3+C4:8' },
    piata: { t: 'V symfonia', k: 'Ludwig van Beethoven', bpm: 196, g: 'R:2 G4:2 G4:2 G4:2 D#4:14 R:2 F4:2 F4:2 F4:2 D4:18 R:2 G4:2 G4:2 G4:2 D#4:2 G#4:2 G#4:2 G#4:2 G4:2 D#5:2 D#5:2 D#5:2 C5:14', d: 'R:2 G3:2 G3:2 G3:2 D#3:14 R:2 F3:2 F3:2 F3:2 D3:18 R:8 C3+G3:8 C3+G3:8 C3+G3+D#4:14' },
    preludium: { t: 'Preludium C-dur', k: 'Johann Sebastian Bach', bpm: 76, g: ['C4 E4 G4 C5 E5 G4 C5 E5', 'C4 D4 A4 D5 F5 A4 D5 F5', 'B3 D4 G4 D5 F5 G4 D5 F5', 'C4 E4 G4 C5 E5 G4 C5 E5'].map(x => x + ' ' + x).join(' ') + ' C4+E4+G4+C5:8' },
    kanon: { t: 'Kanon D-dur', k: 'Johann Pachelbel', bpm: 84, g: 'F#5:4 E5:4 D5:4 C#5:4 B4:4 A4:4 B4:4 C#5:4 D5:4 C#5:4 B4:4 A4:4 G4:4 F#4:4 G4:4 E4:4 D4+F#4+A4:10', d: ['D3 F#3 A3 F#3', 'A2 C#3 E3 A3'].join(' ').split(' ').map(n => n + ':2').join(' ') + ' B2:2 D3:2 F#3:2 D3:2 F#2:2 A2:2 C#3:2 F#3:2 G2:2 B2:2 D3:2 G3:2 D3:2 F#3:2 A3:2 F#3:2 G2:2 B2:2 D3:2 G3:2 A2:2 C#3:2 E3:2 A3:2 D3+A3:10' },
    turecki: { t: 'Marsz turecki', k: 'Wolfgang Amadeus Mozart', bpm: 122, g: razy(2, 'B4 A4 G#4 A4 C5:2 R:2 D5 C5 B4 C5 E5:2 R:2 F5 E5 D#5 E5 B5 A5 G#5 A5 B5 A5 G#5 A5 C6:4 A5:2 C6:2 B5:2 A5:2 G5:2 A5:2 B5:2 A5:2 G5:2 A5:2 B5:2 A5:2 G5:2 F#5:2 E5:4'), d: razy(2, 'R:4 ' + razy(2, 'A3:2 C4+E4:2 C4+E4:2 C4+E4:2') + ' A3:2 C4+E4:2 A3:2 C4+E4:2 A3:2 C4+E4:2 C4+E4:2 C4+E4:2 ' + razy(2, 'E3:2 B3+E4:2 B3+E4:2 B3+E4:2') + ' E3:2 B3+E4:2 B2:2 B3+D#4:2 E3:4') },
    ksiezyc: { t: 'Sonata księżycowa', k: 'Ludwig van Beethoven', bpm: 56, g: razy(8, 'G#3 C#4 E4') + ' ' + razy(2, 'A3 C#4 E4') + ' ' + razy(2, 'A3 D4 F#4') + ' G#3 C4 F#4 G#3 C#4 E4 G#3 C#4 D#4 F#3 C4 D#4 E3 G#3 C#4 G#3 C#4 E4 G#3 C#4 E4 G#3+C#4+G#4:5', d: 'C#2+C#3:12 B1+B2:12 A1+A2:6 F#1+F#2:6 G#1+G#2:12 C#2+C#3:14' },
    nokturn: { t: 'Nokturn Es-dur', k: 'Fryderyk Chopin', bpm: 43, g: 'A#4 G5:4 F5 G5 F5:3 D#5:2 A#4 G5:2 C5 C6:2 G5 A#5:3 G#5:2 G5 F5:3 G5:2 D5 D#5:3 C5:3 A#4 D6 C6 A#5:.5 G#5:.5 G5:.5 G#5:.5 C5:.5 D5:.5 D#5:6', d: 'R ' + ['D#2 G3+A#3+D#4', 'D#2 G3+A#3+D#4', 'D2 F3+G#3+A#3', 'D#2 G3+A#3+D#4', 'C2 G3+A#3+E4', 'C2 G3+A#3+E4', 'F2 G#3+C4+F4', 'F2 G#3+C4+F4', 'A#1 G#3+D4+F4', 'B1 G3+D4+F4', 'C2 G3+C4+D#4', 'F2 A3+C4+D#4', 'A#1 G#3+A#3+D4', 'A#1 G#3+A#3+D4', 'D#2 G3+A#3+D#4'].map(x => x + ' ' + x.split(' ')[1]).join(' ') + ' D#2+G3+A#3+D#4:3' },
    humoreska: { t: 'Humoreska', k: 'Antonín Dvořák', bpm: 78, g: 'G4:3 A4 G4:3 A4 B4:3 D5 E5:3 D5 G5:3 F#5 A5:3 G5 F#5:3 A5 G5:3 E5 D5:3 D5 E5:3 D5 G5:3 E5 D5:3 B4 A4:12 G4+B4+D5:8', d: 'G2:4 D3+B3:4 G2:4 D3+B3:4 C3:4 G3+E4:4 C3:4 G3+E4:4 G2:4 D3+B3:4 G2:4 D3+B3:4 D3:4 F#3+C4:4 D3:4 G2+D3+B3:8' },
    trzmiel: { t: 'Lot trzmiela', k: 'Nikołaj Rimski-Korsakow', bpm: 148, g: ['E6 D#6 D6 C#6 D6 C#6 C6 B5 C6 B5 A#5 A5 G#5 G5 F#5 F5 E5 D#5 D5 C#5 D5 C#5 C5 B4 C5 B4 A#4 A4 G#4 A4 A#4 B4', TRZMIEL, przesun(TRZMIEL, 5), TRZMIEL, 'E5 F5 F#5 G5 G#5 A5 A#5 B5 C6 B5 A#5 B5 A5:6'].join(' '), d: 'E3+G#3+B3:2 R:30 ' + razy(8, 'E3:2 G#3+B3:2') + ' ' + razy(8, 'A3:2 C4+E4:2') + ' ' + razy(8, 'E3:2 G#3+B3:2') + ' E3:4 E3+G#3+B3:4 E3:4 A2+E3+C4:6', db: 'pizz' },
    badinerie: { t: 'Badinerie', k: 'Johann Sebastian Bach', bpm: 108, g: 'B5:2 D6 B5 F#5:2 B5 F#5 D5:2 F#5 D5 B4:4 F#4 B4 D5 B4 C#5 B4 C#5 B4 A#4 C#5 E5 C#5 D5:2 B4:2 B5:2 D6 B5 F#5:2 B5 F#5 D5:2 F#5 D5 B4:4 F#4 B4 D5 B4 C#5 B4 C#5 B4 A#4 C#5 E5 C#5 B4:10', d: razy(2, razy(5, 'B2:2 F#3+B3+D4:2') + ' F#2:2 E3+A#3+C#4:2 F#2:2 E3+A#3+C#4:2 B2:2 F#3+B3+D4:2') + ' B2+F#3+D4:6' },
    choral: { t: 'Jesus bleibet meine Freude', k: 'Johann Sebastian Bach', bpm: 66, g: 'R G4 A4 B4 D5 C5 C5 E5 D5 D5 G5 F#5 G5 D5 B4 G4 A4 B4 C5 D5 E5 D5 C5 B4 A4 B4 G4 F#4 G4 A4 D4 F#4 A4 C5 B4 A4 B4 G4 A4 B4 D5 C5 C5 E5 D5 D5 G5 F#5 G5 D5 B4 G4 A4 B4 E4 D5 C5 B4 A4 G4 D4 G4 F#4 G4:6', d: 'G2+B3 G3+B3 C3+G3 B2+G3 G2+B3 E3+B3 A2+E3 B2+G3 C3+E3 D3+A3 D3+F#3 D2+C4 G2+B3 G3+B3 C3+G3 B2+G3 G2+B3 E3+B3 C3+G3 D3+B3 D2+C4 G2+D3+B3'.split(' ').map((x, i) => x + (i < 21 ? ':3' : ':6')).join(' ') },
    wesele: { t: 'Marsz weselny', k: 'Richard Wagner', bpm: 84, g: 'G4:4 C5:3 C5 C5:8 G4:4 D5:3 B4 C5:8 G4:4 C5:3 E5 G5:4 E5:3 C5 A4:4 D5:3 E5 C5:12', d: 'C3+G3+E4:16 C3+G3+E4:4 G2+G3+F4:4 C3+G3+E4:8 C3+G3+E4:16 F2+F3+C4:4 G2+F3+B3:4 C2+G3+E4:12' },
    torreador: { t: 'Pieśń Torreadora', k: 'Georges Bizet', bpm: 118, g: 'C5:4 D5:3 C5 A4:4 A4:4 A4:3 G4 A4:3 A#4 A4:8 A#4:4 G4:3 C5 A4:8 F4:4 D4:3 G4 C4:8 C5:4 D5:3 C5 A4:4 A4:4 A4:3 G4 A4:3 A#4 A4:8 A#4:4 G4:3 C5 F4:12', d: razy(4, 'F2:4 A3+C4:4') + ' C3:4 G3+A#3:4 F2:4 A3+C4:4 G2:4 G3+B3:4 C3:4 G3+A#3:4 ' + razy(4, 'F2:4 A3+C4:4') + ' C3:4 G3+A#3:4 F2+A3+C4:12' },
    kankan: { t: 'Kankan', k: 'Jacques Offenbach', bpm: 150, g: KANKAN + ' D5:2 D6:2 C#6:2 B5:2 A5:2 G5:2 F#5:2 E5:2 ' + KANKAN + ' D5:4 A5:4 D5:8', d: [...'DADDAADADADDAAD'].map(a => ({ D: 'D3:4 F#3+A3:4', A: 'A2:4 G3+C#4:4' })[a]).join(' ') + ' D3+F#3+A3:8' },
    kalinka: { t: 'Kalinka', k: 'Iwan Łarionow', bpm: 84, g: [1, .85, .72, .6, .5].map(s => wolniej('E5:4 D5:2 B4 C5 D5:2 B4 C5 D5:2 C5 B4 A4:4', s)).join(' ') + ' A4+C5+E5:5', d: [1, .85, .72, .6, .5].map(s => wolniej('E3:2 G#3+B3:2 E3:2 G#3+B3:2 E3:2 G#3+B3:2 E3:2 G#3+B3:2 A2:2 A3+C4:2', s)).join(' ') + ' A2+A3+C4:5' },
    wilhelm: { t: 'Uwertura „Wilhelm Tell”', k: 'Gioacchino Rossini', bpm: 146, g: razy(2, WILHELM) + ' R:2 G4+B4+D5:4', d: 'R:2 ' + [...'GGGDGGHGGGGDGGHG'].map(a => ({ G: razy(2, 'G3:2 B3+D4:2'), D: razy(2, 'D3:2 A3+C4:2'), H: 'G3:2 B3+D4:2 D3:2 A3+C4:2' })[a]).join(' ') + ' G3+B3+D4:4', bebny: 'galop' },
    promenada: { t: 'Promenada', k: 'Modest Musorgski', bpm: 104, g: razy(2, PROMENADA) + ' A#4:8', d: 'R:44 G3+A#3+D4:4 F3+A3+C4:4 A#2+F3+D4:4 F3+A3+C4:4 A#2+F3+D4:4 F3+A3+C4:4 A#2+F3+D4:4 G2+D3+A#3:4 F3+A3+C4:4 C3+G3+D#4:4 F2+F3+A3+C4:4 A#2+F3+D4:8', db: 'puzon' },
    zaratustra: { t: 'Tako rzecze Zaratustra', k: 'Richard Strauss', bpm: 82, g: 'C4:8 G4:8 C5:9 E5 D#5:14 C4:8 G4:8 C5:9 D#5 E5:16', d: 'C2+C3:25 C3+G3+E4 C3+G3+D#4:14 C2+C3:25 C3+G3+D#4 C3+G3+E4:16', db: 'organy', bum: [30, 31.5, 33, 34.5, 36, 37.5, 70, 71.5, 73, 74.5, 76, 77.5] },
    labedz: { t: 'Łabędź', k: 'Camille Saint-Saëns', bpm: 88, g: razy(2, 'G4:4 F#4:4 B3:4 E4:4 D4:4 G3:4 A3:6 B3:2 C4:16').replace(/B3:2 C4:16$/, 'F#3:2 G3:12'), d: razy(2, 'G2:2 D3:2 B3:2 D4:2 B3:2 D3:2') + ' ' + razy(2, 'A2:2 E3:2 C4:2 E4:2 C4:2 E3:2') + ' ' + razy(2, 'G2:2 D3:2 B3:2 D4:2 B3:2 D3:2') + ' D3:2 A3:2 C4:2 F#4:2 G2:2 D3:2 B3:2 D4:6', db: 'harfa' },
    marzenie: { t: 'Marzenie', k: 'Robert Schumann', bpm: 70, g: 'C4:4 F4:8 E4:2 F4:2 A4:2 C5:2 F5:8 E5:2 D5:2 C5:2 F5:2 G4:2 A4:2 A#4:2 D5:2 F4:2 G4:2 A4:2 C5:2 G4:10 E4:2 F4:10', d: 'R:4 F2+C3+A3:16 A2+F3+C4:16 G2+D3+A#3:8 C3+F3+A3:8 C3+E3+A#3:12 F2+C3+A3:10' },
    jowisz: { t: 'Jowisz', k: 'Gustav Holst', bpm: 96, g: 'E4:2 G4:2 A4:6 C5:2 B4:3 G4 C5:2 D5:2 C5:4 B4:4 A4:2 B4:2 A4:4 G4:4 E4:8 E4:2 G4:2 A4:6 C5:2 B4:3 G4 C5:2 D5:2 E5:4 E5:4 E5:2 D5:2 C5:4 D5:4 C5:10', d: 'R:4 A2+E3+C4:8 E3+G3+B3:4 C3+G3+E4:8 G2+D3+B3:4 F3+A3+C4:8 C3+G3+E4:4 A2+E3+C4:12 A2+E3+C4:8 E3+G3+B3:4 C3+G3+E4:12 F2+C3+A3:8 G2+D3+B3:4 C3+G3+E4:10', db: 'smyczek' },
    eroica: { t: 'III symfonia „Eroica”', k: 'Ludwig van Beethoven', bpm: 148, g: 'D#4+G4+A#4+D#5:3 R:9 D#4+G4+A#4+D#5:3 R:9 ' + EROICA + ' D#4:8 D4:4 C#4:16 D4:4 D#4:4 ' + EROICA + ' D#4:16', d: 'D#3+A#3:3 R:9 D#3+A#3:3 R:9 ' + razy(54, 'G3+A#3:2') + ' D#3+G3+A#3:16', db: 'smyczek' },
    niespodzianka: { t: 'Symfonia „Niespodzianka”', k: 'Joseph Haydn', bpm: 88, krotko: .6, g: 'C4:2 C4:2 E4:2 E4:2 G4:2 G4:2 E4:4 F4:2 F4:2 D4:2 D4:2 B3:2 B3:2 G3:4 C4:2 C4:2 E4:2 E4:2 G4:2 G4:2 E4:4 C5:2 C5:2 F#4:2 F#4:2 G4:4 G3+B3+D4+G4:6', d: 'C3:4 C3:4 C3:4 C3:4 F3:4 F3:4 G2:4 G2:4 C3:4 C3:4 C3:4 C3:4 A2:4 D3:4 G2:4 G2+D3+G3+B3+D4+G4:6', bum: [60] },
    granvals: { t: 'Gran Vals', k: 'Francisco Tárrega', bpm: 172, g: [GRANVALS, przesun(GRANVALS, 12), GRANVALS].join(' '), d: razy(3, 'B2:4 F#3+D4:4 F#3+D4:4 E3:4 G#3+D4:4 G#3+D4:4 A2:4 E3+C#4:4 E3+C#4:4 A2:4 E3+C#4:4 A2:4') },
    scarborough: { t: 'Scarborough Fair', k: 'melodia dawna', bpm: 134, g: 'D4:8 D4:4 A4:8 A4:4 E4:6 F4:2 E4:4 D4:12 R:4 A4:4 C5:4 D5:8 C5:4 A4:4 B4:4 G4:4 A4:12 D4:8 A4:4 G4:8 F4:4 E4:4 D4:4 C4:4 D4:12', d: 'D3 A3 D4,D3 A3 F4,C3 G3 E4,D3 A3 D4,F3 A3 C4,D3 A3 D4,G3 B3 D4,A2 E3 A3,D3 A3 D4,C3 G3 E4,C3 G3 C4,D3 A3 D4'.split(/[, ]/).map(n => n + ':4').join(' ') },
    amazing: { t: 'Amazing Grace', k: 'melodia tradycyjna', bpm: 88, g: 'G4:4 C5:8 E5:2 C5:2 E5:8 D5:4 C5:8 A4:4 G4:8 G4:4 C5:8 E5:2 C5:2 E5:8 D5:4 C5:12', d: 'R:4 C3+G3+E4:12 C3+G3+E4:12 F2+C3+A3:12 C3+G3+E4:12 C3+G3+E4:12 G2+D3+B3:12 C3+G3+E4:12' },
    entertainer: { t: 'The Entertainer', k: 'Scott Joplin', bpm: 98, g: ENTERTAINER + 'C5:6 D4 D#4 E4 C5:2 E4 C5:2 E4 C5:7 A4 G4 F#4 A4 C5 E5:2 D5 C5 A4 D5:6 ' + ENTERTAINER + 'C5:8', d: 'R:2 ' + ['CCGC', 'CDDG', 'CCGC'].join('').split('').map(a => ({ C: 'C3:2 E3+G3:2 G2:2 E3+G3:2', G: 'G2:2 F3+B3:2 D3:2 F3+B3:2', D: 'D3:2 F#3+C4:2 A2:2 F#3+C4:2' })[a]).join(' '), db: 'fortepian' },
    czterdziesta: { t: 'Symfonia g-moll', k: 'Wolfgang Amadeus Mozart', bpm: 180, g: razy(3, 'D#5:2 D5:2 D5:4') + ' A#5:4 R:4 A#5:2 A5:2 G5:4 G5:2 F5:2 D#5:4 D#5:2 D5:2 C5:4 C5:4 R:4 ' + razy(3, 'D5:2 C5:2 C5:4') + ' A5:4 R:4 A5:2 G5:2 F#5:4 F#5:2 D#5:2 D5:4 D5:2 C5:2 A#4:4 A#4:10', d: razy(18, 'G3+A#3+D4:2') + ' ' + razy(14, 'G3+C4+D#4:2') + ' ' + razy(22, 'F#3+C4+D4:2') + ' G3+A#3+D4:2 G3+A#3+D4:2 G3+A#3+D4:2 G3+A#3+D4:2 G2+D3+A#3:12', db: 'smyczek' },
    gymnopedia: { t: 'Gymnopedia nr 1', k: 'Erik Satie', bpm: 106, g: 'R:28 F#5:4 A5:4 G5:4 F#5:4 C#5:4 B4:4 C#5:4 D5:4 A4:12 F#4:24', d: razy(4, 'G2:4 B3+D4+F#4:8 D2:4 A3+C#4+F#4:8') },
    wieszczka: { t: 'Taniec Cukrowej Wieszczki', k: 'Piotr Czajkowski', bpm: 96, g: WIESZCZKA + ' B4:4 R:2 G4 E4 G4:2 F#4:2 C5:2 B4:2 G5 G5 G5:2 F#5 F#5 F#5:2 E5 E5 E5:2 D#5 F#5 E5 F#5 D#5:4 ' + WIESZCZKA + ' E5+G5:6', d: razy(4, 'E3:2 G3+B3:2 E3:2 G3+B3:2') + ' E3:2 G3+B3:2 E3:2 G3+B3:2 E3:2 G3+B3:2 E3:2 G3+B3:2 F#3:2 A#3+E4:2 F#3:2 A#3+E4:2 B2:2 F#3+D#4:2 B2:2 F#3+D#4:2 ' + razy(3, 'E3:2 G3+B3:2 E3:2 G3+B3:2') + ' E3:2 G3+B3:2 E3+G3+B3:6', db: 'pizz' },
    kotek: { t: 'Wlazł kotek na płotek', k: 'melodia dawna', bpm: 112, g: 'G4:4 E4:4 E4:4 F4:4 D4:4 D4:4 C4:2 E4:2 G4:8 G4:4 E4:4 E4:4 F4:4 D4:4 D4:4 C4:2 E4:2 C4:10', d: [WALC('C3', 'E3+G3'), WALC('G2', 'F3+B3'), WALC('C3', 'E3+G3'), WALC('C3', 'E3+G3'), WALC('G2', 'F3+B3'), 'C3+E3+G3:14'].join(' ') },
    jakub: { t: 'Panie Janie', k: 'melodia dawna', bpm: 144, g: JAKUB, d: 'R:32 ' + przesun(JAKUB, -12) },
    wariacje: { t: 'Wariacje „Ah, vous dirai-je, maman”', k: 'Wolfgang Amadeus Mozart', bpm: 118, g: 'C5:4 C5:4 G5:4 G5:4 A5:4 A5:4 G5:8 F5:4 F5:4 E5:4 E5:4 D5:4 D5:4 C5:8 D5 C5 B4 C5 B4 C5 B4 C5 A5 G5 F#5 G5 F#5 G5 F#5 G5 G#5 A5 C6 B5 D6 C6 B5 A5 A5 G5 E6 D6 C6 B5 A5 G5 G5 F5 D6 C6 B5 A5 G5 F5 F5 E5 C6 B5 A5 G5 F5 E5 E5 D5 A5 G5 F5 E5 D5 B4 C5:8', d: razy(2, 'C3:4 C4:4 E4:4 C4:4 F4:4 C4:4 E4:4 C4:4 D4:4 B3:4 C4:4 A3:4 F3:4 G3:4 C3:8') },
    swinglow: { t: 'Swing Low, Sweet Chariot', k: 'melodia tradycyjna', bpm: 112, g: 'A4:6 F4:10 A4:2 F4:4 F4:2 D4:2 C4:6 F4:2 F4:2 F4:3 F4 A4:2 C5:6 C5:12 R:4 A4:6 F4:10 A4:2 F4:4 F4:2 D4:2 C4:6 F4:2 F4:2 F4:3 F4 A4:4 G4:4 F4:12', d: ['F2 A3+C4 C3 A3+C4', 'A#2 A#3+D4 F2 A3+C4', 'F2 A3+C4 C3 A3+C4', 'C3 G3+A#3 G2 G3+A#3', 'F2 A3+C4 C3 A3+C4', 'A#2 A#3+D4 F2 A3+C4', 'C3 A3+C4 C3 G3+A#3'].join(' ').split(' ').map(n => n + ':4').join(' ') + ' F2+A3+C4:12', db: 'fortepian', bebny: 'swing' }
};
// Każdy instrument ma trzy utwory, w danym miesiącu dla wszystkich ten sam numer. Liczba po nazwie przesuwa melodię o tyle półtonów.
const UTWORY = {
    skrzypce: ['wiosna', 'humoreska', 'trzmiel'], altowka: ['nocna', 'czterdziesta', 'largo'], wiolonczela: ['suita', 'labedz', ['marzenie', -12]], kontrabas: ['mahler', ['grota', -12], ['eroica', -12]],
    bas: ['kanonBas', ['grota', -12], ['niespodzianka', -12]], gitara: ['greensleeves', 'granvals', 'scarborough'], harfa: ['weltawa', 'choral', ['scarborough', 12]], klawesyn: ['menuet', 'turecki', 'preludium'],
    organy: ['toccata', 'choral', 'wesele'], akordeon: ['dunaj', 'kankan', 'kalinka'], fortepian: ['elizy', 'nokturn', 'ksiezyc'], flet: ['poranek', 'badinerie', ['scarborough', 12]], klarnet: ['kolysanka', ['trzmiel', -12], 'entertainer'],
    oboj: ['jezioro', 'gymnopedia', 'greensleeves'], fagot: ['grota', ['niespodzianka', -12], ['kankan', -24]], saksofon: ['bolero', 'amazing', 'entertainer'], trabka: [['wilhelm', 5], 'promenada', 'zaratustra'], puzon: ['walkirie', ['torreador', -12], ['jowisz', -12]],
    waltornia: ['largo', 'eroica', 'jowisz'], perkusja: ['rytmBolera', 'wieszczka', ['wilhelm', 12]], spiew: ['oda', 'torreador', 'amazing'], lutnictwo: ['kaprys', 'greensleeves', 'wiosna'], dyrygentura: ['piata', 'czterdziesta', 'niespodzianka'],
    realizator: ['preludium', 'gymnopedia', 'wieszczka'], rytmika: ['jakub', 'kotek', 'wariacje'], jazz: ['saints', 'entertainer', 'swinglow'], nuty: ['kanon', 'elizy', 'wariacje']
};
// Klasy jazzowe grają standardy sprzed wieku, niskie instrumenty o oktawę lub dwie niżej.
const NIZEJ_W_JAZZIE = { bas: -24, kontrabas: -24, fagot: -24, wiolonczela: -12, puzon: -12, waltornia: -12, flet: 12 };
function utworMiesiaca(nazwa, m, rok) {
    const id = rozpoznajInstrument(nazwa), jazz = usunPolskieZnaki(nazwa).includes('jazz'), wpis = [].concat((jazz ? UTWORY.jazz : UTWORY[id] || UTWORY.nuty)[(m + rok) % 3]);
    return { ...MELODIE[wpis[0]], o: (wpis[1] || 0) + (jazz ? NIZEJ_W_JAZZIE[id] || 0 : 0) };
}
// Barwy różnią się głośnością, więc każdy utwór dostaje własną poprawkę.
const GLOSNOSC = { akordeon: 1.5, fagot: 1.7, flet: .62, fortepian: .65, gitara: 1.5, harfa: 1.8, klawesyn: 1.9, organy: 1.4, puzon: 1.5, saksofon: 1.6, trabka: 1.9, perkusja: 1.5, dyrygentura: .75, realizator: .85, rytmika: .55, jazz: .55, nuty: .6 };
const POLTONY = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const naMidi = n => 12 * (+n.slice(-1) + 1) + POLTONY[n[0]] + (n[1] === '#' ? 1 : 0);
const czytajNuty = (zapis, o = 0) => { let t = 0; return zapis.trim().split(/\s+/).map(x => { const [n, d = '1'] = x.split(':'), w = { t, d: +d, m: n === 'R' ? [] : n.split('+').map(y => naMidi(y) + o) }; t += +d; return w; }); };

function obudzDzwiek() {
    if (!dzwiek.wl) return false;
    if (!dzwiek.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        // Na iPhonie dźwięk miesza się z muzyką w tle zamiast ją wyłączać.
        try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* Starsze Safari. */ }
        const c = dzwiek.ctx = new AC(), sr = c.sampleRate, glowna = dzwiek.glowna = c.createGain(), lim = c.createDynamicsCompressor(), pog = c.createConvolver(), mokro = c.createGain(), ir = c.createBuffer(2, sr * 2.6, sr);
        for (let k = 0; k < 2; k++) { const b = ir.getChannelData(k); let ciemny = 0; for (let i = 0; i < b.length; i++) { const p = i / b.length; ciemny += ((Math.random() * 2 - 1) - ciemny) * (.75 - .6 * p); b[i] = ciemny * Math.min(1, i / 500) * Math.pow(1 - p, 2.6); } }
        pog.buffer = ir; mokro.gain.value = .2; glowna.gain.value = .85; lim.threshold.value = -14;
        glowna.connect(lim); lim.connect(c.destination); mokro.connect(pog); pog.connect(glowna);
        dzwiek.muzyka = c.createGain(); dzwiek.efekty = c.createGain(); dzwiek.efekty.gain.value = .8;
        for (const g of [dzwiek.muzyka, dzwiek.efekty]) { g.connect(glowna); g.connect(mokro); }
        const sz = dzwiek.szum = c.createBuffer(1, sr * 2, sr), b = sz.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
        dzwiek.przestrzen = c.createGain(); dzwiek.przestrzen.gain.value = .5; dzwiek.przestrzen.connect(pog);
        dzwiek.fale = {}; dzwiek.struny = {};
    }
    if (dzwiek.ctx.state !== 'running') dzwiek.ctx.resume().catch(() => {});
    return true;
}
const slychac = () => dzwiek.wl && dzwiek.ctx && !(wr && wr.szybko);

// Struna szarpana metodą Karplusa i Stronga: krótki szum krąży w pętli i sam zamienia się w dźwięk struny.
function strunaBufor(m, [jasnoscStr, zanik]) {
    const klucz = m + '/' + jasnoscStr + '/' + zanik;
    if (dzwiek.struny[klucz]) return dzwiek.struny[klucz];
    const c = dzwiek.ctx, sr = c.sampleRate, f = 440 * Math.pow(2, (m - 69) / 12), N = Math.max(2, Math.round(sr / f - .5)), b = c.createBuffer(1, sr * 2, sr), y = b.getChannelData(0);
    let p = 0; for (let i = 0; i < N; i++) { p += (Math.random() * 2 - 1 - p) * jasnoscStr; y[i] = p; }
    for (let i = N + 1; i < y.length; i++) y[i] = zanik * .5 * (y[i - N] + y[i - N - 1]);
    let maks = 0; for (let i = 0; i < 4000; i++) maks = Math.max(maks, Math.abs(y[i])); for (let i = 0; i < y.length; i++) y[i] *= .9 / maks * Math.min(1, (y.length - i) / 3000);
    return dzwiek.struny[klucz] = { b, wsp: f * (N + .5) / sr };
}
// Jedna nuta. Zwraca źródła, żeby dało się ją uciszyć.
function ton(barwa, m, kiedy, dl, sila, cel) {
    const c = dzwiek.ctx, B = BARWY[barwa], g = c.createGain(); g.connect(cel);
    if (B.struna) { const z = c.createBufferSource(), s = strunaBufor(m, B.struna); z.buffer = s.b; z.playbackRate.value = s.wsp; g.gain.setValueAtTime(sila, kiedy); g.gain.setTargetAtTime(0, kiedy + Math.max(dl, .25), .12); z.connect(g); z.start(kiedy); z.stop(kiedy + Math.max(dl, .25) + .8); return [z]; }
    if (!dzwiek.fale[barwa]) { const re = new Float32Array(B.h.length + 1), im = new Float32Array([0, ...B.h]); dzwiek.fale[barwa] = c.createPeriodicWave(re, im); }
    const f = 440 * Math.pow(2, (m - 69) / 12), filtr = c.createBiquadFilter(), z = [], moc = sila * B.s, koniec = B.zanik ? kiedy + Math.max(dl, B.zanik * 1.6) : kiedy + dl;
    filtr.type = 'lowpass'; filtr.frequency.setValueAtTime(B.blysk ? B.f * (.35 + B.blysk) : B.f, kiedy); if (B.blysk) filtr.frequency.setTargetAtTime(B.f, kiedy, .14); filtr.connect(g);
    g.gain.setValueAtTime(0, kiedy); g.gain.linearRampToValueAtTime(moc, kiedy + B.a);
    if (B.zanik) g.gain.setTargetAtTime(0, kiedy + B.a, B.zanik / 3); else { g.gain.setTargetAtTime(moc * .8, kiedy + B.a, .12); g.gain.setTargetAtTime(0, Math.max(kiedy + B.a, koniec - B.r * .4), B.r / 3); }
    for (const roz of B.dwa ? [-B.dwa, B.dwa] : [0]) { const o = c.createOscillator(); o.setPeriodicWave(dzwiek.fale[barwa]); o.frequency.value = f; o.detune.value = roz; o.connect(filtr); o.start(kiedy); o.stop(koniec + .5); z.push(o); }
    if (B.vib && dl > .3) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = B.vib[0]; lg.gain.setValueAtTime(0, kiedy); lg.gain.linearRampToValueAtTime(B.vib[1], kiedy + .4); l.connect(lg); z.forEach(o => lg.connect(o.detune)); l.start(kiedy); l.stop(koniec + .5); z.push(l); }
    if (B.dech) szum({ od: f * 2, dl, sila: moc * B.dech, q: 1, kiedy, cel });
    return z;
}
function szum({ od, doo = od, dl = .3, sila = .3, q = 1, typ = 'bandpass', kiedy = dzwiek.ctx.currentTime, atak = .01, cel = dzwiek.efekty }) {
    const c = dzwiek.ctx, z = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    z.buffer = dzwiek.szum; z.loop = true; f.type = typ; f.Q.value = q; f.frequency.setValueAtTime(od, kiedy); f.frequency.exponentialRampToValueAtTime(Math.max(30, doo), kiedy + dl);
    g.gain.setValueAtTime(0, kiedy); g.gain.linearRampToValueAtTime(sila, kiedy + atak); g.gain.setTargetAtTime(0, kiedy + Math.max(atak, dl * .5), dl / 5);
    z.connect(f); f.connect(g); g.connect(cel); z.start(kiedy, Math.random()); z.stop(kiedy + dl * 1.8 + .1); return z;
}
function beben(rodzaj, kiedy, sila, cel) {
    if (rodzaj === 'k') { const c = dzwiek.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, kiedy); o.frequency.exponentialRampToValueAtTime(46, kiedy + .12); g.gain.setValueAtTime(sila, kiedy); g.gain.setTargetAtTime(0, kiedy + .03, .07); o.connect(g); g.connect(cel); o.start(kiedy); o.stop(kiedy + .5); return o; }
    const B = { w: { od: 1900, dl: .16, sila: sila * .5, q: .8 }, h: { od: 8200, dl: .05, sila: sila * .22, typ: 'highpass' }, z: { od: 6400, dl: .12, sila: sila * .2, q: 9 } };
    return szum({ ...B[rodzaj], kiedy, cel });
}
// Podkład: spokojna pętla ośmiu akordów, w każdym miesiącu inna. Warstwy dochodzą po kolei, a melodia gra z przerwami.
const PODKLADY = [
    ['Am9 Fmaj7 Cmaj7 G6 Am9 Dm7 Fmaj7 E7', 84], ['Dm9 G7 Cmaj7 Am7 Dm9 G7 Em7 A7', 104], ['Cmaj7 Em7 Fmaj7 G6 Am7 Em7 Fmaj7 G7', 94], ['Fmaj7 Am7 Dm9 A#maj7 Gm7 C7 Fmaj7 C7', 80],
    ['Gmaj7 Bm7 Cmaj7 D6 Em7 Bm7 Am7 D7', 94], ['Dmaj7 A6 Bm7 Gmaj7 Em7 A7 Dmaj7 A7', 102], ['Cmaj7 Am7 Fmaj7 G6 Dm7 G7 Em7 Am7', 98], ['Em9 Cmaj7 G6 D6 Am7 Bm7 Cmaj7 D7', 76],
    ['A#maj7 Gm7 D#maj7 F6 Dm7 Gm7 Cm7 F7', 92], ['Dm9 A#maj7 Fmaj7 C6 Gm7 Dm7 A#maj7 A7', 82], ['Am9 Dm9 G7 Cmaj7 Fmaj7 Dm7 E7 Am7', 74], ['Cmaj7 Am7 Dm7 G7 Em7 Am7 Fmaj7 G7', 90]
];
const SKLAD_AKORDU = { maj7: [4, 7, 11, 14], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10], 7: [0, 4, 7, 10], 6: [0, 4, 7, 9] };
// Każdy akord układa się jak najbliżej poprzedniego, tak jak pod ręką pianisty.
function akordyPodkladu(m) {
    let poprz = [60, 64, 67, 71];
    return PODKLADY[m][0].split(' ').map(z => {
        const [, n, r] = z.match(/^([A-G]#?)(.*)$/), pc = (POLTONY[n[0]] + (n[1] ? 1 : 0)) % 12, kl = SKLAD_AKORDU[r].map(x => (pc + x) % 12), srodek = poprz.reduce((a, b) => a + b) / 4 * .5 + 64 * .5;
        const uklad = kl.map(k => { let w = k + 60; while (w - srodek > 6) w -= 12; while (srodek - w > 6) w += 12; return w; }).sort((a, b) => a - b);
        poprz = uklad; return { bas: pc + (pc > 4 ? 24 : 36), uklad };
    });
}
// Melodie: [krok w takcie, który dźwięk akordu, długość]. Puste takty to oddech.
const MOTYWY = [
    [[[0, 2, 6], [6, 3, 4], [10, 1, 6]], [[4, 2, 8]], [[0, 3, 6], [6, 2, 2], [8, 1, 8]], []],
    [[[2, 1, 4], [6, 2, 4], [10, 3, 6]], [], [[2, 3, 4], [6, 2, 4], [12, 0, 4]], [[4, 1, 10]]],
    [[[0, 3, 10], [12, 2, 4]], [[0, 1, 12]], [[0, 2, 6], [8, 3, 6]], []]
];
const PULS = [[[0, 1], [6, .6]], [[0, 1], [7, .55], [10, .7]], [[0, .9], [3, .5], [8, .75]]];
function uciszMuzyke(czas = .9) {
    const g = dzwiek.grane; dzwiek.grane = null;
    if (!g) return;
    clearInterval(g.zegar); const t = dzwiek.ctx.currentTime;
    g.szyna.gain.cancelScheduledValues(t); g.szyna.gain.setTargetAtTime(0, t, czas / 4);
    if (g.rodzaj === 'plik') { clearTimeout(dzwiek.plik.pauza); dzwiek.plik.pauza = setTimeout(zatrzymajPlik, czas * 1500); return; }
    g.zrodla.forEach(z => { try { z.stop(t + czas * 1.5); } catch (e) { /* Już wybrzmiało. */ } }); setTimeout(() => g.szyna.disconnect(), czas * 2500);
}
function nowaMuzyka(rodzaj, sila) {
    uciszMuzyke(); const szyna = dzwiek.ctx.createGain(); szyna.gain.value = sila; szyna.connect(dzwiek.muzyka);
    return dzwiek.grane = { rodzaj, szyna, zrodla: [] };
}
// Niespodzianka: w czterech na dziesięć otwarć w tle leci muzyka.mp3 zamiast syntezatora. Plik pobiera się dopiero po wylosowaniu.
const SZANSA_PLIKU = .4, GLOSNOSC_PLIKU = .85;
let probneTlo = '';
function przygotujPlik() {
    if (dzwiek.plik) return dzwiek.plik;
    const c = dzwiek.ctx, a = new Audio(), komp = c.createDynamicsCompressor(), szyna = c.createGain(), ustep = c.createGain();
    a.preload = 'auto'; a.loop = true; a.src = 'muzyka.mp3';
    // Nagranie ma bardzo ciche i głośne miejsca, więc najpierw się je wyrównuje.
    komp.threshold.value = -42; komp.knee.value = 12; komp.ratio.value = 5; komp.attack.value = .03; komp.release.value = .6;
    szyna.gain.value = 0;
    c.createMediaElementSource(a).connect(komp); komp.connect(szyna); szyna.connect(ustep); ustep.connect(dzwiek.glowna);
    const p = dzwiek.plik = { a, szyna, ustep, chce: false, pauza: 0 };
    a.onerror = () => { if (dzwiek.plik === p) brakPliku(); };
    return p;
}
// Bez pliku albo bez internetu wraca zwykły podkład.
function brakPliku() {
    const gral = dzwiek.grane && dzwiek.grane.rodzaj === 'plik'; if (gral) dzwiek.grane = null;
    clearTimeout(dzwiek.plik.pauza); dzwiek.plik.szyna.disconnect(); dzwiek.plik = null;
    if (wr) { wr.plik = false; if (gral) grajPodklad(wr.m); }
}
function puscPlik() {
    const p = dzwiek.plik; if (!p) return;
    p.chce = true; clearTimeout(p.pauza);
    const obietnica = p.a.play(); if (!obietnica) return;
    obietnica.then(() => { if (!p.chce) p.a.pause(); }).catch(e => {
        // Telefon potrafi wymagać dotknięcia ekranu, zanim zagra plik.
        if (e.name === 'NotAllowedError') document.addEventListener('pointerup', () => { if (p.chce && wr) puscPlik(); }, { once: true });
    });
}
function zatrzymajPlik() { const p = dzwiek.plik; if (p) { p.chce = false; p.a.pause(); } }
function grajPlik(moc) {
    const p = przygotujPlik(), t = dzwiek.ctx.currentTime, gra = dzwiek.grane && dzwiek.grane.rodzaj === 'plik';
    if (!gra) { uciszMuzyke(); dzwiek.grane = { rodzaj: 'plik', szyna: p.szyna, zrodla: [] }; puscPlik(); }
    p.szyna.gain.cancelScheduledValues(t); p.szyna.gain.setTargetAtTime(GLOSNOSC_PLIKU * moc, t, gra ? .4 : .9);
}
// Na czas głośnego efektu muzyka schodzi w dół, a potem sama wraca.
const USTEP = { brawo: 1, pudlo: .7, werbel: 1.7, odslona: 1.8, rozdarcie: .6, karta: 1, winda: 1, oklaski: 3.5, strojenie: 3 };
function przyciszPlik(nazwa) {
    if (!USTEP[nazwa] || !dzwiek.grane || dzwiek.grane.rodzaj !== 'plik') return;
    const g = dzwiek.plik.ustep.gain, t = dzwiek.ctx.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(.4, t, .05); g.setTargetAtTime(1, t + USTEP[nazwa], .5);
}
function grajPodklad(m, moc = 1) {
    if (!slychac()) return;
    if (wr && wr.plik) { grajPlik(moc); return; }
    if (dzwiek.grane && dzwiek.grane.rodzaj === 'podklad') { dzwiek.grane.szyna.gain.setTargetAtTime(.34 * moc, dzwiek.ctx.currentTime, .4); return; }
    const T = TEMATY[m], g = nowaMuzyka('podklad', .34 * moc), krok16 = 15 / PODKLADY[m][1], akordy = akordyPodkladu(m), puls = PULS[m % 3], motyw = MOTYWY[Math.floor(m / 2) % 3];
    const barwa = ['pizz', 'gitara', 'marimba'].includes(T.barwa) ? 'rodos' : T.barwa === 'fortepian' ? 'dzwonki' : T.barwa;
    // Wspólny filtr zaokrągla górę, a pogłos daje przestrzeń.
    const filtr = dzwiek.ctx.createBiquadFilter(); filtr.type = 'lowpass'; filtr.frequency.value = 4200; filtr.Q.value = .3;
    const wej = dzwiek.ctx.createGain(); wej.connect(filtr); filtr.connect(g.szyna); g.szyna.connect(dzwiek.przestrzen);
    let krok = 0, kiedy = dzwiek.ctx.currentTime + .15;
    const planuj = () => {
        if (dzwiek.ctx.state !== 'running') return;
        if (kiedy < dzwiek.ctx.currentTime) kiedy = dzwiek.ctx.currentTime + .05;
        g.zrodla = g.zrodla.slice(-90);
        while (kiedy < dzwiek.ctx.currentTime + .45) {
            const w = krok % 16, takt = Math.floor(krok / 16), a = akordy[takt % 8], dod = z => g.zrodla.push(...[].concat(z));
            // Lekki swing i drobne nierówności, żeby nie brzmiało jak maszyna.
            const c = kiedy + (w % 2 ? krok16 * .16 : 0) + Math.random() * .008, oddech = takt % 16 > 13;
            if (w === 0) a.uklad.forEach(n => dod(ton('poduszka', n, kiedy, krok16 * 14.5, .1, wej)));
            for (const [k, s] of puls) if (w === k) a.uklad.forEach((n, i) => dod(ton('rodos', n, c + i * .014, krok16 * 4, .15 * s, wej)));
            if (takt > 1 && !oddech) {
                if (w === 0) dod(ton('podbas', a.bas, kiedy, krok16 * 7, .5, wej));
                if (w === 10) dod(ton('podbas', a.bas + (takt % 2 ? 12 : 7), c, krok16 * 4, .3, wej));
            }
            if (takt > 3 && !oddech) {
                if (w === 0 || w === 8 && takt % 2 || w === 10 && !(takt % 2)) dod(beben('k', kiedy, w ? .26 : .36, wej));
                if (w === 4 || w === 12) dod(szum({ od: 1500, dl: .13, sila: .11, q: .7, kiedy: c, cel: wej }));
                if (w % 2 === 0) dod(szum({ od: 5200, dl: .05, sila: w % 4 ? .045 : .025, q: 1.2, kiedy: c, cel: wej }));
            }
            // Cztery takty melodii, cztery takty ciszy.
            if (takt > 3 && takt % 8 < 4) for (const [k, i, dl] of motyw[takt % 4]) if (w === k) dod(ton(barwa, a.uklad[i] + 12, c, krok16 * dl, .17, wej));
            krok++; kiedy += krok16;
        }
    };
    planuj(); g.zegar = setInterval(planuj, 120);
}
// Utwór instrumentu. Zwraca listę chwil (w sekundach), żeby rysunek mógł grać razem z melodią.
function chwileUtworu(u) { const j = 15 / u.bpm; return czytajNuty(u.g).filter(n => n.m.length).map(n => n.t * j); }
function grajUtwor(u, id, sila = 1) {
    if (!slychac()) return;
    if (wr) wr.zagrane = true;
    const j = 15 / u.bpm, start = dzwiek.ctx.currentTime + .08, popr = GLOSNOSC[id] || 1, g = nowaMuzyka('utwor', .55 * sila * popr), glos = GLOS_INSTRUMENTU[id] || 'fortepian';
    const nuty = czytajNuty(u.g, u.o), koniec = nuty[nuty.length - 1], dlugosc = koniec.t + koniec.d;
    nuty.forEach(n => n.m.forEach(m => g.zrodla.push(...ton(glos, m, start + n.t * j, n.d * j * (u.krotko || .96), .5 / Math.sqrt(n.m.length), g.szyna))));
    const barwaD = u.db || (['fortepian', 'gitara', 'harfa', 'organy', 'klawesyn', 'akordeon', 'rodos'].includes(glos) ? glos : 'fortepian'), silaD = barwaD === glos ? .24 : .24 / Math.max(1, popr);
    if (u.d) czytajNuty(u.d, u.o % 12).filter(n => n.t < dlugosc).forEach(n => n.m.forEach(m => g.zrodla.push(...ton(barwaD, m, start + n.t * j, n.d * j, silaD / Math.sqrt(n.m.length), g.szyna))));
    const bij = (rodzaj, t, sila2) => { if (t < dlugosc) g.zrodla.push(beben(rodzaj, start + t * j, sila2 / Math.max(1, popr), g.szyna)); };
    if (u.bebny === 'swing') for (let t = 0; t < dlugosc; t += 8) { bij('k', t, .35); bij('h', t, .5); bij('h', t + 4, .7); bij('w', t + 4, .16); bij('h', t + 6.667, .5); }
    if (u.bebny === 'galop') for (let t = 2; t < dlugosc; t += 4) { bij('k', t, .4); bij('w', t + 2, .22); bij('w', t + 3, .22); }
    (u.bum || []).forEach(t => { bij('k', t, .65); bij('w', t, .35); });
    // Rytm werbla z „Bolera”: ósemki na przemian z triolami szesnastek.
    if (u.bebny === 'bolero') { let t = 0; const wzor = 'o3o3ooo3o333'; while (t < dlugosc) { for (const w of wzor) { if (w === 'o') g.zrodla.push(beben('w', start + t * j, .5, g.szyna)); else for (let i = 0; i < 3; i++) g.zrodla.push(beben('w', start + (t + i * 2 / 3) * j, .3, g.szyna)); t += 2; } } }
}
function muzykaEkranu(e) {
    if (!slychac() || !wr) return;
    if (e.muzyka === 'cisza') uciszMuzyke(); else if (e.muzyka !== 'wlasna') grajPodklad(wr.m, e.cicho ? .45 : 1);
}

// Krótkie efekty. Każdy to kilka dźwięków, bez plików.
const EFEKTY = {
    ruch: rodzaj => {
        const t = dzwiek.ctx.currentTime;
        if (rodzaj === 'klawisze') { [79, 76, 74, 72, 69, 67, 64].forEach((n, i) => ton(wr.glos, n - (['fagot', 'puzon', 'bas', 'waltornia'].includes(wr.glos) ? 24 : 0), t + i * .055, .14, .2, dzwiek.efekty)); return; }
        const [od, doo] = { kolo: [300, 2600], skos: [2600, 420], zaluzje: [900, 3800], romb: [240, 3200], fala: [380, 1300], drzwi: [1600, 260] }[rodzaj] || [500, 2000];
        szum({ od, doo, dl: .62, sila: .34, q: 1.1, atak: .16 });
    },
    tyk: (nr = 0) => ton('marimba', nr ? 84 : 91, dzwiek.ctx.currentTime, .06, .5, dzwiek.efekty),
    licz: p => ton('marimba', 60 + Math.round(p * 24), dzwiek.ctx.currentTime, .05, .14, dzwiek.efekty),
    puk: n => ton('dzwonki', 72 + [0, 2, 4, 7, 9][n % 5] + 12 * (Math.floor(n / 5) % 2), dzwiek.ctx.currentTime, .1, .22, dzwiek.efekty),
    brawo: () => [72, 76, 79, 84, 88].forEach((n, i) => ton('dzwonki', n, dzwiek.ctx.currentTime + i * .075, .3, .42, dzwiek.efekty)),
    pudlo: () => [64, 60].forEach((n, i) => ton('marimba', n, dzwiek.ctx.currentTime + i * .17, .2, .55, dzwiek.efekty)),
    werbel: (s = 1.5) => { const t = dzwiek.ctx.currentTime; for (let i = 0; i < s * 22; i++) beben('w', t + i / 22, .12 + .4 * i / (s * 22), dzwiek.efekty); beben('k', t + s, .9, dzwiek.efekty); },
    odslona: () => { const t = dzwiek.ctx.currentTime; beben('k', t, 1, dzwiek.efekty); szum({ od: 5200, doo: 3000, dl: 1.6, sila: .3, q: .4, typ: 'highpass' }); [60, 64, 67, 72, 76].forEach(n => ton('fortepian', n, t + .02, 1.6, .34, dzwiek.efekty)); },
    kawalek: () => szum({ od: 2600 + Math.random() * 2200, dl: .07, sila: .5, q: 1.4 }),
    rozdarcie: () => { szum({ od: 1400, doo: 5200, dl: .32, sila: .6, q: .7 }); beben('k', dzwiek.ctx.currentTime + .05, .6, dzwiek.efekty); },
    karta: s => { const t = dzwiek.ctx.currentTime; szum({ od: 700, doo: 3400, dl: .2, sila: .34 }); for (let i = 0; i < 2 + s * 2; i++) ton('dzwonki', 72 + [0, 4, 7, 12, 16, 19, 24, 28][i], t + .3 + i * .06, .3, .3 + s * .06, dzwiek.efekty); },
    druk: () => { const t = dzwiek.ctx.currentTime; for (let i = 0; i < 22; i++) szum({ od: 2100 + (i % 3) * 420, dl: .13, sila: .16, q: 5, kiedy: t + i * .227 }); },
    pstryk: () => { const t = dzwiek.ctx.currentTime; szum({ od: 3200, dl: .03, sila: .7, q: 2 }); szum({ od: 1500, dl: .05, sila: .8, q: 2, kiedy: t + .11 }); },
    winda: () => [79, 75].forEach((n, i) => ton('dzwonki', n, dzwiek.ctx.currentTime + i * .32, .6, .5, dzwiek.efekty)),
    drap: () => szum({ od: 3600 + Math.random() * 1500, dl: .08, sila: .26, q: .9 }),
    // Orkiestra stroi się do „a”, zanim zacznie się koncert.
    strojenie: () => { const t = dzwiek.ctx.currentTime; [[69, 'oboj', 0], [57, 'smyczek', .5], [69, 'smyczek', .7], [64, 'smyczek', 1.1], [76, 'smyczek', 1.3], [62, 'smyczek', 1.6], [81, 'flet', 1.5]].forEach(([n, b, po]) => ton(b, n, t + po, 3.1 - po, .13, dzwiek.efekty)); },
    oklaski: () => { const t = dzwiek.ctx.currentTime; for (let i = 0; i < 130; i++) { const p = Math.random(); szum({ od: 900 + Math.random() * 1500, dl: .05, sila: .12 * Math.sin(Math.PI * Math.min(1, p * 1.05)) + .02, q: 1.6, kiedy: t + p * 4 }); } }
};
function efekt(nazwa, ...a) { if (!slychac() || dzwiek.ctx.state !== 'running') return; try { przyciszPlik(nazwa); EFEKTY[nazwa](...a); } catch (e) { /* Dźwięk to dodatek, nie może zatrzymać podsumowania. */ } }
function pokazGuzikDzwieku() { const b = document.querySelector('.wr-glos'); b.setAttribute('aria-pressed', dzwiek.wl); b.setAttribute('aria-label', dzwiek.wl ? 'Wyłącz dźwięk' : 'Włącz dźwięk'); }
function ustawDzwiek(tak) {
    if (!tak && dzwiek.ctx) { uciszMuzyke(.1); dzwiek.ctx.suspend(); }
    dzwiek.wl = tak; localStorage.setItem('posm_dzwiek', tak ? '1' : '0'); pokazGuzikDzwieku();
    if (tak && obudzDzwiek() && wr && wr.nr >= 0) { const e = wr.ekrany[wr.nr]; if (e.id === 'utwor' && !wr.zagrane) grajUtwor(wr.utwor, wr.instrument); else if (e.muzyka !== 'cisza') grajPodklad(wr.m, e.cicho ? .45 : 1); }
}
window.przelaczDzwiek = () => ustawDzwiek(!dzwiek.wl);

const czekaj = (el, ms) => new Promise(r => klatki(el, ms, p => { if (p === 1) r(); }));
const zadrzyj = wzor => { try { if (navigator.vibrate && !bezRuchu.matches) navigator.vibrate(wzor); } catch (e) { /* Telefon bez wibracji. */ } };

// ===== Paczki z kartami: każda karta to prawdziwy wynik, a rzadkość zależy od tego, jak dobry =====
const STOPNIE = [['Zwykła', '#ffffff', '#0b0b0b'], ['Rzadka', 'var(--m6)', 'var(--t6)'], ['Epicka', 'var(--m5)', 'var(--t5)'], ['Legendarna', 'var(--m3)', 'var(--t3)']];
const prog = (n, a, b, c) => n >= c ? 3 : n >= b ? 2 : n >= a ? 1 : 0;
const duzyZnak = (t, pismo = 'Bungee') => `<text x="0" y="0" dy=".36em" text-anchor="middle" font-family="${pismo}, sans-serif" font-size="${Math.min(130, 330 / Math.max(1, t.length)).toFixed(0)}" fill="currentColor">${ucieczkaHtml(t)}</text>`;
function paczkiZKartami(d) {
    const top = d.sale[0], szczyt = d.godziny.indexOf(Math.max(...d.godziny)), maxT = Math.max(...d.tydzien), dz = d.tydzien.indexOf(maxT), naj = d.najdluzsza.min, E = id => EMBLEMATY[id]('currentColor');
    const miejsca = { nazwa: 'Miejsca', kolor: 'var(--m2)', tusz: 'var(--t2)', znak: 'fantazja', karty: [
        { t: duzaLitera(nazwaSali(top.nr)), w: czasSlownie(top.min), s: prog(top.min, 180, 480, 900), z: duzyZnak(top.nr) },
        { t: d.ileSal >= 8 ? 'Wędrowiec' : d.ileSal >= 4 ? 'Odkrywca' : 'Stały bywalec', w: `${d.ileSal} ${odmiana(d.ileSal, 'sala', 'sale', 'sal')}`, s: prog(d.ileSal, 4, 8, 12), z: E('fantazja') }] };
    const pory = { nazwa: 'Pory', kolor: 'var(--m3)', tusz: 'var(--t3)', znak: 'aubada', karty: [
        { t: szczyt < 10 ? 'Ranny ptaszek' : szczyt < 14 ? 'Między lekcjami' : szczyt < 18 ? 'Popołudniówka' : 'Nocna zmiana', w: `około ${szczyt}:00`, s: szczyt < 8 || szczyt >= 20 ? 3 : szczyt < 9 || szczyt >= 19 ? 2 : szczyt < 10 || szczyt >= 18 ? 1 : 0, z: E(szczyt >= 18 ? 'nokturn' : 'aubada') },
        { t: ['Mocny początek', 'Wtorkowy rytuał', 'Środek tygodnia', 'Czwartkowa forma', 'Piątkowy finisz', 'Sobotni dyżur', 'Niedzielny dyżur'][dz], w: czasSlownie(maxT), s: dz > 4 ? 3 : prog(maxT, 240, 480, 900), z: duzyZnak(['PN', 'WT', 'ŚR', 'CZ', 'PT', 'SB', 'ND'][dz]) }] };
    const maraton = { t: naj >= 120 ? 'Maraton' : naj >= 60 ? 'Długi dystans' : 'Sprint', w: czasSlownie(naj), s: prog(naj, 75, 120, 180), z: E('presto') };
    const rekordy = { nazwa: 'Rekordy', kolor: 'var(--m1)', tusz: 'var(--t1)', znak: 'presto', karty: [maraton, { t: d.seria >= 6 ? 'Niezłomność' : d.seria >= 3 ? 'Dobra passa' : 'Pierwsza iskra', w: `${d.seria} ${odmiana(d.seria, 'dzień', 'dni', 'dni')} z rzędu`, s: prog(d.seria, 3, 6, 10), z: E('ostinato') }] };
    return d.sesje >= 4 ? [miejsca, pory, rekordy] : [{ ...miejsca, nazwa: 'Start', karty: [miejsca.karty[0], maraton] }];
}
const kartaLos = (k, x = 0) => `<button type="button" class="karta-los s${k.s}" style="--x:${x};--k:${STOPNIE[k.s][1]};--t:${STOPNIE[k.s][2]};--f:${Math.min(.135, 1.42 / Math.max(...k.t.split(' ').map(w => w.length))).toFixed(3)}" aria-label="Zakryta karta"><span class="obrot"><span class="tyl"><svg viewBox="-130 -130 260 260" aria-hidden="true">${EMBLEMATY.ostinato('var(--m1)')}</svg><strong>Odwróć</strong></span><span class="przod"><em>${STOPNIE[k.s][0]}</em><svg class="emblem-karty" viewBox="-135 -135 270 270" aria-hidden="true">${k.z}</svg><b>${ucieczkaHtml(k.t)}</b><span>${ucieczkaHtml(k.w)}</span></span></span></button>`;
// Rozrywanie paczki: pasek u góry jest z małych kawałków, a oderwana część zwija się za palcem.
const KAWALKI = 14;
function rozrywanie(el, stol, g, mow) {
    const pasek = g.querySelector('.gora'), kawalki = [...pasek.children], swiatlo = g.querySelector('.swiatlo'), palec = g.querySelector('.palec');
    let ile = 0, kier = 0, chwyt = null, ruszona = false, koniec = false, stukniecia = 0;
    const ustaw = p => {
        const szer = pasek.offsetWidth, w = szer / KAWALKI, T = p * KAWALKI;
        let x = Math.ceil(T) * w, y = 0, zwoj = 0, unos = 0;
        g.style.setProperty('--p', p);
        for (let i = KAWALKI - 1; i >= 0; i--) {
            const k = kawalki[i], wolny = Math.min(1, Math.max(0, T - i));
            if (!wolny) { k.style.transform = k.style.filter = k.style.zIndex = ''; continue; }
            // Folia zawija się w miejscu rozdarcia i wraca nad paczką, coraz wyżej: jej koniec idzie za palcem.
            zwoj = Math.min(172, zwoj + 60 * wolny);
            const c = Math.cos(zwoj * Math.PI / 180);
            if (c < 0) unos = Math.max(-26, unos - 3.5 * wolny);
            const r = unos * Math.PI / 180;
            k.style.zIndex = KAWALKI - i;
            k.style.transform = `translate(${(x - (i + 1) * w).toFixed(2)}px, ${y.toFixed(2)}px) rotate(${unos.toFixed(1)}deg) scaleX(${(Math.sign(c) * Math.max(.12, Math.abs(c))).toFixed(3)})`;
            k.style.filter = `brightness(${(c < 0 ? .7 + .16 * -c : .7 + .3 * c).toFixed(2)})`;
            x -= w * c * Math.cos(r); y -= w * c * Math.sin(r);
        }
    };
    const kierunek = k => { kier = k; g.style.setProperty('--kier', k); };
    return new Promise(gotowe => {
        const skoncz = () => {
            if (koniec) return;
            koniec = ruszona = true; palec.remove(); stol.classList.remove('rwanie');
            stol.onpointerdown = stol.onpointermove = stol.onpointerup = stol.onpointercancel = g.onclick = null;
            const od = ile;
            klatki(el, 240 * (1 - od) + 1, p => { ustaw(od + (1 - od) * p); if (p === 1) gotowe(); });
        };
        stol.classList.add('rwanie');
        stol.onpointerdown = e => {
            e.stopPropagation();
            if (chwyt) return;
            if (!ruszona) { ruszona = true; ustaw(0); palec.classList.add('schowany'); }
            chwyt = { id: e.pointerId, x: e.clientX, od: ile, daleko: 0, szer: g.getBoundingClientRect().width };
            try { stol.setPointerCapture(e.pointerId); } catch (x) { /* Palec zdążył się oderwać. */ }
        };
        stol.onpointermove = e => {
            if (!chwyt || e.pointerId !== chwyt.id) return;
            const dx = e.clientX - chwyt.x;
            chwyt.daleko = Math.max(chwyt.daleko, Math.abs(dx));
            if (Math.abs(dx) < 5) return;
            if (!ile) kierunek(dx > 0 ? 1 : -1);
            const nowe = Math.min(1, chwyt.od + Math.abs(dx) / (chwyt.szer * 1.1));
            if (nowe <= ile) return;
            if (Math.floor(nowe * KAWALKI) > Math.floor(ile * KAWALKI)) { zadrzyj(9); efekt('kawalek'); }
            ile = nowe; ustaw(ile);
            if (ile > .96) skoncz();
        };
        stol.onpointerup = stol.onpointercancel = e => {
            if (!chwyt || e.pointerId !== chwyt.id) return;
            const stuk = chwyt.daleko < 5; chwyt = null;
            if (ile > .7) { skoncz(); return; }
            if (stuk && e.type === 'pointerup' && ++stukniecia >= 3) { if (!kier) kierunek(1); skoncz(); return; }
            mow(ile ? 'Jeszcze kawałek, ciągnij dalej.' : 'Złap brzeg paska i przeciągnij palcem w bok.');
        };
        // Klawiatura i czytnik ekranu nie mają czym ciągnąć.
        g.onclick = e => { if (!e.detail) skoncz(); };
        ustaw(0);
        if (bezRuchu.matches || wr.szybko) { palec.remove(); return; }
        (async () => {
            while (!ruszona) {
                await new Promise(r => klatki(el, 1500, p => {
                    if (!ruszona) {
                        const t = Math.min(1, p / .6), s = t * t * (3 - 2 * t), powrot = Math.max(0, (p - .7) / .3);
                        ustaw(.34 * s * (1 - powrot));
                        palec.style.left = `${4 + 40 * s}%`; palec.style.opacity = Math.min(1, p * 8) * (1 - Math.min(1, powrot * 2));
                    }
                    if (p === 1) r();
                }));
                await czekaj(el, 700);
            }
        })();
    });
}
// Karty odwraca się stuknięciem w dowolne miejsce albo przesunięciem palca: karta kręci się razem z palcem.
function odwracanieKart(el, stol, karty, dane, mow) {
    let zostalo = karty.length, chwyt = null, blokada = false, cisza = 0;
    const nastepna = () => karty.find(k => !k.classList.contains('odkryta'));
    return new Promise(gotowe => {
        const wskaz = () => { const n = nastepna(); karty.forEach(k => k.classList.toggle('kolej', k === n)); if (n) mow(zostalo === karty.length ? 'Stuknij kartę albo przeciągnij po niej palcem.' : 'Teraz druga.'); };
        const odkryj = async (k, strona = 1) => {
            if (!k || k.classList.contains('odkryta')) return;
            const j = karty.indexOf(k), c = dane[j], o = k.querySelector('.obrot');
            blokada = true; cisza++;
            k.classList.remove('trzymana', 'kolej'); k.classList.add('odkryta'); k.setAttribute('aria-label', `${STOPNIE[c.s][0]}: ${c.t}, ${c.w}`);
            o.style.transform = `rotateY(${180 * strona}deg)`;
            efekt('karta', c.s); zadrzyj(c.s > 1 ? [40, 50, 120] : 25);
            await czekaj(el, 620);
            mow(`${STOPNIE[c.s][0]} karta: ${c.t}, ${c.w}.`);
            if (c.s > 1) konfetti(el);
            if (!--zostalo) { stol.onpointerdown = stol.onpointermove = stol.onpointerup = stol.onpointercancel = null; gotowe(); return; }
            await czekaj(el, 1100);
            blokada = false; wskaz(); samo();
        };
        // Po kilku sekundach bez ruchu karta odwraca się sama, więc nikt tu nie utknie.
        const samo = () => { if (bezRuchu.matches || wr.szybko) return; const moja = ++cisza; czekaj(el, 7000).then(() => { if (moja === cisza && !chwyt && !blokada) odkryj(nastepna()); }); };
        stol.onpointerdown = e => {
            e.stopPropagation(); if (chwyt || blokada) return;
            const k = karty.find(x => { const r = x.getBoundingClientRect(); return !x.classList.contains('odkryta') && e.clientX >= r.left && e.clientX <= r.right; }) || nastepna(); if (!k) return;
            cisza++; chwyt = { id: e.pointerId, x: e.clientX, k, o: k.querySelector('.obrot'), kat: 0, daleko: 0, szer: k.offsetWidth }; k.classList.add('trzymana');
            try { stol.setPointerCapture(e.pointerId); } catch (x) { /* Palec zdążył się oderwać. */ }
        };
        stol.onpointermove = e => { if (!chwyt || e.pointerId !== chwyt.id) return; const dx = e.clientX - chwyt.x; chwyt.daleko = Math.max(chwyt.daleko, Math.abs(dx)); chwyt.kat = Math.max(-180, Math.min(180, dx / chwyt.szer * 170)); chwyt.o.style.transform = `rotateY(${chwyt.kat.toFixed(1)}deg)`; };
        stol.onpointerup = stol.onpointercancel = e => {
            if (!chwyt || e.pointerId !== chwyt.id) return;
            const { k, kat, daleko, o } = chwyt; chwyt = null; k.classList.remove('trzymana');
            if (e.type === 'pointerup' && (daleko < 8 || Math.abs(kat) > 50)) { odkryj(k, kat < 0 ? -1 : 1); return; }
            o.style.transform = ''; mow('Jeszcze trochę dalej.'); samo();
        };
        // Klawiatura i czytnik ekranu.
        karty.forEach(k => { k.onclick = e => { if (!e.detail && !blokada) odkryj(k); }; });
        wskaz(); samo();
    });
}
async function otwieraniePaczek(el, dalej, paczki, nazwaMies) {
    const stol = el.querySelector('.stol'), opis = el.querySelector('.pozniej'), naglowek = el.querySelector('h2'), n = paczki.length, zebrane = [];
    const mow = t => { opis.innerText = t; };
    stol.innerHTML = paczki.map((p, i) => `<button type="button" class="paczka" style="--i:${i};--x:${i - (n - 1) / 2};--k:${p.kolor};--t:${p.tusz}" aria-label="Paczka ${p.nazwa}, rozerwij"><span class="dol"><svg viewBox="-130 -130 260 260" aria-hidden="true">${EMBLEMATY[p.znak]('currentColor')}</svg><b>${p.nazwa}</b><small>${nazwaMies}, 2 karty</small></span><i class="swiatlo"></i><span class="gora">${Array.from({ length: KAWALKI }, (_, k) => `<i style="--k0:${k}"></i>`).join('')}</span><u class="palec"></u></button>`).join('');
    const guziki = [...stol.querySelectorAll('.paczka')];
    stol.classList.toggle('jedna', n === 1);
    const otworz = async i => {
        const p = paczki[i], g = guziki[i];
        el.classList.add('zajete');
        guziki.forEach(x => { x.onclick = null; x.disabled = x !== g; x.classList.toggle('odsunieta', x !== g); });
        g.classList.add('srodek'); mow('Przeciągnij palcem po pasku, żeby rozerwać.');
        await czekaj(el, n === 1 ? 1300 : 650);
        await rozrywanie(el, stol, g, mow);
        mow(''); g.disabled = true; g.classList.add('rozdarta'); zadrzyj(70); efekt('rozdarcie');
        const blask = document.createElement('i'); blask.className = 'blask'; blask.style.setProperty('--k', p.kolor); stol.prepend(blask);
        await czekaj(el, 780);
        const pole = document.createElement('div'); pole.className = 'wylosowane';
        pole.innerHTML = p.karty.map((k, j) => kartaLos(k, j - .5)).join(''); stol.appendChild(pole);
        await odwracanieKart(el, stol, [...pole.children], p.karty, mow);
        zebrane.push(...p.karty);
        await czekaj(el, 2100);
        pole.classList.add('schowane'); blask.classList.add('gasnie'); g.remove();
        await czekaj(el, 420); pole.remove(); blask.remove();
        const reszta = guziki.filter(x => x.isConnected);
        reszta.forEach((x, k) => { x.disabled = false; x.onclick = () => otworz(guziki.indexOf(x)); x.classList.remove('odsunieta'); x.style.setProperty('--x', k - (reszta.length - 1) / 2); });
        el.classList.remove('zajete');
        if (reszta.length) { naglowek.innerText = reszta.length === 1 ? 'Została ostatnia' : 'Jeszcze dwie paczki'; mow('Którą teraz?'); return; }
        naglowek.innerText = zebrane.length > 2 ? 'Twoja kolekcja' : 'Twoje karty';
        stol.classList.add('zestaw'); stol.style.setProperty('--kol', Math.min(3, zebrane.length));
        stol.innerHTML = zebrane.sort((a, b) => b.s - a.s).map(k => kartaLos(k)).join('');
        stol.querySelectorAll('button').forEach((b, k) => { b.classList.add('odkryta'); b.style.setProperty('--i', k); b.disabled = true; b.setAttribute('aria-label', `${STOPNIE[zebrane[k].s][0]}: ${zebrane[k].t}, ${zebrane[k].w}`); });
        const ile = STOPNIE.map((s, k) => [zebrane.filter(z => z.s === k).length, k]).filter(x => x[0]).pop();
        mow(ile[1] ? `Najlepsza w zestawie: ${zebrane[0].t}. ${STOPNIE[ile[1]][0]} karta.` : 'Same spokojne karty. Za miesiąc nowe paczki.');
        dalej(6500);
    };
    if (n === 1) otworz(0); else guziki.forEach((g, i) => { g.onclick = () => otworz(i); });
}

const DNI_TYGODNIA = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela'];
const godzinaZMinut = g => `${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}`;

// Żartobliwy „wiek ćwiczeniowy”: im wcześniej, regularniej i dłużej, tym poważniejszy.
function wiekCwiczeniowy(d, ileDni) {
    const suma = d.godziny.reduce((a, b) => a + b, 0) || 1, rano = d.godziny.slice(0, 12).reduce((a, b) => a + b, 0) / suma, srednia = d.minuty / d.sesje;
    const czesci = [[rano * 42, 'Rano do ćwiczenia wstają głównie emeryci.'], [Math.min(1, ileDni / 22) * 30, 'Taka regularność przychodzi zwykle z wiekiem.'], [Math.min(1, srednia / 150) * 24, 'Tyle cierpliwości naraz miewają tylko starsi.']];
    const wiek = Math.round(9 + czesci.reduce((a, c) => a + c[0], 0));
    return [wiek, wiek < 24 ? 'Krótko, spontanicznie i bez planu. Młodość.' : czesci.sort((a, b) => b[0] - a[0])[0][1]];
}

// ===== Dodatkowe ekrany podsumowania =====
const TEMPA = [[1, 'Largo'], [4, 'Adagio'], [7, 'Andante'], [10, 'Moderato'], [13, 'Allegro'], [16, 'Vivace'], [20, 'Presto'], [25, 'Prestissimo']];
const KSZTALT_KLUCZA = '<circle cx="60" cy="52" r="38" fill="none" stroke="currentColor" stroke-width="18"/><path d="M60 92V232M60 226H100M60 190H88" stroke="currentColor" stroke-width="18" stroke-linecap="round" fill="none"/>';
const CZESCI_SZKOLY = [['1 piętro', () => saleIIst], ['Parter', () => saleIst], ['Sale jazzowe', () => saleJazz]];
function noweEkrany(d, w) {
    const { m, rok, imie, instrument, lista, ileDni, top, godzin, duzo, dniMiesiaca } = w, u = utworMiesiaca(probnyInstrument || String(zalogowanyUczen.instrument || ''), m, rok), E = {}, maksDnia = Math.max(...Object.values(d.dni)), rekordowy = +Object.keys(d.dni).find(k => d.dni[k] === maksDnia).slice(1);
    const nazwaInstrumentu = String(probnyInstrument || zalogowanyUczen.instrument || '').trim();

    // --- Początek: zamek i obsada
    // Klucz wchodzi w kłódkę od spodu: wszystko powyżej krawędzi dziurki chowa się w środku.
    E.zamek = { id: 'zamek', tlo: 'var(--m6)', tusz: 'var(--t6)', pismo: 'Unbounded', czas: 0, muzyka: 'cisza', html: `<button type="button" class="zamek" aria-label="Przekręć klucz"><svg viewBox="0 0 240 436" aria-hidden="true"><defs><clipPath id="w-dziurce"><path d="M-60 219H83A37 11 0 0 1 157 219H300V700H-60Z"/></clipPath></defs><path class="palak" d="M74 112V70a46 46 0 0 1 92 0V180" fill="none" stroke="var(--t6)" stroke-width="22"/><rect x="36" y="98" width="168" height="140" rx="36" fill="var(--t6)"/><ellipse cx="120" cy="219" rx="37" ry="11" fill="var(--m6)"/><g clip-path="url(#w-dziurce)"><g class="klucz-w-zamku" color="var(--m2)"><path d="M120 258V354M120 268H96M120 292H102" stroke="currentColor" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="120" cy="388" r="28" fill="none" stroke="currentColor" stroke-width="16"/></g></g></svg></button><h2 class="duzy">Otwórz ${MIESIACE[m]}</h2><p class="pozniej" style="--po:.900s">Stuknij klucz.</p>`,
        start: el => {
            const g = el.querySelector('.zamek'), klucz = el.querySelector('.klucz-w-zamku'), palak = el.querySelector('.palak'), stan = wr; let ruszony = false, krok = 0;
            const otworz = () => {
                if (ruszony) return; ruszony = true; g.classList.add('otwierany');
                // Oba ząbki stukają po drodze, potem obrót i pałąk odskakuje.
                const chwile = [[.14, () => efekt('tyk', 1)], [.24, () => efekt('tyk', 1)], [.38, () => { efekt('pstryk'); zadrzyj(20); }], [.7, () => { efekt('odslona'); zadrzyj([30, 40, 80]); el.querySelector('.pozniej').innerText = 'Klik.'; }]];
                klatki(el, 2600, p => {
                    const a = lagodnie(odcinek(p, 0, .38)), b = lagodnie(odcinek(p, .46, .68)), c = odcinek(p, .69, .84), obrot = Math.cos(b * Math.PI);
                    klucz.style.transform = `translateY(${(-127 * a).toFixed(1)}px) scaleX(${(Math.abs(obrot) < .16 ? .16 * (obrot < 0 ? -1 : 1) : obrot).toFixed(3)})`;
                    palak.style.transform = `translateY(${(-34 * (1 - Math.pow(1 - c, 3)) * (1 + .25 * Math.sin(c * Math.PI))).toFixed(1)}px)`;
                    while (krok < chwile.length && p >= chwile[krok][0]) chwile[krok++][1]();
                    if (p === 1 && wr === stan) { stan.punkt = [50, 32]; pokazEkranPodsumowania(stan.nr + 1); }
                });
            };
            g.onclick = otworz;
            // Kto nie wie, co zrobić, i tak przejdzie dalej.
            if (!bezRuchu.matches && !wr.szybko) klatki(el, 7000, p => { if (p === 1) otworz(); });
        } };

    E.obsada = { id: 'obsada', tlo: 'var(--noc)', tusz: '#fff', pismo: 'Abril Fatface', czas: 9500, pada: true, html: `<p class="maly">Samorząd Solnej przedstawia</p><dl class="napisy">${[['W roli głównej', imie], nazwaInstrumentu ? ['Na scenie', nazwaInstrumentu] : null, ['Muzyka', `${u.k}, ${u.t}`], ['Czas akcji', `${MIESIACE[m]} ${rok}`], ['Zdjęcia', `${ileDni} ${odmiana(ileDni, 'dzień', 'dni', 'dni')} zdjęciowych`]].filter(Boolean).map(([a, b], i) => `<div style="--i:${i}"><dt>${a}</dt><dd>${ucieczkaHtml(b)}</dd></div>`).join('')}</dl>` };

    // --- Instrument gra swój utwór, tylko tutaj i tylko raz, a rysunek rusza się razem z melodią
    E.utwor = { id: 'utwor', tlo: 'var(--m5)', tusz: 'var(--t5)', pismo: 'Shrikhand', czas: Math.max(9500, Math.min(22000, (chwileUtworu(u).pop() + 2.4) * 1000)), muzyka: 'wlasna', html: `<div class="koncert" aria-hidden="true"><svg viewBox="0 0 360 170">${RYSUNKI[instrument]()}</svg></div><p class="maly">Teraz solo dla Ciebie</p><h2 class="duzy">${u.t}</h2><p class="pozniej" style="--po:1.400s">${duzaLitera(u.k)}</p>`,
        start: el => {
            const g = [...el.querySelectorAll('.gra')], chwile = chwileUtworu(u); let n = 0;
            wr.zagrane = false; grajUtwor(u, instrument);
            klatki(el, 20000, p => {
                if (bezRuchu.matches || wr.szybko) return;
                while (n < chwile.length && chwile[n] <= p * 20) { if (g.length) rusz(g[n % g.length]); if (n % 2 === 0) nutka(el, n); n++; }
            });
        } };

    // --- Ile to jest w innych jednostkach
    const zamiast = [[Math.round(d.minuty / 3), n => odmiana(n, 'piosenka po 3 minuty', 'piosenki po 3 minuty', 'piosenek po 3 minuty')], [Math.floor(d.minuty / 45), n => odmiana(n, 'lekcja po 45 minut', 'lekcje po 45 minut', 'lekcji po 45 minut')], [Math.floor(d.minuty / 90), n => odmiana(n, 'mecz piłki nożnej', 'mecze piłki nożnej', 'meczów piłki nożnej')]].filter(x => x[0] >= 1);
    if (zamiast.length > 1) E.zamiast = { id: 'zamiast', tlo: 'var(--m6)', tusz: 'var(--t6)', pismo: 'DynaPuff', czas: 9500, html: `<h2 class="duzy">To tyle samo, co</h2><div class="zamiast">${zamiast.map(([n, f], i) => `<div style="--i:${i}"><b class="liczba" data-licz="${n}" data-po="${900 + i * 1300}">0</b><span>${f(n)}</span></div>`).join('')}</div><p class="pozniej" style="--po:5.600s">A to wszystko ćwiczenie z jednego miesiąca.</p>` };

    // --- Poziom jak w grze
    const poziom = 1 + Math.floor(Math.sqrt(d.minuty / 15)), prog1 = 15 * (poziom - 1) ** 2, prog2 = 15 * poziom ** 2, tempo = TEMPA.filter(t => t[0] <= poziom).pop()[1];
    E.poziom = { id: 'poziom', tlo: 'var(--d4)', tusz: '#fff', pismo: 'Bungee', czas: 11500, html: `<ol class="drabina" aria-hidden="true">${TEMPA.map((x, i) => `<li style="--i:${i}">${x[1]}</li>`).join('')}</ol><p class="maly">Zdobyty poziom</p><h2 class="olbrzym" style="--n:3"><span class="nr-poziomu">${poziom}</span></h2><div class="pasek-poziomu"><i></i></div><p class="pozniej" style="--po:6.200s">Twoje tempo to ${tempo}. Do poziomu ${poziom + 1} ${odmiana(prog2 - d.minuty, 'brakuje', 'brakują', 'brakuje')} ${czasSlownie(prog2 - d.minuty)}.</p>`,
        start: el => {
            const nr = el.querySelector('.nr-poziomu'), pasek = el.querySelector('.pasek-poziomu i'), szczeble = [...el.querySelectorAll('.drabina li')], cel = poziom - 1 + (d.minuty - prog1) / (prog2 - prog1); let byl = 0, bylo = -1;
            // Tempa zapalają się od dołu, razem z licznikiem: Largo, Adagio i coraz wyżej.
            nr.innerText = 1;
            klatki(el, 4800, p => {
                const v = cel * (1 - Math.pow(1 - p, 1.5)), l = p === 1 ? poziom : Math.floor(v) + 1, t = TEMPA.filter(x => x[0] <= l).length - 1; pasek.style.transform = `scaleX(${(p === 1 ? cel % 1 : v % 1).toFixed(3)})`;
                if (l !== byl) { byl = l; nr.innerText = l; if (p > 0 && t === bylo) efekt('tyk', 1); if (!bezRuchu.matches) nr.animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
                if (t !== bylo) { bylo = t; if (p > 0) efekt('puk', t); szczeble.forEach((s, i) => { s.classList.toggle('tu', i === t); s.classList.toggle('zaliczone', i < t); }); }
                if (p === 1) efekt('brawo');
            }, 900);
        } };

    // --- Puls miesiąca: każdy dzień z ćwiczeniem to jedno uderzenie
    const krokX = 340 / dniMiesiaca; let puls = 'M10 100';
    for (let i = 1; i <= dniMiesiaca; i++) { const x0 = 10 + (i - 1) * krokX, h = (d.dni['d' + i] || 0) / maksDnia * 84; puls += h ? `L${(x0 + krokX * .2).toFixed(1)} 100L${(x0 + krokX * .38).toFixed(1)} ${(100 + h * .18).toFixed(1)}L${(x0 + krokX * .55).toFixed(1)} ${(100 - h).toFixed(1)}L${(x0 + krokX * .75).toFixed(1)} ${(100 + h * .3).toFixed(1)}L${(x0 + krokX * .9).toFixed(1)} 100` : `L${(x0 + krokX).toFixed(1)} 100`; }
    if (duzo) E.puls = { id: 'puls', tlo: 'var(--m2)', tusz: 'var(--t2)', pismo: 'Anton', czas: 10000, html: `<div class="puls" aria-hidden="true"><svg viewBox="0 0 360 150"><path d="${puls}" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${(10 + (rekordowy - .45) * krokX).toFixed(1)}" cy="16" r="9" fill="#fff"/></svg></div><p class="maly">Puls miesiąca najmocniej uderzył</p><h2 class="olbrzym" style="--n:${`${rekordowy} ${MIESIACA[m]}`.length};--od:4.100s">${literki(`${rekordowy} ${MIESIACA[m]}`)}</h2><p class="pozniej" style="--po:5.200s">Tego dnia masz ${czasSlownie(maksDnia)}.</p>`,
        start: el => { const s = el.querySelector('.puls path'), dl = s.getTotalLength(); let byl = 0; s.style.strokeDasharray = dl; klatki(el, 3600, p => { s.style.strokeDashoffset = dl * (1 - p); const dz = Math.floor(p * dniMiesiaca); if (dz > byl) { byl = dz; if (d.dni['d' + dz]) efekt('tyk', dz === rekordowy ? 0 : 1); } if (p === 1) el.classList.add('zmierzone'); }, 400); } };

    // --- Tygodnie jako góry
    const tygodnie = Array.from({ length: Math.ceil(dniMiesiaca / 7) }, (_, i) => { let s = 0; for (let k = i * 7 + 1; k <= Math.min(dniMiesiaca, i * 7 + 7); k++) s += d.dni['d' + k] || 0; return s; }), maksT = Math.max(...tygodnie), szT = tygodnie.indexOf(maksT);
    if (duzo) E.gory = { id: 'gory', tlo: 'var(--l6)', tusz: 'var(--d6)', pismo: 'Limelight', czas: 9500, pada: true, html: `<div class="gory" aria-hidden="true"><svg viewBox="0 0 360 300" preserveAspectRatio="none">${tygodnie.map((t, i) => { const h = 40 + 210 * t / maksT, x0 = 360 * (i + .5) / tygodnie.length, s = 66 + 30 * t / maksT; return `<g class="gora-tyg" style="--i:${i}" color="var(--m${[4, 1, 2, 5, 3][i]})"><path d="M${(x0 - s).toFixed(0)} 300L${x0.toFixed(0)} ${(300 - h).toFixed(0)}L${(x0 + s).toFixed(0)} 300Z" fill="currentColor"/><path d="M${x0.toFixed(0)} ${(300 - h).toFixed(0)}L${(x0 - s * .24).toFixed(1)} ${(300 - h * .76).toFixed(1)}L${(x0 - s * .06).toFixed(1)} ${(300 - h * .82).toFixed(1)}L${(x0 + s * .08).toFixed(1)} ${(300 - h * .74).toFixed(1)}L${(x0 + s * .24).toFixed(1)} ${(300 - h * .76).toFixed(1)}Z" fill="#fff"/></g>`; }).join('')}</svg><i class="flaga" style="left:${(100 * (szT + .5) / tygodnie.length).toFixed(1)}%;bottom:${((250) / 300 * 100).toFixed(1)}%"></i></div><p class="maly">Szczyt miesiąca</p><h2 class="duzy mocny" style="--od:2.600s">${literki(`${szT * 7 + 1}-${Math.min(dniMiesiaca, szT * 7 + 7)} ${MIESIACA[m]}`)}</h2><p class="pozniej" style="--po:3.800s">W tym tygodniu masz ${czasSlownie(maksT)}, najwięcej ze wszystkich.</p>`,
        start: el => { tygodnie.forEach((_, i) => klatki(el, 60, p => { if (p === 1) efekt('puk', i); }, 500 + i * 300)); klatki(el, 60, p => { if (p === 1) efekt('brawo'); }, 2300); } };

    // --- Winda: na którym piętrze jest najwięcej minut
    const pietra = CZESCI_SZKOLY.map(([n, f]) => { const zb = f(); return [n, lista.filter(x => zb.includes(x.nr)).reduce((a, x) => a + x.min, 0)]; }), sumaP = lista.reduce((a, x) => a + x.min, 0) || 1, naP = pietra.reduce((a, p, i) => p[1] > pietra[a][1] ? i : a, 0);
    if (duzo && lista.length >= 4 && pietra[naP][1]) E.winda = { id: 'winda', tlo: 'var(--d1)', tusz: 'var(--l1)', pismo: 'Righteous', czas: 11500, html: `<h2 class="duzy">Gdzie staje Twoja winda?</h2><div class="budynek" style="--cel:${naP}">${pietra.map(([n, v], i) => `<div class="${i === naP ? 'cel' : ''}"><b>${n}</b><span>${Math.round(v / sumaP * 100)}%</span></div>`).join('')}<i class="kabina"><u></u><u></u></i></div><p class="pozniej" style="--po:${[6.3, 4.6, 5.3][naP]}s">${pietra[naP][0]}: tu masz ${czasSlownie(pietra[naP][1])}.</p>`,
        start: el => {
            // Jedzie piętro po piętrze i na każdym na chwilę staje. Bez zmian kierunku w biegu, więc nic nie szarpie.
            const k = el.querySelector('.kabina'), trasa = [[2, 0, 1, 0], [2, 0, 1], [2, 0, 2]][naP], odcinki = []; let czas = 0, stoi = 0;
            for (let i = 1; i < trasa.length; i++) { const dl = 650 + 650 * Math.abs(trasa[i] - trasa[i - 1]); odcinki.push([czas, czas + dl, trasa[i - 1], trasa[i]]); czas += dl + (i < trasa.length - 1 ? 380 : 0); }
            k.style.transform = `translate3d(0, ${trasa[0] * 100}%, 0)`;
            klatki(el, czas, p => {
                const t = p * czas, o = odcinki.filter(x => t >= x[0]).pop(), v = o[2] + (o[3] - o[2]) * lagodnie(odcinek(t, o[0], o[1]));
                k.style.transform = `translate3d(0, ${(v * 100).toFixed(2)}%, 0)`;
                const n = odcinki.filter(x => t >= x[1]).length; if (n > stoi) { stoi = n; if (p < 1) efekt('tyk', 1); }
                if (p === 1) { el.classList.add('dojechala'); efekt('winda'); }
            }, 700);
        } };

    // --- Najwcześniej i najpóźniej
    if (duzo && lista.length >= 4) {
        const rano = Math.min(...lista.map(x => x.g)), wieczor = Math.max(...lista.map(x => x.g + x.min));
        E.slonce = { id: 'slonce', tlo: 'var(--m3)', tusz: 'var(--t3)', pismo: 'Instrument Serif', czas: 12000, html: `<div class="od-do"><div><p>Najwcześniej</p><h2>${godzinaZMinut(rano)}</h2></div><div><p>Najpóźniej do</p><h2>${godzinaZMinut(Math.min(1439, wieczor))}</h2></div></div><p class="pozniej" style="--po:7s">Między pierwszym a ostatnim dźwiękiem dnia mieści się ${czasSlownie(Math.min(1439, wieczor) - rano)}.</p>`,
            start: el => {
                const ziemia = getComputedStyle(el).backgroundColor; let ikony = '';
                plotno(el, (x, t, W, H) => {
                    const p = odcinek(t, .2, 7.2), k = p > .66 ? '#fff' : '#10203a'; rysujNiebo(x, t, p, W, H, ziemia);
                    if (k !== ikony) { ikony = k; wrOkno().style.setProperty('--tusz', k); }
                }, 'pod-spodem');
            } };
    }

    // --- Pojedynek dwóch ćwiczeń
    const wgCzasu = [...lista].sort((a, b) => b.min - a.min), A = wgCzasu[1], B = wgCzasu.slice(2).find(x => A && x.d !== A.d && A.min - x.min >= 12);
    if (duzo && A && B) {
        const para = [A, B].sort((a, b) => a.d - b.d);
        E.pojedynek = { id: 'pojedynek', tlo: 'var(--m1)', tusz: 'var(--t1)', pismo: 'Anton', czas: 0, html: `<p class="maly">Pojedynek</p><h2 class="duzy">Kiedy ćwiczenie trwało dłużej?</h2><div class="polowki pojedynek">${para.map(x => `<button type="button" data-min="${x.min}"><b>${x.d}</b><span>${MIESIACA[m]}</span><em>${ucieczkaHtml(nazwaSali(x.nr))}</em></button>`).join('')}</div><p class="pozniej" aria-live="polite" style="--po:1.500s">Wybierz dzień.</p>`,
            start: (el, dalej) => el.querySelectorAll('.polowki button').forEach(b => { b.onclick = async () => {
                if (el.classList.contains('wybrane')) return;
                const trafione = +b.dataset.min === A.min, tekst = el.querySelector('.pozniej');
                el.classList.add('wybrane'); b.classList.add('moje'); tekst.innerText = 'Mierzymy...'; efekt('werbel', 1.4); await czekaj(el, 1500);
                el.querySelector(`[data-min="${A.min}"]`).classList.add('dobra'); el.classList.add('wiadomo'); efekt(trafione ? 'brawo' : 'pudlo');
                tekst.innerText = `${trafione ? 'Dobra pamięć!' : 'Jednak nie.'} ${A.d} ${MIESIACA[m]}: ${czasSlownie(A.min)}, ${B.d} ${MIESIACA[m]}: ${czasSlownie(B.min)}.`; if (trafione) konfetti(el); dalej(4200);
            }; }) };
    }

    // --- Gazeta z nagłówkiem o Tobie
    const naglowek = d.sale[0].min / d.minuty > .5 ? `${duzaLitera(nazwaSali(top.nr))} bez dnia wolnego!` : ileDni >= 15 ? `${ileDni} dni i ani kroku w tył!` : d.najdluzsza.min >= 120 ? 'Maraton w murach szkoły!' : 'Muzyka słyszana na korytarzu!';
    E.gazeta = { id: 'gazeta', tlo: 'var(--m3)', tusz: 'var(--t3)', pismo: 'Abril Fatface', czas: 11500, html: `<article class="gazeta"><header><b>Kurier Solnej</b><p><span>${duzaLitera(MIESIACE[m])} ${rok}</span><span>Wydanie dla: ${ucieczkaHtml(imie)}</span></p></header><h2>${ucieczkaHtml(naglowek)}</h2><div class="lamy"><p>${liczbaPL(d.minuty)} ${odmiana(d.minuty, 'minuta', 'minuty', 'minut')} w ${ileDni} ${odmiana(ileDni, 'dzień', 'dni', 'dni')}. Takie liczby podaje zeszyt portierni.</p><figure><svg viewBox="0 0 360 170" aria-hidden="true">${RYSUNKI[instrument]()}</svg></figure><p><b>Sport.</b> Najdłuższy bieg bez przerwy: ${czasSlownie(d.najdluzsza.min)}.</p><p><b>Ogłoszenia.</b> Zaginął wolny czas. Ostatnio widziany: ${ucieczkaHtml(nazwaSali(top.nr))}.</p></div></article>`, start: () => { efekt('ruch', 'skos'); } };

    // --- Zdrapka z celem na następny miesiąc
    const cel = Math.max(30, Math.ceil(d.minuty * 1.1 / 30) * 30), nast = (m + 1) % 12;
    E.zdrapka = { id: 'zdrapka', tlo: 'var(--m1)', tusz: 'var(--t1)', pismo: 'Bungee', czas: 0, html: `<h2 class="duzy">Zdrap cel na ${MIESIACE[nast]}</h2><div class="zdrapka"><div class="pod-spodem"><small>Cel na ${MIESIACE[nast]}</small><b>${czasSlownie(cel)}</b><small>O krok dalej niż w ${MIESIACU[m]}</small></div><canvas aria-hidden="true"></canvas></div><p class="pozniej" aria-live="polite" style="--po:1.100s">Pocieraj palcem po srebrnym polu.</p><button type="button" class="wr-btn odkryj">Odkryj od razu</button>`,
        start: (el, dalej) => {
            const c = el.querySelector('canvas'), x = c.getContext('2d', { willReadFrequently: true }), b = el.querySelector('.odkryj'), W = c.width = c.clientWidth, H = c.height = c.clientHeight; let ost = null, gotowe = false, ruchy = 0;
            const g = x.createLinearGradient(0, 0, W, H); ['#c9ccd2', '#f4f5f7', '#b6bac2', '#e4e6ea', '#a9adb6'].forEach((k, i) => g.addColorStop(i / 4, k)); x.fillStyle = g; x.fillRect(0, 0, W, H);
            x.fillStyle = 'rgba(0,0,0,.13)'; for (let i = 0; i < 40; i++) x.fill(new Path2D(gwiazda((i % 8 + (Math.floor(i / 8) % 2) * .5 + .3) * W / 8, (Math.floor(i / 8) + .5) * H / 5, 9)));
            x.globalCompositeOperation = 'destination-out'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = Math.max(26, W * .085);
            const tekst = el.querySelector('.pozniej'), koniec = () => { if (gotowe) return; gotowe = true; c.classList.add('zdarta'); b.disabled = true; tekst.innerText = `Do zobaczenia za miesiąc. Sprawdzimy, jak poszło!`; efekt('brawo'); zadrzyj([30, 40, 90]); konfetti(el); dalej(5000); };
            const punkt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
            c.onpointerdown = e => { e.stopPropagation(); if (gotowe) return; ost = punkt(e); try { c.setPointerCapture(e.pointerId); } catch (z) { /* Palec już oderwany. */ } };
            c.onpointermove = e => {
                if (!ost || gotowe) return; e.stopPropagation(); const p = punkt(e); x.beginPath(); x.moveTo(...ost); x.lineTo(p[0] + .1, p[1]); x.stroke();
                // Poszarpane brzegi, jak od monety.
                for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, s = x.lineWidth * (.45 + Math.random() * .22); kolo2(x, p[0] + Math.cos(a) * s, p[1] + Math.sin(a) * s, 1.5 + Math.random() * 3); }
                ost = p;
                if (++ruchy % 5) return; efekt('drap'); if (ruchy % 10 === 0) zadrzyj(6);
                const px = x.getImageData(0, 0, W, H).data; let puste = 0, razem = 0; for (let i = 3; i < px.length; i += 4 * 97) { razem++; if (px[i] < 90) puste++; }
                const ile = puste / razem; if (ile > .82) koniec(); else if (ile > .25) tekst.innerText = ile > .6 ? 'Jeszcze rogi i gotowe.' : 'Dobrze idzie, zdrapuj dalej.';
            };
            c.onpointerup = c.onpointercancel = e => { e.stopPropagation(); ost = null; };
            b.onclick = koniec;
        } };
    return E;
}
// Cały dzień w kilka sekund. p rośnie od 0 (świt) do 1 (noc), t to sekundy, więc promienie i gwiazdy żyją dalej.
const NIEBA = [[0, '#86a8e6', '#ffc79a'], [.18, '#6fbff5', '#ffeecb'], [.4, '#3b9ff0', '#c9ecfb'], [.5, '#79aee2', '#ffe7ad'], [.59, '#f0a062', '#ffd98f'], [.68, '#8b4a93', '#ff7d45'], [.8, '#2c2764', '#94477c'], [1, '#080d2b', '#2a3a74']];
function rysujNiebo(x, t, p, W, H, ziemia) {
    const i = Math.max(0, NIEBA.findIndex((n, j) => j && p <= n[0]) - 1), [a, g0, d0] = NIEBA[i], [b, g1, d1] = NIEBA[i + 1], s = (p - a) / (b - a), gora = zmieszaj(g0, g1, s), dol = zmieszaj(d0, d1, s);
    const hor = H * .6, R = Math.min(W * .13, H * .085), noc = lagodnie(odcinek(p, .66, .95));
    let g = x.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, gora); g.addColorStop(1, dol); x.fillStyle = g; x.fillRect(0, 0, W, hor + 60);
    // Gwiazdy
    if (noc > 0) { x.fillStyle = '#fff'; for (let n = 0; n < 70; n++) { x.globalAlpha = noc * (.35 + .65 * Math.sin(t * (1 + rozrzut(n, 4)) + n) ** 2); kolo2(x, rozrzut(n, 1) * W, rozrzut(n, 2) * hor * .92, .6 + rozrzut(n, 3) * 1.5); } x.globalAlpha = 1; }
    // Słońce: przy horyzoncie duże i czerwone, w górze mniejsze i żółte
    const q = odcinek(p, 0, .76), luk = Math.sin(Math.PI * q);
    if (q < 1) {
        const nisko = 1 - luk, sx = W * (.5 - .36 * Math.cos(Math.PI * q)), sy = hor + R * 1.5 - luk * (hor + R * 1.5 - H * .2), r = R * (1 + .3 * nisko), kol = zmieszaj('#ffd52e', '#ff4b1f', Math.pow(nisko, 1.3)), jasny = zmieszaj('#fffbe0', '#ffb347', nisko);
        g = x.createRadialGradient(sx, sy, r * .5, sx, sy, r * 4.6); g.addColorStop(0, kol + 'b0'); g.addColorStop(.35, kol + '4a'); g.addColorStop(1, kol + '00'); x.fillStyle = g; x.fillRect(0, 0, W, hor + 60);
        x.save(); x.translate(sx, sy); x.rotate(t * .16); x.fillStyle = kol;
        for (let n = 0; n < 16; n++) { const dl = r * ((n % 2 ? 1.62 : 1.95) + .09 * Math.sin(t * 2.4 + n * 1.9)), w = r * (n % 2 ? .1 : .15); x.globalAlpha = .9 - .45 * nisko; x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(r * 1.2, -w); x.quadraticCurveTo(dl, -w * .2, dl, 0); x.quadraticCurveTo(dl, w * .2, r * 1.2, w); x.closePath(); x.fill(); }
        x.restore();
        g = x.createRadialGradient(sx - r * .25, sy - r * .3, 0, sx, sy, r); g.addColorStop(0, jasny); g.addColorStop(1, kol); x.fillStyle = g; kolo2(x, sx, sy, r);
    }
    // Księżyc z kraterami, oświetlony z jednej strony
    const mk = lagodnie(odcinek(p, .72, 1));
    if (mk > 0) {
        const mx = W * (.2 + .32 * mk), my = hor + R * 1.3 - mk * (hor + R * 1.3 - H * .23), r = R * 1.12;
        g = x.createRadialGradient(mx, my, r * .8, mx, my, r * 3.4); g.addColorStop(0, 'rgba(226, 232, 255, .42)'); g.addColorStop(1, 'rgba(226, 232, 255, 0)'); x.fillStyle = g; x.fillRect(0, 0, W, hor + 60);
        x.save(); x.beginPath(); x.arc(mx, my, r, 0, 6.2832); x.clip(); g = x.createRadialGradient(mx + r * .3, my - r * .3, r * .2, mx, my, r * 1.1); g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#d9d6c6'); x.fillStyle = g; x.fillRect(mx - r, my - r, 2 * r, 2 * r);
        x.fillStyle = 'rgba(120, 118, 110, .3)'; for (const [cx, cy, cr] of [[.36, -.3, .2], [.05, .3, .15], [.52, .28, .13], [.12, -.62, .1], [.7, -.08, .09], [-.2, -.1, .12]]) kolo2(x, mx + cx * r, my + cy * r, cr * r);
        x.fillStyle = zmieszaj(gora, dol, .3) + 'e6'; kolo2(x, mx - r * .72, my - r * .1, r * 1.08); x.restore();
        // Jedna spadająca gwiazda na zakończenie
        const sp = odcinek(t, 8, 8.9); if (sp > 0 && sp < 1) { const px = W * (.92 - .5 * sp), py = H * (.08 + .13 * sp); g = x.createLinearGradient(px, py, px + 80, py - 21); g.addColorStop(0, 'rgba(255, 255, 255, .95)'); g.addColorStop(1, 'rgba(255, 255, 255, 0)'); x.strokeStyle = g; x.lineWidth = 2.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 80, py - 21); x.stroke(); }
    }
    // Chmury łapią kolor nieba
    const chm = zmieszaj(zmieszaj('#ffffff', dol, odcinek(p, .45, .68) * .55), gora, noc * .82);
    x.fillStyle = chm; x.globalAlpha = .88 - .3 * noc;
    for (const [cx, cy, sk, v] of [[.1, .3, 1, .012], [.74, .4, .8, .016], [.46, .13, .62, .009]]) { const X = ((cx + t * v) % 1.3) * W - W * .12, Y = H * cy, c = W * .085 * sk; x.beginPath(); for (const [ox, oy, or] of [[0, 0, .8], [1.1, -.42, 1.1], [2.3, -.12, .9], [3.1, .12, .62]]) { x.moveTo(X + ox * c + or * c, Y + oy * c); x.arc(X + ox * c, Y + oy * c, or * c, 0, 6.2832); } x.roundRect ? x.roundRect(X - c * .8, Y, c * 4.5, c * .8, c * .4) : x.rect(X - c * .4, Y, c * 3.7, c * .75); x.fill(); }
    x.globalAlpha = 1;
    // Miasto na horyzoncie. Po zmroku w oknach zapalają się światła.
    const dom = zmieszaj(zmieszaj('#3f6f8f', '#7a3f5e', odcinek(p, .45, .68)), '#0b1030', noc);
    x.fillStyle = zmieszaj(dom, dol, .45); x.beginPath(); x.moveTo(0, hor); for (let n = 0; n <= 20; n++) x.lineTo(n * W / 20, hor - H * (.05 + .022 * Math.sin(n * .62 + 1) + .012 * Math.sin(n * 1.7))); x.lineTo(W, hor + 60); x.lineTo(0, hor + 60); x.fill();
    const N = 9, sz = W / N;
    for (let n = 0; n < N; n++) {
        const w = H * (.035 + .05 * rozrzut(n, 11)), X = n * sz, wieza = n === 6; x.fillStyle = dom; const h = wieza ? H * .1 : w; x.fillRect(X, hor - h, sz + 1, h + 40);
        if (wieza || rozrzut(n, 12) > .45) { x.beginPath(); x.moveTo(X - 2, hor - h + 1); x.lineTo(X + sz / 2, hor - h - (wieza ? H * .055 : H * .022)); x.lineTo(X + sz + 2, hor - h + 1); x.fill(); }
        for (let o = 0; o < 6; o++) { const oy = hor - h + H * .012 + Math.floor(o / 2) * H * .021; if (oy > hor - H * .008 || rozrzut(n * 7 + o, 13) < .3) continue; const sw = odcinek(p, .66 + .26 * rozrzut(n * 7 + o, 14), .7 + .26 * rozrzut(n * 7 + o, 14)); x.fillStyle = sw > 0 ? zmieszaj(dom, '#ffd873', sw) : zmieszaj(dom, '#ffffff', .16); x.fillRect(X + sz * (.24 + .34 * (o % 2)), oy, sz * .17, H * .011); }
    }
    x.fillStyle = ziemia; x.beginPath(); x.moveTo(0, hor + 4); x.quadraticCurveTo(W * .5, hor - H * .012, W, hor + 4); x.lineTo(W, H); x.lineTo(0, H); x.fill();
}

// Nutka, która wylatuje z instrumentu.
function nutka(el, n) {
    const s = document.createElement('i'); s.className = 'lecaca-nutka'; s.innerHTML = '<svg viewBox="0 0 24 24"><ellipse cx="8" cy="18" rx="5" ry="3.8" transform="rotate(-18 8 18)" fill="currentColor"/><path d="M12.500 17V3c1 3.500 6 3.500 6.500 8" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
    s.style.left = 12 + (n * 37 % 76) + '%'; el.appendChild(s);
    s.animate([{ transform: 'translateY(0) rotate(-12deg) scale(.4)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${(n * 53 % 60) - 30}px, -32cqh) rotate(18deg) scale(1.1)`, opacity: 0 }], { duration: 2100, easing: 'ease-out' }).onfinish = () => s.remove();
}

// Każdy ekran: kolory, czas trwania, treść i ewentualny ruch po wejściu.
function ekranyPodsumowania(d) {
    const m = +d.miesiac.slice(5) - 1, rok = +d.miesiac.slice(0, 4), imie = String(zalogowanyUczen.imie_nazwisko || '').trim().split(/\s+/)[0], ileDni = Object.keys(d.dni).length, idTypu = typGracza(d), typ = typMiesiaca(idTypu, m), temat = TEMATY[m];
    const dniMiesiaca = new Date(rok, m + 1, 0).getDate(), pierwszy = (new Date(rok, m, 1).getDay() + 6) % 7, naj = Math.max(...Object.values(d.dni));
    const szczyt = d.godziny.indexOf(Math.max(...d.godziny)), maxG = Math.max(...d.godziny), top = d.sale[0], ekrany = [], lista = Object.values(d.lista || {});
    const zmiana = d.poprzednio ? d.minuty - d.poprzednio : 0, duzo = d.sesje >= 4, godzin = Math.round(d.minuty / 60);

    const instrument = rozpoznajInstrument(probnyInstrument || String(zalogowanyUczen.instrument || '')), kurtyna = temat.wejscie === 'kurtyna';
    const N = noweEkrany(d, { m, rok, imie, instrument, lista, ileDni, top, godzin, duzo, dniMiesiaca }), dodaj = (...id) => id.forEach(x => { if (N[x]) ekrany.push(N[x]); });
    dodaj('zamek');
    ekrany.push({ id: 'powitanie', tlo: 'var(--m1)', tusz: 'var(--t1)', pismo: 'Style Script', czas: 12000, muzyka: 'wlasna', pada: true, odrazu: true, html: `<div class="scena-koncertu" aria-hidden="true"><svg viewBox="0 0 360 170">${RYSUNKI[instrument]()}</svg></div>
        ${kurtyna ? '<div class="kurtyna" aria-hidden="true"><i class="lewa"></i><i class="prawa"></i><b class="lambrekin"></b><u class="reflektor"></u></div>' : ''}
        <p class="maly" style="animation-delay:4.400s">${temat.witaj}</p><h2 class="olbrzym" style="--n:${imie.length + 1};--od:4.700s">${literki(imie + '!')}</h2><p class="pozniej" style="--po:6s">${temat.zdanie}</p><p class="podpowiedz">Stuknij albo przesuń w lewo, żeby iść dalej. Przytrzymaj, żeby zatrzymać.</p>`,
        start: el => {
            uciszMuzyke(.4); efekt('strojenie');
            if (!kurtyna) plotno(el, (x, t, W, H) => { const o = odcinek(t, 2, 4.3); if (o < 1) { x.save(); WEJSCIA[temat.wejscie](x, o, t, W, H, temat.k, temat.noc); x.restore(); } }, 'na-wierzchu');
            const g = [...el.querySelectorAll('.scena-koncertu .gra')], stan = wr;
            czekaj(el, 2000).then(() => efekt('ruch', temat.wejscie === 'morze' ? 'fala' : 'skos'));
            czekaj(el, 4300).then(() => { if (wr !== stan) return; grajPodklad(stan.m); let k = 0; klatki(el, 9000, p => { if (bezRuchu.matches || wr.szybko || !g.length) return; while (k * .03 <= p) rusz(g[k++ % g.length]); }); });
        } });
    dodaj('obsada');

    ekrany.push({ id: 'nabicie', muzyka: 'cisza', pismo: 'Anton', tlo: 'var(--noc)', tusz: '#fff', czas: 6400, html: `<div class="metronom" aria-hidden="true"><svg viewBox="0 0 200 230"><path d="M66 14H134L176 216H24Z" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/><path d="M38 164H162" stroke="currentColor" stroke-width="9"/><g class="wahadlo"><path d="M100 164V34" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><rect x="84" y="62" width="32" height="28" rx="7" fill="currentColor"/></g></svg><b>1</b></div><p class="sredni nabicie-tekst">Zbieramy Twoje klucze</p>`,
        start: el => {
            const cyfra = el.querySelector('.metronom b'), tekst = el.querySelector('.nabicie-tekst'), svg = el.querySelector('.wahadlo'), kolory = ['var(--noc)', 'var(--m2)', 'var(--m3)', 'var(--m1)'], tusze = ['#fff', 'var(--t2)', 'var(--t3)', 'var(--t1)'], napisy = ['Zbieramy Twoje klucze', 'Obchodzimy sale', 'Stroimy się', 'Uwaga'];
            let byl = -1;
            klatki(el, 6000, p => {
                const t = p * 4, takt = Math.min(3, Math.floor(t));
                svg.style.transform = `rotate(${(Math.cos(t * Math.PI) * 24).toFixed(2)}deg)`;
                if (takt === byl) return;
                byl = takt;
                cyfra.innerText = takt + 1; tekst.innerText = napisy[takt];
                el.style.background = kolory[takt]; el.style.color = tusze[takt]; efekt('tyk', takt ? 0 : 1);
                wrOkno().style.setProperty('--tusz', el.style.color);
                if (!bezRuchu.matches) cyfra.animate([{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
            });
        } });

    ekrany.push({ id: 'wstep', pada: true, tlo: 'var(--noc)', tusz: '#fff', pismo: 'Shrikhand', czas: 8000, html: `<div class="equ" aria-hidden="true">${ciag(18, i => `<i style="--i:${i};--h:${(.25 + .75 * Math.abs(Math.sin(i * 1.3 + 1))).toFixed(2)}"></i>`)}</div>
        <p class="maly">Oto Twój</p><div class="miesiac-pismo"><h2 class="olbrzym" style="--n:${MIESIACE[m].length}">${MIESIACE[m]}</h2></div>`,
        start: el => {
            // Nazwa miesiąca przymierza kolejne czcionki, coraz wolniej, aż znajdzie swoją.
            const h = el.querySelector('h2'), kroje = ['Bungee', 'Abril Fatface', 'VT323', 'Anton', 'Limelight', 'DynaPuff', 'Instrument Serif', 'Righteous', 'Unbounded', 'Style Script', 'Caveat Brush', 'Bodoni Moda', 'Shrikhand'], kolory = ['#fff', 'var(--m5)', 'var(--m3)', 'var(--m6)', 'var(--m2)', 'var(--m1)'];
            let byl = -1;
            klatki(el, 4200, p => {
                const i = Math.min(kroje.length - 1, Math.floor((1 - Math.pow(1 - p, 2)) * kroje.length)); if (i === byl) return; byl = i;
                h.style.fontFamily = `"${kroje[i]}"`; h.style.fontWeight = WAGA_PISMA[kroje[i]] || 400; h.style.color = kolory[i % 6];
                h.style.fontSize = ''; dopasujSlowo(h, .2); if (p < 1) efekt('licz', i / kroje.length); else efekt('odslona');
                if (i === kroje.length - 1 && !bezRuchu.matches) h.animate([{ transform: 'scale(1.35) rotate(-5deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2, 1.5, .4, 1)' });
            }, 900);
        } });


    dodaj('utwor');
    if (duzo && lista.length) ekrany.push({ id: 'pierwszy', pismo: 'Shrikhand', tlo: 'var(--m6)', tusz: 'var(--t6)', czas: 8500, html: `<div class="brelok" aria-hidden="true"><svg viewBox="0 0 220 420"><path d="M110 -20V74" stroke="currentColor" stroke-width="5"/><circle cx="110" cy="96" r="24" fill="none" stroke="currentColor" stroke-width="7"/><g transform="rotate(16 110 112)"><circle cx="110" cy="148" r="30" fill="none" stroke="currentColor" stroke-width="15"/><path d="M110 178V292M110 286H140M110 258H132" stroke="currentColor" stroke-width="15"/></g><g transform="rotate(-20 110 112)"><rect x="58" y="126" width="104" height="150" rx="22" fill="#fff"/><circle cx="110" cy="144" r="7" fill="var(--m6)"/><text x="110" y="${lista[0].nr.length > 4 ? 216 : 226}" text-anchor="middle" font-size="${lista[0].nr.length > 4 ? Math.min(20, 150 / lista[0].nr.length).toFixed(1) : 48}" font-weight="700" fill="var(--t6)">${ucieczkaHtml(lista[0].nr)}</text></g></svg></div>
        <p class="maly">Zaczęło się od tego klucza</p><h2 class="duzy mocny" style="--od:1.6s">${literki(`${lista[0].d} ${MIESIACA[m]}`)}</h2><p class="pozniej">Godzina ${godzinaZMinut(lista[0].g)}, ${ucieczkaHtml(nazwaSali(lista[0].nr))}. ${lista[0].min === 1 ? 'Pierwsza minuta' : `Pierwsze ${lista[0].min} ${odmiana(lista[0].min, 'minuta', 'minuty', 'minut')}`}.</p>` });

    if (duzo) {
        const maks = [10, 20, 40, 60, 100, 200, 400].find(x => x >= godzin * 1.35) || 800;
        ekrany.push({ id: 'strzal', pismo: 'Unbounded', tlo: 'var(--m2)', tusz: 'var(--t2)', czas: 0, html: `<h2 class="duzy">Ile godzin udało Ci się przegrać?</h2><div class="strzal"><output>${maks / 2}</output><input type="range" min="1" max="${maks}" value="${maks / 2}" aria-label="Twój strzał w godzinach"><button type="button" class="wr-btn">Sprawdź</button></div><p class="pozniej" aria-live="polite">Przesuń suwak i zobacz, jak blisko jesteś.</p>`,
            start: (el, dalej) => {
                const suwak = el.querySelector('input'), wynik = el.querySelector('output'), b = el.querySelector('button');
                const pokaz = () => { wynik.innerText = suwak.value; suwak.style.setProperty('--p', (suwak.value - 1) / (maks - 1)); };
                suwak.oninput = () => { pokaz(); efekt('licz', suwak.value / maks); }; pokaz();
                b.onclick = () => {
                    if (b.disabled) return;
                    b.disabled = suwak.disabled = true;
                    const roznica = godzin - suwak.value, blisko = Math.abs(roznica) <= Math.max(1, godzin * .1), tekst = el.querySelector('.pozniej');
                    tekst.innerText = 'Sprawdzamy w zeszycie portierni...'; efekt('werbel', 1.4);
                    klatki(el, 1500, p => { if (p < 1) return; tekst.innerText = blisko ? 'Prawie idealnie!' : roznica > 0 ? 'Więcej! Zobacz, ile.' : 'Trochę mniej. Zobacz, ile.'; efekt(blisko ? 'brawo' : 'pudlo'); if (blisko) konfetti(el); dalej(2200); });
                };
            } });
    }

    ekrany.push({ id: 'minuty', pismo: 'Unbounded', tlo: 'var(--m2)', tusz: 'var(--t2)', czas: 12500, html: `<div class="tarcza-zegara" aria-hidden="true"><svg viewBox="-110 -110 220 220"><circle r="106" fill="var(--t2)"/>${ciag(12, i => `<path d="M0 -94V${i % 3 ? -84 : -74}" transform="rotate(${i * 30})" stroke="var(--m2)" stroke-width="${i % 3 ? 5 : 9}" stroke-linecap="round"/>`)}<path class="wsk-g" d="M0 12V-48" stroke="var(--m2)" stroke-width="13" stroke-linecap="round"/><path class="wsk-m" d="M0 14V-72" stroke="var(--m2)" stroke-width="7" stroke-linecap="round"/><circle r="10" fill="var(--m2)"/></svg></div>
        <p class="maly">Razem w salach szkoły</p><h2 class="olbrzym liczba" style="--n:${Math.max(3, liczbaPL(d.minuty).length)}" data-licz="${d.minuty}">0</h2><p class="sredni">${odmiana(d.minuty, 'minuta', 'minuty', 'minut')} z instrumentem</p>
        <div class="porownania"><p>W tym czasie zabrzmi${porownaniaUtworow(d.minuty, m + rok).length > 1 ? ' na przykład' : ''}:</p>${porownaniaUtworow(d.minuty, m + rok).map(([ile, co], i) => `<p style="--i:${i}"><b>${ile}×</b><span>${co}</span></p>`).join('')}</div>`,
        start: el => {
            // Wskazówki idą równo z licznikiem i spokojnie zwalniają. Minutowa robi najwyżej cztery obroty, żeby nie migała.
            const g = el.querySelector('.wsk-g'), mi = el.querySelector('.wsk-m'), minG = Math.min(d.minuty, 720 + d.minuty % 720), minM = Math.min(d.minuty, 180 + d.minuty % 60);
            klatki(el, 3600, p => { const s = 1 - Math.pow(1 - p, 3); g.style.transform = `rotate(${(minG * .5 * s).toFixed(2)}deg)`; mi.style.transform = `rotate(${(minM * 6 * s).toFixed(2)}deg)`; }, 1100);
        } });

    dodaj('zamiast', 'poziom');
    ekrany.push({ id: 'dni', pismo: 'DynaPuff', tlo: 'var(--m3)', tusz: 'var(--t3)', czas: 10500, html: `<p class="maly">Dni z ćwiczeniem</p><h2 class="olbrzym liczba" style="--n:3" data-licz="${ileDni}">0</h2>
        <div class="kalendarz" aria-hidden="true">${ciag(pierwszy, () => '<span></span>')}${ciag(dniMiesiaca, i => { const min = d.dni['d' + (i + 1)] || 0; return `<span><i class="${min ? 'grane' : ''}" style="--i:${i};--s:${min ? (.5 + .5 * min / naj).toFixed(2) : .16}"></i></span>`; })}</div>
        <p class="pozniej" style="--po:4.800s">${d.seria >= 3 ? `Najdłuższa seria: ${d.seria} ${odmiana(d.seria, 'dzień', 'dni', 'dni')} z rzędu. Wolne weekendy jej nie przerywają.` : 'Im większe koło, tym dłużej trwało ćwiczenie.'}</p>`, start: el => { let n = 0; Object.keys(d.dni).map(x => +x.slice(1)).sort((a, b) => a - b).forEach(dz => klatki(el, 60, p => { if (p === 1 && !wr.szybko && !bezRuchu.matches) efekt('puk', n++); }, 1600 + dz * 85)); } });
    dodaj('gory');

    if (duzo) {
        const maxT = Math.max(...d.tydzien), dz = d.tydzien.indexOf(maxT);
        ekrany.push({ id: 'tydzien', pismo: 'Righteous', tlo: 'var(--d1)', tusz: 'var(--l1)', czas: 9500, html: `<p class="maly">Który dzień jest Twój?</p><div class="slupki" aria-hidden="true">${d.tydzien.map((t, i) => `<span class="${i === dz ? 'naj' : ''}" style="--i:${i};--s:${Math.max(.05, t / maxT).toFixed(3)}"><i></i><b>${['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'][i]}</b></span>`).join('')}</div>
            <h2 class="olbrzym" style="--n:${DNI_TYGODNIA[dz].length};--od:4s">${literki(DNI_TYGODNIA[dz])}</h2><p class="pozniej" style="--po:5s">${czasSlownie(maxT)} przez cały miesiąc.</p>` });
    }

    dodaj('puls');
    if (d.sale.length > 1) {
        const opcje = d.sale.slice(0, 3).sort((a, b) => a.nr.localeCompare(b.nr, 'pl', { numeric: true }));
        ekrany.push({ id: 'zgadnij', pismo: 'Bungee', tlo: 'var(--m4)', tusz: '#fff', czas: 0, html: `<h2 class="duzy">Zgadnij, gdzie grasz najwięcej</h2><div class="wybor">${opcje.map((s, i) => `<button type="button" style="--i:${i}" data-nr="${ucieczkaHtml(s.nr)}" class="${s.nr.length > 4 ? 'dluga' : ''}"><b>${ucieczkaHtml(s.nr)}</b></button>`).join('')}</div><p class="pozniej" id="wynik-zgadywania" aria-live="polite" style="--po:1.500s">Naciśnij klawisz.</p>`,
            start: (el, dalej) => el.querySelectorAll('.wybor button').forEach(b => b.onclick = () => {
                if (el.classList.contains('sprawdzane')) return;
                const trafione = b.dataset.nr === top.nr, tekst = el.querySelector('#wynik-zgadywania');
                el.classList.add('sprawdzane'); b.classList.add('wybrany');
                tekst.innerText = 'Hmm...'; efekt('werbel', 1.6);
                // Werbel: klawisze drżą, zanim zapali się właściwy.
                klatki(el, 1700, p => {
                    if (p < 1) return;
                    el.classList.add('zgadniete');
                    el.querySelector(`[data-nr="${CSS.escape(top.nr)}"]`).classList.add('dobry');
                    tekst.innerText = trafione ? 'Zgadza się!' : `Prawie. To ${nazwaSali(top.nr)}.`;
                    efekt(trafione ? 'brawo' : 'pudlo'); if (trafione) konfetti(el);
                    dalej(3200);
                });
            }) });
        if (duzo && d.sale.length > 2 && lista.length >= 5) ekrany.push({ id: 'wyscig', pismo: 'Faster One', tlo: 'var(--l4)', tusz: 'var(--d4)', czas: 12500, html: `<h2 class="duzy">Wyścig sal</h2><p class="sredni licznik-dni">1 ${MIESIACA[m]}</p><div class="tor">${d.sale.map(s => `<div><b class="${s.nr.length > 4 ? 'dluga' : ''}">${ucieczkaHtml(s.nr)}</b><span></span></div>`).join('')}</div><p class="pozniej" style="--po:9.500s">Wygrywa ${ucieczkaHtml(nazwaSali(top.nr))}. Razem ${d.ileSal} ${odmiana(d.ileSal, 'sala', 'sale', 'sal')}.</p>`,
            start: el => {
                const tory = [...el.querySelectorAll('.tor > div')], dzien = el.querySelector('.licznik-dni'), miejsca = tory.map((_, i) => i);
                klatki(el, 8000, p => {
                    const t = 1 + p * dniMiesiaca, sumy = d.sale.map(s => lista.filter(x => x.nr === s.nr).reduce((a, x) => a + x.min * Math.min(1, Math.max(0, t - x.d)), 0)), maks = Math.max(30, ...sumy);
                    dzien.innerText = `${Math.min(dniMiesiaca, Math.floor(t))} ${MIESIACA[m]}`;
                    const kolej = sumy.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
                    tory.forEach((tor, i) => {
                        const cel = kolej.indexOf(i);
                        miejsca[i] = p === 1 ? cel : miejsca[i] + (cel - miejsca[i]) * .14;
                        tor.style.transform = `translateY(${(miejsca[i] * 100).toFixed(1)}%)`;
                        tor.style.setProperty('--s', (.34 + .66 * sumy[i] / maks).toFixed(3));
                        tor.classList.toggle('lider', cel === 0);
                        tor.querySelector('span').innerText = czasSlownie(Math.round(sumy[i]));
                    });
                }, 900);
            } });
        else ekrany.push({ id: 'sale', pismo: 'Bungee', tlo: 'var(--l4)', tusz: 'var(--d4)', czas: 8000, html: `<h2 class="duzy">Twoje sale</h2><ol class="ranking">${d.sale.map((s, i) => `<li style="--i:${i};--s:${(.3 + .7 * s.min / top.min).toFixed(3)}"><b class="${s.nr.length > 4 ? 'dluga' : ''}">${ucieczkaHtml(s.nr)}</b><span>${czasSlownie(s.min)}</span></li>`).join('')}</ol><p class="pozniej">Razem ${d.ileSal} ${odmiana(d.ileSal, 'sala', 'sale', 'sal')}.</p>` });
    } else ekrany.push({ id: 'jedna', pismo: 'Bungee', tlo: 'var(--m4)', tusz: '#fff', czas: 7000, html: `<p class="maly">Cały miesiąc w jednym miejscu</p><h2 class="olbrzym" style="--n:${Math.max(3, top.nr.length)};--od:1.200s">${literki(top.nr, 4)}</h2><p class="pozniej" style="--po:2.600s">${czasSlownie(top.min)} i ani jednej zdrady.</p>` });

    dodaj('winda');
    const suma = d.godziny.reduce((a, b) => a + b, 0) || 1, przed15 = Math.round(d.godziny.slice(0, 15).reduce((a, b) => a + b, 0) / suma * 100);
    if (duzo) ekrany.push({ id: 'prawda', tlo: 'var(--l6)', tusz: 'var(--d6)', pismo: 'Anton', czas: 0, html: `<p class="maly">Prawda czy fałsz?</p><h2 class="duzy">Ponad połowę minut masz przed 15:00</h2><div class="polowki"><button type="button" data-o="1">Prawda</button><button type="button" data-o="0">Fałsz</button></div><p class="pozniej" aria-live="polite" style="--po:1.500s">Wybierz stronę.</p>`,
        start: (el, dalej) => el.querySelectorAll('.polowki button').forEach(b => b.onclick = async () => {
            if (el.classList.contains('wybrane')) return;
            const prawda = przed15 > 50, trafione = (b.dataset.o === '1') === prawda, tekst = el.querySelector('.pozniej');
            el.classList.add('wybrane'); b.classList.add('moje'); tekst.innerText = 'Liczymy godziny...'; efekt('werbel', 1.4);
            await czekaj(el, 1500);
            el.querySelector(`[data-o="${prawda ? 1 : 0}"]`).classList.add('dobra'); el.classList.add('wiadomo');
            tekst.innerText = `${trafione ? 'Tak jest!' : 'Niespodzianka!'} Przed 15:00 masz ${przed15}% minut.`;
            efekt(trafione ? 'brawo' : 'pudlo'); if (trafione) konfetti(el);
            dalej(3600);
        }) });


    ekrany.push({ id: 'godziny', pismo: 'Limelight', tlo: 'var(--m5)', tusz: 'var(--t5)', czas: 9500, html: `<p class="maly">Twoja pora</p><div class="zegar"><svg viewBox="-150 -150 300 300" aria-hidden="true">${ciag(24, g => `<g transform="rotate(${g * 15})"><path style="--i:${g}" pathLength="1" d="M0 -74V${-(80 + 62 * d.godziny[g] / maxG).toFixed(1)}" stroke="currentColor" stroke-width="13" stroke-linecap="round" opacity="${d.godziny[g] ? 1 : .2}"/></g>`)}</svg><h2>${szczyt}:00</h2></div>
        <p class="pozniej" style="--po:4.700s">Między ${szczyt}:00 a ${szczyt + 1}:00 masz na koncie najwięcej minut.</p>` });

    dodaj('slonce');
    ekrany.push({ id: 'najdluzsza', pismo: 'Monoton', tlo: 'var(--m1)', tusz: 'var(--t1)', czas: 10500, html: `<svg class="spirala" viewBox="-150 -150 300 300" aria-hidden="true"><path pathLength="1" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="${(() => { const obr = Math.min(9, 2 + d.najdluzsza.min / 30); let s = ''; for (let i = 0; i <= obr * 40; i++) { const a = i / 40 * 6.2832, r = 10 + 134 * i / (obr * 40); s += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); } return s; })()}"/></svg>
        <p class="maly">Najdłuższe ćwiczenie</p><h2 class="duzy mocny" style="--od:3.400s">${literki(czasSlownie(d.najdluzsza.min))}</h2><p class="pozniej" style="--po:4.900s">${d.najdluzsza.dzien} ${MIESIACA[m]}, ${ucieczkaHtml(nazwaSali(d.najdluzsza.sala))}</p>` });

    dodaj('pojedynek');
    // Płyta z największymi hitami: pięć najdłuższych ćwiczeń jako utwory.
    if (duzo && lista.length >= 4) {
        const hity = [...lista].sort((a, b) => b.min - a.min).slice(0, 5);
        ekrany.push({ id: 'plyta', tlo: 'var(--m3)', tusz: 'var(--t3)', pismo: 'Righteous', czas: 11500, html: `<div class="gramofon" aria-hidden="true"><svg class="winyl" viewBox="-150 -150 300 300"><circle r="148" fill="#0b0b0b"/>${ciag(14, i => `<circle r="${62 + i * 6}" fill="none" stroke="#fff" stroke-width="1" opacity="${i % 3 ? .16 : .32}"/>`)}<path d="M0 0L-60 -135A148 148 0 0 1 -20 -146Z M0 0L60 135A148 148 0 0 1 20 146Z" fill="#fff" opacity=".13"/><circle r="50" fill="var(--m2)"/><g transform="scale(.32)" color="var(--t2)">${EMBLEMATY[idTypu]('currentColor')}</g></svg><svg class="ramie" viewBox="0 0 120 260"><path d="M86 34V170L44 232" fill="none" stroke="var(--m2)" stroke-width="10" stroke-linejoin="round"/><path d="M52 214L22 250" stroke="var(--m2)" stroke-width="24"/><circle cx="86" cy="34" r="26" fill="var(--t3)"/><circle cx="86" cy="34" r="10" fill="var(--m2)"/></svg></div>
            <h2 class="duzy">Największe hity</h2><ol class="utwory">${hity.map((u, i) => `<li style="--i:${i}"><b>${i + 1}</b><span>${u.d} ${MIESIACA[m]}, ${ucieczkaHtml(nazwaSali(u.nr))}</span><em>${godzinaZMinut(u.min)}</em></li>`).join('')}</ol>` });
    }


    // Porównanie pokazujemy tylko wtedy, gdy jest miłe.
    if (d.percentyl >= 50) ekrany.push({ id: 'tlum', pismo: 'Instrument Serif', tlo: 'var(--l5)', tusz: 'var(--d5)', czas: 9500, html: `<div class="tlum" aria-hidden="true">${ciag(100, i => `<i class="${i < d.percentyl ? 'mniej' : i === d.percentyl || (d.percentyl === 100 && i === 99) ? 'ty' : ''}" style="--i:${i}"></i>`)}</div><h2 class="duzy">Więcej minut niż <span class="liczba" data-licz="${d.percentyl}">0</span>% osób</h2><p class="pozniej" style="--po:4.600s">Wśród uczniów, którzy ćwiczyli w ${MIESIACU[m]}.</p>` });

    const paczki = paczkiZKartami(d);
    ekrany.push({ id: 'paczki', tlo: 'var(--noc)', tusz: '#fff', pismo: 'Bungee', czas: 0, html: `<h2 class="duzy">${paczki.length > 1 ? 'Trzy paczki dla Ciebie' : 'Paczka dla Ciebie'}</h2><div class="stol"></div><p class="pozniej" aria-live="polite" style="--po:1.200s">${paczki.length > 1 ? 'Wybierz pierwszą.' : 'Przeciągnij palcem po pasku, żeby rozerwać.'}</p>`, start: (el, dalej) => { otwieraniePaczek(el, dalej, paczki, MIESIACE[m]); } });


    if (duzo) {
        const [wiek, powod] = wiekCwiczeniowy(d, ileDni);
        ekrany.push({ id: 'wiek', pismo: 'Abril Fatface', tlo: 'var(--m1)', tusz: 'var(--t1)', czas: 9500, html: `<p class="maly">Twój wiek ćwiczeniowy</p><div class="beben" aria-label="${wiek}">${[...String(wiek)].map((c, i) => `<span aria-hidden="true"><i style="--i:${i};--c:${+c + 20}">${ciag(30, k => `<b>${k % 10}</b>`)}</i></span>`).join('')}</div><p class="sredni" style="animation-delay:4.300s">${odmiana(wiek, 'rok', 'lata', 'lat')}</p><p class="pozniej" style="--po:4.900s">${powod} To żart, ale policzony z Twoich godzin.</p>` });

        dodaj('gazeta');
        const blyski = [[`${liczbaPL(d.minuty)}`, odmiana(d.minuty, 'minuta', 'minuty', 'minut'), 'var(--m2)', 'var(--t2)'], [String(ileDni), odmiana(ileDni, 'dzień', 'dni', 'dni'), 'var(--m3)', 'var(--t3)'], [top.nr, 'Twoja sala', 'var(--m4)', '#fff'], [`${szczyt}:00`, 'Twoja pora', 'var(--m5)', 'var(--t5)'], ['A razem?', 'Złóżmy z tego utwór', 'var(--noc)', '#fff']];
        ekrany.push({ id: 'blyski', pismo: 'Anton', tlo: blyski[0][2], tusz: blyski[0][3], czas: 7400, html: '<h2 class="blysk"></h2><p class="sredni"></p>',
            start: el => {
                const duze = el.querySelector('h2'), male = el.querySelector('p'); let byl = -1;
                klatki(el, 7000, p => {
                    const i = Math.min(4, Math.floor(p * 5.6)); if (i === byl) return; byl = i;
                    const [a, b, tlo, tusz] = blyski[i]; efekt('ruch', ['kolo', 'skos', 'romb', 'fala', 'drzwi'][i]);
                    duze.innerText = a; male.innerText = b; el.style.background = tlo; el.style.color = tusz; wrOkno().style.setProperty('--tusz', tusz);
                    const kr = ['Unbounded', 'DynaPuff', 'Bungee', 'Limelight', 'Style Script'][i]; duze.style.fontFamily = `"${kr}"`; duze.style.fontWeight = WAGA_PISMA[kr] || 400; duze.style.fontSize = ''; dopasujSlowo(duze, .3);
                    if (!bezRuchu.matches) duze.animate([{ transform: `translateX(${i % 2 ? -70 : 70}%) skewX(${i % 2 ? 16 : -16}deg)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)' });
                });
            } });
    }

    ekrany.push({ id: 'typ', muzyka: 'cisza', pismo: typ[5], tlo: 'var(--noc)', tusz: '#fff', czas: 14500, html: `<div class="typ-tlo" style="background:${typ[2]}"></div><svg class="losowanie" viewBox="-130 -130 260 260" aria-hidden="true"><path fill="currentColor"/></svg><svg class="emblemat" viewBox="-130 -130 260 260" aria-hidden="true">${EMBLEMATY[idTypu]('currentColor')}</svg><p class="maly">Gdyby Twój miesiąc był utworem</p><div class="typ-nazwa"><p class="olbrzym szukanie" aria-hidden="true"></p><h2 class="olbrzym" style="--n:${typ[0].length}">${literki(typ[0])}</h2></div><p class="pozniej" style="--po:1.500s">${typ[1]}</p>`,
        start: el => {
            const id = Object.keys(TYPY).filter(x => x !== idTypu).sort(() => Math.random() - .5), kolej = [...id, idTypu], sciezka = el.querySelector('.losowanie path'), nazwa = el.querySelector('.szukanie'); let byl = -1;
            klatki(el, 5200, p => {
                // Losowanie zwalnia jak koło fortuny.
                const t = (1 - Math.pow(1 - p, 2.1)) * (kolej.length - 1), i = Math.min(kolej.length - 2, Math.floor(t)), u = t - i, gl = u * u * (3 - 2 * u);
                sciezka.setAttribute('d', sylwetka(kolej[i], kolej[i + 1], gl));
                sciezka.style.transform = `rotate(${(p * 200).toFixed(1)}deg)`;
                const teraz = u > .5 ? i + 1 : i;
                if (teraz !== byl && p < 1) { byl = teraz; const T = typMiesiaca(kolej[teraz], m); efekt('licz', teraz / kolej.length); nazwa.innerText = T[0]; nazwa.style.fontFamily = `"${T[5]}"`; nazwa.style.fontWeight = WAGA_PISMA[T[5]] || 400; nazwa.style.fontSize = ''; dopasujSlowo(nazwa, .24); el.querySelector('.losowanie').style.color = jasnosc(T[2]) < .19 ? zmieszaj(T[2], '#ffffff', .6) : T[2]; }
                if (p < 1) return;
                el.classList.add('odkryte'); el.style.color = typ[3]; wrOkno().style.setProperty('--tusz', typ[3]);
                konfetti(el); efekt('odslona'); czekaj(el, 900).then(() => grajPodklad(m));
            }, 1200);
        } });

    ekrany.push({ id: 'paragon', pismo: 'VT323', tlo: 'var(--m4)', tusz: '#fff', czas: 11500, html: `<div class="drukarka"><div class="papier"><p><b>Samorząd Solnej</b><span>${MIESIACE[m]} ${rok}</span></p><hr>${d.sale.map(s => `<p><span>${ucieczkaHtml(duzaLitera(nazwaSali(s.nr)))}</span><span>${s.min} min</span></p>`).join('')}${d.ileSal > d.sale.length ? `<p><span>Inne sale</span><span>${d.minuty - d.sale.reduce((a, s) => a + s.min, 0)} min</span></p>` : ''}<hr><p class="suma"><b>Razem</b><b>${liczbaPL(d.minuty)} min</b></p><p><span>Do zapłaty</span><span>0,00 zł</span></p><hr><p class="srodek">Dziękujemy za ćwiczenie. Zapraszamy ponownie!</p><div class="kreski" aria-hidden="true">${ciag(34, i => `<i style="flex:${1 + (i * 7) % 4}"></i>`)}</div></div></div>`, start: el => { czekaj(el, 800).then(() => { if (!wr.szybko) efekt('druk'); }); } });
    dodaj('zdrapka');

    ekrany.push({ id: 'final', tlo: 'var(--noc)', tusz: '#fff', pismo: 'Shrikhand', czas: 0, html: `<div class="podglad"><img alt="Baner z podsumowaniem: ${liczbaPL(d.minuty)} minut, ${ileDni} dni, ${ucieczkaHtml(nazwaSali(top.nr))}, ${typ[0]}"></div>
        <div class="wybory"><div class="wybor-banera" role="group" aria-label="Wygląd banera">${Object.entries(STYLE_BANERA).map(([k, s]) => `<button type="button" data-styl="${k}">${s}</button>`).join('')}</div><div class="wybor-banera" role="group" aria-label="Format banera">${Object.entries(FORMATY_BANERA).map(([k, f]) => `<button type="button" data-format="${k}"><i style="aspect-ratio:${f[1]}/${f[2]}"></i>${f[0]}</button>`).join('')}</div></div>
        <div class="final-akcje"><button type="button" class="wr-btn" data-akcja="udostepnij">Udostępnij</button><button type="button" class="wr-btn cicha" data-akcja="zapisz">Zapisz</button><button type="button" class="wr-btn cicha" data-akcja="kopiuj">Kopiuj</button></div>
        <div class="final-dol"><button type="button" data-akcja="imie" aria-pressed="true">Ukryj imię</button><button type="button" data-akcja="od-nowa">Od początku</button></div>`,
        start: el => {
            const wybor = { styl: 'plakat', format: 'relacja', imie: true }, zapas = {}, obraz = el.querySelector('img'), q = a => el.querySelector(`[data-akcja="${a}"]`);
            let teraz = null, kolejka = 0;
            const pokaz = async () => {
                const klucz = Object.values(wybor).join(), moj = ++kolejka;
                el.querySelectorAll('[data-styl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.styl === wybor.styl));
                el.querySelectorAll('[data-format]').forEach(b => b.setAttribute('aria-pressed', b.dataset.format === wybor.format));
                q('imie').innerText = wybor.imie ? 'Ukryj imię' : 'Pokaż imię'; q('imie').setAttribute('aria-pressed', !wybor.imie);
                ['udostepnij', 'zapisz', 'kopiuj'].forEach(a => { q(a).disabled = true; });
                if (!zapas[klucz]) { const plik = await banerDoUdostepnienia(d, wybor.imie ? imie : '', typ, idTypu, wybor.styl, wybor.format); zapas[klucz] = { plik, adres: URL.createObjectURL(plik) }; }
                if (moj !== kolejka || !el.isConnected) return;
                teraz = zapas[klucz];
                obraz.onload = () => {
                    const pierwszy = !el.classList.contains('gotowe');
                    el.classList.add('gotowe');
                    if (pierwszy) konfetti(el); else efekt('pstryk');
                    if (!bezRuchu.matches) obraz.animate(pierwszy ? [{ transform: 'translateY(60%) rotate(-14deg) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }] : [{ transform: 'rotateY(80deg) scale(.9)' }, { transform: 'none' }], { duration: pierwszy ? 1000 : 520, easing: 'cubic-bezier(.16, 1, .3, 1)' });
                };
                obraz.src = teraz.adres;
                ['udostepnij', 'zapisz', 'kopiuj'].forEach(a => { q(a).disabled = false; });
            };
            const nazwa = () => `moj-${usunPolskieZnaki(MIESIACE[m])}-${wybor.styl}-${wybor.format}.png`;
            const zapisz = () => { const a = document.createElement('a'); a.href = teraz.adres; a.download = nazwa(); a.click(); };
            const potwierdz = (b, t) => { const stary = b.dataset.napis || (b.dataset.napis = b.innerText); b.innerText = t; setTimeout(() => { b.innerText = stary; }, 1800); };
            el.querySelectorAll('[data-styl]').forEach(b => { b.onclick = () => { wybor.styl = b.dataset.styl; pokaz(); }; });
            el.querySelectorAll('[data-format]').forEach(b => { b.onclick = () => { wybor.format = b.dataset.format; pokaz(); }; });
            q('imie').onclick = () => { wybor.imie = !wybor.imie; pokaz(); };
            q('od-nowa').onclick = () => pokazEkranPodsumowania(wr.ekrany.findIndex(e => e.id === 'powitanie'));
            q('zapisz').onclick = () => { zapisz(); potwierdz(q('zapisz'), 'Zapisano'); };
            if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) q('kopiuj').style.display = 'none';
            else q('kopiuj').onclick = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': teraz.plik })]); potwierdz(q('kopiuj'), 'Skopiowano'); } catch (e) { potwierdz(q('kopiuj'), 'Nie udało się'); } };
            q('udostepnij').onclick = async () => {
                const f = new File([teraz.plik], nazwa(), { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { /* Osoba zamknęła okno udostępniania. */ } return; }
                zapisz(); potwierdz(q('udostepnij'), 'Zapisano plik');
            };
            pokaz();
            efekt('oklaski');
        } });
    ekrany.forEach(e => { if (!['paragon', 'typ', 'powitanie', 'strzal'].includes(e.id)) e.pismo = pismoMiesiaca(e.pismo, m); });
    return ekrany;
}
const wrOkno = () => document.getElementById('podsumowanie');
// Zmniejsza lub zwiększa słowo tak, żeby wypełniło szerokość ekranu.
function dopasujSlowo(o, wys) {
    const r = wrOkno().querySelector('.wr-ramka');
    o.style.fontSize = Math.floor(Math.min(r.clientWidth * .46, r.clientHeight * wys, parseFloat(getComputedStyle(o).fontSize) * r.clientWidth * .86 / Math.max(1, o.offsetWidth))) + 'px';
}

// ===== Banery do udostępniania: trzy wyglądy, każdy w trzech formatach =====
const STYLE_BANERA = { plakat: 'Plakat', bilet: 'Bilet', plyta: 'Płyta' };
const FORMATY_BANERA = { relacja: ['Relacja', 1080, 1920], post: ['Post', 1080, 1350], baner: ['Baner', 1920, 1080] };
async function banerDoUdostepnienia(d, imie, typ, idTypu, styl, format) {
    await wczytajCzcionki();
    const [, W, H] = FORMATY_BANERA[format], c = document.createElement('canvas'), x = c.getContext('2d'), m = +d.miesiac.slice(5) - 1, rok = d.miesiac.slice(0, 4), poziom = W > H;
    const [, , TLO, TUSZ] = typ, ileDni = Object.keys(d.dni).length, systemowa = getComputedStyle(document.body).fontFamily, top = d.sale[0];
    c.width = W; c.height = H;
    // Pisze tekst najwyżej tak szeroki jak maks i oddaje użyty rozmiar.
    const pisz = (t, px, py, rozmiar, { maks = W - 130, pismo = '', kolor, wyr = 'left', waga, zejscie } = {}) => {
        x.textAlign = wyr; if (kolor) x.fillStyle = kolor;
        const ustaw = r => { x.font = pismo ? `${WAGA_PISMA[pismo] || 400} ${r}px "${pismo}", ${systemowa}` : `${waga || 600} ${r}px ${systemowa}`; try { x.letterSpacing = pismo ? '0px' : `${(-r * .02).toFixed(1)}px`; } catch (e) { /* Starsze Safari. */ } };
        ustaw(rozmiar); const s = x.measureText(t).width; if (s > maks) { rozmiar = Math.floor(rozmiar * maks / s); ustaw(rozmiar); }
        // Ogonki liter (na przykład „j” w Fantazji) nie mogą wejść na liczby pod tytułem.
        const ogon = x.measureText(t).actualBoundingBoxDescent; if (zejscie && ogon > zejscie) { rozmiar = Math.floor(rozmiar * zejscie / ogon); ustaw(rozmiar); }
        x.fillText(t, px, py); return rozmiar;
    };
    const znak = async (kolor, sx, sy, r, alfa = 1) => {
        const o = new Image(), px = Math.round(r * 2);
        o.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-130 -130 260 260">${EMBLEMATY[idTypu](kolor)}</svg>`);
        try { await o.decode(); x.globalAlpha = alfa; x.drawImage(o, sx - r, sy - r, r * 2, r * 2); } catch (e) { /* Bez znaku baner nadal jest czytelny. */ } x.globalAlpha = 1;
    };
    const prost = (px, py, w, h, r) => { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); };
    const liczby = [[liczbaPL(d.minuty), odmiana(d.minuty, 'minuta', 'minuty', 'minut') + ' ćwiczenia'], [String(ileDni), odmiana(ileDni, 'dzień', 'dni', 'dni') + ' z instrumentem'], [top.nr, 'ulubiona sala'], [godzinaZMinut(d.najdluzsza.min), 'najdłużej bez przerwy']];
    const siatka = (px, py, szer, wys, rozmiar, kolor) => liczby.forEach(([a, b], i) => { const kx = px + (i % 2) * szer, ky = py + Math.floor(i / 2) * wys; pisz(a, kx, ky, rozmiar, { maks: szer - 40, pismo: 'Unbounded', kolor }); pisz(b, kx, ky + rozmiar * .52, Math.round(rozmiar * .4), { maks: szer - 40, kolor }); });
    const data = `${duzaLitera(MIESIACE[m])} ${rok}`, podpis = imie ? `${imie}, ${MIESIACE[m]} ${rok}` : data;

    if (styl === 'plakat') {
        x.fillStyle = TLO; x.fillRect(0, 0, W, H);
        if (poziom) {
            await znak(TUSZ, 1440, 540, 560);
            pisz(podpis, 80, 150, 54, { kolor: TUSZ, maks: 860 });
            pisz(typ[0], 72, 470, 300, { pismo: typ[5], kolor: TUSZ, maks: 860, zejscie: 130 });
            siatka(80, 690, 440, 190, 92, TUSZ);
            pisz('Samorząd Solnej', W - 60, H - 48, 32, { kolor: TUSZ, wyr: 'right' });
        } else {
            const r = H > 1500 ? 510 : 340;
            await znak(TUSZ, H > 1500 ? W / 2 : W - r - 40, r + (H > 1500 ? 60 : 30), r);
            const y = H > 1500 ? 1390 : 900;
            pisz(podpis, 70, y - (H > 1500 ? 260 : 210), 56, { kolor: TUSZ, maks: 940 });
            pisz(typ[0], 62, y, 290, { pismo: typ[5], kolor: TUSZ, maks: 950, zejscie: H > 1500 ? 88 : 70 });
            siatka(70, y + (H > 1500 ? 170 : 140), 490, H > 1500 ? 170 : 150, H > 1500 ? 98 : 84, TUSZ);
            pisz('Samorząd Solnej', 70, H - 46, 32, { kolor: TUSZ });
        }
    } else if (styl === 'bilet') {
        x.fillStyle = TLO; x.fillRect(0, 0, W, H);
        await znak(TUSZ, W / 2, H / 2, Math.max(W, H) * .62, .1);
        // Bilet z wycięciami na linii oderwania.
        const bw = poziom ? 1640 : 900, bh = poziom ? 760 : H > 1500 ? 1560 : 1190, r = 44, wc = 38;
        x.save(); x.translate(W / 2, H / 2); x.rotate(poziom ? -.025 : -.035); x.translate(-bw / 2, -bh / 2);
        const linia = poziom ? bw * .73 : bh * .735;
        x.save(); x.shadowColor = 'rgba(0,0,0,.28)'; x.shadowBlur = 60; x.shadowOffsetY = 26; x.fillStyle = '#fff'; x.beginPath();
        x.moveTo(r, 0);
        if (poziom) { x.lineTo(linia - wc, 0); x.arc(linia, 0, wc, Math.PI, 0, true); }
        x.lineTo(bw - r, 0); x.arcTo(bw, 0, bw, r, r);
        if (!poziom) { x.lineTo(bw, linia - wc); x.arc(bw, linia, wc, -Math.PI / 2, Math.PI / 2, true); }
        x.lineTo(bw, bh - r); x.arcTo(bw, bh, bw - r, bh, r);
        if (poziom) { x.lineTo(linia + wc, bh); x.arc(linia, bh, wc, 0, Math.PI, true); }
        x.lineTo(r, bh); x.arcTo(0, bh, 0, bh - r, r);
        if (!poziom) { x.lineTo(0, linia + wc); x.arc(0, linia, wc, Math.PI / 2, -Math.PI / 2, true); }
        x.lineTo(0, r); x.arcTo(0, 0, r, 0, r); x.closePath(); x.fill(); x.restore();
        const C = '#0b0b0b', S = '#5c5c63', pad = 70;
        x.strokeStyle = '#b9b9bf'; x.lineWidth = 5; x.setLineDash([4, 20]); x.lineCap = 'round'; x.beginPath();
        if (poziom) { x.moveTo(linia, 60); x.lineTo(linia, bh - 60); } else { x.moveTo(60, linia); x.lineTo(bw - 60, linia); }
        x.stroke(); x.setLineDash([]);
        const kreski = (px, py, w, h) => { x.fillStyle = C; let k = px, i = 0; while (k < px + w - 14) { const g = 4 + (i * 7 % 4) * 4; x.fillRect(k, py, g, h); k += g + 6 + (i * 5 % 3) * 4; i++; } };
        const pary = [['Wykonanie', imie || 'solo'], ['Termin', data], ['Miejsce', duzaLitera(nazwaSali(top.nr))], ['Dni', String(ileDni)]];
        // Kolorowe pole ze znakiem na bilecie.
        const pole = async (px, py, w, h) => { x.save(); prost(px, py, w, h, 30); x.clip(); x.fillStyle = TLO; x.fillRect(px, py, w, h); await znak(TUSZ, px + w / 2, py + h / 2, Math.min(w, h) * .43); x.restore(); };
        const wiersze = (px, py, szer, wys) => pary.forEach(([a, b], i) => { const kx = px + (i % 2) * szer, ky = py + Math.floor(i / 2) * wys; pisz(a, kx, ky, 30, { kolor: S }); pisz(b, kx, ky + 50, 46, { kolor: C, maks: szer - 30, waga: 700 }); });
        if (poziom) {
            await pole(pad, pad, 400, bh - 2 * pad);
            pisz('Samorząd Solnej przedstawia', 530, 120, 36, { kolor: S, maks: 620 });
            pisz(typ[0], 524, 330, 210, { pismo: typ[5], kolor: C, maks: linia - 590, zejscie: 95 });
            wiersze(530, 470, 330, 125);
            pisz(liczbaPL(d.minuty), linia + 60, 210, 120, { pismo: 'Unbounded', kolor: C, maks: bw - linia - 120 });
            pisz(odmiana(d.minuty, 'minuta', 'minuty', 'minut') + ' ćwiczenia', linia + 60, 270, 36, { kolor: S, maks: bw - linia - 120 });
            kreski(linia + 60, 360, bw - linia - 120, 320);
        } else {
            const wp = H > 1500 ? 560 : 300;
            await pole(pad, pad, bw - 2 * pad, wp);
            const y = pad + wp + 74;
            pisz('Samorząd Solnej przedstawia', pad, y, 36, { kolor: S });
            pisz(typ[0], pad - 6, y + 180, 210, { pismo: typ[5], kolor: C, maks: bw - 2 * pad, zejscie: 52 });
            wiersze(pad, y + 262, (bw - 2 * pad) / 2, 110);
            const dolY = linia + (bh - linia) / 2;
            pisz(liczbaPL(d.minuty), pad, dolY + 22, 130, { pismo: 'Unbounded', kolor: C, maks: 400 });
            pisz(odmiana(d.minuty, 'minuta', 'minuty', 'minut') + ' ćwiczenia', pad, dolY + 78, 36, { kolor: S });
            kreski(pad + 430, linia + 66, bw - 2 * pad - 430, bh - linia - 132);
        }
        x.restore();
    } else {
        // Płyta: każdy krąg to jeden dzień miesiąca, a długość łuku to czas ćwiczenia.
        x.fillStyle = TLO; x.fillRect(0, 0, W, H);
        const R = poziom ? 500 : H > 1500 ? 500 : 440, cx = poziom ? W - 545 : W / 2, cy = poziom ? H / 2 : R + (H > 1500 ? 90 : 40), kolor = jasnosc(TLO) < .19 ? TUSZ : TLO, ile = new Date(+rok, m + 1, 0).getDate(), naj = Math.max(...Object.values(d.dni));
        x.fillStyle = '#0b0b0b'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
        const wew = R * .36, krok = (R * .95 - wew) / ile; x.lineCap = 'round';
        for (let i = 0; i < ile; i++) {
            const r = wew + (i + .7) * krok, min = d.dni['d' + (i + 1)] || 0;
            x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
            if (min) { x.lineWidth = krok * .62; x.strokeStyle = kolor; x.beginPath(); x.arc(cx, cy, r, i * .42 - 1.57, i * .42 - 1.57 + .5 + 5.1 * min / naj); x.stroke(); }
        }
        x.fillStyle = kolor; x.beginPath(); x.arc(cx, cy, R * .31, 0, 7); x.fill();
        await znak(jasnosc(TLO) < .19 ? TLO : TUSZ, cx, cy, R * .23);
        if (poziom) {
            pisz(podpis, 80, 150, 50, { kolor: TUSZ, maks: 700 });
            pisz(typ[0], 72, 400, 240, { pismo: typ[5], kolor: TUSZ, maks: 730, zejscie: 130 });
            siatka(80, 620, 380, 180, 78, TUSZ);
            pisz('Każdy krąg to jeden dzień miesiąca', 80, H - 56, 30, { kolor: TUSZ, maks: 700 });
        } else {
            const duzy = H > 1500, y = cy + R + (duzy ? 110 : 66);
            pisz(podpis, 70, y, duzy ? 52 : 42, { kolor: TUSZ, maks: 940 });
            pisz(typ[0], 64, y + (duzy ? 210 : 142), duzy ? 230 : 150, { pismo: typ[5], kolor: TUSZ, maks: 950, zejscie: duzy ? 70 : 52 });
            if (duzy) { siatka(70, y + 350, 490, 165, 84, TUSZ); pisz('Samorząd Solnej', 70, H - 46, 32, { kolor: TUSZ }); }
            else liczby.slice(0, 3).forEach(([a, b], i) => { const kx = 70 + [0, 400, 690][i]; pisz(a, kx, y + 252, 66, { pismo: 'Unbounded', kolor: TUSZ, maks: [360, 250, 320][i] }); pisz(['minut', 'dni', 'ulubiona sala'][i] === 'minut' ? odmiana(d.minuty, 'minuta', 'minuty', 'minut') : b, kx, y + 294, 30, { kolor: TUSZ, maks: [360, 270, 320][i] }); });
        }
    }
    return new Promise(res => c.toBlob(res, 'image/png'));
}


function konfetti(el) {
    if (bezRuchu.matches) return;
    const kolory = ['var(--m1)', 'var(--m2)', 'var(--m3)', 'var(--m5)', 'var(--m6)', '#fff'], pole = document.createElement('div');
    pole.className = 'konfetti'; el.appendChild(pole);
    for (let i = 0; i < 60; i++) {
        const p = document.createElement('i'), kat = Math.random() * 6.28, r = 35 + Math.random() * 60;
        p.style.background = kolory[i % 6]; if (i % 3 === 0) p.style.borderRadius = '50%';
        pole.appendChild(p);
        p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(kat) * r}cqw, ${Math.sin(kat) * r - 25}cqw) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${Math.cos(kat) * r * 1.15}cqw, ${Math.sin(kat) * r + 90}cqw) rotate(${Math.random() * 1000}deg)`, opacity: 0 }], { duration: 1700 + Math.random() * 1100, easing: 'cubic-bezier(.1, .8, .3, 1)', fill: 'forwards' });
    }
    setTimeout(() => pole.remove(), 3000);
}

// Animacja krok po kroku, która staje razem z przytrzymaniem palca. f dostaje postęp od 0 do 1.
function klatki(el, ms, f, po = 0) {
    if (bezRuchu.matches || (wr && wr.szybko)) { f(1); return; }
    let minelo = -po, przed = performance.now();
    const krok = t => {
        if (!wr || !el.isConnected || el.nextElementSibling) return;
        if (!document.getElementById('podsumowanie').classList.contains('pauza')) minelo += Math.min(100, t - przed);
        przed = t;
        const p = Math.min(1, Math.max(0, minelo / ms));
        if (minelo >= 0) f(p);
        if (p < 1) requestAnimationFrame(krok);
    };
    requestAnimationFrame(krok);
}

let wr = null; // stan otwartego podsumowania
window.otworzPodsumowanie = function(dane) {
    const d = dane || podsumowanie || losoweStatystyki(), okno = document.getElementById('podsumowanie');
    obudzDzwiek(); pokazGuzikDzwieku();
    const m = +d.miesiac.slice(5) - 1, instrument = rozpoznajInstrument(probnyInstrument || String(zalogowanyUczen.instrument || ''));
    Object.entries(zmienneMiesiaca(m)).forEach(([k, v]) => okno.style.setProperty(k, v));
    const utwor = utworMiesiaca(probnyInstrument || String(zalogowanyUczen.instrument || ''), m, +d.miesiac.slice(0, 4)), plik = probneTlo ? probneTlo === 'plik' : Math.random() < SZANSA_PLIKU;
    wr = { ekrany: ekranyPodsumowania(d), m, instrument, utwor, plik, zagrane: false, glos: GLOS_INSTRUMENTU[instrument] || 'fortepian', nr: -1, okno, scena: okno.querySelector('.wr-scena'), punkt: [50, 60], pasek: null, fokus: document.activeElement };
    // Przeglądarka pozwala włączyć plik tylko w chwili dotknięcia, dlatego już teraz rusza po cichu i od razu staje.
    if (plik && dzwiek.wl && dzwiek.ctx) { const p = przygotujPlik(); if (p.a.currentTime) p.a.currentTime = 0; puscPlik(); p.chce = false; }
    okno.querySelector('.wr-paski').innerHTML = wr.ekrany.map(() => '<i><b></b></i>').join('');
    okno.classList.remove('hidden');
    document.getElementById('ekran-glowny').inert = true;
    document.documentElement.classList.add('wr-otwarte');
    document.querySelector('meta[name="theme-color"]').setAttribute('content', '#0b0b0b');
    if (!bezRuchu.matches) okno.animate([{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    okno.querySelector('.wr-zamknij').focus({ preventScroll: true });
    // Czcionki są lekkie, ale na słabym internecie nie czekamy dłużej niż 4 sekundy.
    const stan = wr, zacznij = () => { if (wr === stan && stan.nr < 0) pokazEkranPodsumowania(0); };
    if (czcionkiGotowe) zacznij(); else { wczytajCzcionki().then(zacznij); setTimeout(zacznij, 4000); }
};
window.zamknijPodsumowanie = function() {
    if (!wr) return;
    const { okno, scena, fokus, pasek } = wr;
    if (pasek) pasek.cancel();
    if (dzwiek.ctx) { uciszMuzyke(.25); setTimeout(() => { if (!wr) dzwiek.ctx.suspend(); }, 700); }
    wr = null;
    const schowaj = () => { if (wr) return; okno.classList.add('hidden'); scena.innerHTML = ''; };
    if (bezRuchu.matches) schowaj(); else { const a = okno.animate([{ transform: okno.style.transform || 'none', opacity: 1 }, { transform: 'translateY(40%) scale(.9)', opacity: 0 }], { duration: 260, easing: 'ease-in' }); a.onfinish = schowaj; setTimeout(schowaj, 320); }
    okno.style.transform = '';
    document.getElementById('ekran-glowny').inert = otwarteOkna.length > 0;
    document.documentElement.classList.remove('wr-otwarte');
    ustawKolorPaska();
    if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true });
};

function pokazEkranPodsumowania(nr) {
    if (!wr || nr < 0 || nr >= wr.ekrany.length) return;
    const e = wr.ekrany[nr], stary = wr.scena.lastElementChild, wstecz = nr < wr.nr, stan = wr;
    wr.nr = nr;
    if (wr.pasek) wr.pasek.cancel();
    const el = document.createElement('section');
    el.className = 'wr-ekran wr-' + e.id;
    el.style.cssText = `background:${e.tlo};color:${e.tusz};--tlo-ekranu:${e.tlo}${e.pismo && czcionkiGotowe ? `;--pismo:"${e.pismo}";--waga:${WAGA_PISMA[e.pismo] || 400};--odstep:-.01em` : ''}`;
    const plynnie = stary && !bezRuchu.matches && !wr.szybko, aktualny = () => wr === stan && stan.nr === nr && !el.nextElementSibling;
    wr.scena.appendChild(el);
    wr.okno.querySelectorAll('.wr-paski b').forEach((b, i) => { b.style.transform = `scaleX(${i < nr ? 1 : 0})`; });
    // Trzy przejścia na zmianę, inne w każdym miesiącu. Koło rośnie z miejsca dotknięcia.
    const [px, py] = wstecz ? [8, 50] : wr.punkt, przejscie = wstecz ? 'kolo' : TEMATY[wr.m].przejscia[nr % 3];
    muzykaEkranu(e);
    const kolorIkon = () => { if (aktualny()) wr.okno.style.setProperty('--tusz', e.tusz); };
    if (!plynnie) { while (el.previousElementSibling) el.previousElementSibling.remove(); kolorIkon(); wypelnij(); return; }
    // Najpierw znika stara treść, potem wjeżdża czyste tło, a dopiero na nim pojawia się nowa. Nic się nie nakłada.
    if (e.id !== 'powitanie') efekt('ruch', przejscie);
    [...stary.children].forEach(x => x.animate([{ opacity: getComputedStyle(x).opacity }, { opacity: 0 }], { duration: 150, fill: 'forwards', easing: 'ease-out' }));
    if (e.odrazu) wypelnij();
    const ruch = przejscie === 'kolo' ? [{ clipPath: `circle(0% at ${px}% ${py}%)` }, { clipPath: `circle(150% at ${px}% ${py}%)` }] : Array.from({ length: 19 }, (_, k) => ({ clipPath: PRZEJSCIA[przejscie](k / 18) }));
    setTimeout(kolorIkon, 380);
    el.animate(ruch, { duration: 520, delay: 130, fill: 'backwards', easing: 'cubic-bezier(.5, 0, .2, 1)' }).onfinish = () => { while (el.previousElementSibling) el.previousElementSibling.remove(); if (!e.odrazu && aktualny()) wypelnij(); };
    function wypelnij() {
        el.innerHTML = e.html.replace(/godz\.\./g, 'godz.');
        // Największe słowo zawsze wypełnia szerokość ekranu, ale nigdy z niej nie wychodzi.
        el.querySelectorAll('.olbrzym').forEach(o => {
            if (o.dataset.licz) o.innerText = liczbaPL(+o.dataset.licz);
            const r = wr.okno.querySelector('.wr-ramka'), szer = r.clientWidth * .86, teraz = parseFloat(getComputedStyle(o).fontSize);
            o.style.fontSize = Math.floor(Math.min(r.clientWidth * .46, r.clientHeight * .24, teraz * szer / o.offsetWidth)) + 'px';
        });
        // Szerokie czcionki: nagłówek zmniejsza się, aż najdłuższe słowo zmieści się w linii.
        el.querySelectorAll('.duzy').forEach(o => { for (let i = 0; i < 14 && o.scrollWidth > o.clientWidth + 2; i++) o.style.fontSize = parseFloat(getComputedStyle(o).fontSize) * .94 + 'px'; });
        el.querySelectorAll('[data-licz]').forEach(l => {
            const cel = +l.dataset.licz;
            l.innerText = '0';
            let tyk = -1;
            klatki(el, 3000, p => { l.innerText = liczbaPL(cel * (1 - Math.pow(1 - p, 4))); const k = Math.floor((1 - Math.pow(1 - p, 3)) * 16); if (k !== tyk && p < 1) { tyk = k; efekt('licz', k / 16); } }, +l.dataset.po || 1300);
        });
        const odliczaj = ms => {
            if (wr !== stan || stan.nr !== nr) return;
            const b = wr.okno.querySelectorAll('.wr-paski b')[nr];
            if (bezRuchu.matches) { b.style.transform = 'scaleX(1)'; return; } // Bez ruchu ekran czeka na dotknięcie.
            wr.pasek = b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ms, fill: 'forwards' });
            wr.pasek.onfinish = () => { if (wr === stan && stan.nr === nr) { stan.punkt = [50, 100]; pokazEkranPodsumowania(nr + 1); } };
        };
        if (e.pada) plotno(el, (x, t, W, H) => rysujDrobiny(x, t, W, H, wr ? wr.m : 0, .6 * Math.min(1, t)), 'pod-spodem');
        if (e.start) e.start(el, odliczaj);
        if (e.czas) odliczaj(e.czas); else if (nr === wr.ekrany.length - 1) wr.okno.querySelectorAll('.wr-paski b')[nr].style.transform = 'scaleX(1)';
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const okno = document.getElementById('podsumowanie'), ramka = okno.querySelector('.wr-ramka');
    let start = null, trzyma = 0;
    const pauza = tak => { okno.classList.toggle('pauza', tak); if (dzwiek.ctx && dzwiek.wl) { tak ? dzwiek.ctx.suspend() : dzwiek.ctx.resume().catch(() => {}); if (dzwiek.grane && dzwiek.grane.rodzaj === 'plik') tak ? zatrzymajPlik() : puscPlik(); } if (wr && wr.pasek && wr.pasek.playState !== 'finished') tak ? wr.pasek.pause() : wr.pasek.play(); };
    ramka.addEventListener('pointerdown', e => {
        if (e.target.closest('button, input')) return;
        start = { x: e.clientX, y: e.clientY, czas: performance.now(), dy: 0 };
        ramka.setPointerCapture(e.pointerId);
        trzyma = setTimeout(() => pauza(true), 180);
    });
    ramka.addEventListener('pointermove', e => {
        if (!start) return;
        start.dy = Math.max(0, e.clientY - start.y);
        if (start.dy > 12 && start.dy > Math.abs(e.clientX - start.x)) okno.style.transform = `translateY(${start.dy * .6}px) scale(${1 - Math.min(.12, start.dy / 3000)})`;
    });
    const pusc = e => {
        if (!start) return;
        const s = start, trwalo = performance.now() - s.czas;
        start = null; clearTimeout(trzyma); pauza(false);
        if (s.dy > 130 && s.dy > Math.abs(e.clientX - s.x)) { zamknijPodsumowanie(); return; }
        okno.style.transform = '';
        // Przesunięcie w bok też zmienia ekran, jak w galerii zdjęć.
        const wBok = e.clientX - s.x;
        if (wr && e.type === 'pointerup' && Math.abs(wBok) > 45 && Math.abs(wBok) > Math.abs(e.clientY - s.y) * 1.3) { wr.punkt = [wBok < 0 ? 100 : 0, 50]; pokazEkranPodsumowania(wr.nr + (wBok < 0 ? 1 : -1)); return; }
        // W trakcie otwierania paczki stuknięcie obok karty nie może przeskoczyć dalej.
        if (okno.querySelector('.wr-paczki.zajete')) return;
        if (e.type === 'pointercancel' || trwalo > 350 || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 24 || !wr) return;
        const r = ramka.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 100;
        wr.punkt = [px, (e.clientY - r.top) / r.height * 100];
        pokazEkranPodsumowania(wr.nr + (px < 30 ? -1 : 1));
    };
    ramka.addEventListener('pointerup', pusc); ramka.addEventListener('pointercancel', pusc);
    document.addEventListener('keydown', e => {
        if (!wr) return;
        if (e.key === 'Escape') { e.stopImmediatePropagation(); zamknijPodsumowanie(); }
        else if (e.target.matches('input') && e.key.startsWith('Arrow')) return;
        else if (e.key === 'ArrowRight' || (e.key === ' ' && !e.target.closest('button'))) { e.preventDefault(); wr.punkt = [92, 50]; pokazEkranPodsumowania(wr.nr + 1); }
        else if (e.key === 'ArrowLeft') pokazEkranPodsumowania(wr.nr - 1);
        else if (e.key === 'Tab') {
            const pola = [...okno.querySelectorAll('button, input')], i = pola.indexOf(document.activeElement);
            e.preventDefault(); pola[(i + (e.shiftKey ? -1 : 1) + pola.length) % pola.length].focus();
        }
    }, true);
    document.addEventListener('visibilitychange', () => { if (wr) pauza(document.hidden); });
});

// ===== Opcje deweloperskie: widzi je jedno konto. Wszystko dzieje się tylko na tym ekranie, nic nie trafia do bazy =====
const SKROT_DEWELOPERA = '50117b755fefd4ccc2ab88ecdfa35c1c5d2e85faf85da71d965ebb5e43f833d6';
let probneSale = null, probnyInstrument = null;
async function sprawdzDewelopera() {
    if (!window.crypto || !crypto.subtle) return;
    const bajty = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(usunPolskieZnaki(zalogowanyUczen.imie_nazwisko).replace(/\s+/g, ' ')));
    if ([...new Uint8Array(bajty)].map(b => b.toString(16).padStart(2, '0')).join('') !== SKROT_DEWELOPERA) return;
    document.getElementById('sekcja-dev').classList.remove('ukryta');
    const opcje = pary => pary.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    document.getElementById('dev-wariant').innerHTML = opcje([['losowe', 'Losowe'], ['malo', 'Jedno ćwiczenie w miesiącu'], ['rekord', 'Rekordowy miesiąc'], ...Object.entries(TYPY).map(([id, t]) => [id, 'Typ: ' + t[0]])]);
    document.getElementById('dev-ekran').innerHTML = opcje([['', 'Od początku'], ['zamek', 'Zamek'], ['powitanie', 'Powitanie miesiąca'], ['obsada', 'Obsada'], ['utwor', 'Solo instrumentu'], ['strzal', 'Strzał'], ['zamiast', 'To tyle samo, co'], ['poziom', 'Poziom'], ['gory', 'Szczyt miesiąca'], ['puls', 'Puls miesiąca'], ['zgadnij', 'Zgadywanka z salą'], ['wyscig', 'Wyścig sal'], ['winda', 'Winda'], ['prawda', 'Prawda czy fałsz'], ['slonce', 'Najwcześniej i najpóźniej'], ['pojedynek', 'Pojedynek'], ['plyta', 'Płyta z hitami'], ['paczki', 'Paczki z kartami'], ['gazeta', 'Gazeta'], ['typ', 'Utwór miesiąca'], ['paragon', 'Paragon'], ['zdrapka', 'Zdrapka z celem'], ['final', 'Baner do udostępnienia']]);
    document.getElementById('dev-miesiac').innerHTML = opcje([['', 'Poprzedni miesiąc'], ...MIESIACE.map((x, i) => [String(i + 1).padStart(2, '0'), duzaLitera(x)])]);
    document.getElementById('dev-tlo').innerHTML = opcje([['', 'Muzyka w tle: losowo (40% na muzyka.mp3)'], ['plik', 'Muzyka w tle: zawsze muzyka.mp3'], ['zwykle', 'Muzyka w tle: zawsze zwykła']]);
    document.getElementById('dev-instrument').innerHTML = opcje([['', 'Mój prawdziwy'], ...['Skrzypce', 'Altówka', 'Wiolonczela', 'Kontrabas', 'Gitara', 'Gitara basowa', 'Harfa', 'Fortepian', 'Klawesyn', 'Organy', 'Akordeon', 'Flet', 'Klarnet', 'Obój', 'Fagot', 'Saksofon', 'Trąbka', 'Puzon', 'Waltornia', 'Perkusja', 'Śpiew', 'Lutnictwo', 'Dyrygentura', 'Rytmika', 'Jazz', 'Fortepian jazz', 'Saksofon jazz', 'Gitara bas jazz', 'Realizator dźwięku'].map(x => [x, x])]);
}
window.devPodsumowanie = async function() {
    obudzDzwiek();
    const od = document.getElementById('dev-ekran').value; probneTlo = document.getElementById('dev-tlo').value;
    ukryjEkran('modal-dev'); await wczytajCzcionki(); otworzPodsumowanie(losoweStatystyki(document.getElementById('dev-wariant').value, document.getElementById('dev-miesiac').value));
    const nr = wr.ekrany.findIndex(e => e.id === od); if (nr > 0) pokazEkranPodsumowania(nr);
};
window.devPrawdziwe = async function() {
    const ten = new Date(czasSerwera()), miesiace = [ten.getFullYear() + '-' + String(ten.getMonth() + 1).padStart(2, '0'), poprzedniMiesiac(czasSerwera())];
    for (const miesiac of miesiace) {
        try {
            const dane = (await db.ref(`podsumowania/${miesiac}/${zalogowanyUid}`).once('value')).val();
            if (dane && dane.minuty > 0) { ukryjEkran('modal-dev'); otworzPodsumowanie({ ...dane, miesiac }); return; }
        } catch (e) { pokazAlert('Brak dostępu', 'Najpierw wgraj nowe reguły bazy.'); return; }
    }
    pokazAlert('Brak danych', 'Portiernia nie policzyła jeszcze żadnego Twojego ćwiczenia z tego ani z poprzedniego miesiąca.');
};
window.devBaner = function() { probnyBaner = !probnyBaner; document.getElementById('dev-baner').setAttribute('aria-pressed', probnyBaner); renderujBanery(); };
window.devInstrument = function(nazwa) { probnyInstrument = nazwa || null; odswiezDaneProfiluUI(); ukryjEkran('modal-dev'); przelaczZakladkeUcznia('start'); window.scrollTo({ top: 0 }); zagrajInstrument(); };
window.devSale = function(rodzaj) {
    const los = () => { const x = Math.random(); return x < .45 ? { status: 'ZAJĘTA', kto: x < .1 ? '(Pracownik szkoły)' : '' } : x < .52 ? { status: 'ZABLOKOWANA', kto: 'Strojenie' } : { status: 'WOLNA' }; };
    probneSale = rodzaj === 'prawdziwe' ? null : Object.fromEntries(wszystkieSale.map(nr => [nr, rodzaj === 'losowe' ? los() : { status: rodzaj === 'wolne' ? 'WOLNA' : 'ZAJĘTA' }]));
    document.getElementById('dev-znacznik').classList.toggle('ukryta', !probneSale);
    odswiezSale();
    ukryjEkran('modal-dev'); przelaczZakladkeUcznia('salki');
};
window.devPowitanie = function() { ukryjEkran('modal-dev'); przelaczZakladkeUcznia('salki'); window.scrollTo(0, 0); licznikPokazany = null; uruchomAnimacjePowitania(zalogowanyUczen, () => renderujWidokStart()); };
window.devPowiadomienie = async function() {
    try {
        if (await Notification.requestPermission() !== 'granted') { pokazAlert('Brak zgody', 'Zezwól na powiadomienia w ustawieniach przeglądarki.'); return; }
        const sw = await navigator.serviceWorker.ready;
        await sw.showNotification('Sala 101: klucz jest wolny', { body: 'To tylko próba z opcji deweloperskich.', icon: 'logo-192.png', tag: 'proba' });
    } catch (e) { pokazAlert('Nie działa tutaj', 'Ta przeglądarka nie pozwala na powiadomienia. Na iPhonie otwórz aplikację z ikony na ekranie początkowym.'); }
};
