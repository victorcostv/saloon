// ════════════════════════════════════════════
// SALOON — app.js
// Jogo de dedução social pass-and-play.
// Roda 100% offline: nenhuma chamada de rede.
// ════════════════════════════════════════════

// ============================================
// CONFIGURAÇÕES DO JOGO
// ============================================

const GAME_CONFIG = {
    5:  { outlaws: 2, missions: [2, 3, 2, 3, 3], twoFailsRequired: -1 },
    6:  { outlaws: 2, missions: [2, 3, 4, 3, 4], twoFailsRequired: -1 },
    7:  { outlaws: 3, missions: [2, 3, 3, 4, 4], twoFailsRequired: 3 },
    8:  { outlaws: 3, missions: [3, 4, 4, 5, 5], twoFailsRequired: 3 },
    9:  { outlaws: 3, missions: [3, 4, 4, 5, 5], twoFailsRequired: 3 },
    10: { outlaws: 4, missions: [3, 4, 4, 5, 5], twoFailsRequired: 3 },
};


// ============================================
// ESTADO DO JOGO
// ============================================

const state = {
    players: [], // { name, role: 'LAW'|'OUTLAW', isDelegado: bool, isBoss: bool }
    config: null,

    extras: { roles: false, revolver: false },
    revolverOwnerIndex: -1,
    revolverPreviousOwnerIndex: -1,
    delegadoTargetIndex: -1,
    bossIndex: -1,
    delegadoIndex: -1,
    escrivaoIndex: -1,
    falsificadorIndex: -1,

    currentMissionIndex: 0,
    rejectedTeams: 0,
    missionResults: [null, null, null, null, null],

    currentSheriffIndex: 0,
    currentTeamProposal: [],

    currentPlayerInteractionIndex: 0,
    pendingAction: null, // 'REVEAL' | 'MISSION' | 'DUEL'
    votes: [],
    missionChoices: [],

    duel: {
        shooterIndex: -1,
        targetIndex: -1,
        shooterAction: null,
        targetAction: null,
        stage: 0
    }
};

// ============================================
// MENU LATERAL
// ============================================

function showHamburger() {
    const btn = document.getElementById('btn-hamburger');
    if (btn) btn.style.display = 'flex';
}

const SideMenu = {
    isOpen: false,

    open() {
        this.isOpen = true;
        document.getElementById('side-menu-overlay').classList.remove('hidden');
        document.getElementById('side-menu-panel').classList.add('open');
    },

    close() {
        this.isOpen = false;
        document.getElementById('side-menu-overlay').classList.add('hidden');
        document.getElementById('side-menu-panel').classList.remove('open');
    },

    toggle() {
        if (this.isOpen) this.close();
        else this.open();
    }
};

// ============================================
// GERENCIADOR DE ÁUDIO
// ============================================

const AudioAssets = {
    abertura: 'sounds/abertura.m4a',   // a primeira a carregar
    bgm:     'sounds/bgm.m4a',
    click:   'sounds/click.mp3',
    success: 'sounds/success.mp3',
    fail:    'sounds/fail.mp3',
    shot:    'sounds/shot.wav',
    card:    'sounds/card.wav',
    chip:    'sounds/chip.wav',
    suspense:'sounds/suspense.wav',
    thud:    'sounds/thud.wav',
    tique:   'sounds/tique.wav',
    taque:   'sounds/taque.wav',
    despertador: 'sounds/despertador.wav',
    porta:   'sounds/porta.m4a',
    portaVolta: 'sounds/porta-volta.m4a'
};

// O áudio vai pelo Web Audio (AudioContext), não por <audio>: o iPhone trata
// um <audio> como música de verdade e, com o app fechado, mostrava o jogo
// como uma faixa pausada na tela bloqueada e na Central de Controle. O Web
// Audio é o som "de jogo": não aparece ali, mistura com a música de outros
// apps e segue a chave de silencioso do iPhone, como os outros jogos.
const AudioManager = {
    ctx: null,
    buffers: {},
    bgmGain: null,
    sfxGain: null,
    bgmSource: null,
    isInitialized: false,
    isMuted: false,
    querMusica: false,      // a música já foi pedida (toca assim que carregar)

    // Cria o contexto e já carrega os sons. Pode ser antes de qualquer toque:
    // o contexto nasce suspenso e só toca depois de startBGM, que é um toque.
    init() {
        if (this.isInitialized) return;
        this.isInitialized = true;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        try {
            if (navigator.audioSession) navigator.audioSession.type = 'ambient';
            this.ctx = new Ctx();
            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = 0.3;
            this.bgmGain.connect(this.ctx.destination);
            this.sfxGain = this.ctx.createGain();
            this.sfxGain.connect(this.ctx.destination);
            for (const key in AudioAssets) this._carrega(key);
        } catch (e) {
            console.error("AudioManager: Init failed", e);
            this.ctx = null;
        }
    },

    _carrega(key) {
        fetch(AudioAssets[key])
            .then(r => r.arrayBuffer())
            .then(dados => new Promise((ok, erro) => this.ctx.decodeAudioData(dados, ok, erro)))
            .then(buffer => {
                this.buffers[key] = buffer;
                if (key === 'bgm') this._tocaMusica();
            })
            .catch(e => console.warn("AudioManager: não carregou", key, e));
    },

    // A música é um laço sem emenda; começa uma vez e segue até o app fechar.
    _tocaMusica() {
        if (!this.querMusica || this.bgmSource || !this.buffers.bgm) return;
        const src = this.ctx.createBufferSource();
        src.buffer = this.buffers.bgm;
        src.loop = true;
        src.connect(this.bgmGain);
        // Entra subindo, para emendar com a guitarra da abertura.
        const g = this.bgmGain.gain, agora = this.ctx.currentTime;
        g.setValueAtTime(0.0001, agora);
        g.exponentialRampToValueAtTime(0.3, agora + 1.2);
        src.start();
        this.bgmSource = src;
    },

    // A guitarra da abertura toca antes de qualquer toque na tela, e isso só o
    // app deixa (o navegador, quase nunca). Diz, dentro do prazo, se vai dar.
    preparaAbertura(prazo) {
        if (!this.ctx || this.isMuted) return Promise.resolve(false);
        const pronta = () => this.ctx.state === 'running' && !!this.buffers.abertura;
        this.ctx.resume().catch(() => {});
        return new Promise(ok => {
            const fim = Date.now() + prazo;
            const olha = () => (pronta() ? ok(true) : Date.now() > fim ? ok(false) : setTimeout(olha, 15));
            olha();
        });
    },
    tocaAbertura(espera = 0) {
        const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
        src.buffer = this.buffers.abertura;
        src.connect(g);
        g.connect(this.ctx.destination);
        src.start(this.ctx.currentTime + espera);
        this._abertura = { src, g };
    },
    // Quem escolhe antes do fim não espera a guitarra: ela sai de cena.
    paraAbertura() {
        if (!this._abertura) return;
        const { src, g } = this._abertura, agora = this.ctx.currentTime;
        this._abertura = null;
        g.gain.setValueAtTime(g.gain.value, agora);
        g.gain.linearRampToValueAtTime(0, agora + 0.35);
        src.stop(agora + 0.4);
    },

    // O iPhone só deixa o som começar num toque; cada toque tenta de novo.
    _liga() {
        if (this.ctx && !this.isMuted && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    },

    toggle() {
        this.init();
        this.isMuted = !this.isMuted;
        if (this.ctx) {
            if (this.isMuted) this.ctx.suspend().catch(() => {});
            else { this._liga(); this.playSFX('click'); }
        }
        this.rotulo();
    },

    // O item do menu segue o estado e o idioma: alto-falante ou alto-falante
    // riscado, e o texto com data-i18n, que a troca de idioma atualiza sozinha.
    rotulo() {
        const btn = document.getElementById('menu-sound-btn');
        if (!btn) return;
        const chave = this.isMuted ? 'sound_off' : 'sound_on';
        btn.classList.toggle('mudo', this.isMuted);
        const txt = btn.querySelector('.menu-txt');
        txt.setAttribute('data-i18n', chave);
        txt.innerText = t(chave);
    },

    startBGM() {
        this.init();
        this.querMusica = true;
        this._liga();
        if (this.ctx) this._tocaMusica();
        this.rotulo();
    },

    // O app saiu da tela (fechado, trocado de app, tela bloqueada): o som
    // para, e volta quando ele reaparece. Se o iOS não deixar voltar sem um
    // toque na tela, volta no próximo toque.
    pausarPorFundo() {
        if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
            this._pausadaPorFundo = true;
        }
    },

    voltarDoFundo() {
        if (!this._pausadaPorFundo) return;
        this._pausadaPorFundo = false;
        if (this.isMuted || !this.ctx) return;
        this.ctx.resume()
            .then(() => { if (this.ctx.state !== 'running') throw new Error('suspenso'); })
            .catch(() => document.addEventListener('pointerdown', () => this._liga(), { once: true }));
    },

    // `espera` (em segundos) marca o som para daqui a pouco, no relógio do áudio.
    playSFX(type, espera = 0) {
        if (this.isMuted || !this.ctx) return;
        const buffer = this.buffers[type];
        if (!buffer) return;
        this._liga();
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(this.sfxGain);
        // Vitória, derrota e o despertador abaixam a música enquanto tocam.
        if (type === 'success' || type === 'fail' || type === 'despertador') {
            const g = this.bgmGain.gain, agora = this.ctx.currentTime + espera;
            g.cancelScheduledValues(agora);
            g.setTargetAtTime(0.05, agora, 0.05);
            g.setTargetAtTime(0.3, agora + buffer.duration, 0.3);
        }
        src.start(this.ctx.currentTime + espera);
    }
};

// ============================================
// HAPTICS
// ============================================
// Usa o plugin nativo do Capacitor quando empacotado; cai para
// navigator.vibrate no navegador. Vira no-op onde nada existe.
// Sempre ligada e independente do som: dá para jogar em silêncio e ainda
// sentir o jogo.

