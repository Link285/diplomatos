import {copyFile, mkdir, rm} from "node:fs/promises";
import {assets} from "./server.mjs";

const output = new URL("./dist/", import.meta.url);
await rm(output, {recursive: true, force: true});
await mkdir(output);
for (const [file] of assets.values()) {
  await copyFile(new URL(`./public/${file}`, import.meta.url), new URL(file, output));
}
console.log(`Built ${assets.size} static assets in dist/.`);
