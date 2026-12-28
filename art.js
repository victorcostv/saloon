// ════════════════════════════════════════════════════════════
// SALOON — art.js : naipes e fichas em SVG (gerados nesta arte)
// Naipes ilustrados substituem ♠♣♦♥. Tudo inline, sem <defs>/<use>
// para nunca colidir IDs quando o mesmo naipe aparece N vezes.
// ════════════════════════════════════════════════════════════

const SUIT_COLORS = {
    LAW:          { fill: '#2563eb', outline: '#1d4ed8' },
    DELEGADO:     { fill: '#2563eb', outline: '#1d4ed8' },
    ESCRIVAO:     { fill: '#2563eb', outline: '#1d4ed8' },
    OUTLAW:       { fill: '#dc2626', outline: '#b91c1c' },
    BOSS:         { fill: '#dc2626', outline: '#b91c1c' },
    FALSIFICADOR: { fill: '#dc2626', outline: '#b91c1c' }
};

const STAR_POLY = "50.0,16.0 59.1,39.5 84.2,40.9 64.7,56.8 71.2,81.1 50.0,67.5 28.8,81.1 35.3,56.8 15.8,40.9 40.9,39.5";
const STAR_TIPS_R = 7;
const SKULL_PATH = "M50 10 C27 10 15 26 15 44 C15 56 21 63 28 67 L28 78 Q28 85 35 85 L65 85 Q72 85 72 78 L72 67 C79 63 85 56 85 44 C85 26 73 10 50 10 Z";

function _starPaths() {
    let tips = '';
    for (let i = 0; i < 5; i++) {
        const a = (-90 + 72 * i) * Math.PI / 180;
        tips += `<circle cx="${(50 + 36 * Math.cos(a)).toFixed(1)}" cy="${(52 + 36 * Math.sin(a)).toFixed(1)}" r="7"/>`;
    }
    return `<polygon points="${STAR_POLY}"/>${tips}`;
}

// ── Naipes (viewBox 0 0 100 100) ──
function suitStar(fill, outline) {
    const base = _starPaths();
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">`
        + `<g fill="${outline}" stroke="${outline}" stroke-width="7" stroke-linejoin="round">${base}</g>`
        + `<g fill="${fill}">${base}</g>`
        + `<circle cx="50" cy="52" r="10.5" fill="none" stroke="${outline}" stroke-width="3.5"/></svg>`;
}
function suitSkull(fill, outline, holes) {
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">`
        + `<path d="${SKULL_PATH}" fill="${outline}" stroke="${outline}" stroke-width="7" stroke-linejoin="round"/>`
        + `<path d="${SKULL_PATH}" fill="${fill}"/>`
        + `<ellipse cx="36.5" cy="46" rx="9.5" ry="11" fill="${holes}"/>`
        + `<ellipse cx="63.5" cy="46" rx="9.5" ry="11" fill="${holes}"/>`
        + `<path d="M50 58 L43.5 69 Q50 73 56.5 69 Z" fill="${holes}"/>`
        + `<rect x="41.5" y="76" width="4" height="9" rx="2" fill="${holes}"/>`
        + `<rect x="54.5" y="76" width="4" height="9" rx="2" fill="${holes}"/></svg>`;
}
function suitDelegado(fill, outline) {
    const base = _starPaths();
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">`
        + `<circle cx="50" cy="52" r="45" fill="none" stroke="${outline}" stroke-width="7"/>`
        + `<g transform="translate(50 52) scale(0.7) translate(-50 -52)">`
        + `<g fill="${outline}" stroke="${outline}" stroke-width="7" stroke-linejoin="round">${base}</g>`
        + `<g fill="${fill}">${base}</g>`
        + `<circle cx="50" cy="52" r="10.5" fill="none" stroke="${outline}" stroke-width="3.5"/></g></svg>`;
}
function suitBoss(fill, outline, holes) {
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">`
        + `<g transform="translate(0 11) scale(0.96) translate(2 0)">`
        + `<path d="${SKULL_PATH}" fill="${outline}" stroke="${outline}" stroke-width="7" stroke-linejoin="round"/>`
        + `<path d="${SKULL_PATH}" fill="${fill}"/>`
        + `<ellipse cx="36.5" cy="46" rx="9.5" ry="11" fill="${holes}"/>`
        + `<ellipse cx="63.5" cy="46" rx="9.5" ry="11" fill="${holes}"/>`
        + `<path d="M50 58 L43.5 69 Q50 73 56.5 69 Z" fill="${holes}"/></g>`
        + `<ellipse cx="50" cy="22" rx="37" ry="8" fill="${outline}"/>`
        + `<path d="M30 22 Q30 2 50 2 Q70 2 70 22 Q50 29 30 22 Z" fill="${fill}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>`
        + `<rect x="30" y="14" width="40" height="5.5" rx="2.5" fill="${outline}"/></svg>`;
}

