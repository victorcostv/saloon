// ════════════════════════════════════════════
// SALOON — modo online (app e site)
// ════════════════════════════════════════════
// Cada jogador no próprio celular, numa sala com código. O app e o site usam
// este mesmo arquivo e o mesmo banco: quem tem o app joga junto com quem
// entrou pelo site. O telão (Modo Party) está no screen.js. Tudo o que é
// visual (carta, fichas, tabuleiro, resultado) vem do jogo compartilhado
// (fx.js, art.js).
// Sincronização: Firebase Realtime Database, sala em rooms/<CÓDIGO>.
//
// Como a sala anda: cada aparelho escuta a sala inteira e desenha a tela a
// partir do estado dela (rota). Quem bloqueia o celular, perde a conexão ou
// recarrega a página volta direto para o ponto certo da partida. Toda
// mudança de fase passa por avancaSala(), que só grava se a sala ainda
// estiver na fase esperada: toque duplo ou dois aparelhos avançando juntos
// não pulam rodadas.

// O banco só conecta quando alguém entra no modo online (firebase-init.js).
// Nos testes, window.db é o banco simulado.
function banco() {
    if (!window.db) window.db = bancoOnline();
    return window.db;
}
// O SDK só carrega na hora de ir para o online (firebase-init.js).
const prontoParaOnline = () => (window.db ? Promise.resolve() : carregaFirebase());

// O telão (Modo Party) depende do screen.js.
const temTelao = () => typeof listenToRoomAsScreen === 'function';
// Quem pode virar a tela da mesa: no app, o iPad; no site, computador, TV e
// tablet. Um celular é pequeno demais: ele entra na sala só como jogador.
const podeSerTelao = () => temTelao() && Math.min(screen.width, screen.height) >= 500;

// `look` é o personagem (personagem.js); `avatar`, o antigo mais parecido, é o
// que as versões anteriores do jogo mostram.
let onlineProfile = { name: '', avatar: '', look: '' };
const usaPersonagem = (look) => { onlineProfile.look = look; onlineProfile.avatar = Personagem.antigo(look); };
const fichaMinha = (isHost) => ({ name: onlineProfile.name, avatar: onlineProfile.avatar, look: onlineProfile.look || null, isHost, id: MEU_ID, fala: true });
let currentRoom = null;
// MODO PARTY: true se este aparelho é o telão (mostra a mesa, não joga)
let isScreenDevice = false;
// A carta deste jogador (para "Rever minha carta")
let myRoleData = null;

const AVATARES = [1, 2, 3, 4, 5, 6, 7, 8].map(n => `avatars/avatar${n}.png`);
const MAX_ONLINE = 10;
// Quanto dura cada aviso que segue sozinho (ms). O tempo do xerife e o da
// votação são de cada sala (ver OS TEMPOS DA SALA).
const TEMPOS = { resultadoVotacao: 4000, resultadoMissao: 3500, votacaoFechada: 6000 };

// Avisos na janela do jogo (em vez do alert() do navegador).
const avisar = (texto) => perguntar({ titulo: texto, sim: 'OK' });

// As telas online de resultado e fim de jogo mantêm o brilho de vitória.
TELAS_DE_DESFECHO.push('screen-online-mission-result', 'screen-online-game-over');

// ============================================
// NOMES, CÓDIGOS E MEMÓRIA DO APARELHO
// ============================================

