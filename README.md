# Blefe de Mesa

Jogo de cartas para navegador, feito com HTML, CSS, JavaScript e Canvas. É possível jogar offline contra Lore, a IA, ou online em salas de 2 jogadores e em uma mesa de teste para 4 pessoas.

## Como iniciar

### Modo offline

Abra `index.html` em um navegador moderno, escolha um avatar e informe um nickname para continuar como visitante. Depois escolha **Offline**. É possível jogar sem instalar pacotes ou conectar à internet. As vitórias da Lore são sincronizadas depois; as vitórias do jogador nesse modo não contam para o ranking.

### Servidor local e modo online

O modo online precisa do servidor de sinalização. Requer Node.js 20 ou superior:

```sh
npm ci
npm start
```

Abra `http://localhost:10000` nos navegadores ou dispositivos. Na entrada, escolha um avatar e continue com nickname de visitante ou entre na sua conta. Em **Online**, clique em uma sala disponível para entrar ou em uma sala em jogo para assistir. Salas cheias aguardando o início aparecem como **Iniciando**. Espectadores veem as mãos de todos abertas e os eventos posteriores à entrada, sem jogar nem enviar mensagens no chat; eles podem compartilhar as informações fora do jogo. O servidor mantém três mesas competitivas para duas contas e uma mesa casual de teste para quatro pessoas, sem ranking. A partida começa automaticamente cinco segundos após a sala ficar cheia; se alguém sair, a contagem é cancelada. A lista informa a quantidade de conexões ativas.

Os 300 avatares ilustrados combinam dez personagens com 30 estilos e podem ser filtrados por nome. A escolha de visitantes vale enquanto a página estiver aberta; a escolha de contas é salva no perfil e aparece para os demais jogadores na espera e na partida. Os 50 avatares anteriores mantêm seus identificadores.

As salas são hospedadas no mesmo servidor: o ping mostrado é o tempo de ida e volta entre o navegador e esse servidor, não entre jogadores. As jogadas mostram imediatamente o envio e aguardam a confirmação do servidor; uma rejeição ou perda de conexão é informada. Configure `BLEFE_SERVER_REGION=us-ohio` para identificar a região Ohio, EUA, como no serviço Render incluído. Sem uma região reconhecida, a lista informa que ela está indisponível. O servidor local não representa a latência da implantação; a distância e a qualidade da rede também afetam o ping.

### Rank global

O botão **Rank global** exibe até 20 nomes ordenados por vitórias. Para participar, crie uma conta com e-mail, senha e apelido. Ao abrir o link de confirmação enviado por e-mail, você entra automaticamente no navegador em que o link foi aberto; também pode entrar com nickname ou e-mail e senha. O apelido Lore é reservado. Um cadastro ainda não utilizado reserva o nickname por sete dias; depois, entre com o e-mail para concluir o perfil. Contas criadas antes desta versão precisam entrar uma vez com o e-mail para habilitar o login por nickname. As mesas competitivas contam para o ranking quando ambos os jogadores usam contas diferentes; uma desistência ou desconexão dá a vitória ao adversário. Salas casuais não contam. As partidas contra Lore são locais, tanto para contas quanto para visitantes: apenas as vitórias da Lore entram no ranking, após sincronização.

O servidor exige um projeto Supabase com autenticação por e-mail habilitada e um PostgreSQL acessível pelo Session pooler. Configure `SUPABASE_URL`, `SUPABASE_ANON_KEY` (chave publishable ou anon) e `DATABASE_URL` nas variáveis do servidor; localmente, elas também podem ser definidas em `.data/supabase.env`, arquivo ignorado pelo Git. Nunca publique a URL do banco com a senha. Não inclua parâmetros SSL na URL: o servidor usa o certificado público `supabase-ca.crt` para verificar a conexão; se necessário, indique outro certificado com `SUPABASE_CA_FILE`. Na inicialização, cria ou atualiza o esquema privado `blefe`, incluindo avatar e o e-mail necessário para o login por nickname. O servidor encaminha a autenticação ao Supabase sem armazenar senhas. Configure no Supabase Authentication a URL pública do jogo e as URLs de redirecionamento para que o e-mail de confirmação retorne ao site correto. No Render, configure as mesmas variáveis de ambiente no serviço; elas não são incluídas automaticamente na publicação.

