// ════════════════════════════════════════════
// SALOON — textos do Modo Party (o telão e os celulares fora da vez)
// ════════════════════════════════════════════
// Carregado depois do i18n.js, que tem os textos do resto do jogo; aqui só
// entra o que o Modo Party tem de próprio. No app, quem vira telão é o iPad;
// no site pode ser uma TV, um computador ou um tablet (web/i18n-web.js).
// "Celular" aqui é sempre o de quem joga: a troca de celular por iPad
// (falaDoIPad, no i18n.js) já passou e não alcança estes textos.

// O "i" do Modo Party abre um filme (as frases dele estão em FILME, no fim); por
// escrito, são estes quadros. O último diz que tela serve, para quem está no celular;
// no app do iPad, que já é o telão, ele só lembra que existe o site (OUTRA_TELA).
const guiaDoParty = (sub, como, comoTxt, quem, quemTxt, tempo, tempoTxt, [tela, telaTxt]) => `
                <p class="tut-sub">${sub}</p>
                <div class="card">
                    <h2>${como}</h2>
                    <p>${comoTxt}</p>
                </div>
                <div class="card">
                    <h2>${quem}</h2>
                    <p>${quemTxt}</p>
                </div>
                <div class="card">
                    <h2>${tempo}</h2>
                    <p>${tempoTxt}</p>
                </div>
                <div class="card">
                    <h2>${tela}</h2>
                    <p>${telaTxt}</p>
                </div>`;
const QUE_TELA_SERVE = {
    pt: ['Que tela serve', 'O celular é pequeno demais para ser o telão. Abra <strong>saloongame.com.br</strong> num notebook, computador ou tablet, ou baixe o Saloon no <strong>iPad</strong> pela App Store.'],
    en: ['Which screen works', 'A phone is too small to be the big screen. Open <strong>saloongame.com.br</strong> on a laptop, computer or tablet, or get Saloon on your <strong>iPad</strong> from the App Store.'],
    es: ['Qué pantalla sirve', 'El móvil es demasiado pequeño para ser la pantalla grande. Abre <strong>saloongame.com.br</strong> en un portátil, un ordenador o una tableta, o descarga Saloon en el <strong>iPad</strong> desde la App Store.'],
    fr: ['Quel écran utiliser', "Un téléphone est trop petit pour servir de grand écran. Ouvrez <strong>saloongame.com.br</strong> sur un ordinateur ou une tablette, ou téléchargez Saloon sur <strong>iPad</strong> dans l'App Store."],
    de: ['Welcher Bildschirm passt', 'Ein Handy ist als großer Bildschirm zu klein. Öffne <strong>saloongame.com.br</strong> auf einem Laptop, Computer oder Tablet, oder lade Saloon aus dem App Store aufs <strong>iPad</strong>.']
};
const OUTRA_TELA = {
    pt: ['Outra tela', 'Prefere uma TV ou um computador como telão? Abra <strong>saloongame.com.br</strong> nessa tela e ligue o Modo Party por lá.'],
    en: ['Another screen', 'Prefer a TV or a computer as the big screen? Open <strong>saloongame.com.br</strong> on it and turn on Party Mode there.'],
    es: ['Otra pantalla', '¿Prefieres una TV o un ordenador como pantalla grande? Abre <strong>saloongame.com.br</strong> allí y activa el Modo Party.'],
    fr: ['Un autre écran', "Vous préférez une télé ou un ordinateur comme grand écran\u00a0? Ouvrez-y <strong>saloongame.com.br</strong> et activez le Mode Party."],
    de: ['Ein anderer Bildschirm', 'Lieber ein Fernseher oder ein Computer als großer Bildschirm? Öffne dort <strong>saloongame.com.br</strong> und schalte den Party-Modus ein.']
};

