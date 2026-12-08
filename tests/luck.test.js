import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../game.js", import.meta.url), "utf8");
const luckCode = source.slice(source.indexOf("  function applyLuck("), source.indexOf("  function advanceAfterResult("));
const validationCode = source.slice(source.indexOf("  function isValidOnlineSnapshot("), source.indexOf("  function getCanvasDescription("));
const types = ["leao", "coelho", "vaca", "peixe", "tigre", "macaco", "elefante", "tartaruga", "troca", "coringa"];
const serverSource = await readFile(new URL("../server.js", import.meta.url), "utf8");

test("controle de sorte mantém o ícone e só habilita quando a ação está disponível", () => {
  const code = source.slice(source.indexOf("  function updateTurnTools("), source.indexOf("  function createOnlineSnapshot("));
  const button = {
    setAttribute(_name, value) { this.label = value; },
    set textContent(_value) { throw new Error("O ícone não deve ser substituído."); }
  };
  const state = { phase: "player-guess", players: { player: { luck: 2 } }, hintUsed: false };
  const update = vm.runInNewContext(`${code}\nupdateTurnTools`, {
    state, roomState: null, onlineRole: null, useLuckButton: button,
    swapHandsButton: { setAttribute() {} }, isSwapAvailable: () => false, swapRequestPending: false
  });
  update();
  assert.equal(button.hidden, false);
  assert.equal(button.disabled, false);
  assert.match(button.label, /Usar sorte: 2/);
  assert.match(button.title, /três opções/);
  state.hintUsed = true;
  update();
  assert.equal(button.disabled, true);
  state.phase = "player-play";
  update();
  assert.equal(button.hidden, true);
});

test("ganhos de escudo respeitam o limite no offline e no servidor", () => {
  const offlineCode = source.slice(source.indexOf("  function gainLuck("), source.indexOf("  function triggerVisualEffect("));
  const serverCode = serverSource.slice(serverSource.indexOf("function damage("), serverSource.indexOf("function checkEliminationsAndWinner("));
  for (const [type, correct, recipient, amount] of [
    ["tigre", true, "guesser", 1],
    ["elefante", true, "guesser", 1], ["vaca", false, "owner", 2],
    ["tartaruga", false, "owner", 2],
    ["coringa", false, "owner", 1]
  ]) {
    for (const initial of [3, 4, 5]) {
      const owner = { id: "owner", name: "Dono", hp: 5, shields: 0, luck: 5, hand: [] };
      const guesser = { id: "guesser", name: "Palpite", hp: 5, shields: 0, luck: 5, hand: [] };
      (recipient === "owner" ? owner : guesser).shields = initial;
      const serverOwner = { ...owner };
      const serverGuesser = { ...guesser };
      const offline = vm.runInNewContext(`${offlineCode}\nresolveCardEffect`, {
        state: { players: { owner, guesser } }, MAX_LUCK: 5,
        drawBonusCards: () => ({}), describeCardDraw: () => "", describeDamage: () => "",
        applyDamage: () => ({})
      });
      const server = vm.runInNewContext(`${serverCode}\nresolveEffect`, { drawCards: () => [] });
      offline(type, "owner", "guesser", correct);
      const result = server({}, type, serverOwner, serverGuesser, correct);
      const expected = Math.min(5, initial + amount);
      assert.equal((recipient === "owner" ? owner : guesser).shields, expected, `offline ${type} ${initial}`);
      assert.equal((recipient === "owner" ? serverOwner : serverGuesser).shields, expected, `servidor ${type} ${initial}`);
      assert.equal(recipient === "owner" ? result.ownerShields : result.shields, expected - initial);
    }
  }
});

test("elefante só tira vida quando os escudos acabam, offline e no servidor", () => {
  const offlineCode = source.slice(source.indexOf("  function gainLuck("), source.indexOf("  function triggerVisualEffect("));
  const serverCode = serverSource.slice(serverSource.indexOf("function damage("), serverSource.indexOf("function checkEliminationsAndWinner("));
  for (const shields of [0, 1, 2, 3, 5]) {
    for (const hp of [0, 1, 5]) {
      const owner = { id: "owner", name: "Dono", hp: 5, shields: 0, luck: 0, hand: [] };
      const guesser = { id: "guesser", name: "Palpite", hp, shields, luck: 0, hand: [] };
      const serverGuesser = { ...guesser };
      const offline = vm.runInNewContext(`${offlineCode}\nresolveCardEffect`, {
        state: { players: { owner, guesser } }, MAX_LUCK: 5
      });
      const server = vm.runInNewContext(`${serverCode}\nresolveEffect`, {});
      const message = offline("elefante", "owner", "guesser", false);
      const result = server({}, "elefante", { ...owner }, serverGuesser, false);
      const shieldsLost = Math.min(2, shields);
      const hpLost = shields <= 2 ? Math.min(2, hp) : 0;
      assert.equal(guesser.shields, shields - shieldsLost);
      assert.equal(guesser.hp, hp - hpLost);
      assert.equal(serverGuesser.shields, guesser.shields);
      assert.equal(serverGuesser.hp, guesser.hp);
      assert.equal(result.shieldsLost, shieldsLost);
      assert.equal(result.hpLost, hpLost);
      assert.match(message, new RegExp(`−${hpLost} vidas?; −${shieldsLost} escudos?`));
    }
  }
});

