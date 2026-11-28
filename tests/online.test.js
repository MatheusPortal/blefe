import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { WebSocket } from "ws";

async function availablePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

async function connect(port) {
  const socket = new WebSocket(`ws://127.0.0.1:${port}/matchmaking`);
  const messages = [];
  socket.on("message", (data) => messages.push(JSON.parse(data)));
  await once(socket, "open");
  return {
    socket,
    send: (type, payload = {}) => socket.send(JSON.stringify({ type, ...payload })),
    async next(predicate, timeout = 12000) {
      const end = Date.now() + timeout;
      while (Date.now() < end) {
        const index = messages.findIndex(predicate);
        if (index >= 0) return messages.splice(0, index + 1)[index];
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      throw new Error("Tempo esgotado aguardando mensagem do servidor.");
    }
  };
}

test("sala mantém cartas ocultas, cronômetros e vitória ao esvaziar a mão", { timeout: 75000 }, async (t) => {
  const port = await availablePort();
  const server = spawn(process.execPath, ["server.js"], { env: { ...process.env, PORT: String(port), BLEFE_RANKING_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"] });
  t.after(() => server.kill());
  let output = "";
  server.stdout.on("data", (chunk) => { output += chunk; });
  const readyBy = Date.now() + 5000;
  while (!output.includes('"server-ready"')) {
    if (server.exitCode !== null || Date.now() > readyBy) throw new Error("Servidor de teste não iniciou.");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  const host = await connect(port);
  const guest = await connect(port);
  t.after(() => { host.socket.terminate(); guest.socket.terminate(); });
  guest.send("list-rooms");
  const list = await guest.next((message) => message.type === "room-list");
  assert.equal(list.rooms.length, 3);
  assert.ok(list.rooms.every((room) => room.competitive && room.ranked && room.playerCount === 0));
  guest.send("join-room", { nickname: "Visitante", roomId: list.rooms[0].id });
  const rejection = await guest.next((message) => message.type === "error");
  assert.match(rejection.message, /Ranking indisponível/);
  host.send("latency-probe", { id: 17 });
  assert.equal((await host.next((message) => message.type === "latency-result")).id, 17);
  host.send("create-room", { nickname: "Host", avatar: 12, roomName: "Teste" });
  const created = await host.next((message) => message.type === "room-created");
  assert.equal(created.room.players[0].avatar, 12);
  guest.send("join-room", { nickname: "Visitante", avatar: 51, roomId: created.room.id });
  assert.match((await guest.next((message) => message.type === "error")).message, /Avatar inválido/);
  guest.send("join-room", { nickname: "Visitante", avatar: 25, roomId: created.room.id });
  await guest.next((message) => message.type === "room-joined");
  const counting = await host.next((message) => message.type === "lobby-update" && message.room.players.length === 2);
  assert.ok(counting.room.startsAt - counting.room.serverTime >= 4900);
  guest.send("leave-room");
  const waiting = await host.next((message) => message.type === "lobby-update" && message.room.players.length === 1);
  assert.equal(waiting.room.startsAt, null);
  await assert.rejects(() => host.next((message) => message.type === "room-started", 5200), /Tempo esgotado/);
  const joinedAt = Date.now();
  guest.send("join-room", { nickname: "Visitante", avatar: 25, roomId: created.room.id });
  await guest.next((message) => message.type === "room-joined");
  host.send("start-room");
  const premature = await host.next((message) => message.type === "error");
  assert.match(premature.message, /automaticamente/);
  const opening = await host.next((message) => message.type === "game-state" && message.state.phase === "setup-guess");
  assert.ok(Date.now() - joinedAt >= 4800);
  const guestOpening = await guest.next((message) => message.type === "game-state" && message.state.phase === "setup-guess");
  assert.ok(opening.state.deadlineAt > Date.now());
  assert.equal(opening.state.activeCard, null);
  assert.deepEqual(opening.state.publicDiscards, []);
  assert.ok([0, 1, 2].includes(opening.state.tableTheme));
  assert.equal(guestOpening.state.tableTheme, opening.state.tableTheme);
  assert.equal(opening.state.players.find((player) => player.id !== opening.state.you).hand, undefined);
  assert.deepEqual(opening.state.players.map((player) => player.avatar), [12, 25]);
  for (const client of [host, guest]) client.send("room-action", { payload: { action: "setup-guess", guess: "leao" } });

  const clients = new Map([[opening.state.you, host], [guestOpening.state.you, guest]]);
  for (let round = 1; round <= 13; round += 1) {
    const snapshot = (await host.next((message) => message.type === "game-state" && message.state.phase === "play" && message.state.round === round)).state;
    assert.ok(snapshot.deadlineAt > Date.now());
    assert.equal(snapshot.tableTheme, opening.state.tableTheme);
    const owner = clients.get(snapshot.turnPlayerId);
    const guesser = owner === host ? guest : host;
    const ownerState = owner === host ? snapshot : (await guest.next((message) => message.type === "game-state" && message.state.phase === "play" && message.state.round === round)).state;
    const card = ownerState.players.find((player) => player.id === ownerState.you).hand[0];
    owner.send("room-action", { payload: { action: "play", cardIndex: 0 } });
    const pending = (await guesser.next((message) => message.type === "game-state" && message.state.phase === "guess" && message.state.round === round)).state;
    assert.equal(pending.activeCard, null);
    assert.equal(pending.tableCard, null);
    assert.equal(pending.publicDiscards.length, round);
    assert.ok(pending.deadlineAt > Date.now());
    guesser.send("room-action", { payload: { action: "guess", guess: card } });
    if (round === 13) {
      const finished = (await host.next((message) => message.type === "game-state" && message.state.phase === "finished")).state;
      assert.equal(finished.winnerId, snapshot.turnPlayerId);
      assert.equal(finished.players.find((player) => player.id === finished.winnerId).handCount, 0);
      assert.equal(finished.publicDiscards.length, round + 1);
    }
  }
});

test("sala em jogo aceita espectador sem revelar mãos ou permitir ações", { timeout: 20000 }, async (t) => {
  const port = await availablePort();
  const server = spawn(process.execPath, ["server.js"], { env: { ...process.env, PORT: String(port), BLEFE_RANKING_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"] });
  t.after(() => server.kill());
  let output = "";
  server.stdout.on("data", (chunk) => { output += chunk; });
  const readyBy = Date.now() + 5000;
  while (!output.includes('"server-ready"')) {
    if (server.exitCode !== null || Date.now() > readyBy) throw new Error("Servidor de teste não iniciou.");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  const host = await connect(port);
  const guest = await connect(port);
  const viewer = await connect(port);
  t.after(() => { host.socket.terminate(); guest.socket.terminate(); viewer.socket.terminate(); });

  host.send("create-room", { nickname: "Host", roomName: "Mesa aberta" });
  const created = await host.next((message) => message.type === "room-created");
  guest.send("join-room", { nickname: "Outro", roomId: created.room.id });
  await guest.next((message) => message.type === "room-joined");
  viewer.send("list-rooms");
  const full = await viewer.next((message) => message.type === "room-list" && message.rooms.some((room) => room.id === created.room.id && room.playerCount === 2));
  assert.equal(full.rooms.find((room) => room.id === created.room.id).status, "lobby");
  viewer.send("watch-room", { roomId: created.room.id });
  assert.match((await viewer.next((message) => message.type === "error")).message, /indisponível/);

  const hostOpening = await host.next((message) => message.type === "game-state" && message.state.phase === "setup-guess");
  await guest.next((message) => message.type === "game-state" && message.state.phase === "setup-guess");
  const playing = await viewer.next((message) => message.type === "room-list" && message.rooms.some((room) => room.id === created.room.id && room.status === "playing"));
  assert.equal(playing.rooms.find((room) => room.id === created.room.id).playerCount, 2);
  viewer.send("watch-room", { roomId: created.room.id });
  const joined = await viewer.next((message) => message.type === "room-watching");
  const watching = (await viewer.next((message) => message.type === "game-state")).state;
  assert.equal(watching.you, joined.publicId);
  assert.equal(watching.spectator, true);
  assert.equal(watching.activeCard, null);
  assert.ok(watching.players.every((player) => player.hand === undefined && player.handCount === 7));
  assert.equal(hostOpening.state.spectator, false);

  viewer.send("room-action", { payload: { action: "setup-guess", guess: "leao" } });
  assert.match((await viewer.next((message) => message.type === "error")).message, /Espectadores/);
  viewer.send("chat-room", { text: "teste" });
  assert.match((await viewer.next((message) => message.type === "error")).message, /apenas ler/);
  host.send("chat-room", { text: "Bem-vindo" });
  assert.equal((await viewer.next((message) => message.type === "room-chat")).text, "Bem-vindo");

  viewer.send("leave-room");
  await viewer.next((message) => message.type === "room-left");
  host.send("room-action", { payload: { action: "setup-guess", guess: "leao" } });
  const stillPlaying = await host.next((message) => message.type === "game-state" && message.state.phase === "setup-guess" && message.state.guessed);
  assert.equal(stillPlaying.state.players.length, 2);
  viewer.send("watch-room", { roomId: created.room.id });
  await viewer.next((message) => message.type === "room-watching");
  const rejoined = (await viewer.next((message) => message.type === "game-state")).state;
  assert.ok(rejoined.players.every((player) => player.hand === undefined));

  guest.send("leave-room");
  await viewer.next((message) => message.type === "game-over");
  const finished = (await viewer.next((message) => message.type === "game-state" && message.state.phase === "finished")).state;
  assert.ok(finished.players.every((player) => player.hand === undefined));
  viewer.send("room-action", { payload: { action: "rematch" } });
  assert.match((await viewer.next((message) => message.type === "error")).message, /Espectadores/);
  host.send("leave-room");
  assert.match((await viewer.next((message) => message.type === "room-closed")).message, /encerrada/);
  viewer.send("list-rooms");
  const after = await viewer.next((message) => message.type === "room-list" && !message.rooms.some((room) => room.id === created.room.id));
  assert.ok(after.rooms.every((room) => room.id !== created.room.id));
});