const Haptics = {
    // Navegadores bloqueiam vibrate() enquanto não houver um toque real na página.
    userGestured: false,

    get plugin() {
        return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    },

    fire(nativeCall, pattern) {
        const p = this.plugin;
        if (p) {
            nativeCall(p).catch(() => {});
        } else if (this.userGestured && navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    },

    impact(style, fallbackMs) {
        this.fire(p => p.impact({ style }), fallbackMs);
    },

    notify(type, fallbackPattern) {
        this.fire(p => p.notification({ type }), fallbackPattern);
    },

    // Tremida contínua na força máxima, para os momentos grandes.
    buzz(ms) {
        this.fire(p => p.vibrate({ duration: ms }), ms);
    },

    light()   { this.impact('LIGHT', 10); },
    tap()     { this.impact('MEDIUM', 15); },
    select()  { this.impact('HEAVY', 30); },
    thud()    { this.buzz(220); },
    success() { this.notify('SUCCESS', [40, 60, 40]); },
    failure() {
        this.notify('ERROR', [80, 50, 80, 50, 200]);
        if (this.plugin) setTimeout(() => this.buzz(300), 350);
    }
};

// ============================================
// BOOTSTRAP NATIVO (Capacitor)
// ============================================
// No navegador nada disso existe e a função não faz nada.

function initNative() {
    const plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!plugins) return;

    // Só no app: os links "Avaliar o Saloon", que abrem a App Store.
    document.querySelectorAll('.so-no-app').forEach(e => e.classList.remove('hidden'));

    if (plugins.StatusBar) {
        // 'DARK' no Capacitor = feito para fundo escuro, ou seja, texto CLARO.
        // O topo das telas é o céu vermelho do pôr do sol (e o laranja queimado do jogo).
        plugins.StatusBar.setStyle({ style: 'DARK' }).catch(() => {});
        plugins.StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
    }
    // A splash nativa é o escuro em que a primeira tela começa (inicio.js).
    // Só some depois do 'load', e a abertura espera por ela (saloonSplash).
    // Teclado: sem redimensionar a página nem rolá-la (capacitor.config.json);
    // aqui só pegamos a altura para colar a barra de nomes em cima dele.
    // No iPad quem mede é o app (SaloonViewController): a página é ampliada e
    // o teclado pode flutuar, então a altura do plugin não serve.
    if (NO_IPAD) {
        window.saloonTeclado = (altura) => { Teclado.altura = altura; _posicionaBarra(); _marcaTeclado(); };
    } else if (plugins.Keyboard) {
        plugins.Keyboard.addListener('keyboardWillShow', (info) => {
            Teclado.altura = info.keyboardHeight;
            _posicionaBarra();
            _marcaTeclado();
        });
        plugins.Keyboard.addListener('keyboardWillHide', () => { Teclado.altura = 0; _marcaTeclado(); });
    }
    if (plugins.SplashScreen) {
        window.saloonSplash = new Promise(ok => {
            const hide = () => plugins.SplashScreen.hide().catch(() => {}).then(ok);
            if (document.readyState === 'complete') hide();
            else window.addEventListener('load', hide, { once: true });
        });
    }
}

// ============================================
// UTILITÁRIOS GERAIS
// ============================================

// Um toque duplo não vale para o que vem depois: o segundo caía no botão que
// acabou de aparecer no mesmo lugar ("Propor equipe" virava "Maioria REJEITOU").
// E numa tela que acabou de entrar (no online, a jogada de outra pessoa troca a
// tela a qualquer hora) os toques só contam depois de ela aparecer.
const TOQUE_DUPLO = 350, TELA_NOVA = 200;
let _tocouEm = -Infinity, _trocouEm = -Infinity, _livreEm = -Infinity;
const seguraToques = () => { _trocouEm = Infinity; };      // até a troca acabar
function acabouDeTrocar(espera = 0) {
    seguraToques();
    requestAnimationFrame(() => {
        _trocouEm = performance.now();
        _livreEm = _trocouEm + espera;
    });
}
document.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    const agora = performance.now();
    if (_trocouEm < Infinity && agora >= _livreEm && !(_trocouEm > _tocouEm && agora - _tocouEm < TOQUE_DUPLO)) {
        _tocouEm = agora;
        return;
    }
    e.stopPropagation();
    e.preventDefault();
}, true);

// Telas em que o brilho de vitória/derrota continua aceso. O site
// acrescenta as telas online dele.
const TELAS_DE_DESFECHO = ['screen-mesa', 'screen-mission-result', 'screen-game-over'];

// direcao 'volta' faz a tela entrar pela esquerda (botões de voltar).
function showScreen(screenId, direcao) {
    const target = document.getElementById(screenId);
    const velha = document.querySelector('.screen.active');
    const troca = !!target && !!velha && velha !== target;
    if (troca) {
        if (_voo && direcao !== 'rosto') _voo();   // a foto ainda voando de uma tela para a outra
        guardaFundo();
        // Numa passagem a tela já se apagou, e a primeira, quando a câmera passa
        // pela porta dela, tem a própria troca (inicio.js).
        const corpo = document.body.classList, doInicio = velha.id === 'screen-mode-select';
        if (!REDUCED_MOTION && !Passagem.mexendo && !corpo.contains('sl-ocupado')) {
            if (doInicio || screenId === 'screen-mode-select') Inicio.semPorta(doInicio);
            // Quem chega por um convite sai da primeira tela ainda no escuro: nada a despedir.
            if (!doInicio || !corpo.contains('sl-abrindo')) despedeTela(velha, direcao);
        }
    }
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active', 'da-rua'));
    if (target) {
        recebeTela(target);
        target.classList.toggle('volta', direcao === 'volta');
        target.classList.toggle('pelo-rosto', direcao === 'rosto' && !REDUCED_MOTION);
        if (troca || !velha) target.classList.remove('na-passagem');
        if (Passagem.mexendo) entraNaPassagem(target);
        target.classList.add('active');
        if (troca) acabouDeTrocar(TELA_NOVA);
    }
    if (!TELAS_DE_DESFECHO.includes(screenId)) {
        document.body.classList.remove('bg-winner-law', 'bg-winner-outlaw');
    }
    if (troca) document.body.classList.remove('suspense-dim');
    // A cena da mesa é imersiva: sem gaveta por cima dela.
    document.body.classList.toggle('scene-mode', screenId === 'screen-mesa');
    updateTension(screenId);
    ajustaCenario(screenId);
    if (screenId === 'screen-mode-select') Inicio.mostra();
    SideMenu.close();
    // Depois de quem chamou preencher a tela, e antes de ela aparecer.
    if (target) queueMicrotask(() => encaixaNomes(target));
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function showError(msg) {
    document.getElementById('setup-error-msg').innerText = msg;
}

// ── A parede do saloon ──
// Uma frase em cima, um título grande, um aviso e um único botão, com a
// mesma cara do primeiro ato da mesa. Serve para passar o celular (duelo)
// e para segurar o resultado da missão até todos estarem olhando.
function showParede(o) {
    showScreen('screen-pass-device');
    document.getElementById('pass-device-title').innerText = o.eyebrow;
    const titulo = document.getElementById('pass-device-target');
    titulo.innerText = o.titulo;
    marcaLetras(titulo);
    carimba(titulo, Passagem.mexendo ? 220 : 120);
    document.getElementById('pass-device-note').innerText = o.nota;

    const velho = document.getElementById('btn-reveal-action');
    const btn = velho.cloneNode(true);
    velho.parentNode.replaceChild(btn, velho);
    btn.innerText = o.botao;
    btn.onclick = () => {
        btn.classList.add('surgindo');
        Passagem.passa(o.aoTocar);
    };

    // O botão aparece depois de um instante: dá tempo do celular trocar de
    // mão, e evita que um toque duplo pule a tela sem ninguém ver.
    btn.classList.add('surgindo');
    setTimeout(() => btn.classList.remove('surgindo'), REDUCED_MOTION ? 0 : (o.espera || 2000));
}

// Tela inicial do jogo: a escolha de modo (um celular para todos ou cada um no
// seu). A câmera entra de volta no salão pela porta (inicio.js).
function irParaInicio() {
    Inicio.volta(() => showScreen('screen-mode-select'));
}

function showPassConfirm(targetName, titleKey, onYes) {
    showParede({
        eyebrow: t(titleKey || 'pass_to'),
        titulo:  targetName,
        nota:    t('no_peeking'),
        botao:   t('im_name', { name: targetName }),
        aoTocar: onYes
    });
}

// ============================================
// INICIALIZAÇÃO DO DOM
// ============================================

document.addEventListener('DOMContentLoaded', () => {

    applyLanguage();
    initNative();
    AudioManager.init();
    vigiaNomes();
    // Quem jogou da última vez já aparece na lista (dá para apagar ou trocar).
    if (!state.players.length) state.players = nomesGuardados().map(name => ({ name, role: null }));

    document.addEventListener('pointerdown', () => { Haptics.userGestured = true; }, { once: true });

    // Botão do menu lateral (leque de cartas)
    const menuBtn = document.getElementById('btn-hamburger');
    if (menuBtn) {
        menuBtn.onclick = (e) => {
            e.stopPropagation();
            SideMenu.toggle();
        };
    }

    // Fechar menu ao clicar no overlay
    const overlay = document.getElementById('side-menu-overlay');
    if (overlay) {
        overlay.onclick = () => SideMenu.close();
    }

    // Botões do menu lateral
    document.getElementById('menu-sound-btn').onclick = () => {
        AudioManager.toggle();
    };
    AudioManager.rotulo();

    document.getElementById('menu-lang-btn').onclick = () => abreJanela('janela-idioma');
    document.getElementById('idioma-fechar').onclick = () => fechaJanela('janela-idioma');
    document.getElementById('menu-feedback-btn').onclick = () => Feedback.abrir();
    Feedback.init();

    document.getElementById('menu-tutorial-btn').onclick = () => {
        SideMenu.close();
        showTutorial('GENERAL');
    };

    document.getElementById('menu-home-btn').onclick = async () => {
        SideMenu.close();
        if (state.emAndamento && !(await perguntar({
            titulo: t('leave_game_title'), texto: t('leave_game_text'),
            sim: t('leave_game_yes'), nao: t('leave_game_no')
        }))) return;
        resetGameState();
        irParaInicio();
    };

    // Música para quando o app sai da tela. visibilitychange cobre o WebView;
    // pause/resume são os avisos do Capacitor quando o app vai para o fundo.
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) AudioManager.pausarPorFundo();
        else AudioManager.voltarDoFundo();
    });
    document.addEventListener('pause',  () => AudioManager.pausarPorFundo());
    document.addEventListener('resume', () => AudioManager.voltarDoFundo());
    window.addEventListener('pagehide', () => AudioManager.pausarPorFundo());

    // Depois de trocar o idioma, refaz o que o jogo escreveu na tela aberta.
    document.addEventListener('idioma', () => {
        const aberta = document.querySelector('.screen.active');
        if (!aberta) return;
        if (aberta.id === 'screen-tutorial' && tutorialAtual) showTutorial(tutorialAtual, regrasPorEscrito);
        if (aberta.id === 'screen-setup-players') { _sincronizaSetup(); refreshExtraCards(); }
    });

    // Troca de idioma: a janela fecha e a gaveta, ainda aberta, já mostra
    // a bandeira e os textos novos.
    document.querySelectorAll('.lang-opt').forEach(btn => {
        btn.onclick = () => {
            AudioManager.playSFX('chip');
            setLanguage(btn.dataset.lang);
            fechaJanela('janela-idioma');
        };
    });

    // Listener global de cliques: todo botão vibra, mas o engatilhar da arma
    // só toca nos momentos marcados com data-som="arma" (abrir a mesa e
    // desafiar para o duelo). Em todo clique ele cansava rápido.
    document.addEventListener('click', (e) => {
        const sel = e.target.closest('.selectable-item');
        if (sel) {
            // Depois que o clique marca/desmarca, o leitor de tela fica sabendo.
            const lista = sel.parentElement;
            setTimeout(() => lista && lista.querySelectorAll('.selectable-item')
                .forEach(i => i.setAttribute('aria-checked', i.classList.contains('selected'))), 0);
            AudioManager.playSFX('chip');
            Haptics.select();
            return;
        }
        const target = e.target.closest('.btn, .mode-card, .info-btn, button, input[type="submit"], .custom-checkbox');
        if (target && target.id !== 'btn-hamburger' && !target.closest('#side-menu-panel')) {
            if (target.dataset.som === 'arma') AudioManager.playSFX('click');
            Haptics.tap();
        }
    }, true);

    // ---- A primeira tela ----
    // A música espera o primeiro toque; antes dele, só a guitarra da abertura.
    document.addEventListener('click', () => { AudioManager.paraAbertura(); AudioManager.startBGM(); }, { once: true, capture: true });
    showScreen('screen-mode-select');
    showHamburger();
    Inicio.abre();

    // As imagens da mesa (cartas) são decodificadas enquanto a pessoa
    // digita os nomes; decodificar na primeira vez que aparecem travava a
    // descida da câmera. As fichas são SVG (art.js) e não precisam.
    setTimeout(() => {
        ['card-back.jpg', 'card-front-law.jpg', 'card-front-outlaw.jpg',
         // os cenários que entram depois da cidade
         ...(document.documentElement.classList.contains('larga')
             ? ['fila-larga.jpg', 'turma-larga' + RECORTADA, 'salao-larga.jpg', 'cidade-larga-lei.jpg', 'cidade-larga-fora.jpg']
             : ['fila.jpg', 'turma' + RECORTADA, 'salao.jpg', 'cidade-lei.jpg', 'cidade-fora.jpg']).map(n => 'cenarios/' + n)]
            .forEach(nome => {
                const img = new Image();
                // no iPad, a mesma arte em alta
                img.src = 'images/' + (NO_IPAD ? 'ipad/' + nome.replace('cenarios/', '') : nome);
                if (img.decode) img.decode().catch(() => {});
            });
    }, 3000);

    // ---- Navegação de telas ----
    // "Um celular para todos": o jogo passado de mão em mão.
    const offline = document.getElementById('btn-mode-offline');
    offline.onclick = () => Inicio.sai(offline, () => {
        updateSetupUI();
        showScreen('screen-setup-players');
    });
    document.getElementById('btn-back-from-players').onclick = irParaInicio;
    document.getElementById('btn-config-local').onclick = () => {
        largaTeclado();
        document.querySelector('#janela-config-local .cfg-rola').scrollTop = 0;
        abreJanela('janela-config-local');
    };
    document.getElementById('config-local-fechar').onclick = () => fechaJanela('janela-config-local');
});

