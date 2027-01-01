// ============================================
// MODO PARTY — o telão e os celulares fora da vez
// ============================================
// O aparelho que liga o Modo Party vira o TELÃO (isScreenDevice = true): fica
// no meio da mesa, mostra a partida para todo mundo — nunca nada secreto — e
// é o juiz do tempo (xerife e votação). Os jogadores entram pelos próprios
// celulares e seguem a sala pelo online.js; aqui ficam as telas do telão e o
// resumo que o celular mostra fora da vez.
//
// As telas usam as peças do jogo (o papel, a trilha, o relógio, as fichas). O
// que é só do telão está no telao.css, com o prefixo .tl-

// ---- Composição de papéis da partida (nada secreto: só quantos há de cada) ----
const ORDEM_DOS_PAPEIS = ['LAW', 'DELEGADO', 'ESCRIVAO', 'OUTLAW', 'BOSS', 'FALSIFICADOR'];
const PAPEL_DA_LEI = { LAW: true, DELEGADO: true, ESCRIVAO: true };
const papelNome = (k) => t('role_' + { LAW: 'law', DELEGADO: 'delegado', ESCRIVAO: 'escrivao', OUTLAW: 'outlaw', BOSS: 'boss', FALSIFICADOR: 'falsificador' }[k]);

// { LAW: 2, DELEGADO: 1, ... } — os papéis que existem nesta mesa.
function composicaoDaMesa(numPlayers, extras) {
    const cfg = GAME_CONFIG[numPlayers];
    if (!cfg) return {};
    const roles = !!(extras && extras.roles);
    const farsante = roles && !!extras.farsante;
    const especiais = (roles ? 1 : 0) + (farsante ? 1 : 0);
    return {
        LAW: numPlayers - cfg.outlaws - especiais, DELEGADO: roles ? 1 : 0, ESCRIVAO: farsante ? 1 : 0,
        OUTLAW: cfg.outlaws - especiais, BOSS: roles ? 1 : 0, FALSIFICADOR: farsante ? 1 : 0
    };
}

// O papel de um jogador, com o cargo entre parênteses das telas de fim.
function papelDoJogador(p) {
    if (p.isBoss)         return ['BOSS', t('tag_boss')];
    if (p.isDelegado)     return ['DELEGADO', t('tag_delegado')];
    if (p.isEscrivao)     return ['ESCRIVAO', t('tag_escrivao')];
    if (p.isFalsificador) return ['FALSIFICADOR', t('tag_falsificador')];
    return [p.role, ''];
}

// ============================================
// QR CODE DA SALA
// O endereço é <site>/#CODIGO. No site, o do próprio endereço (funciona em
// qualquer domínio); no app, que não tem endereço, o do site de verdade. Quem
// tem o app e aponta a câmera cai direto nele; quem não tem joga no navegador.
// ============================================
function enderecoDaSala(code) {
    return (window.Capacitor ? LINK_DO_SITE : location.origin + location.pathname) + '#' + code;
}

