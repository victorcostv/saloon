// ════════════════════════════════════════════
// SALOON — estatísticas anônimas das partidas (app e site)
// ════════════════════════════════════════════
// Um registro por partida, em partidas/<código sorteado>, no mesmo Realtime
// Database do modo online. Quem lê é a página painel/.
//   comecou   '2026-12-26 21:40' (hora do aparelho)
//   pais      'BR' (pelo fuso horário; não pede localização nem olha o IP)
//   modo      'um_celular' ou 'online'
//   pessoas   quantas jogaram
//   expansoes 'nenhuma' ou as ligadas: 'distintivo,farsante,duelo'
//   estreia   true se ninguém tinha chegado ao fim de uma partida ali ainda
//   aparelho  no app, um código sorteado lá, para não confundir um grupo que
//             jogou dez vezes com dez grupos; no site, sempre o mesmo (SITE)
// E o que muda enquanto ela anda, para saber até onde foi a que não terminou:
//   missao    em que missão está, ou parou, de 1 a 5
//   etapa     e em que ponto dela: 'cartas', 'equipe', 'voto', 'missao',
//             'resultado', 'duelo' ou 'chefe' (anotaEtapa, em app.js)
//   placar    as missões já jogadas, na ordem: 'LFL' (L a Lei, F os Fora da Lei)
//   minutos   quanto durou, ou quanto tinha durado na última vez que andou
//   terminou  true ou false
//   fim       como acabou: 'lei_missoes', 'lei_tiro', 'fora_missoes',
//             'fora_rejeicoes' ou 'fora_tiro' (FINAIS, em app.js)
//   visto     quando chegou o último envio, pelo relógio do banco: o painel separa
//             a partida que ainda está rolando da que parou
//
// Nomes, apelidos e código de sala nunca saem daqui. O `aparelho` também não
// é o MEU_ID do modo online: aquele fica gravado na sala, ao lado do apelido.
//
// No app, nada é registrado sem a pessoa aceitar (janela-estatisticas, na
// primeira abertura e no menu). O site conta todas as partidas sem perguntar,
// e por isso não guarda nada que reconheça o aparelho de quem jogou.
//
// No online só um aparelho registra, o que deu a partida (o do anfitrião ou o
// telão, ver comecaPartida em online.js): senão uma mesa de 7 viraria 7.
//
// O envio é um pedido avulso, sem o SDK do Firebase: não abre conexão com o
// banco nem gasta o limite de conexões simultâneas. Sem internet, o registro
// espera na fila e vai depois.

