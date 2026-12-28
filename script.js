const firebaseConfig = {
    apiKey: "AIzaSyDGl7YAsigHECh3C_C6o98NEgTa-WsRYGM",
    authDomain: "posm-sale.firebaseapp.com",
    databaseURL: "https://posm-sale-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "posm-sale",
    storageBucket: "posm-sale.firebasestorage.app",
    messagingSenderId: "894727038124",
    appId: "1:894727038124:web:7504cfac4b3c7663d46b09"
};
// Osobna instancja, żeby sesja ucznia nie nadpisywała sesji panelu dyrekcji w tej samej przeglądarce.
const aplikacja = firebase.initializeApp(firebaseConfig, 'uczen');
const db = aplikacja.database();
const auth = aplikacja.auth();
const DOMENA_LOGINU = '@uczniowie.posm.invalid';
const MIN_DLUGOSC_HASLA = 8;
// Klucz publiczny Web Push (Firebase Console -> Cloud Messaging).
const KLUCZ_VAPID = 'BG9oLto0h4gqnq4lSb1Ul13mgf1EqodsIpMJYxkLCmlx77d6rTRWmBiO2RQPND7CosS_APXuG5cFiq2J03hQ994';

const saleIIst = ['101','102','103','104','105','106','107','108','109','110','111','112','113','114','115','116','117','118','119','120','122','128','129','130','131','132','140','141','142','143','144','145','146','147'];
const saleIst = ['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','22','40','41','42','43','44','45','46','47','48','49','52','57B'];
const saleJazz = ['01','02','03','04','06','07','08'];
const saleInne = ['Koncertowa','Kameralna','Lustrzana','Kryształowa'];
const saleKlucze = ['Blokada fortepianu','Szatnie','Organy','Studio oświetlenie','Studio kameralna','Dach'];
// Kolejność strun na górze: jazzowe, parter, 1 piętro, reszta. Lista i tablica mają własną.
const saleDoLicznikaWolnych = saleJazz.concat(saleIst, saleIIst, saleInne);
const wszystkieSale = saleDoLicznikaWolnych.concat(saleKlucze);
const saleFortepian = ['Koncertowa', 'Lustrzana', 'Kameralna', 'Kryształowa', '16', '18', '113', '114', '116', '117', '118', '128', '129', '130', '131', '120', '01', '02', '20', '57B'];
const bezPrefiksuSala = ['Blokada fortepianu', 'Szatnie', 'Organy', 'Studio oświetlenie', 'Studio kameralna', 'Dach'];

const UKLAD_TABLICY = [
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],
    ['101', '102', '103', '104', '105', '106', '107', '108', '109', '110', '111', '112', '113', '114', '115', '116', '117', '118', '119', '120'],
    ['122', '128', '129', '130', '131', '132', '140', '141', '142', '143', '144', '145', '146', '147', null, 'Koncertowa', 'Kameralna', 'Lustrzana', 'Kryształowa', null],
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
    ['22', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '52', '57B', null, null, null, null, null, null, null],
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],
    [null, null, null, null, null, null, null, null, null, null, null, null, null, '08', '07', '06', '04', '03', '02', '01'],
    ['Blokada fortepianu', 'Szatnie', 'Organy', 'Studio oświetlenie', 'Studio kameralna', 'Dach', null, null, null, null, null, null, null, null, null, null, null, null, null, null]
];

let aktualneStatusy = {}, pelneDaneSal = {};
let aktywnyFiltr = 'wszystkie', obecnaWizualizacja = 'klasyczna';
let zalogowanyUid = null, zalogowanyUczen = null, wybranaSalaModal = null;
let ulubioneSale = [], wszystkieAnkiety = {}, wszystkiePropozycje = {}, wszystkieZgody = {}, autorzyPropozycji = {};
let pelnaBazaUczniow = {};
let otwarteKomentarze = new Set();
let domyslnyConfirmCallback = null;

const zakladkiUcznia = ['salki', 'glosowania', 'propozycje', 'panel-samorzadu', 'start'];
let aktywnaZakladkaId = null;

window.pokazAlert = function(tytul, tresc) {
    document.getElementById('custom-alert-title').innerText = tytul;
    document.getElementById('custom-alert-text').innerText = tresc;
    pokazEkran('custom-alert-modal');
};

window.zamknijAlert = function() { ukryjEkran('custom-alert-modal'); };

window.pokazConfirm = function(tytul, tresc, potwierdzCallback) {
    document.getElementById('custom-confirm-title').innerText = tytul;
    document.getElementById('custom-confirm-text').innerText = tresc;
    domyslnyConfirmCallback = potwierdzCallback;
    document.getElementById('custom-confirm-btn').onclick = () => {
        const akcja = domyslnyConfirmCallback;
        zamknijConfirm();
        if (akcja) akcja();
    };
    pokazEkran('custom-confirm-modal');
};

window.zamknijConfirm = function() {
    ukryjEkran('custom-confirm-modal');
    domyslnyConfirmCallback = null;
};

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
    document.getElementById('ekran-glowny').inert = otwarteOkna.length > 0;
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
        document.getElementById('ekran-glowny').inert = true;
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

function ileTemu(czas) {
    const d = new Date(String(czas || '').replace(' ', 'T'));
    if (isNaN(d)) return ucieczkaHtml(czas || '');
    const min = Math.max(0, Math.round((Date.now() - d) / 60000));
    if (min < 1) return 'teraz';
    if (min < 60) return min + ' min temu';
    if (min < 1440) return Math.floor(min / 60) + ' godz. temu';
    const dni = Math.floor(min / 1440);
    if (dni < 7) return dni === 1 ? 'wczoraj' : dni + ' dni temu';
    return d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}

function ikona(nazwa) { return `<svg class="ik" aria-hidden="true"><use href="#i-${nazwa}"/></svg>`; }

function odmienWolne(n) {
    if (n === 1) return 'wolna';
    return n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'wolne' : 'wolnych';
}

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

let strunySal = null, podgladStruny = null, licznikPokazany = null, scenaOdslonieta = 0;

// Struny do zabawy: drgają pod palcem.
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

function uruchomStrunyWejscia() { strunyPodPalcem('struny-wejscie', 60, 'ekran-logowania').przebiegnij(7); }

function pokazNaScenie(duze, male, wolna) {
    document.getElementById('start-wolne-liczba').innerText = duze;
    document.getElementById('start-wolne-opis').innerText = male;
    const el = document.getElementById('stan-sal');
    el.classList.toggle('dluga', String(duze).length > 4);
    el.classList.toggle('wolna-teraz', wolna === true);
}

function uruchomScene() {
    const scena = document.getElementById('scena');
    strunySal = utworzStruny(document.getElementById('struny'), saleDoLicznikaWolnych.length);
    let ostatnia = -1, startX = 0, startY = 0, powrot = 0;
    const pokazSale = e => {
        const i = strunySal.ktora(e.clientX - scena.getBoundingClientRect().left), nr = saleDoLicznikaWolnych[i];
        if (i === ostatnia) return;
        ostatnia = i;
        strunySal.szarpnij(i, 7);
        podgladStruny = nr;
        const st = klasaStatusu(aktualneStatusy[nr]);
        pokazNaScenie(nr, { wolna: 'wolna', zajeta: 'zajęta', blokada: 'blokada' }[st], st === 'wolna');
        clearTimeout(powrot);
    };
    const wroc = (po) => {
        clearTimeout(powrot);
        powrot = setTimeout(() => { podgladStruny = null; ostatnia = -1; renderujWidokStart(); }, po);
    };
    scena.addEventListener('pointerdown', e => { startX = e.clientX; startY = e.clientY; pokazSale(e); });
    scena.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) pokazSale(e); });
    scena.addEventListener('pointerup', e => {
        // Krótkie dotknięcie otwiera salę, przesunięcie tylko ją pokazuje.
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < 8 && podgladStruny) otworzModalSali(podgladStruny);
        wroc(1100);
    });
    scena.addEventListener('pointercancel', () => wroc(0));
    scena.addEventListener('pointerleave', () => wroc(300));
}

function usunPolskieZnaki(str) {
    const mapa = {'ą':'a','ć':'c','ę':'e','ł':'l','ń':'n','ó':'o','ś':'s','ź':'z','ż':'z','Ą':'a','Ć':'c','Ę':'e','Ł':'l','Ń':'n','Ó':'o','Ś':'s','Ź':'z','Ż':'z'};
    return str ? String(str).replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, c => mapa[c] || c).toLowerCase().trim() : "";
}

function wygenerujLoginZImienia(imieNazwisko) {
    if (!imieNazwisko) return "uczen";
    const czesci = usunPolskieZnaki(imieNazwisko).replace(/-/g, ' ').split(/\s+/).filter(Boolean);
    return czesci.length > 1 ? czesci[0].charAt(0) + '.' + czesci.slice(1).join('.') : (czesci[0] || "uczen");
}

function ucieczkaHtml(tekst) {
    return tekst ? String(tekst).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") : "";
}

function terazDataString() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function sformatujImieINazwiskoKropka(imieNazwisko) {
    const czesci = (imieNazwisko || 'Uczeń').trim().split(/\s+/).filter(Boolean);
    const imie = czesci[0] || 'Uczeń';
    const nazwisko = czesci.length > 1 ? czesci[czesci.length - 1] : '';
    return nazwisko ? `${imie} ${nazwisko.charAt(0).toUpperCase()}.` : imie;
}

// Wszyscy poza uczniami i samorządem. Brak roli oznacza ucznia, tak jak w panelu dyrekcji.
function czyKontoToPracownik(u) {
    if (!u) return false;
    const rola = String(u.rola || 'uczen').toLowerCase().trim();
    if (rola === 'samorzad') return false;
    return rola !== 'uczen' || /nauczyciel|pracownik|administracja|dyrekcja|obs[łl]ug|go[śs][ćc]/.test(String(u.klasa || '').toLowerCase());
}

function zastosujOgraniczeniaKonta() {
    const isPracownik = czyKontoToPracownik(zalogowanyUczen);
    const ukryteZakladki = ['tab-uczen-glosowania', 'tab-uczen-propozycje', 'tab-uczen-panel-samorzadu'];

    ukryteZakladki.forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        if (isPracownik) {
            btn.classList.add('hidden');
            btn.style.setProperty('display', 'none', 'important');
        } else if (id !== 'tab-uczen-panel-samorzadu') {
            btn.classList.remove('hidden');
            btn.style.removeProperty('display');
        }
    });
}

window.przelaczZakladkeUcznia = function(nazwa) {
    if (czyKontoToPracownik(zalogowanyUczen) && nazwa !== 'start' && nazwa !== 'salki') return;
    if (nazwa === aktywnaZakladkaId) return;
    zakladkiUcznia.forEach(id => {
        const btn = document.getElementById('tab-uczen-' + id);
        if (btn) {
            btn.classList.toggle('active', id === nazwa);
            if (id === nazwa) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
        }
        if (id !== nazwa) ukryjEkran('widok-' + id);
    });
    document.body.dataset.widok = nazwa;
    pokazEkran('widok-' + nazwa, 'flex');
    aktywnaZakladkaId = nazwa;
    ustawKolorPaska();
    animujZakladke(nazwa);
    window.scrollTo(0, 0);
};

