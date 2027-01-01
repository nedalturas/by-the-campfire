const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const SITE_DIR = path.resolve(__dirname, "_site");
const AUTHORS_CONFIG = path.resolve(
  __dirname,
  "netlify",
  "functions",
  "config",
  "authors.json"
);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".yml": "text/yaml; charset=utf-8",
  ".yaml": "text/yaml; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function loadMockAuthors() {
  try {
    const raw = fs.readFileSync(AUTHORS_CONFIG, "utf-8");
    const list = JSON.parse(raw);
    return list.map((author, index) => {
      const name = author.name || `Author ${index + 1}`;
      const hash = crypto
        .createHash("md5")
        .update(name.trim().toLowerCase())
        .digest("hex");
      return {
        name,
        gravatarName: name,
        bio: "Contributor around the campfire.",
        avatar: `https://www.gravatar.com/avatar/${hash}?d=identicon`,
        id: author.discord_id || String(index + 1),
      };
    });
  } catch (err) {
    console.warn("Could not load authors config:", err.message);
    return [];
  }
}

function resolveStaticFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const normalized = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
  const candidate = path.resolve(SITE_DIR, normalized);

  if (candidate !== SITE_DIR && !candidate.startsWith(SITE_DIR + path.sep)) {
    return null;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  const indexCandidate = path.join(candidate, "index.html");
  if (
    indexCandidate.startsWith(SITE_DIR + path.sep) &&
    fs.existsSync(indexCandidate) &&
    fs.statSync(indexCandidate).isFile()
  ) {
    return indexCandidate;
  }

  return null;
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = reqUrl.pathname;

  res.setHeader("Content-Security-Policy", "frame-ancestors *");

  // Mocked Netlify Function: get-authors (returns local config without Netlify Identity)
  if (pathname === "/.netlify/functions/get-authors") {
    return sendJson(res, 200, loadMockAuthors());
  }

  // Mocked Netlify Function: editorial-update (Discord webhook stub)
  if (pathname === "/.netlify/functions/editorial-update") {
    if (req.method !== "POST") {
      return sendJson(res, 405, { error: "Method Not Allowed" });
    }
    req.resume();
    return sendJson(res, 200, {
      ok: true,
      mocked: true,
      message: "Editorial webhook stubbed in local environment",
    });
  }

  // Handle Netlify Forms POST on /join/ -> /success/
  if (req.method === "POST" && (pathname === "/success" || pathname === "/success/")) {
    req.resume();
    res.writeHead(303, { Location: "/success/" });
    return res.end();
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Method Not Allowed");
  }

  const filePath = resolveStaticFile(pathname);
  if (!filePath) {
    const body = "Not Found";
    res.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Length": Buffer.byteLength(body),
    });
    return res.end(req.method === "HEAD" ? undefined : body);
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  res.writeHead(200, { "Content-Type": contentType });
  if (req.method === "HEAD") {
    return res.end();
  }
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`By the Campfire listening on http://localhost:${PORT}`);
});