// O nome vira chave no Firebase (que recusa . # $ [ ] /) e aparece na tela:
// esses caracteres e os de marcação ficam de fora.
function limpaNome(s) {
    return String(s || '').replace(/[.#$\[\]\/\\<>&\u0000-\u001f\u007f]/g, '')
        .replace(/\s+/g, ' ').trim().slice(0, 15);
}
const limpaCodigo = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
// Sem I, O, 0 e 1, que se confundem ao ditar ou digitar o código.
const LETRAS_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const novoCodigo = () => Array.from({ length: 5 },
    () => LETRAS_CODIGO[Math.floor(Math.random() * LETRAS_CODIGO.length)]).join('');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const guarda = {
    le(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    apaga(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

// Cada navegador tem um id, gravado no jogador da sala: é assim que a sala
// reconhece quem volta depois de recarregar a página.
const MEU_ID = (() => {
    let id = guarda.le('saloon-aparelho');
    if (!id) {
        id = Math.random().toString(36).slice(2) + Date.now().toString(36);
        guarda.grava('saloon-aparelho', id);
    }
    return id;
})();

// A sala em que este aparelho está, para voltar a ela se a página recarregar.
const SESSAO_VALE = 12 * 60 * 60 * 1000;
function guardaSessao() {
    guarda.grava('saloon-sala', {
        code: currentRoom, name: onlineProfile.name, avatar: onlineProfile.avatar, look: onlineProfile.look,
        tela: isScreenDevice, quando: Date.now()
    });
}
function esqueceSessao() { guarda.apaga('saloon-sala'); }
const guardaPerfil = () => guarda.grava('saloon-perfil', { name: onlineProfile.name, avatar: onlineProfile.avatar, look: onlineProfile.look });
function sessaoGuardada() {
    const s = guarda.le('saloon-sala');
    return s && s.code && Date.now() - (s.quando || 0) < SESSAO_VALE ? s : null;
}

// Tira o #CÓDIGO do endereço depois de usá-lo (senão uma recarga tentaria
// entrar de novo pelo link).
function limpaHash() {
    try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
}

// Leituras que dependem da rede: sem resposta, avisa em vez de ficar parado.
function comPrazo(promessa, ms = 12000) {
    return Promise.race([promessa, new Promise((_, falha) => setTimeout(() => falha(new Error('prazo')), ms))]);
}

// Tela sempre acesa enquanto se joga: o celular que apaga sozinho perde a
// vez e o telão que apaga para a mesa inteira.
// No app, quem cuida é o iOS (plugin TelaAcesa, ios/App/App/TelaAcesa.swift);
// no site, o Wake Lock do navegador.
let _telaAcesa = null;
const telaAcesaNativa = (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TelaAcesa) || null;
async function mantemTelaAcesa() {
    if (telaAcesaNativa) { telaAcesaNativa.liga().catch(() => {}); return; }
    try {
        if (_telaAcesa || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
        _telaAcesa = await navigator.wakeLock.request('screen');
        _telaAcesa.addEventListener('release', () => { _telaAcesa = null; });
    } catch (e) { _telaAcesa = null; }
}
function soltaTelaAcesa() {
    if (telaAcesaNativa) { telaAcesaNativa.desliga().catch(() => {}); return; }
    try { if (_telaAcesa) _telaAcesa.release(); } catch (e) {}
    _telaAcesa = null;
}
document.addEventListener('visibilitychange', () => {
    if (currentRoom && document.visibilityState === 'visible') mantemTelaAcesa();
});

// ============================================
// A SALA
// ============================================

const nomesDe = (sala) => Object.keys((sala && sala.players) || {}).filter(n => sala.players[n]).sort();
const jogadoresDe = (sala) => nomesDe(sala).map(n => sala.players[n]);
const lista = (v) => (Array.isArray(v) ? v : Object.values(v || {})).filter(x => x != null);
const fimDeJogo = (st) => typeof st === 'string' && st.indexOf('gameover') === 0;
const mmss = (ms) => {
    const s = Math.ceil(Math.max(0, ms) / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

// O que identifica "a mesma tela": quando isto muda, a rota redesenha.
// (O xerife e as rejeições entram porque a vez pode passar sem o status
// mudar, quando o tempo do xerife acaba no Modo Party.)
const chaveDaFase = (sala) => [sala.status, sala.partida || 0, sala.currentMissionIndex || 0,
    sala.rejectedTeams || 0, sala.currentSheriffName || ''].join('|');

function proximoXerife(sala) {
    const nomes = nomesDe(sala);
    const i = (nomes.indexOf(sala.currentSheriffName) + 1) % nomes.length;
    sala.currentSheriffName = nomes[i];
    sala.currentSheriffIndex = i;
}

// Aplica `muda` na sala só se ela ainda estiver na fase `fase` (e se `muda`
// não devolver false). Tudo numa transação: dois aparelhos avançando juntos
// ou um toque duplo não andam duas casas.
function avancaSala(code, fase, muda) {
    return banco().ref('rooms/' + code).transaction(sala => {
        if (!sala) return sala;
        if (fase && chaveDaFase(sala) !== fase) return;
        if (muda(sala) === false) return;
        return sala;
    }, undefined, false).catch(e => { console.warn('Saloon: sala não avançou', e); return null; });
}

// Tudo o que é de uma partida (o que fica: jogadores, extras, Modo Party).
const CAMPOS_DA_PARTIDA = ['ready', 'votes', 'proposedTeam', 'missionChoices', 'missionResult',
    'missionResults', 'duel', 'duelResult', 'pickEndTime', 'voteEndTime', 'prazoCerto', 'revolverOwnerName',
    'revolverPreviousOwnerName', 'delegadoName', 'delegadoTargetName', 'escrivaoName', 'escrivaoNames',
    'falsificadorName', 'bossTarget', 'currentSheriffName', 'currentSheriffIndex',
    'currentMissionIndex', 'rejectedTeams'];
function limpaPartida(sala) {
    CAMPOS_DA_PARTIDA.forEach(c => { delete sala[c]; });
    jogadoresDe(sala).forEach(p => {
        delete p.role;
        p.isBoss = p.isDelegado = p.isEscrivao = p.isFalsificador = false;
    });
}

// Sorteia os papéis (mesmas regras do jogo local, ver initializeGame).
function sorteiaPapeis(sala) {
    const nomes = nomesDe(sala);
    const n = nomes.length;
    const cfg = GAME_CONFIG[n];
    const ex = sala.extras || {};
    const extras = { roles: !!ex.roles, revolver: !!ex.revolver };
    extras.farsante = extras.roles && !!ex.farsante;
    const sorteia = (arr) => arr[Math.floor(Math.random() * arr.length)];

    limpaPartida(sala);
    const papeis = shuffle(nomes.map((_, i) => i < cfg.outlaws ? 'OUTLAW' : 'LAW'));
    nomes.forEach((nome, i) => { sala.players[nome].role = papeis[i]; });
    const fora = nomes.filter((_, i) => papeis[i] === 'OUTLAW');
    const lei  = nomes.filter((_, i) => papeis[i] === 'LAW');

    if (extras.roles) {
        const chefe = sorteia(fora);
        const delegado = sorteia(lei);
        const comuns = fora.filter(x => x !== chefe);
        let alvo = sorteia(comuns);
        sala.players[chefe].isBoss = true;
        sala.players[delegado].isDelegado = true;
        sala.delegadoName = delegado;
        if (extras.farsante) {
            // Falsificador: um fora da lei comum; Escrivão: alguém da Lei que
            // não é o Delegado. O Delegado não enxerga o Falsificador.
            const falsificador = sorteia(comuns);
            const escrivao = sorteia(lei.filter(x => x !== delegado));
            sala.players[falsificador].isFalsificador = true;
            sala.players[escrivao].isEscrivao = true;
            sala.falsificadorName = falsificador;
            sala.escrivaoName = escrivao;
            const visiveis = comuns.filter(x => x !== falsificador);
            alvo = visiveis.length ? sorteia(visiveis) : chefe;
            sala.escrivaoNames = shuffle([delegado, falsificador]);
        }
        sala.delegadoTargetName = alvo;
    }
    if (extras.revolver) sala.revolverOwnerName = sorteia(nomes);

    const xerife = Math.floor(Math.random() * n);
    sala.currentSheriffName = nomes[xerife];
    sala.currentSheriffIndex = xerife;
    sala.currentMissionIndex = 0;
    sala.rejectedTeams = 0;
    sala.extras = extras;
    sala.partida = (sala.partida || 0) + 1;
    sala.status = 'revealing';
}

// Uma partida desta sala (a sala guarda quantas já começaram nela).
const chaveDaPartida = (code, sala) => code + '|' + (sala.partida || 0);

// Até onde a partida da sala foi (anotaEtapa, em app.js). Chamada em cada troca de
// fase; quem não deu a partida não registra nada.
const ETAPAS = { revealing: 'cartas', board: 'equipe', voting: 'voto', mission: 'missao', missionResult: 'resultado',
    duel_choose: 'duelo', duel_action: 'duelo', duel_result: 'duelo', boss_assassination: 'chefe' };
function anotaAndamento(code, sala) {
    const etapa = ETAPAS[sala.status], res = sala.missionResult;
    if (!etapa) return;
    const resultados = Object.assign({}, sala.missionResults, res && { [res.missionIndex || 0]: missaoCumprida(sala, res) });
    avisaPartida('andou', { modo: 'online', chave: chaveDaPartida(code, sala), etapa, missao: (sala.currentMissionIndex || 0) + 1, placar: placarDe(resultados) });
}

// Dá a partida: é o botão do anfitrião e, no Modo Party, o do telão. Só quem
// tirou a sala da espera avisa o começo (avisaPartida, em app.js): cada
// partida conta uma vez, não importa quantos aparelhos estão na sala.
async function comecaPartida(code) {
    const r = await avancaSala(code, faseAtual, s => {
        const n = nomesDe(s).length;
        if (s.status !== 'waiting' || n < 5 || n > MAX_ONLINE) return false;
        sorteiaPapeis(s);
    });
    const sala = r && r.committed && r.snapshot.val();
    if (sala) avisaPartida('comecou', { modo: 'online', pessoas: nomesDe(sala).length, extras: sala.extras, chave: chaveDaPartida(code, sala) });
}

// ── Passagens de fase (cada uma devolve false se não vale mais) ──

function irAoTabuleiro(sala) {
    if (sala.status !== 'revealing') return false;
    if (!nomesDe(sala).every(n => sala.ready && sala.ready[n])) return false;
    delete sala.ready;
    sala.status = 'board';
}

// Votação fechada pelo tempo, sem telão: o prazo vira este valor.
const FECHADA = -1;
const votacaoFechada = (sala) => sala.voteEndTime === FECHADA;

// O tempo de votar acabou e falta gente: fecha a votação como está.
function fechaVotacao(sala) {
    const votos = sala.votes || {};
    if (sala.status !== 'voting' || nomesDe(sala).every(n => votos[n])) return false;
    sala.voteEndTime = FECHADA;
}

// O tempo do xerife acabou: a vez passa e conta como equipe rejeitada.
function passaAVez(sala) {
    if (sala.status !== 'board') return false;
    sala.rejectedTeams = (sala.rejectedTeams || 0) + 1;
    delete sala.proposedTeam;
    delete sala.pickEndTime;
    proximoXerife(sala);
    sala.status = sala.rejectedTeams >= 5 ? 'gameover_outlaw' : 'board';
}

// forca: o tempo da votação acabou no Modo Party. Acabando o tempo, com ou sem
// telão, a equipe é aprovada.
function aplicaVotacao(sala, forca) {
    if (sala.status !== 'voting') return false;
    const nomes = nomesDe(sala);
    const votos = sala.votes || {};
    const sim = nomes.filter(n => votos[n] === 'yes').length;
    const aprovada = forca || votacaoFechada(sala) || sim >= Math.floor(nomes.length / 2) + 1;
    ['votes', 'voteEndTime', 'pickEndTime'].forEach(c => { delete sala[c]; });
    if (aprovada) {
        // Como no jogo local: a equipe aprovada zera as rejeições (a derrota
        // é por 5 rejeitadas SEGUIDAS).
        sala.rejectedTeams = 0;
        delete sala.missionChoices;
        sala.status = 'mission';
    } else {
        sala.rejectedTeams = (sala.rejectedTeams || 0) + 1;
        delete sala.proposedTeam;
        proximoXerife(sala);
        sala.status = sala.rejectedTeams >= 5 ? 'gameover_outlaw' : 'board';
    }
}

function fechaMissao(sala) {
    if (sala.status !== 'mission') return false;
    const equipe = lista(sala.proposedTeam);
    const escolhas = sala.missionChoices || {};
    if (!equipe.length || !equipe.every(n => escolhas[n])) return false;
    sala.missionResult = {
        sabotages: equipe.filter(n => escolhas[n] === 'sabotage').length,
        missionIndex: sala.currentMissionIndex || 0,
        total: equipe.length
    };
    // Quem sabotou não fica guardado na sala.
    delete sala.missionChoices;
    sala.status = 'missionResult';
}

function missaoCumprida(sala, res) {
    const cfg = GAME_CONFIG[nomesDe(sala).length];
    return (res.sabotages || 0) < (cfg.twoFailsRequired === (res.missionIndex || 0) ? 2 : 1);
}

function aplicaResultadoMissao(sala) {
    const res = sala.missionResult;
    if (sala.status !== 'missionResult' || !res) return false;
    const idx = res.missionIndex || 0;
    const resultados = Object.assign({}, sala.missionResults);
    resultados[idx] = missaoCumprida(sala, res);
    sala.missionResults = resultados;
    ['missionChoices', 'proposedTeam', 'missionResult', 'votes', 'pickEndTime', 'voteEndTime']
        .forEach(c => { delete sala[c]; });
    proximoXerife(sala);
    const valores = Object.values(resultados);
    const lei  = valores.filter(r => r === true).length;
    const fora = valores.filter(r => r === false).length;
    if (lei >= 3) {
        sala.status = sala.extras && sala.extras.roles ? 'boss_assassination' : 'gameover_law';
    } else if (fora >= 3) {
        sala.status = 'gameover_outlaw_missions';
    } else if ((idx === 1 || idx === 2) && sala.extras && sala.extras.revolver && sala.revolverOwnerName) {
        sala.currentMissionIndex = idx;
        sala.status = 'duel_choose';
    } else {
        sala.currentMissionIndex = idx + 1;
        sala.status = 'board';
    }
}

function fechaDuelo(sala) {
    const d = sala.duel;
    if (sala.status !== 'duel_action' || !d || !d.shooterAction || !d.targetAction) return false;
    const a = d.shooterAction === 'shoot', b = d.targetAction === 'shoot';
    // Só o desfecho fica na sala, não quem fez o quê.
    sala.duelResult = {
        shooterName: d.shooterName,
        targetName: d.targetName,
        tipo: a && b ? 'ambos_atiraram' : (!a && !b ? 'ambos_abaixaram' : 'traicao'),
        hasIntimidation: a === b
    };
    sala.revolverOwnerName = d.targetName;
    sala.revolverPreviousOwnerName = d.shooterName;
    delete sala.duel;
    sala.status = 'duel_result';
}

function fimDoDuelo(sala) {
    if (sala.status !== 'duel_choose' && sala.status !== 'duel_result') return false;
    sala.currentMissionIndex = (sala.currentMissionIndex || 0) + 1;
    delete sala.duel;
    delete sala.duelResult;
    sala.status = 'board';
}

function novaPartida(sala) {
    if (!fimDeJogo(sala.status)) return false;
    limpaPartida(sala);
    sala.status = 'waiting';
}

const DUELO_TEXTO = { ambos_atiraram: 'duel_both_shot', ambos_abaixaram: 'duel_both_down', traicao: 'duel_mixed' };
const DESFECHOS = {
    gameover_law:             ['LAW',    'win_law_missions'],
    gameover_outlaw:          ['OUTLAW', 'win_outlaw_rejects'],
    gameover_outlaw_missions: ['OUTLAW', 'win_outlaw_missions'],
    gameover_boss_win:        ['OUTLAW', 'win_boss_shot'],
    gameover_boss_fail:       ['LAW',    'win_boss_missed'],
};

// ============================================
// ESCUTAR A SALA
// ============================================

let salaRef = null, salaCb = null;
let salaAtual = null;    // último estado recebido
let faseAtual = null;    // chaveDaFase do que está desenhado
let vivo = {};           // o que já aconteceu nesta fase (zera a cada rota)

// Relógios de uma fase: somem quando a fase muda.
const _relogios = new Set();
function agenda(fn, ms) {
    const id = setTimeout(() => { _relogios.delete(id); fn(); }, ms);
    _relogios.add(id);
    return id;
}
function repete(fn, ms) {
    const id = setInterval(fn, ms);
    _relogios.add(id);
    return id;
}
function limpaRelogios() {
    _relogios.forEach(id => { clearTimeout(id); clearInterval(id); });
    _relogios.clear();
}

function escutaSala(code, aoMudar) {
    paraDeEscutar();
    salaRef = banco().ref('rooms/' + code);
    salaCb = salaRef.on('value', snap => aoMudar(snap.val()), () => aoMudar(null));
    vigiaConexao();
    acertaRelogio();
    mantemTelaAcesa();
}

function paraDeEscutar() {
    avisaPartida('parou');
    Salas.recolhe();
    paraDeVigiarConexao();
    if (salaRef && salaCb) salaRef.off('value', salaCb);
    salaRef = salaCb = null;
    salaAtual = faseAtual = null;
    vivo = {};
    limpaRelogios();
    esqueceAjuste();
    Conversa.sai();
}

// A sala sumiu ou este aparelho não está mais nela.
function salaSumiu(msg) {
    const eraTelao = isScreenDevice;
    fechaJanela('janela-config');
    paraDeEscutar();
    soltaTelaAcesa();
    currentRoom = null;
    myRoleData = null;
    isScreenDevice = false;
    esqueceSessao();
    apagaVitoria();
    document.body.classList.remove('is-screen', 'suspense-dim');
    if (window.ajustaTela) ajustaTela();
    if (eraTelao) irParaInicio();
    else showScreen('screen-online-lobby', 'volta');
    if (msg) avisar(msg);
}

// ============================================
// ENTRAR, SAIR E VOLTAR
// ============================================

let ocupado = false;   // evita criar/entrar duas vezes com toque duplo

// A sala nasce fechada: só entra quem tem o código. O anfitrião abre no botão
// "Sala aberta", e aí ela aparece na lista (salas.js).
async function criaSala() {
    if (ocupado) return;
    ocupado = true;
    const nome = onlineProfile.name;
    try {
        await prontoParaOnline();
        for (let tentativa = 0; tentativa < 6; tentativa++) {
            const code = novoCodigo();
            const sala = {
                host: nome,
                hostAvatar: onlineProfile.avatar,
                aberta: false,
                conversa: false,   // o chat nasce desligado; o anfitrião liga nas configurações
                screenMode: false,
                status: 'waiting',
                criadaEm: Date.now(),
                extras: { roles: false, revolver: false, farsante: false },
                players: { [nome]: fichaMinha(true) }
            };
            const r = await comPrazo(banco().ref('rooms/' + code)
                .transaction(atual => atual === null ? sala : undefined, undefined, false));
            if (!r || !r.committed) continue;
            Conversa.apaga(code);
            return entraNaSala(code);
        }
        return avisar(t('no_connection'));
    } catch (e) {
        return avisar(t('no_connection'));
    } finally {
        ocupado = false;
    }
}

// Entra numa sala pelo código (a lista, a busca e o link/QR de sala). Devolve
// 'nome' se já tem alguém com o mesmo apelido lá.
async function joinRoomByCode(code, pelaLista) {
    code = limpaCodigo(code);
    if (!code) return avisar(t('type_code'));
    if (ocupado) return;
    ocupado = true;
    const nome = onlineProfile.name;
    try {
        await prontoParaOnline();
        const sala = (await comPrazo(banco().ref('rooms/' + code).once('value'))).val();
        if (!sala || !sala.status) return avisar(t('room_not_found'));
        if (sala.screenMode && !temTelao()) return avisar(t('party_unsupported'));
        if (sala.tirados && sala.tirados[MEU_ID]) return avisar(t('kicked_out'));
        const eu = sala.players && sala.players[nome];
        if (eu) {
            // O nome já está na sala: é este aparelho voltando, ou alguém
            // voltando por outro aparelho no meio da partida.
            if (eu.id !== MEU_ID) {
                if (sala.status === 'waiting') return nomeOcupado(nome);
                const sim = await perguntar({
                    titulo: t('rejoin_other_title', { name: nome }), texto: t('rejoin_other_text'),
                    sim: t('rejoin_other_yes'), nao: t('rejoin_no')
                });
                if (!sim) return;
                await comPrazo(banco().ref('rooms/' + code + '/players/' + nome + '/id').set(MEU_ID));
                // No outro aparelho pode estar outro personagem: vale o que a mesa conhece.
                onlineProfile.avatar = eu.avatar || onlineProfile.avatar;
                onlineProfile.look = eu.look || '';
            } else if (eu.look !== onlineProfile.look) {
                await comPrazo(gravaPersonagem(code));
            }
            return entraNaSala(code);
        }
        if (sala.status !== 'waiting') return avisar(t('match_started'));
        if (nomesDe(sala).length >= MAX_ONLINE) return avisar(t('room_full'));
        const ficha = fichaMinha(false);
        if (pelaLista) ficha.daLista = true;   // o anfitrião não conhece: pode tirar (renderSalaDeEspera)
        const r = await comPrazo(banco().ref('rooms/' + code + '/players/' + nome).transaction(atual => atual === null
            ? ficha : undefined, undefined, false));
        if (!r || !r.committed) return nomeOcupado(nome);
        entraNaSala(code);
    } catch (e) {
        return avisar(t('no_connection'));
    } finally {
        ocupado = false;
    }
}
const nomeOcupado = async (nome) => { await avisar(t('name_taken', { name: nome })); return 'nome'; };

// ── O perfil ("Quem é você?") ──
// A primeira tela do online, sempre: o personagem e o nome vêm antes da lista de
// salas e antes da sala do convite. Da lista, o rosto no canto traz de volta. O botão
// dele diz o que vem depois.
let depoisDoPerfil = null, voltaDoPerfil = null;
function abrePerfil(rotulo, depois, volta = irParaInicio, direcao) {
    depoisDoPerfil = depois;
    voltaDoPerfil = volta;
    const b = document.getElementById('btn-perfil-pronto');
    b.dataset.i18n = rotulo;
    b.innerText = t(rotulo);
    showScreen('screen-online-profile', direcao);
}
const mostraSalas = () => showScreen('screen-online-lobby', 'volta');
// Entre o perfil e a lista a figura encolhe até o canto; pelo rosto no canto, ela
// cresce de volta.
const rostoNoCanto = () => document.getElementById('btn-meu-rosto');
const salasPeloRosto = () => voaRosto(() => showScreen('screen-online-lobby', 'rosto'), rostoNoCanto);
const perfilPeloRosto = () => voaRosto(() => abrePerfil('done', salasPeloRosto, salasPeloRosto, 'rosto'), rostoNoCanto);

// ── O perfil na sala de espera ──
// O rosto da própria linha também abre o "Quem é você?". Para os outros, o que mudou
// aparece no "Pronto".
let editorDoPerfil = null;   // Personagem.editor
let nomeNovo = '';           // pedido à sala, que ainda não respondeu
let pedidoDeNome = null;     // e a resposta dela: true, ou false se recusou
const rostoNaSala = () => document.querySelector('#waiting-players-list .meu-rosto');
const salaPeloRosto = () => voaRosto(() => showScreen('screen-online-waiting', 'rosto'), rostoNaSala);

async function perfilNaSala() {
    await perfilComoNaSala();
    voaRosto(() => abrePerfil('done', null, () => perfilComoNaSala().then(salaPeloRosto), 'rosto'), rostoNaSala);
}

// O perfil volta a ser o que a sala mostra: o que não teve "Pronto" não vale.
async function perfilComoNaSala() {
    const eu = salaAtual.players[onlineProfile.name], look = eu.look || '';
    document.getElementById('online-name-input').value = eu.name;
    if (Personagem.valido(look) && editorDoPerfil.codigo() !== look) await editorDoPerfil.poe(look);
    Object.assign(onlineProfile, { avatar: eu.avatar, look });
}

// O "Pronto" na sala.
async function mudaNaSala(nome) {
    const code = currentRoom;
    if (!nomeNovo && nome === onlineProfile.name) {
        gravaPersonagem(code, true);
        guardaSessao();
        guardaPerfil();
        return salaPeloRosto();
    }
    if (!nomeNovo) pedidoDeNome = pedeNome(code, nome);   // um toque a mais espera a mesma resposta
    const mudou = await comPrazo(pedidoDeNome).catch(() => null);
    // Enquanto isso a partida pode ter começado, ou a pessoa ter saído da sala.
    if (currentRoom !== code || !document.querySelector('#screen-online-profile.active')) return;
    if (mudou) salaPeloRosto();
    else avisar(mudou === null ? t('no_connection') : t('name_taken', { name: nome }));
}

// O nome é a chave do jogador na sala: trocar de nome é mudar a ficha de lugar, de uma
// vez só, e a sala recusa se já tiver alguém com ele.
function pedeNome(code, nome) {
    const { name: de, avatar, look } = onlineProfile;
    nomeNovo = nome;
    return banco().ref('rooms/' + code).transaction(s => {
        if (!s) return s;
        const eu = s.players && s.players[de];
        if (s.status !== 'waiting' || !eu || eu.id !== MEU_ID || s.players[nome]) return;
        delete s.players[de];
        s.players[nome] = Object.assign(eu, { name: nome, avatar, look: look || null });
        if (eu.isHost) Object.assign(s, { host: nome, hostAvatar: avatar });
        return s;
    }, undefined, false).then(r => {
        if (r.committed && nomeNovo && currentRoom === code) assumeNome();
        return r.committed;
    }).finally(() => { nomeNovo = ''; });
}
function assumeNome() {
    onlineProfile.name = nomeNovo;
    nomeNovo = '';
    guardaSessao();
    guardaPerfil();
}

// O personagem de agora vai para a ficha deste jogador. `logo`: aparece neste aparelho
// sem esperar o banco (só com a sala já escutada, senão ele apagaria a ficha por um instante).
function gravaPersonagem(code, logo = false) {
    const { name, avatar, look } = onlineProfile;
    return banco().ref('rooms/' + code + '/players/' + name).transaction(p => {
        if (!p) return p;
        if (p.id !== MEU_ID) return;
        return Object.assign(p, { avatar, look: look || null });
    }, undefined, logo).catch(() => {});
}

// Entra e, se não der, volta para a lista. Com o nome ocupado, fica no perfil
// para a pessoa trocar e tentar de novo a mesma sala.
async function tentaEntrar(code, pelaLista) {
    const r = await joinRoomByCode(code, pelaLista);
    if (currentRoom || ocupado) return;   // entrou, ou foi um toque a mais
    if (r === 'nome') abrePerfil('enter_room', () => tentaEntrar(code, pelaLista), mostraSalas);
    else if (!document.getElementById('screen-online-lobby').classList.contains('active')) mostraSalas();
}

// Liga este celular à sala. A partir daqui, a tela segue a sala.
function entraNaSala(code) {
    currentRoom = code;
    isScreenDevice = false;
    myRoleData = null;
    guardaSessao();
    guardaPerfil();
    limpaHash();
    showHamburger();
    document.getElementById('room-code-display').innerText = code;
    let ultima = null;
    const mudou = (sala) => {
        ultima = sala;
        if (!sala || !sala.status) return salaSumiu(t('room_closed'));
        const fichas = sala.players || {};
        if (nomeNovo && !fichas[onlineProfile.name]) {
            if ((fichas[nomeNovo] || {}).id === MEU_ID) assumeNome();
            // Nem o nome antigo nem o novo: a troca chega em dois pedaços, ou tiraram este
            // jogador. Quem diz é a resposta do pedido.
            else return pedidoDeNome.catch(() => false).then(ok => { if (!ok && ultima === sala && currentRoom === code) mudou(sala); });
        }
        const eu = fichas[onlineProfile.name];
        if (!eu) return salaSumiu(t('removed_from_room'));
        if (eu.id && eu.id !== MEU_ID) return salaSumiu(t('replaced_device'));
        // O anfitrião ligou o Modo Party pelo site (só dá na sala de espera):
        // sem telão aqui, este celular sai da sala para não segurar a partida.
        if (sala.screenMode && !temTelao()) {
            salaAtual = sala;
            saiDaSala();
            showScreen('screen-online-lobby', 'volta');
            return avisar(t('party_unsupported'));
        }
        salaAtual = sala;
        Conversa.atualiza(code, sala);
        const fase = chaveDaFase(sala);
        if (fase !== faseAtual) {
            const de = faseAtual;
            faseAtual = fase;
            vivo = {};
            limpaRelogios();
            // Começou com alguém ainda se arrumando: vale o que já estava montado.
            if (de && de.startsWith('waiting') && (eu.look || '') !== onlineProfile.look) gravaPersonagem(code);
            rota(code, sala, de);
        }
        aoVivo(code, sala);
    };
    escutaSala(code, mudou);
}

// Sair por vontade própria. No meio da partida a vaga continua na sala
// (dá para voltar com o mesmo nome); na espera ou no fim, a vaga sai e,
// se era o anfitrião, passa para outro jogador.
function saiDaSala() {
    const code = currentRoom, sala = salaAtual, eu = onlineProfile.name;
    paraDeEscutar();
    soltaTelaAcesa();
    currentRoom = null;
    myRoleData = null;
    esqueceSessao();
    apagaVitoria();
    if (!code || (sala && sala.status !== 'waiting' && !fimDeJogo(sala.status))) return;
    banco().ref('rooms/' + code).transaction(s => {
        if (!s) return s;
        if (!s.players || !s.players[eu] || (s.players[eu].id && s.players[eu].id !== MEU_ID)) return;
        const eraAnfitriao = s.players[eu].isHost;
        delete s.players[eu];
        const resto = nomesDe(s);
        if (!resto.length && !s.screenMode) return null;   // o último a sair fecha a sala
        if (eraAnfitriao && resto.length) {
            s.players[resto[0]].isHost = true;
            s.host = resto[0];
        }
        return s;
    }, undefined, false).then(r => {
        // Não ficou ninguém que use o chat (ou ninguém mesmo): ele vai junto. A
        // versão 1.4 do app não sabe apagar.
        if (r && r.committed && !jogadoresDe(r.snapshot.val() || {}).some(p => p.fala)) Conversa.apaga(code);
    }).catch(() => {});
}

// Pergunta se volta para a sala em que este aparelho estava.
async function ofereceVoltar(pendente) {
    const s = sessaoGuardada();
    if (!s || (pendente && pendente !== s.code)) return false;
    if (s.tela && !temTelao()) { esqueceSessao(); return false; }
    let sala;
    try {
        await prontoParaOnline();
        sala = (await comPrazo(banco().ref('rooms/' + s.code).once('value'), 8000)).val();
    } catch (e) { return false; }
    const eu = sala && sala.players && sala.players[s.name];
    const valida = sala && sala.status && (s.tela ? sala.screenMode : (eu && eu.id === MEU_ID));
    if (!valida) { esqueceSessao(); return false; }
    if (currentRoom) return false;   // já entrou por outro caminho enquanto esperava
    const sim = await perguntar({
        titulo: t('rejoin_title', { code: s.code }),
        texto: s.tela ? t('rejoin_text_screen') : t('rejoin_text', { name: s.name }),
        sim: t('rejoin_yes'), nao: t('rejoin_no')
    });
    if (!sim || currentRoom) { if (!sim) esqueceSessao(); return false; }
    onlineProfile = { name: s.name, avatar: s.avatar || AVATARES[0], look: s.look || '' };
    AudioManager.startBGM();
    showHamburger();
    if (s.tela) listenToRoomAsScreen(s.code);
    else entraNaSala(s.code);
    return true;
}

// ============================================
// ROTA: A SALA DIZ QUAL TELA MOSTRAR
// ============================================

function rota(code, sala, de) {
    if (sala.status !== 'waiting') fechaJanela('janela-config');
    const st = sala.status;
    if (st !== 'waiting') garanteMinhaCarta(sala);
    anotaAndamento(code, sala);
    mostraFase(code, sala, de);
    // O relógio some junto com a tela em que estava (tirá-lo antes fazia tudo
    // subir enquanto ela se apagava).
    document.querySelectorAll('.phone-mini-timer').forEach(p => {
        if (p.closest('.screen.active')) p.remove();
        else setTimeout(() => p.remove(), 220);
    });
}

function mostraFase(code, sala, de) {
    const st = sala.status;
    if (st === 'waiting')                 return mostraSalaDeEspera(code, sala);
    if (st === 'revealing')               return mostraRevelacao(code, sala, de);
    if (st === 'board')                   return mostraTabuleiro(code, sala, de);
    if (st === 'voting')                  return mostraVotacao(code, sala);
    if (st === 'mission')                 return mostraMissao(code, sala);
    if (st === 'missionResult')           return sala.screenMode ? showPhoneSummary(code) : mostraResultadoMissao(code, sala);
    if (st === 'duel_choose')             return mostraDueloEscolha(code, sala);
    if (st === 'duel_action')             return mostraDueloAcao(code, sala);
    if (st === 'duel_result')             return mostraDueloResultado(code, sala);
    if (st === 'boss_assassination')      return mostraChefe(code, sala);
    if (fimDeJogo(st))                    return mostraFimDeJogo(code, sala);
}

// Volta para a tela da fase atual (depois de rever a carta, por exemplo).
function voltaParaFase() {
    if (currentRoom && salaAtual && !isScreenDevice) rota(currentRoom, salaAtual, null);
}

// O que muda dentro de uma mesma fase: listas, contagens, e as passagens
// que qualquer aparelho pode fazer quando todos já escolheram.
function aoVivo(code, sala) {
    Salas.anuncia(code, sala);
    const st = sala.status, eu = onlineProfile.name, fase = faseAtual;
    const nomes = nomesDe(sala);
    const tenta = (tipo, muda) => {
        if (vivo[tipo]) return;
        vivo[tipo] = true;
        avancaSala(code, fase, muda);
    };

    if (st === 'waiting') return renderSalaDeEspera(sala);

    if (st === 'revealing') {
        const faltam = nomes.filter(n => !(sala.ready && sala.ready[n]));
        document.getElementById('online-ready-count').innerText =
            t('ready_count', { ready: nomes.length - faltam.length, total: nomes.length });
        mostraMesa('online-ready-mesa', sala, nomes, faltam);
        if (!faltam.length) tenta('tabuleiro', irAoTabuleiro);
        return;
    }

    if (st === 'board') {
        // No Modo Party, só o xerife olha para o celular; sem telão, todos.
        const souXerife = sala.currentSheriffName === eu;
        if (!sala.screenMode || souXerife) {
            relogioCelular(document.getElementById(souXerife ? 'online-sheriff-area' : 'online-waiting-area'), sala.pickEndTime,
                () => souXerife && !sala.screenMode);
        }
        contaTempo(code, sala, 'pickEndTime', temposDaSala(sala).xerife, passaAVez);
        return;
    }

    if (st === 'voting') {
        const votos = sala.votes || {};
        const faltam = nomes.filter(n => !votos[n]);
        const acabou = !faltam.length || votacaoFechada(sala);
        if (!acabou) relogioCelular(document.getElementById('screen-online-voting'), sala.voteEndTime,
            () => !sala.screenMode && !(salaAtual && salaAtual.votes && salaAtual.votes[eu]));
        if (sala.screenMode) return;
        document.getElementById('online-votes-count').innerText =
            t('votes_count', { count: nomes.length - faltam.length, total: nomes.length });
        mostraMesa('online-votes-mesa', sala, nomes, faltam);
        if (acabou && !vivo.resultado) {
            vivo.resultado = true;
            agenda(() => mostraResultadoVotacao(code, salaAtual, fase), REDUCED_MOTION ? 0 : 800);
        }
        if (!acabou) contaTempo(code, sala, 'voteEndTime', temposDaSala(sala).voto, fechaVotacao);
        return;
    }

    if (st === 'mission') {
        const escolhas = sala.missionChoices || {};
        const equipe = lista(sala.proposedTeam);
        const faltam = equipe.filter(n => !escolhas[n]);
        mostraMesa('online-mission-mesa', sala, equipe, faltam);
        if (equipe.length && !faltam.length) tenta('missao', fechaMissao);
        return;
    }

    if (st === 'duel_action') {
        const d = sala.duel;
        if (d && d.shooterAction && d.targetAction) tenta('duelo', fechaDuelo);
    }
}

// A mesa em rostos: quem já fez a sua parte acende e ganha o ✓, quem falta fica
// apagado. Assim todos sabem quem está segurando o jogo. A lista só é refeita
// quando muda de gente, para o ✓ de cada um aparecer na hora em que chega.
function mostraMesa(id, sala, nomes, faltam) {
    const el = document.getElementById(id);
    if (el.dataset.quem !== nomes.join('\n')) {
        el.dataset.quem = nomes.join('\n');
        el.innerHTML = nomes.map(n => `<li><span class="mr-cara">${retratoDe(sala, n)}</span><span class="mr-nome">${esc(n)}</span></li>`).join('');
    }
    nomes.forEach((n, i) => el.children[i].classList.toggle('feito', !faltam.includes(n)));
    el.setAttribute('aria-label', faltam.length ? t('waiting_for', { names: faltam.join(', ') }) : '');
}

// ============================================
// OS TEMPOS DA SALA: LIMITE PARA O XERIFE E PARA VOTAR
// ============================================
// Quem criou a sala escolhe os dois nas configurações da partida: sala.tempos,
// em segundos, e 0 é sem limite. No Modo Party, o telão é o juiz do tempo. Sem
// telão, são os próprios celulares: o primeiro a chegar na fase grava o prazo
// na sala, todos mostram o relógio e quem vir o prazo passar fecha a fase. A
// transação de avancaSala deixa só um valer, e o jogo anda mesmo que quem está
// devendo a jogada tenha caído.
//
// A versão 1.4 do app só conhece sala.comTempo (1 minuto para cada um, ou
// nada), e ela joga na mesma sala. Por isso ele continua gravado, ligado quando
// os dois têm limite. Se ele não combina com sala.tempos, quem mexeu por último
// foi alguém na 1.4, e vale o que ela sabe dizer.
const UM_MINUTO = 60;
function temposDaSala(sala) {
    const { xerife = 0, voto = 0 } = sala.tempos || {};
    if (sala.tempos && !!sala.comTempo === (xerife > 0 && voto > 0)) return { xerife, voto };
    // O telão já começa contando 1 minuto; a sala sem telão, sem limite.
    const segundos = sala.comTempo || sala.screenMode ? UM_MINUTO : 0;
    return { xerife: segundos, voto: segundos };
}
function gravaTempos(sala, tempos) {
    sala.tempos = tempos;
    if (tempos.xerife && tempos.voto) sala.comTempo = true;
    else delete sala.comTempo;
}

// Hora do servidor: o relógio de um celular pode estar minutos adiantado, e o
// prazo tem de acabar junto para todos.
let _difRelogio = 0, _acertouRelogio = false;
const agora = () => Date.now() + _difRelogio;
function acertaRelogio() {
    if (_acertouRelogio) return;
    _acertouRelogio = true;
    banco().ref('.info/serverTimeOffset').on('value', snap => { _difRelogio = Number(snap.val()) || 0; });
}

function contaTempo(code, sala, campo, segundos, acabou) {
    if (!segundos || sala.screenMode) return;
    const fase = faseAtual, prazo = sala[campo] || 0;
    // Quem chega primeiro pode ser um celular na 1.4, que marca sempre 1 minuto:
    // o prazo que não foi gravado por aqui (prazoCerto) é acertado.
    const daAntiga = prazo && prazo !== sala.prazoCerto && segundos !== UM_MINUTO;
    if (!prazo || daAntiga) {
        if (vivo.marcou === prazo) return;
        vivo.marcou = prazo;
        avancaSala(code, fase, s => {
            if ((s[campo] || 0) !== prazo) return false;
            const comeco = prazo ? prazo - UM_MINUTO * 1000 : agora();
            s[campo] = s.prazoCerto = comeco + segundos * 1000;
        });
        return;
    }
    if (vivo.prazo === prazo) return;
    vivo.prazo = prazo;
    let tentou = 0;
    repete(() => {
        // Um segundo de folga depois do 0:00, para o voto dado em cima da
        // hora chegar. Se a rede falhar, tenta de novo.
        if (vivo.prazo !== prazo || vivo.resultado || agora() < prazo + 1000 || Date.now() - tentou < 3000) return;
        tentou = Date.now();
        avancaSala(code, fase, s => s[campo] === prazo ? acabou(s) : false);
    }, 250);
}

// A pílula do relógio, no celular e no telão.
function novoRelogio() {
    const pill = document.createElement('div');
    pill.className = 'phone-mini-timer';
    pill.setAttribute('role', 'timer');
    pill.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        + '<circle cx="12" cy="14" r="7.5"/><path d="M12 10v4l2.5 1.5M9.5 2.5h5M12 2.5v4"/></svg><span></span>';
    return pill;
}
// Nos últimos 10 segundos ela pulsa em vermelho a cada segundo, no compasso de
// um tic-tac, e no zero toca o despertador. O som é marcado com um pouco de
// antecedência no relógio do áudio, para o compasso não falhar com a tela
// ocupada. Só toca onde `comSom()` disser: o telão, pela mesa toda, ou o
// celular de quem ainda deve a jogada.
function pintaRelogio(pill, resta, comSom) {
    const segundos = Math.ceil(resta / 1000), acabando = resta <= 10000;
    pill.lastChild.textContent = mmss(resta);
    pill.classList.toggle('acabando', acabando);
    // Duas batidas iguais que se revezam: cada segundo recomeça a animação.
    pill.classList.toggle('bate-a', acabando && segundos % 2 === 0);
    pill.classList.toggle('bate-b', acabando && segundos % 2 !== 0);
    const vez = Math.floor(resta / 1000), espera = resta - vez * 1000;
    if (vez < 0 || vez > 10 || espera > 300 || pill._vez === vez) return;
    pill._vez = vez;
    agenda(() => { if (pill.isConnected) pintaRelogio(pill, vez * 1000, comSom); }, espera);
    if (pill.isConnected && comSom()) AudioManager.playSFX(!vez ? 'despertador' : vez % 2 ? 'taque' : 'tique', espera / 1000);
}

// Relógio pequeno no celular, no alto da área da vez. A rota tira o relógio da
// tela; enquanto a fase durar, ele volta (depois de rever a carta, por exemplo).
function relogioCelular(dentroDe, fim, comSom) {
    if (!fim || vivo.relogio === fim) return;
    vivo.relogio = fim;
    const pill = novoRelogio();
    const pinta = () => {
        if (vivo.relogio !== fim) return pill.remove();   // o prazo mudou: fica só o novo
        if (!pill.isConnected) dentroDe.insertBefore(pill, dentroDe.firstChild);
        pintaRelogio(pill, fim - agora(), comSom);
    };
    pinta();
    repete(pinta, 250);
}

// ============================================
// SALA DE ESPERA
// ============================================

const souAnfitriao = () => {
    const eu = salaAtual && salaAtual.players && salaAtual.players[onlineProfile.name];
    return !!(eu && eu.isHost);
};

function mostraSalaDeEspera(code, sala) {
    myRoleData = null;
    apagaVitoria();
    document.getElementById('room-code-display').innerText = code;
    showScreen('screen-online-waiting');
}

const LAPIS_SVG = '<svg class="lapis" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
    + '<path d="M2.6 21.4 4.9 14.9l7.8-7.8 4.2 4.2-7.8 7.8zM14 5.8l1.5-1.5a3 3 0 0 1 4.24 0 3 3 0 0 1 0 4.24L18.2 10z"/></svg>';
function renderSalaDeEspera(sala) {
    const jogadores = jogadoresDe(sala);
    const anfitriao = souAnfitriao();
    // Quem manda vê se a sala está aberta no próprio botão; os outros, em cima do código.
    const rotulo = document.querySelector('#screen-online-waiting .sala-rotulo');
    rotulo.dataset.i18n = sala.aberta && !anfitriao ? 'room_is_open' : 'room_label';
    rotulo.innerText = t(rotulo.dataset.i18n);
    const abertaBtn = document.getElementById('btn-aberta'), mostraAberta = anfitriao && !sala.screenMode;
    abertaBtn.classList.toggle('hidden', !mostraAberta);
    abertaBtn.parentElement.classList.toggle('dupla', mostraAberta);
    abertaBtn.setAttribute('aria-checked', !!sala.aberta);
    abertaBtn.querySelector('.custom-checkbox').classList.toggle('checked-visual', !!sala.aberta);

    const ul = document.getElementById('waiting-players-list');
    // Numa sala aberta entra gente que o anfitrião não conhece: ele pode tirar.
    const tira = (p) => (anfitriao && (sala.aberta || p.daLista)
        ? `<button type="button" class="tira-jogador" data-nome="${esc(p.name)}" aria-label="${esc(t('remove_player'))}">${TRASH_SVG}</button>` : '');
    // O rosto da própria linha, com um lápis, abre o "Quem é você?" (perfilNaSala).
    const rosto = (p) => `<img class="av" ${Personagem.img(p)} alt="">`, souEu = (p) => p.name === onlineProfile.name;
    ul.innerHTML = jogadores.map(p =>
        `<li class="jogador-sala${souEu(p) ? ' eu' : ''}">`
        + (souEu(p) ? `<button type="button" class="meu-rosto" aria-label="${esc(t('profile_title'))}"><span>${rosto(p)}${LAPIS_SVG}</span></button>` : rosto(p))
        + `<span class="nome">${esc(p.name)}</span>${p.isHost ? '<span class="anfitriao">★</span>' : tira(p)}</li>`).join('');

    const n = jogadores.length;
    const btn = document.getElementById('btn-start-online-game');
    btn.classList.toggle('hidden', !anfitriao);
    btn.disabled = n < 5;
    btn.innerText = n < 5 ? t('waiting_players', { count: n }) : t('start_match');

    const espera = document.getElementById('online-waiting-host');
    const dono = jogadores.find(p => p.isHost);
    const texto = sala.screenMode ? t('waiting_screen_start') : (dono && !anfitriao ? t('waiting_host', { name: dono.name }) : '');
    espera.innerText = texto;
    espera.classList.toggle('hidden', !texto);

    const party = document.getElementById('party-sala'), resumoParty = document.getElementById('party-resumo');
    party.classList.toggle('hidden', !podeSerTelao() || !anfitriao || !!sala.screenMode);
    party.classList.toggle('falta', !!sala.aberta);
    resumoParty.dataset.i18n = sala.aberta ? 'party_needs_closed' : 'party_btn_sub';
    resumoParty.innerText = t(resumoParty.dataset.i18n);

    renderConfiguracoes(sala);
    // O botão da sala mostra o que está ligado: os tempos e o desenho de cada
    // expansão, numa linha só.
    const tempos = temposPorExtenso(sala).join(' · '), artes = artesDasExpansoes(sala.extras || {});
    const resumo = document.getElementById('config-resumo');
    resumo.innerHTML = (tempos && `<span>${tempos}</span>`) + artes || t('settings_none');
    resumo.classList.toggle('ligadas', !!(tempos || artes));
}

// Quem é tirado não volta para esta sala (o aparelho fica anotado nela).
async function tiraJogador(nome) {
    if (!souAnfitriao()) return;
    const sim = await perguntar({ titulo: t('kick_title', { name: nome }), texto: t('kick_text'), sim: t('kick_yes'), nao: t('kick_no') });
    if (!sim || !currentRoom) return;
    avancaSala(currentRoom, null, sala => {
        const alvo = sala.players && sala.players[nome];
        if (sala.status !== 'waiting' || !alvo || alvo.isHost) return false;
        if (alvo.id) sala.tirados = Object.assign({}, sala.tirados, { [alvo.id]: true });
        delete sala.players[nome];
    });
}

// ============================================
// CONFIGURAÇÕES DA PARTIDA
// ============================================
// A janela é a mesma na sala e no telão: o chat, o Modo Party, o tempo do xerife,
// o da votação e as expansões. Só muda quem manda na sala, e só na espera; os
// outros veem.
//
// Com o telão, a mesa está toda no mesmo lugar: o Modo Party pede a sala fechada
// (que abre e fecha no botão da sala), e nele o chat não liga.

// O anfitrião ou, no Modo Party, o telão.
const mandaNaSala = () => isScreenDevice || souAnfitriao();
// O que falta para este aparelho ligar o Modo Party (a chave do texto), ou null.
const faltaParaOParty = (sala) => (!podeSerTelao() ? 'party_needs_screen' : sala.aberta ? 'party_needs_closed' : null);
const OPCOES_DE_TEMPO = [0, 30, 60, 90, 120, 180, 300];   // segundos; 0 é sem limite
const relogioDe = (segundos) => (segundos ? mmss(segundos * 1000) : t('time_none'));
// ['Xerife 1:00', 'Votação 0:30'], só os que têm limite.
function temposPorExtenso(sala) {
    const { xerife, voto } = temposDaSala(sala);
    return [xerife && t('sheriff') + ' ' + relogioDe(xerife), voto && t('voting') + ' ' + relogioDe(voto)].filter(Boolean);
}

function renderConfiguracoes(sala) {
    const manda = mandaNaSala();
    document.querySelector('#janela-config .caixa-config').classList.toggle('so-ver', !manda);
    // Embaixo do título: que só quem criou a sala muda ou, para ela na primeira vez,
    // que o melhor é começar sem expansões.
    const nota = document.getElementById('config-nota');
    nota.dataset.i18n = manda ? 'first_game_tip' : 'settings_host_only';
    nota.innerText = t(nota.dataset.i18n);
    nota.classList.toggle('hidden', manda && !primeiraVez());

    const tempos = ajuste || temposDaSala(sala);
    document.querySelectorAll('#janela-config .cfg-tempo').forEach(linha => {
        const segundos = tempos[linha.dataset.tempo], valor = linha.querySelector('output');
        valor.innerText = relogioDe(segundos);
        valor.classList.toggle('sem', !segundos);
        linha.querySelector('.cfg-menos').disabled = !segundos;
        linha.querySelector('.cfg-mais').disabled = segundos >= Math.max(...OPCOES_DE_TEMPO);
    });

    const party = !!sala.screenMode, falta = faltaParaOParty(sala);
    document.getElementById('online-card-conversa').classList.toggle('disabled-card', party);
    document.getElementById('online-chk-conversa').classList.toggle('checked-visual', Conversa.ligada(sala));
    document.getElementById('online-card-party').classList.toggle('disabled-card', !party && !!falta);
    document.getElementById('online-chk-party').classList.toggle('checked-visual', party);
    document.querySelector('#janela-config .caixa-config').classList.toggle('sem-telao', !podeSerTelao());
    if (falta) {
        const motivo = document.getElementById('party-falta');
        motivo.dataset.i18n = falta;
        motivo.innerText = t(falta);
    }

    const ex = sala.extras || {};
    document.getElementById('online-chk-roles').classList.toggle('checked-visual', !!ex.roles);
    document.getElementById('online-chk-revolver').classList.toggle('checked-visual', !!ex.revolver);
    document.getElementById('online-chk-farsante').classList.toggle('checked-visual', !!ex.farsante && !!ex.roles);
    document.getElementById('online-card-farsante').classList.toggle('disabled-card', !ex.roles);
}

// Os − e + respondem na hora, e a sala só é gravada quando a pessoa para de
// tocar (ou fecha a janela): os outros veem o tempo escolhido, não cada toque.
let ajuste = null, _gravaAjuste = null;   // ajuste: os tempos ainda não gravados
function mudaTempo(qual, passo) {
    if (!currentRoom || !salaAtual || salaAtual.status !== 'waiting' || !mandaNaSala()) return;
    const tempos = Object.assign({}, ajuste || temposDaSala(salaAtual));
    const proximo = passo > 0 ? OPCOES_DE_TEMPO.find(s => s > tempos[qual])
        : OPCOES_DE_TEMPO.slice().reverse().find(s => s < tempos[qual]);
    if (proximo === undefined) return;
    tempos[qual] = proximo;
    ajuste = tempos;
    renderConfiguracoes(salaAtual);
    clearTimeout(_gravaAjuste);
    _gravaAjuste = setTimeout(gravaAjuste, 500);
}
function gravaAjuste() {
    clearTimeout(_gravaAjuste);
    const novos = ajuste;
    if (!novos || !currentRoom) return;
    avancaSala(currentRoom, null, sala => {
        if (sala.status !== 'waiting') return false;
        gravaTempos(sala, novos);
    }).then(() => {
        if (ajuste !== novos) return;   // já mudou de novo
        ajuste = null;
        if (salaAtual && salaAtual.status === 'waiting') renderConfiguracoes(salaAtual);
    });
}
function esqueceAjuste() {
    clearTimeout(_gravaAjuste);
    ajuste = null;
}

function abreConfiguracoes() {
    document.querySelector('#janela-config .cfg-rola').scrollTop = 0;
    abreJanela('janela-config', gravaAjuste);
}

// O que não deixa o outro ligar balança.
function treme(id) {
    const peca = document.getElementById(id);
    peca.classList.add('shake-req');
    setTimeout(() => peca.classList.remove('shake-req'), 500);
}

// "Sala aberta", na sala de espera. Na primeira vez neste aparelho, explica o que
// aparece na lista antes de abrir.
const SABE_DA_LISTA = 'saloon-sala-aberta';
async function mudaAberta() {
    if (!currentRoom || !salaAtual || salaAtual.status !== 'waiting' || !souAnfitriao()) return;
    const code = currentRoom, abre = !salaAtual.aberta;
    if (abre && !guarda.le(SABE_DA_LISTA)) {
        const sim = await perguntar({ titulo: t('open_room_title'), texto: t('open_room_text'), sim: t('open_room_yes'), nao: t('rejoin_no') });
        if (!sim || currentRoom !== code) return;
        guarda.grava(SABE_DA_LISTA, true);
    }
    avancaSala(code, null, sala => {
        if (sala.status !== 'waiting' || sala.screenMode || !!sala.aberta === abre) return false;
        sala.aberta = abre;
    });
}

function mudaConversa() {
    if (!currentRoom || !salaAtual || salaAtual.status !== 'waiting' || !mandaNaSala()) return;
    if (salaAtual.screenMode) return treme('online-card-party');
    const liga = !Conversa.ligada(salaAtual);
    avancaSala(currentRoom, null, sala => {
        if (sala.status !== 'waiting' || sala.screenMode || !!sala.conversa === liga) return false;
        sala.conversa = liga;
    });
}

// O telão desliga; o anfitrião liga, se não faltar nada (num celular, a tela).
function mudaParty() {
    if (!currentRoom || !salaAtual || salaAtual.status !== 'waiting' || !mandaNaSala()) return;
    if (isScreenDevice) return desligaModoParty();
    const falta = faltaParaOParty(salaAtual);
    if (falta) return treme('online-card-party');
    ligaModoParty();
}

function mudaExtras(muda) {
    if (!currentRoom || !salaAtual || salaAtual.status !== 'waiting' || !mandaNaSala()) return;
    avancaSala(currentRoom, null, sala => {
        if (sala.status !== 'waiting') return false;
        sala.extras = Object.assign({ roles: false, revolver: false, farsante: false }, sala.extras);
        return muda(sala.extras);
    });
}

// Convite: o código e o link do site, que abre direto na sala (quem não
// tem o app joga pelo navegador). Usa a folha de compartilhar do aparelho;
// sem ela, copia o texto.
const LINK_DO_SITE = 'https://saloongame.com.br/';
async function convidaAmigos() {
    if (!currentRoom) return;
    const link = LINK_DO_SITE + '#' + currentRoom;
    const texto = t('invite_text', { code: currentRoom, link });
    if (navigator.share) {
        try { await navigator.share({ text: texto }); return; }
        catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try {
        await navigator.clipboard.writeText(texto);
        avisar(t('invite_copied'));
    } catch (e) {
        perguntar({ titulo: t('invite_btn'), texto, sim: 'OK' });
    }
}

// Aviso de conexão: o Firebase guarda o que foi tocado e manda quando a
// rede volta, mas a mesa precisa saber por que nada anda. Só aparece se a
// queda durar mais que um instante.
let _conexaoRef = null, _conexaoCb = null, _conexaoTimer = null;
function vigiaConexao() {
    if (_conexaoRef) return;
    const aviso = document.getElementById('online-sem-conexao');
    try { _conexaoRef = banco().ref('.info/connected'); } catch (e) { return; }
    _conexaoCb = _conexaoRef.on('value', snap => {
        clearTimeout(_conexaoTimer);
        if (snap.val() === false) {
            _conexaoTimer = setTimeout(() => { if (currentRoom) aviso.classList.remove('hidden'); }, 2500);
        } else {
            aviso.classList.add('hidden');
        }
    });
}
function paraDeVigiarConexao() {
    if (_conexaoRef && _conexaoCb) _conexaoRef.off('value', _conexaoCb);
    _conexaoRef = _conexaoCb = null;
    clearTimeout(_conexaoTimer);
    const aviso = document.getElementById('online-sem-conexao');
    if (aviso) aviso.classList.add('hidden');
}

// MODO PARTY: este aparelho vira o telão e sai da lista de jogadores.
async function ligaModoParty() {
    if (!podeSerTelao() || !currentRoom || !souAnfitriao() || salaAtual.status !== 'waiting' || salaAtual.screenMode) return;
    const sim = await perguntar({
        titulo: t('party_confirm_title'), texto: t('party_confirm_text'),
        sim: t('party_confirm_yes'), nao: t('party_confirm_no')
    });
    if (!sim || !currentRoom) return;
    const code = currentRoom, eu = onlineProfile.name;
    fechaJanela('janela-config');   // e grava o tempo que ainda não foi
    paraDeEscutar();
    const r = await banco().ref('rooms/' + code).transaction(s => {
        if (!s) return s;
        if (s.status !== 'waiting' || !s.players || !s.players[eu] || !s.players[eu].isHost) return;
        delete s.players[eu];
        delete s.host;
        s.screenMode = true;
        s.aberta = false;
        // Quem não escolheu nenhum tempo joga com o do telão (temposDaSala).
        if (s.tempos && !s.tempos.xerife && !s.tempos.voto) delete s.tempos;
        return s;
    }, undefined, false).catch(() => null);
    if (r && r.committed && r.snapshot.val()) listenToRoomAsScreen(code);
    else entraNaSala(code);
}

// Party direto do "Pass and play": em vez de passar o aparelho de mão em mão,
// ele vira o telão. A sala já nasce no Modo Party, sem ninguém dentro, e
// quem for jogar entra pelo QR code.
async function criaSalaParty() {
    if (!podeSerTelao() || ocupado) return;
    const sim = await perguntar({
        titulo: t('party_confirm_title'), texto: t('party_confirm_text_local'),
        sim: t('party_confirm_yes'), nao: t('party_confirm_no')
    });
    if (!sim || ocupado) return;
    ocupado = true;
    try {
        await prontoParaOnline();
        for (let tentativa = 0; tentativa < 6; tentativa++) {
            const code = novoCodigo();
            const sala = {
                conversa: false,
                screenMode: true,
                status: 'waiting',
                criadaEm: Date.now(),
                extras: extrasEscolhidas()   // as que já estavam ligadas no "Um só celular"
            };
            const r = await comPrazo(banco().ref('rooms/' + code)
                .transaction(atual => atual === null ? sala : undefined, undefined, false));
            if (!r || !r.committed) continue;
            Conversa.apaga(code);
            return listenToRoomAsScreen(code);
        }
        avisar(t('no_connection'));
    } catch (e) {
        avisar(t('no_connection'));
    } finally {
        ocupado = false;
    }
}

// ============================================
// A CARTA
// ============================================

// Monta a carta deste jogador a partir da sala (mesmos dados do jogo local).
function montaMinhaCarta(sala) {
    const eu = onlineProfile.name;
    const p = sala.players[eu];
    let suitKey = p.role;
    if (p.isDelegado) suitKey = 'DELEGADO';
    else if (p.isBoss) suitKey = 'BOSS';
    else if (p.isEscrivao) suitKey = 'ESCRIVAO';
    else if (p.isFalsificador) suitKey = 'FALSIFICADOR';

    const carta = { team: p.role, suitKey, hasRevolver: sala.revolverOwnerName === eu, partida: sala.partida || 0 };
    if (p.role === 'LAW') {
        carta.desc1 = t('law_desc1');
        carta.desc2 = t('law_desc2');
        if (p.isDelegado) {
            carta.name = t('role_delegado');
            if (sala.delegadoTargetName) carta.delegateHtml = t('delegate_notice', { name: esc(sala.delegadoTargetName) });
        } else if (p.isEscrivao) {
            carta.name = t('role_escrivao');
            carta.desc1 = t('escrivao_desc1');
            carta.desc2 = '';
            const dois = lista(sala.escrivaoNames);
            if (dois.length === 2) carta.escrivaoNames = dois.map(esc);
        } else {
            carta.name = t('role_law');
        }
    } else {
        carta.desc1 = t('outlaw_desc1');
        if (p.isBoss) {
            carta.name = t('role_boss');
            carta.desc2 = t('boss_desc2');
        } else if (p.isFalsificador) {
            carta.name = t('role_falsificador');
            carta.desc2 = t('falsificador_desc2');
            carta.falsificadorNotice = true;
        } else {
            carta.name = t('role_outlaw');
            carta.desc2 = t('outlaw_desc2');
        }
        // Todo fora da lei vê os comparsas.
        carta.outlaws = jogadoresDe(sala).filter(op => op.role === 'OUTLAW' && op.name !== eu)
            .map(op => esc(op.name) + (op.isBoss ? ' ' + t('boss_tagged') : ''));
    }
    return carta;
}

function garanteMinhaCarta(sala) {
    const p = sala.players && sala.players[onlineProfile.name];
    if (!p || !p.role) return;
    if (!myRoleData || myRoleData.partida !== (sala.partida || 0)) myRoleData = montaMinhaCarta(sala);
}

function mostraRevelacao(code, sala, de) {
    if (sala.ready && sala.ready[onlineProfile.name]) return mostraEsperaDasCartas(code);
    const fase = faseAtual;
    const abre = () => { if (faseAtual === fase && currentRoom === code) mostrarMinhaCarta(code, true); };
    // Saindo da sala de espera, a lista se apaga e a carta é dada.
    if (de && de.split('|')[0] === 'waiting') Passagem.passa(abre);
    else abre();
}

function mostraEsperaDasCartas(code) {
    showScreen('screen-online-reveal-wait');
    document.getElementById('online-btn-review-card').onclick = () => mostrarMinhaCarta(code, false);
}

// A carta na mesa, direto: cada um está no próprio celular, então não há
// "passe o celular". Ao esconder pela primeira vez, marca o jogador como
// pronto. Se a fase mudou enquanto a carta estava aberta, segue para ela.
function mostrarMinhaCarta(code, marcarPronto) {
    if (!myRoleData) return voltaParaFase();
    const fase = faseAtual;
    showScreen('screen-mesa');
    runRevealScene(myRoleData, onlineProfile.name, () => {
        if (currentRoom !== code) return;
        if (marcarPronto) banco().ref('rooms/' + code + '/ready/' + onlineProfile.name).set(true);
        if (faseAtual === fase && salaAtual && salaAtual.status === 'revealing') mostraEsperaDasCartas(code);
        else voltaParaFase();
    }, { direto: true, rotuloFim: t('hide_card_only') });
}

// ============================================
// TABULEIRO
// ============================================

function mostraTabuleiro(code, sala, de) {
    const eu = onlineProfile.name, fase = faseAtual;
    const jogadores = jogadoresDe(sala);
    const cfg = GAME_CONFIG[jogadores.length];
    const idx = sala.currentMissionIndex || 0;
    const tamanho = cfg.missions[idx];
    const xerife = sala.currentSheriffName;
    const souXerife = xerife === eu;

    // MODO PARTY: fora da vez, o celular mostra o resumo (a mesa está no telão).
    if (sala.screenMode && !souXerife) return showPhoneSummary(code);

    showScreen('screen-online-board');
    buildMissionTrack(document.getElementById('online-mission-track-container'), cfg.missions,
        sala.missionResults || {}, idx, cfg.twoFailsRequired === undefined ? -1 : cfg.twoFailsRequired, -1);

    // Como no jogo local: o placar de rejeições só aparece depois da primeira.
    const rejeitadas = sala.rejectedTeams || 0;
    document.getElementById('online-reject-count').innerText = rejeitadas;
    document.getElementById('online-reject-dots-container').innerHTML =
        [0, 1, 2, 3, 4].map(i => `<div class="reject-dot">${rejectChipSVG(i < rejeitadas)}</div>`).join('');
    document.querySelector('#screen-online-board .reject-track').classList.toggle('hidden', !rejeitadas);
    document.getElementById('online-sheriff-name').innerText = xerife;
    document.getElementById('online-board-instruction').innerHTML = t('sheriff_must_n', { size: tamanho, num: idx + 1 });
    // Do tabuleiro para o tabuleiro: o tempo do xerife anterior acabou.
    const antes = (de || '').split('|');
    const passou = !sala.screenMode && antes[0] === 'board';
    const aviso = document.getElementById('online-board-aviso');
    aviso.innerText = passou ? t('timer_pick_over', { name: antes.slice(4).join('|') }) : '';
    aviso.classList.toggle('hidden', !passou);

    document.getElementById('online-sheriff-area').classList.toggle('hidden', !souXerife);
    document.getElementById('online-waiting-area').classList.toggle('hidden', souXerife);
    if (!souXerife) {
        document.getElementById('online-waiting-text').innerText = t('building_team', { name: xerife, num: idx + 1 });
        document.getElementById('online-waiting-cara').innerHTML = retratoDe(sala, xerife);
        return;
    }

    document.getElementById('online-sheriff-instruction').innerText = t('select_team');
    const escolhidos = [];
    const botao = document.getElementById('online-btn-propose');
    botao.disabled = true;
    const listaEl = document.getElementById('online-team-select-list');
    listaEl.innerHTML = '';
    jogadores.forEach(p => {
        const div = document.createElement('div');
        div.className = 'selectable-item has-avatar';
        div.setAttribute('role', 'checkbox');
        div.setAttribute('aria-checked', 'false');
        div.innerHTML = `<div class="avatar-wrap"><img ${Personagem.img(p)} alt=""></div><span class="player-name">${esc(p.name)}</span>`;
        div.onclick = () => {
            const pos = escolhidos.indexOf(p.name);
            if (pos >= 0) {
                escolhidos.splice(pos, 1);
                div.classList.remove('selected');
            } else if (escolhidos.length < tamanho) {
                escolhidos.push(p.name);
                div.classList.add('selected');
            }
            botao.disabled = escolhidos.length !== tamanho;
        };
        listaEl.appendChild(div);
    });
    botao.onclick = () => {
        if (escolhidos.length !== tamanho) return;
        botao.disabled = true;
        avancaSala(code, fase, s => {
            if (s.status !== 'board' || s.currentSheriffName !== eu) return false;
            s.proposedTeam = escolhidos.slice();
            ['votes', 'pickEndTime', 'voteEndTime'].forEach(c => { delete s[c]; });
            s.status = 'voting';
        });
    };
}

// ============================================
// VOTAÇÃO
// ============================================

function mostraVotacao(code, sala) {
    const eu = onlineProfile.name, fase = faseAtual;
    showScreen('screen-online-voting');
    document.getElementById('online-voting-team').innerHTML =
        lista(sala.proposedTeam).map(n => `<li><span class="retrato">${retratoDe(sala, n)}</span><span class="sheriff-plaque">${esc(n)}</span></li>`).join('');

    const votos = sala.votes || {};
    // O xerife aprova a própria equipe.
    if (sala.currentSheriffName === eu && !votos[eu]) banco().ref('rooms/' + code + '/votes/' + eu).set('yes');
    const jaVotou = !!votos[eu] || sala.currentSheriffName === eu;
    const area = document.getElementById('online-vote-area');
    const msg = document.getElementById('online-voted-msg');
    area.classList.toggle('hidden', jaVotou);
    msg.classList.toggle('hidden', !jaVotou);

    const vota = (voto) => {
        if (faseAtual !== fase || votacaoFechada(salaAtual)) return;
        banco().ref('rooms/' + code + '/votes/' + eu).set(voto);
        area.classList.add('hidden');
        msg.classList.remove('hidden');
    };
    document.getElementById('online-btn-vote-yes').onclick = () => vota('yes');
    document.getElementById('online-btn-vote-no').onclick = () => vota('no');

    // No Modo Party a contagem e o resultado aparecem no telão.
    document.getElementById('online-votes-count').style.display = sala.screenMode ? 'none' : '';
    document.getElementById('online-votes-mesa').style.display = sala.screenMode ? 'none' : '';
}

function mostraResultadoVotacao(code, sala, fase) {
    if (faseAtual !== fase || !sala) return;
    const eu = onlineProfile.name;
    Conversa.daLicenca();
    showScreen('screen-online-vote-result');
    const nomes = nomesDe(sala);
    const votos = sala.votes || {};
    const sim = nomes.filter(n => votos[n] === 'yes');
    const nao = nomes.filter(n => votos[n] === 'no');
    const fechou = votacaoFechada(sala);
    const aprovada = fechou || sim.length >= Math.floor(nomes.length / 2) + 1;

    const aviso = document.getElementById('online-vote-aviso');
    aviso.innerText = fechou ? t('timer_vote_over') + '\n'
        + t('timer_no_vote', { names: nomes.filter(n => !votos[n]).join(', ') }) : '';
    aviso.classList.toggle('hidden', !fechou);
    const titulo = document.getElementById('online-vote-outcome');
    titulo.innerText = aprovada ? t('approved_team') : t('rejected_team');
    titulo.className = 'display text-center neon-text ' + (aprovada ? 'blue' : 'red');
    // Os votos se abrem um a um, na ordem da mesa, e só então vem o carimbo.
    const passo = REDUCED_MOTION ? 0 : Math.min(0.2, 1.4 / nomes.length);
    const votaram = nomes.filter(n => votos[n]);
    const voto = (n) => `<li style="--quando:${(0.25 + votaram.indexOf(n) * passo).toFixed(2)}s"><span class="mr-cara">${retratoDe(sala, n)}</span><span>${esc(n)}</span></li>`;
    document.getElementById('online-yes-list').innerHTML = sim.map(voto).join('');
    document.getElementById('online-no-list').innerHTML = nao.map(voto).join('');
    const fimDosVotos = passo ? 0.25 + votaram.length * passo + 0.15 : 0;
    if (passo) votaram.forEach((n, i) => AudioManager.playSFX('chip', 0.25 + i * passo));
    carimba(titulo, fimDosVotos * 1000);
    if (passo) AudioManager.playSFX('thud', fimDosVotos + 0.12);
    document.getElementById('screen-online-vote-result').style.setProperty('--depois', (fimDosVotos + 0.45).toFixed(2) + 's');

    // Só o xerife avança. Se foi o tempo que fechou a votação, segue sozinho:
    // quem não votou pode ser o próprio xerife, que caiu.
    const souXerife = sala.currentSheriffName === eu;
    const btn = document.getElementById('online-btn-vote-next');
    const espera = document.getElementById('online-vote-waiting');
    btn.classList.toggle('hidden', !souXerife || fechou);
    btn.disabled = false;
    espera.classList.toggle('hidden', souXerife || fechou);
    if (fechou) agenda(() => avancaSala(code, fase, s => aplicaVotacao(s, false)), TEMPOS.votacaoFechada);
    espera.innerText = t('waiting_name_continue', { name: sala.currentSheriffName });
    btn.onclick = () => {
        btn.disabled = true;
        avancaSala(code, fase, s => aplicaVotacao(s, false));
    };
}

// ============================================
// MISSÃO
// ============================================

function esperaMissao(sala, texto) {
    showScreen('screen-online-mission');
    document.getElementById('online-mission-waiting-text').innerText = texto;
    const missao = document.getElementById('online-mission-wait-num');
    missao.innerText = numaLinha(t('mission_n', { n: (sala.currentMissionIndex || 0) + 1 }));
    marcaLetras(missao);
}

function mostraMissao(code, sala) {
    const eu = onlineProfile.name, fase = faseAtual;
    const equipe = lista(sala.proposedTeam);
    if (!equipe.includes(eu)) {
        // MODO PARTY: quem não foi para a missão acompanha pelo telão.
        return sala.screenMode ? showPhoneSummary(code) : esperaMissao(sala, t('waiting_mission_result'));
    }
    if (sala.missionChoices && sala.missionChoices[eu]) return esperaMissao(sala, t('choice_registered'));

    // Quem está na equipe escolhe a ficha na mesa, como no jogo local — sem
    // o "passe o celular", porque o celular já é dele.
    const ehLei = sala.players[eu].role === 'LAW';
    showScreen('screen-mesa');
    mesaDireto('mesa-fichas', () => renderChipTable({
        rowId: 'mission-chip-row',
        warnId: 'mission-law-warning',
        confirmId: 'mission-confirm',
        nextBtnId: null,
        isLaw: ehLei,
        onChoice: (cumprir) => {
            if (faseAtual !== fase) return;
            banco().ref('rooms/' + code + '/missionChoices/' + eu).set(cumprir ? 'success' : 'sabotage');
            // Depois das fichas recolherem, vai para a espera — a não ser
            // que o resultado já tenha chegado.
            agenda(() => {
                if (faseAtual === fase && document.getElementById('screen-mesa').classList.contains('active')) {
                    esperaMissao(salaAtual, t('choice_registered'));
                }
            }, REDUCED_MOTION ? 0 : 1900);
        },
        onNext: () => {}
    }));
}

// Um número de 0 a 1 que sai igual em todos os celulares da sala.
function sorteDaSala(code, sala, n) {
    let h = 2166136261;
    for (const c of `${code}|${sala.partida || 0}|${n}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return ((h >>> 0) % 1000) / 1000;
}

function mostraResultadoMissao(code, sala) {
    const eu = onlineProfile.name, fase = faseAtual;
    showScreen('screen-online-mission-result');
    const res = sala.missionResult || { sabotages: 0, missionIndex: sala.currentMissionIndex || 0 };
    const cfg = GAME_CONFIG[nomesDe(sala).length];
    const sabotagens = res.sabotages || 0;
    const espera = document.getElementById('online-mission-result-waiting');
    espera.classList.add('hidden');

    playMissionResult({
        rowId: 'online-result-chip-row',
        boardId: 'online-sabotage-board',
        numId: 'online-mission-sabotage-count',
        outcomeId: 'online-mission-outcome',
        loreId: 'online-mission-outcome-lore',
        nextBtnId: 'online-btn-mission-next',
        sabotages: sabotagens,
        total: res.total || cfg.missions[res.missionIndex || 0],
        missionSuccess: missaoCumprida(sala, res),
        sorte: sorteDaSala(code, sala, res.missionIndex || 0),
        aoVeredito: Conversa.revelou,
        onNext: () => avancaSala(code, fase, aplicaResultadoMissao)
    });

    // O botão só existe para o xerife; os outros esperam por ele.
    const souXerife = sala.currentSheriffName === eu;
    document.getElementById('online-btn-mission-next').classList.toggle('hidden', !souXerife);
    if (!souXerife) {
        espera.innerText = t('waiting_name_continue', { name: sala.currentSheriffName });
        agenda(() => espera.classList.remove('hidden'), REDUCED_MOTION ? 0 : 2500 + (sabotagens > 0 ? 1800 : 0));
    }
}

// ============================================
// DUELO (REVÓLVER)
// ============================================

function mostraOlheOTelao(titulo, sub, cor) {
    showScreen('screen-phone-watch');
    const wt = document.getElementById('phone-watch-title');
    wt.innerText = titulo;
    // A letra é sempre creme; a cor do time vai no contorno.
    wt.style.webkitTextStrokeColor = cor || '';
    document.getElementById('phone-watch-sub').innerText = sub;
}

// Lista de escolha única (alvo do duelo, alvo do Chefe).
function listaDeAlvos(elId, sala, nomes, aoEscolher) {
    const el = document.getElementById(elId);
    el.innerHTML = '';
    nomes.forEach(nome => {
        const div = document.createElement('div');
        div.className = 'selectable-item has-avatar';
        div.setAttribute('role', 'radio');
        div.setAttribute('aria-checked', 'false');
        div.innerHTML = `<div class="avatar-wrap">${retratoDe(sala, nome)}</div><span class="player-name">${esc(nome)}</span>`;
        div.onclick = () => {
            el.querySelectorAll('.selected').forEach(x => x.classList.remove('selected'));
            div.classList.add('selected');
            aoEscolher(nome);
        };
        el.appendChild(div);
    });
}

function mostraDueloEscolha(code, sala) {
    const eu = onlineProfile.name, fase = faseAtual;
    const dono = sala.revolverOwnerName;
    if (dono !== eu && sala.screenMode) return mostraOlheOTelao(t('phone_duel_title'), t('phone_duel_sub'));

    showScreen('screen-online-duel-choose');
    document.getElementById('online-duel-owner-name').innerHTML = t('duel_owner_has_online', { name: `<span class="sheriff-plaque">${esc(dono)}</span>` });
    document.getElementById('online-duel-owner-area').classList.toggle('hidden', dono !== eu);
    document.getElementById('online-duel-waiting-area').classList.toggle('hidden', dono === eu);
    document.getElementById('online-duel-dono-cara').innerHTML = donoDoRevolver(dono, n => retratoDe(sala, n), false);
    if (dono !== eu) return;

    let alvo = null;
    const desafiar = document.getElementById('online-btn-challenge');
    desafiar.disabled = true;
    listaDeAlvos('online-duel-targets-list', sala,
        nomesDe(sala).filter(n => n !== dono && n !== sala.revolverPreviousOwnerName),
        (nome) => { alvo = nome; desafiar.disabled = false; });
    desafiar.onclick = () => {
        if (!alvo) return;
        desafiar.disabled = true;
        avancaSala(code, fase, s => {
            if (s.status !== 'duel_choose' || s.revolverOwnerName !== eu) return false;
            s.duel = { shooterName: eu, targetName: alvo };
            s.status = 'duel_action';
        });
    };
    document.getElementById('online-btn-skip-duel').onclick = () => avancaSala(code, fase, fimDoDuelo);
}

// O personagem de alguém da sala, para as telas em que ele aparece grande.
const retratoDe = (sala, nome) => `<img ${Personagem.img((sala.players || {})[nome] || {})} alt="">`;

function mostraDueloAcao(code, sala) {
    const eu = onlineProfile.name, fase = faseAtual;
    const d = sala.duel || {};
    const souAtirador = d.shooterName === eu, souAlvo = d.targetName === eu;
    if (!souAtirador && !souAlvo && sala.screenMode) {
        return mostraOlheOTelao(t('phone_duel_title'), t('phone_duel_sub'));
    }
    showScreen('screen-online-duel-action');
    const jaEscolheu = (souAtirador && d.shooterAction) || (souAlvo && d.targetAction);
    const podeEscolher = (souAtirador || souAlvo) && !jaEscolheu;
    document.getElementById('online-duel-action-title').innerText = souAtirador ? t('duel_started_you')
        : souAlvo ? t('duel_challenged') : '';
    document.getElementById('online-duel-cara').innerHTML = frenteAFrente(d.shooterName, d.targetName, n => retratoDe(sala, n));
    if (!jaEscolheu) AudioManager.playSFX('click', 1.3);   // os dois sacam
    const area = document.getElementById('online-duel-action-area');
    const espera = document.getElementById('online-duel-action-waiting');
    area.classList.toggle('hidden', !podeEscolher);
    espera.classList.toggle('hidden', podeEscolher);
    // Sem som: a escolha é secreta — o tiro só toca na revelação pública.
    const escolhe = (acao) => {
        if (faseAtual !== fase) return;
        banco().ref('rooms/' + code + '/duel/' + (souAtirador ? 'shooterAction' : 'targetAction')).set(acao);
        area.classList.add('hidden');
        espera.classList.remove('hidden');
    };
    document.getElementById('online-btn-duel-shoot').onclick = () => escolhe('shoot');
    document.getElementById('online-btn-duel-down').onclick = () => escolhe('down');
}

function mostraDueloResultado(code, sala) {
    const eu = onlineProfile.name, fase = faseAtual;
    const r = sala.duelResult || {};
    showScreen('screen-online-duel-result');
    const fim = FIM_DO_DUELO[r.tipo] || 'baixaram';
    document.getElementById('online-duel-result-cara').innerHTML = frenteAFrente(r.shooterName, r.targetName, n => retratoDe(sala, n), fim);
    somDoDuelo(fim);
    mostraDesfecho(DUELO_TEXTO[r.tipo] || 'duel_both_down', 'online-duel-result-head', 'online-duel-result-text');

    // Se os dois fizeram o mesmo, quem desafiou vê o time do alvo. O
    // Falsificador parece da Lei no duelo.
    const intimida = document.getElementById('online-duel-intimidation-area');
    const alvo = sala.players[r.targetName];
    const vejo = r.hasIntimidation && r.shooterName === eu && alvo;
    intimida.classList.toggle('hidden', !vejo);
    if (vejo) {
        const pareceLei = alvo.role === 'LAW' || alvo.isFalsificador;
        document.getElementById('online-intimidated-name').innerText = r.targetName;
        const rotulo = document.getElementById('online-intimidated-role');
        rotulo.innerText = pareceLei ? t('law_resistance') : t('outlaw_team');
        rotulo.className = 'neon-text display ' + (pareceLei ? 'blue' : 'red');
    }

    // Só quem desafiou continua o jogo.
    const btn = document.getElementById('online-btn-duel-result-next');
    const espera = document.getElementById('online-duel-result-waiting');
    const souAtirador = r.shooterName === eu;
    btn.classList.toggle('hidden', !souAtirador);
    btn.disabled = false;
    espera.classList.toggle('hidden', souAtirador);
    espera.innerText = t('waiting_name_continue', { name: r.shooterName || '' });
    btn.onclick = () => {
        btn.disabled = true;
        avancaSala(code, fase, fimDoDuelo);
    };
}

// ============================================
// ÚLTIMA CHANCE DO CHEFE
// ============================================

function mostraChefe(code, sala) {
    const eu = onlineProfile.name, fase = faseAtual;
    const souChefe = !!sala.players[eu].isBoss;
    if (!souChefe && sala.screenMode) {
        return mostraOlheOTelao(t('phone_boss_aiming_title'), t('phone_boss_aiming_sub'), 'var(--fora-tinta)');
    }
    showScreen('screen-online-boss-assassination');
    document.getElementById('online-boss-action-area').classList.toggle('hidden', !souChefe);
    document.getElementById('online-boss-waiting-area').classList.toggle('hidden', souChefe);
    if (!souChefe) return;

    let alvo = null;
    const atirar = document.getElementById('online-btn-boss-shoot');
    atirar.disabled = true;
    listaDeAlvos('online-assassination-list', sala, jogadoresDe(sala).filter(p => !p.isBoss).map(p => p.name),
        (nome) => { alvo = nome; atirar.disabled = false; });
    atirar.onclick = () => {
        if (!alvo) return;
        atirar.disabled = true;
        AudioManager.playSFX('shot');
        Haptics.thud();
        avancaSala(code, fase, s => {
            if (s.status !== 'boss_assassination') return false;
            s.bossTarget = alvo;
            s.status = alvo === s.delegadoName ? 'gameover_boss_win' : 'gameover_boss_fail';
        });
    };
}

// ============================================
// FIM DE JOGO
// ============================================

function avisaFimDaSala(code, sala) {
    const final = DESFECHOS[sala.status];
    avisaPartida('terminou', { modo: 'online', chave: chaveDaPartida(code, sala), fim: final && FINAIS[final[1]][1], placar: placarDe(sala.missionResults) });
}

function mostraFimDeJogo(code, sala) {
    const [vencedor, motivo] = DESFECHOS[sala.status] || ['LAW', ''];
    const lei = vencedor === 'LAW';

    contaPartidaEPedeAvaliacao(chaveDaPartida(code, sala));

    // MODO PARTY: os papéis aparecem no telão; o celular aponta para ele.
    if (sala.screenMode) {
        return mostraOlheOTelao(lei ? t('law_wins') : t('outlaw_wins'), t('phone_watch_screen_result'),
            lei ? 'var(--lei-tinta)' : 'var(--fora-tinta)');
    }

    showScreen('screen-online-game-over');
    document.getElementById('online-game-over-reason').innerText = t(motivo);
    document.body.classList.remove('bg-winner-law', 'bg-winner-outlaw');
    document.body.classList.add(lei ? 'bg-winner-law' : 'bg-winner-outlaw');
    AudioManager.playSFX(lei ? 'success' : 'fail');
    avisaFimDaSala(code, sala);

    const linha = (p) => {
        let suitKey = p.role, tag = '';
        if (p.isBoss)              { suitKey = 'BOSS';         tag = t('tag_boss'); }
        else if (p.isDelegado)     { suitKey = 'DELEGADO';     tag = t('tag_delegado'); }
        else if (p.isEscrivao)     { suitKey = 'ESCRIVAO';     tag = t('tag_escrivao'); }
        else if (p.isFalsificador) { suitKey = 'FALSIFICADOR'; tag = t('tag_falsificador'); }
        const tagHtml = tag ? `<span class="reveal-tag">${esc(tag.replace(/[()]/g, '').trim())}</span>` : '';
        return `<li class="reveal-li ${p.role === 'LAW' ? 'law' : 'outlaw'}"><div class="avatar-wrap"><img ${Personagem.img(p)} alt=""></div>`
            + `<span class="reveal-name">${esc(p.name)}</span>${tagHtml}<span class="reveal-suit">${suitSVG(suitKey)}</span></li>`;
    };
    const jogadores = jogadoresDe(sala);
    document.getElementById('online-final-law-list').innerHTML = jogadores.filter(p => p.role === 'LAW').map(linha).join('');
    document.getElementById('online-final-outlaw-list').innerHTML = jogadores.filter(p => p.role !== 'LAW').map(linha).join('');

    // "Jogar novamente": a mesma sala volta para a espera, com todo mundo.
    const denovo = document.getElementById('online-btn-play-again');
    denovo.disabled = false;
    denovo.onclick = () => {
        denovo.disabled = true;
        avancaSala(code, faseAtual, novaPartida);
    };
    document.getElementById('online-btn-back-menu').onclick = () => {
        saiDaSala();
        irParaInicio();
    };
}

// ============================================
// INÍCIO: LIGA AS TELAS DO MODO ONLINE
// ============================================

// Registrado depois do app.js: roda depois da inicialização do jogo. A
// escolha de modo e o "Um celular para todos" são do app.js; daqui sai o
// caminho do online e o "Tela inicial" que sabe sair de uma sala.
document.addEventListener('DOMContentLoaded', () => {
    const $ = (id) => document.getElementById(id);

    // Sai da sala ou da partida em andamento, perguntando antes. Diz se saiu.
    const saiDeOndeEstou = async () => {
        if (currentRoom && isScreenDevice) {
            if (!(await perguntar({ titulo: t('screen_leave_title'), texto: t('screen_leave_text'),
                                    sim: t('screen_leave_yes'), nao: t('leave_game_no') }))) return false;
            encerraTelao();
        } else if (currentRoom) {
            const emJogo = salaAtual && salaAtual.status !== 'waiting' && !fimDeJogo(salaAtual.status);
            if (!(await perguntar({ titulo: t('leave_room_title'),
                                    texto: t(emJogo ? 'leave_room_text_game' : 'leave_room_text'),
                                    sim: t('leave_game_yes'), nao: t('leave_game_no') }))) return false;
            saiDaSala();
        } else if (state.emAndamento && !(await perguntar({ titulo: t('leave_game_title'), texto: t('leave_game_text'),
                                                            sim: t('leave_game_yes'), nao: t('leave_game_no') }))) {
            return false;
        }
        resetGameState();
        return true;
    };
    $('menu-home-btn').onclick = async () => {
        SideMenu.close();
        if (await saiDeOndeEstou()) irParaInicio();
    };

    // Escolha de modo: o online abre sempre no perfil, mesmo para quem já tem nome, e
    // segue para a lista de salas (salas.js) ou para a sala de um convite que ainda
    // não foi usado. O SDK vai carregando enquanto a pessoa se arruma, mas só depois
    // de ela passar pela porta: antes, travaria a animação.
    $('btn-mode-online').onclick = () => Inicio.sai($('btn-mode-online'), () => {
        if (pendingRoomCode) vaiParaASala(pendingRoomCode);
        else abrePerfil('continue_btn', salasPeloRosto);
        setTimeout(() => prontoParaOnline().catch(() => {}), REDUCED_MOTION ? 0 : 700);
    });
    $('btn-back-from-profile').onclick = () => (voltaDoPerfil || irParaInicio)();
    $('btn-back-to-mode').onclick = irParaInicio;

    // Link direto de sala: saloongame.com.br/#CODIGO (é o que o QR code abre).
    // Pula a tela inicial e vai direto ao perfil; entra na sala ao confirmar.
    let pendingRoomCode = null;
    const hashCode = limpaCodigo((location.hash || '').replace('#', ''));
    if (hashCode.length >= 4) pendingRoomCode = hashCode;
    const vaiParaASala = (codigo) => {
        pendingRoomCode = codigo;
        // O link pode chegar com uma janela aberta: ela ficava por cima do perfil.
        ['janela-idioma', 'janela-config', 'janela-config-local', 'janela-feedback'].forEach(fechaJanela);
        showHamburger();
        abrePerfil('enter_room', () => {
            pendingRoomCode = null;
            tentaEntrar(codigo);
        });
    };
    if (pendingRoomCode) vaiParaASala(pendingRoomCode);

    // No app, quem abre esse mesmo link (o QR code do telão, o convite de um
    // amigo) cai direto no jogo instalado, e o iOS entrega o link aqui: com o app
    // fechado, assim que a página nasce e pergunta; aberto, na hora.
    window.saloonLink = async (link) => {
        const codigo = limpaCodigo(String(link || '').split('#').pop());
        if (codigo.length < 4 || codigo === currentRoom) return;
        prontoParaOnline().catch(() => {});
        if (Inicio.abrindo()) {
            // O app acabou de abrir: pula a abertura e segue para a sala.
            vaiParaASala(codigo);
        } else if (await saiDeOndeEstou()) {
            vaiParaASala(codigo);
        }
    };
    const pergunta = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.link;
    if (pergunta) pergunta.postMessage('');

    // Perfil: nome e personagem do último jogo já vêm preenchidos.
    const perfil = guarda.le('saloon-perfil') || {};
    if (perfil.name) $('online-name-input').value = onlineProfile.name = limpaNome(perfil.name);
    editorDoPerfil = Personagem.editor(perfil.look, usaPersonagem);

    // O Enter do teclado só fecha o teclado: a pessoa pode pôr o nome primeiro
    // e arrumar o personagem depois. Quem segue é o botão.
    $('online-profile-form').onsubmit = (e) => {
        e.preventDefault();
        $('online-name-input').blur();
    };
    $('btn-perfil-pronto').onclick = () => {
        const campo = $('online-name-input');
        const nome = limpaNome(campo.value);
        campo.value = nome;
        if (!nome) return avisar(t('fill_name'));
        if (currentRoom && !isScreenDevice) return mudaNaSala(nome);
        onlineProfile.name = nome;
        guardaPerfil();
        // Quem veio pelo QR não passou pela tela inicial: a música começa aqui.
        AudioManager.startBGM();
        (depoisDoPerfil || mostraSalas)();
    };

    // As salas
    $('btn-meu-rosto').onclick = perfilPeloRosto;
    $('btn-create-room').onclick = criaSala;

    // Sala de espera
    $('waiting-players-list').addEventListener('click', (e) => {
        const b = e.target.closest('.tira-jogador');
        if (b) tiraJogador(b.dataset.nome);
        else if (e.target.closest('.meu-rosto')) perfilNaSala();
    });

    // Configurações da partida
    $('btn-config').onclick = abreConfiguracoes;
    $('config-fechar').onclick = () => fechaJanela('janela-config');
    $('online-card-conversa').onclick = mudaConversa;
    $('online-card-party').onclick = mudaParty;
    document.querySelectorAll('#janela-config .cfg-passo button').forEach(b => {
        b.onclick = () => mudaTempo(b.closest('.cfg-tempo').dataset.tempo, b.classList.contains('cfg-mais') ? 1 : -1);
    });
    $('online-card-roles').onclick = () => mudaExtras(ex => {
        ex.roles = !ex.roles;
        if (!ex.roles) ex.farsante = false;   // a Farsante exige o Distintivo
    });
    $('online-card-revolver').onclick = () => mudaExtras(ex => { ex.revolver = !ex.revolver; });
    $('online-card-farsante').onclick = () => {
        if (!mandaNaSala()) return;
        if (!(salaAtual.extras && salaAtual.extras.roles)) {
            // Sem Distintivo, não liga: pisca o cartão do Distintivo.
            treme('online-card-roles');
            return;
        }
        mudaExtras(ex => {
            if (!ex.roles) return false;
            ex.farsante = !ex.farsante;
        });
    };
    // Modo Party: também tem um botão na sala e outro no "Pass and play" (celular
    // não tem). Com a sala aberta, balança o botão que fecha.
    $('btn-party-sala').onclick = () => (salaAtual && salaAtual.aberta ? treme('btn-aberta') : mudaParty());
    $('party-local').classList.toggle('hidden', !podeSerTelao());
    $('btn-party-local').onclick = () => {
        largaTeclado();
        prontoParaOnline().catch(() => {});   // já vai carregando enquanto a pessoa lê
        criaSalaParty();
    };
    $('btn-start-online-game').onclick = () => {
        if (currentRoom && souAnfitriao()) comecaPartida(currentRoom);
    };
    $('btn-leave-room').onclick = () => {
        fechaJanela('janela-config');
        saiDaSala();
        showScreen('screen-online-lobby', 'volta');
    };
    $('btn-invite').onclick = convidaAmigos;
    $('btn-aberta').onclick = mudaAberta;
    // Troca de idioma na sala de espera: refaz os textos montados aqui.
    document.addEventListener('idioma', () => {
        if (currentRoom && salaAtual && salaAtual.status === 'waiting') renderSalaDeEspera(salaAtual);
    });

    // Se o app fechou ou a página recarregou no meio de uma sala, oferece
    // voltar para ela, assim que a abertura termina.
    const oferece = () => ofereceVoltar(pendingRoomCode).then(voltou => { if (voltou) pendingRoomCode = null; });
    if (!pendingRoomCode) document.addEventListener('saloon:inicio', oferece, { once: true });
    else oferece();
});
