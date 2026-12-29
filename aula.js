// ════════════════════════════════════════════
// AULA — o "Como jogar" contado em cenas
// ════════════════════════════════════════════
//
// Uma rodada numa mesa vista de cima, sempre com os mesmos cinco jogadores.
// Cada toque traz uma frase: a animação dela acontece e espera o próximo
// toque. Uma cena é uma função do tempo: dado o segundo, ela desenha o quadro
// num <canvas>. Por isso dá para parar, voltar e filmar.
//
//   Aula.abre()     começa da primeira frase (showTutorial, em app.js)
//   Aula.para()     a tela fechou
//   Aula.vai(n, k)  vai para a frase k da cena n
//
// As medidas são em unidades da mesa: o centro dela é (0, 0) e a borda fica a
// 112. A câmera ([x, y, zoom]) diz que pedaço aparece. As frases e os nomes
// ficam no i18n.js (`aula`), uma lista por cena, na ordem em que entram.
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
    const doSVG = (texto, lado = 300) => {
        const svg = texto.slice(texto.indexOf('<svg'), texto.lastIndexOf('</svg>') + 6)
            .replace('<svg ', `<svg width="${lado}" height="${lado}" `);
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

    // `dupla`: [rótulo, nome] do parceiro, que só vem na carta dos fora da lei.
    function carta(moldura, naipe, nome, cor, dupla) {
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
            x.fillStyle = cor; caixa(x, 26, 14.4, 2.6); x.fill();
            x.fillStyle = CREME;
            x.font = '700 4.1px "Barlow Condensed", sans-serif';
            x.fillText(dupla[0].toUpperCase(), 0, -2.3);
            x.font = '700 7.6px "Barlow Condensed", sans-serif';
            x.fillText(dupla[1].toUpperCase(), 0, 5, 23);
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
            arte.verso = carta(verso);
            arte.lei = carta(frenteLei, naipeLei, t('role_law'), LEI);
            for (const [i, par] of [[BETO, DUDA], [DUDA, BETO]]) arte['fora' + i] = carta(frenteFora, naipeFora, t('role_outlaw'), FORA, [textos().dupla, textos().nomes[par]]);
            ['lei', 'fora', 'vazia', 'estrela'].forEach((x, i) => { arte['f-' + x] = ficha(f[i]); });
            arte.xerife = estrela(astro);
            arte.caras = arte.caras || await Promise.all(GENTE.map(g => retrato(g.look)));
        })().catch(e => { artePronta = null; throw e; }));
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
        const lado = Math.cos(PI * vira), k = s * 1.08 * (1 + 0.07 * brilho);
        poe(lado > 0 ? arte.verso : arte[GENTE[i].lei ? 'lei' : 'fora' + i], x, y - Math.sin(PI * vira) * 9, 58, 78,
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
    // nome.
    function pessoa(i, { s = 1, apaga = 0, aro = 1, luz = 0, dy = 0 } = {}) {
        if (s <= 0.01) return;
        const { x, y } = CADEIRA[i], nome = textos().nomes[i].toUpperCase();
        c.save();
        c.translate(x, y + dy);
        c.scale(s, s);
        halo(0, 0, 50, OURO, luz);
        c.drawImage(arte.caras[i], -36, -36, 72, 72);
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
        const direita = i === BETO || i === DUDA ? -1 : 1, m = mola(p);
        c.save();
        c.translate(CADEIRA[i].x + direita * (i === ANA ? 37 : 27), CADEIRA[i].y - (i === ANA ? 16 : 37)); c.scale(m, m);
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
    // A Ana diz quem vai: cada parte da fala aparece na sua vez.
    function fala(partes, p, quanto) {
        if (p <= 0) return;
        const m = freia(p), { x, y } = CADEIRA[ANA];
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
    const comeco = (n, k) => CENAS[n].frases[k];
    const final = (n, k) => (k < CENAS[n].frases.length - 1 ? CENAS[n].frases[k + 1] : CENAS[n].fim);

    // ── Um quadro ──
    const antes = document.createElement('canvas');                     // o quadro que estava na tela, para trocar macio
    let mistura = 0;                                                    // quanto dele ainda aparece
    function mede() {
        const r = tela.getBoundingClientRect(), k = r.width ? tela.offsetWidth / r.width : 1;
        dpr = Math.min(3.4, (window.devicePixelRatio || 1) * (window.saloonEscala || 1) / k);
        L = tela.offsetWidth;
        A = tela.offsetHeight;
        const papel = $('aula-legenda');
        topo = papel.offsetTop + papel.offsetHeight;
        un = Math.min(L / 308, (A - topo) / 362);
        const l = Math.round(L * dpr), a = Math.round(A * dpr);
        if (tela.width !== l || tela.height !== a) { tela.width = l; tela.height = a; mistura = 0; }
    }
    function quadro() {
        if (!arte.caras || !L) return;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.imageSmoothingQuality = 'high';
        c.fillStyle = '#1A0502';
        c.fillRect(0, 0, L, A);
        c.save();
        CENAS[cena].desenha(agora);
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
    const ultima = () => cena === CENAS.length - 1 && frase === CENAS[cena].frases.length - 1;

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
        tocados = CENAS[n].sons.filter(s => s[0] < t).length;
        const txt = textos().cenas[n], p = $('aula-frase');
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
        const s = CENAS[cena], ini = comeco(cena, frase), fim = final(cena, frase);
        const p = (frase + lim((agora - ini) / (fim - ini))) / s.frases.length;
        [...$('aula-barras').children].forEach((b, i) => { b.firstChild.style.transform = `scaleX(${i < cena ? 1 : i > cena ? 0 : p.toFixed(4)})`; });
        $('aula-proximo').classList.toggle('chama', agora >= fim);      // já dá para seguir
        quadro();
    }
    function adiante() {
        if (ultima()) return closeTutorial();
        if (frase < CENAS[cena].frases.length - 1) vai(cena, frase + 1); else vai(cena + 1);
    }
    function volta() {
        if (primeira()) return;
        if (frase > 0) vai(cena, frase - 1); else vai(cena - 1, CENAS[cena - 1].frases.length - 1);
    }
    // Passam `d` segundos. A animação para no fim da frase; `vida` segue.
    function anda(d) {
        const s = CENAS[cena];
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
        CENAS, prepara, vai, anda, para, adiante, volta, final,
        onde: () => [cena, frase, agora],
        async abre() {
            tela = $('aula-palco');
            c = tela.getContext('2d');
            $('aula-barras').innerHTML = CENAS.map(() => '<i><b></b></i>').join('');
            // Tocar na mesa também passa; do lado esquerdo, volta.
            tela.onclick = (e) => {
                const r = tela.getBoundingClientRect();
                if (e.clientX - r.left < r.width * 0.3) volta(); else if (!ultima()) adiante();
            };
            $('aula-proximo').onclick = adiante;
            $('aula-volta').onclick = volta;
            mede();
            mistura = vida = 0;
            vai(0);
            await prepara();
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