function sprawdzUprawnieniaSamorzadu() {
    if (czyKontoToPracownik(zalogowanyUczen)) return;
    if (zalogowanyUczen && zalogowanyUczen.rola === 'samorzad') {
        const btn = document.getElementById('tab-uczen-panel-samorzadu');
        if (btn) {
            btn.classList.remove('hidden');
            btn.style.setProperty('display', 'inline-flex', 'important');
        }
    }
}

// Wejście w zakładkę: treść wjeżdża kolejno, a na Koncie wyskakuje awatar, liczby rosną i gra instrument.
function animujZakladke(nazwa) {
    if (nazwa === 'salki') { if (licznikPokazany !== null) { strunySal.przebiegnij(6); zakolyszKluczami(150); } return; }
    if (nazwa === 'start') zagrajInstrument();
    if (bezRuchu.matches) return;
    const widok = document.getElementById('widok-' + nazwa), wjazd = (el, po, z = 'translateY(38px)', czas = 750) => el.animate([{ opacity: 0, transform: z }, { opacity: 1, transform: 'none' }], { duration: czas, delay: po, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
    if (nazwa !== 'start') { widok.querySelectorAll(':scope > section, .wpisy > *').forEach((el, i) => { if (i < 8) wjazd(el, 60 + i * 70); }); return; }
    const profil = widok.querySelector('.profil');
    profil.animate([{ clipPath: 'inset(0 0 45% 0 round 0 0 34px 34px)' }, { clipPath: 'inset(0 0 0% 0 round 0 0 34px 34px)' }], { duration: 800, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    document.getElementById('start-awatar').animate([{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.12) rotate(8deg)', offset: .6 }, { transform: 'none' }], { duration: 850, delay: 80, easing: 'cubic-bezier(.2, .9, .3, 1)', fill: 'backwards' });
    widok.querySelectorAll('.liczby button').forEach((b, i) => {
        wjazd(b, 260 + i * 90, 'translateY(24px)');
        const l = b.querySelector('b'), cel = +l.innerText, start = performance.now() + 300 + i * 90;
        if (!cel) return;
        const krok = t => { const p = Math.min(1, Math.max(0, (t - start) / 700)); if (p === 1) { renderujLiczbyProfilu(); return; } l.innerText = Math.round(cel * p); requestAnimationFrame(krok); };
        requestAnimationFrame(krok);
    });
    wjazd(document.getElementById('start-powitanie'), 200, 'translateX(-46px)'); wjazd(document.getElementById('start-klasa'), 300, 'translateX(-46px)');
    [...widok.querySelectorAll('.mozaika > *, :scope > section')].forEach((el, i) => wjazd(el, 340 + i * 95, i < 5 ? 'translateY(70px) scale(.92)' : 'translateY(38px)', 900));
}

// Długość najdłuższego słowa: CSS dobiera do niej wielkość liter, żeby nic nie wyszło poza ekran.
function najdluzszeSlowo(tekst) { return Math.max(4, ...String(tekst).split(/\s+|(?<=-)/).map(x => x.length)); }

// Znak szkoły rysuje się kreska po kresce, a potem ekran zwija się w górną scenę z salami.
function uruchomAnimacjePowitania(daneUcznia, callback) {
    const el = document.getElementById('ekran-powitania');
    const imie = String(daneUcznia.imie_nazwisko || '').trim().split(/\s+/)[0];
    const slowa = imie ? ['Cześć,', imie] : ['Cześć!'];
    let nr = 0;
    const litery = slowa.map(sl => `<span class="slowo">${[...sl].map(l => `<span style="--i:${nr++}">${ucieczkaHtml(l)}</span>`).join('')}</span>`).join('');
    el.innerHTML = `<div class="powitanie-srodek"><svg class="znak" viewBox="200 186 501 342" aria-hidden="true">${document.getElementById('znak').innerHTML}</svg><p style="--n:${najdluzszeSlowo(slowa.join(' '))}" aria-label="${ucieczkaHtml(slowa.join(' '))}"><span aria-hidden="true">${litery}</span></p></div>`;
    el.querySelectorAll('.znak path').forEach((p, i) => { p.setAttribute('pathLength', '1'); p.style.setProperty('--i', i); });
    pokazEkran('ekran-powitania');

    let odsloniete = false;
    const odslon = () => {
        if (odsloniete) return;
        odsloniete = true;
        scenaOdslonieta = performance.now() + (bezRuchu.matches ? 0 : 650);
        callback();
        if (bezRuchu.matches) { ukryjEkran('ekran-powitania'); return; }
        setTimeout(() => {
            const dol = document.getElementById('scena').getBoundingClientRect().bottom;
            const rog = getComputedStyle(document.getElementById('scena')).borderBottomLeftRadius;
            const animacje = [
                el.firstElementChild.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-60px)' }], { duration: 380, easing: 'cubic-bezier(.5, 0, .8, .4)', fill: 'forwards' }),
                el.animate([{ clipPath: 'inset(0 0 0 0 round 0 0 0px 0px)' }, { clipPath: `inset(0 0 ${Math.max(0, window.innerHeight - dol)}px 0 round 0 0 ${rog} ${rog})` }], { duration: 800, delay: 120, easing: 'cubic-bezier(.7, 0, .15, 1)', fill: 'both' }),
                el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 700, fill: 'forwards' })
            ];
            setTimeout(() => { ukryjEkran('ekran-powitania'); animacje.forEach(a => a.cancel()); el.innerHTML = ''; }, 980);
        }, 60);
    };
    el.onclick = odslon; // Dotknięcie pomija powitanie.
    setTimeout(odslon, bezRuchu.matches ? 700 : 2000);
}

function komunikatBleduLogowania(err) {
    const kod = (err && err.code) || '';
    if (!kod.startsWith('auth/')) return "Nie udało się wczytać konta. Sprawdź internet i spróbuj ponownie.";
    if (kod === 'auth/too-many-requests') return "Zbyt wiele prób. Odczekaj kilka minut i spróbuj ponownie.";
    if (kod === 'auth/network-request-failed') return "Brak połączenia z internetem.";
    if (kod === 'auth/user-disabled') return "To konto jest zablokowane.";
    return "Nieprawidłowy login lub hasło.";
}

let logowanieWToku = false;

async function wejdzNaKonto(uid) {
    const snap = await db.ref('uczniowie/' + uid).once('value');
    const dane = snap.val();
    if (!dane) {
        await auth.signOut();
        pokazEkran('ekran-logowania');
        pokazAlert("Błąd logowania", "To konto nie istnieje już w bazie szkoły.");
        return;
    }
    zalogowanyUid = uid;
    zalogowanyUczen = dane;
    ulubioneSale = dane.ulubione ? Object.values(dane.ulubione).filter(Boolean) : [];
    ukryjEkran('ekran-logowania');
    if (dane.zmieniono_haslo !== true) { pokazEkran('ekran-zmiany-hasla'); return; }
    uruchomAnimacjePowitania(dane, () => { uruchomWidokTablicy(); sprawdzUprawnieniaSamorzadu(); });
}

// Hasło z ostatniego logowania, tylko w pamięci strony. Służy do sprawdzenia, czy nowe nie jest takie samo jak startowe.
let hasloZLogowania = '';
async function czyHasloStartowe(haslo) {
    if (hasloZLogowania) return haslo === hasloZLogowania;
    // Po odświeżeniu strony hasła już nie znamy. Startowe ma 9 cyfr, więc tylko takie sprawdzamy w Firebase.
    if (!/^\d{9}$/.test(haslo)) return false;
    const user = auth.currentUser;
    try { await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email, haslo)); return true; }
    catch (err) {
        if (['auth/network-request-failed', 'auth/too-many-requests'].includes(err.code)) throw err;
        return false;
    }
}

window.zalogujUcznia = async function() {
    if (logowanieWToku) return;
    const login = usunPolskieZnaki(document.getElementById('login-input').value).replace(/[-\s]+/g, '.').replace(/\.+/g, '.');
    const haslo = document.getElementById('haslo-input').value.trim();
    if (!login || !haslo) { pokazAlert("Uwaga", "Wpisz login oraz hasło."); return; }

    logowanieWToku = true;
    try {
        const wynik = await auth.signInWithEmailAndPassword(login + DOMENA_LOGINU, haslo);
        document.getElementById('haslo-input').value = '';
        hasloZLogowania = haslo;
        await wejdzNaKonto(wynik.user.uid);
    } catch (err) {
        pokazAlert("Błąd logowania", komunikatBleduLogowania(err));
    } finally {
        logowanieWToku = false;
    }
};

async function zapiszHasloWFirebase(noweHaslo) {
    await auth.currentUser.updatePassword(noweHaslo);
    await db.ref().update({
        [`uczniowie/${zalogowanyUid}/zmieniono_haslo`]: true,
        [`hasla_startowe/${zalogowanyUid}`]: null
    });
    zalogowanyUczen.zmieniono_haslo = true;
}

window.zapiszNoweHaslo = async function() {
    const h1 = document.getElementById('nowe-haslo-1').value.trim(), h2 = document.getElementById('nowe-haslo-2').value.trim();
    if (h1.length < MIN_DLUGOSC_HASLA) { pokazAlert("Uwaga", `Minimum ${MIN_DLUGOSC_HASLA} znaków.`); return; }
    if (h1 !== h2) { pokazAlert("Uwaga", "Hasła nie są identyczne."); return; }
    try {
        if (await czyHasloStartowe(h1)) { pokazAlert("Uwaga", "To jest Twoje hasło startowe. Wymyśl inne."); return; }
        await zapiszHasloWFirebase(h1);
        hasloZLogowania = '';
        ukryjEkran('ekran-zmiany-hasla');
        uruchomAnimacjePowitania(zalogowanyUczen, () => { uruchomWidokTablicy(); sprawdzUprawnieniaSamorzadu(); });
    } catch (err) {
        if (err.code === 'auth/requires-recent-login') {
            await auth.signOut();
            ukryjEkran('ekran-zmiany-hasla');
            pokazEkran('ekran-logowania');
            pokazAlert("Zaloguj się ponownie", "Sesja wygasła. Zaloguj się hasłem startowym i ustaw nowe hasło.");
        } else pokazAlert("Błąd", "Nie udało się zapisać hasła. Spróbuj ponownie.");
    }
};

window.otworzModalZmianyHasla = function() {
    document.getElementById('zmiana-obecne-haslo').value = '';
    document.getElementById('zmiana-nowe-haslo-1').value = '';
    document.getElementById('zmiana-nowe-haslo-2').value = '';
    pokazEkran('modal-zmiana-hasla-dobrowolna');
};

window.zatwierdzDobrowolnaZmianeHasla = async function() {
    const user = auth.currentUser;
    if (!user || !zalogowanyUczen) return;
    const obecne = document.getElementById('zmiana-obecne-haslo').value.trim();
    const nowe1 = document.getElementById('zmiana-nowe-haslo-1').value.trim();
    const nowe2 = document.getElementById('zmiana-nowe-haslo-2').value.trim();

    if (!obecne || !nowe1 || !nowe2) { pokazAlert("Uwaga", "Wypełnij wszystkie pola."); return; }
    if (nowe1.length < MIN_DLUGOSC_HASLA) { pokazAlert("Uwaga", `Nowe hasło musi mieć minimum ${MIN_DLUGOSC_HASLA} znaków.`); return; }
    if (nowe1 !== nowe2) { pokazAlert("Uwaga", "Nowe hasła nie są identyczne."); return; }

    try {
        await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email, obecne));
    } catch (err) {
        const zleHaslo = ['auth/wrong-password', 'auth/invalid-credential', 'auth/invalid-login-credentials', 'auth/internal-error'].includes(err.code);
        pokazAlert("Błąd autoryzacji", zleHaslo ? "Wpisane obecne hasło jest nieprawidłowe." : komunikatBleduLogowania(err));
        return;
    }
    try {
        await zapiszHasloWFirebase(nowe1);
        ukryjEkran('modal-zmiana-hasla-dobrowolna');
        pokazAlert("Hasło zmienione", "Twoje nowe hasło zostało bezpiecznie zapisane.");
    } catch (err) { pokazAlert("Błąd", "Nie udało się zapisać hasła. Spróbuj ponownie."); }
};

