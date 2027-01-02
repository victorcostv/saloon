// ════════════════════════════════════════════
// SALOON — FX: passar o celular, o cenário, a carta e as fichas
// ════════════════════════════════════════════

const REDUCED_MOTION = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ════════════════════════════════════════════
// PASSAR O CELULAR — de uma mão para outra
// ════════════════════════════════════════════
// Toda vez que o celular troca de mão (e no começo da partida), o que está na
// tela se apaga, a troca acontece sem ninguém ver, e a rua leva de uma cena à
// outra (guardaFundo): a luz do sol traz as cinco silhuetas, e a câmera passa
// entre elas quando chega a hora do segredo.
//
//   Passagem.passa(troca)   apaga a tela, faz a `troca` e deixa a nova chegar
//   Passagem.mexendo        true enquanto a troca acontece: o que entra por ela
//                           espera um instante para se mexer
const Passagem = (() => {
    const APAGA = 170;                                       // .screen.atras, no style.css
    let troca = null;
    const api = { mexendo: false };
    api.passa = (fn) => {
        if (REDUCED_MOTION || api.mexendo) return fn();      // já está no meio de uma
        // Já estão indo para outra troca: as duas acontecem juntas.
        if (troca) { const antes = troca; troca = () => { antes(); fn(); }; return; }
        troca = fn;
        seguraToques();
        const velha = document.querySelector('.screen.active');
        if (velha) velha.classList.add('atras');
        setTimeout(() => {
            const agora = troca;
            troca = null;
            if (velha) velha.classList.remove('atras');
            Haptics.light();                                 // igual para todos: não conta nada
            api.mexendo = true;
            try { agora(); } finally {
                api.mexendo = false;
                acabouDeTrocar();
            }
        }, APAGA);
    };
    return api;
})();

// ── Carimbo ──────────────────────────────────
// Manchetes entram grandes e assentam com um quique, como no vídeo de
// anúncio. Se a classe já estava lá (o próximo nome no mesmo "passe o
// celular"), tira e põe de novo para a animação recomeçar. O atraso deixa
// a câmera ou a tela chegar antes; enquanto espera, o nome fica escondido.
function carimba(el, atrasoMs = 0) {
    if (!el) return;
    if (el.classList.contains('carimbo')) {
        el.classList.remove('carimbo');
        void el.offsetWidth;
    }
    el.style.animationDelay = atrasoMs ? atrasoMs + 'ms' : '';
    el.classList.add('carimbo');
}

// ── Clarão nas bordas da tela ────────────────
// 'vermelho' quando cai a sabotagem, 'azul' na missão cumprida.
function clarao(cor) {
    const el = document.getElementById('clarao');
    if (!el) return;
    if (el.classList.contains(cor)) {
        el.classList.remove(cor);
        void el.offsetWidth;
    }
    el.classList.remove('vermelho', 'azul');
    el.classList.add(cor);
}

// ── Telas de tensão (mantido para uso futuro; sem efeito visual) ──
const TENSION_SCREENS = [
    'screen-mission-suspense', 'screen-duel-suspense',
    'screen-boss-assassination', 'screen-online-boss-assassination',
    'screen-duel-action', 'screen-online-duel-action'
];
function updateTension(screenId) {
    document.body.classList.toggle('tension', TENSION_SCREENS.includes(screenId));
}

// ════════════════════════════════════════════
// CENÁRIO — a arte do trailer atrás de cada tela
// ════════════════════════════════════════════
// A camada fixa #cenario (index.html) troca de arte conforme a tela; o CSS
// lê body[data-cena]. A cena depende só da tela, nunca do papel de quem
// segura o celular: a carta é vista no mesmo fundo pela Lei e pela Fora da Lei.
//   cidade → a cidade ao pôr do sol (menus, salas)
//   hora   → a cidade com o céu da missão (tabuleiro e votação)
//   noite  → a cidade mais escura (tudo que é secreto: carta, fichas) e o
//            duelo inteiro, que é na rua do começo ao fim
//   salao  → o salão por dentro (resultados)
//   fila   → as silhuetas contra o sol ("passe o celular")
//   fim    → a cidade; em azul se a Lei vence, em vermelho se a Fora da Lei
//            vence (ver CSS)
const CENARIOS = {
    'screen-mode-select': 'inicio', 'screen-setup-players': 'cidade',
    'screen-tutorial': 'cidade', 'screen-online-profile': 'cidade',
    'screen-online-lobby': 'cidade', 'screen-online-waiting': 'cidade',
    'screen-board': 'hora', 'screen-voting': 'hora', 'screen-duel-choose': 'hora',
    'screen-online-board': 'hora', 'screen-online-voting': 'hora', 'screen-online-vote-result': 'hora',
    'screen-online-duel-choose': 'hora',
    'screen-duel-action': 'noite', 'screen-duel-suspense': 'noite', 'screen-boss-assassination': 'noite',
    'screen-online-reveal-wait': 'noite', 'screen-online-mission': 'noite', 'screen-online-duel-action': 'noite',
    'screen-online-boss-assassination': 'noite', 'screen-phone-watch': 'noite',
    'screen-mission-result': 'salao', 'screen-duel-result': 'noite', 'screen-duel-reveal': 'noite',
    'screen-online-mission-result': 'salao', 'screen-online-duel-result': 'noite',
    'screen-pass-device': 'fila', 'screen-mesa': 'fila',
    // o telão escolhe a cena de cada fase em montaTelao (screen.js)
    'screen-screen-lobby': 'cidade', 'screen-screen-board': 'hora', 'screen-phone-summary': 'cidade',
    'screen-game-over': 'fim', 'screen-online-game-over': 'fim'
};
function cenaDaTela(screenId) { return CENARIOS[screenId] || 'cidade'; }

// `cena` força uma cena dentro da mesma tela (a mesa tem dois atos).
function ajustaCenario(screenId, cena) {
    const nova = cena || cenaDaTela(screenId);
    if (nova !== document.body.dataset.cena) guardaFundo();
    document.body.dataset.cena = nova;
}

