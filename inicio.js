// ════════════════════════════════════════════
// INÍCIO — o salão da primeira tela
// ════════════════════════════════════════════
//
// A primeira tela é o saloon por dentro, em três camadas (images/inicio/): a
// sala, com o vão da porta aberto; as duas folhas da porta; e, na frente, a
// mesa com o bando, que é quem se mexe (bando.js). As medidas daqui são em
// pixels da arte (1206 × 1269).
//
//   Inicio.abre()          o salão acende; logo depois o nome entra com a primeira
//                          nota da guitarra, e os botões chegam com as outras
//   Inicio.sai(botao, ir)  a porta escancara e a câmera sai por ela; `ir`
//                          troca de tela quando a luz da rua cobre tudo
//   Inicio.volta(ir)       o caminho inverso: entra de costas pela porta, e as
//                          folhas ficam balançando
//
// Quem prefere menos movimento (REDUCED_MOTION) vê o salão parado e troca de
// tela sem a câmera.

const Inicio = (() => {
    const lim = (v) => Math.min(1, Math.max(0, v));
    const freia = (x) => 1 - Math.pow(1 - x, 3);                       // chega devagar
    const suave = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const mola = (x) => 1 + 2.9 * Math.pow(x - 1, 3) + 1.9 * Math.pow(x - 1, 2);
    const $ = (id) => document.getElementById(id);

    // O pedaço da arte em cada arquivo: colunas x0 a x1, quanto teto sobra e o
    // tamanho da mesa dentro da folha dela, em pixels (w × h).
    const CORTES = {
        pe:    { x0: 180, x1: 1036, teto: 420, sala: 'sala.jpg', mesa: 'mesa' + RECORTADA, w: 1370, h: 1198 },
        larga: { x0: 0, x1: 1206, teto: 190, sala: 'sala-larga.jpg', mesa: 'mesa-larga' + RECORTADA, w: 2412, h: 1498 }
    };
    const PORTA = { x: 502.4, y: 500 };          // para onde a câmera anda
    const NOTAS = [0.12, 0.29, 0.48];            // as três notas da guitarra (sounds/abertura.m4a)
    const SO_O_SALAO = 0.2;                      // quanto o salão fica sozinho antes da guitarra
    const ZOOM = 1 / (1 - 0.868);                // o tamanho da porta quando a câmera passa por ela

    let raiz, sala, mesa, folhas, brilho, veu, luz, escuro, po, tinta;
    let L = 0, A = 0, k = 1, esq = 0, topo = 0, fuga = { x: 0, y: 0 }, corte = null;
    let modo = 'esperando', relogio = 0, inicioDoModo = 0, laco = 0, ocioso = 0;
    let botaoEscolhido = null, acima = null, trocaDeTela = null;     // acima: o botão que fica em cima do escolhido (em pé)
    let guitarra = Infinity;                     // quando ela começa, contado da abertura

    const naTela = () => {
        const tela = $('screen-mode-select');
        return !!tela && tela.classList.contains('active');
    };
    const pecas = () => ({
        marca: document.querySelector('.inicio-marca'),
        cards: [...document.querySelectorAll('#screen-mode-select .modo-card')],
        ajuda: document.querySelector('#screen-mode-select :is(.inicio-links, .como-jogar)'),   // no site, com o link da App Store
        menu: $('btn-hamburger')
    });

    // ── Montagem ────────────────────────────────
    function monta() {
        raiz = $('salao');
        if (!raiz || sala) return;
        const cria = (classe, pai, tag) => {
            const e = document.createElement(tag || 'div');
            e.className = classe;
            pai.appendChild(e);
            return e;
        };
        sala = cria('sl-camada', raiz);
        sala.fundo = cria('sl-arte', sala, 'img');
        sala.chao = cria('sl-chao', sala);
        folhas = ['esq', 'dir'].map(lado => {
            const vao = cria('sl-folha ' + lado, sala);
            const img = cria('', vao, 'img');
            img.src = 'images/inicio/folha.png';
            img.alt = '';
            img.vao = vao;
            return img;
        });
        brilho = cria('sl-brilho', sala);
        mesa = cria('sl-camada', raiz);
        mesa.fundo = Bando.monta(mesa);
        mesa.chao = cria('sl-chao', mesa);
        sala.fundo.alt = '';
        veu = cria('sl-veu', raiz);
        po = cria('sl-po', raiz, 'canvas');
        tinta = po.getContext('2d');
        escuro = cria('sl-escuro', raiz);
        luz = $('salao-luz');
        mede();
        window.addEventListener('resize', () => { mede(); if (!laco) desenha(); });
        const acorda = () => { if (modo === 'parado' && naTela()) anda(); };
        document.addEventListener('pointerdown', acorda, { passive: true });
        document.addEventListener('visibilitychange', acorda);
    }

    // Onde a arte cai em cada tela. Em pé, aparece da mão do pistoleiro da
    // esquerda ao da direita; deitada, a sala de ponta a ponta. `porta` é a
    // altura do batente de cima: o nome fica acima dele, os botões no pé.
    function mede() {
        L = window.innerWidth;
        A = window.innerHeight;
        const r = L / A, celular = r < 0.62, emPe = r < 1;
        // Sobra arte para fora das beiras: a câmera "respira" 2% para trás.
        k = L / (celular ? 805 : emPe ? 1040 : 1155);
        const c = celular ? CORTES.pe : CORTES.larga;
        if (c !== corte) {
            corte = c;
            sala.fundo.src = 'images/inicio/' + c.sala;
            Bando.veste(c);
        }
        esq = L / 2 - 607 * k;
        // No celular curto a mesa sobe um pouco, para os botões não a taparem.
        const alto = celular ? 0.352 - 0.5 * Math.max(0, r - 0.5) : emPe ? 0.36 : Math.max(0.2, 0.30 - 0.09 * (r - 1.33));
        topo = Math.min((c.teto - 18) * k, alto * A - 345 * k);
        const poe = (e, x, y, larg, alt) => {
            e.style.left = esq + x * k + 'px';
            e.style.top = topo + y * k + 'px';
            e.style.width = larg * k + 'px';
            if (alt) e.style.height = alt * k + 'px';
        };
        poe(sala.fundo, c.x0, -c.teto, c.x1 - c.x0);
        poe(mesa.fundo, c.x0, 520 - Bando.folga, c.x1 - c.x0);
        poe(sala.chao, c.x0, 1267, c.x1 - c.x0, 900);
        poe(mesa.chao, c.x0, 1267, c.x1 - c.x0, 900);
        poe(folhas[0].vao, 415.6, 434, 87, 162);
        poe(folhas[1].vao, 502.6, 434, 87, 162);
        folhas.forEach(f => { f.vao.style.perspective = 260 * k + 'px'; });
        poe(brilho, 82, 170, 840, 660);
        escuro.style.background = `radial-gradient(ellipse ${0.3 * L}px ${0.15 * A}px at ${esq + 502 * k}px ${topo + 500 * k}px, `
            + 'rgba(16, 3, 2, 0) 0, rgba(16, 3, 2, 0.45) 70%, rgba(14, 3, 2, 1) 230%)';

        // A câmera anda em linha reta: tudo cresce a partir do mesmo ponto da
        // tela, escolhido para a porta acabar no meio.
        fuga = {
            x: ((esq + PORTA.x * k) * ZOOM - L * 0.5) / (ZOOM - 1),
            y: ((topo + PORTA.y * k) * ZOOM - A * 0.46) / (ZOOM - 1)
        };
        document.documentElement.style.setProperty('--inicio-topo',
            Math.round((celular ? 0.207 : emPe ? 0.2 : 0.075) * A) + 'px');

        const dpr = Math.min(2, window.devicePixelRatio || 1);
        po.width = Math.round(L * dpr);
        po.height = Math.round(A * dpr);
        tinta.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // ── A poeira na luz da porta ────────────────
    let semente = 11;
    const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
    const GRAOS = Array.from({ length: 64 }, () => Array.from({ length: 6 }, acaso));
    function poeira(t, forca) {
        tinta.clearRect(0, 0, L, A);
        if (forca <= 0) return;
        tinta.fillStyle = '#FFD768';
        for (const q of GRAOS) {
            const v = 0.25 + q[3] * 0.6, X = 60 + q[0] * 1100, Y = 700 - ((q[1] * 430 + t * 9 * v) % 430);
            const longe = Math.hypot((X - 520) / 420, (Y - 520) / 250);
            const a = (0.25 + 0.75 * lim(1.25 - longe)) * (0.3 + 0.7 * Math.abs(Math.sin(t * 1.1 * v + q[5] * 6)));
            tinta.globalAlpha = a * forca;
            tinta.beginPath();
            tinta.arc(esq + (X + Math.sin(t * 0.6 * v + q[4] * 6) * 16) * k, topo + Y * k,
                (0.55 + q[2] * 1.25) * Math.max(1, k / 0.5 * 0.8), 0, 6.3);
            tinta.fill();
        }
        tinta.globalAlpha = 1;
    }

    // ── Um quadro ───────────────────────────────
    const camera = (zoom) => {
        const anda = (e, s) => {
            e.style.transform = `translate(${fuga.x * (1 - s)}px,${fuga.y * (1 - s)}px) scale(${s})`;
        };
        const respira = 1 + 0.02 * Math.sin(relogio * 0.55);
        anda(sala, zoom * respira);
        anda(mesa, Math.pow(zoom, 1.2) * respira);   // a mesa está mais perto: passa mais depressa
    };
    // Cada folha gira na sua dobradiça: a da esquerda é a mesma, espelhada.
    const porta = (e, d) => {
        folhas[0].style.transform = `rotateY(${e}deg) translateX(100%) scaleX(-1)`;
        folhas[1].style.transform = `rotateY(${-d}deg)`;
    };
    const aparece = (e, x, y, s) => {
        if (!e) return;
        e.style.opacity = x;
        e.style.transform = `translateY(${y || 0}px)` + (s ? ` scale(${s})` : '');
    };
    const vaivem = (t, f) => 1.6 * Math.sin(t * 1.7 + f);

    function desenha() {
        const t = relogio, d = relogio - inicioDoModo, p = pecas();
        Bando.desenha(t);
        if (modo === 'abrindo') {
            // Primeiro o salão, saindo do escuro. O nome entra com a primeira
            // nota; a luz da porta pulsa em cada uma.
            const g = d - guitarra, acende = freia(lim(d / 0.34));
            const pulso = NOTAS.reduce((soma, n) => soma + (g > n ? Math.exp(-(g - n) * 7) : 0), 0);
            escuro.style.opacity = 1 - 0.84 * acende - 0.16 * lim((g - NOTAS[0]) / 0.3);
            sala.style.opacity = mesa.style.opacity = lim(d / 0.16);
            po.style.opacity = 1;
            const bal = (forca, volta, dura, f) => forca * Math.exp(-d / dura) * Math.cos(2 * Math.PI * d / volta + f);
            porta(bal(44, 1.05, 0.70, 0.15) + vaivem(t, 0.3) * lim(d - 1), bal(38, 0.98, 0.66, 0.55) + vaivem(t, 1.1) * lim(d - 1));
            brilho.style.opacity = lim(0.5 + 0.2 * Math.exp(-d / 0.9) + 0.4 * pulso);
            camera(1);
            poeira(t, lim((d - 0.2) / 0.4));
            const n = lim((g - NOTAS[0]) / 0.24);
            aparece(p.marca, lim(n * 3), 0, 1 + 0.09 * (1 - freia(n)));
            p.cards.forEach((c, i) => {
                const x = lim((g - NOTAS[1] - 0.05 - i * 0.06) / 0.42);
                aparece(c, lim(x * 2), 58 * (1 - mola(x)));
            });
            const x = lim((g - NOTAS[2] - 0.12) / 0.34);
            aparece(p.ajuda, lim(x * 1.8), 12 * (1 - freia(x)));
            if (p.menu) p.menu.style.opacity = lim((g - NOTAS[2] - 0.12) / 0.3);
            if (g > 1.25) descansa();
        } else if (modo === 'saindo') {
            const u = d - 0.09, abre = lim(u / 0.24), v = lim(u / 0.62), some = lim((d - 0.05) / 0.16);
            const e = u < 0 ? vaivem(t, 0.3) : 98 * mola(abre), f = u < 0 ? vaivem(t, 1.1) : 98 * mola(abre);
            porta(e, f);
            brilho.style.opacity = 0.55 + 0.45 * abre;
            camera(1 / (1 - 0.868 * Math.pow(v, 1.55)));
            veu.style.opacity = 1 - lim((u - 0.06) / 0.34);
            luz.style.opacity = u < 0.62 ? Math.pow(lim((u - 0.34) / 0.25), 1.7) : 1 - suave(lim((u - 0.62) / 0.44));
            poeira(t, 1 - lim((u - 0.1) / 0.25));
            if (naTela()) {
                aparece(p.marca, 1 - lim((d - 0.03) / 0.15));
                p.cards.forEach(c => {
                    if (c === botaoEscolhido) aparece(c, 1 - lim((d - 0.16) / 0.16), 0, 1 - 0.045 * Math.sin(Math.PI * lim((d + 0.05) / 0.20)));
                    else aparece(c, 1 - some, (c === acima ? -14 : 26) * some);   // cada um para o seu lado
                });
                aparece(p.ajuda, 1 - some, 26 * some);
                if (p.menu) p.menu.style.opacity = 1 - some;
            }
            if (u >= 0.60 && trocaDeTela) chegaNaRua();
            if (p.menu && !naTela()) p.menu.style.opacity = lim((u - 0.80) / 0.3);
            if (u >= 1.12) para();
        } else if (modo === 'voltando') {
            const x = lim(d / 0.58), e = 1 - Math.pow(1 - x, 4), g = Math.max(0, d - 0.02);
            const bate = (f, volta) => 100 * Math.exp(-g / 0.42) * Math.cos(2 * Math.PI * g / volta + f) + vaivem(t, f) * lim(g - 1);
            porta(bate(0, 0.86), bate(0.25, 0.80));
            brilho.style.opacity = lim(0.55 + 0.45 * Math.exp(-g / 0.5));
            camera(1 + 2.3 * (1 - e));
            luz.style.opacity = 1 - freia(lim(d / 0.30));
            veu.style.opacity = lim((d - 0.08) / 0.25);
            poeira(t, lim((d - 0.1) / 0.3));
            aparece(p.marca, lim((d - 0.14) / 0.24));
            p.cards.forEach((c, i) => {
                const y = lim((d - 0.16 - i * 0.05) / 0.26);
                aparece(c, y, 22 * (1 - freia(y)));
            });
            const y = lim((d - 0.28) / 0.26);
            aparece(p.ajuda, y, 16 * (1 - freia(y)));
            if (p.menu) p.menu.style.opacity = lim((d - 0.25) / 0.25);
            if (d > 2.2) descansa();
        } else {
            porta(vaivem(t, 0.3), vaivem(t, 1.1));
            brilho.style.opacity = 0.55 + 0.05 * Math.sin(t * 2.3);
            camera(1);
            poeira(t, 1);
        }
    }

    // ── O relógio ───────────────────────────────
    let ultimo = 0;
    function passo(agora) {
        laco = requestAnimationFrame(passo);
        // Para poupar bateria: meio minuto sem ninguém tocar, metade dos
        // quadros; cinco minutos, ou fora do salão, não há o que desenhar.
        const quieto = modo === 'parado' ? agora - ocioso : 0;
        if (quieto > 30000 && agora - ultimo < 30) return;
        if (modo === 'parado' && (!naTela() || quieto > 300000)) return para();
        // Um quadro atrasado (o app voltou do fundo) não pula a animação.
        relogio += Math.min(0.05, Math.max(0, (agora - ultimo) / 1000));
        ultimo = agora;
        desenha();
    }
    function anda() {
        ocioso = performance.now();
        if (laco || REDUCED_MOTION) return;
        ultimo = performance.now();
        laco = requestAnimationFrame(passo);
    }
    function para() {
        cancelAnimationFrame(laco);
        laco = 0;
        if (modo !== 'parado') descansa();
    }
    function comeca(qual) {
        modo = qual;
        inicioDoModo = relogio;
        document.body.classList.toggle('sl-ocupado', qual === 'saindo');
        anda();
    }

    // Fim de uma animação: os estilos voltam a ser os do CSS.
    function descansa() {
        const eraAbertura = modo === 'abrindo' || modo === 'esperando';
        modo = 'parado';
        botaoEscolhido = trocaDeTela = null;
        document.body.classList.remove('sl-ocupado', 'sl-abrindo');
        const p = pecas();
        [p.marca, p.ajuda, ...p.cards].forEach(e => { if (e) e.style.opacity = e.style.transform = ''; });
        if (p.menu) p.menu.style.opacity = '';
        if (raiz) {
            escuro.style.opacity = 0;
            sala.style.opacity = mesa.style.opacity = po.style.opacity = '';
        }
        if (veu) veu.style.opacity = '';
        if (luz) luz.style.opacity = 0;
        if (naTela()) anda();
        // O modo online espera este aviso para oferecer a volta a uma sala.
        if (eraAbertura) document.dispatchEvent(new Event('saloon:inicio'));
    }

    const semPorta = { relogio: 0 };

    // A tela nova sobe devagar, com a cidade terminando de chegar.
    function chegaNaRua() {
        const ir = trocaDeTela;
        trocaDeTela = null;
        document.body.classList.add('sl-na-rua');
        setTimeout(() => document.body.classList.remove('sl-na-rua'), 1300);
        const p = pecas();
        ir();
        // A marca fica até a próxima troca de tela: tirá-la antes repetiria a entrada.
        const nova = document.querySelector('.screen.active');
        if (nova) nova.classList.add('da-rua');
        [p.marca, p.ajuda, ...p.cards].forEach(e => { if (e) e.style.opacity = e.style.transform = ''; });
    }

    return {
        monta,

        // A tela abre no escuro e espera a arte e as letras. O salão entra sem
        // esperar o som, que tem um prazo curto: sem ele, a abertura é muda.
        async abre() {
            monta();
            document.body.classList.add('sl-abrindo');
            const pronto = (i) => (i.decode ? i.decode().catch(() => {}) : null);
            await Promise.race([
                Promise.all([
                    document.fonts ? document.fonts.ready.catch(() => {}) : null,
                    ...(raiz ? [sala.fundo, ...folhas].map(pronto) : []),
                    raiz && Bando.pronto(),
                    window.saloonSplash
                ]),
                new Promise(ok => setTimeout(ok, 2500))
            ]);
            // Um link de sala pode ter levado a pessoa para outra tela.
            if (modo !== 'esperando') return;
            if (REDUCED_MOTION || !raiz || !naTela()) return descansa();
            guitarra = Infinity;
            comeca('abrindo');
            Bando.alguemEntrou();
            // No navegador, o som quase nunca pode tocar antes de um toque.
            const comSom = await AudioManager.preparaAbertura(window.Capacitor ? 450 : 150);
            if (modo !== 'abrindo') return;
            const foi = relogio - inicioDoModo, falta = Math.max(0, SO_O_SALAO - foi);
            guitarra = foi + falta;
            if (comSom) AudioManager.tocaAbertura(falta);
        },
        abrindo: () => modo === 'esperando' || modo === 'abrindo',

        sai(botao, ir) {
            if (modo === 'saindo') return;
            AudioManager.paraAbertura();
            if (REDUCED_MOTION || !raiz || !naTela()) { descansa(); return ir(); }
            const eraAbertura = this.abrindo();
            if (eraAbertura) descansa();
            botaoEscolhido = botao;
            acima = pecas().cards.find(c => c.offsetTop < botao.offsetTop) || null;
            trocaDeTela = ir;
            escuro.style.opacity = 0;
            AudioManager.playSFX('chip');
            AudioManager.playSFX('porta', 0.09);
            comeca('saindo');
        },

        volta(ir) {
            if (REDUCED_MOTION || !raiz || naTela()) { ir(); return descansa(); }
            // A luz da rua cobre a tela antiga e, por baixo dela, já é o salão.
            const velha = document.querySelector('.screen.active');
            AudioManager.playSFX('portaVolta');
            luz.style.transition = 'opacity 0.09s ease-in';
            luz.style.opacity = 1;
            if (velha) { velha.style.transition = 'opacity 0.09s'; velha.style.opacity = 0; }
            document.body.classList.add('sl-ocupado');
            setTimeout(() => {
                luz.style.transition = '';
                if (velha) velha.style.transition = velha.style.opacity = '';
                mede();
                ir();
                if (naTela()) { comeca('voltando'); Bando.alguemEntrou(); desenha(); }
                else descansa();
            }, 95);
        },

        // O salão reaparece sem a porta (fechando o "Como jogar", por exemplo).
        mostra() { if (modo === 'parado') { mede(); anda(); } },

        // Entrar e sair sem a câmera: o salão acende, ou se apaga por cima da
        // cidade, em vez de trocar de uma vez.
        semPorta(saindo) {
            const c = document.body.classList;
            c.remove('sl-apaga', 'sl-acende');
            void document.body.offsetWidth;
            c.add(saindo ? 'sl-apaga' : 'sl-acende');
            clearTimeout(semPorta.relogio);
            semPorta.relogio = setTimeout(() => c.remove('sl-apaga', 'sl-acende'), 380);
        }
    };
})();
