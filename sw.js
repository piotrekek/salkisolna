importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');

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
const messaging = firebase.messaging();

self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

// Portiernia wysyła same dane, więc powiadomienie pokazujemy tutaj i tylko raz.
messaging.onBackgroundMessage((payload) => {
    const d = payload.data || {};
    if (!d.title) return;
    const ikona = new URL('logo-192.png', self.registration.scope).href;
    return self.registration.showNotification(d.title, {
        body: d.body || '',
        icon: ikona,
        badge: ikona,
        vibrate: [200, 100, 200],
        tag: d.tag || 'posm',
        renotify: true
    });
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const adres = self.registration.scope;
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((okna) => {
            const okno = okna.find(o => o.url.startsWith(adres) && !o.url.includes('admin.html'));
            return okno ? okno.focus() : clients.openWindow(adres);
        })
    );
});