// ── Naipes em ESCUDO (distintivo) — Delegado, Escrivão, Falsificador ──
const _SHIELD = 'M22 16 L78 16 Q82 16 82 22 L82 50 Q82 74 50 88 Q18 74 18 50 L18 22 Q18 16 22 16 Z';
function _shieldWrap(innerSvg, fill, outline) {
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">`
        + `<path d="${_SHIELD}" fill="${outline}" stroke="${outline}" stroke-width="8" stroke-linejoin="round"/>`
        + `<path d="${_SHIELD}" fill="${fill}"/>`
        + `<path d="${_SHIELD}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity="0.5" transform="scale(0.86)" transform-origin="50 50"/>`
        + innerSvg + `</svg>`;
}
function _shieldStarInner() {
    let pts = '', tips = '';
    for (let j = 0; j < 10; j++) {
        const rad = (j % 2 === 0) ? 20 : 8.8;
        const a = (-90 + 36 * j) * Math.PI / 180;
        pts += `${(50 + rad * Math.cos(a)).toFixed(1)},${(48 + rad * Math.sin(a)).toFixed(1)} `;
    }
    for (let i = 0; i < 5; i++) {
        const a = (-90 + 72 * i) * Math.PI / 180;
        tips += `<circle cx="${(50 + 20 * Math.cos(a)).toFixed(1)}" cy="${(48 + 20 * Math.sin(a)).toFixed(1)}" r="3.6"/>`;
    }
    return `<g fill="#fff"><polygon points="${pts.trim()}"/>${tips}</g>`;
}
function _shieldPenInner(outline) {
    return `<g transform="translate(50 50) rotate(42) translate(-50 -50)">`
        + `<rect x="44" y="26" width="12" height="34" rx="5" fill="#fff"/>`
        + `<rect x="43.5" y="56" width="13" height="3.5" rx="1.5" fill="${outline}"/>`
        + `<path d="M44 60 L56 60 L50 76 Z" fill="#fff"/>`
        + `<path d="M50 62 L50 73" stroke="${outline}" stroke-width="1.8" stroke-linecap="round"/>`
        + `<circle cx="50" cy="63.5" r="1.8" fill="${outline}"/>`
        + `<rect x="45.5" y="22" width="9" height="6" rx="2.5" fill="${outline}"/></g>`;
}
function _shieldSkullInner(outline) {
    return `<g transform="translate(50 49) scale(0.5) translate(-50 -50)">`
        + `<path d="${SKULL_PATH}" fill="#fff"/>`
        + `<ellipse cx="36.5" cy="46" rx="10" ry="12" fill="${outline}"/>`
        + `<ellipse cx="63.5" cy="46" rx="10" ry="12" fill="${outline}"/>`
        + `<path d="M50 58 L43 70 Q50 74 57 70 Z" fill="${outline}"/></g>`;
}
function suitDelegadoShield(fill, outline) { return _shieldWrap(_shieldStarInner(), fill, outline); }
function suitEscrivao(fill, outline)       { return _shieldWrap(_shieldPenInner(outline), fill, outline); }
function suitFalsificador(fill, outline)   { return _shieldWrap(_shieldSkullInner(outline), fill, outline); }

// Naipe por papel (suitKey: LAW | DELEGADO | ESCRIVAO | OUTLAW | BOSS | FALSIFICADOR)
function suitSVG(suitKey) {
    const c = SUIT_COLORS[suitKey] || SUIT_COLORS.LAW;
    if (suitKey === 'DELEGADO')     return suitDelegadoShield(c.fill, c.outline);
    if (suitKey === 'ESCRIVAO')     return suitEscrivao(c.fill, c.outline);
    if (suitKey === 'FALSIFICADOR') return suitFalsificador(c.fill, c.outline);
    if (suitKey === 'OUTLAW')       return suitSkull(c.fill, c.outline, '#fff');
    if (suitKey === 'BOSS')         return suitBoss(c.fill, c.outline, '#fff');
    return suitStar(c.fill, c.outline);
}
const SUIT_LETTER = { LAW: 'L', DELEGADO: 'D', ESCRIVAO: 'E', OUTLAW: 'F', BOSS: 'C', FALSIFICADOR: 'X' };

