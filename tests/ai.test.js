import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm, rmdir, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { webcrypto } from "node:crypto";
import "../ai-policy.js";

const AI = globalThis.BlefeAI;

test("só a vitória local da Lore entra na fila de ranking", async () => {
  const source = await readFile(new URL("../game.js", import.meta.url), "utf8");
  const code = source.slice(source.indexOf("  function endGame("), source.indexOf("  function useLuck("));
  for (const [role, winner, expected] of [[null, "ai", 1], [null, "player", 0], ["room", "ai", 0]]) {
    const queued = [];
    const context = {
      state: { gameOver: false }, onlineRole: role,
      queueOfflineEvent: (kind) => queued.push(kind), recordSystemEvent() {}
    };
    const endGame = vm.runInNewContext(`${code}\nendGame`, context);
    endGame(winner, "fim");
    endGame(winner, "fim");
    assert.equal(queued.length, expected);
    if (expected) assert.equal(queued[0], "lore-win");
  }
});

test("eventos offline sobrevivem à reinicialização e são sincronizados sem duplicação", async () => {
  const source = await readFile(new URL("../game.js", import.meta.url), "utf8");
  const code = source.slice(source.indexOf("  function createLocalLearningModel()"), source.indexOf("  function showGameView()"));
  const storage = new Map();
  const localStorage = {
    get length() { return storage.size; },
    key: (index) => [...storage.keys()][index],
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key)
  };
  const serverModel = AI.createModel();
  const received = new Set();
  let online = false;
  let loseResponse = false;
  const fetch = async (url, options) => {
    if (!online) throw new Error("offline");
    if (url === "/api/offline-sync") {
      const event = JSON.parse(options.body);
      if (!received.has(event.id)) {
        received.add(event.id);
        if (event.kind === "learning") AI.addObservation(serverModel, event.observation);
      }
      if (loseResponse) { loseResponse = false; throw new Error("resposta perdida"); }
      return { ok: true };
    }
    return { ok: true, json: async () => structuredClone(serverModel) };
  };
  function start() {
    const window = { crypto: webcrypto, addEventListener() {}, setInterval() {} };
    const prefix = `
      const AI = globalThis.BlefeAI;
      const CARD_TYPES = AI.types;
      let globalLearning = AI.createModel();
      let onlineRole = null;
      const pendingEvents = new Map();
      const pendingPrefix = "blefe-offline-event:";
      const learningApi = "";
      let syncPromise = null;
    `;
    return vm.runInNewContext(`${prefix}\n${code}\n({ recordLearningObservation, queueOfflineEvent, syncOfflineEvents, getModel: () => globalLearning })`, {
      globalThis: { BlefeAI: AI }, window, localStorage, fetch, AbortSignal,
      console: { warn() {} }
    });
  }
  const first = start();
  await first.syncOfflineEvents();
  first.recordLearningObservation("leao", null, { action: "guess", card: "leao", value: 5 });
  first.queueOfflineEvent("lore-win");
  await first.syncOfflineEvents();
  assert.equal([...storage.keys()].filter((key) => key.startsWith("blefe-offline-event:")).length, 2);

  online = true;
  loseResponse = true;
  const second = start();
  await second.syncOfflineEvents();
  assert.equal(received.size, 1);
  await second.syncOfflineEvents();
  assert.equal(received.size, 2);
  assert.equal(serverModel.observations, 1);
  assert.equal(second.getModel().humanPlays.leao, 1);
  assert.equal([...storage.keys()].filter((key) => key.startsWith("blefe-offline-event:")).length, 0);
});

test("avalia efeitos conforme vidas, escudos, baralho e condição de vitória", () => {
  const owner = { hp: 4, shields: 0, luck: 0, cards: 3 };
  const target = { hp: 3, shields: 0, luck: 0, cards: 3 };
  assert.ok(AI.effectValue("macaco", owner, target, false, 5) > AI.effectValue("macaco", owner, target, true, 5));
  assert.ok(AI.effectValue("leao", owner, target, false, 5) > AI.effectValue("leao", owner, { ...target, shields: 2 }, false, 5));
  assert.ok(AI.effectValue("coelho", owner, target, false, 5) > AI.effectValue("coelho", owner, target, false, 0));
  assert.ok(AI.effectValue("leao", { ...owner, cards: 0 }, target, true, 5) >= 12);
  assert.ok(AI.effectValue("coringa", { ...owner, cards: 0 }, target, false, 5) >= 12);
  assert.equal(AI.effectValue("coringa", owner, { ...target, cards: 1 }, false, 5),
    AI.effectValue("coringa", owner, target, false, 5));
});

test("IA não atribui valor a escudos acima do limite", () => {
  const owner = { hp: 5, shields: 5, luck: 0, cards: 3 };
  const target = { hp: 5, shields: 5, luck: 0, cards: 3 };
  assert.equal(AI.effectValue("vaca", owner, target, false, 0), 0);
  assert.equal(AI.effectValue("elefante", owner, target, true, 0), 0);
});

test("IA só considera perda de vida do elefante quando o escudo acaba", () => {
  const owner = { hp: 5, shields: 0, luck: 0, cards: 3 };
  const target = { hp: 1, shields: 3, luck: 0, cards: 3 };
  assert.ok(AI.effectValue("elefante", owner, { ...target, shields: 2 }, false, 0) >= 12);
  assert.ok(AI.effectValue("elefante", owner, target, false, 0) < 12);
});