// ============================================
// JANELAS DO MENU (idioma e feedback)
// ============================================
// Abrem por cima da gaveta, que continua aberta embaixo. Um toque fora da
// caixa fecha; aoFechar roda em qualquer jeito de fechar.

function abreJanela(id, aoFechar) {
    const janela = document.getElementById(id);
    janela._aoFechar = aoFechar || null;
    janela.classList.remove('hidden');
    janela.onclick = (e) => { if (e.target === janela) fechaJanela(id); };
}

function fechaJanela(id) {
    const janela = document.getElementById(id);
    if (janela.classList.contains('hidden')) return;
    janela.classList.add('hidden');
    janela.onclick = null;
    const aoFechar = janela._aoFechar;
    janela._aoFechar = null;
    if (aoFechar) aoFechar();
}

// Feedback por e-mail: o texto vira um e-mail pronto no app Mail (o mailto:
// o Capacitor entrega ao iOS, que abre o Mail fora do jogo). O rascunho fica
// guardado enquanto se escreve e só é apagado quando o Mail de fato abre,
// ou seja, quando o jogo vai para o fundo. Se nada abrir, o texto continua
// ali e a janela mostra o endereço para escrever à mão.
const Feedback = {
    EMAIL: 'victorcostv@gmail.com',
    CHAVE: 'saloon_feedback',
    PRAZO: 3000,       // sem o Mail abrir até aqui, mostra o endereço
    esperando: null,   // desliga a espera pelo Mail

    get campo() { return document.getElementById('feedback-texto'); },

    init() {
        this.campo.addEventListener('input', () => {
            try { localStorage.setItem(this.CHAVE, this.campo.value); } catch (e) { /* só não guarda */ }
            this._botao();
        });
        document.getElementById('feedback-enviar').onclick = () => this.enviar();
        document.getElementById('feedback-fechar').onclick = () => fechaJanela('janela-feedback');
    },

    abrir() {
        let rascunho = '';
        try { rascunho = localStorage.getItem(this.CHAVE) || ''; } catch (e) { /* começa vazio */ }
        this.campo.value = rascunho;
        this._aviso('');
        this._botao();
        abreJanela('janela-feedback', () => this._paraDeEsperar());
    },

    enviar() {
        const texto = this.campo.value.trim();
        if (!texto) return;
        const rodape = '\n\n— Saloon (' + (window.Capacitor ? 'iOS' : 'web') + ', ' + LANG + ')';
        const url = 'mailto:' + this.EMAIL
            + '?subject=' + encodeURIComponent(t('feedback_subject'))
            + '&body=' + encodeURIComponent(texto + rodape);

        this._aviso('');
        this._paraDeEsperar();
        const abriu = () => {
            this._paraDeEsperar();
            try { localStorage.removeItem(this.CHAVE); } catch (e) { /* nada guardado */ }
            this.campo.value = '';
            this._botao();
            fechaJanela('janela-feedback');
        };
        const sumiu = () => { if (document.hidden) abriu(); };
        document.addEventListener('visibilitychange', sumiu);
        document.addEventListener('pause', abriu);              // Capacitor: o app foi para o fundo
        // No computador o Mail abre ao lado e a página só perde o foco. No
        // app não: um alerta do sistema também tira o foco sem abrir nada.
        if (!window.Capacitor) window.addEventListener('blur', abriu);
        const prazo = setTimeout(() => this._aviso(t('feedback_failed', { email: this.EMAIL })), this.PRAZO);
        this.esperando = () => {
            document.removeEventListener('visibilitychange', sumiu);
            document.removeEventListener('pause', abriu);
            window.removeEventListener('blur', abriu);
            clearTimeout(prazo);
        };
        this._abreMail(url);
    },

    _abreMail(url) { window.location.href = url; },

    _paraDeEsperar() {
        if (this.esperando) { this.esperando(); this.esperando = null; }
    },

    _botao() {
        document.getElementById('feedback-enviar').disabled = !this.campo.value.trim();
    },

    _aviso(texto) {
        const p = document.getElementById('feedback-aviso');
        p.innerText = texto;
        p.classList.toggle('hidden', !texto);
    }
};

// Pergunta com a janela do jogo (em vez do confirm() do sistema).
// Resolve true em "sim" e false em "não" ou num toque fora da caixa.
// Sem `nao`, é só um aviso com um botão.
function perguntar({ titulo, texto, sim, nao }) {
    const caixa = document.getElementById('confirma');
    document.getElementById('confirma-titulo').innerText = titulo;
    document.getElementById('confirma-texto').innerText = texto;
    const bSim = document.getElementById('confirma-sim');
    const bNao = document.getElementById('confirma-nao');
    bSim.innerText = sim;
    bNao.innerText = nao || '';
    bNao.classList.toggle('hidden', !nao);   // só "sim": vira um aviso com OK
    document.getElementById('confirma-texto').classList.toggle('hidden', !texto);
    // Feita de dentro de uma janela (as configurações), aparece por cima dela.
    caixa.classList.toggle('por-cima', !!document.querySelector('.janela-menu:not(.hidden)'));
    caixa.classList.remove('hidden');
    return new Promise(resolve => {
        const fecha = (resposta) => {
            caixa.classList.add('hidden');
            bSim.onclick = bNao.onclick = caixa.onclick = null;
            resolve(resposta);
        };
        bSim.onclick = () => fecha(true);
        bNao.onclick = () => fecha(false);
        caixa.onclick = (e) => { if (e.target === caixa) fecha(false); };
    });
}

