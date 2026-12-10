const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8000;
const ALLOWED_FILES = new Set([
  "index.html",
  "styles.css",
  "script.js",
  "privacidade.html",
  "termos.html",
  "cookies.html",
  "reembolsos.html",
]);
const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

const server = http.createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  const filename = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  if (!ALLOWED_FILES.has(filename)) {
    response.writeHead(404).end("Not found");
    return;
  }

  const filePath = path.join(ROOT, filename);
  fs.readFile(filePath, (error, contents) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500).end("Unable to read this page");
      return;
    }
    response.writeHead(200, {
      "Content-Type": CONTENT_TYPES[path.extname(filename)],
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": "no-store",
    });
    response.end(request.method === "HEAD" ? undefined : contents);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(`JDANTAS TECH local preview: http://127.0.0.1:${PORT}\n`);
});

server.on("error", (error) => {
  process.stderr.write(`Could not start the local preview: ${error.message}\n`);
  process.exitCode = 1;
});