Os resultados competitivos são determinados pelo servidor, mas contas múltiplas e partidas combinadas ainda podem manipular o ranking. As vitórias locais da Lore são enviadas pelo dispositivo e não podem ser verificadas contra fraudes. O login fica ativo apenas nesta página; uma sessão expirada exige entrar novamente. Se o banco ou o Supabase estiver indisponível, o ranking informa o erro e os modos casuais continuam disponíveis.

Para validar a sintaxe dos arquivos JavaScript, execute `npm run check`.
Para testar os cards do chat e uma partida online completa, execute `node --test`.

### Aplicativos Android e Windows

Os aplicativos incluem os arquivos do jogo e permitem jogar como visitante sem internet. Contas, ranking e partidas online usam `https://blefe-de-mesa.onrender.com`; a disponibilidade e a latência dependem do servidor e da rede. Os arquivos locais são carregados sob `/assets/` na mesma origem da API; o servidor continua atendendo às demais rotas. A confirmação de e-mail abre no navegador externo: confirme a conta ali e depois entre manualmente no aplicativo.

**Android:** requer JDK 17 e Android SDK com plataforma 35 e Build-Tools 34. No Windows, configure `JAVA_HOME` e `ANDROID_HOME` e execute:

```powershell
cd android
.\gradlew.bat assembleDebug
```

O APK fica em `android/app/build/outputs/apk/debug/app-debug.apk`, usa o identificador `com.matheusportal.blefedemesa` e requer Android 6.0 (API 23) ou superior. É assinado com chave de depuração e serve apenas para testes. Para publicação, gere uma versão release com chave própria protegida e siga as exigências da loja. Em Windows, caminhos com caracteres não ASCII podem exigir `-Pandroid.overridePathCheck=true`; prefira uma pasta sem acentos. O Android WebView deve estar atualizado.

O WebView é dimensionado dentro das áreas disponíveis, sem cobrir as barras de sistema, recortes da tela ou o teclado. A aparência das barras depende do Android e do dispositivo. Após instalar uma nova compilação, confira o encaixe em um aparelho ou emulador, inclusive com navegação por gestos e por três botões, rotação e teclado aberto.

**Windows x64:** requer Node.js 22.12 ou superior para as ferramentas de compilação. Em um Windows x64, execute `npm ci` e `npm run build:windows`. A pasta criada em `dist` contém `Blefe de Mesa.exe` e os arquivos necessários; mantenha-os juntos. O executável é portátil e não possui assinatura de código. Ele pode ser preparado para distribuição via Steam, mas não inclui integração com Steamworks: publicação exige conta, configuração do aplicativo e envio do build pela Steamworks/SteamPipe, além da revisão da Valve.

Para atualizar os aplicativos, distribua uma nova compilação: atualizar a página não substitui os arquivos incluídos. A versão Android requer `versionCode` maior a cada publicação. Mantenha `versionName`, a versão npm, a meta e os parâmetros de cache do HTML sincronizados.

## Regras desta versão