function resetGameState() {
    avisaPartida('parou');
    state.emAndamento = false;
    state.players.forEach(p => { p.role = null; p.isBoss = false; p.isDelegado = false; p.isEscrivao = false; p.isFalsificador = false; });
    state.currentMissionIndex = 0;
    state.rejectedTeams = 0;
    state.missionResults = [null, null, null, null, null];
    state.currentSheriffIndex = 0;
    state.currentTeamProposal = [];
    state.revolverOwnerIndex = -1;
    state.revolverPreviousOwnerIndex = -1;
    state.bossIndex = -1;
    state.delegadoIndex = -1;
    state.delegadoTargetIndex = -1;
    apagaVitoria();
}

// ============================================
// SETUP DE JOGADORES
// ============================================

// Lixeira cheia (tampa + corpo, frisos vazados), na cor do botão (currentColor).
const TRASH_SVG = `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">`
    + `<path fill="currentColor" d="M9.2 2.8h5.6a1.2 1.2 0 0 1 1.2 1.2v.6h3.3a1.3 1.3 0 0 1 0 2.6H4.7a1.3 1.3 0 0 1 0-2.6H8v-.6a1.2 1.2 0 0 1 1.2-1.2z"/>`
    + `<path fill="currentColor" d="M5.7 8.6h12.6l-.95 11.1a2.6 2.6 0 0 1-2.6 2.4H9.25a2.6 2.6 0 0 1-2.6-2.4z"/>`
    + `<path d="M10 11.6v6.8M14 11.6v6.8" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>`;

// Cada jogador é uma linha da lista, na ordem em que estão sentados, e a
// última está sempre vazia. Os nomes NÃO são digitados dentro da lista:
// tocar numa linha abre uma barra de texto colada em cima do teclado, e a
// linha só espelha o que é digitado. Como a caixa em foco fica sempre acima
// do teclado, o iOS nunca precisa empurrar a tela para mostrá-la.
const MAX_JOGADORES = 10;

// A última lista de jogadores fica guardada só no próprio celular, para a
// próxima noite de jogo não começar digitando todo mundo de novo.
const CHAVE_JOGADORES = 'saloon_jogadores';
function guardaNomes(nomes) {
    try { localStorage.setItem(CHAVE_JOGADORES, JSON.stringify(nomes)); } catch (e) { /* sem espaço ou bloqueado: só não lembra */ }
}
function nomesGuardados() {
    try {
        const lista = JSON.parse(localStorage.getItem(CHAVE_JOGADORES) || '[]');
        if (!Array.isArray(lista)) return [];
        return lista.filter(n => typeof n === 'string' && n.trim())
            .map(n => n.trim().slice(0, 15)).slice(0, MAX_JOGADORES);
    } catch (e) { return []; }
}
const setupLista = () => document.getElementById('player-setup-list');
const barraNome  = () => document.getElementById('barra-nome');
const campoNome  = () => document.getElementById('player-name-input');
let linhaEditada = null;

function _linhaJogador(nome) {
    const li = document.createElement('li');
    li.className = 'linha-jogador';
    li.innerHTML = `<span class="nome"></span><button class="lixeira" aria-label="${t('remove_player')}">${TRASH_SVG}</button>`;
    li.querySelector('.nome').textContent = nome || '';
    return li;
}
const _nomeDa = (li) => li.querySelector('.nome').textContent.trim();

// Tira a linha com animação; ela só sai do DOM quando a animação acaba.
function _removeLinha(li) {
    if (li === linhaEditada) linhaEditada = null;
    if (REDUCED_MOTION) { li.remove(); return; }
    li.classList.add('some');
    li.addEventListener('animationend', () => li.remove(), { once: true });
}

// Garante exatamente uma linha vazia no fim (a não ser que a mesa esteja cheia).
function _garanteLinhaVazia(animar) {
    const lista = setupLista();
    const cheias = lista.querySelectorAll('.linha-jogador:not(.vazia):not(.some)').length;
    let vazia = lista.querySelector('.linha-jogador.vazia:not(.some)');
    if (cheias >= MAX_JOGADORES) {
        if (vazia) _removeLinha(vazia);
        return;
    }
    if (!vazia) {
        vazia = _linhaJogador('');
        vazia.classList.add('vazia');
        if (animar) vazia.classList.add('nasce');
        lista.appendChild(vazia);
    }
    if (vazia !== linhaEditada) {
        const nome = vazia.querySelector('.nome');
        nome.setAttribute('data-i18n', 'name_ph');
        nome.textContent = t('name_ph');
    }
}

// Lê os nomes das linhas, marca repetidos e libera o "Abrir a mesa!".
function _sincronizaSetup() {
    const linhas = [...setupLista().querySelectorAll('.linha-jogador:not(.vazia):not(.some)')];
    const nomes = linhas.map(_nomeDa);
    const conta = {};
    nomes.forEach(n => { if (n) conta[n.toLowerCase()] = (conta[n.toLowerCase()] || 0) + 1; });
    let repetido = false;
    linhas.forEach((li, i) => {
        const dup = !!nomes[i] && conta[nomes[i].toLowerCase()] > 1;
        li.classList.toggle('repetido', dup);
        repetido = repetido || dup;
    });

    state.players = nomes.filter(Boolean).map(name => ({ name, role: null }));
    guardaNomes(state.players.map(p => p.name));
    const n = state.players.length;
    document.getElementById('btn-start-game').disabled = repetido || n < 5 || n > MAX_JOGADORES;
    if (repetido)           showError(t('name_exists'));
    else if (n > 0 && n < 5) showError(t('min_players'));
    else                     showError('');
    _mostraLinhaEditada();   // o aviso some ou aparece e as linhas mudam de altura
}

// Monta a lista inteira a partir de state.players (ao entrar na tela).
function updateSetupUI() {
    fecharBarraNome();
    const lista = setupLista();
    lista.innerHTML = '';
    state.players.forEach(p => lista.appendChild(_linhaJogador(p.name)));
    _garanteLinhaVazia();
    _sincronizaSetup();
    refreshExtraCards();
}

// ── A barra de digitação, colada em cima do teclado ──
// No app, o plugin de teclado informa a altura exata; no navegador, o
// visualViewport encolhe quando o teclado virtual aparece.
const Teclado = { altura: 0 };

function _posicionaBarra() {
    const barra = barraNome();
    if (!barra.classList.contains('aberta')) return;
    let base;   // onde o teclado começa (ou o pé da tela, sem teclado)
    if (Teclado.altura > 0)        base = window.innerHeight - Teclado.altura;
    else if (window.visualViewport) base = visualViewport.offsetTop + visualViewport.height;
    else                            base = window.innerHeight;
    barra.style.setProperty('--barra-y', (base - barra.offsetHeight) + 'px');
    _mostraLinhaEditada();
}

// iPad deitado: o teclado toma quase metade da tela. A tela do setup sobe o
// que faltar (--sobe, no style.css) para a linha digitada ficar acima da barra.
// offsetTop não muda com a subida, então a conta vale no meio do movimento.
function _mostraLinhaEditada() {
    if (!NO_IPAD) return;
    const barra = barraNome();
    let sobe = 0;
    if (linhaEditada && barra.classList.contains('aberta')) {
        let pe = linhaEditada.offsetHeight + 12;
        for (let e = linhaEditada; e; e = e.offsetParent) pe += e.offsetTop;
        sobe = Math.max(0, pe - (parseFloat(barra.style.getPropertyValue('--barra-y')) || Infinity));
    }
    document.getElementById('screen-setup-players').style.setProperty('--sobe', sobe + 'px');
}

// Altura do teclado em --teclado: a janela de feedback sobe para o campo
// não ficar escondido embaixo dele.
function _marcaTeclado() {
    let altura = Teclado.altura;
    if (!altura && window.visualViewport) {
        altura = Math.max(0, window.innerHeight - (visualViewport.offsetTop + visualViewport.height));
    }
    document.documentElement.style.setProperty('--teclado', altura + 'px');
}

function editarLinha(li) {
    if (!li) return;
    if (linhaEditada && linhaEditada !== li) linhaEditada.classList.remove('editando');
    linhaEditada = li;
    li.classList.add('editando');
    const campo = campoNome();
    if (li.classList.contains('vazia')) {
        campo.value = '';
        const nome = li.querySelector('.nome');       // só o cursor piscando
        nome.removeAttribute('data-i18n');
        nome.textContent = '';
    } else {
        campo.value = _nomeDa(li);
    }
    const barra = barraNome();
    if (!barra.classList.contains('aberta')) {
        barra.classList.add('aberta');
        _posicionaBarra();
    }
    _mostraLinhaEditada();
    setTimeout(_mostraLinhaEditada, 340);   // a linha nova termina de nascer
    campo.focus();   // precisa acontecer dentro do toque, senão o iOS não abre o teclado
}

// Encerra a edição: linha de jogador que ficou sem nome sai da lista.
function _confirmaLinha() {
    const li = linhaEditada;
    if (!li) return;
    li.classList.remove('editando');
    linhaEditada = null;
    if (li.classList.contains('vazia')) {
        _garanteLinhaVazia();                      // devolve o "Nome do jogador"
    } else if (!_nomeDa(li)) {
        _removeLinha(li);
        _garanteLinhaVazia(true);
    }
    _sincronizaSetup();
}

function fecharBarraNome() {
    _confirmaLinha();
    const barra = barraNome();
    if (barra) barra.classList.remove('aberta');
    if (barra) _mostraLinhaEditada();
}

// Um botão da tela foi tocado com o teclado aberto: o nome fica e o teclado sai.
function largaTeclado() {
    fecharBarraNome();
    campoNome().blur();
}

// Com a barra aberta, tocar noutra linha não pode tirar o foco do campo —
// senão o teclado fecha e abre de novo.
setupLista().addEventListener('pointerdown', (e) => {
    if (linhaEditada && e.target.closest('.linha-jogador') && !e.target.closest('.lixeira')) e.preventDefault();
});

setupLista().addEventListener('click', (e) => {
    const li = e.target.closest('.linha-jogador');
    if (!li || li.classList.contains('some')) return;
    if (e.target.closest('.lixeira')) {
        _removeLinha(li);
        _garanteLinhaVazia(true);
        _sincronizaSetup();
        return;
    }
    if (li !== linhaEditada) {
        _confirmaLinha();
        editarLinha(li);
    }
});

