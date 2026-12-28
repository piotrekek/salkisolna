const firebaseConfig = {
    apiKey: "AIzaSyDGl7YAsigHECh3C_C6o98NEgTa-WsRYGM",
    authDomain: "posm-sale.firebaseapp.com",
    databaseURL: "https://posm-sale-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "posm-sale",
    storageBucket: "posm-sale.firebasestorage.app",
    messagingSenderId: "894727038124",
    appId: "1:894727038124:web:7504cfac4b3c7663d46b09"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();


// Dwa konta z dostępem do panelu. Każde ma własne hasło, a te same adresy są wpisane w regułach bazy.
const KONTA_PANELU = [
    { email: 'admin@posm.pl', nazwa: 'Dyrekcja' },
    { email: 'opiekun@posm.pl', nazwa: 'Opiekun strony' }
];
const KONTO_OPIEKUNA = 'opiekun@posm.pl';
const kontoPanelu = email => KONTA_PANELU.find(k => k.email === email);

let wszystkieLogi = [];
let statusySal = {}, usterkiSal = {}, aktywneWydania = {};
let bazaUczniow = {}, haslaStartowe = {}, zadaniaKont = {};
let zgodyWeekendowe = {}, zgodyGoscie = {};
let zaznaczeniUczniowieZgody = new Set();

const grupySal = [
    { id: 'IIst', nazwa: '1 Piętro', sale: ['101','102','103','104','105','106','107','108','109','110','111','112','113','114','115','116','117','118','119','120','122','128','129','130','131','132','140','141','142','143','144','145','146','147'] },
    { id: 'Ist', nazwa: 'Parter', sale: ['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','22','40','41','42','43','44','45','46','47','48','49','52','57B'] },
    { id: 'Jazz', nazwa: 'Sale Jazzowe', sale: ['01','02','03','04','06','07','08'] },
    { id: 'Inne', nazwa: 'Sale Inne', sale: ['Koncertowa','Kameralna','Lustrzana','Kryształowa'] },
    { id: 'Klucze', nazwa: 'Klucze', sale: ['Blokada fortepianu','Szatnie','Organy','Studio oświetlenie','Studio kameralna','Dach'] }
];

const bezPrefiksuSala = ['Blokada fortepianu', 'Szatnie', 'Organy', 'Studio oświetlenie', 'Studio kameralna', 'Dach'];
// Klucze do szaf i organów nie są salami, więc się nie liczą.
const saleDoLicznika = ['Jazz', 'Ist', 'IIst', 'Inne'].flatMap(id => grupySal.find(g => g.id === id).sale);
const nazwaSali = nr => bezPrefiksuSala.includes(nr) || !/^\d/.test(nr) ? nr : 'Sala ' + nr;

const el = id => document.getElementById(id);
const pokazGdy = (id, warunek) => el(id).classList.toggle('hidden', !warunek);

// ===== Okna i komunikaty, tak samo jak na stronie uczniów =====
function pokazAlert(tytul, tresc) {
    el('custom-alert-title').innerText = tytul;
    el('custom-alert-text').innerText = tresc;
    pokazEkran('custom-alert-modal');
}
function zamknijAlert() { ukryjEkran('custom-alert-modal'); }
const pokazBlad = err => pokazAlert('Nie udało się', 'Sprawdź internet i spróbuj ponownie.' + (err && err.message ? '\n\n' + err.message : ''));

// slowo: przy nieodwracalnych rzeczach trzeba je przepisać, żeby odblokować przycisk.
function pokazConfirm(tytul, tresc, przycisk, akcja, slowo) {
    el('custom-confirm-title').innerText = tytul;
    el('custom-confirm-text').innerText = tresc;
    const btn = el('custom-confirm-btn'), pole = el('custom-confirm-slowo');
    btn.innerText = przycisk;
    pole.value = '';
    btn.disabled = !!slowo;
    pokazGdy('custom-confirm-przepisz', !!slowo);
    if (slowo) document.querySelector('#custom-confirm-przepisz label').innerText = `Wpisz ${slowo}, żeby potwierdzić`;
    pole.oninput = () => { btn.disabled = pole.value.trim().toUpperCase() !== slowo; };
    btn.onclick = () => { zamknijConfirm(); akcja(); };
    pokazEkran('custom-confirm-modal');
}
function zamknijConfirm() { ukryjEkran('custom-confirm-modal'); }

// Szybkie dwa kliknięcia nie mogą zapisać tego samego dwa razy.
const wysylane = new Set();
function wyslijRaz(co, wyslij) {
    if (wysylane.has(co)) return Promise.resolve();
    wysylane.add(co);
    return wyslij().catch(pokazBlad).finally(() => wysylane.delete(co));
}

// Otwarte okna i elementy, na które ma wrócić fokus po ich zamknięciu.
let otwarteOkna = [];

function ukryjEkran(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const okno = otwarteOkna.find(o => o.id === id);
    const schowaj = () => {
        el.classList.remove('zamykane');
        el.style.setProperty('display', 'none', 'important');
        el.classList.add('hidden');
    };
    if (!okno) { if (!el.classList.contains('zamykane')) schowaj(); return; }
    zamknijRuchem(el, schowaj);
    otwarteOkna = otwarteOkna.filter(o => o !== okno);
    document.getElementById('ekran-dashboardu').inert = otwarteOkna.length > 0;
    // Kafelek sali mógł zostać narysowany od nowa, więc szukamy go też po id.
    const cel = okno.fokus && okno.fokus.isConnected ? okno.fokus : document.getElementById(okno.fokusId);
    if (cel) cel.focus({ preventScroll: true });
}

const bezRuchu = window.matchMedia('(prefers-reduced-motion: reduce)');

// Okno zjeżdża w dół z miejsca, w którym puścił je palec.
function zamknijRuchem(el, schowaj) {
    const tresc = el.querySelector('.okno-tresc');
    if (bezRuchu.matches) { tresc.style.transform = ''; schowaj(); return; }
    const naSrodku = el.classList.contains('okno-male') || window.innerWidth >= 860;
    el.classList.add('zamykane');
    const ruch = tresc.animate([{ transform: tresc.style.transform || 'none', opacity: 1 }, naSrodku ? { transform: 'scale(.94)', opacity: 0 } : { transform: 'translateY(100%)', opacity: 1 }],
        { duration: naSrodku ? 160 : 260, easing: 'cubic-bezier(.4, 0, .9, .6)', fill: 'forwards' });
    let gotowe = false;
    const koniec = () => {
        if (gotowe) return;
        gotowe = true;
        // Okno otwarte ponownie w trakcie zamykania zostaje na ekranie.
        if (otwarteOkna.some(o => o.id === el.id)) return;
        schowaj();
        tresc.style.transform = '';
        ruch.cancel();
    };
    ruch.onfinish = koniec;
    setTimeout(koniec, 400);
}

// Przeciągnięcie okna w dół je zamyka.
document.addEventListener('pointerdown', e => {
    const uchwyt = e.target.closest('.okno-gora');
    if (!uchwyt || e.target.closest('button') || window.innerWidth >= 860) return;
    const tresc = uchwyt.closest('.okno-tresc'), start = e.clientY, czas = performance.now();
    let dy = 0;
    uchwyt.setPointerCapture(e.pointerId);
    const ruszaj = ev => { dy = Math.max(0, ev.clientY - start); tresc.style.animation = 'none'; tresc.style.transform = `translateY(${dy}px)`; };
    const pusc = () => {
        uchwyt.removeEventListener('pointermove', ruszaj);
        uchwyt.removeEventListener('pointerup', pusc);
        uchwyt.removeEventListener('pointercancel', pusc);
        if (dy > 110 || (dy > 30 && dy / (performance.now() - czas) > .6)) { ukryjEkran(uchwyt.closest('.okno').id); return; }
        if (dy) tresc.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.16, 1, .3, 1)' });
        tresc.style.transform = '';
    };
    uchwyt.addEventListener('pointermove', ruszaj);
    uchwyt.addEventListener('pointerup', pusc);
    uchwyt.addEventListener('pointercancel', pusc);
});

function pokazEkran(id, type = 'flex') {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.classList.contains('okno') && !otwarteOkna.some(o => o.id === id)) {
        const fokus = document.activeElement;
        otwarteOkna.push({ id, fokus: fokus === document.body ? null : fokus, fokusId: fokus ? fokus.id : '' });
        document.getElementById('ekran-dashboardu').inert = true;
    }
    el.classList.remove('hidden', 'zamykane');
    const tresc = el.querySelector('.okno-tresc');
    if (tresc) { tresc.getAnimations().forEach(a => a.cancel()); tresc.style.transform = tresc.style.animation = ''; }
    el.style.setProperty('display', type, 'important');
    if (el.classList.contains('okno')) (el.classList.contains('okno-male') ? el.querySelector('.btn') : el.querySelector('.okno-tresc')).focus();
}

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !otwarteOkna.length) return;
    const id = otwarteOkna[otwarteOkna.length - 1].id;
    if (id === 'custom-confirm-modal') zamknijConfirm(); else ukryjEkran(id);
});
document.addEventListener('click', e => {
    if (e.target.classList.contains('okno') && !e.target.classList.contains('okno-male')) ukryjEkran(e.target.id);
});

// ===== Struny: na szerokim ekranie jedna struna to jedna sala. Na telefonie struna łączy 2-3 sąsiednie sale =====
// i świeci tym mocniej, im więcej z nich jest wolnych.
const ODSTEP_STRUN = 13;
const zestawyStrun = [];