// O fundo não troca de uma vez: a arte e a luz (o degradê e o brilho de
// vitória) de antes ficam por cima, dentro do #cenario, e se apagam. A cópia é
// tirada antes da primeira mudança; só no fim do mesmo lance se decide se ela é
// precisa, porque uma tela pode trocar de cena e de cor várias vezes antes de
// aparecer. A primeira tela tem a própria passagem (inicio.js).
//
// O "passe o celular" (fila) é a mesma rua com as silhuetas na frente:
//   chega  a luz se abre em volta do sol e, com ela, aparecem as cinco
//   sai    a câmera passa entre elas (a .turma, a mesma gente recortada, mais
//          perto que a cidade) e anoitece
const FUNDO_MS = { '': 420, chega: 780, sai: 640 };
let _fundoAntes = null, _relogioDoFundo = 0;
function guardaFundo() {
    const c = document.getElementById('cenario');
    if (_fundoAntes || REDUCED_MOTION || !c) return;
    const b = document.body;
    const chave = () => b.dataset.cena + (b.classList.contains('bg-winner-law') ? ' lei' : '')
        + (b.classList.contains('bg-winner-outlaw') ? ' fora' : '');
    const pinta = (e) => ({
        backgroundColor: e.backgroundColor, backgroundImage: e.backgroundImage, backgroundSize: e.backgroundSize,
        backgroundPosition: e.backgroundPosition, backgroundRepeat: e.backgroundRepeat, opacity: e.opacity
    });
    _fundoAntes = { chave: chave(), arte: pinta(getComputedStyle(c)), luzes: [pinta(getComputedStyle(c, '::after')), pinta(getComputedStyle(b, '::before'))] };
    queueMicrotask(() => {
        const antes = _fundoAntes, cena = b.dataset.cena;
        _fundoAntes = null;
        if (chave() === antes.chave || !antes.chave || /^(inicio|undefined)/.test(antes.chave)) return;
        // O salão cobre a cidade: só há o que apagar quando ele acende por cima dela.
        if (cena === 'inicio' && !b.classList.contains('sl-acende')) return;
        const rua = /^(cidade|hora|noite)$/;
        const rumo = cena === 'fila' && rua.test(antes.chave) ? 'chega' : antes.chave === 'fila' && rua.test(cena) ? 'sai' : '';
        const camada = (classe, ...estilos) => {
            const e = document.createElement('div');
            e.className = classe;
            estilos.forEach(estilo => Object.assign(e.appendChild(document.createElement('i')).style, estilo));
            return c.appendChild(e);
        };
        limpaFundo();
        void c.offsetWidth;
        // A luz se abrindo é uma máscara animada; sem ela (antes do iOS 16.4), as artes se cruzam.
        c.className = 'trocando ' + rumo + (rumo === 'chega' && window.CSS && CSS.registerProperty ? ' sol' : '');
        camada('arte-antes', antes.arte);
        if (rumo === 'sai') camada('turma');
        camada('luz-antes', ...antes.luzes);
        _relogioDoFundo = setTimeout(limpaFundo, FUNDO_MS[rumo]);
    });
}
function limpaFundo() {
    const c = document.getElementById('cenario');
    clearTimeout(_relogioDoFundo);
    c.className = '';
    c.replaceChildren();
}

// O brilho de quem venceu (e a cidade azul ou vermelha) também sai devagar.
function apagaVitoria() {
    const c = document.body.classList;
    if (!c.contains('bg-winner-law') && !c.contains('bg-winner-outlaw')) return;
    guardaFundo();
    c.remove('bg-winner-law', 'bg-winner-outlaw');
}

// A tela que sai (ou uma parte dela) se apaga no lugar enquanto a nova chega. Ela deixa de ser a
// tela ativa na hora (quem procura .screen.active acha só a nova); .indo guarda
// a forma dela até sumir. `lado` é para onde vai: o contrário de onde a outra vem.
const _saidas = new Map();
function despedeTela(tela, lado) {
    const cs = getComputedStyle(tela), presa = cs.position === 'fixed';
    tela.style.display = cs.display;
    if (!presa) {
        Object.assign(tela.style, {
            position: 'absolute', margin: '0',
            left: tela.offsetLeft + 'px', top: tela.offsetTop + 'px',
            width: tela.offsetWidth + 'px', height: tela.offsetHeight + 'px'
        });
    }
    tela.style.setProperty('--vai', !tela.classList.contains('screen') || lado === 'rosto' ? '0px' : lado === 'volta' ? '18px' : '-18px');
    tela.classList.add('indo');
    _saidas.set(tela, setTimeout(() => recebeTela(tela), 200));
}
function recebeTela(tela) {
    if (!_saidas.has(tela)) return;
    clearTimeout(_saidas.get(tela));
    _saidas.delete(tela);
    tela.classList.remove('indo');
    ['display', 'position', 'margin', 'left', 'top', 'width', 'height', '--vai'].forEach(p => tela.style.removeProperty(p));
}

