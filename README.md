# Saloon — com Modo Party + QR Code

Saloon completo (offline + online) com o Modo Party integrado.

## Modos de jogo
- **Offline (Pass & Play)**: um aparelho, passa de mão em mão. Sem cronômetro.
- **Online normal**: cada jogador no seu celular. Sem cronômetro.
- **Modo Party**: ligado nas configurações da sala online. Quem liga vira a "tela"
  (TV/notebook) e mostra o tabuleiro para todos; os jogadores usam o celular como controle.

## Salas abertas
- "Online" abre sempre no "Quem é você?" (o personagem e o nome) e o "Continuar" leva à lista de
  salas (salas.js): busca por nome, país ou código, a bandeira do país do anfitrião e o botão de criar.
- Toda sala nasce fechada (só entra quem tem o código). O anfitrião abre nas configurações
  da partida, e aí ela aparece na lista enquanto espera gente.
- Na sala de espera, o rosto da própria linha (o que tem um lápis) abre o "Quem é você?" para trocar
  o personagem ou o nome. Os outros veem quando a pessoa toca em "Pronto".
- Bandeiras em images/bandeiras (country-flag-icons, licença MIT).

## Modo Party
- Liga nas configurações da partida (ou no botão da sala), e este aparelho vira a tela. Precisa
  de uma tela grande (computador, TV ou tablet; no app, o iPad) e da sala fechada: sala aberta
  e Modo Party não andam juntos. Quem quer um desliga o outro.
- No celular o cartão aparece com "Requer tela maior", e o "i" abre um filme que mostra como é
  e onde abrir (PARTY, em aula.js; as frases ficam no i18n-telao.js).
- Desliga nas mesmas configurações, pela tela: o aparelho entra na lista de jogadores e
  continua mandando na sala.
- A tela mostra: trilha, votação (cronômetro 1 min, auto-aprova), missão (suspense),
  resultados, duelo, fim de jogo (papéis revelados) e adivinhação do Chefe.
- Cronômetros (só no Party): votação 1 min (auto-aprova), Xerife 1min30 (passa a vez).
- A tela é o "juiz": conta votos, processa missões e avança o jogo.

## QR Code / Link de sala
- No Modo Party, a tela mostra um QR code no lobby.
- Escanear (ou abrir saloongame.com.br/#CODIGO) entra direto na sala.
- Funciona para qualquer sala online (com ou sem Party).

## Luzes inteligentes (Tuya)
- laranja = neutro, azul = Lei/sucesso, vermelho = Fora-da-Lei/sabotagem.

## Estrutura
- index.html, app.js (motor + online), screen.js (modo Party), art.js, fx.js,
  i18n.js, style.css, qrcode.js (gerador de QR offline)
- tests/ — 129 verificações do motor
