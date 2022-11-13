import { createServer } from "node:http";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiRoot = path.join(root, "api");
const port = Number(process.env.API_PORT || 8787);

const cache = new Map();

async function collectRoutes(dir = apiRoot, prefix = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  const routes = [];

  for (const entry of entries) {
    if (entry.name.startsWith("_")) continue;

    if (entry.isDirectory()) {
      routes.push(
        ...(await collectRoutes(path.join(dir, entry.name), [
          ...prefix,
          entry.name,
        ])),
      );
      continue;
    }

    if (!entry.name.endsWith(".js")) continue;

    const base = entry.name.slice(0, -3);
    const segments = base === "index" ? prefix : [...prefix, base];
    if (segments.length === 0) continue;

    routes.push({
      file: path.join(dir, entry.name),
      segments: segments.map((segment) => ({
        literal: segment.startsWith("[") ? null : segment,
        param: segment.startsWith("[") ? segment.slice(1, -1) : null,
      })),
    });
  }

  return routes;
}

let routesPromise;

async function matchRoute(pathname) {
  routesPromise ??= collectRoutes();
  const routes = await routesPromise;

  const clean = pathname.replace(/^\/api\/?/, "").replace(/\/+$/, "");
  const parts = clean ? clean.split("/") : [];
  if (parts.length === 0) return null;

  for (const route of routes) {
    if (route.segments.length !== parts.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < route.segments.length; i += 1) {
      const segment = route.segments[i];
      if (segment.literal && segment.literal !== parts[i]) {
        ok = false;
        break;
      }
      if (segment.param) {
        params[segment.param] = decodeURIComponent(parts[i]);
      }
    }
    if (!ok) continue;

    let handler = cache.get(route.file);
    if (!handler) {
      const mod = await import(pathToFileURL(route.file).href);
      handler = mod.default;
      cache.set(route.file, handler);
    }
    return { handler, params };
  }

  return null;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  const match = await matchRoute(url.pathname);

  if (!match || typeof match.handler !== "function") {
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ message: "Not found" }));
    return;
  }

  req.query = { ...Object.fromEntries(url.searchParams.entries()), ...match.params };

  try {
    await match.handler(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ message: error.message }));
    }
  }
});

server.listen(port, () => {
  console.log(`API dev server listening on http://localhost:${port}`);
});