// O que é digitado na barra aparece na linha. Começou a digitar na linha
// vazia, ela vira jogador e nasce outra embaixo.
campoNome().addEventListener('input', (e) => {
    let li = linhaEditada;
    if (!li) {   // digitou sem tocar numa linha (teclado físico): vai para a linha nova
        li = setupLista().querySelector('.linha-jogador.vazia:not(.some)');
        if (!li) return;
        linhaEditada = li;
        li.classList.add('editando');
    }
    const texto = e.target.value;
    const nome = li.querySelector('.nome');
    if (li.classList.contains('vazia')) {
        if (!texto.trim()) return;
        li.classList.remove('vazia');
        nome.removeAttribute('data-i18n');
        _garanteLinhaVazia(true);
    }
    nome.textContent = texto;
    _sincronizaSetup();
});

// "Próximo" do teclado: passa para a linha de baixo com o mesmo campo em
// foco, então o teclado não pisca. Na última linha, fecha.
campoNome().addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    let prox = linhaEditada ? linhaEditada.nextElementSibling : null;
    while (prox && prox.classList.contains('some')) prox = prox.nextElementSibling;
    _confirmaLinha();
    if (prox) { editarLinha(prox); return; }
    // Última linha: fecha a barra de vez — não depende de o campo perder o foco.
    largaTeclado();
});

campoNome().addEventListener('blur', () => fecharBarraNome());
document.getElementById('barra-ok').addEventListener('click', largaTeclado);
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { _posicionaBarra(); _marcaTeclado(); });

// Sortear os papéis e montar a primeira cena pesa no celular: é feito com a tela
// dos jogadores já apagada, sem ninguém ver.
document.getElementById('btn-start-game').addEventListener('click', () => {
    largaTeclado();
    Passagem.passa(initializeGame);
});

// ============================================
// INICIALIZAÇÃO DA PARTIDA
// ============================================

function initializeGame() {
    const pCount = state.players.length;
    state.config = GAME_CONFIG[pCount];
    state.extras = extrasEscolhidas();
    state.currentSheriffIndex = Math.floor(Math.random() * pCount);

    let roles = [];
    for (let i = 0; i < state.config.outlaws; i++) roles.push('OUTLAW');
    for (let i = 0; i < pCount - state.config.outlaws; i++) roles.push('LAW');
    roles = shuffle(roles);
    state.players.forEach((p, i) => {
        p.role = roles[i]; p.isBoss = false; p.isDelegado = false;
        p.isEscrivao = false; p.isFalsificador = false;
    });

    if (state.extras.roles) {
        let outlawsIdx = state.players.map((p, i) => p.role === 'OUTLAW' ? i : -1).filter(i => i !== -1);
        let lawIdx     = state.players.map((p, i) => p.role === 'LAW'    ? i : -1).filter(i => i !== -1);
        state.bossIndex = outlawsIdx[Math.floor(Math.random() * outlawsIdx.length)];
        state.players[state.bossIndex].isBoss = true;
        state.delegadoIndex = lawIdx[Math.floor(Math.random() * lawIdx.length)];
        state.players[state.delegadoIndex].isDelegado = true;
        let commonOutlaws = outlawsIdx.filter(i => i !== state.bossIndex);
        state.delegadoTargetIndex = commonOutlaws[Math.floor(Math.random() * commonOutlaws.length)];

        if (state.extras.farsante) {
            // Falsificador: um fora-da-lei comum (nunca o Chefe).
            let falsCandidates = commonOutlaws;
            state.falsificadorIndex = falsCandidates[Math.floor(Math.random() * falsCandidates.length)];
            state.players[state.falsificadorIndex].isFalsificador = true;
            // Escrivão: um membro da Lei comum (nunca o Delegado).
            let escrCandidates = lawIdx.filter(i => i !== state.delegadoIndex);
            state.escrivaoIndex = escrCandidates[Math.floor(Math.random() * escrCandidates.length)];
            state.players[state.escrivaoIndex].isEscrivao = true;
            // O Delegado NÃO vê o Falsificador. Reescolhe o alvo visível entre
            // os comuns que não sejam o Falsificador (e já não é o Chefe).
            let visiveis = commonOutlaws.filter(i => i !== state.falsificadorIndex);
            if (visiveis.length > 0) {
                state.delegadoTargetIndex = visiveis[Math.floor(Math.random() * visiveis.length)];
            }
            // Se não houver outro comum visível, o Delegado vê o Chefe (com Farsante
            // ele PODE ver o Chefe). Garante que sempre haja um nome.
            else {
                state.delegadoTargetIndex = state.bossIndex;
            }
        } else {
            state.falsificadorIndex = -1;
            state.escrivaoIndex = -1;
        }
    }

    if (state.extras.revolver) {
        state.revolverOwnerIndex = Math.floor(Math.random() * pCount);
        state.revolverPreviousOwnerIndex = -1;
    }

    state.currentPlayerInteractionIndex = 0;
    state.pendingAction = 'REVEAL';
    state.emAndamento = true;
    avisaPartida('comecou', { modo: 'um_celular', pessoas: pCount, extras: state.extras });
    startInteractionLoop();
}

// Avisa que uma partida começou, andou, parou (alguém saiu dela) ou terminou: quem
// escuta é o estatisticas.js. `chave` identifica a partida no modo online.
function avisaPartida(fase, detail = {}) {
    document.dispatchEvent(new CustomEvent('saloon:partida-' + fase, { detail }));
}

// Até onde a partida foi. As etapas: 'cartas', 'equipe' (o xerife escolhe), 'voto',
// 'missao' (as fichas), 'resultado', 'duelo' e 'chefe' (o tiro no Delegado).
function anotaEtapa(etapa) {
    avisaPartida('andou', { modo: 'um_celular', etapa, missao: state.currentMissionIndex + 1, placar: placarDe(state.missionResults) });
}
// As missões já jogadas, na ordem: 'LFL' (L, a Lei venceu; F, os Fora da Lei).
const placarDe = (resultados) => Object.values(resultados || {}).filter(r => typeof r === 'boolean').map(r => (r ? 'L' : 'F')).join('');

// ============================================
// LOOP DE INTERAÇÕES (PASS-AND-PLAY)
// ============================================

// Cada vez que o celular troca de mão (Passagem, em fx.js).
function startInteractionLoop() {
    Passagem.passa(proximaVez);
}

function proximaVez() {
    let targetIndex = -1;

    if (state.pendingAction === 'REVEAL') {
        if (state.currentPlayerInteractionIndex >= state.players.length) return endInteractionLoop();
        targetIndex = state.currentPlayerInteractionIndex;
    } else if (state.pendingAction === 'MISSION') {
        if (state.currentPlayerInteractionIndex >= state.currentTeamProposal.length) return endInteractionLoop();
        targetIndex = state.currentTeamProposal[state.currentPlayerInteractionIndex];
    } else if (state.pendingAction === 'DUEL') {
        if (state.duel.stage === 0)      targetIndex = state.duel.shooterIndex;
        else if (state.duel.stage === 1) targetIndex = state.duel.targetIndex;
        else return endInteractionLoop();
    }

    const name = state.players[targetIndex].name;
    // A carta e as fichas têm cena própria, que já começa com o "passe o
    // celular" (abrirMesa); o duelo usa a tela de passar.
    if (state.pendingAction === 'REVEAL' || state.pendingAction === 'MISSION') executeInteraction(targetIndex);
    else showPassConfirm(name, 'pass_to', () => executeInteraction(targetIndex));
}

function executeInteraction(targetIndex) {
    if (state.pendingAction === 'REVEAL')       executeRevealPhase(targetIndex);
    else if (state.pendingAction === 'MISSION') executeMissionPhase(targetIndex);
    else if (state.pendingAction === 'DUEL')    executeDuelActionPhase(targetIndex);
}

function endInteractionLoop() {
    if (state.pendingAction === 'REVEAL')       startBoardTurn();
    else if (state.pendingAction === 'MISSION') showSuspenseScreen();
    else if (state.pendingAction === 'DUEL')    showDuelSuspense();
}

// ============================================
// REVELAÇÃO DE IDENTIDADE (A CARTA)
// ============================================

// Nomes são digitados livremente; onde entram em HTML (carta), vão como texto.
const escapaHtml = (s) => String(s).replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Monta os dados que a carta vai exibir para um jogador offline
function buildRoleData(playerIdx) {
    const p = state.players[playerIdx];
    let suitKey = p.role;
    if (p.isDelegado) suitKey = 'DELEGADO';
    else if (p.isBoss) suitKey = 'BOSS';
    else if (p.isEscrivao) suitKey = 'ESCRIVAO';
    else if (p.isFalsificador) suitKey = 'FALSIFICADOR';

    const data = {
        team: p.role,
        suitKey: suitKey,
        hasRevolver: state.extras.revolver && playerIdx === state.revolverOwnerIndex
    };

    if (p.role === 'LAW') {
        data.desc1 = t('law_desc1');
        data.desc2 = t('law_desc2');
        if (p.isDelegado) {
            data.name = t('role_delegado');
            // Delegado vê os fora-da-lei, MENOS o Falsificador (quando Farsante ativa).
            // Sem Farsante, não vê o Chefe. Aqui o alvo já é um comum != Chefe.
            data.delegateHtml = t('delegate_notice', { name: escapaHtml(state.players[state.delegadoTargetIndex].name) });
        } else if (p.isEscrivao) {
            data.name = t('role_escrivao');
            data.desc1 = t('escrivao_desc1');
            data.desc2 = '';
            // Vê dois nomes: o Delegado verdadeiro e o Falsificador, embaralhados.
            const dois = shuffle([
                state.players[state.delegadoIndex].name,
                state.players[state.falsificadorIndex].name
            ]);
            data.escrivaoNames = dois.map(escapaHtml);
        } else {
            data.name = t('role_law');
        }
    } else {
        data.desc1 = t('outlaw_desc1');
        if (p.isBoss) {
            data.name = t('role_boss');
            data.desc2 = t('boss_desc2');
        } else if (p.isFalsificador) {
            data.name = t('role_falsificador');
            data.desc2 = t('falsificador_desc2');
            data.falsificadorNotice = true;
        } else {
            data.name = t('role_outlaw');
            data.desc2 = t('outlaw_desc2');
        }
        // Falsificador e Chefe veem os outros fora-da-lei, como qualquer bandido.
        data.outlaws = [];
        state.players.forEach((op, opIdx) => {
            if (op.role === 'OUTLAW' && opIdx !== playerIdx) {
                data.outlaws.push(escapaHtml(op.name) + (op.isBoss ? ' ' + t('boss_tagged') : ''));
            }
        });
    }
    return data;
}

