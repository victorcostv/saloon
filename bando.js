// ════════════════════════════════════════════
// BANDO — os cinco da mesa, vivos
// ════════════════════════════════════════════
//
// A mesa da primeira tela é uma folha só (images/inicio/mesa*). Em cima, a
// arte sem os dois da frente; embaixo, recortados, os dois e as cartas que o da
// esquerda segura. Aqui a folha vira uma malha, e cada ponto dela sabe quanto
// acompanha o peito, a cabeça, o rosto e a mão da sua figura: o pescoço dobra em
// vez de quebrar, e a mão levanta sem arrastar a mesa.
//
// Quem manda é a berlinda: de tempos em tempos a mesa encara alguém, que se
// esconde nas próprias cartas. Cada um reage no seu tempo.
//
//   Bando.monta(pai)     cria a caixa que o inicio.js posiciona
//   Bando.veste(corte)   carrega a folha do corte da tela (celular ou larga)
//   Bando.pronto()       a promessa de que a mesa já pode aparecer
//   Bando.desenha(t)     um quadro; t é o relógio do salão, em segundos
//   Bando.alguemEntrou() todos olham para a porta
//
// Medidas em unidades da arte (1206 de largura), com y = 0 no alto da folha.
// Sem WebGL, ou para quem prefere menos movimento, a mesa é a mesma, parada.