window.zalogowanyWyloguj = async function() {
    // Po wylogowaniu ten telefon nie może dostawać powiadomień poprzedniej osoby.
    if (zalogowanyUid && mojePowiadomienia.token) {
        await Promise.race([db.ref('powiadomienia/' + zalogowanyUid).remove().catch(() => {}), new Promise(r => setTimeout(r, 2000))]);
    }
    await auth.signOut();
    location.reload();
};
window.wylogujUcznia = window.zalogowanyWyloguj;

window.addEventListener('DOMContentLoaded', () => {
    uruchomStrunyWejscia();
    uruchomScene();
    aktualizujPrzyciskiMotywu();
    localStorage.removeItem('posm_uczen_uid');
    const stop = auth.onAuthStateChanged(async user => {
        stop();
        if (!user) { pokazEkran('ekran-logowania'); return; }
        try { await wejdzNaKonto(user.uid); }
        catch (err) {
            pokazEkran('ekran-logowania');
            pokazAlert("Błąd połączenia", "Nie udało się wczytać konta. Odśwież stronę lub zaloguj się ponownie.");
        }
    });
});

// Śpiew, lutnictwo czy dyrygentura to przedmioty, a nie instrumenty. Nieznana nazwa zostaje instrumentem.
function czyPrzedmiot(nazwa) {
    if (/(^|[^a-z])lutnia($|[^a-z])/.test(usunPolskieZnaki(nazwa))) return false;
    const id = rozpoznajInstrument(nazwa);
    return ['spiew', 'lutnictwo', 'dyrygentura', 'realizator', 'rytmika'].includes(id) || (['nuty', 'jazz'].includes(id) && /kompoz|teori|aranz|ksztalc|musical|^jazz$/.test(usunPolskieZnaki(nazwa).trim()));
}

function odswiezDaneProfiluUI() {
    try {
        const i1 = probnyInstrument || String(zalogowanyUczen.instrument || '').replace(/^-$/, '').trim() || 'Nie podano';
        const i2 = (zalogowanyUczen.instrument2 || zalogowanyUczen.instrument_2 || zalogowanyUczen.drugi_instrument || '').trim();
        const krotkaNazwa = sformatujImieINazwiskoKropka(zalogowanyUczen.imie_nazwisko);

        document.getElementById('nav-uczen-info').innerText = krotkaNazwa + (zalogowanyUczen.klasa ? ', ' + zalogowanyUczen.klasa : '');
        const nazwisko = document.getElementById('start-powitanie');
        nazwisko.innerText = zalogowanyUczen.imie_nazwisko || 'Uczeń';
        nazwisko.style.setProperty('--n', najdluzszeSlowo(nazwisko.innerText));
        document.getElementById('start-klasa').innerText = zalogowanyUczen.rola === 'gosc' ? 'Gość' : (czyKontoToPracownik(zalogowanyUczen) ? 'Pracownik szkoły' : 'Klasa ' + (zalogowanyUczen.klasa || '-'));
        document.getElementById('start-awatar').innerText = (zalogowanyUczen.imie_nazwisko || 'U').trim().split(/\s+/).slice(0, 2).map(x => x.charAt(0)).join('').toUpperCase();

        const lbl = document.getElementById('label-instr-1');
        if (lbl) lbl.innerText = czyPrzedmiot(i1) ? 'Główny przedmiot' : 'Główny instrument';

        document.getElementById('start-instr-1').innerText = i1;
        document.getElementById('start-instr-2').innerText = i2;
        document.getElementById('start-instr-2').parentElement.classList.toggle('ukryta', !i2);
        narysujInstrument(i1);
        odswiezGablote();
    } catch (e) {}
}

// ===== Powiadomienia o zwolnionych salach =====
// powiadomienia/{uid} = { token, sale: { s_<nr>: czas wygaśnięcia w ms } }. Wysyła je aplikacja portierni.
const CZASY_POWIADOMIEN = [[30, '30 min'], [60, '1 godz.'], [120, '2 godz.'], [180, '3 godz.']];
let mojePowiadomienia = {}, przesuniecieZegara = 0, wlaczaniePowiadomien = false, komunikacja = null;
let otwartyWyborCzasu = null; // 'ulubione', 'sala' albo null

function czasSerwera() { return Date.now() + przesuniecieZegara; }
function koniecPowiadomien(nr) {
    const t = (mojePowiadomienia.sale || {})['s_' + nr] || 0;
    return t > czasSerwera() ? t : 0;
}
function godzinaZ(ms) { return new Date(ms - przesuniecieZegara).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }); }

function przeszkodaPowiadomien() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const zainstalowana = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    if (ios && !zainstalowana) return 'Na iPhonie najpierw dodaj aplikację do ekranu początkowego: Udostępnij → Do ekranu początkowego. Potem otwórz ją z ikony.';
    if (!('Notification' in window) || !firebase.messaging.isSupported()) return 'Ta przeglądarka nie obsługuje powiadomień.';
    if (Notification.permission === 'denied') return 'Powiadomienia są zablokowane. Odblokuj je dla tej strony w ustawieniach przeglądarki lub telefonu.';
    return '';
}

async function pobierzTokenPowiadomien() {
    const rejestracja = await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    if (!komunikacja) {
        komunikacja = aplikacja.messaging();
        // Przy otwartej aplikacji system sam nie pokazuje powiadomienia.
        komunikacja.onMessage(wiad => {
            const d = wiad.data || {};
            if (d.title) rejestracja.showNotification(d.title, { body: d.body || '', icon: 'logo-192.png', tag: d.tag || 'posm', renotify: true });
        });
    }
    return komunikacja.getToken({ vapidKey: KLUCZ_VAPID, serviceWorkerRegistration: rejestracja });
}

async function zapiszPowiadomienia(token, zmiany) {
    const sale = {};
    Object.entries(Object.assign({}, mojePowiadomienia.sale, zmiany)).forEach(([k, t]) => { if (t > czasSerwera()) sale[k] = t; });
    const wpis = Object.keys(sale).length && token ? { token: token, sale: sale } : null;
    await db.ref('powiadomienia/' + zalogowanyUid).set(wpis);
}

window.wlaczPowiadomienia = async function(numery, minuty) {
    if (wlaczaniePowiadomien || !zalogowanyUid || !numery.length) return;
    const przeszkoda = przeszkodaPowiadomien();
    if (przeszkoda) { pokazAlert("Powiadomienia", przeszkoda); return; }
    wlaczaniePowiadomien = true;
    renderujPowiadomienia();
    try {
        // Pytanie o zgodę musi paść od razu po kliknięciu, inaczej iOS je odrzuci.
        if (await Notification.requestPermission() !== 'granted') { pokazAlert("Powiadomienia", "Bez zgody nie możemy wysłać powiadomienia."); return; }
        const token = await pobierzTokenPowiadomien();
        const koniec = czasSerwera() + minuty * 60000, zmiany = {};
        numery.forEach(nr => { zmiany['s_' + nr] = koniec; });
        await zapiszPowiadomienia(token, zmiany);
        otwartyWyborCzasu = null;
    } catch (err) {
        pokazAlert("Powiadomienia", "Nie udało się włączyć powiadomień. Sprawdź internet i spróbuj ponownie.");
    } finally { wlaczaniePowiadomien = false; renderujPowiadomienia(); }
};

window.wylaczPowiadomienia = function(numery) {
    const zmiany = {};
    numery.forEach(nr => { zmiany['s_' + nr] = 0; });
    otwartyWyborCzasu = null;
    return zapiszPowiadomienia(mojePowiadomienia.token, zmiany).catch(() => pokazAlert("Powiadomienia", "Nie udało się wyłączyć powiadomień."));
};
window.wlaczPowiadomieniaSali = minuty => wlaczPowiadomienia([wybranaSalaModal], minuty);
window.wylaczPowiadomieniaSali = () => wylaczPowiadomienia([wybranaSalaModal]);
window.wlaczPowiadomieniaUlubionych = minuty => wlaczPowiadomienia(ulubioneSale.slice(), minuty);
window.wylaczPowiadomieniaUlubionych = () => wylaczPowiadomienia(ulubioneSale.slice());

window.przelaczWyborCzasu = function(miejsce) {
    otwartyWyborCzasu = otwartyWyborCzasu === miejsce ? null : miejsce;
    if (miejsce === 'sala') przelaczUsterke(false);
    renderujPowiadomienia();
    document.querySelector(`#powiadomienia-${miejsce} button`)?.focus({ preventScroll: true });
};

function wyborCzasu(funkcja, opis) {
    if (wlaczaniePowiadomien) return '<div class="czasy"><p role="status">Włączam powiadomienia...</p></div>';
    return `<div class="czasy"><p>${opis}</p><div class="czasy-opcje">${CZASY_POWIADOMIEN.map(([min, nazwa]) =>
        `<button type="button" onclick="${funkcja}(${min})">${nazwa}</button>`).join('')}</div></div>`;
}

