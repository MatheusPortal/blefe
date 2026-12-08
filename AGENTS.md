# AGENTS.md — Blefe de Mesa

Guia de consulta para agentes. Leia antes de alterar o jogo e atualize ao final de cada mudança relevante.
Idioma do produto, dos textos de interface e das respostas ao usuário: português do Brasil.

## 1. O que existe no jogo

**Blefe de Mesa** é um jogo de cartas de blefe com animais (Leão, Coelho, Vaca, Peixe, Tigre, Macaco, Elefante,
Tartaruga) e cartas especiais (Troca, Coringa). Cada jogador joga uma carta virada e o adversário tenta adivinhar.
Erros e acertos aplicam efeitos de vida, escudo, sorte e cartas (definidos em `CARD_TYPES` no `game.js`).

### Modos
- **Offline**: contra a IA (`ai-policy.js`, adversária "Lore"), sempre local para visitantes e contas. Somente vitórias da Lore são sincronizadas ao ranking; não são verificáveis.
- **Online**: salas por WebSocket (`/matchmaking`) com 2 a 4 jogadores.
  - **Casual**: 4 salas fixas de 4 jogadores, nomes aleatórios (`CASUAL_ROOM_NAMES`), sem ranking.
  - **Competitiva**: 3 salas de 2 jogadores, ranqueadas, nomes aleatórios (`COMPETITIVE_ROOM_NAMES`).
  - **Criada pelo jogador**: nome, 2/3/4 jogadores e opção privada. Privadas têm código de 5 caracteres e não aparecem na lista.
- **Ranking global**: top 20 por vitórias, com avatar; a linha do usuário logado é destacada. Exige conta (Supabase).
- **Contas e avatares**: 300 avatares (`avatars.js`), com busca e IDs originais preservados; perfil em `ranking-client.js`.
- **Chat**, regras em diálogo, som, tema de mesa (6) e verso de carta (5) variados por partida.

### Arquivos
| Arquivo | Função |
|---|---|
| `index.html` | Todas as telas e diálogos; carrega scripts/CSS com `?v=<versão>` |
| `style.css` | Todo o CSS e variáveis de tema |
| `game.js` | Regras, canvas da mesa, cartas, temas (`TABLE_THEMES`), versos (`CARD_BACKS`), setas de turno |
| `online.js` | Cliente online: lista de salas, lobby de espera, criar sala, entrar por código |
| `server.js` | HTTP + WebSocket, salas, partidas, nomes de salas, API de conta/ranking |
| `ranking.js` / `ranking-client.js` | Backend e UI de contas/ranking |
| `avatars.js`, `ai-policy.js`, `version-check.js` | Avatares, IA, checagem de versão |
| `logo.png`, `logo.ico` | Identidade do site e ícone Windows |
| `android/` | WebView Android com arquivos locais e API remota |
| `desktop/` | Aplicativo Electron e empacotamento Windows x64 |
| `tests/*.test.js` | Testes (`node:test`) |

## 2. Identidade visual

Estilo: **escuro, verde-feltro, minimalista, elegante e confortável**. Pouco ruído, muito respiro, um único destaque por tela.

- **Cores** (variáveis em `:root`): `--bg #173d35`, `--panel #18232e`, `--text #f3f5ef`, `--muted #9cabb2`,
  `--lime #c9ef74` (destaque/ação primária), `--mint #78d5aa` (secundário), `--line` (bordas sutis).
  Alerta/ouro: `#e7c967`. Erro: `#ef6c67`. Não introduzir novas cores sem necessidade.
- **Tipografia**: Segoe UI; títulos com `letter-spacing: -.04em`; *eyebrows* em Consolas, caixa alta, tamanho pequeno.
- **Formas**: cantos 10–14px em campos e cartões, 20px em painéis, pílulas para códigos; bordas de 1px com `--line`.
- **Campos**: altura mínima 44–48px, fundo `rgba(5,15,16,.4)`, foco com borda `--lime`.
- **Componentes padrão**: `.primary-button` (lime, ação principal), `.secondary-button` (mint translúcido),
  `.utility-icon` (ícone 38px sem fundo), `.segmented` (escolha curta, ex.: nº de jogadores), `.switch-row` (liga/desliga),
  `.room-list-item` (linha de sala), `.ranking-list` (linhas com posição, avatar, nome, vitórias).
- **Lista de salas**: o texto de cada sala mostra tipo + vagas, ex.: `Casual · 1/4`, `Competitiva · 0/2`.
- **Lobby de espera**: cartão central simples; avatar com anel; spinner lento (4s por volta, 8s com
  `prefers-reduced-motion`).
- **Mesa (canvas)**: mesa e cartas com tamanho da v1.5 (mão 116×160, oponente 94×132, hover ampliado 200×270). Cartas do centro
  compactas (86×122 desktop, 108×154 mobile). Setas de turno no estilo UNO: arcos grossos coloridos com ponta, o turno
  ativo em destaque (lime para jogar, azul para adivinhar). No mobile, a mesa ocupa a largura disponível limitada pela altura
  da tela; o fundo é reutilizado entre quadros e a resolução no desktop é limitada a 1,25×. A marca e a versão atual ficam ocultas
  durante a partida; a mesa não permite selecionar texto, mas o chat continua selecionável. Não aumentar cartas sem pedido explícito.
