import {once} from "node:events";
import assert from "node:assert/strict";
import test from "node:test";
import {createApp} from "./server.mjs";

test("serves the reconstructed app and only its declared public assets", async () => {
  const server = createApp();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = `http://127.0.0.1:${server.address().port}`;
  try {
    const home = await fetch(origin);
    assert.equal(home.status, 200);
    assert.match(await home.text(), /Reconstructed Edition/);
    const manifest = await (await fetch(origin + "/manifest.webmanifest")).json();
    const icon = await fetch(origin + manifest.icons[0].src);
    assert.equal(icon.headers.get("content-type"), "image/svg+xml");
    assert.match(await icon.text(), /<circle/);
    for (const file of ["/app.js","/style.css"]) assert.equal((await fetch(origin + file, {method:"HEAD"})).status, 200);
    assert.equal((await fetch(origin + "/.env")).status, 404);
    assert.equal((await fetch(origin + "/", {method:"POST"})).status, 405);
  } finally {
    server.close();
  }
});