// ════════════════════════════════════════════
// FICHAS (viewBox 0 0 200 200) — OFICIAIS (idênticas ao mockup aprovado)
// As frentes vêm de templates exatos; IDs trocados por sufixo único a
// cada chamada (a ficha cheia se repete na tela de resultado, e IDs
// fixos colidiriam, quebrando os textos curvos e o naipe).
// ════════════════════════════════════════════
// ════════════════════════════════════════════
// FICHAS DE PÔQUER — SVG (direção B)
// ════════════════════════════════════════════
// Borda com 8 listras, miolo com aro e o ícone no centro. Sem ids: a mesma
// ficha aparece várias vezes na tela. O relevo (a lateral da ficha) continua
// no CSS: uma sombra sólida deslocada para baixo, com a espessura que cada
// tela define em --chip-depth.
// O desenho vai dentro de uma caixa (.chip-art), que é quem tem a sombra: na
// própria <svg>, o WebKit do app cortava o relevo e o anel da missão da vez.

const CHIP_ART = {
    lei:     { miolo: '#3F78B5', listra: '#FFF1D8', icone: 'estrela' },  // estrela de xerife, azul
    fora:    { miolo: '#C4321F', listra: '#FFF1D8', icone: 'caveira' },  // caveira, vermelha
    estrela: { miolo: '#4A1A0E', listra: '#C99A52', icone: 'estrela' },  // verso neutro, couro
    vazia:   { miolo: '#4A1A0E', listra: '#C99A52', icone: null }        // couro sem ícone, para levar número
};

// Ponto a r do centro (50,50), com o ângulo contado do topo, no sentido horário.
const _fp = (r, graus) => {
    const a = graus * Math.PI / 180;
    return `${(50 + r * Math.sin(a)).toFixed(2)} ${(50 - r * Math.cos(a)).toFixed(2)}`;
};

// Estrela de xerife de 6 pontas num quadro de 24, com bolinhas nas pontas.
function _fichaEstrela(cor, ponto) {
    const pts = [], bolas = [];
    for (let i = 0; i < 12; i++) {
        const r = i % 2 ? 5.2 : 10, a = i * 30 * Math.PI / 180;
        const x = (12 + r * Math.sin(a)).toFixed(2), y = (12 - r * Math.cos(a)).toFixed(2);
        pts.push(`${x},${y}`);
        if (!(i % 2)) bolas.push(`<circle cx="${x}" cy="${y}" r="1.3"/>`);
    }
    return `<g class="icone-estrela" transform="translate(50 50) scale(1.9) translate(-12 -12)">`
        + `<g fill="${cor}"><polygon points="${pts.join(' ')}"/>${bolas.join('')}</g>`
        + `<circle cx="12" cy="12" r="2.4" fill="${ponto}"/></g>`;
}

function _fichaCaveira(cor, furos) {
    return `<g class="icone-caveira" transform="translate(50 51) scale(1.8) translate(-12 -11.5)">`
        + `<path d="M12 3c-4.4 0-8 3.2-8 7.4 0 2.4 1.2 4.3 3 5.5V19c0 .6.4 1 1 1h1.5v-2h1.5v2h2v-2h1.5v2H16c.6 0 1-.4 1-1v-3.1c1.8-1.2 3-3.1 3-5.5C20 6.2 16.4 3 12 3z" fill="${cor}"/>`
        + `<g fill="${furos}"><circle cx="9" cy="11" r="2"/><circle cx="15" cy="11" r="2"/><path d="M12 13.2l-1.1 2h2.2z"/></g></g>`;
}

