// ════════════════════════════════════════════
// SALOON — i18n (PT, EN, ES, FR e DE; troca no menu lateral)
// ════════════════════════════════════════════

const I18N = {
    pt: {
        // ---- Splash / home ----
        tap_start: 'Toque para jogar',
        subtitle_tagline: 'Quem é o Fora da Lei?',

        // ---- Setup ----
        setup_title: 'Anote os jogadores<br>na ordem em que estão sentados:',
        name_ph: 'Nome do jogador',
        next: 'Próximo',
        how_to_play: 'Como jogar', how_to_play_ask: 'Como jogar?',
        back: 'Voltar',
        extra_roles: 'Distintivo',
        extra_roles_sub: 'Delegado e Chefe da Gangue',
        extra_revolver: 'Duelo',
        extra_revolver_sub: 'Revólver carregado',
        extra_farsante: 'Farsante',
        extra_farsante_sub: 'Escrivão e Falsificador',
        farsante_req: 'Requer Distintivo',
        confirm: 'Abrir a mesa!',
        min_players: 'Mínimo de 5 jogadores para iniciar.',
        max_players: 'Máximo de 10 jogadores alcançado.',
        name_exists: 'Nome já existe.',
        close: 'Fechar',
        leave_game_title: 'Sair da partida?',
        leave_game_text: 'A partida em andamento será perdida.',
        leave_game_yes: 'Sair',
        leave_game_no: 'Continuar',
        remove_player: 'Remover jogador',
        scroll_more: 'Deslize para ver mais',

        // ---- Passe o celular / confirmação ----
        pass_to: 'Passe o celular para',
        confidential_to: 'Revelação confidencial para',
        no_peeking: 'Certifique-se de que ninguém mais está olhando.',
        im_name: 'Eu sou {name}',

        // ---- Revelação de carta ----
        your_identity: 'Sua identidade',
        reveal_card: 'Revelar carta',
        flip_card: 'Virar a carta',
        hide_card: 'Esconder e passar adiante',
        others_outlaws: 'Outros Fora da Lei',
        has_revolver: 'VOCÊ POSSUI O REVÓLVER',
        boss_tagged: '(Chefe)',
        delegate_notice: '<span class="delegate-target">{name}</span> é um fora da lei,<br>mas não deixe claro que você sabe disso...',

        // ---- Papéis ----
        role_law: 'Equipe da Lei',
        role_delegado: 'Delegado',
        role_outlaw: 'Fora da Lei',
        role_boss: 'Chefe da Gangue',
        role_escrivao: 'Escrivão',
        role_falsificador: 'Falsificador',
        escrivao_desc1: 'Um destes é o Delegado de verdade. O outro é um impostor. Descubra em quem confiar.',
        escrivao_title: 'Delegado ou Falsificador?',
        falsificador_desc2: 'Mas finge ser a autoridade.',
        falsificador_notice: 'Você aparece como possível <b>Delegado</b> para o Escrivão. No duelo, parece ser da <b>Lei</b>.',
        law_desc1: 'Ajude o Xerife nas missões e descubra quem são os fora da lei.',
        law_desc2: 'Você deve cumprir todas as missões em que estiver.',
        outlaw_desc1: 'Você está infiltrado na cidade.',
        outlaw_desc2: 'Sabote (ou não) as missões sem ser percebido.',
        boss_desc2: 'Sabote (ou não) as missões sem ser percebido e descubra o delegado.',

        // ---- Tabuleiro ----
        rejected_teams: 'Equipes rejeitadas:',
        current_sheriff: 'Xerife da rodada:',
        sheriff_must: 'O xerife precisa montar uma equipe de <strong id="mission-size-req" class="neon-text">X</strong> jogadores para a Missão <span id="current-mission-num">1</span>.',
        select_team: 'Selecione a equipe:',
        propose_team: 'Propor equipe',
        two_fails: '2 sabotagens',

        // ---- Votação (offline) ----
        team_vote_title: 'Votação da equipe',
        proposed_by: 'Equipe proposta por',
        voting_rules: '<p><strong>A maioria precisa aprovar.</strong></p><p>Para a missão acontecer, pelo menos <strong id="majority-number" class="destaque">X</strong> pessoas precisam aprovar a equipe.</p>',
        vote_yes_group: 'Maioria APROVOU',
        vote_no_group: 'Maioria REJEITOU',

        // ---- Missão ----
        mission_exec: 'Executar missão',
        chip_cumprir: 'Cumprir',
        chip_sabotar: 'Sabotar',
        law_only: 'Membros da Lei SÓ PODEM cumprir.',
        mission_result_title: 'Resultado da missão',
        mission_chips_sub: 'Uma ficha por membro da equipe:',
        sabotages: 'Sabotagens:',
        next_phase: 'Próxima fase',
        mission_success_t: 'Missão bem-sucedida!',
        mission_fail_t: 'Missão sabotada!',
        mission_success_lore: 'A operação em Red Rock foi concluída.',
        needed_two_fails: 'Houve 1 sabotagem, mas esta missão só falhava com 2.',
        mission_fail_lore: 'Havia infiltrados na equipe e a operação falhou!',

        // ---- Duelo ----
        duel_time: 'Hora do duelo',
        duel_owner_has: '{name} possui o revólver.',
        duel_choose: 'Escolha alguém para duelar:',
        challenge: 'Desafiar',
        skip_duel: 'Pular duelo',
        duel_hold: 'Mantenha-se firme. Como você reage neste duelo?',
        shoot: 'ATIRAR',
        lower_gun: 'ABAIXAR A ARMA',
        dust_settling: 'A poeira está baixando...',
        duel_gaze: 'Duelo de olhares',
        duel_decided: 'Os dois jogadores já tomaram suas decisões no duelo de olhares.',
        see_duel_result: 'Ver resultado do duelo',
        mission_ready: 'A equipe já decidiu',
        mission_n: 'Missão {n}',
        mission_ready_note: 'Coloque o celular no meio da mesa, onde todos possam ver.',
        see_result: 'Ver resultado',
        duel_result_title: 'Resultado do duelo',
        continue_game: 'Continuar o jogo',
        duel_both_shot: 'Ambos atiraram!<br>Por sorte, erraram os tiros.',
        duel_both_down: 'Ambos abaixaram as armas.<br>Clima de paz.',
        duel_mixed: 'Uma pessoa atirou e a outra abaixou a arma.<br>Um dos dois foi traiçoeiro.',
        intimidation_title: 'Intimidação bem-sucedida',
        belongs_team: 'O jogador <strong id="intimidated-name">NOME</strong> pertence ao time:',
        understood_hide: 'Entendi, esconder',
        duel_started_you: 'Você iniciou o duelo',
        duel_challenged: 'Você foi desafiado!',
        law_resistance: 'EQUIPE DA LEI',
        outlaw_team: 'FORA DA LEI',

        // ---- Chefe / assassinato ----
        boss_last_chance: 'Última chance do Chefe',
        boss_text: 'A Lei cumpriu 3 missões, mas o Chefe da Gangue ainda tem uma última bala. Chefe, pegue o celular e tente acertar quem é o Delegado.',
        assassinate: 'Assassinar',

        // ---- Fim de jogo ----
        game_over: 'Fim de jogo',
        team_law: 'Equipe da Lei',
        team_outlaws: 'Fora da Lei',
        play_again: 'Jogar novamente',
        traitor: 'Traíra',
        tag_boss: ' (CHEFE)',
        tag_delegado: ' (DELEGADO)',
        tag_escrivao: ' (ESCRIVÃO)',
        tag_falsificador: ' (FALSIFICADOR)',
        win_outlaw_rejects: 'Vitória dos Fora da Lei! 5 equipes seguidas foram rejeitadas pela cidade.',
        win_law_missions: 'Vitória da Lei! A cidade de Red Rock foi salva.',
        win_outlaw_missions: 'Vitória dos Fora da Lei! Red Rock sucumbiu.',
        win_boss_shot: 'BANG! O Chefe da Gangue assassinou o Delegado antes de fugir! Vitória dos Fora da Lei!',
        win_boss_missed: 'O Chefe atirou na pessoa errada. A cidade executou todos eles! Vitória incontestável da Lei!',

        // ---- Sigilo da ficha ----
        secret_choice: 'Sua escolha é SECRETA. Ninguém verá sua decisão.',
        choice_registered_short: 'Escolha registrada!',
        pass_phone: 'Passar o celular',

        // ---- Menu lateral ----
        menu: 'Saloon',
        sound_on: 'Som ativado',
        sound_off: 'Som desativado',
        more_info: 'Saiba mais',
        language: 'Idioma',
        home_screen: 'Tela inicial',
        send_feedback: 'Enviar feedback',
        feedback_text: 'Conte o que achou, dê uma ideia ou avise de um problema. O app Mail abre com a mensagem pronta.',
        feedback_ph: 'Escreva sua mensagem...',
        feedback_send: 'Enviar',
        feedback_failed: 'Não deu para abrir o Mail. Escreva para {email}.',
        feedback_subject: 'Feedback do Saloon',
        stats_on: 'Estatísticas ligadas',
        stats_off: 'Estatísticas desligadas',
        stats_title: 'Ajudar a melhorar o Saloon?',
        stats_text: 'O app pode enviar dados anônimos de cada partida, como país, horário, número de jogadores, expansões, duração e até que missão ela foi. Nunca nomes. Dá para mudar no menu.',
        stats_yes: 'Enviar',
        stats_no: 'Não enviar',
        privacy_policy: 'Política de privacidade',
        rate_app: 'Avaliar o Saloon',
        rate_help: 'Nos ajude avaliando o Saloon',

        // ---- Tutoriais ----
        // ---- Modo online (app e site) ----
        no_connection: 'Sem conexão com a sala. Confira a internet e tente de novo.',
        type_code: 'Digite o código da sala!',
        room_not_found: 'Sala não encontrada!',
        name_taken: 'Já tem alguém chamado {name} nesta sala. Escolha outro nome.',
        rejoin_other_title: '{name} já está nesta partida',
        rejoin_other_text: 'Se for você, entre para continuar de onde parou.',
        rejoin_other_yes: 'Sou eu',
        rejoin_no: 'Agora não',
        match_started: 'Esta partida já começou!',
        room_full: 'Esta sala já tem 10 jogadores.',
        room_closed: 'A sala foi encerrada.',
        removed_from_room: 'Você não está mais nesta sala.',
        replaced_device: 'Você entrou nesta sala por outro aparelho.',
        rejoin_title: 'Voltar para a sala {code}?',
        rejoin_text: 'Você estava jogando como {name}.',
        rejoin_yes: 'Voltar',
        ready_count: '{ready} de {total} prontos',
        votes_count: '{count}/{total} votaram',
        waiting_for: 'Esperando: {names}',
        waiting_players: 'Aguardando jogadores ({count}/5)',
        start_match: 'Iniciar partida!',
        waiting_host: 'Aguardando {name} começar a partida...',
        hide_card_only: 'Esconder carta',
        sheriff_must_n: 'O xerife precisa montar uma equipe de <strong class="neon-text">{size}</strong> jogadores para a Missão {num}.',
        building_team: '{name} está montando a equipe para a Missão {num}...',
        approved_team: 'Equipe aprovada!',
        rejected_team: 'Equipe rejeitada!',
        waiting_name_continue: 'Aguardando {name} continuar...',
        waiting_mission_result: 'Aguardando o resultado da missão...',
        choice_registered: 'Escolha registrada! Aguardando os outros...',
        duel_owner_has_online: '{name} possui o revólver!',
        leave_room_title: 'Sair da sala?',
        leave_room_text: 'Você sai da sala e da partida online.',
        leave_room_text_game: 'A partida fica esperando você. Para voltar, entre de novo com o mesmo nome e o código da sala.',
        fill_name: 'Preencha seu nome!',
        choose_mode: 'Como vão jogar?',
        mode_offline: 'Um só celular',
        mode_offline_big: 'Um só aparelho',
        mode_online: 'Online',
        profile_title: 'Quem é você?',
        nickname_ph: 'Seu apelido...',
        enter_room: 'Entrar na sala',
        continue_btn: 'Continuar',
        rooms_title: 'Salas abertas', rooms_search_ph: 'Nome, país ou código', rooms_clear: 'Limpar a busca',
        rooms_loading: 'Procurando salas…',
        rooms_empty: 'Nenhuma sala aberta agora', rooms_empty_sub: 'Crie a sua e ligue “Sala aberta” para ela aparecer aqui.',
        rooms_none: 'Nenhuma sala encontrada', rooms_none_sub: 'Uma sala fechada só aparece com o código inteiro.',
        rooms_offline: 'Sem conexão', rooms_offline_sub: 'Confira a internet e tente de novo.', try_again: 'Tentar de novo',
        room_people: '{count} de {max} jogadores', room_playing: 'Partida em andamento',
        room_is_open: 'Sala aberta',
        open_room_title: 'Abrir a sala?', open_room_yes: 'Abrir',
        open_room_text: 'Ela aparece na lista com seu apelido e país, e qualquer pessoa pode entrar.',
        room_is_closed: 'Sala fechada',
        kick_title: 'Tirar {name} da sala?', kick_text: 'Não vai poder voltar para esta sala.',
        kick_yes: 'Tirar', kick_no: 'Cancelar', kicked_out: 'Tiraram você desta sala.',
        room_code_ph: 'Código da sala',
        or: 'ou',
        create_room: 'Criar sala',
        room_label: 'Código da sala',
        leave_room: 'Sair da sala',
        ready_title: 'Tudo certo!',
        ready_note: 'Esperando os outros jogadores verem as cartas.',
        review_card_short: 'Ver minha carta',
        proposed_team: 'Equipe proposta:',
        approve: 'Aprovar',
        reject: 'Rejeitar',
        vote_registered: 'Voto registrado!<br>Aguardando os outros...',
        approved_list: 'Aprovaram',
        rejected_list: 'Rejeitaram',
        waiting_sheriff_continue: 'Aguardando o xerife continuar...',
        mission_wait_title: 'Missão em andamento',
        next_round: 'Próxima rodada',
        duel_choose_target: 'Escolha um jogador para duelar:',
        owner_choosing: 'O dono do revólver está escolhendo um alvo...',
        waiting_duel_actions: 'Aguardando as ações do duelo...',
        belongs_team_online: 'O jogador <strong id="online-intimidated-name">NOME</strong> pertence ao time:',
        only_you_see: 'Apenas você está vendo isso.',
        boss_last_chance_online: 'Última chance do Chefe!',
        law_won_3: 'A Lei venceu 3 missões... mas o jogo ainda não acabou!',
        you_are_boss: 'Você é o CHEFE DA GANGUE!<br>Tente adivinhar quem é o Delegado:',
        boss_aiming: 'O Chefe da Gangue está mirando no Delegado...',
        back_menu: 'Voltar ao menu',
        mode_online_sub: 'Cada um no seu celular',
        party_unsupported: 'Esta sala está no Modo Party (telão), que só funciona pelo site.',
        invite_btn: 'Convidar amigos', invite_short: 'Convidar',
        invite_text: 'Vem jogar Saloon comigo! Sala {code}. Entre pelo app ou direto no site: {link}',
        invite_copied: 'Convite copiado! Cole no grupo dos amigos.',
        reconnecting: 'Sem conexão. Reconectando...',
        look_shuffle: 'Sortear personagem',
        look_hat: 'Chapéu', look_hair: 'Cabelo', look_face: 'Rosto', look_outfit: 'Roupa', look_extra: 'Acessórios',
        expansions: 'Expansões',
        settings: 'Configurações da partida',
        settings_side: 'Ajustes',
        settings_none: 'Sem tempo e sem expansões',
        no_expansions: 'Sem expansões',
        no_expansions_first: 'Sem expansões: o ideal na primeira vez',
        first_game_tip: 'Primeira vez? Comece sem expansões.',
        settings_host_only: 'Só quem criou a sala muda as configurações.',
        settings_no_time: 'Sem limite de tempo',
        sheriff: 'Xerife',
        voting: 'Votação',
        time_sheriff: 'Tempo do Xerife',
        time_sheriff_sub: 'Se acabar, a vez passa e conta como equipe rejeitada.',
        time_vote: 'Tempo de votação',
        time_vote_sub: 'Se acabar, a equipe é aprovada.',
        time_none: 'Sem limite',
        time_less: 'Menos tempo',
        time_more: 'Mais tempo',
        timer_vote_over: 'O tempo acabou! A equipe foi aprovada automaticamente.',
        timer_no_vote: 'Não votaram: {names}',
        timer_pick_over: 'O tempo de {name} acabou: a vez passou e conta como equipe rejeitada.',
        done: 'Pronto',

        // O "Como jogar" em cenas: [título, frases...], na ordem de Aula.CENAS.
        aula_ler: 'Ler as regras',
        aula_ver: 'Ver a animação',
        aula_fim: 'Entendi!',
        aula: {
            nomes: ['Ana', 'Beto', 'Caio', 'Duda', 'Eva'],
            escolhe: ['Caio ', 'e Duda!'], sabotada: 'Sabotada!', cumprir: 'Cumprir', sabotar: 'Sabotar', dupla: 'Dupla',
            // As expansões, na ordem das cenas de cada filme (FILMES, em aula.js).
            expansoes: {
                desafio: 'Duelo, Beto!', traicao: 'Traição!', acertou: 'Acertou!', doisNomes: 'Delegado?',
                DELEGADO: [
                    ['O Delegado', 'Alguém da <b class="lei">Lei</b> é o <b>Delegado</b>.', 'Ele já começa sabendo o nome de <b>um</b> <b class="fora">Fora&nbsp;da&nbsp;Lei</b>.'],
                    ['O Chefe da Gangue', 'Um dos <b class="fora">Fora&nbsp;da&nbsp;Lei</b> é o <b>Chefe da Gangue</b>.', 'O Delegado <b>não</b> recebe o nome do Chefe.'],
                    ['A última bala', 'A <b class="lei">Lei</b> completou <b>3 fichas</b>? Ainda não acabou.', 'O Chefe tem <b>uma bala</b> para acertar quem é o Delegado.', 'Se acertar, os <b class="fora">Fora&nbsp;da&nbsp;Lei</b> roubam a vitória.', 'Por isso, Delegado: ajude a Lei <b>sem dar na cara</b>.']
                ],
                FARSANTE: [
                    ['Mais dois papéis', 'Com o <b>Distintivo</b> ligado, entram o <b>Escrivão</b> e o <b>Falsificador</b>.'],
                    ['O Escrivão', 'O <b>Escrivão</b> é da <b class="lei">Lei</b> e recebe <b>dois nomes</b>.', 'Um é o <b>Delegado</b>, o outro é o <b>Falsificador</b>. Qual é qual?'],
                    ['O Falsificador', 'O <b>Falsificador</b> é <b class="fora">Fora&nbsp;da&nbsp;Lei</b> e se passa pelo Delegado.', 'O Delegado não sabe dele. Com 5 ou 6 na mesa, sabe do <b>Chefe</b>.', 'E, no <b>duelo</b>, ele aparece como se fosse da <b class="lei">Lei</b>.']
                ],
                REVOLVER: [
                    ['O revólver', 'No começo, o <b>revólver</b> é sorteado para um jogador.', 'Depois das missões <b>2</b> e <b>3</b>, o dono dele pode <b>desafiar</b> alguém.'],
                    ['O combinado', 'Em <b>segredo</b>, cada um decide: <b>abaixar a arma</b> ou <b>atirar</b>.', 'O combinado é <b>os dois abaixarem</b> a arma.', 'Fizeram igual? Quem desafiou descobre o <b>time</b> do outro.'],
                    ['A traição', 'Quem atira é <b>traidor</b>, e ninguém descobre nada.', 'Acha que o outro vai atirar? <b>Atire também</b>, e o time aparece.'],
                    ['E depois?', 'O revólver passa para quem foi <b>desafiado</b>.', 'Ele só não pode devolver o duelo em seguida.']
                ]
            },
            cenas: [
                ['As cartas', 'Cada jogador recebe uma carta <b>secreta</b>: 3&nbsp;da&nbsp;<b class="lei">Lei</b> e 2&nbsp;<b class="fora">Fora&nbsp;da&nbsp;Lei</b>.', 'Quem é da <b class="lei">Lei</b> não sabe quem é quem.', 'Já os <b class="fora">Fora da Lei</b> se conhecem: a carta traz o nome da dupla.'],
                ['O Xerife', 'A cada rodada, um jogador é o <b>Xerife</b>.', 'Ele escolhe quem vai na missão. O número da ficha diz <b>quantos</b>.', 'A <b>maioria</b> precisa aprovar para a missão acontecer.'],
                ['A missão', 'Em <b>segredo</b>, cada escolhido decide o que fazer.', 'Quem é da <b class="lei">Lei</b> só pode cumprir.', 'O <b class="fora">Fora da Lei</b> pode sabotar, ou cumprir para disfarçar.'],
                ['O resultado', 'As escolhas são embaralhadas e reveladas.', '<b>Uma sabotagem</b> já derruba a missão, e a ficha fica <b class="fora">vermelha</b>.', 'Quem foi? Conversem, desconfiem e descubram.'],
                ['Próxima rodada', 'O próximo jogador será o <b>Xerife</b> da <b>segunda missão</b>.', 'O jogo segue até um time completar <b>3 fichas</b>: <b class="lei">azuis</b> ou <b class="fora">vermelhas</b>.']
            ]
        },

        tutorials: {
            FARSANTE: `
                <p class="tut-sub">Quem é o verdadeiro informante da Lei? Dois novos personagens entram, e um deles é pura fachada.</p>
                <div class="card">
                    <h2>Os dois novos papéis</h2>
                    <div class="teams"><div class="mini-card" data-papel="ESCRIVAO"><span class="nome">Escrivão</span><span class="meta">Da Lei. Vê dois nomes, mas não sabe qual é o Delegado.</span></div><div class="mini-card" data-papel="FALSIFICADOR"><span class="nome">Falsificador</span><span class="meta">Fora da lei. Finge ser a autoridade.</span></div></div>
                    <p>Esta expansão <strong>exige o Delegado e o Chefe</strong> (Distintivo).</p>
                </div>
                <div class="card">
                    <h2>O dilema do Escrivão</h2>
                    <p>O Escrivão vê <strong>dois nomes</strong>: um é o <strong>Delegado</strong> verdadeiro, o outro é o <strong>Falsificador</strong> disfarçado. Mas <strong>não sabe qual é qual</strong> e precisa deduzir em quem confiar.</p>
                </div>
                <div class="card">
                    <h2>O disfarce do Falsificador</h2>
                    <p>É um <strong>fora da lei comum</strong>: conhece os outros bandidos e <strong>pode sabotar</strong>. O <strong>Delegado não o enxerga</strong>, então ele blefa livremente. No <strong>duelo</strong>, aparece como time da <strong>Lei</strong>.</p>
                    <div class="alerta"><span class="bang">!</span><span>Com a Farsante ativa, o Delegado <strong>nunca vê o Falsificador</strong>. Se não sobrar outro bandido comum para ele ver (mesas de 5 ou 6), ele vê o <strong>Chefe</strong>. Falsificador e Chefe são sempre pessoas diferentes.</span></div>
                </div>`,
            GENERAL: `
                <p class="tut-sub"><strong>Saloon</strong> é um jogo de dedução social para 5 a 10 jogadores. Confie em quem merece.</p>
                <div class="card">
                    <h2>Dois times, uma cidade</h2>
                    <p>No início, cada jogador recebe uma carta <strong>secreta</strong> que define seu time. Ninguém mais pode vê-la.</p>
                    <div class="teams"><div class="mini-card" data-papel="LAW"><span class="nome">Equipe da Lei</span><span class="meta">A maioria. Não sabe quem é quem.</span></div><div class="mini-card" data-papel="OUTLAW"><span class="nome">Fora da Lei</span><span class="meta">A minoria infiltrada. Eles se conhecem entre si.</span></div></div>
                    <p>A Lei vence cumprindo missões. Os Fora da Lei vencem sabotando sem serem descobertos.</p>
                </div>
                <div class="card">
                    <h2>Objetivo: 3 fichas</h2>
                    <p>A partida tem até <strong>5 missões</strong>. Quem cravar <strong>3 fichas</strong> primeiro, vence.</p>
                    <div class="chips-row" data-fichas="lei:2 lei:3 fora:2 3! 3"></div>
                    <div class="chip-legenda">
                        <i><span class="dot" style="background:var(--lei)"></span>missão cumprida</i>
                        <i><span class="dot" style="background:var(--fora)"></span>missão sabotada</i>
                    </div>
                    <p style="margin-top:10px">O número na ficha indica quantos jogadores vão para aquela missão.</p>
                </div>
                <div class="card">
                    <h2>A rodada, passo a passo</h2>
                    <div class="trilha"><div class="passo"><div class="num"><span>1</span></div><h3>O Xerife monta a equipe</h3><p>Um jogador é o <strong>Xerife</strong> da rodada. Ele escolhe quem vai para a missão (o número na ficha). O cargo gira a cada rodada.</p></div><div class="passo"><div class="num"><span>2</span></div><h3>Todos votam na equipe</h3><p><strong>Todo mundo</strong> vota sim ou não — inclusive quem ficou de fora. Maioria simples aprova e a missão começa.</p><p>Rejeitou? O Xerife passa para o próximo jogador, que propõe outra equipe.</p></div><div class="passo"><div class="num"><span>3</span></div><h3>A missão é secreta</h3><p>Cada escolhido decide no celular, escondido: <strong>cumprir</strong> ou <strong>sabotar</strong>.</p><p>Quem é da Lei <strong>só pode cumprir</strong>. O Fora da Lei escolhe — sabotar avança o time dele, mas levanta suspeita.</p></div><div class="passo"><div class="num"><span>4</span></div><h3>O resultado vira ficha</h3><p>Os votos da missão são revelados juntos, sem dizer de quem foram. <strong>Uma única sabotagem</strong> já derruba a missão — e a ficha fica vermelha.</p></div></div>
                    <div class="alerta"><span class="bang">!</span><span><strong>5 equipes rejeitadas em sequência</strong> = a cidade entrou em colapso. Vitória imediata dos Fora da Lei. Não deixem a votação travar!</span></div>
                    <div class="nota">Em mesas grandes, algumas missões exigem <strong>2 sabotagens</strong> para falhar — a ficha avisa com "2 sabotagens".</div>
                </div>`,
            DELEGADO: `
                <div class="card">
                    <h2>Delegado e Chefe</h2>
                    <p>Dois personagens especiais entram no baralho — um para cada time.</p>
                    <div class="teams"><div class="mini-card" data-papel="DELEGADO"><span class="nome">Delegado</span><span class="meta">Da Lei. Começa sabendo o nome de um Fora&nbsp;da&nbsp;Lei.</span></div><div class="mini-card" data-papel="BOSS"><span class="nome">Chefe da Gangue</span><span class="meta">Fora da Lei. O Delegado não recebe o nome dele.</span></div></div>
                    <p>O Delegado precisa usar o que sabe com <strong>cautela</strong>: se agir na cara, vira alvo.</p>
                    <div class="alerta"><span class="bang">!</span><span>Se a Lei vencer as 3 missões, o Chefe tem <strong>uma última bala</strong>: tentar adivinhar quem é o Delegado. Se acertar, os Fora da Lei <strong>roubam a vitória</strong>.</span></div>
                </div>`,
            REVOLVER: `
                <div class="card">
                    <h2><img class="tut-h2-img" src="images/extras/duelo.svg" alt=""> Revólver e duelo</h2>
                    <p>Um jogador começa com o <strong>revólver</strong>. Após as missões 2 e 3, ele pode desafiar alguém para um <strong>duelo de olhares</strong> (ou pular).</p>
                    <p>No duelo, cada um decide em segredo: <strong>abaixar a arma</strong> ou <strong>atirar</strong>. O combinado é <strong>os dois abaixarem</strong>.</p>
                    <div class="nota">Se os dois fizerem <strong>igual</strong>, o dono do revólver descobre, em segredo, o <strong>time</strong> do oponente. Se fizerem diferente, ninguém descobre nada.</div>
                    <div class="alerta"><span class="bang">!</span><span>Quem quebra o combinado e atira é <strong>traidor</strong>. Mas, se você acha que o outro vai atirar, <strong>atire também</strong>: fica igual, e o time aparece.</span></div>
                    <p style="margin-top:10px">Depois do duelo, o revólver passa para o desafiado (sem devolução imediata).</p>
                </div>`
        }
    },

    en: {
        tap_start: 'Tap to play',
        subtitle_tagline: "Who's the Outlaw?",

        setup_title: 'Enter the players<br>in seating order:',
        name_ph: 'Player name',
        next: 'Next',
        how_to_play: 'How to play', how_to_play_ask: 'How to play',
        back: 'Back',
        extra_roles: 'Badge',
        extra_roles_sub: 'Marshal and Gang Boss',
        extra_revolver: 'Duel',
        extra_revolver_sub: 'Loaded revolver',
        extra_farsante: 'Impostor',
        extra_farsante_sub: 'Clerk and Forger',
        farsante_req: 'Requires Badge',
        confirm: 'Open the table!',
        min_players: 'At least 5 players are needed to start.',
        max_players: 'Maximum of 10 players reached.',
        name_exists: 'Name already exists.',
        close: 'Close',
        leave_game_title: 'Leave the game?',
        leave_game_text: 'The game in progress will be lost.',
        leave_game_yes: 'Leave',
        leave_game_no: 'Keep playing',
        remove_player: 'Remove player',
        scroll_more: 'Swipe for more',

        pass_to: 'Pass the phone to',
        confidential_to: 'Confidential reveal for',
        no_peeking: 'Make sure nobody else is watching.',
        im_name: "I'm {name}",

        your_identity: 'Your identity',
        reveal_card: 'Reveal card',
        flip_card: 'Flip the card',
        hide_card: 'Hide and pass the phone',
        others_outlaws: 'Fellow Outlaws',
        has_revolver: 'YOU HOLD THE REVOLVER',
        boss_tagged: '(Boss)',
        delegate_notice: '<span class="delegate-target">{name}</span> is an outlaw,<br>but don\'t make it obvious that you know...',

        role_law: 'The Law',
        role_delegado: 'Marshal',
        role_outlaw: 'Outlaw',
        role_boss: 'Gang Boss',
        role_escrivao: 'Clerk',
        role_falsificador: 'Forger',
        escrivao_desc1: 'One of these is the real Marshal. The other is an impostor. Figure out who to trust.',
        escrivao_title: 'Marshal or Forger?',
        falsificador_desc2: 'But poses as the authority.',
        falsificador_notice: 'You appear as a possible <b>Marshal</b> to the Clerk. In the duel, you look like the <b>Law</b>.',
        law_desc1: 'Help the Sheriff on missions and find out who the outlaws are.',
        law_desc2: 'You must complete every mission you join.',
        outlaw_desc1: 'You are undercover in town.',
        outlaw_desc2: 'Sabotage (or not) the missions without being noticed.',
        boss_desc2: 'Sabotage (or not) the missions without being noticed, and find the marshal.',

        rejected_teams: 'Rejected teams:',
        current_sheriff: 'Sheriff this round:',
        sheriff_must: 'The sheriff must build a team of <strong id="mission-size-req" class="neon-text">X</strong> players for Mission <span id="current-mission-num">1</span>.',
        select_team: 'Select the team:',
        propose_team: 'Propose team',
        two_fails: '2 sabotages',

        team_vote_title: 'Team vote',
        proposed_by: 'Team proposed by',
        voting_rules: '<p><strong>The majority must approve.</strong></p><p>For the mission to go ahead, at least <strong id="majority-number" class="destaque">X</strong> players must approve the team.</p>',
        vote_yes_group: 'Majority APPROVED',
        vote_no_group: 'Majority REJECTED',

        mission_exec: 'Run the mission',
        chip_cumprir: 'Complete',
        chip_sabotar: 'Sabotage',
        law_only: 'Law members can ONLY complete.',
        mission_result_title: 'Mission outcome',
        mission_chips_sub: 'One chip per team member:',
        sabotages: 'Sabotages:',
        next_phase: 'Next phase',
        mission_success_t: 'Mission accomplished!',
        mission_fail_t: 'Mission sabotaged!',
        mission_success_lore: 'The Red Rock operation was a success.',
        needed_two_fails: 'There was 1 sabotage, but this mission needed 2 to fail.',
        mission_fail_lore: 'There were infiltrators on the team and the operation failed!',

        duel_time: 'Time to duel',
        duel_owner_has: '{name} holds the revolver.',
        duel_choose: 'Choose someone to duel:',
        challenge: 'Challenge',
        skip_duel: 'Skip the duel',
        duel_hold: 'Stand your ground. How do you react in this duel?',
        shoot: 'SHOOT',
        lower_gun: 'LOWER YOUR GUN',
        dust_settling: 'The dust is settling...',
        duel_gaze: 'Staredown duel',
        duel_decided: 'Both players have made their choices in the staredown.',
        see_duel_result: 'See the duel outcome',
        mission_ready: 'The team has decided',
        mission_n: 'Mission {n}',
        mission_ready_note: 'Put the phone in the middle of the table where everyone can see.',
        see_result: 'See the result',
        duel_result_title: 'Duel outcome',
        continue_game: 'Continue the game',
        duel_both_shot: 'Both fired!<br>Luckily, both missed.',
        duel_both_down: 'Both lowered their guns.<br>Peace, for now.',
        duel_mixed: 'One fired and the other lowered their gun.<br>One of them played dirty.',
        intimidation_title: 'Successful intimidation',
        belongs_team: 'Player <strong id="intimidated-name">NAME</strong> belongs to:',
        understood_hide: 'Got it, hide',
        duel_started_you: 'You started the duel',
        duel_challenged: 'You were challenged!',
        law_resistance: 'THE LAW',
        outlaw_team: 'OUTLAW',

        boss_last_chance: "The Boss's last chance",
        boss_text: 'The Law completed 3 missions, but the Gang Boss still has one last bullet. Boss, take the phone and try to hit the Marshal.',
        assassinate: 'Assassinate',

        game_over: 'Game over',
        team_law: 'The Law',
        team_outlaws: 'Outlaws',
        play_again: 'Play again',
        traitor: 'Traitor',
        tag_boss: ' (BOSS)',
        tag_delegado: ' (MARSHAL)',
        tag_escrivao: ' (CLERK)',
        tag_falsificador: ' (FORGER)',
        win_outlaw_rejects: 'Outlaws win! The town rejected 5 teams in a row.',
        win_law_missions: 'The Law wins! The town of Red Rock is safe.',
        win_outlaw_missions: 'Outlaws win! Red Rock has fallen.',
        win_boss_shot: 'BANG! The Gang Boss shot the Marshal before fleeing! Outlaws win!',
        win_boss_missed: 'The Boss shot the wrong person. The town executed them all! Undisputed victory for the Law!',

        secret_choice: 'Your choice is SECRET. Nobody will see your decision.',
        choice_registered_short: 'Choice registered!',
        pass_phone: 'Pass the phone',

        menu: 'Saloon',
        sound_on: 'Sound on',
        sound_off: 'Sound off',
        more_info: 'Learn more',
        language: 'Language',
        home_screen: 'Home screen',
        send_feedback: 'Send feedback',
        feedback_text: 'Tell us what you think, share an idea or report a problem. The Mail app opens with the message ready.',
        feedback_ph: 'Write your message...',
        feedback_send: 'Send',
        feedback_failed: "Couldn't open Mail. Write to {email}.",
        feedback_subject: 'Saloon feedback',
        stats_on: 'Stats on',
        stats_off: 'Stats off',
        stats_title: 'Help improve Saloon?',
        stats_text: 'The app can send anonymous data about each game, such as country, time, number of players, expansions, length and the mission it reached. Never names. You can change this in the menu.',
        stats_yes: 'Send',
        stats_no: 'Don\'t send',
        privacy_policy: 'Privacy policy',
        rate_app: 'Rate Saloon',
        rate_help: 'Help us by rating Saloon',

        // ---- Modo online (app e site) ----
        no_connection: 'Can\'t reach the room. Check your internet and try again.',
        type_code: 'Enter the room code!',
        room_not_found: 'Room not found!',
        name_taken: 'Someone named {name} is already in this room. Pick another name.',
        rejoin_other_title: '{name} is already in this game',
        rejoin_other_text: 'If that\'s you, rejoin to pick up where you left off.',
        rejoin_other_yes: 'It\'s me',
        rejoin_no: 'Not now',
        match_started: 'This game has already started!',
        room_full: 'This room already has 10 players.',
        room_closed: 'The room was closed.',
        removed_from_room: 'You are no longer in this room.',
        replaced_device: 'You joined this room from another device.',
        rejoin_title: 'Back to room {code}?',
        rejoin_text: 'You were playing as {name}.',
        rejoin_yes: 'Rejoin',
        ready_count: '{ready} of {total} ready',
        votes_count: '{count}/{total} voted',
        waiting_for: 'Waiting for: {names}',
        waiting_players: 'Waiting for players ({count}/5)',
        start_match: 'Start the game!',
        waiting_host: 'Waiting for {name} to start the game...',
        hide_card_only: 'Hide card',
        sheriff_must_n: 'The sheriff must build a team of <strong class="neon-text">{size}</strong> players for Mission {num}.',
        building_team: '{name} is building the team for Mission {num}...',
        approved_team: 'Team approved!',
        rejected_team: 'Team rejected!',
        waiting_name_continue: 'Waiting for {name} to continue...',
        waiting_mission_result: 'Waiting for the mission outcome...',
        choice_registered: 'Choice registered! Waiting for the others...',
        duel_owner_has_online: '{name} holds the revolver!',
        leave_room_title: 'Leave the room?',
        leave_room_text: 'You will leave the room and the online game.',
        leave_room_text_game: 'The game will wait for you. To come back, join again with the same name and room code.',
        fill_name: 'Enter your name!',
        choose_mode: 'How are you playing?',
        mode_offline: 'Pass and play',
        mode_offline_big: 'Pass and play',
        mode_online: 'Online',
        profile_title: 'Who are you?',
        nickname_ph: 'Your nickname...',
        enter_room: 'Join room',
        continue_btn: 'Continue',
        rooms_title: 'Open rooms', rooms_search_ph: 'Name, country or code', rooms_clear: 'Clear search',
        rooms_loading: 'Looking for rooms…',
        rooms_empty: 'No open rooms right now', rooms_empty_sub: 'Create yours and turn on “Open room” to show it here.',
        rooms_none: 'No rooms found', rooms_none_sub: 'A closed room only shows up with its full code.',
        rooms_offline: 'No connection', rooms_offline_sub: 'Check your internet and try again.', try_again: 'Try again',
        room_people: '{count} of {max} players', room_playing: 'Game in progress',
        room_is_open: 'Open room',
        open_room_title: 'Open the room?', open_room_yes: 'Open',
        open_room_text: 'It shows up in the list with your nickname and country, and anyone can join.',
        room_is_closed: 'Closed room',
        kick_title: 'Remove {name} from the room?', kick_text: 'They can\'t come back to this room.',
        kick_yes: 'Remove', kick_no: 'Cancel', kicked_out: 'You were removed from this room.',
        room_code_ph: 'Room code',
        or: 'or',
        create_room: 'Create room',
        room_label: 'Room code',
        leave_room: 'Leave room',
        ready_title: 'All set!',
        ready_note: 'Waiting for the other players to see their cards.',
        review_card_short: 'View my card',
        proposed_team: 'Proposed team:',
        approve: 'Approve',
        reject: 'Reject',
        vote_registered: 'Vote registered!<br>Waiting for the others...',
        approved_list: 'Approved',
        rejected_list: 'Rejected',
        waiting_sheriff_continue: 'Waiting for the sheriff to continue...',
        mission_wait_title: 'Mission in progress',
        next_round: 'Next round',
        duel_choose_target: 'Pick a player to duel:',
        owner_choosing: 'The revolver owner is picking a target...',
        waiting_duel_actions: 'Waiting for the duel actions...',
        belongs_team_online: 'Player <strong id="online-intimidated-name">NAME</strong> belongs to:',
        only_you_see: 'Only you can see this.',
        boss_last_chance_online: 'The Boss\'s last chance!',
        law_won_3: 'The Law won 3 missions... but it\'s not over yet!',
        you_are_boss: 'You are the GANG BOSS!<br>Try to guess who the Marshal is:',
        boss_aiming: 'The Gang Boss is taking aim at the Marshal...',
        back_menu: 'Back to menu',
        mode_online_sub: 'Everyone on their own phone',
        party_unsupported: 'This room is in Party Mode (big screen), which only works on the website.',
        invite_btn: 'Invite friends', invite_short: 'Invite',
        invite_text: 'Come play Saloon with me! Room {code}. Join in the app or right on the website: {link}',
        invite_copied: 'Invite copied! Paste it in your group chat.',
        reconnecting: 'No connection. Reconnecting...',
        look_shuffle: 'Random character',
        look_hat: 'Hat', look_hair: 'Hair', look_face: 'Face', look_outfit: 'Outfit', look_extra: 'Extras',
        expansions: 'Expansions',
        settings: 'Game settings',
        settings_side: 'Options',
        settings_none: 'No timer, no expansions',
        no_expansions: 'No expansions',
        no_expansions_first: 'No expansions: best for a first game',
        first_game_tip: 'First time? Start without expansions.',
        settings_host_only: 'Only the room host can change the settings.',
        settings_no_time: 'No time limit',
        sheriff: 'Sheriff',
        voting: 'Voting',
        time_sheriff: 'Sheriff\'s time',
        time_sheriff_sub: 'If it runs out, the turn passes and it counts as a rejected team.',
        time_vote: 'Voting time',
        time_vote_sub: 'If it runs out, the team is approved.',
        time_none: 'No limit',
        time_less: 'Less time',
        time_more: 'More time',
        timer_vote_over: 'Time\'s up! The team was approved automatically.',
        timer_no_vote: 'Did not vote: {names}',
        timer_pick_over: '{name} ran out of time: the turn passed and it counts as a rejected team.',
        done: 'Done',

        // O "Como jogar" em cenas: [título, frases...], na ordem de Aula.CENAS.
        aula_ler: 'Read the rules',
        aula_ver: 'See it in action',
        aula_fim: 'Got it!',
        aula: {
            nomes: ['Ann', 'Bill', 'Cole', 'Dolly', 'Eve'],
            escolhe: ['Cole ', 'and Dolly!'], sabotada: 'Sabotaged!', cumprir: 'Complete', sabotar: 'Sabotage', dupla: 'Partner',
            expansoes: {
                desafio: 'Duel, Bill!', traicao: 'Betrayed!', acertou: 'Got you!', doisNomes: 'Marshal?',
                DELEGADO: [
                    ['The Marshal', 'Someone from the <b class="lei">Law</b> is the <b>Marshal</b>.', 'They start out knowing the name of <b>one</b> <b class="fora">Outlaw</b>.'],
                    ['The Gang Boss', 'One of the <b class="fora">Outlaws</b> is the <b>Gang Boss</b>.', 'The Marshal is <b>not</b> given that name.'],
                    ['The last bullet', 'The <b class="lei">Law</b> has <b>3 chips</b>? It\'s not over yet.', 'The Boss has <b>one bullet</b> to guess who the Marshal is.', 'Guess right, and the <b class="fora">Outlaws</b> steal the win.', 'So, Marshal: help the Law <b>without giving yourself away</b>.']
                ],
                FARSANTE: [
                    ['Two more roles', 'With the <b>Badge</b> on, the <b>Clerk</b> and the <b>Forger</b> join in.'],
                    ['The Clerk', 'The <b>Clerk</b> is with the <b class="lei">Law</b> and gets <b>two names</b>.', 'One is the <b>Marshal</b>, the other the <b>Forger</b>. Which is which?'],
                    ['The Forger', 'The <b>Forger</b> is an <b class="fora">Outlaw</b> posing as the Marshal.', 'The Marshal isn\'t told. With 5 or 6 players, they get the <b>Boss</b>\'s name.', 'And in a <b>duel</b>, they look like the <b class="lei">Law</b>.']
                ],
                REVOLVER: [
                    ['The revolver', 'At the start, the <b>revolver</b> goes to a random player.', 'After missions <b>2</b> and <b>3</b>, whoever holds it can <b>challenge</b> someone.'],
                    ['The deal', 'In <b>secret</b>, each one decides: <b>lower the gun</b> or <b>shoot</b>.', 'The deal is that <b>both lower</b> their guns.', 'Same choice? The challenger learns the other\'s <b>team</b>.'],
                    ['The betrayal', 'Whoever shoots is a <b>traitor</b>, and nobody learns a thing.', 'Think they\'ll shoot? <b>Shoot too</b>, and the team is revealed.'],
                    ['And then?', 'The revolver goes to whoever was <b>challenged</b>.', 'They just can\'t challenge you right back.']
                ]
            },
            cenas: [
                ['The cards', 'Every player gets a <b>secret</b> card: 3&nbsp;from&nbsp;the&nbsp;<b class="lei">Law</b> and 2&nbsp;<b class="fora">Outlaws</b>.', 'The <b class="lei">Law</b> doesn\'t know who\'s who.', 'But the <b class="fora">Outlaws</b> know each other: the card names the partner.'],
                ['The Sheriff', 'Each round, one player is the <b>Sheriff</b>.', 'They pick who goes on the mission. The chip says <b>how many</b>.', 'A <b>majority</b> must approve for the mission to happen.'],
                ['The mission', 'In <b>secret</b>, each chosen player decides what to do.', 'The <b class="lei">Law</b> can only complete it.', 'An <b class="fora">Outlaw</b> can sabotage it, or complete it to blend in.'],
                ['The result', 'The choices are shuffled and revealed.', '<b>One sabotage</b> fails the mission, and its chip turns <b class="fora">red</b>.', 'Who did it? Talk, doubt and find out.'],
                ['Next round', 'The next player will be the <b>Sheriff</b> of the <b>second mission</b>.', 'The game goes on until one side has <b>3 chips</b>: <b class="lei">blue</b> or <b class="fora">red</b>.']
            ]
        },

        tutorials: {
            FARSANTE: `
                <p class="tut-sub">Who is the Law's real informant? Two new characters join the game, and one is all bluff.</p>
                <div class="card">
                    <h2>The two new roles</h2>
                    <div class="teams"><div class="mini-card" data-papel="ESCRIVAO"><span class="nome">Clerk</span><span class="meta">Law side. Sees two names, unsure which is the Marshal.</span></div><div class="mini-card" data-papel="FALSIFICADOR"><span class="nome">Forger</span><span class="meta">Outlaw. Poses as the authority.</span></div></div>
                    <p>This expansion <strong>requires the Marshal and Boss</strong> (Badge).</p>
                </div>
                <div class="card">
                    <h2>The Clerk's dilemma</h2>
                    <p>The Clerk sees <strong>two names</strong>: one is the real <strong>Marshal</strong>, the other is the <strong>Forger</strong> in disguise. The Clerk does <strong>not know which is which</strong> and must figure out who to trust.</p>
                </div>
                <div class="card">
                    <h2>The Forger's disguise</h2>
                    <p>A <strong>common outlaw</strong>: knows the other bandits and <strong>can sabotage</strong>. The <strong>Marshal cannot see him</strong>, so he bluffs freely. In the <strong>duel</strong>, he appears as the <strong>Law</strong>.</p>
                    <div class="alerta"><span class="bang">!</span><span>With Impostor on, the Marshal <strong>never sees the Forger</strong>. If no other common outlaw is left for him to see (5 or 6 players), he sees the <strong>Boss</strong>. The Forger and the Boss are always different people.</span></div>
                </div>`,
            GENERAL: `
                <p class="tut-sub"><strong>Saloon</strong> is a social deduction game for 5 to 10 players. Trust the right people.</p>
                <div class="card">
                    <h2>Two teams, one town</h2>
                    <p>At the start, every player gets a <strong>secret</strong> card that sets their team. Nobody else may see it.</p>
                    <div class="teams"><div class="mini-card" data-papel="LAW"><span class="nome">The Law</span><span class="meta">The majority. They don't know who's who.</span></div><div class="mini-card" data-papel="OUTLAW"><span class="nome">Outlaws</span><span class="meta">The hidden minority. They know each other.</span></div></div>
                    <p>The Law wins by completing missions. The Outlaws win by sabotaging without getting caught.</p>
                </div>
                <div class="card">
                    <h2>Goal: 3 chips</h2>
                    <p>A match has up to <strong>5 missions</strong>. First side to claim <strong>3 chips</strong> wins.</p>
                    <div class="chips-row" data-fichas="lei:2 lei:3 fora:2 3! 3"></div>
                    <div class="chip-legenda">
                        <i><span class="dot" style="background:var(--lei)"></span>mission completed</i>
                        <i><span class="dot" style="background:var(--fora)"></span>mission sabotaged</i>
                    </div>
                    <p style="margin-top:10px">The number on the chip shows how many players go on that mission.</p>
                </div>
                <div class="card">
                    <h2>The round, step by step</h2>
                    <div class="trilha"><div class="passo"><div class="num"><span>1</span></div><h3>The Sheriff picks a team</h3><p>One player is the round's <strong>Sheriff</strong>. They choose who goes on the mission (the number on the chip). The badge rotates every round.</p></div><div class="passo"><div class="num"><span>2</span></div><h3>Everyone votes on the team</h3><p><strong>Everyone</strong> votes yes or no — including players left out. A simple majority approves and the mission starts.</p><p>Rejected? The badge passes to the next player, who proposes another team.</p></div><div class="passo"><div class="num"><span>3</span></div><h3>The mission is secret</h3><p>Each chosen player decides on the phone, hidden: <strong>complete</strong> or <strong>sabotage</strong>.</p><p>Law members <strong>can only complete</strong>. Outlaws choose — sabotaging helps their side, but raises suspicion.</p></div><div class="passo"><div class="num"><span>4</span></div><h3>The result claims a chip</h3><p>The mission votes are revealed together, without naming anyone. <strong>A single sabotage</strong> fails the mission — and the chip turns red.</p></div></div>
                    <div class="alerta"><span class="bang">!</span><span><strong>5 rejected teams in a row</strong> = the town collapses. Instant Outlaw victory. Don't let the vote stall!</span></div>
                    <div class="nota">On bigger tables, some missions need <strong>2 sabotages</strong> to fail — the chip is marked "2 sabotages".</div>
                </div>`,
            DELEGADO: `
                <div class="card">
                    <h2>Marshal and Boss</h2>
                    <p>Two special characters join the deck — one for each team.</p>
                    <div class="teams"><div class="mini-card" data-papel="DELEGADO"><span class="nome">Marshal</span><span class="meta">On the Law's side. Starts out knowing the name of one Outlaw.</span></div><div class="mini-card" data-papel="BOSS"><span class="nome">Gang Boss</span><span class="meta">Outlaw. The Marshal isn't given this name.</span></div></div>
                    <p>The Marshal must use that knowledge with <strong>care</strong>: act too openly and they become a target.</p>
                    <div class="alerta"><span class="bang">!</span><span>If the Law wins 3 missions, the Boss gets <strong>one last bullet</strong>: guess who the Marshal is. A hit means the Outlaws <strong>steal the victory</strong>.</span></div>
                </div>`,
            REVOLVER: `
                <div class="card">
                    <h2><img class="tut-h2-img" src="images/extras/duelo.svg" alt=""> Revolver and duel</h2>
                    <p>One player starts with the <strong>revolver</strong>. After missions 2 and 3, they may challenge someone to a <strong>staredown duel</strong> (or skip).</p>
                    <p>In the duel, each one decides in secret: <strong>lower the gun</strong> or <strong>shoot</strong>. The deal is that <strong>both lower</strong> their guns.</p>
                    <div class="nota">If both do the <strong>same</strong>, the revolver's owner secretly learns the opponent's <strong>team</strong>. If they differ, nobody learns a thing.</div>
                    <div class="alerta"><span class="bang">!</span><span>Whoever breaks the deal and shoots is a <strong>traitor</strong>. But if you think the other one will shoot, <strong>shoot too</strong>: same choice, and the team is revealed.</span></div>
                    <p style="margin-top:10px">After the duel, the revolver passes to the challenged player, who can't challenge you right back.</p>
                </div>`
        }
    },

    es: {
        tap_start: 'Toca para jugar',
        subtitle_tagline: '¿Quién es el forajido?',

        setup_title: 'Anota a los jugadores<br>en el orden en que están sentados:',
        name_ph: 'Nombre del jugador',
        next: 'Siguiente',
        how_to_play: 'Cómo jugar', how_to_play_ask: '¿Cómo se juega?',
        back: 'Volver',
        extra_roles: 'Placa',
        extra_roles_sub: 'Alguacil y Jefe de la Banda',
        extra_revolver: 'Duelo',
        extra_revolver_sub: 'Revólver cargado',
        extra_farsante: 'Farsante',
        extra_farsante_sub: 'Escribano y Falsificador',
        farsante_req: 'Requiere Placa',
        confirm: '¡Abrir la mesa!',
        min_players: 'Se necesitan al menos 5 jugadores para empezar.',
        max_players: 'Máximo de 10 jugadores alcanzado.',
        name_exists: 'Ese nombre ya existe.',
        close: 'Cerrar',
        leave_game_title: '¿Salir de la partida?',
        leave_game_text: 'La partida en curso se perderá.',
        leave_game_yes: 'Salir',
        leave_game_no: 'Seguir jugando',
        remove_player: 'Quitar jugador',
        scroll_more: 'Desliza para ver más',

        pass_to: 'Pásale el móvil a',
        confidential_to: 'Revelación confidencial para',
        no_peeking: 'Asegúrate de que nadie más esté mirando.',
        im_name: 'Soy {name}',

        your_identity: 'Tu identidad',
        reveal_card: 'Revelar carta',
        flip_card: 'Voltear la carta',
        hide_card: 'Ocultar y pasar',
        others_outlaws: 'Otros Forajidos',
        has_revolver: 'TIENES EL REVÓLVER',
        boss_tagged: '(Jefe)',
        delegate_notice: '<span class="delegate-target">{name}</span> es un forajido,<br>pero no dejes claro que lo sabes...',

        role_law: 'La Ley',
        role_delegado: 'Alguacil',
        role_outlaw: 'Forajido',
        role_boss: 'Jefe de la Banda',
        role_escrivao: 'Escribano',
        role_falsificador: 'Falsificador',
        escrivao_desc1: 'Uno de estos es el verdadero Alguacil. El otro es un impostor. Descubre en quién confiar.',
        escrivao_title: '¿Alguacil o Falsificador?',
        falsificador_desc2: 'Pero finge ser la autoridad.',
        falsificador_notice: 'Para el Escribano apareces como posible <b>Alguacil</b>. En el duelo, pareces de la <b>Ley</b>.',
        law_desc1: 'Ayuda al Sheriff en las misiones y descubre quiénes son los forajidos.',
        law_desc2: 'Debes cumplir todas las misiones en las que participes.',
        outlaw_desc1: 'Estás infiltrado en el pueblo.',
        outlaw_desc2: 'Sabotea (o no) las misiones sin que te descubran.',
        boss_desc2: 'Sabotea (o no) las misiones sin que te descubran y encuentra al alguacil.',

        rejected_teams: 'Equipos rechazados:',
        current_sheriff: 'Sheriff de la ronda:',
        sheriff_must: 'El sheriff debe formar un equipo de <strong id="mission-size-req" class="neon-text">X</strong> jugadores para la Misión <span id="current-mission-num">1</span>.',
        select_team: 'Elige el equipo:',
        propose_team: 'Proponer equipo',
        two_fails: '2 sabotajes',

        team_vote_title: 'Votación del equipo',
        proposed_by: 'Equipo propuesto por',
        voting_rules: '<p><strong>La mayoría tiene que aprobar.</strong></p><p>Para que la misión se realice, al menos <strong id="majority-number" class="destaque">X</strong> personas tienen que aprobar el equipo.</p>',
        vote_yes_group: 'La mayoría APROBÓ',
        vote_no_group: 'La mayoría RECHAZÓ',

        mission_exec: 'Ejecutar misión',
        chip_cumprir: 'Cumplir',
        chip_sabotar: 'Sabotear',
        law_only: 'Los de la Ley SOLO PUEDEN cumplir.',
        mission_result_title: 'Resultado de la misión',
        mission_chips_sub: 'Una ficha por miembro del equipo:',
        sabotages: 'Sabotajes:',
        next_phase: 'Siguiente fase',
        mission_success_t: '¡Misión cumplida!',
        mission_fail_t: '¡Misión saboteada!',
        mission_success_lore: 'La operación en Red Rock fue un éxito.',
        needed_two_fails: 'Hubo 1 sabotaje, pero esta misión solo fallaba con 2.',
        mission_fail_lore: '¡Había infiltrados en el equipo y la operación fracasó!',

        duel_time: 'Hora del duelo',
        duel_owner_has: '{name} tiene el revólver.',
        duel_choose: 'Elige a alguien para el duelo:',
        challenge: 'Desafiar',
        skip_duel: 'Saltar el duelo',
        duel_hold: 'Mantente firme. ¿Cómo reaccionas en este duelo?',
        shoot: 'DISPARAR',
        lower_gun: 'BAJAR EL ARMA',
        dust_settling: 'El polvo se está asentando...',
        duel_gaze: 'Duelo de miradas',
        duel_decided: 'Los dos jugadores ya tomaron su decisión en el duelo de miradas.',
        see_duel_result: 'Ver el resultado del duelo',
        mission_ready: 'El equipo ya decidió',
        mission_n: 'Misión {n}',
        mission_ready_note: 'Pon el móvil en el centro de la mesa, donde todos puedan verlo.',
        see_result: 'Ver resultado',
        duel_result_title: 'Resultado del duelo',
        continue_game: 'Continuar el juego',
        duel_both_shot: '¡Ambos dispararon!<br>Por suerte, los dos fallaron.',
        duel_both_down: 'Ambos bajaron las armas.<br>Hay paz, por ahora.',
        duel_mixed: 'Uno disparó y el otro bajó el arma.<br>Uno de los dos jugó sucio.',
        intimidation_title: 'Intimidación exitosa',
        belongs_team: 'El jugador <strong id="intimidated-name">NOMBRE</strong> pertenece al equipo:',
        understood_hide: 'Entendido, ocultar',
        duel_started_you: 'Iniciaste el duelo',
        duel_challenged: '¡Te desafiaron!',
        law_resistance: 'LA LEY',
        outlaw_team: 'FORAJIDOS',

        boss_last_chance: 'Última oportunidad del Jefe',
        boss_text: 'La Ley cumplió 3 misiones, pero al Jefe de la Banda le queda una última bala. Jefe, toma el móvil e intenta acertarle al Alguacil.',
        assassinate: 'Asesinar',

        game_over: 'Fin del juego',
        team_law: 'La Ley',
        team_outlaws: 'Forajidos',
        play_again: 'Jugar de nuevo',
        traitor: 'Traidor',
        tag_boss: ' (JEFE)',
        tag_delegado: ' (ALGUACIL)',
        tag_escrivao: ' (ESCRIBANO)',
        tag_falsificador: ' (FALSIFICADOR)',
        win_outlaw_rejects: '¡Ganan los Forajidos! El pueblo rechazó 5 equipos seguidos.',
        win_law_missions: '¡Gana la Ley! El pueblo de Red Rock está a salvo.',
        win_outlaw_missions: '¡Ganan los Forajidos! Red Rock ha caído.',
        win_boss_shot: '¡BANG! ¡El Jefe de la Banda mató al Alguacil antes de huir! ¡Ganan los Forajidos!',
        win_boss_missed: 'El Jefe le disparó a la persona equivocada. ¡El pueblo los ejecutó a todos! ¡Victoria indiscutible de la Ley!',

        secret_choice: 'Tu elección es SECRETA. Nadie verá tu decisión.',
        choice_registered_short: '¡Elección registrada!',
        pass_phone: 'Pasar el móvil',

        menu: 'Saloon',
        sound_on: 'Sonido activado',
        sound_off: 'Sonido desactivado',
        more_info: 'Más información',
        language: 'Idioma',
        home_screen: 'Pantalla de inicio',
        send_feedback: 'Enviar comentarios',
        feedback_text: 'Cuéntanos qué te pareció, comparte una idea o avisa de un problema. La app Mail se abre con el mensaje listo.',
        feedback_ph: 'Escribe tu mensaje...',
        feedback_send: 'Enviar',
        feedback_failed: 'No se pudo abrir Mail. Escribe a {email}.',
        feedback_subject: 'Comentarios sobre Saloon',
        stats_on: 'Estadísticas activadas',
        stats_off: 'Estadísticas desactivadas',
        stats_title: '¿Ayudar a mejorar Saloon?',
        stats_text: 'La app puede enviar datos anónimos de cada partida, como país, hora, número de jugadores, expansiones, duración y hasta qué misión llegó. Nunca nombres. Puedes cambiarlo en el menú.',
        stats_yes: 'Enviar',
        stats_no: 'No enviar',
        privacy_policy: 'Política de privacidad',
        rate_app: 'Valorar Saloon',
        rate_help: 'Ayúdanos valorando Saloon',

        // ---- Modo online (app e site) ----
        no_connection: 'No se pudo conectar con la sala. Revisa tu internet e inténtalo de nuevo.',
        type_code: '¡Escribe el código de la sala!',
        room_not_found: '¡Sala no encontrada!',
        name_taken: 'Ya hay alguien llamado {name} en esta sala. Elige otro nombre.',
        rejoin_other_title: '{name} ya está en esta partida',
        rejoin_other_text: 'Si eres tú, entra para seguir donde lo dejaste.',
        rejoin_other_yes: 'Soy yo',
        rejoin_no: 'Ahora no',
        match_started: '¡Esta partida ya empezó!',
        room_full: 'Esta sala ya tiene 10 jugadores.',
        room_closed: 'La sala se cerró.',
        removed_from_room: 'Ya no estás en esta sala.',
        replaced_device: 'Entraste en esta sala desde otro dispositivo.',
        rejoin_title: '¿Volver a la sala {code}?',
        rejoin_text: 'Estabas jugando como {name}.',
        rejoin_yes: 'Volver',
        ready_count: '{ready} de {total} listos',
        votes_count: '{count}/{total} votaron',
        waiting_for: 'Esperando a: {names}',
        waiting_players: 'Esperando jugadores ({count}/5)',
        start_match: '¡Empezar la partida!',
        waiting_host: 'Esperando a que {name} empiece la partida...',
        hide_card_only: 'Ocultar carta',
        sheriff_must_n: 'El sheriff debe formar un equipo de <strong class="neon-text">{size}</strong> jugadores para la Misión {num}.',
        building_team: '{name} está formando el equipo para la Misión {num}...',
        approved_team: '¡Equipo aprobado!',
        rejected_team: '¡Equipo rechazado!',
        waiting_name_continue: 'Esperando a que {name} continúe...',
        waiting_mission_result: 'Esperando el resultado de la misión...',
        choice_registered: '¡Elección registrada! Esperando a los demás...',
        duel_owner_has_online: '¡{name} tiene el revólver!',
        leave_room_title: '¿Salir de la sala?',
        leave_room_text: 'Sales de la sala y de la partida online.',
        leave_room_text_game: 'La partida te esperará. Para volver, entra de nuevo con el mismo nombre y el código de la sala.',
        fill_name: '¡Escribe tu nombre!',
        choose_mode: '¿Cómo van a jugar?',
        mode_offline: 'Un solo móvil',
        mode_offline_big: 'Un solo dispositivo',
        mode_online: 'Online',
        profile_title: '¿Quién eres?',
        nickname_ph: 'Tu apodo...',
        enter_room: 'Entrar en la sala',
        continue_btn: 'Continuar',
        rooms_title: 'Salas abiertas', rooms_search_ph: 'Nombre, país o código', rooms_clear: 'Borrar la búsqueda',
        rooms_loading: 'Buscando salas…',
        rooms_empty: 'No hay salas abiertas ahora', rooms_empty_sub: 'Crea la tuya y activa «Sala abierta» para que aparezca aquí.',
        rooms_none: 'No se encontró ninguna sala', rooms_none_sub: 'Una sala cerrada solo aparece con el código completo.',
        rooms_offline: 'Sin conexión', rooms_offline_sub: 'Revisa tu internet e inténtalo de nuevo.', try_again: 'Reintentar',
        room_people: '{count} de {max} jugadores', room_playing: 'Partida en curso',
        room_is_open: 'Sala abierta',
        open_room_title: '¿Abrir la sala?', open_room_yes: 'Abrir',
        open_room_text: 'Aparece en la lista con tu apodo y país, y cualquiera puede entrar.',
        room_is_closed: 'Sala cerrada',
        kick_title: '¿Quitar a {name} de la sala?', kick_text: 'No podrá volver a esta sala.',
        kick_yes: 'Quitar', kick_no: 'Cancelar', kicked_out: 'Te quitaron de esta sala.',
        room_code_ph: 'Código de la sala',
        or: 'o',
        create_room: 'Crear sala',
        room_label: 'Código de la sala',
        leave_room: 'Salir de la sala',
        ready_title: '¡Todo listo!',
        ready_note: 'Esperando a que los demás vean sus cartas.',
        review_card_short: 'Ver mi carta',
        proposed_team: 'Equipo propuesto:',
        approve: 'Aprobar',
        reject: 'Rechazar',
        vote_registered: '¡Voto registrado!<br>Esperando a los demás...',
        approved_list: 'Aprobaron',
        rejected_list: 'Rechazaron',
        waiting_sheriff_continue: 'Esperando a que el sheriff continúe...',
        mission_wait_title: 'Misión en curso',
        next_round: 'Siguiente ronda',
        duel_choose_target: 'Elige a un jugador para el duelo:',
        owner_choosing: 'El dueño del revólver está eligiendo un objetivo...',
        waiting_duel_actions: 'Esperando las acciones del duelo...',
        belongs_team_online: 'El jugador <strong id="online-intimidated-name">NOMBRE</strong> pertenece al equipo:',
        only_you_see: 'Solo tú estás viendo esto.',
        boss_last_chance_online: '¡Última oportunidad del Jefe!',
        law_won_3: 'La Ley ganó 3 misiones... ¡pero el juego aún no termina!',
        you_are_boss: '¡Eres el JEFE DE LA BANDA!<br>Intenta adivinar quién es el Alguacil:',
        boss_aiming: 'El Jefe de la Banda está apuntando al Alguacil...',
        back_menu: 'Volver al menú',
        mode_online_sub: 'Cada uno en su móvil',
        party_unsupported: 'Esta sala está en Modo Party (pantalla grande), que solo funciona desde la web.',
        invite_btn: 'Invitar amigos', invite_short: 'Invitar',
        invite_text: '¡Ven a jugar Saloon conmigo! Sala {code}. Entra desde la app o directo en la web: {link}',
        invite_copied: '¡Invitación copiada! Pégala en el grupo de tus amigos.',
        reconnecting: 'Sin conexión. Reconectando...',
        look_shuffle: 'Personaje al azar',
        look_hat: 'Sombrero', look_hair: 'Pelo', look_face: 'Cara', look_outfit: 'Ropa', look_extra: 'Accesorios',
        expansions: 'Expansiones',
        settings: 'Ajustes de la partida',
        settings_side: 'Opciones',
        settings_none: 'Sin tiempo y sin expansiones',
        no_expansions: 'Sin expansiones',
        no_expansions_first: 'Sin expansiones: lo ideal la primera vez',
        first_game_tip: '¿Primera vez? Empieza sin expansiones.',
        settings_host_only: 'Solo quien creó la sala cambia los ajustes.',
        settings_no_time: 'Sin límite de tiempo',
        sheriff: 'Sheriff',
        voting: 'Votación',
        time_sheriff: 'Tiempo del Sheriff',
        time_sheriff_sub: 'Si se acaba, el turno pasa y cuenta como equipo rechazado.',
        time_vote: 'Tiempo de votación',
        time_vote_sub: 'Si se acaba, el equipo queda aprobado.',
        time_none: 'Sin límite',
        time_less: 'Menos tiempo',
        time_more: 'Más tiempo',
        timer_vote_over: '¡Se acabó el tiempo! El equipo quedó aprobado automáticamente.',
        timer_no_vote: 'No votaron: {names}',
        timer_pick_over: 'A {name} se le acabó el tiempo: el turno pasó y cuenta como equipo rechazado.',
        done: 'Listo',

        // O "Como jogar" em cenas: [título, frases...], na ordem de Aula.CENAS.
        aula_ler: 'Leer las reglas',
        aula_ver: 'Ver la animación',
        aula_fim: '¡Entendido!',
        aula: {
            nomes: ['Ana', 'Bruno', 'Carlos', 'Diana', 'Eva'],
            escolhe: ['¡Carlos ', 'y Diana!'], sabotada: '¡Saboteada!', cumprir: 'Cumplir', sabotar: 'Sabotear', dupla: 'Cómplice',
            expansoes: {
                desafio: '¡Duelo, Bruno!', traicao: '¡Traición!', acertou: '¡Acertó!', doisNomes: '¿Alguacil?',
                DELEGADO: [
                    ['El Alguacil', 'Alguien de la <b class="lei">Ley</b> es el <b>Alguacil</b>.', 'Empieza sabiendo el nombre de <b>un</b> <b class="fora">Forajido</b>.'],
                    ['El Jefe de la Banda', 'Uno de los <b class="fora">Forajidos</b> es el <b>Jefe de la Banda</b>.', 'Ese nombre el Alguacil <b>no</b> lo recibe.'],
                    ['La última bala', '¿La <b class="lei">Ley</b> completó <b>3 fichas</b>? Aún no ha terminado.', 'El Jefe tiene <b>una bala</b> para acertar quién es el Alguacil.', 'Si acierta, los <b class="fora">Forajidos</b> roban la victoria.', 'Por eso, Alguacil: ayuda a la Ley <b>sin delatarte</b>.']
                ],
                FARSANTE: [
                    ['Dos papeles más', 'Con la <b>Placa</b> activada, entran el <b>Escribano</b> y el <b>Falsificador</b>.'],
                    ['El Escribano', 'El <b>Escribano</b> es de la <b class="lei">Ley</b> y recibe <b>dos nombres</b>.', 'Uno es el <b>Alguacil</b>, el otro el <b>Falsificador</b>. ¿Cuál es cuál?'],
                    ['El Falsificador', 'El <b>Falsificador</b> es un <b class="fora">Forajido</b> que finge ser el Alguacil.', 'El Alguacil no sabe de él. Con 5 o 6 en la mesa, sabe del <b>Jefe</b>.', 'Y en el <b>duelo</b>, parece de la <b class="lei">Ley</b>.']
                ],
                REVOLVER: [
                    ['El revólver', 'Al empezar, el <b>revólver</b> le toca a un jugador al azar.', 'Tras las misiones <b>2</b> y <b>3</b>, quien lo tiene puede <b>desafiar</b> a alguien.'],
                    ['El trato', 'En <b>secreto</b>, cada uno decide: <b>bajar el arma</b> o <b>disparar</b>.', 'El trato es que <b>los dos bajen</b> el arma.', '¿Hicieron lo mismo? Quien desafió descubre el <b>equipo</b> del otro.'],
                    ['La traición', 'Quien dispara es un <b>traidor</b>, y nadie descubre nada.', '¿Crees que va a disparar? <b>Dispara también</b>, y se ve el equipo.'],
                    ['¿Y después?', 'El revólver pasa a quien fue <b>desafiado</b>.', 'Solo que no puede devolver el duelo enseguida.']
                ]
            },
            cenas: [
                ['Las cartas', 'Cada jugador recibe una carta <b>secreta</b>: 3&nbsp;de&nbsp;la&nbsp;<b class="lei">Ley</b> y 2&nbsp;<b class="fora">Forajidos</b>.', 'Los de la <b class="lei">Ley</b> no saben quién es quién.', 'Los <b class="fora">Forajidos</b> sí se conocen: la carta nombra al cómplice.'],
                ['El Sheriff', 'En cada ronda, un jugador es el <b>Sheriff</b>.', 'Él elige quién va a la misión. El número de la ficha dice <b>cuántos</b>.', 'La <b>mayoría</b> tiene que aprobar para que haya misión.'],
                ['La misión', 'En <b>secreto</b>, cada elegido decide qué hacer.', 'Los de la <b class="lei">Ley</b> solo pueden cumplir.', 'El <b class="fora">Forajido</b> puede sabotear, o cumplir para disimular.'],
                ['El resultado', 'Las elecciones se barajan y se revelan.', '<b>Un solo sabotaje</b> tumba la misión, y la ficha queda <b class="fora">roja</b>.', '¿Quién fue? A hablar, desconfiar y descubrirlo.'],
                ['Siguiente ronda', 'El siguiente jugador será el <b>Sheriff</b> de la <b>segunda misión</b>.', 'Se sigue hasta que un equipo tenga <b>3 fichas</b>: <b class="lei">azules</b> o <b class="fora">rojas</b>.']
            ]
        },

        tutorials: {
            FARSANTE: `
                <p class="tut-sub">¿Quién es el verdadero informante de la Ley? Entran dos personajes nuevos, y uno de ellos es pura fachada.</p>
                <div class="card">
                    <h2>Los dos nuevos papeles</h2>
                    <div class="teams"><div class="mini-card" data-papel="ESCRIVAO"><span class="nome">Escribano</span><span class="meta">De la Ley. Ve dos nombres, pero no sabe cuál es el Alguacil.</span></div><div class="mini-card" data-papel="FALSIFICADOR"><span class="nome">Falsificador</span><span class="meta">Forajido. Finge ser la autoridad.</span></div></div>
                    <p>Esta expansión <strong>requiere el Alguacil y el Jefe</strong> (Placa).</p>
                </div>
                <div class="card">
                    <h2>El dilema del Escribano</h2>
                    <p>El Escribano ve <strong>dos nombres</strong>: uno es el <strong>Alguacil</strong> verdadero y el otro es el <strong>Falsificador</strong> disfrazado. Pero <strong>no sabe cuál es cuál</strong> y tiene que deducir en quién confiar.</p>
                </div>
                <div class="card">
                    <h2>El disfraz del Falsificador</h2>
                    <p>Es un <strong>forajido común</strong>: conoce a los otros bandidos y <strong>puede sabotear</strong>. El <strong>Alguacil no lo ve</strong>, así que puede farolear libremente. En el <strong>duelo</strong>, aparece como del equipo de la <strong>Ley</strong>.</p>
                    <div class="alerta"><span class="bang">!</span><span>Con el Farsante activo, el Alguacil <strong>nunca ve al Falsificador</strong>. Si no queda otro bandido común para que vea (mesas de 5 o 6), ve al <strong>Jefe</strong>. El Falsificador y el Jefe siempre son personas distintas.</span></div>
                </div>`,
            GENERAL: `
                <p class="tut-sub"><strong>Saloon</strong> es un juego de deducción social para 5 a 10 jugadores. Confía en quien lo merezca.</p>
                <div class="card">
                    <h2>Dos equipos, un pueblo</h2>
                    <p>Al principio, cada jugador recibe una carta <strong>secreta</strong> que define su equipo. Nadie más puede verla.</p>
                    <div class="teams"><div class="mini-card" data-papel="LAW"><span class="nome">La Ley</span><span class="meta">La mayoría. No saben quién es quién.</span></div><div class="mini-card" data-papel="OUTLAW"><span class="nome">Forajidos</span><span class="meta">La minoría infiltrada. Se conocen entre ellos.</span></div></div>
                    <p>La Ley gana cumpliendo misiones. Los Forajidos ganan saboteando sin ser descubiertos.</p>
                </div>
                <div class="card">
                    <h2>Objetivo: 3 fichas</h2>
                    <p>La partida tiene hasta <strong>5 misiones</strong>. Quien consiga <strong>3 fichas</strong> primero, gana.</p>
                    <div class="chips-row" data-fichas="lei:2 lei:3 fora:2 3! 3"></div>
                    <div class="chip-legenda">
                        <i><span class="dot" style="background:var(--lei)"></span>misión cumplida</i>
                        <i><span class="dot" style="background:var(--fora)"></span>misión saboteada</i>
                    </div>
                    <p style="margin-top:10px">El número de la ficha indica cuántos jugadores van a esa misión.</p>
                </div>
                <div class="card">
                    <h2>La ronda, paso a paso</h2>
                    <div class="trilha"><div class="passo"><div class="num"><span>1</span></div><h3>El Sheriff forma el equipo</h3><p>Un jugador es el <strong>Sheriff</strong> de la ronda. Elige quién va a la misión (el número de la ficha). El cargo rota cada ronda.</p></div><div class="passo"><div class="num"><span>2</span></div><h3>Todos votan el equipo</h3><p><strong>Todo el mundo</strong> vota sí o no, incluso quien quedó fuera. La mayoría simple aprueba y la misión empieza.</p><p>¿Rechazado? El cargo pasa al siguiente jugador, que propone otro equipo.</p></div><div class="passo"><div class="num"><span>3</span></div><h3>La misión es secreta</h3><p>Cada elegido decide en el móvil, a escondidas: <strong>cumplir</strong> o <strong>sabotear</strong>.</p><p>Los de la Ley <strong>solo pueden cumplir</strong>. El Forajido elige: sabotear ayuda a su equipo, pero levanta sospechas.</p></div><div class="passo"><div class="num"><span>4</span></div><h3>El resultado se vuelve ficha</h3><p>Los votos de la misión se revelan juntos, sin decir de quién son. <strong>Un solo sabotaje</strong> ya tumba la misión, y la ficha se pone roja.</p></div></div>
                    <div class="alerta"><span class="bang">!</span><span><strong>5 equipos rechazados seguidos</strong> = el pueblo se derrumba. Victoria inmediata de los Forajidos. ¡Que la votación no se atasque!</span></div>
                    <div class="nota">En mesas grandes, algunas misiones necesitan <strong>2 sabotajes</strong> para fallar; la ficha lo indica con "2 sabotajes".</div>
                </div>`,
            DELEGADO: `
                <div class="card">
                    <h2>Alguacil y Jefe</h2>
                    <p>Entran en la baraja dos personajes especiales, uno para cada equipo.</p>
                    <div class="teams"><div class="mini-card" data-papel="DELEGADO"><span class="nome">Alguacil</span><span class="meta">De la Ley. Empieza sabiendo el nombre de un Forajido.</span></div><div class="mini-card" data-papel="BOSS"><span class="nome">Jefe de la Banda</span><span class="meta">Forajido. El Alguacil no recibe su nombre.</span></div></div>
                    <p>El Alguacil tiene que usar lo que sabe con <strong>cautela</strong>: si se delata, se vuelve un blanco.</p>
                    <div class="alerta"><span class="bang">!</span><span>Si la Ley gana las 3 misiones, el Jefe tiene <strong>una última bala</strong>: adivinar quién es el Alguacil. Si acierta, los Forajidos <strong>roban la victoria</strong>.</span></div>
                </div>`,
            REVOLVER: `
                <div class="card">
                    <h2><img class="tut-h2-img" src="images/extras/duelo.svg" alt=""> Revólver y duelo</h2>
                    <p>Un jugador empieza con el <strong>revólver</strong>. Después de las misiones 2 y 3, puede desafiar a alguien a un <strong>duelo de miradas</strong> (o saltarlo).</p>
                    <p>En el duelo, cada uno decide en secreto: <strong>bajar el arma</strong> o <strong>disparar</strong>. El trato es que <strong>los dos la bajen</strong>.</p>
                    <div class="nota">Si los dos hacen <strong>lo mismo</strong>, el dueño del revólver descubre, en secreto, el <strong>equipo</strong> del rival. Si no, nadie descubre nada.</div>
                    <div class="alerta"><span class="bang">!</span><span>Quien rompe el trato y dispara es un <strong>traidor</strong>. Pero si crees que el otro va a disparar, <strong>dispara también</strong>: queda igual, y se ve el equipo.</span></div>
                    <p style="margin-top:10px">Después del duelo, el revólver pasa al desafiado (sin devolución inmediata).</p>
                </div>`
        }
    },

    // Francês: espaço inseparável (  / &nbsp;) antes de : ! ? como manda a tipografia.
    fr: {
        tap_start: 'Touchez pour jouer',
        subtitle_tagline: 'Qui est le hors-la-loi ?',

        setup_title: 'Notez les joueurs<br>dans l\'ordre où ils sont assis :',
        name_ph: 'Nom du joueur',
        next: 'Suivant',
        how_to_play: 'Les règles', how_to_play_ask: 'Les règles',
        back: 'Retour',
        extra_roles: 'Insigne',
        extra_roles_sub: 'Marshal et Chef de gang',
        extra_revolver: 'Duel',
        extra_revolver_sub: 'Revolver chargé',
        extra_farsante: 'Imposture',
        extra_farsante_sub: 'Greffier et Faussaire',
        farsante_req: 'Nécessite Insigne',
        confirm: 'Ouvrir la table !',
        min_players: 'Il faut au moins 5 joueurs pour commencer.',
        max_players: 'Maximum de 10 joueurs atteint.',
        name_exists: 'Ce nom existe déjà.',
        close: 'Fermer',
        leave_game_title: 'Quitter la partie ?',
        leave_game_text: 'La partie en cours sera perdue.',
        leave_game_yes: 'Quitter',
        leave_game_no: 'Continuer',
        remove_player: 'Retirer le joueur',
        scroll_more: 'Faites défiler pour voir plus',

        pass_to: 'Passez le téléphone à',
        confidential_to: 'Révélation confidentielle pour',
        no_peeking: 'Assurez-vous que personne d\'autre ne regarde.',
        im_name: 'Je suis {name}',

        your_identity: 'Votre identité',
        reveal_card: 'Révéler la carte',
        flip_card: 'Retourner la carte',
        hide_card: 'Cacher et passer',
        others_outlaws: 'Autres hors-la-loi',
        has_revolver: 'VOUS AVEZ LE REVOLVER',
        boss_tagged: '(Chef)',
        delegate_notice: '<span class="delegate-target">{name}</span> est un hors-la-loi,<br>mais ne montrez pas que vous le savez...',

        role_law: 'La Loi',
        role_delegado: 'Marshal',
        role_outlaw: 'Hors-la-loi',
        role_boss: 'Chef de gang',
        role_escrivao: 'Greffier',
        role_falsificador: 'Faussaire',
        escrivao_desc1: 'L\'un d\'eux est le vrai Marshal. L\'autre est un imposteur. À vous de savoir à qui faire confiance.',
        escrivao_title: 'Marshal ou Faussaire ?',
        falsificador_desc2: 'Mais se fait passer pour l\'autorité.',
        falsificador_notice: 'Pour le Greffier, vous apparaissez comme un <b>Marshal</b> possible. En duel, vous semblez être de la <b>Loi</b>.',
        law_desc1: 'Aidez le Shérif pendant les missions et démasquez les hors-la-loi.',
        law_desc2: 'Vous devez accomplir toutes les missions auxquelles vous participez.',
        outlaw_desc1: 'Vous êtes infiltré en ville.',
        outlaw_desc2: 'Sabotez (ou non) les missions sans vous faire remarquer.',
        boss_desc2: 'Sabotez (ou non) les missions sans vous faire remarquer, et trouvez le marshal.',

        rejected_teams: 'Équipes rejetées :',
        current_sheriff: 'Shérif de la manche :',
        sheriff_must: 'Le shérif doit former une équipe de <strong id="mission-size-req" class="neon-text">X</strong> joueurs pour la Mission <span id="current-mission-num">1</span>.',
        select_team: 'Choisissez l\'équipe :',
        propose_team: 'Proposer l\'équipe',
        two_fails: '2 sabotages',

        team_vote_title: 'Vote de l\'équipe',
        proposed_by: 'Équipe proposée par',
        voting_rules: '<p><strong>La majorité doit approuver.</strong></p><p>Pour que la mission ait lieu, au moins <strong id="majority-number" class="destaque">X</strong> personnes doivent approuver l’équipe.</p>',
        vote_yes_group: 'Majorité POUR',
        vote_no_group: 'Majorité CONTRE',

        mission_exec: 'Lancer la mission',
        chip_cumprir: 'Accomplir',
        chip_sabotar: 'Saboter',
        law_only: 'Les membres de la Loi peuvent SEULEMENT accomplir.',
        mission_result_title: 'Résultat de la mission',
        mission_chips_sub: 'Un jeton par membre de l\'équipe :',
        sabotages: 'Sabotages :',
        next_phase: 'Phase suivante',
        mission_success_t: 'Mission accomplie !',
        mission_fail_t: 'Mission sabotée !',
        mission_success_lore: 'L\'opération à Red Rock a réussi.',
        needed_two_fails: 'Il y a eu 1 sabotage, mais cette mission n\'échouait qu\'avec 2.',
        mission_fail_lore: 'Il y avait des infiltrés dans l\'équipe et l\'opération a échoué !',

        duel_time: 'L\'heure du duel',
        duel_owner_has: '{name} a le revolver.',
        duel_choose: 'Choisissez quelqu\'un à défier :',
        challenge: 'Défier',
        skip_duel: 'Passer le duel',
        duel_hold: 'Restez de marbre. Comment réagissez-vous dans ce duel ?',
        shoot: 'TIRER',
        lower_gun: 'BAISSER L\'ARME',
        dust_settling: 'La poussière retombe...',
        duel_gaze: 'Duel de regards',
        duel_decided: 'Les deux joueurs ont fait leur choix dans le duel de regards.',
        see_duel_result: 'Voir le résultat du duel',
        mission_ready: 'L\'équipe a décidé',
        mission_n: 'Mission {n}',
        mission_ready_note: 'Posez le téléphone au milieu de la table, là où tout le monde peut le voir.',
        see_result: 'Voir le résultat',
        duel_result_title: 'Résultat du duel',
        continue_game: 'Continuer la partie',
        duel_both_shot: 'Les deux ont tiré !<br>Heureusement, ils ont raté.',
        duel_both_down: 'Les deux ont baissé leur arme.<br>La paix, pour l\'instant.',
        duel_mixed: 'L\'un a tiré et l\'autre a baissé son arme.<br>L\'un des deux a joué un sale tour.',
        intimidation_title: 'Intimidation réussie',
        belongs_team: 'Le joueur <strong id="intimidated-name">NOM</strong> appartient à l\'équipe :',
        understood_hide: 'Compris, cacher',
        duel_started_you: 'Vous avez lancé le duel',
        duel_challenged: 'Vous avez été défié !',
        law_resistance: 'LA LOI',
        outlaw_team: 'HORS-LA-LOI',

        boss_last_chance: 'La dernière chance du Chef',
        boss_text: 'La Loi a accompli 3 missions, mais le Chef de gang a encore une dernière balle. Chef, prenez le téléphone et essayez de toucher le Marshal.',
        assassinate: 'Abattre',

        game_over: 'Fin de la partie',
        team_law: 'La Loi',
        team_outlaws: 'Hors-la-loi',
        play_again: 'Rejouer',
        traitor: 'Traître',
        tag_boss: ' (CHEF)',
        tag_delegado: ' (MARSHAL)',
        tag_escrivao: ' (GREFFIER)',
        tag_falsificador: ' (FAUSSAIRE)',
        win_outlaw_rejects: 'Victoire des hors-la-loi ! La ville a rejeté 5 équipes d\'affilée.',
        win_law_missions: 'Victoire de la Loi ! La ville de Red Rock est sauvée.',
        win_outlaw_missions: 'Victoire des hors-la-loi ! Red Rock est tombée.',
        win_boss_shot: 'BANG ! Le Chef de gang a abattu le Marshal avant de s\'enfuir ! Victoire des hors-la-loi !',
        win_boss_missed: 'Le Chef a tiré sur la mauvaise personne. La ville les a tous exécutés ! Victoire incontestable de la Loi !',

        secret_choice: 'Votre choix est SECRET. Personne ne verra votre décision.',
        choice_registered_short: 'Choix enregistré !',
        pass_phone: 'Passer le téléphone',

        menu: 'Saloon',
        sound_on: 'Son activé',
        sound_off: 'Son désactivé',
        more_info: 'En savoir plus',
        language: 'Langue',
        home_screen: 'Écran d\'accueil',
        send_feedback: 'Envoyer un avis',
        feedback_text: 'Dites-nous ce que vous en pensez, proposez une idée ou signalez un problème. L\'app Mail s\'ouvre avec le message prêt.',
        feedback_ph: 'Écrivez votre message...',
        feedback_send: 'Envoyer',
        feedback_failed: 'Impossible d\'ouvrir Mail. Écrivez à {email}.',
        feedback_subject: 'Avis sur Saloon',
        stats_on: 'Statistiques activées',
        stats_off: 'Statistiques désactivées',
        stats_title: 'Aider à améliorer Saloon ?',
        stats_text: 'L\'app peut envoyer des données anonymes sur chaque partie, comme le pays, l\'heure, le nombre de joueurs, les extensions, la durée et la mission atteinte. Jamais de noms. Vous pouvez changer d\'avis dans le menu.',
        stats_yes: 'Envoyer',
        stats_no: 'Ne pas envoyer',
        privacy_policy: 'Politique de confidentialité',
        rate_app: 'Noter Saloon',
        rate_help: 'Aidez-nous en notant Saloon',

        // ---- Modo online (app e site) ----
        no_connection: 'Impossible de joindre le salon. Vérifiez votre connexion et réessayez.',
        type_code: 'Saisissez le code du salon\u00a0!',
        room_not_found: 'Salon introuvable\u00a0!',
        name_taken: 'Quelqu\'un s\'appelle déjà {name} dans ce salon. Choisissez un autre nom.',
        rejoin_other_title: '{name} est déjà dans cette partie',
        rejoin_other_text: 'Si c\'est vous, rejoignez la partie pour reprendre là où vous en étiez.',
        rejoin_other_yes: 'C\'est moi',
        rejoin_no: 'Pas maintenant',
        match_started: 'Cette partie a déjà commencé\u00a0!',
        room_full: 'Ce salon compte déjà 10 joueurs.',
        room_closed: 'Le salon a été fermé.',
        removed_from_room: 'Vous n\'êtes plus dans ce salon.',
        replaced_device: 'Vous avez rejoint ce salon depuis un autre appareil.',
        rejoin_title: 'Revenir au salon {code}\u00a0?',
        rejoin_text: 'Vous jouiez en tant que {name}.',
        rejoin_yes: 'Revenir',
        ready_count: '{ready} sur {total} prêts',
        votes_count: '{count}/{total} ont voté',
        waiting_for: 'En attente de\u00a0: {names}',
        waiting_players: 'En attente de joueurs ({count}/5)',
        start_match: 'Lancer la partie\u00a0!',
        waiting_host: 'En attente que {name} lance la partie...',
        hide_card_only: 'Cacher la carte',
        sheriff_must_n: 'Le shérif doit former une équipe de <strong class="neon-text">{size}</strong> joueurs pour la Mission {num}.',
        building_team: '{name} forme l\'équipe pour la Mission {num}...',
        approved_team: 'Équipe approuvée\u00a0!',
        rejected_team: 'Équipe rejetée\u00a0!',
        waiting_name_continue: 'En attente que {name} continue...',
        waiting_mission_result: 'En attente du résultat de la mission...',
        choice_registered: 'Choix enregistré\u00a0! En attente des autres...',
        duel_owner_has_online: '{name} a le revolver\u00a0!',
        leave_room_title: 'Quitter le salon\u00a0?',
        leave_room_text: 'Vous quittez le salon et la partie en ligne.',
        leave_room_text_game: 'La partie vous attendra. Pour revenir, rejoignez-la avec le même nom et le code du salon.',
        fill_name: 'Indiquez votre nom\u00a0!',
        choose_mode: 'Comment allez-vous jouer\u00a0?',
        mode_offline: 'Un seul téléphone',
        mode_offline_big: 'Un seul appareil',
        mode_online: 'Online',
        profile_title: 'Qui êtes-vous\u00a0?',
        nickname_ph: 'Votre pseudo...',
        enter_room: 'Rejoindre la salle',
        continue_btn: 'Continuer',
        rooms_title: 'Salons ouverts', rooms_search_ph: 'Nom, pays ou code', rooms_clear: 'Effacer la recherche',
        rooms_loading: 'Recherche de salons…',
        rooms_empty: 'Aucun salon ouvert pour l\'instant', rooms_empty_sub: 'Créez le vôtre et activez «\u00a0Salon ouvert\u00a0» pour le voir ici.',
        rooms_none: 'Aucun salon trouvé', rooms_none_sub: 'Un salon fermé n\'apparaît qu\'avec son code complet.',
        rooms_offline: 'Pas de connexion', rooms_offline_sub: 'Vérifiez votre connexion et réessayez.', try_again: 'Réessayer',
        room_people: '{count}/{max} joueurs', room_playing: 'Partie en cours',
        room_is_open: 'Salon ouvert',
        open_room_title: 'Ouvrir le salon\u00a0?', open_room_yes: 'Ouvrir',
        open_room_text: 'Il apparaît dans la liste avec votre pseudo et votre pays, et tout le monde peut entrer.',
        room_is_closed: 'Salon fermé',
        kick_title: 'Retirer {name} du salon\u00a0?', kick_text: 'Cette personne ne pourra pas revenir.',
        kick_yes: 'Retirer', kick_no: 'Annuler', kicked_out: 'Vous avez été retiré de ce salon.',
        room_code_ph: 'Code du salon',
        or: 'ou',
        create_room: 'Créer un salon',
        room_label: 'Code du salon',
        leave_room: 'Quitter le salon',
        ready_title: 'C\'est prêt\u00a0!',
        ready_note: 'En attente que les autres voient leur carte.',
        review_card_short: 'Voir ma carte',
        proposed_team: 'Équipe proposée\u00a0:',
        approve: 'Approuver',
        reject: 'Rejeter',
        vote_registered: 'Vote enregistré\u00a0!<br>En attente des autres...',
        approved_list: 'Pour',
        rejected_list: 'Contre',
        waiting_sheriff_continue: 'En attente que le shérif continue...',
        mission_wait_title: 'Mission en cours',
        next_round: 'Manche suivante',
        duel_choose_target: 'Choisissez un joueur à défier\u00a0:',
        owner_choosing: 'Le propriétaire du revolver choisit une cible...',
        waiting_duel_actions: 'En attente des actions du duel...',
        belongs_team_online: 'Le joueur <strong id="online-intimidated-name">NOM</strong> appartient à l\'équipe\u00a0:',
        only_you_see: 'Vous seul voyez ceci.',
        boss_last_chance_online: 'La dernière chance du Chef\u00a0!',
        law_won_3: 'La Loi a remporté 3 missions... mais ce n\'est pas encore fini\u00a0!',
        you_are_boss: 'Vous êtes le CHEF DE GANG\u00a0!<br>Essayez de deviner qui est le Marshal\u00a0:',
        boss_aiming: 'Le Chef de gang vise le Marshal...',
        back_menu: 'Retour au menu',
        mode_online_sub: 'Chacun sur son téléphone',
        party_unsupported: 'Ce salon est en Mode Party (grand écran), qui ne fonctionne que sur le site.',
        invite_btn: 'Inviter des amis', invite_short: 'Inviter',
        invite_text: 'Viens jouer à Saloon avec moi\u00a0! Salon {code}. Rejoins la partie dans l\'app ou directement sur le site\u00a0: {link}',
        invite_copied: 'Invitation copiée\u00a0! Collez-la dans le groupe de vos amis.',
        reconnecting: 'Pas de connexion. Reconnexion...',
        look_shuffle: 'Personnage au hasard',
        look_hat: 'Chapeau', look_hair: 'Cheveux', look_face: 'Visage', look_outfit: 'Tenue', look_extra: 'Accessoires',
        expansions: 'Extensions',
        settings: 'Réglages de la partie',
        settings_side: 'Options',
        settings_none: 'Sans chrono ni extension',
        no_expansions: 'Sans extension',
        no_expansions_first: 'Sans extension : idéal pour débuter',
        first_game_tip: 'Première fois ? Commencez sans extension.',
        settings_host_only: 'Seul l\'hôte du salon change les réglages.',
        settings_no_time: 'Sans limite de temps',
        sheriff: 'Shérif',
        voting: 'Vote',
        time_sheriff: 'Temps du Shérif',
        time_sheriff_sub: 'Une fois écoulé, le tour passe et compte comme une équipe rejetée.',
        time_vote: 'Temps de vote',
        time_vote_sub: 'Une fois écoulé, l\'équipe est approuvée.',
        time_none: 'Sans limite',
        time_less: 'Moins de temps',
        time_more: 'Plus de temps',
        timer_vote_over: 'Temps écoulé\u00a0! L\'équipe a été approuvée automatiquement.',
        timer_no_vote: 'N\'ont pas voté\u00a0: {names}',
        timer_pick_over: 'Le temps de {name} est écoulé\u00a0: le tour passe et compte comme une équipe rejetée.',
        done: 'Terminé',

        // O "Como jogar" em cenas: [título, frases...], na ordem de Aula.CENAS.
        aula_ler: 'Lire les règles',
        aula_ver: "Voir l'animation",
        aula_fim: 'Compris !',
        aula: {
            nomes: ['Anne', 'Bruno', 'Cyril', 'Diane', 'Eva'],
            escolhe: ['Cyril ', 'et Diane !'], sabotada: 'Sabotée !', cumprir: 'Accomplir', sabotar: 'Saboter', dupla: 'Complice',
            expansoes: {
                desafio: 'En duel, Bruno !', traicao: 'Trahison !', acertou: 'Touché !', doisNomes: 'Marshal ?',
                DELEGADO: [
                    ['Le Marshal', 'Quelqu\'un de la <b class="lei">Loi</b> est le <b>Marshal</b>.', 'Dès le départ, il connaît le nom d\'<b>un</b> <b class="fora">hors-la-loi</b>.'],
                    ['Le Chef de gang', 'L\'un des <b class="fora">hors-la-loi</b> est le <b>Chef de gang</b>.', 'Ce nom-là, le Marshal <b>ne le reçoit pas</b>.'],
                    ['La dernière balle', 'La <b class="lei">Loi</b> a <b>3 jetons</b>&nbsp;? Ce n\'est pas fini.', 'Le Chef a <b>une balle</b> pour deviner qui est le Marshal.', 'S\'il vise juste, les <b class="fora">hors-la-loi</b> volent la victoire.', 'Alors, Marshal, aidez la Loi <b>sans vous trahir</b>.']
                ],
                FARSANTE: [
                    ['Deux rôles de plus', 'Avec l\'<b>Insigne</b>, le <b>Greffier</b> et le <b>Faussaire</b> entrent en jeu.'],
                    ['Le Greffier', 'Le <b>Greffier</b> est de la <b class="lei">Loi</b> et reçoit <b>deux noms</b>.', 'L\'un est le <b>Marshal</b>, l\'autre le <b>Faussaire</b>. Qui est qui&nbsp;?'],
                    ['Le Faussaire', 'Le <b>Faussaire</b> est un <b class="fora">hors-la-loi</b> qui joue les Marshals.', 'Le Marshal l\'ignore. À 5 ou 6 joueurs, il connaît le <b>Chef</b>.', 'Et en <b>duel</b>, il semble être de la <b class="lei">Loi</b>.']
                ],
                REVOLVER: [
                    ['Le revolver', 'Au début, le <b>revolver</b> est confié à un joueur au hasard.', 'Après les missions <b>2</b> et <b>3</b>, son porteur peut <b>défier</b> quelqu\'un.'],
                    ['Le pacte', 'En <b>secret</b>, chacun décide&nbsp;: <b>baisser son arme</b> ou <b>tirer</b>.', 'Le pacte&nbsp;: <b>les deux baissent</b> leur arme.', 'Même choix&nbsp;? Celui qui a défié découvre l\'<b>équipe</b> de l\'autre.'],
                    ['La trahison', 'Qui tire est un <b>traître</b>, et personne n\'apprend rien.', 'Il va tirer, selon vous&nbsp;? <b>Tirez aussi</b>, et l\'équipe apparaît.'],
                    ['Et après ?', 'Le revolver passe au joueur <b>défié</b>.', 'Mais il ne peut pas rendre le duel tout de suite.']
                ]
            },
            cenas: [
                ['Les cartes', 'Chacun reçoit une carte <b>secrète</b>&nbsp;: 3&nbsp;de&nbsp;la&nbsp;<b class="lei">Loi</b> et 2&nbsp;<b class="fora">hors-la-loi</b>.', 'Ceux de la <b class="lei">Loi</b> ne savent pas qui est qui.', 'Les <b class="fora">hors-la-loi</b> se connaissent&nbsp;: la carte nomme le complice.'],
                ['Le Shérif', 'À chaque manche, un joueur est le <b>Shérif</b>.', 'Il choisit qui part en mission. Le nombre sur le jeton dit <b>combien</b>.', 'La <b>majorité</b> doit approuver pour que la mission ait lieu.'],
                ['La mission', 'En <b>secret</b>, chaque joueur choisi décide quoi faire.', 'Ceux de la <b class="lei">Loi</b> peuvent seulement accomplir.', 'Un <b class="fora">hors-la-loi</b> peut saboter, ou accomplir pour se cacher.'],
                ['Le résultat', 'Les choix sont mélangés, puis révélés.', '<b>Un seul sabotage</b> fait échouer la mission, et le jeton devient <b class="fora">rouge</b>.', 'Qui a fait ça&nbsp;? Discutez, doutez, démasquez.'],
                ['Manche suivante', 'Le joueur suivant sera le <b>Shérif</b> de la <b>deuxième mission</b>.', 'La partie continue jusqu\'à <b>3 jetons</b> pour un camp&nbsp;: <b class="lei">bleus</b> ou <b class="fora">rouges</b>.']
            ]
        },

        tutorials: {
            FARSANTE: `
                <p class="tut-sub">Qui est le vrai informateur de la Loi&nbsp;? Deux nouveaux personnages arrivent, et l'un d'eux n'est qu'une façade.</p>
                <div class="card">
                    <h2>Les deux nouveaux rôles</h2>
                    <div class="teams"><div class="mini-card" data-papel="ESCRIVAO"><span class="nome">Greffier</span><span class="meta">Côté Loi. Voit deux noms, sans savoir lequel est le Marshal.</span></div><div class="mini-card" data-papel="FALSIFICADOR"><span class="nome">Faussaire</span><span class="meta">Hors-la-loi. Se fait passer pour l'autorité.</span></div></div>
                    <p>Cette extension <strong>nécessite le Marshal et le Chef</strong> (Insigne).</p>
                </div>
                <div class="card">
                    <h2>Le dilemme du Greffier</h2>
                    <p>Le Greffier voit <strong>deux noms</strong>&nbsp;: l'un est le vrai <strong>Marshal</strong>, l'autre est le <strong>Faussaire</strong> déguisé. Mais il <strong>ne sait pas qui est qui</strong> et doit deviner à qui faire confiance.</p>
                </div>
                <div class="card">
                    <h2>Le déguisement du Faussaire</h2>
                    <p>C'est un <strong>hors-la-loi ordinaire</strong>&nbsp;: il connaît les autres bandits et <strong>peut saboter</strong>. Le <strong>Marshal ne le voit pas</strong>, il peut donc bluffer librement. En <strong>duel</strong>, il apparaît comme membre de la <strong>Loi</strong>.</p>
                    <div class="alerta"><span class="bang">!</span><span>Avec l'Imposture active, le Marshal <strong>ne voit jamais le Faussaire</strong>. S'il ne reste aucun autre bandit ordinaire à lui montrer (tables de 5 ou 6), il voit le <strong>Chef</strong>. Le Faussaire et le Chef sont toujours deux personnes différentes.</span></div>
                </div>`,
            GENERAL: `
                <p class="tut-sub"><strong>Saloon</strong> est un jeu de déduction sociale pour 5 à 10 joueurs. Faites confiance à qui le mérite.</p>
                <div class="card">
                    <h2>Deux équipes, une ville</h2>
                    <p>Au début, chaque joueur reçoit une carte <strong>secrète</strong> qui définit son équipe. Personne d'autre ne peut la voir.</p>
                    <div class="teams"><div class="mini-card" data-papel="LAW"><span class="nome">La Loi</span><span class="meta">La majorité. Ils ne savent pas qui est qui.</span></div><div class="mini-card" data-papel="OUTLAW"><span class="nome">Hors-la-loi</span><span class="meta">La minorité infiltrée. Ils se connaissent entre eux.</span></div></div>
                    <p>La Loi gagne en accomplissant des missions. Les hors-la-loi gagnent en sabotant sans se faire prendre.</p>
                </div>
                <div class="card">
                    <h2>Objectif&nbsp;: 3 jetons</h2>
                    <p>Une partie compte jusqu'à <strong>5 missions</strong>. Le premier camp à remporter <strong>3 jetons</strong> gagne.</p>
                    <div class="chips-row" data-fichas="lei:2 lei:3 fora:2 3! 3"></div>
                    <div class="chip-legenda">
                        <i><span class="dot" style="background:var(--lei)"></span>mission accomplie</i>
                        <i><span class="dot" style="background:var(--fora)"></span>mission sabotée</i>
                    </div>
                    <p style="margin-top:10px">Le nombre sur le jeton indique combien de joueurs partent pour cette mission.</p>
                </div>
                <div class="card">
                    <h2>La manche, étape par étape</h2>
                    <div class="trilha"><div class="passo"><div class="num"><span>1</span></div><h3>Le Shérif forme l'équipe</h3><p>Un joueur est le <strong>Shérif</strong> de la manche. Il choisit qui part en mission (le nombre sur le jeton). Le rôle tourne à chaque manche.</p></div><div class="passo"><div class="num"><span>2</span></div><h3>Tout le monde vote</h3><p><strong>Tout le monde</strong> vote oui ou non, même ceux qui restent dehors. La majorité simple approuve et la mission commence.</p><p>Rejetée&nbsp;? L'insigne passe au joueur suivant, qui propose une autre équipe.</p></div><div class="passo"><div class="num"><span>3</span></div><h3>La mission est secrète</h3><p>Chaque joueur choisi décide sur le téléphone, en cachette&nbsp;: <strong>accomplir</strong> ou <strong>saboter</strong>.</p><p>Les membres de la Loi <strong>peuvent seulement accomplir</strong>. Le hors-la-loi choisit&nbsp;: saboter fait avancer son camp, mais attire les soupçons.</p></div><div class="passo"><div class="num"><span>4</span></div><h3>Le résultat devient un jeton</h3><p>Les votes de la mission sont révélés ensemble, sans dire qui a voté quoi. <strong>Un seul sabotage</strong> suffit à faire échouer la mission, et le jeton devient rouge.</p></div></div>
                    <div class="alerta"><span class="bang">!</span><span><strong>5 équipes rejetées d'affilée</strong> = la ville s'effondre. Victoire immédiate des hors-la-loi. Ne laissez pas le vote s'enliser&nbsp;!</span></div>
                    <div class="nota">Aux grandes tables, certaines missions exigent <strong>2 sabotages</strong> pour échouer&nbsp;; le jeton l'indique avec «&nbsp;2 sabotages&nbsp;».</div>
                </div>`,
            DELEGADO: `
                <div class="card">
                    <h2>Marshal et Chef</h2>
                    <p>Deux personnages spéciaux entrent dans le paquet, un pour chaque équipe.</p>
                    <div class="teams"><div class="mini-card" data-papel="DELEGADO"><span class="nome">Marshal</span><span class="meta">Côté Loi. Connaît dès le départ le nom d'un <span style="white-space:nowrap">hors-la-loi</span>.</span></div><div class="mini-card" data-papel="BOSS"><span class="nome">Chef de gang</span><span class="meta">Hors-la-loi. Le Marshal ne reçoit pas son nom.</span></div></div>
                    <p>Le Marshal doit utiliser ce qu'il sait avec <strong>prudence</strong>&nbsp;: s'il se dévoile trop, il devient une cible.</p>
                    <div class="alerta"><span class="bang">!</span><span>Si la Loi remporte 3 missions, le Chef a <strong>une dernière balle</strong>&nbsp;: deviner qui est le Marshal. S'il vise juste, les hors-la-loi <strong>volent la victoire</strong>.</span></div>
                </div>`,
            REVOLVER: `
                <div class="card">
                    <h2><img class="tut-h2-img" src="images/extras/duelo.svg" alt=""> Revolver et duel</h2>
                    <p>Un joueur commence avec le <strong>revolver</strong>. Après les missions 2 et 3, il peut défier quelqu'un en <strong>duel de regards</strong> (ou passer).</p>
                    <p>Pendant le duel, chacun décide en secret&nbsp;: <strong>baisser son arme</strong> ou <strong>tirer</strong>. Le pacte&nbsp;: <strong>les deux baissent</strong> leur arme.</p>
                    <div class="nota">Si les deux font le <strong>même</strong> choix, le propriétaire du revolver découvre, en secret, l'<strong>équipe</strong> de l'adversaire. Sinon, personne n'apprend rien.</div>
                    <div class="alerta"><span class="bang">!</span><span>Qui rompt le pacte et tire est un <strong>traître</strong>. Mais si vous pensez que l'autre va tirer, <strong>tirez aussi</strong>&nbsp;: même choix, et l'équipe apparaît.</span></div>
                    <p style="margin-top:10px">Après le duel, le revolver passe au joueur défié (sans retour immédiat).</p>
                </div>`
        }
    },

    de: {
        tap_start: 'Tippen zum Spielen',
        subtitle_tagline: 'Wer ist der Gesetzlose?',

        setup_title: 'Tragt die Spieler<br>in Sitzreihenfolge ein:',
        name_ph: 'Spielername',
        next: 'Weiter',
        how_to_play: 'Anleitung', how_to_play_ask: 'Anleitung',
        back: 'Zurück',
        extra_roles: 'Abzeichen',
        extra_roles_sub: 'Marshal und Bandenboss',
        extra_revolver: 'Duell',
        extra_revolver_sub: 'Geladener Revolver',
        extra_farsante: 'Hochstapler',
        extra_farsante_sub: 'Schreiber und Fälscher',
        farsante_req: 'Erfordert Abzeichen',
        confirm: 'Tisch eröffnen!',
        min_players: 'Zum Starten braucht ihr mindestens 5 Spieler.',
        max_players: 'Maximal 10 Spieler erreicht.',
        name_exists: 'Diesen Namen gibt es schon.',
        close: 'Schließen',
        leave_game_title: 'Spiel verlassen?',
        leave_game_text: 'Das laufende Spiel geht verloren.',
        leave_game_yes: 'Verlassen',
        leave_game_no: 'Weiterspielen',
        remove_player: 'Spieler entfernen',
        scroll_more: 'Wischen für mehr',

        pass_to: 'Gib das Handy an',
        confidential_to: 'Vertrauliche Enthüllung für',
        no_peeking: 'Achte darauf, dass niemand sonst zuschaut.',
        im_name: 'Ich bin {name}',

        your_identity: 'Deine Identität',
        reveal_card: 'Karte aufdecken',
        flip_card: 'Karte umdrehen',
        hide_card: 'Verdecken und weitergeben',
        others_outlaws: 'Andere Gesetzlose',
        has_revolver: 'DU HAST DEN REVOLVER',
        boss_tagged: '(Boss)',
        delegate_notice: '<span class="delegate-target">{name}</span> ist ein Gesetzloser,<br>aber lass dir nicht anmerken, dass du es weißt...',

        role_law: 'Das Gesetz',
        role_delegado: 'Marshal',
        role_outlaw: 'Gesetzloser',
        role_boss: 'Bandenboss',
        role_escrivao: 'Schreiber',
        role_falsificador: 'Fälscher',
        escrivao_desc1: 'Einer von ihnen ist der echte Marshal. Der andere ist ein Betrüger. Finde heraus, wem du vertrauen kannst.',
        escrivao_title: 'Marshal oder Fälscher?',
        falsificador_desc2: 'Gibt sich aber als Obrigkeit aus.',
        falsificador_notice: 'Für den Schreiber erscheinst du als möglicher <b>Marshal</b>. Im Duell wirkst du wie das <b>Gesetz</b>.',
        law_desc1: 'Hilf dem Sheriff bei den Missionen und finde heraus, wer die Gesetzlosen sind.',
        law_desc2: 'Du musst jede Mission erfüllen, an der du teilnimmst.',
        outlaw_desc1: 'Du bist in die Stadt eingeschleust.',
        outlaw_desc2: 'Sabotiere die Missionen (oder nicht), ohne aufzufallen.',
        boss_desc2: 'Sabotiere die Missionen (oder nicht), ohne aufzufallen, und finde den Marshal.',

        rejected_teams: 'Abgelehnte Teams:',
        current_sheriff: 'Sheriff dieser Runde:',
        sheriff_must: 'Der Sheriff stellt ein Team aus <strong id="mission-size-req" class="neon-text">X</strong> Spielern für Mission <span id="current-mission-num">1</span> zusammen.',
        select_team: 'Wähle das Team:',
        propose_team: 'Team vorschlagen',
        two_fails: '2 Sabotagen',

        team_vote_title: 'Abstimmung über das Team',
        proposed_by: 'Team vorgeschlagen von',
        voting_rules: '<p><strong>Die Mehrheit muss zustimmen.</strong></p><p>Damit die Mission stattfindet, müssen mindestens <strong id="majority-number" class="destaque">X</strong> Personen dem Team zustimmen.</p>',
        vote_yes_group: 'Mehrheit DAFÜR',
        vote_no_group: 'Mehrheit DAGEGEN',

        mission_exec: 'Mission ausführen',
        chip_cumprir: 'Erfüllen',
        chip_sabotar: 'Sabotieren',
        law_only: 'Das Gesetz kann NUR erfüllen.',
        mission_result_title: 'Ergebnis der Mission',
        mission_chips_sub: 'Ein Chip pro Teammitglied:',
        sabotages: 'Sabotagen:',
        next_phase: 'Nächste Phase',
        mission_success_t: 'Mission erfüllt!',
        mission_fail_t: 'Mission sabotiert!',
        mission_success_lore: 'Die Operation in Red Rock war ein Erfolg.',
        needed_two_fails: 'Es gab 1 Sabotage, aber diese Mission scheitert erst bei 2.',
        mission_fail_lore: 'Im Team waren Verräter, und die Operation ist gescheitert!',

        duel_time: 'Zeit für ein Duell',
        duel_owner_has: '{name} hat den Revolver.',
        duel_choose: 'Wähle jemanden zum Duell:',
        challenge: 'Herausfordern',
        skip_duel: 'Duell überspringen',
        duel_hold: 'Bleib standhaft. Wie reagierst du in diesem Duell?',
        shoot: 'SCHIESSEN',
        lower_gun: 'WAFFE SENKEN',
        dust_settling: 'Der Staub legt sich...',
        duel_gaze: 'Blickduell',
        duel_decided: 'Beide Spieler haben sich im Blickduell entschieden.',
        see_duel_result: 'Ergebnis des Duells ansehen',
        mission_ready: 'Das Team hat entschieden',
        mission_n: 'Mission {n}',
        mission_ready_note: 'Leg das Handy in die Tischmitte, wo alle es sehen können.',
        see_result: 'Ergebnis ansehen',
        duel_result_title: 'Ergebnis des Duells',
        continue_game: 'Weiterspielen',
        duel_both_shot: 'Beide haben geschossen!<br>Zum Glück haben beide verfehlt.',
        duel_both_down: 'Beide haben die Waffe gesenkt.<br>Vorerst herrscht Frieden.',
        duel_mixed: 'Einer hat geschossen, der andere die Waffe gesenkt.<br>Einer von beiden hat falsch gespielt.',
        intimidation_title: 'Einschüchterung gelungen',
        belongs_team: 'Spieler <strong id="intimidated-name">NAME</strong> gehört zu:',
        understood_hide: 'Verstanden, verdecken',
        duel_started_you: 'Du hast das Duell begonnen',
        duel_challenged: 'Du wurdest herausgefordert!',
        law_resistance: 'DAS GESETZ',
        outlaw_team: 'GESETZLOSE',

        boss_last_chance: 'Die letzte Chance des Bosses',
        boss_text: 'Das Gesetz hat 3 Missionen erfüllt, aber der Bandenboss hat noch eine letzte Kugel. Boss, nimm das Handy und versuch, den Marshal zu treffen.',
        assassinate: 'Erschießen',

        game_over: 'Spielende',
        team_law: 'Das Gesetz',
        team_outlaws: 'Gesetzlose',
        play_again: 'Nochmal spielen',
        traitor: 'Verräter',
        tag_boss: ' (BOSS)',
        tag_delegado: ' (MARSHAL)',
        tag_escrivao: ' (SCHREIBER)',
        tag_falsificador: ' (FÄLSCHER)',
        win_outlaw_rejects: 'Die Gesetzlosen gewinnen! Die Stadt hat 5 Teams in Folge abgelehnt.',
        win_law_missions: 'Das Gesetz gewinnt! Die Stadt Red Rock ist gerettet.',
        win_outlaw_missions: 'Die Gesetzlosen gewinnen! Red Rock ist gefallen.',
        win_boss_shot: 'PENG! Der Bandenboss hat den Marshal vor der Flucht erschossen! Die Gesetzlosen gewinnen!',
        win_boss_missed: 'Der Boss hat die falsche Person erwischt. Die Stadt hat sie alle hingerichtet! Klarer Sieg für das Gesetz!',

        secret_choice: 'Deine Wahl ist GEHEIM. Niemand sieht deine Entscheidung.',
        choice_registered_short: 'Wahl gespeichert!',
        pass_phone: 'Handy weitergeben',

        menu: 'Saloon',
        sound_on: 'Ton an',
        sound_off: 'Ton aus',
        more_info: 'Mehr erfahren',
        language: 'Sprache',
        home_screen: 'Startbildschirm',
        send_feedback: 'Feedback senden',
        feedback_text: 'Sag uns, wie es dir gefällt, teile eine Idee oder melde ein Problem. Die Mail-App öffnet sich mit fertiger Nachricht.',
        feedback_ph: 'Schreib deine Nachricht...',
        feedback_send: 'Senden',
        feedback_failed: 'Mail ließ sich nicht öffnen. Schreib an {email}.',
        feedback_subject: 'Feedback zu Saloon',
        stats_on: 'Statistik an',
        stats_off: 'Statistik aus',
        stats_title: 'Hilfst du, Saloon zu verbessern?',
        stats_text: 'Die App kann anonyme Daten zu jeder Partie senden, etwa Land, Uhrzeit, Spielerzahl, Erweiterungen, Dauer und die erreichte Mission. Niemals Namen. Du kannst das im Menü ändern.',
        stats_yes: 'Senden',
        stats_no: 'Nicht senden',
        privacy_policy: 'Datenschutzerklärung',
        rate_app: 'Saloon bewerten',
        rate_help: 'Hilf uns mit deiner Bewertung',

        // ---- Modo online (app e site) ----
        no_connection: 'Keine Verbindung zum Raum. Prüf dein Internet und versuch es noch mal.',
        type_code: 'Gib den Raumcode ein!',
        room_not_found: 'Raum nicht gefunden!',
        name_taken: 'In diesem Raum heißt schon jemand {name}. Wähl einen anderen Namen.',
        rejoin_other_title: '{name} ist schon in diesem Spiel',
        rejoin_other_text: 'Wenn du das bist, steig wieder ein und mach da weiter, wo du warst.',
        rejoin_other_yes: 'Das bin ich',
        rejoin_no: 'Jetzt nicht',
        match_started: 'Dieses Spiel hat schon begonnen!',
        room_full: 'Dieser Raum hat schon 10 Spieler.',
        room_closed: 'Der Raum wurde geschlossen.',
        removed_from_room: 'Du bist nicht mehr in diesem Raum.',
        replaced_device: 'Du bist diesem Raum mit einem anderen Gerät beigetreten.',
        rejoin_title: 'Zurück in Raum {code}?',
        rejoin_text: 'Du hast als {name} gespielt.',
        rejoin_yes: 'Zurück',
        ready_count: '{ready} von {total} bereit',
        votes_count: '{count}/{total} haben abgestimmt',
        waiting_for: 'Warten auf: {names}',
        waiting_players: 'Warten auf Spieler ({count}/5)',
        start_match: 'Spiel starten!',
        waiting_host: 'Warten, bis {name} das Spiel startet...',
        hide_card_only: 'Karte verdecken',
        sheriff_must_n: 'Der Sheriff stellt ein Team aus <strong class="neon-text">{size}</strong> Spielern für Mission {num} zusammen.',
        building_team: '{name} stellt das Team für Mission {num} zusammen...',
        approved_team: 'Team angenommen!',
        rejected_team: 'Team abgelehnt!',
        waiting_name_continue: 'Warten, bis {name} weitermacht...',
        waiting_mission_result: 'Warten auf das Ergebnis der Mission...',
        choice_registered: 'Wahl gespeichert! Warten auf die anderen...',
        duel_owner_has_online: '{name} hat den Revolver!',
        leave_room_title: 'Raum verlassen?',
        leave_room_text: 'Du verlässt den Raum und das Online-Spiel.',
        leave_room_text_game: 'Das Spiel wartet auf dich. Um zurückzukommen, tritt mit demselben Namen und dem Raumcode wieder bei.',
        fill_name: 'Gib deinen Namen ein!',
        choose_mode: 'Wie wollt ihr spielen?',
        mode_offline: 'Nur ein Handy',
        mode_offline_big: 'Nur ein Gerät',
        mode_online: 'Online',
        profile_title: 'Wer bist du?',
        nickname_ph: 'Dein Spitzname...',
        enter_room: 'Raum beitreten',
        continue_btn: 'Weiter',
        rooms_title: 'Offene Räume', rooms_search_ph: 'Name, Land oder Code', rooms_clear: 'Suche löschen',
        rooms_loading: 'Räume werden gesucht…',
        rooms_empty: 'Gerade ist kein Raum offen', rooms_empty_sub: 'Erstell einen und schalte „Offener Raum“ ein, dann erscheint er hier.',
        rooms_none: 'Kein Raum gefunden', rooms_none_sub: 'Ein geschlossener Raum erscheint nur mit dem ganzen Code.',
        rooms_offline: 'Keine Verbindung', rooms_offline_sub: 'Prüf deine Internetverbindung und versuch es noch mal.', try_again: 'Noch mal versuchen',
        room_people: '{count} von {max} Spielern', room_playing: 'Spiel läuft',
        room_is_open: 'Offener Raum',
        open_room_title: 'Raum öffnen?', open_room_yes: 'Öffnen',
        open_room_text: 'Er erscheint mit deinem Spitznamen und Land in der Liste, und jeder kann beitreten.',
        room_is_closed: 'Geschlossener Raum',
        kick_title: '{name} aus dem Raum entfernen?', kick_text: 'Die Person kann nicht zurückkommen.',
        kick_yes: 'Entfernen', kick_no: 'Abbrechen', kicked_out: 'Du wurdest aus diesem Raum entfernt.',
        room_code_ph: 'Raumcode',
        or: 'oder',
        create_room: 'Raum erstellen',
        room_label: 'Raumcode',
        leave_room: 'Raum verlassen',
        ready_title: 'Alles klar!',
        ready_note: 'Warten, bis die anderen ihre Karten gesehen haben.',
        review_card_short: 'Meine Karte ansehen',
        proposed_team: 'Vorgeschlagenes Team:',
        approve: 'Annehmen',
        reject: 'Ablehnen',
        vote_registered: 'Stimme gespeichert!<br>Warten auf die anderen...',
        approved_list: 'Dafür',
        rejected_list: 'Dagegen',
        waiting_sheriff_continue: 'Warten, bis der Sheriff weitermacht...',
        mission_wait_title: 'Mission läuft',
        next_round: 'Nächste Runde',
        duel_choose_target: 'Wähle einen Spieler zum Duell:',
        owner_choosing: 'Der Besitzer des Revolvers wählt ein Ziel...',
        waiting_duel_actions: 'Warten auf die Entscheidungen im Duell...',
        belongs_team_online: 'Spieler <strong id="online-intimidated-name">NAME</strong> gehört zu:',
        only_you_see: 'Nur du siehst das.',
        boss_last_chance_online: 'Die letzte Chance des Bosses!',
        law_won_3: 'Das Gesetz hat 3 Missionen gewonnen... aber vorbei ist es noch nicht!',
        you_are_boss: 'Du bist der BANDENBOSS!<br>Versuch zu erraten, wer der Marshal ist:',
        boss_aiming: 'Der Bandenboss zielt auf den Marshal...',
        back_menu: 'Zurück zum Menü',
        mode_online_sub: 'Jeder am eigenen Handy',
        party_unsupported: 'Dieser Raum ist im Party-Modus (großer Bildschirm), der nur auf der Website funktioniert.',
        invite_btn: 'Freunde einladen', invite_short: 'Einladen',
        invite_text: 'Spiel Saloon mit mir! Raum {code}. Mach mit in der App oder direkt auf der Website: {link}',
        invite_copied: 'Einladung kopiert! Füg sie in eure Gruppe ein.',
        reconnecting: 'Keine Verbindung. Verbinde neu...',
        look_shuffle: 'Zufällige Figur',
        look_hat: 'Hut', look_hair: 'Haare', look_face: 'Gesicht', look_outfit: 'Outfit', look_extra: 'Extras',
        expansions: 'Erweiterungen',
        settings: 'Spieleinstellungen',
        settings_side: 'Optionen',
        settings_none: 'Ohne Zeitlimit und Erweiterungen',
        no_expansions: 'Ohne Erweiterungen',
        no_expansions_first: 'Ohne Erweiterungen: ideal für den Anfang',
        first_game_tip: 'Das erste Mal? Startet ohne Erweiterungen.',
        settings_host_only: 'Nur wer den Raum erstellt hat, ändert die Einstellungen.',
        settings_no_time: 'Ohne Zeitlimit',
        sheriff: 'Sheriff',
        voting: 'Abstimmung',
        time_sheriff: 'Zeit des Sheriffs',
        time_sheriff_sub: 'Läuft sie ab, ist der Nächste dran und es zählt als abgelehntes Team.',
        time_vote: 'Abstimmungszeit',
        time_vote_sub: 'Läuft sie ab, gilt das Team als angenommen.',
        time_none: 'Ohne Limit',
        time_less: 'Weniger Zeit',
        time_more: 'Mehr Zeit',
        timer_vote_over: 'Die Zeit ist um! Das Team wurde automatisch angenommen.',
        timer_no_vote: 'Nicht abgestimmt: {names}',
        timer_pick_over: 'Die Zeit von {name} ist abgelaufen: Der Nächste ist dran und es zählt als abgelehntes Team.',
        done: 'Fertig',

        // O "Como jogar" em cenas: [título, frases...], na ordem de Aula.CENAS.
        aula_ler: 'Regeln lesen',
        aula_ver: 'Animation ansehen',
        aula_fim: 'Verstanden!',
        aula: {
            nomes: ['Anna', 'Ben', 'Carl', 'Doris', 'Eva'],
            escolhe: ['Carl ', 'und Doris!'], sabotada: 'Sabotiert!', cumprir: 'Erfüllen', sabotar: 'Sabotieren', dupla: 'Partner',
            expansoes: {
                desafio: 'Duell, Ben!', traicao: 'Verrat!', acertou: 'Treffer!', doisNomes: 'Marshal?',
                DELEGADO: [
                    ['Der Marshal', 'Jemand vom <b class="lei">Gesetz</b> ist der <b>Marshal</b>.', 'Er kennt von Anfang an den Namen <b>eines</b> <b class="fora">Gesetzlosen</b>.'],
                    ['Der Bandenboss', 'Einer der <b class="fora">Gesetzlosen</b> ist der <b>Bandenboss</b>.', 'Diesen Namen erfährt der Marshal <b>nicht</b>.'],
                    ['Die letzte Kugel', 'Das <b class="lei">Gesetz</b> hat <b>3 Chips</b>? Noch ist es nicht vorbei.', 'Der Boss hat <b>eine Kugel</b>, um den Marshal zu erraten.', 'Trifft er, stehlen die <b class="fora">Gesetzlosen</b> den Sieg.', 'Also, Marshal: Hilf dem Gesetz, <b>ohne dich zu verraten</b>.']
                ],
                FARSANTE: [
                    ['Zwei neue Rollen', 'Mit dem <b>Abzeichen</b> kommen <b>Schreiber</b> und <b>Fälscher</b> dazu.'],
                    ['Der Schreiber', 'Der <b>Schreiber</b> gehört zum <b class="lei">Gesetz</b> und bekommt <b>zwei Namen</b>.', 'Einer ist der <b>Marshal</b>, einer der <b>Fälscher</b>. Wer ist wer?'],
                    ['Der Fälscher', 'Der <b>Fälscher</b> ist ein <b class="fora">Gesetzloser</b> und spielt den Marshal.', 'Der Marshal ahnt nichts. Zu fünft oder sechst kennt er den <b>Boss</b>.', 'Und im <b>Duell</b> wirkt er wie einer vom <b class="lei">Gesetz</b>.']
                ],
                REVOLVER: [
                    ['Der Revolver', 'Am Anfang bekommt ein zufälliger Spieler den <b>Revolver</b>.', 'Nach Mission <b>2</b> und <b>3</b> darf er jemanden <b>herausfordern</b>.'],
                    ['Die Abmachung', '<b>Geheim</b> entscheidet jeder: <b>Waffe senken</b> oder <b>schießen</b>.', 'Abgemacht ist: <b>Beide senken</b> die Waffe.', 'Gleiche Wahl? Wer gefordert hat, erfährt das <b>Team</b> des anderen.'],
                    ['Der Verrat', 'Wer schießt, ist ein <b>Verräter</b>, und keiner erfährt etwas.', 'Glaubst du, er schießt? <b>Schieß auch</b>, und das Team wird gezeigt.'],
                    ['Und danach?', 'Der Revolver geht an den <b>Herausgeforderten</b>.', 'Nur sofort zurückfordern darf er nicht.']
                ]
            },
            cenas: [
                ['Die Karten', 'Jeder bekommt eine <b>geheime</b> Karte: 3&nbsp;<b class="lei">Gesetz</b>, 2&nbsp;<b class="fora">Gesetzlose</b>.', 'Das <b class="lei">Gesetz</b> weiß nicht, wer wer ist.', 'Die <b class="fora">Gesetzlosen</b> kennen sich: Die Karte nennt den Partner.'],
                ['Der Sheriff', 'In jeder Runde ist ein Spieler der <b>Sheriff</b>.', 'Er wählt, wer auf Mission geht. Der Chip zeigt, <b>wie viele</b>.', 'Die <b>Mehrheit</b> muss zustimmen, damit die Mission stattfindet.'],
                ['Die Mission', '<b>Geheim</b> entscheidet jeder im Team, was er tut.', 'Das <b class="lei">Gesetz</b> kann nur erfüllen.', '<b class="fora">Gesetzlose</b> können sabotieren oder zur Tarnung erfüllen.'],
                ['Das Ergebnis', 'Die Entscheidungen werden gemischt und aufgedeckt.', '<b>Eine Sabotage</b> lässt die Mission scheitern, und der Chip wird <b class="fora">rot</b>.', "Wer war's? Redet, zweifelt, findet es heraus."],
                ['Nächste Runde', 'Der nächste Spieler wird der <b>Sheriff</b> der <b>zweiten Mission</b>.', 'Das Spiel geht weiter, bis ein Team <b>3 Chips</b> hat: <b class="lei">blaue</b> oder <b class="fora">rote</b>.']
            ]
        },

        tutorials: {
            FARSANTE: `
                <p class="tut-sub">Wer ist der echte Informant des Gesetzes? Zwei neue Figuren kommen hinzu, und eine davon ist reine Fassade.</p>
                <div class="card">
                    <h2>Die zwei neuen Rollen</h2>
                    <div class="teams"><div class="mini-card" data-papel="ESCRIVAO"><span class="nome">Schreiber</span><span class="meta">Gesetz. Sieht zwei Namen, weiß aber nicht, wer der Marshal ist.</span></div><div class="mini-card" data-papel="FALSIFICADOR"><span class="nome">Fälscher</span><span class="meta">Gesetzloser. Gibt sich als Obrigkeit aus.</span></div></div>
                    <p>Diese Erweiterung <strong>erfordert Marshal und Boss</strong> (Abzeichen).</p>
                </div>
                <div class="card">
                    <h2>Das Dilemma des Schreibers</h2>
                    <p>Der Schreiber sieht <strong>zwei Namen</strong>: Einer ist der echte <strong>Marshal</strong>, der andere der verkleidete <strong>Fälscher</strong>. Aber er <strong>weiß nicht, wer wer ist</strong>, und muss herausfinden, wem er vertrauen kann.</p>
                </div>
                <div class="card">
                    <h2>Die Tarnung des Fälschers</h2>
                    <p>Er ist ein <strong>gewöhnlicher Gesetzloser</strong>: Er kennt die anderen Banditen und <strong>kann sabotieren</strong>. Der <strong>Marshal sieht ihn nicht</strong>, also kann er frei bluffen. Im <strong>Duell</strong> erscheint er als Teil des <strong>Gesetzes</strong>.</p>
                    <div class="alerta"><span class="bang">!</span><span>Mit aktivem Hochstapler sieht der Marshal <strong>den Fälscher nie</strong>. Bleibt kein anderer gewöhnlicher Bandit übrig, den er sehen kann (bei 5 oder 6 Spielern), sieht er den <strong>Boss</strong>. Fälscher und Boss sind immer verschiedene Personen.</span></div>
                </div>`,
            GENERAL: `
                <p class="tut-sub"><strong>Saloon</strong> ist ein Social-Deduction-Spiel für 5 bis 10 Spieler. Vertraue den Richtigen.</p>
                <div class="card">
                    <h2>Zwei Teams, eine Stadt</h2>
                    <p>Zu Beginn bekommt jeder Spieler eine <strong>geheime</strong> Karte, die sein Team festlegt. Niemand sonst darf sie sehen.</p>
                    <div class="teams"><div class="mini-card" data-papel="LAW"><span class="nome">Das Gesetz</span><span class="meta">Die Mehrheit. Sie wissen nicht, wer wer ist.</span></div><div class="mini-card" data-papel="OUTLAW"><span class="nome">Gesetzlose</span><span class="meta">Die eingeschleuste Minderheit. Sie kennen sich untereinander.</span></div></div>
                    <p>Das Gesetz gewinnt, indem es Missionen erfüllt. Die Gesetzlosen gewinnen, indem sie unentdeckt sabotieren.</p>
                </div>
                <div class="card">
                    <h2>Ziel: 3 Chips</h2>
                    <p>Eine Partie hat bis zu <strong>5 Missionen</strong>. Wer zuerst <strong>3 Chips</strong> holt, gewinnt.</p>
                    <div class="chips-row" data-fichas="lei:2 lei:3 fora:2 3! 3"></div>
                    <div class="chip-legenda">
                        <i><span class="dot" style="background:var(--lei)"></span>Mission erfüllt</i>
                        <i><span class="dot" style="background:var(--fora)"></span>Mission sabotiert</i>
                    </div>
                    <p style="margin-top:10px">Die Zahl auf dem Chip zeigt, wie viele Spieler auf diese Mission gehen.</p>
                </div>
                <div class="card">
                    <h2>Die Runde, Schritt für Schritt</h2>
                    <div class="trilha"><div class="passo"><div class="num"><span>1</span></div><h3>Der Sheriff stellt das Team</h3><p>Ein Spieler ist der <strong>Sheriff</strong> der Runde. Er wählt, wer auf die Mission geht (die Zahl auf dem Chip). Das Amt wechselt jede Runde.</p></div><div class="passo"><div class="num"><span>2</span></div><h3>Alle stimmen über das Team ab</h3><p><strong>Alle</strong> stimmen mit Ja oder Nein, auch wer nicht im Team ist. Die einfache Mehrheit reicht, und die Mission beginnt.</p><p>Abgelehnt? Das Abzeichen geht an den nächsten Spieler, der ein anderes Team vorschlägt.</p></div><div class="passo"><div class="num"><span>3</span></div><h3>Die Mission ist geheim</h3><p>Jedes Teammitglied entscheidet verdeckt am Handy: <strong>erfüllen</strong> oder <strong>sabotieren</strong>.</p><p>Wer zum Gesetz gehört, <strong>kann nur erfüllen</strong>. Gesetzlose haben die Wahl: Sabotage hilft ihrem Team, weckt aber Verdacht.</p></div><div class="passo"><div class="num"><span>4</span></div><h3>Das Ergebnis wird zum Chip</h3><p>Die Stimmen der Mission werden gemeinsam aufgedeckt, ohne zu verraten, von wem sie stammen. <strong>Eine einzige Sabotage</strong> lässt die Mission scheitern, und der Chip wird rot.</p></div></div>
                    <div class="alerta"><span class="bang">!</span><span><strong>5 abgelehnte Teams in Folge</strong> = die Stadt bricht zusammen. Sofortiger Sieg der Gesetzlosen. Lasst die Abstimmung nicht festfahren!</span></div>
                    <div class="nota">An großen Tischen brauchen manche Missionen <strong>2 Sabotagen</strong>, um zu scheitern; der Chip zeigt das mit „2 Sabotagen“ an.</div>
                </div>`,
            DELEGADO: `
                <div class="card">
                    <h2>Marshal und Boss</h2>
                    <p>Zwei Spezialfiguren kommen ins Deck, eine für jedes Team.</p>
                    <div class="teams"><div class="mini-card" data-papel="DELEGADO"><span class="nome">Marshal</span><span class="meta">Gesetz. Kennt von Anfang an den Namen eines Gesetzlosen.</span></div><div class="mini-card" data-papel="BOSS"><span class="nome">Bandenboss</span><span class="meta">Gesetzloser. Seinen Namen erfährt der Marshal nicht.</span></div></div>
                    <p>Der Marshal muss sein Wissen <strong>vorsichtig</strong> einsetzen: Wer zu offen handelt, wird zur Zielscheibe.</p>
                    <div class="alerta"><span class="bang">!</span><span>Gewinnt das Gesetz 3 Missionen, hat der Boss <strong>eine letzte Kugel</strong>: Er muss erraten, wer der Marshal ist. Trifft er, <strong>stehlen die Gesetzlosen den Sieg</strong>.</span></div>
                </div>`,
            REVOLVER: `
                <div class="card">
                    <h2><img class="tut-h2-img" src="images/extras/duelo.svg" alt=""> Revolver und Duell</h2>
                    <p>Ein Spieler beginnt mit dem <strong>Revolver</strong>. Nach den Missionen 2 und 3 kann er jemanden zu einem <strong>Blickduell</strong> herausfordern (oder aussetzen).</p>
                    <p>Im Duell entscheidet jeder geheim: <strong>Waffe senken</strong> oder <strong>schießen</strong>. Abgemacht ist: <strong>Beide senken</strong> die Waffe.</p>
                    <div class="nota">Wählen beide <strong>dasselbe</strong>, erfährt der Besitzer des Revolvers heimlich das <strong>Team</strong> des Gegners. Sonst erfährt niemand etwas.</div>
                    <div class="alerta"><span class="bang">!</span><span>Wer die Abmachung bricht und schießt, ist ein <strong>Verräter</strong>. Glaubst du aber, dass der andere schießt, dann <strong>schieß auch</strong>: gleiche Wahl, und das Team wird gezeigt.</span></div>
                    <p style="margin-top:10px">Nach dem Duell geht der Revolver an den Herausgeforderten (ohne sofortige Rückgabe).</p>
                </div>`
        }
    }
};

