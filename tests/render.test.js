import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../game.js", import.meta.url), "utf8");
const pileCode = source.slice(source.indexOf("  function drawDiscardPile("), source.indexOf("  function drawCardDetails("));
const geometryCode = source.slice(source.indexOf("  function handCardGeometry("), source.indexOf("  function drawHandCard("));
const roundCode = source.slice(source.indexOf("  function updateRoundIndicator("), source.indexOf("  function renderRoom("));
const hudCode = source.slice(source.indexOf("  function updatePlayerHud("), source.indexOf("  function renderRoom("));
const tableLayoutCode = source.slice(source.indexOf("  function getTableLayout("), source.indexOf("  function drawRoomTable("));
const visualEffectCode = source.slice(source.indexOf("  function drawVisualEffect("), source.indexOf("  function drawExtraDeck("));
const accessibleCardsCode = source.slice(source.indexOf("  function renderAccessibleCards("), source.indexOf("  function renderActions("));
const spectatorHandCode = source.slice(source.indexOf("  function drawSpectatorHand("), source.indexOf("  function drawTableSurface("));
const seatCode = source.slice(source.indexOf("  function roomSeatPosition("), source.indexOf("  function drawTurnArrows("));
const roomPlayersCode = source.slice(source.indexOf("  function getRoomPlayer("), source.indexOf("  function updateRoundIndicator("));
const arrowCode = source.slice(source.indexOf("  function drawTurnArrows("), source.indexOf("  function drawRoomTable("));
const roomHandCode = source.slice(source.indexOf("  function drawRoomHand("), source.indexOf("  function drawSpectatorHand("));
const opponentHitCode = source.slice(source.indexOf("  function getRevealedOpponentLayouts("), source.indexOf("  function getOpponentCardLayouts("));

test("modo de partida é ativado offline e online e removido ao voltar ao menu", () => {
  const code = source.slice(source.indexOf("  function showGameView()"), source.indexOf("  function startOfflineGame()"));
  for (const role of [null, "room"]) {
    const classes = new Set();
    const classList = {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
      toggle(name, enabled) { if (enabled) classes.add(name); else classes.delete(name); }
    };
    const context = {
      document: { body: { classList } },
      window: { cancelAnimationFrame() {} },
      clearGameTimers() {}, mainMenu: {}, gameShell: {}, leaveGameButton: {}, restartButton: {},
      tutorialButton: { setAttribute() {} }, tutorial: {}, spectatorIndicator: {},
      onlineRole: role, cardFlightFrame: null, resultAnimationFrame: null
    };
    const views = vm.runInNewContext(`${code}\n({ showGameView, showMenuView })`, context);
    views.showGameView();
    assert.equal(context.gameShell.hidden, false);
    assert.equal(classes.has("game-mode"), true);
    assert.equal(classes.has("online-mode"), Boolean(role));
    views.showMenuView();
    assert.equal(context.gameShell.hidden, true);
    assert.equal(classes.has("game-mode"), false);
    assert.equal(classes.has("online-mode"), false);
  }
});

test("fundo da mesa é reutilizado e atualizado ao mudar tema ou resolução", () => {
  const code = source.slice(source.indexOf("  function drawTableSurface("), source.indexOf("  function paintTableSurface("));
  const painted = [];
  const images = [];
  const canvas = { width: 1100, height: 720 };
  const state = { tableTheme: 0 };
  const roomState = { tableTheme: 1 };
  const scope = {
    canvas, state, roomState, onlineRole: null, canvasWidth: 1100, canvasHeight: 720, canvasPixelRatio: 1,
    document: { createElement: () => ({ getContext: () => ({ setTransform() {} }) }) },
    paintTableSurface: (_ctx, theme) => painted.push(theme)
  };
  const draw = vm.runInNewContext(`let tableSurfaceCache = null;\n${code}\ndrawTableSurface`, scope);
  const ctx = { drawImage: (...args) => images.push(args) };
  draw(ctx);
  draw(ctx);
  assert.deepEqual(painted, [0]);
  assert.equal(images[0][0], images[1][0]);
  scope.onlineRole = "room";
  draw(ctx);
  assert.deepEqual(painted, [0, 1]);
  canvas.width = 1375;
  canvas.height = 900;
  scope.canvasPixelRatio = 1.25;
  draw(ctx);
  assert.deepEqual(painted, [0, 1, 1]);
  assert.notEqual(images[2][0], images[3][0]);
});

