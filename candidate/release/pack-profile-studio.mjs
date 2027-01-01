// Build an adapter for an existing matched Worker, never a standalone release.
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const read = name => readFile(new URL(name, import.meta.url), "utf8");

export async function packStudio() {
  let entry = await read("site.mjs");
  for (const [file, exports] of [
    ["creator-shell.mjs", "enhance,shellAsset,fallbackLink,hubRoute"],
    ["messages.mjs", "messagesRoute"],
    ["alerts.mjs", "alertRoute,notifyInquiry"],
    ["ops.mjs", "operationGate"],
    ["profile-studio.mjs", "profileStudioRoute"]
  ]) {
    const line = 'import {' + exports + '} from "./' + file + '";';
    const module = (await read(file)).replace(/^export (?=(?:async )?function )/gm, "");
    if (entry.split(line).length !== 2 || /^(?:import|export)\s/m.test(module))
      throw Error("Adapter changed. Stop and compare the current modules.");
    entry = entry.replace(line, () => "const {" + exports + "}=(()=>{\n" +
      module + "\nreturn {" + exports + "};\n})();");
  }
  return entry;
}
if(process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = process.argv[2];
  if (!output) throw Error("Pass a new index.mjs output path after matching the release.");
  await writeFile(output,await packStudio(),{flag:"wx"});
}
