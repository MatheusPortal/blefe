const { app, BrowserWindow, net, protocol, shell } = require("electron");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const origin = "https://blefe-de-mesa.onrender.com";
const assets = new Map([
  ["index.html", "text/html; charset=utf-8"],
  ["style.css", "text/css; charset=utf-8"],
  ["logo.png", "image/png"],
  ...["avatars.js", "ai-policy.js", "game.js", "online.js", "ranking-client.js", "version-check.js"]
    .map((file) => [file, "text/javascript; charset=utf-8"])
]);

app.whenReady().then(() => {
  protocol.handle("https", async (request) => {
    const url = new URL(request.url);
    if (url.origin === origin && url.pathname.startsWith("/assets/")) {
      const file = url.pathname.slice("/assets/".length);
      if (request.method !== "GET" || !assets.has(file)) {
        return new Response("Recurso indisponível", { status: 404 });
      }
      try {
        const content = await readFile(path.join(app.getAppPath(), file));
        return new Response(content, { headers: { "content-type": assets.get(file) } });
      } catch (error) {
        console.error(`Não foi possível carregar ${file}: ${error.message}`);
        return new Response("Não foi possível carregar o recurso do aplicativo.", { status: 500 });
      }
    }
    return net.fetch(request, { bypassCustomProtocolHandlers: true });
  });

  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: "Blefe de Mesa",
    icon: path.join(app.getAppPath(), "logo.ico"),
    backgroundColor: "#173d35",
    autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  window.webContents.setUserAgent(`${window.webContents.getUserAgent()} BlefeDeMesaApp/1`);
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (event, url) => {
    const target = new URL(url);
    if (target.origin === origin && target.pathname === "/assets/index.html") return;
    event.preventDefault();
    if (target.protocol === "https:") shell.openExternal(url);
  });
  window.loadURL(`${origin}/assets/index.html`).catch((error) => {
    console.error(`Não foi possível abrir o jogo: ${error.message}`);
    app.quit();
  });
});

app.on("window-all-closed", () => app.quit());