(function () {
    const noIPad = typeof NO_IPAD !== 'undefined' && NO_IPAD, ULTIMO = noIPad ? OUTRA_TELA : QUE_TELA_SERVE;
    const TELAO = {
        pt: {
            mode_online_sub: 'Cada um no seu celular, ou com o iPad de telão',
            party_mode_title: 'Modo Party',
            party_btn_sub: 'iPad como telão',
            party_confirm_title: 'Ligar o Modo Party?',
            party_confirm_text: 'O iPad vira o telão da mesa e você sai da lista de jogadores. Quem for jogar entra pelo próprio celular.',
            party_confirm_text_local: 'O iPad vira o telão da mesa e não joga. Cada um entra pelo próprio celular, com o QR code.',
            party_confirm_yes: 'Ligar',
            party_confirm_no: 'Cancelar',
            party_sub: 'Telão na mesa, celular na mão',
            party_needs_screen: 'Requer tela maior',
            party_needs_closed: 'Requer sala fechada',
            chat_needs_no_party: 'Requer Modo Party desligado',
            party_off_title: 'Desligar o Modo Party?',
            party_off_text: 'Este aparelho deixa de ser o telão e entra na lista de jogadores. A sala continua.',
            party_off_yes: 'Desligar',
            screen_join_title: 'Entrem pelo celular',
            screen_join_sub_qr: 'Escaneiem o QR code ou entrem com o código da sala.',
            screen_scan_to_join: 'Aponte a câmera',
            screen_room: 'Sala',
            close_room: 'Encerrar sala',
            screen_leave_title: 'Encerrar a sala?',
            screen_leave_text: 'A partida acaba para todos os jogadores.',
            screen_leave_yes: 'Encerrar',
            rejoin_text_screen: 'Este aparelho era o telão da partida.',
            waiting_screen_start: 'Aguardando o telão começar a partida...',
            screen_dealing_title: 'Distribuindo as cartas',
            screen_dealing_sub: 'Cada um vê a própria carta no celular.',
            screen_dealing_comp: 'Hoje em Red Rock temos',
            dealing_side_law: 'A Lei',
            dealing_side_outlaw: 'Fora da Lei',
            screen_vote_sub: 'Esta equipe vai para a Missão {num}?',
            screen_mission_sub: 'Cada um da equipe decide em segredo no celular.',
            screen_decided: '{count} de {total} decidiram',
            screen_duel_choose_sub: '{name} tem o revólver e escolhe quem desafiar...',
            screen_duel_faceoff_title: 'Frente a frente',
            screen_duel_faceoff_sub: 'Atirar ou abaixar a arma? Os dois decidem em segredo.',
            screen_boss_title: 'A última bala',
            screen_boss_sub: 'O Chefe da Gangue tenta adivinhar quem é o Delegado...',
            law_wins: 'A Lei venceu!',
            outlaw_wins: 'Os Fora da Lei venceram!',
            look_screen: 'Olhe para o telão',
            phone_summary_eyebrow: 'A mesa de Red Rock',
            phone_watch_hint: 'Acompanhe pelo telão. Seu celular avisa quando for sua vez.',
            phone_review_card: 'Rever minha carta',
            phone_watch_screen_result: 'O resultado e os papéis foram revelados no telão!',
            phone_boss_aiming_title: 'O Chefe está mirando',
            phone_boss_aiming_sub: 'Acompanhe pelo telão o desfecho da última bala.',
            phone_duel_title: 'Hora do duelo',
            phone_duel_sub: 'Acompanhe o duelo pelo telão.',
            understood: 'Entendi',
            phone_desc_law: 'Ajuda o Xerife a cumprir as missões e descobre quem são os fora da lei infiltrados.',
            phone_desc_delegado: 'Conhece os fora da lei desde o início, mas precisa disfarçar para não ser descoberto.',
            phone_desc_escrivao: 'Vê dois nomes: o Delegado verdadeiro e o Falsificador. Precisa descobrir em quem confiar.',
            phone_desc_outlaw: 'Sabota as missões sem ser percebido e leva a gangue à vitória.',
            phone_desc_boss: 'Lidera a gangue. Se a Lei vencer 3 missões, tenta adivinhar o Delegado para roubar a vitória.',
            phone_desc_falsificador: 'Fora da lei que finge ser a autoridade. Aparece como possível Delegado e parece da Lei no duelo.'
        },
        en: {
            mode_online_sub: 'Everyone on their own phone, or with the iPad as the big screen',
            party_mode_title: 'Party Mode',
            party_btn_sub: 'iPad as big screen',
            party_confirm_title: 'Turn on Party Mode?',
            party_confirm_text: 'The iPad becomes the big screen on the table and you leave the player list. Everyone plays on their own phone.',
            party_confirm_text_local: 'The iPad becomes the big screen on the table and does not play. Everyone joins from their own phone with the QR code.',
            party_confirm_yes: 'Turn on',
            party_confirm_no: 'Cancel',
            party_sub: 'Big screen, phone in hand',
            party_needs_screen: 'Requires a bigger screen',
            party_needs_closed: 'Requires a closed room',
            chat_needs_no_party: 'Requires Party Mode off',
            party_off_title: 'Turn off Party Mode?',
            party_off_text: 'This device stops being the big screen and joins the player list. The room carries on.',
            party_off_yes: 'Turn off',
            screen_join_title: 'Join from your phone',
            screen_join_sub_qr: 'Scan the QR code or join with the room code.',
            screen_scan_to_join: 'Point your camera',
            screen_room: 'Room',
            close_room: 'Close room',
            screen_leave_title: 'Close the room?',
            screen_leave_text: 'The game ends for every player.',
            screen_leave_yes: 'Close',
            rejoin_text_screen: 'This device was the big screen for the game.',
            waiting_screen_start: 'Waiting for the big screen to start the game...',
            screen_dealing_title: 'Dealing the cards',
            screen_dealing_sub: 'Everyone checks their own card on their phone.',
            screen_dealing_comp: 'Today in Red Rock we have',
            dealing_side_law: 'The Law',
            dealing_side_outlaw: 'Outlaws',
            screen_vote_sub: 'Does this team go on Mission {num}?',
            screen_mission_sub: 'Each team member decides in secret on their phone.',
            screen_decided: '{count} of {total} decided',
            screen_duel_choose_sub: '{name} has the revolver and is choosing who to challenge...',
            screen_duel_faceoff_title: 'Face to face',
            screen_duel_faceoff_sub: 'Shoot or lower the gun? Both decide in secret.',
            screen_boss_title: 'The last bullet',
            screen_boss_sub: 'The Gang Boss tries to guess who the Marshal is...',
            law_wins: 'The Law wins!',
            outlaw_wins: 'The Outlaws win!',
            look_screen: 'Look at the big screen',
            phone_summary_eyebrow: 'The Red Rock table',
            phone_watch_hint: 'Follow the game on the big screen. Your phone lets you know when it is your turn.',
            phone_review_card: 'Review my card',
            phone_watch_screen_result: 'The result and the roles are on the big screen!',
            phone_boss_aiming_title: 'The Boss is aiming',
            phone_boss_aiming_sub: 'Watch the last bullet on the big screen.',
            phone_duel_title: 'Duel time',
            phone_duel_sub: 'Watch the duel on the big screen.',
            understood: 'Got it',
            phone_desc_law: 'Helps the Sheriff complete the missions and finds out who the hidden outlaws are.',
            phone_desc_delegado: 'Knows the outlaws from the start, but has to act carefully to stay hidden.',
            phone_desc_escrivao: 'Sees two names: the real Marshal and the Forger. Has to figure out who to trust.',
            phone_desc_outlaw: 'Sabotages missions without being noticed and leads the gang to victory.',
            phone_desc_boss: 'Leads the gang. If the Law wins 3 missions, tries to guess the Marshal to steal the win.',
            phone_desc_falsificador: 'An outlaw posing as the authority. Appears as a possible Marshal and looks like the Law in a duel.'
        },
        es: {
            mode_online_sub: 'Cada uno en su móvil, o con el iPad como pantalla grande',
            party_mode_title: 'Modo Party',
            party_btn_sub: 'iPad como pantalla',
            party_confirm_title: '¿Activar el Modo Party?',
            party_confirm_text: 'El iPad se convierte en la pantalla grande de la mesa y tú sales de la lista de jugadores. Cada jugador entra desde su propio móvil.',
            party_confirm_text_local: 'El iPad se convierte en la pantalla grande de la mesa y no juega. Cada uno entra desde su propio móvil, con el código QR.',
            party_confirm_yes: 'Activar',
            party_confirm_no: 'Cancelar',
            party_sub: 'Pantalla grande, móvil en mano',
            party_needs_screen: 'Requiere pantalla más grande',
            party_needs_closed: 'Requiere sala cerrada',
            chat_needs_no_party: 'Requiere Modo Party desactivado',
            party_off_title: '¿Desactivar el Modo Party?',
            party_off_text: 'Este dispositivo deja de ser la pantalla grande y entra en la lista de jugadores. La sala sigue.',
            party_off_yes: 'Desactivar',
            screen_join_title: 'Entra desde tu móvil',
            screen_join_sub_qr: 'Escanea el código QR o entra con el código de la sala.',
            screen_scan_to_join: 'Apunta la cámara',
            screen_room: 'Sala',
            close_room: 'Cerrar la sala',
            screen_leave_title: '¿Cerrar la sala?',
            screen_leave_text: 'La partida termina para todos los jugadores.',
            screen_leave_yes: 'Cerrar',
            rejoin_text_screen: 'Este dispositivo era la pantalla grande de la partida.',
            waiting_screen_start: 'Esperando a que la pantalla grande empiece la partida...',
            screen_dealing_title: 'Repartiendo las cartas',
            screen_dealing_sub: 'Cada uno mira su propia carta en el móvil.',
            screen_dealing_comp: 'Hoy en Red Rock tenemos',
            dealing_side_law: 'La Ley',
            dealing_side_outlaw: 'Forajidos',
            screen_vote_sub: '¿Este equipo va a la Misión {num}?',
            screen_mission_sub: 'Cada miembro del equipo decide en secreto en su móvil.',
            screen_decided: '{count} de {total} decidieron',
            screen_duel_choose_sub: '{name} tiene el revólver y elige a quién desafiar...',
            screen_duel_faceoff_title: 'Frente a frente',
            screen_duel_faceoff_sub: '¿Disparar o bajar el arma? Los dos deciden en secreto.',
            screen_boss_title: 'La última bala',
            screen_boss_sub: 'El Jefe de la Banda intenta adivinar quién es el Alguacil...',
            law_wins: '¡Gana la Ley!',
            outlaw_wins: '¡Ganan los Forajidos!',
            look_screen: 'Mira la pantalla grande',
            phone_summary_eyebrow: 'La mesa de Red Rock',
            phone_watch_hint: 'Sigue la partida en la pantalla grande. Tu móvil te avisa cuando sea tu turno.',
            phone_review_card: 'Volver a ver mi carta',
            phone_watch_screen_result: '¡El resultado y los papeles están en la pantalla grande!',
            phone_boss_aiming_title: 'El Jefe está apuntando',
            phone_boss_aiming_sub: 'Sigue la última bala en la pantalla grande.',
            phone_duel_title: 'Hora del duelo',
            phone_duel_sub: 'Sigue el duelo en la pantalla grande.',
            understood: 'Entendido',
            phone_desc_law: 'Ayuda al Sheriff a cumplir las misiones y descubre quiénes son los forajidos infiltrados.',
            phone_desc_delegado: 'Conoce a los forajidos desde el principio, pero debe disimular para que no lo descubran.',
            phone_desc_escrivao: 'Ve dos nombres: el verdadero Alguacil y el Falsificador. Debe descubrir en quién confiar.',
            phone_desc_outlaw: 'Sabotea las misiones sin que lo descubran y lleva a la banda a la victoria.',
            phone_desc_boss: 'Lidera la banda. Si la Ley gana 3 misiones, intenta adivinar quién es el Alguacil para robar la victoria.',
            phone_desc_falsificador: 'Forajido que finge ser la autoridad. Aparece como posible Alguacil y parece de la Ley en el duelo.'
        },
        fr: {
            mode_online_sub: "Chacun sur son téléphone, ou avec l'iPad comme grand écran",
            party_mode_title: 'Mode Party',
            party_btn_sub: "L'iPad en grand écran",
            party_confirm_title: 'Activer le Mode Party\u00a0?',
            party_confirm_text: "L'iPad devient le grand écran de la table et vous quittez la liste des joueurs. Chacun joue sur son propre téléphone.",
            party_confirm_text_local: "L'iPad devient le grand écran de la table et ne joue pas. Chacun rejoint la partie avec son propre téléphone, grâce au QR code.",
            party_confirm_yes: 'Activer',
            party_confirm_no: 'Annuler',
            party_sub: 'Grand écran, téléphone en main',
            party_needs_screen: 'Nécessite un écran plus grand',
            party_needs_closed: 'Nécessite un salon fermé',
            chat_needs_no_party: 'Nécessite le Mode Party désactivé',
            party_off_title: 'Désactiver le Mode Party\u00a0?',
            party_off_text: "Cet appareil n'est plus le grand écran et rejoint la liste des joueurs. Le salon continue.",
            party_off_yes: 'Désactiver',
            screen_join_title: 'Rejoignez avec votre téléphone',
            screen_join_sub_qr: 'Scannez le QR code ou rejoignez avec le code du salon.',
            screen_scan_to_join: 'Scannez ici',
            screen_room: 'Salon',
            close_room: 'Fermer le salon',
            screen_leave_title: 'Fermer le salon\u00a0?',
            screen_leave_text: 'La partie se termine pour tous les joueurs.',
            screen_leave_yes: 'Fermer',
            rejoin_text_screen: 'Cet appareil était le grand écran de la partie.',
            waiting_screen_start: 'En attente que le grand écran lance la partie...',
            screen_dealing_title: 'Distribution des cartes',
            screen_dealing_sub: 'Chacun regarde sa propre carte sur son téléphone.',
            screen_dealing_comp: "Aujourd'hui à Red Rock",
            dealing_side_law: 'La Loi',
            dealing_side_outlaw: 'Hors-la-loi',
            screen_vote_sub: 'Cette équipe part-elle pour la Mission {num}\u00a0?',
            screen_mission_sub: "Chaque membre de l'équipe décide en secret sur son téléphone.",
            screen_decided: '{count} sur {total} ont décidé',
            screen_duel_choose_sub: '{name} a le revolver et choisit qui défier...',
            screen_duel_faceoff_title: 'Face à face',
            screen_duel_faceoff_sub: 'Tirer ou baisser son arme\u00a0? Les deux décident en secret.',
            screen_boss_title: 'La dernière balle',
            screen_boss_sub: 'Le Chef de gang essaie de deviner qui est le Marshal...',
            law_wins: 'La Loi gagne\u00a0!',
            outlaw_wins: 'Les hors-la-loi gagnent\u00a0!',
            look_screen: 'Regardez le grand écran',
            phone_summary_eyebrow: 'La table de Red Rock',
            phone_watch_hint: "Suivez la partie sur le grand écran. Votre téléphone vous prévient quand c'est votre tour.",
            phone_review_card: 'Revoir ma carte',
            phone_watch_screen_result: 'Le résultat et les rôles sont sur le grand écran\u00a0!',
            phone_boss_aiming_title: 'Le Chef vise',
            phone_boss_aiming_sub: 'Suivez la dernière balle sur le grand écran.',
            phone_duel_title: "L'heure du duel",
            phone_duel_sub: 'Suivez le duel sur le grand écran.',
            understood: 'Compris',
            phone_desc_law: 'Aide le Shérif à accomplir les missions et démasque les hors-la-loi infiltrés.',
            phone_desc_delegado: 'Connaît les hors-la-loi dès le début, mais doit rester discret pour ne pas être démasqué.',
            phone_desc_escrivao: 'Voit deux noms\u00a0: le vrai Marshal et le Faussaire. À lui de savoir à qui faire confiance.',
            phone_desc_outlaw: 'Sabote les missions sans se faire remarquer et mène le gang à la victoire.',
            phone_desc_boss: 'Dirige le gang. Si la Loi gagne 3 missions, il essaie de deviner qui est le Marshal pour voler la victoire.',
            phone_desc_falsificador: "Hors-la-loi qui se fait passer pour l'autorité. Apparaît comme possible Marshal et semble être de la Loi en duel."
        },
        de: {
            mode_online_sub: 'Jeder am eigenen Handy, oder mit dem iPad als Bildschirm',
            party_mode_title: 'Party-Modus',
            party_btn_sub: 'iPad als Bildschirm',
            party_confirm_title: 'Party-Modus einschalten?',
            party_confirm_text: 'Das iPad wird zum großen Bildschirm auf dem Tisch und du verlässt die Spielerliste. Alle spielen auf dem eigenen Handy.',
            party_confirm_text_local: 'Das iPad wird zum großen Bildschirm auf dem Tisch und spielt nicht mit. Alle treten mit dem eigenen Handy über den QR-Code bei.',
            party_confirm_yes: 'Einschalten',
            party_confirm_no: 'Abbrechen',
            party_sub: 'Ein Bildschirm, jeder am Handy',
            party_needs_screen: 'Größerer Bildschirm nötig',
            party_needs_closed: 'Geschlossener Raum nötig',
            chat_needs_no_party: 'Nur ohne Party-Modus',
            party_off_title: 'Party-Modus ausschalten?',
            party_off_text: 'Dieses Gerät ist dann nicht mehr der große Bildschirm und kommt auf die Spielerliste. Der Raum bleibt bestehen.',
            party_off_yes: 'Ausschalten',
            screen_join_title: 'Mit dem Handy beitreten',
            screen_join_sub_qr: 'Scannt den QR-Code oder tretet mit dem Raumcode bei.',
            screen_scan_to_join: 'Kamera draufhalten',
            screen_room: 'Raum',
            close_room: 'Raum schließen',
            screen_leave_title: 'Raum schließen?',
            screen_leave_text: 'Das Spiel endet für alle Spieler.',
            screen_leave_yes: 'Schließen',
            rejoin_text_screen: 'Dieses Gerät war der große Bildschirm des Spiels.',
            waiting_screen_start: 'Warten, bis der große Bildschirm das Spiel startet...',
            screen_dealing_title: 'Die Karten werden verteilt',
            screen_dealing_sub: 'Alle sehen sich ihre eigene Karte auf dem Handy an.',
            screen_dealing_comp: 'Heute in Red Rock',
            dealing_side_law: 'Das Gesetz',
            dealing_side_outlaw: 'Gesetzlose',
            screen_vote_sub: 'Geht dieses Team auf Mission {num}?',
            screen_mission_sub: 'Alle im Team entscheiden geheim auf dem Handy.',
            screen_decided: '{count} von {total} haben entschieden',
            screen_duel_choose_sub: '{name} hat den Revolver und wählt den Gegner...',
            screen_duel_faceoff_title: 'Auge in Auge',
            screen_duel_faceoff_sub: 'Schießen oder die Waffe senken? Beide entscheiden geheim.',
            screen_boss_title: 'Die letzte Kugel',
            screen_boss_sub: 'Der Bandenboss versucht zu erraten, wer der Marshal ist...',
            law_wins: 'Das Gesetz gewinnt!',
            outlaw_wins: 'Die Gesetzlosen gewinnen!',
            look_screen: 'Schau auf den großen Bildschirm',
            phone_summary_eyebrow: 'Der Tisch von Red Rock',
            phone_watch_hint: 'Verfolge das Spiel auf dem großen Bildschirm. Dein Handy meldet sich, wenn du dran bist.',
            phone_review_card: 'Meine Karte ansehen',
            phone_watch_screen_result: 'Das Ergebnis und die Rollen stehen auf dem großen Bildschirm!',
            phone_boss_aiming_title: 'Der Boss zielt',
            phone_boss_aiming_sub: 'Verfolge die letzte Kugel auf dem großen Bildschirm.',
            phone_duel_title: 'Zeit für ein Duell',
            phone_duel_sub: 'Verfolge das Duell auf dem großen Bildschirm.',
            understood: 'Verstanden',
            phone_desc_law: 'Hilft dem Sheriff, die Missionen zu erfüllen, und findet heraus, wer die Gesetzlosen sind.',
            phone_desc_delegado: 'Kennt die Gesetzlosen von Anfang an, muss aber vorsichtig sein, um nicht aufzufliegen.',
            phone_desc_escrivao: 'Sieht zwei Namen: den echten Marshal und den Fälscher. Muss herausfinden, wem er trauen kann.',
            phone_desc_outlaw: 'Sabotiert die Missionen, ohne aufzufallen, und führt die Bande zum Sieg.',
            phone_desc_boss: 'Führt die Bande an. Gewinnt das Gesetz 3 Missionen, versucht er den Marshal zu erraten und den Sieg zu stehlen.',
            phone_desc_falsificador: 'Gesetzloser, der sich als Autorität ausgibt. Erscheint als möglicher Marshal und wirkt im Duell wie das Gesetz.'
        }
    };

    const PARTY = {
        pt: guiaDoParty('O iPad fica no meio da mesa, à vista de todos, e cada um joga pelo próprio celular.',
            'Como funciona', 'O iPad vira o <strong>telão</strong>: ele mostra a trilha, as votações e os resultados para todo mundo. O telão <strong>não joga</strong> e nunca mostra nada secreto.',
            'Os jogadores', 'Cada um entra pelo <strong>próprio celular</strong>, com o QR code ou com o código da sala. Quem tem o app joga pelo app; quem não tem joga pelo navegador, sem instalar nada. A carta, o voto e a missão ficam no celular.',
            'Tempo', 'A votação dura <strong>1 minuto</strong>: se o tempo acabar, a equipe é aprovada. O Xerife também tem <strong>1 minuto</strong> para montar a equipe: se o tempo acabar, a vez passa e conta como equipe rejeitada. Dá para mudar os dois nas configurações da partida.', ULTIMO.pt),
        en: guiaDoParty('The iPad sits in the middle of the table, where everyone can see it, and each person plays on their own phone.',
            'How it works', 'The iPad becomes the <strong>big screen</strong>: it shows the track, the votes and the results to everyone. The big screen <strong>does not play</strong> and never shows anything secret.',
            'The players', 'Everyone joins from <strong>their own phone</strong>, with the QR code or the room code. If they have the app, they play in the app; if not, they play in the browser, with nothing to install. The card, the vote and the mission stay on the phone.',
            'Time', 'The vote lasts <strong>1 minute</strong>: if time runs out, the team is approved. The Sheriff also has <strong>1 minute</strong> to build the team: if time runs out, the turn passes and it counts as a rejected team. You can change both in the game settings.', ULTIMO.en),
        es: guiaDoParty('El iPad se queda en el centro de la mesa, a la vista de todos, y cada uno juega desde su propio móvil.',
            'Cómo funciona', 'El iPad se convierte en la <strong>pantalla grande</strong>: muestra las misiones, las votaciones y los resultados a todos. La pantalla grande <strong>no juega</strong> y nunca muestra nada secreto.',
            'Los jugadores', 'Cada uno entra desde <strong>su propio móvil</strong>, con el código QR o con el código de la sala. Quien tiene la app juega en la app; quien no la tiene juega en el navegador, sin instalar nada. La carta, el voto y la misión se quedan en el móvil.',
            'Tiempo', 'La votación dura <strong>1 minuto</strong>: si se acaba el tiempo, el equipo queda aprobado. El Sheriff también tiene <strong>1 minuto</strong> para formar el equipo: si se acaba el tiempo, el turno pasa y cuenta como equipo rechazado. Puedes cambiar los dos en los ajustes de la partida.', ULTIMO.es),
        fr: guiaDoParty("L'iPad reste au milieu de la table, à la vue de tous, et chacun joue sur son propre téléphone.",
            'Comment ça marche', "L'iPad devient le <strong>grand écran</strong>\u00a0: il montre les missions, les votes et les résultats à tout le monde. Le grand écran <strong>ne joue pas</strong> et ne montre jamais rien de secret.",
            'Les joueurs', "Chacun rejoint la partie avec <strong>son propre téléphone</strong>, grâce au QR code ou au code du salon. Avec l'app, on joue dans l'app\u00a0; sans l'app, on joue dans le navigateur, sans rien installer. La carte, le vote et la mission restent sur le téléphone.",
            'Temps', "Le vote dure <strong>1 minute</strong>\u00a0: si le temps est écoulé, l'équipe est approuvée. Le Shérif a aussi <strong>1 minute</strong> pour former l'équipe\u00a0: si le temps est écoulé, le tour passe et compte comme une équipe rejetée. Les deux se changent dans les réglages de la partie.", ULTIMO.fr),
        de: guiaDoParty('Das iPad liegt mitten auf dem Tisch, für alle sichtbar, und jeder spielt auf dem eigenen Handy.',
            'So funktioniert es', 'Das iPad wird zum <strong>großen Bildschirm</strong>: Es zeigt allen die Missionen, die Abstimmungen und die Ergebnisse. Der große Bildschirm <strong>spielt nicht mit</strong> und zeigt nie etwas Geheimes.',
            'Die Spieler', 'Alle treten mit dem <strong>eigenen Handy</strong> bei, über den QR-Code oder den Raumcode. Wer die App hat, spielt in der App; alle anderen spielen im Browser, ohne etwas zu installieren. Karte, Stimme und Mission bleiben auf dem Handy.',
            'Zeit', 'Die Abstimmung dauert <strong>1 Minute</strong>: Ist die Zeit um, gilt das Team als angenommen. Auch der Sheriff hat <strong>1 Minute</strong>, um das Team aufzustellen: Ist die Zeit um, ist der Nächste dran und es zählt als abgelehntes Team. Beides lässt sich in den Spieleinstellungen ändern.', ULTIMO.de)
    };

    // As frases do filme, na ordem das cenas (PARTY, em aula.js).
    const FILME = {
        pt: [
            ['O telão', 'Abra <b>saloongame.com.br</b> numa tela grande: TV, tablet ou computador.', 'Cada um entra pelo <b>próprio celular</b>, com o QR&nbsp;code.'],
            ['A partida', 'A carta e o voto ficam no <b>celular</b>: ninguém mais vê.', 'No <b>telão</b>, todo mundo acompanha as votações e as missões.'],
            ['Que tela serve?', 'O celular é <b>pequeno demais</b> para ser o telão.', 'Abra <b>saloongame.com.br</b> num notebook ou tablet, ou baixe no <b>iPad</b>.']
        ],
        en: [
            ['The big screen', 'Open <b>saloongame.com.br</b> on a big screen: TV, tablet or computer.', 'Everyone joins on <b>their own phone</b> with the QR&nbsp;code.'],
            ['The game', 'Your card and vote stay on your <b>phone</b>. No one else sees them.', 'On the <b>big screen</b>, everyone follows the votes and the missions.'],
            ['Which screen works?', 'A phone is <b>too small</b> to be the big screen.', 'Open <b>saloongame.com.br</b> on a laptop or tablet, or get the <b>iPad</b> app.']
        ],
        es: [
            ['La pantalla grande', 'Abre <b>saloongame.com.br</b> en una pantalla grande: TV, tableta u ordenador.', 'Cada uno entra desde <b>su propio móvil</b>, con el código&nbsp;QR.'],
            ['La partida', 'La carta y el voto quedan en el <b>móvil</b>: nadie más los ve.', 'En la <b>pantalla grande</b>, todos siguen las votaciones y las misiones.'],
            ['¿Qué pantalla sirve?', 'El móvil es <b>demasiado pequeño</b> para ser la pantalla grande.', 'Abre <b>saloongame.com.br</b> en un portátil o tableta, o descárgalo en el <b>iPad</b>.']
        ],
        fr: [
            ['Le grand écran', 'Ouvrez <b>saloongame.com.br</b> sur un grand écran\u00a0: télé, tablette ou ordinateur.', 'Chacun rejoint la partie sur <b>son téléphone</b>, avec le QR&nbsp;code.'],
            ['La partie', "La carte et le vote restent sur le <b>téléphone</b>, à l'abri des regards.", 'Sur le <b>grand écran</b>, tous suivent les votes et les missions.'],
            ['Quel écran utiliser\u00a0?', 'Un téléphone est <b>trop petit</b> pour servir de grand écran.', "Ouvrez <b>saloongame.com.br</b> sur ordinateur ou tablette, ou l'app sur <b>iPad</b>."]
        ],
        de: [
            ['Der Bildschirm', 'Öffne <b>saloongame.com.br</b> am Fernseher, Tablet oder Computer.', 'Alle treten mit dem <b>eigenen Handy</b> bei, über den QR-Code.'],
            ['Die Partie', 'Karte und Stimme bleiben geheim auf dem <b>Handy</b>.', 'Abstimmungen und Missionen sehen alle auf dem <b>Bildschirm</b>.'],
            ['Welches Gerät?', 'Ein Handy ist als großer Bildschirm <b>zu klein</b>.', 'Öffne <b>saloongame.com.br</b> am Laptop oder Tablet, oder hol dir die <b>iPad</b>-App.']
        ]
    };

    // No app do iPad, a primeira frase é outra, e não há a cena do "que tela serve".
    const LIGUE = {
        pt: 'Ligue o <b>Modo Party</b>, e este iPad vira o telão da mesa.',
        en: 'Turn on <b>Party Mode</b>, and this iPad becomes the big screen.',
        es: 'Activa el <b>Modo Party</b> y este iPad será la pantalla grande.',
        fr: 'Activez le <b>Mode Party</b>, et cet iPad devient le grand écran.',
        de: 'Schalte den <b>Party-Modus</b> ein: Dieses iPad wird zum Bildschirm.'
    };
    if (noIPad) for (const lang in LIGUE) { FILME[lang][0][1] = LIGUE[lang]; FILME[lang].length = 2; }

    for (const lang in TELAO) {
        const { mode_online_sub, ...resto } = TELAO[lang];
        Object.assign(I18N[lang], resto);
        // No iPhone, que nunca é o telão, a escolha de modo fica como sempre foi.
        // E quem joga num iPad, com outro aparelho de telão, lê "seu iPad avisa".
        if (noIPad) {
            const dica = { phone_watch_hint: resto.phone_watch_hint };
            falaDoIPad(dica, PALAVRAS_DO_IPAD[lang]);
            Object.assign(I18N[lang], dica, { mode_online_sub });
        }
        I18N[lang].tutorials.PARTY = PARTY[lang];
        I18N[lang].aula.expansoes.PARTY = FILME[lang];
    }
})();
