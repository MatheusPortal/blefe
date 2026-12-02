import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

test("aplicativo Windows serve arquivos locais e encaminha a API ao servidor", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const source = await readFile(new URL("../desktop/main.cjs", import.meta.url), "utf8");
  const require = createRequire(import.meta.url);
  let handler;
  let loadedUrl;
  let forwarded;
  class BrowserWindow {
    constructor() {
      this.webContents = {
        getUserAgent: () => "test",
        setUserAgent() {},
        setWindowOpenHandler() {},
        on() {}
      };
    }
    loadURL(url) { loadedUrl = url; return Promise.resolve(); }
  }
  const electron = {
    app: { whenReady: () => Promise.resolve(), getAppPath: () => root, on() {}, quit() {} },
    BrowserWindow,
    protocol: { handle(_scheme, callback) { handler = callback; } },
    net: { fetch(request, options) { forwarded = { request, options }; return Promise.resolve(new Response("api")); } },
    shell: { openExternal() {} }
  };
  vm.runInNewContext(source, {
    require: (id) => id === "electron" ? electron : require(id),
    URL, Response, console
  });
  await new Promise(setImmediate);
  assert.equal(loadedUrl, "https://blefe-de-mesa.onrender.com/assets/index.html");
  const html = await handler({ url: loadedUrl, method: "GET" });
  assert.equal(html.status, 200);
  assert.match(await html.text(), /Blefe de Mesa/);
  const logo = await handler({ url: "https://blefe-de-mesa.onrender.com/assets/logo.png", method: "GET" });
  assert.equal(logo.headers.get("content-type"), "image/png");
  assert.equal((await handler({ url: "https://blefe-de-mesa.onrender.com/assets/nao-existe", method: "GET" })).status, 404);
  const apiRequest = { url: "https://blefe-de-mesa.onrender.com/api/rooms", method: "GET" };
  assert.equal(await (await handler(apiRequest)).text(), "api");
  assert.equal(forwarded.request, apiRequest);
  assert.equal(forwarded.options.bypassCustomProtocolHandlers, true);
});