test("resolução do canvas limita o custo em telas de alta densidade", () => {
  const code = source.slice(source.indexOf("  function resizeCanvasForViewport("), source.indexOf("  const tutorialSteps = ["));
  const canvas = {};
  const transforms = [];
  const scope = {
    window: { innerWidth: 1200, devicePixelRatio: 2 },
    MOBILE_CANVAS_WIDTH: 780, MOBILE_CANVAS_HEIGHT: 1520,
    canvas, context: { setTransform: (...args) => transforms.push(args) },
    state: null, roomState: null
  };
  const resize = vm.runInNewContext(`let canvasWidth = 1100, canvasHeight = 720, canvasPixelRatio = 1;\n${code}\nresizeCanvasForViewport`, scope);
  resize();
  assert.deepEqual([canvas.width, canvas.height], [1375, 900]);
  assert.equal(transforms.at(-1)[0], 1.25);
  scope.window.innerWidth = 390;
  resize();
  assert.deepEqual([canvas.width, canvas.height], [780, 1520]);
  assert.equal(transforms.at(-1)[0], 1);
});

test("mãos grandes mantêm cada carta selecionável nos dois sentidos", () => {
  const sizing = source.slice(source.indexOf("  function handSize("), source.indexOf("  function drawRoomHand("));
  const roomLayout = source.slice(source.indexOf("  function getRoomCardLayouts("), source.indexOf("  function handSize("));
  const offlineLayout = source.slice(source.indexOf("  function getPlayerCardLayouts("), source.indexOf("  function drawPlayerHand("));
  const hitCode = source.slice(source.indexOf("  function getCardAtPointer("), source.indexOf("  function getOpponentCardAtPointer("));
  for (const mobile of [false, true]) {
    for (const room of [false, true]) {
      for (const count of [24, 42]) {
        const state = { phase: "player-play", players: { player: { hand: Array(count).fill("leao") } } };
        const scope = {
          state, roomState: room ? {} : null, onlineRole: room ? "room" : null,
          canvasWidth: mobile ? 780 : 1100, canvasHeight: mobile ? 1520 : 720,
          canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: mobile ? 780 : 1100, height: mobile ? 1520 : 720 }) },
          isMobileCanvas: () => mobile, cardWidth: () => 116, cardHeight: () => 160,
          getRoomPlayer: () => ({ hand: state.players.player.hand }),
          hoverCard: -1, hoverProgress: 1,
          handCardGeometry: (layout) => ({ ...layout, width: 200, height: 270 })
        };
        const api = vm.runInNewContext(`${sizing}\n${roomLayout}\n${offlineLayout}\n${hitCode}\n({getRoomCardLayouts, getPlayerCardLayouts, getCardAtPointer})`, scope);
        const layouts = room ? api.getRoomCardLayouts(state.players.player.hand) : api.getPlayerCardLayouts();
        assert.ok(layouts[0].width < 116);
        assert.ok(layouts.at(-1).x - layouts[0].x >= (mobile ? 600 : 720));
        for (const layout of [...layouts, ...layouts.slice().reverse()]) {
          assert.equal(api.getCardAtPointer({ clientX: layout.x, clientY: layout.y }), layout.index);
          scope.hoverCard = layout.index;
        }
      }
    }
  }
});