- **HUD dos jogadores**: posições por assento em `.has-four-players`; não sobrepor cronômetro nem indicador de abertura.
- **Acessibilidade**: `aria-label` em botões só de ícone, `role="status"` nas mensagens, foco visível (`outline` lime).
- **Tutorial visual**: botão na partida, sem pausar cronômetros; destaca as áreas e acompanha as etapas locais do Coringa.
- **Conexão**: ações online exibem envio imediato e confirmação do servidor; o ping depende da rede e da região de hospedagem.
- **Elefante**: remove até 2 escudos; somente se o escudo zerar após essa remoção, remove também até 2 vidas. Manter a regra igual no cliente, no servidor e na avaliação da IA.
- **Peixe e Tartaruga**: em erro, beneficiam quem jogou; em acerto, não têm efeito. O Macaco causa 2 de dano e 2 cartas em erro e dá 2 de sorte a quem acertar.
- **Android**: o contêiner nativo redimensiona o WebView para respeitar barras do sistema, recortes e teclado, inclusive no Android com edge-to-edge.
- **Aprendizado offline**: eventos anônimos ficam em fila no armazenamento local e são sincronizados de forma idempotente para o PostgreSQL; o modelo usa contagens e recompensas agregadas.

## 3. Regras de trabalho

- Sempre preservar ids usados pelo JS ao mexer em HTML (`#refresh-rooms-button`, `#open-create-room`, `#close-online`,
  `#join-code-input`, `#room-private-input`, `input[name="maxPlayers"]`, `#ranking-list`, etc.).
- Arquivos em UTF-8. Não regravar com `Get-Content | Set-Content` (corrompe acentos). Use a ferramenta de edição.
- `tests/render.test.js` e `tests/joker.test.js` extraem trechos de `game.js`/`server.js` por nome de função e rodam em
  `vm`: evite novas globais usadas por essas funções e ajuste os testes ao mudar o desenho.
- Cache do navegador: o `?v=` em `index.html` acompanha a versão.
- Aplicativos usam arquivos locais em `https://blefe-de-mesa.onrender.com/assets/` e API/WebSocket na mesma origem; preservar o offline e o encaminhamento remoto. Link de confirmação de conta abre no navegador externo.
- Sincronizar também `versionName` e incrementar `versionCode` em `android/app/build.gradle`. Aplicativos exigem nova compilação para atualizar; APK debug não é para publicação.
- Builds e limitações de assinatura/publicação estão no README. O build Windows exige Node 22.12+ em Windows x64; servidor continua suportando Node 20+.

## 4. Validação e entrega

1. `node --test (Get-ChildItem tests\*.test.js | % FullName)` (PowerShell) e `npm run check`.
2. Verificação visual no navegador: `$env:PORT=3111; npm start` e abrir `http://localhost:3111`
   (offline: apelido → visitante → Offline; online: bots `ws` em `/matchmaking`).
3. Cada entrega vira **nova versão**: atualizar `package.json`, `package-lock.json` e os `?v=`/meta em `index.html`,
   commitar, criar tag `vX.Y.Z` e `git push origin main --tags`.
4. Mensagem de commit termina com `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`.

## 5. Histórico resumido
- 1.14.1: marca e versão atual ocultas durante a partida; seleção de texto desativada na mesa.
- 1.14.0: efeitos de Peixe, Tartaruga, Elefante e Macaco reformulados no offline, online e na IA.
- 1.13.0: entrada e menu simplificados, senha visível opcional e Lore sempre offline com sincronização de aprendizado e vitórias.
- 1.12.2: WebView Android redimensionado para não ficar atrás das barras do sistema.
- 1.12.1: efeito do Elefante corrigido e área do WebView ajustada às barras do sistema Android.
- 1.12.0: logo do felino no site, aplicativo Android (APK de teste) e pacote Windows portátil com jogo local e API remota.
- 1.11.0: tutorial visual em partida, 300 avatares pesquisáveis, seleção de mãos grandes e confirmação de jogadas online.
- 1.10.1: mesa mobile ampliada, espera e contagem regressiva minimalistas, spinner lento e desenho do canvas otimizado.
- 1.5.0: referência de tamanho de mesa, cartas e hover.
- 1.7.0: salas 2–4, privadas por código, temas e versos novos, spinner corrigido.
- 1.10.0: monte EXTRAS oculto na fase de palpite; animação de troca (Troca e Coringa); na Troca com 3+ jogadores o dono escolhe o alvo em 15 s (fase `swap-target`, timeout aleatório); chat da sala mais largo (340px).
- 1.9.0: mesa mais alta (canvas 1100×720), hover maior, botão Nova partida na barra superior (ordem: nova partida, som, ajuda, sair).
- 1.8.0: formulário/código de sala redesenhados, rank top 20 com avatares, setas estilo UNO, lobby minimalista,
  nomes aleatórios de salas, este guia.
