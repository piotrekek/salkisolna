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
const PUDLO = 'M96 85C96 40 128 22 162 26C186 29 190 46 210 46C232 46 236 12 284 10C330 8 356 40 356 85C356 130 330 162 284 160C236 158 232 124 210 124C190 124 186 141 162 144C128 148 96 130 96 85Z';
const EFY = kolor => [1, -1].map(z => `<g transform="translate(264 ${85 + z * 40}) scale(1 ${z})"><path d="M-22 5C-14 14 -6 -2 4 0S16 12 24 2" fill="none" stroke="${kolor}" stroke-width="4" stroke-linecap="round"/><circle cx="-21" cy="1" r="4" fill="${kolor}"/><circle cx="23" cy="6" r="4" fill="${kolor}"/></g>`).join('');

function smyczkowy(gr) {
    return `<path d="${PUDLO}" fill="currentColor"/><path d="M-12 72L206 66V104L-12 98Z" fill="currentColor"/>
        <path d="M-12 73L204 67V103L-12 97Z" fill="${JASNY}" opacity=".16"/>${EFY(JASNY)}
        <rect x="258" y="60" width="7" height="50" rx="3" fill="${JASNY}"/><path d="M300 74L340 80V90L300 96Z" fill="${JASNY}" opacity=".5"/>
        ${ciag(4, i => strunaRys(-12, 77 + i * 5.3, 304, 70 + i * 10, (1.5 + i * .5) * gr, i))}
        ${gra('smyczek', 0, `<path d="M214 -34L238 206" stroke="currentColor" stroke-width="${8 + gr * 2}" stroke-linecap="round"/><path d="M214 -34L238 206" stroke="${BLADY}" stroke-width="${3 * gr}"/>`)}`;
}
function szarpany(strun, bas) {
    return `<path d="M150 85C150 20 206 -20 268 -14C330 -8 372 30 372 85S330 178 268 184C206 190 150 150 150 85Z" fill="currentColor"/><path d="M-12 56H210V114H-12Z" fill="currentColor"/>
        <circle cx="258" cy="85" r="46" fill="none" stroke="${JASNY}" stroke-width="3"/><circle cx="258" cy="85" r="38" fill="${JASNY}" opacity=".22"/>
        ${ciag(8, i => `<path d="M${200 - i * 27 + i * i * .4} 57V113" stroke="${JASNY}" stroke-width="2.500" opacity=".55"/>`)}<rect x="330" y="50" width="9" height="70" rx="4" fill="${JASNY}"/>
        ${ciag(strun, i => strunaRys(-12, 62 + i * 46 / (strun - 1), 334, 62 + i * 46 / (strun - 1), (bas ? 3 : 1.4) + i * .5, i))}`;
}
function klawisze(n, gora, wys, biale, czarne, start = 0) {
    const s = 360 / n, k = [];
    for (let i = 0; i < n; i++) k.push(gra('klawisz', start + i, `<rect x="${(i * s + 1).toFixed(1)}" y="${gora}" width="${(s - 2).toFixed(1)}" height="${wys}" rx="5" fill="${biale}"/>`));
    for (let i = 0; i < n - 1; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) k.push(gra('klawisz', start + i + .5, `<rect x="${((i + 1) * s - s * .29).toFixed(1)}" y="${gora - 4}" width="${(s * .58).toFixed(1)}" height="${(wys * .58).toFixed(1)}" rx="4" fill="${czarne}"/>`));
    return k.join('');
}
const nuta = (x, y, i, para) => gra('nuta', i, `<ellipse cx="${x}" cy="${y}" rx="10" ry="7.500" transform="rotate(-20 ${x} ${y})" fill="currentColor"/><path d="M${x + 9} ${y - 3}V${y - 50}${para ? `H${x + 53}` : 'c2 14 14 14 13 28'}" fill="none" stroke="currentColor" stroke-width="${para ? 5 : 4}"/>${para ? `<ellipse cx="${x + 44}" cy="${y}" rx="10" ry="7.500" transform="rotate(-20 ${x + 44} ${y})" fill="currentColor"/><path d="M${x + 53} ${y - 3}V${y - 50}" stroke="currentColor" stroke-width="4"/>` : ''}`);