function utworzStruny(canvas, ile) {
    const ctx = canvas.getContext('2d'), sale = new Array(ile).fill(0);
    let struny = [], naStrune = 1, klatka = 0, szer = 0, wys = 0, zwykla = [], wolna = [], alfa = .2;

    function wczytajKolory() {
        const styl = getComputedStyle(canvas), rgb = n => styl.getPropertyValue(n).trim().split(/\s+/).map(Number);
        zwykla = rgb('--struna'); wolna = rgb('--struna-wolna'); alfa = +styl.getPropertyValue('--struna-alfa');
        odswiez();
    }
    // Obrys jak rama fortepianu: krótkie struny po lewej, długie po prawej.
    const gora = i => wys * (1 - (.2 + .72 * Math.pow(i / Math.max(1, struny.length - 1), 2.1)));

    function przelicz() {
        struny.forEach((s, i) => {
            const grupa = sale.slice(i * naStrune, (i + 1) * naStrune);
            s.cel = grupa.reduce((a, b) => a + b, 0) / grupa.length;
        });
    }
    function rysuj(teraz) {
        klatka = 0;
        let zyje = false;
        const odstep = szer / struny.length;
        ctx.clearRect(0, 0, szer, wys);
        ctx.lineWidth = Math.min(3.6, Math.max(2, odstep * .24));
        ctx.lineCap = 'round';
        struny.forEach((s, i) => {
            const t = (teraz - s.od) / 1000;
            if (t >= 0) s.swieci += (s.cel - s.swieci) * .16;
            if (Math.abs(s.cel - s.swieci) > .01) zyje = true; else s.swieci = s.cel;
            let wychylenie = 0;
            if (s.drganie) {
                if (t < 0) zyje = true;
                else {
                    const sila = s.drganie * Math.exp(-t * 2.6);
                    if (sila > .15) { wychylenie = sila * Math.sin(t * (46 - 22 * i / struny.length)); zyje = true; } else s.drganie = 0;
                }
            }
            const px = (i + .5) * odstep, y = gora(i), k = s.swieci;
            ctx.beginPath();
            ctx.moveTo(px, wys + 4);
            ctx.quadraticCurveTo(px + wychylenie * 2, (wys + y) / 2, px, y);
            ctx.strokeStyle = `rgba(${zwykla.map((c, n) => Math.round(c + (wolna[n] - c) * Math.min(1, k * 3))).join(',')},${alfa + (1 - alfa) * k})`;
            ctx.stroke();
        });
        if (zyje) odswiez();
    }
    function odswiez() { if (!klatka && struny.length) klatka = requestAnimationFrame(rysuj); }
    function szarpnijStrune(s, sila, opoznienie = 0) {
        if (!s) return;
        s.od = performance.now() + opoznienie;
        s.drganie = bezRuchu.matches ? 0 : sila;
        odswiez();
    }
    // Zanim płótno dostanie rozmiar, zapamiętujemy przebieg i gramy go potem.
    let czekajacy = null;
    function przebiegnij(sila = 6, opoznienie = 0) {
        if (!struny.length) { czekajacy = [sila, performance.now() + opoznienie]; return; }
        struny.forEach((s, i) => szarpnijStrune(s, sila, bezRuchu.matches ? 0 : opoznienie + i * 860 / struny.length));
    }
    new ResizeObserver(() => {
        const r = canvas.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
        if (!r.width) return;
        szer = canvas.clientWidth; wys = canvas.clientHeight;
        canvas.width = Math.round(szer * dpr); canvas.height = Math.round(wys * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        naStrune = Math.max(1, Math.ceil(ODSTEP_STRUN * ile / szer));
        const n = Math.ceil(ile / naStrune);
        if (struny.length !== n) { struny = Array.from({ length: n }, () => ({ swieci: 0, cel: 0, drganie: 0, od: 0 })); przelicz(); }
        wczytajKolory();
        if (czekajacy) { const [sila, kiedy] = czekajacy; czekajacy = null; przebiegnij(sila, Math.max(0, kiedy - performance.now())); }
    }).observe(canvas);

    const zestaw = {
        ustaw(i, jestWolna) {
            if (sale[i] === +jestWolna) return;
            sale[i] = +jestWolna;
            przelicz();
            szarpnijStrune(struny[Math.floor(i / naStrune)], 5);
        },
        przebiegnij,
        ktora(px) { return Math.max(0, Math.min(ile - 1, Math.floor(px / szer * ile))); },
        szarpnij(i, sila) { szarpnijStrune(struny[Math.floor(i / naStrune)], sila); },
        wczytajKolory
    };
    zestawyStrun.push(zestaw);
    return zestaw;
}

function strunyPodPalcem(idPlotna, ile, idPola) {
    const canvas = document.getElementById(idPlotna), struny = utworzStruny(canvas, ile);
    let ostatnia = -1;
    const pole = document.getElementById(idPola);
    pole.addEventListener('pointermove', e => {
        const i = struny.ktora(e.clientX - canvas.getBoundingClientRect().left);
        if (i !== ostatnia) { ostatnia = i; struny.szarpnij(i, 6); }
    });
    pole.addEventListener('pointerleave', () => { ostatnia = -1; });
    return struny;
}

function parsowacCzas(czasStr) {
    if (!czasStr) return Date.now();
    const bezpiecznyFormat = String(czasStr).replace(' ', 'T');
    const zdekodowany = Date.parse(bezpiecznyFormat);
    return isNaN(zdekodowany) ? Date.now() : zdekodowany;
}

function wyciagnijTekstKomorki(val) {
    if (val === null || val === undefined) return '';
    if (typeof val === 'object' && val.richText) {
        return val.richText.map(rt => rt.text).join('');
    }
    return String(val).trim();
}

function ucieczkaHtml(tekst) {
    if (!tekst) return "";
    return String(tekst).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Wartość wstawiana do onclick="f(...)": najpierw jako napis JavaScript, potem jako atrybut HTML.
function doKliku(x) {
    return ucieczkaHtml(JSON.stringify(String(x)));
}

function usunPolskieZnaki(str) {
    if (!str) return "";
    const mapa = {'ą':'a','ć':'c','ę':'e','ł':'l','ń':'n','ó':'o','ś':'s','ź':'z','ż':'z','Ą':'a','Ć':'c','Ę':'e','Ł':'l','Ń':'n','Ó':'o','Ś':'s','Ź':'z','Ż':'z'};
    return String(str).replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, c => mapa[c] || c).toLowerCase().trim();
}

function formatujDateYMD(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function dataSprzedDni(ile, bazaDataStr) {
    const d = bazaDataStr ? new Date(bazaDataStr + 'T12:00:00') : new Date();
    d.setDate(d.getDate() - ile);
    return formatujDateYMD(d);
}

function dzisiajDataString() { return formatujDateYMD(new Date()); }

function biezacyMiesiacString() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }

function formatujDateTeraz(d = new Date()) { return formatujDateYMD(d) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0'); }

const dzienZ = ymd => new Date(ymd + 'T12:00:00');
const opisDnia = (ymd, opcje) => ymd ? dzienZ(ymd).toLocaleDateString('pl-PL', opcje || { weekday: 'long', day: 'numeric', month: 'long' }) : '-';

// "2–3 stycznia", "31 grudnia – 2 stycznia"
function opisZakresu(od, doDnia, zRokiem) {
    if (!doDnia || od === doDnia) return opisDnia(od, { day: 'numeric', month: 'long', year: zRokiem ? 'numeric' : undefined });
    const a = dzienZ(od), b = dzienZ(doDnia), koniec = b.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: zRokiem ? 'numeric' : undefined });
    if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()}–${koniec}`;
    return `${a.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: zRokiem && a.getFullYear() !== b.getFullYear() ? 'numeric' : undefined })} – ${koniec}`;
}
const nazwaMiesiaca = ym => dzienZ(ym + '-01').toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
const wielka = t => t.charAt(0).toUpperCase() + t.slice(1);

function odmien(n, jeden, dwa, piec) {
    if (n === 1) return jeden;
    return n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? dwa : piec;
}
function opisCzasu(min) {
    if (min < 60) return min + ' min';
    return `${Math.floor(min / 60)} godz.${min % 60 ? ' ' + min % 60 + ' min' : ''}`;
}

function czyPracownik(rola) {
    return ['nauczyciel', 'pracownik', 'administracja', 'obsluga', 'gosc'].includes(String(rola).toLowerCase());
}

function formatujKlase(klasa) {
    if (!klasa) return '-';
    const s = String(klasa).trim();
    if (!s || s === '-') return '-';
    const m = s.match(/^(\d+)\s*([a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+)$/);
    if (m) return m[1] + m[2].toUpperCase();
    return s;
}

function formatujInstrument(inst) {
    if (!inst) return '';
    const s = String(inst).trim();
    if (!s || s === '-') return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
}

const POPULARNE_IMIONA_PL = new Set([
    // Damskie (top 50+)
    'anna','maria','katarzyna','malgorzata','agnieszka','barbara','ewa','magdalena','elzbieta','krystyna',
    'joanna','aleksandra','monika','zofia','teresa','danuta','natalia','julia','karolina','marta',
    'beata','dorota','halina','alicja','jadwiga','jolanta','janina','iwona','grazyna','paulina',
    'irena','zuzanna','justyna','bozena','wiktoria','hanna','urszula','renata','agata','sylwia',
    'maja','patrycja','izabela','emilia','aneta','weronika','ewelin','ewelina','klaudia','martyna',
    'gabriela','lena','oliwia','amelia','laura','pola','klara','antonina','helena','liliana','nina',
    // Męskie (top 50+)
    'piotr','krzysztof','andrzej','tomasz','pawel','jan','michal','marcin','jakub','adam',
    'marek','stanislaw','grzegorz','mateusz','lukasz','wojciech','mariusz','dariusz','zbigniew','maciej',
    'rafal','robert','kamil','dawid','szymon','jacek','jerzy','kacper','jozef','tadeusz',
    'ryszard','artur','jaroslaw','slawomir','janusz','miroslaw','sebastian','damian','patryk','daniel',
    'filip','bartosz','bartlomiej','wiktor','antoni','franciszek','aleksander','mikolaj','maksymilian','igor',
    'dominik','karol','przemyslaw','radek','radoslaw','henryk','kazimierz','roman','waldemar','wieslaw',
    'arkadiusz','konrad','hubert','oskar','oliwier','leon','nikodem','ignacy','tymoteusz','marcel'
]);

function czyPopularneImie(slowo) {
    const s = usunPolskieZnaki(slowo || '');
    return s.length >= 3 && POPULARNE_IMIONA_PL.has(s);
}

function normalizujKolejnoscImieNazwisko(str) {
    const czysty = String(str || '').trim().replace(/\s+/g, ' ');
    const czesci = czysty.split(' ').filter(Boolean);
    if (czesci.length === 2) {
        const pierwszeImie = czyPopularneImie(czesci[0]);
        const drugieImie = czyPopularneImie(czesci[1]);
        if (drugieImie && !pierwszeImie) {
            return `${czesci[1]} ${czesci[0]}`;
        }
    }
    return czysty;
}

function normalizujImieNazwisko(str) {
    return normalizujKolejnoscImieNazwisko(str).toLowerCase();
}

function znajdzDuplikatUcznia(imie, pominUid = null) {
    const cel = normalizujImieNazwisko(imie);
    if (!cel) return null;
    for (const [uid, u] of Object.entries(bazaUczniow)) {
        if (!u || !u.imie_nazwisko) continue;
        if (pominUid && uid === pominUid) continue;
        if (normalizujImieNazwisko(u.imie_nazwisko) === cel) {
            return [uid, u];
        }
    }
    return null;
}

function czyMaAktywnaSale(u) {
    if (!u || !u.imie_nazwisko) return false;
    const szuk = normalizujImieNazwisko(u.imie_nazwisko);
    for (const d of Object.values(statusySal)) {
        if (d && typeof d === 'object' && d.status === 'ZAJĘTA' && d.kto) {
            if (normalizujImieNazwisko(d.kto).includes(szuk)) return true;
        }
    }
    return false;
}

function czyPojedynczyInstrumentJazzowy(nazwa) {
    const t = usunPolskieZnaki(nazwa || "");
    if (!t || t.includes("klasycz")) return false;
    const slowaJazz = ['jazz', 'rozrywk', 'big band', 'big-band', 'estradow', 'gitara elektryczna', 'gitara basowa', 'wokalistyka jazz', 'spiew jazz'];
    return slowaJazz.some(s => t.includes(s));
}

function czyUczenMaInstrumentJazzowy(uczen) {
    if (!uczen) return false;
    if (czyPracownik(uczen.rola) || uczen.jazz === true || uczen.wydzial_jazzowy === true) return true;
    return czyPojedynczyInstrumentJazzowy(uczen.instrument) || czyPojedynczyInstrumentJazzowy(uczen.instrument2 || uczen.instrument_2 || uczen.drugi_instrument);
}

function formatujInstrumentyUcznia(uczen) {
    if (!uczen) return "-";
    const i1 = (uczen.instrument || "").trim();
    const i2 = (uczen.instrument2 || uczen.instrument_2 || uczen.drugi_instrument || "").trim();
    if (i1 && i2) return `${i1} / ${i2}`;
    return i1 || i2 || "-";
}

function wygenerujLoginZImienia(imie) {
    if (!imie) return "uczen";
    const cz = usunPolskieZnaki(imie).replace(/-/g, ' ').split(/\s+/).filter(Boolean);
    if (cz.length > 1) { return cz[0].charAt(0) + '.' + cz.slice(1).join('.'); }
    return cz[0] || "uczen";
}

function losujHaslo9Cyfr() {
    const zakres = 900000000, limit = Math.floor(4294967296 / zakres) * zakres, los = new Uint32Array(1);
    do { crypto.getRandomValues(los); } while (los[0] >= limit);
    return String(100000000 + (los[0] % zakres));
}

function wygenerujUnikalnyLogin(imie, zajete) {
    const baza = wygenerujLoginZImienia(imie).replace(/[^a-z0-9.]/g, '').replace(/\.+/g, '.').replace(/^\.|\.$/g, '') || 'uczen';
    let login = baza, nr = 2;
    while (zajete.has(login)) login = baza + nr++;
    zajete.add(login);
    return login;
}

function zbiorLoginow(pominUid) {
    return new Set(Object.entries(bazaUczniow).filter(([uid, u]) => uid !== pominUid && u && u.login).map(([, u]) => u.login));
}

// Konta logowania zakłada i zmienia aplikacja portierni (ma uprawnienia Admin SDK).
// Panel zostawia jej zadanie w gałęzi zadania_kont.
function dodajZadanieKonta(zmiany, zadanie) {
    zmiany['zadania_kont/' + db.ref('zadania_kont').push().key] = Object.assign({ czas: formatujDateTeraz() }, zadanie);
}

// ===== Historia zmian =====
// Zmiana i wpis do historii idą jednym zapisem, więc nie da się mieć jednego bez drugiego.
function zapisz(zmiany, co, opis) {
    const konto = kontoPanelu((firebase.auth().currentUser || {}).email);
    zmiany['historia_zmian/' + db.ref('historia_zmian').push().key] = { czas: formatujDateTeraz(), kto: konto ? konto.nazwa : '-', co, opis: String(opis || '').slice(0, 1500) };
    return db.ref().update(zmiany);
}
const podSciezka = (sciezka, dane) => Object.fromEntries(Object.entries(dane).map(([k, w]) => [sciezka + '/' + k, w]));
const wymien = (lista, ile = 12) => lista.slice(0, ile).join(', ') + (lista.length > ile ? ` i jeszcze ${lista.length - ile}` : '');
function opiszRoznice(stare, nowe, nazwy) {
    const pokaz = w => typeof w === 'boolean' ? (w ? 'tak' : 'nie') : (w === undefined || w === null || w === '' ? 'brak' : String(w));
    return Object.entries(nazwy).filter(([k]) => k in nowe && pokaz(stare[k]) !== pokaz(nowe[k])).map(([k, n]) => `${n}: ${pokaz(stare[k])} → ${pokaz(nowe[k])}`).join('; ');
}

let historiaZmian = [];
function renderujHistorie() {
    const szukane = usunPolskieZnaki(el('historia-szukaj').value);
    const lista = historiaZmian.filter(h => !szukane || usunPolskieZnaki([h.kto, h.co, h.opis, h.czas].join(' ')).includes(szukane));
    el('ile-zmian').innerText = `${lista.length} ${odmien(lista.length, 'zmiana', 'zmiany', 'zmian')}`;
    el('tabela-historii').innerHTML = lista.map(h => `<tr><td class="liczba">${ucieczkaHtml(String(h.czas || '').slice(0, 16))}</td><td>${kreska(h.kto)}</td><td><b>${ucieczkaHtml(h.co)}</b></td><td class="tekst">${kreska(h.opis)}</td></tr>`).join('')
        || pustyWiersz(4, historiaZmian.length ? 'Nic nie pasuje do wyszukiwania.' : 'Tu pojawi się każda zmiana zrobiona w panelu.');
}

function dodajNoweKonto(zmiany, uid, rekord) {
    const haslo = losujHaslo9Cyfr();
    zmiany['uczniowie/' + uid] = rekord;
    zmiany['hasla_startowe/' + uid] = haslo;
    dodajZadanieKonta(zmiany, { typ: 'ustaw', uid: uid, login: rekord.login, haslo: haslo });
}

function generujIdKonta(mapa) {
    const z = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let k = "";
    do { k = "U"; for (let i = 0; i < 7; i++) k += z.charAt(Math.floor(Math.random() * z.length)); } while (mapa && mapa[k]);
    return k;
}


// ===== Logowanie =====
firebase.auth().onAuthStateChanged(user => {
    if (user && !kontoPanelu(user.email)) { firebase.auth().signOut(); return; }
    if (user) {
        przestanSluchacBlokady();
        ukryjEkran('ekran-logowania');
        pokazEkran('ekran-dashboardu');
        uruchomSystem();
        renderujKontaPanelu();
    } else {
        ukryjEkran('ekran-dashboardu');
        pokazEkran('ekran-logowania');
        pilnujBlokady();
        if (!strunyWejscia) { strunyWejscia = strunyPodPalcem('struny-wejscie', 60, 'ekran-logowania'); strunyWejscia.przebiegnij(7); }
    }
    el('ekran-ladowania').style.opacity = '0';
    setTimeout(() => ukryjEkran('ekran-ladowania'), 300);
});
let strunyWejscia = null;

const czyZleHaslo = err => ['auth/wrong-password', 'auth/user-not-found', 'auth/invalid-credential'].includes(err.code) || String(err.message || '').includes('INVALID_LOGIN_CREDENTIALS');

// ===== Blokada po błędnych hasłach =====
// 3 błędy: 30 minut przerwy. Kolejne 3: urządzenie czeka na odblokowanie w Narzędzia i konta.
// Licznik jest w tej przeglądarce, a w bazie tylko lista zablokowanych urządzeń.
const PROBY_NA_RAZ = 3, PRZERWA_PO_BLEDACH = 30 * 60000;
let przesuniecieZegara = 0, startZegara = Date.now() - performance.now(), polaczonoZBaza = false, refBlokady = null, bylaPrzerwa = false;
db.ref('.info/serverTimeOffset').on('value', s => { przesuniecieZegara = s.val() || 0; ustawZegar(); });
db.ref('.info/connected').on('value', s => { polaczonoZBaza = s.val() === true; if (polaczonoZBaza) ustawZegar(); });
// Czas bierzemy z serwera, żeby przestawienie zegara w telefonie nie skracało przerwy.
function ustawZegar() { startZegara = Date.now() + przesuniecieZegara - performance.now(); }
const czasSerwera = () => startZegara + performance.now();
async function poczekajNaBaze() { for (let i = 0; i < 50 && !polaczonoZBaza; i++) await new Promise(r => setTimeout(r, 100)); }
function stanProb() {
    try { return Object.assign({ zle: 0, koniec: 0, id: '', zgloszone: false }, JSON.parse(localStorage.getItem('posm_proby'))); }
    catch (e) { return { zle: 0, koniec: 0, id: '', zgloszone: false }; }
}
const zapiszProby = s => localStorage.setItem('posm_proby', JSON.stringify(s));
function pokazBladLogowania(t) { el('komunikat-bledu').innerText = t; pokazGdy('komunikat-bledu', !!t); }
function nazwaUrzadzenia() {
    const u = navigator.userAgent, z = lista => (lista.find(([w]) => w.test(u)) || [0, 'inne'])[1];
    return z([[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS/, 'Mac'], [/CrOS/, 'Chromebook'], [/Linux/, 'Linux']])
        + ', ' + z([[/Edg/, 'Edge'], [/OPR|Opera/, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']]);
}
function losowyKlucz() {
    const znaki = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    return [...crypto.getRandomValues(new Uint8Array(24))].map(b => znaki[b % znaki.length]).join('');
}
const kodUrzadzenia = id => id.slice(0, 4).toUpperCase();
function odswiezBlokade() {
    const s = stanProb(), przerwa = !s.id && s.koniec > czasSerwera(), stop = !!s.id || przerwa, btn = el('btn-zaloguj');
    if (btn.innerText !== 'Sprawdzam') btn.disabled = stop;
    el('pole-hasla').disabled = stop;
    if (stop) el('pole-hasla').value = '';
    if (s.id) pokazBladLogowania(`To urządzenie jest zablokowane po błędnych hasłach. Odblokujesz je na innym urządzeniu w Centrum Dowodzenia, w Narzędzia i konta. Kod: ${kodUrzadzenia(s.id)}`);
    else if (przerwa) pokazBladLogowania(`Za dużo błędnych haseł. Spróbuj ponownie o ${formatujDateTeraz(new Date(s.koniec - przesuniecieZegara + 59999)).slice(11, 16)}.`);
    else if (bylaPrzerwa) pokazBladLogowania('Możesz spróbować ponownie. Po 3 błędnych hasłach to urządzenie zostanie zablokowane.');
    bylaPrzerwa = przerwa;
    return stop;
}
function zapiszBladHasla() {
    const s = stanProb();
    s.zle++;
    if (s.zle >= 2 * PROBY_NA_RAZ) {
        s.id = losowyKlucz();
        s.zgloszone = false;
    } else if (s.zle === PROBY_NA_RAZ) s.koniec = czasSerwera() + PRZERWA_PO_BLEDACH;
    zapiszProby(s);
    if (s.id) { pilnujBlokady(); return; }
    if (odswiezBlokade()) return;
    const zostalo = PROBY_NA_RAZ - s.zle % PROBY_NA_RAZ;
    pokazBladLogowania(`To nie jest hasło do panelu. ${zostalo === 1 ? 'Została 1 próba' : `Zostały ${zostalo} próby`}, potem ${s.zle < PROBY_NA_RAZ ? 'będzie 30 minut przerwy' : 'to urządzenie zostanie zablokowane'}.`);
}
function przestanSluchacBlokady() { if (refBlokady) { refBlokady.off(); refBlokady = null; } }
async function pilnujBlokady() {
    odswiezBlokade();
    const s = stanProb();
    if (!s.id || refBlokady) return;
    const ref = refBlokady = db.ref('zablokowane_urzadzenia/' + s.id);
    if (!s.zgloszone) {
        try { await ref.set({ urzadzenie: nazwaUrzadzenia(), czas: firebase.database.ServerValue.TIMESTAMP }); }
        catch (e) {
            // Odmowa znaczy, że wpis już jest albo że baza ma stare reguły. Wtedy nie byłoby jak odblokować, więc zostaje sama przerwa.
            const jest = await ref.once('value').then(w => w.exists(), () => false);
            if (!jest) { refBlokady = null; zapiszProby({ zle: PROBY_NA_RAZ, koniec: czasSerwera() + PRZERWA_PO_BLEDACH }); odswiezBlokade(); return; }
        }
        zapiszProby(Object.assign(s, { zgloszone: true }));
    }
    if (refBlokady !== ref) return;
    ref.on('value', w => {
        if (w.exists()) return;
        przestanSluchacBlokady();
        localStorage.removeItem('posm_proby');
        odswiezBlokade();
        pokazBladLogowania('Urządzenie odblokowane. Możesz się zalogować.');
    }, () => {});
}
setInterval(() => { if (!firebase.auth().currentUser && stanProb().koniec) odswiezBlokade(); }, 5000);

// ===== Historia logowań =====
// Przeglądarka dostaje przy pierwszym logowaniu stały znacznik. Kto go nie ma, loguje się z nowego urządzenia.
async function zapiszLogowanie(konto) {
    let id = localStorage.getItem('posm_urzadzenie');
    const nowe = !/^[A-Za-z0-9]{24}$/.test(id || '');
    if (nowe) localStorage.setItem('posm_urzadzenie', id = losowyKlucz());
    const wpis = { czas: firebase.database.ServerValue.TIMESTAMP, kto: konto.nazwa, urzadzenie: nazwaUrzadzenia(), id, nowe };
    const ref = db.ref('logowania_panelu').push();
    try { await ref.set(wpis); }
    catch (e) { setTimeout(() => ref.set(wpis).catch(() => {}), 3000); }
}
let logowaniaPanelu = [];
function renderujLogowania() {
    const moje = localStorage.getItem('posm_urzadzenie');
    el('tabela-logowan').innerHTML = logowaniaPanelu.map(l => `<tr><td class="tekst"><b>${kreska(l.urzadzenie)}</b><small class="liczba">${formatujDateTeraz(new Date(Number(l.czas) || 0)).slice(0, 16)}</small>${l.nowe ? '<span class="nowe-urzadzenie">Nowe urządzenie</span>' : ''}</td><td class="liczba"><b>${ucieczkaHtml(kodUrzadzenia(String(l.id || '-')))}</b>${l.id && l.id === moje ? '<small>to tutaj</small>' : ''}</td><td class="tekst">${kreska(l.kto)}</td></tr>`).join('')
        || pustyWiersz(3, 'Tu pojawi się każde logowanie do panelu.');
}

// Pole jest jedno, a hasło może należeć do każdego z dwóch kont. Zaczynamy od konta używanego ostatnio na tym urządzeniu.
async function zaloguj() {
    const haslo = el('pole-hasla').value.trim(), btn = el('btn-zaloguj');
    const blad = pokazBladLogowania;
    if (!haslo) { blad('Wpisz hasło.'); return; }
    if (btn.disabled) return;
    blad('');
    btn.disabled = true;
    btn.innerText = 'Sprawdzam';
    await poczekajNaBaze();
    if (odswiezBlokade()) { btn.innerText = 'Zaloguj się'; btn.disabled = true; return; }
    const ostatnie = localStorage.getItem('posm_konto_panelu');
    let powod = null;
    for (const konto of [...KONTA_PANELU].sort((a, b) => (b.email === ostatnie) - (a.email === ostatnie))) {
        try {
            await firebase.auth().signInWithEmailAndPassword(konto.email, haslo);
            localStorage.setItem('posm_konto_panelu', konto.email);
            localStorage.removeItem('posm_proby');
            el('pole-hasla').value = '';
            powod = null;
            zapiszLogowanie(konto);
            break;
        } catch (err) {
            if (!powod || !czyZleHaslo(err)) powod = err;
            if (err.code === 'auth/network-request-failed') break;
        }
    }
    btn.disabled = false;
    btn.innerText = 'Zaloguj się';
    if (!powod) return;
    if (czyZleHaslo(powod)) zapiszBladHasla();
    else if (powod.code === 'auth/network-request-failed') blad('Brak połączenia z internetem.');
    else if (powod.code === 'auth/too-many-requests') blad('Za dużo prób. Odczekaj kilka minut i spróbuj ponownie.');
    else blad('Nie udało się zalogować. Spróbuj ponownie.');
}

function wyloguj() { firebase.auth().signOut().then(() => location.reload()); }

function renderujKontaPanelu() {
    const konto = kontoPanelu((firebase.auth().currentUser || {}).email);
    el('kto-zalogowany').innerText = el('haslo-czyje').innerText = konto ? konto.nazwa : '';
    document.querySelectorAll('.tylko-opiekun').forEach(x => x.classList.toggle('hidden', !konto || konto.email !== KONTO_OPIEKUNA));
}

async function zmienHasloAdmina() {
    const obecne = el('admin-haslo-obecne').value.trim(), nowe = el('admin-haslo-nowe1').value.trim(), btn = el('btn-zmien-haslo-admin'), user = firebase.auth().currentUser;
    if (!obecne || !nowe) { pokazAlert('Uwaga', 'Wypełnij wszystkie pola.'); return; }
    if (nowe.length < 8) { pokazAlert('Uwaga', 'Nowe hasło musi mieć co najmniej 8 znaków.'); return; }
    if (nowe !== el('admin-haslo-nowe2').value.trim()) { pokazAlert('Uwaga', 'Nowe hasła nie są takie same.'); return; }
    if (nowe === obecne) { pokazAlert('Uwaga', 'Nowe hasło musi być inne niż obecne.'); return; }
    btn.disabled = true;
    try {
        await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email, obecne));
        await user.updatePassword(nowe);
        zapisz({}, 'Hasło panelu zmienione', `Konto ${kontoPanelu(user.email).nazwa}`).catch(() => {});
        ['admin-haslo-obecne', 'admin-haslo-nowe1', 'admin-haslo-nowe2'].forEach(id => { el(id).value = ''; });
        pokazAlert('Hasło zmienione', 'Przy następnym logowaniu użyj nowego hasła.');
    } catch (err) {
        if (czyZleHaslo(err)) pokazAlert('Uwaga', 'Obecne hasło jest nieprawidłowe.'); else pokazBlad(err);
    } finally { btn.disabled = false; }
}

// ===== Menu =====
const ZAKLADKI = ['statystyki', 'podglad', 'zgody', 'logi', 'narzedzia'];
function zmienZakladke(nazwa) {
    ZAKLADKI.forEach(id => {
        const btn = el('btn-tab-' + id);
        btn.classList.toggle('active', id === nazwa);
        if (id === nazwa) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
        if (id === nazwa) pokazEkran('zakladka-' + id); else ukryjEkran('zakladka-' + id);
    });
    document.body.dataset.widok = nazwa;
    el('btn-tab-' + nazwa).scrollIntoView({ block: 'nearest', inline: 'center' });
    window.scrollTo(0, 0);
}

function ikona(nazwa) { return `<svg class="ik" aria-hidden="true"><use href="#i-${nazwa}"/></svg>`; }

function sprawdzAutomatycznyResetPolnoc(dane) {
    const dzis = dzisiajDataString();
    const teraz = formatujDateTeraz();
    
    for (const [nr, info] of Object.entries(dane)) {
        if (info && typeof info === 'object' && info.status === 'ZAJĘTA' && info.czas) {
            const dataWpisu = info.czas.substring(0, 10);
            if (dataWpisu < dzis) {
                const opisAuto = info.kto ? (info.kto + ' [Zwrot automatyczny]') : 'Zwrot automatyczny';
                db.ref('sale_aktualne/' + nr).set({ status: 'WOLNA', kto: '', czas: teraz });
                db.ref('statystyki_logi').push({ sala: nr, akcja: 'WOLNA', czas: dataWpisu + ' 23:59:59', kto: opisAuto, auto_reset: true });
            }
        }
    }
}

const LIMIT_LOGOW = 1500;
// Dni późniejsze niż ta data są w pamięci w całości; wcześniejsze trzeba pobrać z archiwum.
let granicaPamieci = '';
let archiwumLogow = {};

function posortujLogi(dane) {
    return Object.values(dane || {})
        .filter(x => x && typeof x === 'object' && x.czas)
        .sort((a, b) => String(a.czas).localeCompare(String(b.czas)));
}

// Pierwsze 8 znaków klucza Firebase to czas dodania wpisu.
const ZNAKI_KLUCZA = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
function dataZKlucza(klucz) {
    let ms = 0;
    for (const z of klucz.slice(0, 8)) ms = ms * 64 + ZNAKI_KLUCZA.indexOf(z);
    return formatujDateYMD(new Date(ms));
}
function kluczZCzasu(ms) {
    let klucz = '';
    for (let i = 0; i < 8; i++) { klucz = ZNAKI_KLUCZA[ms % 64] + klucz; ms = Math.floor(ms / 64); }
    return klucz;
}

// Zwraca wszystkie wpisy z okresu [od, do]: starsze z archiwum, nowsze z pamięci.
async function pobierzLogiZOkresu(od, doDnia) {
    const zPamieci = wszystkieLogi.filter(l => {
        const d = l.czas.substring(0, 10);
        return d >= od && d <= doDnia && d > granicaPamieci;
    });
    if (!granicaPamieci || od > granicaPamieci) return zPamieci;

    const koniec = doDnia < granicaPamieci ? doDnia : granicaPamieci;
    const klucz = od + '|' + koniec;
    let wpis = archiwumLogow[klucz];
    if (!wpis || Date.now() - wpis.czas > 300000) {
        wpis = { czas: Date.now(), dane: db.ref('statystyki_logi').orderByChild('czas')
            .startAt(od + ' 00:00:00').endAt(koniec + ' 23:59:59').once('value').then(snap => posortujLogi(snap.val())) };
        archiwumLogow[klucz] = wpis;
        wpis.dane.catch(() => { delete archiwumLogow[klucz]; });
    }
    const wynik = (await wpis.dane).concat(zPamieci);
    uzupelnijZwrotyLogow(wynik);
    return wynik;
}

function przetworzPobraneLogi(snap) {
    let pierwszy = '', ile = 0;
    snap.forEach(w => { if (!ile++) pierwszy = w.key; });
    const nowaGranica = ile >= LIMIT_LOGOW ? dataZKlucza(pierwszy) : '';
    if (nowaGranica !== granicaPamieci) archiwumLogow = {};
    granicaPamieci = nowaGranica;
    wszystkieLogi = posortujLogi(snap.val());
    uzupelnijZwrotyLogow(wszystkieLogi);
    obliczAktywneWydania(wszystkieLogi);

    if (wszystkieLogi.length) {
        const ostatni = wszystkieLogi[wszystkieLogi.length - 1].czas.slice(0, 10), zOd = el('zeszyt-od'), zDo = el('zeszyt-do');
        if (!zOd.dataset.zmieniono) zOd.value = dataSprzedDni(7, ostatni);
        if (!zDo.dataset.zmieniono) zDo.value = ostatni > dzisiajDataString() ? ostatni : dzisiajDataString();
    }
    zastosujFiltry();
    odswiezWidokLive();
    odswiezTabelaLogow();
}

let brakDostepu = false, brakInternetu = false, licznikRozlaczenia = 0;
function pokazUwage() {
    el('pasek-uwagi').innerText = brakDostepu
        ? 'To konto nie ma dostępu do danych. W Firebase trzeba wkleić nowe reguły bazy.'
        : 'Brak połączenia. To, co widzisz, może być nieaktualne.';
    pokazGdy('pasek-uwagi', brakDostepu || brakInternetu);
}
function bladOdczytu() { brakDostepu = true; pokazUwage(); }

let systemUruchomiony = false;
function uruchomSystem() {
    if (systemUruchomiony) return;
    systemUruchomiony = true;
    zmienZakladke('statystyki');
    wygenerujNajblizszeWeekendy();
    wypelnijMiesiace();
    ['gosc-data-od', 'gosc-data-do'].forEach(id => { el(id).value = dzisiajDataString(); });

    const sluchaj = (sciezka, co) => (typeof sciezka === 'string' ? db.ref(sciezka) : sciezka).on('value', co, bladOdczytu);
    db.ref('.info/connected').on('value', snap => {
        clearTimeout(licznikRozlaczenia);
        if (snap.val()) { brakInternetu = false; pokazUwage(); } else licznikRozlaczenia = setTimeout(() => { brakInternetu = true; pokazUwage(); }, 6000);
    });

    sluchaj('uczniowie', snap => { bazaUczniow = snap.val() || {}; renderujTabeleKont(); filtrujSelectUczniowZgody(); renderujNowyRok(); });
    sluchaj('hasla_startowe', snap => { haslaStartowe = snap.val() || {}; renderujTabeleKont(); });
    sluchaj('zadania_kont', snap => { zadaniaKont = snap.val() || {}; renderujTabeleKont(); });
    sluchaj(db.ref('statystyki_logi').limitToLast(LIMIT_LOGOW), przetworzPobraneLogi);
    sluchaj('sale_aktualne', snap => { statusySal = snap.val() || {}; sprawdzAutomatycznyResetPolnoc(statusySal); odswiezWidokLive(); });
    sluchaj('usterki_sal', snap => {
        // Zgłoszenia wysyłają uczniowie, więc wpisy z podejrzanym kluczem pomijamy, a pola zamieniamy na zwykły tekst.
        usterkiSal = {};
        Object.entries(snap.val() || {}).forEach(([id, u]) => {
            if (!u || typeof u !== 'object' || !/^[\w-]+$/.test(id)) return;
            usterkiSal[id] = Object.assign({}, u, { sala: String(u.sala || '-'), czas: String(u.czas || '') });
        });
        renderujUsterkiLive();
        odswiezOknoSali();
    });
    sluchaj('zgody_weekendowe', snap => {
        zgodyWeekendowe = zostawAktualne('zgody_weekendowe', snap.val(), z => {
            if (z.typ === 'miesiac') return !!z.miesiac && z.miesiac < biezacyMiesiacString();
            const ostatni = [z.data_sobota, z.data_niedziela].filter(Boolean).sort().pop();
            return !!ostatni && ostatni < dzisiajDataString();
        });
        renderujZgodyAdmin();
    });
    sluchaj('zgody_goscie', snap => {
        zgodyGoscie = zostawAktualne('zgody_goscie', snap.val(), z => !!z.data_do && z.data_do < dzisiajDataString());
        renderujZgodyGosciAdmin();
    });
    sluchaj(db.ref('historia_zmian').limitToLast(500), snap => { historiaZmian = Object.values(snap.val() || {}).filter(h => h && typeof h === 'object').reverse(); renderujHistorie(); });
    sluchaj('stan_portierni/kopia', snap => { ostatniaKopia = snap.val(); renderujStanKopii(); });
    sluchaj('stan_portierni/program', snap => { programPortierni = snap.val(); renderujProgram(); });
    sluchaj('aktualizacja_portierni/opis', snap => { opisAktualizacji = snap.val(); renderujProgram(); });
    sluchaj('ustawienia_strony', snap => { ustawieniaStrony = snap.val() || {}; renderujWidocznosc(); });
    sluchaj(db.ref('zablokowane_urzadzenia').orderByChild('czas').limitToLast(100), snap => {
        // Wpisy dodają niezalogowane urządzenia, więc bierzemy tylko te z poprawnym kluczem.
        zablokowane = [];
        snap.forEach(w => { const u = w.val(); if (/^[A-Za-z0-9]{24}$/.test(w.key) && u && typeof u === 'object') zablokowane.unshift({ id: w.key, urzadzenie: String(u.urzadzenie || '').slice(0, 60), czas: Number(u.czas) || 0 }); });
        renderujZablokowane();
    });
    sluchaj('nowy_rok', snap => { nowyRok = snap.val(); renderujNowyRok(); });
    sluchaj(db.ref('logowania_panelu').limitToLast(200), snap => { logowaniaPanelu = Object.values(snap.val() || {}).filter(l => l && typeof l === 'object').reverse(); renderujLogowania(); });
    // Obie historie trzymamy rok.
    ['historia_zmian', 'logowania_panelu'].forEach(galaz => db.ref(galaz).orderByKey().endAt(kluczZCzasu(Date.now() - 365 * 86400000)).once('value').then(snap => {
        const stare = Object.fromEntries(Object.keys(snap.val() || {}).map(k => [k, null]));
        if (Object.keys(stare).length) db.ref(galaz).update(stare);
    }).catch(() => {}));
    setInterval(aktualizujLicznikiCzasu, 10000);
}

// Zgody, które minęły, znikają z bazy przy najbliższym otwarciu panelu.
function zostawAktualne(galaz, dane, minela) {
    const wynik = {};
    Object.entries(dane || {}).forEach(([id, z]) => {
        if (!z || typeof z !== 'object') return;
        if (minela(z)) db.ref(galaz + '/' + id).remove(); else wynik[id] = z;
    });
    return wynik;
}

function uzupelnijZwrotyLogow(logi) {
    const ostKto = {};
    logi.forEach(l => {
        if (l.akcja === 'ZAJĘTA' && l.kto) {
            ostKto[l.sala] = l.kto;
        } else if (l.akcja === 'WOLNA') {
            if ((!l.kto || l.kto === '-' || l.kto === 'Zwrot klucza') && ostKto[l.sala]) {
                l.kto = ostKto[l.sala];
            }
            delete ostKto[l.sala];
        }
    });
}

function obliczAktywneWydania(logi) {
    aktywneWydania = {};
    logi.forEach(l => {
        if (l.akcja === 'ZAJĘTA') {
            aktywneWydania[l.sala] = parsowacCzas(l.czas);
        } else if (l.akcja === 'WOLNA' || l.akcja === 'ZABLOKOWANA') {
            delete aktywneWydania[l.sala];
        }
    });
}

function rozbijDaneUcznia(ktoStr) {
    let imie = ktoStr || '-', klasa = '-', instr = '-';
    try {
        const m = imie.match(/\(([^)]+)\)/);
        if (m) {
            klasa = m[1];
            imie = imie.replace(/\([^)]+\)/, '').trim();
        }
        if (imie.includes(' - ')) {
            const p = imie.split(' - ');
            imie = p[0].trim();
            instr = p.slice(1).join(' - ').trim();
        }
    } catch(e) {}
    return { imieNazwisko: imie, klasa: klasa, instrument: instr };
}

// ===== Sale =====
const statusSali = nr => { const d = statusySal[nr]; return typeof d === 'string' ? d : (d && d.status) || 'WOLNA'; };
const klasaStatusu = st => st === 'ZAJĘTA' ? 'zajeta' : (st === 'ZABLOKOWANA' ? 'blokada' : 'wolna');
const ktoWSali = nr => { const d = statusySal[nr]; return d && typeof d === 'object' ? String(d.kto || '') : ''; };
function startSali(nr) {
    const d = statusySal[nr];
    return d && d.czas ? parsowacCzas(d.czas) : (aktywneWydania[nr] || 0);
}
const minutyOd = start => Math.max(0, Math.floor((Date.now() - start) / 60000));

const godzinaZ = ms => String(new Date(ms).getHours()).padStart(2, '0') + ':' + String(new Date(ms).getMinutes()).padStart(2, '0');
const wszystkieKlucze = grupySal.flatMap(g => g.sale);
const pustyWiersz = (kolumn, tekst) => `<tr><td colspan="${kolumn}" class="pusto">${tekst}</td></tr>`;
const kreska = t => t && t !== '-' ? ucieczkaHtml(t) : '<span class="cichy">-</span>';
const NAZWY_STANOW = { wolna: 'Wolna', zajeta: 'Zajęta', blokada: 'Blokada' };

function odswiezWidokLive() {
    const ile = st => wszystkieKlucze.filter(nr => klasaStatusu(statusSali(nr)) === st).length;
    el('ile-wolnych').innerText = ile('wolna');
    el('ile-zajetych').innerText = ile('zajeta');
    el('ile-blokad').innerText = ile('blokada');
    el('live-container').innerHTML = grupySal.map(g => {
        const wolne = g.sale.filter(nr => statusSali(nr) === 'WOLNA').length;
        return `<section><h2>${g.nazwa} <small>${wolne} z ${g.sale.length} ${odmien(g.sale.length, 'wolny', 'wolne', 'wolnych')}</small></h2><div class="siatka-sal">${g.sale.map(kafelekSali).join('')}</div></section>`;
    }).join('');
    const wydane = wszystkieKlucze.filter(nr => statusSali(nr) !== 'WOLNA').sort((a, b) => (statusSali(a) === 'ZABLOKOWANA') - (statusSali(b) === 'ZABLOKOWANA') || startSali(a) - startSali(b));
    el('tabela-kluczy').innerHTML = wydane.map(wierszKlucza).join('') || pustyWiersz(7, 'Wszystkie klucze są na portierni.');
    szukajUcznia();
    odswiezOknoSali();
}

const czyKluczPracownika = nr => /\((nauczyciel|pracownik|administracja|obsługa|gość)/i.test(ktoWSali(nr));
function kafelekSali(nr) {
    const st = klasaStatusu(statusSali(nr)), start = startSali(nr);
    const srodek = {
        wolna: () => '<svg class="klucz-wolny" viewBox="14 40 20 28" aria-hidden="true"><use href="#kluczyk" width="48" height="78"/></svg>',
        zajeta: () => `<span class="kto-ma">${ucieczkaHtml(rozbijDaneUcznia(ktoWSali(nr)).imieNazwisko)}</span><small>${start ? `Od ${godzinaZ(start)}, <span class="czas-trwania" data-start="${start}" data-minuty>${minutyOd(start)} min</span>` : ''}</small>`,
        blokada: () => `<span class="kto-ma">${ucieczkaHtml(ktoWSali(nr) || 'Blokada')}</span>`
    }[st]();
    return `<button type="button" id="live-sala-${nr}" onclick="pokazHistorieSali(${doKliku(nr)})" class="kafel ${st}${nr.length > 4 ? ' dlugi' : ''}"><b>${ucieczkaHtml(nr)}</b>${srodek}<span class="znaki">${st === 'zajeta' && czyKluczPracownika(nr) ? '<i class="kropka-pracownika" title="Pracownik szkoły"></i>' : ''}${maUsterke(nr) ? '<svg class="ik usterka-znak" role="img" aria-label="Usterka"><use href="#i-usterka"/></svg>' : ''}</span><span class="sr">, ${NAZWY_STANOW[st].toLowerCase()}</span></button>`;
}

function wierszKlucza(nr) {
    const st = klasaStatusu(statusSali(nr)), start = st === 'wolna' ? 0 : startSali(nr), os = st === 'zajeta' ? rozbijDaneUcznia(ktoWSali(nr)) : { imieNazwisko: st === 'blokada' ? ktoWSali(nr) || 'Bez podanego powodu' : '-', klasa: '-', instrument: '-' };
    const dzis = start && formatujDateYMD(new Date(start)) === dzisiajDataString();
    return `<tr><td><button type="button" onclick="pokazHistorieSali(${doKliku(nr)})" class="nr-sali">${ucieczkaHtml(nr)}</button></td><td>${znacznikStanu(st, NAZWY_STANOW[st])}</td><td><b>${kreska(os.imieNazwisko)}</b></td><td>${kreska(os.klasa)}</td><td>${kreska(os.instrument)}</td><td class="liczba">${start ? (dzis ? '' : ucieczkaHtml(opisDnia(formatujDateYMD(new Date(start)), { day: 'numeric', month: 'short' })) + ', ') + godzinaZ(start) : '-'}</td><td class="liczba">${st === 'zajeta' && start ? `<span class="czas-trwania" data-start="${start}">${opisCzasu(minutyOd(start))}</span>` : '-'}</td></tr>`;
}
const znacznikStanu = (klasa, tekst) => `<span class="stan"><i class="punkt-stanu ${klasa}"></i>${tekst}</span>`;

// Jedno pole szuka po osobie, klasie, instrumencie i numerze sali. Znaleziona sala pokazuje się także wtedy, gdy jest wolna.
function szukajUcznia() {
    const szukane = usunPolskieZnaki(el('searchInput').value).replace(/^sala\s+/, '');
    const pasuje = nr => usunPolskieZnaki(nr) === szukane || (nr.length > 4 && usunPolskieZnaki(nr).includes(szukane)) || (statusSali(nr) !== 'WOLNA' && usunPolskieZnaki(ktoWSali(nr)).includes(szukane));
    const wyniki = szukane ? wszystkieKlucze.filter(pasuje) : [];
    wszystkieKlucze.forEach(nr => { const k = el('live-sala-' + nr); if (k) k.classList.toggle('podswietlona-sala', wyniki.includes(nr)); });
    pokazGdy('wynikiSzukania', !!szukane);
    el('tabela-wynikow').innerHTML = wyniki.map(wierszKlucza).join('') || pustyWiersz(7, 'Nie ma takiej sali, a nikt taki nie ma teraz klucza.');
}

function aktualizujLicznikiCzasu() {
    document.querySelectorAll('.czas-trwania').forEach(e => { const min = minutyOd(+e.dataset.start); e.innerText = 'minuty' in e.dataset ? min + ' min' : opisCzasu(min); });
}

const listaUsterek = () => Object.entries(usterkiSal).map(([id, u]) => Object.assign({}, u, { id })).sort((a, b) => b.czas.localeCompare(a.czas));
const maUsterke = nr => Object.values(usterkiSal).some(u => u.sala === nr);

function renderujUsterkiLive() {
    const lista = listaUsterek();
    el('badge-usterki-nav').innerText = el('licznik-usterek').innerText = lista.length;
    pokazGdy('badge-usterki-nav', lista.length > 0);
    pokazGdy('sekcja-usterek-live', lista.length > 0);
    el('lista-usterek-live').innerHTML = lista.map(u => `<tr><td><button type="button" onclick="pokazHistorieSali(${doKliku(u.sala)})" class="nr-sali">${ucieczkaHtml(u.sala)}</button></td><td class="tekst"><b>${ucieczkaHtml(u.opis)}</b></td><td>${ucieczkaHtml(u.kto || 'Uczeń')}</td><td class="liczba">${ucieczkaHtml(u.czas || '-')}</td><td class="prawo"><button type="button" onclick="usunUsterke(${doKliku(u.id)})" class="maly">Naprawione</button></td></tr>`).join('');
    odswiezWidokLive();
}

function usunUsterke(id) {
    const u = usterkiSal[id];
    if (!u) return;
    pokazConfirm('Usterka naprawiona?', `${nazwaSali(u.sala)}: ${u.opis}\n\nZgłoszenie zniknie z listy.`, 'Naprawione', () => zapisz({ ['usterki_sal/' + id]: null }, 'Usterka naprawiona', `${nazwaSali(u.sala)}: ${u.opis}`).catch(pokazBlad));
}

// ===== Okno jednej sali =====
let otwartaSala = null, stanOknaSali = '';
function pokazHistorieSali(nr) {
    otwartaSala = nr;
    stanOknaSali = '';
    pokazEkran('modal-historia');
    odswiezOknoSali();
}

function odswiezOknoSali() {
    if (!otwartaSala || !otwarteOkna.some(o => o.id === 'modal-historia')) return;
    const nr = otwartaSala, st = klasaStatusu(statusSali(nr)), start = startSali(nr), os = rozbijDaneUcznia(ktoWSali(nr));
    el('modal-sala-tytul').innerText = nazwaSali(nr);
    el('modal-obecny-stan').innerHTML = znacznikStanu(st, st === 'blokada' ? 'Zablokowana' : NAZWY_STANOW[st]) + {
        wolna: () => '',
        zajeta: () => `<dl><div><dt>Osoba</dt><dd>${ucieczkaHtml(os.imieNazwisko)}${os.klasa !== '-' ? ` (${ucieczkaHtml(os.klasa)})` : ''}</dd></div><div><dt>Instrument</dt><dd>${ucieczkaHtml(os.instrument)}</dd></div>${start ? `<div><dt>Czas</dt><dd><span class="czas-trwania" data-start="${start}">${opisCzasu(minutyOd(start))}</span>, od ${godzinaZ(start)}</dd></div>` : ''}</dl>`,
        blokada: () => `<dl><div><dt>Powód</dt><dd>${ucieczkaHtml(ktoWSali(nr) || 'Nie podano')}</dd></div>${start ? `<div><dt>Od</dt><dd>${ucieczkaHtml(opisDnia(formatujDateYMD(new Date(start)), { day: 'numeric', month: 'long' }))}, ${godzinaZ(start)}</dd></div>` : ''}</dl>`
    }[st]();
    el('modal-usterki-sali').innerHTML = listaUsterek().filter(u => u.sala === nr).map(u => `<div class="ramka"><span class="stan"><svg class="ik usterka-znak" aria-hidden="true"><use href="#i-usterka"/></svg>Zgłoszona usterka</span><p>${ucieczkaHtml(u.opis)}</p><div class="pod-usterka"><small>${ucieczkaHtml(u.kto || 'Uczeń')}, ${ucieczkaHtml(u.czas)}</small><button type="button" onclick="usunUsterke(${doKliku(u.id)})" class="maly">Naprawione</button></div></div>`).join('');

    // Pole z powodem rysujemy tylko przy zmianie stanu, żeby nie kasować wpisywanego tekstu.
    if (stanOknaSali !== nr + st) {
        stanOknaSali = nr + st;
        el('modal-panel-blokady').innerHTML = st === 'blokada'
            ? '<button type="button" onclick="odblokujSale()" class="glowny">Odblokuj salę</button>'
            : '<div><label for="input-powod-blokady">Zablokuj salę</label><div class="pole-z-przyciskiem"><input type="text" id="input-powod-blokady" class="pole" placeholder="Powód blokady..." autocomplete="off"><button type="button" onclick="zablokujSale()" class="maly">Zablokuj</button></div></div>';
    }
    const dzis = dzisiajDataString(), logi = wszystkieLogi.filter(l => l.sala === nr && l.czas.startsWith(dzis));
    el('modal-historia-lista').innerHTML = logi.slice().reverse().map(l => `<tr><td class="liczba">${ucieczkaHtml(l.czas.slice(11, 16))}</td><td>${znacznikLogu(l)}</td><td>${kreska(ktoWLogu(l).imieNazwisko)}</td></tr>`).join('') || pustyWiersz(3, 'Brak wpisów z dzisiaj.');
}

function zmienBlokade(nr, status, powod, akcja, ktoLog) {
    const teraz = formatujDateTeraz(), zmiany = {};
    zmiany['sale_aktualne/' + nr] = { status, kto: powod, czas: teraz };
    zmiany['statystyki_logi/' + db.ref('statystyki_logi').push().key] = { sala: nr, akcja, czas: teraz, kto: ktoLog };
    return wyslijRaz('blokada', () => zapisz(zmiany, status === 'WOLNA' ? 'Sala odblokowana' : 'Sala zablokowana', nazwaSali(nr) + (powod ? `: ${powod}` : '')));
}
function zablokujSale() {
    const nr = otwartaSala, powod = el('input-powod-blokady').value.trim() || 'Blokada administracyjna';
    const zablokuj = () => zmienBlokade(nr, 'ZABLOKOWANA', powod, 'ZABLOKOWANA', `Administracja (${powod})`);
    if (statusSali(nr) !== 'ZAJĘTA') { zablokuj(); return; }
    pokazConfirm('Ktoś ma ten klucz', `${rozbijDaneUcznia(ktoWSali(nr)).imieNazwisko} nie zwrócił(a) jeszcze klucza. Po zablokowaniu system przestanie pokazywać, kto go ma.`, 'Zablokuj mimo to', zablokuj);
}
function odblokujSale() { zmienBlokade(otwartaSala, 'WOLNA', '', 'ODBLOKOWANA', 'Administracja (Odblokowanie)'); }

// ===== Zgody =====
function wygenerujNajblizszeWeekendy() {
    const sobota = new Date();
    sobota.setHours(12, 0, 0, 0);
    sobota.setDate(sobota.getDate() + (sobota.getDay() === 0 ? -1 : 6 - sobota.getDay()));
    el('zgoda-prosty-weekend').innerHTML = Array.from({ length: 8 }, (_, i) => {
        const sob = new Date(sobota), ndz = new Date(sobota);
        sob.setDate(sobota.getDate() + i * 7);
        ndz.setDate(sobota.getDate() + i * 7 + 1);
        const a = formatujDateYMD(sob), b = formatujDateYMD(ndz);
        return `<option value="${a}|${b}">${opisZakresu(a, b)}${i === 0 ? ' (najbliższy)' : ''}</option>`;
    }).join('');
}

function wypelnijMiesiace() {
    const opcje = (ile, krok) => Array.from({ length: ile }, (_, i) => {
        const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(1); d.setMonth(d.getMonth() + i * krok);
        const ym = formatujDateYMD(d).slice(0, 7);
        return `<option value="${ym}">${wielka(nazwaMiesiaca(ym))}</option>`;
    }).join('');
    el('zgoda-miesiac').innerHTML = opcje(12, 1);
    el('pdf-miesiac').innerHTML = el('in-month').innerHTML = opcje(24, -1);
}

function przelaczTabZgod(tab) {
    ['uczniowie', 'goscie'].forEach(t => {
        el('tab-btn-' + t).classList.toggle('active', t === tab);
        el('tab-btn-' + t).setAttribute('aria-pressed', t === tab);
        pokazGdy('form-zgody-' + t, t === tab);
    });
}

function wymusDzienTygodnia(pole, dzien) {
    if (!pole.value || dzienZ(pole.value).getDay() === dzien) return;
    pokazAlert('Zły dzień', `${wielka(opisDnia(pole.value))}. W tym polu można wybrać tylko ${dzien === 6 ? 'sobotę' : 'niedzielę'}.`);
    pole.value = '';
}

let zaawansowaneZgody = false;
function przelaczZaawansowaneZgody() {
    zaawansowaneZgody = !zaawansowaneZgody;
    pokazGdy('zgoda-panel-zaawansowany', zaawansowaneZgody);
    if (!zaawansowaneZgody) el('zgoda-typ').value = 'weekend_lista';
    przelaczTypZgodyUI();
    el('btn-zgoda-zaawansowane').innerText = zaawansowaneZgody ? 'Ukryj opcje zaawansowane' : 'Zaawansowane (pojedyncze dni, godziny)';
    el('btn-zgoda-zaawansowane').setAttribute('aria-expanded', zaawansowaneZgody);
}
function przelaczTypZgodyUI() {
    const typ = el('zgoda-typ').value;
    pokazGdy('zgoda-sekcja-prosta', typ === 'weekend_lista');
    pokazGdy('zgoda-box-konkretny', typ === 'konkretny');
    pokazGdy('zgoda-box-miesiac', typ === 'miesiac');
}

function filtrujSelectUczniowZgody() {
    const szukane = usunPolskieZnaki(el('zgoda-szukaj-ucznia').value);
    const lista = Object.entries(bazaUczniow).filter(([, u]) => u && u.imie_nazwisko && !czyPracownik(u.rola) && (!szukane || usunPolskieZnaki(`${u.imie_nazwisko} ${u.klasa || ''}`).includes(szukane)))
        .sort((a, b) => a[1].imie_nazwisko.localeCompare(b[1].imie_nazwisko, 'pl'));
    el('zgoda-lista-uczniow').innerHTML = lista.map(([uid, u]) => `<label><input type="checkbox" value="${ucieczkaHtml(uid)}" ${zaznaczeniUczniowieZgody.has(uid) ? 'checked' : ''} onchange="przelaczUczniaZgody(this.value, this.checked)"><span>${ucieczkaHtml(u.imie_nazwisko)}</span><small>${ucieczkaHtml(u.klasa || '-')}</small></label>`).join('') || '<p class="pusto">Nie ma takiego ucznia.</p>';
    policzZaznaczonych();
}
function policzZaznaczonych() { el('zgoda-licznik-wybranych').innerText = [...zaznaczeniUczniowieZgody].filter(uid => bazaUczniow[uid]).length; }
function przelaczUczniaZgody(uid, zaznaczony) {
    if (zaznaczony) zaznaczeniUczniowieZgody.add(uid); else zaznaczeniUczniowieZgody.delete(uid);
    policzZaznaczonych();
}
function zaznaczWidocznychUczniowZgody() {
    document.querySelectorAll('#zgoda-lista-uczniow input').forEach(cb => { cb.checked = true; zaznaczeniUczniowieZgody.add(cb.value); });
    policzZaznaczonych();
}
function odznaczWszystkichUczniowZgody() { zaznaczeniUczniowieZgody.clear(); filtrujSelectUczniowZgody(); }

const godzinyOk = (od, doG) => !!od && !!doG && od < doG;

function dodajZgodeWeekendowa() {
    const wybrani = [...zaznaczeniUczniowieZgody].filter(uid => bazaUczniow[uid]), typ = el('zgoda-typ').value;
    if (!wybrani.length) { pokazAlert('Kto dostaje zgodę?', 'Zaznacz na liście co najmniej jednego ucznia.'); return; }
    let termin;
    if (typ === 'weekend_lista') {
        const [sob, ndz] = el('zgoda-prosty-weekend').value.split('|');
        termin = { typ: 'konkretny', data_sobota: sob, data_niedziela: ndz };
    } else if (typ === 'konkretny') {
        termin = { typ: 'konkretny', data_sobota: el('zgoda-data-sob').value, data_niedziela: el('zgoda-data-ndz').value };
        if (!termin.data_sobota && !termin.data_niedziela) { pokazAlert('Na kiedy?', 'Wybierz datę soboty lub niedzieli.'); return; }
        if ([termin.data_sobota, termin.data_niedziela].sort().pop() < dzisiajDataString()) { pokazAlert('Ten dzień już minął', 'Wybierz dzisiejszą albo późniejszą datę.'); return; }
    } else termin = { typ: 'miesiac', miesiac: el('zgoda-miesiac').value, dni_miesiaca: el('zgoda-dni-miesiaca').value };

    const godziny = { sob_od: el('zgoda-sob-od').value, sob_do: el('zgoda-sob-do').value, ndz_od: el('zgoda-ndz-od').value, ndz_do: el('zgoda-ndz-do').value };
    if ((maSobote(termin) && !godzinyOk(godziny.sob_od, godziny.sob_do)) || (maNiedziele(termin) && !godzinyOk(godziny.ndz_od, godziny.ndz_do))) { pokazAlert('Sprawdź godziny', 'Godzina końca musi być późniejsza niż początku.'); return; }

    const zmiany = {}, wspolne = Object.assign({ komentarz: el('zgoda-komentarz').value.trim(), wystawil: el('zgoda-wystawil').value.trim(), utworzono: formatujDateTeraz() }, godziny, termin);
    wybrani.forEach(uid => {
        const u = bazaUczniow[uid];
        zmiany['zgody_weekendowe/' + db.ref('zgody_weekendowe').push().key] = Object.assign({ uid, imie_nazwisko: u.imie_nazwisko, klasa: u.klasa || '-' }, wspolne);
    });
    wyslijRaz('zgoda', () => zapisz(zmiany, 'Zgoda wydana', `${opisTerminuZgody(wspolne)}: ${wymien(wybrani.map(uid => bazaUczniow[uid].imie_nazwisko))}`).then(() => {
        el('zgoda-komentarz').value = '';
        odznaczWszystkichUczniowZgody();
        pokazAlert('Zgoda wydana', wybrani.length === 1 ? bazaUczniow[wybrani[0]].imie_nazwisko : `Dostało ją ${wybrani.length} ${odmien(wybrani.length, 'osoba', 'osoby', 'osób')}.`);
    }));
}

const przyciskiWpisu = (edytuj, usun, id) => `<td class="prawo"><button type="button" onclick="${edytuj}(${doKliku(id)})" class="maly">Edytuj</button><button type="button" onclick="${usun}(${doKliku(id)})" class="maly grozny">Usuń</button></td>`;
const wedlugDodania = zbior => Object.entries(zbior).map(([id, z]) => Object.assign({}, z, { id })).sort((a, b) => (b.utworzono || '').localeCompare(a.utworzono || ''));
const maSobote = z => z.typ === 'miesiac' ? z.dni_miesiaca !== 'niedziela' : !!z.data_sobota;
const maNiedziele = z => z.typ === 'miesiac' ? z.dni_miesiaca !== 'sobota' : !!z.data_niedziela;
const opisTerminuZgody = z => z.typ === 'miesiac' ? `${wielka(nazwaMiesiaca(z.miesiac))}, ${maSobote(z) && maNiedziele(z) ? 'soboty i niedziele' : (maSobote(z) ? 'soboty' : 'niedziele')}` : opisZakresu(...[z.data_sobota, z.data_niedziela].filter(Boolean));
const krotkiDzien = d => ucieczkaHtml(opisDnia(d, { weekday: 'short', day: 'numeric', month: 'short' }));

function renderujZgodyAdmin() {
    const lista = wedlugDodania(zgodyWeekendowe);
    el('badge-zgody-nav').innerText = lista.length;
    pokazGdy('badge-zgody-nav', lista.length > 0);
    el('lista-zgod-admin').innerHTML = lista.map(z => {
        const mies = z.typ === 'miesiac', dni = [], godz = [];
        if (maSobote(z)) { dni.push(mies ? 'soboty' : krotkiDzien(z.data_sobota)); godz.push(`Sb ${ucieczkaHtml(z.sob_od)}–${ucieczkaHtml(z.sob_do)}`); }
        if (maNiedziele(z)) { dni.push(mies ? 'niedziele' : krotkiDzien(z.data_niedziela)); godz.push(`Nd ${ucieczkaHtml(z.ndz_od)}–${ucieczkaHtml(z.ndz_do)}`); }
        return `<tr><td><b>${ucieczkaHtml(z.imie_nazwisko)}</b></td><td>${kreska(z.klasa)}</td><td>${mies ? ucieczkaHtml(wielka(nazwaMiesiaca(z.miesiac))) + '<br>' + dni.join(', ') : dni.join('<br>')}</td><td class="liczba">${godz.join('<br>')}</td><td class="tekst">${kreska(z.komentarz)}</td><td class="tekst">${kreska(z.wystawil)}</td>${przyciskiWpisu('otworzEdycjeZgodyUcznia', 'usunZgodeWeekendowa', z.id)}</tr>`;
    }).join('') || pustyWiersz(7, 'Brak aktywnych zgód weekendowych.');
}

function usunZgodeWeekendowa(id) {
    const z = zgodyWeekendowe[id];
    if (z) pokazConfirm('Usunąć zgodę?', `${z.imie_nazwisko} nie dostanie klucza na podstawie tej zgody.`, 'Usuń', () => zapisz({ ['zgody_weekendowe/' + id]: null }, 'Zgoda usunięta', `${z.imie_nazwisko}, ${opisTerminuZgody(z)}`).catch(pokazBlad));
}
function wyczyscWszystkieZgody() {
    const ile = Object.keys(zgodyWeekendowe).length;
    if (!ile) { pokazAlert('Lista jest pusta', 'Nikt nie ma teraz zgody weekendowej.'); return; }
    pokazConfirm('Usunąć wszystkie zgody?', `Zniknie ${ile} ${odmien(ile, 'zgoda weekendowa', 'zgody weekendowe', 'zgód weekendowych')}. Tego nie da się cofnąć.`, 'Usuń wszystkie', () => zapisz({ zgody_weekendowe: null }, 'Usunięte wszystkie zgody', wymien(Object.values(zgodyWeekendowe).map(z => z.imie_nazwisko), 30)).catch(pokazBlad));
}

function otworzEdycjeZgodyUcznia(id) {
    const z = zgodyWeekendowe[id];
    if (!z) return;
    el('edit-zu-id').value = id;
    el('edit-zu-imie').innerText = z.imie_nazwisko;
    pokazGdy('edit-zu-sobota', maSobote(z));
    pokazGdy('edit-zu-niedziela', maNiedziele(z));
    [['sob-od', 'sob_od'], ['sob-do', 'sob_do'], ['ndz-od', 'ndz_od'], ['ndz-do', 'ndz_do'], ['kom', 'komentarz'], ['wystawil', 'wystawil']].forEach(([p, k]) => { el('edit-zu-' + p).value = z[k] || ''; });
    pokazEkran('modal-edycja-zgody-uczen');
}
function zapiszEdycjeZgodyUcznia() {
    const id = el('edit-zu-id').value, z = zgodyWeekendowe[id], w = p => el('edit-zu-' + p).value.trim();
    if (!z) { ukryjEkran('modal-edycja-zgody-uczen'); return; }
    if ((maSobote(z) && !godzinyOk(w('sob-od'), w('sob-do'))) || (maNiedziele(z) && !godzinyOk(w('ndz-od'), w('ndz-do')))) { pokazAlert('Sprawdź godziny', 'Godzina końca musi być późniejsza niż początku.'); return; }
    const nowe = { sob_od: w('sob-od'), sob_do: w('sob-do'), ndz_od: w('ndz-od'), ndz_do: w('ndz-do'), komentarz: w('kom'), wystawil: w('wystawil') };
    const roznice = opiszRoznice(z, nowe, { sob_od: 'Sobota od', sob_do: 'Sobota do', ndz_od: 'Niedziela od', ndz_do: 'Niedziela do', komentarz: 'Uwagi', wystawil: 'Wystawił(a)' });
    if (!roznice) { ukryjEkran('modal-edycja-zgody-uczen'); return; }
    wyslijRaz('zgoda', () => zapisz(podSciezka('zgody_weekendowe/' + id, nowe), 'Zgoda zmieniona', `${z.imie_nazwisko}: ${roznice}`).then(() => ukryjEkran('modal-edycja-zgody-uczen')));
}

// ===== Goście i wydarzenia =====
const POLA_GOSCIA = { 'imie': 'imie_nazwisko', 'data-od': 'data_od', 'data-do': 'data_do', 'godz-od': 'godz_od', 'godz-do': 'godz_do', 'sale-dozwolone': 'sale_dozwolone', 'osoba-odp': 'osoba_odp', 'telefon': 'telefon', 'komentarz': 'komentarz', 'wystawil': 'wystawil' };

// Ten sam zestaw pól jest w formularzu po lewej (gosc-) i w oknie edycji (edit-gosc-).
function czytajGoscia(przedrostek) {
    const dane = {};
    Object.entries(POLA_GOSCIA).forEach(([p, k]) => { dane[k] = el(przedrostek + p).value.trim(); });
    if (dane.imie_nazwisko.length < 3) { pokazAlert('Kto lub co?', 'Podaj nazwę wydarzenia lub imię gościa.'); return null; }
    if (!dane.data_od || !dane.data_do || dane.data_od > dane.data_do) { pokazAlert('Sprawdź daty', 'Data końca nie może być wcześniejsza niż początku.'); return null; }
    if (dane.data_do < dzisiajDataString()) { pokazAlert('Ten termin już minął', 'Wybierz dzisiejszą albo późniejszą datę.'); return null; }
    if (!dane.godz_od || !dane.godz_do) { pokazAlert('Sprawdź godziny', 'Podaj, od której i do której godziny.'); return null; }
    return dane;
}
function dodajZgodeGoscia() {
    const dane = czytajGoscia('gosc-');
    if (!dane) return;
    dane.utworzono = formatujDateTeraz();
    wyslijRaz('gosc', () => zapisz({ ['zgody_goscie/' + db.ref('zgody_goscie').push().key]: dane }, 'Gość lub wydarzenie dodane', `${dane.imie_nazwisko}, ${opisZakresu(dane.data_od, dane.data_do)}`).then(() => {
        ['imie', 'osoba-odp', 'telefon', 'komentarz', 'sale-dozwolone'].forEach(p => { el('gosc-' + p).value = ''; });
        pokazAlert('Dodano', `${dane.imie_nazwisko} pojawi się w podpowiedziach na portierni.`);
    }));
}
function otworzEdycjeGoscia(id) {
    const z = zgodyGoscie[id];
    if (!z) return;
    el('edit-gosc-id').value = id;
    Object.entries(POLA_GOSCIA).forEach(([p, k]) => { el('edit-gosc-' + p).value = z[k] || ''; });
    pokazEkran('modal-edycja-goscia');
}
function zapiszEdycjeGoscia() {
    const dane = czytajGoscia('edit-gosc-');
    if (!dane) return;
    const id = el('edit-gosc-id').value, stare = zgodyGoscie[id];
    const roznice = stare && opiszRoznice(stare, dane, { imie_nazwisko: 'Nazwa', data_od: 'Data od', data_do: 'Data do', godz_od: 'Od godziny', godz_do: 'Do godziny', sale_dozwolone: 'Sale', osoba_odp: 'Osoba odpowiedzialna', telefon: 'Telefon', komentarz: 'Uwagi', wystawil: 'Wystawił(a)' });
    if (!roznice) { ukryjEkran('modal-edycja-goscia'); return; }
    wyslijRaz('gosc', () => zapisz(podSciezka('zgody_goscie/' + id, dane), 'Gość lub wydarzenie zmienione', `${stare.imie_nazwisko}: ${roznice}`).then(() => ukryjEkran('modal-edycja-goscia')));
}
function renderujZgodyGosciAdmin() {
    el('lista-zgod-goscie-admin').innerHTML = wedlugDodania(zgodyGoscie).map(z => `<tr><td class="tekst"><b>${ucieczkaHtml(z.imie_nazwisko)}</b></td><td class="liczba">${ucieczkaHtml(opisZakresu(z.data_od, z.data_do))}<br>${ucieczkaHtml(z.godz_od)}–${ucieczkaHtml(z.godz_do)}</td><td class="tekst">${kreska(z.sale_dozwolone)}</td><td class="tekst">${kreska([z.osoba_odp, z.telefon].filter(Boolean).join(', '))}</td><td class="tekst">${kreska(z.komentarz)}</td><td class="tekst">${kreska(z.wystawil)}</td>${przyciskiWpisu('otworzEdycjeGoscia', 'usunZgodeGoscia', z.id)}</tr>`).join('') || pustyWiersz(7, 'Brak zgłoszonych grup i gości.');
}
function usunZgodeGoscia(id) {
    const z = zgodyGoscie[id];
    if (z) pokazConfirm('Usunąć zgłoszenie?', `${z.imie_nazwisko} zniknie z listy na portierni.`, 'Usuń', () => zapisz({ ['zgody_goscie/' + id]: null }, 'Gość lub wydarzenie usunięte', `${z.imie_nazwisko}, ${opisZakresu(z.data_od, z.data_do)}`).catch(pokazBlad));
}

// ===== Zeszyt =====
const ktoWLogu = l => rozbijDaneUcznia(String(l.kto || '-').replace(/\s*\[Zwrot automatyczny\]/, ''));
function opisAkcji(l) {
    if (l.akcja === 'ZAJĘTA') return 'Wydany';
    if (l.akcja === 'ZABLOKOWANA') return 'Blokada';
    if (l.akcja === 'ODBLOKOWANA') return 'Odblokowanie';
    return l.auto_reset || String(l.kto || '').includes('Zwrot automatyczny') ? 'Zwrot automatyczny' : 'Zwrócony';
}
const znacznikLogu = l => znacznikStanu({ 'ZAJĘTA': 'zajeta', 'ZABLOKOWANA': 'blokada' }[l.akcja] || 'wolna', opisAkcji(l));

let numerZeszytu = 0, limitWierszyZeszytu = 300, okresZeszytu = '';
async function logiZeszytu() {
    const szukane = usunPolskieZnaki(el('zeszyt-szukaj').value).replace(/^sala\s+/, ''), akcja = el('zeszyt-akcja').value;
    const logi = await pobierzLogiZOkresu(el('zeszyt-od').value || '0000-00-00', el('zeszyt-do').value || dzisiajDataString());
    return logi.filter(l => (!akcja || (akcja === 'BLOKADY' ? /BLOKOWANA/.test(l.akcja) : l.akcja === akcja)) && (!szukane || usunPolskieZnaki(l.sala) === szukane || usunPolskieZnaki(l.kto).includes(szukane)));
}
async function odswiezTabelaLogow() {
    const tbody = el('tabela-logow'), numer = ++numerZeszytu, od = el('zeszyt-od').value;
    const okres = ['zeszyt-od', 'zeszyt-do', 'zeszyt-szukaj', 'zeszyt-akcja'].map(id => el(id).value).join('|');
    if (okresZeszytu !== okres) { okresZeszytu = okres; limitWierszyZeszytu = 300; }
    if (granicaPamieci && od <= granicaPamieci && !tbody.children.length) tbody.innerHTML = pustyWiersz(6, 'Pobieranie z archiwum...');
    try {
        const logi = await logiZeszytu();
        if (numer === numerZeszytu) renderTbodyLogow(logi);
    } catch (err) {
        if (numer === numerZeszytu) tbody.innerHTML = pustyWiersz(6, 'Nie udało się pobrać wpisów. Sprawdź internet i spróbuj ponownie.');
    }
}
function pokazWiecejLogow() { limitWierszyZeszytu += 1000; odswiezTabelaLogow(); }

function renderTbodyLogow(logi) {
    el('ile-wpisow').innerText = `${logi.length} ${odmien(logi.length, 'wpis', 'wpisy', 'wpisów')}`;
    el('tabela-logow').innerHTML = (logi.slice(-limitWierszyZeszytu).reverse().map(l => {
        const os = ktoWLogu(l);
        return `<tr><td class="liczba">${ucieczkaHtml(l.czas.slice(0, 16))}</td><td><b>${ucieczkaHtml(l.sala)}</b></td><td>${znacznikLogu(l)}</td><td><b>${kreska(os.imieNazwisko)}</b></td><td>${kreska(os.klasa)}</td><td>${kreska(os.instrument)}</td></tr>`;
    }).join('') || pustyWiersz(6, 'Brak wpisów dla wybranych dni i filtrów.'))
        + (logi.length > limitWierszyZeszytu ? `<tr><td colspan="6" class="pusto">Pokazano ${limitWierszyZeszytu} z ${logi.length} wpisów. <button type="button" onclick="pokazWiecejLogow()" class="maly">Pokaż więcej</button></td></tr>` : '');
}

async function zapiszExcel(nazwaArkusza, kolumny, wiersze, plik) {
    const wb = new ExcelJS.Workbook(), sh = wb.addWorksheet(nazwaArkusza);
    sh.columns = kolumny.map(([header, width]) => ({ header, width }));
    sh.getRow(1).font = { bold: true };
    sh.addRows(wiersze);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    a.download = plik;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

function pobierzExcel() {
    return wyslijRaz('excel', async () => {
        const logi = await logiZeszytu();
        if (!logi.length) { pokazAlert('Nie ma czego pobrać', 'W wybranych dniach nie ma żadnych wpisów.'); return; }
        await zapiszExcel('Zeszyt', [['Dzień', 13], ['Godzina', 10], ['Sala', 20], ['Co się stało', 20], ['Imię i nazwisko', 30], ['Klasa', 16], ['Instrument', 24]],
            logi.map(l => { const os = ktoWLogu(l); return [l.czas.slice(0, 10), l.czas.slice(11, 16), l.sala, opisAkcji(l), os.imieNazwisko, os.klasa, os.instrument]; }),
            `Zeszyt_POSM_${el('zeszyt-od').value}_${el('zeszyt-do').value}.xlsx`);
    });
}

function wyczyscZeszytLogow() {
    pokazConfirm('Usunąć cały zeszyt?', 'Zniknie historia wszystkich kluczy, statystyki i podsumowania miesiąca, których portiernia jeszcze nie policzyła. Tego nie da się cofnąć.', 'Usuń na zawsze', () => {
        zapisz({ statystyki_logi: null }, 'Zeszyt wyczyszczony', 'Usunięta cała historia kluczy').then(() => { archiwumLogow = {}; pokazAlert('Zeszyt usunięty', 'Od teraz zapisują się nowe wpisy.'); }).catch(pokazBlad);
    }, 'USUŃ');
}

// ===== Analityka =====
let obecnyTryb = 'last7', kotwicaOkresu = dzisiajDataString(), rosnaco = false, rankingSal = [], filtrowaneLogi = [];
function granicePeriodu() {
    const d = dzienZ(kotwicaOkresu);
    if (obecnyTryb === 'last7') return [dataSprzedDni(6), dzisiajDataString()];
    if (obecnyTryb === 'day') return [kotwicaOkresu, kotwicaOkresu];
    if (obecnyTryb === 'week') { const pon = new Date(d); pon.setDate(d.getDate() - (d.getDay() + 6) % 7); const nd = new Date(pon); nd.setDate(pon.getDate() + 6); return [formatujDateYMD(pon), formatujDateYMD(nd)]; }
    if (obecnyTryb === 'month') return [kotwicaOkresu.slice(0, 7) + '-01', formatujDateYMD(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12))];
    return [el('range-start').value || dataSprzedDni(30), el('range-end').value || dzisiajDataString()];
}
function ustawTrybFiltru(tryb) {
    if (tryb === 'range' && obecnyTryb !== 'range') { const [od, doDnia] = granicePeriodu(); el('range-start').value = od; el('range-end').value = doDnia > dzisiajDataString() ? dzisiajDataString() : doDnia; }
    obecnyTryb = tryb;
    ['last7', 'day', 'week', 'month', 'range'].forEach(t => { el('btn-' + t).classList.toggle('active', t === tryb); el('btn-' + t).setAttribute('aria-pressed', t === tryb); });
    pokazGdy('okres-krok', ['day', 'week', 'month'].includes(tryb));
    pokazGdy('in-day', tryb !== 'month');
    pokazGdy('in-month', tryb === 'month');
    pokazGdy('in-range', tryb === 'range');
    zastosujFiltry();
}
function wybranoDzien(dzien) {
    if (/^\d{4}-\d\d-\d\d$/.test(dzien)) kotwicaOkresu = dzien > dzisiajDataString() ? dzisiajDataString() : dzien;
    zastosujFiltry();
}
function przesunOkres(krok) {
    const d = dzienZ(kotwicaOkresu);
    if (obecnyTryb === 'month') { d.setDate(1); d.setMonth(d.getMonth() + krok); } else d.setDate(d.getDate() + krok * (obecnyTryb === 'week' ? 7 : 1));
    kotwicaOkresu = formatujDateYMD(d);
    if (kotwicaOkresu > dzisiajDataString()) kotwicaOkresu = dzisiajDataString();
    zastosujFiltry();
}

// Liczby z kafelków. Ta sama funkcja liczy wybrany okres i poprzedni, więc porównanie jest uczciwe.
function przejdzWydania(logi, wydanie, zwrot) {
    const sesje = {};
    logi.forEach(l => {
        const ms = parsowacCzas(l.czas);
        if (l.akcja === 'ZAJĘTA') { wydanie(l, new Date(ms)); sesje[l.sala] = ms; }
        else if (l.akcja === 'WOLNA') {
            const dlugosc = (ms - sesje[l.sala]) / 60000;
            if (dlugosc >= 10 && dlugosc <= 480 && opisAkcji(l) === 'Zwrócony') zwrot(l, dlugosc);
            delete sesje[l.sala];
        }
    });
}
function podsumujLogi(logi) {
    const sale = {}, dni = Array(7).fill(0);
    let suma = 0, minuty = 0, sesji = 0;
    przejdzWydania(logi, (l, d) => { suma++; sale[l.sala] = (sale[l.sala] || 0) + 1; dni[(d.getDay() + 6) % 7]++; }, (l, m) => { minuty += m; sesji++; });
    return { suma, sale, sredni: sesji ? Math.round(minuty / sesji) : 0, dzien: suma ? DNI[dni.indexOf(Math.max(...dni))] : '-' };
}

// Poprzedni okres tej samej długości. Trwający okres porównujemy tylko z tym, co minęło do tej samej godziny.
function poprzedniOkres(od, doDnia) {
    const dzis = dzisiajDataString(), trwa = doDnia >= dzis, koniec = trwa ? dzis : doDnia;
    const dni = Math.round((dzienZ(koniec) - dzienZ(od)) / 86400000) + 1, godzina = trwa ? formatujDateTeraz().slice(11) : '23:59:59';
    if (obecnyTryb === 'month') {
        const ostatni = dataSprzedDni(1, od), pierwszy = ostatni.slice(0, 7) + '-01', tyle = dataSprzedDni(1 - dni, pierwszy);
        return trwa && tyle <= ostatni ? [pierwszy, tyle, godzina] : [pierwszy, ostatni, '23:59:59'];
    }
    const krok = obecnyTryb === 'range' ? dni : 7;
    return [dataSprzedDni(krok, od), dataSprzedDni(krok, koniec), godzina];
}
let poprzednieSale = null;
function wyczyscPorownanie() {
    poprzednieSale = null;
    ['ulubiona', 'sredni-czas', 'godzina', 'dzien', 'suma'].forEach(id => { el('por-' + id).innerText = ''; });
    el('okres-porownanie').innerText = '';
}
async function porownajOkresy(od, doDnia, logi, numer) {
    if (od > dzisiajDataString()) return;
    const [a, b, godzina] = poprzedniOkres(od, doDnia);
    const [logiPrzed, pierwszy] = await Promise.all([pobierzLogiZOkresu(a, b), db.ref('statystyki_logi').orderByChild('czas').limitToFirst(1).once('value')]);
    if (numer !== numerFiltrowania) return;
    const wczesniej = logiPrzed.filter(l => l.czas <= `${b} ${godzina}`), najstarszy = (Object.values(pierwszy.val() || {})[0] || {}).czas || '';
    const teraz = podsumujLogi(logi), przed = podsumujLogi(wczesniej);
    // Zeszyt zaczyna się w środku poprzedniego okresu: procenty byłyby zmyślone. Trzy dni zapasu na weekend i wolne.
    if (!przed.suma || najstarszy.slice(0, 10) > dataSprzedDni(-3, a)) { el('okres-porownanie').innerText = 'za mało wcześniejszych danych, żeby porównać'; return; }
    el('okres-porownanie').innerText = 'w porównaniu z: ' + opisZakresu(a, b);
    poprzednieSale = przed.sale;
    const roznica = teraz.suma - przed.suma, minuty = teraz.sredni - przed.sredni, ile = przed.suma < 20 ? Math.abs(roznica) : Math.round(Math.abs(roznica) / przed.suma * 100) + '%';
    el('por-suma').innerText = roznica && ile !== '0%' ? `o ${ile} ${roznica > 0 ? 'więcej' : 'mniej'} (było ${przed.suma.toLocaleString('pl-PL')})` : 'Bez zmian';
    el('por-sredni-czas').innerText = !teraz.sredni || !przed.sredni ? '' : (minuty ? `o ${opisCzasu(Math.abs(minuty))} ${minuty > 0 ? 'dłużej' : 'krócej'}` : 'Bez zmian');
    const byla = (id, w) => { el('por-' + id).innerText = el('info-' + id).innerText === w ? 'Bez zmian' : 'Wcześniej ' + w; };
    byla('ulubiona', Object.entries(przed.sale).sort((x, y) => y[1] - x[1])[0][0]);
    if (obecnyTryb !== 'day') byla('dzien', przed.dzien);
    byla('godzina', szczytGodzin(wczesniej));
    renderujTabeleSal();
}

let numerFiltrowania = 0;
async function zastosujFiltry() {
    const numer = ++numerFiltrowania;
    let [od, doDnia] = granicePeriodu();
    el('in-day').value = kotwicaOkresu;
    el('in-month').value = kotwicaOkresu.slice(0, 7);
    el('okres-dalej').disabled = doDnia >= dzisiajDataString();
    el('okres-opis').innerText = granicaPamieci && od <= granicaPamieci ? 'Wczytuję starsze dane' : opisZakresu(od, doDnia, true);
    try {
        let logi = await pobierzLogiZOkresu(od, doDnia);
        // Po feriach ostatnie 7 dni są puste, więc pokazujemy ostatni tydzień, w którym coś się działo.
        if (obecnyTryb === 'last7' && !logi.length && wszystkieLogi.length) {
            doDnia = wszystkieLogi[wszystkieLogi.length - 1].czas.slice(0, 10);
            od = dataSprzedDni(6, doDnia);
            logi = await pobierzLogiZOkresu(od, doDnia);
        }
        // W międzyczasie mógł zostać wybrany inny okres.
        if (numer !== numerFiltrowania) return;
        el('okres-opis').innerText = opisZakresu(od, doDnia, true);
        wyczyscPorownanie();
        przetworzIDokrysuj(logi);
        porownajOkresy(od, doDnia, logi, numer).catch(() => {});
    } catch (err) {
        if (numer === numerFiltrowania) el('okres-opis').innerText = 'Nie udało się pobrać danych. Sprawdź internet.';
    }
}

const DNI = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela'], DNI_KROTKO = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb', 'Nd'];
const PRZEDZIALY = [[20, '10–20'], [30, '20–30'], [40, '30–40'], [50, '40–50'], [60, '50–60'], [90, '60–90'], [120, '90–120'], [481, '120+']];

const daneWykresow = {}, instancjeW = {};
const konfWyk = {
    1: { idx: 0, opcje: [['bar', 'Słupkowy'], ['pie', 'Kołowy'], ['doughnut', 'Pierścień']] },
    2: { idx: 0, opcje: [['line', 'Liniowy'], ['bar', 'Słupkowy']] },
    3: { idx: 1, opcje: [['bar', 'Słupkowy'], ['pie', 'Kołowy'], ['doughnut', 'Pierścień']] },
    4: { idx: 0, opcje: [['line', 'Liniowy'], ['bar', 'Słupkowy']] }
};

function wydaniaWgGodzin(logi, co) {
    const ile = {};
    logi.forEach(l => {
        if (l.akcja !== 'ZAJĘTA') return;
        const d = new Date(parsowacCzas(l.czas)), m = d.getHours() * 60 + Math.floor(d.getMinutes() / co) * co;
        ile[m] = (ile[m] || 0) + 1;
    });
    return ile;
}
const godzinaZMinut = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function szczytGodzin(logi) {
    const ile = wydaniaWgGodzin(logi, +el('granulacja-czasu').value), klucze = Object.keys(ile).map(Number);
    return klucze.length ? godzinaZMinut(klucze.sort((a, b) => ile[b] - ile[a] || a - b)[0]) : '-';
}
function przeliczTylkoWykres2() {
    const co = +el('granulacja-czasu').value, ile = wydaniaWgGodzin(filtrowaneLogi, co);
    // Przedziały bez wydań też muszą być na osi, inaczej linia udaje, że ich nie było.
    const klucze = Object.keys(ile).map(Number), od = Math.min(...klucze), osie = klucze.length ? Array.from({ length: (Math.max(...klucze) - od) / co + 1 }, (_, i) => od + i * co) : [];
    daneWykresow[2] = { e: osie.map(godzinaZMinut), w: osie.map(m => ile[m] || 0) };
    rysuj(2);
}

function przetworzIDokrysuj(logi) {
    filtrowaneLogi = logi;
    const sale = {}, dni = Array(7).fill(0), dlugosci = PRZEDZIALY.map(() => 0), mapa = DNI.map(() => ({}));
    let suma = 0, minuty = 0, ileSesji = 0;
    const sala = nr => sale[nr] || (sale[nr] = { nr, ile: 0, minuty: 0, sesje: 0, ostatnio: '' });
    przejdzWydania(logi, (l, d) => {
        const dzien = (d.getDay() + 6) % 7, s = sala(l.sala);
        suma++; s.ile++; s.ostatnio = l.czas;
        dni[dzien]++;
        mapa[dzien][d.getHours()] = (mapa[dzien][d.getHours()] || 0) + 1;
    }, (l, dlugosc) => {
        minuty += dlugosc; ileSesji++; dlugosci[PRZEDZIALY.findIndex(p => dlugosc <= p[0])]++;
        const s = sala(l.sala); s.minuty += dlugosc; s.sesje++;
    });
    saleDoLicznika.forEach(sala);
    rankingSal = Object.values(sale).sort((a, b) => b.ile - a.ile);
    const najDzien = Math.max(...dni);

    el('info-suma').innerText = suma.toLocaleString('pl-PL');
    el('info-ulubiona').innerText = suma ? rankingSal[0].nr : '-';
    el('info-sredni-czas').innerText = ileSesji ? opisCzasu(Math.round(minuty / ileSesji)) : '-';
    el('info-dzien').innerText = suma ? DNI[dni.indexOf(najDzien)] : '-';
    el('info-godzina').innerText = szczytGodzin(logi);
    przeliczTylkoWykres2();
    daneWykresow[3] = { e: DNI, w: dni };
    daneWykresow[4] = { e: PRZEDZIALY.map(p => p[1] + ' min'), w: dlugosci };
    rysuj(3);
    rysuj(4);
    odswiezTylkoRanking1();
    rysujHeatmape(mapa);
    renderujTabeleSal();
}

function toggleRankingMode() { rosnaco = !rosnaco; odswiezTylkoRanking1(); }
function odswiezTylkoRanking1() {
    const lista = (rosnaco ? rankingSal.slice().reverse() : rankingSal.filter(s => s.ile)).slice(0, 15);
    el('btn-ranking-mode').innerText = rosnaco ? 'Najrzadsze' : 'Najczęstsze';
    daneWykresow[1] = { e: lista.map(s => String(s.nr)), w: lista.map(s => s.ile) };
    rysuj(1);
}

function zmienTyp(nr, krok) {
    const k = konfWyk[nr];
    k.idx = (k.idx + krok + k.opcje.length) % k.opcje.length;
    el('nazwa-typu-' + nr).innerText = k.opcje[k.idx][1];
    rysuj(nr);
}

// Wszystkie wykresy pokazują jedną rzecz (liczbę wydań), więc mają jeden kolor. Najwyższa wartość jest pełna, reszta jaśniejsza.
function rysuj(nr) {
    if (!daneWykresow[nr]) return;
    const styl = getComputedStyle(document.documentElement), kolor = n => styl.getPropertyValue(n).trim(), rgb = kolor('--struna-wolna').split(/\s+/).join(',');
    const typ = konfWyk[nr].opcje[konfWyk[nr].idx][0], kolo = typ === 'pie' || typ === 'doughnut', karta = kolor('--karta');
    let { e, w } = daneWykresow[nr];
    if (kolo && e.length > 8) { w = w.slice(0, 7).concat(w.slice(7).reduce((a, b) => a + b, 0)); e = e.slice(0, 7).concat('Pozostałe z listy'); }
    const max = Math.max(...w, 0), suma = w.reduce((a, b) => a + b, 0), jest = suma > 0;
    if (instancjeW[nr]) instancjeW[nr].destroy();
    const ctx = el('wykres' + nr).getContext('2d'), odcien = i => `rgba(${rgb},${(1 - .84 * i / Math.max(1, e.length - 1)).toFixed(2)})`;
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    instancjeW[nr] = new Chart(ctx, {
        type: typ,
        data: {
            labels: jest ? e : ['Brak danych'],
            datasets: [{
                data: jest ? w : [0],
                backgroundColor: kolo ? e.map((_, i) => odcien(i)) : (typ === 'line' ? `rgba(${rgb},.12)` : w.map(x => `rgba(${rgb},${x === max ? 1 : .42})`)),
                hoverBackgroundColor: kolo ? undefined : `rgba(${rgb},.8)`,
                borderColor: typ === 'line' ? `rgb(${rgb})` : karta, borderWidth: 2, borderSkipped: 'start',
                fill: typ === 'line', cubicInterpolationMode: 'monotone', pointRadius: typ === 'line' && w.length < 12 ? 4 : 0, pointHoverRadius: 6, pointBackgroundColor: `rgb(${rgb})`, pointBorderColor: karta, pointBorderWidth: 2,
                borderRadius: typ === 'bar' ? 5 : 0, maxBarThickness: 34
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, animation: false,
            interaction: { mode: kolo ? 'nearest' : 'index', intersect: kolo },
            plugins: {
                legend: { display: kolo && jest, position: 'right', labels: { color: kolor('--tekst'), boxWidth: 12, boxHeight: 12, padding: 9, generateLabels: () => e.map((n, i) => ({ text: `${n}  ${w[i]}`, fillStyle: odcien(i), strokeStyle: 'transparent', fontColor: kolor('--tekst'), index: i })) }, onClick: () => {} },
                tooltip: { displayColors: false, backgroundColor: kolor('--tekst'), titleColor: kolor('--tlo'), bodyColor: kolor('--tlo'), cornerRadius: 10, padding: 10, callbacks: {
                    title: t => (nr === 1 && !/^P/.test(t[0].label) ? nazwaSali(t[0].label) : t[0].label),
                    label: t => { const n = kolo ? t.parsed : t.parsed.y, co = nr === 4 ? odmien(n, 'wypożyczenie', 'wypożyczenia', 'wypożyczeń') : odmien(n, 'wydanie', 'wydania', 'wydań'); return `${n} ${co}` + (suma ? ` (${Math.round(n / suma * 100)}%)` : ''); } } }
            },
            scales: kolo ? {} : {
                y: { beginAtZero: true, border: { display: false }, grid: { color: kolor('--linia') }, ticks: { color: kolor('--cichy'), precision: 0, maxTicksLimit: 6 } },
                x: { border: { color: kolor('--linia') }, grid: { display: false }, ticks: { color: kolor('--cichy'), maxRotation: nr === 2 ? 0 : 50, autoSkip: nr === 2, autoSkipPadding: 14 } }
            }
        }
    });
}

// Mapa ruchu: ciągłe pole koloru pod liczbami. Środek każdej kratki ma dokładnie kolor swojej liczby, a między kratkami kolor przechodzi płynnie.
let ostatniaMapa = null;
const obserwatorMapy = new ResizeObserver(() => ulozPoleMapy());
const skalaCiepla = () => { const s = getComputedStyle(document.documentElement); return [0, 1, 2, 3, 4, 5].map(i => s.getPropertyValue('--cieplo-' + i).trim().match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16))); };
function kolorCiepla(skala, moc) {
    const p = Math.min(1, Math.max(0, moc)) * (skala.length - 1), i = Math.min(skala.length - 2, Math.floor(p));
    return skala[i].map((x, k) => Math.round(x + (skala[i + 1][k] - x) * (p - i)));
}
const jasnosc = rgb => rgb.map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }).reduce((a, x, i) => a + x * [.2126, .7152, .0722][i], 0);
function rysujHeatmape(mapa) {
    ostatniaMapa = mapa;
    const uzyte = mapa.flatMap(d => Object.keys(d).map(Number)), odH = Math.min(7, ...uzyte), doH = Math.max(20, ...uzyte);
    const godziny = Array.from({ length: doH - odH + 1 }, (_, i) => odH + i), max = Math.max(1, ...mapa.flatMap(d => Object.values(d)));
    const razem = lista => lista.reduce((a, b) => a + b, 0), skala = skalaCiepla(), moce = mapa.map(d => godziny.map(h => (d[h] || 0) / max));
    el('heatmapa').innerHTML = `<div class="mapa-srodek"><canvas aria-hidden="true"></canvas><table><thead><tr><th></th>${godziny.map(h => `<th scope="col">${h}</th>`).join('')}<th scope="col">Razem</th></tr></thead><tbody>${mapa.map((d, i) => `<tr><th scope="row"><span>${DNI[i]}</span><abbr>${DNI_KROTKO[i]}</abbr></th>${godziny.map((h, k) => {
        const w = d[h] || 0;
        return `<td class="pole-mapy${jasnosc(kolorCiepla(skala, moce[i][k])) > .18 ? '' : ' na-ciemnym'}" title="${DNI[i]}, ${h}:00–${h + 1}:00: ${w}">${w || ''}</td>`;
    }).join('')}<td class="razem">${razem(Object.values(d))}</td></tr>`).join('')}<tr class="razem"><th scope="row">Razem</th>${godziny.map(h => `<td class="razem">${razem(mapa.map(d => d[h] || 0))}</td>`).join('')}<td class="razem">${razem(mapa.flatMap(d => Object.values(d)))}</td></tr></tbody></table></div>`;

    const G = 16, plotno = el('heatmapa').querySelector('canvas'), kol = godziny.length, wier = mapa.length;
    plotno.width = kol * G; plotno.height = wier * G;
    const ctx = plotno.getContext('2d'), obraz = ctx.createImageData(plotno.width, plotno.height), gladko = x => x * x * (3 - 2 * x), w = (y, x) => moce[Math.min(wier - 1, Math.max(0, y))][Math.min(kol - 1, Math.max(0, x))];
    for (let py = 0; py < plotno.height; py++) for (let px = 0; px < plotno.width; px++) {
        const x = (px + .5) / G - .5, y = (py + .5) / G - .5, x0 = Math.floor(x), y0 = Math.floor(y), fx = gladko(x - x0), fy = gladko(y - y0);
        const moc = (w(y0, x0) * (1 - fx) + w(y0, x0 + 1) * fx) * (1 - fy) + (w(y0 + 1, x0) * (1 - fx) + w(y0 + 1, x0 + 1) * fx) * fy;
        obraz.data.set([...kolorCiepla(skala, moc), 255], (py * plotno.width + px) * 4);
    }
    ctx.putImageData(obraz, 0, 0);
    obserwatorMapy.disconnect();
    obserwatorMapy.observe(el('heatmapa').querySelector('table'));
    ulozPoleMapy();
}
function ulozPoleMapy() {
    const pola = el('heatmapa').querySelectorAll('.pole-mapy'), plotno = el('heatmapa').querySelector('canvas');
    if (!pola.length || !pola[0].offsetWidth) return;
    const a = pola[0], b = pola[pola.length - 1];
    Object.assign(plotno.style, { left: a.offsetLeft + 'px', top: a.offsetTop + 'px', width: b.offsetLeft + b.offsetWidth - a.offsetLeft + 'px', height: b.offsetTop + b.offsetHeight - a.offsetTop + 'px' });
}

const KOLUMNY_SAL = [['nr', 'Sala'], ['ile', 'Wydania'], ['zmiana', 'Zmiana'], ['udzial', 'Udział'], ['minuty', 'Łączny czas'], ['srednio', 'Średni czas'], ['ostatnio', 'Ostatnie wydanie']];
let sortSal = 'ile', sortSalRosnaco = false;
function sortujSale(klucz) {
    sortSalRosnaco = sortSal === klucz ? !sortSalRosnaco : klucz === 'nr';
    sortSal = klucz;
    renderujTabeleSal();
    el('glowa-sal').querySelector(`[data-k="${klucz}"]`).focus();
}
const opisZmiany = z => z === null ? '-' : (z ? `${z > 0 ? '+' : '−'}${Math.abs(z)}` : '<span class="cichy">0</span>');
function renderujTabeleSal() {
    const suma = rankingSal.reduce((a, s) => a + s.ile, 0), zmiana = s => poprzednieSale ? s.ile - (poprzednieSale[s.nr] || 0) : null;
    const wartosc = s => sortSal === 'udzial' ? s.ile : sortSal === 'zmiana' ? zmiana(s) || 0 : (sortSal === 'srednio' ? s.minuty / (s.sesje || 1) : s[sortSal]);
    const lista = rankingSal.slice().sort((a, b) => {
        const x = wartosc(a), y = wartosc(b), wynik = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'pl', { numeric: true });
        return (sortSalRosnaco ? wynik : -wynik) || String(a.nr).localeCompare(String(b.nr), 'pl', { numeric: true });
    });
    el('glowa-sal').innerHTML = `<tr>${KOLUMNY_SAL.map(([k, n]) => `<th scope="col"${k === sortSal ? ` aria-sort="${sortSalRosnaco ? 'ascending' : 'descending'}"` : ''}><button type="button" data-k="${k}" onclick="sortujSale('${k}')">${n}</button></th>`).join('')}</tr>`;
    el('tabela-sal').innerHTML = lista.map(s => `<tr><td><button type="button" onclick="pokazHistorieSali(${doKliku(s.nr)})" class="nr-sali">${ucieczkaHtml(s.nr)}</button></td><td class="liczba"><b>${s.ile}</b></td><td class="liczba">${opisZmiany(zmiana(s))}</td><td><div class="pasek-udzialu"><i style="width:${(s.ile / Math.max(1, rankingSal[0].ile) * 100).toFixed(1)}%"></i></div><span class="liczba">${suma ? (s.ile / suma * 100).toLocaleString('pl-PL', { maximumFractionDigits: 1 }) : 0}%</span></td><td class="liczba">${s.minuty ? opisCzasu(Math.round(s.minuty)) : '-'}</td><td class="liczba">${s.sesje ? opisCzasu(Math.round(s.minuty / s.sesje)) : '-'}</td><td class="liczba">${ucieczkaHtml(s.ostatnio.slice(0, 16)) || '-'}</td></tr>`).join('');
}

function generujPDF() {
    const mc = el('pdf-miesiac').value, btn = el('btn-generuj-pdf');
    if (btn.disabled) return;
    btn.disabled = true;
    btn.innerText = 'Przygotowuję';
    const gotowe = () => { btn.disabled = false; btn.innerText = 'Generuj PDF'; };
    pobierzLogiZOkresu(mc + '-01', mc + '-31').then(logi => {
        if (!logi.length) { gotowe(); pokazAlert('Nie ma danych', `${wielka(nazwaMiesiaca(mc))} nie ma żadnych wpisów w zeszycie.`); return; }
        procesujPDF(logi, mc, el('pdf-autor').value.trim() || 'Nie podano', el('pdf-komentarz').value.trim(), gotowe);
    }).catch(err => { gotowe(); pokazBlad(err); });
}

function procesujPDF(lPdf, mc, autor, kom, gotowe) {
    setTimeout(() => {
        const sW = {}; const mW = {}; const dW = {'Poniedziałek':0,'Wtorek':0,'Środa':0,'Czwartek':0,'Piątek':0,'Sobota':0,'Niedziela':0};
        const nDni = ['Niedziela','Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota'];
        const sesjeTemp = {};
        
        let sumaMinut = 0; let iloscSesji = 0;
        
        lPdf.forEach(l => {
            const ms = parsowacCzas(l.czas);
            if (l.akcja === 'ZAJĘTA') {
                sW[l.sala] = (sW[l.sala] || 0) + 1;
                const dObj = new Date(ms);
                const sSzczyt = String(dObj.getHours()).padStart(2, '0') + ":" + String(Math.floor(dObj.getMinutes() / 15) * 15).padStart(2, '0');
                mW[sSzczyt] = (mW[sSzczyt] || 0) + 1;
                try { dW[nDni[dObj.getDay()]]++; } catch(e) {}
                sesjeTemp[l.sala] = ms;
            } else if (l.akcja === 'WOLNA') {
                if (sesjeTemp[l.sala] && !l.auto_reset && !(l.kto && l.kto.includes('Zwrot automatyczny'))) {
                    const dt = (ms - sesjeTemp[l.sala]) / 60000;
                    if (dt >= 10 && dt <= 480) { sumaMinut += dt; iloscSesji++; }
                }
                delete sesjeTemp[l.sala];
            }
        });
        
        const posSal = Object.entries(sW).sort((a, b) => b[1] - a[1]);
        const posGodz = Object.entries(mW).sort((a, b) => b[1] - a[1]);
        const posDni = Object.entries(dW).sort((a, b) => b[1] - a[1]);

        document.getElementById('pdf-out-miesiac').innerText = nazwaMiesiaca(mc); 
        document.getElementById('pdf-out-autor').innerText = autor; 
        document.getElementById('pdf-out-data').innerText = new Date().toLocaleDateString('pl-PL'); 
        document.getElementById('pdf-out-kom').innerText = kom;
        
        document.getElementById('pdf-out-suma').innerText = lPdf.filter(x => x.akcja === 'ZAJĘTA').length;
        document.getElementById('pdf-out-top').innerText = posSal.length ? nazwaSali(posSal[0][0]) : '-'; 
        document.getElementById('pdf-out-bot').innerText = posSal.length ? nazwaSali(posSal[posSal.length - 1][0]) : '-';
        document.getElementById('pdf-out-godz').innerText = posGodz.length ? posGodz[0][0] : '-'; 
        document.getElementById('pdf-out-dzien').innerText = posDni[0][1] > 0 ? posDni[0][0] : '-';
        
        document.getElementById('pdf-out-total-godz').innerText = Math.round(sumaMinut / 60) + " h"; 
        document.getElementById('pdf-out-czas').innerText = (iloscSesji > 0 ? Math.round(sumaMinut / iloscSesji) : 0) + " min";

        const elementPdf = document.getElementById('pdf-template'); 
        elementPdf.style.top = "0"; elementPdf.style.left = "0"; elementPdf.style.zIndex = "9999";
        
        html2canvas(elementPdf, { scale: 2, useCORS: true }).then(canvas => {
            const pdfOut = new window.jspdf.jsPDF('p', 'mm', 'a4');
            const pageWidth = pdfOut.internal.pageSize.getWidth();
            const pageHeight = (canvas.height * pageWidth) / canvas.width;
            pdfOut.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageWidth, pageHeight); 
            pdfOut.save(`Raport_POSM_${mc}.pdf`);
            elementPdf.style.top = "-9999px"; elementPdf.style.left = "-9999px"; elementPdf.style.zIndex = "-9999"; 
            gotowe();
        }).catch(() => { 
            elementPdf.style.top = elementPdf.style.left = "-9999px"; elementPdf.style.zIndex = "-9999"; 
            gotowe();
            pokazBlad();
        });
    }, 100);
}

// ===== Konta =====
const NAZWY_ROL = { uczen: 'Uczeń', samorzad: 'Samorząd', nauczyciel: 'Nauczyciel', administracja: 'Administracja', obsluga: 'Obsługa', gosc: 'Gość' };
const loginOsoby = u => u.login || wygenerujLoginZImienia(u.imie_nazwisko);
function pobierzNazwiskoDoSortu(imieNazwisko) {
    const norm = normalizujKolejnoscImieNazwisko(imieNazwisko);
    const cz = norm.split(' ').filter(Boolean);
    return cz.length > 1 ? cz[cz.length - 1] : (cz[0] || '');
}

function pobierzImieDoSortu(imieNazwisko) {
    return normalizujKolejnoscImieNazwisko(imieNazwisko);
}

function pobierzPrzefiltrowaneKonta() {
    const szukane = usunPolskieZnaki(el('filtr-kont-input').value), rola = el('filtr-kont-rola').value, sort = el('sort-kont-select').value;
    const wgImienia = (a, b) => pobierzImieDoSortu(a[1].imie_nazwisko).localeCompare(pobierzImieDoSortu(b[1].imie_nazwisko), 'pl');
    return Object.entries(bazaUczniow).filter(([, u]) => u && u.imie_nazwisko && (rola === 'wszystkie' || (u.rola || 'uczen').toLowerCase() === rola)
        && (!szukane || usunPolskieZnaki([u.imie_nazwisko, loginOsoby(u), u.klasa, formatujInstrumentyUcznia(u)].join(' ')).includes(szukane))).sort((a, b) => {
        if (sort === 'nazwisko') return pobierzNazwiskoDoSortu(a[1].imie_nazwisko).localeCompare(pobierzNazwiskoDoSortu(b[1].imie_nazwisko), 'pl') || wgImienia(a, b);
        if (sort === 'klasa') return String(a[1].klasa || '').localeCompare(String(b[1].klasa || ''), 'pl', { numeric: true }) || wgImienia(a, b);
        return wgImienia(a, b);
    });
}

function renderujTabeleKont() {
    const lista = pobierzPrzefiltrowaneKonta(), zadania = {};
    // Zmiany logowania wykonuje portiernia. Dopóki tego nie zrobi, konto ma stan "czeka".
    Object.values(zadaniaKont).forEach(z => { if (z && z.uid) zadania[z.uid] = z.blad ? 'blad' : (zadania[z.uid] || 'czeka'); });
    el('ile-kont').innerText = `${lista.length} ${odmien(lista.length, 'konto', 'konta', 'kont')}`;
    el('tabela-kont-uczniow').innerHTML = lista.map(([uid, u]) => {
        const stan = zadania[uid], k = doKliku(uid), jazz = czyUczenMaInstrumentJazzowy(u) && !czyPracownik(u.rola);
        const haslo = u.zmieniono_haslo === true ? '<span class="cichy">Własne hasło</span>' : `<span class="kod">${ucieczkaHtml(haslaStartowe[uid] || '-')}</span>`;
        const uwaga = stan === 'blad' ? '<small class="blad-konta" title="Portiernia nie mogła zmienić konta. Zresetuj hasło, aby spróbować ponownie.">Błąd konta, zresetuj hasło</small>' : (stan ? '<small title="Zmiana zadziała, gdy włączona będzie aplikacja portierni.">Czeka na portiernię</small>' : '');
        return `<tr><td><b>${ucieczkaHtml(u.imie_nazwisko)}</b></td><td>${kreska(u.klasa)}</td><td>${ucieczkaHtml(NAZWY_ROL[u.rola || 'uczen'] || u.rola)}</td><td>${kreska(formatujInstrumentyUcznia(u))}${jazz ? ' <span class="jazz">Jazz</span>' : ''}</td><td><span class="kod">${ucieczkaHtml(loginOsoby(u))}</span></td><td>${haslo}${uwaga}</td><td class="prawo"><button type="button" onclick="otworzModalEdycjiUcznia(${k})" class="maly">Edytuj</button><button type="button" onclick="resetujHasloUcznia(${k})" class="maly">Zresetuj</button><button type="button" onclick="usunKonto(${k})" class="maly grozny">Usuń</button></td></tr>`;
    }).join('') || pustyWiersz(7, 'Nie ma konta, które pasuje do filtrów.');
}

// Wspólne dla nowego konta i edycji: sprawdza nazwisko i składa rekord. Pracownicy mogą brać każdą salę.
function czytajKonto(przedrostek, uid) {
    const w = p => el(przedrostek + p).value, imie = normalizujKolejnoscImieNazwisko(w('imie')), rola = w('rola'), pracownik = czyPracownik(rola);
    if (imie.length < 3) { pokazAlert('Kto to jest?', 'Wpisz imię i nazwisko.'); return null; }
    const duplikat = znajdzDuplikatUcznia(imie, uid);
    if (duplikat) { pokazAlert('Ta osoba ma już konto', `${duplikat[1].imie_nazwisko}\nKlasa: ${duplikat[1].klasa || '-'}\nLogin: ${loginOsoby(duplikat[1])}`); return null; }
    const klasa = formatujKlase(w('klasa')), i1 = formatujInstrument(w('inst1')) || '-', i2 = formatujInstrument(w('inst2'));
    return { imie_nazwisko: imie, rola, klasa: pracownik && (klasa === '-' || !uid) ? NAZWY_ROL[rola] : klasa, instrument: i1, instrument2: i2, instrument_2: i2,
        jazz: pracownik || (uid ? el('edit-uczen-jazz').checked : czyPojedynczyInstrumentJazzowy(i1) || czyPojedynczyInstrumentJazzowy(i2)) };
}

function dodajUzytkownikaAdmin() {
    const dane = czytajKonto('nowy-user-', null);
    if (!dane) return;
    const uid = generujIdKonta(bazaUczniow), zmiany = {}, login = wygenerujUnikalnyLogin(dane.imie_nazwisko, zbiorLoginow());
    dodajNoweKonto(zmiany, uid, Object.assign(dane, { login, zmieniono_haslo: false }));
    wyslijRaz('konto', () => zapisz(zmiany, 'Konto dodane', `${dane.imie_nazwisko}, ${NAZWY_ROL[dane.rola]}, klasa ${dane.klasa}`).then(() => {
        ['imie', 'klasa', 'inst1', 'inst2'].forEach(p => { el('nowy-user-' + p).value = ''; });
        pokazAlert('Konto dodane', `${dane.imie_nazwisko}\nLogin: ${login}\nHasło startowe: ${zmiany['hasla_startowe/' + uid]}\n\nLogowanie zadziała, gdy portiernia przetworzy zadanie (zwykle kilkanaście sekund).`);
    }));
}

function otworzModalEdycjiUcznia(uid) {
    const u = bazaUczniow[uid];
    if (!u) return;
    el('edit-uczen-uid').value = uid;
    el('edit-uczen-imie').value = u.imie_nazwisko || '';
    el('edit-uczen-klasa').value = u.klasa || '';
    el('edit-uczen-rola').value = NAZWY_ROL[u.rola] ? u.rola : 'uczen';
    el('edit-uczen-inst1').value = u.instrument || '';
    el('edit-uczen-inst2').value = u.instrument2 || u.instrument_2 || u.drugi_instrument || '';
    el('edit-uczen-jazz').checked = czyUczenMaInstrumentJazzowy(u);
    pokazEkran('modal-edycja-ucznia');
}
function zapiszEdycjeUcznia() {
    const uid = el('edit-uczen-uid').value;
    if (!bazaUczniow[uid]) { ukryjEkran('modal-edycja-ucznia'); return; }
    const dane = czytajKonto('edit-uczen-', uid);
    if (!dane) return;
    const stare = Object.assign({}, bazaUczniow[uid], { jazz: czyUczenMaInstrumentJazzowy(bazaUczniow[uid]), rola: NAZWY_ROL[bazaUczniow[uid].rola || 'uczen'] || bazaUczniow[uid].rola });
    const roznice = opiszRoznice(stare, Object.assign({}, dane, { rola: NAZWY_ROL[dane.rola] }), { imie_nazwisko: 'Imię i nazwisko', klasa: 'Klasa', rola: 'Rola', instrument: 'Instrument', instrument2: 'Drugi instrument', jazz: 'Sale jazzowe' });
    if (!roznice) { ukryjEkran('modal-edycja-ucznia'); return; }
    wyslijRaz('konto', () => zapisz(podSciezka('uczniowie/' + uid, dane), 'Konto zmienione', `${stare.imie_nazwisko}: ${roznice}`).then(() => ukryjEkran('modal-edycja-ucznia')));
}

function usunKonto(uid) {
    const u = bazaUczniow[uid];
    if (!u) return;
    pokazConfirm('Usunąć konto?', `${u.imie_nazwisko} nie będzie się już mógł(mogła) zalogować. Tego nie da się cofnąć.`, 'Usuń konto', () => {
        const zmiany = {};
        dodajUsuniecieKonta(zmiany, uid);
        zapisz(zmiany, 'Konto usunięte', `${u.imie_nazwisko}, klasa ${u.klasa || '-'}`).catch(pokazBlad);
    });
}
function dodajUsuniecieKonta(zmiany, uid) {
    ['uczniowie/', 'hasla_startowe/', 'gablota/', 'wybory_podsumowania/', 'powiadomienia/'].forEach(g => { zmiany[g + uid] = null; });
    dodajZadanieKonta(zmiany, { typ: 'usun', uid });
}

function resetujHasloUcznia(uid) {
    const u = bazaUczniow[uid];
    if (!u) return;
    pokazConfirm('Nadać nowe hasło?', `Dotychczasowe hasło przestanie działać. Nowe zobaczysz od razu w tabeli, a ${u.imie_nazwisko} ustawi potem własne.`, 'Nadaj hasło', () => {
        const haslo = losujHaslo9Cyfr(), login = u.login || wygenerujUnikalnyLogin(u.imie_nazwisko, zbiorLoginow(uid));
        const zmiany = { [`uczniowie/${uid}/login`]: login, [`uczniowie/${uid}/zmieniono_haslo`]: false, ['hasla_startowe/' + uid]: haslo };
        dodajZadanieKonta(zmiany, { typ: 'ustaw', uid, login, haslo });
        wyslijRaz('haslo', () => zapisz(zmiany, 'Nowe hasło ucznia', u.imie_nazwisko).then(() => pokazAlert('Nowe hasło', `${u.imie_nazwisko}\nLogin: ${login}\nHasło: ${haslo}\n\nZadziała, gdy portiernia je przetworzy.`)));
    });
}

function synchronizujKontaUczniow() {
    pokazConfirm('Przebudować loginy?', 'Osoby wpisane dwa razy zostaną połączone w jedno konto (zostanie to z wypożyczoną salą albo własnym hasłem). Zapis „Nazwisko Imię” zmieni się na „Imię Nazwisko”, a brakujące loginy się uzupełnią. Hasła zostaną bez zmian.', 'Przebuduj', uporzadkujKonta);
}

function uporzadkujKonta() {
    const grupy = {};
    for (const [uid, u] of Object.entries(bazaUczniow)) {
        if (!u || !u.imie_nazwisko) continue;
        const klucz = normalizujImieNazwisko(u.imie_nazwisko);
        if (!grupy[klucz]) grupy[klucz] = [];
        grupy[klucz].push([uid, u]);
    }

    const nowaBaza = {}, zmiany = {}, zajeteLoginy = new Set();
    let l = 0;
    let usunieteDuplikaty = 0;

    for (const lista of Object.values(grupy)) {
        let wybrany = lista[0];
        if (lista.length > 1) {
            const zSala = lista.filter(([, u]) => czyMaAktywnaSale(u)), kandydaci = zSala.length ? zSala : lista;
            wybrany = kandydaci.find(([, u]) => u.zmieniono_haslo === true) || kandydaci.find(([id]) => haslaStartowe[id]) || kandydaci[0];
            usunieteDuplikaty += (lista.length - 1);
            lista.filter(([id]) => id !== wybrany[0]).forEach(([id]) => {
                ['hasla_startowe/', 'gablota/', 'wybory_podsumowania/'].forEach(g => { zmiany[g + id] = null; });
                dodajZadanieKonta(zmiany, { typ: 'usun', uid: id });
            });
        }

        const [uid, u] = wybrany;
        const inst1 = formatujInstrument(u.instrument || '') || '-';
        const inst2 = formatujInstrument(u.instrument2 || u.instrument_2 || u.drugi_instrument || '');
        const klasa = (u.rola && u.rola !== 'uczen' && u.rola !== 'samorzad') ? (u.klasa || '-') : formatujKlase(u.klasa || '');

        const poprawneImie = normalizujKolejnoscImieNazwisko(u.imie_nazwisko);
        let login = u.login;
        if (login && !zajeteLoginy.has(login)) zajeteLoginy.add(login);
        else {
            // Nowy login nie może trafić na login osoby przetwarzanej później.
            zbiorLoginow(uid).forEach(x => zajeteLoginy.add(x));
            login = wygenerujUnikalnyLogin(poprawneImie, zajeteLoginy);
            zajeteLoginy.clear();
            Object.values(nowaBaza).forEach(x => zajeteLoginy.add(x.login));
            zajeteLoginy.add(login);
            dodajZadanieKonta(zmiany, { typ: 'ustaw', uid: uid, login: login });
        }
        nowaBaza[uid] = Object.assign({}, u, {
            imie_nazwisko: poprawneImie,
            klasa: klasa,
            login: login,
            instrument: inst1,
            instrument2: inst2,
            instrument_2: inst2,
            zmieniono_haslo: u.zmieniono_haslo === true
        });
        delete nowaBaza[uid].haslo;
        l++;
    }
    
    zmiany['uczniowie'] = nowaBaza;
    zapisz(zmiany, 'Loginy przebudowane', `Sprawdzone konta: ${l}, usunięte powtórzone: ${usunieteDuplikaty}`).then(() => {
        pokazAlert('Konta uporządkowane', `Sprawdzono ${l} ${odmien(l, 'konto', 'konta', 'kont')}. ${usunieteDuplikaty ? 'Usunięto powtórzone: ' + usunieteDuplikaty + '.' : 'Nikt się nie powtarzał.'}`);
    }).catch(pokazBlad);
}

// ===== Nowy rok szkolny =====
// Każdy uczeń dostaje decyzję: zdaje (klasa w górę), zostaje albo kończy szkołę (konto znika). Nic się nie zapisuje przed zatwierdzeniem.
const DECYZJE = { zdaje: 'Zdaje', zostaje: 'Zostaje', konczy: 'Kończy szkołę' };
let nowyRok = null, rokOsoby = [];
function wyzszaKlasa(klasa) {
    const m = formatujKlase(klasa).match(/^([1-5])(\D*)$/);
    return m ? (+m[1] + 1) + m[2] : '';
}
function otworzNowyRok() {
    const otworz = () => {
        rokOsoby = Object.entries(bazaUczniow).filter(([, u]) => u && u.imie_nazwisko && !czyPracownik(u.rola)).map(([uid, u]) => {
            const klasa = formatujKlase(u.klasa), nowa = wyzszaKlasa(klasa);
            // Ostatniej klasy nie zgadujemy: ktoś mógł nie zdać, a usunięcia konta nie da się cofnąć.
            return { uid, imie: u.imie_nazwisko, zapisana: u.klasa || '', klasa, nowa, decyzja: nowa ? 'zdaje' : (/^6/.test(klasa) ? '' : 'zostaje') };
        }).sort((a, b) => a.klasa.localeCompare(b.klasa, 'pl', { numeric: true }) || pobierzNazwiskoDoSortu(a.imie).localeCompare(pobierzNazwiskoDoSortu(b.imie), 'pl'));
        if (!rokOsoby.length) { pokazAlert('Nie ma uczniów', 'Najpierw dodaj konta uczniów.'); return; }
        el('rok-szukaj').value = '';
        el('rok-filtr').innerHTML = '<option value="">Wszystkie klasy</option><option value="?">Do oznaczenia</option><option value="zostaje">Tylko: zostaje</option><option value="konczy">Tylko: kończy szkołę</option>'
            + [...new Set(rokOsoby.map(o => o.klasa))].map(k => `<option value="k:${ucieczkaHtml(k)}">Klasa ${ucieczkaHtml(k)}</option>`).join('');
        renderujRok();
        pokazEkran('modal-nowy-rok');
    };
    if (nowyRok && nowyRok.czas && dataSprzedDni(300) < nowyRok.czas.slice(0, 10)) {
        pokazConfirm('Klasy były już zmieniane', `${wielka(opisDnia(nowyRok.czas.slice(0, 10), { day: 'numeric', month: 'long', year: 'numeric' }))} uczniowie przeszli do następnych klas. Jeśli zatwierdzisz to jeszcze raz, przeskoczą o dwie.`, 'Otwórz mimo to', otworz);
    } else otworz();
}
function renderujRok() {
    const szukane = usunPolskieZnaki(el('rok-szukaj').value), filtr = el('rok-filtr').value, klasy = new Map();
    rokOsoby.forEach((o, i) => {
        if (szukane && !usunPolskieZnaki(`${o.imie} ${o.klasa}`).includes(szukane)) return;
        if (filtr && !(filtr === '?' ? !o.decyzja : (filtr.startsWith('k:') ? o.klasa === filtr.slice(2) : o.decyzja === filtr))) return;
        if (!klasy.has(o.klasa)) klasy.set(o.klasa, []);
        klasy.get(o.klasa).push(i);
    });
    el('tabela-roku').innerHTML = [...klasy].map(([klasa, lista]) => `<tr class="klasa-roku"><th scope="rowgroup" colspan="2">Klasa ${ucieczkaHtml(klasa)} <small>${lista.length} ${odmien(lista.length, 'osoba', 'osoby', 'osób')}</small></th><td><div class="decyzje">${Object.entries(DECYZJE).filter(([d]) => d !== 'zdaje' || rokOsoby[lista[0]].nowa).map(([d, n]) => `<button type="button" class="maly" data-osoby="${lista.join(',')}" data-decyzja="${d}">Wszyscy: ${n.toLowerCase()}</button>`).join('')}</div></td></tr>`
        + lista.map(i => { const o = rokOsoby[i]; return `<tr data-nr="${i}" data-stan="${o.decyzja}"><td><b>${ucieczkaHtml(o.imie)}</b></td><td class="liczba nowa-klasa">${opisNowejKlasy(o)}</td><td><div class="decyzje" role="radiogroup" aria-label="${ucieczkaHtml(o.imie)}">${Object.entries(DECYZJE).map(([d, n]) => `<label><input type="radio" class="sr" name="rok-${i}" value="${d}"${o.decyzja === d ? ' checked' : ''}${d === 'zdaje' && !o.nowa ? ' disabled' : ''}><span>${n}</span></label>`).join('')}</div></td></tr>`; }).join('')).join('')
        || pustyWiersz(3, 'Nikt nie pasuje do filtrów.');
    policzRok();
}
const opisNowejKlasy = o => o.decyzja === 'zdaje' ? `${ucieczkaHtml(o.klasa)} → <b>${ucieczkaHtml(o.nowa)}</b>` : (o.decyzja === 'konczy' ? `${ucieczkaHtml(o.klasa)} → konto znika` : ucieczkaHtml(o.klasa));
function policzRok() {
    const ile = d => rokOsoby.filter(o => o.decyzja === d).length, brak = ile('');
    el('rok-podsumowanie').innerText = `Zdaje: ${ile('zdaje')}, zostaje: ${ile('zostaje')}, kończy szkołę: ${ile('konczy')}` + (brak ? `. Do oznaczenia: ${brak}` : '');
    el('btn-zatwierdz-rok').disabled = brak > 0;
    pokazGdy('btn-nieoznaczone', brak > 0 && el('rok-filtr').value !== '?');
}
function pokazNieoznaczonych() { el('rok-szukaj').value = ''; el('rok-filtr').value = '?'; renderujRok(); el('rok-filtr').focus(); }
document.addEventListener('change', e => {
    const wiersz = e.target.closest('#tabela-roku tr[data-nr]');
    if (!wiersz) return;
    const o = rokOsoby[+wiersz.dataset.nr];
    o.decyzja = wiersz.dataset.stan = e.target.value;
    wiersz.querySelector('.nowa-klasa').innerHTML = opisNowejKlasy(o);
    policzRok();
});
document.addEventListener('click', e => {
    const btn = e.target.closest('#tabela-roku button[data-osoby]');
    if (!btn) return;
    btn.dataset.osoby.split(',').forEach(i => { rokOsoby[+i].decyzja = btn.dataset.decyzja; });
    const { osoby, decyzja } = btn.dataset;
    renderujRok();
    const ten = [...document.querySelectorAll('#tabela-roku button[data-osoby]')].find(b => b.dataset.osoby === osoby && b.dataset.decyzja === decyzja);
    (ten || el('rok-filtr')).focus();
});
function zatwierdzRok() {
    const grupa = d => rokOsoby.filter(o => o.decyzja === d), zdaje = grupa('zdaje'), zostaje = grupa('zostaje'), konczy = grupa('konczy');
    if (grupa('').length) return;
    if (!zdaje.length && !konczy.length) { pokazAlert('Nic się nie zmieni', 'Wszyscy mają zaznaczone, że zostają w swojej klasie.'); return; }
    const osob = n => `${n} ${odmien(n, 'osoba', 'osoby', 'osób')}`, nazwiska = l => wymien(l.map(o => `${o.imie} (${o.klasa})`), 40);
    pokazConfirm('Zatwierdzić nowy rok?', [`Do następnej klasy: ${osob(zdaje.length)}.`, zostaje.length ? `Bez zmiany klasy, ${osob(zostaje.length)}: ${nazwiska(zostaje)}.` : '',
        konczy.length ? `Konta do usunięcia, ${osob(konczy.length)}: ${nazwiska(konczy)}. Usuniętych kont nie da się cofnąć w panelu.` : ''].filter(Boolean).join('\n\n'), 'Zatwierdź', () => zapiszRok(zdaje, zostaje, konczy), 'NOWY ROK');
}
function zapiszRok(zdaje, zostaje, konczy) {
    if ([...zdaje, ...konczy].some(o => !bazaUczniow[o.uid] || (bazaUczniow[o.uid].klasa || '') !== o.zapisana)) {
        pokazAlert('Konta zmieniły się w międzyczasie', 'Ktoś zmienił klasę albo usunął konto. Nic nie zapisano. Zamknij okno, otwórz je ponownie i zaznacz jeszcze raz.');
        return;
    }
    const zmiany = {}, konto = kontoPanelu((firebase.auth().currentUser || {}).email);
    zdaje.forEach(o => { zmiany[`uczniowie/${o.uid}/klasa`] = o.nowa; });
    konczy.forEach(o => dodajUsuniecieKonta(zmiany, o.uid));
    zmiany.nowy_rok = { czas: formatujDateTeraz(), kto: konto ? konto.nazwa : '-', klasy: Object.fromEntries(zdaje.map(o => [o.uid, { z: o.zapisana, na: o.nowa }])) };
    const opis = `Do następnej klasy: ${zdaje.length}. Zostaje (${zostaje.length}): ${wymien(zostaje.map(o => o.imie), 20) || '-'}. Usunięte konta (${konczy.length}): ${wymien(konczy.map(o => o.imie), 40) || '-'}`;
    wyslijRaz('rok', () => zapisz(zmiany, 'Nowy rok szkolny', opis).then(() => {
        ukryjEkran('modal-nowy-rok');
        pokazAlert('Nowy rok zapisany', `Do następnej klasy: ${zdaje.length}\nBez zmian: ${zostaje.length}\nUsunięte konta: ${konczy.length}`);
    }));
}
const klasyDoCofniecia = () => Object.entries((nowyRok && nowyRok.klasy) || {}).filter(([uid, k]) => bazaUczniow[uid] && bazaUczniow[uid].klasa === k.na);
function renderujNowyRok() {
    const jest = !!(nowyRok && nowyRok.czas), dzien = jest ? nowyRok.czas.slice(0, 10) : '';
    el('rok-stan').innerText = jest ? `Ostatnio: ${opisDnia(dzien, { day: 'numeric', month: 'long', year: 'numeric' })}, ${nowyRok.kto}.` : 'Jeszcze tego nie robiono.';
    pokazGdy('btn-cofnij-rok', jest && dzien >= dataSprzedDni(30) && klasyDoCofniecia().length > 0);
}
function cofnijRok() {
    const lista = klasyDoCofniecia();
    if (!lista.length) return;
    pokazConfirm('Cofnąć zmianę klas?', `${lista.length} ${odmien(lista.length, 'uczeń wróci', 'uczniów wróci', 'uczniów wróci')} do poprzedniej klasy. Usunięte konta nie wrócą.`, 'Cofnij', () => {
        const zmiany = { nowy_rok: null };
        lista.forEach(([uid, k]) => { zmiany[`uczniowie/${uid}/klasa`] = k.z; });
        wyslijRaz('rok', () => zapisz(zmiany, 'Cofnięty nowy rok szkolny', `Do poprzedniej klasy wróciło: ${lista.length}`));
    });
}

// ===== Kopia zapasowa =====
let ostatniaKopia = null;
function renderujStanKopii() {
    const k = ostatniaKopia, stara = !!(k && k.dzien) && k.dzien < dataSprzedDni(3);
    el('stan-kopii').innerText = !(k && k.czas) ? 'Portiernia nie zrobiła jeszcze żadnej kopii. Potrzebna jest jej nowa wersja.'
        : `Ostatnia kopia: ${opisDnia(k.dzien, { weekday: 'long', day: 'numeric', month: 'long' })}, ${k.czas.slice(11, 16)}.` + (stara ? ' To już dawno. Sprawdź, czy portiernia jest włączona.' : '');
    el('stan-kopii').classList.toggle('uwaga-kopii', !(k && k.czas) || stara);
}

// ===== Zablokowane urządzenia =====
let zablokowane = [];
function renderujZablokowane() {
    pokazGdy('btn-odblokuj-wszystkie', zablokowane.length > 1);
    el('tabela-zablokowanych').innerHTML = zablokowane.map(u => `<tr><td class="tekst"><b>${kreska(u.urzadzenie)}</b><small class="liczba">${formatujDateTeraz(new Date(u.czas)).slice(0, 16)}</small></td><td class="liczba"><b>${kodUrzadzenia(u.id)}</b></td><td class="prawo"><button type="button" class="maly" onclick="odblokujUrzadzenie('${u.id}')">Odblokuj</button></td></tr>`).join('')
        || pustyWiersz(3, 'Żadne urządzenie nie jest zablokowane.');
}
function odblokujUrzadzenie(id) {
    const u = zablokowane.find(x => x.id === id);
    if (!u) return;
    pokazConfirm('Odblokować to urządzenie?', `${u.urzadzenie}, kod ${kodUrzadzenia(id)}. Będzie można na nim znowu wpisywać hasło do panelu.`, 'Odblokuj', () => zapisz({ ['zablokowane_urzadzenia/' + id]: null }, 'Urządzenie odblokowane', `${u.urzadzenie}, kod ${kodUrzadzenia(id)}`).catch(pokazBlad));
}
function odblokujWszystkie() {
    pokazConfirm('Odblokować wszystkie urządzenia?', 'Na każdym z nich będzie można znowu wpisywać hasło do panelu.', 'Odblokuj wszystkie', () => zapisz({ zablokowane_urzadzenia: null }, 'Urządzenia odblokowane', 'Wszystkie').catch(pokazBlad));
}

// ===== Co widzą uczniowie: ustawienia_strony = { ukryj_gablote, ukryj_podsumowanie } =====
const CZESCI_STRONY = [
    ['ukryj_gablote', 'Gablota', 'Karty zdobyte w podsumowaniach i karta przypięta do profilu.'],
    ['ukryj_podsumowanie', 'Podsumowanie miesiąca', 'Baner od 1. do 3. dnia miesiąca i zapowiedź następnego podsumowania.']
];
let ustawieniaStrony = null;
function renderujWidocznosc() {
    if (!ustawieniaStrony) return;
    const fokus = document.activeElement && document.activeElement.dataset.czesc;
    el('widocznosc-strony').innerHTML = CZESCI_STRONY.map(([klucz, nazwa, opis]) => {
        const ukryta = ustawieniaStrony[klucz] === true;
        return `<div class="widocznosc"><div><b>${nazwa}: ${ukryta ? 'ukryt' : 'widoczn'}${klucz === 'ukryj_gablote' ? 'a' : 'e'}</b><p>${opis}</p></div><button type="button" class="maly" data-czesc="${klucz}" onclick="przelaczWidocznosc('${klucz}')" aria-label="${ukryta ? 'Pokaż' : 'Ukryj'}: ${nazwa}">${ukryta ? 'Pokaż' : 'Ukryj'}</button></div>`;
    }).join('');
    if (fokus) el('widocznosc-strony').querySelector(`[data-czesc="${fokus}"]`).focus({ preventScroll: true });
}
function przelaczWidocznosc(klucz) {
    const ukryj = ustawieniaStrony[klucz] !== true, nazwa = CZESCI_STRONY.find(c => c[0] === klucz)[1];
    zapisz({ ['ustawienia_strony/' + klucz]: ukryj || null }, ukryj ? 'Ukryte u uczniów' : 'Pokazane uczniom', nazwa).catch(pokazBlad);
}

// ===== Program portierni =====
// Plik .posm to linia JSON z opisem i podpisem, a za nią program. Podpis sprawdza portiernia, tu tylko pilnujemy pomyłek.
const CZESC_PROGRAMU = 1024 * 1024;
let programPortierni = null, opisAktualizacji = null;
function renderujProgram() {
    const p = programPortierni || {}, a = p.aktualizacja || {}, czeka = opisAktualizacji && opisAktualizacji.wersja;
    const nowsza = czeka && (a.wersja !== czeka || a.wyslano !== opisAktualizacji.wyslano);
    el('stan-programu').innerText = p.wersja ? `Na portierni działa wersja ${p.wersja}, włączona ${opisDnia(String(p.uruchomiona).slice(0, 10), { day: 'numeric', month: 'long' })} o ${String(p.uruchomiona).slice(11, 16)}.` : 'Portiernia nie podała jeszcze swojej wersji. Potrafi to dopiero wersja 27.';
    const tekst = nowsza ? `Wersja ${czeka} czeka, aż portiernia ją pobierze.` : (a.opis || '');
    if (!el('btn-wyslij-portiernie').disabled) el('stan-aktualizacji').innerText = tekst;
    el('stan-aktualizacji').classList.toggle('uwaga-kopii', !nowsza && /^(odrzucona|pendrive|uszkodzona|niepobrana|cofnieta)/.test(a.stan || ''));
    pokazGdy('btn-wycofaj-portiernie', !!czeka);
}
async function wczytajPlikPortierni(plik) {
    const dane = new Uint8Array(await plik.arrayBuffer()), koniec = dane.indexOf(10);
    let opis;
    try { opis = JSON.parse(new TextDecoder().decode(dane.subarray(0, koniec > 0 && koniec < 4000 ? koniec : 0))); } catch (e) { throw new Error('To nie jest plik aktualizacji portierni. Jego nazwa kończy się na .posm.'); }
    const program = dane.subarray(koniec + 1), skrot = [...new Uint8Array(await crypto.subtle.digest('SHA-256', program))].map(b => b.toString(16).padStart(2, '0')).join('');
    if (!Number.isInteger(opis.wersja) || !opis.podpis || program.length !== opis.rozmiar || skrot !== opis.sha256) throw new Error('Plik jest uszkodzony albo niepełny. Skopiuj go jeszcze raz.');
    return { opis: { wersja: opis.wersja, rozmiar: opis.rozmiar, sha256: opis.sha256, srodowisko: String(opis.srodowisko), podpis: String(opis.podpis) }, program };
}
const naBase64 = bajty => new Promise((ok, zle) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => zle(r.error); r.readAsDataURL(new Blob([bajty])); });
async function wyslijPortiernie() {
    const pole = el('plik-portierni'), btn = el('btn-wyslij-portiernie');
    if (!pole.files.length) { pokazAlert('Wybierz plik', 'Wskaż plik PORTIERNIA_v….posm z dysku.'); return; }
    let paczka;
    try { paczka = await wczytajPlikPortierni(pole.files[0]); } catch (e) { pokazAlert('Zły plik', e.message); return; }
    const { opis, program } = paczka, p = programPortierni || {};
    if (p.wersja && opis.wersja <= p.wersja) { pokazAlert('Ta wersja już tam jest', `Portiernia ma wersję ${p.wersja}, a w pliku jest ${opis.wersja}. Program przyjmuje tylko nowsze.`); return; }
    if (p.srodowisko && p.srodowisko !== opis.srodowisko) { pokazAlert('Ta wersja wymaga pendrive’a', 'Zmieniły się w niej także pliki z folderu _internal. Skopiuj na komputer portierni cały nowy folder programu, oprócz klucza.'); return; }
    if (btn.disabled) return;
    btn.disabled = true;
    try {
        // Opis idzie na końcu, więc portiernia nigdy nie zobaczy niepełnego pliku.
        await db.ref('aktualizacja_portierni').remove();
        const ile = Math.ceil(program.length / CZESC_PROGRAMU);
        for (let i = 0; i < ile; i++) {
            el('stan-aktualizacji').innerText = `Wysyłam: ${Math.round(i / ile * 100)}%. Nie zamykaj tej strony.`;
            await db.ref(`aktualizacja_portierni/pliki/${opis.wersja}/${i}`).set(await naBase64(program.subarray(i * CZESC_PROGRAMU, (i + 1) * CZESC_PROGRAMU)));
        }
        await zapisz({ 'aktualizacja_portierni/opis': Object.assign({ wyslano: formatujDateTeraz() }, opis) }, 'Program portierni wysłany', `Wersja ${opis.wersja}`);
        pole.value = '';
        pokazAlert('Wysłane', `Portiernia pobierze wersję ${opis.wersja} w ciągu godziny, a podmieni ją przy następnym włączeniu albo w nocy.`);
    } catch (e) { pokazBlad(e); }
    finally { btn.disabled = false; renderujProgram(); }
}
function wycofajPortiernie() {
    pokazConfirm('Wycofać tę wersję?', 'Portiernia jej nie pobierze i zostanie przy obecnej.', 'Wycofaj', () => zapisz({ aktualizacja_portierni: null }, 'Program portierni wycofany', `Wersja ${(opisAktualizacji || {}).wersja || '-'}`).catch(pokazBlad));
}

async function importujUczniowZExcela() {
    const fileInp = document.getElementById('excel-import-input');
    if (!fileInp || !fileInp.files || fileInp.files.length === 0) {
        pokazAlert("Wybierz plik", "Najpierw wskaż plik .xlsx z dysku.");
        return;
    }

    if (el('btn-import').disabled) return;
    el('btn-import').disabled = true;
    try {
        const arrayBuffer = await fileInp.files[0].arrayBuffer();
        const wb = new ExcelJS.Workbook();
        await wb.xlsx.load(arrayBuffer);
        
        const sh = wb.worksheets[0];
        if (!sh) { pokazAlert("Pusty plik", "W tym pliku nie ma żadnego arkusza."); return; }
        
        const nowiUczniowie = {}, zmiany = {}, zajeteLoginy = zbiorLoginow();
        const dodaneNazwy = new Set(Object.values(bazaUczniow).filter(u => u && u.imie_nazwisko).map(u => normalizujImieNazwisko(u.imie_nazwisko)));
        const odrzucone = [];
        let licznikDodanych = 0;

        sh.eachRow((row, nr) => {
            const c1 = wyciagnijTekstKomorki(row.getCell(1).value);
            const c2 = wyciagnijTekstKomorki(row.getCell(2).value);
            const c3 = wyciagnijTekstKomorki(row.getCell(3).value);
            const c4 = wyciagnijTekstKomorki(row.getCell(4).value);
            const c5 = wyciagnijTekstKomorki(row.getCell(5).value);

            if (!c1) return;
            if (nr === 1 && /imi|ucze|lp|nazwisko/i.test(c1)) return;

            let imieNazw = c1, klas = c2 || '-', inst1 = c3 || '-', inst2 = c4 || '';
            
            if (!c1.includes(' ') && c2 && !/\d/.test(c2)) {
                imieNazw = `${c1} ${c2}`;
                klas = c3 || '-';
                inst1 = c4 || '-';
                inst2 = c5 || '';
            }

            imieNazw = normalizujKolejnoscImieNazwisko(imieNazw);
            if (imieNazw.length < 3) return;

            const norm = normalizujImieNazwisko(imieNazw);
            if (dodaneNazwy.has(norm)) {
                odrzucone.push(`${imieNazw} (już istnieje w bazie)`);
                return;
            }
            dodaneNazwy.add(norm);

            let rola = 'uczen';
            let sprawdzKlase = String(klas).toLowerCase();
            
            if (sprawdzKlase.includes('nauczyciel') || sprawdzKlase.includes('dyrekcja')) { rola = 'nauczyciel'; klas = 'Nauczyciel'; }
            else if (sprawdzKlase.includes('administracja')) { rola = 'administracja'; klas = 'Administracja'; }
            else if (sprawdzKlase.includes('obslug') || sprawdzKlase.includes('obsług')) { rola = 'obsluga'; klas = 'Obsługa'; }
            else if (sprawdzKlase.includes('gość') || sprawdzKlase.includes('gosc')) { rola = 'gosc'; klas = 'Gość'; }
            else if (sprawdzKlase.includes('pracownik')) { rola = 'nauczyciel'; klas = 'Pracownik szkoły'; }
            else { klas = formatujKlase(klas); }

            inst1 = formatujInstrument(inst1) || '-';
            inst2 = formatujInstrument(inst2);

            const nowyKodUid = generujIdKonta(Object.assign({}, bazaUczniow, nowiUczniowie));
            nowiUczniowie[nowyKodUid] = {
                imie_nazwisko: imieNazw,
                klasa: klas,
                rola: rola,
                instrument: inst1,
                instrument2: inst2,
                instrument_2: inst2,
                jazz: czyPracownik(rola) ? true : (czyPojedynczyInstrumentJazzowy(inst1) || czyPojedynczyInstrumentJazzowy(inst2)),
                login: wygenerujUnikalnyLogin(imieNazw, zajeteLoginy),
                zmieniono_haslo: false
            };
            dodajNoweKonto(zmiany, nowyKodUid, nowiUczniowie[nowyKodUid]);
            licznikDodanych++;
        });

        let msgOdrzucone = '';
        if (odrzucone.length > 0) {
            msgOdrzucone = `\n\nPominięte osoby (${odrzucone.length}):\n- ` + odrzucone.slice(0, 15).join('\n- ') + (odrzucone.length > 15 ? `\n...i jeszcze ${odrzucone.length - 15}` : '');
        }

        if (licznikDodanych > 0) {
            await zapisz(zmiany, 'Import z Excela', `Dodane konta (${licznikDodanych}): ${wymien(Object.values(nowiUczniowie).map(u => u.imie_nazwisko), 30)}`);
            fileInp.value = '';
            pokazAlert("Konta dodane: " + licznikDodanych, "Logowanie zadziała, gdy portiernia je przetworzy." + msgOdrzucone);
        } else {
            pokazAlert("Nie dodano kont", "W pliku nie ma nowych osób." + msgOdrzucone);
        }
    } catch (e) {
        pokazAlert("Nie udało się wczytać pliku", "Sprawdź, czy to plik .xlsx.\n\n" + e.message);
    } finally { el('btn-import').disabled = false; }
}

function pobierzListeLoginowExcel() {
    const lista = pobierzPrzefiltrowaneKonta();
    if (!lista.length) { pokazAlert('Nie ma czego pobrać', 'Na liście nie ma żadnych osób.'); return; }
    wyslijRaz('excel', () => zapiszExcel('Loginy', [['Imię i nazwisko', 30], ['Kim jest', 16], ['Klasa', 14], ['Instrument', 22], ['Drugi instrument', 22], ['Login', 26], ['Hasło startowe', 18]],
        lista.map(([uid, u]) => [u.imie_nazwisko, NAZWY_ROL[u.rola || 'uczen'] || u.rola, u.klasa || '-', u.instrument || '-', u.instrument2 || u.instrument_2 || '', loginOsoby(u), u.zmieniono_haslo ? '(własne hasło)' : (haslaStartowe[uid] || '-')]), 'Loginy_POSM.xlsx'));
}

// ===== Wygląd i wersja =====
function ustawKolorPaska() {
    document.querySelector('meta[name="theme-color"]').setAttribute('content', document.documentElement.classList.contains('dark-theme') ? '#000000' : '#e3e3e6');
}
function aktualizujPrzyciskiMotywu() {
    const ciemny = document.documentElement.classList.contains('dark-theme');
    document.querySelectorAll('.theme-toggle-btn').forEach(b => { b.innerText = ciemny ? 'Jasny motyw' : 'Ciemny motyw'; });
    document.querySelectorAll('.motyw-ikona').forEach(b => { b.innerHTML = ikona(ciemny ? 'slonce' : 'ksiezyc'); b.title = ciemny ? 'Jasny motyw' : 'Ciemny motyw'; b.setAttribute('aria-label', b.title); });
    zestawyStrun.forEach(z => z.wczytajKolory());
    ustawKolorPaska();
}
function ustawMotyw(ciemny) {
    document.documentElement.classList.toggle('dark-theme', ciemny);
    localStorage.setItem('posm_theme', ciemny ? 'dark' : 'light');
    aktualizujPrzyciskiMotywu();
    [1, 2, 3, 4].forEach(rysuj);
    if (ostatniaMapa) rysujHeatmape(ostatniaMapa);
}
function przelaczMotyw() { ustawMotyw(!document.documentElement.classList.contains('dark-theme')); }

// Numer bierzemy z adresu pliku w admin.html, więc zawsze zgadza się z tym, co naprawdę się wczytało.
document.querySelector('.wersja').innerText = 'Wersja ' + (document.querySelector('script[src^="admin.js"]').src.split('v=')[1] || '-');
aktualizujPrzyciskiMotywu();