function ustawHtml(el, html) {
    // Bez zmian nie rysujemy od nowa, żeby nie gubić fokusu.
    if (el && el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
}

function wlaczonyPanel(tekst, funkcja) {
    return `<div class="czasy czasy-wlaczone"><p>${tekst}</p><button type="button" class="btn" onclick="${funkcja}()">Wyłącz</button></div>`;
}

function renderujPowiadomienia() {
    const konce = ulubioneSale.map(koniecPowiadomien).filter(Boolean);
    const otwarteUlubione = otwartyWyborCzasu === 'ulubione';
    const doKiedy = konce.length ? 'do ' + godzinaZ(Math.max(...konce)) : '';
    ustawHtml(document.getElementById('powiadomienia-ulubione'),
        `<button type="button" class="btn-powiadom ${doKiedy ? 'wlaczony' : ''}" aria-expanded="${otwarteUlubione}" aria-label="Powiadomienia o ulubionych salach${doKiedy ? ', włączone ' + doKiedy : ''}" onclick="przelaczWyborCzasu('ulubione')">${ikona('dzwonek')}${doKiedy ? doKiedy.charAt(0).toUpperCase() + doKiedy.slice(1) : 'Powiadom'}</button>`);
    ustawHtml(document.getElementById('powiadomienia-ulubione-czasy'), !otwarteUlubione ? '' : (doKiedy
        ? wlaczonyPanel(`Damy znać ${doKiedy}${konce.length < ulubioneSale.length ? ` (sale: ${konce.length} z ${ulubioneSale.length})` : ''}`, 'wylaczPowiadomieniaUlubionych')
        : wyborCzasu('wlaczPowiadomieniaUlubionych', 'Damy znać o wolnej sali przez najbliższe:')));

    if (!wybranaSalaModal) return;
    const koniec = koniecPowiadomien(wybranaSalaModal), otwartaSala = otwartyWyborCzasu === 'sala';
    ustawHtml(document.getElementById('powiadomienia-sala'),
        `<button type="button" class="akcja ${koniec ? 'wlaczony' : ''}" aria-expanded="${otwartaSala}" onclick="przelaczWyborCzasu('sala')">${ikona('dzwonek')}${koniec ? 'Do ' + godzinaZ(koniec) : 'Powiadom'}</button>`
        + (!otwartaSala ? '' : (koniec ? wlaczonyPanel('Damy znać do ' + godzinaZ(koniec), 'wylaczPowiadomieniaSali') : wyborCzasu('wlaczPowiadomieniaSali', 'Damy znać, gdy się zwolni, przez najbliższe:'))));
}

function nasluchujPowiadomien() {
    db.ref('.info/serverTimeOffset').on('value', snap => { przesuniecieZegara = snap.val() || 0; });
    db.ref('powiadomienia/' + zalogowanyUid).on('value', snap => { mojePowiadomienia = snap.val() || {}; renderujPowiadomienia(); });
    setInterval(renderujPowiadomienia, 30000);
}

function uruchomWidokTablicy() {
    window.scrollTo(0, 0);
    try {
        zastosujOgraniczeniaKonta();
        nasluchujWidocznosci();
        odswiezDaneProfiluUI();
        generujTabliceKlasyczna();
        renderujTabliceFizyczna();
        renderujUlubione();
        nasluchujZmianSal();
        nasluchujPowiadomien();
        nasluchujAnkietIPropozycji();
        renderujZgodyUcznia();
        sprawdzPodsumowanie();
        wczytajGablote();
        nasluchujWyborow();
        sprawdzDewelopera();

        // Pełną listę kont może pobrać tylko samorząd; pozostali widzą wyłącznie własny profil.
        const czySamorzad = zalogowanyUczen.rola === 'samorzad' && !czyKontoToPracownik(zalogowanyUczen);
        db.ref('uczniowie/' + zalogowanyUid).on('value', snap => {
            const dane = snap.val();
            if (!dane) { wylogujUcznia(); return; }
            if ((dane.rola === 'samorzad') !== (zalogowanyUczen.rola === 'samorzad')) { location.reload(); return; }
            zalogowanyUczen = dane;
            zastosujOgraniczeniaKonta();
            if (czyKontoToPracownik(dane) && aktywnaZakladkaId !== 'start') przelaczZakladkeUcznia('salki');
            try { odswiezDaneProfiluUI(); } catch (e) {}
            try { renderujPropozycjeUcznia(); } catch (e) {}
        });
        if (czySamorzad) {
            db.ref('uczniowie').on('value', snap => {
                pelnaBazaUczniow = snap.val() || {};
                renderujAnkietyZarzadzanie();
                renderujPropozycjeZarzadzanie();
                renderujPanelBanowSamorzad();
            });
            db.ref('propozycje_autorzy').on('value', snap => {
                autorzyPropozycji = snap.val() || {};
                renderujPropozycjeZarzadzanie();
            });
        }
    } catch (globalError) {}

    aktywnaZakladkaId = null;
    pokazEkran('ekran-glowny', 'flex');
    przelaczZakladkeUcznia('salki');
}

// Stare zgody kasuje dopiero panel dyrekcji, więc do tego czasu ich nie pokazujemy.
function zgodaMinela(z) {
    const dzis = terazDataString().slice(0, 10);
    if (z.typ === 'miesiac') return !!z.miesiac && z.miesiac < dzis.slice(0, 7);
    const ostatni = [z.data_sobota, z.data_niedziela].filter(Boolean).sort().pop();
    return !!ostatni && ostatni < dzis;
}

function renderujZgodyUcznia() {
    const kon = document.getElementById('start-lista-zgod');
    if (!kon) return;
    if (czyKontoToPracownik(zalogowanyUczen) && zalogowanyUczen.rola !== 'gosc') {
        kon.innerHTML = '<p>Jako pracownik szkoły masz stały dostęp do wszystkich sal.</p>';
        return;
    }
    const zgody = Object.values(wszystkieZgody).filter(z => z && z.uid === zalogowanyUid && !zgodaMinela(z));
    if (zgody.length === 0) { kon.innerHTML = '<p class="cichy">Nie masz teraz żadnych zgód.</p>'; return; }
    kon.innerHTML = zgody.map(z => {
        const ter = z.typ === 'miesiac'
            ? `Cały miesiąc ${ucieczkaHtml(z.miesiac)} (${z.dni_miesiaca === 'sobota' ? 'Soboty' : (z.dni_miesiaca === 'niedziela' ? 'Niedziele' : 'Soboty i Niedziele')})`
            : ucieczkaHtml([z.data_sobota ? 'Sobota ' + z.data_sobota : null, z.data_niedziela ? 'Niedziela ' + z.data_niedziela : null].filter(Boolean).join(' oraz '));
        return `<div class="wpis"><b>${ter}</b><span class="cichy">${[z.sob_od && `Sobota ${ucieczkaHtml(z.sob_od)}–${ucieczkaHtml(z.sob_do)}`, z.ndz_od && `Niedziela ${ucieczkaHtml(z.ndz_od)}–${ucieczkaHtml(z.ndz_do)}`].filter(Boolean).join(", ")}</span></div>`;
    }).join('');
}

const GRUPY_SAL = { IIst: saleIIst, Ist: saleIst, jazz: saleJazz, inne: saleInne, klucze: saleKlucze };

function renderujWidokStart() {
    const ileWolnych = lista => lista.filter(nr => (aktualneStatusy[nr] || 'WOLNA') === 'WOLNA').length;
    const n = ileWolnych(saleDoLicznikaWolnych), slowo = odmienWolne(n);
    const opis = `${slowo} ${{ wolna: 'sala', wolne: 'sale', wolnych: 'sal' }[slowo]}`;
    saleDoLicznikaWolnych.forEach((nr, i) => strunySal.ustaw(i, (aktualneStatusy[nr] || 'WOLNA') === 'WOLNA'));
    if (licznikPokazany === null) {
        // Pierwsze wejście: struny zapalają się kolejno, a liczba rośnie razem z nimi.
        const czekaj = Math.max(0, scenaOdslonieta - performance.now());
        strunySal.przebiegnij(6, czekaj);
        const start = performance.now() + czekaj, trwa = bezRuchu.matches ? 1 : saleDoLicznikaWolnych.length * 11;
        const krok = t => {
            const p = Math.min(1, Math.max(0, (t - start) / trwa));
            if (!podgladStruny) pokazNaScenie(Math.round(licznikPokazany * p), opis);
            if (p < 1) requestAnimationFrame(krok);
        };
        requestAnimationFrame(krok);
    } else if (!podgladStruny) pokazNaScenie(n, opis);
    licznikPokazany = n;
    Object.entries(GRUPY_SAL).forEach(([id, lista]) => {
        const ile = ileWolnych(lista);
        document.getElementById('licznik-' + id).innerText = `${ile} ${odmienWolne(ile)}`;
    });
}

// Klucze wpisów trafiają do przycisków, więc przepuszczamy tylko zwykłe. Czas ma być napisem, żeby dało się po nim sortować.
function oczyscWpisy(dane) {
    const wynik = {};
    Object.entries(dane || {}).forEach(([id, w]) => {
        if (!w || typeof w !== 'object' || !/^[\w-]+$/.test(id)) return;
        wynik[id] = { ...w, czas: String(w.czas || '') };
        if (w.komentarze) wynik[id].komentarze = oczyscWpisy(w.komentarze);
    });
    return wynik;
}

// Rysuje listę od nowa, ale nie kasuje tego, co ktoś właśnie w niej pisze.
function rysujZPisanym(kon, html) {
    const pisane = [...kon.querySelectorAll('input[id], textarea[id]')].filter(p => p.value !== p.defaultValue).map(p => [p.id, p.value]);
    const f = document.activeElement, fokus = kon.contains(f) && f.id ? [f.id, f.selectionStart, f.selectionEnd] : null;
    kon.innerHTML = html;
    pisane.forEach(([id, v]) => { const p = document.getElementById(id); if (p) p.value = v; });
    const cel = fokus && document.getElementById(fokus[0]);
    if (cel) { cel.focus({ preventScroll: true }); if (typeof fokus[1] === 'number') cel.setSelectionRange(fokus[1], fokus[2]); }
}

function nasluchujAnkietIPropozycji() {
    db.ref('samorzad_ankiety').on('value', snap => {
        wszystkieAnkiety = oczyscWpisy(snap.val());
        renderujAnkietyUcznia();
        if (zalogowanyUczen && zalogowanyUczen.rola === 'samorzad' && typeof renderujAnkietyZarzadzanie === 'function') renderujAnkietyZarzadzanie();
    });
    db.ref('samorzad_propozycje').on('value', snap => {
        wszystkiePropozycje = oczyscWpisy(snap.val());
        renderujPropozycjeUcznia();
        if (zalogowanyUczen && zalogowanyUczen.rola === 'samorzad' && typeof renderujPropozycjeZarzadzanie === 'function') renderujPropozycjeZarzadzanie();
    });
    db.ref('zgody_weekendowe').orderByChild('uid').equalTo(zalogowanyUid).on('value', snap => {
        wszystkieZgody = snap.val() || {};
        renderujZgodyUcznia();
    });
}

const GODZINY_SZKOLY = [['Niedziela', '8:00–19:00', 'tylko za zgodą'], ['Poniedziałek', '7:00–21:00', 'klucze do 20:00'], ['Wtorek', '7:00–21:00', 'klucze do 20:00'], ['Środa', '7:00–21:00', 'klucze do 20:00'],
    ['Czwartek', '7:00–21:00', 'klucze do 20:00'], ['Piątek', '7:00–21:00', 'klucze do 20:00'], ['Sobota', '8:00–17:00', 'za zgodą do 19:00']];

function renderujPlytkiKonta() {
    const wolne = ulubioneSale.filter(nr => klasaStatusu(aktualneStatusy[nr]) === 'wolna');
    document.getElementById('konto-ulubione').innerText = ulubioneSale.length ? `${wolne.length} z ${ulubioneSale.length}` : 'Brak';
    document.getElementById('konto-ulubione-opis').innerText = !ulubioneSale.length ? 'dodasz je gwiazdką' : (wolne.length ? 'teraz ' + odmienWolne(wolne.length) : 'żadna nie jest wolna');
    const [dzien, godziny, opis] = GODZINY_SZKOLY[new Date().getDay()];
    document.getElementById('konto-dzien').innerText = dzien;
    document.getElementById('konto-godziny').innerText = godziny;
    document.getElementById('konto-godziny-opis').innerText = opis;
}

// Anonimowych nie pokazujemy, bo aplikacja celowo nie wie, czyje są.
function renderujMojePropozycje() {
    const moje = czyKontoToPracownik(zalogowanyUczen) ? [] : Object.values(wszystkiePropozycje).filter(p => p.autor_uid === zalogowanyUid).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    document.getElementById('sekcja-moje-propozycje').classList.toggle('ukryta', !moje.length);
    document.getElementById('moje-propozycje').innerHTML = moje.slice(0, 5).map(p => `<button type="button" class="wiersz wiersz-stan" onclick="przelaczZakladkeUcznia('propozycje')"><span>${ucieczkaHtml(p.tytul || '')}</span><small>${ucieczkaHtml(p.status || 'Nowa')}</small></button>`).join('');
}

function renderujLiczbyProfilu() {
    const mojeGlosy = zbior => Object.values(zbior).filter(x => x.glosy && x.glosy[zalogowanyUid] !== undefined).length;
    document.getElementById('liczba-ulubionych').innerText = ulubioneSale.length;
    document.getElementById('liczba-ankiet').innerText = mojeGlosy(wszystkieAnkiety);
    document.getElementById('liczba-reakcji').innerText = mojeGlosy(wszystkiePropozycje);
    const pracownik = czyKontoToPracownik(zalogowanyUczen);
    document.querySelectorAll('.liczby .tylko-uczen').forEach(b => b.classList.toggle('ukryta', pracownik));
}

function renderujAnkietyUcznia() {
    renderujLiczbyProfilu();
    const kon = document.getElementById('lista-ankiet-uczen');
    const b = document.getElementById('badge-ankiety-count');
    if (!kon) return;

    const lista = Object.entries(wszystkieAnkiety).map(e => Object.assign({ id: e[0] }, e[1])).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    const aktNie = lista.filter(a => a.aktywna !== false && (!a.glosy || a.glosy[zalogowanyUid] === undefined)).length;

    if (aktNie > 0 && b) { b.innerText = aktNie; b.classList.remove('hidden'); } else if (b) b.classList.add('hidden');
    if (lista.length === 0) { kon.innerHTML = '<p class="pusto">Nie ma teraz żadnych głosowań.</p>'; return; }

    kon.innerHTML = lista.map(ank => {
        const opc = Array.isArray(ank.opcje) ? ank.opcje : [], glosy = ank.glosy || {}, mG = glosy[zalogowanyUid], czyAkt = ank.aktywna !== false;
        const licz = opc.map(() => 0); let sum = 0;
        Object.values(glosy).forEach(idx => { if (licz[idx] !== undefined) { licz[idx]++; sum++; } });

        const opHtml = opc.map((t, idx) => {
            const ile = licz[idx] || 0, p = sum > 0 ? Math.round((ile / sum) * 100) : 0, moj = mG === idx;
            if (mG !== undefined || !czyAkt) {
                return `<div class="wynik ${moj ? 'moj' : ''}"><div><span>${ucieczkaHtml(t)}${moj ? ikona('ptaszek') : ''}</span><span>${p}% (${ile})</span></div><div class="slupek"><i style="width:${p}%"></i></div></div>`;
            }
            return `<button onclick="oddajGlosWAnkiecie('${ank.id}', ${idx})" class="opcja">${ucieczkaHtml(t)}</button>`;
        }).join('');

        return `<article class="wpis"><h3>${ucieczkaHtml(ank.tytul)}</h3>${ank.opis ? `<p>${ucieczkaHtml(ank.opis)}</p>` : ''}<div class="opcje">${opHtml}</div><div class="meta"><span>Głosy: ${sum}</span><span>${czyAkt ? '' : 'Zakończone, '}${ileTemu(ank.czas)}</span></div></article>`;
    }).join('');
}

window.oddajGlosWAnkiecie = (id, idx) => {
    if (!zalogowanyUid) return;
    const a = wszystkieAnkiety[id];
    if (!a || a.aktywna === false || (a.glosy && a.glosy[zalogowanyUid] !== undefined)) return;
    db.ref(`samorzad_ankiety/${id}/glosy/${zalogowanyUid}`).transaction(curr => curr === null ? idx : undefined);
};

window.otworzModalNowejPropozycji = () => {
    if (zalogowanyUczen && zalogowanyUczen.ban_propozycje === true) {
        pokazAlert("Brak dostępu", "Twoje konto ma zablokowaną możliwość dodawania propozycji.");
        return;
    }
    pokazEkran('modal-nowa-propozycja');
};

window.zamknijModalNowejPropozycji = () => { ukryjEkran('modal-nowa-propozycja'); };

// Szybkie dwa kliknięcia nie mogą wysłać tego samego dwa razy.
const wysylane = new Set();
function wyslijRaz(co, wyslij) {
    if (wysylane.has(co)) return;
    wysylane.add(co);
    wyslij().finally(() => wysylane.delete(co));
}

window.dodajPropozycje = () => {
    if (zalogowanyUczen && zalogowanyUczen.ban_propozycje === true) {
        pokazAlert("Brak dostępu", "Twoje konto ma zablokowaną możliwość dodawania propozycji.");
        return;
    }
    const t = document.getElementById('prop-tytul').value.trim(), o = document.getElementById('prop-opis').value.trim(), a = document.getElementById('prop-anonim').checked;
    if (t.length < 4 || o.length < 6) { pokazAlert("Uwaga", "Wprowadź sensowny tytuł i treść."); return; }
    const autor = `${zalogowanyUczen.imie_nazwisko} (${zalogowanyUczen.klasa || '-'})`;
    const id = db.ref('samorzad_propozycje').push().key;
    const propozycja = { tytul: t, opis: o, anonim: a, czas: terazDataString(), status: 'Nowa', odpowiedz_admina: '' };
    if (!a) { propozycja.autor_prawdziwy = autor; propozycja.autor_uid = zalogowanyUid; }
    // Autor trafia do osobnej gałęzi, którą odczyta tylko samorząd.
    wyslijRaz('propozycja', () => db.ref().update({
        [`samorzad_propozycje/${id}`]: propozycja,
        [`propozycje_autorzy/${id}`]: { uid: zalogowanyUid, nazwa: autor }
    }).then(() => {
        document.getElementById('prop-tytul').value = '';
        document.getElementById('prop-opis').value = '';
        document.getElementById('prop-anonim').checked = false;
        zamknijModalNowejPropozycji();
    }).catch(() => pokazAlert("Błąd", "Nie udało się opublikować propozycji.")));
};

window.glosujNaPropozycje = (id, typ) => {
    if (!zalogowanyUid) return;
    const p = wszystkiePropozycje[id];
    if (!p || (p.glosy && p.glosy[zalogowanyUid] !== undefined)) return;
    db.ref(`samorzad_propozycje/${id}/glosy/${zalogowanyUid}`).transaction(c => c === null ? typ : undefined);
};

window.toggleKomentarze = function(id) {
    if (otwarteKomentarze.has(id)) otwarteKomentarze.delete(id);
    else otwarteKomentarze.add(id);
    renderujPropozycjeUcznia();
};

window.wyslijKomentarz = function(id) {
    if (zalogowanyUczen && zalogowanyUczen.ban_komentarze === true) {
        pokazAlert("Brak dostępu", "Twoje konto ma zablokowaną możliwość pisania komentarzy.");
        return;
    }
    const el = document.getElementById('komentarz-input-' + id);
    const txt = el.value.trim();
    if (!txt) return;
    const kom = {
        autor: zalogowanyUczen.imie_nazwisko + ' (' + (zalogowanyUczen.klasa || '-') + ')',
        uid: zalogowanyUid,
        tresc: txt,
        czas: terazDataString()
    };
    el.value = '';
    db.ref(`samorzad_propozycje/${id}/komentarze`).push(kom).catch(() => {
        const pole = document.getElementById('komentarz-input-' + id);
        if (pole && !pole.value) pole.value = txt;
        pokazAlert("Błąd", "Nie udało się dodać komentarza.");
    });
};

function renderujPropozycjeUcznia() {
    renderujLiczbyProfilu();
    renderujMojePropozycje();
    const kon = document.getElementById('lista-propozycji-uczen');
    if (!kon) return;
    const lista = Object.entries(wszystkiePropozycje).map(e => Object.assign({ id: e[0] }, e[1])).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    if (lista.length === 0) { kon.innerHTML = '<p class="pusto">Nikt jeszcze niczego nie zaproponował.</p>'; return; }

    rysujZPisanym(kon, lista.map(p => {
        const g = p.glosy || {}; let za = 0, pr = 0;
        Object.values(g).forEach(v => { if (v === 'za') za++; else if (v === 'przeciw') pr++; });
        const mG = g[zalogowanyUid], jG = mG !== undefined, st = p.status || 'Nowa';
        const klasaStanu = st === 'Zaakceptowana' || st === 'W realizacji' ? 'stan-dobry' : (st === 'Odrzucona' ? 'stan-zly' : '');
        const komentyEntries = p.komentarze ? Object.entries(p.komentarze) : [];
        const isKomentyOpen = otwarteKomentarze.has(p.id);
        const isSamorzad = zalogowanyUczen && zalogowanyUczen.rola === 'samorzad';
        const isBanKom = zalogowanyUczen && zalogowanyUczen.ban_komentarze === true;

        const reakcja = (typ, nazwa, strzalka, ile) => `<button ${jG ? 'disabled' : `onclick="glosujNaPropozycje('${p.id}', '${typ}')"`} class="${mG === typ ? 'moj' : ''}" aria-label="${nazwa}: ${ile}${mG === typ ? ', Twój głos' : ''}">${ikona(strzalka)}${ile}</button>`;

        return `
        <article class="wpis">
            <div class="autor"><i aria-hidden="true">${p.anonim ? '?' : ucieczkaHtml((p.autor_prawdziwy || '?').charAt(0))}</i><div><b>${p.anonim ? 'Anonimowo' : ucieczkaHtml(p.autor_prawdziwy || 'Nieznany autor')}</b><small>${ileTemu(p.czas)}</small></div><span class="${klasaStanu}">${ucieczkaHtml(st)}</span></div>
            <h3>${ucieczkaHtml(p.tytul)}</h3>
            <p>${ucieczkaHtml(p.opis)}</p>
            ${p.odpowiedz_admina ? `<div class="odpowiedz"><b>Odpowiedź samorządu</b><p>${ucieczkaHtml(p.odpowiedz_admina)}</p></div>` : ''}
            <div class="reakcje">
                ${reakcja('za', 'Za', 'gora', za)}
                ${reakcja('przeciw', 'Przeciw', 'dol', pr)}
                <button onclick="toggleKomentarze('${p.id}')" aria-expanded="${isKomentyOpen}" aria-label="Komentarze: ${komentyEntries.length}">${ikona('dymek')}${komentyEntries.length}</button>
            </div>
            ${isKomentyOpen ? `
            <div class="komentarze">
                ${komentyEntries.map(([kId, k]) => `
                    <div class="komentarz">
                        <div class="meta"><b>${ucieczkaHtml(k.autor)}</b><span>${ileTemu(k.czas)}</span></div>
                        <p>${ucieczkaHtml(k.tresc)}</p>
                        ${isSamorzad ? `<div class="akcje"><button onclick="usunKomentarzSamorzad('${p.id}', '${kId}')" class="link grozny">Usuń</button>${k.uid ? `<button onclick="ustawBanUcznia('${ucieczkaHtml(k.uid)}', 'ban_komentarze', true)" class="link grozny">Zablokuj autora</button>` : ''}</div>` : ''}
                    </div>`).join('') || '<p class="cichy">Nie ma jeszcze komentarzy.</p>'}
                ${isBanKom
                    ? '<p class="grozny">Masz zablokowane komentowanie.</p>'
                    : `<div class="komentarz-nowy"><input type="text" maxlength="1000" id="komentarz-input-${p.id}" onkeydown="if(event.key === 'Enter') wyslijKomentarz('${p.id}')" placeholder="Napisz komentarz" aria-label="Komentarz" class="pole"><button onclick="wyslijKomentarz('${p.id}')" class="btn btn-glowny">Wyślij</button></div>`}
            </div>` : ''}
        </article>`;
    }).join(''));
}

function generujTabliceKlasyczna() {
    wypelnijGrupe('grid-IIst', saleIIst, 'IIst'); wypelnijGrupe('grid-Ist', saleIst, 'Ist');
    wypelnijGrupe('grid-jazz', saleJazz, 'jazz'); wypelnijGrupe('grid-inne', saleInne, 'inne');
    wypelnijGrupe('grid-klucze', saleKlucze, 'klucze');
}

function wypelnijGrupe(id, lista, kat) {
    const kon = document.getElementById(id); if (!kon) return;
    kon.innerHTML = lista.map(nr => `<button type="button" id="sala-${nr}" onclick="otworzModalSali('${nr}')" data-kategoria="${kat}" data-fortepian="${saleFortepian.includes(nr)}" class="${klasyKafelka(nr)}">${wnetrzeKafelka(nr)}</button>`).join('');
}

function klasaStatusu(status) {
    return status === 'ZAJĘTA' ? 'zajeta' : (status === 'ZABLOKOWANA' ? 'blokada' : 'wolna');
}

function klasyKafelka(nr) {
    return `sala ${klasaStatusu(aktualneStatusy[nr])}${/^\d/.test(nr) ? ' wieszak' : ' wieszak szyld'}`;
}

function skrocNazweSali(nr) {
    const skroty = {
        'Koncertowa': 'KON',
        'Kameralna': 'KAM',
        'Lustrzana': 'LUS',
        'Kryształowa': 'KRY',
        'Blokada fortepianu': 'BL.F',
        'Szatnie': 'SZA',
        'Organy': 'ORG',
        'Studio oświetlenie': 'ST.O',
        'Studio kameralna': 'ST.K',
        'Dach': 'DACH'
    };
    return skroty[nr] || nr;
}

function wnetrzeKafelka(nr, skrot) {
    const kto = String((pelneDaneSal[nr] && pelneDaneSal[nr].kto) || '').toLowerCase();
    const pracownik = kto.includes('nauczyciel') || kto.includes('pracownik');
    const opis = { wolna: 'wolna', zajeta: 'zajęta', blokada: 'blokada' }[klasaStatusu(aktualneStatusy[nr])] + (pracownik ? ', pracownik szkoły' : '');
    const nazwa = `<span>${skrot ? skrocNazweSali(nr) : ucieczkaHtml(nr)}</span>`, gwiazdka = ulubioneSale.includes(nr) ? ikona('gwiazdka') : '', kropka = pracownik ? '<i class="kropka"></i>' : '';
    // Wolna sala to klucz na kółku, zajęta to samo kółko.
    if (!skrot) return `<i class="haczyk"></i><span class="wisior">${klasaStatusu(aktualneStatusy[nr]) === 'zajeta' ? '' : '<svg viewBox="0 0 48 78" aria-hidden="true"><use href="#kluczyk"/></svg>'}</span><span class="opis-klucza">${nazwa}</span><span class="znaczki">${gwiazdka}${kropka}</span><span class="sr">, ${opis}</span>`;
    return `<span class="znaczki">${gwiazdka}${kropka}</span>${nazwa}<span class="sr">, ${skrot ? ucieczkaHtml(nr) + ', ' : ''}${opis}</span>`;
}

window.zmienWizualizacje = function(typ) {
    obecnaWizualizacja = typ;
    const fizyczna = typ === 'fizyczna';
    document.getElementById('btn-wizualizacja').innerHTML = ikona(fizyczna ? 'lista' : 'siatka') + `<span>${fizyczna ? 'Lista' : 'Tablica'}</span>`;
    document.getElementById('filtry-sal-kontener').classList.toggle('ukryta', fizyczna);
    ukryjEkran(fizyczna ? 'kontener-klasyczny' : 'kontener-fizyczny');
    if (fizyczna) renderujTabliceFizyczna();
    pokazEkran(fizyczna ? 'kontener-fizyczny' : 'kontener-klasyczny', fizyczna ? 'block' : 'flex');
};

function renderujTabliceFizyczna() {
    const grid = document.getElementById('grid-fizyczny');
    if (!grid) return;
    grid.innerHTML = UKLAD_TABLICY.filter(rzad => rzad.some(Boolean)).flat().map(nr => nr
        ? `<button type="button" id="tab-sala-${nr}" onclick="otworzModalSali('${nr}')" class="sala ${klasaStatusu(aktualneStatusy[nr])}">${wnetrzeKafelka(nr, true)}</button>`
        : '<div></div>').join('');
}

function renderujUlubione() {
    renderujLiczbyProfilu();
    renderujPlytkiKonta();
    const sek = document.getElementById('sekcja-ulubione'), grid = document.getElementById('grid-ulubione');
    if (!sek || !grid) return;
    if (ulubioneSale.length === 0) { otwartyWyborCzasu = null; ukryjEkran('sekcja-ulubione'); return; }
    pokazEkran('sekcja-ulubione', 'block');
    renderujPowiadomienia();
    // Wolne na początku.
    const zajete = nr => klasaStatusu(aktualneStatusy[nr]) === 'wolna' ? 0 : 1;
    ustawHtml(grid, [...ulubioneSale].sort((a, b) => zajete(a) - zajete(b)).map(nr => {
        const st = klasaStatusu(aktualneStatusy[nr]), opis = { wolna: 'wolna', zajeta: 'zajęta', blokada: 'blokada' }[st];
        return `<button type="button" id="ulub-sala-${nr}" onclick="otworzModalSali('${nr}')" class="ulub ${st} ${nr.length > 4 ? 'dluga' : ''}"><b>${ucieczkaHtml(nr)}</b><span>${opis.charAt(0).toUpperCase() + opis.slice(1)}</span></button>`;
    }).join(''));
}

window.ustawFiltr = function(filtr) {
    const zmiana = filtr !== aktywnyFiltr;
    aktywnyFiltr = filtr;
    document.querySelectorAll('.filtr-btn').forEach(btn => {
        btn.classList.toggle('active', btn.id === 'btn-' + filtr);
        btn.setAttribute('aria-pressed', btn.id === 'btn-' + filtr);
    });
    wszystkieSale.forEach(nr => {
        const k = document.getElementById('sala-' + nr); if (!k) return;
        const st = aktualneStatusy[nr] || 'WOLNA', maF = k.dataset.fortepian === "true";
        if (filtr === 'wszystkie' || (filtr === 'wolne' && st === 'WOLNA') || (filtr === 'fortepian' && maF)) k.classList.remove('ukryta');
        else k.classList.add('ukryta');
    });
    if (zmiana) zakolyszKluczami();
    let cosWidac = false;
    Object.keys(GRUPY_SAL).forEach(id => {
        const widac = !!document.querySelector(`#grid-${id} > :not(.ukryta)`);
        document.getElementById('grupa-' + id).classList.toggle('ukryta', !widac);
        cosWidac = cosWidac || widac;
    });
    document.getElementById('brak-sal').classList.toggle('ukryta', cosWidac);
};

// Klucze na liście kołyszą się po kolei, jakby ktoś przejechał po nich ręką.
const HUSTAWKA = [[-26, 0], [19, .22], [-12, .44], [7, .64], [-3, .82], [0, 1]];
function zakolysz(k, po = 0, wpada = false) {
    const b = k.querySelector('.wisior');
    if (!b || bezRuchu.matches) return;
    b.animate(HUSTAWKA.map(([kat, offset], i) => ({ offset, transform: `translateY(${wpada && !i ? -18 : 0}px) rotate(${kat * (wpada ? 1.3 : 1)}deg)`, opacity: wpada && !i ? 0 : 1 })), { duration: 1150, delay: po, easing: 'ease-in-out', fill: 'backwards' });
}
function zakolyszKluczami(po = 0, wpada = false) {
    document.querySelectorAll('.gablota').forEach(g => [...g.children].filter(x => !x.classList.contains('ukryta')).forEach((x, i) => { if (!x.classList.contains('zajeta')) zakolysz(x, po + (i % 7) * 34 + Math.floor(i / 7) * 60, wpada); }));
}
// Ktoś właśnie wziął klucz: unosi się z haczyka i znika.
function zdejmijKlucz(k, klucz) {
    if (!klucz || bezRuchu.matches) return;
    const duch = klucz.cloneNode(true);
    duch.classList.add('duch'); duch.setAttribute('aria-hidden', 'true'); k.appendChild(duch);
    duch.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-9px) rotate(8deg)', opacity: 1, offset: .35 }, { transform: 'translate(8px, 34px) rotate(30deg)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.4, 0, .6, 1)' }).onfinish = () => duch.remove();
}
// Klucze reagują na ruch telefonu, a nie na to, jak jest trzymany: gdy telefon się zatrzyma, wracają do pionu.
// Trzy wahadła o różnej długości, żeby sąsiednie klucze nie ruszały się identycznie.
function uruchomRuchKluczy() {
    if (!window.DeviceMotionEvent) return;
    const pole = document.getElementById('kontener-klasyczny');
    // O zgodę na czujnik nie pytamy: gdzie telefon daje go sam, tam klucze się ruszają.
    const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const wahadla = [11, 15, 20].map(sila => ({ sila, kat: 0, pred: 0 }));
    let ax = 0, spoczynek = 0, klatka = 0, przed = 0, dziala = false;
    const widac = () => !document.hidden && document.body.dataset.widok === 'salki' && obecnaWizualizacja !== 'fizyczna' && !bezRuchu.matches;
    const krok = t => {
        const dt = Math.min(.032, (t - przed) / 1000 || .016); przed = t;
        // Położenie, w którym telefon się zatrzymał, po chwili staje się nowym zerem.
        spoczynek += (ax - spoczynek) * Math.min(1, dt / .55);
        const ruch = ax - spoczynek;
        let spokoj = Math.abs(ruch) < .35;
        wahadla.forEach(w => {
            const sila = w.sila * (ruch * Math.cos(w.kat) - 9.8 * Math.sin(w.kat)) - 14 * w.kat;
            w.pred = Math.max(-16, Math.min(16, w.pred + (sila - 4.2 * w.pred) * dt)); w.kat += w.pred * dt;
            if (Math.abs(w.kat) > .012 || Math.abs(w.pred) > .12) spokoj = false;
        });
        const dalej = !spokoj && widac();
        wahadla.forEach((w, i) => {
            if (!dalej) w.kat = w.pred = 0;
            // Klucz odchyla się najwyżej o 40 stopni, więc nie wychodzi poza kafelek.
            pole.style.setProperty('--wiatr' + i, (40 * Math.tanh(w.kat / .7)).toFixed(1) + 'deg');
        });
        if (!dalej) spoczynek = ax;
        klatka = dalej ? requestAnimationFrame(krok) : 0;
    };
    const czujnik = e => {
        const a = e.accelerationIncludingGravity;
        if (!a || a.x === null) return;
        const pierwszy = !dziala; dziala = true;
        // iPhone podaje wartości z odwrotnym znakiem, a w poziomie osie są obrócone.
        const z = iPhone ? -1 : 1, o = ((screen.orientation && screen.orientation.angle) || 0) * Math.PI / 180, x = a.x * z, y = a.y * z;
        ax += (x * Math.cos(o) - y * Math.sin(o) - ax) * (pierwszy ? 1 : .6);
        if (pierwszy) spoczynek = ax;
        if (klatka) return;
        if (Math.abs(ax - spoczynek) > .6 && widac()) { przed = performance.now(); klatka = requestAnimationFrame(krok); } else spoczynek += (ax - spoczynek) * .05;
    };
    window.addEventListener('devicemotion', czujnik);
}
window.addEventListener('DOMContentLoaded', uruchomRuchKluczy);

