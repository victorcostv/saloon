// ════════════════════════════════════════════
// SALOON — o chat da sala online (app e site)
// ════════════════════════════════════════════
// Só frases prontas: um toque, ou dois quando a frase pede um nome. Vai só o código
// da frase, e cada aparelho escreve no próprio idioma. Ninguém digita nada.
//
// Na sala (rooms/<CÓDIGO>) ficam só:
//   conversa                  ligada ou não (o anfitrião muda nas configurações)
//   players/<nome>/fala       este jogador tem o chat (a versão 1.4 do app não tem)
// As frases ficam ao lado dela, em rooms/<CÓDIGO>-chat/<id>, e somem junto com a sala:
//   { de, q: hora, p: partida, m: missão, f: frase, a: de quem ela fala }
// Separadas porque cada jogada grava a sala inteira: com o chat dentro, uma frase
// no meio do caminho faria a jogada esperar e tentar de novo, e cada jogada
// mandaria a conversa toda outra vez para todos os aparelhos.
//
// No Modo Party não tem chat: a mesa está toda no mesmo lugar. Quem ainda usa uma
// versão sem isto continua jogando na mesma sala: só não vê o chat.

const Conversa = (() => {
    const $ = (id) => document.getElementById(id);

    const MAX_GUARDADAS = 100;   // as mais antigas saem da sala
    const FIM = 99;              // no lugar do número da missão, depois do fim

    // ── As frases ──
    // Seis por momento da partida e quatro que servem sempre. As de COM_ALVO
    // pedem o nome de alguém. Os textos estão no fim do arquivo (f_<código>).
    const COM_ALVO = ['leva', 'nao_leva', 'confio', 'desconfio', 'explica', 'foi', 'nao_confia', 'delegado', 'jogou'];
    const DA_VEZ = {
        waiting:            ['cheguei', 'bora', 'falta', 'ja_volto', 'primeira_vez', 'boa_sorte'],
        revealing:          ['ja_vi', 'que_carta', 'sou_lei', 'boa_sorte'],
        board:              ['leva', 'nao_leva', 'confio', 'desconfio', 'me_leva', 'sou_lei'],
        xerife:             ['quem_vai', 'sou_lei', 'confio', 'desconfio', 'explica', 'vai_dar'],
        voting:             ['aprovo', 'rejeito', 'gostei', 'equipe_nao', 'desconfio', 'explica'],
        mission:            ['confio', 'desconfio', 'vai_dar', 'tensao', 'sou_lei', 'explica'],
        cumprida:           ['nao_fui', 'foi', 'avisei', 'boa_equipe', 'desconfio', 'explica'],
        sabotada:           ['palavrao', 'nao_fui', 'foi', 'avisei', 'desconfio', 'explica'],
        duelo:              ['abaixa', 'revide', 'nao_confia', 'confio', 'sou_lei', 'tensao'],
        boss_assassination: ['sou_delegado', 'delegado', 'confio', 'desconfio', 'sou_lei', 'tensao'],
        fim:                ['boa_partida', 'mais_uma', 'eu_sabia', 'me_enganou', 'jogou', 'revanche']
    };
    const SEMPRE = ['sim', 'nao', 'sera', 'ri'];
    const TODAS = new Set(Object.values(DA_VEZ).flat().concat(SEMPRE));

    let revelado = null;         // a fase cujo resultado já apareceu na tela
    function frasesDaVez(sala) {
        const st = sala.status;
        if (fimDeJogo(st)) return DA_VEZ.fim;
        if (st.startsWith('duel')) return DA_VEZ.duelo;
        if (st === 'board' && sala.currentSheriffName === onlineProfile.name) return DA_VEZ.xerife;
        // Enquanto as fichas caem, as frases ainda são as da missão: senão elas
        // entregavam o resultado antes da hora.
        if (st === 'missionResult' && revelado === chaveDaFase(sala)) {
            return missaoCumprida(sala, sala.missionResult || {}) ? DA_VEZ.cumprida : DA_VEZ.sabotada;
        }
        return DA_VEZ[st] || DA_VEZ.mission;
    }

    const ligada = (sala) => !!sala && !!sala.conversa && !sala.screenMode;

    // Silenciar vale só neste aparelho e fica guardado pelo id do outro: quem
    // foi silenciado continua assim na próxima sala, mesmo com outro apelido.
    const MUDOS = 'saloon-silenciados';
    let mudos = guarda.le(MUDOS) || [];
    const idDe = (sala, nome) => { const p = (sala.players || {})[nome]; return (p && p.id) || 'nome:' + nome; };
    const estaMudo = (sala, nome) => nome !== onlineProfile.name && mudos.includes(idDe(sala, nome));
    function silencia(sala, nome, sim) {
        const id = idDe(sala, nome);
        mudos = mudos.filter(x => x !== id).concat(sim ? id : []).slice(-200);
        guarda.grava(MUDOS, mudos);
    }

    // ── As mensagens ──
    const noDoChat = (code) => banco().ref('rooms/' + code + '-chat');
    let ouvindo = null;          // { code, ref, cb }
    let papo = null;             // as frases, por id (null: ainda não chegou)
    let vistas = null;           // ids já mostrados (null: acabou de entrar)

    function ouve(code) {
        if (ouvindo && ouvindo.code === code) return;
        paraDeOuvir();
        const esta = ouvindo = { code, ref: noDoChat(code) };
        esta.cb = esta.ref.on('value', s => {
            if (ouvindo !== esta) return;
            papo = s.val() || {};
            chegou();
        }, () => {});
    }
    function paraDeOuvir() {
        if (ouvindo) ouvindo.ref.off('value', ouvindo.cb);
        ouvindo = papo = vistas = null;
    }
    // A sala acabou, ou uma nova nasceu com o código de uma que ficou para trás.
    const apaga = (code) => noDoChat(code).remove().catch(() => {});

    // O banco é aberto: o que não for uma frase daqui não aparece.
    const some = (m, sala) => !m || !m.de || m.de !== limpaNome(m.de) || !TODAS.has(m.f) || estaMudo(sala, m.de);
    const mensagens = (sala) => Object.entries(papo || {})
        .map(([id, m]) => Object.assign({}, m, { id }))
        .filter(m => !some(m, sala))
        .sort((a, b) => a.q - b.q || (a.id < b.id ? -1 : 1));

    // Sem o nome, a frase vira o botão: "Confio em…".
    const frase = (cod, nome) => {
        const texto = esc(t('f_' + cod));
        if (cod === 'palavrao') return `<span class="palavrao">${texto}</span>`;
        return nome === undefined ? texto.replace(/(\p{L}) \{name\}/u, '$1…').replace('{name}', '…') : texto.replace('{name}', `<b>${esc(nome)}</b>`);
    };
    const textoDe = (m) => frase(m.f, limpaNome(m.a));
    const emTexto = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };

    // O rosto de quem falou, mesmo que já tenha saído da sala.
    const rostos = {};
    const rosto = (nome) => `<span class="mr-cara"><img ${Personagem.img(rostos[nome] || {})} alt=""></span>`;

    let envios = [];
    function manda(corpo) {
        const sala = salaAtual;
        if (!currentRoom || !ligada(sala)) return false;
        const ja = Date.now();
        envios = envios.filter(x => ja - x < 15000);
        if (envios.length >= 6 || ja - (envios[envios.length - 1] || 0) < 600) { avisa(t('chat_slow')); return false; }
        envios.push(ja);
        avisa('');
        const chat = noDoChat(currentRoom);
        chat.push(Object.assign({
            de: onlineProfile.name, q: agora(), p: sala.partida || 0,
            m: sala.status === 'waiting' ? -1 : fimDeJogo(sala.status) ? FIM : sala.currentMissionIndex || 0
        }, corpo));
        const velhas = Object.keys(papo || {}).sort();
        velhas.slice(0, Math.max(0, velhas.length + 1 - MAX_GUARDADAS)).forEach(id => chat.child(id).remove());
        return true;
    }

    // ── A janela ──
    let aberta = false;
    let fechouNaMao = false;     // no computador ela abre sozinha, até alguém fechar
    let novas = 0;
    let alvoDe = null;           // a frase à espera de um nome
    let mexendo = null;          // a fala com "Silenciar" aberto
    let faseVista = null;
    let desenhado = '';          // o que já está na tela, para não refazer à toa
    let balaoTimer = null;

    // Numa janela larga ela fica ao lado do jogo, que se ajeita no espaço que
    // sobra; no celular (e no tablet) sobe por cima, do pé da tela.
    const letra = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const doLado = () => document.documentElement.classList.contains('larga') && innerWidth / letra() >= 73;

    function abre() {
        if (aberta || !ligada(salaAtual)) return;
        aberta = true;
        novas = 0;
        someBalao();
        SideMenu.close();
        document.body.classList.add('conversa-aberta');
        desenha(true);
        noFim();
    }
    function fecha(naMao) {
        if (naMao) fechouNaMao = true;
        aberta = false;
        alvoDe = mexendo = null;
        document.body.classList.remove('conversa-aberta');
        if ($('conversa').contains(document.activeElement)) document.activeElement.blur();
        avisa('');
    }
    // A lista fica presa na última fala, também quando a altura dela muda, a não
    // ser que a pessoa role para cima.
    let noPe = true;
    function noFim() { const l = $('conversa-log'); noPe = true; l.scrollTop = l.scrollHeight; }

    // Na hora de jogar, a conversa sai da frente: no celular ela cobre os botões e
    // o resultado.
    function precisaDeMim(sala) {
        const eu = onlineProfile.name, d = sala.duel || {}, xerife = sala.currentSheriffName === eu;
        switch (sala.status) {
            case 'waiting': return false;
            case 'board': return xerife;
            case 'voting': return !xerife;   // o xerife já aprova a própria equipe
            case 'mission': return lista(sala.proposedTeam).includes(eu);
            case 'duel_choose': return sala.revolverOwnerName === eu;
            case 'duel_action': return d.shooterName === eu || d.targetName === eu;
            case 'boss_assassination': return !!(sala.players[eu] || {}).isBoss;
            default: return true;   // a carta e os resultados são de todos
        }
    }

    // ── A sala mudou (chamado pelo online.js a cada atualização) ──
    function atualiza(code, sala) {
        Object.assign(rostos, sala.players);
        const eu = sala.players[onlineProfile.name];
        if (eu && !eu.fala) banco().ref('rooms/' + code + '/players/' + onlineProfile.name + '/fala').set(true);

        const vale = ligada(sala);
        $('btn-conversa').classList.toggle('hidden', !vale);
        if (!vale) { if (aberta) fecha(); someBalao(); paraDeOuvir(); faseVista = null; return; }
        ouve(code);

        const fase = chaveDaFase(sala);
        const mudouDeFase = faseVista !== null && fase !== faseVista;
        const entrou = faseVista === null;
        faseVista = fase;
        document.body.classList.toggle('conversa-lado', doLado());
        if (entrou && !fechouNaMao && doLado()) abre();
        if (mudouDeFase) {
            alvoDe = null;
            if (aberta && !doLado() && precisaDeMim(sala)) fecha();
        }
        desenha();
    }

    // Chegou alguma coisa no chat.
    function chegou() {
        const sala = salaAtual;
        if (!sala || !ligada(sala)) return;
        const chegaram = vistas ? mensagens(sala).filter(m => !vistas.has(m.id) && m.de !== onlineProfile.name) : [];
        vistas = new Set(Object.keys(papo));
        if (chegaram.length && !aberta) {
            novas += chegaram.length;
            balao(chegaram[chegaram.length - 1]);
        }
        desenha();
    }

    // Resultado na tela: no celular, a conversa dá licença.
    function daLicenca() { if (aberta && !doLado()) fecha(); }
    // As fichas da missão caíram e o veredito está na tela.
    function revelou() {
        if (!salaAtual) return;
        revelado = chaveDaFase(salaAtual);
        desenha();
    }

    function sai() {
        fecha();
        someBalao();
        $('btn-conversa').classList.add('hidden');
        paraDeOuvir();
        faseVista = revelado = null;
        novas = 0;
        envios = [];
        fechouNaMao = false;
        desenhado = '';
    }

    // ── O balão: o que acabaram de falar, ao lado do botão ──
    function balao(m) {
        const b = $('conversa-balao'), html = textoDe(m);
        b.innerHTML = `${rosto(m.de)}<span class="balao-fala"><strong>${esc(m.de)}</strong> ${html}</span>`;
        b.classList.remove('hidden', 'chega');
        void b.offsetWidth;
        b.classList.add('chega');
        document.body.classList.add('com-balao');
        AudioManager.playSFX('card');
        clearTimeout(balaoTimer);
        balaoTimer = setTimeout(someBalao, 3200 + emTexto(html).length * 45);
    }
    function someBalao() {
        clearTimeout(balaoTimer);
        $('conversa-balao').classList.add('hidden');
        document.body.classList.remove('com-balao');
    }

    // ── Desenha ──
    function desenha(tudo) {
        const sala = salaAtual;
        if (!sala || !ligada(sala)) return;
        const selo = $('conversa-novas');
        selo.textContent = novas > 9 ? '9+' : novas;
        selo.classList.toggle('hidden', !novas);
        if (!aberta) return;

        // Só refaz o pedaço que mudou: mexer na lista à toa cortaria o toque.
        const msgs = mensagens(sala);
        const chave = JSON.stringify([LANG, !!papo, msgs.map(m => m.id), mexendo, mudos, Object.keys(sala.players || {}).map(n => estaMudo(sala, n))]);
        if (tudo || chave !== desenhado) {
            const log = $('conversa-log');
            const eraDaqui = new Set([...log.querySelectorAll('[data-id]')].map(li => li.dataset.id));
            log.innerHTML = desenhaLog(sala, msgs, tudo ? null : eraDaqui);
            desenhado = chave;
            if (noPe) noFim();
        }
        desenhaMudos(sala);
        desenhaFrases(sala);
    }

    function desenhaLog(sala, msgs, antes) {
        if (!msgs.length) return papo ? `<li class="conversa-vazia">${esc(t('chat_empty'))}</li>` : '';
        let momento = null, anterior = null;
        return msgs.map(m => {
            let html = '';
            const agoraE = m.p + '|' + m.m;
            if (agoraE !== momento) {
                // A conversa fica separada por missão: dá para voltar e conferir
                // quem disse o quê, e quando.
                const titulo = m.m === FIM ? t('game_over') : m.m >= 0 ? t('mission_n', { n: m.m + 1 }) : momento ? t('chat_lobby') : '';
                if (titulo) html += `<li class="fala-divisa"><span>${esc(titulo)}</span></li>`;
                momento = agoraE;
                anterior = null;
            }
            const minha = m.de === onlineProfile.name;
            const classes = ['fala', minha && 'minha', m.de === anterior && 'segue', antes && !antes.has(m.id) && 'nova'].filter(Boolean).join(' ');
            anterior = m.de;
            html += `<li class="${classes}" data-id="${esc(m.id)}">${minha ? '' : rosto(m.de)}`
                + `<${minha ? 'div' : 'button type="button"'} class="fala-caixa">`
                + `<span class="fala-nome">${esc(minha ? t('chat_you') : m.de)}</span><span class="fala-texto">${textoDe(m)}</span></${minha ? 'div' : 'button'}>`
                + (mexendo === m.id ? `<span class="fala-acoes"><button type="button" data-faz="silenciar">${esc(t('chat_mute'))}</button></span>` : '')
                + '</li>';
            return html;
        }).join('');
    }

    function desenhaMudos(sala) {
        const nomes = nomesDe(sala).filter(n => estaMudo(sala, n));
        const el = $('conversa-mudos');
        el.classList.toggle('hidden', !nomes.length);
        el.innerHTML = nomes.map(n => `<button type="button" data-nome="${esc(n)}">${esc(t('chat_unmute', { name: n }))}</button>`).join('');
    }

    function desenhaFrases(sala) {
        const el = $('conversa-frases');
        const quem = nomesDe(sala).filter(n => n !== onlineProfile.name);
        const chave = JSON.stringify([LANG, alvoDe, alvoDe ? quem : frasesDaVez(sala)]);
        if (el.dataset.chave === chave) return;
        el.dataset.chave = chave;
        const botao = (cod) => `<button type="button" class="frase" data-frase="${cod}">${frase(cod)}</button>`;
        el.innerHTML = alvoDe
            ? `<div class="frase-quem"><button type="button" class="frase-volta" aria-label="${esc(t('back'))}">`
                + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'
                + `<p>${frase(alvoDe)}</p></div>`
                + `<div class="frases-vez">${quem.map(n => `<button type="button" class="frase com-rosto" data-alvo="${esc(n)}">${rosto(n)}<span>${esc(n)}</span></button>`).join('')}</div>`
            : `<div class="frases-vez">${frasesDaVez(sala).map(botao).join('')}</div>`
                + `<div class="frases-sempre">${SEMPRE.map(botao).join('')}</div>`;
    }

    let avisoTimer = null;
    function avisa(texto) {
        const el = $('conversa-aviso');
        clearTimeout(avisoTimer);
        el.textContent = texto;
        el.classList.toggle('hidden', !texto);
        if (texto) avisoTimer = setTimeout(() => avisa(''), 4000);
    }

    // ── Os toques ──
    function tocouFrase(e) {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.classList.contains('frase-volta')) { alvoDe = null; return desenha(); }
        if (b.dataset.alvo !== undefined) {
            if (manda({ f: alvoDe, a: b.dataset.alvo })) { alvoDe = null; desenha(); noFim(); }
            return;
        }
        const cod = b.dataset.frase;
        if (COM_ALVO.includes(cod)) { alvoDe = cod; return desenha(); }
        if (manda({ f: cod })) noFim();
    }

    // Tocar na fala de alguém mostra "Silenciar"; tocar de novo esconde.
    function tocouLog(e) {
        const li = e.target.closest('.fala');
        if (!li || li.classList.contains('minha')) return;
        const m = mensagens(salaAtual).find(x => x.id === li.dataset.id);
        if (!m) return;
        if (!e.target.closest('[data-faz]')) { mexendo = mexendo === m.id ? null : m.id; return desenha(); }
        mexendo = null;
        silencia(salaAtual, m.de, true);
        desenha();
    }

    // ── Monta as peças (o HTML da conversa mora aqui, igual no app e no site) ──
    function monta() {
        const caixa = document.createElement('div');
        caixa.innerHTML = `
            <button type="button" id="btn-conversa" class="hidden" aria-haspopup="dialog" aria-controls="conversa" data-i18n-aria="chat_title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.5h13a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-6.2L8 20.2v-3.7H5.5A2.5 2.5 0 0 1 3 14V7a2.5 2.5 0 0 1 2.5-2.5z" fill="#FFF1D8"/><path d="M8 10.6h.01M12 10.6h.01M16 10.6h.01" stroke-width="2.8"/></svg>
                <span id="conversa-novas" class="conversa-novas hidden"></span>
            </button>
            <button type="button" id="conversa-balao" class="conversa-balao hidden" role="status"></button>
            <div id="conversa-veu" class="conversa-veu"></div>
            <section id="conversa" class="conversa" role="dialog" aria-labelledby="conversa-titulo">
                <header class="conversa-topo">
                    <h3 id="conversa-titulo" data-i18n="chat_title"></h3>
                    <button type="button" id="conversa-fecha" class="conversa-fecha" data-i18n-aria="close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                </header>
                <div id="conversa-mudos" class="conversa-mudos hidden"></div>
                <ul id="conversa-log" class="conversa-log"></ul>
                <div id="conversa-frases" class="conversa-frases"></div>
                <p id="conversa-aviso" class="conversa-aviso hidden" role="alert"></p>
            </section>`;
        const jogo = $('app-container');
        while (caixa.firstElementChild) jogo.appendChild(caixa.firstElementChild);

        $('btn-conversa').onclick = () => (aberta ? fecha(true) : abre());
        $('conversa-balao').onclick = abre;
        $('conversa-fecha').onclick = () => fecha(true);
        $('conversa-veu').onclick = () => fecha();
        $('conversa-frases').onclick = tocouFrase;
        $('conversa-log').onclick = tocouLog;
        $('conversa-mudos').onclick = (e) => {
            const b = e.target.closest('[data-nome]');
            if (b) { silencia(salaAtual, b.dataset.nome, false); desenha(); }
        };
        const log = $('conversa-log');
        log.addEventListener('scroll', () => { noPe = log.scrollHeight - log.scrollTop - log.clientHeight < 40; }, { passive: true });
        if (window.ResizeObserver) new ResizeObserver(() => { if (noPe) noFim(); }).observe(log);
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aberta && !doLado()) fecha(true); });
        window.addEventListener('resize', () => document.body.classList.toggle('conversa-lado', doLado()));
        document.addEventListener('idioma', () => {
            if (currentRoom && salaAtual) desenha();
        });
    }

    return { monta, atualiza, sai, apaga, daLicenca, revelou, ligada };
})();