// ── A miniatura e a figura do "Quem é você?" ──
// São a mesma pessoa: a miniatura (no canto da lista de salas ou na própria linha da
// sala de espera) cresce até o lugar da figura, ou encolhe de volta, por cima de tudo.
// O resto das duas telas só se apaga e acende, parado (.pelo-rosto, no style.css).
// `troca` muda a tela, com a direção 'rosto'. `acha` devolve a miniatura, e não a própria,
// porque a sala refaz a lista a cada mudança.
let _voo = null;
function voaRosto(troca, acha) {
    if (_voo) _voo();
    const foto = acha(), figura = document.getElementById('perfil-figura');
    const abre = !document.querySelector('#screen-online-profile.active');
    if (REDUCED_MOTION || !figura.animate || !foto) return troca();
    const de = (abre ? foto : figura).getBoundingClientRect();
    if (!de.width) return troca();
    const voa = document.createElement('div'), copia = figura.cloneNode();
    voa.className = 'rosto-voa' + (foto.closest('.jogador-sala') ? ' da-sala' : '');
    copia.removeAttribute('id');
    copia.getContext('2d').drawImage(figura, 0, 0);
    voa.append(copia, document.createElement('i'), document.createElement('i'));
    const pousa = _voo = () => {
        _voo = null;
        voa.remove();
        document.body.classList.remove('rosto-voando');
    };
    document.body.classList.add('rosto-voando');       // as de verdade só aparecem no pouso
    foto.style.animation = abre ? '' : 'none';
    const pe = () => document.querySelector('.screen.active > .setup-actions .btn').getBoundingClientRect().top;
    const antes = pe();
    troca();
    const nova = document.querySelector('.screen.active').classList;
    nova.add('pe-parado');
    if (Math.abs(pe() - antes) > 1) nova.remove('pe-parado');
    // A do canto é posta pela própria lista (salas.js), logo depois da troca.
    queueMicrotask(() => {
        const alvo = abre ? figura : acha(), para = alvo && alvo.getBoundingClientRect();
        if (_voo !== pousa) return;
        if (!para || !para.width) return pousa();
        const grande = abre ? para : de, pequena = abre ? de : para, k = pequena.width / grande.width;
        Object.assign(voa.style, { left: grande.left + 'px', top: grande.top + 'px', width: grande.width + 'px', height: grande.height + 'px' });
        voa.style.setProperty('--k', k);
        document.body.append(voa);
        const noCanto = { transform: `translate(${pequena.left - grande.left}px, ${pequena.top - grande.top}px) scale(${k})` };
        const jeito = { duration: abre ? 430 : 360, easing: 'cubic-bezier(0.3, 0.8, 0.25, 1)', fill: 'both' };
        const lados = (a, b) => (abre ? [a, b] : [b, a]);
        voa.animate(lados(noCanto, { transform: 'none' }), jeito).onfinish = pousa;
        voa.children[1].animate(lados({ opacity: 1 }, { opacity: 0 }), jeito);   // o aro da foto
        voa.children[2].animate(lados({ opacity: 0 }, { opacity: 1 }), jeito);   // e o da figura
        setTimeout(() => { if (_voo === pousa) pousa(); }, 900);                 // se o app foi para o fundo no meio
    });
}

// O nome da vez é Ultra em caixa alta, e nomes longos (GUILHERME, MAXIMILIANO)
// quebravam no meio. Marca quantas letras tem a palavra mais longa; o CSS da
// .scene-name encolhe a letra para essa palavra caber numa linha.
// "Missão 3" conta como uma palavra só (numaLinha prende o número): sem isso ele
// ia sozinho para a linha de baixo no iPad.
const numaLinha = (texto) => texto.replace(/ /g, '\u00A0');
function marcaLetras(el) {
    const maior = Math.max(1, ...String(el.innerText || el.textContent || '').split(/[ \t\n]+/).map(p => [...p].length));
    el.style.setProperty('--letras', maior);
}

// Nas listas (salas, equipe, votos, sala, fim de jogo) o nome cabe na pílula: a letra
// encolhe só o necessário, e um nome de duas palavras pode ir para duas linhas,
// se a altura da linha deixar. As reticências ficam para o que nem assim couber.
// Mede tudo de uma vez e só depois escreve, para a página ser recalculada uma vez só.
const NOMES_EM_LISTA = '.selectable-item:not(.has-avatar), .selectable-item .player-name, .dc-lado .sheriff-plaque,'
    + ' .equipe-rostos .sheriff-plaque, .mr-nome, .votos-lado li > span:last-child, .reveal-name, .final-nome, .jogador-sala .nome, .sala-nome';
