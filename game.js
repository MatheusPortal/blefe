(() => {
  "use strict";

  const CARD_TYPES = ["leao", "coelho", "vaca", "peixe", "tigre", "macaco", "elefante", "tartaruga", "troca", "coringa"];
  const SPECIAL_CARDS = ["troca", "coringa"];
  const COMMON_CARDS = CARD_TYPES.filter((type) => !SPECIAL_CARDS.includes(type));
  const COMMON_CARD_COUNTS = {
    leao: 5,
    coelho: 5,
    vaca: 5,
    peixe: 5,
    tigre: 5,
    macaco: 5,
    elefante: 5,
    tartaruga: 5
  };
  const COMMON_DECK_SIZE = Object.values(COMMON_CARD_COUNTS).reduce((sum, count) => sum + count, 0);
  const AI = window.BlefeAI;
  const DECK_SIZE = COMMON_DECK_SIZE + SPECIAL_CARDS.length;
  const INITIAL_HAND_SIZE = 7;
  const MAX_INITIAL_CARDS_PER_SPECIES = 3;
  const MAX_LUCK = 5;
  const AI_NAME = "Lore";
  const LUCK_ELIMINATIONS = 3;
  const CARDS = {
    leao: { name: "Leão", emoji: "🦁", color: "#e9a16f", effect: "Erro — adversário: −2 vidas, +1 carta; quem jogou: +1 sorte." },
    coelho: { name: "Coelho", emoji: "🐇", color: "#bd9bfa", effect: "Erro — adversário: +3 cartas; quem jogou: +2 sorte. Acerto — quem adivinhou: +1 sorte." },
    vaca: { name: "Vaca", emoji: "🐄", color: "#f0d477", effect: "Erro — adversário: +2 cartas; quem jogou: +2 escudos. Acerto — quem adivinhou: +1 sorte." },
    peixe: { name: "Peixe", emoji: "🐟", color: "#7ec9e8", effect: "Erro — adversário: +2 cartas, −3 escudos; quem jogou: +1 sorte, +1 vida. Acerto — quem adivinhou: +1 vida." },
    tigre: { name: "Tigre", emoji: "🐅", color: "#ec8b51", effect: "Erro — adversário: −1 vida, +2 cartas. Acerto — quem adivinhou: +1 vida ou, se cheia, +1 escudo." },
    macaco: { name: "Macaco", emoji: "🐒", color: "#c49668", effect: "Erro — adversário: −3 de dano, +1 carta; quem jogou: +2 escudos. Acerto — quem adivinhou: +1 sorte." },
    elefante: { name: "Elefante", emoji: "🐘", color: "#91a8b8", effect: "Erro — adversário: −2 escudos; se ficar sem escudo, −1 vida. Acerto — quem adivinhou: +1 escudo." },
    tartaruga: { name: "Tartaruga", emoji: "🐢", color: "#7bc99c", effect: "Erro — adversário: +1 carta, −1 escudo; quem jogou: +1 escudo. Acerto — quem adivinhou: +1 vida ou, se cheia, +1 escudo." },
    troca: { name: "Troca", emoji: "🔄", color: "#d9c477", effect: "Erro — as mãos são trocadas automaticamente. Última carta: vitória antes da troca." },
    coringa: { name: "Coringa", emoji: "🃏", color: "#f1839a", effect: "Erro — quem jogou: +1 vida, +1 escudo; revela até 2 cartas e troca 1 delas por uma carta própria." }
  };
  const TURN_SECONDS = 40;
  const RESULT_PAUSE_SECONDS = 4;
  const OPENING_RESULT_PAUSE_MS = 2400;
  const MOBILE_CARD_WIDTH = 116;
  const MOBILE_CARD_HEIGHT = 160;
const DESKTOP_CARD_WIDTH = 116;
const DESKTOP_CARD_HEIGHT = 160;
  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const accessibleCards = document.querySelector("#accessible-cards");
  const tableOverlay = document.querySelector("#table-overlay");
  const tableResult = document.querySelector("#table-result");
  const tableRestartButton = document.querySelector("#play-again-button");
  const actionArea = document.querySelector("#action-area");
  const timer = document.querySelector("#timer");
  const timerValue = document.querySelector("#timer-value");
  const roundIndicator = document.querySelector("#round-indicator");
  const roundLabel = document.querySelector("#round-label");
  const roundValue = document.querySelector("#round-value");
  const useLuckButton = document.querySelector("#use-luck-button");
  const roundCountdown = document.querySelector("#round-countdown");
  const roundCountdownValue = document.querySelector("#round-countdown-value");
  const ownHud = document.querySelector("#own-hud");
  const opponentHud = document.querySelector("#opponent-hud");
  const sideHuds = [];
  const spectatorIndicator = document.querySelector("#spectator-indicator");
  const rulesDialog = document.querySelector("#rules-dialog");
  const cardRuleDetails = new Map(Array.from(rulesDialog.querySelectorAll(".rules-card"), (card) => [
    card.querySelector("h4").textContent.trim(),
    Array.from(card.querySelectorAll(".rules-card-outcome"), (outcome) => ({
      heading: outcome.querySelector("h5").textContent.trim(),
      story: outcome.querySelector(".rules-story").textContent.trim()
    }))
  ]));
  const soundToggle = document.querySelector("#sound-toggle");
  const mainMenu = document.querySelector("#main-menu");
  const gameShell = document.querySelector("#game-shell");
  const leaveGameButton = document.querySelector("#leave-game-button");
  const restartButton = document.querySelector("#restart-button");
  const tutorialButton = document.querySelector("#tutorial-button");
  const tutorial = document.querySelector("#tutorial");
  const tutorialFocus = document.querySelector("#tutorial-focus");
  const tutorialStep = document.querySelector("#tutorial-step");
  const tutorialTitle = document.querySelector("#tutorial-title");
  const tutorialText = document.querySelector("#tutorial-text");
  const tutorialPrevious = document.querySelector("#tutorial-previous");
  const tutorialNext = document.querySelector("#tutorial-next");
  const MOBILE_CANVAS_WIDTH = 780;
  const MOBILE_CANVAS_HEIGHT = 1520;
  const TABLE_THEMES = [
    { top: "#245c4d", bottom: "#12362f", pattern: "rgba(213, 235, 190, .05)", style: "lines" },
    { top: "#25475f", bottom: "#101f37", pattern: "rgba(204, 225, 248, .07)", style: "diamonds" },
    { top: "#65423b", bottom: "#301c24", pattern: "rgba(245, 215, 173, .07)", style: "dots" },
    { top: "#4c3a68", bottom: "#21183a", pattern: "rgba(226, 208, 250, .07)", style: "rings" },
    { top: "#6b5a2c", bottom: "#2f2713", pattern: "rgba(250, 232, 170, .07)", style: "waves" },
    { top: "#2c2f36", bottom: "#101216", pattern: "rgba(210, 220, 235, .06)", style: "grid" }
  ];
  const CARD_BACKS = [
    { base: ["#294a42", "#112c27"], line: "rgba(201, 239, 116, .47)", accent: "#c9ef74", style: "lattice", symbol: "✦" },
    { base: ["#4a2a3a", "#26111d"], line: "rgba(244, 170, 196, .45)", accent: "#f4aac4", style: "stripes", symbol: "♥" },
    { base: ["#24405f", "#0e1d33"], line: "rgba(140, 198, 245, .45)", accent: "#8cc6f5", style: "dots", symbol: "♦" },
    { base: ["#5a4420", "#2b1f0c"], line: "rgba(240, 212, 119, .45)", accent: "#f0d477", style: "circles", symbol: "♣" },
    { base: ["#3c2d5c", "#1a1230"], line: "rgba(200, 175, 250, .45)", accent: "#c8affa", style: "diamonds", symbol: "♠" }
  ];
  let canvasWidth = 1100;
  let canvasHeight = 720;
  let canvasPixelRatio = 1;
  let tableSurfaceCache = null;
  let tutorialIndex = 0;
  let tutorialPhase = "";
  const isMobileCanvas = () => canvasWidth === MOBILE_CANVAS_WIDTH;
  const currentCardBack = () => CARD_BACKS[(roomState && onlineRole === "room" ? roomState.cardBack : state?.cardBack) || 0] || CARD_BACKS[0];
  const cardWidth = () => (isMobileCanvas() ? MOBILE_CARD_WIDTH : DESKTOP_CARD_WIDTH);
  const cardHeight = () => (isMobileCanvas() ? MOBILE_CARD_HEIGHT : DESKTOP_CARD_HEIGHT);

  let state;
  let clockInterval;
  let aiTimeout;
  let dealInterval;
  let diceInterval;
  let roundPauseInterval;
  let resultAnimationFrame;
  let musicInterval;
  let audioContext;
  let audioOutput;
  let soundEnabled = true;
  let hoverCard = -1;
  let hoverProgress = 0;
  let hoverAnimationFrame = null;
  let hoverOpponentCard = -1;
  let onlineRole = null;
  let onlineSession = null;
  let onlineNames = null;
  let roomSession = null;
  let roomState = null;
  let roomClockInterval = null;
  let cardFlight = null;
  let cardFlightFrame = null;
  const SWAP_ANIMATION_MS = 1300;
  const GUESS_PHASES = ["player-guess", "ai-guess", "setup-guess"];
  let swapAnimation = null;
  let swapAnimationFrame = null;
  let lastSwapKey = "";
  let systemEventSequence = 0;
  let lastSystemEventId = 0;
  let globalLearning = createLocalLearningModel();
  const pendingEvents = new Map();
  const pendingPrefix = "blefe-offline-event:";
  const learningApi = location.protocol === "file:" ? "https://blefe-de-mesa.onrender.com" : "";
  let syncPromise = null;
  let actionRenderKey = "";
  let accessibleCardsKey = "";

  const isOnlineHost = () => onlineRole === "host";
  const isOnlineGuest = () => onlineRole === "guest";

  function createLocalLearningModel() {
    return AI.createModel();
  }

  function applyLearningModel(model) {
    if (
      !model
      || ![1, 2].includes(model.version)
      || !Number.isSafeInteger(model.observations)
      || !model.humanPlays
      || !model.humanGuesses
    ) return false;
    const groups = ["humanPlays", "humanGuesses"];
    if (!groups.every((group) => CARD_TYPES.every((type) => (
      Number.isSafeInteger(model[group][type]) && model[group][type] >= 0
    )))) return false;
    globalLearning = AI.sanitizeModel(model);
    return true;
  }

  function eventId() {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function restorePendingEvents() {
    try {
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (!key?.startsWith(pendingPrefix)) continue;
        const event = JSON.parse(localStorage.getItem(key));
        if (event?.id === key.slice(pendingPrefix.length)) pendingEvents.set(event.id, event);
      }
    } catch (error) {
      console.warn(`Não foi possível recuperar eventos offline: ${error.message}`);
    }
  }

  function queueOfflineEvent(kind, observation) {
    let event;
    try {
      event = { id: eventId(), kind };
      if (observation) event.observation = observation;
      pendingEvents.set(event.id, event);
      localStorage.setItem(pendingPrefix + event.id, JSON.stringify(event));
    } catch (error) {
      console.warn(`Não foi possível salvar evento offline neste dispositivo: ${error.message}`);
      window.BlefeOnline?.logGameEvent("Não foi possível salvar a sincronização offline neste dispositivo.");
    }
    if (event) syncOfflineEvents();
  }

  async function loadGlobalLearning() {
    try {
      const response = await fetch(`${learningApi}/api/ai-learning`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const model = await response.json();
      if (!applyLearningModel(model)) throw new Error("Modelo global inválido");
      try {
        localStorage.setItem("blefe-ai-learning-base", JSON.stringify(model));
      } catch (error) {
        console.warn(`Não foi possível salvar o aprendizado global: ${error.message}`);
      }
      for (const event of pendingEvents.values()) {
        if (event.kind === "learning" && AI.validObservation(event.observation)) AI.addObservation(globalLearning, event.observation);
      }
    } catch (error) {
      console.warn(`Aprendizado global indisponível: ${error.message}. Usando o perfil deste dispositivo.`);
    }
  }

  function syncOfflineEvents() {
    if (syncPromise) return syncPromise;
    syncPromise = (async () => {
      try {
        for (const event of pendingEvents.values()) {
          const response = await fetch(`${learningApi}/api/offline-sync`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(event),
            signal: AbortSignal.timeout(10000)
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          localStorage.removeItem(pendingPrefix + event.id);
          pendingEvents.delete(event.id);
        }
        await loadGlobalLearning();
      } catch (error) {
        console.warn(`Sincronização offline pendente: ${error.message}`);
      }
    })().finally(() => { syncPromise = null; });
    return syncPromise;
  }

  function recordLearningObservation(played, guessed, reward) {
    if (onlineRole) return;
    const observation = { played, guessed, reward };
    AI.addObservation(globalLearning, observation);
    queueOfflineEvent("learning", observation);
  }

  restorePendingEvents();
  try {
    const saved = JSON.parse(localStorage.getItem("blefe-ai-learning-base") || localStorage.getItem("blefe-ai-learning") || "null");
    applyLearningModel(saved);
  } catch (error) {
    console.warn(`Não foi possível recuperar o aprendizado local: ${error.message}`);
  }
  for (const event of pendingEvents.values()) {
    if (event.kind === "learning" && AI.validObservation(event.observation)) AI.addObservation(globalLearning, event.observation);
  }
  window.addEventListener("online", syncOfflineEvents);
  window.setInterval(syncOfflineEvents, 60_000);
  syncOfflineEvents();

  function showGameView() {
    mainMenu.hidden = true;
    gameShell.hidden = false;
    leaveGameButton.hidden = false;
    restartButton.hidden = Boolean(onlineRole);
    tutorialButton.hidden = false;
    document.body.classList.toggle("online-mode", Boolean(onlineRole));
  }

  function showMenuView() {
    clearGameTimers();
    if (cardFlightFrame !== null) window.cancelAnimationFrame(cardFlightFrame);
    cardFlightFrame = null;
    cardFlight = null;
    if (resultAnimationFrame) window.cancelAnimationFrame(resultAnimationFrame);
    resultAnimationFrame = null;
    state = null;
    onlineRole = null;
    onlineSession = null;
    onlineNames = null;
    roomSession = null;
    roomState = null;
    spectatorIndicator.hidden = true;
    mainMenu.hidden = false;
    gameShell.hidden = true;
    leaveGameButton.hidden = true;
    restartButton.hidden = true;
    tutorialButton.hidden = true;
    tutorial.hidden = true;
    tutorialButton.setAttribute("aria-pressed", "false");
    tutorialPhase = "";
    document.body.classList.remove("online-mode");
  }

  function startOfflineGame() {
    onlineRole = null;
    onlineSession = null;
    onlineNames = null;
    window.BlefeOnline?.showOfflineLog(AI_NAME);
    syncOfflineEvents();
    showGameView();
    startGame();
  }

  function startOnlineHost(session, names) {
    onlineRole = "host";
    onlineSession = session;
    onlineNames = names;
    showGameView();
    startGame();
  }

  function waitForOnlineGame(session, names) {
    onlineRole = "guest";
    onlineSession = session;
    onlineNames = names;
    lastSystemEventId = 0;
    state = null;
    showGameView();
  }

  function startOnlineRoom(session) {
    clearGameTimers();
    onlineRole = "room";
    onlineSession = null;
    onlineNames = null;
    roomSession = session;
    roomState = null;
    state = null;
    showGameView();
  }

  function applyRoomSnapshot(snapshot) {
    if (!snapshot || !Array.isArray(snapshot.players) || !snapshot.you) return false;
    const previous = roomState;
    onlineRole = "room";
    roomState = snapshot;
    if (previous?.phase === "play" && snapshot.phase === "guess") {
      const ownerIndex = [getRoomPlayer(), ...getRoomOpponents()].findIndex((player) => player?.id === snapshot.turnPlayerId);
      startCardFlight(ownerIndex);
    }
    if (previous && previous.phase !== snapshot.phase) {
      setHoverCard(-1);
      hoverOpponentCard = -1;
      if (snapshot.phase === "guess" && previous.phase === "play") playCardSound();
      if (snapshot.lastResult && ["result", "joker-reveal", "finished"].includes(snapshot.phase)
        && !previous.lastResult) {
        const outcome = snapshot.lastResult.outcomes.find((item) => item.guesserId === snapshot.you);
        if (outcome) playResultSound(outcome.correct);
      }
    }
    if (snapshot.lastResult && (snapshot.lastResult.swappedWith || snapshot.lastResult.jokerSwapWith)) {
      const order = snapshot.players.map((player) => player.id);
      const seats = [getRoomPlayer(), ...getRoomOpponents()].map((player) => player?.id);
      const joker = Boolean(snapshot.lastResult.jokerSwapWith);
      const key = `${snapshot.roomId}:${snapshot.round}:${joker ? "joker" : "swap"}`;
      const target = snapshot.lastResult.swappedWith || snapshot.lastResult.jokerSwapWith;
      if (key !== lastSwapKey && order.length && previous) {
        lastSwapKey = key;
        const from = seats.indexOf(snapshot.lastResult.ownerId);
        const to = seats.indexOf(target);
        if (from >= 0 && to >= 0) startSwapAnimation(from, to, joker ? 1 : 5, joker ? "CORINGA" : "TROCA DE MÃOS");
      }
    }
    updateRoomClock();
    state = null;
    if (gameShell.hidden) showGameView();
    render();
    return true;
  }

  function playRoomCard(index) {
    if (
      onlineRole !== "room"
      || roomState?.phase !== "play"
      || roomState.turnPlayerId !== roomState.you
      || !getRoomPlayer()?.hand?.[index]
    ) return false;
    return roomSession?.sendAction({ action: "play", cardIndex: index }) !== false;
  }

  function sendOnlineAction(action, type, index) {
    if (!onlineSession) return false;
    const message = { kind: "game-action", action };
    if (type !== undefined) message.type = type;
    if (index !== undefined) message.index = index;
    return onlineSession.send(message);
  }

  function requestRematch() {
    if (onlineRole === "room" && roomState?.phase === "finished") {
      if (roomState.spectator) return;
      roomSession?.sendAction({ action: "rematch" });
      return;
    }
    if (!onlineRole) {
      startGame();
      return;
    }
    if (!state || state.phase !== "game-over" || state.rematch.player) return;

    state.rematch.player = true;
    if (isOnlineGuest() && !sendOnlineAction("rematch")) {
      state.rematch.player = false;
      render();
      return;
    }
    if (isOnlineHost() && state.rematch.ai) {
      startGame();
      return;
    }
    render();
  }

  function shuffle(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function createDeck() {
    const commonDeck = Object.entries(COMMON_CARD_COUNTS).flatMap(([type, count]) => (
      Array(count).fill(type)
    ));
    return shuffle([...commonDeck, ...SPECIAL_CARDS]);
  }

  function dealInitialHand(deck, discard) {
    const hand = [];
    const speciesCounts = Object.fromEntries(COMMON_CARDS.map((type) => [type, 0]));
    while (hand.length < INITIAL_HAND_SIZE && deck.length > 0) {
      const type = deck.pop();
      if (!SPECIAL_CARDS.includes(type) && speciesCounts[type] >= MAX_INITIAL_CARDS_PER_SPECIES) {
        discard.push(type);
        continue;
      }
      hand.push(type);
      if (!SPECIAL_CARDS.includes(type)) speciesCounts[type] += 1;
    }
    return hand;
  }

  function makePlayer(name, hand, avatar) {
    return {
      name,
      avatar,
      hp: 5,
      luck: 0,
      shields: 0,
      extraDrawBlocks: 0,
      hand
    };
  }

  function clearGameTimers() {
    window.clearInterval(clockInterval);
    window.clearInterval(dealInterval);
    window.clearInterval(diceInterval);
    window.clearInterval(roundPauseInterval);
    window.clearTimeout(aiTimeout);
    window.clearInterval(roomClockInterval);
    roomClockInterval = null;
    stopBackgroundMusic();
  }

  function appendSystemEvent(event) {
    if (!state) return;
    gameShell.classList.remove("has-four-players");
    state.systemEvents.push(event);
    if (state.systemEvents.length > 40) state.systemEvents.shift();
    if (window.BlefeOnline) window.BlefeOnline.logGameEvent(event);
  }

  function recordSystemEvent(text) {
    if (!state || typeof text !== "string" || !text.trim()) return;
    appendSystemEvent({
      id: ++systemEventSequence,
      round: state.round,
      kind: "system",
      text: text.trim().slice(0, 180)
    });
  }

  function logLocalSystemMessage(text) {
    if (window.BlefeOnline) window.BlefeOnline.logGameEvent(text);
  }

  function recordRoundResult(reveal) {
    const playedBy = state.players[reveal.owner];
    const guesser = state.players[reveal.guesser];
    appendSystemEvent({
      id: ++systemEventSequence,
      round: state.round,
      kind: "round-result",
      cardType: reveal.actualType,
      playedBy: playedBy.name,
      guesser: guesser.name,
      guess: reveal.guess,
      correct: reveal.correct,
      attributes: reveal.attributes,
      effectSummary: reveal.effectSummary
    });
  }

  function syncSystemEvents(events) {
    for (const event of events) {
      if (event.id <= lastSystemEventId) continue;
      if (window.BlefeOnline) window.BlefeOnline.logGameEvent(event);
      lastSystemEventId = event.id;
    }
  }

  function prepareAudio() {
    if (!soundEnabled || !window.AudioContext) return;
    if (!audioContext) {
      audioContext = new window.AudioContext();
      audioOutput = audioContext.createGain();
      audioOutput.connect(audioContext.destination);
    }
    audioOutput.gain.setValueAtTime(1, audioContext.currentTime);
    if (audioContext.state === "suspended") {
      audioContext.resume().catch((error) => console.warn("Não foi possível iniciar o áudio:", error));
    }
  }

  function playTone(frequency, delay = 0, duration = 0.16, volume = 0.045, waveform = "triangle", endFrequency = frequency) {
    if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
    const now = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioOutput);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  function playCardSound() {
    playTone(392, 0, 0.16, 0.055, "triangle", 478);
    playTone(196, 0.025, 0.12, 0.018, "sine", 282);
  }

  function playResultSound(correct) {
    const notes = correct ? [523, 659, 784] : [330, 277, 220];
    notes.forEach((frequency, index) => playTone(frequency, index * 0.095, 0.2, correct ? 0.042 : 0.032, "sine"));
  }

  function playSwapSound() {
    [392, 523, 392, 659].forEach((frequency, index) => playTone(frequency, index * 0.08, 0.15, 0.035, "triangle"));
  }

  function playLuckSound() {
    [880, 1174, 988].forEach((frequency, index) => playTone(frequency, index * 0.07, 0.19, 0.028, "sine"));
  }

  function playDiceSound() {
    for (let index = 0; index < 4; index += 1) {
      playTone(150 + Math.random() * 70, index * 0.055, 0.055, 0.018, "square");
    }
  }

  function startBackgroundMusic() {
    stopBackgroundMusic();
    if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
    let phrase = 0;
    const phrases = [
      [196, 247, 294, 247],
      [220, 262, 330, 262],
      [196, 262, 330, 294],
      [175, 220, 262, 247]
    ];
    const playPhrase = () => {
      if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
      phrases[phrase % phrases.length].forEach((frequency, index) => {
        playTone(frequency, index * 0.38, 0.34, 0.007, "sine");
      });
      phrase += 1;
    };
    playPhrase();
    musicInterval = window.setInterval(playPhrase, 1700);
  }

  function stopBackgroundMusic() {
    if (musicInterval) window.clearInterval(musicInterval);
    musicInterval = null;
  }

  function startGame() {
    clearGameTimers();
    if (!onlineRole) window.BlefeOnline?.showOfflineLog(AI_NAME);
    hoverCard = -1;
    hoverOpponentCard = -1;
    if (resultAnimationFrame) {
      window.cancelAnimationFrame(resultAnimationFrame);
      resultAnimationFrame = null;
    }
    const extraDeck = createDeck();
    const extraDiscard = [];
    state = {
      players: {
        player: makePlayer(
          onlineNames ? onlineNames.local : window.BlefeProfile?.get()?.nickname || "Você",
          dealInitialHand(extraDeck, extraDiscard),
          window.BlefeProfile?.get()?.avatar
        ),
        ai: makePlayer(
          onlineNames ? onlineNames.remote : AI_NAME,
          dealInitialHand(extraDeck, extraDiscard),
          31
        )
      },
      extraDeck,
      extraDiscard,
      tableTheme: Math.floor(Math.random() * TABLE_THEMES.length),
      cardBack: Math.floor(Math.random() * CARD_BACKS.length),
      publicDiscards: [],
      learningBefore: null,
      phase: "dealing",
      round: 1,
      seconds: TURN_SECONDS,
      pending: null,
      pendingJokerReveal: null,
      setupCard: null,
      setupGuesses: { player: null, ai: null },
      guesses: {},
      lastReveal: null,
      systemEvents: [],
      pauseSeconds: 0,
      resultSequence: 0,
      visualEffectSequence: 0,
      visualEffect: null,
      visualEffectStartedAt: null,
      playerPlayHistory: Object.fromEntries(CARD_TYPES.map((type) => [type, 0])),
      playerGuessHistory: Object.fromEntries(CARD_TYPES.map((type) => [type, 0])),
      aiPlayHistory: Object.fromEntries(CARD_TYPES.map((type) => [type, 0])),
      eliminated: [],
      hintUsed: false,
      gameOver: false,
      rematch: { player: false, ai: false },
      dealt: { player: 0, ai: 0 },
      startingPlayer: null,
      aiHasJoker: false,
      jokerDistributed: false,
      dice: { player: 1, ai: 1 },
      diceFrame: 0,
      attributeAnimations: [],
      message: "Embaralhando as cartas...",
      log: "Distribuindo a mão."
    };
    state.jokerDistributed = state.players.player.hand.includes("coringa") || state.players.ai.hand.includes("coringa");
    state.aiHasJoker = state.players.ai.hand.includes("coringa");

    startBackgroundMusic();
    playTone(392, 0.05, 0.28, 0.025, "triangle");
    recordSystemEvent("Partida iniciada. Boa sorte!");
    render();
    animateDeal();
  }

  function animateDeal() {
    const drawOrder = shuffle([
      ...Array.from({ length: 7 }, () => "player"),
      ...Array.from({ length: 7 }, () => "ai")
    ]);
    let drawIndex = 0;
    dealInterval = window.setInterval(() => {
      if (drawIndex < drawOrder.length) {
        state.dealt[drawOrder[drawIndex]] += 1;
        drawIndex += 1;
        state.message = "Distribuindo as mãos...";
        render();
        return;
      }

      window.clearInterval(dealInterval);
      beginSetupChallenge();
    }, 105);
  }

  function drawExtraCard() {
    return state.extraDeck.pop() || null;
  }

  function drawSetupCard() {
    const cardIndex = state.extraDeck.findLastIndex((type) => COMMON_CARDS.includes(type));
    return cardIndex >= 0 ? state.extraDeck.splice(cardIndex, 1)[0] : null;
  }

  function beginSetupChallenge() {
    const deckCounts = Object.fromEntries(COMMON_CARDS.map((type) => [
      type, COMMON_CARD_COUNTS[type] - state.players.ai.hand.filter((card) => card === type).length
    ]));
    const totalCards = Object.values(deckCounts).reduce((sum, count) => sum + count, 0);
    const probabilities = Object.fromEntries(COMMON_CARDS.map((type) => [
      type,
      totalCards ? deckCounts[type] / totalCards : 1 / COMMON_CARDS.length
    ]));
    state.setupGuesses.ai = isOnlineHost() ? null : sampleByScore(COMMON_CARDS, (type) => probabilities[type], 0.025);
    state.setupCard = drawSetupCard();
    state.phase = "setup-guess";
    state.message = "Adivinhe a carta para disputar a iniciativa.";
    state.log = "Palpite a carta central.";
    beginTimedPhase();
    render();
  }

  function beginTimedPhase() {
    window.clearInterval(clockInterval);
    state.seconds = TURN_SECONDS;
    clockInterval = window.setInterval(() => {
      const timedPhases = ["player-play", "player-guess", "setup-guess", "player-joker-select"];
      if (onlineRole) timedPhases.push("ai-play", "ai-guess", "ai-joker-select");
      if (state.gameOver || !timedPhases.includes(state.phase)) return;
      state.seconds -= 1;
      if (state.seconds <= 0) {
        state.seconds = 0;
        window.clearInterval(clockInterval);
        onTimeout();
      }
      if (isOnlineHost()) render();
      else updateTimer();
    }, 1000);
  }

  function beginRoundPause(onComplete) {
    window.clearInterval(roundPauseInterval);
    state.pauseSeconds = RESULT_PAUSE_SECONDS;
    const deadline = Date.now() + RESULT_PAUSE_SECONDS * 1000;
    render();
    roundPauseInterval = window.setInterval(() => {
      if (!state || state.phase !== "result") {
        window.clearInterval(roundPauseInterval);
        return;
      }
      const secondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      if (state.pauseSeconds !== secondsLeft) {
        state.pauseSeconds = secondsLeft;
        render();
      }
      if (secondsLeft === 0) {
        window.clearInterval(roundPauseInterval);
        onComplete();
      }
    }, 100);
  }

  function onTimeout() {
    if (isOnlineHost() && state.phase === "ai-play") {
      const hand = state.players.ai.hand;
      playCard("ai", hand[Math.floor(Math.random() * hand.length)]);
    } else if (isOnlineHost() && state.phase === "ai-guess") {
      const choices = CARD_TYPES.filter((type) => !state.eliminated.includes(type));
      submitGuess("ai", choices[Math.floor(Math.random() * choices.length)]);
    } else if (isOnlineHost() && state.phase === "setup-guess") {
      if (!state.setupGuesses.player) {
        state.setupGuesses.player = COMMON_CARDS[Math.floor(Math.random() * COMMON_CARDS.length)];
      }
      if (!state.setupGuesses.ai) {
        state.setupGuesses.ai = COMMON_CARDS[Math.floor(Math.random() * COMMON_CARDS.length)];
      }
      state.phase = "setup-revealing";
      render();
      aiTimeout = window.setTimeout(resolveSetupChallenge, 650);
    } else if (state.phase === "player-joker-select" || state.phase === "ai-joker-select") {
      const selection = state.pendingJokerReveal;
      const choices = selection.stage === "reveal"
        ? state.players[selection.target].hand.map((_, index) => index).filter((index) => !selection.selectedIndices.includes(index))
        : selection.stage === "select" ? selection.selectedIndices
          : state.players[selection.owner].hand.map((_, index) => index);
      const index = choices[Math.floor(Math.random() * choices.length)];
      if (state.phase === "player-joker-select") submitJokerReveal(index);
      else if (isOnlineHost()) advanceJokerSelection(index);
    } else if (state.phase === "player-play") {
      const hand = state.players.player.hand;
      const type = hand[Math.floor(Math.random() * hand.length)];
      recordSystemEvent("Tempo esgotado: carta escolhida automaticamente.");
      state.log = "Tempo esgotado: carta escolhida automaticamente.";
      playCard("player", type);
    } else if (state.phase === "player-guess") {
      const choices = CARD_TYPES.filter((type) => !state.eliminated.includes(type));
      recordSystemEvent("Tempo esgotado: palpite escolhido automaticamente.");
      submitGuess("player", choices[Math.floor(Math.random() * choices.length)]);
    } else if (state.phase === "setup-guess") {
      const type = COMMON_CARDS[Math.floor(Math.random() * COMMON_CARDS.length)];
      submitSetupGuess(type);
    }
  }

  function submitSetupGuess(type) {
    if (state.phase !== "setup-guess") return;
    window.clearInterval(clockInterval);
    if (isOnlineGuest()) {
      sendOnlineAction("setup-guess", type);
      state.phase = "setup-wait";
      state.message = "Palpite enviado. Aguardando o outro jogador...";
      logLocalSystemMessage(state.message);
      render();
      return;
    }
    state.setupGuesses.player = type;
    if (isOnlineHost() && !state.setupGuesses.ai) {
      state.message = `Aguardando o palpite de ${state.players.ai.name}...`;
      recordSystemEvent(state.message);
      render();
      beginTimedPhase();
      return;
    }
    state.phase = "setup-revealing";
    state.message = "Palpites na mesa...";
    state.log = "Revelando a carta.";
    render();
    aiTimeout = window.setTimeout(resolveSetupChallenge, 650);
  }

  function resolveSetupChallenge() {
    if (state.phase !== "setup-revealing") return;
    const playerCorrect = state.setupGuesses.player === state.setupCard;
    const aiCorrect = state.setupGuesses.ai === state.setupCard;
    state.lastReveal = { actualType: state.setupCard };
    state.extraDiscard.push(state.setupCard);
    state.publicDiscards.push(state.setupCard);

    if (playerCorrect !== aiCorrect) {
      const starter = playerCorrect ? "player" : "ai";
      const name = state.players[starter].name;
      state.phase = "setup-result";
      state.message = `${name} acertou e começa.`;
      state.log = `${CARDS[state.setupCard].emoji} ${name} abre a partida.`;
      recordSystemEvent(`Palpite inicial: ${name} acertou ${CARDS[state.setupCard].emoji} ${CARDS[state.setupCard].name}.`);
      render();
      aiTimeout = window.setTimeout(() => startTurn(starter), OPENING_RESULT_PAUSE_MS);
      return;
    }

    state.phase = "dice-roll";
    state.message = "Empate nos palpites. Dados!";
    state.log = "Desempate na mesa.";
    recordSystemEvent("Empate nos palpites iniciais. Desempate nos dados.");
    render();
    rollDice();
  }

  function rollDice() {
    if (state.phase !== "dice-roll") return;
    state.diceFrame = 0;
    window.clearInterval(diceInterval);
    diceInterval = window.setInterval(() => {
      state.diceFrame += 1;
      state.dice.player = 1 + Math.floor(Math.random() * 6);
      state.dice.ai = 1 + Math.floor(Math.random() * 6);
      playDiceSound();
      render();
      if (state.diceFrame < 8) return;

      window.clearInterval(diceInterval);
      state.dice.player = 1 + Math.floor(Math.random() * 6);
      state.dice.ai = 1 + Math.floor(Math.random() * 6);
      if (state.dice.player === state.dice.ai) {
        state.message = "Dados empatados. Mais uma!";
        state.log = `${state.dice.player} × ${state.dice.ai} · novo lance`;
        recordSystemEvent(`Dados empatados (${state.dice.player} × ${state.dice.ai}). Novo lance.`);
        render();
        aiTimeout = window.setTimeout(rollDice, 550);
        return;
      }

      const starter = state.dice.player > state.dice.ai ? "player" : "ai";
      const name = state.players[starter].name;
      state.message = `${state.dice.player} × ${state.dice.ai} · ${name} começa.`;
      state.log = `${name} venceu no dado.`;
      recordSystemEvent(`Desempate: ${name} venceu nos dados (${state.dice.player} × ${state.dice.ai}).`);
      render();
      aiTimeout = window.setTimeout(() => startTurn(starter), OPENING_RESULT_PAUSE_MS);
    }, 100);
  }

  function startTurn(playerKey) {
    if (state.gameOver) return;
    state.startingPlayer = playerKey;
    state.phase = playerKey === "player" ? "player-play" : "ai-play";
    state.setupCard = null;
    state.guesses = {};
    state.lastReveal = null;
    state.pauseSeconds = 0;
    state.message = playerKey === "player"
      ? `Vez do jogador ${state.players.player.name}.`
      : isOnlineHost()
        ? `Aguardando a jogada de ${state.players.ai.name}.`
        : `${state.players.ai.name} começa.`;
    state.log = `${state.players[playerKey].name} começa.`;
    recordSystemEvent(`Rodada ${state.round}: Vez do jogador ${state.players[playerKey].name}.`);
    if (playerKey === "player") {
      beginTimedPhase();
      render();
    } else {
      startAiTurn();
    }
  }

  function drawBonusCards(playerKey, count) {
    const player = state.players[playerKey];
    const drawn = [];
    const blocked = Math.min(count, player.extraDrawBlocks);
    player.extraDrawBlocks -= blocked;
    for (let index = blocked; index < count; index += 1) {
      if (state.extraDeck.length === 0) break;
      const type = drawExtraCard();
      if (!type) break;
      player.hand.push(type);
      drawn.push(type);
      if (type === "coringa") state.jokerDistributed = true;
      if (playerKey === "ai" && type === "coringa") state.aiHasJoker = true;
    }
    return { drawn, blocked };
  }

  function hasCardsToDraw() {
    return state.extraDeck.length > 0;
  }

  function describeCardDraw(result) {
    const parts = [];
    if (result.drawn.length > 0) {
      const count = result.drawn.length;
      parts.push(`+${count} ${count === 1 ? "carta" : "cartas"}`);
    }
    if (result.blocked > 0) {
      parts.push(`${result.blocked} ${result.blocked === 1 ? "bloqueada" : "bloqueadas"} pela Tartaruga`);
    }
    return parts.length > 0 ? parts.join(", ") : "nenhuma carta comprada";
  }

  function describeDamage(result) {
    const parts = [];
    if (result.blocked > 0) {
      parts.push(`${result.blocked} ${result.blocked === 1 ? "dano bloqueado" : "danos bloqueados"} por escudo`);
    }
    if (result.lost > 0) {
      parts.push(`−${result.lost} ${result.lost === 1 ? "vida" : "vidas"}`);
    }
    return parts.length > 0 ? parts.join(", ") : "sem dano";
  }

  function gainLuck(player, amount) {
    const gained = Math.min(amount, MAX_LUCK - player.luck);
    player.luck += gained;
    return `+${gained} sorte`;
  }

  function gainShield(player, amount) {
    const gained = Math.min(amount, 5 - player.shields);
    player.shields += gained;
    return gained ? `+${gained} ${gained === 1 ? "escudo" : "escudos"}` : "escudo já está cheio";
  }

  function recoverLifeOrShield(player) {
    if (player.hp < 5) {
      player.hp += 1;
      return "+1 vida";
    }
    return `${gainShield(player, 1)} (vida cheia)`;
  }

  function resolveCardEffect(type, ownerKey, guesserKey, correct) {
    const owner = state.players[ownerKey];
    const guesser = state.players[guesserKey];
    if (correct) {
      switch (type) {
        case "tigre":
        case "tartaruga":
          return recoverLifeOrShield(guesser);
        case "peixe":
          if (guesser.hp >= 5) return "vida já está cheia";
          guesser.hp += 1;
          return "+1 vida";
        case "macaco":
        case "vaca":
        case "coelho":
          return gainLuck(guesser, 1);
        case "elefante":
          return gainShield(guesser, 1);
        default:
          return "sem efeito";
      }
    }

    switch (type) {
      case "leao": {
        const damage = describeDamage(applyDamage(guesser, 2));
        const draw = describeCardDraw(drawBonusCards(guesserKey, 1));
        return `${damage}; compra ${draw}; ${owner.name} ${gainLuck(owner, 1)}`;
      }
      case "tigre": {
        const damage = describeDamage(applyDamage(guesser, 1));
        const draw = describeCardDraw(drawBonusCards(guesserKey, 2));
        return `${damage}; compra ${draw}`;
      }
      case "peixe": {
        const draw = describeCardDraw(drawBonusCards(guesserKey, 2));
        const lostShields = Math.min(3, guesser.shields);
        guesser.shields -= lostShields;
        const healed = Math.min(1, 5 - owner.hp);
        owner.hp += healed;
        return `compra ${draw}; −${lostShields} ${lostShields === 1 ? "escudo" : "escudos"}; ${owner.name} ${gainLuck(owner, 1)}, +${healed} vida`;
      }
      case "macaco": {
        const damage = describeDamage(applyDamage(guesser, 3));
        const draw = describeCardDraw(drawBonusCards(guesserKey, 1));
        return `${damage}; compra ${draw}; ${owner.name} ${gainShield(owner, 2)}`;
      }
      case "elefante": {
        const lostShields = Math.min(2, guesser.shields);
        guesser.shields -= lostShields;
        const lostLife = guesser.shields === 0 ? Math.min(1, guesser.hp) : 0;
        guesser.hp -= lostLife;
        return `−${lostLife} vida; −${lostShields} ${lostShields === 1 ? "escudo" : "escudos"}`;
      }
      case "vaca": {
        const draw = describeCardDraw(drawBonusCards(guesserKey, 2));
        return `compra ${draw}; ${owner.name} ${gainShield(owner, 2)}`;
      }
      case "coelho": {
        const draw = describeCardDraw(drawBonusCards(guesserKey, 3));
        return `compra ${draw}; ${owner.name} ${gainLuck(owner, 2)}`;
      }
      case "tartaruga": {
        const draw = describeCardDraw(drawBonusCards(guesserKey, 1));
        const lostShield = guesser.shields > 0;
        if (lostShield) guesser.shields -= 1;
        return `compra ${draw}; ${lostShield ? "−1 escudo" : "sem escudo para perder"}; ${owner.name} ${gainShield(owner, 1)}`;
      }
      case "coringa": {
        const healed = Math.min(1, 5 - owner.hp);
        owner.hp += healed;
        const shield = gainShield(owner, 1);
        return `${owner.name} +${healed} vida, ${shield}${owner.hand.length && guesser.hand.length
          ? "; revela até 2 cartas e troca 1 por uma carta própria" : ""}`;
      }
      case "troca":
        if (!owner.hand.length || !guesser.hand.length) return "sem troca: última carta";
        [owner.hand, guesser.hand] = [guesser.hand, owner.hand];
        state.aiHasJoker = state.players.ai.hand.includes("coringa");
        triggerVisualEffect("swap");
        startSwapAnimation(ownerKey === "player" ? 0 : 1, guesserKey === "player" ? 0 : 1, 5, "TROCA DE MÃOS");
        playSwapSound();
        return "as mãos foram trocadas automaticamente";
      default:
        return "sem efeito";
    }
  }

  function triggerVisualEffect(kind, details = {}) {
    state.visualEffect = {
      id: ++state.visualEffectSequence,
      kind,
      ...details
    };
    state.visualEffectStartedAt = performance.now();
    animateVisualEffect();
  }

  function animateVisualEffect() {
    if (!state || !state.visualEffect || state.visualEffectStartedAt === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (resultAnimationFrame) window.cancelAnimationFrame(resultAnimationFrame);
    const effectId = state.visualEffect.id;
    const drawFrame = () => {
      if (!state || !state.visualEffect || state.visualEffect.id !== effectId) {
        resultAnimationFrame = null;
        return;
      }
      if (performance.now() - state.visualEffectStartedAt >= 1000) {
        resultAnimationFrame = null;
        drawTable();
        return;
      }
      drawTable();
      resultAnimationFrame = window.requestAnimationFrame(drawFrame);
    };
    resultAnimationFrame = window.requestAnimationFrame(drawFrame);
  }

  function playCard(playerKey, type) {
    if (state.gameOver) return;
    const player = state.players[playerKey];
    const cardIndex = player.hand.indexOf(type);
    if (cardIndex < 0) return;
    if (isOnlineGuest()) {
      if (playerKey !== "player" || state.phase !== "player-play") return;
      sendOnlineAction("play", type);
      state.phase = "ai-play";
      state.message = "Jogada enviada. Aguardando a resposta...";
      logLocalSystemMessage(state.message);
      render();
      return;
    }

    window.clearInterval(clockInterval);
    state.learningBefore = {
      player: getPlayerAttributes(state.players.player),
      ai: getPlayerAttributes(state.players.ai)
    };
    startCardFlight(playerKey === "player" ? 0 : 1);
    player.hand.splice(cardIndex, 1);
    state.extraDiscard.push(type);
    if (playerKey === "ai" && type === "coringa") state.aiHasJoker = false;
    if (playerKey === "player") state.playerPlayHistory[type] += 1;
    if (playerKey === "ai") state.aiPlayHistory[type] += 1;
    playCardSound();
    state.pending = { owner: playerKey, type };
    state.lastReveal = null;
    state.guesses = {};
    state.eliminated = [];
    state.hintUsed = false;

    if (playerKey === "player") {
      state.phase = "ai-guess";
      state.message = isOnlineHost()
        ? `Aguardando o palpite de ${state.players.ai.name}.`
        : `${state.players.ai.name} está escolhendo o palpite.`;
      if (isOnlineHost()) recordSystemEvent(state.message);
      render();
      if (isOnlineHost()) {
        beginTimedPhase();
        return;
      }
      aiTimeout = window.setTimeout(aiMakeGuess, 800);
      return;
    }

    state.phase = "player-guess";
    state.message = "Adivinhe a carta no centro.";
    beginTimedPhase();
    render();
  }

  function probabilityOfPlayerCard() {
    const weights = {};
    const totalGlobalPlays = Object.values(globalLearning.humanPlays).reduce((sum, value) => sum + value, 0);
    for (const type of CARD_TYPES) {
      const copies = COMMON_CARD_COUNTS[type] || 1;
      const known = state.players.ai.hand.filter((card) => card === type).length
        + state.publicDiscards.filter((card) => card === type).length;
      const remaining = Math.max(0, copies - known);
      const globalProbability = (globalLearning.humanPlays[type] + 1) / (totalGlobalPlays + CARD_TYPES.length);
      weights[type] = remaining * (0.5 + globalProbability * CARD_TYPES.length) * (1 + state.playerPlayHistory[type] * 0.12);
    }
    const total = Object.values(weights).reduce((sum, value) => sum + value, 0);
    return Object.fromEntries(Object.entries(weights).map(([type, value]) => [type, value / total]));
  }

  function sampleByScore(options, getScore, temperature) {
    const scores = options.map(getScore);
    const maximum = Math.max(...scores);
    const weights = scores.map((score) => Math.exp((score - maximum) / temperature));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let threshold = Math.random() * total;
    for (let index = 0; index < options.length; index += 1) {
      threshold -= weights[index];
      if (threshold <= 0) return options[index];
    }
    return options[options.length - 1];
  }

  function chooseGuess(probabilities, options = CARD_TYPES) {
    const notEliminated = options.filter((type) => !state.eliminated.includes(type));
    const possible = notEliminated.filter((type) => probabilities[type] > 0);
    const available = possible.length ? possible : notEliminated;
    const total = available.reduce((sum, type) => sum + probabilities[type], 0);
    const owner = getPlayerAttributes(state.players.player);
    const guesser = getPlayerAttributes(state.players.ai);
    return sampleByScore(available, (guess) => {
      let value = 0;
      for (const actual of available) {
        const chance = total ? probabilities[actual] / total : 1 / available.length;
        value -= chance * AI.effectValue(actual, owner, guesser, guess === actual, state.extraDeck.length);
      }
      return value + AI.learnedValue(globalLearning, "guess", guess) * 0.35;
    }, 0.35);
  }

  function aiMakeGuess() {
    if (state.gameOver || state.phase !== "ai-guess") return;
    const ai = state.players.ai;
    if (ai.luck > 0 && !state.hintUsed) applyLuck("ai");
    const guess = chooseGuess(probabilityOfPlayerCard());
    submitGuess("ai", guess);
  }

  function submitGuess(guesserKey, guess) {
    if (isOnlineGuest()) {
      if (guesserKey !== "player" || state.phase !== "player-guess") return;
      sendOnlineAction("guess", guess);
      state.phase = "ai-guess";
      state.message = "Palpite enviado. Aguardando o resultado...";
      logLocalSystemMessage(state.message);
      render();
      return;
    }
    if (!state.pending || !["player-guess", "ai-guess"].includes(state.phase)) return;
    window.clearInterval(clockInterval);
    state.guesses[guesserKey] = guess;
    state.phase = "revealing";
    state.message = "Palpite na mesa...";
    state.log = "Revelando a carta.";
    render();
    aiTimeout = window.setTimeout(() => resolveGuess(guesserKey, guess), 650);
  }

  function recordResolvedGuess(reveal) {
    if (!onlineRole && state.learningBefore) {
      const owner = state.players[reveal.owner];
      const guesser = state.players[reveal.guesser];
      const winner = guesser.hp <= 0 || owner.hand.length === 0 ? reveal.owner : null;
      const after = { player: getPlayerAttributes(state.players.player), ai: getPlayerAttributes(state.players.ai) };
      recordLearningObservation(
        reveal.owner === "player" ? reveal.actualType : null,
        reveal.guesser === "player" ? reveal.guess : null,
        { action: reveal.owner === "ai" ? "play" : "guess", card: reveal.owner === "ai" ? reveal.actualType : reveal.guess,
          value: AI.reward(state.learningBefore, after, winner) }
      );
      state.learningBefore = null;
    }
    recordRoundResult(reveal);
  }

  function applyDamage(player, amount) {
    const blocked = Math.min(player.shields, amount);
    player.shields -= blocked;
    const lost = Math.min(player.hp, amount - blocked);
    player.hp -= lost;
    return { blocked, lost };
  }

  function getPlayerAttributes(player) {
    return {
      hp: player.hp,
      luck: player.luck,
      shields: player.shields,
      cards: player.hand.length
    };
  }

  function createAttributeAnimations(previousAttributes) {
    const changes = [];
    const attributes = [
      ["hp", "vida", "vidas", "#ff887d"],
      ["luck", "sorte", "sorte", "#d9c477"],
      ["shields", "escudo", "escudos", "#78d5aa"],
      ["cards", "carta", "cartas", "#c9ef74"]
    ];

    for (const playerKey of ["player", "ai"]) {
      const current = getPlayerAttributes(state.players[playerKey]);
      for (const [attribute, singular, plural, color] of attributes) {
        const change = current[attribute] - previousAttributes[playerKey][attribute];
        if (change === 0) continue;
        const amount = Math.abs(change);
        const name = amount === 1 ? singular : plural;
        changes.push({
          playerKey,
          attribute,
          value: change,
          text: `${change > 0 ? "+" : "−"}${amount} ${name}`,
          color,
          startedAt: performance.now()
        });
      }
    }
    return changes;
  }

  function resolveGuess(guesserKey, guess) {
    if (state.gameOver || !state.pending) return;
    const { owner, type: actualType } = state.pending;
    const guesser = state.players[guesserKey];
    const playedBy = state.players[owner];
    const previousAttributes = {
      player: getPlayerAttributes(state.players.player),
      ai: getPlayerAttributes(state.players.ai)
    };
    const correct = guess === actualType;
    playResultSound(correct);
    if (guesserKey === "player") state.playerGuessHistory[guess] += 1;
    const effect = resolveCardEffect(actualType, owner, guesserKey, correct);
    const effectSummary = correct && effect === "sem efeito" ? "nada acontece" : effect;
    state.message = correct ? "Palpite certo!" : "Palpite errado!";
    state.attributeAnimations = createAttributeAnimations(previousAttributes);
    const attributeChanges = state.attributeAnimations.map((animation) => ({
      playerName: state.players[animation.playerKey].name,
      attribute: animation.attribute,
      value: animation.value
    }));
    state.phase = "result";
    state.lastReveal = {
      id: ++state.resultSequence,
      owner,
      actualType,
      guess,
      guesser: guesserKey,
      correct,
      effectSummary,
      attributes: attributeChanges,
      summary: state.message,
      revealedCards: []
    };
    state.pending = null;
    state.pendingJokerReveal = null;
    state.publicDiscards.push(actualType);
    state.log = state.message;

    const needsJokerReveal = !correct
      && actualType === "coringa"
      && guesser.hand.length > 0
      && playedBy.hand.length > 0
      && guesser.hp > 0;
    if (!needsJokerReveal) recordResolvedGuess(state.lastReveal);

    if (guesser.hp <= 0) {
      guesser.hp = 0;
      endGame(owner, `${playedBy.name} venceu · vida zerada`);
    } else if (playedBy.hand.length === 0 && !needsJokerReveal) {
      endGame(owner, `${playedBy.name} venceu · sem cartas`);
    }

    if (!state.gameOver && needsJokerReveal) {
      beginJokerReveal(owner, guesserKey);
      return;
    }

    render();
    if (!state.gameOver) {
      beginRoundPause(advanceAfterResult);
    }
  }

  function beginJokerReveal(ownerKey, targetKey) {
    state.pendingJokerReveal = {
      owner: ownerKey,
      target: targetKey,
      stage: "reveal",
      selectedIndices: [],
      revealedCards: [],
      chosenIndex: null
    };
    state.phase = ownerKey === "player" ? "player-joker-select" : "ai-joker-select";
    if (ownerKey === "ai" && !isOnlineHost()) {
      const target = state.players[targetKey];
      const indices = shuffle(target.hand.map((_, index) => index)).slice(0, Math.min(2, target.hand.length));
      indices.forEach(advanceJokerSelection);
      const hand = state.players.ai.hand;
      const best = indices.reduce((chosen, index) => (
        scoreAiCard(target.hand[index], hand.length) > scoreAiCard(target.hand[chosen], hand.length) ? index : chosen
      ));
      advanceJokerSelection(best);
      const worst = hand.reduce((chosen, card, index) => (
        scoreAiCard(card, hand.length) < scoreAiCard(hand[chosen], hand.length) ? index : chosen
      ), 0);
      advanceJokerSelection(worst);
      return;
    }
    state.message = ownerKey === "player" ? "Clique em até duas cartas do adversário para revelá-las."
      : `Aguardando ${state.players.ai.name} revelar cartas.`;
    recordSystemEvent(`${state.players[ownerKey].name}: revele cartas do adversário com o Coringa.`);
    beginTimedPhase();
    render();
  }

  function submitJokerReveal(index) {
    if (state.phase !== "player-joker-select" || !state.pendingJokerReveal) return;
    if (isOnlineGuest()) {
      if (!sendOnlineAction("joker-reveal", state.pendingJokerReveal.stage, index)) return;
    } else {
      advanceJokerSelection(index);
    }
  }

  function receiveJokerRevealSelection(index) {
    if (state.phase !== "ai-joker-select" || state.pendingJokerReveal?.owner !== "ai") return;
    advanceJokerSelection(index);
  }

  function advanceJokerSelection(index) {
    const selection = state.pendingJokerReveal;
    if (!selection || !state.lastReveal || !Number.isInteger(index)) return;
    const target = state.players[selection.target];
    const owner = state.players[selection.owner];
    if (selection.stage === "reveal") {
      if (index < 0 || index >= target.hand.length || selection.selectedIndices.includes(index)) return;
      selection.selectedIndices.push(index);
      selection.revealedCards.push(target.hand[index]);
      if (selection.selectedIndices.length >= Math.min(2, target.hand.length)) selection.stage = "select";
    } else if (selection.stage === "select") {
      if (!selection.selectedIndices.includes(index)) return;
      selection.chosenIndex = index;
      selection.stage = "swap";
    } else if (selection.stage === "swap") {
      if (index < 0 || index >= owner.hand.length) return;
      finishJokerSwap(index);
      return;
    } else return;
    state.message = selection.owner === "player"
      ? selection.stage === "reveal" ? "Clique em outra carta do adversário."
        : selection.stage === "select" ? "Escolha uma das cartas reveladas no leque."
          : "Escolha uma carta da sua mão para trocar."
      : `Aguardando ${owner.name} completar a troca do Coringa.`;
    if (selection.owner === "player" || isOnlineHost()) {
      beginTimedPhase();
      render();
    }
  }

  function finishJokerSwap(index) {
    window.clearInterval(clockInterval);
    const { owner, target: targetKey, chosenIndex } = state.pendingJokerReveal;
    const target = state.players[targetKey];
    const ownHand = state.players[owner].hand;
    [ownHand[index], target.hand[chosenIndex]] = [target.hand[chosenIndex], ownHand[index]];
    startSwapAnimation(owner === "player" ? 0 : 1, targetKey === "player" ? 0 : 1, 1, "CORINGA");
    state.aiHasJoker = state.players.ai.hand.includes("coringa");
    state.lastReveal.summary = `${state.players[owner].name} trocou uma carta com ${target.name} usando o Coringa.`;
    state.lastReveal.effectSummary = `${state.lastReveal.effectSummary}; trocou uma carta`;
    state.message = state.lastReveal.summary;
    state.log = state.message;
    recordResolvedGuess(state.lastReveal);
    recordSystemEvent(state.lastReveal.summary);
    state.pendingJokerReveal = null;
    state.phase = "result";
    render();
    if (!state.gameOver) beginRoundPause(advanceAfterResult);
  }

  function endGame(winnerKey, reason) {
    if (!onlineRole && !state.gameOver && winnerKey === "ai") queueOfflineEvent("lore-win");
    state.phase = "game-over";
    state.gameOver = true;
    state.winner = winnerKey;
    state.message = winnerKey === "player" ? `Vitória · ${reason}` : `Derrota · ${reason}`;
    state.log = reason;
    recordSystemEvent(state.message);
  }

  function useLuck() {
    if (onlineRole === "room" && roomState) {
      roomSession?.sendAction({ action: "use-luck" });
      return;
    }
    if (state.phase !== "player-guess" || state.players.player.luck < 1 || state.hintUsed) return;
    if (isOnlineGuest()) {
      sendOnlineAction("use-luck");
      state.phase = "ai-guess";
      state.message = "Usando sorte...";
      logLocalSystemMessage(state.message);
      render();
      return;
    }
    applyLuck("player");
  }

  function applyLuck(guesserKey) {
    const guesser = state.players[guesserKey];
    if (guesser.luck < 1 || state.hintUsed || !state.pending) return;
    const wrongOptions = shuffle(CARD_TYPES.filter((type) => type !== state.pending.type));
    state.eliminated = wrongOptions.slice(0, LUCK_ELIMINATIONS);
    if (state.eliminated.length === 0) return;
    state.hintUsed = true;
    guesser.luck -= 1;
    playLuckSound();
    const eliminatedNames = state.eliminated.map((type) => CARDS[type].name).join(" nem ");
    state.log = `Sorte: não é ${eliminatedNames}.`;
    state.message = state.log;
    recordSystemEvent(`${guesser.name} usou sorte para eliminar três opções.`);
    render();
  }

  function advanceAfterResult() {
    if (state.phase !== "result") return;
    if (state.lastReveal.owner === "player") {
      startAiTurn();
      return;
    }
    state.round += 1;
    state.guesses = {};
    state.lastReveal = null;
    state.pauseSeconds = 0;
    state.phase = "player-play";
    state.message = `Vez do jogador ${state.players.player.name}.`;
    state.log = `Rodada ${state.round}`;
    recordSystemEvent(`Rodada ${state.round}: Vez do jogador ${state.players.player.name}.`);
    beginTimedPhase();
    render();
  }

  function startAiTurn() {
    if (state.gameOver) return;
    state.guesses = {};
    state.lastReveal = null;
    state.pauseSeconds = 0;
    if (state.players.ai.hand.length === 0) {
      endGame("ai", `${state.players.ai.name} sem cartas`);
      render();
      return;
    }
    if (isOnlineHost()) {
      state.phase = "ai-play";
      state.message = `Aguardando a jogada de ${state.players.ai.name}.`;
      recordSystemEvent(state.message);
      beginTimedPhase();
      render();
      return;
    }
    state.phase = "ai-play";
    state.message = `${state.players.ai.name} joga...`;
    render();
    aiTimeout = window.setTimeout(() => {
      if (state.gameOver || state.phase !== "ai-play") return;
      const type = chooseAiCard();
      playCard("ai", type);
    }, 750);
  }

  function scoreAiCard(type, handSize) {
    const guessCounts = state.playerGuessHistory;
    const totalGuesses = Object.values(guessCounts).reduce((sum, value) => sum + value, 0);
    const totalGlobal = Object.values(globalLearning.humanGuesses).reduce((sum, value) => sum + value, 0);
    const guessChance = ((guessCounts[type] + 1) / (totalGuesses + CARD_TYPES.length)) * 0.65
      + ((globalLearning.humanGuesses[type] + 1) / (totalGlobal + CARD_TYPES.length)) * 0.35;
    const owner = { ...getPlayerAttributes(state.players.ai), cards: handSize - 1 };
    const guesser = getPlayerAttributes(state.players.player);
    return guessChance * AI.effectValue(type, owner, guesser, true, state.extraDeck.length)
      + (1 - guessChance) * AI.effectValue(type, owner, guesser, false, state.extraDeck.length)
      + AI.learnedValue(globalLearning, "play", type) * 0.35
      - state.aiPlayHistory[type] * 0.1;
  }

  function chooseAiCard() {
    const hand = [...new Set(state.players.ai.hand)];
    if (Math.random() < 0.08) return hand[Math.floor(Math.random() * hand.length)];
    return sampleByScore(hand, (type) => scoreAiCard(type, state.players.ai.hand.length), 0.55);
  }

  function render() {
    if (onlineRole === "room") {
      renderRoom();
      updateTutorial();
      return;
    }
    if (!state) return;
    drawTable();
    updatePlayerHud(ownHud, state.players.player, !state.gameOver && state.startingPlayer === "player");
    updatePlayerHud(opponentHud, state.players.ai, !state.gameOver && state.startingPlayer === "ai");
    updateRoundIndicator(state.round, !state.startingPlayer);
    updateTimer();
    roundCountdown.hidden = state.phase !== "result" || state.pauseSeconds <= 0;
    roundCountdownValue.textContent = String(state.pauseSeconds || RESULT_PAUSE_SECONDS);
    updateTurnTools();
    const showTableResult = state.phase === "game-over";
    tableOverlay.hidden = !showTableResult;
    tableResult.textContent = showTableResult ? state.message : "";
    tableRestartButton.hidden = !showTableResult;
    tableRestartButton.disabled = Boolean(onlineRole && state.rematch.player);
    tableRestartButton.textContent = !onlineRole
      ? "Jogar novamente"
      : state.rematch.player
        ? state.rematch.ai ? "Preparando revanche..." : "Aguardando aceitação..."
        : state.rematch.ai ? "Aceitar revanche" : "Pedir revanche";
    restartButton.hidden = Boolean(onlineRole);
    actionArea.hidden = !(state.phase === "player-guess"
      || (state.phase === "setup-guess" && (!isOnlineHost() || !state.setupGuesses.player)));
    gameShell.classList.toggle("is-choosing", !actionArea.hidden);
    renderActions();
    renderAccessibleCards();
    updateTutorial();
    canvas.setAttribute("aria-label", getCanvasDescription());
    if (isOnlineHost() && onlineSession && state.phase !== "dealing") {
      onlineSession.send({ kind: "game-state", snapshot: createOnlineSnapshot() });
    }
  }

  function updateTurnTools() {
    if (roomState && onlineRole === "room") {
      timer.hidden = true;
      useLuckButton.hidden = true;
      return;
    }
    useLuckButton.hidden = state.phase !== "player-guess";
    useLuckButton.disabled = state.players.player.luck < 1 || state.hintUsed;
    updateLuckButtonLabel(state.players.player.luck);
  }

  function updateLuckButtonLabel(luck) {
    const label = `Usar sorte: ${luck}. Elimina três opções incorretas.`;
    useLuckButton.setAttribute("aria-label", label);
    useLuckButton.title = label;
  }

  function createOnlineSnapshot() {
    const snapshot = JSON.parse(JSON.stringify(state));
    const remotePlayer = snapshot.players.ai;
    const privateHostHandSize = snapshot.players.player.hand.length;
    snapshot.players = {
      player: remotePlayer,
      ai: {
        ...snapshot.players.player,
        hand: Array(privateHostHandSize).fill(null)
      }
    };
    snapshot.rematch = { player: state.rematch.ai, ai: state.rematch.player };
    snapshot.extraDeck = Array(snapshot.extraDeck.length).fill(null);
    snapshot.extraDiscard = [];
    snapshot.playerPlayHistory = {};
    snapshot.playerGuessHistory = {};
    snapshot.aiPlayHistory = {};
    snapshot.aiHasJoker = false;
    snapshot.jokerDistributed = false;
    snapshot.attributeAnimations = [];
    snapshot.visualEffectStartedAt = null;
    snapshot.dealt = { player: state.dealt.ai, ai: state.dealt.player };
    snapshot.dice = { player: state.dice.ai, ai: state.dice.player };
    snapshot.setupGuesses = { player: state.setupGuesses.ai, ai: state.setupGuesses.player };
    snapshot.guesses = {
      player: state.guesses.ai || null,
      ai: state.guesses.player || null
    };
    if (!["setup-revealing", "setup-result", "dice-roll"].includes(state.phase)) {
      snapshot.setupGuesses = { player: null, ai: null };
    }
    if (!["setup-result", "dice-roll"].includes(state.phase)) snapshot.setupCard = null;
    if (snapshot.pending) {
      snapshot.pending.owner = snapshot.pending.owner === "player" ? "ai" : "player";
      if (state.pending.owner === "player" && !["result", "game-over"].includes(state.phase)) {
        snapshot.pending.type = null;
      }
    }
    if (snapshot.lastReveal) {
      snapshot.lastReveal.owner = snapshot.lastReveal.owner === "player" ? "ai" : "player";
      snapshot.lastReveal.guesser = snapshot.lastReveal.guesser === "player" ? "ai" : "player";
    }
    if (snapshot.pendingJokerReveal) {
      snapshot.pendingJokerReveal.owner = snapshot.pendingJokerReveal.owner === "player" ? "ai" : "player";
      snapshot.pendingJokerReveal.target = snapshot.pendingJokerReveal.target === "player" ? "ai" : "player";
    }
    if (snapshot.winner) {
      snapshot.winner = snapshot.winner === "player" ? "ai" : "player";
      snapshot.message = snapshot.winner === "player"
        ? `Vitória · ${state.players.ai.name} venceu`
        : `Derrota · ${state.players.player.name} venceu`;
    }
    if (snapshot.startingPlayer) {
      snapshot.startingPlayer = snapshot.startingPlayer === "player" ? "ai" : "player";
    }
    const phaseMap = {
      "player-play": "ai-play",
      "ai-play": "player-play",
      "player-guess": "ai-guess",
      "ai-guess": "player-guess",
      "player-joker-select": "ai-joker-select",
      "ai-joker-select": "player-joker-select"
    };
    snapshot.phase = phaseMap[state.phase] || state.phase;
    if (state.phase === "setup-guess" && state.setupGuesses.ai) {
      snapshot.phase = "setup-wait";
      snapshot.message = "Palpite enviado. Aguardando o outro jogador...";
    }
    if (snapshot.phase === "player-play") snapshot.message = `Vez do jogador ${snapshot.players.player.name}.`;
    else if (snapshot.phase === "player-guess") snapshot.message = "Sua vez de adivinhar.";
    else if (snapshot.phase === "ai-play") snapshot.message = `Aguardando a jogada de ${snapshot.players.ai.name}.`;
    else if (snapshot.phase === "ai-guess") snapshot.message = `Aguardando o palpite de ${snapshot.players.ai.name}.`;
    else if (snapshot.phase === "player-joker-select") snapshot.message = snapshot.pendingJokerReveal?.stage === "swap"
      ? "Escolha uma carta da sua mão para trocar."
      : snapshot.pendingJokerReveal?.stage === "select" ? "Escolha uma carta revelada no leque."
        : "Clique em até duas cartas da mão do adversário.";
    else if (snapshot.phase === "ai-joker-select") snapshot.message = `Aguardando ${snapshot.players.ai.name} selecionar cartas.`;
    return snapshot;
  }

  function receiveOnlineAction(message) {
    if (!isOnlineHost() || !state || !message) return;
    if (message.action === "rematch" && state.phase === "game-over") {
      state.rematch.ai = true;
      if (state.rematch.player) startGame();
      else render();
      return;
    }
    if (state.gameOver) return;
    const type = message.type;
    if (message.action === "setup-guess" && COMMON_CARDS.includes(type) && state.phase === "setup-guess") {
      if (state.setupGuesses.ai) return;
      state.setupGuesses.ai = type;
      if (state.setupGuesses.player) {
        state.phase = "setup-revealing";
        state.message = "Palpites na mesa...";
        render();
        window.clearInterval(clockInterval);
        aiTimeout = window.setTimeout(resolveSetupChallenge, 650);
      } else {
        render();
      }
      return;
    }
    if (message.action === "play" && CARD_TYPES.includes(type) && state.phase === "ai-play") {
      playCard("ai", type);
      return;
    }
    if (message.action === "guess" && CARD_TYPES.includes(type) && state.phase === "ai-guess" && !state.eliminated.includes(type)) {
      submitGuess("ai", type);
      return;
    }
    if (message.action === "use-luck" && state.phase === "ai-guess") {
      applyLuck("ai");
      return;
    }
    if (
      message.action === "joker-reveal"
      && Number.isInteger(message.index)
      && state.phase === "ai-joker-select"
      && state.pendingJokerReveal
      && state.pendingJokerReveal.owner === "ai"
      && message.type === state.pendingJokerReveal.stage
    ) {
      receiveJokerRevealSelection(message.index);
    }
  }

  function applyOnlineSnapshot(snapshot) {
    if (!isOnlineGuest() || !isValidOnlineSnapshot(snapshot)) return false;
    const previousRound = state && state.phase !== "game-over" ? state.round : null;
    const previousVisualId = state && state.visualEffect ? state.visualEffect.id : null;
    const previousVisualStartedAt = state ? state.visualEffectStartedAt : null;
    const previousAttributes = state ? {
      player: getPlayerAttributes(state.players.player),
      ai: getPlayerAttributes(state.players.ai)
    } : null;
    state = snapshot;
    if (state.visualEffect && state.visualEffect.id !== previousVisualId) {
      state.visualEffectStartedAt = performance.now();
      animateVisualEffect();
    } else {
      state.visualEffectStartedAt = previousVisualStartedAt;
    }
    syncSystemEvents(state.systemEvents);
    state.attributeAnimations = previousAttributes && previousRound === snapshot.round
      ? createAttributeAnimations(previousAttributes)
      : [];
    render();
    return true;
  }

  function isValidOnlineSnapshot(snapshot) {
    const phases = [
      "setup-guess", "setup-wait", "setup-revealing", "setup-result", "dice-roll",
      "player-play", "ai-play", "player-guess", "ai-guess",
      "player-joker-select", "ai-joker-select",
      "revealing", "result", "game-over"
    ];
    const validCard = (type) => type === null || CARD_TYPES.includes(type);
    const validPlayer = (player) => (
      player
      && typeof player.name === "string"
      && player.name.length <= 18
      && Number.isInteger(player.hp)
      && player.hp >= 0
      && player.hp <= 5
      && Number.isInteger(player.luck)
      && player.luck >= 0
      && player.luck <= MAX_LUCK
      && Number.isInteger(player.shields)
      && player.shields >= 0
      && player.shields <= 5
      && Number.isInteger(player.extraDrawBlocks)
      && player.extraDrawBlocks >= 0
      && player.extraDrawBlocks <= 10000
      && Array.isArray(player.hand)
      && player.hand.length <= 40
      && player.hand.every(validCard)
      && SPECIAL_CARDS.every((type) => player.hand.filter((card) => card === type).length <= 1)
    );
    const validGuessSet = (guesses) => (
      guesses
      && validCard(guesses.player === undefined ? null : guesses.player)
      && validCard(guesses.ai === undefined ? null : guesses.ai)
    );
    const validAttributes = (attributes) => (
      Array.isArray(attributes)
      && attributes.length <= 8
      && attributes.every((change) => (
        change
        && typeof change.playerName === "string"
        && change.playerName.length <= 18
        && ["hp", "luck", "shields", "cards"].includes(change.attribute)
        && Number.isInteger(change.value)
        && change.value !== 0
        && Math.abs(change.value) <= 10000
      ))
    );
    if (!snapshot || typeof snapshot !== "object" || !phases.includes(snapshot.phase)) return false;
    if (!snapshot.players || !validPlayer(snapshot.players.player) || !validPlayer(snapshot.players.ai)) return false;
    if (!snapshot.rematch || typeof snapshot.rematch.player !== "boolean" || typeof snapshot.rematch.ai !== "boolean") return false;
    if (typeof snapshot.jokerDistributed !== "boolean") return false;
    if (!Number.isInteger(snapshot.round) || snapshot.round < 1 || snapshot.round > 1000) return false;
    if (!Number.isInteger(snapshot.seconds) || snapshot.seconds < 0 || snapshot.seconds > TURN_SECONDS) return false;
    if (typeof snapshot.message !== "string" || snapshot.message.length > 256) return false;
    if (!Array.isArray(snapshot.extraDeck) || snapshot.extraDeck.length > DECK_SIZE) return false;
    if (!Array.isArray(snapshot.extraDiscard) || snapshot.extraDiscard.length > DECK_SIZE) return false;
    if (!Array.isArray(snapshot.publicDiscards) || snapshot.publicDiscards.length > DECK_SIZE
      || !snapshot.publicDiscards.every((type) => CARD_TYPES.includes(type))) return false;
    if (snapshot.pendingJokerReveal !== null && (
      !snapshot.pendingJokerReveal
      || !["player", "ai"].includes(snapshot.pendingJokerReveal.owner)
      || !["player", "ai"].includes(snapshot.pendingJokerReveal.target)
      || !["reveal", "select", "swap"].includes(snapshot.pendingJokerReveal.stage)
      || !Array.isArray(snapshot.pendingJokerReveal.selectedIndices)
      || snapshot.pendingJokerReveal.selectedIndices.length > 2
      || (snapshot.pendingJokerReveal.stage === "swap"
        && !snapshot.pendingJokerReveal.selectedIndices.includes(snapshot.pendingJokerReveal.chosenIndex))
      || !Array.isArray(snapshot.pendingJokerReveal.revealedCards)
      || snapshot.pendingJokerReveal.revealedCards.length !== snapshot.pendingJokerReveal.selectedIndices.length
      || !snapshot.pendingJokerReveal.revealedCards.every((type) => CARD_TYPES.includes(type))
      || new Set(snapshot.pendingJokerReveal.selectedIndices).size !== snapshot.pendingJokerReveal.selectedIndices.length
      || !snapshot.pendingJokerReveal.selectedIndices.every((index) => (
        Number.isInteger(index)
        && index >= 0
        && index < snapshot.players[snapshot.pendingJokerReveal.target].hand.length
      ))
    )) return false;
    if (!Number.isInteger(snapshot.pauseSeconds) || snapshot.pauseSeconds < 0 || snapshot.pauseSeconds > RESULT_PAUSE_SECONDS) return false;
    if (!Number.isInteger(snapshot.resultSequence) || snapshot.resultSequence < 0) return false;
    if (!Number.isInteger(snapshot.visualEffectSequence) || snapshot.visualEffectSequence < 0) return false;
    if (snapshot.visualEffect !== null && (
      !snapshot.visualEffect
      || !Number.isInteger(snapshot.visualEffect.id)
      || snapshot.visualEffect.id < 1
      || !["swap", "reveal"].includes(snapshot.visualEffect.kind)
      || (snapshot.visualEffect.cardType !== undefined && !CARD_TYPES.includes(snapshot.visualEffect.cardType))
      || (snapshot.visualEffect.correct !== undefined && typeof snapshot.visualEffect.correct !== "boolean")
    )) return false;
    if (!Array.isArray(snapshot.systemEvents) || snapshot.systemEvents.length > 40 || !snapshot.systemEvents.every((event) => (
      event
      && Number.isSafeInteger(event.id)
      && event.id > 0
      && Number.isInteger(event.round)
      && event.round >= 1
      && event.round <= 1000
      && (
        (event.kind === "system"
          && typeof event.text === "string"
          && event.text.length > 0
          && event.text.length <= 180)
        || (event.kind === "round-result"
          && CARD_TYPES.includes(event.cardType)
          && typeof event.playedBy === "string"
          && event.playedBy.length <= 18
          && typeof event.guesser === "string"
          && event.guesser.length <= 18
          && (event.guess === undefined || CARD_TYPES.includes(event.guess))
          && (event.effectSummary === undefined || (typeof event.effectSummary === "string" && event.effectSummary.length <= 180))
          && typeof event.correct === "boolean"
          && validAttributes(event.attributes))
      )
    ))) return false;
    if (
      !validCard(snapshot.setupCard)
      || !Array.isArray(snapshot.eliminated)
      || snapshot.eliminated.length > LUCK_ELIMINATIONS
      || !snapshot.eliminated.every((type) => CARD_TYPES.includes(type))
    ) return false;
    if (!validGuessSet(snapshot.guesses) || !validGuessSet(snapshot.setupGuesses)) return false;
    if (snapshot.pending !== null && (
      !snapshot.pending
      || !["player", "ai"].includes(snapshot.pending.owner)
      || !validCard(snapshot.pending.type)
    )) return false;
    if (snapshot.lastReveal && (
      !validCard(snapshot.lastReveal.actualType)
      || (snapshot.lastReveal.guess !== undefined && !validCard(snapshot.lastReveal.guess))
      || !["player", "ai"].includes(snapshot.lastReveal.guesser)
      || typeof snapshot.lastReveal.effectSummary !== "string"
      || snapshot.lastReveal.effectSummary.length > 180
      || typeof snapshot.lastReveal.correct !== "boolean"
      || !validAttributes(snapshot.lastReveal.attributes)
      || (snapshot.lastReveal.revealedCards !== undefined && (
        !Array.isArray(snapshot.lastReveal.revealedCards)
        || snapshot.lastReveal.revealedCards.length > 2
        || !snapshot.lastReveal.revealedCards.every((type) => CARD_TYPES.includes(type))
      ))
      || (snapshot.lastReveal.owner && !["player", "ai"].includes(snapshot.lastReveal.owner))
      || (snapshot.lastReveal.summary && snapshot.lastReveal.summary.length > 256)
    )) return false;
    if (!snapshot.dice || ![snapshot.dice.player, snapshot.dice.ai].every((value) => Number.isInteger(value) && value >= 1 && value <= 6)) return false;
    if (!snapshot.dealt || ![snapshot.dealt.player, snapshot.dealt.ai].every((value) => Number.isInteger(value) && value >= 0 && value <= 7)) return false;
    return true;
  }

  function getCanvasDescription() {
    const playerName = onlineRole ? state.players.player.name : "Você";
    const opponentName = state.players.ai.name;
    return `${playerName}: ${state.players.player.hand.length} cartas, ${state.players.player.hp} vidas. ${opponentName}: ${state.players.ai.hand.length} cartas, ${state.players.ai.hp} vidas. ${state.message}`;
  }

  function renderAccessibleCards() {
    const room = onlineRole === "room" && roomState;
    const ownHand = room
      ? getRoomPlayer()?.hand || []
      : state.phase === "dealing"
        ? state.players.player.hand.slice(0, state.dealt.player)
        : state.players.player.hand;
    const selection = room
      ? roomState.jokerSelection?.ownerId === roomState.you ? roomState.jokerSelection : null
      : state.phase === "player-joker-select" ? state.pendingJokerReveal : null;
    const ownAction = room
      ? roomState.phase === "play" && roomState.turnPlayerId === roomState.you ? "play"
        : roomState.phase === "joker-swap" && selection ? "swap" : ""
      : state.phase === "player-play" ? "play"
        : selection?.stage === "swap" ? "swap" : "";
    const opponentCount = selection && ["reveal", "select"].includes(selection.stage)
      ? room
        ? roomState.players.find((player) => player.id === selection.targetId)?.handCount || 0
        : state.players[selection.target].hand.length
      : 0;
    const revealedCards = selection?.cards || selection?.revealedCards || [];
    const opponentCards = Array.from({ length: opponentCount }, (_, index) => {
      const position = selection.selectedIndices.indexOf(index);
      return { index, type: position < 0 ? null : revealedCards[position], selected: position >= 0 };
    }).filter((card) => selection.stage === "reveal" || card.selected);
    const spectatorHands = room && roomState.spectator ? roomState.players.map((player) => [player.nickname, player.hand]) : null;
    const key = JSON.stringify([Boolean(room), ownHand, ownAction, selection?.stage, opponentCards, spectatorHands]);
    if (key === accessibleCardsKey) return;
    accessibleCardsKey = key;
    const hadFocus = accessibleCards.contains(document.activeElement);
    accessibleCards.replaceChildren();

    const ownGroup = document.createElement("div");
    ownGroup.setAttribute("role", "group");
    ownGroup.setAttribute("aria-label", room && roomState.spectator ? `Cartas de ${getRoomPlayer().nickname}` : "Suas cartas");
    ownHand.forEach((type, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${index + 1}. ${CARDS[type].name}`;
      button.setAttribute("aria-label", `Carta ${index + 1}: ${CARDS[type].name}. ${CARDS[type].effect}`);
      button.disabled = !ownAction;
      button.addEventListener("click", () => {
        if (room) {
          if (ownAction === "play") playRoomCard(index);
          else roomSession?.sendAction({ action: "joker-swap", index });
        } else if (ownAction === "play") playCard("player", type);
        else submitJokerReveal(index);
      });
      ownGroup.append(button);
    });
    accessibleCards.append(ownGroup);
    if (spectatorHands) {
      for (const [nickname, hand] of spectatorHands.slice(1)) {
        const group = document.createElement("div");
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", `Cartas de ${nickname}`);
        for (const type of hand || []) {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = CARDS[type].name;
          button.disabled = true;
          group.append(button);
        }
        accessibleCards.append(group);
      }
    }

    if (opponentCards.length) {
      const opponentGroup = document.createElement("div");
      opponentGroup.setAttribute("role", "group");
      opponentGroup.setAttribute("aria-label", selection.stage === "reveal" ? "Revelar cartas do adversário" : "Escolher carta revelada");
      for (const card of opponentCards) {
        const button = document.createElement("button");
        button.type = "button";
        const description = card.type ? CARDS[card.type].name : "virada";
        button.textContent = `${card.index + 1}. ${description}`;
        button.setAttribute("aria-label", `Carta ${card.index + 1} do adversário: ${description}`);
        button.disabled = selection.stage === "reveal" && card.selected;
        button.addEventListener("click", () => {
          if (room) roomSession?.sendAction({ action: selection.stage === "reveal" ? "joker-reveal" : "joker-pick", index: card.index });
          else submitJokerReveal(card.index);
        });
        opponentGroup.append(button);
      }
      accessibleCards.append(opponentGroup);
    }
    if (hadFocus) (accessibleCards.querySelector("button:not(:disabled)") || canvas).focus();
  }

  function renderActions() {
    if (roomState && onlineRole === "room") {
      const renderKey = `room:${roomState.phase}:${roomState.you}:${roomState.turnPlayerId}:${roomState.guessed}:${(roomState.eliminated || []).join(",")}`;
      if (renderKey === actionRenderKey) return;
      actionRenderKey = renderKey;
      actionArea.replaceChildren();
      if (roomState.spectator) return;
      if (roomState.phase === "setup-guess" && !roomState.guessed) {
        COMMON_CARDS.forEach((type, index) => {
          addGuessButton(type, () => roomSession?.sendAction({ action: "setup-guess", guess: type }), index, COMMON_CARDS.length);
        });
      } else if (roomState.phase === "guess" && roomState.turnPlayerId !== roomState.you && !roomState.guessed) {
        CARD_TYPES.forEach((type, index) => {
          const button = addGuessButton(type, () => roomSession?.sendAction({ action: "guess", guess: type }), index, CARD_TYPES.length);
          button.disabled = (roomState.eliminated || []).includes(type);
          button.classList.toggle("is-eliminated", button.disabled);
        });
      }
      return;
    }
    const renderKey = `${state.phase}:${state.eliminated.join(",")}:${actionArea.clientWidth}`;
    if (renderKey === actionRenderKey) return;
    actionRenderKey = renderKey;
    actionArea.replaceChildren();

    if (state.phase === "setup-guess") {
      COMMON_CARDS.forEach((type, index) => {
        addGuessButton(type, () => submitSetupGuess(type), index, COMMON_CARDS.length);
      });
    } else if (state.phase === "player-guess") {
      CARD_TYPES.forEach((type, index) => {
        const button = addGuessButton(type, () => submitGuess("player", type), index, CARD_TYPES.length);
        button.disabled = state.eliminated.includes(type);
        button.classList.toggle("is-eliminated", state.eliminated.includes(type));
      });
    }
  }

  function addGuessButton(type, onClick, index, count) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "guess-button guess-card";
    button.setAttribute("aria-label", `${CARDS[type].name}: ${CARDS[type].effect}`);
    button.title = CARDS[type].effect;
    const emoji = document.createElement("span");
    emoji.className = "guess-card-emoji";
    emoji.textContent = CARDS[type].emoji;
    const name = document.createElement("span");
    name.className = "guess-card-name";
    name.textContent = CARDS[type].name;
    button.append(emoji, name);
    button.style.setProperty("--fan-z", String(index + 1));
    button.style.setProperty("--card-accent", CARDS[type].color);
    button.addEventListener("click", onClick);
    actionArea.append(button);
    return button;
  }

  function updateTimer() {
    timerValue.textContent = String(state.seconds);
    timer.classList.toggle("is-low", state.seconds <= 10);
    const timedPhases = ["player-play", "player-guess", "setup-guess", "player-joker-select"];
    if (onlineRole) timedPhases.push("ai-play", "ai-guess", "ai-joker-select");
    timer.hidden = !timedPhases.includes(state.phase);
  }

  function getRoomPlayer() {
      return roomState.spectator ? roomState.players[0] : roomState.players.find((player) => player.id === roomState.you);
  }

  function getRoomOpponents() {
      const ownIndex = roomState.players.findIndex((player) => player.id === getRoomPlayer()?.id);
      const opponents = [...roomState.players.slice(ownIndex + 1), ...roomState.players.slice(0, ownIndex)];
      return opponents.length === 3 ? [opponents[1], opponents[2], opponents[0]] : opponents;
  }

  function updateRoundIndicator(round, opening) {
    roundLabel.textContent = opening ? "Abertura" : "Rodada";
    roundValue.hidden = opening;
    roundValue.textContent = String(round);
    roundIndicator.setAttribute("aria-label", opening ? "Abertura" : `Rodada ${round}`);
  }

  function updatePlayerHud(element, player, active) {
    element.hidden = !player;
    if (!player) return;
    const name = player.nickname || player.name;
    const avatar = element.querySelector(".hud-avatar");
    const avatarKey = globalThis.BlefeAvatars?.isValid(player.avatar)
      ? `avatar:${player.avatar}` : `initial:${name}`;
    if (avatar.dataset?.renderKey !== avatarKey) {
      if (avatarKey.startsWith("avatar:")) globalThis.BlefeAvatars.render(avatar, player.avatar);
      else avatar.textContent = Array.from(name.trim())[0]?.toLocaleUpperCase("pt-BR") || "?";
      if (avatar.dataset) avatar.dataset.renderKey = avatarKey;
    }
    const nameLabel = element.querySelector(".hud-name");
    if (nameLabel) nameLabel.textContent = name;
    element.classList.toggle("is-active", active);
    element.classList.toggle("is-eliminated", Boolean(player.eliminated));
    element.setAttribute("aria-label", `${name}: vida ${player.hp} de 5, escudo ${player.shields} de 5, sorte ${player.luck} de 5${active ? ", vez de jogar" : ""}`);
    for (const [stat, value] of Object.entries({ hp: player.hp, shields: player.shields, luck: player.luck })) {
      const count = Math.max(0, Math.min(5, value));
      const segments = Array.from({ length: 5 }, (_, index) => index < count ? "16 4" : "0 20");
      element.querySelector(`[data-stat="${stat}"]`).setAttribute("stroke-dasharray", `${segments.join(" ")} 0 200`);
    }
  }

  function renderRoom() {
      if (!roomState) return;
      spectatorIndicator.hidden = !roomState.spectator;
      drawTable();
      const localPlayer = getRoomPlayer();
      const players = [localPlayer, ...getRoomOpponents()];
      while (sideHuds.length < Math.max(0, players.length - 2)) {
        const hud = opponentHud.cloneNode(true);
        hud.removeAttribute("id");
        hud.classList.remove("opponent-hud");
        hud.classList.add("side-hud", `seat-${sideHuds.length + 2}`);
        opponentHud.parentElement.append(hud);
        sideHuds.push(hud);
      }
      [ownHud, opponentHud, ...sideHuds].forEach((hud, index) => {
        const player = players[index];
        updatePlayerHud(hud, player, roomState.phase !== "finished" && roomState.turnPlayerId === player?.id);
        hud.dataset.playerId = player?.id || "";
        const candidate = roomState.phase === "swap-target" && roomState.swapChoice?.ownerId === roomState.you
          && roomState.swapChoice.candidates.includes(player?.id);
        hud.classList.toggle("is-swap-candidate", Boolean(candidate));
        if (candidate) hud.setAttribute("role", "button");
        else hud.removeAttribute("role");
        hud.tabIndex = candidate ? 0 : -1;
      });
      gameShell.classList.toggle("has-four-players", roomState.players.length > 2);
      updateRoundIndicator(roomState.round, roomState.opening);
      roundCountdown.hidden = !roomState.nextTurnAt;
      if (roomState.nextTurnAt) {
        roundCountdownValue.textContent = String(Math.max(0, Math.ceil((roomState.nextTurnAt - Date.now()) / 1000)));
      }
      timer.hidden = !Number.isInteger(roomState.seconds);
      timerValue.textContent = String(roomState.seconds ?? 0);
      timer.classList.toggle("is-low", (roomState.seconds ?? 0) <= 10);
      useLuckButton.hidden = true;
      if (!roomState.spectator && roomState.phase === "guess" && roomState.turnPlayerId !== roomState.you) {
        const own = getRoomPlayer();
        useLuckButton.hidden = false;
        useLuckButton.disabled = !own || own.luck < 1 || (roomState.eliminated || []).length > 0;
        updateLuckButtonLabel(own?.luck || 0);
      }
      tableOverlay.hidden = roomState.phase !== "finished";
      const winner = roomState.players.find((player) => player.id === roomState.winnerId);
      tableResult.textContent = winner ? `${winner.nickname} venceu a partida!` : "";
      const rematchRequested = roomState.rematchRequests?.includes(roomState.you);
      const readyCount = roomState.rematchRequests?.length || 0;
      tableRestartButton.hidden = roomState.phase !== "finished" || roomState.spectator;
      tableRestartButton.disabled = rematchRequested;
      tableRestartButton.textContent = rematchRequested
        ? readyCount === roomState.players.length ? "Reiniciando..." : "Aguardando jogadores..."
        : "Pedir revanche";
      restartButton.hidden = true;
      const own = getRoomPlayer();
      actionArea.hidden = roomState.spectator || !(roomState.opening
        ? roomState.phase === "setup-guess" && !roomState.guessed
        : roomState.phase === "guess"
        && roomState.turnPlayerId !== roomState.you
        && !roomState.guessed
        && own && !own.eliminated);
      gameShell.classList.toggle("is-choosing", !actionArea.hidden);
      renderActions();
      renderAccessibleCards();
      const owner = roomState.players.find((player) => player.id === roomState.turnPlayerId);
      canvas.setAttribute("aria-label", roomState.spectator
        ? `Assistindo à partida entre ${roomState.players.map((player) => player.nickname).join(" e ")}. Rodada ${roomState.round}.`
        : roomState.phase === "play"
        ? `${roomState.turnPlayerId === roomState.you ? "Sua vez" : `Vez de ${owner?.nickname || "jogador"}`}. Rodada ${roomState.round}.`
        : roomState.phase === "swap-target"
        ? roomState.swapChoice?.ownerId === roomState.you
          ? "Troca: escolha o jogador com quem trocar de mão em 15 segundos."
          : "Aguardando o jogador escolher com quem trocar de mão."
        : roomState.phase === "setup-guess"
          ? "Palpite de abertura. Adivinhe a carta central."
          : roomState.phase === "joker-reveal"
            ? "Coringa: escolha cartas na mão do adversário."
            : roomState.phase === "joker-select"
              ? "Coringa: escolha uma das cartas reveladas no leque adversário."
            : roomState.phase === "joker-swap"
              ? "Coringa: escolha uma carta da sua mão para trocar."
          : `${roomState.round}: ${roomState.phase === "guess" ? "adivinhem a carta" : "resultado"}.`);
  }

  function updateRoomClock() {
    window.clearInterval(roomClockInterval);
    roomClockInterval = null;
    if (!roomState?.deadlineAt && !roomState?.nextTurnAt) return;
    const tick = () => {
      if (roomState?.deadlineAt) {
        const seconds = Math.max(0, Math.ceil((roomState.deadlineAt - Date.now()) / 1000));
        timerValue.textContent = String(seconds);
        timer.classList.toggle("is-low", seconds <= 10);
        timer.hidden = false;
      }
      if (roomState.nextTurnAt) {
        roundCountdown.hidden = false;
        roundCountdownValue.textContent = String(Math.max(0, Math.ceil((roomState.nextTurnAt - Date.now()) / 1000)));
      } else roundCountdown.hidden = true;
    };
    tick();
    roomClockInterval = window.setInterval(tick, 250);
  }

  function getTableLayout(mobile) {
    return mobile
      ? {
        extra: { x: 150, y: 700, width: 96, height: 138 },
        guesses: { player: { x: 190, y: 470 }, opponent: { x: 510, y: 470 }, width: 82, height: 118 },
        dice: { player: { x: 270, y: 650 }, opponent: { x: 510, y: 650 } }
      }
      : {
        extra: { x: 320, y: 305, width: 76, height: 108 },
        guesses: { player: { x: 350, y: 195 }, opponent: { x: 692, y: 195 }, width: 58, height: 84 },
        dice: { player: { x: 455, y: 356 }, opponent: { x: 645, y: 356 } }
      };
  }

  function roomSeatPosition(index) {
    const mobile = isMobileCanvas();
    const centerY = mobile ? 650 : 356;
    if (index === 0) return { x: canvasWidth / 2, y: mobile ? 1180 : 596 };
    if (index === 1) return { x: canvasWidth / 2, y: mobile ? 250 : 88 };
    return { x: index === 2 ? canvasWidth - (mobile ? 92 : 88) : (mobile ? 92 : 88), y: centerY };
  }

  function drawTurnArrows(ctx) {
    const mobile = isMobileCanvas();
    const room = roomState && onlineRole === "room";
    const players = room ? [getRoomPlayer(), ...getRoomOpponents()] : [state.players.player, state.players.ai];
    const guessing = room ? ["guess", "setup-guess"].includes(roomState.phase) : ["player-guess", "ai-guess", "setup-guess"].includes(state.phase);
    const activeSeats = [];
    players.forEach((player, index) => {
      if (!player || player.eliminated) return;
      const owner = room ? player.id === roomState.turnPlayerId : (index === 0 ? state.startingPlayer === "player" : state.startingPlayer === "ai");
      const active = room
        ? roomState.phase === "setup-guess" || (roomState.phase === "guess" ? !owner : roomState.phase === "play" && owner)
        : state.phase === "setup-guess" || (["player-guess", "ai-guess"].includes(state.phase) ? !owner : ["player-play", "ai-play"].includes(state.phase) && owner);
      if (active) activeSeats.push(index);
    });
    if (!activeSeats.length) return;

    const centerX = canvasWidth / 2;
    const centerY = mobile ? 650 : 356;
    const radius = mobile ? 122 : 98;
    const seatAngles = [Math.PI / 2, -Math.PI / 2, 0, Math.PI];
    const seatCount = Math.max(2, Math.min(4, players.length));
    const span = Math.PI * 2 / seatCount - .42;
    const unoColors = ["#ef6c67", "#e7c967", "#7bc99c", "#7ec9e8"];
    const width = mobile ? 11 : 8;
    const drawArrow = (angle, color, alpha, glow) => {
      const head = (mobile ? 26 : 20) / radius;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      if (glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = mobile ? 18 : 12;
      }
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, angle - span, angle - head * .6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(centerX + (radius + width * 1.5) * Math.cos(angle - head), centerY + (radius + width * 1.5) * Math.sin(angle - head));
      ctx.lineTo(centerX + radius * Math.cos(angle + head * .3), centerY + radius * Math.sin(angle + head * .3));
      ctx.lineTo(centerX + (radius - width * 1.5) * Math.cos(angle - head), centerY + (radius - width * 1.5) * Math.sin(angle - head));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    ctx.save();
    for (let index = 0; index < seatCount; index += 1) {
      drawArrow(seatAngles[index], unoColors[index], .22, false);
    }
    const activeColor = guessing ? "#7ec9e8" : "#c9ef74";
    activeSeats.forEach((index) => drawArrow(seatAngles[index], activeColor, 1, true));
    ctx.restore();
  }
  function drawRoomTable(ctx) {
      const mobile = isMobileCanvas();
      const width = canvasWidth;
      const height = canvasHeight;
      drawTableSurface(ctx);
      ctx.strokeStyle = "rgba(207, 231, 183, .24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2, mobile ? width * .45 : width * .43, mobile ? height * .45 : height * .39, 0, 0, Math.PI * 2);
      ctx.stroke();

      const own = getRoomPlayer();
      const opponents = getRoomOpponents();
      const opponent = opponents[0];
      opponents.forEach((player) => { if (!player.eliminated) drawRoomOpponentHand(ctx, player); });

      const centerY = mobile ? 650 : 356;
      drawDiscardPile(ctx, width / 2, centerY, roomState.publicDiscards || [],
        ["setup-guess", "guess"].includes(roomState.phase));
      if (own && !own.eliminated) drawRoomHand(ctx, own.hand || []);
      if (!["setup-guess", "guess"].includes(roomState.phase)) drawRoomExtraDeck(ctx);
      drawRoomGuessMarkers(ctx);
      drawTurnArrows(ctx);
      drawCardFlight(ctx);
      drawSwapAnimation(ctx);
      if (roomState.phase === "swap-target") drawSwapTargetBanner(ctx);
    
      if (roomState.phase === "dice-roll" && roomState.dice && own && opponent) {
        if (roomState.players.length > 2) {
          [own, ...opponents].forEach((player, index) => {
            if (!roomState.dice[player.id]) return;
            const position = roomSeatPosition(index);
            const x = index < 2 ? position.x + (index === 0 ? -1 : 1) * (mobile ? 190 : 170)
              : position.x + (index === 2 ? -140 : 140);
            const y = index === 0 ? centerY + (mobile ? 155 : 110)
              : index === 1 ? centerY - (mobile ? 155 : 110) : position.y;
            drawDie(ctx, x, y, roomState.dice[player.id]);
          });
        } else {
          const dice = getTableLayout(mobile).dice;
          drawDie(ctx, dice.player.x, dice.player.y, roomState.dice[own.id]);
          drawDie(ctx, dice.opponent.x, dice.opponent.y, roomState.dice[opponent.id]);
        }
      }

      function drawRoomExtraDeck(ctx) {
        const mobile = isMobileCanvas();
        const count = roomState.extraDeckCount || 0;
        const extra = roomState.players.length > 2
          ? { x: canvasWidth - (mobile ? 140 : 120), y: mobile ? 950 : 550, width: mobile ? 96 : 76, height: mobile ? 138 : 108 }
          : getTableLayout(mobile).extra;
        const { x, y, width: cardWidth, height: cardHeight } = extra;
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(226,238,221,.72)";
        ctx.font = `${mobile ? 15 : 9}px Consolas, monospace`;
        ctx.fillText("EXTRAS", x + cardWidth / 2, y - 15);
        if (count > 0) {
          const visibleLayers = Math.min(8, Math.max(2, Math.ceil(Math.sqrt(count))));
          for (let index = visibleLayers - 1; index >= 0; index -= 1) {
            drawCard(
              ctx,
              x + index * 2,
              y + index * 2,
              null,
              cardWidth,
              cardHeight
            );
          }
        }

        ctx.fillStyle = "#c9ef74";
        ctx.font = `bold ${mobile ? 17 : 11}px Consolas, monospace`;
        ctx.fillText(String(count), x + cardWidth / 2, y + cardHeight + 20);
        ctx.restore();
      }

      function drawRoomGuessMarkers(ctx) {
        const guesses = roomState.setupGuesses || roomState.guesses;
        if (!guesses) return;
        const mobile = isMobileCanvas();
        const layout = getTableLayout(mobile).guesses;
        for (const [playerId, guess] of Object.entries(guesses)) {
          const player = roomState.players.find((candidate) => candidate.id === playerId);
          if (!player || !CARD_TYPES.includes(guess)) continue;
          const seat = [own, ...opponents].findIndex((candidate) => candidate?.id === playerId);
          const seatPosition = roomSeatPosition(seat);
          const position = seat === 0 ? layout.player : seat === 1 ? layout.opponent
            : seat > 1 ? { x: seatPosition.x + (seat === 2 ? -layout.width - 35 : 35), y: seatPosition.y - layout.height / 2 } : null;
          if (!position) continue;
          drawCard(ctx, position.x, position.y, guess, layout.width, layout.height);
          ctx.fillStyle = "rgba(226,238,221,.78)";
          ctx.font = `${mobile ? 12 : 8}px Consolas, monospace`;
          ctx.textAlign = "center";
          ctx.fillText(player.nickname, position.x + layout.width / 2, position.y - (mobile ? 12 : 8));
        }
      }

  }

  function drawSwapTargetBanner(ctx) {
    const choice = roomState.swapChoice;
    if (!choice) return;
    const mobile = isMobileCanvas();
    const mine = choice.ownerId === roomState.you;
    const owner = roomState.players.find((player) => player.id === choice.ownerId);
    const seconds = Math.max(0, Math.ceil(((roomState.deadlineAt || Date.now()) - Date.now()) / 1000));
    const text = mine ? `ESCOLHA COM QUEM TROCAR · ${seconds}s` : `${(owner?.nickname || "Jogador").toUpperCase()} ESTÁ ESCOLHENDO A TROCA · ${seconds}s`;
    const centerY = mobile ? 650 : 356;
    ctx.save();
    ctx.font = `bold ${mobile ? 20 : 14}px Segoe UI, sans-serif`;
    const width = ctx.measureText(text).width + 36;
    const height = mobile ? 44 : 34;
    ctx.fillStyle = "rgba(8,20,14,.82)";
    ctx.strokeStyle = mine ? "#d9c477" : "rgba(226,238,221,.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(canvasWidth / 2 - width / 2, centerY - height / 2, width, height, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = mine ? "#f1e3a3" : "#e2eedd";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvasWidth / 2, centerY + 1);
    ctx.restore();
  }

  function getRoomOpponentCardLayouts(opponent) {
    const mobile = isMobileCanvas();
    const seat = getRoomOpponents().findIndex((player) => player.id === opponent.id) + 1;
    const count = opponent.handCount || 0;
    if (seat > 1) {
      const position = roomSeatPosition(seat);
      const spacing = count > 1 ? Math.min(mobile ? 38 : 25, (mobile ? 260 : 175) / (count - 1)) : 0;
      return Array.from({ length: count }, (_, index) => ({
        index, x: position.x, y: position.y + (index - (count - 1) / 2) * spacing,
        width: mobile ? 90 : 72, height: mobile ? 126 : 100,
        angle: seat === 2 ? Math.PI / 2 : -Math.PI / 2
      }));
    }
    const spacing = count > 1 ? Math.min(mobile ? 42 : 30, (mobile ? 460 : 520) / (count - 1)) : 0;
    const startX = canvasWidth / 2 - ((count - 1) * spacing) / 2;
    return Array.from({ length: count }, (_, index) => {
      const normalized = count > 1 ? (index / (count - 1)) * 2 - 1 : 0;
      return { index, x: startX + index * spacing, y: (mobile ? 250 : 88) + Math.abs(normalized) * 9, width: 94, height: 132 };
    });
  }

  function drawRoomOpponentHand(ctx, opponent) {
    const selection = roomState.jokerSelection?.ownerId === roomState.you
      && roomState.jokerSelection.targetId === opponent.id ? roomState.jokerSelection : null;
    const selectable = selection?.stage === "reveal";
    const layouts = getRoomOpponentCardLayouts(opponent);
    if (roomState.spectator) {
      drawSpectatorHand(ctx, opponent.hand || [], getRoomOpponents().findIndex((player) => player.id === opponent.id) + 1);
      return;
    }
    for (const layout of layouts) {
      const selected = selection?.selectedIndices.includes(layout.index);
      const hovered = selectable && hoverOpponentCard === layout.index && !selected;
      const y = layout.y - (hovered ? 12 : 0);
      drawCard(
        ctx,
        layout.x - layout.width / 2,
        y - layout.height / 2,
        null,
        layout.width,
        layout.height,
        layout.angle || 0,
        selected || hovered
      );
    }
    drawRevealedOpponentCards(ctx, layouts, selection, selection?.cards || []);
  }

  function getRoomOpponentCardAtPointer(event, opponent) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvasWidth / rect.width);
    const y = (event.clientY - rect.top) * (canvasHeight / rect.height);
    return opponentCardAtPoint(x, y, getRoomOpponentCardLayouts(opponent), roomState.jokerSelection);
  }

  function getRoomCardLayouts(hand) {
      const mobile = isMobileCanvas();
      const count = hand.length;
      const size = handSize(count);
      const spacing = count > 1 ? Math.min(76, (mobile ? 600 : 720) / (count - 1)) : 0;
      const startX = canvasWidth / 2 - ((count - 1) * spacing) / 2;
      return hand.map((type, index) => ({
        index,
        type,
        ...size,
        x: startX + index * spacing,
        y: (mobile ? 1180 : 596) + Math.abs(count > 1 ? (index / (count - 1)) * 2 - 1 : 0) * 18,
        angle: count > 1 ? ((index / (count - 1)) * 2 - 1) * .34 : 0
      }));
  }

  function handSize(count) {
    const scale = count > 18 ? .78 : count > 9 ? .88 : 1;
    return { width: cardWidth() * scale, height: cardHeight() * scale };
  }

  function drawRoomHand(ctx, hand) {
      if (roomState.spectator) {
        drawSpectatorHand(ctx, hand, 0);
        return;
      }
      const compacted = !roomState.spectator && ["setup-guess", "guess", "setup-result", "dice-roll"].includes(roomState.phase);
      if (compacted) {
        const mobile = isMobileCanvas();
        const spacing = hand.length > 1 ? Math.min(mobile ? 4 : 3, 30 / (hand.length - 1)) : 0;
        hand.forEach((type, index) => {
          drawCard(ctx, (mobile ? 160 : 185) + index * spacing, mobile ? 1050 : 470, type, mobile ? 72 : 62, mobile ? 98 : 84);
        });
        return;
      }

      const layouts = getRoomCardLayouts(hand);
      const canPlay = (roomState.phase === "play" && roomState.turnPlayerId === roomState.you)
        || (roomState.phase === "joker-swap" && roomState.jokerSelection?.ownerId === roomState.you);
      for (const layout of layouts) {
        if (canPlay && layout.index === hoverCard) continue;
        drawHandCard(ctx, layout, 0);
      }
      if (canPlay && hoverCard >= 0 && layouts[hoverCard]) drawHandCard(ctx, layouts[hoverCard], hoverProgress);
      if (hand.length > 0) {
        ctx.fillStyle = "rgba(226,238,221,.76)";
        ctx.font = `${isMobileCanvas() ? 14 : 9}px Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.fillText(roomState.phase === "joker-swap" && canPlay ? "CLIQUE NA CARTA PARA TROCAR"
          : canPlay ? "SUA VEZ · CLIQUE PARA JOGAR"
            : roomState.spectator ? `CARTAS DE ${getRoomPlayer().nickname.toUpperCase()}` : "SUA MÃO",
        canvasWidth / 2, isMobileCanvas() ? canvasHeight - 18 : 704);
      }
    }

  function drawSpectatorHand(ctx, hand, seat) {
    const mobile = isMobileCanvas();
    const horizontal = seat < 2;
    const cardWidth = mobile ? 68 : 60;
    const cardHeight = mobile ? 96 : 84;
    const perRow = horizontal ? Math.max(1, Math.floor((canvasWidth - 180) / (cardWidth + 3)))
      : Math.max(1, Math.floor((mobile ? 500 : 310) / (cardWidth + 3)));
    const position = roomSeatPosition(seat);
    hand.forEach((type, index) => {
      const row = Math.floor(index / perRow);
      const count = Math.min(perRow, hand.length - row * perRow);
      const column = index % perRow;
      const x = horizontal ? position.x + (column - (count - 1) / 2) * (cardWidth + 3)
        : position.x + (seat === 2 ? -1 : 1) * row * (cardHeight + 3);
      const y = horizontal ? position.y + (seat === 0 ? -1 : 1) * row * (cardHeight + 3)
        : position.y + (column - (count - 1) / 2) * (cardWidth + 3);
      const angle = horizontal ? 0 : seat === 2 ? Math.PI / 2 : -Math.PI / 2;
      drawCard(ctx, x - cardWidth / 2, y - cardHeight / 2, type, cardWidth, cardHeight, angle);
    });
  }

  function drawTableSurface(ctx) {
    const themeIndex = roomState && onlineRole === "room" ? roomState.tableTheme : state.tableTheme;
    if (!tableSurfaceCache || tableSurfaceCache.themeIndex !== themeIndex
      || tableSurfaceCache.width !== canvas.width || tableSurfaceCache.height !== canvas.height) {
      const surface = document.createElement("canvas");
      surface.width = canvas.width;
      surface.height = canvas.height;
      const surfaceContext = surface.getContext("2d");
      surfaceContext.setTransform(canvasPixelRatio, 0, 0, canvasPixelRatio, 0, 0);
      paintTableSurface(surfaceContext, themeIndex);
      tableSurfaceCache = { surface, themeIndex, width: canvas.width, height: canvas.height };
    }
    ctx.drawImage(tableSurfaceCache.surface, 0, 0, canvasWidth, canvasHeight);
  }

  function paintTableSurface(ctx, themeIndex) {
    const theme = TABLE_THEMES[themeIndex] || TABLE_THEMES[0];
    const width = canvasWidth;
    const height = canvasHeight;
    ctx.clearRect(0, 0, width, height);
    const felt = ctx.createLinearGradient(0, 0, width, height);
    felt.addColorStop(0, theme.top);
    felt.addColorStop(1, theme.bottom);
    ctx.fillStyle = felt;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.strokeStyle = theme.pattern;
    ctx.fillStyle = theme.pattern;
    ctx.lineWidth = 1;
    if (theme.style === "lines") {
      for (let x = 20; x < width; x += 38) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
    } else if (theme.style === "diamonds") {
      for (let x = -height; x < width + height; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height, height);
        ctx.moveTo(x, height);
        ctx.lineTo(x + height, 0);
        ctx.stroke();
      }
    } else if (theme.style === "rings") {
      for (let y = 30; y < height + 30; y += 60) {
        for (let x = 30; x < width + 30; x += 60) {
          ctx.beginPath();
          ctx.arc(x, y, 14, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else if (theme.style === "waves") {
      for (let y = 20; y < height; y += 30) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 10) ctx.lineTo(x, y + Math.sin(x / 30) * 6);
        ctx.stroke();
      }
    } else if (theme.style === "grid") {
      for (let x = 0; x < width; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 44) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }    } else {
      for (let y = 24; y < height; y += 38) {
        for (let x = 24; x < width; x += 38) {
          ctx.beginPath();
          ctx.arc(x + (Math.floor(y / 38) % 2) * 19, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawTable() {
    if (roomState && onlineRole === "room") {
      drawRoomTable(context);
      return;
    }
    const ctx = context;
    if (isMobileCanvas()) {
      drawMobileTable(ctx);
      return;
    }
    const width = canvasWidth;
    const height = canvasHeight;
    drawTableSurface(ctx);

    const glow = ctx.createRadialGradient(width / 2, height / 2, 25, width / 2, height / 2, 430);
    glow.addColorStop(0, "rgba(181, 222, 155, .08)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(207, 231, 183, .28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(width / 2, height / 2 + 5, 466, 239, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (!GUESS_PHASES.includes(state.phase)) drawExtraDeck(ctx);
    drawAiHand(ctx);
    drawCenter(ctx, width / 2, 356);
    drawPlayerHand(ctx);
    drawGuessMarkers(ctx);
    drawVisualEffect(ctx);

    drawTurnArrows(ctx);
    drawCardFlight(ctx);
    drawSwapAnimation(ctx);

    if (state.phase === "dice-roll") drawDice(ctx);

  }

  function drawMobileTable(ctx) {
    const width = canvasWidth;
    const height = canvasHeight;
    drawTableSurface(ctx);

    const glow = ctx.createRadialGradient(width / 2, height / 2, 45, width / 2, height / 2, height * .62);
    glow.addColorStop(0, "rgba(181, 222, 155, .07)");
    glow.addColorStop(1, "rgba(0, 0, 0, .1)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(207, 231, 183, .12)";
    ctx.lineWidth = 1;
    roundRect(ctx, 10, 10, width - 20, height - 20, 12);
    ctx.stroke();

    ctx.strokeStyle = "rgba(207, 231, 183, .28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(width / 2, height / 2, width * .46, height * .46, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (!GUESS_PHASES.includes(state.phase)) drawExtraDeck(ctx);
    drawAiHand(ctx);
    drawCenter(ctx, width / 2, 650);
    drawPlayerHand(ctx);
    drawGuessMarkers(ctx);
    drawVisualEffect(ctx);

    drawTurnArrows(ctx);
    drawCardFlight(ctx);
    drawSwapAnimation(ctx);

    if (state.phase === "dice-roll") drawDice(ctx);
  }

  function drawVisualEffect(ctx) {
    if (!state.visualEffect || state.visualEffectStartedAt === null) return;
    const progress = (performance.now() - state.visualEffectStartedAt) / 1000;
    if (progress < 0 || progress >= 1) return;
    const mobile = isMobileCanvas();
    const centerX = canvasWidth / 2;
    const centerY = mobile ? 650 : 356;
    const alpha = 1 - progress;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (state.visualEffect.kind === "swap") {
      const size = (mobile ? 48 : 36) + progress * (mobile ? 36 : 28);
      ctx.fillStyle = "#d9c477";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `bold ${Math.round(size)}px 'Segoe UI Symbol', sans-serif`;
      ctx.fillText("⇄", centerX, centerY);
      ctx.font = `bold ${mobile ? 18 : 13}px 'Segoe UI', sans-serif`;
      ctx.fillText("MÃOS TROCADAS", centerX, centerY + (mobile ? 78 : 58));
    }
    ctx.restore();
  }

  function drawExtraDeck(ctx) {
    const mobile = isMobileCanvas();
    const { x, y, width: cardWidth, height: cardHeight } = getTableLayout(mobile).extra;
    const canDraw = state.extraDeck.length > 0;
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(226, 238, 221, .72)";
    ctx.font = `${mobile ? 15 : 9}px Consolas, monospace`;
    ctx.fillText("EXTRAS", x + cardWidth / 2, y - 15);
    if (canDraw) {
      const offset = state.extraDeck.length > 1 ? 4 : 0;
      drawCard(ctx, x + offset, y + offset, null, cardWidth, cardHeight);
      drawCard(ctx, x, y, null, cardWidth, cardHeight);
    } else {
      ctx.fillStyle = "rgba(15, 33, 29, .55)";
      roundRect(ctx, x, y, cardWidth, cardHeight, 9);
      ctx.fill();
      ctx.strokeStyle = "rgba(208, 235, 190, .25)";
      roundRect(ctx, x + 4, y + 4, cardWidth - 8, cardHeight - 8, 7);
      ctx.stroke();
    }
    ctx.fillStyle = "#c9ef74";
    ctx.font = `bold ${mobile ? 17 : 11}px Consolas, monospace`;
    ctx.fillText(String(state.extraDeck.length), x + cardWidth / 2, y + cardHeight + 20);
    ctx.restore();
  }

  function drawAiHand(ctx) {
    const layouts = getOpponentCardLayouts();
    const selection = state.phase === "player-joker-select"
      && state.pendingJokerReveal
      && state.pendingJokerReveal.target === "ai" ? state.pendingJokerReveal : null;
    const selectable = selection?.stage === "reveal";
    for (const layout of layouts) {
      const selected = selection?.selectedIndices.includes(layout.index);
      const hovered = selectable && layout.index === hoverOpponentCard;
      const y = layout.y - (hovered ? 12 : 0);
      drawCard(
        ctx,
        layout.x - layout.width / 2,
        y - layout.height / 2,
        null,
        layout.width,
        layout.height,
        0,
        selected || hovered
      );
    }
    drawRevealedOpponentCards(ctx, layouts, selection, selection?.revealedCards || []);
  }

  function getRevealedOpponentLayouts(layouts, selection) {
    if (!selection) return [];
    return selection.selectedIndices.map((index, position) => {
      const original = layouts.find((layout) => layout.index === index);
      if (!original) return null;
      return {
        ...original,
        x: canvasWidth / 2 + (position - (selection.selectedIndices.length - 1) / 2) * 104,
        y: (isMobileCanvas() ? 250 : 88) + 70,
        angle: 0
      };
    }).filter(Boolean);
  }

  function drawRevealedOpponentCards(ctx, layouts, selection, cards) {
    for (const layout of getRevealedOpponentLayouts(layouts, selection)) {
      const position = selection.selectedIndices.indexOf(layout.index);
      const card = cards[position];
      if (!card) continue;
      drawCard(ctx, layout.x - layout.width / 2, layout.y - layout.height / 2,
        card, layout.width, layout.height, 0, true);
      if (selection.chosenIndex === layout.index) drawSelectedCardMarker(ctx, layout.x, layout.y - layout.height / 2);
    }
  }

  function opponentCardAtPoint(x, y, layouts, selection) {
    if (!selection) return -1;
    if (selection.stage === "select") {
      const revealed = getRevealedOpponentLayouts(layouts, selection);
      for (let index = revealed.length - 1; index >= 0; index -= 1) {
        const layout = revealed[index];
        if (Math.abs(x - layout.x) <= layout.width / 2 && Math.abs(y - layout.y) <= layout.height / 2) return layout.index;
      }
    } else if (selection.stage === "reveal") {
      for (const layout of getRevealedOpponentLayouts(layouts, selection)) {
        if (Math.abs(x - layout.x) <= layout.width / 2 && Math.abs(y - layout.y) <= layout.height / 2) return -1;
      }
      for (let index = layouts.length - 1; index >= 0; index -= 1) {
        const layout = layouts[index];
        if (selection.selectedIndices.includes(layout.index)) continue;
        const offset = hoverOpponentCard === layout.index ? 12 : 0;
        const dx = x - layout.x;
        const dy = y - (layout.y - offset);
        const angle = layout.angle || 0;
        const localX = dx * Math.cos(angle) + dy * Math.sin(angle);
        const localY = -dx * Math.sin(angle) + dy * Math.cos(angle);
        if (Math.abs(localX) <= layout.width / 2 && Math.abs(localY) <= layout.height / 2) return layout.index;
      }
    }
    return -1;
  }

  function getOpponentCardLayouts() {
    const handSize = state.phase === "dealing" ? state.dealt.ai : state.players.ai.hand.length;
    const visibleCount = handSize;
    const cardWidth = 84;
    const cardHeight = 118;
    const mobile = isMobileCanvas();
    const spacing = visibleCount > 1
      ? Math.min(mobile ? 42 : 30, (mobile ? 460 : 520) / (visibleCount - 1))
      : 0;
    const centerX = mobile ? canvasWidth / 2 : 550;
    const startX = centerX - ((visibleCount - 1) * spacing) / 2;
    const layouts = [];
    for (let index = 0; index < visibleCount; index += 1) {
      const normalized = visibleCount > 1 ? (index / (visibleCount - 1)) * 2 - 1 : 0;
      layouts.push({
        index,
        x: startX + index * spacing,
        y: mobile ? 250 : 88 + Math.abs(normalized) * 9,
        width: cardWidth,
        height: cardHeight
      });
    }
    return layouts;
  }

  function drawSelectedCardMarker(ctx, x, top) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 33, top + 13, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#c9ef74";
    ctx.fill();
    ctx.fillStyle = "#17352f";
    ctx.font = "bold 12px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✓", x + 33, top + 13);
    ctx.restore();
  }

  function getPlayerCardLayouts() {
    const hand = state.players.player.hand;
    const visibleCount = state.phase === "dealing" ? state.dealt.player : hand.length;
    const layouts = [];
    const mobile = isMobileCanvas();
    const compacted = ["player-guess", "setup-guess"].includes(state.phase);
    if (compacted) {
      const spacing = visibleCount > 1
        ? Math.min(mobile ? 12 : 16, (mobile ? 150 : 210) / (visibleCount - 1))
        : 0;
      const startX = mobile ? 140 : 170;
      for (let index = 0; index < visibleCount; index += 1) {
        const normalized = visibleCount > 1 ? (index / (visibleCount - 1)) * 2 - 1 : 0;
        layouts.push({
          index,
          x: startX + index * spacing,
          y: mobile ? 1050 : 470,
          angle: normalized * 0.1,
          type: hand[index]
        });
      }
      return layouts;
    }

    const centerX = mobile ? canvasWidth / 2 : 550;
    const size = handSize(visibleCount);
    const spacing = visibleCount > 1
      ? Math.min(76, (mobile ? 600 : 720) / (visibleCount - 1))
      : 0;
    const startX = centerX - ((visibleCount - 1) * spacing) / 2;

    for (let index = 0; index < visibleCount; index += 1) {
      const normalized = visibleCount > 1 ? (index / (visibleCount - 1)) * 2 - 1 : 0;
      layouts.push({
        index,
        ...size,
        x: startX + index * spacing,
        y: mobile ? 1180 + Math.abs(normalized) * 18 : 596 + Math.abs(normalized) * 17,
        angle: normalized * 0.38,
        type: hand[index]
      });
    }
    return layouts;
  }

  function drawPlayerHand(ctx) {
    const canPlay = state.phase === "player-play"
      || (state.phase === "player-joker-select" && state.pendingJokerReveal?.stage === "swap");
    const mobile = isMobileCanvas();
    const compacted = ["player-guess", "setup-guess"].includes(state.phase);
    if (compacted) return;
    const layouts = getPlayerCardLayouts();
    for (const layout of layouts) {
      if (canPlay && layout.index === hoverCard) continue;
      drawHandCard(ctx, layout, 0);
    }
    if (canPlay && hoverCard >= 0 && layouts[hoverCard]) drawHandCard(ctx, layouts[hoverCard], hoverProgress);
    if (state.players.player.hand.length > 0 && !compacted) {
      ctx.fillStyle = "rgba(226, 238, 221, .76)";
      ctx.font = `${mobile ? 14 : 9}px Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.fillText(
        state.phase === "player-joker-select" && canPlay ? "CLIQUE NA CARTA PARA TROCAR" : "SUA MÃO · CLIQUE PARA JOGAR",
        canvasWidth / 2,
        mobile ? canvasHeight - 18 : 704
      );
    }
  }

  function handCardGeometry(layout, progress) {
    const baseWidth = layout.width || cardWidth();
    const baseHeight = layout.height || cardHeight();
    const width = baseWidth + ((isMobileCanvas() ? 290 : 200) - baseWidth) * progress;
    const height = baseHeight + ((isMobileCanvas() ? 420 : 270) - baseHeight) * progress;
    return {
      x: Math.max(width / 2 + 4, Math.min(canvasWidth - width / 2 - 4, layout.x)),
      y: layout.y - (isMobileCanvas() ? 125 : 15) * progress,
      width,
      height,
      angle: layout.angle * (1 - progress)
    };
  }

  function drawHandCard(ctx, layout, progress) {
    const geometry = handCardGeometry(layout, progress);
    drawCard(ctx, geometry.x - geometry.width / 2, geometry.y - geometry.height / 2,
      layout.type, geometry.width, geometry.height, geometry.angle, progress > 0, progress > 0.85);
  }

  function drawGuessMarkers(ctx) {
    const showSetupGuesses = ["setup-revealing", "setup-result", "dice-roll"].includes(state.phase);
    if (showSetupGuesses) {
      if (state.setupGuesses.ai) drawGuessMarker(ctx, "ai", state.setupGuesses.ai);
      if (state.setupGuesses.player) drawGuessMarker(ctx, "player", state.setupGuesses.player);
      return;
    }
    if (state.guesses.ai) drawGuessMarker(ctx, "ai", state.guesses.ai);
    if (state.guesses.player) drawGuessMarker(ctx, "player", state.guesses.player);
  }

  function drawGuessMarker(ctx, playerKey, type) {
    const mobile = isMobileCanvas();
    const layout = getTableLayout(mobile).guesses;
    const { x, y } = playerKey === "ai" ? layout.opponent : layout.player;
    const { width, height } = layout;
    ctx.save();
    ctx.fillStyle = "rgba(226, 238, 221, .68)";
    ctx.font = `${mobile ? 14 : 8}px Consolas, monospace`;
    ctx.textAlign = "center";
    ctx.fillText("PALPITE", x + width / 2, y - (mobile ? 12 : 8));
    drawCard(ctx, x, y, type, width, height);
    ctx.restore();
  }

  function drawCenter(ctx, centerX, centerY) {
    const mobile = isMobileCanvas();
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(13, 30, 25, .24)";
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + 45, 114, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    const openingGuess = ["setup-guess", "setup-revealing", "setup-wait"].includes(state.phase);
    const hidden = openingGuess || Boolean(state.pending);
    drawDiscardPile(ctx, centerX, centerY, state.publicDiscards, hidden);
    ctx.restore();
  }

  function startSwapAnimation(fromSeat, toSeat, count, label) {
    if (swapAnimationFrame !== null) window.cancelAnimationFrame(swapAnimationFrame);
    swapAnimationFrame = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      swapAnimation = null;
      return;
    }
    swapAnimation = { fromSeat, toSeat, count: Math.max(1, Math.min(5, count)), label, started: performance.now() };
    const animate = () => {
      if (!swapAnimation || (!state && !roomState)) {
        swapAnimationFrame = null;
        return;
      }
      if (performance.now() - swapAnimation.started >= SWAP_ANIMATION_MS) swapAnimation = null;
      drawTable();
      swapAnimationFrame = swapAnimation ? window.requestAnimationFrame(animate) : null;
    };
    swapAnimationFrame = window.requestAnimationFrame(animate);
  }

  function drawSwapAnimation(ctx) {
    if (!swapAnimation) return;
    const mobile = isMobileCanvas();
    const from = roomSeatPosition(swapAnimation.fromSeat);
    const to = roomSeatPosition(swapAnimation.toSeat);
    const centerX = canvasWidth / 2;
    const centerY = mobile ? 650 : 356;
    const elapsed = performance.now() - swapAnimation.started;
    const width = mobile ? 70 : 54;
    const height = mobile ? 100 : 78;
    const stagger = 90;
    ctx.save();
    for (let index = 0; index < swapAnimation.count; index += 1) {
      const progress = Math.max(0, Math.min(1, (elapsed - index * stagger) / (SWAP_ANIMATION_MS - 5 * stagger)));
      if (progress <= 0 || progress >= 1) continue;
      const eased = progress < .5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
      const lift = Math.sin(progress * Math.PI) * (mobile ? 90 : 60);
      for (const [a, b, side] of [[from, to, 1], [to, from, -1]]) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy) || 1;
        const x = a.x + dx * eased - (dy / length) * lift * side;
        const y = a.y + dy * eased + (dx / length) * lift * side;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((eased - .5) * .6 * side);
        drawCard(ctx, -width / 2, -height / 2, null, width, height);
        ctx.restore();
      }
    }
    const fade = Math.min(1, elapsed / 200, (SWAP_ANIMATION_MS - elapsed) / 300);
    ctx.globalAlpha = Math.max(0, fade);
    ctx.fillStyle = "#d9c477";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `bold ${mobile ? 22 : 16}px 'Segoe UI', sans-serif`;
    ctx.fillText(`⇄ ${swapAnimation.label}`, centerX, centerY - (mobile ? 150 : 100));
    ctx.restore();
  }

  function startCardFlight(seat) {    if (cardFlightFrame !== null) window.cancelAnimationFrame(cardFlightFrame);
    cardFlightFrame = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cardFlight = null;
      return;
    }
    cardFlight = { seat: Math.max(0, seat), started: performance.now() };
    const animate = () => {
      if (!cardFlight || (!state && !roomState)) {
        cardFlightFrame = null;
        return;
      }
      if (performance.now() - cardFlight.started >= 420) cardFlight = null;
      drawTable();
      cardFlightFrame = cardFlight ? window.requestAnimationFrame(animate) : null;
    };
    cardFlightFrame = window.requestAnimationFrame(animate);
  }

  function drawCardFlight(ctx) {
    if (!cardFlight) return;
    const mobile = isMobileCanvas();
    const origin = roomSeatPosition(cardFlight.seat);
    const progress = Math.min(1, (performance.now() - cardFlight.started) / 420);
    const eased = 1 - (1 - progress) ** 3;
    const x = origin.x + (canvasWidth / 2 - origin.x) * eased;
    const y = origin.y + ((mobile ? 650 : 356) - origin.y) * eased;
    const width = mobile ? 134 : 108;
    const height = mobile ? 190 : 154;
    drawCard(ctx, x - width / 2, y - height / 2, null, width, height, (1 - eased) * .15);
  }

  function drawDiscardPile(ctx, centerX, centerY, cards, hidden) {
    const width = isMobileCanvas() ? 108 : 86;
    const height = isMobileCanvas() ? 154 : 122;
    const visible = cards.slice(-8);
    visible.forEach((card, index) => {
      const depth = visible.length - index - 1 + (hidden ? 1 : 0);
      drawCard(ctx, centerX - width / 2 - depth * 1.1, centerY - height / 2 + depth,
        card, width, height, (index % 2 ? 1 : -1) * Math.min(depth * 0.025, 0.12));
    });
    if (hidden && !cardFlight) drawCard(ctx, centerX - width / 2, centerY - height / 2, null, width, height);
  }

  function drawCardDetails(ctx, card, width, height) {
    const scale = width / 260;
    const pad = 14 * scale;
    const maxWidth = width - pad * 2;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#24312b";
    ctx.font = `${28 * scale}px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;
    ctx.fillText(card.emoji, -width / 2 + pad, -height / 2 + pad);
    ctx.font = `bold ${15 * scale}px 'Segoe UI', sans-serif`;
    ctx.fillText(card.name.toUpperCase(), -width / 2 + pad + 38 * scale, -height / 2 + 20 * scale);
    let y = -height / 2 + 58 * scale;

    for (const outcome of cardRuleDetails.get(card.name)) {
      ctx.fillStyle = "#477b52";
      ctx.font = `bold ${12 * scale}px 'Segoe UI', sans-serif`;
      ctx.fillText(outcome.heading.toUpperCase(), -width / 2 + pad, y);
      y += 20 * scale;
      ctx.fillStyle = "#35443d";
      ctx.font = `${14 * scale}px 'Segoe UI', sans-serif`;
      let line = "";
      for (const word of outcome.story.split(/\s+/)) {
        const next = line ? `${line} ${word}` : word;
        if (line && ctx.measureText(next).width > maxWidth) {
          ctx.fillText(line, -width / 2 + pad, y);
          y += 19 * scale;
          line = word;
        } else line = next;
      }
      if (line) ctx.fillText(line, -width / 2 + pad, y);
      y += 30 * scale;
    }
    ctx.textBaseline = "alphabetic";
  }

  function drawCard(ctx, x, y, type, width, height, angle = 0, highlighted = false, details = false) {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(angle);
    if (!isMobileCanvas()) {
      ctx.shadowColor = "rgba(0, 0, 0, .35)";
      ctx.shadowBlur = highlighted ? 21 : 13;
      ctx.shadowOffsetY = highlighted ? 10 : 6;
    }
    const face = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
    const back = currentCardBack();
    face.addColorStop(0, type ? "#fffdf4" : back.base[0]);
    face.addColorStop(type ? 0.62 : 0.55, type ? "#f0e9da" : back.base[0]);
    face.addColorStop(1, type ? "#d8cebb" : back.base[1]);
    ctx.fillStyle = face;
    roundRect(ctx, -width / 2, -height / 2, width, height, 10);
    ctx.fill();
    ctx.shadowColor = "transparent";
    const sheen = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
    sheen.addColorStop(0, "rgba(255, 255, 255, .18)");
    sheen.addColorStop(.48, "rgba(255, 255, 255, 0)");
    roundRect(ctx, -width / 2 + 4, -height / 2 + 4, width - 8, height - 8, 8);
    ctx.fillStyle = sheen;
    ctx.fill();
    ctx.lineWidth = highlighted ? 3 : 2;
    ctx.strokeStyle = type ? highlighted ? CARDS[type].color : "rgba(28, 44, 38, .2)" : back.line;
    roundRect(ctx, -width / 2 + 4, -height / 2 + 4, width - 8, height - 8, 8);
    ctx.stroke();

    if (type && details) {
      drawCardDetails(ctx, CARDS[type], width, height);
    } else if (type) {
      const mobile = isMobileCanvas();
      const card = CARDS[type];
      ctx.textAlign = "center";
      ctx.fillStyle = card.color;
      ctx.save();
      ctx.globalAlpha *= .18;
      roundRect(ctx, -width * .38, -height * .38, width * .76, height * .58, 8);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(0, -height * .09, width * .29, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,.48)";
      ctx.fill();
      ctx.strokeStyle = card.color;
      ctx.lineWidth = Math.max(1, width * .012);
      ctx.stroke();
      ctx.font = `${Math.max(11, Math.round(width * .16))}px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;
      ctx.fillText(card.emoji, -width * .31, -height * .31);
      ctx.fillStyle = "#24312b";
      ctx.font = `${Math.round(width * (mobile ? 0.52 : 0.43))}px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif`;
      ctx.fillText(card.emoji, 0, height * .07);
      ctx.fillStyle = card.color;
      roundRect(ctx, -width * .39, height * .22, width * .78, height * .17, 5);
      ctx.fill();
      ctx.fillStyle = "#35443d";
      ctx.font = `bold ${Math.max(mobile ? 12 : 8, Math.round(width * (mobile ? 0.135 : 0.105)))}px 'Segoe UI', sans-serif`;
      ctx.fillText(card.name.toUpperCase(), 0, height * .335, width * .72);
    } else {
      const back = currentCardBack();
      ctx.textAlign = "center";
      ctx.strokeStyle = back.line;
      ctx.fillStyle = back.line;
      ctx.lineWidth = 1;
      ctx.save();
      roundRect(ctx, -width / 2 + 5, -height / 2 + 5, width - 10, height - 10, 7);
      ctx.clip();
      const step = isMobileCanvas() ? 34 : 24;
      if (back.style === "stripes") {
        for (let offset = -height; offset <= height; offset += step / 2) {
          ctx.beginPath();
          ctx.moveTo(-width / 2, offset);
          ctx.lineTo(width / 2, offset + width * .5);
          ctx.stroke();
        }
      } else if (back.style === "dots") {
        for (let y = -height / 2 + 9; y < height / 2; y += step / 2) {
          for (let x = -width / 2 + 9; x < width / 2; x += step / 2) {
            ctx.beginPath();
            ctx.arc(x, y, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (back.style === "circles") {
        for (let radius = step / 2; radius < height; radius += step / 2) {
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (back.style === "diamonds") {
        for (let offset = -height; offset <= height; offset += step) {
          ctx.beginPath();
          ctx.moveTo(-width / 2, offset);
          ctx.lineTo(0, offset + step / 2);
          ctx.lineTo(width / 2, offset);
          ctx.lineTo(0, offset - step / 2);
          ctx.closePath();
          ctx.stroke();
        }
      } else {
        for (let offset = -width; offset <= width; offset += step) {
          ctx.beginPath();
          ctx.moveTo(-width / 2 + 10, offset);
          ctx.lineTo(width / 2 - 10, offset + 45);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(width / 2 - 10, offset);
          ctx.lineTo(-width / 2 + 10, offset + 45);
          ctx.stroke();
        }
      }
      ctx.restore();
      ctx.fillStyle = back.accent;
      ctx.font = `${Math.round(width * 0.22)}px Georgia, serif`;
      ctx.fillText(back.symbol, 0, width * 0.08);
    }
    ctx.restore();
  }

  function drawDice(ctx) {
    const dice = getTableLayout(isMobileCanvas()).dice;
    drawDie(ctx, dice.player.x, dice.player.y, state.dice.player);
    drawDie(ctx, dice.opponent.x, dice.opponent.y, state.dice.ai);
  }

  function drawDie(ctx, x, y, value) {
    const size = 72;
    const offset = size * 0.25;
    const points = {
      1: [[0, 0]],
      2: [[-offset, -offset], [offset, offset]],
      3: [[-offset, -offset], [0, 0], [offset, offset]],
      4: [[-offset, -offset], [offset, -offset], [-offset, offset], [offset, offset]],
      5: [[-offset, -offset], [offset, -offset], [0, 0], [-offset, offset], [offset, offset]],
      6: [[-offset, -offset], [offset, -offset], [-offset, 0], [offset, 0], [-offset, offset], [offset, offset]]
    };
    ctx.save();
    ctx.fillStyle = "#f5f0df";
    ctx.shadowColor = "rgba(0, 0, 0, .35)";
    ctx.shadowBlur = 14;
    roundRect(ctx, x - size / 2, y - size / 2, size, size, 12);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#24312b";
    for (const [px, py] of points[value]) {
      ctx.beginPath();
      ctx.arc(x + px, y + py, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function getCardAtPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvasWidth / rect.width;
    const scaleY = canvasHeight / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    const layouts = roomState && onlineRole === "room"
      ? getRoomCardLayouts(getRoomPlayer()?.hand || [])
      : getPlayerCardLayouts();

    let closest = -1;
    let closestDistance = Infinity;
    for (const layout of layouts) {
      const dx = x - layout.x;
      const dy = y - layout.y;
      const localX = dx * Math.cos(layout.angle) + dy * Math.sin(layout.angle);
      const localY = -dx * Math.sin(layout.angle) + dy * Math.cos(layout.angle);
      if (Math.abs(localX) <= (layout.width || cardWidth()) / 2
        && Math.abs(localY) <= (layout.height || cardHeight()) / 2
        && Math.abs(dx) < closestDistance) {
        closest = layout.index;
        closestDistance = Math.abs(dx);
      }
    }
    if (closest >= 0) return closest;
    if (hoverCard >= 0 && layouts[hoverCard]) {
      const geometry = handCardGeometry(layouts[hoverCard], hoverProgress);
      const dx = x - geometry.x;
      const dy = y - geometry.y;
      const localX = dx * Math.cos(geometry.angle) + dy * Math.sin(geometry.angle);
      const localY = -dx * Math.sin(geometry.angle) + dy * Math.cos(geometry.angle);
      if (Math.abs(localX) <= geometry.width / 2 && Math.abs(localY) <= geometry.height / 2) return hoverCard;
    }
    return -1;
  }

  function getOpponentCardAtPointer(event) {
    if (
      state?.phase !== "player-joker-select"
      || !state.pendingJokerReveal
      || state.pendingJokerReveal.target !== "ai"
    ) return -1;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvasWidth / rect.width);
    const y = (event.clientY - rect.top) * (canvasHeight / rect.height);
    return opponentCardAtPoint(x, y, getOpponentCardLayouts(), state.pendingJokerReveal);
  }

  function setHoverCard(index) {
    if (hoverCard === index) return;
    hoverCard = index;
    hoverProgress = 0;
    if (hoverAnimationFrame !== null) window.cancelAnimationFrame(hoverAnimationFrame);
    hoverAnimationFrame = null;
    if (index < 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hoverProgress = 1;
      return;
    }
    const started = performance.now();
    const animate = () => {
      hoverProgress = Math.min(1, (performance.now() - started) / 180);
      hoverProgress = 1 - (1 - hoverProgress) ** 3;
      if (state || roomState) drawTable();
      hoverAnimationFrame = hoverProgress < 1 ? window.requestAnimationFrame(animate) : null;
    };
    hoverAnimationFrame = window.requestAnimationFrame(animate);
  }

  function handleCanvasPointerMove(event) {
    if (roomState && onlineRole === "room") {
      const canChooseOwn = !roomState.spectator && !["setup-guess", "guess", "setup-result", "dice-roll"].includes(roomState.phase);
      const nextHover = canChooseOwn
        ? getCardAtPointer(event)
        : -1;
      const opponent = ["joker-reveal", "joker-select"].includes(roomState.phase) && roomState.jokerSelection?.ownerId === roomState.you
        ? roomState.players.find((player) => player.id === roomState.jokerSelection.targetId)
        : null;
      const nextOpponentHover = opponent ? getRoomOpponentCardAtPointer(event, opponent) : -1;
      if (hoverCard === nextHover && hoverOpponentCard === nextOpponentHover) return;
      setHoverCard(nextHover);
      hoverOpponentCard = nextOpponentHover;
      canvas.style.cursor = nextHover >= 0 || nextOpponentHover >= 0 ? "pointer" : "default";
      drawTable();
      return;
    }
    const selectingJoker = state?.phase === "player-joker-select";
    const nextHover = state && !["player-guess", "setup-guess", "dealing"].includes(state.phase)
      ? getCardAtPointer(event) : -1;
    const nextOpponentHover = selectingJoker && state.pendingJokerReveal?.stage !== "swap" ? getOpponentCardAtPointer(event) : -1;
    if (hoverCard === nextHover && hoverOpponentCard === nextOpponentHover) return;
    setHoverCard(nextHover);
    hoverOpponentCard = nextOpponentHover;
    canvas.style.cursor = nextHover >= 0 || nextOpponentHover >= 0 ? "pointer" : "default";
    if (state?.phase === "player-play" || selectingJoker) drawTable();
  }

  function opponentHandAtPointer(event, opponent) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvasWidth / rect.width);
    const y = (event.clientY - rect.top) * (canvasHeight / rect.height);
    return getRoomOpponentCardLayouts(opponent).some((layout) => {
      const vertical = layout.angle !== undefined;
      const halfWidth = (vertical ? layout.height : layout.width) / 2;
      const halfHeight = (vertical ? layout.width : layout.height) / 2;
      return Math.abs(x - layout.x) <= halfWidth && Math.abs(y - layout.y) <= halfHeight;
    });
  }

  function chooseSwapTarget(playerId) {
    const choice = roomState?.swapChoice;
    if (roomState?.phase !== "swap-target" || choice?.ownerId !== roomState.you || !choice.candidates.includes(playerId)) return false;
    return roomSession?.sendAction({ action: "swap-target", targetId: playerId }) !== false;
  }

  gameShell.addEventListener("click", (event) => {
    const hud = event.target.closest?.(".player-hud.is-swap-candidate");
    if (hud) chooseSwapTarget(hud.dataset.playerId);
  });
  gameShell.addEventListener("keydown", (event) => {
    const hud = event.target.closest?.(".player-hud.is-swap-candidate");
    if (hud && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      chooseSwapTarget(hud.dataset.playerId);
    }
  });

  function handleCanvasClick(event) {
    if (roomState && onlineRole === "room") {
      if (roomState.phase === "swap-target" && roomState.swapChoice?.ownerId === roomState.you) {
        const target = getRoomOpponents().find((player) => roomState.swapChoice.candidates.includes(player.id)
          && opponentHandAtPointer(event, player));
        if (target) chooseSwapTarget(target.id);
        return;
      }
      if (roomState.phase === "joker-reveal" && roomState.jokerSelection?.ownerId === roomState.you) {
        const opponent = roomState.players.find((player) => player.id === roomState.jokerSelection.targetId);
        const index = opponent ? getRoomOpponentCardAtPointer(event, opponent) : -1;
        if (index >= 0 && !roomState.jokerSelection.selectedIndices.includes(index)) {
          roomSession?.sendAction({ action: "joker-reveal", index });
        }
        return;
      }
      if (roomState.phase === "joker-select" && roomState.jokerSelection?.ownerId === roomState.you) {
        const opponent = roomState.players.find((player) => player.id === roomState.jokerSelection.targetId);
        const index = opponent ? getRoomOpponentCardAtPointer(event, opponent) : -1;
        if (index >= 0) roomSession?.sendAction({ action: "joker-pick", index });
        return;
      }
      if (roomState.phase === "joker-swap" && roomState.jokerSelection?.ownerId === roomState.you) {
        const index = getCardAtPointer(event);
        if (index >= 0) roomSession?.sendAction({ action: "joker-swap", index });
        return;
      }
      if (roomState.phase !== "play" || roomState.turnPlayerId !== roomState.you) return;
      const cardIndex = getCardAtPointer(event);
      if (cardIndex >= 0) playRoomCard(cardIndex);
      return;
    }
    if (state?.phase === "player-joker-select") {
      const cardIndex = state.pendingJokerReveal?.stage === "swap" ? getCardAtPointer(event) : getOpponentCardAtPointer(event);
      if (cardIndex >= 0) submitJokerReveal(cardIndex);
      return;
    }
    if (state?.phase !== "player-play") return;
    const cardIndex = getCardAtPointer(event);
    if (cardIndex < 0) return;
    playCard("player", state.players.player.hand[cardIndex]);
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  canvas.addEventListener("pointermove", handleCanvasPointerMove);
  canvas.addEventListener("pointerleave", () => {
    setHoverCard(-1);
    hoverOpponentCard = -1;
    canvas.style.cursor = "default";
    if (roomState || state?.phase === "player-play" || state?.phase === "player-joker-select") drawTable();
  });
  canvas.addEventListener("click", handleCanvasClick);
  canvas.addEventListener("keydown", (event) => {
    if (roomState && onlineRole === "room") {
      if (!/^[1-9]$/.test(event.key) || roomState.phase !== "play" || roomState.turnPlayerId !== roomState.you) return;
      const cardIndex = Number(event.key) - 1;
      playRoomCard(cardIndex);
      return;
    }
    if (!state || !["player-play", "dealing"].includes(state.phase) || !/^[1-9]$/.test(event.key)) return;
    const cardIndex = Number(event.key) - 1;
    const card = state.players.player.hand[cardIndex];
    if (!card || state.phase !== "player-play") return;
    playCard("player", card);
  });

  document.querySelector("#restart-button").addEventListener("click", startGame);
  let guessDragStartX = 0;
  let guessDragScrollLeft = 0;
  let guessDragged = false;
  actionArea.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    guessDragStartX = event.clientX;
    guessDragScrollLeft = actionArea.scrollLeft;
    guessDragged = false;
    actionArea.classList.add("is-dragging");
  });
  actionArea.addEventListener("pointermove", (event) => {
    if (!actionArea.classList.contains("is-dragging")) return;
    const delta = event.clientX - guessDragStartX;
    if (Math.abs(delta) > 4) guessDragged = true;
    if (guessDragged) actionArea.scrollLeft = guessDragScrollLeft - delta;
  });
  const stopGuessDrag = () => actionArea.classList.remove("is-dragging");
  actionArea.addEventListener("pointerup", stopGuessDrag);
  actionArea.addEventListener("pointercancel", stopGuessDrag);
  actionArea.addEventListener("click", (event) => {
    if (!guessDragged) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    guessDragged = false;
  }, true);
  actionArea.addEventListener("wheel", (event) => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    actionArea.scrollLeft += event.deltaY;
  }, { passive: false });
  useLuckButton.addEventListener("click", useLuck);
  tableRestartButton.addEventListener("click", requestRematch);
  document.querySelector("#rules-button").addEventListener("click", () => rulesDialog.showModal());
  document.querySelector("#close-rules").addEventListener("click", () => rulesDialog.close());
  rulesDialog.addEventListener("click", (event) => {
    if (event.target === rulesDialog) rulesDialog.close();
  });

  function resizeCanvasForViewport() {
    const mobile = window.innerWidth <= 650;
    const width = mobile ? MOBILE_CANVAS_WIDTH : 1100;
    const height = mobile ? MOBILE_CANVAS_HEIGHT : 720;
    const pixelRatio = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
    if (canvasWidth === width && canvasHeight === height && canvasPixelRatio === pixelRatio) return;
    canvasWidth = width;
    canvasHeight = height;
    canvasPixelRatio = pixelRatio;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    if (state || roomState) render();
  }

  const tutorialSteps = [
    { title: "Jogue uma carta", text: "Na sua vez, escolha uma carta da sua mão. Ela vai para o centro virada para baixo.", focus: "hand" },
    { title: "Faça seu palpite", text: "Escolha qual carta você acredita que foi jogada. Na abertura, o palpite decide quem começa.", focus: "guess" },
    { title: "Vida, escudo e sorte", text: "Os anéis mostram seus atributos: vida em vermelho, escudo em azul e sorte em dourado.", focus: "hud" },
    { title: "Use a sorte", text: "Durante seu palpite, use uma sorte para eliminar três opções incorretas.", focus: "luck" },
    { title: "Carta Troca", text: "Se o palpite estiver errado, as mãos são trocadas. Com três ou mais jogadores, escolha o alvo quando solicitado.", focus: "center" },
    { title: "Coringa · revele", text: "Se errarem seu Coringa, escolha até duas cartas da mão do adversário para revelar.", focus: "opponent" },
    { title: "Coringa · escolha", text: "Escolha uma das cartas reveladas para receber.", focus: "revealed" },
    { title: "Coringa · troque", text: "Escolha uma carta da sua mão para entregar em troca.", focus: "hand" }
  ];

  function updateTutorial() {
    if (tutorial.hidden || (!state && !roomState)) return;
    const selection = onlineRole === "room" && roomState?.jokerSelection?.ownerId === roomState.you
      ? roomState.jokerSelection
      : state?.phase === "player-joker-select" ? state.pendingJokerReveal : null;
    const phase = selection ? `joker-${selection.stage}`
      : onlineRole === "room" && roomState?.phase === "swap-target" && roomState.swapChoice?.ownerId === roomState.you
        ? "swap-target" : "";
    if (phase && phase !== tutorialPhase) {
      tutorialIndex = { "joker-reveal": 5, "joker-select": 6, "joker-swap": 7, "swap-target": 4 }[phase] ?? tutorialIndex;
    }
    tutorialPhase = phase;
    const step = tutorialSteps[tutorialIndex];
    tutorialStep.textContent = `${tutorialIndex + 1}/${tutorialSteps.length}`;
    tutorialTitle.textContent = step.title;
    tutorialText.textContent = step.text;
    tutorialPrevious.disabled = tutorialIndex === 0;
    tutorialNext.disabled = tutorialIndex === tutorialSteps.length - 1;
    const mobile = isMobileCanvas();
    const areas = {
      hand: mobile ? [8, 70, 84, 23] : [12, 68, 76, 26],
      guess: mobile ? [10, 78, 80, 17] : [25, 72, 50, 23],
      hud: mobile ? [3, 82, 20, 13] : [3, 80, 12, 16],
      luck: mobile ? [1, 86, 16, 12] : [1, 83, 12, 14],
      center: mobile ? [26, 34, 48, 20] : [34, 28, 32, 44],
      opponent: mobile ? [10, 11, 80, 15] : [17, 1, 66, 22],
      revealed: mobile ? [27, 15, 46, 14] : [34, 6, 32, 24]
    };
    if (step.focus === "opponent" && onlineRole === "room" && selection) {
      const seat = getRoomOpponents().findIndex((player) => player.id === selection.targetId) + 1;
      if (seat === 2) areas.opponent = mobile ? [75, 28, 24, 28] : [80, 25, 19, 50];
      if (seat === 3) areas.opponent = mobile ? [1, 28, 24, 28] : [1, 25, 19, 50];
    }
    const [left, top, width, height] = areas[step.focus];
    Object.assign(tutorialFocus.style, { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });
  }

  tutorialButton.addEventListener("click", () => {
    tutorial.hidden = !tutorial.hidden;
    tutorialButton.setAttribute("aria-pressed", String(!tutorial.hidden));
    if (!tutorial.hidden) updateTutorial();
  });
  document.querySelector("#tutorial-close").addEventListener("click", () => {
    tutorial.hidden = true;
    tutorialButton.setAttribute("aria-pressed", "false");
    tutorialButton.focus();
  });
  tutorialPrevious.addEventListener("click", () => {
    tutorialIndex = Math.max(0, tutorialIndex - 1);
    updateTutorial();
  });
  tutorialNext.addEventListener("click", () => {
    tutorialIndex = Math.min(tutorialSteps.length - 1, tutorialIndex + 1);
    updateTutorial();
  });

  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundToggle.setAttribute("aria-label", soundEnabled ? "Desligar som" : "Ligar som");
    soundToggle.title = soundEnabled ? "Desligar som" : "Ligar som";
    if (soundEnabled) {
      prepareAudio();
      startBackgroundMusic();
    } else {
      stopBackgroundMusic();
      if (audioOutput) audioOutput.gain.setValueAtTime(0, audioContext.currentTime);
    }
  });
  window.addEventListener("pointerdown", prepareAudio, { once: true, passive: true });
  window.addEventListener("keydown", prepareAudio, { once: true, capture: true });
  window.addEventListener("resize", resizeCanvasForViewport);
  window.BlefeGame = Object.freeze({
    startOffline: startOfflineGame,
    startOnlineHost,
    waitForOnlineGame,
    startOnlineRoom,
    applyRoomSnapshot,
    playRoomCard,
    applyOnlineSnapshot,
    receiveOnlineAction,
    leaveToMenu: showMenuView
  });
  resizeCanvasForViewport();
})();
