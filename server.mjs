import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";

export const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/style.css", ["style.css", "text/css; charset=utf-8"]],
  ["/icon.svg", ["icon.svg", "image/svg+xml"]],
  ["/manifest.webmanifest", ["manifest.webmanifest", "application/manifest+json"]],
]);

export function createApp(assetRoot = new URL("./public/", import.meta.url)) {
  return createServer(async (request, response) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Content-Security-Policy", "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    const asset = assets.get(new URL(request.url, "http://localhost").pathname);
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405, {Allow: "GET, HEAD"}).end();
      return;
    }
    if (!asset) {
      response.writeHead(404).end("Not found");
      return;
    }
    try {
      const content = await readFile(new URL(asset[0], assetRoot));
      response.writeHead(200, {"Content-Type": asset[1], "Content-Length": content.length});
      response.end(request.method === "HEAD" ? undefined : content);
    } catch {
      response.writeHead(500).end("Asset unavailable");
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "127.0.0.1");
}
