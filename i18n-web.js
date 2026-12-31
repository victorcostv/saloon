// ════════════════════════════════════════════
// SALOON — textos que só o site usa
// ════════════════════════════════════════════
// Carregado depois do i18n-telao.js. No app o telão do Modo Party é o iPad;
// aqui é qualquer tela grande que esteja à vista: TV, computador ou tablet.

(function () {
    const SITE = {
        pt: {
            app_store_link: 'Baixar o Saloon na App Store',
            mode_online_sub: 'Cada um no seu celular, ou com uma TV de telão',
            party_btn_sub: 'Usar como telão',
            party_confirm_text: 'Este aparelho vira o telão e sai da lista de jogadores. Quem for jogar entra pelo próprio celular.',
            party_confirm_text_local: 'Este aparelho vira o telão e não joga. Cada um entra pelo próprio celular, com o QR code.'
        },
        en: {
            app_store_link: 'Get Saloon on the App Store',
            mode_online_sub: 'Everyone on their own phone, or with a TV as the big screen',
            party_btn_sub: 'Use as big screen',
            party_confirm_text: 'This device becomes the big screen and leaves the player list. Everyone plays on their own phone.',
            party_confirm_text_local: 'This device becomes the big screen and does not play. Everyone joins from their own phone with the QR code.'
        },
        es: {
            app_store_link: 'Descargar Saloon en la App Store',
            mode_online_sub: 'Cada uno en su móvil, o con una TV como pantalla grande',
            party_btn_sub: 'Usar como pantalla',
            party_confirm_text: 'Este dispositivo se convierte en la pantalla grande y sale de la lista de jugadores. Cada jugador entra desde su propio móvil.',
            party_confirm_text_local: 'Este dispositivo se convierte en la pantalla grande y no juega. Cada uno entra desde su propio móvil, con el código QR.'
        },
        fr: {
            app_store_link: 'Télécharger Saloon dans l\'App Store',
            mode_online_sub: 'Chacun sur son téléphone, ou avec une télé comme grand écran',
            party_btn_sub: 'Utiliser comme écran',
            party_confirm_text: 'Cet appareil devient le grand écran et quitte la liste des joueurs. Chacun rejoint la partie avec son propre téléphone.',
            party_confirm_text_local: 'Cet appareil devient le grand écran et ne joue pas. Chacun rejoint la partie avec son propre téléphone, grâce au QR code.'
        },
        de: {
            app_store_link: 'Saloon im App Store laden',
            mode_online_sub: 'Jeder am eigenen Handy, oder mit einem Fernseher als Bildschirm',
            party_btn_sub: 'Als Bildschirm nutzen',
            party_confirm_text: 'Dieses Gerät wird zum großen Bildschirm und verlässt die Spielerliste. Alle spielen auf dem eigenen Handy mit.',
            party_confirm_text_local: 'Dieses Gerät wird zum großen Bildschirm und spielt nicht mit. Alle treten mit dem eigenen Handy über den QR-Code bei.'
        }
    };
    // O "i" do Modo Party.
    const PARTY = {
        pt: guiaDoParty('Uma TV, um computador ou um tablet fica à vista de todos, e cada um joga pelo próprio celular.',
            'Como funciona', 'O aparelho que liga o Modo Party vira o <strong>telão</strong>: ele mostra a trilha, as votações e os resultados para todo mundo. O telão <strong>não joga</strong> e nunca mostra nada secreto.',
            'Os jogadores', 'Cada um entra pelo <strong>próprio celular</strong>, com o QR code ou com o código da sala, sem instalar nada. A carta, o voto e a missão ficam no celular.',
            'Tempo', 'A votação dura <strong>1 minuto</strong>: se o tempo acabar, a equipe é aprovada. O Xerife também tem <strong>1 minuto</strong> para montar a equipe: se o tempo acabar, a vez passa e conta como equipe rejeitada. Dá para mudar os dois nas configurações da partida.', QUE_TELA_SERVE.pt),
        en: guiaDoParty('A TV, a computer or a tablet sits where everyone can see it, and each person plays on their own phone.',
            'How it works', 'The device that turns on Party Mode becomes the <strong>big screen</strong>: it shows the track, the votes and the results to everyone. The big screen <strong>does not play</strong> and never shows anything secret.',
            'The players', 'Everyone joins from <strong>their own phone</strong>, with the QR code or the room code, with nothing to install. The card, the vote and the mission stay on the phone.',
            'Time', 'The vote lasts <strong>1 minute</strong>: if time runs out, the team is approved. The Sheriff also has <strong>1 minute</strong> to build the team: if time runs out, the turn passes and it counts as a rejected team. You can change both in the game settings.', QUE_TELA_SERVE.en),
        es: guiaDoParty('Una TV, un ordenador o una tableta queda a la vista de todos, y cada uno juega desde su propio móvil.',
            'Cómo funciona', 'El dispositivo que activa el Modo Party se convierte en la <strong>pantalla grande</strong>: muestra las misiones, las votaciones y los resultados a todos. La pantalla grande <strong>no juega</strong> y nunca muestra nada secreto.',
            'Los jugadores', 'Cada uno entra desde <strong>su propio móvil</strong>, con el código QR o con el código de la sala, sin instalar nada. La carta, el voto y la misión se quedan en el móvil.',
            'Tiempo', 'La votación dura <strong>1 minuto</strong>: si se acaba el tiempo, el equipo queda aprobado. El Sheriff también tiene <strong>1 minuto</strong> para formar el equipo: si se acaba el tiempo, el turno pasa y cuenta como equipo rechazado. Puedes cambiar los dos en los ajustes de la partida.', QUE_TELA_SERVE.es),
        fr: guiaDoParty('Une télé, un ordinateur ou une tablette reste à la vue de tous, et chacun joue sur son propre téléphone.',
            'Comment ça marche', "L'appareil qui active le Mode Party devient le <strong>grand écran</strong>\u00a0: il montre les missions, les votes et les résultats à tout le monde. Le grand écran <strong>ne joue pas</strong> et ne montre jamais rien de secret.",
            'Les joueurs', "Chacun rejoint la partie avec <strong>son propre téléphone</strong>, grâce au QR code ou au code du salon, sans rien installer. La carte, le vote et la mission restent sur le téléphone.",
            'Temps', "Le vote dure <strong>1 minute</strong>\u00a0: si le temps est écoulé, l'équipe est approuvée. Le Shérif a aussi <strong>1 minute</strong> pour former l'équipe\u00a0: si le temps est écoulé, le tour passe et compte comme une équipe rejetée. Les deux se changent dans les réglages de la partie.", QUE_TELA_SERVE.fr),
        de: guiaDoParty('Ein Fernseher, ein Computer oder ein Tablet steht für alle sichtbar, und jeder spielt auf dem eigenen Handy.',
            'So funktioniert es', 'Das Gerät, das den Party-Modus einschaltet, wird zum <strong>großen Bildschirm</strong>: Es zeigt allen die Missionen, die Abstimmungen und die Ergebnisse. Der große Bildschirm <strong>spielt nicht mit</strong> und zeigt nie etwas Geheimes.',
            'Die Spieler', 'Alle treten mit dem <strong>eigenen Handy</strong> bei, über den QR-Code oder den Raumcode, ohne etwas zu installieren. Karte, Stimme und Mission bleiben auf dem Handy.',
            'Zeit', 'Die Abstimmung dauert <strong>1 Minute</strong>: Ist die Zeit um, gilt das Team als angenommen. Auch der Sheriff hat <strong>1 Minute</strong>, um das Team aufzustellen: Ist die Zeit um, ist der Nächste dran und es zählt als abgelehntes Team. Beides lässt sich in den Spieleinstellungen ändern.', QUE_TELA_SERVE.de)
    };
    for (const lang in SITE) {
        Object.assign(I18N[lang], SITE[lang]);
        I18N[lang].tutorials.PARTY = PARTY[lang];
    }
})();