- Cada jogador começa com 5 vidas e 7 cartas sorteadas.
- O baralho tem 42 cartas: 5 de cada um dos 8 animais e 1 de cada carta especial. Cada jogador recebe 7, e as 28 restantes ficam disponíveis na mesa.
- No modo online, um jogador joga por turno e todos os demais adivinham simultaneamente.
- Suas cartas ficam abertas em leque na parte inferior. Passe o mouse para ampliá-las e ler as histórias e efeitos das regras; clique para jogar. Ao adivinhar, a mão se recolhe para o lado. As cartas dos adversários ficam viradas para baixo para os jogadores e abertas para os espectadores.
- O botão **Tutorial visual** na barra superior destaca áreas da mesa e explica as jogadas, os atributos, a sorte, a Troca e as etapas do Coringa. Ele funciona offline e online, pode ser fechado e reaberto e não pausa os cronômetros.
- Na mesa de quatro pessoas, as cartas laterais ficam orientadas para seus jogadores, e cada avatar mantém os indicadores de vida, escudo e sorte.
- A carta jogada fica virada para baixo no centro até o palpite e é revelada no mesmo lugar, sobre a pilha crescente de cartas já reveladas.
- Ao redor da carta central, a seta circular verde marca quem joga; as azuis marcam quem deve adivinhar. Na mesa de quatro, os assentos seguem a ordem dos turnos no sentido horário.
- Vida (vermelho), escudo (azul) e sorte (amarelo) ficam em uma roda segmentada ao redor do avatar de cada jogador; cada atributo tem limite de 5. O cronômetro e a rodada ficam em lados opostos da mesa, e o ícone de sorte aparece próximo à mão durante o palpite.
- As cartas da mão e as escolhas do Coringa podem ser identificadas e acionadas por teclado ou leitor de tela.
- Durante a partida, a marca e a versão atual ficam ocultas e o texto da mesa não pode ser selecionado; o chat continua selecionável.
- As opções de palpite formam um leque de cartas. Ao lado da mesa, o chat exibe eventos do sistema, da conexão e resultados das cartas em cards; no modo offline, funciona como log sem envio de mensagens.
- A mesa ocupa a largura disponível no celular e usa uma resolução de canvas limitada para reduzir o custo de renderização.
- Cada partida sorteia uma das três mesas: verde, azul ou vinho. No online, os dois jogadores veem a mesma mesa.
- As jogadas emitem o mesmo som, sem revelar a identidade da carta antes do palpite; o áudio pode ser desligado. Ganhos e perdas de vida, sorte e escudos são destacados junto aos indicadores dos jogadores.
- No online, a mão adversária permanece no topo, inclusive durante a seleção de cartas do Coringa. Em telas pequenas, a mesa se ajusta à altura disponível; a página pode ser rolada quando necessário.
- Na distribuição inicial, cada jogador pode receber no máximo 3 cartas do mesmo animal. Troca e Coringa são únicas no baralho.
- Cartas bônus são compradas apenas do monte restante das 42 cartas. Quando ele acaba, não surgem cartas novas.
- Cartas jogadas não voltam à mão.
- Leão: um palpite errado causa 2 de dano a quem adivinhou.
- Coelho: um palpite certo dá 1 ponto de sorte a quem adivinhou. Gastar sorte elimina três opções incorretas durante um palpite.
- Vaca: um palpite errado dá 2 cartas extras a quem adivinhou.
- Peixe: ao errar, quem jogou recupera 2 vidas e ganha 1 sorte; ao acertar, nada acontece.
- Tigre: um palpite errado causa 1 de dano.
- Macaco: um palpite errado causa 2 de dano e dá 2 cartas ao adversário; ao acertar, quem adivinhou ganha 2 de sorte.
- Elefante: um palpite errado tira até 2 escudos do adversário; se o escudo ficar zerado após a perda, também tira até 2 vidas. Ao acertar, quem adivinhou ganha 1 escudo.
- Tartaruga: ao errar, quem jogou ganha 2 escudos e 2 de sorte; ao acertar, nada acontece.
- Troca: em erro, as mãos são trocadas automaticamente na rodada. Se for a última carta de quem jogou, a vitória acontece antes da troca. Em acerto, não há troca.
- Coringa: em erro, quem jogou ganha 1 vida e 1 escudo. Clique em até 2 cartas no leque adversário para revelá-las, escolha 1 delas e depois uma carta própria para trocá-las. Se o adversário tiver somente 1 carta, revele essa carta. Se o Coringa for sua última carta, você vence antes da troca.
- Na mesa de quatro pessoas, todos os outros jogadores ativos adivinham simultaneamente. Os efeitos são aplicados na ordem em que os palpites chegam; a Troca é aplicada a cada erro e o Coringa permite uma troca com o primeiro adversário elegível que errar. Na abertura, o maior dado decide; empates no maior valor são novamente sorteados.
- Cada ação online tem limite de 40 segundos. Se o tempo acabar, a ação é escolhida automaticamente.
- Os avisos de resultado aparecem abaixo da mesa; após 2,4 segundos, a próxima jogada começa automaticamente. Ao fim da partida, a mesa mostra o resultado e o botão para jogar novamente.
- Vence quem ficar sem cartas na mão ou deixar a vida do adversário em zero.