test("ganhos de vida e sorte param em cinco no offline e no servidor", () => {
  const offlineCode = source.slice(source.indexOf("  function gainLuck("), source.indexOf("  function triggerVisualEffect("));
  const serverCode = serverSource.slice(serverSource.indexOf("function damage("), serverSource.indexOf("function checkEliminationsAndWinner("));
  for (const initial of [2, 4, 5]) {
    const owner = { id: "owner", name: "Dono", hp: initial, shields: 0, luck: initial, hand: [] };
    const guesser = { id: "guesser", name: "Palpite", hp: 5, shields: 0, luck: 0, hand: [] };
    const serverOwner = { ...owner };
    const serverGuesser = { ...guesser };
    const offline = vm.runInNewContext(`${offlineCode}\nresolveCardEffect`, {
      state: { players: { owner, guesser } }, MAX_LUCK: 5,
      drawBonusCards: () => ({}), describeCardDraw: () => ""
    });
    const server = vm.runInNewContext(`${serverCode}\nresolveEffect`, { drawCards: () => [] });
    offline("peixe", "owner", "guesser", false);
    const result = server({}, "peixe", serverOwner, serverGuesser, false);
    assert.equal(owner.hp, Math.min(5, initial + 2));
    assert.equal(owner.luck, Math.min(5, initial + 1));
    assert.equal(serverOwner.hp, owner.hp);
    assert.equal(serverOwner.luck, owner.luck);
    assert.equal(result.ownerHp, owner.hp - initial);
    assert.equal(result.ownerLuck, owner.luck - initial);
  }
});

test("Peixe e Tartaruga beneficiam só quem jogou em erro e não têm efeito em acerto", () => {
  const offlineCode = source.slice(source.indexOf("  function gainLuck("), source.indexOf("  function triggerVisualEffect("));
  const serverCode = serverSource.slice(serverSource.indexOf("function damage("), serverSource.indexOf("function checkEliminationsAndWinner("));
  for (const type of ["peixe", "tartaruga"]) {
    for (const correct of [false, true]) {
      for (const initial of [1, 4, 5]) {
        const owner = { id: "owner", name: "Dono", hp: initial, shields: initial, luck: initial, hand: ["vaca"] };
        const guesser = { id: "guesser", name: "Palpite", hp: 3, shields: 3, luck: 3, hand: ["leao"] };
        const serverOwner = { ...owner };
        const serverGuesser = { ...guesser };
        const unchangedGuesser = { ...guesser };
        const offline = vm.runInNewContext(`${offlineCode}\nresolveCardEffect`, {
          state: { players: { owner, guesser } }, MAX_LUCK: 5
        });
        const server = vm.runInNewContext(`${serverCode}\nresolveEffect`, {});
        offline(type, "owner", "guesser", correct);
        const result = server({}, type, serverOwner, serverGuesser, correct);
        assert.deepEqual(guesser, unchangedGuesser);
        assert.deepEqual(serverGuesser, unchangedGuesser);
        assert.equal(owner.hp, correct || type !== "peixe" ? initial : Math.min(5, initial + 2));
        assert.equal(owner.shields, correct || type !== "tartaruga" ? initial : Math.min(5, initial + 2));
        assert.equal(owner.luck, correct ? initial : Math.min(5, initial + (type === "peixe" ? 1 : 2)));
        assert.deepEqual(serverOwner, owner);
        assert.equal(result.cards.length, 0);
      }
    }
  }
});

