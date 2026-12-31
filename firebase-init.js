// ════════════════════════════════════════════
// SALOON — conexão do modo online (Firebase Realtime Database)
// ════════════════════════════════════════════
// O SDK (vendor/firebase-*-compat.js, ~200 KB) vai junto com o app e com o
// site, mas só é carregado quando alguém vai para o online: abrir o jogo e
// jogar num celular só não paga por ele, nem usa a rede.
//
// A configuração de apps web do Firebase é pública por natureza; quem
// protege os dados são as regras do banco (só dá para ler uma sala sabendo
// o código dela, e não dá para listar as salas; as que o anfitrião abriu se
// anunciam à parte, ver salas.js).

const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDbwXTV9MVIp6XNRE8pP_NDtpdesqFpXkI',
    authDomain: 'saloon-8008a.firebaseapp.com',
    databaseURL: 'https://saloon-8008a-default-rtdb.firebaseio.com',
    projectId: 'saloon-8008a',
    storageBucket: 'saloon-8008a.firebasestorage.app',
    messagingSenderId: '870820943717',
    appId: '1:870820943717:web:268cfa81e32903e7f7b38c'
};

// Carrega o SDK uma vez (o database depende do app, então um depois do outro).
let _sdkFirebase = null;
function carregaFirebase() {
    if (window.firebase && window.firebase.database) return Promise.resolve();
    if (!_sdkFirebase) {
        const faltam = (window.firebase ? [] : ['vendor/firebase-app-compat.js']).concat('vendor/firebase-database-compat.js');
        _sdkFirebase = faltam.reduce(
            (antes, src) => antes.then(() => new Promise((pronto, falha) => {
                const s = document.createElement('script');
                s.src = src;
                s.onload = pronto;
                s.onerror = () => falha(new Error('não carregou ' + src));
                document.head.appendChild(s);
            })), Promise.resolve());
        _sdkFirebase.catch(() => { _sdkFirebase = null; });
    }
    return _sdkFirebase;
}

let _bancoOnline = null;
function bancoOnline() {
    if (!_bancoOnline) {
        if (!window.firebase) throw new Error('Firebase não carregou');
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
        _bancoOnline = firebase.database();
    }
    return _bancoOnline;
}