let bazaSal = {};
function nasluchujZmianSal() {
    db.ref('sale_aktualne').on('value', snap => { bazaSal = snap.val() || {}; odswiezSale(); });
}

function odswiezSale() {
    const pierwszyRaz = licznikPokazany === null, dane = probneSale || bazaSal;
    pelneDaneSal = dane;
    wszystkieSale.forEach(nr => {
        const dS = dane[nr], st = (typeof dS === 'string') ? dS : (dS && dS.status ? dS.status : 'WOLNA');
        const bylo = klasaStatusu(aktualneStatusy[nr]);
        aktualneStatusy[nr] = st;
        const k = document.getElementById('sala-' + nr);
        if (k) {
            const czyU = k.classList.contains('ukryta');
            const teraz = klasaStatusu(st), klucz = k.querySelector('.wisior');
            k.className = klasyKafelka(nr); k.innerHTML = wnetrzeKafelka(nr);
            if (czyU) k.classList.add('ukryta');
            if (!pierwszyRaz && bylo !== teraz && klucz) { if (teraz === 'zajeta') zdejmijKlucz(k, klucz); else if (bylo === 'zajeta') zakolysz(k, 0, true); }
        }
    });
    if (obecnaWizualizacja === 'fizyczna') renderujTabliceFizyczna();
    renderujUlubione();
    ustawFiltr(aktywnyFiltr);
    renderujWidokStart();
    odswiezStatusWOknie();
    if (pierwszyRaz) zakolyszKluczami(Math.max(0, scenaOdslonieta - performance.now()) + 300, true);
}

