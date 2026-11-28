import { createServer } from "node:http";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dataDir = join(root, "..", "data");
const dataFile = join(dataDir, "state.json");
const port = Number(process.env.PORT || process.env.API_PORT || 3001);

const seed = {
  balance: 1248.5,
  gifts: [
    { id: 1, name: "Plush Pepe", collection: "Telegram Gifts", emoji: "🐸", price: 142, change: 12.8, floor: 128, seller: "@frogdealer", rarity: "Legendary", tone: "mint", category: "Популярное" },
    { id: 2, name: "Durov's Cap", collection: "Telegram Gifts", emoji: "🧢", price: 86, change: 5.2, floor: 79, seller: "@tonwhale", rarity: "Epic", tone: "violet", category: "Популярное" },
    { id: 3, name: "Berry Box", collection: "Telegram Gifts", emoji: "🫐", price: 54, change: -2.4, floor: 51, seller: "@berryclub", rarity: "Rare", tone: "blue", category: "Новинки" },
    { id: 4, name: "Vintage Cigar", collection: "Telegram Gifts", emoji: "🚬", price: 210, change: 18.6, floor: 188, seller: "@oldmoney", rarity: "Legendary", tone: "amber", category: "Редкие" },
    { id: 5, name: "Magic Potion", collection: "Telegram Gifts", emoji: "🧪", price: 38, change: 3.1, floor: 35, seller: "@alchemy", rarity: "Uncommon", tone: "pink", category: "Новинки" },
    { id: 6, name: "Signet Ring", collection: "Telegram Gifts", emoji: "💍", price: 320, change: 9.4, floor: 295, seller: "@ringmaster", rarity: "Legendary", tone: "gold", category: "Редкие" }
  ],
  trades: [
    { id: 101, title: "Durov's Cap", emoji: "🧢", type: "Покупка", price: 79, date: "Сегодня, 14:32" },
    { id: 102, title: "Magic Potion", emoji: "🧪", type: "Продажа", price: 46, date: "Вчера, 19:08" },
    { id: 103, title: "Berry Box", emoji: "🫐", type: "Покупка", price: 49, date: "Вчера, 12:41" }
  ],
  favorites: [2, 6],
  preferences: { notifications: true, compact: false }
};

async function ensureStore() {
  await mkdir(dataDir, { recursive: true });
  try {
    await readFile(dataFile, "utf8");
  } catch {
    await writeFile(dataFile, JSON.stringify(seed, null, 2), "utf8");
  }
}

async function readState() {
  await ensureStore();
  return JSON.parse(await readFile(dataFile, "utf8"));
}

async function writeState(state) {
  await ensureStore();
  const temporary = dataFile + ".tmp";
  await writeFile(temporary, JSON.stringify(state, null, 2), "utf8");
  await rename(temporary, dataFile);
}

function send(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 1_000_000) throw new Error("Request body too large");
  }
  return JSON.parse(body || "{}");
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", "http://localhost");

  if (url.pathname === "/api/health" && request.method === "GET") {
    return send(response, 200, { ok: true, service: "nft-reseller-api" });
  }

  if (url.pathname === "/api/state" && request.method === "GET") {
    try {
      return send(response, 200, await readState());
    } catch {
      return send(response, 500, { error: "Не удалось прочитать сохранённое состояние" });
    }
  }

  if (url.pathname === "/api/state" && request.method === "PUT") {
    try {
      const state = await readBody(request);
      if (
        typeof state.balance !== "number" ||
        !Number.isFinite(state.balance) ||
        state.balance < 0 ||
        !Array.isArray(state.gifts) ||
        !Array.isArray(state.trades) ||
        !Array.isArray(state.favorites) ||
        typeof state.preferences !== "object" ||
        state.preferences === null
      ) {
        return send(response, 400, { error: "Некорректный формат состояния" });
      }

      const cleanState = {
        balance: Math.round(state.balance * 100) / 100,
        gifts: state.gifts,
        trades: state.trades.slice(0, 500),
        favorites: state.favorites,
        preferences: {
          notifications: Boolean(state.preferences.notifications),
          compact: Boolean(state.preferences.compact),
        },
      };
      await writeState(cleanState);
      return send(response, 200, { ok: true, savedAt: new Date().toISOString() });
    } catch (error) {
      const message = error instanceof Error && error.message === "Request body too large"
        ? "Слишком большой запрос"
        : "Не удалось сохранить состояние";
      return send(response, 400, { error: message });
    }
  }

  if (request.method === "GET" || request.method === "HEAD") {
    try {
      const distDir = join(root, "..", "dist");
      const requestedPath = decodeURIComponent(url.pathname);
      const relativePath = requestedPath === "/" ? "index.html" : (requestedPath.startsWith("/") ? requestedPath.slice(1) : requestedPath);
      let filePath = join(distDir, relativePath);
      if (!filePath.startsWith(distDir)) {
        return send(response, 400, { error: "Некорректный путь" });
      }
      let file;
      try {
        file = await readFile(filePath);
      } catch {
        filePath = join(distDir, "index.html");
        file = await readFile(filePath);
      }
      const extension = filePath.split(".").pop();
      const contentTypes = {
        html: "text/html; charset=utf-8",
        js: "text/javascript; charset=utf-8",
        css: "text/css; charset=utf-8",
        svg: "image/svg+xml",
        png: "image/png",
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        webp: "image/webp",
        ico: "image/x-icon",
        json: "application/json; charset=utf-8",
        woff: "font/woff",
        woff2: "font/woff2",
      };
      response.writeHead(200, {
        "Content-Type": contentTypes[extension] || "application/octet-stream",
        "Cache-Control": extension === "html" ? "no-cache" : "public, max-age=31536000, immutable",
      });
      return response.end(request.method === "HEAD" ? undefined : file);
    } catch {
      return send(response, 404, { error: "Фронтенд ещё не собран" });
    }
  }

  return send(response, 404, { error: "Маршрут не найден" });
});

await ensureStore();
server.listen(port, "0.0.0.0", () => {
  console.log("NFT Reseller API listening on :" + port);
});