const _fichaPronta = {};
function _fichaSVG(tipo) {
    if (_fichaPronta[tipo]) return _fichaPronta[tipo];
    const { miolo, listra, icone } = CHIP_ART[tipo];
    let listras = '';
    for (let i = 0; i < 8; i++) {
        const a = i * 45;
        listras += `<path class="listra" d="M${_fp(50, a - 7.5)} A50 50 0 0 1 ${_fp(50, a + 7.5)}`
            + ` L${_fp(34, a + 7.5)} A34 34 0 0 0 ${_fp(34, a - 7.5)} Z"/>`;
    }
    const meio = icone === 'estrela' ? _fichaEstrela(listra, miolo)
               : icone === 'caveira' ? _fichaCaveira(listra, miolo) : '';
    return (_fichaPronta[tipo] = `<span class="chip-art ${tipo}"><svg viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">`
        + `<circle cx="50" cy="50" r="50" fill="${miolo}"/>`
        + `<g fill="${listra}">${listras}</g>`
        + `<circle cx="50" cy="50" r="34" fill="${miolo}"/>`
        + `<circle cx="50" cy="50" r="31.5" fill="none" stroke="${listra}" stroke-width="2.4" opacity="0.7"/>`
        + `<circle cx="50" cy="50" r="27" fill="none" stroke="${listra}" stroke-width="1" opacity="0.4"/>`
        + `<circle cx="50" cy="50" r="49.25" fill="none" stroke="rgba(42,11,6,0.35)" stroke-width="1.5"/>`
        + meio + `</svg></span>`);
}

function _chipArt(tipo, dentro) {
    return _fichaSVG(tipo) + (dentro || '');
}

// Ficha CHEIA (decisão e resultado): 'red' → caveira | 'blue' → estrela
function chipFull(team) { return _chipArt(team === 'red' ? 'fora' : 'lei'); }

// Verso NEUTRO — igual para os dois times; um verso por time entregaria a escolha
function chipBack() { return _chipArt('estrela'); }

// Ficha da trilha ainda não jogada: leva no centro o tamanho da equipe
function chipBackNumbered(n) { return _chipArt('vazia', `<b class="chip-num">${n}</b>`); }

// Frente da ficha da trilha depois de resolvida
function missionFrontSVG(status) { return chipFull(status === 'fail' ? 'red' : 'blue'); }

// Mini-ficha de rejeição: vazia enquanto não aconteceu, caveira depois
function rejectChipSVG(filled) { return _chipArt(filled ? 'fora' : 'vazia'); }

// ════════════════════════════════════════════
// REVÓLVER — na carta ("tem o revólver") e na mira do Chefe
// ════════════════════════════════════════════
// Os ícones dos extras são ilustrações (images/extras/). O revólver continua
// SVG: o index.html marca o lugar com data-arte="revolver" e o preencheArte()
// desenha.

// O revólver de faroeste redesenhado (quadro de 42 × 40, a partir de 4,4):
// corpo, cano e tambor em `corpo`; sulcos do tambor e o cabo em `detalhe`.
function _revolverDesenho(corpo, detalhe) {
    return `<g fill="${corpo}">`
        + `<rect x="21" y="15" width="24" height="4.4" rx="1"/>`
        + `<rect x="41.2" y="13.3" width="1.8" height="2.4" rx=".5"/>`
        + `<rect x="22" y="19.4" width="14" height="2.6" rx="1.3"/>`
        + `<path d="M23 13.5H12.5C11 15.5 10.4 18 10.2 20.5C9.5 26 6.8 31 5.4 36C4.9 38 6 39.6 8 39.6H11.8C13.2 39.6 14 38.7 14.1 37.4C14.4 32.6 14.8 28.2 16 24.5H23z"/>`
        + `<path d="M12.8 14C11.6 12.2 10.4 10.4 9.2 9.2C8.6 8.6 8.9 7.8 9.8 7.9C11.6 8.1 13.4 10.6 14.6 13.2z"/>`
        + `<rect x="13.6" y="12.3" width="9.6" height="11.4" rx="2.3"/></g>`
        + `<path d="M16 14.6v6.8M18.4 14.6v6.8M20.8 14.6v6.8" stroke="${detalhe}" stroke-width="1.1" stroke-linecap="round"/>`
        + `<path d="M11.2 26.2C10 30 8.6 33.2 7.8 36.4" fill="none" stroke="${detalhe}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`
        + `<circle cx="11.6" cy="31.2" r=".85" fill="${detalhe}"/>`
        + `<g fill="none" stroke="${corpo}" stroke-linecap="round">`
        + `<path d="M16.4 24.5C16.6 28.9 22.2 29.4 22.6 24.5" stroke-width="1.7"/>`
        + `<path d="M19.8 24.5C19.8 25.9 19.2 26.8 18.3 27.2" stroke-width="1.5"/></g>`;
}