function executeRevealPhase(playerIdx) {
    showScreen('screen-mesa');
    runRevealScene(buildRoleData(playerIdx), state.players[playerIdx].name, () => {
        state.currentPlayerInteractionIndex++;
        startInteractionLoop();
    });
}

// ============================================
// TABULEIRO
// ============================================

function startBoardTurn() {
    anotaEtapa('equipe');
    showScreen('screen-board');
    updateBoardUI();

    state.currentTeamProposal = [];
    const sheriff = state.players[state.currentSheriffIndex];
    const reqSize = state.config.missions[state.currentMissionIndex];

    document.getElementById('current-sheriff-name').innerText = sheriff.name;
    document.getElementById('mission-size-req').innerText = reqSize;
    document.getElementById('current-mission-num').innerText = state.currentMissionIndex + 1;
    document.getElementById('team-selection-area').classList.remove('hidden');

    const teamList = document.getElementById('team-select-list');
    teamList.innerHTML = '';
    state.players.forEach((p, idx) => {
        const div = document.createElement('div');
        div.className = 'selectable-item';
        div.setAttribute('role', 'checkbox');
        div.innerText = p.name;
        div.onclick = () => toggleTeamSelection(idx, div, reqSize);
        teamList.appendChild(div);
    });

    validateTeamSubmitBtn(reqSize);
}

function updateBoardUI() {
    const mContainer = document.getElementById('mission-track-container');
    const newly = (state._justResolvedMission !== undefined) ? state._justResolvedMission : -1;
    state._justResolvedMission = undefined;
    buildMissionTrack(
        mContainer,
        state.config.missions,
        state.missionResults,
        state.currentMissionIndex,
        state.config.twoFailsRequired === undefined ? -1 : state.config.twoFailsRequired,
        newly
    );

    // Zerado, o placar de rejeições é só ruído: aparece na primeira equipe
    // rejeitada e some de novo quando uma equipe for aprovada.
    document.querySelector('#screen-board .reject-track').classList.toggle('hidden', state.rejectedTeams === 0);
    document.getElementById('reject-count').innerText = state.rejectedTeams;
    const rDots = document.getElementById('reject-dots-container');
    rDots.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const dot = document.createElement('div');
        dot.className = "reject-dot";
        dot.innerHTML = rejectChipSVG(i < state.rejectedTeams);
        rDots.appendChild(dot);
    }
}

function toggleTeamSelection(idx, divEl, reqSize) {
    const pos = state.currentTeamProposal.indexOf(idx);
    if (pos >= 0) {
        state.currentTeamProposal.splice(pos, 1);
        divEl.classList.remove('selected');
    } else {
        if (state.currentTeamProposal.length < reqSize) {
            state.currentTeamProposal.push(idx);
            divEl.classList.add('selected');
        }
    }
    validateTeamSubmitBtn(reqSize);
}

function validateTeamSubmitBtn(reqSize) {
    const btn = document.getElementById('btn-submit-team');
    btn.disabled = state.currentTeamProposal.length !== reqSize;
    btn.onclick = () => showGroupVotingPhase();
}

// ============================================
// VOTAÇÃO EM GRUPO
// ============================================

function showGroupVotingPhase() {
    anotaEtapa('voto');
    showScreen('screen-voting');
    const majority = Math.floor(state.players.length / 2) + 1;
    document.getElementById('majority-number').innerText = majority;
    document.getElementById('voting-sheriff-name').innerText = state.players[state.currentSheriffIndex].name;

    const previewList = document.getElementById('voting-team-preview');
    previewList.innerHTML = '';
    state.currentTeamProposal.forEach(tIdx => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.textContent = state.players[tIdx].name;
        li.appendChild(span);
        previewList.appendChild(li);
    });

    document.getElementById('btn-vote-trust-group').onclick    = () => processGroupVote(true);
    document.getElementById('btn-vote-distrust-group').onclick = () => processGroupVote(false);
}

function processGroupVote(approved) {
    if (approved) {
        state.rejectedTeams = 0;
        state.currentPlayerInteractionIndex = 0;
        state.pendingAction = 'MISSION';
        state.missionChoices = [];
        anotaEtapa('missao');
        startInteractionLoop();
    } else {
        state.rejectedTeams++;
        if (state.rejectedTeams >= 5) {
            return endGame('win_outlaw_rejects');
        }
        state.currentSheriffIndex = (state.currentSheriffIndex + 1) % state.players.length;
        startBoardTurn();
    }
}

// ============================================
// EXECUÇÃO DE MISSÃO
// ============================================

function executeMissionPhase(playerIdx) {
    showScreen('screen-mesa');
    const p = state.players[playerIdx];

    runMissionScene(p.name, {
        rowId: 'mission-chip-row',
        warnId: 'mission-law-warning',
        confirmId: 'mission-confirm',
        nextBtnId: 'mission-next-btn',
        isLaw: p.role === 'LAW',
        onChoice: (isSuccess) => { state._pendingMissionChoice = isSuccess; },
        onNext: () => {
            state.missionChoices.push(state._pendingMissionChoice);
            state._pendingMissionChoice = undefined;
            state.currentPlayerInteractionIndex++;
            startInteractionLoop();
        }
    });
}

function submitMission(isSuccess) {
    state.missionChoices.push(isSuccess);
    state.currentPlayerInteractionIndex++;
    startInteractionLoop();
}

function showSuspenseScreen() {
    // Pausa antes de revelar: o último da equipe devolve o celular para a
    // mesa, e alguém toca quando todos estiverem olhando. O suspense das
    // fichas caindo continua na própria tela de resultado.
    showParede({
        eyebrow: t('mission_ready'),
        titulo:  numaLinha(t('mission_n', { n: state.currentMissionIndex + 1 })),
        nota:    t('mission_ready_note'),
        botao:   t('see_result'),
        espera:  1200,
        aoTocar: processMission
    });
}

function processMission() {
    showScreen('screen-mission-result');
    const sabotages = state.missionChoices.filter(c => c === false).length;
    const failsRequired = state.config.twoFailsRequired === state.currentMissionIndex ? 2 : 1;
    const missionSuccess = sabotages < failsRequired;
    state.missionResults[state.currentMissionIndex] = missionSuccess;
    state._justResolvedMission = state.currentMissionIndex;
    anotaEtapa('resultado');

    playMissionResult({
        rowId: 'result-chip-row',
        boardId: 'sabotage-board',
        numId: 'sabotage-number',
        outcomeId: 'mission-outcome',
        loreId: 'mission-outcome-lore',
        nextBtnId: 'btn-mission-result-next',
        sabotages: sabotages,
        total: state.missionChoices.length,
        missionSuccess: missionSuccess,
        onNext: () => {
            const winsLaw    = state.missionResults.filter(r => r === true).length;
            const winsOutlaw = state.missionResults.filter(r => r === false).length;

            if (winsLaw >= 3) {
                if (state.extras.roles) return showBossAssassination();
                else return endGame('win_law_missions');
            } else if (winsOutlaw >= 3) {
                return endGame('win_outlaw_missions');
            }

            if ((state.currentMissionIndex === 1 || state.currentMissionIndex === 2) && state.extras.revolver) {
                startDuelChoosePhase();
            } else {
                state.currentMissionIndex++;
                state.currentSheriffIndex = (state.currentSheriffIndex + 1) % state.players.length;
                startBoardTurn();
            }
        }
    });
}

// ============================================
// SISTEMA DE DUELO
// ============================================

function startDuelChoosePhase() {
    anotaEtapa('duelo');
    state.duel.shooterIndex = state.revolverOwnerIndex;
    showScreen('screen-duel-choose');
    document.getElementById('duel-owner-name').innerHTML = t('duel_owner_has', { name: `<span class="sheriff-plaque">${escapaHtml(state.players[state.duel.shooterIndex].name)}</span>` });

    const targetsList = document.getElementById('duel-targets-list');
    targetsList.innerHTML = '';
    let targetSelected = -1;

    state.players.forEach((p, idx) => {
        if (idx !== state.duel.shooterIndex && idx !== state.revolverPreviousOwnerIndex) {
            const div = document.createElement('div');
            div.className = 'selectable-item';
            div.setAttribute('role', 'radio');
            div.innerText = p.name;
            div.onclick = () => {
                const prev = targetsList.querySelector('.selected');
                if (prev) prev.classList.remove('selected');
                div.classList.add('selected');
                targetSelected = idx;
                document.getElementById('btn-challenge').disabled = false;
            };
            targetsList.appendChild(div);
        }
    });

    document.getElementById('btn-challenge').disabled = true;
    document.getElementById('btn-challenge').onclick = () => {
        state.duel.targetIndex = targetSelected;
        state.duel.stage = 0;
        state.pendingAction = 'DUEL';
        startInteractionLoop();
    };

    document.getElementById('btn-skip-duel').onclick = () => {
        state.currentMissionIndex++;
        state.currentSheriffIndex = (state.currentSheriffIndex + 1) % state.players.length;
        startBoardTurn();
    };
}

function executeDuelActionPhase(playerIdx) {
    showScreen('screen-duel-action');
    const isShooter = state.duel.stage === 0;
    document.getElementById('duel-action-title').innerText = isShooter ? t('duel_started_you') : t('duel_challenged');
    document.getElementById('btn-duel-shoot').onclick = () => submitDuelAction(isShooter, true);
    document.getElementById('btn-duel-down').onclick  = () => submitDuelAction(isShooter, false);
}

