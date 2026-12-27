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
const saleDoLicznikaWolnych = saleIIst.concat(saleIst, saleJazz, saleInne);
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

const tabOrderUcznia = ['start', 'salki', 'glosowania', 'propozycje', 'panel-samorzadu'];
let aktywnaZakladkaId = 'start';
let isTabAnimating = false;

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
        if (domyslnyConfirmCallback) domyslnyConfirmCallback();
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

function czyKontoToPracownik(u) {
    if (!u) return false;
    const rola = String(u.rola || '').toLowerCase().trim();
    const klasa = String(u.klasa || '').toLowerCase().trim();
    if (rola === 'uczen' || rola === 'samorzad' || klasa.includes('a') || klasa.includes('b')) return false;
    return ['nauczyciel', 'pracownik', 'administracja', 'obsluga', 'gosc'].includes(rola) ||
           klasa.includes('nauczyciel') || klasa.includes('pracownik') || klasa.includes('obsług') || klasa.includes('obslug') || klasa.includes('gość') || klasa.includes('gosc');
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
    if (nazwa === aktywnaZakladkaId || isTabAnimating) return;

    const oldIdx = tabOrderUcznia.indexOf(aktywnaZakladkaId);
    const newIdx = tabOrderUcznia.indexOf(nazwa);
    const direction = newIdx > oldIdx ? 'right' : 'left';

    isTabAnimating = true;
    const oldView = document.getElementById('widok-' + aktywnaZakladkaId);
    const newView = document.getElementById('widok-' + nazwa);

    tabOrderUcznia.forEach(id => {
        const btn = document.getElementById('tab-uczen-' + id);
        if (btn) {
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
        setTimeout(() => { isTabAnimating = false; }, 300);
        window.scrollTo({top: 0, behavior: 'smooth'});
    }, 280);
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
        setTimeout(() => { const b = document.getElementById('powitanie-bar'); if (b) b.style.width = '100%'; }, 100);
    }, 2400);
    setTimeout(() => {
        ep.classList.add('opacity-0');
        setTimeout(() => { ukryjEkran('ekran-powitania'); ep.classList.remove('opacity-0'); ep.innerHTML = ''; callback(); }, 600);
    }, 4000);
}