// ── Os textos ──
Object.assign(I18N.pt, {
    chat_title: 'Chat', chat_sub: 'Frases prontas, cada um no seu idioma',
    chat_you: 'Você', chat_lobby: 'Sala de espera',
    chat_empty: 'Ninguém falou nada ainda.',
    chat_slow: 'Calma, parceiro. Espere uns segundos.',
    chat_mute: 'Silenciar', chat_unmute: 'Ouvir {name} de novo',
    f_cheguei: 'Cheguei!', f_bora: 'Bora começar!', f_falta: 'Calma, falta gente', f_ja_volto: 'Já volto',
    f_primeira_vez: 'É minha primeira vez', f_boa_sorte: 'Boa sorte!', f_ja_vi: 'Já vi minha carta', f_que_carta: 'Que carta, hein...',
    f_sou_lei: 'Eu sou da Lei!', f_leva: 'Leva {name}', f_nao_leva: 'Não leva {name}', f_confio: 'Confio em {name}',
    f_desconfio: 'Desconfio de {name}', f_me_leva: 'Me leva nessa!', f_quem_vai: 'Quem vai comigo?', f_aprovo: 'Vou aprovar',
    f_rejeito: 'Vou rejeitar', f_gostei: 'Gostei dessa equipe', f_equipe_nao: 'Essa equipe não!', f_explica: 'Se explica, {name}!',
    f_vai_dar: 'Vai dar certo', f_tensao: 'Que tensão...', f_palavrao: '#@*%&!!', f_nao_fui: 'Não fui eu!', f_foi: 'Foi {name}!', f_avisei: 'Eu avisei...',
    f_boa_equipe: 'Boa, equipe!', f_abaixa: 'Vamos abaixar as armas', f_revide: 'Se atirar, eu atiro', f_nao_confia: 'Não confia em {name}',
    f_sou_delegado: 'Eu sou o Delegado!', f_delegado: 'O Delegado é {name}', f_boa_partida: 'Boa partida!', f_mais_uma: 'Mais uma?',
    f_eu_sabia: 'Eu sabia!', f_me_enganou: 'Me enganou direitinho', f_jogou: 'Jogou muito, {name}!', f_revanche: 'Quero revanche!',
    f_sim: 'Sim', f_nao: 'Não', f_sera: 'Será?', f_ri: 'Kkkk'
});
Object.assign(I18N.en, {
    chat_title: 'Chat', chat_sub: 'Quick phrases, everyone in their own language',
    chat_you: 'You', chat_lobby: 'Waiting room',
    chat_empty: 'Nobody has said anything yet.',
    chat_slow: 'Easy, partner. Wait a few seconds.',
    chat_mute: 'Mute', chat_unmute: 'Unmute {name}',
    f_cheguei: 'I\'m here!', f_bora: 'Let\'s start!', f_falta: 'Wait, someone is missing', f_ja_volto: 'Be right back',
    f_primeira_vez: 'It\'s my first time', f_boa_sorte: 'Good luck!', f_ja_vi: 'I\'ve seen my card', f_que_carta: 'What a card...',
    f_sou_lei: 'I\'m with the Law!', f_leva: 'Take {name}', f_nao_leva: 'Don\'t take {name}', f_confio: 'I trust {name}',
    f_desconfio: 'I suspect {name}', f_me_leva: 'Take me with you!', f_quem_vai: 'Who\'s with me?', f_aprovo: 'I\'ll approve',
    f_rejeito: 'I\'ll reject', f_gostei: 'I like this team', f_equipe_nao: 'Not this team!', f_explica: 'Explain yourself, {name}!',
    f_vai_dar: 'It\'ll work out', f_tensao: 'The suspense...', f_palavrao: '#@*%&!!', f_nao_fui: 'It wasn\'t me!', f_foi: 'It was {name}!', f_avisei: 'I told you so...',
    f_boa_equipe: 'Nice work, team!', f_abaixa: 'Let\'s lower our guns', f_revide: 'If you shoot, I shoot', f_nao_confia: 'Don\'t trust {name}',
    f_sou_delegado: 'I\'m the Marshal!', f_delegado: 'The Marshal is {name}', f_boa_partida: 'Good game!', f_mais_uma: 'One more?',
    f_eu_sabia: 'I knew it!', f_me_enganou: 'You had me fooled', f_jogou: 'Well played, {name}!', f_revanche: 'I want a rematch!',
    f_sim: 'Yes', f_nao: 'No', f_sera: 'Really?', f_ri: 'Haha'
});
Object.assign(I18N.es, {
    chat_title: 'Chat', chat_sub: 'Frases rápidas, cada uno en su idioma',
    chat_you: 'Tú', chat_lobby: 'Sala de espera',
    chat_empty: 'Nadie ha dicho nada todavía.',
    chat_slow: 'Calma, compañero. Espera unos segundos.',
    chat_mute: 'Silenciar', chat_unmute: 'Volver a oír a {name}',
    f_cheguei: '¡Ya llegué!', f_bora: '¡Empecemos!', f_falta: 'Un momento, falta gente', f_ja_volto: 'Ya vuelvo',
    f_primeira_vez: 'Es mi primera vez', f_boa_sorte: '¡Suerte!', f_ja_vi: 'Ya vi mi carta', f_que_carta: 'Vaya carta...',
    f_sou_lei: '¡Estoy con la Ley!', f_leva: 'Lleva a {name}', f_nao_leva: 'No lleves a {name}', f_confio: 'Confío en {name}',
    f_desconfio: 'Sospecho de {name}', f_me_leva: '¡Llévame a mí!', f_quem_vai: '¿Quién viene conmigo?', f_aprovo: 'Voy a aprobar',
    f_rejeito: 'Voy a rechazar', f_gostei: 'Me gusta este equipo', f_equipe_nao: '¡Este equipo no!', f_explica: '¡Explícate, {name}!',
    f_vai_dar: 'Va a salir bien', f_tensao: 'Qué tensión...', f_palavrao: '#@*%&!!', f_nao_fui: '¡Yo no fui!', f_foi: '¡Fue {name}!', f_avisei: 'Yo avisé...',
    f_boa_equipe: '¡Bien, equipo!', f_abaixa: 'Bajemos las armas', f_revide: 'Si disparas, disparo', f_nao_confia: 'No confíes en {name}',
    f_sou_delegado: '¡Soy el Alguacil!', f_delegado: 'El Alguacil es {name}', f_boa_partida: '¡Buena partida!', f_mais_uma: '¿Otra más?',
    f_eu_sabia: '¡Lo sabía!', f_me_enganou: 'Me engañaste bien', f_jogou: '¡Qué bien jugaste, {name}!', f_revanche: '¡Quiero la revancha!',
    f_sim: 'Sí', f_nao: 'No', f_sera: '¿Será?', f_ri: 'Jajaja'
});
Object.assign(I18N.fr, {
    chat_title: 'Discussion', chat_sub: 'Phrases rapides, chacun dans sa langue',
    chat_you: 'Vous', chat_lobby: 'Salle d\'attente',
    chat_empty: 'Personne n\'a encore parlé.',
    chat_slow: 'Doucement, partenaire. Attendez quelques secondes.',
    chat_mute: 'Rendre muet', chat_unmute: 'Réentendre {name}',
    f_cheguei: 'Me voilà\u00a0!', f_bora: 'On commence\u00a0!', f_falta: 'Il manque du monde', f_ja_volto: 'Je reviens',
    f_primeira_vez: 'C\'est ma première fois', f_boa_sorte: 'Bonne chance\u00a0!', f_ja_vi: 'J\'ai vu ma carte', f_que_carta: 'Quelle carte...',
    f_sou_lei: 'Je suis avec la Loi\u00a0!', f_leva: 'Prends {name}', f_nao_leva: 'Ne prends pas {name}', f_confio: 'Je fais confiance à {name}',
    f_desconfio: 'Je me méfie de {name}', f_me_leva: 'Prends-moi\u00a0!', f_quem_vai: 'Qui vient avec moi\u00a0?', f_aprovo: 'Je vais approuver',
    f_rejeito: 'Je vais rejeter', f_gostei: 'J\'aime cette équipe', f_equipe_nao: 'Pas cette équipe\u00a0!', f_explica: 'Explique-toi, {name}\u00a0!',
    f_vai_dar: 'Ça va marcher', f_tensao: 'Quel suspense...', f_palavrao: '#@*%&!!', f_nao_fui: 'Ce n\'était pas moi\u00a0!', f_foi: 'C\'était {name}\u00a0!', f_avisei: 'Je l\'avais dit...',
    f_boa_equipe: 'Bravo, l\'équipe\u00a0!', f_abaixa: 'Baissons nos armes', f_revide: 'Si tu tires, je tire', f_nao_confia: 'Ne crois pas {name}',
    f_sou_delegado: 'Je suis le Marshal\u00a0!', f_delegado: 'Le Marshal, c\'est {name}', f_boa_partida: 'Belle partie\u00a0!', f_mais_uma: 'Encore une\u00a0?',
    f_eu_sabia: 'Je le savais\u00a0!', f_me_enganou: 'Tu m\'as bien eu', f_jogou: 'Bien joué, {name}\u00a0!', f_revanche: 'Je veux ma revanche\u00a0!',
    f_sim: 'Oui', f_nao: 'Non', f_sera: 'Ah\u00a0bon\u00a0?', f_ri: 'Mdr'
});
Object.assign(I18N.de, {
    chat_title: 'Chat', chat_sub: 'Fertige Sätze, jeder in seiner Sprache',
    chat_you: 'Du', chat_lobby: 'Warteraum',
    chat_empty: 'Noch hat niemand etwas gesagt.',
    chat_slow: 'Immer langsam, Partner. Warte ein paar Sekunden.',
    chat_mute: 'Stummschalten', chat_unmute: '{name} wieder hören',
    f_cheguei: 'Bin da!', f_bora: 'Los geht\'s!', f_falta: 'Moment, es fehlt noch jemand', f_ja_volto: 'Bin gleich zurück',
    f_primeira_vez: 'Ich spiele zum ersten Mal', f_boa_sorte: 'Viel Glück!', f_ja_vi: 'Karte gesehen', f_que_carta: 'Was für eine Karte...',
    f_sou_lei: 'Ich stehe zum Gesetz!', f_leva: 'Nimm {name} mit', f_nao_leva: 'Nimm {name} nicht mit', f_confio: 'Ich vertraue {name}',
    f_desconfio: 'Ich verdächtige {name}', f_me_leva: 'Nimm mich mit!', f_quem_vai: 'Wer kommt mit?', f_aprovo: 'Ich nehme an',
    f_rejeito: 'Ich lehne ab', f_gostei: 'Das Team gefällt mir', f_equipe_nao: 'Nicht dieses Team!', f_explica: 'Erklär dich, {name}!',
    f_vai_dar: 'Das klappt schon', f_tensao: 'Diese Spannung...', f_palavrao: '#@*%&!!', f_nao_fui: 'Ich war es nicht!', f_foi: 'Es war {name}!', f_avisei: 'Ich hab\'s ja gesagt...',
    f_boa_equipe: 'Gut gemacht, Team!', f_abaixa: 'Waffen runter, beide', f_revide: 'Schießt du, schieße ich', f_nao_confia: 'Trau {name} nicht',
    f_sou_delegado: 'Ich bin der Marshal!', f_delegado: 'Der Marshal ist {name}', f_boa_partida: 'Gutes Spiel!', f_mais_uma: 'Noch eine Runde?',
    f_eu_sabia: 'Ich wusste es!', f_me_enganou: 'Du hast mich reingelegt', f_jogou: 'Stark gespielt, {name}!', f_revanche: 'Ich will Revanche!',
    f_sim: 'Ja', f_nao: 'Nein', f_sera: 'Echt?', f_ri: 'Haha'
});

Conversa.monta();