function submitDuelAction(isShooter, didShoot) {
    // ATENÇÃO: nenhum som aqui — a escolha do duelo é SECRETA.
    // Tocar o tiro neste momento revelaria a decisão do jogador.
    if (isShooter) {
        state.duel.shooterAction = didShoot;
        state.duel.stage = 1;
        startInteractionLoop();
    } else {
        state.duel.targetAction = didShoot;
        state.duel.stage = 2;
        state.revolverPreviousOwnerIndex = state.duel.shooterIndex;
        state.revolverOwnerIndex = state.duel.targetIndex;
        Passagem.passa(showDuelSuspense);
    }
}

function showDuelSuspense() {
    showScreen('screen-duel-suspense');
    const nome = (i) => state.players[i].name;
    document.getElementById('duel-suspense-cara').innerHTML = frenteAFrente(nome(state.duel.shooterIndex), nome(state.duel.targetIndex), null);
    AudioManager.playSFX('click', Passagem.mexendo ? 1.45 : 1.3);   // os dois sacam
    document.getElementById('btn-reveal-duel-result').onclick = () => processDuelResult();
}

// O resultado é a manchete da tela; a outra frase explica. Quando um atirou e
// o outro não, a manchete é a traição.
function frasesDoDuelo(chave) {
    const [frase1, frase2 = ''] = t(chave).split('<br>');
    return chave === 'duel_mixed' ? [frase2, frase1] : [frase1, frase2];
}
function mostraDesfecho(chave, idManchete, idTexto) {
    const [titulo, texto] = frasesDoDuelo(chave);
    const manchete = document.getElementById(idManchete);
    manchete.textContent = titulo;
    manchete.style.setProperty('--frase', [...titulo].length);
    carimba(manchete, 900);   // depois do tiro
    document.getElementById(idTexto).textContent = texto;
}

// O tiro toca junto com o clarão da cena (os tempos são os do style.css).
function somDoDuelo(fim) {
    const tiros = { atiraram: [0.5, 0.68], traicao: [0.5] }[fim];
    if (!tiros) return AudioManager.playSFX('click', 0.55);
    tiros.forEach(s => {
        AudioManager.playSFX('shot', s);
        setTimeout(() => Haptics.thud(), s * 1000);
    });
}

function processDuelResult() {
    showScreen('screen-duel-result');
    const sShoot = state.duel.shooterAction;
    const tShoot = state.duel.targetAction;
    const chave = sShoot && tShoot ? 'duel_both_shot' : (!sShoot && !tShoot ? 'duel_both_down' : 'duel_mixed');
    mostraDesfecho(chave, 'duel-result-head', 'duel-result-text');
    const fim = { duel_both_shot: 'atiraram', duel_both_down: 'baixaram', duel_mixed: 'traicao' }[chave];
    const nome = (i) => state.players[i].name;
    document.getElementById('duel-result-cara').innerHTML = frenteAFrente(nome(state.duel.shooterIndex), nome(state.duel.targetIndex), null, fim);
    somDoDuelo(fim);
    const hasIntimidation = chave !== 'duel_mixed';

    document.getElementById('btn-duel-result-next').onclick = () => {
        if (hasIntimidation) {
            const shooterName = state.players[state.duel.shooterIndex].name;
            Passagem.passa(() => showPassConfirm(shooterName, 'confidential_to', () => showDuelReveal(state.duel.targetIndex)));
        } else {
            finishDuelEntirely();
        }
    };
}

function showDuelReveal(shownIdx) {
    showScreen('screen-duel-reveal');
    document.getElementById('intimidated-name').innerText = state.players[shownIdx].name;
    const rLabel = document.getElementById('intimidated-role');
    // O Falsificador parece da Lei no duelo (é o disfarce dele).
    const alvo = state.players[shownIdx];
    if (alvo.role === 'LAW' || alvo.isFalsificador) {
        rLabel.innerText  = t('law_resistance');
        rLabel.className  = "neon-text blue display";
    } else {
        rLabel.innerText  = t('outlaw_team');
        rLabel.className  = "neon-text red display";
    }
    document.getElementById('btn-duel-understood').onclick = () => Passagem.passa(finishDuelEntirely);
}

function finishDuelEntirely() {
    state.currentMissionIndex++;
    state.currentSheriffIndex = (state.currentSheriffIndex + 1) % state.players.length;
    startBoardTurn();
}

// ============================================
// ASSASSINATO DO CHEFE
// ============================================

function showBossAssassination() {
    anotaEtapa('chefe');
    showScreen('screen-boss-assassination');
    carimba(document.querySelector('#screen-boss-assassination h2'), 120);
    const assassinateList = document.getElementById('assassination-list');
    assassinateList.innerHTML = '';
    let targetSelected = -1;

    state.players.forEach((p, idx) => {
        if (idx !== state.bossIndex) {
            const div = document.createElement('div');
            div.className = 'selectable-item';
            div.setAttribute('role', 'radio');
            div.innerText = p.name;
            div.onclick = () => {
                const prev = assassinateList.querySelector('.selected');
                if (prev) prev.classList.remove('selected');
                div.classList.add('selected');
                targetSelected = idx;
                document.getElementById('btn-boss-shoot').disabled = false;
            };
            assassinateList.appendChild(div);
        }
    });

    // Numa partida nova o botão tem de começar travado de novo, senão dava
    // para atirar sem escolher ninguém.
    document.getElementById('btn-boss-shoot').disabled = true;
    document.getElementById('btn-boss-shoot').onclick = () => {
        if (targetSelected < 0) return;
        AudioManager.playSFX('shot');
        Haptics.thud();
        if (targetSelected === state.delegadoIndex) {
            endGame('win_boss_shot');
        } else {
            endGame('win_boss_missed');
        }
    };
}

// ============================================
// FIM DE JOGO
// ============================================

// Ninguém chegou ao fim de uma partida neste aparelho ainda: as configurações
// recomendam começar sem expansões.
function primeiraVez() {
    try { return !(parseInt(localStorage.getItem('saloon_partidas'), 10) > 0); } catch (e) { return false; }
}

// Pede avaliação na App Store no fim da partida: nunca na primeira do
// aparelho e no máximo uma vez por semana. Quem decide se o aviso aparece é
// a Apple (no máximo 3 vezes por ano); no site não há plugin e nada
// acontece. Fora do aviso, há o link "Avaliar o Saloon" no menu e nas telas
// de fim (.so-no-app), que a pessoa toca se quiser: a Apple não deixa o jogo
// ter uma janela própria pedindo avaliação. Espera a tela de fim assentar para não cobrir o resultado,
// e desiste se a pessoa já saiu dela.
// `chave` vem do modo online, onde a tela de fim pode ser refeita (o app
// reabre, a conexão volta): cada partida conta uma vez só.
const INTERVALO_AVALIACAO = 7 * 24 * 60 * 60 * 1000;
function contaPartidaEPedeAvaliacao(chave) {
    let n, ultimo;
    try {
        if (chave) {
            if (localStorage.getItem('saloon_ultima_online') === chave) return;
            localStorage.setItem('saloon_ultima_online', chave);
        }
        n = (parseInt(localStorage.getItem('saloon_partidas'), 10) || 0) + 1;
        localStorage.setItem('saloon_partidas', String(n));
        ultimo = parseInt(localStorage.getItem('saloon_avaliacao'), 10) || 0;
    } catch (e) { return; }
    const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.InAppReview;
    if (!plugin || n < 2 || Date.now() - ultimo < INTERVALO_AVALIACAO) return;
    setTimeout(() => {
        if (!document.querySelector('#screen-game-over.active, #screen-online-game-over.active')) return;
        try {
            localStorage.setItem('saloon_avaliacao', String(Date.now()));
            plugin.requestReview().catch(() => {});
        } catch (e) { /* nada */ }
    }, REDUCED_MOTION ? 0 : 2500);
}

// Os cinco finais: a chave é a do texto que explica. Quem vence e o nome que vai para
// as estatísticas.
const FINAIS = {
    win_law_missions:    ['LAW',    'lei_missoes'],
    win_boss_missed:     ['LAW',    'lei_tiro'],
    win_outlaw_missions: ['OUTLAW', 'fora_missoes'],
    win_outlaw_rejects:  ['OUTLAW', 'fora_rejeicoes'],
    win_boss_shot:       ['OUTLAW', 'fora_tiro'],
};
function endGame(motivo) {
    const [winner, fim] = FINAIS[motivo];
    showScreen('screen-game-over');
    carimba(document.getElementById('game-over-title'), 150);
    avisaPartida('terminou', { modo: 'um_celular', fim, placar: placarDe(state.missionResults) });
    contaPartidaEPedeAvaliacao();
    document.getElementById('game-over-reason').innerText = t(motivo);

    document.body.classList.remove('bg-winner-law', 'bg-winner-outlaw');
    if (winner === 'LAW') {
        AudioManager.playSFX('success');
        document.body.classList.add('bg-winner-law');
        Haptics.success();
    } else if (winner === 'OUTLAW') {
        AudioManager.playSFX('fail');
        document.body.classList.add('bg-winner-outlaw');
        Haptics.failure();
    }

    const lawUl = document.getElementById('final-law-list');
    const outUl = document.getElementById('final-outlaw-list');
    lawUl.innerHTML = '';
    outUl.innerHTML = '';

    state.emAndamento = false;
    // Cada nome com o ícone do papel (o mesmo da carta) e o cargo, se tiver.
    state.players.forEach(p => {
        let papel = p.role, cargo = '';
        if (p.isBoss)              { papel = 'BOSS';         cargo = t('tag_boss'); }
        else if (p.isDelegado)     { papel = 'DELEGADO';     cargo = t('tag_delegado'); }
        else if (p.isEscrivao)     { papel = 'ESCRIVAO';     cargo = t('tag_escrivao'); }
        else if (p.isFalsificador) { papel = 'FALSIFICADOR'; cargo = t('tag_falsificador'); }
        const li = document.createElement('li');
        li.className = 'final-li';
        li.innerHTML = `<span class="final-icone">${suitSVG(papel)}</span><span class="final-nome"></span><span class="final-cargo"></span>`;
        li.querySelector('.final-nome').textContent = p.name;
        li.querySelector('.final-cargo').textContent = cargo.replace(/[()]/g, '').trim();
        (p.role === 'LAW' ? lawUl : outUl).appendChild(li);
    });

    document.getElementById('btn-play-again').onclick = () => {
        resetGameState();
        updateSetupUI();
        showScreen('screen-setup-players');
    };
}