const NOMES_EM_DUAS = '.player-name, .sheriff-plaque, .votos-lado span, .reveal-name, .final-nome, .nome';
const LETRA_MINIMA = 0.6;
function encaixaNomes(raiz = document.querySelector('.screen.active')) {
    if (!raiz) return;
    encaixaTitulo(raiz.querySelector('.screen.active > :is(h1, h2):first-child'));
    const nomes = [...raiz.querySelectorAll(NOMES_EM_LISTA)].filter(e => e.offsetParent && e.textContent);
    // Com as reticências ligadas, o Safari mede só o pedaço que aparece de cada palavra.
    nomes.forEach(e => { e.style.fontSize = e.style.letterSpacing = ''; e.style.textOverflow = 'clip'; e.classList.remove('duas-linhas'); });
    const faixa = document.createRange(), folga = (cs, ...lados) => lados.reduce((s, l) => s + parseFloat(cs['padding' + l]), 0);
    nomes.map(e => {
        const cs = getComputedStyle(e), caixa = e.getBoundingClientRect().width, letra = parseFloat(cs.fontSize);
        // k: a escala de uma animação de entrada (com meio ponto de folga, pelo arredondamento).
        const parado = Math.abs(caixa - e.offsetWidth) < 1, k = parado ? 1 : caixa / e.offsetWidth;
        const cabe = caixa / k - folga(cs, 'Left', 'Right') + (parado ? 0.05 : -0.5);
        faixa.selectNodeContents(e);
        const texto = faixa.getBoundingClientRect().width / k;
        let emDuas = 0;
        const no = e.firstChild, linha = e.parentElement;
        if (texto > cabe && e.matches(NOMES_EM_DUAS) && no.nodeType === 3) {
            const largura = (a, b) => { faixa.setStart(no, a); faixa.setEnd(no, b); return faixa.getBoundingClientRect().width / k; };
            const fim = no.data.trimEnd().length;
            for (let i = no.data.indexOf(' ', 1); i > 0 && i < fim; i = no.data.indexOf(' ', i + 1)) {
                emDuas = Math.max(emDuas, cabe / Math.max(largura(0, i), largura(i + 1, fim)));
            }
            // As duas linhas não esticam a pílula mais do que um tiquinho.
            const alto = e.matches('.sheriff-plaque') ? Infinity
                : linha.clientHeight - folga(getComputedStyle(linha), 'Top', 'Bottom') - folga(cs, 'Top', 'Bottom');
            emDuas = Math.min(0.86, emDuas * 0.97, (alto + 4) / (2.1 * letra));
        }
        return { e, k, cabe, letra, espaco: parseFloat(cs.letterSpacing) || 0, fator: cabe / (texto || 1), emDuas };
    }).filter(n => n.fator < 1).map(n => {
        const { e, letra, espaco, fator, emDuas } = n;
        const emUma = fator >= LETRA_MINIMA ? fator * 0.985 : 0;
        n.duas = emDuas > Math.max(emUma * 1.12, 0.5);
        n.corta = !n.duas && !emUma;
        n.tamanho = letra * (n.duas ? emDuas : emUma || LETRA_MINIMA);
        e.classList.toggle('duas-linhas', n.duas);
        e.style.fontSize = n.tamanho.toFixed(2) + 'px';
        e.style.letterSpacing = (espaco / letra).toFixed(3) + 'em';      // herdado em px, não encolhia junto
        return n;
    }).map(n => {
        // Confere: há letra que não encolhe na conta exata (o arredondamento muda com o tamanho).
        faixa.selectNodeContents(n.e);
        const texto = faixa.getBoundingClientRect().width / n.k, linhas = n.duas ? faixa.getClientRects().length : 1;
        n.ajuste = n.corta ? 1 : Math.min(1, n.cabe / (texto || 1), linhas > 2 ? 0.94 : 1);
        return n;
    }).forEach(n => { if (n.ajuste < 1) n.e.style.fontSize = (n.tamanho * n.ajuste * 0.985).toFixed(2) + 'px'; });
    nomes.forEach(e => { e.style.textOverflow = ''; });
}
// O título tem folga dos dois lados, por causa do botão do menu. Uma palavra
// comprida ("Einschüchterung") passava dela e saía do centro: a letra encolhe.
function encaixaTitulo(e) {
    if (!e || !e.offsetParent) return;
    if (e.dataset.letra === undefined) e.dataset.letra = e.style.fontSize;      // a do index.html
    e.style.fontSize = e.dataset.letra;
    const cs = getComputedStyle(e), faixa = document.createRange();
    faixa.selectNodeContents(e);
    const texto = faixa.getBoundingClientRect().width * e.offsetWidth / (e.getBoundingClientRect().width || 1);
    const cabe = e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (texto > cabe + 1) e.style.fontSize = (parseFloat(cs.fontSize) * cabe / texto * 0.99).toFixed(2) + 'px';
}
// Confere de novo quando uma lista é refeita, quando a tela gira e quando as
// letras terminam de carregar. (Trocas só de texto, como o relógio, não contam.)
function vigiaNomes() {
    if (!window.MutationObserver) return;
    new MutationObserver(lista => {
        if (lista.some(m => [...m.addedNodes].some(n => n.nodeType === 1))) encaixaNomes();
    }).observe(document.getElementById('app-container'), { childList: true, subtree: true });
    window.addEventListener('resize', () => requestAnimationFrame(() => encaixaNomes()));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => encaixaNomes());
}

// ════════════════════════════════════════════
// A CARTA — componente compartilhado (offline e online)
// ════════════════════════════════════════════
//
// Naipes ILUSTRADOS por papel (SVG em art.js):
//   Lei → estrela de xerife (azul) | Delegado → estrela no anel (azul)
//   Fora-da-Lei → caveira (vermelho) | Chefe → caveira de chapéu (vermelho)
//
// Decisão de design: o VERSO é neutro (igual para os dois times).
// Um verso colorido por time revelaria a identidade de quem segura
// o celular antes mesmo de virar — quebraria o sigilo do pass-and-play.

// Monta o HTML da frente da carta — TODAS as informações ficam
// dentro dela (descrição, alvo do delegado, lista de fora-da-lei
// e revólver). O naipe aparece nos cantos, como marca d'água e grande
// acima do nome. Quando há telegrama embaixo, o índice inferior some.
// roleData: { team, suitKey, name, desc1, desc2,
//             delegateHtml?, outlaws?: [..], hasRevolver? }
function buildCardFace(faceEl, roleData) {
    const suitKey = roleData.suitKey || 'LAW';
    const suit = suitSVG(suitKey);
    const teamClass = roleData.team === 'LAW' ? 'team-law' : 'team-outlaw';
    faceEl.className = 'card-face ' + teamClass;

    let extraHtml = '';
    if (roleData.delegateHtml) {
        extraHtml += `<div class="face-extra"><p>${roleData.delegateHtml}</p></div>`;
    }
    if (roleData.escrivaoNames && roleData.escrivaoNames.length === 2) {
        extraHtml += `<div class="face-extra"><h3>${t('escrivao_title')}</h3><p class="escrivao-nomes">`
            + `${roleData.escrivaoNames[0]} &middot; ${roleData.escrivaoNames[1]}</p></div>`;
    }
    if (roleData.outlaws && roleData.outlaws.length) {
        extraHtml += `<div class="face-extra"><h3>${t('others_outlaws')}</h3><ul>` +
            roleData.outlaws.map(o => `<li>${o}</li>`).join('') + `</ul></div>`;
    }
    if (roleData.falsificadorNotice) {
        extraHtml += `<div class="face-extra falsificador-notice"><p>${t('falsificador_notice')}</p></div>`;
    }
    if (roleData.hasRevolver) {
        extraHtml += `<div class="face-extra revolver-line">${t('has_revolver')} ${revolverSVG()}</div>`;
    }

    faceEl.innerHTML = `
        <div class="face-frame"></div>
        <div class="face-content">
            <div class="face-suit">${suit}</div>
            <h1 class="face-role-name">${roleData.name}</h1>
            <p class="face-desc">${roleData.desc1}</p>
            <p class="face-desc" style="margin-top:6px;">${roleData.desc2 || ''}</p>
            ${extraHtml}
        </div>`;
}

// ════════════════════════════════════════════
// A MESA — cena de tudo que é secreto
// ════════════════════════════════════════════
// Dois atos, sempre iguais: a parede do saloon com "passe o celular para
// Fulano", e a mesa lá embaixo. O que espera sobre o feltro muda conforme
// o momento — a carta de identidade ou as duas fichas da missão.