test("tutorial acompanha as etapas do Coringa sem interromper a partida", () => {
  const code = source.slice(source.indexOf("  const tutorialSteps = ["), source.indexOf('  tutorialButton.addEventListener("click"'));
  const elements = () => ({ textContent: "", disabled: false, style: {} });
  const scope = {
    tutorial: { hidden: false }, tutorialFocus: elements(), tutorialStep: elements(),
    tutorialTitle: elements(), tutorialText: elements(), tutorialPrevious: elements(), tutorialNext: elements(),
    state: null, onlineRole: "room",
    roomState: { you: "a", phase: "joker-reveal", jokerSelection: { ownerId: "a", targetId: "b", stage: "reveal" } },
    isMobileCanvas: () => false, getRoomOpponents: () => [{ id: "b" }]
  };
  const update = vm.runInNewContext(`let tutorialIndex = 0, tutorialPhase = "";\n${code}\nupdateTutorial`, scope);
  update();
  assert.equal(scope.tutorialTitle.textContent, "Coringa · revele");
  scope.roomState.jokerSelection.stage = "select";
  update();
  assert.equal(scope.tutorialTitle.textContent, "Coringa · escolha");
  scope.roomState.jokerSelection.stage = "swap";
  update();
  assert.equal(scope.tutorialTitle.textContent, "Coringa · troque");
  scope.onlineRole = null;
  scope.roomState = null;
  scope.state = { phase: "player-joker-select", pendingJokerReveal: { stage: "reveal" } };
  update();
  assert.equal(scope.tutorialTitle.textContent, "Coringa · revele");
});

test("ícone de som alterna estado e nome acessível", () => {
  const code = source.slice(source.indexOf('  soundToggle.addEventListener("click"'), source.indexOf('  window.addEventListener("pointerdown"'));
  const attributes = {};
  const soundToggle = {
    addEventListener(_type, handler) { this.click = handler; },
    setAttribute(name, value) { attributes[name] = value; }
  };
  vm.runInNewContext(`let soundEnabled = true; let audioOutput = null;\n${code}`, {
    soundToggle, prepareAudio() {}, startBackgroundMusic() {}, stopBackgroundMusic() {}
  });
  soundToggle.click();
  assert.equal(attributes["aria-pressed"], "false");
  assert.equal(attributes["aria-label"], "Ligar som");
  assert.equal(soundToggle.title, "Ligar som");
  soundToggle.click();
  assert.equal(attributes["aria-pressed"], "true");
  assert.equal(attributes["aria-label"], "Desligar som");
  assert.equal(soundToggle.title, "Desligar som");
});

test("carta jogada permanece no centro ao ser revelada, sobre a pilha", () => {
  for (const mobile of [false, true]) {
    const calls = [];
    const drawPile = vm.runInNewContext(`${pileCode}\ndrawDiscardPile`, {
      isMobileCanvas: () => mobile,
      cardFlight: null,
      drawCard: (_ctx, x, y, card, width, height) => calls.push({ x, y, card, width, height })
    });

    const x = mobile ? 390 : 550;
    const y = mobile ? 650 : 326;
    drawPile(null, x, y, ["leao", "vaca"], true);
    const hidden = calls.at(-1);
    assert.equal(hidden.card, null);
    assert.equal(hidden.x + hidden.width / 2, x);
    assert.equal(hidden.y + hidden.height / 2, y);
    assert.deepEqual(calls.map((call) => call.card), ["leao", "vaca", null]);

    calls.length = 0;
    drawPile(null, x, y, ["leao", "vaca", "peixe"], false);
    const revealed = calls.at(-1);
    assert.equal(revealed.card, "peixe");
    assert.equal(revealed.x, hidden.x);
    assert.equal(revealed.y, hidden.y);
    assert.deepEqual(calls.map((call) => call.card), ["leao", "vaca", "peixe"]);
  }
});

