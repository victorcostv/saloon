// ════════════════════════════════════════════
// SALOON — as salas abertas (app e site)
// ════════════════════════════════════════════
// A primeira tela do online: a busca, as salas abertas com a bandeira do país
// e o botão de criar.
//
// Cada sala aberta tem um anúncio em rooms/_abertas/<CÓDIGO>, só com o que a
// lista mostra:
//   nome       o apelido do anfitrião
//   pais       'BR' (pelo fuso horário, como nas estatísticas)
//   gente      quantos estão na sala
//   em         quando foi escrito (hora do banco)
//
// A sala nasce fechada; o anfitrião abre no botão da sala. Só o aparelho dele
// escreve, e só enquanto a sala espera gente: se ela começa, enche, é fechada ou
// o anfitrião sai, o anúncio some. Se o aparelho cai, o banco apaga sozinho. A
// sala fechada, a do Modo Party e a criada por uma versão sem isto nunca
// aparecem: nelas só entra quem tem o código.
//
// Os anúncios ficam dentro de rooms porque é onde as regras do banco deixam ler
// e escrever. O código de uma sala só tem letras e números, então ninguém cai
// em _abertas por engano.

const Salas = (() => {
    const ABERTAS = 'rooms/_abertas';
    const RENOVA = 60 * 1000;           // de quanto em quanto tempo o anúncio é reescrito
    const VALE = 4 * 60 * 1000;         // mais velho que isto, ninguém cuida da sala: não aparece
    const LIXO = 60 * 60 * 1000;        // e mais velho que isto, quem abre a lista apaga
    const ESPERA = 10 * 1000;           // sem resposta do banco até aqui, avisa
    const GLOBO = '<svg viewBox="0 0 30 20" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="15" cy="10" r="7"/><ellipse cx="15" cy="10" rx="3.2" ry="7"/><path d="M8 10h14"/></svg>';
    const PESSOA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7.2" r="4.4"/><path d="M3.6 21c0-4.7 3.6-7.6 8.4-7.6s8.4 2.9 8.4 7.6z"/></svg>';
    const SETA = '<svg class="sala-seta" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 3 7 7-7 7"/></svg>';
    const $ = (id) => document.getElementById(id);

    // ── O anúncio (só no aparelho do anfitrião) ──

    let meu = null;

    // Chamada a cada mudança da sala (aoVivo, em online.js).
    function anuncia(code, sala) {
        const gente = nomesDe(sala).length;
        const aparece = sala.aberta === true && sala.status === 'waiting' && !sala.screenMode
            && gente < MAX_ONLINE && souAnfitriao();
        if (!aparece) return recolhe();
        if (meu && meu.code !== code) recolhe();
        if (!meu) {
            const conexao = banco().ref('.info/connected');
            meu = { code, ref: banco().ref(ABERTAS + '/' + code), conexao, dados: null };
            // Caiu e voltou (celular bloqueado, outra rede): o banco já apagou.
            meu.aoLigar = conexao.on('value', s => { if (s.val() === true) escreve(); });
            meu.renova = setInterval(escreve, RENOVA);
        }
        const dados = { nome: onlineProfile.name, pais: Estatisticas._pais(), gente };
        if (JSON.stringify(dados) === JSON.stringify(meu.dados)) return;
        meu.dados = dados;
        escreve();
    }

    function escreve() {
        if (!meu || !meu.dados) return;
        // Primeiro o que o banco faz se este aparelho sumir, depois o anúncio.
        meu.ref.onDisconnect().remove().catch(() => {});
        meu.ref.set(Object.assign({ em: { '.sv': 'timestamp' } }, meu.dados)).catch(() => {});
    }

    // Tira o anúncio: a sala não está mais esperando gente, ou este aparelho saiu.
    function recolhe() {
        if (!meu) return;
        const { ref, conexao, aoLigar, renova } = meu;
        meu = null;
        clearInterval(renova);
        conexao.off('value', aoLigar);
        ref.onDisconnect().cancel().catch(() => {});
        ref.remove().catch(() => {});
    }

    // ── A lista ──

    let olhando = null;         // a escuta do banco, enquanto a tela está aberta
    let abertas = null;         // null: ainda não chegou nada
    let semRede = false;
    let achada = null;          // a sala do código digitado: { code, sala }
    let _busca = null;
    const ordem = new Map();    // quem já está na tela não muda de lugar debaixo do dedo
    let antes = null;           // a lista de quando a pessoa saiu da tela: { salas, em }

    function abre() {
        if (olhando) return;
        const esta = olhando = {};
        // Quem só foi trocar o rosto (ou entrou numa sala e saiu) reencontra a lista,
        // em vez do "procurando"; o banco acerta o que mudou.
        esta.velha = !!antes && Date.now() - antes.em < 60 * 1000;
        abertas = esta.velha ? antes.salas : null;
        achada = antes = null;
        semRede = false;
        if (!esta.velha) ordem.clear();
        $('busca-salas').value = '';
        mostraRosto(true);
        desenha();
        esta.relogio = setInterval(desenha, 30 * 1000);   // para os anúncios velhos saírem
        // Quem vem da tela inicial ainda está passando pela porta: carregar o SDK
        // agora travaria a animação.
        const espera = window.db || window.firebase || REDUCED_MOTION ? 0 : 700;
        esta.comeco = setTimeout(() => escuta(esta), espera);
    }

    function escuta(esta) {
        clearTimeout(esta.prazo);
        esta.prazo = setTimeout(() => falhou(esta), ESPERA);
        prontoParaOnline().then(() => {
            if (olhando !== esta || esta.ref) return;
            acertaRelogio();
            esta.ref = banco().ref(ABERTAS);
            esta.cb = esta.ref.on('value', s => chegou(esta, s.val() || {}), () => falhou(esta));
        }).catch(() => falhou(esta));
    }

    function fecha() {
        const esta = olhando;
        if (!esta) return;
        olhando = null;
        clearTimeout(esta.comeco);
        clearTimeout(esta.prazo);
        clearTimeout(_busca);
        clearInterval(esta.relogio);
        if (esta.ref) esta.ref.off('value', esta.cb);
        if (abertas) antes = { salas: abertas, em: Date.now() };
        mostraRosto(false);
    }

    function falhou(esta) {
        if (olhando !== esta || (abertas && !esta.velha)) return;
        abertas = null;
        semRede = true;
        desenha();
    }

    function tentaDeNovo() {
        if (!olhando) return;
        semRede = false;
        if (!abertas) escuta(olhando);
        buscou();
    }

    function chegou(esta, anuncios) {
        if (olhando !== esta) return;
        clearTimeout(esta.prazo);
        semRede = esta.velha = false;
        abertas = Object.keys(anuncios).map(code => confere(code, anuncios[code])).filter(Boolean);
        // As do seu país primeiro e, entre elas, as que estão mais perto de começar.
        const meuPais = Estatisticas._pais();
        abertas.filter(s => !ordem.has(s.code))
            .sort((a, b) => (b.pais === meuPais) - (a.pais === meuPais) || b.gente - a.gente || (a.code < b.code ? -1 : 1))
            .forEach(s => ordem.set(s.code, ordem.size));
        abertas.sort((a, b) => ordem.get(a.code) - ordem.get(b.code));
        desenha();
    }

    // O banco é aberto: o que vem dele só entra na tela se fizer sentido.
    function confere(code, a) {
        const nome = limpaNome(a && a.nome), gente = Number(a && a.gente), em = Number(a && a.em);
        if (em && agora() - em > LIXO) banco().ref(ABERTAS + '/' + code).remove().catch(() => {});
        if (limpaCodigo(code) !== code || !nome || !em || !(gente >= 1 && gente < MAX_ONLINE)) return null;
        return {
            code, nome, em, gente: Math.floor(gente),
            pais: /^[A-Z]{2}$/.test(a.pais) ? a.pais : ''
        };
    }

    // ── A busca ──
    // Acha pelo apelido do anfitrião, pelo país ou pelo código. O código inteiro
    // acha também a sala fechada, que não está na lista.

    const simples = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

    let _nomes = null, _nomesEm = '';
    function nomeDoPais(pais) {
        if (!pais) return '';
        if (_nomesEm !== LANG) {
            _nomesEm = LANG;
            try { _nomes = new Intl.DisplayNames([LANG], { type: 'region' }); } catch (e) { _nomes = null; }
        }
        try { return (_nomes && _nomes.of(pais)) || pais; } catch (e) { return pais; }
    }

    function combina(s, busca) {
        if (!busca) return true;
        const pais = simples(nomeDoPais(s.pais));
        return simples(s.nome).includes(busca) || s.code.toLowerCase().startsWith(busca)
            || pais.startsWith(busca) || pais.split(/[\s-]+/).some(p => p.startsWith(busca));
    }

    // 'ABCDE', ou o link do convite colado inteiro (…/#ABCDE).
    function codigoDigitado() {
        const c = $('busca-salas').value.split('#').pop().trim().toUpperCase();
        return /^[A-Z0-9]{5}$/.test(c) ? c : '';
    }

    function buscou() {
        clearTimeout(_busca);
        achada = null;
        const code = codigoDigitado();
        if (code && !(abertas || []).some(s => s.code === code)) {
            _busca = setTimeout(async () => {
                try {
                    await prontoParaOnline();
                    const sala = (await comPrazo(banco().ref('rooms/' + code).once('value'))).val();
                    if (codigoDigitado() !== code) return;
                    achada = { code, sala: sala && sala.status ? sala : null };
                    desenha();
                } catch (e) {
                    if (codigoDigitado() !== code || !olhando) return;
                    semRede = true;
                    desenha();
                }
            }, 250);
        }
        desenha();
    }

    // ── O desenho ──

    // Uma linha: [código, o que está escrito, o que o leitor de tela diz].
    const linha = (code, { frente = '', nome, sub, gente }) => [code, frente
        + `<span class="sala-dados"><span class="sala-nome">${esc(nome)}</span>${sub ? `<span class="sala-sub">${esc(sub)}</span>` : ''}</span>`
        + `<span class="sala-gente">${PESSOA}${gente}/${MAX_ONLINE}</span>` + SETA,
        [nome, sub, t('room_people', { count: gente, max: MAX_ONLINE })].filter(Boolean).join(', ')];

    const linhaAberta = (s) => linha(s.code, {
        frente: `<span class="bandeira">${s.pais ? `<img src="images/bandeiras/${s.pais}.svg" alt="">` : GLOBO}</span>`,
        nome: s.nome, sub: nomeDoPais(s.pais), gente: s.gente
    });

    // A que o código achou: fechada, no Modo Party ou já em partida (quem estava
    // nela volta por aqui).
    function linhaDoCodigo({ code, sala }) {
        const dono = jogadoresDe(sala).find(p => p.isHost);
        return linha(code, {
            nome: dono ? dono.name : t('party_mode_title'),
            sub: sala.status !== 'waiting' ? t('room_playing') : dono && !sala.aberta ? t('room_is_closed') : '',
            gente: nomesDe(sala).length
        });
    }

    function desenha() {
        const caixa = $('lista-salas'), busca = simples($('busca-salas').value), code = codigoDigitado();
        $('busca-limpa').classList.toggle('hidden', !$('busca-salas').value);

        const linhas = (abertas || []).filter(s => agora() - s.em < VALE && combina(s, busca)).map(linhaAberta);
        const peloCodigo = achada && achada.code === code && !linhas.some(l => l[0] === code) ? achada : null;
        if (peloCodigo && peloCodigo.sala) linhas.push(linhaDoCodigo(peloCodigo));

        // Cada linha continua sendo o mesmo botão: a lista muda sozinha, e trocar
        // o botão no meio de um toque perderia o toque.
        const velhas = new Map([...caixa.children].map(b => [b.dataset.code, b]));
        linhas.forEach(([c, html, fala], i) => {
            let b = velhas.get(c);
            if (b) velhas.delete(c);
            else {
                b = document.createElement('button');
                b.type = 'button';
                b.className = 'sala';
                b.dataset.code = c;
            }
            if (b._html !== html) b.innerHTML = b._html = html;
            b.setAttribute('aria-label', fala);
            if (caixa.children[i] !== b) caixa.insertBefore(b, caixa.children[i] || null);
        });
        velhas.forEach(b => b.remove());

        const procurando = !linhas.length && !semRede && (!abertas || (code && !peloCodigo));
        const [titulo, texto] = linhas.length ? [] : semRede ? ['rooms_offline', 'rooms_offline_sub']
            : procurando ? ['rooms_loading'] : busca ? ['rooms_none', 'rooms_none_sub'] : ['rooms_empty', 'rooms_empty_sub'];
        const aviso = $('salas-aviso');
        caixa.classList.toggle('hidden', !linhas.length);
        aviso.classList.toggle('hidden', !!linhas.length);
        aviso.classList.toggle('procurando', !!procurando);
        $('salas-aviso-titulo').innerText = titulo ? t(titulo) : '';
        $('salas-aviso-texto').innerText = texto ? t(texto) : '';
        $('btn-salas-de-novo').classList.toggle('hidden', !semRede || !!linhas.length);
    }

    // O rosto no canto, do outro lado do botão de menu, abre "Quem é você?". Fica ali
    // desde a primeira vez, com o personagem do começo, para a pessoa montar o dela
    // antes de entrar numa sala. Quem for entrar ou criar sem nome passa por lá também.
    function mostraRosto(mostra) {
        const b = $('btn-meu-rosto');
        b.classList.toggle('hidden', !mostra);
        if (mostra) b.innerHTML = `<img ${Personagem.img(onlineProfile)} alt="">`;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const tela = $('screen-online-lobby'), campo = $('busca-salas');
        // A lista só escuta o banco enquanto está na tela, venha a pessoa de onde vier.
        new MutationObserver(() => (tela.classList.contains('active') ? abre() : fecha()))
            .observe(tela, { attributes: true, attributeFilter: ['class'] });

        $('lista-salas').addEventListener('click', async (e) => {
            const b = e.target.closest('.sala');
            if (!b || b.classList.contains('entrando')) return;
            b.classList.add('entrando');
            await entraPelaLista(b.dataset.code, codigoDigitado() === b.dataset.code);
            b.classList.remove('entrando');
        });
        // Um país sem bandeira no jogo fica com o papel em branco, e não com a imagem quebrada.
        $('lista-salas').addEventListener('error', (e) => { if (e.target.closest('.bandeira')) e.target.remove(); }, true);
        campo.addEventListener('input', buscou);
        campo.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            campo.blur();
            const unica = $('lista-salas').children;
            if (campo.value.trim() && unica.length === 1) unica[0].click();
        });
        $('busca-limpa').onclick = () => { campo.value = ''; buscou(); campo.focus(); };
        $('btn-salas-de-novo').onclick = tentaDeNovo;
        document.addEventListener('idioma', () => { if (olhando) desenha(); });
    });

    return { anuncia, recolhe };
})();