const Estatisticas = {
    RESPOSTA: 'saloon-estatisticas',            // só no app: 'sim' ou 'nao'; vazio = ainda não respondeu
    APARELHO: 'saloon-estatisticas-aparelho',   // só no app
    ABERTA:   'saloon-estatisticas-aberta',     // a partida em andamento
    FILA:     'saloon-estatisticas-fila',       // o que falta enviar
    MAX_FILA: 100,
    SITE:     'site00000000',                   // o banco exige 12 letras ou números; o painel conhece este
    ANTES:    ['comecou', 'pais', 'modo', 'pessoas', 'expansoes', 'terminou', 'minutos', 'aparelho'],

    _enviando: false,
    _rolando: false,         // há uma partida acontecendo nesta página agora
    _regrasAntigas: false,   // o banco só aceita os campos de ANTES

    noApp()  { return !!window.Capacitor; },
    // Só no endereço de verdade: teste numa cópia do site não vira partida.
    noSite() { return !this.noApp() && /^(www\.)?saloongame\.com\.br$/.test(location.hostname); },
    ligada() { return this.noApp() ? this._le(this.RESPOSTA) === 'sim' : this.noSite(); },

    init() {
        document.addEventListener('saloon:partida-comecou',  e => this.comecou(e.detail));
        document.addEventListener('saloon:partida-andou',    e => this.andou(e.detail));
        document.addEventListener('saloon:partida-parou',    () => this.parou());
        document.addEventListener('saloon:partida-terminou', e => this.terminou(e.detail));
        this.rotulo();
        if (this.noApp()) this.preparaPergunta();

        // O que ficou na fila vai quando o jogo abre, volta ou a rede volta.
        const tenta = () => this._envia();
        window.addEventListener('online', tenta);
        document.addEventListener('resume', tenta);
        // Quem desiste quase sempre só fecha o jogo: fica o tempo até ali.
        document.addEventListener('visibilitychange', () => (document.hidden ? this._marcaTempo() : tenta()));
        window.addEventListener('pagehide', () => this._marcaTempo());
        tenta();
    },

    // ── A pergunta (só no app) ──

    preparaPergunta() {
        if (!document.getElementById('janela-estatisticas')) return;
        document.getElementById('menu-estatisticas-btn').onclick = () => abreJanela('janela-estatisticas');
        document.getElementById('estatisticas-sim').onclick = () => this.responde(true);
        document.getElementById('estatisticas-nao').onclick = () => this.responde(false);
        // A política está em português, com a versão em inglês na mesma página.
        document.getElementById('estatisticas-politica').onclick = (ev) => {
            ev.currentTarget.href = ev.currentTarget.href.split('#')[0] + (LANG === 'pt' ? '' : '#en');
        };

        // Primeira abertura: pergunta quando a escolha de modo já está na tela.
        // Tocar fora da caixa não é resposta: pergunta de novo na próxima vez.
        document.addEventListener('saloon:inicio', () => {
            if (!this._le(this.RESPOSTA)) setTimeout(() => abreJanela('janela-estatisticas'), 700);
        }, { once: true });
    },

    responde(sim) {
        this._grava(this.RESPOSTA, sim ? 'sim' : 'nao');
        // Desligou: some o código do aparelho e o que ainda não tinha saído.
        if (!sim) [this.APARELHO, this.ABERTA, this.FILA].forEach(k => this._apaga(k));
        this.rotulo();
        fechaJanela('janela-estatisticas');
    },

    // O item do menu diz se está ligado; a troca de idioma atualiza sozinha.
    rotulo() {
        const btn = document.getElementById('menu-estatisticas-btn');
        if (!btn) return;
        btn.classList.toggle('hidden', !this.noApp());
        const chave = this.ligada() ? 'stats_on' : 'stats_off';
        const txt = btn.querySelector('.menu-txt');
        txt.setAttribute('data-i18n', chave);
        txt.innerText = t(chave);
    },

    // ── A partida ──
    // `chave` só existe no online e só serve aqui dentro, para casar cada passo e o
    // fim com o começo da mesma partida. Ela nunca é enviada.

    comecou({ modo, pessoas, extras, chave }) {
        if (!this.ligada()) return;
        const agora = new Date();
        const id = this._sorteia(20);
        this._rolando = true;
        this._grava(this.ABERTA, { id, modo, chave: chave || null, inicio: agora.getTime(), minutos: 0 });
        this._poe(id, {
            comecou: this._hora(agora),
            pais: this._pais(),
            modo, pessoas,
            expansoes: this._expansoes(extras || {}),
            estreia: primeiraVez(),
            aparelho: this._aparelho(),
            missao: 1, etapa: 'cartas', minutos: 0,
            terminou: false
        });
    },

    andou({ modo, chave, missao, etapa, placar }) {
        const p = this._aberta(modo, chave), onde = [missao, etapa, placar].join();
        if (!p || !this.ligada()) return;
        this._rolando = true;
        if (p.onde === onde) return;   // a mesma tela, desenhada de novo
        p.onde = onde;
        p.minutos = this._minutos(p);
        this._grava(this.ABERTA, p);
        this._poe(p.id, Object.assign({ missao, etapa, minutos: p.minutos }, placar && { placar }));
    },

    // Alguém saiu da partida. Na do online dá para voltar, e aí ela anda de novo.
    parou() {
        this._marcaTempo();
        this._rolando = false;
    },

    terminou({ modo, chave, fim, placar }) {
        const p = this._aberta(modo, chave);
        if (!p) return;
        this._rolando = false;
        this._apaga(this.ABERTA);
        if (!this.ligada()) return;
        this._poe(p.id, Object.assign({ terminou: true, minutos: this._minutos(p) }, fim && { fim }, placar && { placar }));
    },

    // O tempo até aqui, sem a partida ter andado.
    _marcaTempo() {
        const p = this._rolando && this._le(this.ABERTA);
        if (!p || !this.ligada() || p.minutos === this._minutos(p)) return;
        p.minutos = this._minutos(p);
        this._grava(this.ABERTA, p);
        this._poe(p.id, { minutos: p.minutos });
    },

    _aberta(modo, chave) {
        const p = this._le(this.ABERTA);
        return p && p.modo === modo && p.chave === (chave || null) ? p : null;
    },

    _minutos(p) { return Math.min(1440, Math.max(0, Math.round((Date.now() - p.inicio) / 60000))); },

    // ── A fila ──
    // Um item por partida, com o que ainda não foi. Ele ganha outro `n` quando muda:
    // se mudou no meio de um envio, vai de novo.

    _poe(id, dados) {
        const fila = this._le(this.FILA) || [], item = fila.find(i => i.id === id);
        if (item) Object.assign(item, { n: this._sorteia(8), dados: Object.assign({}, item.dados, dados) });
        else fila.push({ n: this._sorteia(8), id, dados });
        this._grava(this.FILA, fila.slice(-this.MAX_FILA));
        this._envia();
    },

    async _envia() {
        if (this._enviando || !this.ligada()) return;
        this._enviando = true;
        try {
            let fila;
            while (this.ligada() && (fila = this._le(this.FILA) || []).length) {
                // A fila de uma versão antiga pode ter dois itens da mesma partida: vão juntos.
                const id = fila[0].id;
                const vao = fila.filter(i => i.id === id);
                const r = await this._manda(id, Object.assign({}, ...vao.map(i => i.dados)));
                // Banco fora do ar: fica na fila. Recusado pelas regras: insistir não adianta.
                if (this._fora(r)) break;
                const foram = vao.map(i => i.n);
                this._grava(this.FILA, (this._le(this.FILA) || []).filter(i => !foram.includes(i.n)));
            }
        } catch (e) { /* sem internet: fica na fila */ }
        this._enviando = false;
    },

    _fora: (r) => r.status >= 500 || r.status === 429,

    // Enquanto as regras do banco forem as de antes, ele recusa a partida inteira por
    // causa de um campo que não conhece: aí vai sem os campos novos.
    async _manda(id, dados) {
        const pede = (corpo) => fetch(FIREBASE_CONFIG.databaseURL + '/partidas/' + id + '.json?print=silent', {
            method: 'PATCH',
            body: JSON.stringify(corpo),
            keepalive: document.hidden   // com o jogo fechando, o envio continua sem ele
        });
        if (!this._regrasAntigas) {
            const r = await pede(Object.assign({}, dados, { visto: { '.sv': 'timestamp' } }));
            if (r.ok || this._fora(r)) return r;
        }
        const r = await pede(Object.fromEntries(Object.entries(dados).filter(([campo]) => this.ANTES.includes(campo))));
        if (r.ok) this._regrasAntigas = true;
        return r;
    },

    // ── Ajudas ──

    _aparelho() {
        if (!this.noApp()) return this.SITE;
        let id = this._le(this.APARELHO);
        if (!id) { id = this._sorteia(12); this._grava(this.APARELHO, id); }
        return id;
    },

    _expansoes(x) {
        return [x.roles && 'distintivo', x.farsante && 'farsante', x.revolver && 'duelo'].filter(Boolean).join(',') || 'nenhuma';
    },

    _sorteia(n) {
        const letras = 'abcdefghijklmnopqrstuvwxyz0123456789';
        return Array.from(crypto.getRandomValues(new Uint8Array(n)), b => letras[b % 36]).join('');
    },

    _hora(d) {
        const p = (x) => String(x).padStart(2, '0');
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
            + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    },

    // A cidade do fuso horário ('America/Sao_Paulo') já diz o país. Se o fuso
    // não tiver cidade (UTC), usa a região do idioma ('pt-BR').
    _pais() {
        let zona = '';
        try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* segue pelo idioma */ }
        const cidade = ',' + zona.split('/').pop() + ',';
        const linha = zona.includes('/') && FUSOS.find(l => (',' + l.slice(3) + ',').includes(cidade));
        if (linha) return linha.slice(0, 2);
        const regiao = /[-_]([A-Z]{2})$/.exec(navigator.language || '');
        return regiao ? regiao[1] : '??';
    },

    _le(k)       { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    _grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem espaço: só não registra */ } },
    _apaga(k)    { try { localStorage.removeItem(k); } catch (e) { /* idem */ } }
};

