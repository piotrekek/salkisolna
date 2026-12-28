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
    nuty: () => ciag(5, i => `<path d="M0 ${48 + i * 20}H360" stroke="currentColor" stroke-width="2.500" opacity=".5"/>`) + nuta(48, 108, 0) + nuta(112, 88, 1, true) + nuta(212, 118, 2) + nuta(270, 78, 3, true)
};

// Nazwy w bazie bywają skrócone albo z literówką, dlatego szukamy po początkach słów. Wygrywa ta, która jest pierwsza.
const ROZPOZNAWANIE = [['skrzypce', 'skrzyp'], ['altowka', 'altow'], ['wiolonczela', 'wiol[oa]n'], ['kontrabas', 'kontrab'], ['bas', 'git\\w*\\.? (bas|bass)|bas(owa|s|$)'], ['gitara', 'git'], ['harfa', 'harf'], ['klawesyn', 'klawes'],
    ['organy', 'organ'], ['akordeon', 'akord'], ['fortepian', 'fort|pian'], ['flet', 'flet'], ['klarnet', 'klarn'], ['oboj', 'oboj'], ['fagot', 'fagot'], ['saksofon', 'sak[sc]?'], ['trabka', 'trab'], ['puzon', 'puzon'], ['waltornia', 'walt|rog|tub|eufon'],
    ['perkusja', 'perk|marimb|wibraf'], ['spiew', 'spiew|wokal|chor'], ['lutnictwo', 'lutni'], ['dyrygentura', 'dyryg'], ['realizator', 'realiz|dzwiek'], ['nuty', 'rytm|kompoz|teori']];