test("setas circulares destacam quem joga ou adivinha ao redor da carta", () => {
  for (const mobile of [false, true]) {
    const players = ["a", "b", "c", "d"].map((id) => ({ id }));
    const roomState = { phase: "play", turnPlayerId: "c" };
    const arcs = [];
    const ctx = {
      save() {}, restore() {}, beginPath() {}, stroke() {}, fill() {}, closePath() {}, moveTo() {}, lineTo() {},
      arc(...args) { arcs.push(args); }
    };
    const draw = vm.runInNewContext(`${arrowCode}\ndrawTurnArrows`, {
      roomState, onlineRole: "room", getRoomPlayer: () => players[0],
      getRoomOpponents: () => players.slice(1), isMobileCanvas: () => mobile,
      canvasWidth: mobile ? 780 : 1100
    });
    draw(ctx);
    assert.equal(arcs.length, 5);
    assert.equal(arcs[0][0], mobile ? 390 : 550);
    assert.equal(arcs[0][1], mobile ? 650 : 356);
    assert.equal(arcs[0][2], mobile ? 122 : 98);
    arcs.length = 0;
    roomState.phase = "guess";
    draw(ctx);
    assert.equal(arcs.length, 7);
    arcs.length = 0;
    roomState.phase = "finished";
    draw(ctx);
    assert.equal(arcs.length, 0);
  }
});

test("assentos de quatro jogadores seguem a ordem dos turnos no sentido horário", () => {
  const roomState = {
    spectator: false, you: "b",
    players: ["a", "b", "c", "d"].map((id) => ({ id }))
  };
  const opponents = vm.runInNewContext(`${roomPlayersCode}\ngetRoomOpponents`, { roomState });
  assert.deepEqual(Array.from(opponents(), (player) => player.id), ["d", "a", "c"]);
  roomState.spectator = true;
  assert.deepEqual(Array.from(opponents(), (player) => player.id), ["c", "d", "b"]);
  roomState.players = roomState.players.slice(0, 2);
  assert.deepEqual(Array.from(opponents(), (player) => player.id), ["b"]);
});

test("mão recolhida mantém distância do avatar mesmo com muitas cartas", () => {
  for (const mobile of [false, true]) {
    for (const count of [7, 42]) {
      const cards = [];
      const draw = vm.runInNewContext(`${roomHandCode}\ndrawRoomHand`, {
        roomState: { spectator: false, phase: "guess" },
        isMobileCanvas: () => mobile,
        drawCard: (_ctx, x, y, _type, width, height) => cards.push({ x, y, width, height })
      });
      draw(null, Array(count).fill("leao"));
      assert.equal(cards.length, count);
      assert.ok(cards[0].x > (mobile ? 148.2 : 173.5));
      assert.ok(cards.at(-1).x + cards.at(-1).width <= (mobile ? 262 : 277));
    }
  }
});

test("espectador vê cartas abertas sem sobreposição em cada posição", () => {
  for (const mobile of [false, true]) {
    const calls = [];
    const draw = vm.runInNewContext(`${seatCode}\n${spectatorHandCode}\ndrawSpectatorHand`, {
      isMobileCanvas: () => mobile,
      canvasWidth: mobile ? 780 : 1100,
      drawCard: (_ctx, x, y, card, width, height, angle) => calls.push({
        x: x + width / 2 - (angle ? height : width) / 2,
        y: y + height / 2 - (angle ? width : height) / 2,
        card, width: angle ? height : width, height: angle ? width : height, angle
      })
    });
    for (let seat = 0; seat < 4; seat += 1) {
      calls.length = 0;
      draw(null, ["leao", "coelho", "vaca", "peixe", "tigre", "macaco", "elefante"], seat);
      assert.equal(calls.length, 7);
      assert.ok(calls.every((card) => card.card));
      assert.ok(calls.every((card) => card.angle === (seat === 2 ? Math.PI / 2 : seat === 3 ? -Math.PI / 2 : 0)));
      for (let i = 0; i < calls.length; i += 1) {
        for (let j = i + 1; j < calls.length; j += 1) {
          const a = calls[i], b = calls[j];
          assert.ok(a.x + a.width <= b.x || b.x + b.width <= a.x
            || a.y + a.height <= b.y || b.y + b.height <= a.y);
        }
      }
    }
  }
});

test("seleção do Coringa reconhece a área girada de cartas laterais", () => {
  const hit = vm.runInNewContext(`${opponentHitCode}\nopponentCardAtPoint`, {
    canvasWidth: 1100, isMobileCanvas: () => false, hoverOpponentCard: -1
  });
  const layout = [{ index: 0, x: 100, y: 300, width: 80, height: 112, angle: -Math.PI / 2 }];
  const selection = { stage: "reveal", selectedIndices: [] };
  assert.equal(hit(150, 300, layout, selection), 0);
  assert.equal(hit(100, 350, layout, selection), -1);
});