window.otworzModalSali = function(nr) {
    wybranaSalaModal = nr;
    const tytul = document.getElementById('akcja-sala-tytul');
    tytul.innerHTML = (bezPrefiksuSala.includes(nr) ? '' : '<span class="sr">Sala </span>') + ucieczkaHtml(nr);
    tytul.classList.toggle('dluga', nr.length > 4);
    document.getElementById('opis-usterki-input').value = '';
    przelaczUsterke(false);
    otwartyWyborCzasu = null;
    odswiezStatusWOknie();
    odswiezPrzyciskUlubionej();
    renderujPowiadomienia();
    pokazEkran('modal-sala-uczen');
};

function odswiezStatusWOknie() {
    if (!wybranaSalaModal) return;
    const klasa = klasaStatusu(aktualneStatusy[wybranaSalaModal]), dane = pelneDaneSal[wybranaSalaModal];
    const opis = klasa === 'wolna' ? 'Wolna' : (klasa === 'zajeta' ? 'Zajęta' : ucieczkaHtml((dane && dane.kto) || 'Blokada'));
    const status = document.getElementById('akcja-sala-status');
    status.innerHTML = opis;
    status.classList.toggle('jest-wolna', klasa === 'wolna');
}

function odswiezPrzyciskUlubionej() {
    const b = document.getElementById('btn-toggle-ulubiona'), ulubiona = ulubioneSale.includes(wybranaSalaModal);
    b.classList.toggle('wlaczony', ulubiona);
    b.setAttribute('aria-pressed', ulubiona);
    b.innerHTML = ikona('gwiazdka') + 'Ulubiona';
}