function rozpoznajInstrument(nazwa) {
    const t = usunPolskieZnaki(nazwa);
    return ROZPOZNAWANIE.map(([id, wzor]) => [id, t.search(new RegExp('(^|[^a-z])(' + wzor + ')'))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).map(x => x[0])[0] || 'nuty';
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
    const html = !dane ? '' : `<button type="button" class="baner" onclick="otworzPodsumowanie()">${paski}<b>Twój ${MIESIACE[+dane.miesiac.slice(5) - 1]}</b><span>${probnyBaner && !podsumowanie ? 'Podgląd z losowymi danymi' : `Zobacz podsumowanie, ${zostalo === 1 ? 'dziś ostatni dzień' : `jeszcze ${zostalo} dni`}`}</span></button>`;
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

function losoweStatystyki(wariant = 'losowe') {
    const los = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), miesiac = poprzedniMiesiac(Date.now()), [rok, m] = miesiac.split('-').map(Number), ileDni = new Date(rok, m, 0).getDate();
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
    if (!d.minuty) return losoweStatystyki(wariant);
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
function porownanieUtworow(min) {
    // Orientacyjne czasy: „Bolero” Ravela ok. 15 minut, IX symfonia Beethovena ok. 70 minut.
    const [utwor, czas] = min >= 140 ? ['całą IX symfonię Beethovena', 70] : ['„Bolero” Ravela', 15], razy = Math.floor(min / czas);
    return razy < 1 ? 'Każda minuta się liczy.' : `W tym czasie ${razy === 1 ? 'zmieścisz' : 'zagrasz'} ${utwor}${razy === 1 ? '' : ` ${razy} razy`}.`;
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
const czekaj = (el, ms) => new Promise(r => klatki(el, ms, p => { if (p === 1) r(); }));
const zadrzyj = wzor => { try { if (navigator.vibrate && !bezRuchu.matches) navigator.vibrate(wzor); } catch (e) { /* Telefon bez wibracji. */ } };

// ===== Paczki z kartami: każda karta to prawdziwy wynik, a rzadkość zależy od tego, jak dobry =====
const STOPNIE = [['Zwykła', '#ffffff', '#0b0b0b'], ['Rzadka', '#8fd3ff', '#00263f'], ['Epicka', '#ff9ecb', '#43002b'], ['Legendarna', '#ffd21f', '#2b1c00']];
const prog = (n, a, b, c) => n >= c ? 3 : n >= b ? 2 : n >= a ? 1 : 0;
const duzyZnak = (t, pismo = 'Bungee') => `<text x="0" y="0" dy=".36em" text-anchor="middle" font-family="${pismo}, sans-serif" font-size="${Math.min(130, 330 / Math.max(1, t.length)).toFixed(0)}" fill="currentColor">${ucieczkaHtml(t)}</text>`;
function paczkiZKartami(d) {
    const top = d.sale[0], szczyt = d.godziny.indexOf(Math.max(...d.godziny)), maxT = Math.max(...d.tydzien), dz = d.tydzien.indexOf(maxT), naj = d.najdluzsza.min, E = id => EMBLEMATY[id]('currentColor');
    const miejsca = { nazwa: 'Miejsca', kolor: '#ff4b2b', tusz: '#240300', znak: 'fantazja', karty: [
        { t: duzaLitera(nazwaSali(top.nr)), w: czasSlownie(top.min), s: prog(top.min, 180, 480, 900), z: duzyZnak(top.nr) },
        { t: d.ileSal >= 8 ? 'Wędrowiec' : d.ileSal >= 4 ? 'Odkrywca' : 'Stały bywalec', w: `${d.ileSal} ${odmiana(d.ileSal, 'sala', 'sale', 'sal')}`, s: prog(d.ileSal, 4, 8, 12), z: E('fantazja') }] };
    const pory = { nazwa: 'Pory', kolor: '#ffd21f', tusz: '#1f1700', znak: 'aubada', karty: [
        { t: szczyt < 10 ? 'Ranny ptaszek' : szczyt < 14 ? 'Między lekcjami' : szczyt < 18 ? 'Popołudniówka' : 'Nocna zmiana', w: `około ${szczyt}:00`, s: szczyt < 8 || szczyt >= 20 ? 3 : szczyt < 9 || szczyt >= 19 ? 2 : szczyt < 10 || szczyt >= 18 ? 1 : 0, z: E(szczyt >= 18 ? 'nokturn' : 'aubada') },
        { t: ['Mocny początek', 'Wtorkowy rytuał', 'Środek tygodnia', 'Czwartkowa forma', 'Piątkowy finisz', 'Sobotni dyżur', 'Niedzielny dyżur'][dz], w: czasSlownie(maxT), s: dz > 4 ? 3 : prog(maxT, 240, 480, 900), z: duzyZnak(['PN', 'WT', 'ŚR', 'CZ', 'PT', 'SB', 'ND'][dz]) }] };
    const maraton = { t: naj >= 120 ? 'Maraton' : naj >= 60 ? 'Długi dystans' : 'Sprint', w: czasSlownie(naj), s: prog(naj, 75, 120, 180), z: E('presto') };
    const rekordy = { nazwa: 'Rekordy', kolor: '#2fdc6c', tusz: '#03200d', znak: 'presto', karty: [maraton, { t: d.seria >= 6 ? 'Niezłomność' : d.seria >= 3 ? 'Dobra passa' : 'Pierwsza iskra', w: `${d.seria} ${odmiana(d.seria, 'dzień', 'dni', 'dni')} z rzędu`, s: prog(d.seria, 3, 6, 10), z: E('ostinato') }] };
    return d.sesje >= 4 ? [miejsca, pory, rekordy] : [{ ...miejsca, nazwa: 'Start', karty: [miejsca.karty[0], maraton] }];
}
const kartaLos = (k, x = 0) => `<button type="button" class="karta-los s${k.s}" style="--x:${x};--k:${STOPNIE[k.s][1]};--t:${STOPNIE[k.s][2]};--f:${Math.min(.135, 1.42 / Math.max(...k.t.split(' ').map(w => w.length))).toFixed(3)}" aria-label="Zakryta karta"><span class="obrot"><span class="tyl"><svg viewBox="-130 -130 260 260" aria-hidden="true">${EMBLEMATY.ostinato('#2fdc6c')}</svg></span><span class="przod"><em>${STOPNIE[k.s][0]}</em><svg class="emblem-karty" viewBox="-135 -135 270 270" aria-hidden="true">${k.z}</svg><b>${ucieczkaHtml(k.t)}</b><span>${ucieczkaHtml(k.w)}</span></span></span></button>`;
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
            if (Math.floor(nowe * KAWALKI) > Math.floor(ile * KAWALKI)) zadrzyj(9);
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
        g.disabled = true; g.classList.add('rozdarta'); zadrzyj(70);
        const blask = document.createElement('i'); blask.className = 'blask'; blask.style.setProperty('--k', p.kolor); stol.prepend(blask);
        await czekaj(el, 550);
        const pole = document.createElement('div'); pole.className = 'wylosowane';
        pole.innerHTML = p.karty.map((k, j) => kartaLos(k, j - .5)).join(''); stol.appendChild(pole);
        mow('Dwie karty. Stuknij, żeby odwrócić.');
        const karty = [...pole.children];
        await Promise.all(karty.map((k, j) => new Promise(gotowe => {
            k.onclick = async () => {
                if (k.classList.contains('odkryta')) return;
                const c = p.karty[j];
                k.classList.add('odkryta'); k.setAttribute('aria-label', `${STOPNIE[c.s][0]}: ${c.t}, ${c.w}`);
                zadrzyj(c.s > 1 ? [40, 50, 120] : 25);
                await czekaj(el, 520);
                mow(`${STOPNIE[c.s][0]} karta: ${c.t}, ${c.w}.`);
                if (c.s > 1) konfetti(el);
                zebrane.push(c); gotowe();
            };
        })));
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

// Każdy ekran: kolory, czas trwania, treść i ewentualny ruch po wejściu.
function ekranyPodsumowania(d) {
    const m = +d.miesiac.slice(5) - 1, rok = +d.miesiac.slice(0, 4), imie = String(zalogowanyUczen.imie_nazwisko || '').trim().split(/\s+/)[0], ileDni = Object.keys(d.dni).length, idTypu = typGracza(d), typ = TYPY[idTypu];
    const dniMiesiaca = new Date(rok, m + 1, 0).getDate(), pierwszy = (new Date(rok, m, 1).getDay() + 6) % 7, naj = Math.max(...Object.values(d.dni));
    const szczyt = d.godziny.indexOf(Math.max(...d.godziny)), maxG = Math.max(...d.godziny), top = d.sale[0], ekrany = [], lista = Object.values(d.lista || {});
    const zmiana = d.poprzednio ? d.minuty - d.poprzednio : 0, duzo = d.sesje >= 4, godzin = Math.round(d.minuty / 60);

    const moment = new Date(czasSerwera()).getHours(), witaj = moment < 5 || moment >= 18 ? 'Dobry wieczór' : 'Dzień dobry', instrument = rozpoznajInstrument(probnyInstrument || String(zalogowanyUczen.instrument || ''));
    ekrany.push({ id: 'powitanie', tlo: '#2fdc6c', tusz: '#03200d', pismo: 'Style Script', czas: 10500, html: `<div class="scena-koncertu" aria-hidden="true"><svg viewBox="0 0 360 170">${RYSUNKI[instrument]()}</svg></div>
        <div class="kurtyna" aria-hidden="true"><i class="lewa"></i><i class="prawa"></i><b class="lambrekin"></b><u class="reflektor"></u></div>
        <p class="maly" style="animation-delay:3.600s">${witaj},</p><h2 class="olbrzym" style="--n:${imie.length + 1};--od:3.900s">${literki(imie + '!')}</h2><p class="pozniej" style="--po:5.200s">Kurtyna w górę. Przed Tobą ${MIESIACE[m]} w Twoim wykonaniu.</p><p class="podpowiedz">Stuknij, żeby iść dalej. Przytrzymaj, żeby zatrzymać.</p>`,
        start: el => {
            wrOkno().style.setProperty('--tusz', '#fff');
            czekaj(el, 4300).then(() => { const g = [...el.querySelectorAll('.scena-koncertu .gra')]; g.forEach((x, i) => rusz(x, i * Math.min(130, 2600 / g.length))); });
        } });

    ekrany.push({ id: 'nabicie', pismo: 'Anton', tlo: '#0b0b0b', tusz: '#fff', czas: 6400, html: `<div class="metronom" aria-hidden="true"><svg viewBox="0 0 200 230"><path d="M66 14H134L176 216H24Z" fill="none" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/><path d="M38 164H162" stroke="currentColor" stroke-width="9"/><g class="wahadlo"><path d="M100 164V34" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><rect x="84" y="62" width="32" height="28" rx="7" fill="currentColor"/></g></svg><b>1</b></div><p class="sredni nabicie-tekst">Zbieramy Twoje klucze</p>`,
        start: el => {
            const cyfra = el.querySelector('.metronom b'), tekst = el.querySelector('.nabicie-tekst'), svg = el.querySelector('.wahadlo'), kolory = ['#0b0b0b', '#ff4b2b', '#ffd21f', '#2fdc6c'], napisy = ['Zbieramy Twoje klucze', 'Obchodzimy sale', 'Stroimy się', 'Uwaga'];
            let byl = -1;
            klatki(el, 6000, p => {
                const t = p * 4, takt = Math.min(3, Math.floor(t));
                svg.style.transform = `rotate(${(Math.cos(t * Math.PI) * 24).toFixed(2)}deg)`;
                if (takt === byl) return;
                byl = takt;
                cyfra.innerText = takt + 1; tekst.innerText = napisy[takt];
                el.style.background = kolory[takt]; el.style.color = takt ? '#0b0b0b' : '#fff';
                wrOkno().style.setProperty('--tusz', el.style.color);
                if (!bezRuchu.matches) cyfra.animate([{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
            });
        } });

    ekrany.push({ id: 'wstep', tlo: '#0b0b0b', tusz: '#fff', pismo: 'Shrikhand', czas: 8000, html: `<div class="equ" aria-hidden="true">${ciag(18, i => `<i style="--i:${i};--h:${(.25 + .75 * Math.abs(Math.sin(i * 1.3 + 1))).toFixed(2)}"></i>`)}</div>
        <p class="maly">Oto Twój</p><div class="miesiac-pismo"><h2 class="olbrzym" style="--n:${MIESIACE[m].length}">${MIESIACE[m]}</h2></div>`,
        start: el => {
            // Nazwa miesiąca przymierza kolejne czcionki, coraz wolniej, aż znajdzie swoją.
            const h = el.querySelector('h2'), kroje = ['Bungee', 'Abril Fatface', 'VT323', 'Caprasimo', 'Anton', 'Limelight', 'DynaPuff', 'Instrument Serif', 'Righteous', 'Unbounded', 'Style Script', 'Caveat Brush', 'Bodoni Moda', 'Shrikhand'], kolory = ['#fff', '#ff9ecb', '#ffd21f', '#8fd3ff', '#ff4b2b', '#2fdc6c'];
            let byl = -1;
            klatki(el, 4200, p => {
                const i = Math.min(kroje.length - 1, Math.floor((1 - Math.pow(1 - p, 2)) * kroje.length)); if (i === byl) return; byl = i;
                h.style.fontFamily = `"${kroje[i]}"`; h.style.fontWeight = WAGA_PISMA[kroje[i]] || 400; h.style.color = kolory[i % 6];
                h.style.fontSize = ''; dopasujSlowo(h, .2);
                if (i === kroje.length - 1 && !bezRuchu.matches) h.animate([{ transform: 'scale(1.35) rotate(-5deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2, 1.5, .4, 1)' });
            }, 900);
        } });


    if (duzo && lista.length) ekrany.push({ id: 'pierwszy', pismo: 'Caprasimo', tlo: '#8fd3ff', tusz: '#00263f', czas: 8500, html: `<div class="brelok" aria-hidden="true"><svg viewBox="0 0 220 420"><path d="M110 -20V74" stroke="currentColor" stroke-width="5"/><circle cx="110" cy="96" r="24" fill="none" stroke="currentColor" stroke-width="7"/><g transform="rotate(16 110 112)"><circle cx="110" cy="148" r="30" fill="none" stroke="currentColor" stroke-width="15"/><path d="M110 178V292M110 286H140M110 258H132" stroke="currentColor" stroke-width="15"/></g><g transform="rotate(-20 110 112)"><rect x="58" y="126" width="104" height="150" rx="22" fill="#fff"/><circle cx="110" cy="144" r="7" fill="#8fd3ff"/><text x="110" y="${lista[0].nr.length > 4 ? 216 : 226}" text-anchor="middle" font-size="${lista[0].nr.length > 4 ? Math.min(20, 150 / lista[0].nr.length).toFixed(1) : 48}" font-weight="700" fill="#00263f">${ucieczkaHtml(lista[0].nr)}</text></g></svg></div>
        <p class="maly">Zaczęło się od tego klucza</p><h2 class="duzy mocny" style="--od:1.6s">${literki(`${lista[0].d} ${MIESIACA[m]}`)}</h2><p class="pozniej">Godzina ${godzinaZMinut(lista[0].g)}, ${ucieczkaHtml(nazwaSali(lista[0].nr))}. Pierwsze ${lista[0].min} min z ${liczbaPL(d.minuty)}.</p>` });

    if (duzo) {
        const maks = [10, 20, 40, 60, 100, 200, 400].find(x => x >= godzin * 1.35) || 800;
        ekrany.push({ id: 'strzal', pismo: 'Unbounded', tlo: '#ff4b2b', tusz: '#240300', czas: 0, html: `<h2 class="duzy">Ile godzin udało Ci się przegrać?</h2><div class="strzal"><output>${maks / 2}</output><input type="range" min="1" max="${maks}" value="${maks / 2}" aria-label="Twój strzał w godzinach"><button type="button" class="wr-btn">Sprawdź</button></div><p class="pozniej" aria-live="polite">Przesuń suwak i zobacz, jak blisko jesteś.</p>`,
            start: (el, dalej) => {
                const suwak = el.querySelector('input'), wynik = el.querySelector('output'), b = el.querySelector('button');
                const pokaz = () => { wynik.innerText = suwak.value; suwak.style.setProperty('--p', (suwak.value - 1) / (maks - 1)); };
                suwak.oninput = pokaz; pokaz();
                b.onclick = () => {
                    if (b.disabled) return;
                    b.disabled = suwak.disabled = true;
                    const roznica = godzin - suwak.value, blisko = Math.abs(roznica) <= Math.max(1, godzin * .1), tekst = el.querySelector('.pozniej');
                    tekst.innerText = 'Sprawdzamy w zeszycie portierni...';
                    klatki(el, 1500, p => { if (p < 1) return; tekst.innerText = blisko ? 'Prawie idealnie!' : roznica > 0 ? 'Więcej! Zobacz, ile.' : 'Trochę mniej. Zobacz, ile.'; if (blisko) konfetti(el); dalej(2200); });
                };
            } });
    }

    ekrany.push({ id: 'minuty', pismo: 'Unbounded', tlo: '#ff4b2b', tusz: '#240300', czas: 11000, html: `<div class="kregi" aria-hidden="true">${ciag(Math.min(26, Math.max(3, godzin)), i => `<i style="--i:${i}"></i>`)}</div>
        <p class="maly">Razem w salach szkoły</p><h2 class="olbrzym liczba" style="--n:${Math.max(3, liczbaPL(d.minuty).length)}" data-licz="${d.minuty}">0</h2><p class="sredni">${odmiana(d.minuty, 'minuta', 'minuty', 'minut')} z instrumentem</p>
        <p class="pozniej" style="--po:4.600s">${porownanieUtworow(d.minuty)}${zmiana > 0 ? ` O ${czasSlownie(zmiana)} więcej niż miesiąc wcześniej.` : ''}</p>` });

    ekrany.push({ id: 'dni', pismo: 'DynaPuff', tlo: '#ffd21f', tusz: '#1f1700', czas: 10500, html: `<p class="maly">Dni z ćwiczeniem</p><h2 class="olbrzym liczba" style="--n:3" data-licz="${ileDni}">0</h2>
        <div class="kalendarz" aria-hidden="true">${ciag(pierwszy, () => '<span></span>')}${ciag(dniMiesiaca, i => { const min = d.dni['d' + (i + 1)] || 0; return `<span><i class="${min ? 'grane' : ''}" style="--i:${i};--s:${min ? (.5 + .5 * min / naj).toFixed(2) : .16}"></i></span>`; })}</div>
        <p class="pozniej" style="--po:4.800s">${d.seria >= 3 ? `Najdłuższa seria: ${d.seria} ${odmiana(d.seria, 'dzień', 'dni', 'dni')} z rzędu. Wolne weekendy jej nie przerywają.` : 'Im większe koło, tym dłużej trwało ćwiczenie.'}</p>` });

    if (duzo) {
        const maxT = Math.max(...d.tydzien), dz = d.tydzien.indexOf(maxT);
        ekrany.push({ id: 'tydzien', pismo: 'Righteous', tlo: '#07402a', tusz: '#d2ffe0', czas: 9500, html: `<p class="maly">Który dzień jest Twój?</p><div class="slupki" aria-hidden="true">${d.tydzien.map((t, i) => `<span class="${i === dz ? 'naj' : ''}" style="--i:${i};--s:${Math.max(.05, t / maxT).toFixed(3)}"><i></i><b>${['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'][i]}</b></span>`).join('')}</div>
            <h2 class="olbrzym" style="--n:${DNI_TYGODNIA[dz].length};--od:4s">${literki(DNI_TYGODNIA[dz])}</h2><p class="pozniej" style="--po:5s">${czasSlownie(maxT)} przez cały miesiąc.</p>` });
    }

    if (d.sale.length > 1) {
        const opcje = d.sale.slice(0, 3).sort((a, b) => a.nr.localeCompare(b.nr, 'pl', { numeric: true }));
        ekrany.push({ id: 'zgadnij', pismo: 'Bungee', tlo: '#2438ff', tusz: '#fff', czas: 0, html: `<h2 class="duzy">Zgadnij, gdzie grasz najwięcej</h2><div class="wybor">${opcje.map((s, i) => `<button type="button" style="--i:${i}" data-nr="${ucieczkaHtml(s.nr)}" class="${s.nr.length > 4 ? 'dluga' : ''}"><b>${ucieczkaHtml(s.nr)}</b></button>`).join('')}</div><p class="pozniej" id="wynik-zgadywania" aria-live="polite" style="--po:1.500s">Naciśnij klawisz.</p>`,
            start: (el, dalej) => el.querySelectorAll('.wybor button').forEach(b => b.onclick = () => {
                if (el.classList.contains('sprawdzane')) return;
                const trafione = b.dataset.nr === top.nr, tekst = el.querySelector('#wynik-zgadywania');
                el.classList.add('sprawdzane'); b.classList.add('wybrany');
                tekst.innerText = 'Hmm...';
                // Werbel: klawisze drżą, zanim zapali się właściwy.
                klatki(el, 1700, p => {
                    if (p < 1) return;
                    el.classList.add('zgadniete');
                    el.querySelector(`[data-nr="${CSS.escape(top.nr)}"]`).classList.add('dobry');
                    tekst.innerText = trafione ? 'Zgadza się!' : `Prawie. To ${nazwaSali(top.nr)}.`;
                    if (trafione) konfetti(el);
                    dalej(3200);
                });
            }) });
        if (duzo && d.sale.length > 2 && lista.length >= 5) ekrany.push({ id: 'wyscig', pismo: 'Faster One', tlo: '#c4ccff', tusz: '#0a1270', czas: 12500, html: `<h2 class="duzy">Wyścig sal</h2><p class="sredni licznik-dni">1 ${MIESIACA[m]}</p><div class="tor">${d.sale.map(s => `<div><b class="${s.nr.length > 4 ? 'dluga' : ''}">${ucieczkaHtml(s.nr)}</b><span></span></div>`).join('')}</div><p class="pozniej" style="--po:9.500s">Wygrywa ${ucieczkaHtml(nazwaSali(top.nr))}. Razem ${d.ileSal} ${odmiana(d.ileSal, 'sala', 'sale', 'sal')}.</p>`,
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
        else ekrany.push({ id: 'sale', pismo: 'Bungee', tlo: '#c4ccff', tusz: '#0a1270', czas: 8000, html: `<h2 class="duzy">Twoje sale</h2><ol class="ranking">${d.sale.map((s, i) => `<li style="--i:${i};--s:${(.3 + .7 * s.min / top.min).toFixed(3)}"><b class="${s.nr.length > 4 ? 'dluga' : ''}">${ucieczkaHtml(s.nr)}</b><span>${czasSlownie(s.min)}</span></li>`).join('')}</ol><p class="pozniej">Razem ${d.ileSal} ${odmiana(d.ileSal, 'sala', 'sale', 'sal')}.</p>` });
    } else ekrany.push({ id: 'jedna', pismo: 'Bungee', tlo: '#2438ff', tusz: '#fff', czas: 7000, html: `<p class="maly">Cały miesiąc w jednym miejscu</p><h2 class="olbrzym" style="--n:${Math.max(3, top.nr.length)};--od:1.200s">${literki(top.nr, 4)}</h2><p class="pozniej" style="--po:2.600s">${czasSlownie(top.min)} i ani jednej zdrady.</p>` });

    const suma = d.godziny.reduce((a, b) => a + b, 0) || 1, przed15 = Math.round(d.godziny.slice(0, 15).reduce((a, b) => a + b, 0) / suma * 100);
    if (duzo) ekrany.push({ id: 'prawda', tlo: '#dfe3e8', tusz: '#0b1a2b', pismo: 'Anton', czas: 0, html: `<p class="maly">Prawda czy fałsz?</p><h2 class="duzy">Ponad połowę minut masz przed 15:00</h2><div class="polowki"><button type="button" data-o="1">Prawda</button><button type="button" data-o="0">Fałsz</button></div><p class="pozniej" aria-live="polite" style="--po:1.500s">Wybierz stronę.</p>`,
        start: (el, dalej) => el.querySelectorAll('.polowki button').forEach(b => b.onclick = async () => {
            if (el.classList.contains('wybrane')) return;
            const prawda = przed15 > 50, trafione = (b.dataset.o === '1') === prawda, tekst = el.querySelector('.pozniej');
            el.classList.add('wybrane'); b.classList.add('moje'); tekst.innerText = 'Liczymy godziny...';
            await czekaj(el, 1500);
            el.querySelector(`[data-o="${prawda ? 1 : 0}"]`).classList.add('dobra'); el.classList.add('wiadomo');
            tekst.innerText = `${trafione ? 'Tak jest!' : 'Niespodzianka!'} Przed 15:00 masz ${przed15}% minut.`;
            if (trafione) konfetti(el);
            dalej(3600);
        }) });


    ekrany.push({ id: 'godziny', pismo: 'Limelight', tlo: '#ff9ecb', tusz: '#43002b', czas: 9500, html: `<p class="maly">Twoja pora</p><div class="zegar"><svg viewBox="-150 -150 300 300" aria-hidden="true">${ciag(24, g => `<g transform="rotate(${g * 15})"><path style="--i:${g}" pathLength="1" d="M0 -74V${-(80 + 62 * d.godziny[g] / maxG).toFixed(1)}" stroke="currentColor" stroke-width="13" stroke-linecap="round" opacity="${d.godziny[g] ? 1 : .2}"/></g>`)}</svg><h2>${szczyt}:00</h2></div>
        <p class="pozniej" style="--po:4.700s">Między ${szczyt}:00 a ${szczyt + 1}:00 masz na koncie najwięcej minut.</p>` });

    ekrany.push({ id: 'najdluzsza', pismo: 'Monoton', tlo: '#2fdc6c', tusz: '#03200d', czas: 10500, html: `<svg class="spirala" viewBox="-150 -150 300 300" aria-hidden="true"><path pathLength="1" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="${(() => { const obr = Math.min(9, 2 + d.najdluzsza.min / 30); let s = ''; for (let i = 0; i <= obr * 40; i++) { const a = i / 40 * 6.2832, r = 10 + 134 * i / (obr * 40); s += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); } return s; })()}"/></svg>
        <p class="maly">Najdłuższe ćwiczenie</p><h2 class="duzy mocny" style="--od:3.400s">${literki(czasSlownie(d.najdluzsza.min))}</h2><p class="pozniej" style="--po:4.900s">${d.najdluzsza.dzien} ${MIESIACA[m]}, ${ucieczkaHtml(nazwaSali(d.najdluzsza.sala))}</p>` });

    // Płyta z największymi hitami: pięć najdłuższych ćwiczeń jako utwory.
    if (duzo && lista.length >= 4) {
        const hity = [...lista].sort((a, b) => b.min - a.min).slice(0, 5);
        ekrany.push({ id: 'plyta', tlo: '#ffd21f', tusz: '#1f1700', pismo: 'Righteous', czas: 11500, html: `<div class="gramofon" aria-hidden="true"><svg class="winyl" viewBox="-150 -150 300 300"><circle r="148" fill="#0b0b0b"/>${ciag(14, i => `<circle r="${62 + i * 6}" fill="none" stroke="#fff" stroke-width="1" opacity="${i % 3 ? .16 : .32}"/>`)}<path d="M0 0L-60 -135A148 148 0 0 1 -20 -146Z M0 0L60 135A148 148 0 0 1 20 146Z" fill="#fff" opacity=".13"/><circle r="50" fill="#ff4b2b"/><g transform="scale(.32)" color="#240300">${EMBLEMATY[idTypu]('currentColor')}</g></svg><svg class="ramie" viewBox="0 0 120 260"><path d="M86 34V170L44 232" fill="none" stroke="#ff4b2b" stroke-width="10" stroke-linejoin="round"/><path d="M52 214L22 250" stroke="#ff4b2b" stroke-width="24"/><circle cx="86" cy="34" r="26" fill="#1f1700"/><circle cx="86" cy="34" r="10" fill="#ff4b2b"/></svg></div>
            <h2 class="duzy">Największe hity</h2><ol class="utwory">${hity.map((u, i) => `<li style="--i:${i}"><b>${i + 1}</b><span>${u.d} ${MIESIACA[m]}, ${ucieczkaHtml(nazwaSali(u.nr))}</span><em>${godzinaZMinut(u.min)}</em></li>`).join('')}</ol>` });
    }


    // Porównanie pokazujemy tylko wtedy, gdy jest miłe.
    if (d.percentyl >= 50) ekrany.push({ id: 'tlum', pismo: 'Instrument Serif', tlo: '#e3e3e6', tusz: '#0a0a0a', czas: 9500, html: `<div class="tlum" aria-hidden="true">${ciag(100, i => `<i class="${i < d.percentyl ? 'mniej' : i === d.percentyl || (d.percentyl === 100 && i === 99) ? 'ty' : ''}" style="--i:${i}"></i>`)}</div><h2 class="duzy">Więcej minut niż <span class="liczba" data-licz="${d.percentyl}">0</span>% osób</h2><p class="pozniej" style="--po:4.600s">Wśród uczniów, którzy ćwiczyli w ${MIESIACU[m]}.</p>` });

    const paczki = paczkiZKartami(d);
    ekrany.push({ id: 'paczki', tlo: '#0b0b0b', tusz: '#fff', pismo: 'Bungee', czas: 0, html: `<h2 class="duzy">${paczki.length > 1 ? 'Trzy paczki dla Ciebie' : 'Paczka dla Ciebie'}</h2><div class="stol"></div><p class="pozniej" aria-live="polite" style="--po:1.200s">${paczki.length > 1 ? 'Wybierz pierwszą.' : 'Przeciągnij palcem po pasku, żeby rozerwać.'}</p>`, start: (el, dalej) => { otwieraniePaczek(el, dalej, paczki, MIESIACE[m]); } });


    if (duzo) {
        const [wiek, powod] = wiekCwiczeniowy(d, ileDni);
        ekrany.push({ id: 'wiek', pismo: 'Abril Fatface', tlo: '#ff8a1f', tusz: '#3b1300', czas: 9500, html: `<p class="maly">Twój wiek ćwiczeniowy</p><div class="beben" aria-label="${wiek}">${[...String(wiek)].map((c, i) => `<span aria-hidden="true"><i style="--i:${i};--c:${+c + 20}">${ciag(30, k => `<b>${k % 10}</b>`)}</i></span>`).join('')}</div><p class="sredni" style="animation-delay:4.300s">${odmiana(wiek, 'rok', 'lata', 'lat')}</p><p class="pozniej" style="--po:4.900s">${powod} To żart, ale policzony z Twoich godzin.</p>` });

        const blyski = [[`${liczbaPL(d.minuty)}`, odmiana(d.minuty, 'minuta', 'minuty', 'minut'), '#ff4b2b', '#240300'], [String(ileDni), odmiana(ileDni, 'dzień', 'dni', 'dni'), '#ffd21f', '#1f1700'], [top.nr, 'Twoja sala', '#2438ff', '#fff'], [`${szczyt}:00`, 'Twoja pora', '#ff9ecb', '#43002b'], ['A razem?', 'Złóżmy z tego utwór', '#0b0b0b', '#fff']];
        ekrany.push({ id: 'blyski', pismo: 'Anton', tlo: blyski[0][2], tusz: blyski[0][3], czas: 7400, html: '<h2 class="blysk"></h2><p class="sredni"></p>',
            start: el => {
                const duze = el.querySelector('h2'), male = el.querySelector('p'); let byl = -1;
                klatki(el, 7000, p => {
                    const i = Math.min(4, Math.floor(p * 5.6)); if (i === byl) return; byl = i;
                    const [a, b, tlo, tusz] = blyski[i];
                    duze.innerText = a; male.innerText = b; el.style.background = tlo; el.style.color = tusz; wrOkno().style.setProperty('--tusz', tusz);
                    const kr = ['Unbounded', 'DynaPuff', 'Bungee', 'Limelight', 'Style Script'][i]; duze.style.fontFamily = `"${kr}"`; duze.style.fontWeight = WAGA_PISMA[kr] || 400; duze.style.fontSize = ''; dopasujSlowo(duze, .3);
                    if (!bezRuchu.matches) duze.animate([{ transform: `translateX(${i % 2 ? -70 : 70}%) skewX(${i % 2 ? 16 : -16}deg)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)' });
                });
            } });
    }

    ekrany.push({ id: 'typ', pismo: typ[5], tlo: '#0b0b0b', tusz: '#fff', czas: 14500, html: `<div class="typ-tlo" style="background:${typ[2]}"></div><svg class="losowanie" viewBox="-130 -130 260 260" aria-hidden="true"><path fill="currentColor"/></svg><svg class="emblemat" viewBox="-130 -130 260 260" aria-hidden="true">${EMBLEMATY[idTypu]('currentColor')}</svg><p class="maly">Gdyby Twój miesiąc był utworem</p><div class="typ-nazwa"><p class="olbrzym szukanie" aria-hidden="true"></p><h2 class="olbrzym" style="--n:${typ[0].length}">${literki(typ[0])}</h2></div><p class="pozniej" style="--po:1.500s">${typ[1]}</p>`,
        start: el => {
            const id = Object.keys(TYPY).filter(x => x !== idTypu).sort(() => Math.random() - .5), kolej = [...id, idTypu], sciezka = el.querySelector('.losowanie path'), nazwa = el.querySelector('.szukanie'); let byl = -1;
            klatki(el, 5200, p => {
                // Losowanie zwalnia jak koło fortuny.
                const t = (1 - Math.pow(1 - p, 2.1)) * (kolej.length - 1), i = Math.min(kolej.length - 2, Math.floor(t)), u = t - i, gl = u * u * (3 - 2 * u);
                sciezka.setAttribute('d', sylwetka(kolej[i], kolej[i + 1], gl));
                sciezka.style.transform = `rotate(${(p * 200).toFixed(1)}deg)`;
                const teraz = u > .5 ? i + 1 : i;
                if (teraz !== byl && p < 1) { byl = teraz; const T = TYPY[kolej[teraz]]; nazwa.innerText = T[0]; nazwa.style.fontFamily = `"${T[5]}"`; nazwa.style.fontWeight = WAGA_PISMA[T[5]] || 400; nazwa.style.fontSize = ''; dopasujSlowo(nazwa, .24); el.querySelector('.losowanie').style.color = T[2] === '#1c1e5c' ? '#8fa0ff' : T[2]; }
                if (p < 1) return;
                el.classList.add('odkryte'); el.style.color = typ[3]; wrOkno().style.setProperty('--tusz', typ[3]);
                konfetti(el);
            }, 1200);
        } });

    ekrany.push({ id: 'paragon', pismo: 'VT323', tlo: '#2438ff', tusz: '#fff', czas: 11500, html: `<div class="drukarka"><div class="papier"><p><b>Samorząd Solnej</b><span>${MIESIACE[m]} ${rok}</span></p><hr>${d.sale.map(s => `<p><span>${ucieczkaHtml(duzaLitera(nazwaSali(s.nr)))}</span><span>${s.min} min</span></p>`).join('')}${d.ileSal > d.sale.length ? `<p><span>Inne sale</span><span>${d.minuty - d.sale.reduce((a, s) => a + s.min, 0)} min</span></p>` : ''}<hr><p class="suma"><b>Razem</b><b>${liczbaPL(d.minuty)} min</b></p><p><span>Do zapłaty</span><span>0,00 zł</span></p><hr><p class="srodek">Dziękujemy za ćwiczenie. Zapraszamy ponownie!</p><div class="kreski" aria-hidden="true">${ciag(34, i => `<i style="flex:${1 + (i * 7) % 4}"></i>`)}</div></div></div>` });

    ekrany.push({ id: 'final', tlo: '#0b0b0b', tusz: '#fff', pismo: 'Shrikhand', czas: 0, html: `<div class="podglad"><img alt="Baner z podsumowaniem: ${liczbaPL(d.minuty)} minut, ${ileDni} dni, ${ucieczkaHtml(nazwaSali(top.nr))}, ${typ[0]}"></div>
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
                    if (pierwszy) konfetti(el);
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
            q('od-nowa').onclick = () => pokazEkranPodsumowania(0);
            q('zapisz').onclick = () => { zapisz(); potwierdz(q('zapisz'), 'Zapisano'); };
            if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) q('kopiuj').style.display = 'none';
            else q('kopiuj').onclick = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': teraz.plik })]); potwierdz(q('kopiuj'), 'Skopiowano'); } catch (e) { potwierdz(q('kopiuj'), 'Nie udało się'); } };
            q('udostepnij').onclick = async () => {
                const f = new File([teraz.plik], nazwa(), { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { /* Osoba zamknęła okno udostępniania. */ } return; }
                zapisz(); potwierdz(q('udostepnij'), 'Zapisano plik');
            };
            pokaz();
        } });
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
        const R = poziom ? 500 : H > 1500 ? 500 : 440, cx = poziom ? W - 545 : W / 2, cy = poziom ? H / 2 : R + (H > 1500 ? 90 : 40), kolor = idTypu === 'nokturn' ? TUSZ : TLO, ile = new Date(+rok, m + 1, 0).getDate(), naj = Math.max(...Object.values(d.dni));
        x.fillStyle = '#0b0b0b'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
        const wew = R * .36, krok = (R * .95 - wew) / ile; x.lineCap = 'round';
        for (let i = 0; i < ile; i++) {
            const r = wew + (i + .7) * krok, min = d.dni['d' + (i + 1)] || 0;
            x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
            if (min) { x.lineWidth = krok * .62; x.strokeStyle = kolor; x.beginPath(); x.arc(cx, cy, r, i * .42 - 1.57, i * .42 - 1.57 + .5 + 5.1 * min / naj); x.stroke(); }
        }
        x.fillStyle = kolor; x.beginPath(); x.arc(cx, cy, R * .31, 0, 7); x.fill();
        await znak(idTypu === 'nokturn' ? TLO : TUSZ, cx, cy, R * .23);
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
    const kolory = ['#2fdc6c', '#ff4b2b', '#ffd21f', '#ff9ecb', '#8fd3ff', '#fff'], pole = document.createElement('div');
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
        if (!el.isConnected || el.nextElementSibling) return;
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
    wr = { ekrany: ekranyPodsumowania(d), nr: -1, okno, scena: okno.querySelector('.wr-scena'), punkt: [50, 60], pasek: null, fokus: document.activeElement };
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
    el.innerHTML = e.html;
    wr.scena.appendChild(el);
    wr.okno.style.setProperty('--tusz', e.tusz);
    wr.okno.querySelectorAll('.wr-paski b').forEach((b, i) => { b.style.transform = `scaleX(${i < nr ? 1 : 0})`; });
    // Trzy przejścia na zmianę: koło z miejsca dotknięcia, opadające klawisze i skos.
    const [px, py] = wstecz ? [8, 50] : wr.punkt;
    if (stary && !bezRuchu.matches && !wr.szybko) {
        const kroki = 14, seria = f => Array.from({ length: kroki + 1 }, (_, k) => ({ clipPath: `polygon(${f(k / kroki)})` }));
        const klawiszami = p => { const w = []; for (let i = 0; i < 7; i++) { const h = 100 * Math.min(1, Math.max(0, p * 1.9 - i * .15)); w.push(`${(i * 14.29).toFixed(2)}% ${h}%`, `${((i + 1) * 14.29 + .1).toFixed(2)}% ${h}%`); } return ['0% 0%', ...w, '101% 0%'].join(','); };
        const skosem = p => { const b = 160 * p; return `0% 0%,${b}% 0%,${b - 60}% 100%,0% 100%`; };
        const ruch = wstecz || nr % 3 === 1 ? [{ clipPath: `circle(0% at ${px}% ${py}%)` }, { clipPath: `circle(150% at ${px}% ${py}%)` }] : seria(nr % 3 === 2 ? klawiszami : skosem);
        el.animate(ruch, { duration: 820, easing: 'cubic-bezier(.6, 0, .2, 1)' }).onfinish = () => { while (el.previousElementSibling) el.previousElementSibling.remove(); };
    } else while (el.previousElementSibling) el.previousElementSibling.remove();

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
        klatki(el, 3000, p => { l.innerText = liczbaPL(cel * (1 - Math.pow(1 - p, 4))); }, 1300);
    });
    const odliczaj = ms => {
        if (wr !== stan || stan.nr !== nr) return;
        const b = wr.okno.querySelectorAll('.wr-paski b')[nr];
        if (bezRuchu.matches) { b.style.transform = 'scaleX(1)'; return; } // Bez ruchu ekran czeka na dotknięcie.
        wr.pasek = b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ms, fill: 'forwards' });
        wr.pasek.onfinish = () => { if (wr === stan && stan.nr === nr) { stan.punkt = [50, 100]; pokazEkranPodsumowania(nr + 1); } };
    };
    if (e.start) e.start(el, odliczaj);
    if (e.czas) odliczaj(e.czas); else if (nr === wr.ekrany.length - 1) wr.okno.querySelectorAll('.wr-paski b')[nr].style.transform = 'scaleX(1)';
}

window.addEventListener('DOMContentLoaded', () => {
    const okno = document.getElementById('podsumowanie'), ramka = okno.querySelector('.wr-ramka');
    let start = null, trzyma = 0;
    const pauza = tak => { okno.classList.toggle('pauza', tak); if (wr && wr.pasek && wr.pasek.playState !== 'finished') tak ? wr.pasek.pause() : wr.pasek.play(); };
    ramka.addEventListener('pointerdown', e => {
        if (e.target.closest('button, input')) return;
        start = { x: e.clientX, y: e.clientY, czas: performance.now(), dy: 0 };
        ramka.setPointerCapture(e.pointerId);
        trzyma = setTimeout(() => pauza(true), 180);
    });
    ramka.addEventListener('pointermove', e => {
        if (!start) return;
        start.dy = Math.max(0, e.clientY - start.y);
        if (start.dy > 12) okno.style.transform = `translateY(${start.dy * .6}px) scale(${1 - Math.min(.12, start.dy / 3000)})`;
    });
    const pusc = e => {
        if (!start) return;
        const s = start, trwalo = performance.now() - s.czas;
        start = null; clearTimeout(trzyma); pauza(false);
        if (s.dy > 130) { zamknijPodsumowanie(); return; }
        okno.style.transform = '';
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
    document.getElementById('dev-ekran').innerHTML = opcje([['', 'Od początku'], ['strzal', 'Strzał'], ['zgadnij', 'Zgadywanka z salą'], ['wyscig', 'Wyścig sal'], ['prawda', 'Prawda czy fałsz'], ['plyta', 'Płyta z hitami'], ['paczki', 'Paczki z kartami'], ['typ', 'Utwór miesiąca'], ['paragon', 'Paragon'], ['final', 'Baner do udostępnienia']]);
    document.getElementById('dev-instrument').innerHTML = opcje([['', 'Mój prawdziwy'], ...['Skrzypce', 'Altówka', 'Wiolonczela', 'Kontrabas', 'Gitara', 'Gitara basowa', 'Harfa', 'Fortepian', 'Klawesyn', 'Organy', 'Akordeon', 'Flet', 'Klarnet', 'Obój', 'Fagot', 'Saksofon', 'Trąbka', 'Puzon', 'Waltornia', 'Perkusja', 'Śpiew', 'Lutnictwo', 'Dyrygentura', 'Rytmika', 'Realizator dźwięku'].map(x => [x, x])]);
}
window.devPodsumowanie = async function() {
    const od = document.getElementById('dev-ekran').value;
    ukryjEkran('modal-dev'); await wczytajCzcionki(); otworzPodsumowanie(losoweStatystyki(document.getElementById('dev-wariant').value));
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