function revolverSVG(corpo = '#E8B86A', detalhe = '#2A0B06') {
    return `<svg class="revolver" viewBox="4 4 42 40" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">`
        + _revolverDesenho(corpo, detalhe) + `</svg>`;
}

// O revólver na mão de quem duela: com contorno, porque passa na frente do
// retrato, e com o clarão e a fumaça que só aparecem no tiro (style.css).
const CLARAO_DO_TIRO = `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="#2A0B06" d="M47.0 1.0L17.6 7.3L25.7 28.0L6.5 15.7L-2.5 47.9L-7.7 18.5L-26.6 22.7L-16.6 6.9L-45.0 -1.9L-17.6 -7.3L-26.7 -31.1L-6.9 -16.6L-4.0 -46.8L7.7 -18.5L25.3 -25.6L15.7 -6.5z"/><path fill="#FF7A1F" d="M37.5 3.0L14.0 5.8L20.9 22.1L5.2 12.6L-2.8 38.3L-6.1 14.8L-18.4 21.1L-13.3 5.5L-36.0 0.2L-14.0 -5.8L-24.2 -22.1L-5.5 -13.3L0.3 -37.6L6.1 -14.8L20.6 -20.1L12.6 -5.2z"/><path fill="#FFF1D8" d="M23.4 -2.1L8.8 3.6L14.1 12.7L3.3 7.9L1.0 24.0L-3.8 9.2L-13.3 11.4L-8.3 3.4L-22.5 -1.1L-8.8 -3.6L-15.4 -13.6L-3.4 -8.3L1.3 -23.5L3.8 -9.2L11.9 -13.5L7.9 -3.3z"/></svg>`;
const NUVEM_DO_TIRO = `<svg viewBox="-64 -48 128 88" aria-hidden="true"><g fill="#2A0B06"><circle cx="-41" cy="10" r="20"/><circle cx="-24" cy="-6" r="25"/><circle cx="0" cy="-17" r="29"/><circle cx="25" cy="-8" r="25"/><circle cx="43" cy="9" r="19"/><circle cx="18" cy="13" r="23"/><circle cx="-10" cy="15" r="25"/></g><g fill="#D79A5E"><circle cx="-41" cy="10" r="17"/><circle cx="-24" cy="-6" r="22"/><circle cx="0" cy="-17" r="26"/><circle cx="25" cy="-8" r="22"/><circle cx="43" cy="9" r="16"/><circle cx="18" cy="13" r="20"/><circle cx="-10" cy="15" r="22"/></g><g fill="#F6DDB4"><circle cx="2" cy="4" r="17"/><circle cx="-43" cy="6.5" r="12.5"/><circle cx="-26" cy="-9.5" r="17.5"/><circle cx="-2" cy="-20.5" r="21.5"/><circle cx="23" cy="-11.5" r="17.5"/><circle cx="41" cy="5.5" r="11.5"/><circle cx="16" cy="9.5" r="15.5"/><circle cx="-12" cy="11.5" r="17.5"/></g></svg>`;
const FUMO_DO_TIRO = `<svg viewBox="-16 -64 34 66" aria-hidden="true"><g fill="none" stroke="#F6DDB4" stroke-linecap="round"><path stroke-width="5" d="M0 0C9-11-8-20 1-33"/><path stroke-width="3.6" d="M1-33C6-41-3-48 4-59"/><path stroke-width="3" d="M7-8C14-17 6-24 12-35"/></g></svg>`;
function armaDoDuelo() {
    // Em silhueta, como os personagens: o contorno claro é o que a desenha.
    const corpo = _revolverDesenho('#2A0B06', '#E8501F');
    const contorno = _revolverDesenho('#FFD9A0', '#FFD9A0').replace('<g fill="#FFD9A0">', '<g fill="#FFD9A0" stroke="#FFD9A0" stroke-width="2.6" stroke-linejoin="round">')
        .replace('stroke-width="1.7"', 'stroke-width="4"').replace('stroke-width="1.5"', 'stroke-width="2.6"');
    return `<span class="dc-arma" aria-hidden="true"><span class="dc-gira">`
        + `<svg viewBox="2 2 46 42" xmlns="http://www.w3.org/2000/svg">${contorno}${corpo}</svg>`
        + `<span class="dc-clarao">${CLARAO_DO_TIRO}</span><span class="dc-fumo">${FUMO_DO_TIRO}</span></span></span>`;
}