test("indicador mostra somente a abertura ou a rodada atual", () => {
  const roundLabel = {};
  const roundValue = {};
  const indicator = { setAttribute(_name, value) { this.label = value; } };
  const update = vm.runInNewContext(`${roundCode}\nupdateRoundIndicator`, {
    roundLabel, roundValue, roundIndicator: indicator
  });
  update(1, true);
  assert.equal(roundLabel.textContent, "Abertura");
  assert.equal(roundValue.hidden, true);
  assert.equal(indicator.label, "Abertura");
  update(2, false);
  assert.equal(roundLabel.textContent, "Rodada");
  assert.equal(roundValue.textContent, "2");
  assert.equal(roundValue.hidden, false);
  assert.equal(indicator.label, "Rodada 2");
});

test("monte extra e palpites preservam as laterais e não ficam sob os dados", () => {
  const layoutFor = vm.runInNewContext(`${tableLayoutCode}\ngetTableLayout`);
  const overlap = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x
    && a.y < b.y + b.height && a.y + a.height > b.y;
  for (const [mobile, width] of [[false, 1100], [true, 780]]) {
    const layout = layoutFor(mobile);
    const extra = { ...layout.extra, width: layout.extra.width + 14, height: layout.extra.height + 14 };
    const guesses = [layout.guesses.player, layout.guesses.opponent]
      .map((position) => ({ ...position, width: layout.guesses.width, height: layout.guesses.height }));
    const dice = [layout.dice.player, layout.dice.opponent]
      .map((position) => ({ x: position.x - 36, y: position.y - 36, width: 72, height: 72 }));
    for (const card of [extra, ...guesses]) {
      assert.ok(card.x >= width * .18 && card.x + card.width <= width * .82);
      for (const die of dice) assert.equal(overlap(card, die), false);
    }
    assert.ok(extra.y + extra.height < (mobile ? 860 : 431));
    for (const guess of guesses) assert.equal(overlap(extra, guess), false);
    assert.equal(overlap(guesses[0], guesses[1]), false);
  }
});

test("HUD mostra cinco segmentos por atributo e descreve os valores para leitores de tela", () => {
  const elements = Object.fromEntries([".hud-avatar", ...["hp", "shields", "luck"].map((stat) => `[data-stat="${stat}"]`)]
    .map((selector) => [selector, { textContent: "", setAttribute(_name, value) { this.dashes = value; } }]));
  const hud = {
    querySelector: (selector) => elements[selector],
    classList: { toggle(name, active) { if (name === "is-active") hud.active = active; } },
    setAttribute(_name, value) { this.label = value; }
  };
  const update = vm.runInNewContext(`${hudCode}\nupdatePlayerHud`);
  update(hud, { nickname: "Bia", hp: 4, shields: 2, luck: 1 }, true);
  assert.equal(hud.hidden, false);
  assert.equal(elements[".hud-avatar"].textContent, "B");
  assert.equal(hud.active, true);
  assert.match(hud.label, /Bia: vida 4 de 5, escudo 2 de 5, sorte 1 de 5/);
  for (const [stat, expected] of [["hp", 4], ["shields", 2], ["luck", 1]]) {
    assert.equal(elements[`[data-stat="${stat}"]`].dashes.split("16 4").length - 1, expected);
  }
  update(hud, { name: "Nina", hp: 0, shields: 5, luck: 3 }, false);
  assert.equal(elements[".hud-avatar"].textContent, "N");
  assert.equal(elements['[data-stat="hp"]'].dashes.split("16 4").length - 1, 0);
  assert.equal(elements['[data-stat="shields"]'].dashes.split("16 4").length - 1, 5);
  assert.equal(hud.active, false);
  update(hud, null, false);
  assert.equal(hud.hidden, true);
});