test("Macaco causa dano e compra no erro e concede sorte no acerto, offline e no servidor", () => {
  const offlineCode = source.slice(source.indexOf("  function gainLuck("), source.indexOf("  function triggerVisualEffect("));
  const serverCode = serverSource.slice(serverSource.indexOf("function damage("), serverSource.indexOf("function checkEliminationsAndWinner("));
  for (const correct of [false, true]) {
    for (const shields of [0, 1, 2]) {
      for (const deckSize of [0, 1, 2]) {
        const owner = { id: "owner", name: "Dono", hp: 5, shields: 1, luck: 0, hand: ["vaca"] };
        const guesser = { id: "guesser", name: "Palpite", hp: 5, shields, luck: 4, hand: ["leao"] };
        const serverOwner = { ...owner, hand: [...owner.hand] };
        const serverGuesser = { ...guesser, hand: [...guesser.hand] };
        const cards = ["vaca", "tigre"].slice(0, deckSize);
        const offline = vm.runInNewContext(`${offlineCode}\nresolveCardEffect`, {
          state: { players: { owner, guesser } }, MAX_LUCK: 5,
          applyDamage: (player, amount) => {
            const blocked = Math.min(player.shields, amount);
            player.shields -= blocked;
            const lost = Math.min(player.hp, amount - blocked);
            player.hp -= lost;
            return { blocked, lost };
          },
          drawBonusCards: (_key, count) => {
            const drawn = cards.slice(0, count);
            guesser.hand.push(...drawn);
            return { drawn, blocked: 0 };
          },
          describeDamage: () => "", describeCardDraw: () => ""
        });
        const server = vm.runInNewContext(`${serverCode}\nresolveEffect`, {
          drawCards: (_game, player, count) => {
            const drawn = cards.slice(0, count);
            player.hand.push(...drawn);
            return drawn;
          }
        });
        offline("macaco", "owner", "guesser", correct);
        const result = server({}, "macaco", serverOwner, serverGuesser, correct);
        assert.equal(guesser.hp, correct ? 5 : 5 - (2 - shields));
        assert.equal(guesser.shields, correct ? shields : 0);
        assert.equal(guesser.luck, correct ? 5 : 4);
        assert.equal(guesser.hand.length, 1 + (correct ? 0 : deckSize));
        assert.equal(owner.shields, 1);
        assert.deepEqual(serverOwner, owner);
        assert.deepEqual(serverGuesser, guesser);
        assert.equal(result.cards.length, correct ? 0 : deckSize);
      }
    }
  }
});

test("sorte offline elimina três opções sem eliminar a carta jogada", () => {
  for (const card of types) {
    const state = { players: { player: { name: "Você", luck: 2 } }, pending: { type: card }, hintUsed: false };
    const events = [];
    const apply = vm.runInNewContext(`${luckCode}\napplyLuck`, {
      state, CARD_TYPES: types, LUCK_ELIMINATIONS: 3, shuffle: (items) => items,
      CARDS: Object.fromEntries(types.map((type) => [type, { name: type }])),
      playLuckSound() {}, render() {}, recordSystemEvent: (event) => events.push(event)
    });
    apply("player");
    assert.equal(state.eliminated.length, 3);
    assert.equal(new Set(state.eliminated).size, 3);
    assert.ok(!state.eliminated.includes(card));
    assert.equal(state.players.player.luck, 1);
    assert.match(events[0], /três opções/);
    apply("player");
    assert.equal(state.players.player.luck, 1);
  }
});

test("snapshot aceita três opções eliminadas, mas rejeita quatro", () => {
  const validate = vm.runInNewContext(`${validationCode}\nisValidOnlineSnapshot`, {
    CARD_TYPES: types, SPECIAL_CARDS: ["troca", "coringa"], MAX_LUCK: 5, LUCK_ELIMINATIONS: 3,
    DECK_SIZE: 42, TURN_SECONDS: 40, RESULT_PAUSE_SECONDS: 4
  });
  const player = { name: "Nina", hp: 5, luck: 0, shields: 0, extraDrawBlocks: 0, hand: ["leao"] };
  const snapshot = {
    phase: "player-guess", players: { player, ai: player }, rematch: { player: false, ai: false },
    jokerDistributed: false, round: 1, seconds: 40, message: "", extraDeck: [], extraDiscard: [],
    publicDiscards: [], pendingJokerReveal: null, pauseSeconds: 0, resultSequence: 0,
    visualEffectSequence: 0, visualEffect: null, swapAbility: null, systemEvents: [], setupCard: null,
    eliminated: ["vaca", "peixe", "tigre"], guesses: {}, setupGuesses: {}, pending: null,
    lastReveal: null, dice: { player: 1, ai: 1 }, dealt: { player: 0, ai: 0 }
  };
  assert.equal(validate(snapshot), true);
  player.shields = 6;
  assert.equal(validate(snapshot), false);
  player.shields = 0;
  snapshot.eliminated.push("coelho");
  assert.equal(validate(snapshot), false);
});