window.przelaczUsterke = function(otworz) {
    const panel = document.getElementById('usterka-panel'), btn = document.getElementById('btn-usterka');
    const pokaz = typeof otworz === 'boolean' ? otworz : panel.classList.contains('ukryta');
    panel.classList.toggle('ukryta', !pokaz);
    btn.setAttribute('aria-expanded', pokaz);
    if (!pokaz) return;
    otwartyWyborCzasu = null;
    renderujPowiadomienia();
    document.getElementById('opis-usterki-input').focus();
};

window.przelaczUlubionaSale = function() {
    if (!wybranaSalaModal || !zalogowanyUid) return;
    const i = ulubioneSale.indexOf(wybranaSalaModal);
    if (i > -1) {
        ulubioneSale.splice(i, 1);
        if (koniecPowiadomien(wybranaSalaModal)) wylaczPowiadomienia([wybranaSalaModal]);
    } else ulubioneSale.push(wybranaSalaModal);
    db.ref('uczniowie/' + zalogowanyUid + '/ulubione').set(ulubioneSale.length > 0 ? ulubioneSale : null);

    odswiezPrzyciskUlubionej();
    generujTabliceKlasyczna(); if (obecnaWizualizacja === 'fizyczna') renderujTabliceFizyczna(); ustawFiltr(aktywnyFiltr); renderujUlubione();
};

window.wyslijZgloszenieUsterki = function() {
    const o = document.getElementById('opis-usterki-input').value.trim(); if (!o) return;
    wyslijRaz('usterka', () => db.ref('usterki_sal').push({ sala: wybranaSalaModal, opis: o, kto: `${zalogowanyUczen.imie_nazwisko} (${zalogowanyUczen.klasa || '-'})`, uid: zalogowanyUid, czas: terazDataString() }).then(() => {
        document.getElementById('opis-usterki-input').value = '';
        przelaczUsterke(false);
        pokazAlert("Zgłoszenie wysłane", "Usterkę widzi już portiernia i administracja.");
    }).catch(() => pokazAlert("Błąd", "Nie udało się wysłać zgłoszenia. Spróbuj ponownie.")));
};

window.zamknijModalSali = () => { ukryjEkran('modal-sala-uczen'); };

window.renderujAnkietyZarzadzanie = function() {
    const kon = document.getElementById('lista-ankiet-zarzadzanie');
    if (!kon) return;
    const lista = Object.entries(wszystkieAnkiety).map(e => Object.assign({ id: e[0] }, e[1])).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    if (lista.length === 0) { kon.innerHTML = '<p class="pusto">Nie ma jeszcze żadnych ankiet.</p>'; return; }

    kon.innerHTML = lista.map(a => {
        const czyAkt = a.aktywna !== false;
        const ileGlosow = a.glosy ? Object.keys(a.glosy).length : 0;
        return `
        <article class="wpis">
            <h3>${ucieczkaHtml(a.tytul)}</h3>
            <div class="meta"><span>${ucieczkaHtml(a.czas || '-')}, oddane głosy: ${ileGlosow}</span><span class="${czyAkt ? 'stan-dobry' : ''}">${czyAkt ? 'Aktywna' : 'Zakończona'}</span></div>
            <div class="akcje">
                <button onclick="otworzPodgladGlosowAnkiety('${a.id}')" class="btn">Kto głosował</button>
                <button onclick="zmienStatusAnkiety('${a.id}', ${czyAkt})" class="btn">${czyAkt ? 'Zakończ' : 'Wznów'}</button>
                <button onclick="usunAnkiete('${a.id}')" class="btn grozny">Usuń</button>
            </div>
        </article>`;
    }).join('');
};

window.renderujPropozycjeZarzadzanie = function() {
    const kon = document.getElementById('lista-propozycji-zarzadzanie');
    if (!kon) return;
    const lista = Object.entries(wszystkiePropozycje).map(e => Object.assign({ id: e[0] }, e[1])).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    if (lista.length === 0) { kon.innerHTML = '<p class="pusto">Nikt jeszcze niczego nie zaproponował.</p>'; return; }

    rysujZPisanym(kon, lista.map(p => {
        const st = p.status || 'Nowa';
        const ileGlosow = p.glosy ? Object.keys(p.glosy).length : 0;
        const komentyEntries = p.komentarze ? Object.entries(p.komentarze) : [];
        const wpisAutora = autorzyPropozycji[p.id] || {};
        const autorUid = wpisAutora.uid || p.autor_uid, autorNazwa = wpisAutora.nazwa || p.autor_prawdziwy || 'nieznany';
        const autorBanProp = autorUid && pelnaBazaUczniow[autorUid] && pelnaBazaUczniow[autorUid].ban_propozycje === true;

        return `
        <article class="wpis">
            <h3>${ucieczkaHtml(p.tytul)}</h3>
            <div class="meta"><span>${ucieczkaHtml(p.anonim ? `Anonimowo (autor: ${autorNazwa})` : autorNazwa)}, ${ucieczkaHtml(p.czas || '-')}</span></div>
            <p>${ucieczkaHtml(p.opis)}</p>
            ${komentyEntries.length > 0 ? `<div class="komentarze"><b>Komentarze</b>
                ${komentyEntries.map(([kId, k]) => `
                    <div class="komentarz">
                        <div class="meta"><b>${ucieczkaHtml(k.autor)}</b><span>${ucieczkaHtml(k.czas)}</span></div>
                        <p>${ucieczkaHtml(k.tresc)}</p>
                        <div class="akcje"><button onclick="usunKomentarzSamorzad('${p.id}', '${kId}')" class="link grozny">Usuń</button>${k.uid ? `<button onclick="ustawBanUcznia('${ucieczkaHtml(k.uid)}', 'ban_komentarze', true)" class="link grozny">Zablokuj autora</button>` : ''}</div>
                    </div>`).join('')}</div>` : ''}
            <div class="formularz">
                <div><label for="status-${p.id}">Status</label><select id="status-${p.id}" onchange="zmienStatusPropozycji('${p.id}', this.value)" class="pole">
                    ${['Nowa', 'Zaakceptowana', 'W realizacji', 'Odrzucona'].map(o => `<option value="${o}" ${st === o ? 'selected' : ''}>${o}</option>`).join('')}
                </select></div>
                <div><label for="odpowiedz-admina-${p.id}">Odpowiedź samorządu, widoczna dla wszystkich</label><textarea id="odpowiedz-admina-${p.id}" class="pole" rows="2">${ucieczkaHtml(p.odpowiedz_admina || '')}</textarea></div>
                <button onclick="zapiszOdpowiedzSamorzadu('${p.id}')" class="btn btn-glowny">Opublikuj odpowiedź</button>
            </div>
            <div class="akcje">
                <button onclick="otworzPodgladGlosowPropozycji('${p.id}')" class="btn">Kto głosował (${ileGlosow})</button>
                ${autorUid ? `<button onclick="ustawBanUcznia('${ucieczkaHtml(autorUid)}', 'ban_propozycje', ${!autorBanProp})" class="btn">${autorBanProp ? 'Odblokuj autora' : 'Zablokuj autora'}</button>` : ''}
                <button onclick="usunPropozycje('${p.id}')" class="btn grozny">Usuń</button>
            </div>
        </article>`;
    }).join(''));
};