// Os dois do duelo, frente a frente. `cara` devolve o retrato de cada um (no
// jogo de um celular só não há retrato: ficam as armas e os nomes). `fim` é o
// desfecho: 'atiraram', 'baixaram' ou 'traicao' (sem dizer quem atirou).
const FIM_DO_DUELO = { ambos_atiraram: 'atiraram', ambos_abaixaram: 'baixaram', traicao: 'traicao' };
const _ladoDoDuelo = (nome, classe, cara, comNome = true) =>
    `<div class="dc-lado ${classe}"><span class="dc-corpo">${cara ? `<span class="retrato">${cara(nome)}</span>` : ''}${armaDoDuelo()}</span>${comNome ? `<span class="sheriff-plaque">${escapaHtml(nome)}</span>` : ''}</div>`;
// Quem tem o revólver, sozinho, enquanto escolhe o alvo.
const donoDoRevolver = (nome, cara, comNome) => `<div class="duelo-cara so-um">${_ladoDoDuelo(nome, '', cara, comNome)}</div>`;
function frenteAFrente(nome1, nome2, cara, fim = '') {
    return `<div class="duelo-cara ${fim ? 'fim ' + fim : ''} ${cara ? '' : 'so-armas'}">${_ladoDoDuelo(nome1, '', cara)}<span class="dc-x">×</span>${_ladoDoDuelo(nome2, 'vira', cara)}`
        + `<span class="dc-meio" aria-hidden="true"><span class="dc-clarao">${CLARAO_DO_TIRO}</span><span class="dc-nuvem">${NUVEM_DO_TIRO}</span></span></div>`;
}

// Desenha cada [data-arte="revolver"] da página (a mira do Chefe).
function preencheArte(raiz = document) {
    raiz.querySelectorAll('[data-arte="revolver"]').forEach(el => { el.innerHTML = revolverSVG(); });
}
if (typeof document !== 'undefined') preencheArte();

// ════════════════════════════════════════════
// VERSO DA CARTA — moldura dourada sobre vinho
// ════════════════════════════════════════════
// Simetria de 180° como em baralho de verdade: o miolo é desenhado uma vez
// e repetido girado, então o verso "lê" igual de cabeça para baixo.
// Camadas, de dentro para fora: medalhão (112) → louros (152) → texto (176).

const CB = {
    vinho: '#6d1026', escuro: '#42081a',
    ouro: '#f5b93b', ouroClaro: '#ffd873', ouroEsc: '#b9781c',
    cx: 250, cy: 350, w: 500, h: 700
};

const _cbPonto = (a, r) => [
    CB.cx + r * Math.cos(a * Math.PI / 180),
    CB.cy + r * Math.sin(a * Math.PI / 180)
];

function _cbEstrela(cx, cy, r, fill) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const raio = i % 2 === 0 ? r : r * 0.42;
        const ang = -Math.PI / 2 + i * Math.PI / 5;
        pts.push(`${(cx + raio * Math.cos(ang)).toFixed(1)},${(cy + raio * Math.sin(ang)).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}

// Losango de brilho (4 pontas)
function _cbBrilho(cx, cy, r) {
    const k = r * 0.2;
    return `<path d="M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy}`
        + ` Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy}`
        + ` Q${cx - k} ${cy - k} ${cx} ${cy - r} Z" fill="${CB.ouroClaro}"/>`;
}

// Ramo de louros do lado esquerdo: arco + folhas apontando para fora
function _cbRamo() {
    const R = 152;
    const [x1, y1] = _cbPonto(-104, R);
    const [x2, y2] = _cbPonto(104, R);
    let s = `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 1 0 ${x2.toFixed(1)} ${y2.toFixed(1)}"`
        + ` fill="none" stroke="url(#cbOuro)" stroke-width="7" stroke-linecap="round"/>`;
    for (const a of [-78, -52, -26, 0, 26, 52, 78]) {
        const ang = 180 - a;                       // espelha para o lado esquerdo
        const [px, py] = _cbPonto(ang, R);
        s += `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(ang + 90).toFixed(1)})">`
            + `<path d="M0 0 C16 -9 34 -6 42 6 C26 15 8 12 0 0 Z" fill="${CB.ouro}"/>`
            + `<path d="M0 0 C16 9 34 6 42 -6 C26 -15 8 -12 0 0 Z" fill="${CB.ouroEsc}" opacity="0.75"/>`
            + `</g>`;
    }
    return s;
}