// ── Idiomas e bandeiras ──────────────────────
// Ordem da lista do menu. `html` vai no <html lang>; o nome fica sempre na
// própria língua, para quem não entende o idioma atual achar o seu.
const IDIOMAS = [
    { cod: 'pt', html: 'pt-BR', nome: 'Português' },
    { cod: 'en', html: 'en',    nome: 'English' },
    { cod: 'es', html: 'es',    nome: 'Español' },
    { cod: 'fr', html: 'fr',    nome: 'Français' },
    { cod: 'de', html: 'de',    nome: 'Deutsch' }
];

// Bandeiras em SVG (viewBox 30×20): o emoji de bandeira muda de cara em
// cada aparelho e não combina com o traço do jogo.
const BANDEIRAS = {
    pt: '<rect width="30" height="20" fill="#009c3b"/><path d="M15 2.2 27.6 10 15 17.8 2.4 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.6" fill="#002776"/><path d="M10.6 9.1c2.9-.9 6-.5 8.7 1.3" fill="none" stroke="#fff" stroke-width=".9"/>',
    en: '<rect width="30" height="20" fill="#fff"/><path d="M0 0h30v1.54H0zM0 3.08h30v1.54H0zM0 6.15h30v1.54H0zM0 9.23h30v1.54H0zM0 12.31h30v1.54H0zM0 15.38h30v1.54H0zM0 18.46h30v1.54H0z" fill="#b22234"/><rect width="12.6" height="10.77" fill="#3c3b6e"/><g fill="#fff"><circle cx="2" cy="2" r=".55"/><circle cx="4.9" cy="2" r=".55"/><circle cx="7.8" cy="2" r=".55"/><circle cx="10.7" cy="2" r=".55"/><circle cx="3.45" cy="4.2" r=".55"/><circle cx="6.35" cy="4.2" r=".55"/><circle cx="9.25" cy="4.2" r=".55"/><circle cx="2" cy="6.4" r=".55"/><circle cx="4.9" cy="6.4" r=".55"/><circle cx="7.8" cy="6.4" r=".55"/><circle cx="10.7" cy="6.4" r=".55"/><circle cx="3.45" cy="8.6" r=".55"/><circle cx="6.35" cy="8.6" r=".55"/><circle cx="9.25" cy="8.6" r=".55"/></g>',
    es: '<rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/>',
    fr: '<rect width="10" height="20" fill="#002654"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce1126"/>',
    de: '<rect width="30" height="6.67" fill="#000"/><rect y="6.67" width="30" height="6.67" fill="#dd0000"/><rect y="13.33" width="30" height="6.67" fill="#ffce00"/>'
};

