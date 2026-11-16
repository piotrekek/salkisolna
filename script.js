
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

let messaging = null;
try {
    if (firebase.messaging && firebase.messaging.isSupported()) {
        messaging = firebase.messaging();
        messaging.onMessage((payload) => {
            if (payload.notification) {
                if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
                pokazAlert(`🔔 ${payload.notification.title}`, payload.notification.body);
            }
        });
    }
} catch (e) {}

const VAPID_KEY = "BG9oLto0h4gqnq4lSb1Ul13mgf1EqodsIpMJYxkLCmlx77d6rTRWmBiO2RQPND7CosS_APXuG5cFiq2J03hQ994";

const saleIIst = ['101','102','103','104','105','106','107','108','109','110','111','112','113','114','115','116','117','118','119','120','122','128','129','130','131','132','140','141','142','143','144','145','146','147'];
const saleIst = ['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','22','40','41','42','43','44','45','46','47','48','49','52','57B'];
const saleJazz = ['01','02','03','04','06','07','08'];
const saleInne = ['Koncertowa','Kameralna','Lustrzana','Kryształowa'];
const wszystkieSale = saleIIst.concat(saleIst, saleJazz, saleInne);
const saleFortepian = ['Koncertowa', 'Lustrzana', 'Kameralna', 'Kryształowa', '16', '18', '113', '114', '116', '117', '118', '128', '129', '130', '131', '120', '01', '02', '20', '57B']; 

const UKLAD_TABLICY = [
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],
    ['101', '102', '103', '104', '105', '106', '107', '108', '109', '110', '111', '112', '113', '114', '115', '116', '117', '118', '119', '120'],
    ['122', '128', '129', '130', '131', '132', '140', '141', '142', '143', '144', '145', '146', '147', null, 'Koncertowa', 'Kameralna', 'Lustrzana', 'Kryształowa', null],
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
    ['22', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '52', '57B', null, null, null, null, null, null, null],
    [null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],
    [null, null, null, null, null, null, null, null, null, null, null, null, null, '08', '07', '06', '04', '03', '02', '01']
];

const DOSTEPNE_IKONY_ODZNAK = ['🎃', '👻', '🏆', '👑', '💎', '⚡', '🌟', '🔥', '🎵', '🎼', '🎹', '🎻', '🎷', '🎺', '🎸', '🎯', '🚀', '🏅'];
let wybranaIkonaOdznakiPiotr = '🎃';

let aktualneStatusy = {}, pelneDaneSal = {};
let aktywnyFiltr = 'wszystkie', obecnaWizualizacja = 'klasyczna';
let zalogowanyUid = null, zalogowanyUczen = null, wybranaSalaModal = null;
let ulubioneSale = [], wszystkieAnkiety = {}, wszystkiePropozycje = {}, wszystkieZgody = {};
let ustawieniaPush = { ulubione: false, ankiety: false, propozycje: false };
let pelnaBazaUczniow = {}; 
let otwarteKomentarze = new Set(); 
let mojeZnajomosci = { akceptowani: {}, zaproszenia: {}, zaproszenia_wyslane: {} };
let sortowanieZnajomych = 'streak';
let wybranyAvatarTymczasowy = null;
let domyslnyConfirmCallback = null;
let minutyTygodnioweMapa = {};
let zamrozoneDniSzkoly = {};

let cropState = {
    img: null,
    baseScale: 1,
    zoom: 1,
    x: 0,
    y: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    initialized: false
};

const tabOrderUcznia = ['start', 'znajomi', 'salki', 'glosowania', 'propozycje', 'panel-samorzadu'];
let aktywnaZakladkaId = 'start';
let isTabAnimating = false;
let czyStreakBylAnimowany = false;

let wrappedKartyHtml = [];
let aktywnaKartaWrapped = 0;
let wrappedTimer = null;
let wStats = {};

const DUO_OPCJE_MOTYWACJI = [
    { id: 'plomyk', ikona: '🔥', tytul: 'Przypomnienie o serii' },
    { id: 'salki', ikona: '🎹', tytul: 'Wolne sale czekają' },
    { id: 'czas', ikona: '⏳', tytul: 'Czas na rozgrzewkę' }
];

const DUO_OPCJE_BRAWA = [
    { id: 'brawa', ikona: '👏', tytul: 'Dobra robota' },
    { id: 'seria', ikona: '🔥', tytul: 'Mocna seria' },
    { id: 'hejo', ikona: '👋', tytul: 'Powodzenia w ćwiczeniu' }
];

let duoCelUid = null;
let duoCelImie = '';
let duoWybranaOpcja = null;
let duoTryb = 'motywacja';
let ostatniNadawcaZaczepkiUid = null;
let ostatniNadawcaZaczepkiImie = '';
let trwaAnimacjaZaczepki = false;

function czyKontoToPracownik(u) {
    if (!u) return false;
    const rola = String(u.rola || '').toLowerCase().trim();
    const klasa = String(u.klasa || '').toLowerCase().trim();
    return ['nauczyciel', 'pracownik', 'administracja', 'obsluga'].includes(rola) ||
           klasa.includes('nauczyciel') || klasa.includes('pracownik') || klasa.includes('obsług') || klasa.includes('obslug');
}

function zastosujOgraniczeniaKonta() {
    const isPracownik = czyKontoToPracownik(zalogowanyUczen);
    const ukryteZakladki = ['tab-uczen-znajomi', 'tab-uczen-glosowania', 'tab-uczen-propozycje', 'tab-uczen-panel-samorzadu'];
    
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

    if (isPracownik && zalogowanyUczen) {
        ustawieniaPush = { ulubione: false, ankiety: false, propozycje: false };
        if (!zalogowanyUczen.ustawienia_prywatnosci) zalogowanyUczen.ustawienia_prywatnosci = {};
        zalogowanyUczen.ustawienia_prywatnosci.pokazuj_sale = false;
        zalogowanyUczen.ustawienia_prywatnosci.pokazuj_w_rankingu = false;
    }
}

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