const Bando = (() => {
    const FOLGA = 16;                            // sobra em cima, para os chapéus
    // Onde cada peça mora na arte (x, y, largura, altura) e na folha (x, y).
    const PECAS = {
        cartas: [432, 215, 45, 40, 576, 753],
        esq: [186, 4, 292, 328, 0, 753],
        dir: [750, 12, 276, 320, 296, 753]
    };
    const lim = (v) => Math.min(1, Math.max(0, v));
    const macio = (a, b, v) => { const x = lim((v - a) / (b - a)); return x * x * (3 - 2 * x); };
    const px = (v) => Math.floor(v + 0.5);
    const calombo = (cx, cy, a, b) => (x, y) => Math.exp(-(((x - cx) / a) ** 2) - ((y - cy) / b) ** 2);

    // ── As figuras ──────────────────────────────
    // `gola` é a linha que separa a cabeça do corpo (x, y, meia-largura da
    // dobra). `peito` e `braco` dizem quanto um ponto acompanha cada parte:
    // tudo some antes de encostar na mesa e na cadeira, que não se mexem.
    // `mania` é o gesto da mão: quantas batidas, a duração de cada uma e entre
    // quantos segundos ele volta.
    const GENTE = [
        {   // da frente, à esquerda: segura as cartas
            x: 300, perfil: 1, eixo: [274, 146], quadril: [262, 262], folego: 4.1,
            gola: [[210, 122, 14], [246, 134, 14], [280, 149, 9], [302, 147.5, 4], [320, 152.5, 3], [345, 160, 3]],
            peito: (x, y) => 1 - macio(140, 262, y),
            braco: (x, y) => macio(374, 434, x) * macio(188, 214, y)
        },
        {   // de trás, à esquerda
            x: 440, eixo: [436, 98], quadril: [442, 172], folego: 3.6, pende: 1.8, rosto: calombo(452, 60, 34, 30),
            gola: [[370, 72, 12], [400, 80, 12], [412, 86, 12], [435, 97, 11], [455, 102, 8], [470, 97, 8], [500, 90, 8]],
            peito: (x, y) => (1 - macio(96, 172, y)) * macio(360, 388, x),
            braco: calombo(507, 184, 15, 13), mania: [2, 0.3, 4, 9]          // bate duas vezes, como quem passa a vez
        },
        {   // o do meio
            x: 608, eixo: [608, 92], quadril: [608, 172], folego: 4.4, pende: 0.6, rosto: calombo(608, 58, 36, 30),
            gola: [[540, 66, 10], [575, 74, 10], [590, 82, 11], [608, 92, 12], [626, 86, 11], [640, 80, 10], [680, 72, 10]],
            peito: (x, y) => 1 - macio(90, 172, y)
        },
        {   // de trás, à direita
            x: 780, eixo: [790, 102], quadril: [784, 172], folego: 3.9, pende: -1.8, rosto: calombo(772, 62, 34, 30),
            gola: [[720, 80, 9], [745, 92, 9], [762, 104, 9], [790, 108, 11], [812, 96, 11], [830, 93, 11], [860, 85, 10]],
            peito: (x, y) => (1 - macio(96, 172, y)) * (1 - macio(842, 866, x)),
            braco: calombo(712, 182, 15, 14), mania: [1, 1.2, 5, 10]         // mexe os dedos, devagar
        },
        {   // da frente, à direita: tamborila na mesa
            x: 920, perfil: -1, eixo: [944, 152], quadril: [950, 262], folego: 4.3,
            gola: [[860, 170, 3], [895, 166.5, 3], [900, 165.5, 3], [905, 162.5, 2.5], [912, 158.5, 3], [920, 160, 6], [940, 163, 11], [969, 150, 14], [1010, 134, 14]],
            peito: (x, y) => 1 - macio(146, 262, y),
            braco: (x, y) => (1 - macio(770, 830, x)) * macio(214, 228, y), mania: [4, 0.2, 2.5, 7]
        }
    ];
    const CARTAS = 5;                            // a sexta "figura": as cartas na mão

    function pesoDaCabeca(g, x, y) {
        const l = g.gola;
        let i = 0;
        while (i < l.length - 2 && x > l[i + 1][0]) i++;
        const [a, b] = [l[i], l[i + 1]], u = lim((x - a[0]) / (b[0] - a[0]));
        const linha = a[1] + (b[1] - a[1]) * u, meia = a[2] + (b[2] - a[2]) * u;
        return 1 - macio(linha - meia, linha + meia, y);
    }

    // ── A malha ─────────────────────────────────
    const passos = (a, b, d) => {
        const n = Math.max(1, Math.round((b - a) / d));
        return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
    };
    // Um pedaço da folha em quadradinhos: `xs` e `ys` são as linhas da grade.
    function grade(m, xs, ys, naFolha, pesos) {
        const base = m.pontos.length / 9;
        for (const y of ys) for (const x of xs) m.pontos.push(x, y, ...naFolha(x, y), ...pesos(x, y));
        for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
            const a = base + j * xs.length + i, b = a + xs.length;
            m.cantos.push(a, a + 1, b, b, a + 1, b + 1);
        }
    }
    function malha() {
        const m = { pontos: [], cantos: [] }, { x0, x1, w, h, esc } = corte, H = folha.naturalHeight;
        // A arte inteira. Só os três de trás se mexem: longe deles, a grade é larga.
        grade(m, [x0, ...passos(334, 896, 5), x1], [0, ...passos(6, 216, 5), h / esc],
            (x, y) => [(x - x0) * esc / w, y * esc / H],
            (x, y) => {
                const i = x < 522 ? 1 : x < 700 ? 2 : 3, g = GENTE[i];
                if (x < 334 || x > 896 || y > 215) return [i, 0, 0, 0, 0];
                const c = pesoDaCabeca(g, x, y);
                return [i, g.peito(x, y), c, c * g.rosto(x, y), g.braco ? g.braco(x, y) : 0];
            });
        for (const nome of ['cartas', 'esq', 'dir']) {
            // Na folha e na arte a peça ocupa os mesmos pixels: parada, ela é a pintura.
            const [x, y, larg, alt, fx, fy] = PECAS[nome].map((v, i) => px((i ? v : v - x0) * esc));
            const i = nome === 'cartas' ? CARTAS : nome === 'esq' ? 0 : 4, g = GENTE[i];
            const ax = x / esc + x0, ay = y / esc, bx = ax + larg / esc, by = ay + alt / esc;
            grade(m, passos(ax, bx, g ? 4.5 : 45), passos(ay, by, g ? 4.5 : 45),
                (X, Y) => [((X - ax) * esc + fx) / w, ((Y - ay) * esc + fy) / H],
                (X, Y) => (g ? [i, g.peito(X, Y), pesoDaCabeca(g, X, Y), 0, g.braco(X, Y)] : [i, 0, 1, 0, 1]));
        }
        return m;
    }

    // ── A placa de vídeo ────────────────────────
    const VERTICE = `
        attribute vec2 p, f; attribute float i; attribute vec4 peso;
        uniform vec3 osso[36]; uniform vec2 rosto[6]; uniform vec4 tela;
        varying vec2 q;
        vec2 leva(int n) { vec3 a = vec3(p, 1.0); return vec2(dot(osso[n], a), dot(osso[n + 1], a)) - p; }
        void main() {
            int k = int(i + 0.5), n = k * 6;
            vec2 r = p + peso.x * leva(n) + peso.y * leva(n + 2) + peso.z * rosto[k] + peso.w * leva(n + 4);
            gl_Position = vec4(r * tela.xy + tela.zw, 0.0, 1.0);
            q = f;
        }`;
    const PONTO = `
        precision mediump float;
        uniform sampler2D arte; varying highp vec2 q;
        void main() { gl_FragColor = texture2D(arte, q); }`;

    let caixa, corte = null, folha = null, gl = null, onde = null, quantos = 0, espera = null;

    function ligaPlaca(tela) {
        const g = tela.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
        if (!g) return false;
        const prog = g.createProgram();
        for (const [tipo, texto] of [[g.VERTEX_SHADER, VERTICE], [g.FRAGMENT_SHADER, PONTO]]) {
            const s = g.createShader(tipo);
            g.shaderSource(s, texto);
            g.compileShader(s);
            g.attachShader(prog, s);
        }
        g.linkProgram(prog);
        if (!g.getProgramParameter(prog, g.LINK_STATUS)) return false;
        g.useProgram(prog);
        const m = malha();
        quantos = m.cantos.length;
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
        g.bufferData(g.ARRAY_BUFFER, new Float32Array(m.pontos), g.STATIC_DRAW);
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
        g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.cantos), g.STATIC_DRAW);
        [['p', 2, 0], ['f', 2, 2], ['i', 1, 4], ['peso', 4, 5]].forEach(([nome, n, em]) => {
            const a = g.getAttribLocation(prog, nome);
            g.enableVertexAttribArray(a);
            g.vertexAttribPointer(a, n, g.FLOAT, false, 36, em * 4);
        });
        g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, folha);
        for (const q of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
        if (g.getError()) return false;
        g.enable(g.BLEND);
        g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        g.viewport(0, 0, tela.width, tela.height);
        const { x0, esc } = corte, sx = 2 * esc / tela.width, sy = -2 * esc / tela.height;
        g.uniform4f(g.getUniformLocation(prog, 'tela'), sx, sy, -1 - x0 * sx, 1 + corte.folga * sy);
        onde = { osso: g.getUniformLocation(prog, 'osso'), rosto: g.getUniformLocation(prog, 'rosto') };
        gl = g;
        return true;
    }
    // A mesma mesa, montada uma vez e parada.
    function pinta(tela) {
        const c = tela.getContext('2d'), { w, h, x0, esc } = corte, f = tela.height - h;
        c.drawImage(folha, 0, 0, w, h, 0, f, w, h);
        for (const nome of ['cartas', 'esq', 'dir']) {
            const [x, y, larg, alt, fx, fy] = PECAS[nome].map((v, i) => px((i ? v : v - x0) * esc));
            c.drawImage(folha, fx, fy, larg, alt, x, y + f, larg, alt);
        }
    }
    function arma() {
        const nova = () => {
            const t = document.createElement('canvas');
            t.width = corte.w;
            t.height = corte.h + px(corte.folga * corte.esc);
            return t;
        };
        const antiga = gl;
        gl = null;
        let tela = nova(), viva = false;
        // Se a placa falhar no meio do caminho, a mesa aparece do mesmo jeito, parada.
        try { viva = !REDUCED_MOTION && ligaPlaca(tela); } catch (e) { gl = null; }
        if (!viva) { tela = nova(); pinta(tela); }
        // O sistema pode tomar a placa enquanto o app está no fundo: na volta, a
        // mesa é montada de novo.
        tela.addEventListener('webglcontextlost', () => {
            const refaz = () => { if (caixa.contains(tela)) arma(); };
            if (document.hidden) document.addEventListener('visibilitychange', refaz, { once: true });
            else refaz();
        });
        if (gl) quadro();
        caixa.replaceChildren(tela);
        if (antiga) antiga.getExtension('WEBGL_lose_context')?.loseContext();     // devolve a memória da outra
    }

    // ── Um quadro ───────────────────────────────
    const ossos = new Float32Array(108), rostos = new Float32Array(12);
    // Gira `graus` em volta de um ponto e anda (dx, dy); `lg` alarga.
    function osso(n, [cx, cy], graus, dx, dy, lg = 1) {
        const a = graus * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        ossos.set([c * lg, -s, cx - cx * c * lg + cy * s + dx, s * lg, c, cy - cx * s * lg - cy * c + dy], n);
    }
    function quadro() {
        GENTE.forEach((g, i) => {
            const n = i * 18, ar = Math.sin(relogio * 2 * Math.PI / g.folego + i * 1.9);
            // Ninguém fica estátua: a cabeça sempre balança um nada.
            const lado = vida[i].lado.x + 0.07 * Math.sin(relogio * 0.9 + i * 2.1) + 0.04 * Math.sin(relogio * 1.9 + i);
            const baixa = vida[i].baixa.x + 0.07 * Math.sin(relogio * 0.73 + i * 1.3) + 0.03 * Math.sin(relogio * 2.1 + i * 3);
            // O peito sobe e abre com o ar, e o tronco vai um pouco atrás da cabeça.
            osso(n, g.quadril, vida[i].tronco.x, 0, -0.75 - 0.75 * ar, 1 + 0.004 * (1 + ar));
            if (g.perfil) {
                // De perfil, a cabeça baixa para as cartas ou se ergue para a mesa.
                osso(n + 6, g.eixo, g.perfil * 4.9 * baixa, g.perfil * 0.9 * baixa, 0);
            } else {
                // De frente, ela vira para os lados e baixa a aba.
                osso(n + 6, g.eixo, 3.6 * lado + g.pende * baixa, 3.2 * lado, 2 * baixa);
                rostos.set([3.6 * lado, 3 * baixa], i * 2);
            }
        });
        // As mãos: o da esquerda ergue as cartas para espiar, o da direita
        // tamborila, e os de trás mexem o punho apoiado.
        const e = vida[0].mao.x + 0.05 * Math.sin(relogio * 1.1), erguida = [[380, 268], -2.8 * e, -1.8 * e, -2.8 * e];
        osso(12, ...erguida);
        osso(CARTAS * 18 + 12, ...erguida);
        osso(CARTAS * 18 + 6, [448, 248], -6.5 * e - 1.6 * e * Math.sin(relogio * 1.3), -0.3 * e, -2 * e);
        osso(1 * 18 + 12, [0, 0], 0, 0, -3.6 * bate(1));
        osso(3 * 18 + 12, [0, 0], 0, 1.2 * bate(3), -3 * bate(3));
        osso(4 * 18 + 12, [830, 264], 3.4 * bate(4) + 0.3 * Math.sin(relogio * 0.8), 0, 0);
        gl.uniform3fv(onde.osso, ossos);
        gl.uniform2fv(onde.rosto, rostos);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES, quantos, gl.UNSIGNED_SHORT, 0);
    }

    // ── Quem olha para quem ─────────────────────
    // Cada parte do corpo é uma mola: sai devagar, chega e assenta.
    const mola = (ritmo, freio) => ({ x: 0, v: 0, alvo: 0, ritmo, freio });
    const anda = (m, dt) => {
        m.v += ((m.alvo - m.x) * m.ritmo * m.ritmo - 2 * m.freio * m.ritmo * m.v) * dt;
        m.x += m.v * dt;
    };
    const vida = GENTE.map((g, i) => ({
        lado: mola(5.2, 0.82), baixa: mola(5, 0.8), tronco: mola(3, 0.9), mao: mola(5.5, 0.85),
        agenda: [],                              // o que vem: [quando, lado, cabeça baixa]
        bateu: 1.5 + i
    }));
    let relogio = 0, berlinda = 2, troca = 0, cisma = 3;
    const acaso = (a, b) => a + Math.random() * (b - a);

    // De 0 a 1: a mão no ar durante as batidas da mania.
    function bate(i) {
        const [n, dura] = GENTE[i].mania, x = (relogio - vida[i].bateu) / dura;
        return x > 0 && x < n ? Math.pow(Math.sin(Math.PI * (x % 1)), 2) * (1 - 0.12 * Math.floor(x)) : 0;
    }
    // Para onde a figura `i` vira quando a berlinda é `j`: o lado (-1 a 1) e a
    // cabeça baixa (1, nas cartas) ou erguida (-1).
    function mira(i, j) {
        if (i === j) return [0, 1];
        if (GENTE[i].perfil) return [0, acaso(-1, -0.5)];
        return [Math.max(-1, Math.min(1, (GENTE[j].x - GENTE[i].x) / 260)), GENTE[j].perfil ? acaso(0.1, 0.35) : acaso(-0.35, 0)];
    }
    function encara(j, demora) {
        berlinda = j;
        troca = relogio + acaso(3, 5.2);
        vida.forEach((v, i) => {
            // Nem todo mundo dá bola: um ou outro continua nas próprias cartas.
            const vira = i !== j && Math.random() < 0.25 ? [acaso(-0.3, 0.3), acaso(0.5, 0.9)] : mira(i, j);
            v.agenda = [[relogio + (i === j ? 0.05 : acaso(0.05, demora)), ...vira]];
        });
    }
    function vive(dt) {
        if (relogio >= troca) {
            let j;
            do j = Math.floor(acaso(0, 5)); while (j === berlinda);
            encara(j, 1.1);
        }
        // Entre uma encarada e outra, alguém dá uma espiada nas próprias cartas.
        if (relogio >= cisma) {
            cisma = relogio + acaso(1.4, 3.2);
            const v = vida[Math.floor(acaso(0, 5))];
            if (!v.agenda.length && v.baixa.alvo < 0.4) {
                v.agenda = [[relogio, v.lado.alvo * 0.3, acaso(0.7, 1)], [relogio + acaso(1, 1.9), v.lado.alvo, v.baixa.alvo]];
            }
        }
        vida.forEach((v, i) => {
            const { perfil, mania } = GENTE[i];
            if (v.agenda.length && relogio >= v.agenda[0][0]) {
                [, v.lado.alvo, v.baixa.alvo] = v.agenda.shift();
                v.lado.ritmo = v.baixa.ritmo = acaso(4.2, 6.4);              // ora de relance, ora sem pressa
                v.tronco.alvo = perfil ? perfil * 0.7 * v.baixa.alvo : 0.9 * v.lado.alvo;
                v.mao.alvo = v.baixa.alvo > 0.4 ? 1 : 0;
            }
            if (mania && relogio > v.bateu + mania[0] * mania[1]) {
                v.bateu = relogio + (mania[0] > 2 && Math.random() < 0.3 ? 0.35 : acaso(mania[2], mania[3]));
            }
            [v.lado, v.baixa, v.tronco, v.mao].forEach(m => anda(m, dt));
        });
    }

    return {
        get folga() { return corte ? corte.folga : FOLGA; },

        monta(pai) {
            caixa = document.createElement('div');
            caixa.className = 'sl-arte sl-bando';
            pai.appendChild(caixa);
            return caixa;
        },

        // `c`: colunas x0 a x1 da arte e o tamanho dela no arquivo (w × h pixels).
        veste(c) {
            const esc = c.w / (c.x1 - c.x0);
            const este = corte = { ...c, esc, folga: px(FOLGA * esc) / esc };
            const nova = new Image();
            nova.src = 'images/inicio/' + c.mesa;
            espera = nova.decode().catch(() => {}).then(() => {
                if (corte !== este || !nova.naturalWidth) return;
                folha = nova;
                arma();
            });
        },
        pronto: () => espera,

        desenha(t) {
            const dt = Math.min(0.05, Math.max(0, t - relogio));
            relogio = t;
            if (!gl) return;
            vive(dt);
            quadro();
        },
        alguemEntrou() { encara(2, 0.35); }
    };
})();