const RYSUNKI = {
    skrzypce: () => smyczkowy(1), altowka: () => smyczkowy(1.25), wiolonczela: () => smyczkowy(1.7), kontrabas: () => smyczkowy(2.2),
    gitara: () => szarpany(6), bas: () => szarpany(4, true),
    harfa: () => `<path d="M34 176L296 60" stroke="currentColor" stroke-width="20" stroke-linecap="round"/><path d="M30 178C30 60 40 6 96 10S190 58 300 52" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><circle cx="302" cy="54" r="15" fill="currentColor"/>
        ${ciag(17, i => { const x = 58 + i * 13.4, t = i / 16, y = 14 + 42 * Math.sin(Math.min(1, t * 1.1) * Math.PI / 2); return strunaRys(x, y, x, 176 - (x - 34) * .443 - 8, 2.4, i, 'currentColor'); })}`,
    fortepian: () => klawisze(12, 34, 150, BLADY, 'currentColor'),
    klawesyn: () => klawisze(14, 20, 66, 'currentColor', BLADY) + klawisze(14, 98, 86, 'currentColor', BLADY, 5),
    organy: () => ciag(15, i => { const h = 74 + 84 * Math.abs(i - 7) / 7, x = 7 + i * 23.4; return gra('piszczalka', Math.abs(i - 7), `<path d="M${x} ${176 - h}a9 7 0 0 1 18 0V178H${x}Z" fill="currentColor"/><path d="M${x + 3} 142h12l-3 9h-6z" fill="${JASNY}"/>`); }),
    akordeon: () => `${gra('miech', 0, ciag(9, i => `<path d="M${104 + i * 16} 30l8 8v98l-8 8l-8-8v-98z" fill="currentColor"/><path d="M${104 + i * 16} 36v102" stroke="${JASNY}" stroke-width="2" opacity=".6"/>`))}
        <rect x="14" y="16" width="82" height="142" rx="16" fill="currentColor"/>${ciag(20, i => klapka(32 + (i % 4) * 15.500, 38 + Math.floor(i / 4) * 24, 5.500, i))}
        <rect x="246" y="10" width="100" height="152" rx="16" fill="currentColor"/>${ciag(9, i => gra('klapka', i, `<rect x="296" y="${19 + i * 15}" width="44" height="13" rx="3" fill="${BLADY}"/>`))}${ciag(8, i => [2, 6].includes(i) ? '' : `<rect x="294" y="${29 + i * 15}" width="24" height="8" rx="2" fill="currentColor"/>`)}<path d="M264 36V136" stroke="${JASNY}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 14"/>`,
    flet: () => `<rect x="14" y="76" width="360" height="24" rx="5" fill="currentColor"/><rect x="8" y="73" width="16" height="30" rx="5" fill="currentColor"/><ellipse cx="72" cy="78" rx="30" ry="13" fill="currentColor"/><ellipse cx="72" cy="76" rx="11" ry="5" fill="${JASNY}"/>
        ${[116, 300].map(x => `<rect x="${x}" y="72" width="16" height="32" rx="4" fill="currentColor"/>`).join('')}<path d="M144 68H292M316 68H360" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
        ${ciag(6, i => klapka(154 + i * 25, 88, 10, i))}${klapka(330, 88, 9, 6)}${klapka(352, 88, 9, 7)}${powietrze('M40 22C56 30 66 44 71 68')}${powietrze('M78 18C76 34 74 48 73 68')}`,
    klarnet: () => `<path d="M2 90L48 74V102L10 98Z" fill="currentColor"/><path d="M4 88L34 78" stroke="${JASNY}" stroke-width="3"/><rect x="50" y="71" width="30" height="34" rx="6" fill="currentColor"/>${rura(prosta(82, 88, 356, 88), t => 24 + 4 * t + 78 * Math.pow(t, 11))}
        <path d="M100 66H270" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect x="188" y="70" width="8" height="36" rx="3" fill="${JASNY}" opacity=".6"/>${[106, 130, 154, 178].map((x, i) => klapka(x, 88, 8.500, i)).join('')}${[212, 238, 264].map((x, i) => klapka(x, 88, 9.500, i + 4)).join('')}
        ${gra('klapka', 7, '<path d="M120 116h34l12 14" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>')}${gra('klapka', 8, '<path d="M214 116h42l10 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>')}${powietrze('M344 60C352 44 354 32 350 18')}${powietrze('M344 116C352 132 354 144 350 158')}`,
    oboj: () => `<path d="M0 83L26 86V92L0 95Z" fill="${BLADY}"/><path d="M22 89H64" stroke="currentColor" stroke-width="6"/>${rura(prosta(60, 89, 348, 89), t => 14 + 8 * t + (t > .84 ? 26 * Math.sin((t - .84) / .16 * 2.5) : 0))}
        <path d="M84 70H286" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>${ciag(9, i => klapka(90 + i * 22 + (i > 3 ? 8 : 0), 89, 6.500, i))}${ciag(5, i => gra('klapka', i + 9, `<path d="M${104 + i * 38} 70v-14h12" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`))}${powietrze('M350 70C356 54 356 42 350 28')}${powietrze('M350 108C356 124 356 136 350 150')}`,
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
    dyrygentura: () => `<path d="M180 18V138C176 158 150 146 104 100C140 124 210 128 262 96C236 104 204 60 184 22" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" opacity=".22"/><path class="kreslone petla" pathLength="1" d="M180 18V138C176 158 150 146 104 100C140 124 210 128 262 96C236 104 204 60 184 22" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        ${[[180, 146], [98, 98], [270, 94], [182, 14]].map(([x, y], i) => gra('beben', i, `<circle cx="${x}" cy="${y}" r="13" fill="currentColor"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${JASNY}">${i + 1}</text>`)).join('')}`,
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
    nokturn: ['Nokturn', 'Najwięcej grasz wieczorem, kiedy szkoła już cichnie.', '#1c1e5c', '#ffd21f', [14, 120, 26]],
    aubada: ['Aubada', 'Tak nazywa się muzyka na powitanie poranka. Ty też zaczynasz wcześnie.', '#ff8a1f', '#3b1300', [20, 118, 15]],
    symfonia: ['Symfonia', 'Jak już siadasz do ćwiczenia, to na długo i na poważnie.', '#ff4b2b', '#2b0500', [9, 122, 44]],
    ostinato: ['Ostinato', 'Dzień po dniu ten sam motyw: przychodzisz i grasz.', '#2fdc6c', '#03200d', [12, 112, 40]],
    fantazja: ['Fantazja', 'Prawie za każdym razem inna sala. Nie lubisz się powtarzać.', '#ff9ecb', '#4a0030', [7, 124, 30]],
    leitmotiv: ['Leitmotiv', 'Zawsze wracasz do tej samej sali.', '#8fd3ff', '#00263f', [6, 116, 58]],
    presto: ['Presto', 'Krótko, szybko i do celu.', '#ffd21f', '#231a00', [24, 124, 9]],
    sonata: ['Sonata', 'Wszystko w równowadze: pora, tempo i długość.', '#dfe3e8', '#0b1a2b', [16, 110, 34]]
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
    const d = { miesiac, minuty: 0, sesje: 0, ileSal: 0, seria: 0, najdluzsza: { min: 0 }, dni: {}, godziny: Array(24).fill(0), tydzien: Array(7).fill(0), sale: [] }, sale = {};
    let seria = 0;
    const szansa = malo ? 0 : rekord || typ === 'ostinato' ? .97 : Math.random() * .4 + .4;
    for (let dz = 1; dz <= ileDni; dz++) {
        const tyg = (new Date(rok, m - 1, dz).getDay() + 6) % 7;
        if (malo ? dz !== 14 : Math.random() > (tyg > 4 ? szansa * .4 : szansa)) { if (tyg < 5) seria = 0; continue; }
        const min = malo ? 45 : typ === 'presto' ? los(15, 38) : rekord || typ === 'symfonia' ? los(100, 230) : los(35, 140);
        const nr = typ === 'leitmotiv' ? pula[Math.random() < .85 ? 0 : 1] : pula[Math.floor(Math.pow(Math.random(), typ === 'fantazja' ? 1 : 1.8) * pula.length)], start = los(...pora) * 60 + los(0, 50);
        for (let i = 0; i < min; i++) d.godziny[Math.min(23, Math.floor((start + i) / 60))]++;
        d.dni['d' + dz] = min; d.minuty += min; d.sesje++; d.tydzien[tyg] += min; sale[nr] = (sale[nr] || 0) + min;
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
const rozeta = ([n, rx, ry], kolor) => `<svg class="rozeta" viewBox="-130 -130 260 260" aria-hidden="true">${ciag(n, i => `<g transform="rotate(${i * 180 / n})"><ellipse style="--i:${i}" rx="${rx}" ry="${ry}" fill="none" stroke="${kolor}" stroke-width="2.600"/></g>`)}</svg>`;
function porownanieUtworow(min) {
    // Orientacyjne czasy: „Bolero” Ravela ok. 15 minut, IX symfonia Beethovena ok. 70 minut.
    const [utwor, czas] = min >= 140 ? ['całą IX symfonię Beethovena', 70] : ['„Bolero” Ravela', 15], razy = Math.floor(min / czas);
    return razy < 1 ? 'Każda minuta się liczy.' : `W tym czasie ${razy === 1 ? 'zmieścisz' : 'zagrasz'} ${utwor}${razy === 1 ? '' : ` ${razy} razy`}.`;
}

// Każdy ekran: kolory, czas trwania, treść i ewentualny ruch po wejściu.
function ekranyPodsumowania(d) {
    const m = +d.miesiac.slice(5) - 1, rok = +d.miesiac.slice(0, 4), imie = String(zalogowanyUczen.imie_nazwisko || '').trim().split(/\s+/)[0], ileDni = Object.keys(d.dni).length, typ = TYPY[typGracza(d)];
    const dniMiesiaca = new Date(rok, m + 1, 0).getDate(), pierwszy = (new Date(rok, m, 1).getDay() + 6) % 7, naj = Math.max(...Object.values(d.dni));
    const szczyt = d.godziny.indexOf(Math.max(...d.godziny)), maxG = Math.max(...d.godziny), top = d.sale[0], ekrany = [];
    const zmiana = d.poprzednio ? d.minuty - d.poprzednio : 0;

    ekrany.push({ id: 'wstep', tlo: '#0b0b0b', tusz: '#fff', czas: 5200, html: `<div class="equ" aria-hidden="true">${ciag(18, i => `<i style="--i:${i};--h:${(.25 + .75 * Math.abs(Math.sin(i * 1.3 + 1))).toFixed(2)}"></i>`)}</div>
        <p class="maly">${ucieczkaHtml(imie)}, to był Twój</p><h2 class="olbrzym" style="--n:${MIESIACE[m].length}">${literki(MIESIACE[m], 6)}</h2>` });

    ekrany.push({ id: 'minuty', tlo: '#ff4b2b', tusz: '#240300', czas: 7500, html: `<div class="kregi" aria-hidden="true">${ciag(Math.min(26, Math.max(3, Math.round(d.minuty / 60))), i => `<i style="--i:${i}"></i>`)}</div>
        <p class="maly">Razem w salach szkoły</p><h2 class="olbrzym liczba" style="--n:${Math.max(3, liczbaPL(d.minuty).length)}" data-licz="${d.minuty}">0</h2><p class="sredni">${odmiana(d.minuty, 'minutę', 'minuty', 'minut')} z instrumentem</p>
        <p class="pozniej">${porownanieUtworow(d.minuty)}${zmiana > 0 ? ` O ${czasSlownie(zmiana)} więcej niż miesiąc wcześniej.` : ''}</p>` });

    ekrany.push({ id: 'dni', tlo: '#ffd21f', tusz: '#1f1700', czas: 7000, html: `<p class="maly">Dni z ćwiczeniem</p><h2 class="olbrzym liczba" style="--n:3" data-licz="${ileDni}">0</h2>
        <div class="kalendarz" aria-hidden="true">${ciag(pierwszy, () => '<span></span>')}${ciag(dniMiesiaca, i => { const min = d.dni['d' + (i + 1)] || 0; return `<span><i class="${min ? 'grane' : ''}" style="--i:${i};--s:${min ? (.5 + .5 * min / naj).toFixed(2) : .16}"></i></span>`; })}</div>
        <p class="pozniej">${d.seria >= 3 ? `Najdłuższa seria: ${d.seria} ${odmiana(d.seria, 'dzień', 'dni', 'dni')} z rzędu. Wolne weekendy jej nie przerywają.` : 'Im większe koło, tym dłużej trwało ćwiczenie.'}</p>` });

    if (d.sale.length > 1) {
        const opcje = d.sale.slice(0, 3).sort((a, b) => a.nr.localeCompare(b.nr, 'pl', { numeric: true }));
        ekrany.push({ id: 'zgadnij', tlo: '#2438ff', tusz: '#fff', czas: 0, html: `<h2 class="duzy">Zgadnij, gdzie grasz najwięcej</h2><div class="wybor">${opcje.map((s, i) => `<button type="button" style="--i:${i}" data-nr="${ucieczkaHtml(s.nr)}" class="${s.nr.length > 4 ? 'dluga' : ''}"><b>${ucieczkaHtml(s.nr)}</b></button>`).join('')}</div><p class="pozniej" id="wynik-zgadywania" aria-live="polite">Naciśnij klawisz.</p>`,
            start: (el, dalej) => el.querySelectorAll('.wybor button').forEach(b => b.onclick = () => {
                if (el.classList.contains('zgadniete')) return;
                el.classList.add('zgadniete');
                const trafione = b.dataset.nr === top.nr;
                b.classList.add('wybrany');
                el.querySelector(`[data-nr="${CSS.escape(top.nr)}"]`).classList.add('dobry');
                el.querySelector('#wynik-zgadywania').innerText = trafione ? 'Zgadza się!' : `Prawie. To ${nazwaSali(top.nr)}.`;
                if (trafione) konfetti(el);
                dalej(3200);
            }) });
        ekrany.push({ id: 'sale', tlo: '#c4ccff', tusz: '#0a1270', czas: 7000, html: `<h2 class="duzy">Twoje sale</h2><ol class="ranking">${d.sale.map((s, i) => `<li style="--i:${i};--s:${(.3 + .7 * s.min / top.min).toFixed(3)}"><b class="${s.nr.length > 4 ? 'dluga' : ''}">${ucieczkaHtml(s.nr)}</b><span>${czasSlownie(s.min)}</span></li>`).join('')}</ol><p class="pozniej">Razem ${d.ileSal} ${odmiana(d.ileSal, 'sala', 'sale', 'sal')}.</p>` });
    } else ekrany.push({ id: 'jedna', tlo: '#2438ff', tusz: '#fff', czas: 6000, html: `<p class="maly">Cały miesiąc w jednym miejscu</p><h2 class="olbrzym" style="--n:${Math.max(3, top.nr.length)}">${literki(top.nr, 4)}</h2><p class="pozniej">${czasSlownie(top.min)} i ani jednej zdrady.</p>` });

    ekrany.push({ id: 'godziny', tlo: '#ff9ecb', tusz: '#43002b', czas: 7000, html: `<p class="maly">Twoja pora</p><div class="zegar"><svg viewBox="-150 -150 300 300" aria-hidden="true">${ciag(24, g => `<g transform="rotate(${g * 15})"><path style="--i:${g}" pathLength="1" d="M0 -74V${-(80 + 62 * d.godziny[g] / maxG).toFixed(1)}" stroke="currentColor" stroke-width="13" stroke-linecap="round" opacity="${d.godziny[g] ? 1 : .2}"/></g>`)}</svg><h2>${szczyt}:00</h2></div>
        <p class="pozniej">Między ${szczyt}:00 a ${szczyt + 1}:00 masz na koncie najwięcej minut.</p>` });

    ekrany.push({ id: 'najdluzsza', tlo: '#2fdc6c', tusz: '#03200d', czas: 7000, html: `<svg class="spirala" viewBox="-150 -150 300 300" aria-hidden="true"><path pathLength="1" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" d="${(() => { const obr = Math.min(9, 2 + d.najdluzsza.min / 30); let s = ''; for (let i = 0; i <= obr * 40; i++) { const a = i / 40 * 6.2832, r = 10 + 134 * i / (obr * 40); s += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1); } return s; })()}"/></svg>
        <p class="maly">Najdłuższe ćwiczenie</p><h2 class="duzy mocny">${literki(czasSlownie(d.najdluzsza.min).replace('godz. ', 'godz. '), 8)}</h2><p class="pozniej">${d.najdluzsza.dzien} ${MIESIACA[m]}, ${ucieczkaHtml(nazwaSali(d.najdluzsza.sala))}</p>` });

    // Porównanie pokazujemy tylko wtedy, gdy jest miłe.
    if (d.percentyl >= 50) ekrany.push({ id: 'tlum', tlo: '#e3e3e6', tusz: '#0a0a0a', czas: 6500, html: `<div class="tlum" aria-hidden="true">${ciag(100, i => `<i class="${i < d.percentyl ? 'mniej' : i === d.percentyl || (d.percentyl === 100 && i === 99) ? 'ty' : ''}" style="--i:${i}"></i>`)}</div><h2 class="duzy">Więcej minut niż <span class="liczba" data-licz="${d.percentyl}">0</span>% osób</h2><p class="pozniej">Wśród uczniów, którzy ćwiczyli w ${MIESIACU[m]}.</p>` });

    ekrany.push({ id: 'typ', tlo: typ[2], tusz: typ[3], czas: 8000, html: `${rozeta(typ[4], typ[3])}<p class="maly">Gdyby Twój miesiąc był utworem</p><h2 class="olbrzym" style="--n:${typ[0].length}">${literki(typ[0], 14)}</h2><p class="pozniej">${typ[1]}</p>` });

    ekrany.push({ id: 'final', tlo: '#0b0b0b', tusz: '#fff', czas: 0, html: `<div class="karta-final"><img alt="Karta z podsumowaniem: ${liczbaPL(d.minuty)} minut, ${ileDni} dni, ${ucieczkaHtml(nazwaSali(top.nr))}, ${typ[0]}"></div><div class="final-akcje"><button type="button" class="wr-btn" data-akcja="udostepnij">Udostępnij</button><button type="button" class="wr-btn cicha" data-akcja="od-nowa">Od początku</button></div>`,
        start: async el => {
            const plik = await kartaDoUdostepnienia(d, imie, typ);
            const adres = URL.createObjectURL(plik), obraz = el.querySelector('img');
            obraz.src = adres;
            obraz.onload = () => { el.classList.add('gotowe'); konfetti(el); };
            el.querySelector('[data-akcja="od-nowa"]').onclick = () => pokazEkranPodsumowania(0);
            el.querySelector('[data-akcja="udostepnij"]').onclick = async () => {
                const f = new File([plik], `moj-${usunPolskieZnaki(MIESIACE[m])}.png`, { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { /* Osoba zamknęła okno udostępniania. */ } return; }
                const a = document.createElement('a'); a.href = adres; a.download = f.name; a.click();
            };
        } });
    return ekrany;
}

// Obraz 1080 × 1350: to samo widać na ekranie i to samo trafia do udostępnienia.
async function kartaDoUdostepnienia(d, imie, typ) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), m = +d.miesiac.slice(5) - 1, font = getComputedStyle(document.body).fontFamily;
    c.width = 1080; c.height = 1350;
    x.fillStyle = typ[2]; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = x.fillStyle = typ[3];
    const [n, rx, ry] = typ[4];
    x.save(); x.translate(790, 250); x.lineWidth = 5;
    for (let i = 0; i < n; i++) { x.beginPath(); x.ellipse(0, 0, rx * 3.1, ry * 3.1, i * Math.PI / n, 0, 7); x.stroke(); }
    x.restore();
    const pisz = (t, px, py, rozmiar, maks = 940, waga = 650) => {
        do { x.font = `${waga} ${rozmiar}px ${font}`; try { x.letterSpacing = `${-rozmiar * .035}px`; } catch (e) { /* Starsze Safari. */ } rozmiar -= 4; } while (x.measureText(t).width > maks && rozmiar > 20);
        x.fillText(t, px, py);
    };
    pisz(`${imie}, ${MIESIACE[m]}`, 70, 726, 54);
    pisz(typ[0], 62, 884, 190);
    [[liczbaPL(d.minuty), odmiana(d.minuty, 'minuta', 'minuty', 'minut')], [String(Object.keys(d.dni).length), 'dni z ćwiczeniem'], [d.sale[0].nr, 'ulubiona sala'], [czasSlownie(d.najdluzsza.min).replace(' godz.', ' h'), 'najdłuższe ćwiczenie']].forEach(([duze, male], i) => {
        const px = 70 + (i % 2) * 490, py = 1020 + Math.floor(i / 2) * 160;
        pisz(duze, px, py, 88, 440); pisz(male, px, py + 46, 34, 440, 500);
    });
    pisz('Samorząd Solnej', 70, 1312, 30, 600, 600);
    return new Promise(r => c.toBlob(r, 'image/png'));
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
    pokazEkranPodsumowania(0);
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
    el.style.cssText = `background:${e.tlo};color:${e.tusz};--tlo-ekranu:${e.tlo}`;
    el.innerHTML = e.html;
    wr.scena.appendChild(el);
    wr.okno.style.setProperty('--tusz', e.tusz);
    wr.okno.querySelectorAll('.wr-paski b').forEach((b, i) => { b.style.transform = `scaleX(${i < nr ? 1 : 0})`; });
    // Nowy kolor rozlewa się z miejsca dotknięcia.
    const [px, py] = wstecz ? [8, 50] : wr.punkt;
    if (stary && !bezRuchu.matches) {
        el.animate([{ clipPath: `circle(0% at ${px}% ${py}%)` }, { clipPath: `circle(150% at ${px}% ${py}%)` }], { duration: 720, easing: 'cubic-bezier(.6, 0, .2, 1)' }).onfinish = () => { while (el.previousElementSibling) el.previousElementSibling.remove(); };
    } else while (el.previousElementSibling) el.previousElementSibling.remove();

    // Największe słowo zawsze wypełnia szerokość ekranu, ale nigdy z niej nie wychodzi.
    el.querySelectorAll('.olbrzym').forEach(o => {
        if (o.dataset.licz) o.innerText = liczbaPL(+o.dataset.licz);
        const r = wr.okno.querySelector('.wr-ramka'), szer = r.clientWidth * .86, teraz = parseFloat(getComputedStyle(o).fontSize);
        o.style.fontSize = Math.floor(Math.min(r.clientWidth * .46, r.clientHeight * .24, teraz * szer / o.offsetWidth)) + 'px';
    });
    el.querySelectorAll('[data-licz]').forEach(l => {
        const cel = +l.dataset.licz, start = performance.now() + 350, trwa = bezRuchu.matches ? 0 : 1700;
        const krok = t => { const p = trwa ? Math.min(1, Math.max(0, (t - start) / trwa)) : 1; l.innerText = liczbaPL(cel * (1 - Math.pow(1 - p, 4))); if (p < 1 && l.isConnected) requestAnimationFrame(krok); };
        krok(performance.now());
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
        if (e.target.closest('button')) return;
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
        else if (e.key === 'ArrowRight' || (e.key === ' ' && !e.target.closest('button'))) { e.preventDefault(); wr.punkt = [92, 50]; pokazEkranPodsumowania(wr.nr + 1); }
        else if (e.key === 'ArrowLeft') pokazEkranPodsumowania(wr.nr - 1);
        else if (e.key === 'Tab') {
            const pola = [...okno.querySelectorAll('button')], i = pola.indexOf(document.activeElement);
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
    document.getElementById('dev-instrument').innerHTML = opcje([['', 'Mój prawdziwy'], ...['Skrzypce', 'Altówka', 'Wiolonczela', 'Kontrabas', 'Gitara', 'Gitara basowa', 'Harfa', 'Fortepian', 'Klawesyn', 'Organy', 'Akordeon', 'Flet', 'Klarnet', 'Obój', 'Fagot', 'Saksofon', 'Trąbka', 'Puzon', 'Waltornia', 'Perkusja', 'Śpiew', 'Lutnictwo', 'Dyrygentura', 'Rytmika', 'Realizator dźwięku'].map(x => [x, x])]);
}
window.devPodsumowanie = () => { ukryjEkran('modal-dev'); otworzPodsumowanie(losoweStatystyki(document.getElementById('dev-wariant').value)); };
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