// Vai como imagem, e não como SVG solto na página: o modo escuro das extensões
// repinta o que está na página (a França perdia o azul e a Alemanha, o preto),
// mas não alcança o desenho dentro de uma imagem.
function bandeiraSVG(cod) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="20" viewBox="0 0 30 20" preserveAspectRatio="none">${BANDEIRAS[cod] || ''}</svg>`;
    return `<span class="bandeira"><img src="data:image/svg+xml,${encodeURIComponent(svg)}" alt=""></span>`;
}

// ── No iPad ─────────────────────────────────
// O app põe a classe "ipad" no <html> antes de a página carregar. Ali quem
// passa de mão em mão é o iPad, não "o celular"; e no online a mesa mistura
// iPad com celular, então cada um joga "no seu aparelho".
const NO_IPAD = document.documentElement.classList.contains('ipad');
// As artes recortadas (a mesa e as silhuetas): no app são PNG, porque o Capacitor não
// sabe entregar WebP; no site, WebP, que é bem mais leve.
const RECORTADA = window.Capacitor ? '.png' : '.webp';
const PALAVRAS_DO_IPAD = {
    pt: [['no seu celular', 'no seu aparelho'], ['celular', 'iPad']],
    en: [['their own phone', 'their own device'], ['phone', 'iPad']],
    es: [['su móvil', 'su dispositivo'], ['móvil', 'iPad']],
    fr: [['son téléphone', 'son appareil'], ['le téléphone', "l'iPad"], ['téléphone', 'iPad']],
    de: [['am eigenen Handy', 'am eigenen Gerät'], ['Handy', 'iPad']]
};
function falaDoIPad(textos, trocas) {
    for (const k in textos) {
        if (typeof textos[k] === 'object') falaDoIPad(textos[k], trocas);
        else if (typeof textos[k] === 'string') {
            trocas.forEach(([de, para]) => { textos[k] = textos[k].replace(new RegExp('\\b' + de + '\\b', 'g'), para); });
        }
    }
}
if (NO_IPAD) for (const lang in PALAVRAS_DO_IPAD) falaDoIPad(I18N[lang], PALAVRAS_DO_IPAD[lang]);

// ── Estado do idioma ─────────────────────────
// Na primeira abertura vale o idioma do aparelho, se for um dos cinco;
// senão, inglês (é o que mais gente de fora entende). Depois fica o que estiver guardado (ou o escolhido no menu).
function idiomaDoAparelho() {
    const lista = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (const l of lista) {
        const cod = String(l || '').toLowerCase().split(/[-_]/)[0];
        if (I18N[cod]) return cod;
    }
    return 'en';
}

let LANG = null;
try { LANG = localStorage.getItem('saloon_lang'); } catch (e) { /* sem acesso: segue o aparelho */ }
if (!I18N[LANG]) {
    LANG = idiomaDoAparelho();
    try { localStorage.setItem('saloon_lang', LANG); } catch (e) { /* só não lembra */ }
}

function t(key, vars) {
    let str = I18N[LANG][key];
    // Texto que ainda não existe neste idioma (ex.: os do site, só em PT e
    // EN): melhor em inglês do que em português.
    if (str === undefined && LANG !== 'pt') str = I18N.en[key];
    if (str === undefined) str = I18N.pt[key];
    if (str === undefined) return key;
    if (vars) {
        for (const k in vars) {
            str = str.split('{' + k + '}').join(vars[k]);
        }
    }
    return str;
}

function setLanguage(lang) {
    if (!I18N[lang]) return;
    LANG = lang;
    try { localStorage.setItem('saloon_lang', lang); } catch (e) { /* só não lembra */ }
    applyLanguage();
    // Telas montadas pelo jogo (tutorial, avisos do setup) se refazem.
    document.dispatchEvent(new Event('idioma'));
}

// Aplica as traduções nos elementos estáticos do HTML
function applyLanguage() {
    document.documentElement.lang = (IDIOMAS.find(i => i.cod === LANG) || IDIOMAS[0]).html;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.innerText = t(el.getAttribute('data-i18n'));
    });
    // Frases com números preenchidos pelo jogo (tamanho da equipe, votos,
    // nome do intimidado): o texto novo entra, mas os valores ficam.
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const valores = {};
        el.querySelectorAll('[id]').forEach(filho => { valores[filho.id] = filho.innerText; });
        el.innerHTML = t(el.getAttribute('data-i18n-html'));
        for (const id in valores) {
            const filho = el.querySelector('#' + id);
            if (filho && valores[id] !== undefined) filho.innerText = valores[id];
        }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });
    // Nome falado pelo leitor de tela (VoiceOver) em botões só com ícone.
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });

    // O item "Idioma" do menu mostra a bandeira do idioma atual; na lista,
    // cada opção tem a sua e a ativa fica marcada.
    const bandeira = document.getElementById('menu-bandeira');
    if (bandeira) bandeira.innerHTML = bandeiraSVG(LANG);
    document.querySelectorAll('.lang-opt').forEach(b => {
        const ativo = b.dataset.lang === LANG;
        b.classList.toggle('active', ativo);
        b.setAttribute('aria-checked', ativo);
        const caixa = b.querySelector('.lang-bandeira');
        if (caixa && !caixa.firstChild) caixa.innerHTML = bandeiraSVG(b.dataset.lang);
    });

    // Botão de som depende do estado do AudioManager
    if (typeof AudioManager !== 'undefined') AudioManager.rotulo();
}