function pobierzNazweUczniaPoUid(uid) {
    const u = pelnaBazaUczniow[uid];
    if (u && u.imie_nazwisko) return `${u.imie_nazwisko} (${u.klasa || '-'})`;
    return `Użytkownik (${String(uid).substring(0, 6)})`;
}

function listaGlosujacych(nazwa, osoby) {
    return `<div class="wpis"><div class="meta"><b>${ucieczkaHtml(nazwa)}</b><span>${osoby.length}</span></div><p class="osoby">${osoby.length ? osoby.map(ucieczkaHtml).join(', ') : 'Brak głosów.'}</p></div>`;
}

window.otworzPodgladGlosowAnkiety = function(id) {
    const a = wszystkieAnkiety[id];
    if (!a) return;
    document.getElementById('podglad-glosow-tytul').innerText = a.tytul || 'Głosy w ankiecie';
    const kontener = document.getElementById('podglad-glosow-lista');
    const opcje = Array.isArray(a.opcje) ? a.opcje : [];
    const glosy = a.glosy || {};

    const grupy = opcje.map(() => []);
    Object.entries(glosy).forEach(([uid, opcIdx]) => {
        if (grupy[opcIdx]) grupy[opcIdx].push(pobierzNazweUczniaPoUid(uid));
    });

    kontener.innerHTML = opcje.map((nazwaOpcji, idx) => listaGlosujacych(nazwaOpcji, grupy[idx])).join('');
    pokazEkran('modal-podglad-glosow');
};

window.otworzPodgladGlosowPropozycji = function(id) {
    const p = wszystkiePropozycje[id];
    if (!p) return;
    document.getElementById('podglad-glosow-tytul').innerText = p.tytul || 'Głosy w propozycji';
    const kontener = document.getElementById('podglad-glosow-lista');
    const glosy = p.glosy || {};

    const glosyZa = [], glosyPrzeciw = [];
    Object.entries(glosy).forEach(([uid, typ]) => {
        if (typ === 'za') glosyZa.push(pobierzNazweUczniaPoUid(uid));
        else if (typ === 'przeciw') glosyPrzeciw.push(pobierzNazweUczniaPoUid(uid));
    });

    kontener.innerHTML = listaGlosujacych('Za', glosyZa) + listaGlosujacych('Przeciw', glosyPrzeciw);
    pokazEkran('modal-podglad-glosow');
};

window.dodajAnkieteSamorzad = function() {
    const t = document.getElementById('nowa-ankieta-tytul').value.trim();
    const o = document.getElementById('nowa-ankieta-opis').value.trim();
    const opStr = document.getElementById('nowa-ankieta-opcje').value.trim();

    if (t.length < 5 || opStr.length < 3) { pokazAlert("Uwaga", "Wpisz tytuł i minimum 2 opcje po przecinku."); return; }
    const opcjeArr = opStr.split(',').map(s => s.trim()).filter(Boolean);
    if (opcjeArr.length < 2) { pokazAlert("Uwaga", "Podaj minimum 2 opcje oddzielone przecinkiem."); return; }

    wyslijRaz('ankieta', () => db.ref('samorzad_ankiety').push({
        tytul: t, opis: o, opcje: opcjeArr, czas: terazDataString(), aktywna: true
    }).then(() => {
        document.getElementById('nowa-ankieta-tytul').value = '';
        document.getElementById('nowa-ankieta-opis').value = '';
        document.getElementById('nowa-ankieta-opcje').value = '';
        pokazAlert("Sukces", "Ankieta została opublikowana.");
    }).catch(() => pokazAlert("Błąd", "Nie udało się opublikować ankiety. Spróbuj ponownie.")));
};

window.zmienStatusAnkiety = function(id, obecnyStatus) { db.ref(`samorzad_ankiety/${id}/aktywna`).set(!obecnyStatus); };

window.usunAnkiete = function(id) {
    pokazConfirm("Usuwanie", "Czy na pewno chcesz bezpowrotnie usunąć tę ankietę?", () => {
        db.ref(`samorzad_ankiety/${id}`).remove();
    });
};

window.zmienStatusPropozycji = function(id, status) { db.ref(`samorzad_propozycje/${id}/status`).set(status); };

window.zapiszOdpowiedzSamorzadu = function(id) {
    const txt = document.getElementById(`odpowiedz-admina-${id}`).value.trim();
    db.ref(`samorzad_propozycje/${id}/odpowiedz_admina`).set(txt).then(() => {
        pokazAlert("Sukces", "Odpowiedź Samorządu została przypięta do tej propozycji.");
    }).catch(() => pokazAlert("Błąd", "Nie udało się zapisać odpowiedzi. Spróbuj ponownie."));
};

window.usunPropozycje = function(id) {
    pokazConfirm("Usuwanie propozycji", "Czy na pewno usunąć tę propozycję zgłoszoną przez ucznia?", () => {
        db.ref().update({ [`samorzad_propozycje/${id}`]: null, [`propozycje_autorzy/${id}`]: null });
    });
};

window.usunKomentarzSamorzad = function(propId, komId) {
    pokazConfirm("Usuwanie komentarza", "Czy na pewno chcesz usunąć ten komentarz?", () => {
        db.ref(`samorzad_propozycje/${propId}/komentarze/${komId}`).remove();
    });
};

window.ustawBanUcznia = function(uid, typ, stan) {
    if (!uid || !pelnaBazaUczniow[uid]) return;
    const nazwa = pelnaBazaUczniow[uid].imie_nazwisko || 'Użytkownik';
    const opisTypu = typ === 'ban_propozycje' ? 'pisania propozycji' : 'pisania komentarzy';
    const akcja = () => {
        db.ref(`uczniowie/${uid}/${typ}`).set(stan ? true : null).then(() => {
            pokazAlert("Zaktualizowano", stan ? `Zablokowano możliwość ${opisTypu} dla: ${nazwa}.` : `Odblokowano możliwość ${opisTypu} dla: ${nazwa}.`);
        });
    };
    if (stan) {
        pokazConfirm("Blokada użytkownika", `Zablokować możliwość ${opisTypu} dla: ${nazwa}?`, akcja);
    } else {
        akcja();
    }
};

window.zbanujWybranegoUcznia = function(typ) {
    const sel = document.getElementById('ban-uczen-select');
    const uid = sel ? sel.value : '';
    if (!uid) {
        pokazAlert("Uwaga", "Wybierz ucznia z listy.");
        return;
    }
    ustawBanUcznia(uid, typ, true);
};

window.renderujPanelBanowSamorzad = function() {
    const sel = document.getElementById('ban-uczen-select');
    const listaEl = document.getElementById('lista-zbanowanych-samorzad');
    const filtr = (document.getElementById('ban-szukaj-ucznia')?.value || '').trim().toLowerCase();

    const uczniowie = Object.entries(pelnaBazaUczniow)
        .filter(([, u]) => u && u.imie_nazwisko)
        .sort((a, b) => a[1].imie_nazwisko.localeCompare(b[1].imie_nazwisko, 'pl'));

    if (sel) {
        const obecna = sel.value;
        const filtrowani = uczniowie.filter(([, u]) => {
            if (!filtr) return true;
            return u.imie_nazwisko.toLowerCase().includes(filtr) || (u.klasa || '').toLowerCase().includes(filtr);
        });
        sel.innerHTML = `<option value="">Wybierz ucznia...</option>` + filtrowani.map(([uid, u]) =>
            `<option value="${uid}">${ucieczkaHtml(u.imie_nazwisko)} (${ucieczkaHtml(u.klasa || '-')})</option>`
        ).join('');
        if (obecna) sel.value = obecna;
    }

    if (listaEl) {
        const zbanowani = uczniowie.filter(([, u]) => u.ban_propozycje === true || u.ban_komentarze === true);
        if (zbanowani.length === 0) {
            listaEl.innerHTML = '<p class="pusto" style="margin-top:20px">Nikt nie jest zablokowany.</p>';
            return;
        }
        listaEl.innerHTML = zbanowani.map(([uid, u]) => `
            <div class="wpis">
                <b>${ucieczkaHtml(u.imie_nazwisko)} (${ucieczkaHtml(u.klasa || '-')})</b>
                <div class="akcje">
                    ${u.ban_propozycje === true ? `<button onclick="ustawBanUcznia('${uid}', 'ban_propozycje', false)" class="btn">Odblokuj propozycje</button>` : ''}
                    ${u.ban_komentarze === true ? `<button onclick="ustawBanUcznia('${uid}', 'ban_komentarze', false)" class="btn">Odblokuj komentarze</button>` : ''}
                </div>
            </div>`).join('');
    }
};

function aktualizujPrzyciskiMotywu() {
    const isDark = document.documentElement.classList.contains('dark-theme');
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => { btn.innerText = isDark ? 'Jasny motyw' : 'Ciemny motyw'; });
    document.getElementById('motyw-jasny').setAttribute('aria-pressed', !isDark);
    document.getElementById('motyw-ciemny').setAttribute('aria-pressed', isDark);
    zestawyStrun.forEach(z => z.wczytajKolory());
    ustawKolorPaska();
}

function ustawKolorPaska() {
    const ciemny = document.documentElement.classList.contains('dark-theme');
    const szaraGora = !aktywnaZakladkaId || aktywnaZakladkaId === 'salki' || aktywnaZakladkaId === 'start';
    document.querySelector('meta[name="theme-color"]').setAttribute('content', ciemny ? '#000000' : (szaraGora ? '#e3e3e6' : '#ffffff'));
}

window.ustawMotyw = function(ciemny) {
    document.documentElement.classList.toggle('dark-theme', ciemny);
    localStorage.setItem('posm_theme', ciemny ? 'dark' : 'light');
    aktualizujPrzyciskiMotywu();
};
window.przelaczMotyw = () => ustawMotyw(!document.documentElement.classList.contains('dark-theme'));

// Numer bierzemy z adresu pliku w index.html, więc zawsze zgadza się z tym, co naprawdę się wczytało.
document.querySelector('.wersja').innerText = 'Wersja ' + (document.querySelector('script[src^="script.js"]').src.split('v=')[1] || '-');