function komunikatBleduLogowania(err) {
    const kod = (err && err.code) || '';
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

window.zalogujUcznia = async function() {
    if (logowanieWToku) return;
    const login = usunPolskieZnaki(document.getElementById('login-input').value).replace(/[-\s]+/g, '.').replace(/\.+/g, '.');
    const haslo = document.getElementById('haslo-input').value.trim();
    if (!login || !haslo) { pokazAlert("Uwaga", "Wpisz login oraz hasło."); return; }

    logowanieWToku = true;
    try {
        const wynik = await auth.signInWithEmailAndPassword(login + DOMENA_LOGINU, haslo);
        document.getElementById('haslo-input').value = '';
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
    if (/^\d{9}$/.test(h1)) { pokazAlert("Uwaga", "Hasło nie może być 9-cyfrowym kodem, takim jak hasło startowe."); return; }
    if (h1 !== h2) { pokazAlert("Uwaga", "Hasła nie są identyczne."); return; }
    try {
        await zapiszHasloWFirebase(h1);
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

function odswiezDaneProfiluUI() {
    try {
        const i1 = zalogowanyUczen.instrument || '-';
        const i2 = (zalogowanyUczen.instrument2 || zalogowanyUczen.instrument_2 || zalogowanyUczen.drugi_instrument || '').trim();
        const krotkaNazwa = sformatujImieINazwiskoKropka(zalogowanyUczen.imie_nazwisko);

        document.getElementById('nav-uczen-info').innerText = krotkaNazwa + ' (' + (zalogowanyUczen.klasa || '-') + ')';
        document.getElementById('start-powitanie').innerText = (zalogowanyUczen.imie_nazwisko || 'Uczeń').split(' ')[0];
        document.getElementById('start-klasa').innerText = (zalogowanyUczen.rola === 'gosc') ? 'Gość' : ((zalogowanyUczen.rola === 'nauczyciel' || zalogowanyUczen.rola === 'pracownik' || zalogowanyUczen.rola === 'administracja' || zalogowanyUczen.rola === 'obsluga') ? 'Pracownik szkoły' : 'Klasa ' + (zalogowanyUczen.klasa || '-'));

        const startAvatarBox = document.getElementById('start-avatar-box');
        if (startAvatarBox) {
            const inicjaly = (zalogowanyUczen.imie_nazwisko || 'U').trim().split(/\s+/);
            startAvatarBox.innerHTML = `<span class="text-xl sm:text-2xl font-black text-white select-none">${ucieczkaHtml((inicjaly[0].charAt(0) + (inicjaly[1] ? inicjaly[1].charAt(0) : '')).toUpperCase())}</span>`;
        }

        const i1L = i1.toLowerCase();
        const czyPrzedmiot = i1L.includes('dyrygentur') || i1L.includes('lutnictw') || i1L.includes('kompozycj');
        const lbl = document.getElementById('label-instr-1');
        if (lbl) lbl.innerText = czyPrzedmiot ? 'Przedmiot główny' : 'Główny instrument';

        document.getElementById('start-instr-1').innerText = i1;
        document.getElementById('start-instr-2').innerText = i2 ? i2 : 'Brak';
    } catch (e) {}
}

// ===== Powiadomienia o zwolnionych salach =====
// powiadomienia/{uid} = { token, sale: { s_<nr>: czas wygaśnięcia w ms } }. Wysyła je aplikacja portierni.
const CZASY_POWIADOMIEN = [[30, '30 min'], [60, '1 godz.'], [120, '2 godz.'], [180, '3 godz.']];
let mojePowiadomienia = {}, przesuniecieZegara = 0, wlaczaniePowiadomien = false, komunikacja = null;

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
    try {
        // Pytanie o zgodę musi paść od razu po kliknięciu, inaczej iOS je odrzuci.
        if (await Notification.requestPermission() !== 'granted') { pokazAlert("Powiadomienia", "Bez zgody nie możemy wysłać powiadomienia."); return; }
        const token = await pobierzTokenPowiadomien();
        const koniec = czasSerwera() + minuty * 60000, zmiany = {};
        numery.forEach(nr => { zmiany['s_' + nr] = koniec; });
        await zapiszPowiadomienia(token, zmiany);
    } catch (err) {
        pokazAlert("Powiadomienia", "Nie udało się włączyć powiadomień. Sprawdź internet i spróbuj ponownie.");
    } finally { wlaczaniePowiadomien = false; }
};

window.wylaczPowiadomienia = function(numery) {
    const zmiany = {};
    numery.forEach(nr => { zmiany['s_' + nr] = 0; });
    return zapiszPowiadomienia(mojePowiadomienia.token, zmiany).catch(() => pokazAlert("Powiadomienia", "Nie udało się wyłączyć powiadomień."));
};
window.wlaczPowiadomieniaSali = minuty => wlaczPowiadomienia([wybranaSalaModal], minuty);
window.wylaczPowiadomieniaSali = () => wylaczPowiadomienia([wybranaSalaModal]);
window.wlaczPowiadomieniaUlubionych = minuty => wlaczPowiadomienia(ulubioneSale.slice(), minuty);
window.wylaczPowiadomieniaUlubionych = () => wylaczPowiadomienia(ulubioneSale.slice());

function przyciskiPowiadomien(funkcja) {
    return `<div class="grid grid-cols-4 gap-2">${CZASY_POWIADOMIEN.map(([min, opis]) =>
        `<button type="button" onclick="${funkcja}(${min})" class="btn-classic-secondary py-2.5 rounded-xl font-bold text-xs">${opis}</button>`).join('')}</div>`;
}
function wlaczonePowiadomienia(tekst, funkcja) {
    return `<div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
        <span class="text-xs font-bold text-emerald-300">${tekst}</span>
        <button type="button" onclick="${funkcja}()" class="btn-classic-secondary px-3 py-2 rounded-lg text-xs font-bold shrink-0">Wyłącz</button></div>`;
}

function renderujPowiadomienia() {
    const ulub = document.getElementById('powiadomienia-ulubione');
    if (ulub) {
        const konce = ulubioneSale.map(koniecPowiadomien).filter(Boolean);
        ulub.innerHTML = konce.length
            ? wlaczonePowiadomienia(`Damy Ci znać do ${godzinaZ(Math.max(...konce))}${konce.length < ulubioneSale.length ? ` (sale: ${konce.length} z ${ulubioneSale.length})` : ''}`, 'wylaczPowiadomieniaUlubionych')
            : '<p class="text-xs font-semibold text-zinc-400 mb-2">Daj znać, gdy któraś się zwolni, przez najbliższe:</p>' + przyciskiPowiadomien('wlaczPowiadomieniaUlubionych');
    }
    const modal = document.getElementById('powiadomienia-sala');
    if (modal && wybranaSalaModal) {
        const koniec = koniecPowiadomien(wybranaSalaModal);
        modal.innerHTML = koniec
            ? wlaczonePowiadomienia(`Damy Ci znać do ${godzinaZ(koniec)}`, 'wylaczPowiadomieniaSali')
            : przyciskiPowiadomien('wlaczPowiadomieniaSali');
    }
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
        odswiezDaneProfiluUI();
        generujTabliceKlasyczna();
        renderujTabliceFizyczna();
        renderujUlubione();
        nasluchujZmianSal();
        nasluchujPowiadomien();
        nasluchujAnkietIPropozycji();
        renderujZgodyUcznia();

        // Pełną listę kont może pobrać tylko samorząd; pozostali widzą wyłącznie własny profil.
        const czySamorzad = zalogowanyUczen.rola === 'samorzad' && !czyKontoToPracownik(zalogowanyUczen);
        db.ref('uczniowie/' + zalogowanyUid).on('value', snap => {
            const dane = snap.val();
            if (!dane) { wylogujUcznia(); return; }
            if ((dane.rola === 'samorzad') !== (zalogowanyUczen.rola === 'samorzad')) { location.reload(); return; }
            zalogowanyUczen = dane;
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

    aktywnaZakladkaId = 'start';
    pokazEkran('ekran-glowny', 'flex');
}

function renderujZgodyUcznia() {
    const kon = document.getElementById('start-lista-zgod');
    if (!kon) return;
    if (zalogowanyUczen && (zalogowanyUczen.rola === 'nauczyciel' || zalogowanyUczen.rola === 'pracownik' || zalogowanyUczen.rola === 'administracja' || zalogowanyUczen.rola === 'obsluga' || zalogowanyUczen.rola === 'gosc')) {
        kon.innerHTML = '<div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col gap-1"><span class="font-bold text-emerald-300">Nielimitowany dostęp</span><span class="text-xs text-zinc-300">Jako pracownik szkoły masz stały, nielimitowany dostęp do wszystkich sal.</span></div>';
        return;
    }
    const zgody = Object.values(wszystkieZgody).filter(z => z && z.uid === zalogowanyUid);
    if (zgody.length === 0) { kon.innerHTML = '<div class="text-xs text-zinc-500 py-2">Brak dodatkowych zgód weekendowych.</div>'; return; }
    kon.innerHTML = zgody.map(z => {
        const ter = z.typ === 'miesiac'
            ? `Cały miesiąc ${ucieczkaHtml(z.miesiac)} (${z.dni_miesiaca === 'sobota' ? 'Soboty' : (z.dni_miesiaca === 'niedziela' ? 'Niedziele' : 'Soboty i Niedziele')})`
            : ucieczkaHtml([z.data_sobota ? 'Sobota ' + z.data_sobota : null, z.data_niedziela ? 'Niedziela ' + z.data_niedziela : null].filter(Boolean).join(' oraz '));
        return `<div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
                <div class="text-xs font-bold text-emerald-300">${ter}</div>
                <div class="text-[11px] text-zinc-300 mt-0.5">Godziny: Sob <b>${ucieczkaHtml(z.sob_od)}–${ucieczkaHtml(z.sob_do)}</b> • Ndz <b>${ucieczkaHtml(z.ndz_od)}–${ucieczkaHtml(z.ndz_do)}</b></div>
            </div>
            <span class="emblem emblem-emerald shrink-0">Aktywna</span>
        </div>`;
    }).join('');
}

function renderujWidokStart() {
    const elWolne = document.getElementById('start-wolne-liczba');
    if (elWolne) {
        let wCount = 0;
        saleDoLicznikaWolnych.forEach(nr => { if (!aktualneStatusy[nr] || aktualneStatusy[nr] === 'WOLNA') wCount++; });
        elWolne.innerText = wCount;
    }
}

function nasluchujAnkietIPropozycji() {
    db.ref('samorzad_ankiety').on('value', snap => {
        wszystkieAnkiety = snap.val() || {};
        renderujAnkietyUcznia();
        if (zalogowanyUczen && zalogowanyUczen.rola === 'samorzad' && typeof renderujAnkietyZarzadzanie === 'function') renderujAnkietyZarzadzanie();
    });
    db.ref('samorzad_propozycje').on('value', snap => {
        wszystkiePropozycje = snap.val() || {};
        renderujPropozycjeUcznia();
        if (zalogowanyUczen && zalogowanyUczen.rola === 'samorzad' && typeof renderujPropozycjeZarzadzanie === 'function') renderujPropozycjeZarzadzanie();
    });
    db.ref('zgody_weekendowe').orderByChild('uid').equalTo(zalogowanyUid).on('value', snap => {
        wszystkieZgody = snap.val() || {};
        renderujZgodyUcznia();
    });
}

function renderujAnkietyUcznia() {
    const kon = document.getElementById('lista-ankiet-uczen');
    const b = document.getElementById('badge-ankiety-count');
    if (!kon) return;

    const lista = Object.entries(wszystkieAnkiety).map(e => Object.assign({ id: e[0] }, e[1])).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    const aktNie = lista.filter(a => a.aktywna !== false && (!a.glosy || a.glosy[zalogowanyUid] === undefined)).length;

    if (aktNie > 0 && b) { b.innerText = aktNie; b.classList.remove('hidden'); } else if (b) b.classList.add('hidden');
    if (lista.length === 0) { kon.innerHTML = '<div class="glass-panel p-8 text-center text-zinc-400 text-xs font-bold uppercase tracking-wider">Brak aktywnych głosowań</div>'; return; }

    kon.innerHTML = lista.map(ank => {
        const opc = Array.isArray(ank.opcje) ? ank.opcje : [], glosy = ank.glosy || {}, mG = glosy[zalogowanyUid], czyAkt = ank.aktywna !== false;
        const licz = opc.map(() => 0); let sum = 0;
        Object.values(glosy).forEach(idx => { if (licz[idx] !== undefined) { licz[idx]++; sum++; } });

        let opHtml = opc.map((t, idx) => {
            const ile = licz[idx] || 0, p = sum > 0 ? Math.round((ile / sum) * 100) : 0, czW = (mG === idx);
            if (mG !== undefined || !czyAkt) {
                return `<div class="relative overflow-hidden rounded-xl border ${czW ? 'border-indigo-500 bg-indigo-500/15' : 'border-white/10 bg-zinc-900/60'} p-3.5 mb-2.5"><div class="absolute inset-y-0 left-0 bg-indigo-500/25 transition-all duration-500" style="width: ${p}%;"></div><div class="relative flex justify-between items-center text-xs sm:text-sm gap-2"><span class="font-semibold text-white flex items-center gap-2 flex-wrap">${ucieczkaHtml(t)}${czW ? '<span class="emblem emblem-indigo">Twój głos</span>' : ''}</span><span class="font-bold text-indigo-300 shrink-0">${p}% (${ile})</span></div></div>`;
            }
            return `<button onclick="oddajGlosWAnkiecie('${ank.id}', ${idx})" class="w-full text-left rounded-xl border border-white/10 hover:border-indigo-500 bg-zinc-900/70 hover:bg-indigo-500/10 p-3.5 mb-2.5 transition-all flex justify-between items-center text-xs sm:text-sm font-semibold text-white"><span>${ucieczkaHtml(t)}</span><span class="emblem emblem-indigo shrink-0">Zagłosuj</span></button>`;
        }).join('');

        return `<div class="glass-panel p-5 sm:p-7"><div class="flex justify-between items-start gap-3 mb-2"><h3 class="text-base sm:text-lg font-bold text-white">${ucieczkaHtml(ank.tytul)}</h3>${czyAkt ? '<span class="emblem emblem-emerald"><span class="status-dot dot-emerald"></span>Aktywne</span>' : '<span class="emblem emblem-rose">Zakończone</span>'}</div>${ank.opis ? `<p class="text-xs sm:text-sm text-zinc-300 mb-4">${ucieczkaHtml(ank.opis)}</p>` : ''}<div class="mt-3">${opHtml}</div><div class="flex justify-between items-center text-[11px] text-zinc-400 mt-4 pt-3 border-t border-white/10"><span>Oddanych głosów: <b class="text-white">${sum}</b></span><span>${ank.czas || '-'}</span></div></div>`;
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
    db.ref().update({
        [`samorzad_propozycje/${id}`]: propozycja,
        [`propozycje_autorzy/${id}`]: { uid: zalogowanyUid, nazwa: autor }
    }).then(() => {
        document.getElementById('prop-tytul').value = '';
        document.getElementById('prop-opis').value = '';
        document.getElementById('prop-anonim').checked = false;
        zamknijModalNowejPropozycji();
    }).catch(() => pokazAlert("Błąd", "Nie udało się opublikować propozycji."));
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
    db.ref(`samorzad_propozycje/${id}/komentarze`).push(kom).then(() => { el.value = ''; }).catch(() => pokazAlert("Błąd", "Nie udało się dodać komentarza."));
};

function renderujPropozycjeUcznia() {
    const kon = document.getElementById('lista-propozycji-uczen');
    if (!kon) return;
    const lista = Object.entries(wszystkiePropozycje).map(e => Object.assign({ id: e[0] }, e[1])).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    if (lista.length === 0) { kon.innerHTML = '<div class="glass-panel p-8 text-center text-zinc-400 text-xs font-bold uppercase tracking-wider">Brak propozycji</div>'; return; }

    kon.innerHTML = lista.map(p => {
        const g = p.glosy || {}; let za = 0, pr = 0;
        Object.values(g).forEach(v => { if (v === 'za') za++; else if (v === 'przeciw') pr++; });
        const mG = g[zalogowanyUid], jG = mG !== undefined, st = p.status || 'Nowa';
        const em = st === 'Zaakceptowana' || st === 'W realizacji' ? 'emblem-emerald' : (st === 'Odrzucona' ? 'emblem-rose' : 'emblem-amber');
        const sZ = mG === 'za'
            ? 'bg-emerald-500 text-white cursor-default'
            : (jG ? 'text-zinc-500 cursor-not-allowed opacity-60' : 'text-emerald-300 hover:bg-emerald-500/15');
        const sP = mG === 'przeciw'
            ? 'bg-rose-500 text-white cursor-default'
            : (jG ? 'text-zinc-500 cursor-not-allowed opacity-60' : 'text-rose-300 hover:bg-rose-500/15');
        const komentyEntries = p.komentarze ? Object.entries(p.komentarze) : [];
        const isKomentyOpen = otwarteKomentarze.has(p.id);
        const isSamorzad = zalogowanyUczen && zalogowanyUczen.rola === 'samorzad';
        const isBanKom = zalogowanyUczen && zalogowanyUczen.ban_komentarze === true;

        return `
        <div class="glass-panel p-5 sm:p-7 flex flex-col gap-3">
            <div class="flex justify-between items-center pb-3 border-b border-white/10">
                <div class="flex items-center gap-2.5">
                    ${p.anonim
                        ? '<span class="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold">A</span><span class="text-sm font-bold text-indigo-300">Anonim</span>'
                        : `<span class="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-300 font-bold">${ucieczkaHtml((p.autor_prawdziwy || '?').charAt(0))}</span><span class="text-sm font-bold text-white">${ucieczkaHtml(p.autor_prawdziwy || 'Nieznany autor')}</span>`
                    }
                </div>
                <div class="text-right flex flex-col items-end">
                    <span class="emblem ${em} mb-1 block w-max">${ucieczkaHtml(st)}</span>
                    <span class="text-[10px] text-zinc-500">${p.czas || '-'}</span>
                </div>
            </div>
            <div>
                <h3 class="text-lg font-bold text-white mb-2">${ucieczkaHtml(p.tytul)}</h3>
                <p class="text-sm text-zinc-300 whitespace-pre-line leading-relaxed">${ucieczkaHtml(p.opis)}</p>
            </div>
            ${p.odpowiedz_admina ? `
            <div class="mt-2 p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 relative">
                <div class="absolute -top-2.5 left-4 px-2 bg-[#090d16] text-[10px] font-bold text-indigo-400 uppercase">Odpowiedź Samorządu</div>
                <p class="text-sm text-indigo-100 mt-1.5">${ucieczkaHtml(p.odpowiedz_admina)}</p>
            </div>` : ''}
            <div class="flex flex-wrap justify-between items-center gap-3 mt-2 pt-3 border-t border-white/10">
                <div class="inline-flex items-center rounded-xl border border-white/10 bg-white/5 overflow-hidden">
                    <button ${jG ? 'disabled' : `onclick="glosujNaPropozycje('${p.id}', 'za')"`} class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors border-r border-white/10 ${sZ}" title="Za">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
                        <span>${za}</span>
                    </button>
                    <button ${jG ? 'disabled' : `onclick="glosujNaPropozycje('${p.id}', 'przeciw')"`} class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors ${sP}" title="Przeciw">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                        <span>${pr}</span>
                    </button>
                </div>
                <button onclick="toggleKomentarze('${p.id}')" class="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1.5 px-3 py-1.5 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    <span>Komentarze (${komentyEntries.length})</span>
                </button>
            </div>
            ${isKomentyOpen ? `
            <div class="mt-2 flex flex-col gap-2.5 pt-3 border-t border-white/5 animate-fade-in">
                <div class="max-h-[250px] overflow-y-auto no-scrollbar flex flex-col gap-2 pr-1">
                    ${komentyEntries.length > 0 ? komentyEntries.map(([kId, k]) => `
                        <div class="bg-zinc-900/50 p-3 rounded-xl border border-white/5 text-xs">
                            <div class="flex justify-between items-center gap-2 mb-1">
                                <span class="font-bold text-emerald-300">${ucieczkaHtml(k.autor)}</span>
                                <div class="flex items-center gap-2">
                                    <span class="text-[9px] text-zinc-500">${k.czas}</span>
                                    ${isSamorzad ? `
                                        <button onclick="usunKomentarzSamorzad('${p.id}', '${kId}')" class="text-[10px] font-bold text-rose-400 hover:text-rose-300">Usuń</button>
                                        ${k.uid ? `<button onclick="ustawBanUcznia('${k.uid}', 'ban_komentarze', true)" class="text-[10px] font-bold text-amber-400 hover:text-amber-300">Ban</button>` : ''}
                                    ` : ''}
                                </div>
                            </div>
                            <p class="text-zinc-200 mt-1">${ucieczkaHtml(k.tresc)}</p>
                        </div>
                    `).join('') : '<p class="text-xs text-zinc-500 italic text-center py-2">Brak komentarzy. Bądź pierwszy!</p>'}
                </div>
                ${isBanKom
                    ? '<p class="text-xs text-rose-400 font-semibold text-center py-2 bg-rose-500/10 rounded-xl border border-rose-500/20">Masz zablokowaną możliwość komentowania.</p>'
                    : `<div class="flex gap-2 mt-1">
                        <input type="text" id="komentarz-input-${p.id}" onkeypress="if(event.key === 'Enter') wyslijKomentarz('${p.id}')" placeholder="Napisz komentarz..." class="input-classic flex-grow rounded-xl px-3 py-2 text-xs">
                        <button onclick="wyslijKomentarz('${p.id}')" class="btn-classic-primary px-4 py-2 rounded-xl text-xs font-bold">Wyślij</button>
                    </div>`
                }
            </div>` : ''}
        </div>`;
    }).join('');
}

function generujTabliceKlasyczna() {
    wypelnijGrupe('grid-IIst', saleIIst, 'IIst'); wypelnijGrupe('grid-Ist', saleIst, 'Ist');
    wypelnijGrupe('grid-jazz', saleJazz, 'jazz'); wypelnijGrupe('grid-inne', saleInne, 'inne');
    wypelnijGrupe('grid-klucze', saleKlucze, 'klucze');
}

function wypelnijGrupe(id, lista, kat) {
    const kon = document.getElementById(id); if (!kon) return;
    kon.innerHTML = lista.map(nr => `<div id="sala-${nr}" onclick="otworzModalSali('${nr}')" data-kategoria="${kat}" data-fortepian="${saleFortepian.includes(nr)}" class="${klasyKafelkaWgStatusu(aktualneStatusy[nr] || 'WOLNA')}">${wnetrzeKafelka(nr)}</div>`).join('');
}

function klasyKafelkaWgStatusu(status) {
    const base = "relative flex items-center justify-center p-2.5 h-14 sm:h-16 rounded-2xl font-bold text-sm sm:text-base cursor-pointer hover:scale-105 transition-all border shadow-sm ";
    if (status === 'ZAJĘTA') return base + "bg-rose-500/15 border-rose-500/35 text-rose-300 hover:bg-rose-500/25";
    if (status === 'ZABLOKOWANA') return base + "bg-purple-500/15 border-purple-500/35 text-purple-300 hover:bg-purple-500/25";
    return base + "bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25";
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

function wnetrzeKafelka(nr) {
    const dane = pelneDaneSal[nr];
    const kto = dane && typeof dane === 'object' ? dane.kto || '' : '';
    const isTeacher = kto.toLowerCase().includes('nauczyciel') || kto.toLowerCase().includes('pracownik');
    const sN = skrocNazweSali(nr);

    let wnetrze = '';
    if (ulubioneSale.includes(nr)) wnetrze += '<span class="absolute top-1.5 right-1.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400 shadow-sm"></span>';
    if (isTeacher) wnetrze += '<span class="absolute top-1.5 left-1.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white shadow-sm animate-pulse" title="Pracownik szkoły"></span>';
    wnetrze += `<span title="${ucieczkaHtml(nr)}">${sN}</span>`;
    return wnetrze;
}

window.zmienWizualizacje = function(typ) {
    obecnaWizualizacja = typ;
    const bK = document.getElementById('btn-wiz-klasyczna'), bF = document.getElementById('btn-wiz-fizyczna');
    if (typ === 'fizyczna') {
        bK.className = "px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:text-white hover:bg-white/5 transition-all w-1/2 md:w-auto text-center";
        bF.className = "px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white transition-all w-1/2 md:w-auto text-center";
        ukryjEkran('kontener-klasyczny'); pokazEkran('kontener-fizyczny');
        renderujTabliceFizyczna();
    } else {
        bF.className = "px-4 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:text-white hover:bg-white/5 transition-all w-1/2 md:w-auto text-center";
        bK.className = "px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white transition-all w-1/2 md:w-auto text-center";
        ukryjEkran('kontener-fizyczny'); pokazEkran('kontener-klasyczny');
    }
};

function renderujTabliceFizyczna() {
    const grid = document.getElementById('grid-fizyczny'); if (!grid) return;
    grid.innerHTML = '';
    UKLAD_TABLICY.forEach(rzad => {
        rzad.forEach(nr => {
            if (!nr) { grid.innerHTML += '<div class="h-10 sm:h-12 rounded-lg bg-transparent"></div>'; }
            else {
                const st = aktualneStatusy[nr] || 'WOLNA';
                let k = 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25';
                if (st === 'ZAJĘTA') k = 'bg-rose-500/15 border-rose-500/35 text-rose-300 hover:bg-rose-500/25';
                else if (st === 'ZABLOKOWANA') k = 'bg-purple-500/15 border-purple-500/35 text-purple-300 hover:bg-purple-500/25';
                const sN = skrocNazweSali(nr);

                let wnetrze = '';
                if (ulubioneSale.includes(nr)) wnetrze += '<span class="absolute top-1.5 right-1.5 w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-amber-400 shadow-sm"></span>';
                const kto = (pelneDaneSal[nr] && pelneDaneSal[nr].kto) ? pelneDaneSal[nr].kto.toLowerCase() : '';
                if (kto.includes('nauczyciel') || kto.includes('pracownik')) wnetrze += '<span class="absolute top-1.5 left-1.5 w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-white shadow-sm animate-pulse"></span>';
                wnetrze += `<span>${sN}</span>`;
                grid.innerHTML += `<div onclick="otworzModalSali('${nr}')" title="${ucieczkaHtml(nr)}" class="relative cursor-pointer flex items-center justify-center h-10 sm:h-12 rounded-lg border ${k} text-[11px] sm:text-xs font-bold transition-all hover:scale-105 shadow-sm">${wnetrze}</div>`;
            }
        });
    });
}

function renderujUlubione() {
    const sek = document.getElementById('sekcja-ulubione'), grid = document.getElementById('grid-ulubione');
    if (!sek || !grid) return;
    if (ulubioneSale.length === 0) { ukryjEkran('sekcja-ulubione'); return; }
    pokazEkran('sekcja-ulubione', 'block');
    renderujPowiadomienia();
    grid.innerHTML = ulubioneSale.map(nr => `<div id="ulub-sala-${nr}" onclick="otworzModalSali('${nr}')" class="${klasyKafelkaWgStatusu(aktualneStatusy[nr] || 'WOLNA')}">${wnetrzeKafelka(nr)}</div>`).join('');
}

window.ustawFiltr = function(filtr) {
    aktywnyFiltr = filtr;
    document.querySelectorAll('.filtr-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('btn-' + filtr)?.classList.add('active');
    wszystkieSale.forEach(nr => {
        const k = document.getElementById('sala-' + nr); if (!k) return;
        const st = aktualneStatusy[nr] || 'WOLNA', maF = k.dataset.fortepian === "true";
        if (filtr === 'wszystkie' || (filtr === 'wolne' && st === 'WOLNA') || (filtr === 'fortepian' && maF)) k.classList.remove('ukryta');
        else k.classList.add('ukryta');
    });
};

function nasluchujZmianSal() {
    db.ref('sale_aktualne').on('value', snap => {
        const dane = snap.val() || {};
        pelneDaneSal = dane;
        wszystkieSale.forEach(nr => {
            const dS = dane[nr], st = (typeof dS === 'string') ? dS : (dS && dS.status ? dS.status : 'WOLNA');
            aktualneStatusy[nr] = st;
            const k = document.getElementById('sala-' + nr);
            if (k) {
                const czyU = k.classList.contains('ukryta');
                k.className = klasyKafelkaWgStatusu(st); k.innerHTML = wnetrzeKafelka(nr);
                if (czyU) k.classList.add('ukryta');
            }
        });
        if (obecnaWizualizacja === 'fizyczna') renderujTabliceFizyczna();
        renderujUlubione();
        ustawFiltr(aktywnyFiltr);
        renderujWidokStart();
    });
}

window.otworzModalSali = function(nr) {
    wybranaSalaModal = nr;
    const tytulEl = document.getElementById('akcja-sala-tytul');
    if (tytulEl) {
        tytulEl.innerHTML = bezPrefiksuSala.includes(nr)
            ? `<span class="text-indigo-400">${ucieczkaHtml(nr)}</span>`
            : `Sala <span class="text-indigo-400">${ucieczkaHtml(nr)}</span>`;
    }
    document.getElementById('opis-usterki-input').value = '';
    const st = aktualneStatusy[nr] || 'WOLNA', sEl = document.getElementById('akcja-sala-status');

    if (st === 'WOLNA') sEl.innerHTML = '<span class="emblem emblem-emerald"><span class="status-dot dot-emerald"></span>Wolna</span>';
    else if (st === 'ZAJĘTA') sEl.innerHTML = '<span class="emblem emblem-rose"><span class="status-dot dot-rose"></span>Zajęta</span>';
    else sEl.innerHTML = `<span class="emblem emblem-purple"><span class="status-dot dot-purple"></span>${ucieczkaHtml((pelneDaneSal[nr] && pelneDaneSal[nr].kto) ? pelneDaneSal[nr].kto : 'Blokada')}</span>`;

    const b = document.getElementById('btn-toggle-ulubiona');
    if (ulubioneSale.includes(nr)) { b.className = "w-full mb-5 py-3.5 rounded-xl font-bold text-xs border border-amber-400/50 bg-amber-500/20 text-amber-200 transition-all"; b.innerText = 'Usuń z ulubionych'; }
    else { b.className = "btn-classic-primary w-full mb-5 py-3.5 rounded-xl font-bold text-xs"; b.innerText = 'Dodaj do ulubionych'; }
    renderujPowiadomienia();
    pokazEkran('modal-sala-uczen');
};

window.przelaczUlubionaSale = function() {
    if (!wybranaSalaModal || !zalogowanyUid) return;
    const i = ulubioneSale.indexOf(wybranaSalaModal);
    if (i > -1) {
        ulubioneSale.splice(i, 1);
        if (koniecPowiadomien(wybranaSalaModal)) wylaczPowiadomienia([wybranaSalaModal]);
    } else ulubioneSale.push(wybranaSalaModal);
    db.ref('uczniowie/' + zalogowanyUid + '/ulubione').set(ulubioneSale.length > 0 ? ulubioneSale : null);

    const b = document.getElementById('btn-toggle-ulubiona');
    if (ulubioneSale.includes(wybranaSalaModal)) {
        b.className = "w-full mb-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm border transition-all border-amber-400/50 bg-amber-500/20 text-amber-200";
        b.innerText = 'Usuń z ulubionych';
    } else {
        b.className = "btn-classic-primary w-full mb-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm";
        b.innerText = 'Dodaj do ulubionych';
    }
    generujTabliceKlasyczna(); if (obecnaWizualizacja === 'fizyczna') renderujTabliceFizyczna(); ustawFiltr(aktywnyFiltr); renderujUlubione();
};

window.wyslijZgloszenieUsterki = function() {
    const o = document.getElementById('opis-usterki-input').value.trim(); if (!o) return;
    db.ref('usterki_sal').push({ sala: wybranaSalaModal, opis: o, kto: `${zalogowanyUczen.imie_nazwisko} (${zalogowanyUczen.klasa || '-'})`, uid: zalogowanyUid, czas: terazDataString() }).then(() => {
        document.getElementById('opis-usterki-input').value = '';
        pokazAlert("Zgłoszenie wysłane", "Usterka została zarejestrowana i jest widoczna dla portierni oraz administracji.");
    });
};

window.zamknijModalSali = () => { ukryjEkran('modal-sala-uczen'); };

window.renderujAnkietyZarzadzanie = function() {
    const kon = document.getElementById('lista-ankiet-zarzadzanie');
    if (!kon) return;
    const lista = Object.entries(wszystkieAnkiety).map(e => Object.assign({ id: e[0] }, e[1])).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    if (lista.length === 0) { kon.innerHTML = '<p class="text-xs text-zinc-500 text-center py-4">Brak ankiet w systemie.</p>'; return; }

    kon.innerHTML = lista.map(a => {
        const czyAkt = a.aktywna !== false;
        const ileGlosow = a.glosy ? Object.keys(a.glosy).length : 0;
        return `
        <div class="p-4 bg-zinc-900/50 rounded-xl border border-white/5 flex flex-col gap-3 shadow-inner">
            <div class="flex justify-between items-start gap-2">
                <div>
                    <h4 class="font-bold text-white text-sm leading-tight">${ucieczkaHtml(a.tytul)}</h4>
                    <p class="text-[10px] text-zinc-500 mt-1">${a.czas || '-'} • Oddanych głosów: <b class="text-zinc-300">${ileGlosow}</b></p>
                </div>
                <span class="emblem ${czyAkt ? 'emblem-emerald' : 'emblem-rose'} shrink-0 text-[9px] px-2 py-1">${czyAkt ? 'Aktywna' : 'Zakończona'}</span>
            </div>
            <div class="flex flex-wrap gap-2 mt-1">
                <button onclick="otworzPodgladGlosowAnkiety('${a.id}')" class="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 font-bold text-xs border border-white/10 transition-colors">Kto głosował (${ileGlosow})</button>
                <button onclick="zmienStatusAnkiety('${a.id}', ${czyAkt})" class="flex-1 py-2 rounded-lg bg-indigo-500/15 text-indigo-300 font-bold text-xs hover:bg-indigo-500/25 transition-colors border border-indigo-500/20">${czyAkt ? 'Zakończ' : 'Wznów'}</button>
                <button onclick="usunAnkiete('${a.id}')" class="px-3.5 py-2 rounded-lg bg-rose-500/15 text-rose-400 font-bold text-xs hover:bg-rose-500/25 transition-colors border border-rose-500/20">Usuń</button>
            </div>
        </div>`;
    }).join('');
};

window.renderujPropozycjeZarzadzanie = function() {
    const kon = document.getElementById('lista-propozycji-zarzadzanie');
    if (!kon) return;
    const lista = Object.entries(wszystkiePropozycje).map(e => Object.assign({ id: e[0] }, e[1])).sort((a, b) => (b.czas || '').localeCompare(a.czas || ''));
    if (lista.length === 0) { kon.innerHTML = '<p class="text-xs text-zinc-500 text-center py-4">Nikt jeszcze nie zgłosił żadnej propozycji.</p>'; return; }

    kon.innerHTML = lista.map(p => {
        const st = p.status || 'Nowa';
        const ileGlosow = p.glosy ? Object.keys(p.glosy).length : 0;
        const komentyEntries = p.komentarze ? Object.entries(p.komentarze) : [];
        const wpisAutora = autorzyPropozycji[p.id] || {};
        const autorUid = wpisAutora.uid || p.autor_uid, autorNazwa = wpisAutora.nazwa || p.autor_prawdziwy || 'nieznany';
        const autorBanProp = autorUid && pelnaBazaUczniow[autorUid] && pelnaBazaUczniow[autorUid].ban_propozycje === true;

        return `
        <div class="p-4 sm:p-5 bg-zinc-900/50 rounded-xl border border-white/5 flex flex-col gap-3 shadow-inner">
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-1">
                <div>
                    <h4 class="font-bold text-white text-sm">${ucieczkaHtml(p.tytul)}</h4>
                    <p class="text-[10px] text-zinc-400 mt-1">${ucieczkaHtml(p.anonim ? `Anonimowo (Autor: ${autorNazwa})` : autorNazwa)} • ${p.czas}</p>
                </div>
                <select onchange="zmienStatusPropozycji('${p.id}', this.value)" class="input-classic rounded-lg text-xs py-1.5 px-3 cursor-pointer w-full sm:w-auto font-bold text-amber-300">
                    <option value="Nowa" ${st === 'Nowa' ? 'selected' : ''}>Nowa</option>
                    <option value="Zaakceptowana" ${st === 'Zaakceptowana' ? 'selected' : ''}>Zaakceptowana</option>
                    <option value="W realizacji" ${st === 'W realizacji' ? 'selected' : ''}>W realizacji</option>
                    <option value="Odrzucona" ${st === 'Odrzucona' ? 'selected' : ''}>Odrzucona</option>
                </select>
            </div>
            <div class="p-3 bg-[#0a0a0f] rounded-lg border border-white/5">
                <p class="text-xs text-zinc-300 italic whitespace-pre-line">"${ucieczkaHtml(p.opis)}"</p>
            </div>
            ${komentyEntries.length > 0 ? `
            <div class="flex flex-col gap-1.5 pt-1">
                <span class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Komentarze (${komentyEntries.length})</span>
                ${komentyEntries.map(([kId, k]) => `
                    <div class="p-2.5 rounded-lg bg-[#0a0a0f] border border-white/5 flex justify-between items-start gap-2 text-xs">
                        <div class="min-w-0">
                            <span class="font-bold text-emerald-300">${ucieczkaHtml(k.autor)}</span>
                            <span class="text-[9px] text-zinc-500 ml-1.5">${k.czas || ''}</span>
                            <p class="text-zinc-300 mt-0.5 break-words">${ucieczkaHtml(k.tresc)}</p>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button onclick="usunKomentarzSamorzad('${p.id}', '${kId}')" class="px-2 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-[10px] font-bold">Usuń</button>
                            ${k.uid ? `<button onclick="ustawBanUcznia('${k.uid}', 'ban_komentarze', true)" class="px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-[10px] font-bold">Ban</button>` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>` : ''}
            <div class="flex flex-col gap-2 mt-2">
                <label class="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Oficjalna Odpowiedź Samorządu:</label>
                <textarea id="odpowiedz-admina-${p.id}" class="input-classic rounded-xl p-3 text-xs w-full resize-none leading-relaxed" rows="2" placeholder="Wpisz odpowiedź, która będzie widoczna dla wszystkich...">${ucieczkaHtml(p.odpowiedz_admina || '')}</textarea>
                <div class="flex flex-wrap gap-2 mt-1">
                    <button onclick="otworzPodgladGlosowPropozycji('${p.id}')" class="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-200 font-bold text-xs border border-white/10 transition-colors">Kto głosował (${ileGlosow})</button>
                    ${autorUid ? `<button onclick="ustawBanUcznia('${autorUid}', 'ban_propozycje', ${!autorBanProp})" class="px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold text-xs border border-amber-500/25 transition-colors">${autorBanProp ? 'Odbanuj autora' : 'Banuj autora'}</button>` : ''}
                    <button onclick="zapiszOdpowiedzSamorzadu('${p.id}')" class="flex-1 py-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 font-bold text-xs hover:bg-indigo-500/30 transition-colors border border-indigo-500/30">Zapisz i Opublikuj</button>
                    <button onclick="usunPropozycje('${p.id}')" class="px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-400 font-bold text-xs hover:bg-rose-500/25 transition-colors border border-rose-500/20">Usuń</button>
                </div>
            </div>
        </div>`;
    }).join('');
};

function pobierzNazweUczniaPoUid(uid) {
    const u = pelnaBazaUczniow[uid];
    if (u && u.imie_nazwisko) return `${u.imie_nazwisko} (${u.klasa || '-'})`;
    return `Użytkownik (${String(uid).substring(0, 6)})`;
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

    kontener.innerHTML = opcje.map((nazwaOpcji, idx) => {
        const osoby = grupy[idx] || [];
        return `
        <div class="p-4 rounded-xl bg-zinc-900/70 border border-white/10">
            <div class="flex justify-between items-center mb-2 pb-2 border-b border-white/5">
                <span class="font-bold text-white text-xs sm:text-sm">${ucieczkaHtml(nazwaOpcji)}</span>
                <span class="emblem emblem-indigo">${osoby.length} gł.</span>
            </div>
            ${osoby.length > 0
                ? `<div class="flex flex-wrap gap-1.5">${osoby.map(os => `<span class="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-zinc-200">${ucieczkaHtml(os)}</span>`).join('')}</div>`
                : `<p class="text-[11px] text-zinc-500 italic">Brak głosów na tę opcję.</p>`
            }
        </div>`;
    }).join('');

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

    kontener.innerHTML = `
        <div class="p-4 rounded-xl bg-emerald-950/25 border border-emerald-500/30">
            <div class="flex justify-between items-center mb-2 pb-2 border-b border-emerald-500/20">
                <span class="font-bold text-emerald-300 text-xs sm:text-sm">Głosy ZA</span>
                <span class="emblem emblem-emerald">${glosyZa.length}</span>
            </div>
            ${glosyZa.length > 0
                ? `<div class="flex flex-wrap gap-1.5">${glosyZa.map(os => `<span class="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-zinc-200">${ucieczkaHtml(os)}</span>`).join('')}</div>`
                : `<p class="text-[11px] text-zinc-500 italic">Brak głosów poparcia.</p>`
            }
        </div>
        <div class="p-4 rounded-xl bg-rose-950/25 border border-rose-500/30">
            <div class="flex justify-between items-center mb-2 pb-2 border-b border-rose-500/20">
                <span class="font-bold text-rose-300 text-xs sm:text-sm">Głosy PRZECIW</span>
                <span class="emblem emblem-rose">${glosyPrzeciw.length}</span>
            </div>
            ${glosyPrzeciw.length > 0
                ? `<div class="flex flex-wrap gap-1.5">${glosyPrzeciw.map(os => `<span class="text-[11px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-zinc-200">${ucieczkaHtml(os)}</span>`).join('')}</div>`
                : `<p class="text-[11px] text-zinc-500 italic">Brak głosów sprzeciwu.</p>`
            }
        </div>
    `;
    pokazEkran('modal-podglad-glosow');
};

window.dodajAnkieteSamorzad = function() {
    const t = document.getElementById('nowa-ankieta-tytul').value.trim();
    const o = document.getElementById('nowa-ankieta-opis').value.trim();
    const opStr = document.getElementById('nowa-ankieta-opcje').value.trim();

    if (t.length < 5 || opStr.length < 3) { pokazAlert("Uwaga", "Wpisz tytuł i minimum 2 opcje po przecinku."); return; }
    const opcjeArr = opStr.split(',').map(s => s.trim()).filter(Boolean);
    if (opcjeArr.length < 2) { pokazAlert("Uwaga", "Podaj minimum 2 opcje oddzielone przecinkiem."); return; }

    db.ref('samorzad_ankiety').push({
        tytul: t, opis: o, opcje: opcjeArr, czas: terazDataString(), aktywna: true
    }).then(() => {
        document.getElementById('nowa-ankieta-tytul').value = '';
        document.getElementById('nowa-ankieta-opis').value = '';
        document.getElementById('nowa-ankieta-opcje').value = '';
        pokazAlert("Sukces", "Ankieta została opublikowana.");
    });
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
    });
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
            listaEl.innerHTML = '<p class="text-xs text-zinc-500 text-center py-3">Brak aktywnych blokad.</p>';
            return;
        }
        listaEl.innerHTML = zbanowani.map(([uid, u]) => `
            <div class="p-3 rounded-xl bg-zinc-900/50 border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                    <span class="font-bold text-white text-xs">${ucieczkaHtml(u.imie_nazwisko)} <span class="text-zinc-400 font-normal">(${ucieczkaHtml(u.klasa || '-')})</span></span>
                    <div class="flex flex-wrap gap-1.5 mt-1">
                        ${u.ban_propozycje === true ? '<span class="emblem emblem-rose">Ban: Propozycje</span>' : ''}
                        ${u.ban_komentarze === true ? '<span class="emblem emblem-amber">Ban: Komentarze</span>' : ''}
                    </div>
                </div>
                <div class="flex gap-1.5 shrink-0">
                    ${u.ban_propozycje === true ? `<button onclick="ustawBanUcznia('${uid}', 'ban_propozycje', false)" class="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 text-[11px] font-bold">Odblokuj prop.</button>` : ''}
                    ${u.ban_komentarze === true ? `<button onclick="ustawBanUcznia('${uid}', 'ban_komentarze', false)" class="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 text-[11px] font-bold">Odblokuj kom.</button>` : ''}
                </div>
            </div>
        `).join('');
    }
};

function aktualizujPrzyciskiMotywu() {
    const isDark = document.documentElement.classList.contains('dark-theme');
    const ikonaSlonce = '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
    const ikonaKsiezyc = '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
        btn.innerHTML = isDark ? ikonaSlonce : ikonaKsiezyc;
        btn.title = isDark ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw';
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#090d16' : '#f8fafc');
}

window.przelaczMotyw = function() {
    const isDark = document.documentElement.classList.toggle('dark-theme');
    localStorage.setItem('posm_theme', isDark ? 'dark' : 'light');
    aktualizujPrzyciskiMotywu();
};