test("cartas acessíveis permitem jogar e completar a escolha do Coringa sem revelar cartas ocultas", () => {
  class Element {
    constructor() { this.children = []; this.attributes = {}; }
    setAttribute(name, value) { this.attributes[name] = value; }
    append(child) { this.children.push(child); }
    replaceChildren() { this.children = []; }
    addEventListener(_type, callback) { this.click = callback; }
    contains() { return false; }
  }
  const accessibleCards = new Element();
  const state = {
    phase: "player-play",
    players: { player: { hand: ["leao", "vaca"] }, ai: { hand: ["peixe", "vaca"] } }
  };
  const actions = [];
  const context = {
    accessibleCards,
    document: { activeElement: null, createElement: () => new Element() },
    canvas: {},
    state, onlineRole: null, roomState: null, roomSession: null,
    CARDS: {
      leao: { name: "Leão", effect: "Efeito do leão" },
      vaca: { name: "Vaca", effect: "Efeito da vaca" },
      peixe: { name: "Peixe", effect: "Efeito do peixe" }
    },
    playCard: (player, card) => actions.push([player, card]),
    submitJokerReveal: (index) => actions.push(["joker", index])
  };
  const render = vm.runInNewContext(`let accessibleCardsKey = "";\n${accessibleCardsCode}\nrenderAccessibleCards`, context);
  render();
  assert.match(accessibleCards.children[0].children[0].attributes["aria-label"], /Leão.*Efeito do leão/);
  accessibleCards.children[0].children[1].click();
  assert.deepEqual(actions.pop(), ["player", "vaca"]);

  state.phase = "player-joker-select";
  state.pendingJokerReveal = { target: "ai", stage: "reveal", selectedIndices: [0], revealedCards: ["peixe"] };
  render();
  const opponent = accessibleCards.children[1].children;
  assert.equal(opponent[0].disabled, true);
  assert.match(opponent[0].attributes["aria-label"], /Peixe/);
  assert.match(opponent[1].attributes["aria-label"], /virada/);
  assert.doesNotMatch(opponent[1].attributes["aria-label"], /Vaca/);
  opponent[1].click();
  assert.deepEqual(actions.pop(), ["joker", 1]);

  state.pendingJokerReveal.stage = "swap";
  render();
  accessibleCards.children[0].children[0].click();
  assert.deepEqual(actions.pop(), ["joker", 0]);

  context.onlineRole = "room";
  context.roomState = {
    you: "a", turnPlayerId: "a", phase: "play",
    players: [{ id: "a", hand: ["leao", "vaca"] }, { id: "b", handCount: 2 }]
  };
  context.getRoomPlayer = () => context.roomState.players[0];
  context.playRoomCard = (index) => actions.push(["play", index]);
  context.roomSession = { sendAction: (action) => actions.push(action) };
  render();
  accessibleCards.children[0].children[1].click();
  assert.deepEqual(actions.pop(), ["play", 1]);
  context.roomState.phase = "joker-select";
  context.roomState.jokerSelection = { ownerId: "a", targetId: "b", stage: "select", selectedIndices: [1], cards: ["peixe"] };
  render();
  assert.match(accessibleCards.children[1].children[0].attributes["aria-label"], /Peixe/);
  accessibleCards.children[1].children[0].click();
  assert.equal(actions.pop().action, "joker-pick");
});

test("revelação não desenha círculo ou exclamação, mas troca mantém animação", () => {
  const calls = [];
  const ctx = new Proxy({}, {
    get(_target, key) { return (...args) => calls.push([key, ...args]); },
    set() { return true; }
  });
  const state = { visualEffect: { kind: "reveal", correct: false }, visualEffectStartedAt: 0 };
  const draw = vm.runInNewContext(`${visualEffectCode}\ndrawVisualEffect`, {
    state, performance: { now: () => 500 }, isMobileCanvas: () => false, canvasWidth: 1100,
    roundRect() {}
  });
  draw(ctx);
  assert.ok(!calls.some(([method]) => method === "ellipse" || method === "fillText"));
  state.visualEffect.kind = "swap";
  draw(ctx);
  assert.ok(calls.some(([method, text]) => method === "fillText" && text === "MÃOS TROCADAS"));
});
