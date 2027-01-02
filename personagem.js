// ════════════════════════════════════════════
// SALOON — o personagem de cada jogador
// ════════════════════════════════════════════
// Cinco escolhas (rosto, cabelo, chapéu, roupa e acessório), oito de cada,
// sobre o mesmo pôr do sol. O personagem inteiro cabe em cinco algarismos:
// '21034' é o rosto 2, o cabelo 1, o chapéu 0 (nenhum), a roupa 3 e o
// acessório 4. Cabelo 0 é careca: não há peça, é a cabeça do rosto. As peças (images/personagem) têm o tamanho da figura inteira e
// foram desenhadas para a mesma cabeça: aqui só se põe uma sobre a outra.
//
// Quem ainda tem uma versão sem isto vê o avatar antigo mais parecido: por
// isso o jogador segue levando `avatar`, e o personagem vai ao lado, em `look`.

const Personagem = (() => {
    const PARTES = ['rosto', 'cabelo', 'chapeu', 'roupa', 'acessorio'];
    const OPCOES = 8;
    // Quem nunca mexeu começa com o primeiro de cada: careca, sem chapéu e sem
    // acessório.
    const PADRAO = '00000';
    // Os oito avatares de antes, com as peças de hoje (para achar o parecido).
    const DE_ANTES = ['42350', '14260', '21100', '35600', '61400', '13700', '01240', '71520'];
    // O lenço no rosto cobre a barba. O que se leva na boca (da rosa ao
    // cachimbo) sai por baixo do bigode.
    const LENCO_NO_ROSTO = '2', COM_BARBA = '4567';
    const NA_BOCA = '34567', COM_BIGODE = '456';
    // De óculos, os cílios da moça ficam atrás da lente.
    const MOCA = '1', OCULOS = '1';
    // O pedaço da figura que cada aba mostra de perto, [x, y, lado] de 0 a 1; e
    // o mesmo mais aberto, para caber o que a pessoa leva na boca ou o chapéu.
    const PERTO = [[0.34, 0.27, 0.5], [0.14, 0.1, 0.62], [0.13, 0.03, 0.72], [0.1, 0.4, 0.6], [0.36, 0.26, 0.54]];
    const LARGO = [[0.31, 0.2, 0.62], [0.12, 0.06, 0.8], [0.12, 0.03, 0.8], [0.1, 0.2, 0.8], [0.36, 0.26, 0.54]];

    const valido = (c) => typeof c === 'string' && /^[0-7]{5}$/.test(c);
    const sorteia = () => PARTES.map(() => Math.floor(Math.random() * OPCOES)).join('');
    const troca = (codigo, parte, opcao) => codigo.slice(0, parte) + opcao + codigo.slice(parte + 1);

    // O avatar antigo mais parecido ('avatars/avatar3.png').
    function antigo(codigo) {
        const peso = [3, 3, 4, 1, 0];
        const pontos = DE_ANTES.map(a => peso.reduce((s, p, i) => s + (a[i] === codigo[i] ? p : 0), 0));
        const melhores = pontos.map((p, i) => i).filter(i => pontos[i] === Math.max(...pontos));
        return `avatars/avatar${melhores[parseInt(codigo, 8) % melhores.length] + 1}.png`;
    }

    // ── A figura ──
    const pecas = {};
    const peca = (nome) => pecas[nome] || (pecas[nome] = new Promise((pronto, falha) => {
        const img = new Image();
        img.onload = () => pronto(img);
        img.onerror = () => { delete pecas[nome]; falha(new Error('sem a peça ' + nome)); };
        img.src = `images/personagem/${nome}.png`;
    }));

    // De trás para a frente. O chapéu tem duas partes: o fundo da aba passa por
    // trás da cabeça e do cabelo (`atras`), a copa e a borda ficam por cima.
    // `aba` é o que ele esconde do cabelo. O acessório fica na frente do rosto e
    // atrás do cabelo. A bandana (7) é uma parte só.
    function camadas([rosto, cabelo, chapeu, roupa, acessorio]) {
        const cara = acessorio === LENCO_NO_ROSTO && COM_BARBA.includes(rosto) ? '0' : rosto;
        return ['fundo'].concat(
            chapeu > 0 && chapeu < 7 ? 'atras' + chapeu : [],
            'roupa' + roupa, 'rosto' + cara,
            cara === MOCA && acessorio !== OCULOS ? 'cilios' : [],
            acessorio > 0 ? 'acessorio' + acessorio : [],
            NA_BOCA.includes(acessorio) && COM_BIGODE.includes(cara) ? 'bigode' : [],
            cabelo > 0 ? 'cabelo' + cabelo : [],
            cabelo > 0 && chapeu > 0 ? 'aba' + chapeu : [],
            chapeu > 0 ? 'chapeu' + chapeu : []);
    }

    // O aro escuro com filete laranja dos avatares.
    function aro(c) {
        [[0.4755, 0.027, '#3B0407'], [0.6, 0.212, '#240205'], [0.4915, 0.0085, '#F0421A']].forEach(([raio, esp, cor]) => {
            c.beginPath();
            c.arc(0.5, 0.5, raio, 0, Math.PI * 2);
            c.lineWidth = esp;
            c.strokeStyle = cor;
            c.stroke();
        });
    }

    // Desenha num <canvas>: a figura inteira, com o aro, ou só um pedaço dela
    // sobre papel (nas miniaturas o pôr do sol atrapalharia ver a peça).
    // Se outro pedido chegar enquanto as imagens carregam, vale o último.
    const mecha = document.createElement('canvas');   // o cabelo, aparado pelo chapéu
    async function pinta(tela, codigo, corte) {
        const pedido = tela.pedido = {};
        const nomes = camadas(codigo).slice(corte ? 1 : 0);
        const imagens = await Promise.all(nomes.map(peca));
        if (tela.pedido !== pedido) return false;
        const [x, y, lado] = corte || [0, 0, 1];
        const c = tela.getContext('2d');
        const k = tela.width / lado;
        const enquadra = (ctx) => { ctx.setTransform(k, 0, 0, k, -x * k, -y * k); ctx.imageSmoothingQuality = 'high'; };
        enquadra(c);
        if (corte) {
            const g = c.createLinearGradient(0, y, 0, y + lado);
            g.addColorStop(0, '#FFF1D8');
            g.addColorStop(1, '#F3C98E');
            c.fillStyle = g;
            c.fillRect(0, 0, 1, 1);
        }
        nomes.forEach((nome, i) => {
            if (nome.startsWith('aba')) return;
            if (!nome.startsWith('cabelo') || !(nomes[i + 1] || '').startsWith('aba')) return c.drawImage(imagens[i], 0, 0, 1, 1);
            mecha.width = mecha.height = tela.width;
            const m = mecha.getContext('2d');
            enquadra(m);
            m.drawImage(imagens[i], 0, 0, 1, 1);
            m.globalCompositeOperation = 'destination-out';
            m.drawImage(imagens[i + 1], 0, 0, 1, 1);
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.drawImage(mecha, 0, 0);
            enquadra(c);
        });
        if (!corte) aro(c);
        return true;
    }

    // ── Nas listas do jogo ──
    // A figura pronta vira uma imagem só, usada em todo lugar em que a pessoa
    // aparece. A primeira vez leva um instante: até lá, o lugar fica escuro.
    const VAZIO = 'data:image/gif;base64,R0lGODlhAQABAIAAACQCBQAAACwAAAAAAQABAAACAkQBADs=';
    const figuras = {};
    const prontas = {};
    const figura = (codigo) => figuras[codigo] || (figuras[codigo] = (async () => {
        const tela = document.createElement('canvas');
        tela.width = tela.height = 384;
        await pinta(tela, codigo);
        const arquivo = await new Promise(pronto => tela.toBlob(pronto, 'image/jpeg', 0.92));
        return prontas[codigo] = URL.createObjectURL(arquivo);
    })().catch(e => { delete figuras[codigo]; throw e; }));

    // Os atributos do <img> de um jogador.
    function img(p) {
        const avatar = /^avatars\/avatar[1-8]\.png$/.test(p.avatar || '') ? p.avatar : 'avatars/avatar1.png';
        if (!valido(p.look)) return `src="${avatar}"`;
        if (prontas[p.look]) return `src="${prontas[p.look]}"`;
        const poe = (url) => document.querySelectorAll(`img[data-look="${p.look}"]`).forEach(i => {
            i.src = url || i.dataset.avatar;
            i.removeAttribute('data-look');
        });
        figura(p.look).then(poe, () => poe(''));
        return `src="${VAZIO}" data-look="${p.look}" data-avatar="${avatar}"`;
    }

    // ── O editor (tela "Quem é você?") ──
    function editor(inicial, aoMudar) {
        const $ = (id) => document.getElementById(id);
        const grande = $('perfil-figura');
        const abas = $('editor-abas');
        const opcoes = $('editor-opcoes');
        let codigo = valido(inicial) ? inicial : PADRAO;
        let aba = 0;

        opcoes.innerHTML = Array.from({ length: OPCOES }, (_, i) =>
            `<button type="button" role="radio" data-opcao="${i}"><canvas width="256" height="256" aria-hidden="true"></canvas></button>`).join('');
        const botoes = [...opcoes.children];

        const anima = (el, classe) => {
            el.classList.remove(classe);
            void el.offsetWidth;
            el.classList.add(classe);
        };
        function marca() {
            botoes.forEach((b, i) => b.setAttribute('aria-checked', String(i) === codigo[aba]));
            [...abas.children].forEach((b, i) => b.setAttribute('aria-selected', i === aba));
            const b = abas.children[aba], nome = b.textContent, largura = b.offsetWidth;
            if (largura) {                                        // escondida, não há o que medir
                const primeira = !abas.style.getPropertyValue('--l');
                abas.classList.toggle('parada', primeira);        // na primeira vez ela já nasce no lugar
                abas.style.setProperty('--x', b.offsetLeft + 'px');
                abas.style.setProperty('--l', largura + 'px');
                if (primeira) { void abas.offsetWidth; abas.classList.remove('parada'); }
            }
            opcoes.setAttribute('aria-label', nome);
            botoes.forEach((b, i) => b.setAttribute('aria-label', `${nome} ${i + 1}`));
        }
        // Cada opção mostra a própria pessoa, com tudo o que ela já escolheu, e
        // aquela peça trocada. Só o lenço no rosto sai para escolher o rosto,
        // porque esconderia as oito opções.
        const pintaOpcoes = () => {
            const base = aba === 0 && codigo[4] === LENCO_NO_ROSTO ? troca(codigo, 4, 0) : codigo;
            const aberto = NA_BOCA.includes(codigo[4]) || (aba === 1 && codigo[2] > 0);
            botoes.forEach((b, i) =>
                pinta(b.firstChild, troca(base, aba, i), (aberto ? LARGO : PERTO)[aba]).then(ok => ok && b.classList.add('pronta'), () => {}));
        };
        function muda(novo, semOpcoes) {
            codigo = novo;
            const pintou = pinta(grande, codigo).catch(() => {});
            marca();
            if (!semOpcoes) pintaOpcoes();
            aoMudar(codigo);
            return pintou;
        }

        abas.onclick = (e) => {
            const b = e.target.closest('button');
            if (!b || Number(b.dataset.parte) === aba) return;
            aba = Number(b.dataset.parte);
            marca();
            pintaOpcoes();
            anima(opcoes, 'trocou');
        };
        opcoes.onclick = (e) => {
            const b = e.target.closest('button');
            if (!b) return;
            AudioManager.playSFX('chip');
            if (b.dataset.opcao === codigo[aba]) return;
            muda(troca(codigo, aba, b.dataset.opcao), true);
            anima(grande, 'mudou');
        };
        $('perfil-sorteia').onclick = () => {
            AudioManager.playSFX('chip');
            anima($('perfil-sorteia'), 'rola');
            muda(sorteia());
            anima(grande, 'mudou');
        };
        muda(codigo);
        // A tela começa escondida e muda de largura: a pílula acompanha a aba.
        if (window.ResizeObserver) new ResizeObserver(marca).observe(abas);
        // O resto das peças chega enquanto a pessoa olha a primeira aba.
        setTimeout(() => PARTES.forEach((p, i) => {
            for (let n = 0; n < OPCOES; n++) Promise.all(camadas(troca(codigo, i, n)).map(peca)).catch(() => {});
        }), 1200);
        return { marca, poe: muda, codigo: () => codigo };
    }

    return { PARTES, PADRAO, valido, sorteia, antigo, pinta, img, editor };
})();