function aktualizujTogglyPush() {
    const tU = document.getElementById('push-ulubione');
    const tA = document.getElementById('push-ankiety');
    const tP = document.getElementById('push-propozycje');
    const tS = document.getElementById('ustawienie-prywatnosc-sala');
    const tR = document.getElementById('ustawienie-prywatnosc-ranking');
    const wszystkieSuwaki = [tU, tA, tP, tS, tR].filter(Boolean);

    if (czyKontoToPracownik(zalogowanyUczen)) {
        wszystkieSuwaki.forEach(input => {
            input.checked = false;
            input.disabled = true;
            const wrap = input.closest('.toggle-switch-wrap');
            if (wrap) wrap.classList.add('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
        });
        return;
    }

    wszystkieSuwaki.forEach(input => {
        input.disabled = false;
        const wrap = input.closest('.toggle-switch-wrap');
        if (wrap) wrap.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    });

    if (tU) tU.checked = ustawieniaPush.ulubione === true;
    if (tA) tA.checked = ustawieniaPush.ankiety === true;
    if (tP) tP.checked = ustawieniaPush.propozycje === true;
    if (tS && zalogowanyUczen.ustawienia_prywatnosci) tS.checked = zalogowanyUczen.ustawienia_prywatnosci.pokazuj_sale !== false;
    if (tR && zalogowanyUczen.ustawienia_prywatnosci) tR.checked = zalogowanyUczen.ustawienia_prywatnosci.pokazuj_w_rankingu === true;
}

window.zmienUstawieniePush = async function(typ, wartosc) {
    if (!zalogowanyUid || czyKontoToPracownik(zalogowanyUczen)) return;
    ustawieniaPush[typ] = wartosc;
    await db.ref(`uczniowie/${zalogowanyUid}/powiadomienia/${typ}`).set(wartosc);

    if (wartosc === true) {
        const token = await synchronizujTokenFCM(true);
        if (!token && ('Notification' in window) && Notification.permission === 'denied') {
            pokazAlert("Powiadomienia zablokowane", "Odblokuj powiadomienia dla tej strony w ustawieniach przeglądarki, aby otrzymywać alerty Push.");
        }
    }
};

window.zmienUstawienieRankingu = function(pokazujWRankingu) {
    if (!zalogowanyUid || czyKontoToPracownik(zalogowanyUczen)) return;
    if (!zalogowanyUczen.ustawienia_prywatnosci) zalogowanyUczen.ustawienia_prywatnosci = {};
    zalogowanyUczen.ustawienia_prywatnosci.pokazuj_w_rankingu = pokazujWRankingu;
    db.ref('uczniowie/' + zalogowanyUid + '/ustawienia_prywatnosci/pokazuj_w_rankingu').set(pokazujWRankingu).then(() => {
        renderujPodiumTygodnia();
    }).catch(e => pokazAlert("Błąd", e.message));
};

window.zmienUstawieniePrywatnosci = function(pokazujSale) {
    if (!zalogowanyUid || czyKontoToPracownik(zalogowanyUczen)) return;
    if (!zalogowanyUczen.ustawienia_prywatnosci) zalogowanyUczen.ustawienia_prywatnosci = {};
    zalogowanyUczen.ustawienia_prywatnosci.pokazuj_sale = pokazujSale;
    db.ref('uczniowie/' + zalogowanyUid + '/ustawienia_prywatnosci/pokazuj_sale').set(pokazujSale).catch(e => pokazAlert("Błąd", e.message));
};

window.pokazAlert = function(tytul, tresc) {
    document.getElementById('custom-alert-title').innerText = tytul;
    document.getElementById('custom-alert-text').innerText = tresc;
    pokazEkran('custom-alert-modal');
    setTimeout(() => {
        document.getElementById('custom-alert-box').classList.remove('scale-95');
        document.getElementById('custom-alert-box').classList.add('scale-100');
    }, 10);
};

window.zamknijAlert = function() {
    document.getElementById('custom-alert-box').classList.remove('scale-100');
    document.getElementById('custom-alert-box').classList.add('scale-95');
    setTimeout(() => { ukryjEkran('custom-alert-modal'); }, 200);
};

window.pokazConfirm = function(tytul, tresc, potwierdzCallback) {
    document.getElementById('custom-confirm-title').innerText = tytul;
    document.getElementById('custom-confirm-text').innerText = tresc;
    domyslnyConfirmCallback = potwierdzCallback;
    document.getElementById('custom-confirm-btn').onclick = () => {
        if(domyslnyConfirmCallback) domyslnyConfirmCallback();
        zamknijConfirm();
    };
    pokazEkran('custom-confirm-modal');
    setTimeout(() => {
        document.getElementById('custom-confirm-box').classList.remove('scale-95');
        document.getElementById('custom-confirm-box').classList.add('scale-100');
    }, 10);
};

window.zamknijConfirm = function() {
    document.getElementById('custom-confirm-box').classList.remove('scale-100');
    document.getElementById('custom-confirm-box').classList.add('scale-95');
    setTimeout(() => {
        ukryjEkran('custom-confirm-modal');
        domyslnyConfirmCallback = null;
    }, 200);
};

async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function ukryjEkran(id) {
    const el = document.getElementById(id);
    if (el) {
        el.style.setProperty('display', 'none', 'important');
        el.classList.add('hidden');
    }
}

function pokazEkran(id, type = 'flex') {
    const el = document.getElementById(id);
    if (el) {
        el.classList.remove('hidden');
        el.style.setProperty('display', type, 'important');
    }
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

function formatujDateYMD(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function terazDataString() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function biezacyMiesiacString() { 
    const d = new Date(); 
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); 
}

function dniRoboczePomiedzy(d1, d2, uzytkownikData = null) {
    let dni = 0;
    let obecna = new Date(d1.getTime());
    obecna.setHours(0,0,0,0);
    d2.setHours(0,0,0,0);
    const prywatneZamrozone = (uzytkownikData && uzytkownikData.zamrozone_dni) ? uzytkownikData.zamrozone_dni : {};

    while (obecna < d2) {
        obecna.setDate(obecna.getDate() + 1);
        const day = obecna.getDay();
        const ymd = formatujDateYMD(obecna);
        if (day !== 0 && day !== 6) {
            if (!zamrozoneDniSzkoly[ymd] && !prywatneZamrozone[ymd]) {
                dni++;
            }
        }
    }
    return dni;
}

function czyDzienJestZamrozonyDlaUcznia(ymd, uzytkownikData) {
    if (!ymd) return false;
    if (zamrozoneDniSzkoly && zamrozoneDniSzkoly[ymd]) return true;
    if (uzytkownikData && uzytkownikData.zamrozone_dni && uzytkownikData.zamrozone_dni[ymd]) return true;
    return false;
}

function parsowacCzas(czasStr) {
    if (!czasStr) return Date.now();
    const bezpiecznyFormat = String(czasStr).replace(' ', 'T');
    const zdekodowany = Date.parse(bezpiecznyFormat);
    return isNaN(zdekodowany) ? Date.now() : zdekodowany;
}

function easeInOutPow(p, moc) {
    return p < 0.5 ? Math.pow(2, moc - 1) * Math.pow(p, moc) : 1 - Math.pow(-2 * p + 2, moc) / 2;
}

function obliczPozostalyCzasZaczepki(uid) {
    const limitZaczepekMs = 2 * 60 * 60 * 1000;
    const ostatniaZaczepka = localStorage.getItem('poke_' + uid);
    if (!ostatniaZaczepka) return null;
    const roznica = Date.now() - parseInt(ostatniaZaczepka, 10);
    if (roznica >= limitZaczepekMs) return null;
    const zostaloMinut = Math.ceil((limitZaczepekMs - roznica) / 60000);
    const h = Math.floor(zostaloMinut / 60);
    const m = zostaloMinut % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function sformatujImieINazwiskoKropka(imieNazwisko) {
    const czesci = (imieNazwisko || 'Uczeń').trim().split(/\s+/).filter(Boolean);
    const imie = czesci[0] || 'Uczeń';
    const nazwisko = czesci.length > 1 ? czesci[czesci.length - 1] : '';
    return nazwisko ? `${imie} ${nazwisko.charAt(0).toUpperCase()}.` : imie;
}

function pobierzPoziomStreaka(dni, wymuszonyProg = null, czyZamrozony = false) {
    if (czyZamrozony) {
        return { klasa: 'streak-frozen', nazwa: 'Zamrożony', textClass: 'text-sky-300', outer: '#0ea5e9', core: '#e0f2fe' };
    }
    const n = (wymuszonyProg !== null && wymuszonyProg !== undefined) ? Number(wymuszonyProg) : (Number(dni) || 0);
    if (n >= 350) return { klasa: 'streak-tier-350', nazwa: 'Złoty', textClass: 'text-yellow-300', outer: '#eab308', core: '#fef08a' };
    if (n >= 300) return { klasa: 'streak-tier-300', nazwa: 'Szmaragdowy', textClass: 'text-emerald-300', outer: '#059669', core: '#6ee7b7' };
    if (n >= 200) return { klasa: 'streak-tier-200', nazwa: 'Błękitny', textClass: 'text-sky-300', outer: '#0284c7', core: '#7dd3fc' };
    if (n >= 100) return { klasa: 'streak-tier-100', nazwa: 'Fioletowy', textClass: 'text-purple-300', outer: '#9333ea', core: '#e9d5ff' };
    if (n >= 50) return { klasa: 'streak-tier-50', nazwa: 'Karmazynowy', textClass: 'text-rose-400', outer: '#e11d48', core: '#fda4af' };
    return { klasa: '', nazwa: 'Pomarańczowy', textClass: 'text-amber-400', outer: '#ff9600', core: '#ffc800' };
}

function generujMiniPlomykSvg(streakCount, isInactive, wymuszonyProg = null, czyZamrozony = false) {
    const maWymuszony = (wymuszonyProg !== null && wymuszonyProg !== undefined);
    const isAnim = !(!maWymuszony && !czyZamrozony && (isInactive || streakCount === 0));
    const info = pobierzPoziomStreaka(streakCount, wymuszonyProg, czyZamrozony);
    const outerCol = isAnim ? info.outer : '#52525b';
    const coreCol = isAnim ? info.core : '#71717a';
    const extraClass = czyZamrozony ? 'mini-flame-frozen' : '';

    return `<svg class="mini-flame-svg ${extraClass} ${isAnim ? '' : 'opacity-50'}" viewBox="0 0 100 120" fill="none">
        ${isAnim ? `<circle cx="48" cy="9" r="5" fill="${coreCol}"/><rect x="28" y="16" width="14" height="14" rx="3.5" transform="rotate(45 35 23)" fill="${coreCol}"/>` : ''}
        <path class="${isAnim && !czyZamrozony ? 'mini-outer' : ''}" d="M50 112 C29.5 112 17 98.5 17 78 L17 50 C17 42.5 25.5 39.5 30.8 45.2 L34.2 48.8 C34.8 49.4 35.8 49.2 36.3 48.4 L46 31.5 C49.8 25 58.2 25 62.5 31.5 C73.5 47.5 83 61.5 83 78 C83 98.5 70.5 112 50 112 Z" fill="${outerCol}"/>
        <path class="${isAnim && !czyZamrozony ? 'mini-core' : ''}" d="M50 97 C39.5 97 33 89.5 33 79.5 C33 72 39 64 46.8 56.5 C48.6 54.8 51.4 54.8 53.2 56.5 C61 64 67 72 67 79.5 C67 89.5 60.5 97 50 97 Z" fill="${coreCol}"/>
    </svg>`;
}

function sprawdzMiesiecznyBonusZamrozenia(uid, daneUcznia) {
    if (!uid || !daneUcznia || czyKontoToPracownik(daneUcznia)) return;
    const obecnyMies = biezacyMiesiacString();
    const ostMies = daneUcznia.ostatni_miesiac_zamrozenia || '';
    let obecnaLiczba = (daneUcznia.zamrozenia_liczba !== undefined && daneUcznia.zamrozenia_liczba !== null)
        ? Number(daneUcznia.zamrozenia_liczba)
        : 0;

    if (ostMies !== obecnyMies) {
        obecnaLiczba += 1;
        daneUcznia.zamrozenia_liczba = obecnaLiczba;
        daneUcznia.ostatni_miesiac_zamrozenia = obecnyMies;
        db.ref('uczniowie/' + uid).update({
            zamrozenia_liczba: obecnaLiczba,
            ostatni_miesiac_zamrozenia: obecnyMies
        }).catch(e => {});
    }
}

window.uzyjZamrozeniaStreaka = function() {
    if (!zalogowanyUid || !zalogowanyUczen) return;
    const dzisStr = formatujDateYMD(new Date());
    const cwiczylDzis = (zalogowanyUczen.ostatnia_aktywnosc === dzisStr);

    if (cwiczylDzis) {
        pokazAlert("Płomyk już płonie! 🔥", "Dzisiaj masz już zaliczone ćwiczenie — nie musisz zamrażać swojego płomyka!");
        return;
    }

    if (czyDzienJestZamrozonyDlaUcznia(dzisStr, zalogowanyUczen)) {
        pokazAlert("Dzień już zamrożony ❄️", "Dzisiejszy dzień jest już zamrożony! Twoja passa jest bezpieczna (a jeśli poćwiczysz, normalnie nabijesz kolejny dzień).");
        return;
    }

    const dostepne = Number(zalogowanyUczen.zamrozenia_liczba) || 0;
    if (dostepne <= 0) {
        pokazAlert("Brak zamrożeń ❄️", "Nie masz teraz dostępnych dni zamrożenia. Nowe zamrożenie (+1 ❄️) otrzymasz automatycznie na początku kolejnego miesiąca!");
        return;
    }

    pokazConfirm(
        "Zamrozić dzisiejszy dzień? ❄️",
        `Zużyjesz 1 zamrożenie (zostanie Ci: ${dostepne - 1} ❄️). Płomyczek zrobi się błękitny i trochę zmarznie, ale passa Ci nie przepadnie! Jeśli jednak dziś poćwiczysz, dzień normalnie doda się do serii.`,
        () => {
            const nowaLiczba = Math.max(0, dostepne - 1);
            if (!zalogowanyUczen.zamrozone_dni) zalogowanyUczen.zamrozone_dni = {};
            zalogowanyUczen.zamrozone_dni[dzisStr] = true;
            zalogowanyUczen.zamrozenia_liczba = nowaLiczba;

            const updates = {};
            updates[`uczniowie/${zalogowanyUid}/zamrozenia_liczba`] = nowaLiczba;
            updates[`uczniowie/${zalogowanyUid}/zamrozone_dni/${dzisStr}`] = true;

            db.ref().update(updates).then(() => {
                odswiezDaneProfiluUI();
                renderujZnajomych();
                pokazAlert("Płomyk zamrożony! ❄️", "Brrr! Płomykowi zrobiło się zimno, ale Twoja passa jest dzisiaj całkowicie bezpieczna.");
            }).catch(err => pokazAlert("Błąd bazy", err.message));
        }
    );
};

window.pokazCelebracjeStreaka = function(streakVal, wymusTest = false) {
    const modal = document.getElementById('modal-celebracja-streaka');
    if (!modal) return;

    const n = Math.max(1, Number(streakVal) || 1);
    const wymuszony = zalogowanyUczen ? zalogowanyUczen.wymuszony_kolor_streaka : null;
    const info = pobierzPoziomStreaka(n, wymuszony, false);

    const outerEl = document.getElementById('celebracja-flame-outer');
    const coreEl = document.getElementById('celebracja-flame-core');
    const dotEl = document.getElementById('celebracja-spark-dot');
    const diamEl = document.getElementById('celebracja-spark-diamond');
    const liczbaEl = document.getElementById('celebracja-streak-liczba');
    const slowoEl = document.getElementById('celebracja-streak-slowo');
    const opisEl = document.getElementById('celebracja-streak-opis');

    if (outerEl) outerEl.setAttribute('fill', info.outer);
    if (coreEl) coreEl.setAttribute('fill', info.core);
    if (dotEl) dotEl.setAttribute('fill', info.core);
    if (diamEl) diamEl.setAttribute('fill', info.core);

    if (liczbaEl) liczbaEl.innerText = n;
    if (slowoEl) slowoEl.innerText = (n === 1) ? 'dzień passy!' : 'dni passy z rzędu!';
    if (opisEl) {
        const minDzis = Number(zalogowanyUczen?.dzisiejsze_minuty) || 0;
        opisEl.innerText = minDzis > 0
            ? `Masz już dzisiaj wyćwiczone ${minDzis} min! Płomyczek aż rośnie z dumy.`
            : `Płomyczek cieszy się z Twojego dzisiejszego ćwiczenia! Tak trzymaj.`;
    }

    if (navigator.vibrate) navigator.vibrate([100, 60, 160]);
    pokazEkran('modal-celebracja-streaka', 'flex');

    if (!wymusTest && zalogowanyUid) {
        const dzisStr = formatujDateYMD(new Date());
        localStorage.setItem(`posm_celebrated_${zalogowanyUid}_${dzisStr}`, String(n));
    }
};

window.zamknijCelebracjeStreaka = function() {
    ukryjEkran('modal-celebracja-streaka');
};

function sprawdzCzyPokazacCelebracjePoWejsciu() {
    if (!zalogowanyUid || !zalogowanyUczen || czyKontoToPracownik(zalogowanyUczen)) return;
    const dzisStr = formatujDateYMD(new Date());
    const streakCount = Number(zalogowanyUczen.streak) || 0;

    if (zalogowanyUczen.ostatnia_aktywnosc === dzisStr && streakCount > 0) {
        const klucz = `posm_celebrated_${zalogowanyUid}_${dzisStr}`;
        const zapamietany = localStorage.getItem(klucz);
        if (!zapamietany || Number(zapamietany) < streakCount) {
            setTimeout(() => {
                pokazCelebracjeStreaka(streakCount, false);
            }, 450);
        }
    }
}

function pobierzTabliceOdznak(uzytkownikData) {
    if (!uzytkownikData || !uzytkownikData.odznaki) return [];
    if (Array.isArray(uzytkownikData.odznaki)) return uzytkownikData.odznaki.filter(Boolean);
    return Object.values(uzytkownikData.odznaki).filter(Boolean);
}

window.otworzSekretnyPanelPiotra = function() {
    if (!zalogowanyUczen || !zalogowanyUczen.imie_nazwisko || !zalogowanyUczen.imie_nazwisko.includes('Piotr Nowik')) return;
    
    const sel = document.getElementById('piotr-odznaka-uczen');
    if (sel) {
        const obecnaWartosc = sel.value;
        const uczniowieLista = Object.entries(pelnaBazaUczniow)
            .filter(([, u]) => u && u.imie_nazwisko)
            .sort((a, b) => a[1].imie_nazwisko.localeCompare(b[1].imie_nazwisko, 'pl'));
        sel.innerHTML = `<option value="">Wybierz ucznia...</option>` + uczniowieLista.map(([uid, u]) => 
            `<option value="${uid}">${ucieczkaHtml(u.imie_nazwisko)} (${ucieczkaHtml(u.klasa || '-')})</option>`
        ).join('');
        if (obecnaWartosc) sel.value = obecnaWartosc;
    }

    const inpData = document.getElementById('piotr-zamroz-dzien-data');
    if (inpData && !inpData.value) inpData.value = formatujDateYMD(new Date());

    renderujZamrozoneDniSzkolyPiotr();
    renderujPaleteIkonOdznakPiotr();
    odswiezOdznakiWybranegoUczniaPiotr();
    pokazEkran('modal-sekretny-piotra');
};

function renderujZamrozoneDniSzkolyPiotr() {
    const lista = document.getElementById('piotr-zamrozone-dni-lista');
    if (!lista) return;
    const daty = Object.keys(zamrozoneDniSzkoly || {}).filter(d => zamrozoneDniSzkoly[d]).sort().reverse();
    if (daty.length === 0) {
        lista.innerHTML = `<span class="text-[11px] text-zinc-500 italic">Brak zamrożonych dni szkolnych.</span>`;
        return;
    }
    lista.innerHTML = daty.map(ymd => `
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-950/50 border border-sky-500/30 text-xs text-sky-200">
            <span>❄️ ${ucieczkaHtml(ymd)}</span>
            <button type="button" onclick="usunZamrozonyDzienSzkolyPiotr('${ymd}')" class="text-rose-400 hover:text-rose-300 font-bold ml-1">✕</button>
        </div>
    `).join('');
}

window.dodajZamrozonyDzienSzkolyPiotr = function() {
    const inp = document.getElementById('piotr-zamroz-dzien-data');
    const ymd = inp ? inp.value : '';
    if (!ymd) {
        pokazAlert("Uwaga", "Wybierz datę z kalendarza.");
        return;
    }
    db.ref('zamrozone_dni_szkoly/' + ymd).set(true).then(() => {
        pokazAlert("Dzień zamrożony ❄️", `Data ${ymd} została zamrożona dla całej szkoły. Nikt nie straci przez ten dzień passy (a ćwiczącym normalnie nabije się dzień!).`);
    }).catch(e => pokazAlert("Błąd", e.message));
};

window.usunZamrozonyDzienSzkolyPiotr = function(ymd) {
    db.ref('zamrozone_dni_szkoly/' + ymd).remove();
};

window.zmienZamrozeniaUczniaPiotr = function(delta) {
    const uid = document.getElementById('piotr-odznaka-uczen')?.value;
    if (!uid || !pelnaBazaUczniow[uid]) return;
    const obecne = Number(pelnaBazaUczniow[uid].zamrozenia_liczba) || 0;
    const nowe = Math.max(0, obecne + delta);
    db.ref(`uczniowie/${uid}/zamrozenia_liczba`).set(nowe).then(() => {
        pelnaBazaUczniow[uid].zamrozenia_liczba = nowe;
        odswiezOdznakiWybranegoUczniaPiotr();
    });
};

function renderujPaleteIkonOdznakPiotr() {
    const grid = document.getElementById('piotr-odznaka-ikony');
    if (!grid) return;
    grid.innerHTML = DOSTEPNE_IKONY_ODZNAK.map(ik => `
        <button type="button" onclick="wybierzIkoneOdznakiPiotr('${ik}')" class="badge-icon-btn ${wybranaIkonaOdznakiPiotr === ik ? 'selected' : ''}">${ik}</button>
    `).join('');
}

window.wybierzIkoneOdznakiPiotr = function(ikona) {
    wybranaIkonaOdznakiPiotr = ikona;
    renderujPaleteIkonOdznakPiotr();
};

window.odswiezOdznakiWybranegoUczniaPiotr = function() {
    const uid = document.getElementById('piotr-odznaka-uczen')?.value;
    const box = document.getElementById('piotr-odznaki-aktualne-box');
    const lista = document.getElementById('piotr-odznaki-aktualne-lista');
    const zamBox = document.getElementById('piotr-zamrozenia-ucznia-box');
    const zamIlosc = document.getElementById('piotr-uczen-zamrozenia-ilosc');

    if (!uid || !pelnaBazaUczniow[uid]) {
        if (box) ukryjEkran('piotr-odznaki-aktualne-box');
        if (zamBox) ukryjEkran('piotr-zamrozenia-ucznia-box');
        return;
    }

    const u = pelnaBazaUczniow[uid];
    if (zamBox && zamIlosc) {
        pokazEkran('piotr-zamrozenia-ucznia-box', 'flex');
        zamIlosc.innerText = `${Number(u.zamrozenia_liczba) || 0} ❄️`;
    }

    if (!box || !lista) return;
    const odznaki = pobierzTabliceOdznak(u);
    if (odznaki.length === 0) {
        ukryjEkran('piotr-odznaki-aktualne-box');
        return;
    }
    pokazEkran('piotr-odznaki-aktualne-box', 'flex');
    lista.innerHTML = odznaki.map((odz, idx) => `
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-white/10 text-xs">
            <span>${ucieczkaHtml(odz.ikona)}</span>
            <span class="font-bold text-white">${ucieczkaHtml(odz.tytul)}</span>
            <button type="button" onclick="usunOdznakeUczniaPiotr('${uid}', ${idx})" class="text-rose-400 hover:text-rose-300 font-bold ml-1">✕</button>
        </div>
    `).join('');
};

window.nadajOdznakeUczniowiPiotr = function() {
    const uid = document.getElementById('piotr-odznaka-uczen')?.value;
    const tytul = (document.getElementById('piotr-odznaka-tytul')?.value || '').trim();
    const opis = (document.getElementById('piotr-odznaka-opis')?.value || '').trim();

    if (!uid || !pelnaBazaUczniow[uid]) {
        pokazAlert("Uwaga", "Wybierz ucznia z listy.");
        return;
    }
    if (!tytul) {
        pokazAlert("Uwaga", "Wpisz nazwę odznaki (np. Halloween).");
        return;
    }

    const obecne = pobierzTabliceOdznak(pelnaBazaUczniow[uid]);
    obecne.push({
        id: 'bdg_' + Date.now(),
        ikona: wybranaIkonaOdznakiPiotr,
        tytul: tytul,
        opis: opis || 'Odznaka przyznana w Samorządzie Solnej.',
        czas: terazDataString()
    });

    db.ref(`uczniowie/${uid}/odznaki`).set(obecne).then(() => {
        document.getElementById('piotr-odznaka-tytul').value = '';
        document.getElementById('piotr-odznaka-opis').value = '';
        odswiezOdznakiWybranegoUczniaPiotr();
        pokazAlert("Nadano odznakę", `Przypisano odznakę "${tytul}" dla: ${pelnaBazaUczniow[uid].imie_nazwisko}`);
    }).catch(err => pokazAlert("Błąd bazy", err.message));
};

window.usunOdznakeUczniaPiotr = function(uid, idx) {
    if (!pelnaBazaUczniow[uid]) return;
    const obecne = pobierzTabliceOdznak(pelnaBazaUczniow[uid]);
    obecne.splice(idx, 1);
    db.ref(`uczniowie/${uid}/odznaki`).set(obecne.length > 0 ? obecne : null).then(() => {
        odswiezOdznakiWybranegoUczniaPiotr();
    });
};

window.otworzSzczegolyOdznaki = function(wlascicielUid, idx) {
    const u = (wlascicielUid === zalogowanyUid) ? zalogowanyUczen : pelnaBazaUczniow[wlascicielUid];
    if (!u) return;
    const odznaki = pobierzTabliceOdznak(u);
    const odz = odznaki[idx];
    if (!odz) return;

    document.getElementById('odznaka-modal-ikona').innerText = odz.ikona || '🏆';
    document.getElementById('odznaka-modal-tytul').innerText = odz.tytul || 'Odznaka';
    document.getElementById('odznaka-modal-opis').innerText = odz.opis || '';

    const sortBox = document.getElementById('odznaka-modal-sort-kontener');
    if (wlascicielUid === zalogowanyUid && odznaki.length > 1) {
        pokazEkran('odznaka-modal-sort-kontener', 'flex');
        const btnL = document.getElementById('btn-odznaka-lewo');
        const btnP = document.getElementById('btn-odznaka-prawo');
        btnL.disabled = (idx === 0);
        btnP.disabled = (idx === odznaki.length - 1);
        btnL.style.opacity = idx === 0 ? '0.4' : '1';
        btnP.style.opacity = idx === odznaki.length - 1 ? '0.4' : '1';
        btnL.onclick = () => przesunMojaOdznake(idx, -1);
        btnP.onclick = () => przesunMojaOdznake(idx, 1);
    } else if (sortBox) {
        ukryjEkran('odznaka-modal-sort-kontener');
    }

    pokazEkran('modal-szczegoly-odznaki');
};

function przesunMojaOdznake(idx, kierunek) {
    if (!zalogowanyUid || !zalogowanyUczen) return;
    const odznaki = pobierzTabliceOdznak(zalogowanyUczen);
    const nowyIdx = idx + kierunek;
    if (nowyIdx < 0 || nowyIdx >= odznaki.length) return;

    const temp = odznaki[idx];
    odznaki[idx] = odznaki[nowyIdx];
    odznaki[nowyIdx] = temp;

    zalogowanyUczen.odznaki = odznaki;
    db.ref(`uczniowie/${zalogowanyUid}/odznaki`).set(odznaki).then(() => {
        odswiezDaneProfiluUI();
        otworzSzczegolyOdznaki(zalogowanyUid, nowyIdx);
    });
}

window.ustawWymuszonyKolorPlomyka = function(prog) {
    if (!zalogowanyUid || !zalogowanyUczen) return;
    zalogowanyUczen.wymuszony_kolor_streaka = prog;
    db.ref('uczniowie/' + zalogowanyUid + '/wymuszony_kolor_streaka').set(prog);
    czyStreakBylAnimowany = true;
    przeliczStatusStreaka();
    renderujZnajomych();
};

window.otworzModalPoziomowStreaka = function() {
    const el = document.getElementById('modal-streak-liczba-zamrozen');
    if (el && zalogowanyUczen) {
        el.innerText = `Dostępne: ${Number(zalogowanyUczen.zamrozenia_liczba) || 0} ❄️`;
    }
    pokazEkran('modal-poziomy-streaka');
};
window.zamknijModalPoziomowStreaka = function() { ukryjEkran('modal-poziomy-streaka'); };

function pobierzInicjaly(imieNazwisko) {
    const cz = (imieNazwisko || 'Uczeń').trim().split(/\s+/);
    return (cz[0].charAt(0) + (cz[1] ? cz[1].charAt(0) : '')).toUpperCase();
}

function wyrenderujWnetrzeAvataru(uzytkownikData, rozmiarTekstuKlasa = 'text-xs') {
    if (!uzytkownikData) return '-';
    const av = uzytkownikData.avatar || '';
    if (av.startsWith('data:image/')) {
        return `<img src="${av}" alt="Awatar" class="w-full h-full object-cover">`;
    }
    return `<span class="${rozmiarTekstuKlasa} font-black select-none">${ucieczkaHtml(pobierzInicjaly(uzytkownikData.imie_nazwisko))}</span>`;
}

window.otworzModalAvataru = function() {
    if (!zalogowanyUczen) return;
    const obecny = zalogowanyUczen.avatar || null;
    wybranyAvatarTymczasowy = (obecny && obecny.startsWith('data:image/')) ? obecny : null;
    ukryjEkran('avatar-cropper-kontener');
    const fileInp = document.getElementById('input-avatar-plik');
    if (fileInp) fileInp.value = '';
    odswiezPodgladAvataruWModalu();
    pokazEkran('modal-zmiana-avataru');
    inicjalizujZdarzeniaCroppera();
};

window.zamknijModalAvataru = function() { ukryjEkran('modal-zmiana-avataru'); };

function odswiezPodgladAvataruWModalu() {
    const prev = document.getElementById('avatar-modal-preview');
    if (!prev) return;
    const tymczasowyObiekt = {
        imie_nazwisko: zalogowanyUczen ? zalogowanyUczen.imie_nazwisko : 'Uczeń',
        avatar: wybranyAvatarTymczasowy
    };
    prev.innerHTML = wyrenderujWnetrzeAvataru(tymczasowyObiekt, 'text-xl');
}

window.usunWlasnyAvatar = function() {
    wybranyAvatarTymczasowy = null;
    cropState.img = null;
    ukryjEkran('avatar-cropper-kontener');
    const fileInput = document.getElementById('input-avatar-plik');
    if (fileInput) fileInput.value = '';
    odswiezPodgladAvataruWModalu();
};

function inicjalizujZdarzeniaCroppera() {
    if (cropState.initialized) return;
    const canvas = document.getElementById('avatar-crop-canvas');
    if (!canvas) return;
    cropState.initialized = true;

    const startDrag = (clientX, clientY) => {
        if (!cropState.img) return;
        cropState.dragging = true;
        cropState.startX = clientX - cropState.x;
        cropState.startY = clientY - cropState.y;
    };

    const moveDrag = (clientX, clientY) => {
        if (!cropState.dragging || !cropState.img) return;
        cropState.x = clientX - cropState.startX;
        cropState.y = clientY - cropState.startY;
        rysujCropCanvas();
    };

    const endDrag = () => { cropState.dragging = false; };

    canvas.addEventListener('mousedown', e => startDrag(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => moveDrag(e.clientX, e.clientY));
    window.addEventListener('mouseup', endDrag);

    canvas.addEventListener('touchstart', e => {
        if (e.touches.length === 1) {
            e.preventDefault();
            startDrag(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: false });
    window.addEventListener('touchmove', e => {
        if (cropState.dragging && e.touches.length === 1) {
            e.preventDefault();
            moveDrag(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: false });
    window.addEventListener('touchend', endDrag);
}

function rysujCropCanvas() {
    const canvas = document.getElementById('avatar-crop-canvas');
    if (!canvas || !cropState.img) return;
    const ctx = canvas.getContext('2d');
    const size = 200;
    const scale = cropState.baseScale * cropState.zoom;
    const drawW = cropState.img.width * scale;
    const drawH = cropState.img.height * scale;

    const minX = size - drawW;
    const minY = size - drawH;
    cropState.x = Math.min(0, Math.max(minX, cropState.x));
    cropState.y = Math.min(0, Math.max(minY, cropState.y));

    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(cropState.img, cropState.x, cropState.y, drawW, drawH);

    const outSize = 320;
    const ratio = outSize / size;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const outCtx = outCanvas.getContext('2d');
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(cropState.img, cropState.x * ratio, cropState.y * ratio, drawW * ratio, drawH * ratio);
    wybranyAvatarTymczasowy = outCanvas.toDataURL('image/jpeg', 0.88);
    odswiezPodgladAvataruWModalu();
}

window.zmienZoomKadrowania = function(nowyZoom) {
    if (!cropState.img) return;
    const oldScale = cropState.baseScale * cropState.zoom;
    cropState.zoom = parseFloat(nowyZoom) || 1;
    const newScale = cropState.baseScale * cropState.zoom;

    const center = 100;
    cropState.x = center - ((center - cropState.x) / oldScale) * newScale;
    cropState.y = center - ((center - cropState.y) / oldScale) * newScale;
    rysujCropCanvas();
};

window.wczytajPlikAvataru = function(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        pokazAlert("Błąd pliku", "Wybierz poprawny plik graficzny (JPG, PNG, WebP).");
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const size = 200;
            cropState.img = img;
            cropState.baseScale = Math.max(size / img.width, size / img.height);
            cropState.zoom = 1;
            cropState.x = (size - img.width * cropState.baseScale) / 2;
            cropState.y = (size - img.height * cropState.baseScale) / 2;

            const zoomSlider = document.getElementById('avatar-crop-zoom');
            if (zoomSlider) zoomSlider.value = '1';

            pokazEkran('avatar-cropper-kontener', 'flex');
            rysujCropCanvas();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
};

window.zapiszNowyAvatar = function() {
    if (!zalogowanyUid) return;
    db.ref('uczniowie/' + zalogowanyUid + '/avatar').set(wybranyAvatarTymczasowy || null).then(() => {
        zalogowanyUczen.avatar = wybranyAvatarTymczasowy || null;
        odswiezDaneProfiluUI();
        zamknijModalAvataru();
        pokazAlert("Zapisano", "Twój awatar profilowy został zaktualizowany.");
    }).catch(err => pokazAlert("Błąd zapisu", err.message));
};

window.otworzModalZmianyHasla = function() {
    document.getElementById('zmiana-obecne-haslo').value = '';
    document.getElementById('zmiana-nowe-haslo-1').value = '';
    document.getElementById('zmiana-nowe-haslo-2').value = '';
    pokazEkran('modal-zmiana-hasla-dobrowolna');
};

window.zamknijModalZmianyHasla = function() { ukryjEkran('modal-zmiana-hasla-dobrowolna'); };

window.zatwierdzDobrowolnaZmianeHasla = async function() {
    if (!zalogowanyUid || !zalogowanyUczen) return;
    const obecne = document.getElementById('zmiana-obecne-haslo').value.trim();
    const nowe1 = document.getElementById('zmiana-nowe-haslo-1').value.trim();
    const nowe2 = document.getElementById('zmiana-nowe-haslo-2').value.trim();

    if (!obecne || !nowe1 || !nowe2) { pokazAlert("Uwaga", "Wypełnij wszystkie pola."); return; }
    if (nowe1.length < 4) { pokazAlert("Uwaga", "Nowe hasło musi mieć minimum 4 znaki."); return; }
    if (nowe1 !== nowe2) { pokazAlert("Uwaga", "Nowe hasła nie są identyczne."); return; }

    const hashObecnego = await sha256(obecne);
    const zapisaneHaslo = String(zalogowanyUczen.haslo || '');
    const czyPoprawne = (zalogowanyUczen.zmieniono_haslo === true)
        ? (zapisaneHaslo === hashObecnego)
        : (zapisaneHaslo === obecne || zapisaneHaslo === hashObecnego);

    if (!czyPoprawne) { pokazAlert("Błąd autoryzacji", "Wpisane obecne hasło jest nieprawidłowe."); return; }

    const nowyHash = await sha256(nowe1);
    db.ref('uczniowie/' + zalogowanyUid).update({ haslo: nowyHash, zmieniono_haslo: true }).then(() => {
        zalogowanyUczen.haslo = nowyHash;
        zalogowanyUczen.zmieniono_haslo = true;
        zamknijModalZmianyHasla();
        pokazAlert("Hasło zmienione", "Twoje nowe hasło zostało bezpiecznie zapisane.");
    }).catch(err => pokazAlert("Błąd bazy", err.message));
};

let streakAnimateTimeout = null;
let streakAnimateInterval = null;

function aktualizujKolorPoziomuWProfilu(streakCount, czyZamrozonyDzis = false) {
    const wrapper = document.getElementById('start-streak-wrapper');
    if (!wrapper) return;
    const wymuszony = zalogowanyUczen ? zalogowanyUczen.wymuszony_kolor_streaka : null;
    wrapper.classList.remove('streak-tier-50', 'streak-tier-100', 'streak-tier-200', 'streak-tier-300', 'streak-tier-350', 'streak-frozen');
    const info = pobierzPoziomStreaka(streakCount, wymuszony, czyZamrozonyDzis);
    if (info.klasa) wrapper.classList.add(info.klasa);
}

function animujStreakWProfilu(streakCount, isSzary, czyZamrozonyDzis = false) {
    const fillContainer = document.getElementById('start-streak-icon-fill');
    const countEl = document.getElementById('start-streak-count');
    const wrapper = document.getElementById('start-streak-wrapper');
    if (!fillContainer || !countEl || !wrapper) return;
    
    clearTimeout(streakAnimateTimeout);
    clearInterval(streakAnimateInterval);

    const maWymuszonyKolor = zalogowanyUczen && zalogowanyUczen.wymuszony_kolor_streaka !== undefined && zalogowanyUczen.wymuszony_kolor_streaka !== null;

    if (streakCount <= 0 && !maWymuszonyKolor) {
        ukryjEkran('start-streak-wrapper');
        return;
    }

    pokazEkran('start-streak-wrapper', 'flex');
    aktualizujKolorPoziomuWProfilu(streakCount, czyZamrozonyDzis);
    
    if (!maWymuszonyKolor && !czyZamrozonyDzis && isSzary) {
        wrapper.classList.add('streak-lost');
        wrapper.classList.remove('streak-active');
        countEl.innerText = streakCount;
        fillContainer.style.transition = 'none';
        fillContainer.style.clipPath = 'inset(100% 0 0 0)';
    } else {
        wrapper.classList.remove('streak-lost');
        wrapper.classList.add('streak-active');
        
        if (czyStreakBylAnimowany) {
            fillContainer.style.transition = 'none';
            fillContainer.style.clipPath = 'none';
            countEl.innerText = streakCount;
        } else {
            fillContainer.style.transition = 'none';
            fillContainer.style.clipPath = 'inset(100% 0 0 0)';
            countEl.innerText = '0';
            void fillContainer.offsetWidth;
            
            streakAnimateTimeout = setTimeout(() => {
                fillContainer.style.transition = 'clip-path 2.6s cubic-bezier(0.2, 0.8, 0.4, 1)';
                fillContainer.style.clipPath = 'inset(0% 0 0 0)';
                
                const duration = 2600; 
                const stepTime = 30;
                const totalSteps = duration / stepTime;
                let currentStep = 0;
                
                streakAnimateInterval = setInterval(() => {
                    currentStep++;
                    const progress = currentStep / totalSteps;
                    const ease = easeInOutPow(progress, 1.5); 
                    const currentVal = Math.floor(ease * streakCount);
                    
                    countEl.innerText = currentVal;
                    aktualizujKolorPoziomuWProfilu(currentVal, czyZamrozonyDzis);
                    
                    if (currentStep >= totalSteps) {
                        clearInterval(streakAnimateInterval);
                        countEl.innerText = streakCount;
                        aktualizujKolorPoziomuWProfilu(streakCount, czyZamrozonyDzis);
                        fillContainer.style.clipPath = 'none';
                        czyStreakBylAnimowany = true;
                    }
                }, stepTime);
            }, 150); 
        }
    }
}

function przeliczStatusStreaka() {
    if (!zalogowanyUczen) return;

    if (czyKontoToPracownik(zalogowanyUczen)) {
        ukryjEkran('start-streak-wrapper');
        ukryjEkran('modal-celebracja-streaka');
        const panelOdnowy = document.getElementById('panel-odnowy-streaka');
        if (panelOdnowy) panelOdnowy.classList.add('hidden');
        if (Number(zalogowanyUczen.streak) > 0 || Number(zalogowanyUczen.dzisiejsze_minuty) > 0) {
            zalogowanyUczen.streak = 0;
            zalogowanyUczen.dzisiejsze_minuty = 0;
            db.ref('uczniowie/' + zalogowanyUid).update({ streak: 0, dzisiejsze_minuty: 0, ostatnia_aktywnosc: null });
        }
        return;
    }

    const btnSekretny = document.getElementById('btn-sekretny-piotra');
    const badgeProfil = document.getElementById('badge-twoj-profil');
    if (zalogowanyUczen.imie_nazwisko && zalogowanyUczen.imie_nazwisko.includes('Piotr Nowik')) {
        if (btnSekretny) {
            btnSekretny.classList.remove('hidden');
            btnSekretny.style.display = 'inline-flex';
        }
        if (badgeProfil) badgeProfil.classList.add('cursor-pointer');
    } else {
        if (btnSekretny) btnSekretny.classList.add('hidden');
    }
    
    const dzis = new Date();
    dzis.setHours(0,0,0,0);
    const dzisStr = formatujDateYMD(dzis);
    
    const ostAktywnoscStr = zalogowanyUczen.ostatnia_aktywnosc;
    let streakCount = Number(zalogowanyUczen.streak) || 0;
    
    const czyMinutyZDzis = (ostAktywnoscStr === dzisStr || zalogowanyUczen.data_dzisiejszych_minut === dzisStr);
    let minutyDzis = czyMinutyZDzis ? (Number(zalogowanyUczen.dzisiejsze_minuty) || 0) : 0;
    let pominieteDni = 0;
    
    if (ostAktywnoscStr) {
        const p = ostAktywnoscStr.split('-');
        if (p.length === 3) {
            const ostAkt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
            ostAkt.setHours(0,0,0,0);
            let wczoraj = new Date(dzis);
            wczoraj.setDate(wczoraj.getDate() - 1);
            if (ostAkt < wczoraj) pominieteDni = dniRoboczePomiedzy(ostAkt, wczoraj, zalogowanyUczen);
        }
    }
    
    if (pominieteDni > 2) {
        streakCount = 0;
        pominieteDni = 0;
        minutyDzis = 0;
        db.ref('uczniowie/' + zalogowanyUid).update({ streak: 0, ostatnia_aktywnosc: null, dzisiejsze_minuty: 0 });
    }

    const cwiczylDzis = (ostAktywnoscStr === dzisStr);
    const czyZamrozonyDzis = !cwiczylDzis && czyDzienJestZamrozonyDlaUcznia(dzisStr, zalogowanyUczen);
    const isSzary = pominieteDni > 0 && !czyZamrozonyDzis;

    const elLiczbaZamrozen = document.getElementById('start-liczba-zamrozen');
    const elTekstZamroz = document.getElementById('start-tekst-zamroz');
    if (elLiczbaZamrozen) elLiczbaZamrozen.innerText = Number(zalogowanyUczen.zamrozenia_liczba) || 0;
    if (elTekstZamroz) {
        if (czyZamrozonyDzis) elTekstZamroz.innerText = 'Zamrożony dziś 🥶';
        else if (cwiczylDzis) elTekstZamroz.innerText = 'Zaliczono dziś 🔥';
        else elTekstZamroz.innerText = 'Zamroź dziś';
    }

    if (aktywnaZakladkaId === 'start') animujStreakWProfilu(streakCount, isSzary, czyZamrozonyDzis);
    sprawdzCzyPokazacCelebracjePoWejsciu();
    
    const panelOdnowy = document.getElementById('panel-odnowy-streaka');
    if (panelOdnowy) {
        if (pominieteDni > 0 && streakCount > 0) {
            panelOdnowy.classList.remove('hidden');
            const wymaganeMinuty = pominieteDni * 60;
            const procent = Math.min(100, Math.round((minutyDzis / wymaganeMinuty) * 100));
            
            document.getElementById('streak-brakujacy-czas').innerText = `Do odrobienia: ${Math.floor(wymaganeMinuty/60)}h`;
            document.getElementById('streak-progress-text').innerText = `${minutyDzis} / ${wymaganeMinuty} min`;
            
            setTimeout(() => {
                const bar = document.getElementById('streak-progress-bar');
                if (bar) bar.style.width = `${procent}%`;
            }, 500);
            
            const btnOdzyskaj = document.getElementById('btn-odzyskaj-streak');
            if (btnOdzyskaj) {
                if (minutyDzis >= wymaganeMinuty) {
                    btnOdzyskaj.className = "w-full py-3 rounded-xl font-bold text-xs sm:text-sm btn-classic-primary transition-all relative z-10 shadow-lg";
                    btnOdzyskaj.disabled = false;
                } else {
                    btnOdzyskaj.className = "w-full py-3 rounded-xl font-bold text-xs sm:text-sm bg-zinc-800 text-zinc-500 cursor-not-allowed transition-all relative z-10 border border-transparent";
                    btnOdzyskaj.disabled = true;
                }
            }
        } else {
            panelOdnowy.classList.add('hidden');
        }
    }
}

window.odzyskajStreak = function() {
    db.ref('uczniowie/' + zalogowanyUid).update({
        ostatnia_aktywnosc: formatujDateYMD(new Date()),
        dzisiejsze_minuty: 0
    }).then(() => {
        pokazAlert("Seria przywrócona", "Twoja seria dni jest ponownie aktywna.");
    }).catch(err => pokazAlert("Błąd bazy", err.message));
};

window.przelaczZakladkeUcznia = function(nazwa) {
    if (czyKontoToPracownik(zalogowanyUczen) && nazwa !== 'start' && nazwa !== 'salki') return;
    if (nazwa === aktywnaZakladkaId || isTabAnimating) return;

    const oldIdx = tabOrderUcznia.indexOf(aktywnaZakladkaId);
    const newIdx = tabOrderUcznia.indexOf(nazwa);
    const direction = newIdx > oldIdx ? 'right' : 'left'; 

    isTabAnimating = true;
    const oldView = document.getElementById('widok-' + aktywnaZakladkaId);
    const newView = document.getElementById('widok-' + nazwa);

    tabOrderUcznia.forEach(id => {
        const btn = document.getElementById('tab-uczen-' + id);
        if(btn) {
            if (id === nazwa) btn.classList.add('active');
            else btn.classList.remove('active');
        }
    });

    if (oldView) {
        oldView.classList.remove('anim-slide-in-right', 'anim-slide-in-left', 'animate-fade-in');
        oldView.classList.add(direction === 'right' ? 'anim-slide-out-left' : 'anim-slide-out-right');
    }

    setTimeout(() => {
        if (oldView) {
            ukryjEkran('widok-' + aktywnaZakladkaId);
            oldView.classList.remove('anim-slide-out-left', 'anim-slide-out-right');
        }
        if (newView) {
            pokazEkran('widok-' + nazwa, 'flex');
            newView.classList.remove('anim-slide-out-left', 'anim-slide-out-right', 'animate-fade-in');
            newView.classList.add(direction === 'right' ? 'anim-slide-in-right' : 'anim-slide-in-left');
        }
        aktywnaZakladkaId = nazwa;
        
        setTimeout(() => {
            isTabAnimating = false;
            if (nazwa === 'start') {
                przeliczStatusStreaka();
            }
        }, 300);

        if (nazwa === 'glosowania') { localStorage.setItem('posm_last_seen_ankiety', terazDataString()); renderujWidokStart(); }
        if (nazwa === 'propozycje') { localStorage.setItem('posm_last_seen_propozycje', terazDataString()); renderujWidokStart(); }
        window.scrollTo({top: 0, behavior: 'smooth'});
    }, 280); 
};

async function synchronizujTokenFCM(wymusProsbe = false) {
    if (!zalogowanyUid || !messaging) return null;
    const maJakikolwiekPush = ustawieniaPush.ulubione || ustawieniaPush.ankiety || ustawieniaPush.propozycje;
    if (!maJakikolwiekPush && !wymusProsbe) return null;

    try {
        if (!('Notification' in window)) return null;
        let permission = Notification.permission;
        if (permission === 'default' && wymusProsbe) {
            permission = await Notification.requestPermission();
        }
        if (permission !== 'granted') return null;

        const swReg = await navigator.serviceWorker.ready;
        const token = await messaging.getToken({
            vapidKey: VAPID_KEY,
            serviceWorkerRegistration: swReg
        });

        if (token) {
            await db.ref(`uczniowie/${zalogowanyUid}/fcm_token`).set(token);
            const tokenKey = token.slice(-24).replace(/[.#$[\]/]/g, '_');
            await db.ref(`uczniowie/${zalogowanyUid}/fcm_tokens/${tokenKey}`).set({
                token: token,
                updated: Date.now()
            });
            return token;
        }
    } catch (err) {}
    return null;
}

function uruchomAnimacjePowitania(daneUcznia, callback) {
    const ep = document.getElementById('ekran-powitania');
    const imie = daneUcznia.imie_nazwisko ? daneUcznia.imie_nazwisko.split(' ')[0] : 'Uczniu';
    ep.innerHTML = `
        <div class="flex flex-col items-center justify-center h-full w-full relative">
            <h1 id="tekst-powitania" class="text-4xl sm:text-5xl font-black text-white text-glow opacity-0 transition-all duration-1000 transform translate-y-4 tracking-tight absolute">Cześć, ${ucieczkaHtml(imie)}</h1>
            <div id="loader-kontener" class="w-48 h-[2px] bg-white/10 rounded-full overflow-hidden opacity-0 absolute transition-opacity duration-700">
                <div class="h-full bg-white w-0" id="powitanie-bar" style="transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1);"></div>
            </div>
        </div>
    `;
    pokazEkran('ekran-powitania');
    setTimeout(() => { document.getElementById('tekst-powitania')?.classList.remove('opacity-0', 'translate-y-4'); }, 100);
    setTimeout(() => { document.getElementById('tekst-powitania')?.classList.add('opacity-0', '-translate-y-4'); }, 1800);
    setTimeout(() => {
        document.getElementById('loader-kontener')?.classList.remove('opacity-0');
        setTimeout(() => { const b = document.getElementById('powitanie-bar'); if(b) b.style.width = '100%'; }, 100);
    }, 2400);
    setTimeout(() => {
        ep.classList.add('opacity-0');
        setTimeout(() => { ukryjEkran('ekran-powitania'); ep.classList.remove('opacity-0'); ep.innerHTML = ''; callback(); }, 600);
    }, 4000);
}

window.zalogujUcznia = async function() {
    const loginWpisany = usunPolskieZnaki(document.getElementById('login-input').value.trim()).replace(/[-\s]+/g, '.').replace(/\.+/g, '.');
    const hasloWpisane = document.getElementById('haslo-input').value.trim();
    if (!loginWpisany || !hasloWpisane) { pokazAlert("Uwaga", "Wpisz login oraz hasło."); return; }

    db.ref('uczniowie').once('value', async snap => {
        const uczniowie = snap.val() || {};
        let znUid = null, znDane = null;
        for (const [uid, u] of Object.entries(uczniowie)) {
            if (!u || !u.imie_nazwisko) continue;
            const logKrotki = wygenerujLoginZImienia(u.imie_nazwisko);
            const logBazy = u.login ? usunPolskieZnaki(u.login).replace(/[-\s]+/g, '.').replace(/\.+/g, '.') : logKrotki;
            if (loginWpisany === logBazy || loginWpisany === logKrotki) { znUid = uid; znDane = u; break; }
        }
        if (!znUid) { pokazAlert("Błąd logowania", "Nie znaleziono konta."); return; }
        
        const hashedWpisane = await sha256(hasloWpisane);
        if (znDane.zmieniono_haslo === true) {
            if (String(znDane.haslo) !== hashedWpisane) { pokazAlert("Błąd logowania", "Błędne hasło."); return; }
        } else {
            if (String(znDane.haslo || 'posm123') !== hasloWpisane) { pokazAlert("Błąd logowania", "Błędne hasło (startowe)."); return; }
        }
        
        if (!znDane.kod_znajomego) {
            znDane.kod_znajomego = String(Math.floor(100000000 + Math.random() * 900000000)).replace(/(.{3})/g, '$1 ').trim();
            db.ref('uczniowie/' + znUid + '/kod_znajomego').set(znDane.kod_znajomego).catch(e => console.log(e));
        }
        if (!znDane.ustawienia_prywatnosci) {
            znDane.ustawienia_prywatnosci = { pokazuj_sale: true, pokazuj_w_rankingu: false };
            db.ref('uczniowie/' + znUid + '/ustawienia_prywatnosci').set(znDane.ustawienia_prywatnosci).catch(e=>console.log(e));
        }
        
        sprawdzMiesiecznyBonusZamrozenia(znUid, znDane);
        zalogowanyUid = znUid; zalogowanyUczen = znDane; czyStreakBylAnimowany = false;
        ulubioneSale = znDane.ulubione ? Object.values(znDane.ulubione).filter(Boolean) : [];
        ustawieniaPush = znDane.powiadomienia || { ulubione: false, ankiety: false, propozycje: false };

        if (znDane.zmieniono_haslo !== true) {
            ukryjEkran('ekran-logowania'); pokazEkran('ekran-zmiany-hasla');
        } else {
            ukryjEkran('ekran-logowania');
            localStorage.setItem('posm_uczen_uid', zalogowanyUid); 
            uruchomAnimacjePowitania(znDane, () => { uruchomWidokTablicy(); sprawdzUprawnieniaSamorzadu(); });
        }
    });
};

window.zapiszNoweHaslo = async function() {
    const h1 = document.getElementById('nowe-haslo-1').value.trim(), h2 = document.getElementById('nowe-haslo-2').value.trim();
    if (h1.length < 4) { pokazAlert("Uwaga", "Minimum 4 znaki."); return; }
    if (h1 === String(zalogowanyUczen.haslo || '') || h1.toLowerCase() === 'posm123') { pokazAlert("Uwaga", "Hasło musi różnić się od startowego."); return; }
    if (h1 !== h2) { pokazAlert("Uwaga", "Hasła nie są identyczne."); return; }

    const hashedHaslo = await sha256(h1);
    db.ref('uczniowie/' + zalogowanyUid).update({ login: wygenerujLoginZImienia(zalogowanyUczen.imie_nazwisko), haslo: hashedHaslo, zmieniono_haslo: true }).then(() => {
        zalogowanyUczen.haslo = hashedHaslo; zalogowanyUczen.zmieniono_haslo = true;
        localStorage.setItem('posm_uczen_uid', zalogowanyUid);
        ukryjEkran('ekran-zmiany-hasla');
        uruchomAnimacjePowitania(zalogowanyUczen, () => { uruchomWidokTablicy(); sprawdzUprawnieniaSamorzadu(); });
    }).catch(err => pokazAlert("Błąd bazy", err.message));
};

window.wylogujUcznia = function() { localStorage.removeItem('posm_uczen_uid'); location.reload(); };

window.addEventListener('DOMContentLoaded', () => {
    const zUid = localStorage.getItem('posm_uczen_uid');
    if (zUid) {
        ukryjEkran('ekran-logowania');
        db.ref('uczniowie/' + zUid).once('value', snap => {
            const dane = snap.val();
            if (dane && dane.zmieniono_haslo === true) {
                if (!dane.kod_znajomego) {
                    dane.kod_znajomego = String(Math.floor(100000000 + Math.random() * 900000000)).replace(/(.{3})/g, '$1 ').trim();
                    db.ref('uczniowie/' + zUid + '/kod_znajomego').set(dane.kod_znajomego).catch(e=>console.log(e));
                }
                if (!dane.ustawienia_prywatnosci) {
                    dane.ustawienia_prywatnosci = { pokazuj_sale: true, pokazuj_w_rankingu: false };
                    db.ref('uczniowie/' + zUid + '/ustawienia_prywatnosci').set(dane.ustawienia_prywatnosci).catch(e=>console.log(e));
                }
                sprawdzMiesiecznyBonusZamrozenia(zUid, dane);
                zalogowanyUid = zUid; zalogowanyUczen = dane; 
                ulubioneSale = dane.ulubione ? Object.values(dane.ulubione).filter(Boolean) : []; 
                ustawieniaPush = dane.powiadomienia || { ulubione: false, ankiety: false, propozycje: false };
                uruchomAnimacjePowitania(dane, () => { uruchomWidokTablicy(); sprawdzUprawnieniaSamorzadu(); });
            } else { pokazEkran('ekran-logowania'); }
        });
    } else { pokazEkran('ekran-logowania'); }
});

window.kopiujMojKod = function() {
    const el = document.getElementById('moj-kod-znajomego');
    if (!el || !navigator.clipboard) return;
    navigator.clipboard.writeText(el.innerText.trim()).then(() => {
        pokazAlert("Skopiowano kod", "Twój kod znajomego został skopiowany do schowka.");
    });
};

function odswiezDaneProfiluUI() {
    try {
        const i1 = zalogowanyUczen.instrument || '-';
        const i2 = (zalogowanyUczen.instrument2 || zalogowanyUczen.instrument_2 || zalogowanyUczen.drugi_instrument || '').trim();
        const czesciImienia = (zalogowanyUczen.imie_nazwisko || 'Uczeń').split(' ');
        const krotkaNazwa = sformatujImieINazwiskoKropka(zalogowanyUczen.imie_nazwisko);
        
        document.getElementById('nav-uczen-info').innerText = krotkaNazwa + ' (' + (zalogowanyUczen.klasa || '-') + ')';
        document.getElementById('start-powitanie').innerText = czesciImienia[0];
        document.getElementById('start-klasa').innerText = (zalogowanyUczen.rola === 'nauczyciel' || zalogowanyUczen.rola === 'pracownik' || zalogowanyUczen.rola === 'administracja' || zalogowanyUczen.rola === 'obsluga') ? 'Pracownik szkoły' : 'Klasa ' + (zalogowanyUczen.klasa || '-');
        
        const startAvatarBox = document.getElementById('start-avatar-box');
        if (startAvatarBox) startAvatarBox.innerHTML = wyrenderujWnetrzeAvataru(zalogowanyUczen, 'text-xl sm:text-2xl');

        const odznakiKont = document.getElementById('start-odznaki-kontener');
        const odznakiLista = document.getElementById('start-odznaki-lista');
        const mojeOdznaki = pobierzTabliceOdznak(zalogowanyUczen);
        if (odznakiKont && odznakiLista) {
            if (mojeOdznaki.length > 0) {
                pokazEkran('start-odznaki-kontener', 'flex');
                odznakiLista.innerHTML = mojeOdznaki.map((odz, idx) => `
                    <div onclick="otworzSzczegolyOdznaki('${zalogowanyUid}', ${idx})" class="badge-chip">
                        <span class="text-base leading-none">${ucieczkaHtml(odz.ikona)}</span>
                        <span>${ucieczkaHtml(odz.tytul)}</span>
                    </div>
                `).join('');
            } else {
                ukryjEkran('start-odznaki-kontener');
            }
        }

        const i1L = i1.toLowerCase();
        const czyPrzedmiot = i1L.includes('dyrygentur') || i1L.includes('lutnictw') || i1L.includes('kompozycj');
        const lbl = document.getElementById('label-instr-1');
        if (lbl) lbl.innerText = czyPrzedmiot ? 'Przedmiot główny' : 'Główny instrument';

        document.getElementById('start-instr-1').innerText = i1;
        document.getElementById('start-instr-2').innerText = i2 ? i2 : 'Brak';
        
        const mk = document.getElementById('moj-kod-znajomego');
        const imgQr = document.getElementById('img-qr-kod');
        if(mk && imgQr) {
            const samKod = String(zalogowanyUczen.kod_znajomego || '123456789').replace(/\s/g, '');
            mk.innerText = samKod.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
            imgQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${samKod}&bgcolor=ffffff`;
        }
        przeliczStatusStreaka();
    } catch (e) {}
}

function pobierzPoniedzialekTygodniaStr() {
    const teraz = new Date();
    const dzien = teraz.getDay();
    const diff = teraz.getDate() - dzien + (dzien === 0 ? -6 : 1);
    const pon = new Date(teraz.getFullYear(), teraz.getMonth(), diff);
    return formatujDateYMD(pon) + ' 00:00:00';
}

function odswiezStatystykiTygodniowe() {
    const startTygodnia = pobierzPoniedzialekTygodniaStr();
    db.ref('statystyki_logi').orderByChild('czas').startAt(startTygodnia).once('value', snap => {
        const logi = snap.val() ? Object.values(snap.val()) : [];
        przeliczMinutyTygodnioweZLogow(logi);
    }).catch(() => {
        db.ref('statystyki_logi').limitToLast(1500).once('value', snap => {
            const all = snap.val() ? Object.values(snap.val()) : [];
            przeliczMinutyTygodnioweZLogow(all.filter(l => l.czas && l.czas >= startTygodnia));
        });
    });
}

function przeliczMinutyTygodnioweZLogow(logi) {
    const aktywne = {};
    const mapa = {};
    logi.forEach(l => {
        const ms = parsowacCzas(l.czas);
        if (l.akcja === 'WOLNA') {
            if (aktywne[l.sala] && !l.auto_reset && !(l.kto && l.kto.includes('automatyczny'))) {
                const dt = (ms - aktywne[l.sala].czas) / 60000;
                if (dt >= 1 && dt <= 480) {
                    const czysteImie = (aktywne[l.sala].kto || '').split('(')[0].trim();
                    if (czysteImie) mapa[czysteImie] = (mapa[czysteImie] || 0) + dt;
                }
            }
            delete aktywne[l.sala];
        } else if (l.akcja === 'ZAJĘTA') {
            aktywne[l.sala] = { czas: ms, kto: l.kto || '' };
        }
    });
    minutyTygodnioweMapa = mapa;
    renderujPodiumTygodnia();
}

function pobierzMinutyTygodnioweUcznia(daneUcznia) {
    if (!daneUcznia || !daneUcznia.imie_nazwisko) return 0;
    const imieNazw = daneUcznia.imie_nazwisko.trim();
    let zLogow = Math.round(minutyTygodnioweMapa[imieNazw] || 0);
    const dzisStr = formatujDateYMD(new Date());
    const czyMinutyZDzis = (daneUcznia.ostatnia_aktywnosc === dzisStr || daneUcznia.data_dzisiejszych_minut === dzisStr);
    const dzisMin = czyMinutyZDzis ? (Number(daneUcznia.dzisiejsze_minuty) || 0) : 0;
    return Math.max(zLogow, dzisMin);
}

function wyrenderujWierszPodiumHtml(item, miejsce, czyDolnyWiersz = false) {
    const isMe = (item.uid === zalogowanyUid);
    const nazwa = sformatujImieINazwiskoKropka(item.u.imie_nazwisko);
    const instr = item.u.instrument || '';
    
    const h = Math.floor(item.minuty / 60);
    const m = item.minuty % 60;
    const czasTxt = h > 0 ? `${h}h ${m}m` : `${m} min`;

    let znaczekMiejsca = miejsce
        ? `<span class="w-7 text-center text-xs font-extrabold text-zinc-500">#${miejsce}</span>`
        : `<span class="w-7 text-center text-xs font-extrabold text-indigo-300">Ty</span>`;
    let stylWiersza = isMe ? 'border-indigo-500/40 bg-indigo-500/10' : 'border-white/5 bg-zinc-900/40';

    if (miejsce === 1) {
        znaczekMiejsca = `<span class="w-7 text-center text-base leading-none">🥇</span>`;
        if (!isMe) stylWiersza = 'border-yellow-400/30 bg-yellow-500/5';
    } else if (miejsce === 2) {
        znaczekMiejsca = `<span class="w-7 text-center text-base leading-none">🥈</span>`;
        if (!isMe) stylWiersza = 'border-zinc-400/25 bg-zinc-800/40';
    } else if (miejsce === 3) {
        znaczekMiejsca = `<span class="w-7 text-center text-base leading-none">🥉</span>`;
        if (!isMe) stylWiersza = 'border-amber-600/25 bg-amber-950/20';
    }

    const dopisekPoza = (!miejsce && czyDolnyWiersz) ? ' • poza tabelą' : '';

    return `
    <div class="px-3.5 py-2.5 rounded-xl border ${stylWiersza} flex items-center justify-between gap-3 transition-colors">
        <div class="flex items-center gap-3 min-w-0">
            ${znaczekMiejsca}
            <div class="w-8 h-8 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center overflow-hidden shrink-0 text-[11px] font-bold text-white">
                ${wyrenderujWnetrzeAvataru(item.u, 'text-[11px]')}
            </div>
            <div class="flex items-center gap-2 min-w-0 flex-wrap">
                <span class="text-xs sm:text-sm font-bold ${isMe ? 'text-indigo-300' : 'text-white'}">${ucieczkaHtml(nazwa)}${isMe ? ' (Ty)' : ''}${dopisekPoza}</span>
                ${instr ? `<span class="text-[10px] text-zinc-400 bg-white/5 px-1.5 py-0.5 rounded border border-white/5 hidden sm:inline-block">${ucieczkaHtml(instr)}</span>` : ''}
            </div>
        </div>
        <span class="text-xs font-black text-emerald-300 shrink-0">${czasTxt}</span>
    </div>`;
}

function renderujPodiumTygodnia() {
    const kon = document.getElementById('podium-tygodnia-render');
    if (!kon) return;

    const kandydaci = [];
    Object.entries(pelnaBazaUczniow).forEach(([uid, u]) => {
        if (!u || !u.imie_nazwisko) return;
        const zgoda = u.ustawienia_prywatnosci && u.ustawienia_prywatnosci.pokazuj_w_rankingu === true;
        if (!zgoda) return;
        const minuty = pobierzMinutyTygodnioweUcznia(u);
        kandydaci.push({ uid, u, minuty });
    });

    kandydaci.sort((a, b) => {
        if (b.minuty !== a.minuty) return b.minuty - a.minuty;
        return (Number(b.u.streak) || 0) - (Number(a.u.streak) || 0);
    });

    const top5 = kandydaci.slice(0, 5);
    const czyJestemWTop5 = top5.some(k => k.uid === zalogowanyUid);
    const mojIndexWKandydatach = kandydaci.findIndex(k => k.uid === zalogowanyUid);
    const mojeMiejsce = mojIndexWKandydatach !== -1 ? (mojIndexWKandydatach + 1) : null;

    let html = '';
    if (top5.length === 0) {
        html += `<div class="text-xs text-zinc-500 text-center py-3">Brak osób w TOP 5. Możesz dołączyć do rankingu w ustawieniach prywatności.</div>`;
    } else {
        html += top5.map((item, idx) => wyrenderujWierszPodiumHtml(item, idx + 1, false)).join('');
    }

    if (!czyJestemWTop5 && zalogowanyUczen) {
        const mojeMinuty = pobierzMinutyTygodnioweUcznia(zalogowanyUczen);
        const mojObiekt = { uid: zalogowanyUid, u: zalogowanyUczen, minuty: mojeMinuty };
        html += `
            <div class="pt-2 mt-1 border-t border-dashed border-white/15 flex flex-col gap-1">
                <span class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-1">Twój czas w tym tygodniu</span>
                ${wyrenderujWierszPodiumHtml(mojObiekt, mojeMiejsce, true)}
            </div>
        `;
    }

    kon.innerHTML = html;
}

function uruchomWidokTablicy() {
    synchronizujTokenFCM(false);
    window.scrollTo(0, 0); 
    try {
        zastosujOgraniczeniaKonta();
        aktualizujTogglyPush();
        odswiezDaneProfiluUI(); 
        generujTabliceKlasyczna(); 
        renderujTabliceFizyczna(); 
        renderujUlubione();
        nasluchujZmianSal(); 
        nasluchujAnkietIPropozycji();
        odswiezStatystykiTygodniowe();

        db.ref('zamrozone_dni_szkoly').on('value', snap => {
            zamrozoneDniSzkoly = snap.val() || {};
            try { przeliczStatusStreaka(); } catch(e) {}
            try { renderujZamrozoneDniSzkolyPiotr(); } catch(e) {}
            if (!trwaAnimacjaZaczepki) { try { renderujZnajomych(); } catch(e) {} }
        });
        
        db.ref('uczniowie').on('value', snap => {
            pelnaBazaUczniow = snap.val() || {};
            if (zalogowanyUid && pelnaBazaUczniow[zalogowanyUid]) {
                zalogowanyUczen = pelnaBazaUczniow[zalogowanyUid];
                try { odswiezDaneProfiluUI(); } catch(e) {}
            }
            if (zalogowanyUczen && zalogowanyUczen.rola === 'samorzad') {
                if (typeof renderujAnkietyZarzadzanie === 'function') renderujAnkietyZarzadzanie();
                if (typeof renderujPropozycjeZarzadzanie === 'function') renderujPropozycjeZarzadzanie();
            }
            if (!trwaAnimacjaZaczepki) { try { renderujZnajomych(); } catch(e) {} }
            try { renderujPodiumTygodnia(); } catch(e) {}
            try {
                generujTabliceKlasyczna();
                if (obecnaWizualizacja === 'fizyczna') renderujTabliceFizyczna();
                ustawFiltr(aktywnyFiltr);
            } catch(e) {}
        });
        
        db.ref('znajomi/' + zalogowanyUid).on('value', snap => {
            mojeZnajomosci = snap.val() || { akceptowani: {}, zaproszenia: {}, zaproszenia_wyslane: {} };
            if (!trwaAnimacjaZaczepki) { try { renderujZnajomych(); } catch(e) {} }
            try {
                generujTabliceKlasyczna();
                if (obecnaWizualizacja === 'fizyczna') renderujTabliceFizyczna();
                ustawFiltr(aktywnyFiltr);
            } catch(e) {}
        });
        
        db.ref('zaczepki/' + zalogowanyUid).on('child_added', snap => {
            try {
                const data = snap.val();
                if (data && Date.now() - data.czas < 180000) { 
                    if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
                    pokazOdebranaZaczepkeDuo(data);
                }
                snap.ref.remove();
            } catch (e) {}
        });

        setInterval(() => {
            if (!trwaAnimacjaZaczepki && aktywnaZakladkaId === 'znajomi') {
                try { renderujZnajomych(); } catch(e) {}
            }
        }, 30000);
    } catch (globalError) {}

    aktywnaZakladkaId = 'start';
    pokazEkran('ekran-glowny', 'flex');
}
