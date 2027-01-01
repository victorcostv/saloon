// ════════════════════════════════════════════
// AULA — o "Como jogar", as expansões e o Modo Party, contados em cenas
// ════════════════════════════════════════════
//
// Uma mesa vista de cima, sempre com os mesmos cinco jogadores. São cinco filmes
// (FILMES): o jogo, uma expansão cada e o Modo Party (os nomes são os do showTutorial).
// Cada toque traz uma frase: a animação dela acontece e espera o próximo
// toque. Uma cena é uma função do tempo: dado o segundo, ela desenha o quadro
// num <canvas>. Por isso dá para parar, voltar e filmar.
//
//   Aula.abre(qual) começa da primeira frase (showTutorial, em app.js)
//   Aula.para()     a tela fechou
//   Aula.vai(n, k)  vai para a frase k da cena n
//
// As medidas são em unidades da mesa: o centro dela é (0, 0) e a borda fica a
// 112. A câmera ([x, y, zoom]) diz que pedaço aparece. As frases e os nomes
// ficam no i18n.js (`aula.cenas` e `aula.expansoes`; as do Modo Party, no
// i18n-telao.js), uma lista por cena, na ordem em que entram.
//
// Quem prefere menos movimento (REDUCED_MOTION) vê o último quadro de cada
// frase, parado.

