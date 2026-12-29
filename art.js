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
// REVÓLVER — na carta, no duelo e na mira do Chefe
// ════════════════════════════════════════════
// Um Colt de faroeste no traço dos personagens: silhueta quase preta, filete de
// luz laranja e cabo de madeira. É o mesmo desenho do ícone do Duelo
// (images/extras/duelo.svg). O quadro tem 1005 × 630: a boca do cano fica em
// 97% da largura e 20% da altura, e a mão, em 17% e 72% (ver .dc-arma).
const REVOLVER_QUADRO = '-545 -125 1005 630';
const REVOLVER_SILHUETA = 'M354-43l-338-4c-5-6-12-17-20-20c-3-1-5-1-7-1c-48-1-97 0-145 0l-48 0c-8 0-15-1-23 0c-7 1-13 4-19 8c-1-9-5-18-11-25c-27-26-58 5-86 7c-7 1-13 0-19-2c-6-2-14-10-21-5c-3 2-5 7-4 11c6 35 48 28 69 49c11 11 13 22 15 37c-51 3-65 51-74 93l-12 54c-8 33-18 65-32 96c-16 37-40 68-67 97c-5 5-10 9-14 14c-11 15-4 25 8 36c11 9 22 17 33 26c19 13 68 46 91 46c22 1 22-19 23-36l0-28c1-19 2-38 6-57c9-39 30-70 64-91c11-7 23-12 33-21c6 10 14 18 23 25c28 19 73 21 104 9c11-5 21-11 29-20c21-23 28-56 28-86c53-4 75-45 76-94l304 0l4 11c3 7 39 14 36-9c-1-5-3-7-8-8c7-8 5-20-3-26l46-1l17 0c4 0 14 2 17-2c4-4 2-13 2-17l0-23l0-23c0-4 2-13-2-17c-3-3-12-2-15-2c-1-8-1-18-4-25c-2-4-5-6-9-7c-16-3-37 20-47 31zM-199 174c-1 11-1 22 3 33c1 5 3 9 5 14c4 6 20 32 29 25c1-1 1-2 1-3c1-5-6-11-8-15c-3-4-5-9-6-13c-5-14-5-28-3-42l95-3c-2 26-8 54-27 72c-30 30-99 22-117-18c-7-16-5-32-4-49l32-1z';
const REVOLVER_PECAS = [
    ['#841C10', 'M-288 32c-47 1-58 40-67 79l-12 53c-8 33-18 67-31 98c-19 43-49 79-82 112c29 29 63 55 100 74c13 7 14-9 14-17l0-14c0-12 1-23 1-34c2-21 6-42 14-61c14-34 43-59 71-80c22-17 31-27 31-56c0-12-1-23-2-35c-4-42-16-83-37-119z'],
    ['#5E110A', 'M-268 80c4 40 7 94-22 126c-15 17-35 31-52 46c-15 14-29 30-39 48c-21 40-18 87-29 130c8 6 17 11 26 16c20 11 18-7 18-22c1-37 1-75 18-109c15-30 40-52 67-72c5-4 11-8 15-12c19-18 18-39 16-63c-2-30-7-60-18-88z'],
    ['#B23A1C', 'M-444 370c51-44 94-127 100-194c-19 75-50 135-100 194z'],
    ['#5E110A', 'M-412 398c11-24 22-48 33-71c21-43 47-84 57-131c-15 42-34 74-54 114c-14 28-27 58-36 88z'],
    ['#B23A1C', 'M-350 150c4-16 7-32 10-48l10-42c-14 27-20 60-20 90z'],
    ['#FF6126', 'M-474 372l2 0c6-2 29-26 35-32c58-63 73-131 90-212c5-23 7-47 20-67c6-9 14-16 25-19c4-1 7-2 11-4l-1-1c-4-2-14-1-18 0c-35 10-42 60-49 90c-4 19-8 39-13 58c-8 30-18 60-31 88c-8 16-18 31-28 46l-18 22c-4 5-23 23-25 29l0 2z'],
    ['#260804', 'M-309 124c-4-1-9-3-14-5c-1 0-3 1-4 1c-4 4-2 8 0 12l4 8l-6 7c-2 4-6 7-2 11c1 2 2 3 4 2c5 0 10-1 15-1c2 4 5 8 8 12c1 1 3 1 4 1c6 0 6-5 7-9l1-9l9-2c4-2 9-3 9-8c0-1-1-3-2-4c-4-3-9-5-13-7c0-5 0-10 0-15c0-1-1-3-2-4c-5-3-8 1-11 4l-7 6z'],
    ['#FFB23E', 'M-308 130c-2-1-15-8-17-6c-1 2 6 14 7 17c-1 2-11 12-10 14c2 2 15-1 18-1c1 2 8 14 11 14c2-1 3-15 3-17c3-1 17-4 17-6c0-3-12-8-15-9c0-3 2-17 0-18c-3-1-12 10-14 12z'],
    ['#FF6126', 'M24-30c73 8 148 9 221 10l62 0c11 0 21 1 32 0c32-2 46-37 65-35c0-3 0-6-2-8c-8-8-29 12-35 16c-4 4-8 7-13 9c-6 3-12 4-18 4c-64-2-129-2-193-2c-40 1-80 1-119 6z'],
    ['#A52C16', 'M40-8c21 1 42 2 63 3c38 1 76 1 113 2c39 0 78-1 117-2c21 0 42-1 63-2c-21-1-42-1-63-2l-113-1l-115 1c-22 0-43 0-65 1z'],
    ['#C8361A', 'M409-34c-2 8-2 60 0 68c9-16 9-52 0-68z'],
    ['#260804', 'M0 29l0 51l210 0l84 0l30 0c6 0 11 0 17 0c12-2 20-11 20-23c0-12-10-19-20-24c-3-1-7-3-10-4c-6-1-13 0-19 0l-42 0l-78 0l-192 0z'],
    ['#3A0D07', 'M20 39l0 30l304 0c10 0 26 2 26-12c0-8-6-12-13-15c-3-1-6-3-9-3c-6-1-17 0-24 0l-59 0l-225 0z'],
    ['#C8361A', 'M22 44c5 1 10 1 15 2c25 1 49 1 74 1l113 2l71 1c12 0 37 2 48-1c-10-4-29-4-40-5c-81-7-162-8-242-4c-11 1-29 0-39 4z'],
    ['#170301', 'M271 61l1-2l-1-2c-1-1-2-1-3-1c-18-1-191-1-193 0l-2 1l0 2l0 2c1 1 2 1 3 1c18 1 191 1 193 0l2-1z'],
    ['#C8361A', 'M326 84c11 9 30 3 29-8l-1-2c-11 10-15 7-28 10z'],
    ['#170301', 'M-206 145c6 5 15 3 22 3l18 0l42 0l60 0c7 0 15 1 22 0c18-3 16-24 16-38l0-59l0-41l0-18c0-10 2-24-7-32c-6-6-15-4-23-4l-17 0l-41 0l-53 0l-17 0c-8 0-20-2-25 6c-2 3-2 6-3 10c-1 9 0 18 0 27l0 59l0 52c0 8-1 16 0 24c1 4 3 8 6 11z'],
    ['#3A0D07', 'M-196 139c4 2 75 1 87 1l35 0l18 0c7 0 12 0 17-6c8-12 5-34 5-46l0-36l0-36c0-12 3-39-8-49c-5-5-13-3-20-3l-18 0l-41 0l-53 0c-7 0-14-1-20 0c-2 0-3 1-4 2c-8 6-6 22-6 30l0 18l0 41l0 41l0 18c0 8-1 21 8 25z'],
    ['#521509', 'M-204-6c57 4 113 4 170 1c0-10-1-28-14-31c-6-1-13 0-20 0l-53 0l-59 0c-5 0-10-1-14 0c-12 3-10 22-10 30z'],
    ['#170301', 'M-34-29l-52 0c-6 0-52-3-52 12c0 15 46 12 52 12l52 0l0-24zM-34 29l-46 0c-15 0-68-5-68 24c0 29 53 24 68 24l46 0l0-48zM-34 109l-52 0c-6 0-52-3-52 12c0 15 46 12 52 12l52 0l0-24z'],
    ['#C8361A', 'M-34 77l0-9l-51-1c-19 0-48 3-63-11c6 26 51 21 68 21l46 0z'],
    ['#FF6126', 'M-34-5l0-8l-58 0c-12 0-35 2-46-2c5 13 49 10 57 10l47 0z'],
    ['#A52C16', 'M-34 133l0-6l-52 0c-17 0-34 1-51-3c7 12 47 9 56 9l47 0z'],
    ['#FF6126', 'M-198-31l5 2c11 2 141 3 150 0c6-1-3 2 3-1l-1-1c-13-7-143-8-156-1l-1 1z'],
    ['#170301', 'M-186 3l0 18c5 0 12 1 17-1c7-2 8-13 1-16c-5-2-13-1-18-1zM-186 85l0 18c5 0 12 1 17-1c7-2 8-13 1-16c-5-2-13-1-18-1z'],
    ['#A52C16', 'M-157-22c1 51 1 101 0 152c7-41 8-111 0-152z'],
    ['#FF6126', 'M-297 13c45-3 33-53 68-61c13-3 30-1 43-1l72 0l66 0c19 0 39-2 58 5c-14-20-16-18-42-18l-53 0l-95 0c-16 0-31-1-46 0c-47 2-38 51-71 75z'],
    ['#C8361A', 'M4-32c-2 11-1 22-1 33c-1 33 0 78-10 109c-4 10-9 20-16 28c-8 8-17 14-27 20c9-1 17-6 24-11c37-26 37-85 35-126c0-16-1-38-5-53zM-222-34c-41 35-40 101-19 146c5 12 13 25 25 32c-30-31-36-98-25-138c4-15 10-28 19-40z'],
    ['#A52C16', 'M-280 24c25 56 31 96 38 156c4-52-8-113-38-156z'],
    ['#170301', 'M-231 157c-1-10-16-8-14 2c1 10 16 8 14-2z'],
    ['#C8361A', 'M-231 157c-3-16-24 1-10 8c0 0-1-2-2-3c0-3 0-6 3-7c2-2 4-2 7-1l2 3z'],
    ['#170301', 'M-103 164c8-1 6-14-2-12c-8 1-6 14 2 12z'],
    ['#C8361A', 'M-98 158c-1-15-21 0-8 6l-2-3c0-2 0-3 1-4l2-2l2 0l1 0l2 0l2 3z'],
    ['#FF6126', 'M-379-82l-4 8c55 36 79-17 114-4c7 3 12 10 18 14c0-6-4-13-9-17c-24-26-56 6-85 7c-10 1-15-2-24-5l-10-3z'],
    ['#260804', 'M-350-58c3 0 2-5 3-7l2-10l-4 0l-2 10c0 1-2 6 1 7zM-360-59c3 1 2-5 3-6l2-10l-3-1l-3 10c0 1-2 6 1 7zM-370-61c3 1 3-5 3-6l2-11l-3-1l-2 11c-1 1-3 6 0 7z'],
    ['#A52C16', 'M-266-58c-8 14-14 30-18 46c10-13 16-29 18-46z'],
    ['#C8361A', 'M-75 184c-3 5-4 11-7 17c-6 16-13 32-25 44c-9 8-19 14-30 17c-26 7-67-2-84-23c-9-12-15-24-19-38l-3-15c-2 9-1 19 1 28c8 36 39 56 74 61c17 2 35 0 50-9c15-9 26-23 33-39c5-13 11-29 10-43z'],
    ['#FF6126', 'M-181 172c-15 20-5 57 16 69c-3-9-8-17-11-26c-3-10-5-19-5-29c0-5 1-9 0-14z']
];
const REVOLVER_CORES = REVOLVER_PECAS.map(([cor, d]) => `<path fill="${cor}" d="${d}"/>`).join('');

