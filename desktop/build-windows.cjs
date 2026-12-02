const fs = require("node:fs/promises");
const path = require("node:path");

async function build() {
  if (process.platform !== "win32" || process.arch !== "x64") {
    throw new Error("A compilação Windows requer Node.js x64 no Windows.");
  }
  const root = path.resolve(__dirname, "..");
  const manifest = require(path.join(root, "package.json"));
  const electronPath = require("electron");
  const dist = path.join(root, "dist");
  await fs.mkdir(dist, { recursive: true });
  const output = await fs.mkdtemp(path.join(dist, `blefe-windows-${manifest.version}-`));
  await fs.cp(path.dirname(electronPath), output, { recursive: true });
  const executable = path.join(output, "Blefe de Mesa.exe");
  await fs.rename(path.join(output, "electron.exe"), executable);
  const target = path.join(output, "resources", "app");
  await fs.mkdir(path.join(target, "desktop"), { recursive: true });
  for (const file of ["index.html", "style.css", "logo.png", "logo.ico", "avatars.js",
    "ai-policy.js", "game.js", "online.js", "ranking-client.js", "version-check.js", "desktop/main.cjs"]) {
    await fs.copyFile(path.join(root, file), path.join(target, file));
  }
  await fs.writeFile(path.join(target, "package.json"), JSON.stringify({
    name: manifest.name, version: manifest.version, main: "desktop/main.cjs", type: "module"
  }, null, 2));
  const { rcedit } = await import("rcedit");
  await rcedit(executable, {
    icon: path.join(root, "logo.ico"),
    "file-version": manifest.version,
    "product-version": manifest.version,
    "version-string": { ProductName: "Blefe de Mesa", FileDescription: "Blefe de Mesa" }
  });
  console.log(`Aplicativo Windows criado em: ${output}`);
}

build().catch((error) => {
  console.error(`Não foi possível compilar o aplicativo Windows: ${error.message}`);
  process.exitCode = 1;
});