const MESA_BOTOES = ['btn-scene-im', 'btn-flip-card', 'btn-role-understood', 'mission-next-btn'];
const mesaEspera = (ms) => REDUCED_MOTION ? 0 : ms;

// Um botão por vez no rodapé; os outros ficam invisíveis mas ocupando o
// lugar, para a troca não mexer no layout. Busca por id porque os botões
// são clonados a cada rodada.
function mesaMostrar(id) {
    MESA_BOTOES.forEach(b => {
        const el = document.getElementById(b);
        if (el) el.classList.toggle('hidden', b !== id);
    });
    if (id) acabouDeTrocar();
}

// Clonar remove os listeners da rodada anterior e devolve o nó vivo.
function mesaTrocaBotao(id) {
    const velho = document.getElementById(id);
    const novo = velho.cloneNode(true);
    velho.parentNode.replaceChild(novo, velho);
    return novo;
}

// Ato 1 → 2. `grupoId` é o que fica esperando sobre o feltro. Quem chama já
// está no meio da passagem (startInteractionLoop, em app.js): os textos trocam sem
// ninguém ver, e o nome carimba quando as silhuetas chegam.
function abrirMesa(nome, grupoId, aoChegarNaMesa) {
    const cam = document.getElementById('scene-cam');
    const nomeEl = document.getElementById('scene-target');
    nomeEl.innerText = nome;
    marcaLetras(nomeEl);
    document.querySelectorAll('#screen-mesa .mesa-grupo')
        .forEach(g => g.classList.toggle('hidden', g.id !== grupoId));

    ajustaCenario('screen-mesa', 'fila');
    cam.classList.remove('at-table');
    entraNaPassagem(document.getElementById('screen-mesa'));
    carimba(nomeEl, 220);
    const bIm = mesaTrocaBotao('btn-scene-im');
    bIm.innerText = t('im_name', { name: nome });
    mesaMostrar(null);
    // O botão demora de propósito: dá tempo do celular chegar na mão certa
    // antes de existir algo para tocar.
    setTimeout(() => mesaMostrar('btn-scene-im'), mesaEspera(2000));

    bIm.onclick = () => {
        Haptics.select();
        mesaMostrar(null);
        Passagem.passa(() => {
            ajustaCenario('screen-mesa', 'noite');
            cam.classList.add('at-table');
            entraNaPassagem(document.getElementById('screen-mesa'));
            aoChegarNaMesa();
        });
    };
}

// A tela que chega por uma passagem dá um passo à frente, em vez de deslizar
// de lado. A classe fica até a tela sair: tirá-la antes faria a
// animação de entrada das outras telas começar do zero.
function entraNaPassagem(tela) {
    if (REDUCED_MOTION || !tela) return;
    tela.classList.remove('na-passagem');
    void tela.offsetWidth;
    tela.classList.add('na-passagem');
}

// Direto no ato 2, sem o "passe o celular": no modo online cada um joga no
// próprio aparelho. A cena já nasce na mesa.
function mesaDireto(grupoId, aoChegarNaMesa) {
    const cam = document.getElementById('scene-cam');
    document.querySelectorAll('#screen-mesa .mesa-grupo')
        .forEach(g => g.classList.toggle('hidden', g.id !== grupoId));
    ajustaCenario('screen-mesa', 'noite');
    cam.classList.add('at-table');
    mesaMostrar(null);
    aoChegarNaMesa();
}

// A carta grande tem tamanho fixo (80% da largura da mesa). Com muitos
// comparsas, revólver e avisos, o texto não cabia e rolava dentro dela —
// o último nome podia passar despercebido. Mede numa cópia invisível no
// tamanho final e encolhe a letra só o necessário, antes de a carta virar.
// Medir custa caro no celular: a cópia fica numa caixa isolada (o resto da
// página não é recalculado), o tamanho da letra sai de uma conta direta em
// vez de tentativa e erro, e cada carta medida fica guardada (a maioria se
// repete: a Lei comum, o Fora da Lei comum...).
const _escCarta = new Map();
let _medidorCarta = null;
function ajustaCarta(faceEl) {
    const conteudoReal = faceEl.querySelector('.face-content');
    conteudoReal.style.removeProperty('--esc');
    const mesa = document.querySelector('#screen-mesa .act-table');
    // .card3d.big { width: 80% }; no iPad (style.css) e na tela deitada do site
    // (web.css) ela tem um tamanho próprio.
    const deitada = document.documentElement.classList.contains('larga');
    const largura = !mesa ? 0 : (deitada || NO_IPAD) ? document.getElementById('reveal-card').offsetWidth : mesa.clientWidth * 0.8;
    if (!largura) return;
    const chave = largura + '|' + faceEl.className + '|' + faceEl.innerHTML;
    let esc = _escCarta.get(chave);
    if (esc === undefined) {
        if (!_medidorCarta) {
            _medidorCarta = document.createElement('div');
            _medidorCarta.setAttribute('aria-hidden', 'true');
            Object.assign(_medidorCarta.style, {
                position: 'fixed', left: '-10000px', top: '0',
                visibility: 'hidden', contain: 'strict'
            });
            document.body.appendChild(_medidorCarta);
        }
        Object.assign(_medidorCarta.style, { width: largura + 'px', height: (largura * 7 / 5) + 'px' });
        const medida = faceEl.cloneNode(true);
        medida.removeAttribute('id');
        Object.assign(medida.style, {
            position: 'absolute', left: '0', top: '0', right: 'auto', bottom: 'auto',
            width: '100%', height: '100%', transform: 'none'
        });
        _medidorCarta.replaceChildren(medida);
        const conteudo = medida.querySelector('.face-content');
        const cabe = () => conteudo.scrollHeight <= conteudo.clientHeight + 1;
        esc = 1;
        if (!cabe()) {
            // O texto da carta é todo em "em": encolhe na proporção da letra.
            esc = Math.max(0.72, Math.floor(conteudo.clientHeight / conteudo.scrollHeight * 100) / 100);
            conteudo.style.setProperty('--esc', esc);
            while (esc > 0.72 && !cabe()) {
                esc = Math.max(0.72, Math.round((esc - 0.03) * 100) / 100);
                conteudo.style.setProperty('--esc', esc);
            }
        }
        _medidorCarta.replaceChildren();
        _escCarta.set(chave, esc);
    }
    if (esc < 1) conteudoReal.style.setProperty('--esc', esc);
}