function generateRoomQRCode(code) {
    const holder = document.getElementById('screen-qrcode');
    if (!holder || typeof qrcode === 'undefined') return;
    holder.innerHTML = '';
    try {
        const qr = qrcode(0, 'M');
        qr.addData(enderecoDaSala(code));
        qr.make();
        const n = qr.getModuleCount();
        let d = '';
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
        holder.innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path d="${d}"/></svg>`;
    } catch (e) { /* sem o QR, fica o código da sala */ }
}

// ============================================
// TELÃO — ESCUTAR A SALA
// ============================================
function listenToRoomAsScreen(code) {
    currentRoom = code;
    isScreenDevice = true;
    myRoleData = null;
    guardaSessao();
    limpaHash();
    showHamburger();
    vesteTelao(true);
    // As cenas deitadas já ficam prontas: na troca de fase, ou se alguém girar o
    // aparelho, o fundo não pisca.
    ['cidade-larga', 'salao-larga', 'cidade-larga-lei', 'cidade-larga-fora'].forEach(n => { new Image().src = `images/cenarios/${n}.jpg`; });
    document.getElementById('screen-room-code').innerText = code;
    generateRoomQRCode(code);

    document.getElementById('btn-screen-start').onclick = () => comecaPartida(code);
    document.getElementById('btn-screen-leave').onclick = perguntaEncerraTelao;
    document.getElementById('btn-screen-config').onclick = abreConfiguracoes;

    escutaSala(code, sala => {
        if (!sala || !sala.status) return salaSumiu(t('room_closed'));
        salaAtual = sala;
        const fase = chaveDaFase(sala);
        if (fase !== faseAtual) {
            const de = faseAtual;
            faseAtual = fase;
            vivo = {};
            limpaRelogios();
            document.body.classList.remove('suspense-dim');
            routeScreenStatus(code, sala, de);
        }
        telaoAoVivo(code, sala);
    });
}

// O telão enche a tela toda; o resto do jogo fica na coluna.
function vesteTelao(sim) {
    document.body.classList.toggle('is-screen', sim);
    if (window.ajustaTela) ajustaTela();
}

async function perguntaEncerraTelao() {
    if (await perguntar({ titulo: t('screen_leave_title'), texto: t('screen_leave_text'),
                          sim: t('screen_leave_yes'), nao: t('leave_game_no') })) encerraTelao();
}

// Encerrar a sala pelo telão: a partida acaba para todos.
function encerraTelao() {
    const code = currentRoom;
    paraDeEscutar();
    soltaTelaAcesa();
    if (code) {
        banco().ref('rooms/' + code).remove();
        Conversa.apaga(code);
    }
    currentRoom = null;
    isScreenDevice = false;
    esqueceSessao();
    document.body.classList.remove('bg-winner-law', 'bg-winner-outlaw', 'suspense-dim');
    vesteTelao(false);
    irParaInicio();
}

// Desligar o Modo Party, nas configurações: a sala continua, e este aparelho vira
// um jogador, o que manda nela.
async function desligaModoParty() {
    const sim = await perguntar({ titulo: t('party_off_title'), texto: t('party_off_text'),
                                  sim: t('party_off_yes'), nao: t('party_confirm_no') });
    if (!sim || !isScreenDevice || !salaAtual || salaAtual.status !== 'waiting') return;
    fechaJanela('janela-config');
    voltaAJogar();
}

// Quem ligou o telão pelo "Um só celular" ainda não disse quem é, e o nome pode ser
// o de alguém que já entrou. Aí pergunta, e o telão espera: o "voltar" leva a ele.
async function voltaAJogar(sala = salaAtual) {
    if (!isScreenDevice || !sala || sala.status !== 'waiting' || !sala.screenMode) return;
    const code = currentRoom, eu = onlineProfile.name;
    const cabe = (s) => nomesDe(s).length < MAX_ONLINE;
    const mostraTelao = () => { vesteTelao(true); showScreen('screen-screen-lobby', 'volta'); };
    if (!cabe(sala)) {
        if (!document.body.classList.contains('is-screen')) mostraTelao();
        return avisar(t('room_full'));
    }
    const repetido = nomesDe(sala).includes(eu);
    if (repetido) await nomeOcupado(eu);
    if (repetido || !eu) {
        if (!isScreenDevice) return;   // a sala sumiu enquanto a pessoa lia
        vesteTelao(false);
        return abrePerfil('enter_room', () => voltaAJogar(), mostraTelao);
    }
    const r = await banco().ref('rooms/' + code).transaction(s => {
        if (!s) return s;
        if (s.status !== 'waiting' || !s.screenMode || !cabe(s) || nomesDe(s).includes(eu)) return;
        s.screenMode = false;
        s.host = eu;
        s.hostAvatar = onlineProfile.avatar;
        s.players = Object.assign({}, s.players, { [eu]: fichaMinha(true) });
        return s;
    }, undefined, false).catch(() => null);
    if (currentRoom !== code || !isScreenDevice) return;
    if (!r) return avisar(t('no_connection'));
    if (!r.committed) return voltaAJogar(r.snapshot.val());   // alguém entrou neste instante
    vesteTelao(false);
    entraNaSala(code);
}

// Troca de idioma com o telão no ar: refaz a tela da fase.
document.addEventListener('idioma', () => {
    if (!isScreenDevice || !salaAtual || !currentRoom || !document.body.classList.contains('is-screen')) return;
    vivo = {};
    limpaRelogios();
    document.body.classList.remove('suspense-dim');
    routeScreenStatus(currentRoom, salaAtual, null);
    telaoAoVivo(currentRoom, salaAtual);
});

// O telão mostra sempre a informação pública; nunca nada secreto.
function routeScreenStatus(code, sala, de) {
    const st = sala.status;
    if (st !== 'waiting') fechaJanela('janela-config');
    anotaAndamento(code, sala);
    if (st === 'waiting')            return showScreen('screen-screen-lobby');
    if (st === 'revealing')          return renderScreenRevealing(code, sala);
    if (st === 'board')              return renderScreenBoard(code, sala, de);
    if (st === 'voting')             return renderScreenVoting(code, sala);
    if (st === 'mission')            return renderScreenMission(code, sala);
    if (st === 'missionResult')      return renderScreenMissionResult(code, sala);
    if (st === 'duel_choose' || st === 'duel_action') return renderScreenDuel(code, sala);
    if (st === 'duel_result')        return renderScreenDuelResult(code, sala);
    if (st === 'boss_assassination') return renderScreenBossAssassination(code, sala);
    if (fimDeJogo(st))               return renderScreenGameOver(code, sala);
}

// O que muda dentro da fase: quem entrou, quem está pronto, quem votou...
function telaoAoVivo(code, sala) {
    const st = sala.status, fase = faseAtual;
    const nomes = nomesDe(sala);
    const tenta = (tipo, muda) => {
        if (vivo[tipo]) return;
        vivo[tipo] = true;
        avancaSala(code, fase, muda);
    };
    const texto = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };

    if (st === 'waiting') return renderScreenLobby(code, sala);

    if (st === 'revealing') {
        const prontos = nomes.filter(n => sala.ready && sala.ready[n]);
        texto('screen-conta', t('ready_count', { ready: prontos.length, total: nomes.length }));
        marcaFeitos(prontos);
        if (prontos.length === nomes.length) tenta('tabuleiro', irAoTabuleiro);
        return;
    }

    if (st === 'voting') {
        if (vivo.resolvida) return;
        const votaram = nomes.filter(n => sala.votes && sala.votes[n]);
        texto('screen-conta', t('votes_count', { count: votaram.length, total: nomes.length }));
        marcaFeitos(votaram);
        if (votaram.length === nomes.length) resolveVotacaoTelao(code, sala, false);
        return;
    }

    if (st === 'mission') {
        const equipe = lista(sala.proposedTeam);
        const decididos = equipe.filter(n => sala.missionChoices && sala.missionChoices[n]);
        texto('screen-conta', t('screen_decided', { count: decididos.length, total: equipe.length }));
        marcaFeitos(decididos);
        if (equipe.length && decididos.length === equipe.length) tenta('missao', fechaMissao);
        return;
    }

    if (st === 'duel_action') {
        const d = sala.duel;
        if (d && d.shooterAction && d.targetAction) tenta('duelo', fechaDuelo);
    }
}

// ============================================
// TELÃO — A ENTRADA DA SALA
// ============================================
function renderScreenLobby(code, sala) {
    const jogadores = jogadoresDe(sala), n = jogadores.length;
    const ul = document.getElementById('screen-lobby-players');
    ul.innerHTML = jogadores.map(p =>
        `<li class="jogador-sala"><img class="av" ${Personagem.img(p)} alt=""><span class="nome">${esc(p.name)}</span></li>`).join('')
        // As vagas que faltam para dar jogo ficam marcadas na mesa.
        + '<li class="tl-vaga" aria-hidden="true"></li>'.repeat(Math.max(0, 5 - n));

    const chamada = document.querySelector('.tl-chamada .tl-titulo');
    chamada.style.setProperty('--l', [...chamada.innerText].length);

    const btn = document.getElementById('btn-screen-start');
    btn.disabled = n < 5 || n > MAX_ONLINE;
    btn.innerText = n < 5 ? t('waiting_players', { count: n }) : t('start_match');

    const extras = sala.extras || {};
    document.getElementById('screen-config-tempos').innerText = temposPorExtenso(sala).join(' · ') || t('settings_no_time');
    document.querySelectorAll('.tl-config-artes img').forEach(img => {
        const chave = img.dataset.exp, ligada = !!extras[chave] && (chave !== 'farsante' || !!extras.roles);
        img.classList.toggle('apagada', !ligada);
        img.alt = ligada ? t('extra_' + chave) : '';
    });
    renderConfiguracoes(sala);
}

// ============================================
// TELÃO — AS PEÇAS DAS TELAS DE PARTIDA
// ============================================

// A moldura: o código da sala no canto, o relógio no alto, a cena no meio e,
// no pé, a trilha das missões, sempre no mesmo lugar.
function montaTelao(code, sala, { cena = 'hora', palco, trilha = true, vira = -1, resultados }) {
    showScreen('screen-screen-board');
    ajustaCenario('', cena);
    const el = document.getElementById('screen-board-content');
    const saida = despedePalco(el);
    el.innerHTML = `<div class="tl-topo"><span class="tl-codigo">${t('screen_room')} <b>${esc(code)}</b></span><div id="screen-relogio"></div></div>
        <div class="tl-palco">${palco}</div>`;
    if (trilha) el.appendChild(trilhaDoTelao(sala, resultados, vira));
    if (saida) {
        el.appendChild(saida);
        setTimeout(() => saida.remove(), 220);
    }
}

// O palco da fase anterior se apaga no lugar enquanto o novo entra, como as
// telas no celular (despedeTela, em fx.js).
function despedePalco(el) {
    const palco = el.querySelector('.tl-palco:not(.saindo)');
    if (REDUCED_MOTION || !palco || !palco.offsetHeight) return null;
    Object.assign(palco.style, {
        position: 'absolute', margin: '0', left: palco.offsetLeft + 'px', top: palco.offsetTop + 'px',
        width: palco.offsetWidth + 'px', height: palco.offsetHeight + 'px'
    });
    palco.classList.add('saindo');
    return palco;
}

// Montada direto na tela: a ficha recém-resolvida vira na frente de todos.
function trilhaDoTelao(sala, resultados, vira) {
    const cfg = GAME_CONFIG[nomesDe(sala).length];
    const rejeitadas = sala.rejectedTeams || 0;
    const caixa = document.createElement('div');
    caixa.className = 'board-status tl-trilha';
    caixa.innerHTML = `<div class="mission-track"></div>
        <div class="reject-track"><p>${t('rejected_teams')} <b${rejeitadas ? ' class="tem"' : ''}>${rejeitadas}</b> / 5</p>
            <div class="reject-dots">${[0, 1, 2, 3, 4].map(i => `<div class="reject-dot">${rejectChipSVG(i < rejeitadas)}</div>`).join('')}</div></div>`;
    buildMissionTrack(caixa.firstElementChild, cfg.missions, resultados || sala.missionResults || {}, sala.currentMissionIndex || 0,
        cfg.twoFailsRequired === undefined ? -1 : cfg.twoFailsRequired, vira);
    return caixa;
}

// --l é quantas letras o texto tem: o telao.css encolhe a letra para ele caber
// numa linha, seja o título em alemão ou o nome mais comprido da mesa.
const letras = (txt) => `style="--l:${Math.max(1, [...String(txt)].length)}"`;
const titulo = (txt) => `<h1 class="titulo-tela tl-titulo" ${letras(txt)}>${txt}</h1>`;

// O rosto e o nome de alguém da mesa. Um nome comprido de duas palavras vai em
// duas linhas (menos o do xerife da rodada, que tem a tela toda).
const rosto = (sala, nome, classe = '') => {
    const p = (sala.players && sala.players[nome]) || {}, partes = nome.split(' ');
    const linhas = partes.slice(1).map((_, i) => [partes.slice(0, i + 1).join(' '), partes.slice(i + 1).join(' ')])
        .sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length))[0];
    const duas = nome.length > 11 && linhas && !classe.includes('tl-xerife');
    const maior = duas && linhas[0].length < linhas[1].length ? linhas[1] : duas ? linhas[0] : nome;
    return `<div class="tl-pessoa ${classe}" data-nome="${esc(nome)}" ${letras(maior)}><div class="tl-av"><img ${Personagem.img(p)} alt=""></div>`
        + `<span${duas ? ' class="duas-linhas"' : ''}>${esc(nome)}</span></div>`;
};
// Numa tela em pé, a partir de tantos (`cabem`) eles se dividem em duas linhas iguais.
const rostos = (sala, nomes, classe = '', cabem = 5) => {
    const n = nomes.length;
    return `<div class="tl-gente ${classe}" style="--n:${n};--linha:${n > cabem ? Math.ceil(n / 2) : n}">${nomes.map(x => rosto(sala, x)).join('')}</div>`;
};

// Quem já fez a sua parte (viu a carta, votou, decidiu) ganha o ✓.
function marcaFeitos(nomes) {
    document.querySelectorAll('#screen-board-content .tl-espera .tl-pessoa').forEach(el => {
        el.classList.toggle('feito', nomes.includes(el.dataset.nome));
    });
}

// O relógio da fase. O prazo que vale é o da sala (o mesmo que os celulares
// mostram); o telão marca o prazo se ainda não houver e é quem o faz valer.
// Sem limite (0 segundos), não há relógio: o jogo espera todo mundo.
function relogioDoTelao(code, sala, campo, segundos, acabou) {
    if (!segundos) return;
    let fim = sala[campo];
    if (!fim) {
        fim = agora() + segundos * 1000;
        banco().ref('rooms/' + code + '/' + campo).set(fim);
    }
    const pill = novoRelogio();
    document.getElementById('screen-relogio').appendChild(pill);
    const pinta = () => {
        const prazo = (salaAtual && salaAtual[campo]) || fim;
        const resta = prazo - agora();
        pintaRelogio(pill, resta, () => true);
        if (resta <= 0) acabou(prazo);
    };
    pinta();
    repete(pinta, 250);
}

// ============================================
// TELÃO — CARTAS SENDO VISTAS
// ============================================
function renderScreenRevealing(code, sala) {
    const nomes = nomesDe(sala);
    const conta = composicaoDaMesa(nomes.length, sala.extras);
    const lado = (daLei, titulo) => `<div class="papel tl-lado ${daLei ? 'lei' : 'fora'}"><h3>${titulo}</h3>${
        ORDEM_DOS_PAPEIS.filter(k => conta[k] && !!PAPEL_DA_LEI[k] === daLei).map(k =>
            `<div class="tl-papel"><span class="tl-naipe">${suitSVG(k)}</span><b>${conta[k]}×</b><span>${papelNome(k)}</span></div>`).join('')}</div>`;
    montaTelao(code, sala, {
        cena: 'noite', trilha: false, palco: `
        ${titulo(t('screen_dealing_title'))}
        <p class="tl-frase">${t('screen_dealing_sub')}</p>
        <p class="eyebrow">${t('screen_dealing_comp')}</p>
        <div class="tl-lados">${lado(true, t('dealing_side_law'))}${lado(false, t('dealing_side_outlaw'))}</div>
        <p class="tl-conta" id="screen-conta"></p>
        <div class="tl-espera">${rostos(sala, nomes, 'pequena')}</div>`
    });
}

// ============================================
// TELÃO — TABULEIRO (o xerife monta a equipe; o tempo corre)
// ============================================
function renderScreenBoard(code, sala, de) {
    const idx = sala.currentMissionIndex || 0;
    const xerife = sala.currentSheriffName || '';
    // Do tabuleiro para o tabuleiro: o tempo do xerife anterior acabou.
    const antes = (de || '').split('|');
    const passou = antes[0] === 'board' ? antes.slice(4).join('|') : '';
    montaTelao(code, sala, {
        palco: `
        ${passou ? `<p class="aviso-espera">${esc(t('timer_pick_over', { name: passou }))}</p>` : ''}
        <p class="eyebrow">${t('current_sheriff').replace(/[\s:]+$/, '')}</p>
        ${rosto(sala, xerife, 'tl-xerife')}
        <p class="tl-frase">${t('sheriff_must_n', { size: GAME_CONFIG[nomesDe(sala).length].missions[idx], num: idx + 1 })}</p>`
    });
    // Ao zerar, a vez passa (conta como rejeição).
    const fase = faseAtual;
    relogioDoTelao(code, sala, 'pickEndTime', temposDaSala(sala).xerife, prazo => {
        if (vivo.esgotou) return;
        vivo.esgotou = true;
        avancaSala(code, fase, s => s.pickEndTime === prazo ? passaAVez(s) : false);
    });
}

// ============================================
// TELÃO — VOTAÇÃO (ao zerar o tempo, a equipe é aprovada)
// O telão é o juiz: conta os votos e resolve.
// ============================================
function renderScreenVoting(code, sala) {
    montaTelao(code, sala, {
        palco: `
        ${titulo(t('team_vote_title'))}
        <p class="tl-frase">${t('screen_vote_sub', { num: (sala.currentMissionIndex || 0) + 1 })}</p>
        ${rostos(sala, lista(sala.proposedTeam), 'grande')}
        <p class="tl-conta" id="screen-conta"></p>
        <div class="tl-espera">${rostos(sala, nomesDe(sala), 'pequena')}</div>`
    });
    relogioDoTelao(code, sala, 'voteEndTime', temposDaSala(sala).voto, () => resolveVotacaoTelao(code, salaAtual, true));
}

// Resolve a votação (todos votaram ou o tempo acabou), uma vez por fase:
// mostra o resultado por alguns segundos e segue.
function resolveVotacaoTelao(code, sala, esgotou) {
    if (vivo.resolvida || !sala) return;
    vivo.resolvida = true;
    const fase = faseAtual;
    limpaRelogios();
    renderScreenVoteResult(code, sala, esgotou);
    agenda(() => avancaSala(code, fase, s => aplicaVotacao(s, esgotou)), TEMPOS.resultadoVotacao);
}

function renderScreenVoteResult(code, sala, esgotou) {
    const nomes = nomesDe(sala), votos = sala.votes || {};
    const quem = (voto) => nomes.filter(n => votos[n] === voto);
    const sim = quem('yes'), nao = quem('no');
    const aprovada = esgotou || sim.length >= Math.floor(nomes.length / 2) + 1;
    const lado = (lista, classe, titulo) => `<div class="papel tl-lado ${classe}" style="flex-grow:${Math.max(2, lista.length)}"><h3>${titulo}</h3>${
        lista.length ? rostos(sala, lista, 'media') : '<p class="tl-ninguem">—</p>'}</div>`;
    const faltou = nomes.filter(n => !votos[n]);
    montaTelao(code, sala, {
        palco: `
        <h1 class="neon-text ${aprovada ? 'blue' : 'red'} tl-manchete" ${letras(t(aprovada ? 'approved_team' : 'rejected_team'))}>${t(aprovada ? 'approved_team' : 'rejected_team')}</h1>
        ${esgotou ? `<p class="aviso-espera">${t('timer_vote_over')}${faltou.length ? '<br>' + esc(t('timer_no_vote', { names: faltou.join(', ') })) : ''}</p>` : ''}
        <div class="tl-lados">${lado(sim, 'lei', t('approved_list'))}${lado(nao, 'fora', t('rejected_list'))}</div>`
    });
}

// ============================================
// TELÃO — MISSÃO EM ANDAMENTO (só mostra QUEM já decidiu, nunca o quê)
// ============================================
function renderScreenMission(code, sala) {
    montaTelao(code, sala, {
        cena: 'noite', palco: `
        ${titulo(t('mission_wait_title'))}
        <p class="tl-frase">${t('screen_mission_sub')}</p>
        <div class="tl-espera">${rostos(sala, lista(sala.proposedTeam), 'enorme', 3)}</div>
        <p class="tl-conta" id="screen-conta"></p>`
    });
}

// ============================================
// TELÃO — RESULTADO DA MISSÃO (a mesma animação das fichas; segue sozinho)
// ============================================
function renderScreenMissionResult(code, sala) {
    const cfg = GAME_CONFIG[nomesDe(sala).length];
    const result = sala.missionResult || { sabotages: 0, missionIndex: sala.currentMissionIndex || 0 };
    const idx = result.missionIndex || 0;
    const sabotages = result.sabotages || 0;
    const total = result.total || cfg.missions[idx];
    const cumprida = missaoCumprida(sala, result);

    montaTelao(code, sala, {
        cena: 'salao', palco: `
        <h2 class="eyebrow">${t('mission_result_title')}</h2>
        <div class="tl-resultado">
            <div class="result-chip-row" id="screen-result-chip-row"></div>
            <div class="sabotage-board" id="screen-sabotage-board">
                <span class="sb-label">${t('sabotages')}</span>
                <div class="sb-num" id="screen-mr-sab-count">0</div>
            </div>
            <h1 id="screen-mr-outcome" class="display text-center"></h1>
            <p id="screen-mr-outcome-lore" class="lore-text"></p>
            <button id="screen-mr-next-hidden" class="hidden"></button>
        </div>`
    });

    const fase = faseAtual;
    const segue = () => avancaSala(code, fase, aplicaResultadoMissao);
    playMissionResult({
        rowId: 'screen-result-chip-row', boardId: 'screen-sabotage-board', numId: 'screen-mr-sab-count',
        outcomeId: 'screen-mr-outcome', loreId: 'screen-mr-outcome-lore', nextBtnId: 'screen-mr-next-hidden',
        sabotages, total, missionSuccess: cumprida, onNext: segue,
        // A ficha da missão vira na trilha junto com o veredito; antes disso,
        // ela entregaria o resultado.
        aoVeredito: () => {
            const trilha = document.querySelector('#screen-board-content .tl-trilha');
            if (trilha && fase === faseAtual) trilha.replaceWith(trilhaDoTelao(sala, Object.assign({}, sala.missionResults, { [idx]: cumprida }), idx));
        }
    });

    // No telão não há botão "próxima rodada": segue sozinho uns segundos
    // depois do veredito, para todos verem.
    const animacao = REDUCED_MOTION ? 0 : 300 + total * 700 + (sabotages > 0 ? 1900 : 0) + 1400;
    agenda(segue, animacao + TEMPOS.resultadoMissao);
}

// ============================================
// TELÃO — DUELO (suspense; o segredo fica no celular de quem desafiou)
// ============================================
const caraDoTelao = (sala) => (nome) => `<img ${Personagem.img((sala.players || {})[nome] || {})} alt="">`;

// Título e frase em cima, com altura fixa, e os dois embaixo: da hora do duelo
// ao resultado eles não saem do lugar.
const palcoDoDuelo = (manchete, frase, cena, classe = '') => `
        <div class="tl-duelo-topo ${classe}">${titulo(manchete)}<p class="tl-frase">${frase}</p></div>
        <div class="tl-duelo">${cena}</div>`;

function renderScreenDuel(code, sala) {
    const duel = sala.status === 'duel_action' ? sala.duel : null;
    const dono = sala.revolverOwnerName || '';
    montaTelao(code, sala, {
        cena: 'noite', palco: duel
            ? palcoDoDuelo(t('screen_duel_faceoff_title'), t('screen_duel_faceoff_sub'), frenteAFrente(duel.shooterName, duel.targetName, caraDoTelao(sala)))
            : palcoDoDuelo(t('duel_time'), esc(t('screen_duel_choose_sub', { name: dono })), donoDoRevolver(dono, caraDoTelao(sala)))
    });
    if (duel) AudioManager.playSFX('click', 1.3);   // os dois sacam
}

// O resultado do duelo é neutro (o time do alvo fica no celular de quem desafiou).
function renderScreenDuelResult(code, sala) {
    const result = sala.duelResult || {};
    const fim = FIM_DO_DUELO[result.tipo] || 'baixaram';
    const [manchete, texto] = frasesDoDuelo(DUELO_TEXTO[result.tipo] || 'duel_both_down');
    montaTelao(code, sala, {
        cena: 'noite', palco: palcoDoDuelo(esc(manchete), esc(texto),
            frenteAFrente(result.shooterName || '', result.targetName || '', caraDoTelao(sala), fim), 'depois-do-tiro')
    });
    somDoDuelo(fim);
}

// ============================================
// TELÃO — A ÚLTIMA BALA DO CHEFE (suspense)
// ============================================
function renderScreenBossAssassination(code, sala) {
    montaTelao(code, sala, {
        cena: 'noite', palco: `
        <div class="tl-chefe">${suitSVG('BOSS')}</div>
        ${titulo(t('screen_boss_title'))}
        <p class="tl-frase">${t('screen_boss_sub')}</p>`
    });
}

// ============================================
// TELÃO — FIM DE JOGO (revela todos os papéis)
// ============================================
function renderScreenGameOver(code, sala) {
    const [vencedor, motivo] = DESFECHOS[sala.status] || ['LAW', ''];
    const lei = vencedor === 'LAW';
    const linha = (p) => {
        const [k, cargo] = papelDoJogador(p);
        return `<li class="jogador-sala"><img class="av" ${Personagem.img(p)} alt=""><span class="tl-quem"><span class="nome">${esc(p.name)}</span>${
            cargo ? `<span class="tl-cargo">${esc(cargo.replace(/[()]/g, '').trim())}</span>` : ''}</span><span class="tl-naipe">${suitSVG(k)}</span></li>`;
    };
    const time = (daLei, titulo) => `<div class="tl-time ${daLei ? 'lei' : 'fora'}"><h3>${titulo}</h3><ul class="list-group">${
        jogadoresDe(sala).filter(p => (p.role === 'LAW') === daLei).map(linha).join('')}</ul></div>`;
    montaTelao(code, sala, {
        cena: 'fim', trilha: false, palco: `
        <h1 class="titulo-tela tl-manchete" ${letras(t(lei ? 'law_wins' : 'outlaw_wins'))}>${t(lei ? 'law_wins' : 'outlaw_wins')}</h1>
        <p class="tl-frase">${t(motivo)}</p>
        <div class="tl-times">${time(true, t('team_law'))}${time(false, t('team_outlaws'))}</div>
        <div class="tl-botoes">
            <button type="button" id="btn-screen-fim" class="btn btn-ghost">${t('close_room')}</button>
            <button type="button" id="btn-screen-newgame" class="btn btn-primary lg">${t('play_again')}</button>
        </div>`
    });
    // A cidade fica azul ou vermelha; showScreen() volta ao laranja na próxima tela.
    document.body.classList.add(lei ? 'bg-winner-law' : 'bg-winner-outlaw');
    AudioManager.playSFX(lei ? 'success' : 'fail');
    avisaFimDaSala(code, sala);
    contaPartidaEPedeAvaliacao(chaveDaPartida(code, sala));

    // Nova partida: a sala volta à entrada com os mesmos jogadores, e os
    // celulares voltam sozinhos para a sala de espera.
    const fase = faseAtual;
    const novo = document.getElementById('btn-screen-newgame');
    novo.onclick = () => {
        novo.disabled = true;
        avancaSala(code, fase, novaPartida);
    };
    document.getElementById('btn-screen-fim').onclick = perguntaEncerraTelao;
}

// ============================================
// CELULAR — RESUMO (fora da vez): os papéis que estão em jogo nesta mesa
// ============================================
function showPhoneSummary(code) {
    const sala = salaAtual;
    if (!sala) return;
    const conta = composicaoDaMesa(nomesDe(sala).length, sala.extras);
    const ul = document.getElementById('phone-roles-grid');
    ul.innerHTML = ORDEM_DOS_PAPEIS.filter(k => conta[k]).map(k =>
        `<li class="tl-em-jogo ${PAPEL_DA_LEI[k] ? 'lei' : 'fora'}" data-papel="${k}"><span class="tl-naipe">${suitSVG(k)}</span>
            <span class="nome">${papelNome(k)}</span>${conta[k] > 1 ? `<b>${conta[k]}×</b>` : ''}
            <button type="button" class="info-btn" aria-label="${t('more_info')}">i</button></li>`).join('');
    ul.querySelectorAll('li').forEach(li => {
        const k = li.dataset.papel;
        li.querySelector('.info-btn').onclick = () => perguntar({
            titulo: papelNome(k), texto: t('phone_desc_' + k.toLowerCase()), sim: t('understood'), nao: '' });
    });
    document.getElementById('btn-phone-review-card').onclick = () => mostrarMinhaCarta(code, false);
    showScreen('screen-phone-summary');
}
