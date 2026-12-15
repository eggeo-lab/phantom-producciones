/** Sirve out/ igual que GitHub Pages: bajo un subdirectorio opcional y con 404.html. Uso: node scripts/serve.mjs [puerto] [base] [carpeta] */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createGzip } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", process.argv[4] ?? "out");
const port = +(process.argv[2] ?? 4173), base = process.argv[3] ?? process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon" };

createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = path.join(root, url.startsWith(base) ? url.slice(base.length) : "/__none__"), status = 200;
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!existsSync(file)) { file = path.join(root, "404.html"); status = 404; }
  const ext = path.extname(file), zip = /html|js|css|json|txt|xml|svg/.test(ext) && /gzip/.test(req.headers["accept-encoding"] ?? "");
  res.writeHead(status, { "Content-Type": types[ext] ?? "application/octet-stream", "Cache-Control": "max-age=600", ...(zip && { "Content-Encoding": "gzip" }) });
  const s = createReadStream(file);
  (zip ? s.pipe(createGzip()) : s).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