// ── Revelação: a carta descola da mesa, cresce e gira ──
// opts (só o site usa): direto → sem o "passe o celular";
// rotuloFim → texto do botão de esconder.
function runRevealScene(roleData, targetName, onDone, opts = {}) {
    const card  = document.getElementById('reveal-card');
    const inner = document.getElementById('reveal-card-inner');

    card.classList.remove('big', 'dada');
    inner.classList.remove('flipped');
    if (opts.direto && !REDUCED_MOTION) {
        void card.offsetWidth;
        card.classList.add('dada');
        AudioManager.playSFX('card', 0.05);
    }

    // Montar e medir a carta pesa no celular (travava a entrada da cena).
    // Ela só aparece no segundo ato, então é montada depois que o nome carimbou
    // (o botão "Sou eu" só aparece aos 2 s), ou na hora, se alguém já chegou.
    const face = document.getElementById('role-card-display');
    let pronta = false;
    const prepara = () => {
        if (pronta) return;
        pronta = true;
        buildCardFace(face, roleData);
        ajustaCarta(face);
    };
    if (opts.direto) prepara();
    else setTimeout(prepara, mesaEspera(1000));

    const chegar = opts.direto ? (fn) => mesaDireto('mesa-carta', fn)
                               : (fn) => abrirMesa(targetName, 'mesa-carta', fn);
    chegar(() => {
        prepara();
        const bFlip = mesaTrocaBotao('btn-flip-card');
        bFlip.innerText = t('reveal_card');
        // Quando a carta já foi dada.
        setTimeout(() => mesaMostrar('btn-flip-card'), mesaEspera(550));

        bFlip.onclick = () => {
            AudioManager.playSFX('card');
            Haptics.select();
            mesaMostrar(null);
            // A entrada da carta já foi: com a classe, ela era dada de novo ao
            // encolher (sumia e voltava voando) quando alguém a escondia.
            card.classList.remove('dada');
            card.classList.add('big');
            setTimeout(() => inner.classList.add('flipped'), mesaEspera(220));

            setTimeout(() => {
                const bDone = mesaTrocaBotao('btn-role-understood');
                bDone.innerText = opts.rotuloFim || t('hide_card');
                mesaMostrar('btn-role-understood');
                // A carta desvira e o celular passa adiante (onDone). No online
                // ninguém passa nada: ela desvira, volta ao lugar, e só então
                // a tela segue.
                bDone.onclick = () => {
                    AudioManager.playSFX('card');
                    mesaMostrar(null);
                    inner.classList.remove('flipped');
                    if (!opts.direto) return setTimeout(onDone, mesaEspera(260));
                    setTimeout(() => card.classList.remove('big'), mesaEspera(300));
                    setTimeout(onDone, mesaEspera(920));
                };
            }, mesaEspera(1000));
        };
    });
}

// ── Missão: as duas fichas são arremessadas na mesa ──
function runMissionScene(targetName, opts) {
    abrirMesa(targetName, 'mesa-fichas', () => renderChipTable(opts));
}

// ════════════════════════════════════════════
// MESA DE DECISÃO — fichas CUMPRIR/SABOTAR
// Duas fichas grandes arremessadas (posição esquerda/direita
// sorteada por jogador). Ao tocar, AMBAS viram pro verso e se
// recolhem empilhadas ao centro (sigilo). Lei tocando na vermelha
// = tremida + aviso, sem registrar.
//
// opts: {
//   rowId, warnId, confirmId, nextBtnId,  // ids dos elementos
//   isLaw,                                // bloqueia sabotar
//   onChoice(isSuccess),                  // registra a escolha
//   onNext()                              // botão "passar o celular"
// }
// ════════════════════════════════════════════
function renderChipTable(opts) {
    const row     = document.getElementById(opts.rowId);
    const warnEl  = document.getElementById(opts.warnId);
    const confEl  = document.getElementById(opts.confirmId);

    const nextBtn = opts.nextBtnId ? mesaTrocaBotao(opts.nextBtnId) : null;
    mesaMostrar(null);

    // O aviso e o "Escolha registrada!" de quem jogou antes somem na hora: indo
    // embora aos poucos, apareciam para o próximo.
    [warnEl, confEl].forEach(e => {
        e.style.transition = 'none';
        e.classList.remove('on');
        void e.offsetWidth;
        e.style.transition = '';
    });

    // Sorteia posição: cumprir/sabotar à esquerda ou direita
    const cumprirPrimeiro = Math.random() < 0.5;
    const defs = [
        { tipo: 'cumprir', frente: chipFull('blue', 'LAW'),   verso: chipBack(), label: t('chip_cumprir') },
        { tipo: 'sabotar', frente: chipFull('red', 'OUTLAW'), verso: chipBack(), label: t('chip_sabotar') }
    ];
    if (!cumprirPrimeiro) defs.reverse();

    row.innerHTML = defs.map(d => `
        <div class="chip-col">
            <div class="decision-chip ${d.tipo === 'cumprir' ? 'azul' : 'verm'}" data-tipo="${d.tipo}">
                <div class="dc-inner">
                    <div class="dc-face dc-frente">${d.frente}</div>
                    <div class="dc-face dc-verso">${d.verso}</div>
                </div>
            </div>
            <span class="chip-rotulo">${d.label}</span>
        </div>`).join('');

    const cols   = [...row.children];
    const fichas = cols.map(c => c.querySelector('.decision-chip'));
    let travado  = false;

    // Arremesso
    const chegada = Passagem.mexendo ? 330 : 250;
    fichas.forEach((f, i) => {
        setTimeout(() => {
            f.classList.add('thrown');
            AudioManager.playSFX('chip');
        }, REDUCED_MOTION ? 0 : chegada + i * 220);
    });

    fichas.forEach(f => {
        f.onclick = () => {
            if (travado) return;
            if (opts.isLaw && f.dataset.tipo === 'sabotar') {
                f.classList.add('nega');
                warnEl.classList.add('on');
                setTimeout(() => f.classList.remove('nega'), 450);
                setTimeout(() => warnEl.classList.remove('on'), 1800);
                return;
            }
            travado = true;
            warnEl.classList.remove('on');   // escolha feita: o aviso não vale mais
            AudioManager.playSFX('chip');
            // Mesma vibração para as duas fichas: quem está perto não pode
            // sentir/ouvir diferença entre cumprir e sabotar.
            Haptics.select();
            // Ambas viram pro verso, depois recolhem empilhadas
            fichas.forEach(x => x.classList.add('virada'));
            setTimeout(() => {
                cols.forEach(c => c.classList.add('some'));
                fichas[0].classList.add('recolhe-esq');
                fichas[1].classList.add('recolhe-dir');
                AudioManager.playSFX('chip');
            }, REDUCED_MOTION ? 0 : 500);
            setTimeout(() => confEl.classList.add('on'), REDUCED_MOTION ? 0 : 1050);
            if (nextBtn) {
                setTimeout(() => mesaMostrar(opts.nextBtnId), REDUCED_MOTION ? 0 : 1400);
            }

            opts.onChoice(f.dataset.tipo === 'cumprir');
        };
    });

    // Botão "passar o celular" / avançar (só offline)
    if (nextBtn) nextBtn.onclick = () => {
        if (!travado) return;
        mesaMostrar(null);
        opts.onNext();
    };
}

