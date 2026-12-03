// Tira um print de cada demo online para os cartões de projeto do README.
// Uso: node scripts/capturar-demos.mjs   (precisa do pacote playwright-core e do Edge instalado)
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(process.argv[2] ?? import.meta.url);
const { chromium } = require("playwright-core");

const DEMOS = {
  "nexus-jarvis": "https://daizen-creator.github.io/nexus-jarvis/",
  dairus: "https://daizen-creator.github.io/dairus/",
  "sistema-de-limpeza": "https://daizen-creator.github.io/Sistema-de-Limpeza/",
  "curriculo-x-vaga": "https://daizen-creator.github.io/curriculo-x-vaga/",
};

mkdirSync("assets", { recursive: true });
const navegador = await chromium.launch({ channel: "msedge" });
for (const [nome, url] of Object.entries(DEMOS)) {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 760 }, colorScheme: "dark" });
  try {
    await pagina.goto(url, { waitUntil: "networkidle", timeout: 30000 });
    if (nome === "curriculo-x-vaga") {
      // A tela de resultado mostra melhor o que o projeto faz do que a tela inicial.
      await pagina.getByRole("button", { name: "Currículo que é cortado" }).click();
    }
    await pagina.waitForTimeout(2500); // deixa as animações de entrada terminarem
    await pagina.screenshot({ path: `assets/${nome}.jpg`, type: "jpeg", quality: 82 });
    console.log("ok", nome);
  } catch (e) {
    console.log("falhou", nome, e.message);
  }
  await pagina.close();
}
await navegador.close();