// ============================================
// TUTORIAL
// ============================================

let lastScreenId = 'screen-mode-select';

function toggleExtra(nome) {
    const chk = document.getElementById('chk-' + nome);

    // Farsante depende do Distintivo: sem ele, sacode o card do requisito.
    if (nome === 'farsante' && !document.getElementById('chk-roles').checked) {
        const distCard = document.getElementById('card-roles');
        distCard.classList.add('shake-req');
        setTimeout(() => distCard.classList.remove('shake-req'), 500);
        chk.checked = false;
        refreshExtraCards();
        return;
    }

    chk.checked = !chk.checked;

    // Desligar o Distintivo desliga a Farsante junto.
    if (nome === 'roles' && !chk.checked) {
        document.getElementById('chk-farsante').checked = false;
    }
    refreshExtraCards();
}

// As expansões ligadas no "Um só celular". A Farsante só vale com o Distintivo.
function extrasEscolhidas() {
    const ligada = (nome) => document.getElementById('chk-' + nome).checked;
    return { roles: ligada('roles'), revolver: ligada('revolver'), farsante: ligada('farsante') && ligada('roles') };
}

// O desenho de cada expansão ligada, para o botão das configurações (aqui e na sala).
function artesDasExpansoes(ex) {
    const artes = [ex.roles && ['distintivo', 'extra_roles'], ex.roles && ex.farsante && ['farsante', 'extra_farsante'], ex.revolver && ['duelo', 'extra_revolver']]
        .filter(Boolean).map(([arte, nome]) => `<img class="rule-icon" src="images/extras/${arte}.svg" alt="${t(nome)}">`).join('');
    return artes && `<span class="resumo-artes">${artes}</span>`;
}

function refreshExtraCards() {
    const rolesOn = document.getElementById('chk-roles').checked;

    ['roles', 'farsante', 'revolver'].forEach(nome => {
        document.getElementById('card-' + nome).setAttribute('aria-checked', document.getElementById('chk-' + nome).checked);
    });

    // O aviso "Requer Distintivo" só faz sentido enquanto o requisito não foi atendido.
    document.getElementById('card-farsante').classList.toggle('disabled-card', !rolesOn);
    document.getElementById('card-farsante').setAttribute('aria-disabled', !rolesOn);

    // O botão da tela dos jogadores diz o que está ligado.
    const artes = artesDasExpansoes(extrasEscolhidas()), resumo = document.getElementById('config-local-resumo');
    resumo.innerHTML = artes || t(primeiraVez() ? 'no_expansions_first' : 'no_expansions');
    resumo.classList.toggle('ligadas', !!artes);
    document.getElementById('config-local-nota').classList.toggle('hidden', !primeiraVez());
}

let tutorialAtual = null;
let regrasPorEscrito = false;
let janelaDeVolta = null;   // a janela em que estava o "i" desta explicação
function showTutorial(type, escrito = false) {
    tutorialAtual = type;
    regrasPorEscrito = escrito;
    const activeScreen = document.querySelector('.screen.active');
    if (activeScreen && activeScreen.id !== 'screen-tutorial') {
        lastScreenId = activeScreen.id;
        janelaDeVolta = null;
    }
    const contentDiv = document.getElementById('tutorial-content');
    const titulos = { GENERAL: 'how_to_play', DELEGADO: 'extra_roles', FARSANTE: 'extra_farsante', REVOLVER: 'extra_revolver', PARTY: 'party_mode_title' };
    document.getElementById('tutorial-title').innerText = t(titulos[type] || 'how_to_play');

    // O "Como jogar" e as expansões são filmes em cenas; as regras por escrito
    // ficam a um toque. Ao trocar de um para o outro, o que sai se apaga no lugar.
    const temFilme = Aula.tem(type), filme = temFilme && !escrito;
    const aula = document.getElementById('aula'), regras = contentDiv.parentElement;
    const [entra, sai] = filme ? [aula, regras] : [regras, aula];
    recebeTela(entra);
    if (!REDUCED_MOTION && activeScreen && activeScreen.id === 'screen-tutorial' && !sai.classList.contains('hidden')) despedeTela(sai);
    if (!filme) _escreveRegras(type, contentDiv);
    const mostra = (id, sim) => document.getElementById(id).classList.toggle('hidden', !sim);
    aula.classList.toggle('hidden', !filme);
    regras.classList.toggle('hidden', filme);
    mostra('aula-proximo', filme);
    mostra('aula-troca', temFilme);
    const troca = document.getElementById('aula-troca');
    troca.lastElementChild.textContent = t(filme ? 'aula_ler' : 'aula_ver');
    troca.classList.toggle('no-texto', !filme);
    troca.onclick = () => showTutorial(type, filme);
    Aula.para();
    if (!filme) _revelaAoRolar(contentDiv);
    showScreen('screen-tutorial');
    if (filme) Aula.abre(type).catch(() => showTutorial(type, true));
    else _avisoRolar(contentDiv);
}

// As regras (ou a explicação de uma expansão) por escrito.
function _escreveRegras(type, contentDiv) {
    // Tutorial que não existe neste idioma (o do Modo Party, do site): inglês.
    const tut = (lang) => (I18N[lang].tutorials || {})[type];
    contentDiv.innerHTML = tut(LANG) || tut('en') || tut('pt') || '';

    // As cartinhas usam a moldura e o ícone das cartas de verdade, e começam
    // com o verso para cima: viram quando aparecem na tela.
    const DA_LEI = ['LAW', 'DELEGADO', 'ESCRIVAO'];
    contentDiv.querySelectorAll('.mini-card[data-papel]').forEach(c => {
        const papel = c.dataset.papel;
        c.classList.add(DA_LEI.includes(papel) ? 'team-law' : 'team-outlaw');
        c.innerHTML = `<div class="mini-inner">`
            + `<div class="mini-face mini-frente"><div class="face-frame"></div><span class="mini-icone">${suitSVG(papel)}</span>${c.innerHTML}</div>`
            + `<div class="mini-face mini-verso"></div></div>`;
    });
    // E as fichas, as mesmas do tabuleiro. "lei:2" = missão de 2 já cumprida
    // (vira do verso numerado para o resultado), "3" = a jogar, "3!" = a atual.
    contentDiv.querySelectorAll('.chips-row[data-fichas]').forEach(row => {
        row.innerHTML = row.dataset.fichas.split(' ').map((f, i) => {
            const [tipo, n] = f.split(':');
            if (n) return `<div class="tut-ficha resolvida" style="--i:${i}"><div class="tf-inner">`
                + `<div class="tf-lado">${chipBackNumbered(n)}</div>`
                + `<div class="tf-lado tf-frente">${_chipArt(tipo)}</div></div></div>`;
            const atual = tipo.endsWith('!');
            return `<div class="tut-ficha${atual ? ' atual' : ''}" style="--i:${i}">${chipBackNumbered(tipo.replace('!', ''))}</div>`;
        }).join('');
    });
    contentDiv.scrollTop = 0;
}

// Cada parte do tutorial anima quando entra na tela ao rolar. As que já
// aparecem juntas entram em cascata (--atraso).
let _tutObservador = null;
function _revelaAoRolar(contentDiv) {
    const alvos = contentDiv.querySelectorAll('.tut-sub, .card, .teams, .chips-row, .chip-legenda, .trilha, .passo, .alerta, .nota');
    alvos.forEach(el => el.classList.add('revela'));
    if (_tutObservador) _tutObservador.disconnect();
    if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
        alvos.forEach(el => el.classList.add('visivel'));
        return;
    }
    _tutObservador = new IntersectionObserver((entradas) => {
        let k = 0;
        entradas.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.style.setProperty('--atraso', (k++ * 0.09) + 's');
            e.target.classList.add('visivel');
            _tutObservador.unobserve(e.target);
        });
    }, { root: contentDiv, threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    alvos.forEach(el => _tutObservador.observe(el));
}

// Quem abre o tutorial não sabe que tem mais embaixo: a pílula "deslize
// para ver mais" aparece logo que ele abre e volta sempre que a pessoa para
// de rolar com conteúdo ainda por ver (depois das fichas, por exemplo).
// Some enquanto rola e no fim da página. Tocar nela rola um pedaço.
function _avisoRolar(contentDiv) {
    const aviso = document.getElementById('tut-rolar');
    const temMais = () => contentDiv.scrollHeight - contentDiv.clientHeight - contentDiv.scrollTop > 40;
    // Aparece e, se ninguém rolar, sai sozinho depois de uns segundos para
    // não ficar tapando o texto de quem está lendo.
    const mostraDaquiA = (ms) => {
        clearTimeout(aviso._timer);
        clearTimeout(aviso._some);
        aviso._timer = setTimeout(() => {
            if (!temMais()) return;
            aviso.classList.remove('escondida');
            aviso._some = setTimeout(() => aviso.classList.add('escondida'), 4000);
        }, REDUCED_MOTION ? 0 : ms);
    };
    aviso.classList.add('escondida');
    contentDiv.onscroll = () => {
        aviso.classList.add('escondida');
        mostraDaquiA(1400);
    };
    aviso.onclick = () => contentDiv.scrollBy({ top: contentDiv.clientHeight * 0.6, behavior: 'smooth' });
    mostraDaquiA(900);
}

function closeTutorial() {
    Aula.para();
    showScreen(lastScreenId);
    if (janelaDeVolta) abreJanela(janelaDeVolta.id, janelaDeVolta.aoFechar);
    janelaDeVolta = null;
}

// O "i" de uma expansão, na janela das configurações: ela sai da frente da explicação e
// volta quando a explicação fecha. Se a partida começar antes, não volta mais.
function explicaDaJanela(type, id) {
    const aoFechar = document.getElementById(id)._aoFechar;
    fechaJanela(id);
    showTutorial(type);
    janelaDeVolta = { id, aoFechar };
}