// `contorno`: a borda clara que o destaca quando ele fica solto sobre a cena.
function revolverSVG(contorno = '') {
    return `<svg class="revolver" viewBox="${REVOLVER_QUADRO}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">`
        + (contorno ? `<path d="${REVOLVER_SILHUETA}" fill="${contorno}" stroke="${contorno}" stroke-width="44" stroke-linejoin="round"/>` : '')
        + `<path fill="#260804" d="${REVOLVER_SILHUETA}"/>${REVOLVER_CORES}</svg>`;
}
const CONTORNO_DA_ARMA = '#FFD9A0';

// O revólver na mão de quem duela: com contorno, porque passa na frente do
// retrato, e com o clarão e a fumaça que só aparecem no tiro (style.css).
const CLARAO_DO_TIRO = `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="#2A0B06" d="M47.0 1.0L17.6 7.3L25.7 28.0L6.5 15.7L-2.5 47.9L-7.7 18.5L-26.6 22.7L-16.6 6.9L-45.0 -1.9L-17.6 -7.3L-26.7 -31.1L-6.9 -16.6L-4.0 -46.8L7.7 -18.5L25.3 -25.6L15.7 -6.5z"/><path fill="#FF7A1F" d="M37.5 3.0L14.0 5.8L20.9 22.1L5.2 12.6L-2.8 38.3L-6.1 14.8L-18.4 21.1L-13.3 5.5L-36.0 0.2L-14.0 -5.8L-24.2 -22.1L-5.5 -13.3L0.3 -37.6L6.1 -14.8L20.6 -20.1L12.6 -5.2z"/><path fill="#FFF1D8" d="M23.4 -2.1L8.8 3.6L14.1 12.7L3.3 7.9L1.0 24.0L-3.8 9.2L-13.3 11.4L-8.3 3.4L-22.5 -1.1L-8.8 -3.6L-15.4 -13.6L-3.4 -8.3L1.3 -23.5L3.8 -9.2L11.9 -13.5L7.9 -3.3z"/></svg>`;
const NUVEM_DO_TIRO = `<svg viewBox="-64 -48 128 88" aria-hidden="true"><g fill="#2A0B06"><circle cx="-41" cy="10" r="20"/><circle cx="-24" cy="-6" r="25"/><circle cx="0" cy="-17" r="29"/><circle cx="25" cy="-8" r="25"/><circle cx="43" cy="9" r="19"/><circle cx="18" cy="13" r="23"/><circle cx="-10" cy="15" r="25"/></g><g fill="#D79A5E"><circle cx="-41" cy="10" r="17"/><circle cx="-24" cy="-6" r="22"/><circle cx="0" cy="-17" r="26"/><circle cx="25" cy="-8" r="22"/><circle cx="43" cy="9" r="16"/><circle cx="18" cy="13" r="20"/><circle cx="-10" cy="15" r="22"/></g><g fill="#F6DDB4"><circle cx="2" cy="4" r="17"/><circle cx="-43" cy="6.5" r="12.5"/><circle cx="-26" cy="-9.5" r="17.5"/><circle cx="-2" cy="-20.5" r="21.5"/><circle cx="23" cy="-11.5" r="17.5"/><circle cx="41" cy="5.5" r="11.5"/><circle cx="16" cy="9.5" r="15.5"/><circle cx="-12" cy="11.5" r="17.5"/></g></svg>`;
const FUMO_DO_TIRO = `<svg viewBox="-16 -64 34 66" aria-hidden="true"><g fill="none" stroke="#F6DDB4" stroke-linecap="round"><path stroke-width="5" d="M0 0C9-11-8-20 1-33"/><path stroke-width="3.6" d="M1-33C6-41-3-48 4-59"/><path stroke-width="3" d="M7-8C14-17 6-24 12-35"/></g></svg>`;
function armaDoDuelo() {
    return `<span class="dc-arma" aria-hidden="true"><span class="dc-gira">${revolverSVG(CONTORNO_DA_ARMA)}`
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
    raiz.querySelectorAll('[data-arte="revolver"]').forEach(el => { el.innerHTML = revolverSVG(CONTORNO_DA_ARMA); });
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