## Sobre a IA

A IA do modo offline avalia os efeitos previstos das cartas, considerando vidas, escudos, sorte, tamanho das mãos, cartas restantes e condições de vitória. Ao adivinhar, considera as cartas conhecidas e usa as opções realmente eliminadas pela sorte. Ela também combina padrões da partida atual com estatísticas agregadas das partidas contra jogadores e uma recompensa calculada pelas mudanças de recursos e pela vitória ou derrota. A exploração continua para que a IA possa descobrir estratégias melhores; o aprendizado não garante uma vitória nem melhora em todas as partidas.

As observações anônimas de visitantes e contas são armazenadas no dispositivo e enviadas ao servidor quando há conexão; o envio é repetido ao abrir o jogo, recuperar a conexão e periodicamente. A Lore também usa o modelo global mais recente disponível e as observações ainda pendentes no dispositivo. O servidor guarda contagens e recompensas agregadas no PostgreSQL, calculando as tendências e médias a partir desses totais. Na primeira inicialização com banco configurado, importa o modelo existente em `.data/ai-learning.json` (ou `AI_LEARNING_FILE`), se disponível; depois, o banco é a fonte do modelo global. Sem banco configurado, os eventos continuam pendentes no dispositivo.

Os eventos são identificados individualmente para evitar duplicação ao repetir envios. Eles não incluem apelido ou conta, mas são fornecidos pelo dispositivo e podem ser manipulados. Limpar os dados do navegador, desinstalar o aplicativo ou usar armazenamento indisponível pode apagar dados pendentes; mantenha o jogo aberto ou volte a abri-lo com conexão para sincronizar. Ao abrir o HTML diretamente, a sincronização usa o servidor público do jogo; ao usar o servidor local, usa esse servidor.

## Modo online e implantação

O servidor Node.js também oferece `GET /health`, mesas competitivas e salas casuais de 2 jogadores, uma mesa de teste de 4 jogadores e um jogo autoritativo por WebSocket. Cada jogador recebe apenas a própria mão; espectadores recebem todas as mãos. Não use o modo espectador quando for necessário manter as mãos secretas de todos os participantes.

Para publicar o modo online no Render, use o Blueprint definido em `render.yaml` (serviço Docker). O Render define a variável `PORT` automaticamente. A publicação estática no Netlify continua possível para o modo offline, mas não inclui o matchmaking online sem um servidor de sinalização.

## Ideias para próximas versões

- Mostrar um histórico de jogadas e estatísticas entre partidas.
- Adicionar níveis de dificuldade e uma IA que se adapte ao estilo do jogador.
- Adicionar partidas locais para dois jogadores e opções de acessibilidade.
- Equilibrar os efeitos e permitir configurar as regras antes de iniciar.

## Versionamento e publicação

O projeto é versionado localmente com Git na branch `main` e está conectado ao repositório [MatheusPortal/blefe](https://github.com/MatheusPortal/blefe). Para publicar novas versões no GitHub, autentique o GitHub neste computador e execute `git push -u origin main`.

No navegador, o cabeçalho mostra a versão carregada e, quando há uma versão mais recente publicada, oferece um botão para atualizar a página. A verificação ocorre ao abrir a página, a cada cinco minutos e ao voltar à aba ou recuperar a conexão. Atualizar durante uma partida exige confirmação. Ao abrir o arquivo diretamente, o jogo mostra a versão, mas não consegue verificar atualizações. Nos aplicativos nativos, a atualização depende de uma nova compilação.

Em cada publicação, atualize a versão com `npm version X.Y.Z --no-git-tag-version` e altere em `index.html` o valor da meta `application-version` e o parâmetro `v` dos arquivos CSS e JavaScript para a mesma versão. Isso permite detectar a atualização e carregar os arquivos da nova versão; o teste de versão verifica a consistência.

O jogo também pode ser hospedado no Netlify como site estático para jogar offline: publique a pasta do projeto, usando a raiz como diretório de publicação. Não há etapa de build. O modo online requer o serviço de sinalização descrito acima.