// Medalhão do canto superior esquerdo
function _cbCanto() {
    return `<g>`
        + `<path d="M52 140 A88 88 0 0 1 140 52" fill="none" stroke="${CB.ouro}" stroke-width="7" stroke-linecap="round"/>`
        + `<path d="M52 168 A116 116 0 0 1 168 52" fill="none" stroke="${CB.ouro}" stroke-width="2.5" opacity="0.8"/>`
        + `<path d="M104 60 C128 66 142 84 146 104 C126 100 110 84 104 60 Z" fill="${CB.ouro}"/>`
        + `<path d="M60 104 C66 128 84 142 104 146 C100 126 84 110 60 104 Z" fill="${CB.ouro}"/>`
        + _cbEstrela(96, 96, 25, CB.ouro)
        + _cbEstrela(96, 96, 11, CB.vinho)
        + `</g>`;
}

function cardBackSVG() {
    const { w: W, h: H, cx, cy } = CB;
    const R_TXT = 176;
    const [ax, ay] = _cbPonto(180, R_TXT);
    const [bx, by] = _cbPonto(0, R_TXT);

    const espelhoH = g => `<g transform="translate(${W} 0) scale(-1 1)">${g}</g>`;
    const giro180 = g => `<g transform="rotate(180 ${cx} ${cy})">${g}</g>`;

    const louros = _cbRamo() + espelhoH(_cbRamo());
    const texto = `<text><textPath href="#cbArco" startOffset="50%" text-anchor="middle">SALOON</textPath></text>`;

    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`
        + `<defs>`
        + `<radialGradient id="cbFundo" cx="50%" cy="45%" r="70%">`
        + `<stop offset="0%" stop-color="#86152f"/><stop offset="100%" stop-color="${CB.vinho}"/></radialGradient>`
        + `<linearGradient id="cbOuro" x1="0" y1="0" x2="0" y2="1">`
        + `<stop offset="0%" stop-color="${CB.ouroClaro}"/><stop offset="100%" stop-color="${CB.ouroEsc}"/></linearGradient>`
        + `<path id="cbArco" d="M${ax.toFixed(1)} ${ay.toFixed(1)} A${R_TXT} ${R_TXT} 0 0 1 ${bx.toFixed(1)} ${by.toFixed(1)}"/>`
        + `</defs>`

        + `<rect width="${W}" height="${H}" rx="34" fill="url(#cbFundo)"/>`
        + `<rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="28" fill="none" stroke="${CB.escuro}" stroke-width="14"/>`
        + `<rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="22" fill="none" stroke="url(#cbOuro)" stroke-width="7"/>`
        + `<rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="16" fill="none" stroke="${CB.ouro}" stroke-width="2.5" opacity="0.75"/>`

        + _cbCanto() + espelhoH(_cbCanto())
        + `<g transform="translate(0 ${H}) scale(1 -1)">${_cbCanto()}</g>`
        + `<g transform="translate(${W} ${H}) scale(-1 -1)">${_cbCanto()}</g>`

        + louros

        + _cbBrilho(cx, 150, 24) + _cbBrilho(cx, H - 150, 24)
        + _cbBrilho(cx, 196, 11) + _cbBrilho(cx, H - 196, 11)

        + `<circle cx="${cx}" cy="${cy}" r="118" fill="${CB.escuro}" opacity="0.3"/>`
        + `<circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="url(#cbOuro)" stroke-width="9"/>`
        + `<circle cx="${cx}" cy="${cy}" r="96" fill="none" stroke="${CB.ouro}" stroke-width="2.5" opacity="0.8"/>`
        + _cbEstrela(cx, cy, 84, 'url(#cbOuro)')
        + _cbEstrela(cx, cy, 29, CB.ouroClaro)

        + `<g font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="54" letter-spacing="8"`
        + ` fill="url(#cbOuro)" stroke="${CB.escuro}" stroke-width="2.5" paint-order="stroke">`
        + texto + giro180(texto)
        + `</g>`
        + `</svg>`;
}