const Aula = (() => {
    const lim = (v) => Math.min(1, Math.max(0, v));
    const passa = (t, a, b) => lim((t - a) / (b - a));                  // 0 antes de a, 1 depois de b
    const pulso = (t, a, b, r = 0.2) => passa(t, a, a + r) - passa(t, b - r, b);   // sobe em a, desce em b
    const suave = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const freia = (x) => 1 - Math.pow(1 - x, 3);
    const mola = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
    const entre = (a, b, p) => a + (b - a) * p;
    const vaiAte = (a, b, p) => ({ x: entre(a.x, b.x, p), y: entre(a.y, b.y, p) });
    const PI = Math.PI;

    const CREME = '#FFF1D8', SILHUETA = '#2A0B06', LATAO_CLARO = '#E8B86A';
    const LEI = '#3F78B5', FORA = '#C4321F', ARO_LEI = '#4C8FD6', ARO_FORA = '#E2432B', AZUL = '110, 178, 246', VERMELHO = '255, 92, 56', OURO = '255, 206, 110';

    // ── Os cinco da mesa, no sentido do relógio a partir do alto ──
    const GENTE = [
        { look: '13360', lei: true },
        { look: '40250', lei: false },
        { look: '01020', lei: true },
        { look: '15640', lei: false },
        { look: '17010', lei: true }
    ];
    const ANA = 0, BETO = 1, CAIO = 2, DUDA = 3, EVA = 4;
    const pontos = (...l) => l.map(([x, y]) => ({ x, y }));
    const CADEIRA = pontos([0, -150], [122, -46], [76, 122], [-76, 122], [-122, -46]);
    const VAGA = pontos([0, -64], [66, -20], [41, 54], [-41, 54], [-66, -20]);          // a carta de cada um
    const TORTA = [-4, 6, -5, 5, -6].map(g => g * PI / 180);
    const TUDO = [0, -9, 1];                                                            // a câmera com a mesa inteira
    const estrelaDe = (i) => ({ x: CADEIRA[i].x + (i === BETO ? -23 : 23), y: CADEIRA[i].y - 22 });

    let tela, c, L = 0, A = 0, dpr = 1, un = 1;
    let topo = 0;                                                       // altura do papel com a frase, no alto da tela
    let vida = 0;                                                       // relógio que não para: o que fica pulsando enquanto se lê
    const pulsa = (veloz = 4, fase = 0) => 0.5 + 0.5 * Math.sin(vida * veloz + fase);
    const arte = {};
    let artePronta = null, idiomaDaArte = '';
    const textos = () => I18N[LANG].aula || I18N.pt.aula;
    const t18 = (chave) => t(chave);                                    // nas cenas, `t` é o tempo

    // ── As peças, desenhadas uma vez e reaproveitadas em todo quadro ──
    function folha(larg, alt, k, desenho) {
        const f = document.createElement('canvas');
        f.width = Math.round(larg * k);
        f.height = Math.round(alt * k);
        const x = f.getContext('2d');
        x.scale(k, k);
        x.translate(larg / 2, alt / 2);
        desenho(x);
        return f;
    }
    const foto = (src) => new Promise((ok, falha) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = falha;
        i.src = src;
    });
    const doSVG = (texto, larg = 300, alt = larg) => {
        const xmlns = texto.includes('xmlns=') ? '' : 'xmlns="http://www.w3.org/2000/svg" ';
        const svg = texto.slice(texto.indexOf('<svg'), texto.lastIndexOf('</svg>') + 6)
            .replace('<svg ', `<svg ${xmlns}width="${larg}" height="${alt}" `);
        return foto('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    };
    function caixa(x, l, a, r) {
        x.beginPath();
        x.moveTo(-l / 2 + r, -a / 2);
        x.arcTo(l / 2, -a / 2, l / 2, a / 2, r);
        x.arcTo(l / 2, a / 2, -l / 2, a / 2, r);
        x.arcTo(-l / 2, a / 2, -l / 2, -a / 2, r);
        x.arcTo(-l / 2, -a / 2, l / 2, -a / 2, r);
        x.closePath();
    }
    const roda = (x, px, py, r) => { x.beginPath(); x.arc(px, py, r, 0, 2 * PI); };
    const sombra = (x, cor, borrao, y) => { x.shadowColor = cor; x.shadowBlur = borrao; x.shadowOffsetY = y; };
    function sorteio(semente) { return () => (semente = (semente * 16807) % 2147483647) / 2147483647; }

    // O assoalho, em tábuas de pé, bem escuro.
    function assoalho() {
        const acaso = sorteio(11), tons = ['#4A1508', '#431206', '#511909', '#3E1005', '#4C1608'];
        return folha(1000, 640, 1.6, (x) => {
            for (let i = -15; i <= 15; i++) {
                x.fillStyle = tons[Math.floor(acaso() * tons.length)];
                x.fillRect(i * 34, -320, 34.5, 640);
                x.fillStyle = 'rgba(16, 3, 1, 0.75)';
                x.fillRect(i * 34 - 0.8, -320, 1.6, 640);
                x.fillStyle = 'rgba(255, 150, 80, 0.07)';
                x.fillRect(i * 34 + 0.8, -320, 0.9, 640);
                for (let y = -320 + acaso() * 200; y < 320; y += 150 + acaso() * 120) {
                    x.fillStyle = 'rgba(16, 3, 1, 0.7)';
                    x.fillRect(i * 34, y, 34, 1.5);
                    for (const [a, b] of [[6, -6], [28, -6], [6, 7], [28, 7]]) { roda(x, i * 34 + a, y + b, 1.1); x.fill(); }
                }
                x.strokeStyle = 'rgba(16, 3, 1, 0.28)';
                x.lineWidth = 0.8;
                for (let v = 0; v < 7; v++) {
                    const px = i * 34 + 5 + acaso() * 24, y0 = -320 + acaso() * 560, h = 40 + acaso() * 90;
                    x.beginPath(); x.moveTo(px, y0); x.bezierCurveTo(px + 2, y0 + h * 0.3, px - 2, y0 + h * 0.7, px, y0 + h); x.stroke();
                }
            }
        });
    }

    function mesa() {
        const acaso = sorteio(5);
        return folha(290, 290, 5, (x) => {
            // a sombra no chão e a borda
            sombra(x, 'rgba(8, 1, 0, 0.9)', 80, 40);
            x.fillStyle = '#1C0502';
            roda(x, 0, 0, 112); x.fill();
            sombra(x, 'transparent', 0, 0);
            const b = x.createLinearGradient(0, -112, 0, 112);
            b.addColorStop(0, '#8A2D10'); b.addColorStop(0.5, '#5A1808'); b.addColorStop(1, '#360D05');
            x.fillStyle = b;
            roda(x, 0, 0, 110.6); x.fill();
            x.strokeStyle = 'rgba(255, 160, 84, 0.6)'; x.lineWidth = 1;
            x.beginPath(); x.arc(0, 0, 109.4, PI * 1.05, PI * 1.95); x.stroke();
            // o tampo, de tábuas
            x.save();
            roda(x, 0, 0, 100); x.clip();
            const tons = ['#D9541B', '#CC4715', '#DE5B20', '#C94414', '#D85019', '#C74012', '#DB571D', '#CE4A16'];
            for (let i = 0; i < 8; i++) {
                const y0 = -100 + i * 25;
                x.fillStyle = tons[i];
                x.fillRect(-100, y0, 200, 25.5);
                for (let v = 0; v < 5; v++) {
                    const y = y0 + 3 + acaso() * 19, x0 = -100 + acaso() * 150, w = 24 + acaso() * 70;
                    x.strokeStyle = acaso() < 0.65 ? 'rgba(122, 32, 8, 0.3)' : 'rgba(255, 150, 80, 0.22)';
                    x.lineWidth = 0.5 + acaso() * 0.6;
                    x.beginPath(); x.moveTo(x0, y);
                    x.bezierCurveTo(x0 + w * 0.3, y - 2 + acaso() * 4, x0 + w * 0.7, y - 2 + acaso() * 4, x0 + w, y);
                    x.stroke();
                }
                x.fillStyle = 'rgba(96, 22, 5, 0.85)';
                x.fillRect(-100, y0 - 0.7, 200, 1.4);
                x.fillStyle = 'rgba(255, 160, 90, 0.25)';
                x.fillRect(-100, y0 + 0.7, 200, 0.6);
                // uma emenda em cada tábua, com os pregos
                const e = -60 + acaso() * 120;
                x.fillStyle = 'rgba(96, 22, 5, 0.8)';
                x.fillRect(e, y0, 1.1, 25);
                for (const [px, py] of [[-4, 6], [-4, 19], [5, 6], [5, 19]]) { roda(x, e + px, y0 + py, 0.9); x.fill(); }
            }
            const luz = x.createRadialGradient(-14, -30, 6, 0, 0, 104);
            luz.addColorStop(0, 'rgba(255, 190, 96, 0.4)'); luz.addColorStop(0.5, 'rgba(255, 140, 50, 0.08)'); luz.addColorStop(1, 'rgba(46, 10, 3, 0.55)');
            x.fillStyle = luz;
            x.fillRect(-100, -100, 200, 200);
            x.restore();
            x.strokeStyle = SILHUETA; x.lineWidth = 2.2;
            roda(x, 0, 0, 100); x.stroke();
        });
    }

    // `dupla`: [rótulo, nome] na caixinha de baixo (o parceiro, na carta dos fora
    // da lei; quem o Delegado e o Escrivão conhecem, nas deles). `corDupla` é a
    // cor da caixinha, se não for a do time.
    function carta(moldura, naipe, nome, cor, dupla, corDupla = cor) {
        return folha(58, 78, 11, (x) => {
            sombra(x, 'rgba(24, 5, 2, 0.55)', 34, 18);
            x.fillStyle = CREME;
            caixa(x, 44, 61.6, 3.4); x.fill();
            sombra(x, 'transparent', 0, 0);
            x.save();
            caixa(x, 44, 61.6, 3.4); x.clip();
            x.drawImage(moldura, -22, -30.8, 44, 61.6);
            x.restore();
            if (!naipe) return;
            if (dupla) x.drawImage(naipe, -8, -23.5, 16, 16); else x.drawImage(naipe, -9.5, -20, 19, 19);
            // o nome do time, em até duas linhas
            const palavras = nome.toUpperCase().split(' ');
            const linhas = palavras.length > 1 ? [palavras[0], palavras.slice(1).join(' ')] : palavras;
            let t = 7.8;
            const fonte = () => { x.font = `700 ${t}px "Barlow Condensed", sans-serif`; };
            fonte();
            while (t > 4 && Math.max(...linhas.map(l => x.measureText(l).width)) > 31) { t -= 0.2; fonte(); }
            x.fillStyle = cor;
            x.textAlign = 'center';
            const y = dupla ? (linhas.length > 1 ? 0.2 : 4) : linhas.length > 1 ? 8 : 11.5;
            linhas.forEach((l, i) => x.fillText(l, 0, y + i * t * 1.02));
            if (!dupla) return;
            x.save();
            x.translate(0, 18);
            const larga = dupla[1].length > 7 ? 32 : 26;
            x.fillStyle = corDupla; caixa(x, larga, 14.4, 2.6); x.fill();
            x.fillStyle = CREME;
            x.font = '700 4.1px "Barlow Condensed", sans-serif';
            x.fillText(dupla[0].toUpperCase(), 0, -2.3, larga - 3);
            x.font = '700 7.6px "Barlow Condensed", sans-serif';
            x.fillText(dupla[1].toUpperCase(), 0, 5, larga - 3);
            x.restore();
        });
    }
    const ficha = (img) => folha(48, 48, 9, (x) => {
        sombra(x, 'rgba(24, 5, 2, 0.6)', 24, 13);
        x.fillStyle = SILHUETA;
        roda(x, 0, 0, 17.4); x.fill();
        sombra(x, 'transparent', 0, 0);
        x.drawImage(img, -17, -17, 34, 34);
    });
    // O ícone de uma expansão, redondo.
    const medalha = (img) => folha(80, 80, 6, (x) => {
        sombra(x, 'rgba(16, 3, 1, 0.75)', 34, 18);
        x.fillStyle = SILHUETA;
        roda(x, 0, 0, 30.6); x.fill();
        sombra(x, 'transparent', 0, 0);
        roda(x, 0, 0, 30.4); x.clip();
        x.drawImage(img, -30.4, -30.4, 60.8, 60.8);
    });
    const estrela = (img) => folha(40, 40, 9, (x) => { sombra(x, 'rgba(24, 5, 2, 0.7)', 16, 8); x.drawImage(img, -15.5, -15.5, 31, 31); });
    async function retrato(look) {
        const cara = document.createElement('canvas');
        cara.width = cara.height = 420;
        await Personagem.pinta(cara, look);
        return folha(72, 72, 7, (x) => {
            sombra(x, 'rgba(10, 2, 0, 0.75)', 26, 18);
            x.fillStyle = SILHUETA;
            roda(x, 0, 0, 30.4); x.fill();
            sombra(x, 'transparent', 0, 0);
            roda(x, 0, 0, 28.4); x.clip();
            x.drawImage(cara, -28.4, -28.4, 56.8, 56.8);
        });
    }

    // As cartas levam o nome do time: refaz se o idioma mudar.
    function prepara() {
        if (artePronta && idiomaDaArte === LANG) return artePronta;
        idiomaDaArte = LANG;
        return (artePronta = (async () => {
            const [verso, frenteLei, frenteFora, naipeLei, naipeFora, astro, ...f] = await Promise.all([
                foto('images/card-back.jpg'), foto('images/card-front-law.jpg'), foto('images/card-front-outlaw.jpg'),
                doSVG(suitSVG('LAW')), doSVG(suitSVG('OUTLAW')), doSVG(suitStar(LATAO_CLARO, SILHUETA)),
                ...['lei', 'fora', 'vazia', 'estrela'].map(x => doSVG(_fichaSVG(x)))]);
            if (document.fonts) await Promise.all(['700 20px "Barlow Condensed"', '400 20px "Ultra"'].map(x => document.fonts.load(x).catch(() => {})));
            arte.chao = arte.chao || assoalho();
            arte.mesa = arte.mesa || mesa();
            Object.assign(arte, { frenteLei, frenteFora, naipeLei, naipeFora });
            arte.verso = carta(verso);
            arte.lei = carta(frenteLei, naipeLei, t('role_law'), LEI);
            for (const [i, par] of [[BETO, DUDA], [DUDA, BETO]]) arte['fora' + i] = carta(frenteFora, naipeFora, t('role_outlaw'), FORA, [textos().dupla, textos().nomes[par]]);
            ['lei', 'fora', 'vazia', 'estrela'].forEach((x, i) => { arte['f-' + x] = ficha(f[i]); });
            arte.xerife = estrela(astro);
            arte.caras = arte.caras || await Promise.all(GENTE.map(g => retrato(g.look)));
        })().catch(e => { artePronta = null; throw e; }));
    }

    // Só para as expansões: as cartas dos personagens, o revólver e o tiro.
    let extrasProntos = null, idiomaDosExtras = '';
    function preparaExtras() {
        if (extrasProntos && idiomaDosExtras === LANG) return extrasProntos;
        idiomaDosExtras = LANG;
        return (extrasProntos = (async () => {
            const [delegado, chefe, escrivao, falsificador, arma, clarao, distintivo] = await Promise.all([
                ...['DELEGADO', 'BOSS', 'ESCRIVAO', 'FALSIFICADOR'].map(x => doSVG(suitSVG(x))),
                doSVG(revolverSVG(CONTORNO_DA_ARMA), 1005, 630), doSVG(CLARAO_DO_TIRO, 420),
                foto('images/extras/distintivo.svg')]);
            const n = textos().nomes, x = textos().expansoes;
            arte.delegado = carta(arte.frenteLei, delegado, t('role_delegado'), LEI);
            arte.delegadoSabe = carta(arte.frenteLei, delegado, t('role_delegado'), LEI, [t('role_outlaw'), n[DUDA]], FORA);
            arte.delegadoChefe = carta(arte.frenteLei, delegado, t('role_delegado'), LEI, [t('role_outlaw'), n[BETO]], FORA);
            arte.chefe = carta(arte.frenteFora, chefe, t('role_boss'), FORA);
            arte.escrivao = carta(arte.frenteLei, escrivao, t('role_escrivao'), LEI);
            arte.escrivaoSabe = carta(arte.frenteLei, escrivao, t('role_escrivao'), LEI, [x.doisNomes, `${n[EVA]} · ${n[DUDA]}`]);
            arte.falsificador = carta(arte.frenteFora, falsificador, t('role_falsificador'), FORA);
            arte.foraSo = carta(arte.frenteFora, arte.naipeFora, t('role_outlaw'), FORA);
            arte.arma = folha(1100, 730, 1, (y) => { sombra(y, 'rgba(24, 5, 2, 0.55)', 26, 16); y.drawImage(arma, -502.5, -315, 1005, 630); });
            arte.clarao = clarao;
            arte.distintivo = medalha(distintivo);
        })().catch(e => { extrasProntos = null; throw e; }));
    }

    // Só para o Modo Party: a cidade que aparece no telão, o QR code (o do site) e o
    // ícone do app.
    let partyPronto = null;
    function preparaParty() {
        return (partyPronto = partyPronto || (async () => {
            const [cidade, icone] = await Promise.all([foto('images/extras/telao.jpg'), foto('images/icon.png')]);
            const qr = qrcode(0, 'M');
            qr.addData('https://saloongame.com.br/');
            qr.make();
            const n = qr.getModuleCount();
            arte.qr = folha(n + 6, n + 6, 12, (x) => {
                x.fillStyle = CREME;
                caixa(x, n + 6, n + 6, 3); x.fill();
                x.fillStyle = SILHUETA;
                for (let l = 0; l < n; l++) for (let k = 0; k < n; k++) if (qr.isDark(l, k)) x.fillRect(k - n / 2, l - n / 2, 1.03, 1.03);
            });
            arte.icone = folha(100, 100, 5, (x) => { caixa(x, 100, 100, 22); x.clip(); x.drawImage(icone, -50, -50, 100, 100); });
            arte.cidade = cidade;
        })().catch(e => { partyPronto = null; throw e; }));
    }

    // ── O que se desenha em cada quadro ──
    function poe(img, x, y, l, a, { giro = 0, ex = 1, ey = 1, alfa = 1 } = {}) {
        if (alfa <= 0.004 || !ex || !ey) return;
        c.save();
        c.globalAlpha *= Math.min(1, alfa);
        c.translate(x, y);
        if (giro) c.rotate(giro);
        c.scale(ex, ey);
        c.drawImage(img, -l / 2, -a / 2, l, a);
        c.restore();
    }
    function halo(x, y, r, rgb, a) {
        if (a <= 0.004) return;
        const g = c.createRadialGradient(x, y, r * 0.25, x, y, r);
        g.addColorStop(0, `rgba(${rgb}, ${0.8 * Math.min(1, a)})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
        c.fillStyle = g;
        roda(c, x, y, r); c.fill();
    }
    // `vira`: 0 mostra o verso, 1 a frente; no meio, a carta fica de lado.
    function poeCarta(i, x, y, { giro = 0, vira = 0, s = 1, alfa = 1, brilho = 0 } = {}) {
        poeFace(arte[GENTE[i].lei ? 'lei' : 'fora' + i], x, y, { giro, vira, s, alfa, brilho });
    }
    // Qualquer carta: `frente` é a face, `verso` o que se vê antes de virar.
    function poeFace(frente, x, y, { verso = arte.verso, giro = 0, vira = 0, s = 1, alfa = 1, brilho = 0 } = {}) {
        const lado = Math.cos(PI * vira), k = s * 1.08 * (1 + 0.07 * brilho);
        poe(lado > 0 ? verso : frente, x, y - Math.sin(PI * vira) * 9, 58, 78,
            { giro, ex: k * Math.max(0.02, Math.abs(lado)), ey: k * (1 + 0.06 * Math.sin(PI * vira)), alfa });
    }
    // De uma face para a outra (vira de 0 a 1), com o número na ficha de couro.
    function poeFicha(x, y, r, de, { para = de, vira = 0, n = '', alfa = 1, apaga = 0 } = {}) {
        const k = Math.cos(PI * vira), tipo = k > 0 ? de : para, e = r / 17, alto = Math.sin(PI * vira) * 8;
        poe(arte['f-' + tipo], x, y - alto, 48, 48, { ex: e * Math.max(0.03, Math.abs(k)), ey: e, alfa });
        if (n !== '' && tipo === 'vazia' && Math.abs(k) > 0.05) {
            c.save();
            c.globalAlpha *= alfa;
            c.translate(x, y - alto);
            c.scale(Math.abs(k), 1);
            letra(String(n), 0, r * 0.32, r * 0.92, CREME, 'Ultra');
            c.restore();
        }
        if (apaga > 0) { c.fillStyle = `rgba(48, 11, 4, ${0.62 * apaga * alfa})`; roda(c, x, y, r + 0.4); c.fill(); }
    }
    function letra(texto, x, y, tam, cor, familia = 'Barlow Condensed', contorno, grosso = 0.16) {
        c.font = `${familia === 'Ultra' ? 400 : 700} ${tam}px "${familia}", sans-serif`;
        c.textAlign = 'center';
        if (contorno) {
            c.lineJoin = 'round';
            c.strokeStyle = contorno;
            c.lineWidth = tam * grosso;
            c.strokeText(texto, x, y);
        }
        c.fillStyle = cor;
        c.fillText(texto, x, y);
    }
    // Uma pessoa: o retrato, o aro (a cor do time, que só quem assiste vê) e o
    // nome. `em` é o lugar, se não for a cadeira dela; `lado` -1 olha para a
    // esquerda (nas expansões, quem senta à direita olha para a mesa).
    const olhar = (i) => (filme !== 'GENERAL' && (i === BETO || i === CAIO) ? -1 : 1);
    function pessoa(i, { s = 1, apaga = 0, aro = 1, luz = 0, dy = 0, em = CADEIRA[i], lado = olhar(i), treme = 0 } = {}) {
        if (s <= 0.01) return;
        const { x, y } = em, nome = textos().nomes[i].toUpperCase();
        c.save();
        c.translate(x + treme, y + dy);
        c.scale(s, s);
        halo(0, 0, 50, OURO, luz);
        poe(arte.caras[i], 0, 0, 72, 72, { ex: lado });
        c.lineWidth = 3.4;
        c.strokeStyle = CREME;
        roda(c, 0, 0, 28.8); c.stroke();
        if (aro > 0) {
            c.save();
            c.globalAlpha *= aro;
            c.strokeStyle = GENTE[i].lei ? ARO_LEI : ARO_FORA;
            roda(c, 0, 0, 28.8); c.stroke();
            c.restore();
        }
        const escuro = `rgba(34, 8, 3, ${0.66 * apaga})`;
        if (apaga > 0) { c.fillStyle = escuro; roda(c, 0, 0, 30.6); c.fill(); }
        c.font = '700 11.5px "Barlow Condensed", sans-serif';
        const l = c.measureText(nome).width + 14;
        c.save();
        c.translate(0, 32);
        c.fillStyle = 'rgba(16, 3, 1, 0.45)'; c.translate(0, 1.4); caixa(c, l, 14.6, 7.3); c.fill();
        c.fillStyle = CREME; c.translate(0, -1.4); caixa(c, l, 14.6, 7.3); c.fill();
        letra(nome, 0, 4, 11.5, SILHUETA);
        if (apaga > 0) { c.fillStyle = escuro; caixa(c, l, 14.6, 7.3); c.fill(); }
        c.restore();
        c.restore();
    }
    function xis(x, y, r, cor, grosso) {
        c.strokeStyle = cor; c.lineWidth = grosso; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke();
    }
    // O balão sai da cabeça da pessoa, para onde há espaço. 'olho' desenha um
    // olho; o resto é texto.
    function balao(i, texto, p, cor = CREME, tinta = SILHUETA) {
        if (p <= 0) return;
        const direita = i === BETO || i === DUDA ? -1 : 1;
        balaoEm(CADEIRA[i].x + direita * (i === ANA ? 37 : 27), CADEIRA[i].y - (i === ANA ? 16 : 37), direita, texto, p, cor, tinta);
    }
    function balaoEm(x, y, direita, texto, p, cor = CREME, tinta = SILHUETA) {
        if (p <= 0) return;
        const m = mola(p);
        c.save();
        c.translate(x, y); c.scale(m, m);
        c.fillStyle = 'rgba(16, 3, 1, 0.45)'; c.translate(0, 1.8); caixa(c, 28, 24, 9); c.fill(); c.translate(0, -1.8);
        c.fillStyle = cor;
        c.beginPath(); c.moveTo(-direita * 2, 8); c.lineTo(-direita * 12, 8); c.lineTo(-direita * 12, 18.5); c.closePath(); c.fill();
        caixa(c, 28, 24, 9); c.fill();
        if (texto === 'olho') {
            c.fillStyle = tinta;
            c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(0, -11, 10, 0); c.quadraticCurveTo(0, 11, -10, 0); c.fill();
            c.fillStyle = cor; roda(c, 0, 0, 3.9); c.fill();
            c.fillStyle = tinta; roda(c, 0, 0, 2); c.fill();
        } else letra(texto, 0, texto === '?' ? 6.8 : 3.4, 19, tinta, 'Ultra');
        c.restore();
    }
    // Alguém fala (a Ana, dizendo quem vai): cada parte aparece na sua vez.
    function fala(partes, p, quanto, i = ANA) {
        if (p <= 0) return;
        const m = freia(p), x = CADEIRA[i].x, y = CADEIRA[i].y - (i === EVA ? 30 : 0);
        c.save();
        c.font = '700 18px "Barlow Condensed", sans-serif';
        const larguras = partes.map(q => c.measureText(q).width), total = larguras.reduce((a, b) => a + b, 0), k = Math.min(1, 92 / total), l = total * k + 18;
        c.translate(x + 40, y + 4); c.scale(m, m); c.translate(l / 2, 0);
        c.fillStyle = 'rgba(16, 3, 1, 0.45)'; c.translate(0, 1.8); caixa(c, l, 30, 11); c.fill(); c.translate(0, -1.8);
        c.fillStyle = CREME;
        c.beginPath(); c.moveTo(-l / 2 + 3, -7); c.lineTo(-l / 2 - 9, 1); c.lineTo(-l / 2 + 3, 7); c.closePath(); c.fill();
        caixa(c, l, 30, 11); c.fill();
        c.scale(k, k);
        c.fillStyle = SILHUETA;
        c.textAlign = 'left';
        let px = -total / 2;
        partes.forEach((q, i) => { c.save(); c.globalAlpha *= quanto[i]; c.fillText(q, px, 6.3); c.restore(); px += larguras[i]; });
        c.restore();
    }
    function carimbo(texto, x, y, tam, p, contorno, cabe = 176) {
        if (p <= 0) return;
        const e = 1 + 0.9 * Math.pow(1 - lim(p / 0.55), 2) + 0.05 * Math.sin(lim((p - 0.55) / 0.45) * PI);
        c.save();
        c.globalAlpha *= lim(p * 4);
        c.translate(x, y); c.rotate(-7 * PI / 180); c.scale(e, e);
        c.font = `400 ${tam}px "Ultra", serif`;
        const k = Math.min(1, cabe / c.measureText(texto).width);
        c.scale(k, k);
        letra(texto, 0, tam * 0.06, tam, SILHUETA, 'Ultra', SILHUETA, 0.36);
        letra(texto, 0, 0, tam, CREME, 'Ultra', contorno, 0.18);
        c.restore();
    }
    function tracejado(a, b, p, cor) {
        if (p <= 0) return;
        const ate = vaiAte(a, b, p);
        c.save();
        c.lineCap = 'round';
        c.setLineDash([5, 6.5]);
        c.lineDashOffset = -vida * 14;
        for (const [k, l] of [[SILHUETA, 5.6], [cor, 3]]) {
            c.strokeStyle = k; c.lineWidth = l;
            c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(ate.x, ate.y); c.stroke();
        }
        c.restore();
    }

    // ── As peças das expansões ──
    // O revólver na mão de alguém: (x, y) é a mão. `lado` -1 aponta para a
    // esquerda; `giro`, em graus, baixa o cano.
    const ALTO_DA_ARMA = 630 / 1005, MAO = { x: 0.17, y: 0.72 }, BOCA = { x: 0.97, y: 0.2 };
    function revolver(x, y, larg, { lado = 1, giro = 0, alfa = 1, meio = MAO } = {}) {
        if (alfa <= 0.004) return;
        const k = larg / 1005;
        c.save();
        c.globalAlpha *= Math.min(1, alfa);
        c.translate(x, y); c.scale(lado, 1); c.rotate(giro * PI / 180);
        c.drawImage(arte.arma, -47.5 * k - larg * meio.x, -50 * k - larg * ALTO_DA_ARMA * meio.y, 1100 * k, 730 * k);
        c.restore();
    }
    // Onde está a boca do cano (ou outro ponto da arma) de quem segura em (x, y).
    function pontoDaArma(x, y, larg, lado, giro, onde = BOCA) {
        const g = giro * PI / 180, dx = larg * (onde.x - MAO.x), dy = larg * ALTO_DA_ARMA * (onde.y - MAO.y);
        return { x: x + lado * (dx * Math.cos(g) - dy * Math.sin(g)), y: y + dx * Math.sin(g) + dy * Math.cos(g) };
    }
    const coice = (t, t0) => (t < t0 ? 0 : t < t0 + 0.09 ? passa(t, t0, t0 + 0.09) : 1 - freia(passa(t, t0 + 0.09, t0 + 0.55)));
    // O tiro que sai em t0: o clarão, e a fumaça que sobe da boca do cano.
    function tiro(t, t0, x, y, r) {
        const p = (t - t0) / 0.36, f = (t - t0 - 0.12) / 1.5;
        if (f > 0 && f < 1) for (let k = 0; k < 3; k++) {
            const q = lim(f * 1.25 - k * 0.12);
            if (q > 0 && q < 1) { c.fillStyle = `rgba(246, 221, 180, ${0.5 * Math.sin(PI * q)})`; roda(c, x + Math.sin(q * 5 + k * 2) * 5, y - 6 - q * 34, (3 + 7 * q) * r / 22); c.fill(); }
        }
        if (p <= 0 || p >= 1) return;
        const e = p < 0.35 ? entre(0.25, 1.12, p / 0.35) : 1, a = 1 - passa(p, 0.7, 1);
        halo(x, y, r * 3, OURO, a);
        poe(arte.clarao, x, y, 2 * r, 2 * r, { ex: e, ey: e, giro: entre(-0.24, 0.08, lim(p / 0.35)), alfa: a });
    }
    // Um botão do jogo (atirar, abaixar a arma), com a letra do tamanho que couber.
    function botao(x, y, texto, cor, p, { alfa = 1, brilha = 0 } = {}) {
        if (p <= 0 || alfa <= 0.004) return;
        const l = 86, a = 19, e = mola(p) * (1 + 0.07 * brilha);
        c.save();
        c.globalAlpha *= alfa;
        halo(x, y, 52, OURO, brilha * (0.45 + 0.3 * pulsa()));
        c.translate(x, y); c.scale(e, e);
        c.fillStyle = 'rgba(16, 3, 1, 0.5)'; c.translate(0, 1.8); caixa(c, l, a, 5.5); c.fill(); c.translate(0, -1.8);
        c.fillStyle = cor; caixa(c, l, a, 5.5); c.fill();
        c.strokeStyle = LATAO_CLARO; c.lineWidth = 1.1; c.stroke();
        c.font = '700 10.5px "Barlow Condensed", sans-serif';
        letra(texto, 0, 3.6, 10.5 * Math.min(1, (l - 8) / c.measureText(texto).width), CREME);
        c.restore();
    }
    // Os dois escolheram igual (=) ou diferente (≠)?
    function sinal(x, y, igual, p, alfa = 1) {
        if (p <= 0 || alfa <= 0.004) return;
        const e = mola(p);
        c.save();
        c.globalAlpha *= alfa;
        c.translate(x, y); c.scale(e, e);
        c.fillStyle = 'rgba(16, 3, 1, 0.5)'; roda(c, 0, 1.8, 14); c.fill();
        c.fillStyle = igual ? CREME : FORA; roda(c, 0, 0, 14); c.fill();
        c.strokeStyle = SILHUETA; c.lineWidth = 1.6; c.stroke();
        c.strokeStyle = igual ? SILHUETA : CREME; c.lineWidth = 3.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-6, -3.4); c.lineTo(6, -3.4); c.moveTo(-6, 3.4); c.lineTo(6, 3.4);
        if (!igual) { c.moveTo(-4.4, 8.4); c.lineTo(4.4, -8.4); }
        c.stroke();
        c.restore();
    }
    // O furo de bala na carta: escuro, com a beira rasgada e as trincas.
    function buraco(x, y, r, a) {
        c.save();
        c.globalAlpha *= a;
        c.translate(x, y);
        c.fillStyle = SILHUETA;
        for (const [g, k] of [[0.3, 2.7], [1.35, 2.1], [2.5, 2.9], [3.6, 2.2], [4.6, 2.8], [5.6, 2.1]]) {
            c.beginPath(); c.moveTo(Math.cos(g - 0.32) * r, Math.sin(g - 0.32) * r); c.lineTo(Math.cos(g + 0.08) * r * k, Math.sin(g + 0.08) * r * k); c.lineTo(Math.cos(g + 0.32) * r, Math.sin(g + 0.32) * r); c.fill();
        }
        roda(c, 0, 0, r * 1.18); c.fill();
        c.fillStyle = '#8A2D10'; roda(c, 0, 0, r * 0.98); c.fill();
        c.fillStyle = '#120302'; roda(c, r * 0.08, r * 0.1, r * 0.8); c.fill();
        c.restore();
    }
    function mira(x, y, r, a) {
        if (a <= 0.004) return;
        c.save();
        c.globalAlpha *= a;
        c.translate(x, y); c.rotate(vida * 0.5); c.lineCap = 'round';
        for (const [cor, l] of [[SILHUETA, 7], [ARO_FORA, 3.6]]) {
            c.strokeStyle = cor; c.lineWidth = l;
            roda(c, 0, 0, r); c.stroke();
            c.beginPath();
            for (let k = 0; k < 4; k++) { const g = k * PI / 2; c.moveTo(Math.cos(g) * r * 0.62, Math.sin(g) * r * 0.62); c.lineTo(Math.cos(g) * r * 1.3, Math.sin(g) * r * 1.3); }
            c.stroke();
        }
        c.restore();
    }

    // ── O duelo, cara a cara no meio da mesa ──
    const PALCO = [0, 20, 1.22], ESQUERDA = { x: -67, y: -10 }, DIREITA = { x: 67, y: -10 };
    // Alguém que não duela. Com os dois no palco (`p` de 0 a 1), quase some; a
    // Ana, que o papel da frase cortaria, some de vez.
    function aoFundo(i, p, mais = {}) {
        c.save();
        c.globalAlpha *= 1 - p * (i === ANA ? 1 : 0.62);
        pessoa(i, { aro: 0, ...mais });
        c.restore();
    }
    // Quem duela: `giro` é o cano (0 aponta, 50 abaixado), `tiros` quando atira.
    function duelista(t, i, em, lado, { s = 1.5, giro = 0, arma = 1, tiros = [], cara = lado, ...resto } = {}) {
        const c1 = Math.max(0, ...tiros.map(t0 => coice(t, t0))), g = giro - 21 * c1;
        const lugar = { x: em.x - lado * 6 * c1, y: em.y }, mao = { x: lugar.x + lado * 1 * s, y: lugar.y + 15 * s }, larg = 48 * s;
        pessoa(i, { ...resto, s, em: lugar, lado: cara });
        revolver(mao.x, mao.y, larg, { lado, giro: g, alfa: arma });
        const b = pontoDaArma(mao.x, mao.y, larg, lado, g);
        tiros.forEach(t0 => tiro(t, t0, b.x + lado * 6, b.y, 21));
    }
    // Os dois botões embaixo de quem duela. Ficam na dúvida até `decide`; aí o
    // escolhido ('lei' é abaixar, 'fora' é atirar) brilha e o outro some.
    function escolhas(t, em, escolha, { nasce, decide, some }) {
        const p = passa(t, nasce, nasce + 0.35), d = passa(t, decide, decide + 0.25), alfa = 1 - passa(t, some, some + 0.25);
        const duvida = passa(t, nasce + 0.4, nasce + 0.6) * (1 - passa(t, decide - 0.25, decide));
        [['lei', t18('lower_gun')], ['fora', t18('shoot')]].forEach(([q, texto], k) => {
            const pula = duvida * Math.max(0, Math.sin(vida * 4.6 + k * PI + (em.x > 0 ? 1.4 : 0))) * 3.5;
            botao(em.x, em.y + 77 + k * 23 - pula, texto, q === 'lei' ? LEI : FORA, p, { alfa: alfa * (q === escolha ? 1 : 1 - 0.86 * d), brilha: q === escolha ? d * (1 - passa(t, some - 0.1, some + 0.1)) : 0 });
        });
    }
    // A carta de quem foi desafiado vai para o meio e vira: só quem desafiou vê.
    function cartaRevelada(t, frente, de, t0) {
        const p = freia(passa(t, t0, t0 + 0.6));
        if (p <= 0) return;
        const pos = vaiAte({ x: de.x, y: de.y + 24 }, { x: 0, y: 92 }, p), v = suave(passa(t, t0 + 0.75, t0 + 1.25));
        halo(pos.x, pos.y, 62, frente === arte.lei ? AZUL : VERMELHO, passa(v, 0.5, 1) * (0.55 + 0.35 * pulsa()));
        poeFace(frente, pos.x, pos.y, { giro: entre(0.5, -0.04, p), vira: v, s: entre(0.5, 1.12, p), alfa: lim(p * 4) });
    }

    // ── A câmera ──
    // Pontos [segundo, x, y, zoom]; entre um e outro ela anda macio.
    function camera(t, pontos) {
        let a = pontos[0], b = a;
        for (const p of pontos) { if (p[0] <= t) a = b = p; else { b = p; break; } }
        const q = a === b ? 1 : suave(passa(t, a[0], b[0]));
        const z = un * a[3] * Math.pow(b[3] / a[3], q);
        c.translate(L / 2, (topo + A) / 2);
        c.scale(z, z);
        c.translate(-entre(a[1], b[1], q), -entre(a[2], b[2], q));
    }
    // O chão e a mesa. Fora do centro da luz, a sala escurece.
    function sala() {
        c.drawImage(arte.chao, -500, -320, 1000, 640);
        const g = c.createRadialGradient(0, -9, 60, 0, -9, Math.max(250, 0.62 * L / un));
        g.addColorStop(0, 'rgba(255, 140, 50, 0.16)'); g.addColorStop(0.45, 'rgba(40, 8, 3, 0.12)'); g.addColorStop(1, 'rgba(14, 2, 1, 0.82)');
        c.fillStyle = g;
        c.fillRect(-500, -320, 1000, 640);
        c.drawImage(arte.mesa, -145, -145, 290, 290);
    }
    // Penumbra em tudo, menos em volta de (x, y).
    function penumbra(x, y, r, a) {
        if (a <= 0) return;
        const g = c.createRadialGradient(x, y, r * 0.35, x, y, r);
        g.addColorStop(0, 'rgba(18, 4, 2, 0)'); g.addColorStop(1, `rgba(18, 4, 2, ${0.66 * a})`);
        c.fillStyle = g;
        c.fillRect(-500, -320, 1000, 640);
    }
    const todos = (f = () => ({})) => GENTE.forEach((_, i) => pessoa(i, f(i)));
    const xerife = (p, s = 1, giro = 0, alfa = 1) => poe(arte.xerife, p.x, p.y, 40, 40, { ex: s, ey: s, giro, alfa });
    const naMissao = (i) => i === CAIO || i === DUDA;
    const NUMEROS = [2, 3, 2, 3, 3];                                    // quantos vão em cada missão, com 5 na mesa
    const FILA = (i) => (i - 2) * 38.5;
    const MISSAO = [0, 55, 1.3];                                        // a câmera nos dois escolhidos
    const MONTE = { x: 25, y: -6 };                                     // onde as fichas escolhidas esperam (a da Duda, em -x)

    // As duas fichas na frente de quem está na missão. Elas pulam, uma de cada
    // vez, até `decide`: aí a escolhida vira de costas e vai para o meio da
    // mesa. `proibe`: quando a de sabotar leva um X.
    function duasFichas(t, i, escolha, { nasce = -9, proibe = 99, decide = 99 }) {
        if (t < nasce) return;
        const Y = 56, lado = i === CAIO ? 1 : -1, nomes = [textos().cumprir, textos().sabotar].map(x => x.toUpperCase());
        c.font = '700 9.6px "Barlow Condensed", sans-serif';
        const tam = 9.6 * Math.min(1, 40 / Math.max(...nomes.map(x => c.measureText(x).width)));
        const p = mola(passa(t, nasce, nasce + 0.35)), some = passa(t, decide, decide + 0.3), veta = passa(t, proibe, proibe + 0.3), para = Math.min(proibe, decide);
        const duvida = passa(t, nasce + 0.4, nasce + 0.6) * (1 - passa(t, para - 0.3, para));
        ['lei', 'fora'].forEach((q, k) => {
            const x = (lado > 0 ? [46, 90] : [-90, -46])[k], eEsta = q === escolha, alfa = eEsta ? 1 : 1 - some;
            const pula = duvida * Math.max(0, Math.sin(vida * 4.6 + (k ? 0 : PI) + i)) * 7;
            const sobe = eEsta ? 9 * pulso(t, decide - 0.35, decide + 0.6, 0.25) : 0;
            const pos = vaiAte({ x, y: Y }, { x: MONTE.x * lado, y: MONTE.y }, eEsta ? suave(passa(t, decide + 0.5, decide + 1.15)) : 0);
            if (eEsta) halo(pos.x, pos.y, 32, OURO, veta * (1 - some) * (0.5 + 0.4 * pulsa()));
            poeFicha(pos.x, pos.y - sobe - pula, 17.5 * p, q, { para: 'estrela', vira: eEsta ? suave(passa(t, decide, decide + 0.4)) : 0, alfa, apaga: k ? veta : 0 });
            c.save();
            c.globalAlpha *= alfa;
            if (k && veta > 0) xis(pos.x, pos.y, 12.5 * mola(veta), CREME, 4.8);
            c.globalAlpha *= lim(p) * (eEsta ? 1 - passa(t, decide, decide + 0.25) : 1) * (k ? 1 - 0.55 * veta : 1);
            letra(nomes[k], pos.x, Y + 28, tam, CREME, 'Barlow Condensed', SILHUETA, 0.34);
            c.restore();
        });
    }

    // ── As cenas ──
    // frases: o segundo em que cada uma começa; ela anda até o começo da
    // seguinte (a última, até `fim`) e ali espera o toque. O que continua se
    // mexendo durante a espera usa `vida`, por `pulsa`.
    const CENAS = [
        {   // 1. As cartas: cinco na mesa, duas são fora da lei
            frases: [0, 5.7, 7.2], fim: 10.4,
            sons: [[0.6, 'card'], [0.75, 'card'], [0.9, 'card'], [1.05, 'card'], [1.2, 'card'], [2.5, 'card'], [2.72, 'card'], [2.94, 'card'], [3.16, 'card'], [3.38, 'card']],
            desenha(t) {
                camera(t, [[0, ...TUDO], [5.75, ...TUDO], [6.5, 0, -108, 2.1], [7.25, 0, -108, 2.1], [8.0, ...TUDO], [9.3, ...TUDO], [10.1, 88, -33, 2.2]]);
                sala();
                const liga = suave(passa(t, 8.0, 8.7));
                const azuis = pulso(t, 4.1, 4.9), vermelhos = pulso(t, 4.8, 5.65);
                const brilho = (i) => (GENTE[i].lei ? azuis : Math.max(vermelhos, liga * (0.55 + 0.35 * pulsa())));
                VAGA.forEach((v, i) => halo(v.x, v.y, 58, GENTE[i].lei ? AZUL : VERMELHO, brilho(i)));
                todos(i => ({ s: mola(passa(t, 0.02 + i * 0.07, 0.42 + i * 0.07)), aro: passa(t, 2.6 + i * 0.22, 3.0 + i * 0.22) }));
                tracejado(VAGA[BETO], VAGA[DUDA], liga, CREME);
                if (t > 0.5) GENTE.forEach((g, i) => {
                    const p = freia(passa(t, 0.6 + i * 0.15, 1.05 + i * 0.15)), pos = vaiAte({ x: 0, y: 0 }, VAGA[i], p);
                    poeCarta(i, pos.x, pos.y, { giro: entre(-3.4, TORTA[i], p), vira: suave(passa(t, 2.5 + i * 0.22, 3.0 + i * 0.22)), alfa: passa(t, 0.5, 0.6), brilho: brilho(i) });
                });
                // quem é da Lei não sabe de nada; os outros dois se veem
                const quando = [6.45, 8.2, 7.9, 8.3, 7.8];
                GENTE.forEach((g, i) => balao(i, g.lei ? '?' : 'olho', passa(t, quando[i], quando[i] + 0.35), g.lei ? CREME : ARO_FORA, g.lei ? SILHUETA : CREME));
            }
        },
        {   // 2. O Xerife fala quem vai na missão
            frases: [0, 1.8, 4.2], fim: 4.5,
            sons: [[1.3, 'chip'], [2.1, 'chip'], [2.75, 'chip'], [3.35, 'chip']],
            desenha(t) {
                camera(t, [[0, ...TUDO]]);
                sala();
                const m1 = passa(t, 2.75, 3.05), m2 = passa(t, 3.35, 3.65), conta = passa(t, 3.7, 4.0) * pulsa(4.5);
                // só os dois escolhidos se destacam; a Ana, que fala, fica como os outros
                const vai = (i) => (i === CAIO ? m1 : i === DUDA ? m2 : 0);
                todos(i => ({ s: 1 + 0.12 * vai(i), luz: i === ANA ? passa(t, 1.3, 1.55) * 0.8 * (1 - passa(t, 1.8, 2.2)) : vai(i) * (0.7 + 0.3 * conta),
                    apaga: naMissao(i) ? 0 : 0.75 * passa(t, 2.7, 3.1) }));
                // a estrela dá a volta na mesa e para na Ana
                const v = suave(passa(t, 0.2, 1.3)), ang = entre(-PI / 2 - 2 * PI, -PI / 2, v), solta = passa(t, 1.17, 1.37);
                const pos = vaiAte({ x: 105 * Math.cos(ang), y: 105 * Math.sin(ang) }, estrelaDe(ANA), solta);
                xerife(pos, passa(t, 0.15, 0.35) * (1 + 0.6 * (passa(t, 1.25, 1.37) - passa(t, 1.37, 1.7))), (1 - v) * 9);
                // a ficha da missão cai no meio da mesa
                const cai = passa(t, 1.85, 2.3);
                if (cai > 0) {
                    halo(0, 0, 58, OURO, conta);
                    poeFicha(0, -46 * (1 - mola(cai)), 27 * (1 + 0.08 * conta), 'vazia', { n: 2, alfa: lim(cai * 3) });
                }
                fala(textos().escolhe, passa(t, 2.4, 2.7), [m1, m2]);
            }
        },
        {   // 3. A missão, em segredo
            frases: [0, 1.9, 3.0], fim: 4.6,
            sons: [[1.0, 'chip'], [1.3, 'chip'], [2.1, 'chip'], [3.1, 'chip']],
            desenha(t) {
                camera(t, [[0, ...TUDO], [0.9, ...MISSAO]]);
                const foco = passa(t, 0.2, 0.9);
                sala();
                GENTE.forEach((_, i) => { if (!naMissao(i)) pessoa(i, { apaga: 0.75 + 0.25 * foco }); });
                xerife(estrelaDe(ANA), 1, 0, 1 - 0.6 * foco);
                penumbra(0, 80, 190, foco);
                GENTE.forEach((_, i) => { if (naMissao(i)) pessoa(i, { s: 1.12 - 0.12 * foco, luz: 0.7 - 0.25 * foco }); });
                duasFichas(t, CAIO, 'lei', { nasce: 1.0, proibe: 2.1, decide: 3.1 });
                duasFichas(t, DUDA, 'fora', { nasce: 1.3 });
            }
        },
        {   // 4. O resultado: a ficha da missão fica vermelha
            frases: [0, 5.8, 7.95], fim: 9.35,
            sons: [[0.35, 'chip'], [2.3, 'card'], [2.7, 'card'], [3.1, 'card'], [3.9, 'chip'], [4.7, 'chip'], [5.2, 'thud'], [7.4, 'chip']],
            desenha(t) {
                camera(t, [[0, ...MISSAO], [1.3, ...MISSAO], [2.2, 0, 6, 2.1], [5.85, 0, 6, 2.1], [6.75, ...TUDO]]);
                const perto = passa(t, 1.3, 2.2), longe = passa(t, 5.95, 6.75), fala = passa(t, 7.95, 8.25);
                sala();
                todos(i => ({ apaga: (naMissao(i) ? perto : 1) * (1 - longe), luz: naMissao(i) ? Math.max(0.45 * (1 - perto), fala * (0.6 + 0.4 * pulsa())) : 0, aro: 1 - passa(t, 7.95, 8.25),
                    dy: naMissao(i) ? 0 : -2.4 * fala * Math.max(0, Math.sin(vida * 5 + i * 1.7)) }));
                xerife(estrelaDe(ANA), 1, 0, 0.4 + 0.6 * longe);
                penumbra(0, entre(80, 4, perto), entre(190, 120, perto), 1 - longe);
                // o caminho das missões aparece
                NUMEROS.forEach((n, i) => { const p = passa(t, 6.25 + i * 0.08, 6.7 + i * 0.08); poeFicha(FILA(i), -30 * (1 - mola(p)), 18, 'vazia', { n, alfa: lim(p * 2) }); });
                // embaralha: as duas trocam de lugar três vezes
                const fase = lim((t - 2.25) / 1.35) * 3, n = Math.floor(fase), q = fase >= 3 ? 0 : suave(fase - n);
                const v1 = suave(passa(t, 3.9, 4.35)), v2 = suave(passa(t, 4.7, 5.15)), r = entre(17.5, 20, perto);
                const ficha = (k) => ({ x: MONTE.x * Math.cos(PI * (n + q)) * k, y: MONTE.y + 13 * Math.sin(PI * q) * k * (n % 2 ? -1 : 1) });
                // a vermelha vai para o lugar desta missão
                const leva = suave(passa(t, 6.45, 7.4)), bate = pulso(t, 7.35, 7.85), boa = ficha(1), ruim = vaiAte(ficha(-1), { x: FILA(0), y: 0 }, leva);
                ruim.y -= 46 * Math.sin(PI * leva);
                halo(ruim.x, ruim.y, 50, VERMELHO, lim(v2 * 2 - 1) * (0.65 + 0.35 * pulsa(5)) * (1 - 0.35 * leva + 0.5 * bate));
                poeFicha(boa.x, boa.y, r, 'estrela', { para: 'lei', vira: v1, alfa: 1 - passa(t, 5.85, 6.15) });
                if (t < 1.6) duasFichas(t, DUDA, 'fora', { decide: 0.35 });
                else poeFicha(ruim.x, ruim.y, entre(r, 18, leva) * (1 + 0.12 * bate), 'estrela', { para: 'fora', vira: v2 });
                carimbo(textos().sabotada, 0, 37, 17, passa(t, 5.15, 5.6) * (1 - passa(t, 5.85, 6.15)), FORA, 104);
                for (const i of [CAIO, DUDA]) balao(i, '?', passa(t, i === DUDA ? 8.15 : 8.35, i === DUDA ? 8.5 : 8.7), ARO_FORA, CREME);
                for (const i of [BETO, EVA]) balao(i, '...', passa(t, 8.55 + i * 0.08, 8.85 + i * 0.08));
            }
        },
        {   // 5. Próxima rodada: a estrela anda, e segue até um time ter três
            frases: [0, 2.0], fim: 7.6,
            sons: [[0.95, 'chip'], [2.35, 'chip'], [3.65, 'chip'], [4.95, 'chip'], [6.25, 'chip']],
            desenha(t) {
                camera(t, [[0, ...TUDO]]);
                sala();
                // [a estrela chega em quem, quando sai, quando a ficha vira, de que lado]
                const RODADAS = [[BETO, 0.25, 2.3, 'lei'], [CAIO, 2.85, 3.6, 'fora'], [DUDA, 4.15, 4.9, 'lei'], [EVA, 5.45, 6.2, 'lei']];
                const festa = passa(t, 6.8, 7.1), vez = RODADAS.filter(r => t >= r[1]).length;              // a ficha da vez
                const quem = vez ? RODADAS[vez - 1][0] : ANA, ida = vez ? suave(passa(t, RODADAS[vez - 1][1], RODADAS[vez - 1][1] + 0.65)) : 0;
                todos(i => ({ aro: festa, apaga: GENTE[i].lei ? 0 : festa * 0.8,
                    luz: Math.max(i === quem ? 0.8 * ida * (1 - festa) : 0, GENTE[i].lei ? festa * (0.6 + 0.4 * pulsa()) : 0),
                    dy: GENTE[i].lei ? -5 * festa * Math.max(0, Math.sin(vida * 5 + i * 1.3)) : 0 }));
                NUMEROS.forEach((n, i) => {
                    const r = RODADAS[i - 1], x = FILA(i), vira = r ? suave(passa(t, r[2], r[2] + 0.45)) : 1, cor = r ? r[3] : 'fora';
                    const daVez = r && i === vez ? passa(t, r[1] + 0.6, r[1] + 0.85) * (1 - passa(t, r[2] + 0.3, r[2] + 0.6)) : 0;
                    halo(x, 0, 36, OURO, daVez * (0.65 + 0.35 * pulsa(4.5)));
                    halo(x, 0, 34, AZUL, cor === 'lei' ? festa * (0.6 + 0.4 * pulsa()) : 0);
                    poeFicha(x, 0, 18 * (1 + 0.14 * daVez), r ? 'vazia' : 'fora', { para: cor, vira: r ? vira : 0, n: r ? n : '', apaga: cor === 'fora' ? festa * 0.6 : 0 });
                });
                // a estrela passa de um para o outro
                const de = estrelaDe(vez > 1 ? RODADAS[vez - 2][0] : ANA), pos = vez ? vaiAte(de, estrelaDe(quem), ida) : de;
                xerife({ x: pos.x * (1 + 0.1 * Math.sin(PI * ida)), y: pos.y * (1 + 0.1 * Math.sin(PI * ida)) - 8 * Math.sin(PI * ida) }, 1 + 0.45 * Math.sin(PI * ida), ida * 2 * PI);
            }
        }
    ];

    // As cinco cartas chegando à mesa. `faces[i]`: { frente, vira, verso, brilho }.
    function cartas(t, faces = {}, { nasce = 0.15, some = 99 } = {}) {
        if (t < nasce) return;
        GENTE.forEach((g, i) => {
            const p = freia(passa(t, nasce + i * 0.09, nasce + 0.4 + i * 0.09)), pos = vaiAte({ x: 0, y: 0 }, VAGA[i], p), f = faces[i] || {};
            const alfa = passa(t, nasce, nasce + 0.1) * (1 - passa(t, some, some + 0.3));
            if (f.brilho) halo(pos.x, pos.y, 58, f.cor || (g.lei ? AZUL : VERMELHO), f.brilho * alfa);
            poeFace(f.frente || arte.verso, pos.x, pos.y, { verso: f.verso, giro: entre(-3.4, TORTA[i], p), vira: f.vira || 0, alfa, brilho: Math.min(1, f.brilho || 0) });
        });
    }
    const perto = (i, z = 2.2) => [CADEIRA[i].x * 0.4 + VAGA[i].x * 0.6, CADEIRA[i].y * 0.4 + VAGA[i].y * 0.6, z];
    // As fichas das cinco missões. `r[i]`: [de que lado, quando vira].
    function missoes(t, nasce, r = {}, { some = 99, y = 0, brilho = () => 0, apaga = () => 0 } = {}) {
        const alfa = 1 - passa(t, some, some + 0.3);
        NUMEROS.forEach((n, i) => {
            const p = passa(t, nasce + i * 0.07, nasce + 0.4 + i * 0.07), x = FILA(i), [cor, quando] = r[i] || ['vazia', 99];
            if (p <= 0) return;
            const b = brilho(i);
            halo(x, y, 36, OURO, b * alfa);
            poeFicha(x, y - 30 * (1 - mola(p)), 18 * (1 + 0.12 * b), 'vazia', { para: cor, vira: suave(passa(t, quando, quando + 0.4)), n, alfa: lim(p * 2) * alfa, apaga: apaga(i) });
        });
    }

    // ── O filme do Distintivo: a Eva é a Delegada, o Beto é o Chefe ──
    const DISTINTIVO = [
        {   // 1. O Delegado sabe o nome de um fora da lei
            frases: [0, 3.5], fim: 7.4,
            sons: [[0.2, 'card'], [0.35, 'card'], [0.5, 'card'], [1.7, 'card'], [3.75, 'chip'], [5.9, 'card']],
            desenha(t) {
                camera(t, [[0, ...TUDO], [1.0, ...TUDO], [1.95, ...perto(EVA)], [4.75, ...perto(EVA)], [5.65, ...TUDO]]);
                sala();
                const sabe = passa(t, 3.65, 3.95), acha = passa(t, 5.7, 6.05);
                todos(i => ({ aro: i === EVA ? passa(t, 1.9, 2.3) : i === DUDA ? acha : 0, luz: i === DUDA ? acha * (0.6 + 0.4 * pulsa()) : 0, apaga: i === EVA || i === DUDA ? 0 : 0.65 * acha }));
                cartas(t, { [EVA]: { frente: arte.delegado, vira: suave(passa(t, 1.7, 2.25)), brilho: pulso(t, 1.9, 3.2) * 0.8 },
                    [DUDA]: { frente: arte.foraSo, vira: suave(passa(t, 5.85, 6.35)), brilho: acha * (0.5 + 0.35 * pulsa()) } });
                if (sabe > 0) poeFace(arte.delegadoSabe, VAGA[EVA].x, VAGA[EVA].y, { giro: TORTA[EVA], vira: 1, alfa: sabe, s: 1 + 0.08 * pulso(t, 3.65, 4.2) });
                balao(EVA, 'olho', passa(t, 6.2, 6.55), ARO_LEI, CREME);
            }
        },
        {   // 2. O Chefe: esse nome o Delegado não recebe
            frases: [0, 3.0], fim: 5.6,
            sons: [[1.15, 'card'], [3.95, 'card'], [4.7, 'chip']],
            desenha(t) {
                camera(t, [[0, ...TUDO], [0.95, ...perto(BETO)], [3.1, ...perto(BETO)], [3.95, ...TUDO]]);
                sala();
                const esconde = suave(passa(t, 3.95, 4.45)), duvida = passa(t, 4.45, 4.75);
                todos(i => ({ aro: i === EVA || i === DUDA ? 1 : i === BETO ? passa(t, 1.35, 1.7) : 0, luz: i === BETO ? duvida * (0.5 + 0.4 * pulsa()) : 0, apaga: i === ANA || i === CAIO ? 0.65 : 0 }));
                cartas(t, { [EVA]: { frente: arte.delegadoSabe, vira: 1 }, [DUDA]: { frente: arte.foraSo, vira: 1 },
                    [BETO]: { frente: arte.chefe, vira: suave(passa(t, 1.15, 1.7)) * (1 - esconde), brilho: pulso(t, 1.4, 3.9) * 0.8 } }, { nasce: -2 });
                balao(EVA, '?', duvida);
                balao(BETO, '?', passa(t, 4.7, 5.05), ARO_FORA, CREME);
            }
        },
        {   // 3. A última bala
            frases: [0, 3.5, 8.2, 12.2], fim: 14.4,
            sons: [[0.2, 'chip'], [0.9, 'chip'], [1.15, 'chip'], [1.4, 'chip'], [1.65, 'chip'], [3.05, 'click'], [4.5, 'tique'], [5.6, 'taque'], [6.8, 'tique'], [8.75, 'shot'], [9.35, 'thud'], [10.55, 'chip'], [10.8, 'chip'], [11.05, 'chip']],
            desenha(t) {
                camera(t, [[0, ...TUDO]]);
                sala();
                const festa = pulso(t, 2.0, 3.0), tensao = passa(t, 2.9, 3.3) * (1 - passa(t, 10.0, 10.3)), roubo = passa(t, 11.2, 11.5) * (1 - passa(t, 12.2, 12.5)), calma = passa(t, 12.2, 12.6);
                // a mira passa por quem é da Lei e para na Eva
                const ALVOS = [[3.9, BETO], [4.5, ANA], [5.6, CAIO], [6.8, EVA]];
                let de = CADEIRA[BETO], para = de, q = 1;
                for (const [quando, i] of ALVOS) if (t >= quando) { de = para; para = CADEIRA[i]; q = suave(passa(t, quando, quando + 0.55)); }
                const alvo = vaiAte(de, para, q), acerto = passa(t, 8.75, 8.85);
                todos(i => {
                    const lei = GENTE[i].lei;
                    return { aro: i === BETO || i === DUDA ? 1 : Math.max(festa, i === EVA ? passa(t, 8.9, 9.2) : 0, roubo) * (1 - calma), treme: i === EVA ? 5 * Math.sin(t * 60) * pulso(t, 8.75, 9.15, 0.08) : 0,
                        luz: Math.max(lei ? festa * (0.6 + 0.4 * pulsa()) : 0, lei ? 0 : roubo * (0.6 + 0.4 * pulsa()), i === EVA ? calma * (0.45 + 0.3 * pulsa()) : 0),
                        dy: -4 * (lei ? festa : roubo) * Math.max(0, Math.sin(vida * 5 + i * 1.3)), apaga: (lei ? roubo : festa) * 0.75 };
                });
                missoes(t, 0.1, { 0: ['lei', 0.9], 1: ['fora', 1.15], 2: ['lei', 1.4], 3: ['lei', 1.65] }, { some: 3.5, brilho: (i) => (i !== 1 && i < 4 ? festa * 0.7 : 0) });
                penumbra(alvo.x, alvo.y, 210, 0.75 * tensao);
                // o revólver do Chefe acompanha a mira
                const mao = { x: CADEIRA[BETO].x - 12, y: CADEIRA[BETO].y + 15 }, dx = mao.x - alvo.x, dy = alvo.y - mao.y;
                const giro = t < 3.9 ? entre(70, 0, mola(passa(t, 3.0, 3.4))) : Math.max(-60, Math.min(70, Math.atan2(dy, Math.max(30, dx)) * 180 / PI));
                const g = giro - 21 * coice(t, 8.75), alfa = passa(t, 3.0, 3.15) * (1 - passa(t, 9.9, 10.2));
                revolver(mao.x, mao.y, 62, { lado: -1, giro: g, alfa });
                const b = pontoDaArma(mao.x, mao.y, 62, -1, g);
                tiro(t, 8.75, b.x - 6, b.y, 24);
                mira(alvo.x, alvo.y, 30 * (1 + 0.5 * (1 - passa(t, 4.4, 4.9))) * (1 - 0.18 * pulso(t, 7.6, 8.8, 0.3)), passa(t, 4.4, 4.7) * (1 - acerto));
                // a carta da Delegada, furada; depois as fichas viram: a vitória foi roubada
                const sai = freia(passa(t, 8.95, 9.4)), foi = passa(t, 10.0, 10.25);
                if (sai > 0 && foi < 1) {
                    const p = vaiAte(CADEIRA[EVA], { x: 0, y: -16 }, sai), v = suave(passa(t, 9.0, 9.45)), k = entre(0.6, 1.45, sai);
                    halo(p.x, p.y, 92, VERMELHO, sai * (1 - foi) * 0.8);
                    poeFace(arte.delegado, p.x, p.y, { vira: v, s: k, giro: entre(-0.8, 0.05, sai), alfa: 1 - foi });
                    if (v > 0.6) buraco(p.x + 0.6 * k, p.y - 11.6 * k, 5.4 * k, 1 - foi);
                }
                carimbo(textos().expansoes.acertou, 0, 47, 20, passa(t, 9.4, 9.85) * (1 - foi), FORA, 130);
                if (t > 10.0) NUMEROS.forEach((n, i) => {
                    const p = passa(t, 10.05 + i * 0.05, 10.4 + i * 0.05), azul = i !== 1 && i < 4, k = [0, 0, 1, 2, 0][i], v = azul ? suave(passa(t, 10.55 + k * 0.25, 10.95 + k * 0.25)) : 0, x = FILA(i), a = lim(p * 2) * (1 - passa(t, 12.2, 12.5));
                    halo(x, 0, 34, VERMELHO, (azul || i === 1 ? roubo : 0) * (0.6 + 0.4 * pulsa()));
                    poeFicha(x, 0, 18, azul ? 'lei' : i === 1 ? 'fora' : 'vazia', { para: 'fora', vira: v, n, alfa: a });
                });
                balao(EVA, '...', passa(t, 12.7, 13.05));
                for (const i of [BETO, DUDA]) balao(i, 'olho', passa(t, i === BETO ? 13.0 : 13.2, i === BETO ? 13.35 : 13.55), ARO_FORA, CREME);
            }
        }
    ];

    // ── O filme da Farsante: o Caio é o Escrivão, a Duda é a Falsificadora ──
    const FARSANTE = [
        {   // 1. Com o Distintivo, entram dois
            frases: [0], fim: 3.7,
            sons: [[0.2, 'chip'], [1.35, 'card'], [1.5, 'card'], [2.2, 'card'], [2.6, 'card']],
            desenha(t) {
                camera(t, [[0, ...TUDO]]);
                sala();
                const sai = passa(t, 1.2, 1.5), p = mola(passa(t, 0.15, 0.55)), liga = passa(t, 0.6, 0.9);
                todos(() => ({ aro: 0, apaga: 0.7 }));
                halo(0, 0, 100, OURO, liga * (1 - sai) * 0.8);
                if (sai < 1) poe(arte.distintivo, 0, 0, 80, 80, { ex: 1.5 * p, ey: 1.5 * p, alfa: 1 - sai });
                [[-33, arte.escrivao, 2.2, AZUL], [33, arte.falsificador, 2.6, VERMELHO]].forEach(([x, frente, vira, cor], k) => {
                    const q = freia(passa(t, 1.35 + k * 0.15, 1.85 + k * 0.15)), v = suave(passa(t, vira, vira + 0.5));
                    if (q <= 0) return;
                    halo(x * q, 2, 70, cor, passa(v, 0.5, 1) * (0.5 + 0.35 * pulsa(4, k * 2)));
                    poeFace(frente, x * q, 2, { vira: v, s: entre(0.7, 1.3, q), giro: entre(1.2 * (k ? 1 : -1), k ? 0.07 : -0.07, q), alfa: lim(q * 3) });
                });
            }
        },
        {   // 2. O Escrivão recebe dois nomes: o do Delegado e o do Falsificador
            frases: [0, 3.8], fim: 7.8,
            sons: [[0.15, 'card'], [0.3, 'card'], [0.45, 'card'], [1.6, 'card'], [2.75, 'chip'], [5.0, 'card'], [5.4, 'card'], [6.5, 'chip']],
            desenha(t) {
                camera(t, [[0, ...TUDO], [0.8, ...TUDO], [1.7, ...perto(CAIO, 2.1)], [3.9, ...perto(CAIO, 2.1)], [4.8, ...TUDO]]);
                sala();
                const sabe = passa(t, 2.65, 2.95), dois = passa(t, 4.8, 5.1);
                todos(i => ({ aro: i === CAIO ? passa(t, 1.8, 2.2) : 0, luz: i === EVA || i === DUDA ? dois * (0.6 + 0.4 * pulsa()) : 0, apaga: i === ANA || i === BETO ? 0.7 * dois : 0 }));
                // os dois mostram a mesma carta: um está mentindo
                cartas(t, { [CAIO]: { frente: arte.escrivao, vira: suave(passa(t, 1.6, 2.15)), brilho: pulso(t, 1.8, 3.6) * 0.8 },
                    [EVA]: { frente: arte.delegado, vira: suave(passa(t, 5.0, 5.5)), brilho: dois * 0.7, cor: OURO }, [DUDA]: { frente: arte.delegado, vira: suave(passa(t, 5.4, 5.9)), brilho: dois * 0.7, cor: OURO } }, { nasce: 0.05 });
                if (sabe > 0) poeFace(arte.escrivaoSabe, VAGA[CAIO].x, VAGA[CAIO].y, { giro: TORTA[CAIO], vira: 1, alfa: sabe, s: 1 + 0.08 * pulso(t, 2.65, 3.2) });
                balao(CAIO, '?', passa(t, 6.5, 6.85));
            }
        },
        {   // 3. O Falsificador: finge ser o Delegado, some para ele e engana no duelo
            frases: [0, 3.6, 7.6], fim: 12.2,
            sons: [[1.35, 'card'], [5.0, 'card'], [5.6, 'chip'], [8.75, 'click'], [10.2, 'card'], [10.9, 'chip']],
            desenha(t) {
                const palco = suave(passa(t, 7.7, 8.5));
                camera(t, [[0, ...TUDO], [0.95, ...perto(DUDA, 2.1)], [3.7, ...perto(DUDA, 2.1)], [4.6, ...TUDO], [7.7, ...TUDO], [8.5, ...PALCO]]);
                sala();
                const cai = suave(passa(t, 1.35, 1.95)), chefe = passa(t, 5.5, 5.85), some = passa(t, 7.6, 7.9), carinha = passa(t, 6.2, 6.55) * (1 - some);
                const noPalco = (i) => i === EVA || i === DUDA;
                GENTE.forEach((_, i) => { if (!palco || (!noPalco(i) && i !== BETO)) aoFundo(i, palco, { aro: i === DUDA ? passa(t, 1.6, 1.95) : i === EVA ? 1 : i === BETO ? chefe : 0,
                    luz: i === BETO ? chefe * (1 - some) * (0.6 + 0.4 * pulsa()) : 0, apaga: Math.max(noPalco(i) || i === BETO ? 0 : 0.7 * passa(t, 4.6, 5.0), noPalco(i) ? 0 : palco) }); });
                cartas(t, { [DUDA]: { frente: arte.falsificador, verso: arte.delegado, vira: cai, brilho: pulso(t, 1.6, 3.6) * 0.8 },
                    [EVA]: { frente: arte.delegadoChefe, vira: suave(passa(t, 5.0, 5.5)), brilho: pulso(t, 5.2, 7.4) * 0.5 },
                    [BETO]: { frente: arte.chefe, vira: suave(passa(t, 5.6, 6.1)), brilho: chefe * 0.8 } }, { nasce: -2, some: 7.6 });
                if (t > 3.6) { balao(EVA, 'olho', passa(t, 5.7, 6.05) * (1 - some), ARO_LEI, CREME); balao(DUDA, '?', carinha); }
                if (!palco) return;
                if (palco < 1) { c.save(); c.globalAlpha *= 1 - palco; pessoa(BETO, { aro: 1 }); c.restore(); }
                penumbra(0, 0, 200, palco);
                const baixa = 50 * suave(passa(t, 9.4, 9.9)), arma = passa(t, 8.75, 8.9), saca = 80 * (1 - mola(passa(t, 8.75, 9.1)));
                duelista(t, EVA, vaiAte(CADEIRA[EVA], ESQUERDA, palco), 1, { s: entre(1, 1.5, palco), giro: baixa + saca, arma });
                duelista(t, DUDA, vaiAte(CADEIRA[DUDA], DIREITA, palco), -1, { s: entre(1, 1.5, palco), giro: baixa + saca, arma, cara: entre(1, -1, passa(palco, 0.3, 0.7)) });
                sinal(0, -34, true, passa(t, 9.9, 10.2));
                cartaRevelada(t, arte.lei, DIREITA, 10.1);
                balaoEm(-108, -66, -1, 'olho', passa(t, 11.3, 11.65), ARO_LEI, CREME);
            }
        }
    ];

    // ── O filme do Duelo: a Eva desafia o Beto ──
    const quemDuela = (i) => i === EVA || i === BETO;
    const DUELO = [
        {   // 1. O revólver: sorteado no começo; depois das missões 2 e 3, desafia
            frases: [0, 3.7], fim: 8.6,
            sons: [[0.35, 'thud'], [2.5, 'click'], [3.3, 'chip'], [3.95, 'chip'], [4.6, 'chip'], [4.9, 'chip'], [5.2, 'chip'], [7.3, 'click']],
            desenha(t) {
                camera(t, [[0, ...TUDO]]);
                sala();
                const larg = 46, mao = { x: CADEIRA[EVA].x + 9, y: CADEIRA[EVA].y + 17 };
                const cai = passa(t, 0.1, 0.42), roda_ = 1 - Math.pow(1 - passa(t, 0.4, 2.5), 3), leva = suave(passa(t, 2.75, 3.4)), chama = passa(t, 7.25, 7.6);
                todos(i => ({ aro: 0, s: 1 + (i === BETO ? 0.12 * chama : 0), apaga: quemDuela(i) ? 0 : 0.75 * chama,
                    luz: i === EVA ? Math.max(passa(t, 2.4, 2.7) * (1 - passa(t, 3.7, 4.1)), 0.6 * chama) : i === BETO ? chama * (0.65 + 0.35 * pulsa()) : 0 }));
                missoes(t, 3.85, { 0: ['lei', 4.6], 1: ['fora', 4.9], 2: ['lei', 5.2] }, { some: 6.6, brilho: (i) => (i === 1 || i === 2 ? pulso(t, 5.4, 6.7) * (0.6 + 0.4 * pulsa(5)) : 0) });
                // gira na mesa como uma garrafa, para na Eva e vai para a mão dela
                const alvo = Math.atan2(CADEIRA[EVA].y, CADEIRA[EVA].x), l = entre(108, larg, leva), meio = { x: 0.5, y: 0.5 };
                const naMao = { x: mao.x + larg * (0.5 - MAO.x), y: mao.y + larg * ALTO_DA_ARMA * (0.5 - MAO.y) }, pos = vaiAte({ x: 0, y: 0 }, naMao, leva);
                if (cai > 0) { const e = 1 + 0.7 * (1 - freia(cai)); revolver(pos.x, pos.y - 10 * Math.sin(PI * leva), l * e, { giro: (alvo - 6 * PI * (1 - roda_)) * 180 / PI * (1 - leva), alfa: lim(cai * 3), meio }); }
                fala([textos().expansoes.desafio], passa(t, 7.0, 7.3), [1], EVA);
            }
        },
        {   // 2. O combinado: os dois abaixam a arma
            frases: [0, 3.2, 5.6], fim: 8.9,
            sons: [[1.0, 'click'], [1.6, 'chip'], [3.45, 'chip'], [3.95, 'taque'], [5.75, 'chip'], [6.0, 'card'], [6.8, 'card']],
            desenha(t) {
                const v = suave(passa(t, 0.1, 0.95));
                camera(t, [[0, ...TUDO], [0.95, ...PALCO]]);
                sala();
                GENTE.forEach((_, i) => { if (!quemDuela(i)) aoFundo(i, v, { apaga: 0.75 + 0.25 * v }); });
                penumbra(0, 0, 200, v);
                const giro = 80 * (1 - mola(passa(t, 1.0, 1.35))) + 50 * suave(passa(t, 3.85, 4.4)), arma = passa(t, 1.0, 1.12), s = entre(1, 1.5, v);
                duelista(t, EVA, vaiAte(CADEIRA[EVA], ESQUERDA, v), 1, { s, giro, arma, aro: 0, luz: 0.4 * v });
                duelista(t, BETO, vaiAte(CADEIRA[BETO], DIREITA, v), -1, { s, giro, arma, aro: passa(t, 7.15, 7.5), luz: 0.4 * v });
                for (const em of [ESQUERDA, DIREITA]) escolhas(t, em, 'lei', { nasce: 1.55, decide: 3.4, some: 5.6 });
                sinal(0, -34, true, passa(t, 5.75, 6.05));
                cartaRevelada(t, arte.foraSo, DIREITA, 6.0);
                balaoEm(-108, -66, -1, 'olho', passa(t, 7.5, 7.85), CREME);
            }
        },
        {   // 3. A traição, e o troco: se o outro vai atirar, atira também
            frases: [0, 4.6], fim: 10.4,
            sons: [[0.3, 'chip'], [1.25, 'chip'], [1.55, 'chip'], [2.1, 'taque'], [2.7, 'shot'], [3.2, 'thud'], [5.0, 'chip'], [6.6, 'chip'], [7.2, 'shot'], [7.36, 'shot'], [7.95, 'chip'], [8.1, 'card'], [8.9, 'card']],
            desenha(t) {
                camera(t, [[0, ...PALCO]]);
                sala();
                GENTE.forEach((_, i) => { if (!quemDuela(i)) aoFundo(i, 1, { apaga: 1 }); });
                penumbra(0, 0, 200, 1);
                const limpa = passa(t, 4.6, 4.9), volta_ = suave(passa(t, 4.65, 5.1));
                const giroEva = 50 * suave(passa(t, 2.05, 2.5)) * (1 - volta_), pena = pulso(t, 5.0, 6.7, 0.3);
                duelista(t, EVA, ESQUERDA, 1, { giro: giroEva, aro: 0, luz: 0.4, tiros: [7.2], treme: 3.5 * Math.sin(t * 55) * pulso(t, 2.7, 3.1, 0.08) });
                duelista(t, BETO, DIREITA, -1, { aro: passa(t, 9.25, 9.6), luz: 0.4, tiros: [2.7, 7.36] });
                escolhas(t, ESQUERDA, 'lei', { nasce: 0.2, decide: 1.25, some: 2.3 });
                escolhas(t, DIREITA, 'fora', { nasce: 0.2, decide: 1.55, some: 2.3 });
                sinal(0, -34, false, passa(t, 3.05, 3.35), 1 - limpa);
                carimbo(textos().expansoes.traicao, 0, 84, 21, passa(t, 3.2, 3.65) * (1 - limpa), FORA, 170);
                balaoEm(-108, -66, -1, '?', passa(t, 3.7, 4.05) * (1 - limpa));
                // a Eva imagina o tiro do Beto
                if (pena > 0) pensamento(-60, -86, pena, t);
                for (const em of [ESQUERDA, DIREITA]) escolhas(t, em, 'fora', { nasce: 5.7, decide: 6.6, some: 7.75 });
                sinal(0, -34, true, passa(t, 7.95, 8.25));
                cartaRevelada(t, arte.foraSo, DIREITA, 8.1);
                balaoEm(-108, -66, -1, 'olho', passa(t, 9.6, 9.95));
            }
        },
        {   // 4. O revólver passa para quem foi desafiado
            frases: [0, 2.7], fim: 5.6,
            sons: [[1.9, 'click'], [3.0, 'tique'], [3.45, 'tique'], [3.9, 'tique'], [4.6, 'thud']],
            desenha(t) {
                const v = suave(passa(t, 0, 0.8)), leva = suave(passa(t, 1.0, 1.95)), nao = passa(t, 4.55, 4.85);
                camera(t, [[0, ...PALCO], [0.8, ...TUDO]]);
                sala();
                const vez = (i) => { const k = [ANA, CAIO, DUDA].indexOf(i); return k < 0 ? 0 : pulso(t, 3.0 + k * 0.45, 3.6 + k * 0.45, 0.2); };
                GENTE.forEach((_, i) => { if (!quemDuela(i)) aoFundo(i, 1 - v, { apaga: 1 - v, luz: vez(i), s: 1 + 0.1 * vez(i) }); });
                penumbra(0, 0, 200, 1 - v);
                const s = entre(1.5, 1, v);
                pessoa(EVA, { em: vaiAte(ESQUERDA, CADEIRA[EVA], v), s, aro: 0, luz: 0.7 * (1 - leva), apaga: 0.75 * nao });
                pessoa(BETO, { em: vaiAte(DIREITA, CADEIRA[BETO], v), s, aro: 0, luz: leva * (0.6 + 0.3 * pulsa()) });
                // da mão de uma para a do outro, virando no meio do caminho
                const larg = 46, a = { x: CADEIRA[EVA].x + 9, y: CADEIRA[EVA].y + 17 }, b = { x: CADEIRA[BETO].x - 9, y: CADEIRA[BETO].y + 17 }, lado = Math.cos(PI * leva), pos = vaiAte(a, b, leva);
                revolver(pos.x, pos.y - 26 * Math.sin(PI * leva), larg * (1 + 0.8 * Math.sin(PI * leva)), { lado: Math.abs(lado) < 0.03 ? 0.03 : lado, giro: -14 * Math.sin(PI * leva), alfa: passa(t, 0.7, 0.95) });
                if (nao > 0) xis(CADEIRA[EVA].x, CADEIRA[EVA].y, 17 * mola(nao), CREME, 6.5);
            }
        }
    ];
    // O balão de pensamento: um tiro vindo do outro lado.
    function pensamento(x, y, p, t) {
        const e = mola(lim(p));
        c.save();
        c.translate(x, y); c.scale(e, e);
        for (const [cor, d] of [['rgba(16, 3, 1, 0.45)', 1.8], [CREME, 0]]) {
            c.fillStyle = cor;
            for (const [px, py, r] of [[-22, 0, 15], [0, -6, 19], [22, 0, 15], [0, 7, 17], [-13, 25, 4.6], [-19, 34, 2.8]]) { roda(c, px, py + d, r); c.fill(); }
        }
        revolver(17, 6, 34, { lado: -1 });
        const b = pontoDaArma(17, 6, 34, -1, 0), q = (t * 1.4) % 1;
        poe(arte.clarao, b.x - 4, b.y, 22, 22, { ex: 0.6 + 0.4 * lim(q * 4), ey: 0.6 + 0.4 * lim(q * 4), alfa: q < 0.55 ? 1 : 0 });
        c.restore();
    }

    // ── O filme do Modo Party: um telão no meio da mesa, e cada um no seu celular ──
    // O que cada tela mostra é uma função (l, a) que desenha com o centro em (0, 0).
    const cidade = (l, a) => {
        const k = Math.max(l / 600, a / 360);
        c.drawImage(arte.cidade, -300 * k, -180 * k, 600 * k, 360 * k);
    };
    function rostinho(i, x, y, r) {
        const k = r / 28.4;
        poe(arte.caras[i], x, y, 72 * k, 72 * k, { ex: olhar(i) });
    }
    // As três formas do telão: TV, tablet e computador. `f` passa de uma para a outra.
    const FORMAS = [{ l: 160, a: 95, r: 3.5, borda: 3.6 }, { l: 134, a: 97, r: 10, borda: 6.4 }, { l: 150, a: 93, r: 5, borda: 4.4 }];
    const TV = 0, TABLET = 1, COMPUTADOR = 2;
    function telao(x, y, f, { s = 1, alfa = 1, luz = 0, liga = 1 } = {}, ...telas) {
        if (s <= 0.01 || alfa <= 0.004) return;
        const de = FORMAS[Math.floor(f)], para = FORMAS[Math.ceil(f)], q = f % 1, peso = (n) => lim(1 - Math.abs(f - n) * 2);
        const l = entre(de.l, para.l, q), a = entre(de.a, para.a, q), r = entre(de.r, para.r, q), b = entre(de.borda, para.borda, q);
        halo(x, y, 130 * s, OURO, luz);
        c.save();
        c.globalAlpha *= alfa;
        c.translate(x, y); c.scale(s, s);
        c.fillStyle = 'rgba(12, 2, 1, 0.5)'; c.translate(0, 3.4); caixa(c, l + 1, a + 1, r); c.fill(); c.translate(0, -3.4);
        // os pés da TV e o teclado do computador
        c.save();
        c.globalAlpha *= peso(TV);
        c.strokeStyle = '#1A0703'; c.lineWidth = 3.6; c.lineCap = 'round';
        for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * l * 0.27, a / 2 - 1); c.lineTo(m * l * 0.33, a / 2 + 9); c.stroke(); }
        c.restore();
        c.save();
        c.globalAlpha *= peso(COMPUTADOR);
        const t0 = a / 2 - 0.5, g = c.createLinearGradient(0, t0, 0, t0 + 11);
        g.addColorStop(0, '#5A1D0C'); g.addColorStop(1, '#2C0D05');
        c.fillStyle = g; c.strokeStyle = SILHUETA; c.lineWidth = 1.4; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(-l / 2 + 2, t0); c.lineTo(l / 2 - 2, t0); c.lineTo(l / 2 + 9, t0 + 10); c.lineTo(-l / 2 - 9, t0 + 10); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(232, 184, 106, 0.55)'; c.lineWidth = 0.9;
        for (const k of [0.3, 0.56]) { c.beginPath(); c.moveTo(-l / 2 + 8 - 5 * k, t0 + 10 * k); c.lineTo(l / 2 - 8 + 5 * k, t0 + 10 * k); c.stroke(); }
        c.fillStyle = 'rgba(232, 184, 106, 0.4)'; c.fillRect(-13, t0 + 7.2, 26, 1.6);
        c.restore();
        // a moldura e a tela
        c.fillStyle = '#1A0703'; caixa(c, l, a, r); c.fill();
        c.strokeStyle = LATAO_CLARO; c.lineWidth = 0.9; c.stroke();
        if (peso(TABLET)) { c.fillStyle = `rgba(232, 184, 106, ${0.7 * peso(TABLET)})`; roda(c, -l / 2 + b / 2, 0, 1); c.fill(); }
        const tl = l - 2 * b, ta = a - 2 * b;
        caixa(c, tl, ta, Math.max(1.5, r - b * 0.6)); c.clip();
        c.fillStyle = '#0E0302'; c.fillRect(-tl / 2, -ta / 2, tl, ta);
        if (liga > 0) {
            c.globalAlpha *= liga;
            cidade(tl, ta);
            // [quanto aparece, o que desenha]: uma tela dá lugar à outra
            telas.forEach(([p, desenha]) => { if (p > 0.004) { c.save(); c.globalAlpha *= lim(p); desenha(tl, ta); c.restore(); } });
        }
        c.restore();
    }
    // O celular de cada um, na mão, do lado de quem olha para a mesa.
    const NA_MAO = [[27, 10], [-27, 10], [-27, -9], [27, -9], [27, 10]].map(([x, y], i) => ({ x: CADEIRA[i].x + x, y: CADEIRA[i].y + y }));
    function celular(x, y, { s = 1.25, giro = 0, alfa = 1, luz = 0, cor = OURO } = {}, ...telas) {
        if (s <= 0.01 || alfa <= 0.004) return;
        halo(x, y, 34 * s, cor, luz);
        c.save();
        c.globalAlpha *= alfa;
        c.translate(x, y); c.rotate(giro); c.scale(s, s);
        c.fillStyle = 'rgba(12, 2, 1, 0.5)'; c.translate(0, 1.5); caixa(c, 19.6, 34.6, 4); c.fill(); c.translate(0, -1.5);
        c.fillStyle = '#1A0703'; caixa(c, 19, 34, 3.8); c.fill();
        c.strokeStyle = LATAO_CLARO; c.lineWidth = 0.8; c.stroke();
        caixa(c, 16, 31, 2.4); c.clip();
        c.fillStyle = '#4A1407'; c.fillRect(-8, -15.5, 16, 31);
        telas.forEach(([p, desenha]) => { if (p > 0.004) { c.save(); c.globalAlpha *= lim(p); desenha(16, 31); c.restore(); } });
        c.restore();
    }
    // A câmera do celular procurando o QR code.
    const visor = () => {
        c.fillStyle = '#7A220D'; c.fillRect(-8, -15.5, 16, 31);
        poe(arte.qr, 0, 0, 8.4, 8.4);
        c.strokeStyle = CREME; c.lineWidth = 1; c.lineCap = 'round'; c.lineJoin = 'round';
        const k = 6 + 0.5 * pulsa(5);
        for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(i * k, j * (k - 3)); c.lineTo(i * k, j * k); c.lineTo(i * (k - 3), j * k); c.stroke(); }
    };
    const cartaNoCelular = (frente, vira = 1) => () => {
        c.fillStyle = '#5A1808'; c.fillRect(-8, -15.5, 16, 31);
        c.scale(0.285, 0.285);
        poeFace(frente, 0, 0, { vira });
    };
    // ✓ ou ✗, no celular e no telão.
    function voto(sim, x, y, r) {
        c.save();
        c.translate(x, y);
        c.fillStyle = sim ? LEI : FORA; roda(c, 0, 0, r); c.fill();
        c.strokeStyle = CREME; c.lineWidth = r * 0.34; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath();
        if (sim) { c.moveTo(-r * 0.46, r * 0.04); c.lineTo(-r * 0.1, r * 0.4); c.lineTo(r * 0.5, -r * 0.36); }
        else { c.moveTo(-r * 0.36, -r * 0.36); c.lineTo(r * 0.36, r * 0.36); c.moveTo(r * 0.36, -r * 0.36); c.lineTo(-r * 0.36, r * 0.36); }
        c.stroke();
        c.restore();
    }
    const VOTOU = [true, true, false, true, false];
    const votoNoCelular = (i) => () => { c.fillStyle = '#5A1808'; c.fillRect(-8, -15.5, 16, 31); voto(VOTOU[i], 0, 0, 6); };
    // No telão: a entrada da sala, com quem já chegou (`chegou(i)`, de 0 a 1).
    const entrada = (chegou, brilho = 0) => (l, a) => {
        const q = a * 0.66;
        halo(-l * 0.27, 0, q * 0.95, '255, 241, 216', brilho);
        poe(arte.qr, -l * 0.27, 0, q, q);
        const pl = l * 0.235, pa = a * 0.2;
        for (let i = 0; i < 6; i++) {
            const x = l * (i % 2 ? 0.365 : 0.115), y = (Math.floor(i / 2) - 1) * a * 0.27, p = i < 5 ? chegou(i) : 0;
            c.save();
            c.translate(x, y);
            if (p < 1) {
                c.strokeStyle = `rgba(255, 241, 216, ${0.55 * (1 - p)})`; c.lineWidth = 0.7; c.setLineDash([2, 1.8]);
                caixa(c, pl, pa, 3); c.stroke();
                c.setLineDash([]);
            }
            if (p > 0) {
                const e = mola(p);
                c.scale(e, e);
                c.fillStyle = CREME; caixa(c, pl, pa, 3); c.fill();
                rostinho(i, -pl / 2 + pa * 0.5, 0, pa * 0.4);
                const nome = textos().nomes[i].toUpperCase();
                c.font = '700 7.6px "Barlow Condensed", sans-serif';
                letra(nome, pa * 0.4, 2.7, 7.6 * Math.min(1, (pl - pa - 3) / c.measureText(nome).width), SILHUETA);
            }
            c.restore();
        }
    };
    // Enquanto cada um vê a carta e vota, o telão só diz quem já fez a sua parte.
    const espera = (feito) => (l) => [0, 1, 2, 3, 4].forEach(i => {
        const x = (i - 2) * l * 0.186, r = l * 0.074, p = feito(i);
        c.fillStyle = CREME; roda(c, x, 0, r * 1.13); c.fill();
        rostinho(i, x, 0, r);
        if (p <= 0) return;
        const e = mola(p);
        c.save();
        c.translate(x, r * 1.12); c.scale(e, e);
        c.fillStyle = SILHUETA; roda(c, 0, 0, r * 0.64); c.fill();
        c.fillStyle = CREME; roda(c, 0, 0, r * 0.54); c.fill();
        c.strokeStyle = SILHUETA; c.lineWidth = r * 0.2; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(-r * 0.24, r * 0.02); c.lineTo(-r * 0.05, r * 0.2); c.lineTo(r * 0.27, -r * 0.19); c.stroke();
        c.restore();
    });
    // A votação: quem aprovou de um lado, quem rejeitou do outro.
    const votacao = (p) => (l, a) => {
        [[true, LEI], [false, FORA]].forEach(([sim, cor], k) => {
            const x = (k ? 1 : -1) * l * 0.235, pl = l * 0.43, pa = a * 0.74, quem = [0, 1, 2, 3, 4].filter(i => VOTOU[i] === sim);
            c.save();
            c.translate(x, 0);
            c.fillStyle = CREME; caixa(c, pl, pa, 4); c.fill();
            c.save(); caixa(c, pl, pa, 4); c.clip(); c.fillStyle = cor; c.fillRect(-pl / 2, -pa / 2, pl, pa * 0.3); c.restore();
            voto(sim, 0, -pa * 0.35, pa * 0.12);
            const r = Math.min(9.6, pl / 7), vao = r * 2.25;
            quem.forEach((i, j) => {
                const e = mola(p(i));
                c.save();
                c.translate((j - (quem.length - 1) / 2) * vao, pa * 0.06); c.scale(e, e);
                rostinho(i, 0, 0, r);
                c.restore();
            });
            c.restore();
        });
    };
    // As cinco missões. `r[i]`: [de que lado, quanto já virou].
    const trilhaNoTelao = (nasce, r) => (l) => NUMEROS.forEach((n, i) => {
        const p = nasce(i), [cor, vira] = r[i] || ['vazia', 0], x = (i - 2) * l * 0.188;
        if (p <= 0) return;
        halo(x, 0, 21, cor === 'lei' ? AZUL : VERMELHO, passa(vira, 0.5, 1) * 0.7);
        poeFicha(x, -14 * (1 - mola(p)), l * 0.077, 'vazia', { para: cor, vira, n, alfa: lim(p * 2) });
    });
    // Um endereço, numa etiqueta de papel.
    function etiqueta(texto, x, y, p, tam = 15) {
        if (p <= 0) return;
        const e = mola(p);
        c.save();
        c.translate(x, y); c.scale(e, e);
        c.font = `700 ${tam}px "Barlow Condensed", sans-serif`;
        const l = c.measureText(texto).width + tam * 1.5, a = tam * 1.62;
        c.fillStyle = 'rgba(12, 2, 1, 0.5)'; c.translate(0, 1.8); caixa(c, l, a, a / 2); c.fill(); c.translate(0, -1.8);
        c.fillStyle = CREME; caixa(c, l, a, a / 2); c.fill();
        letra(texto, 0, tam * 0.35, tam, SILHUETA);
        c.restore();
    }
    // No app do iPad: a chave do Modo Party, com o nome dela, na mesma etiqueta.
    function chave(texto, x, y, p, liga, tam = 15) {
        if (p <= 0) return;
        const e = mola(p);
        c.save();
        c.translate(x, y); c.scale(e, e);
        c.font = `700 ${tam}px "Barlow Condensed", sans-serif`;
        const txt = c.measureText(texto).width, a = tam * 1.9, k = tam * 0.62, l = txt + tam * 1.4 + k * 4.2, meio = l / 2 - tam * 0.7 - k * 1.7;
        c.fillStyle = 'rgba(12, 2, 1, 0.5)'; c.translate(0, 1.8); caixa(c, l, a, a / 2); c.fill(); c.translate(0, -1.8);
        c.fillStyle = CREME; caixa(c, l, a, a / 2); c.fill();
        letra(texto, -l / 2 + tam * 0.7 + txt / 2, tam * 0.35, tam, SILHUETA);
        c.translate(meio, 0);
        c.fillStyle = 'rgba(42, 11, 6, 0.28)'; caixa(c, k * 3.4, k * 2, k); c.fill();
        c.save(); c.globalAlpha *= liga; c.fillStyle = '#EA7A1C'; caixa(c, k * 3.4, k * 2, k); c.fill(); c.restore();
        c.fillStyle = '#FFFFFF'; roda(c, entre(-k * 0.7, k * 0.7, liga), 0, k * 0.78); c.fill();
        c.restore();
    }
    // A primeira tela do site, com o endereço dele por perto. No app do iPad não há
    // site para abrir: o telão é ele mesmo, e o filme acaba na partida.
    const SITE = 'saloongame.com.br', DA_MESA = NO_IPAD ? TABLET : COMPUTADOR;
    const capa = (l, a) => { cidade(l, a); letra('Saloon', 0, l * 0.065, l * 0.185, CREME, 'Ultra', SILHUETA, 0.22); };
    const NO_MEIO = { x: 0, y: -14 };
    const PARTY = [
        {   // 1. O telão entra na mesa, e cada um chega pelo próprio celular
            frases: [0, 4.2], fim: 8.6,
            sons: [[0.62, 'thud'], ...(NO_IPAD ? [[1.05, 'chip'], [1.95, 'click'], [2.2, 'chip']] : [[1.0, 'chip'], [1.4, 'click'], [2.15, 'chip'], [3.15, 'chip']]), [4.4, 'click'], [4.65, 'click'], [5.5, 'card'], [6.05, 'card'], [6.6, 'card'], [7.15, 'card'], [7.7, 'card']],
            desenha(t) {
                camera(t, [[0, ...TUDO]]);
                sala();
                // o site aberto numa TV, num tablet e num computador: qualquer tela grande serve
                const cai = passa(t, 0.25, 0.65), sala_ = passa(t, 4.2, 4.6);
                const liga = NO_IPAD ? passa(t, 2.15, 2.5) : passa(t, 0.95, 1.3), forma = NO_IPAD ? TABLET : suave(passa(t, 2.05, 2.4)) + suave(passa(t, 3.05, 3.4));
                const pula = pulso(t, 2.05, 2.45, 0.15) + (NO_IPAD ? 0 : pulso(t, 3.05, 3.45, 0.15)), chegou = (i) => passa(t, 5.5 + i * 0.55, 5.85 + i * 0.55);
                todos(i => ({ aro: 0, luz: 0.7 * pulso(t, 5.4 + i * 0.55, 6.1 + i * 0.55, 0.2) }));
                if (cai > 0) telao(NO_MEIO.x, NO_MEIO.y - 7 * pula, forma, { s: 1 + 0.7 * (1 - freia(cai)) + 0.03 * pula, alfa: lim(cai * 2.5), liga, luz: 0.28 * liga },
                    [1 - sala_, capa], [sala_, entrada(chegou, 0.5 * passa(t, 4.8, 5.2) * (1 - passa(t, 8.0, 8.4)) * pulsa(5))]);
                if (NO_IPAD) chave(t18('party_mode_title'), 0, 64, passa(t, 1.0, 1.35) * (1 - passa(t, 4.2, 4.4)), suave(passa(t, 1.9, 2.15)), 17);
                else etiqueta(SITE, 0, 64, passa(t, 1.35, 1.7) * (1 - passa(t, 4.2, 4.4)), 19);
                NA_MAO.forEach((m, i) => {
                    const nasce = passa(t, 4.3 + i * 0.09, 4.65 + i * 0.09), le = pulso(t, 5.0 + i * 0.55, 5.6 + i * 0.55, 0.15), foi = passa(t, 5.5 + i * 0.55, 5.7 + i * 0.55);
                    // o que a câmera vê: um facho do celular até o QR code
                    if (le > 0) {
                        const alvo = { x: -39, y: NO_MEIO.y }, q = 26;
                        c.save();
                        const g = c.createLinearGradient(m.x, m.y, alvo.x, alvo.y);
                        g.addColorStop(0, `rgba(255, 241, 216, ${0.75 * le})`); g.addColorStop(1, `rgba(255, 241, 216, ${0.18 * le})`);
                        c.fillStyle = g;
                        const deLado = Math.abs(m.x - alvo.x) > Math.abs(m.y - alvo.y);
                        c.beginPath(); c.moveTo(m.x, m.y);
                        if (deLado) { c.lineTo(alvo.x, alvo.y - q); c.lineTo(alvo.x, alvo.y + q); } else { c.lineTo(alvo.x - q, alvo.y); c.lineTo(alvo.x + q, alvo.y); }
                        c.closePath(); c.fill();
                        c.restore();
                    }
                    celular(m.x, m.y, { s: 1.25 * mola(nasce) * (1 + 0.12 * le) }, [1, visor], [foi, () => { c.fillStyle = '#5A1808'; c.fillRect(-8, -15.5, 16, 31); voto(true, 0, 0, 6); }]);
                });
            }
        },
        {   // 2. O segredo fica no celular; o que é de todos, no telão
            frases: [0, 6.0], fim: 11.6,
            sons: [[0.35, 'card'], [0.5, 'card'], [0.65, 'card'], [2.25, 'card'], [4.75, 'chip'], [4.95, 'chip'], [5.15, 'chip'], [6.35, 'chip'], [6.6, 'chip'], [6.85, 'chip'], [7.55, 'thud'], [8.95, 'chip'], [9.65, 'chip'], [10.35, 'chip']],
            desenha(t) {
                const eva = [(CADEIRA[EVA].x + NA_MAO[EVA].x * 2) / 3, NA_MAO[EVA].y, 2.7];
                camera(t, [[0, ...TUDO], [1.1, ...TUDO], [1.95, ...eva], [3.75, ...eva], [4.55, ...TUDO]]);
                sala();
                const votos = passa(t, 6.0, 6.3), trilha = passa(t, 8.2, 8.5), festa = passa(t, 10.7, 11.0);
                const perto = passa(t, 1.2, 1.9) * (1 - passa(t, 3.8, 4.5)), daEva = suave(passa(t, 2.2, 2.75));
                todos(i => ({ aro: 0, dy: -4 * festa * Math.max(0, Math.sin(vida * 5 + i * 1.3)) }));
                const r = [['lei', 8.9], ['fora', 9.6], ['lei', 10.3]].map(([cor, q]) => [cor, suave(passa(t, q, q + 0.4))]);
                telao(NO_MEIO.x, NO_MEIO.y, DA_MESA, { luz: 0.28 + 0.2 * passa(t, 6.0, 6.4), s: 1 + 0.05 * passa(t, 6.0, 6.4) },
                    [1 - passa(t, 0.1, 0.4), entrada(() => 1)], [passa(t, 0.4, 0.7) * (1 - votos), espera((i) => passa(t, 4.75 + i * 0.12, 5.05 + i * 0.12))], [votos * (1 - trilha), votacao((i) => passa(t, 6.3 + i * 0.25, 6.6 + i * 0.25))],
                    [trilha, trilhaNoTelao((i) => passa(t, 8.3 + i * 0.07, 8.65 + i * 0.07), r)]);
                carimbo(t18('approved_team'), 0, NO_MEIO.y + 29, 17, passa(t, 7.45, 7.9) * (1 - passa(t, 8.15, 8.4)), LEI, 128);
                penumbra(eva[0], eva[1], 130, perto);
                // as cartas saem do telão e entram, viradas para baixo, em cada celular
                NA_MAO.forEach((m, i) => {
                    const p = freia(passa(t, 0.3 + i * 0.12, 0.85 + i * 0.12)), pos = vaiAte(NO_MEIO, m, p), chegou = passa(p, 0.93, 1), votou = passa(t, 4.7 + i * 0.12, 4.95 + i * 0.12);
                    celular(m.x, m.y, { luz: i === EVA ? passa(daEva, 0.5, 1) * perto * 0.9 : 0.5 * pulso(t, 4.7 + i * 0.12, 5.5 + i * 0.12, 0.2), cor: i === EVA && t < 4.6 ? AZUL : VOTOU[i] ? AZUL : VERMELHO, s: 1.25 * (1 + 0.1 * pulso(t, 4.7 + i * 0.12, 5.2 + i * 0.12, 0.2)) },
                        [1 - chegou, visor], [chegou, cartaNoCelular(arte.lei, i === EVA ? daEva * (1 - suave(passa(t, 3.7, 4.1))) : 0)], [votou * (1 - passa(t, 11.0, 11.3)), votoNoCelular(i)]);
                    if (t > 0.3 && p < 1) poeFace(arte.verso, pos.x, pos.y, { giro: entre(-1.2, 0, p), s: entre(0.75, 0.36, p), alfa: lim(p * 6) * (1 - chegou) });
                });
                balaoEm(CADEIRA[EVA].x + 3, CADEIRA[EVA].y - 40, 1, 'olho', passa(t, 2.85, 3.2) * (1 - passa(t, 3.7, 3.95)), ARO_LEI, CREME);
            }
        },
        {   // 3. Onde abrir: o site num computador ou tablet, ou o app no iPad
            frases: [0, 2.9], fim: 6.0,
            sons: [[0.45, 'thud'], [1.45, 'click'], [3.25, 'chip'], [3.55, 'chip'], [3.85, 'chip'], [4.6, 'chip'], [4.95, 'chip']],
            desenha(t) {
                camera(t, [[0, ...TUDO]]);
                sala();
                const vazia = passa(t, 0, 0.35), some = passa(t, 2.9, 3.2);
                if (vazia < 1) { c.save(); c.globalAlpha *= 1 - vazia; todos(() => ({ aro: 0 })); telao(NO_MEIO.x, NO_MEIO.y, COMPUTADOR, { luz: 0.48, s: 1.05 }, [1, trilhaNoTelao(() => 1, [['lei', 1], ['fora', 1], ['lei', 1]])]); c.restore(); }
                // no celular, o telão fica pequeno demais para a mesa ver
                const p = passa(t, 0.2, 0.6), nao = passa(t, 1.4, 1.7);
                const pequeno = (l, a) => { cidade(l, a); c.save(); c.scale(l / 141, l / 141); trilhaNoTelao(() => 1, [['lei', 1], ['fora', 1], ['lei', 1]])(141, 84); c.restore(); };
                celular(4 * Math.sin(t * 55) * pulso(t, 1.4, 1.8, 0.08), -4, { s: 3.9 * mola(p) * (1 - 0.5 * some), alfa: 1 - some }, [1, pequeno]);
                if (nao > 0 && some < 1) { c.save(); c.globalAlpha *= 1 - some; const e = mola(nao); xis(0, -4, 25 * e, SILHUETA, 13); xis(0, -4, 25 * e, ARO_FORA, 7.6); c.restore(); }
                if (t < 2.9) return;
                const nasce = (q) => mola(passa(t, q, q + 0.35));
                // a loja: o ícone do jogo e o botão de baixar
                const loja = [1, (l, a) => {
                    c.fillStyle = CREME; c.fillRect(-l / 2, -a / 2, l, a);
                    c.save(); sombra(c, 'rgba(42, 11, 6, 0.45)', 12, 5); c.fillStyle = SILHUETA; c.translate(0, -11); caixa(c, 45, 45, 10); c.fill(); c.restore();
                    poe(arte.icone, 0, -11, 46, 46);
                    c.save();
                    c.translate(0, 27);
                    c.fillStyle = LEI; caixa(c, 38, 15, 7.5); c.fill();
                    c.strokeStyle = CREME; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
                    c.beginPath(); c.moveTo(0, -4.4); c.lineTo(0, 3.6); c.moveTo(-3.6, 0.4); c.lineTo(0, 4); c.lineTo(3.6, 0.4); c.stroke();
                    c.restore();
                }];
                telao(-61, -92, COMPUTADOR, { s: 0.79 * nasce(3.2), luz: 0.25 * passa(t, 3.2, 3.5) }, [1, capa]);
                telao(82, -88, TABLET, { s: 0.62 * nasce(3.5), luz: 0.25 * passa(t, 3.5, 3.8) }, [1, capa]);
                etiqueta(SITE, 6, -20, passa(t, 3.8, 4.15), 19);
                telao(0, 70, TABLET, { s: 0.86 * nasce(4.55), luz: 0.3 * passa(t, 4.55, 4.9) }, loja);
                etiqueta('iPad · App Store', 0, 136, passa(t, 4.9, 5.25), 19);
            }
        }
    ];

    const FILMES = { GENERAL: CENAS, DELEGADO: DISTINTIVO, FARSANTE, REVOLVER: DUELO, PARTY: NO_IPAD ? PARTY.slice(0, 2) : PARTY };
    let filme = 'GENERAL', cenas = CENAS;
    const frasesDe = (n) => (filme === 'GENERAL' ? textos().cenas : textos().expansoes[filme])[n];
    const comeco = (n, k) => cenas[n].frases[k];
    const final = (n, k) => (k < cenas[n].frases.length - 1 ? cenas[n].frases[k + 1] : cenas[n].fim);

    // ── Um quadro ──
    const antes = document.createElement('canvas');                     // o quadro que estava na tela, para trocar macio
    let mistura = 0;                                                    // quanto dele ainda aparece
    // O papel tem a mesma altura no filme todo, a da frase mais comprida: em
    // celular estreito, uma de três linhas não empurra o desenho.
    function alturaDoPapel(papel) {
        papel.style.minHeight = '';
        const molde = papel.cloneNode(true), p = molde.lastElementChild;
        molde.removeAttribute('aria-live');
        molde.style.visibility = 'hidden';
        papel.after(molde);
        const alto = Math.max(...cenas.flatMap((_, n) => frasesDe(n).slice(1).map(f => { p.innerHTML = f; return molde.offsetHeight; })));
        molde.remove();
        if (alto) papel.style.minHeight = alto + 'px';
    }
    function mede() {
        const r = tela.getBoundingClientRect(), k = r.width ? tela.offsetWidth / r.width : 1;
        dpr = Math.min(3.4, (window.devicePixelRatio || 1) * (window.saloonEscala || 1) / k);
        L = tela.offsetWidth;
        A = tela.offsetHeight;
        const papel = $('aula-legenda');
        alturaDoPapel(papel);
        topo = papel.offsetTop + papel.offsetHeight;
        un = Math.min(L / 308, (A - topo) / 362);
        const l = Math.round(L * dpr), a = Math.round(A * dpr);
        if (tela.width !== l || tela.height !== a) { tela.width = l; tela.height = a; mistura = 0; }
    }
    function quadro() {
        const falta = { GENERAL: 'caras', PARTY: 'cidade' }[filme] || 'arma';   // a última peça que chega
        if (!arte.caras || !L || !arte[falta]) return;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.imageSmoothingQuality = 'high';
        c.fillStyle = '#1A0502';
        c.fillRect(0, 0, L, A);
        c.save();
        cenas[cena].desenha(agora);
        c.restore();
        // sombra atrás do papel da frase, para nada do desenho aparecer em volta dele
        const s = c.createLinearGradient(0, 0, 0, topo + 22);
        s.addColorStop(0, 'rgba(26, 5, 2, 1)'); s.addColorStop(0.8, 'rgba(26, 5, 2, 0.92)'); s.addColorStop(1, 'rgba(26, 5, 2, 0)');
        c.fillStyle = s;
        c.fillRect(0, 0, L, topo + 22);
        if (mistura > 0) { c.globalAlpha = mistura; c.drawImage(antes, 0, 0, L, A); c.globalAlpha = 1; }
    }

    // ── O passo a passo ──
    const RITMO = 0.85;                                                 // a velocidade das animações
    let cena = 0, frase = 0, agora = 0, tocados = 0;
    let laco = 0, ultimo = 0;
    const $ = (id) => document.getElementById(id);
    const primeira = () => cena === 0 && frase === 0;
    const ultima = () => cena === cenas.length - 1 && frase === cenas[cena].frases.length - 1;

    // Vai para a frase k da cena n, no segundo t.
    function vai(n, k = 0, t = REDUCED_MOTION ? final(n, k) : comeco(n, k)) {
        const segue = n === cena && Math.abs(t - agora) < 0.05;         // emenda na animação de antes
        if (arte.caras && tela.width && !segue && !REDUCED_MOTION) {
            antes.width = tela.width;
            antes.height = tela.height;
            antes.getContext('2d').drawImage(tela, 0, 0);
            mistura = 1;
        }
        cena = n;
        frase = k;
        agora = t;
        tocados = cenas[n].sons.filter(s => s[0] < t).length;
        const txt = frasesDe(n), p = $('aula-frase');
        $('aula-titulo').textContent = `${n + 1}. ${txt[0]}`;
        p.innerHTML = txt[1 + k];
        p.classList.remove('entra');
        void p.offsetWidth;
        p.classList.add('entra');
        $('aula-proximo').textContent = I18N[LANG][ultima() ? 'aula_fim' : 'next'];
        $('aula-volta').classList.toggle('hidden', primeira());
        mostra();
    }
    function mostra() {
        const s = cenas[cena], ini = comeco(cena, frase), fim = final(cena, frase);
        const p = (frase + lim((agora - ini) / (fim - ini))) / s.frases.length;
        [...$('aula-barras').children].forEach((b, i) => { b.firstChild.style.transform = `scaleX(${i < cena ? 1 : i > cena ? 0 : p.toFixed(4)})`; });
        $('aula-proximo').classList.toggle('chama', agora >= fim);      // já dá para seguir
        quadro();
    }
    function adiante() {
        if (ultima()) return closeTutorial();
        if (frase < cenas[cena].frases.length - 1) vai(cena, frase + 1); else vai(cena + 1);
    }
    function volta() {
        if (primeira()) return;
        if (frase > 0) vai(cena, frase - 1); else vai(cena - 1, cenas[cena - 1].frases.length - 1);
    }
    // Passam `d` segundos. A animação para no fim da frase; `vida` segue.
    function anda(d) {
        const s = cenas[cena];
        vida += d;
        mistura = Math.max(0, mistura - d / 0.35);
        agora = Math.min(final(cena, frase), agora + d * RITMO);
        while (tocados < s.sons.length && agora >= s.sons[tocados][0]) AudioManager.playSFX(s.sons[tocados++][1]);
        mostra();
    }
    function passo(instante) {
        if (!tela.offsetWidth) return para();
        laco = requestAnimationFrame(passo);
        const d = Math.min(0.05, Math.max(0, (instante - ultimo) / 1000));
        ultimo = instante;
        anda(d);
    }
    function para() { cancelAnimationFrame(laco); laco = 0; }

    return {
        CENAS, FILMES, prepara, vai, anda, para, adiante, volta, final,
        onde: () => [cena, frase, agora],
        tem: (qual) => !!FILMES[qual],
        async abre(qual = 'GENERAL') {
            filme = qual;
            cenas = FILMES[qual];
            tela = $('aula-palco');
            c = tela.getContext('2d');
            $('aula-barras').innerHTML = cenas.map(() => '<i><b></b></i>').join('');
            // Tocar na mesa também passa; do lado esquerdo, volta.
            tela.onclick = (e) => {
                const r = tela.getBoundingClientRect();
                if (e.clientX - r.left < r.width * 0.3) volta(); else if (!ultima()) adiante();
            };
            $('aula-proximo').onclick = adiante;
            $('aula-volta').onclick = volta;
            mede();
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.clearRect(0, 0, tela.width, tela.height);                 // nada do filme anterior enquanto as peças chegam
            mistura = vida = cena = agora = 0;
            vai(0);
            await prepara();
            if (qual === 'PARTY') await preparaParty();
            else if (qual !== 'GENERAL') await preparaExtras();
            if (filme !== qual) return;                                 // já abriram outro
            para();
            mede();
            vai(0);
            if (REDUCED_MOTION) return;
            ultimo = performance.now();
            laco = requestAnimationFrame(passo);
        },
        // A janela mudou de tamanho.
        ajusta() { if (tela && tela.offsetWidth && arte.caras) { mede(); quadro(); } }
    };
})();
window.addEventListener('resize', () => Aula.ajusta());