// ════════════════════════════════════════════
// RESULTADO DA MISSÃO — fichas arremessadas na mesa
// Uma ficha por membro: azuis primeiro, vermelhas por último.
// Suspense (rufar + escurecida) antes da PRIMEIRA vermelha; e
// também, ocasionalmente (~45%), antes da última azul em missões
// limpas — para o rufar não denunciar que vem sabotagem.
// Vermelha cai com slam/thud/tremida. Overlay vermelho leve na falha.
//
// opts: { rowId, boardId, numId, outcomeId, loreId, nextBtnId,
//         sabotages, total, missionSuccess, onNext() }
// ════════════════════════════════════════════
//
// opts.sorte (0 a 1, só no online) decide o rufar da missão limpa: o mesmo
// número em todos os celulares, para as fichas caírem juntas na mesa inteira.
const CHANCE_SUSPENSE_LIMPO = 0.45;
let _vezDoResultado = 0;

function playMissionResult(opts) {
    const row     = document.getElementById(opts.rowId);
    const board   = document.getElementById(opts.boardId);
    const numEl   = document.getElementById(opts.numId);
    const outEl   = document.getElementById(opts.outcomeId);
    const loreEl  = document.getElementById(opts.loreId);

    // Clona o botão antes dos timers
    const oldNext = document.getElementById(opts.nextBtnId);
    const nextBtn = oldNext.cloneNode(true);
    oldNext.parentNode.replaceChild(nextBtn, oldNext);
    nextBtn.style.opacity = '0';
    nextBtn.style.pointerEvents = 'none';

    const veredito = opts.missionSuccess ? t_('mission_success_t') : t_('mission_fail_t');
    // Sucesso com sabotagem só acontece na missão que precisa de 2: sem
    // explicar, a caveira na mesa parecia um erro do jogo.
    const explica = !opts.missionSuccess ? t_('mission_fail_lore')
        : opts.sabotages > 0 ? t_('needed_two_fails') : t_('mission_success_lore');

    board.classList.remove('on', 'zero');
    loreEl.classList.remove('on');
    document.body.classList.remove('bg-winner-law', 'bg-winner-outlaw');
    // O lugar das duas frases já fica guardado: sem isso, as fichas subiam de
    // uma vez quando o veredito aparecia. Mede com o texto (e a letra) de
    // verdade e esvazia de novo.
    outEl.className = 'display text-center neon-text ' + (opts.missionSuccess ? 'blue' : 'red');
    [[outEl, veredito], [loreEl, explica]].forEach(([el, frase]) => {
        el.style.minHeight = '';
        el.innerText = frase;
        el.style.minHeight = el.offsetHeight + 'px';
        el.innerText = '';
    });
    outEl.className = 'display text-center';

    const azuis = opts.total - opts.sabotages;
    // ordem: azuis, depois vermelhas
    const chips = [];
    for (let i = 0; i < opts.total; i++) chips.push(i >= azuis); // true = vermelha

    // Até 3 fichas cabem numa linha só. De 4 em diante quebra em duas linhas
    // com a menor em cima: 4 → 2+2, 5 → 2+3, 6 → 3+3.
    row.innerHTML = '';
    const naPrimeira = opts.total <= 3 ? opts.total : Math.floor(opts.total / 2);
    const novaLinha = () => {
        const l = document.createElement('div');
        l.className = 'rc-linha';
        row.appendChild(l);
        return l;
    };
    const linhaCima = novaLinha();
    const linhaBaixo = opts.total > naPrimeira ? novaLinha() : linhaCima;

    const els = chips.map((red, i) => {
        const d = document.createElement('div');
        d.className = 'result-chip' + (red ? ' red' : '');
        d.style.setProperty('--rot', (Math.random() * 14 - 7).toFixed(1) + 'deg');
        d.innerHTML = red ? chipFull('red', 'OUTLAW') : chipFull('blue', 'LAW');
        d.style.opacity = '0';
        (i < naPrimeira ? linhaCima : linhaBaixo).appendChild(d);
        return d;
    });

    const RM = REDUCED_MOTION;
    // Online, o xerife pode seguir enquanto outro celular ainda está no meio das
    // fichas; e a tela pode ser refeita. O que falta então não acontece: o som e
    // o brilho do veredito caíam na tela seguinte.
    const vez = ++_vezDoResultado, tela = row.closest('.screen');
    const later = (fn, ms) => setTimeout(() => {
        if (vez === _vezDoResultado && row.isConnected && !row.closest('.saindo') && tela.classList.contains('active')) fn();
    }, RM ? 0 : ms);

    const sorte = opts.sorte === undefined ? Math.random() : opts.sorte;
    const suspenseLimpo = opts.sabotages === 0 && sorte < CHANCE_SUSPENSE_LIMPO;
    let t = Passagem.mexendo ? 420 : 300;

    els.forEach((el, i) => {
        const red = chips[i];
        const ultima = i === els.length - 1;

        if (!red && ultima && suspenseLimpo) {
            // última azul COM suspense → alívio
            t += 250;
            later(() => { document.body.classList.add('suspense-dim'); AudioManager.playSFX('suspense'); }, t);
            t += 1600;
            later(() => {
                document.body.classList.remove('suspense-dim');
                el.style.opacity = '1';
                el.classList.add('slam-blue');
                AudioManager.playSFX('chip');
            }, t);
            t += 600;
        } else if (!red) {
            later(() => { el.style.opacity = '1'; el.classList.add('thrown'); AudioManager.playSFX('chip'); }, t);
            t += 440;
        } else if (i === azuis) {
            // PRIMEIRA vermelha: suspense + slam
            t += 250;
            later(() => { document.body.classList.add('suspense-dim'); AudioManager.playSFX('suspense'); }, t);
            t += 1600;
            later(() => {
                document.body.classList.remove('suspense-dim');
                el.style.opacity = '1';
                el.classList.add('slam');
                AudioManager.playSFX('thud');
                Haptics.thud();
                clarao('vermelho');
                // Treme só a tela. Com a tremida no #app-container, o que é fixo nele
                // (o menu, a conversa) saía do lugar numa janela larga.
                if (!RM && tela && tela.animate) {
                    tela.animate([[0, 0], [-0.4375, 0.1875], [0.375, -0.25], [-0.25, 0.125], [0.1875, -0.125], [0, 0]]
                        .map(([x, y]) => ({ transform: `translate(${x}rem, ${y}rem)`, easing: 'ease' })), 350);
                }
            }, t);
            t += 600;
        } else {
            // vermelhas seguintes: rápidas
            later(() => { el.style.opacity = '1'; el.classList.add('slam'); AudioManager.playSFX('thud'); }, t);
            t += 480;
        }
    });

    // Placar
    t += 300;
    later(() => {
        numEl.innerText = opts.sabotages;
        board.classList.add('on');
        if (opts.sabotages === 0) board.classList.add('zero');
    }, t);

    // Veredito + overlay
    t += 550;
    later(() => {
        if (opts.missionSuccess) {
            AudioManager.playSFX('success');
            Haptics.success();
            outEl.innerText = veredito;
            outEl.classList.add('neon-text', 'blue');
            carimba(outEl);
            clarao('azul');
            document.body.classList.add('bg-winner-law');
        } else {
            AudioManager.playSFX('fail');
            Haptics.failure();
            outEl.innerText = veredito;
            outEl.classList.add('neon-text', 'red', 'torto');
            carimba(outEl);
            document.body.classList.add('bg-winner-outlaw');
        }
        loreEl.innerText = explica;
        loreEl.classList.add('on');
        if (opts.aoVeredito) opts.aoVeredito();
    }, t);

    later(() => {
        nextBtn.style.opacity = '1';
        nextBtn.style.pointerEvents = 'auto';
    }, t + 450);

    // O brilho azul ou vermelho sai junto com a tela (showScreen).
    nextBtn.onclick = () => opts.onNext();
}