test("IA avalia os novos efeitos das quatro cartas", () => {
  const owner = { hp: 2, shields: 1, luck: 0, cards: 3 };
  const target = { hp: 5, shields: 1, luck: 0, cards: 3 };
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
  near(AI.effectValue("peixe", owner, target, false, 2), 6.6);
  near(AI.effectValue("tartaruga", owner, target, false, 2), 2.8);
  near(AI.effectValue("macaco", owner, target, false, 2), 5.1);
  near(AI.effectValue("macaco", owner, target, true, 2), -1.2);
  near(AI.effectValue("elefante", owner, target, false, 2), 6.8);
  near(AI.effectValue("peixe", owner, target, true, 2), 0);
  near(AI.effectValue("tartaruga", owner, target, true, 2), 0);
});

test("IA considera Troca obrigatória mesmo quando é desfavorável", () => {
  const owner = { hp: 5, shields: 0, luck: 0, cards: 1 };
  const target = { hp: 5, shields: 0, luck: 0, cards: 4 };
  assert.ok(AI.effectValue("troca", owner, target, false, 5) < 0);
  assert.equal(AI.effectValue("troca", owner, target, true, 5), 0);
  assert.ok(AI.effectValue("troca", { ...owner, cards: 0 }, target, false, 5) >= 12);
});

test("recompensas atualizam somente a ação realizada e preservam estatísticas antigas", () => {
  const old = AI.createModel();
  old.version = 1;
  old.observations = 4;
  old.humanPlays.vaca = 3;
  const model = AI.sanitizeModel(old);
  assert.equal(model.version, 2);
  assert.equal(model.humanPlays.vaca, 3);
  AI.addObservation(model, { played: "leao", guessed: null, reward: { action: "guess", card: "leao", value: 8 } });
  assert.equal(model.aiRewards.guess.leao.total, 8);
  assert.equal(model.aiRewards.guess.leao.count, 1);
  assert.equal(model.aiRewards.play.leao.count, 0);
  assert.ok(AI.learnedValue(model, "guess", "leao") > 0);
  assert.throws(() => AI.addObservation(model, { played: "leao", guessed: null, reward: { action: "guess", card: "leao", value: 21 } }));
  assert.equal(AI.reward({ ai: { hp: 3, shields: 0, luck: 0, cards: 3 }, player: { hp: 3, shields: 0, luck: 0, cards: 3 } },
    { ai: { hp: 4, shields: 0, luck: 0, cards: 2 }, player: { hp: 2, shields: 0, luck: 0, cards: 3 } }, "ai"), 19);
});

async function availablePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

async function startServer(port, file) {
  const server = spawn(process.execPath, ["server.js"], { env: { ...process.env, PORT: String(port), AI_LEARNING_FILE: file, BLEFE_RANKING_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"] });
  let output = "";
  server.stdout.on("data", (chunk) => { output += chunk; });
  const deadline = Date.now() + 5000;
  while (!output.includes('"server-ready"')) {
    if (server.exitCode !== null || Date.now() > deadline) {
      server.kill();
      throw new Error("Servidor de teste não iniciou.");
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  return server;
}

test("servidor compartilha e persiste recompensas de jogadores diferentes", { timeout: 15000 }, async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "blefe-learning-"));
  const file = path.join(dir, "model.json");
  let server;
  t.after(async () => {
    if (server && server.exitCode === null) {
      server.kill();
      await once(server, "exit");
    }
    await rm(file, { force: true });
    await rmdir(dir);
  });
  const old = AI.createModel();
  old.version = 1;
  old.observations = 2;
  old.humanGuesses.vaca = 2;
  await writeFile(file, JSON.stringify(old));
  const port = await availablePort();
  server = await startServer(port, file);
  const url = `http://127.0.0.1:${port}/api/ai-learning`;
  const preflight = await fetch(`http://127.0.0.1:${port}/api/offline-sync`, {
    method: "OPTIONS",
    headers: { origin: "null", "access-control-request-method": "POST", "access-control-request-headers": "content-type" }
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-origin"), "null");
  const unavailable = await fetch(`http://127.0.0.1:${port}/api/offline-sync`, {
    method: "POST", headers: { origin: "null", "content-type": "application/json" }, body: "{}"
  });
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.headers.get("access-control-allow-origin"), "null");
  const post = (value) => fetch(url, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ played: null, guessed: "vaca", reward: { action: "play", card: "leao", value } })
  });
  const responses = await Promise.all([post(5), post(-2)]);
  assert.ok(responses.every((response) => response.ok));
  const model = await (await fetch(url)).json();
  assert.equal(model.version, 2);
  assert.equal(model.observations, 4);
  assert.equal(model.humanGuesses.vaca, 4);
  assert.deepEqual(model.aiRewards.play.leao, { count: 2, total: 3 });
  assert.deepEqual(JSON.parse(await readFile(file, "utf8")).aiRewards.play.leao, { count: 2, total: 3 });
  const invalid = await post(21);
  assert.equal(invalid.status, 400);
  server.kill();
  await once(server, "exit");
  server = await startServer(port, file);
  const reloaded = await (await fetch(url)).json();
  assert.equal(reloaded.observations, 4);
  assert.deepEqual(reloaded.aiRewards.play.leao, { count: 2, total: 3 });
});