// País de cada fuso horário (tz database, domínio público), só pelo nome da cidade.
const FUSOS = [
    'AD:Andorra', 'AE:Dubai', 'AF:Kabul', 'AG:Antigua', 'AI:Anguilla', 'AL:Tirane', 'AM:Yerevan', 'AO:Luanda',
    'AQ:Casey,Davis,DumontDUrville,Mawson,McMurdo,Palmer,Rothera,South_Pole,Syowa,Troll,Vostok',
    'AR:Buenos_Aires,Catamarca,ComodRivadavia,Cordoba,Jujuy,La_Rioja,Mendoza,Rio_Gallegos,Rosario,Salta,San_Juan,San_Luis,Tucuman,Ushuaia',
    'AS:Pago_Pago,Samoa', 'AT:Vienna',
    'AU:Adelaide,Brisbane,Broken_Hill,Canberra,Currie,Darwin,Eucla,Hobart,Lindeman,Lord_Howe,Macquarie,Melbourne,Perth,Sydney',
    'AW:Aruba', 'AX:Mariehamn', 'AZ:Baku', 'BA:Sarajevo', 'BB:Barbados', 'BD:Dacca,Dhaka', 'BE:Brussels',
    'BF:Ouagadougou', 'BG:Sofia', 'BH:Bahrain', 'BI:Bujumbura', 'BJ:Porto-Novo', 'BL:St_Barthelemy', 'BM:Bermuda',
    'BN:Brunei', 'BO:La_Paz', 'BQ:Kralendijk',
    'BR:Araguaina,Bahia,Belem,Boa_Vista,Campo_Grande,Cuiaba,Eirunepe,Fortaleza,Maceio,Manaus,Noronha,Porto_Acre,Porto_Velho,Recife,Rio_Branco,Santarem,Sao_Paulo',
    'BS:Nassau', 'BT:Thimbu,Thimphu', 'BW:Gaborone', 'BY:Minsk', 'BZ:Belize',
    'CA:Atikokan,Blanc-Sablon,Cambridge_Bay,Coral_Harbour,Creston,Dawson,Dawson_Creek,Edmonton,Fort_Nelson,Glace_Bay,Goose_Bay,Halifax,Inuvik,Iqaluit,Moncton,Montreal,Nipigon,Pangnirtung,Rainy_River,Rankin_Inlet,Regina,Resolute,St_Johns,Swift_Current,Thunder_Bay,Toronto,Vancouver,Whitehorse,Winnipeg,Yellowknife',
    'CC:Cocos', 'CD:Kinshasa,Lubumbashi', 'CF:Bangui', 'CG:Brazzaville', 'CH:Zurich', 'CI:Abidjan', 'CK:Rarotonga',
    'CL:Coyhaique,Easter,Punta_Arenas,Santiago', 'CM:Douala', 'CN:Chongqing,Chungking,Harbin,Kashgar,Shanghai,Urumqi',
    'CO:Bogota', 'CR:Costa_Rica', 'CU:Havana', 'CV:Cape_Verde', 'CW:Curacao', 'CX:Christmas', 'CY:Famagusta,Nicosia',
    'CZ:Prague', 'DE:Berlin,Busingen', 'DJ:Djibouti', 'DK:Copenhagen', 'DM:Dominica', 'DO:Santo_Domingo',
    'DZ:Algiers', 'EC:Galapagos,Guayaquil', 'EE:Tallinn', 'EG:Cairo', 'EH:El_Aaiun', 'ER:Asmara,Asmera',
    'ES:Canary,Ceuta,Madrid', 'ET:Addis_Ababa', 'FI:Helsinki', 'FJ:Fiji', 'FK:Stanley',
    'FM:Chuuk,Kosrae,Pohnpei,Ponape,Truk,Yap', 'FO:Faeroe,Faroe', 'FR:Paris', 'GA:Libreville', 'GB:Belfast,London',
    'GD:Grenada', 'GE:Tbilisi', 'GF:Cayenne', 'GG:Guernsey', 'GH:Accra', 'GI:Gibraltar',
    'GL:Danmarkshavn,Godthab,Nuuk,Scoresbysund,Thule', 'GM:Banjul', 'GN:Conakry', 'GP:Guadeloupe', 'GQ:Malabo',
    'GR:Athens', 'GS:South_Georgia', 'GT:Guatemala', 'GU:Guam', 'GW:Bissau', 'GY:Guyana', 'HK:Hong_Kong',
    'HN:Tegucigalpa', 'HR:Zagreb', 'HT:Port-au-Prince', 'HU:Budapest',
    'ID:Jakarta,Jayapura,Makassar,Pontianak,Ujung_Pandang', 'IE:Dublin', 'IL:Jerusalem,Tel_Aviv', 'IM:Isle_of_Man',
    'IN:Calcutta,Kolkata', 'IO:Chagos', 'IQ:Baghdad', 'IR:Tehran', 'IS:Reykjavik', 'IT:Rome', 'JE:Jersey',
    'JM:Jamaica', 'JO:Amman', 'JP:Tokyo', 'KE:Nairobi', 'KG:Bishkek', 'KH:Phnom_Penh',
    'KI:Enderbury,Kanton,Kiritimati,Tarawa', 'KM:Comoro', 'KN:St_Kitts', 'KP:Pyongyang', 'KR:Seoul', 'KW:Kuwait',
    'KY:Cayman', 'KZ:Almaty,Aqtau,Aqtobe,Atyrau,Oral,Qostanay,Qyzylorda', 'LA:Vientiane', 'LB:Beirut', 'LC:St_Lucia',
    'LI:Vaduz', 'LK:Colombo', 'LR:Monrovia', 'LS:Maseru', 'LT:Vilnius', 'LU:Luxembourg', 'LV:Riga', 'LY:Tripoli',
    'MA:Casablanca', 'MC:Monaco', 'MD:Chisinau,Tiraspol', 'ME:Podgorica', 'MF:Marigot', 'MG:Antananarivo',
    'MH:Kwajalein,Majuro', 'MK:Skopje', 'ML:Bamako,Timbuktu', 'MM:Rangoon,Yangon',
    'MN:Choibalsan,Hovd,Ulaanbaatar,Ulan_Bator', 'MO:Macao,Macau', 'MP:Saipan', 'MQ:Martinique', 'MR:Nouakchott',
    'MS:Montserrat', 'MT:Malta', 'MU:Mauritius', 'MV:Maldives', 'MW:Blantyre',
    'MX:Bahia_Banderas,Cancun,Chihuahua,Ciudad_Juarez,Ensenada,Hermosillo,Matamoros,Mazatlan,Merida,Mexico_City,Monterrey,Ojinaga,Santa_Isabel,Tijuana',
    'MY:Kuala_Lumpur,Kuching', 'MZ:Maputo', 'NA:Windhoek', 'NC:Noumea', 'NE:Niamey', 'NF:Norfolk', 'NG:Lagos',
    'NI:Managua', 'NL:Amsterdam', 'NO:Jan_Mayen,Oslo', 'NP:Kathmandu,Katmandu', 'NR:Nauru', 'NU:Niue',
    'NZ:Auckland,Chatham', 'OM:Muscat', 'PA:Panama', 'PE:Lima', 'PF:Gambier,Marquesas,Tahiti',
    'PG:Bougainville,Port_Moresby', 'PH:Manila', 'PK:Karachi', 'PL:Warsaw', 'PM:Miquelon', 'PN:Pitcairn',
    'PR:Puerto_Rico', 'PS:Gaza,Hebron', 'PT:Azores,Lisbon,Madeira', 'PW:Palau', 'PY:Asuncion', 'QA:Qatar',
    'RE:Reunion', 'RO:Bucharest', 'RS:Belgrade',
    'RU:Anadyr,Astrakhan,Barnaul,Chita,Irkutsk,Kaliningrad,Kamchatka,Khandyga,Kirov,Krasnoyarsk,Magadan,Moscow,Novokuznetsk,Novosibirsk,Omsk,Sakhalin,Samara,Saratov,Srednekolymsk,Tomsk,Ulyanovsk,Ust-Nera,Vladivostok,Volgograd,Yakutsk,Yekaterinburg',
    'RW:Kigali', 'SA:Riyadh', 'SB:Guadalcanal', 'SC:Mahe', 'SD:Khartoum', 'SE:Stockholm', 'SG:Singapore',
    'SH:St_Helena', 'SI:Ljubljana', 'SJ:Longyearbyen', 'SK:Bratislava', 'SL:Freetown', 'SM:San_Marino', 'SN:Dakar',
    'SO:Mogadishu', 'SR:Paramaribo', 'SS:Juba', 'ST:Sao_Tome', 'SV:El_Salvador', 'SX:Lower_Princes', 'SY:Damascus',
    'SZ:Mbabane', 'TC:Grand_Turk', 'TD:Ndjamena', 'TF:Kerguelen', 'TG:Lome', 'TH:Bangkok', 'TJ:Dushanbe',
    'TK:Fakaofo', 'TL:Dili', 'TM:Ashgabat,Ashkhabad', 'TN:Tunis', 'TO:Tongatapu', 'TR:Istanbul', 'TT:Port_of_Spain',
    'TV:Funafuti', 'TW:Taipei', 'TZ:Dar_es_Salaam', 'UA:Kiev,Kyiv,Simferopol,Uzhgorod,Zaporozhye', 'UG:Kampala',
    'UM:Midway,Wake',
    'US:Adak,Anchorage,Atka,Beulah,Boise,Center,Chicago,Denver,Detroit,Fort_Wayne,Honolulu,Indianapolis,Johnston,Juneau,Knox,Knox_IN,Los_Angeles,Louisville,Marengo,Menominee,Metlakatla,Monticello,New_Salem,New_York,Nome,Petersburg,Phoenix,Shiprock,Sitka,Tell_City,Vevay,Vincennes,Winamac,Yakutat',
    'UY:Montevideo', 'UZ:Samarkand,Tashkent', 'VA:Vatican', 'VC:St_Vincent', 'VE:Caracas', 'VG:Tortola',
    'VI:St_Thomas,Virgin', 'VN:Ho_Chi_Minh,Saigon', 'VU:Efate', 'WF:Wallis', 'WS:Apia', 'YE:Aden', 'YT:Mayotte',
    'ZA:Johannesburg', 'ZM:Lusaka', 'ZW:Harare'
];

document.addEventListener('DOMContentLoaded', () => Estatisticas.init());