// atalho seguro p/ t() (evita sombra de variável local 't')
function t_(k, v) { return t(k, v); }

// ════════════════════════════════════════════
// TRILHA DE MISSÕES — fichas que viram
// Cada ficha tem verso (número da missão) e frente (resultado).
// Pendentes ficam de costas; cumpridas/sabotadas viram pra frente.
// Quando uma missão acaba de acontecer (newlyResolvedIndex), anima a virada.
//
// container: elemento da trilha
// missions: array de números (tamanho de cada missão)
// results: { idx: true/false } (true=cumprida, false=sabotada)
// currentIndex: missão atual (de costas, com destaque)
// twoFailsIdx: índice que exige 2 falhas (ou -1)
// newlyResolvedIndex: índice que deve animar a virada agora (ou -1)
// ════════════════════════════════════════════
function buildMissionTrack(container, missions, results, currentIndex, twoFailsIdx, newlyResolvedIndex) {
    container.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const resolved = results[i] === true || results[i] === false;
        const status = results[i] === true ? 'success' : results[i] === false ? 'fail' : 'pending';

        const bubble = document.createElement('div');
        bubble.className = 'mission-bubble';
        if (status === 'success') bubble.classList.add('success');
        if (status === 'fail')    bubble.classList.add('fail');
        if (!resolved && i === currentIndex) bubble.classList.add('current');

        const willAnimate = (i === newlyResolvedIndex);
        // Estrutura de virada: verso (número) + frente (resultado)
        bubble.innerHTML =
            `<div class="mb-inner">
                <div class="mb-side mb-back">${chipBackNumbered(missions[i])}</div>
                <div class="mb-side mb-front">${resolved ? missionFrontSVG(status) : chipBackNumbered(missions[i])}</div>
            </div>`;

        // Resolvidas já entram viradas; a recém-resolvida anima a virada.
        if (resolved && !willAnimate) bubble.classList.add('flipped');
        if (willAnimate) bubble.classList.add('virando');

        if (twoFailsIdx === i) bubble.innerHTML += `<div class="miss-sub">${t('two_fails')}</div>`;
        container.appendChild(bubble);

        if (willAnimate) {
            // começa de costas e vira após um instante
            requestAnimationFrame(() => {
                setTimeout(() => bubble.classList.add('flipped'), REDUCED_MOTION ? 0 : 250);
            });
        }
    }
}
