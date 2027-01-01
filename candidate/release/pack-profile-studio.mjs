// Produce a single module for Cloudflare Quick Edit. This is not a standalone Worker.
import {readFile,writeFile} from "node:fs/promises";
const here=new URL(".",import.meta.url);
const entry=await readFile(new URL("site.mjs",here),"utf8");
const moduleSource=await readFile(new URL("profile-studio.mjs",here),"utf8");
const importLine='import {profileStudioRoute,studioEntry} from "./profile-studio.mjs";';
if(entry.split(importLine).length!==2)throw Error("Unexpected adapter; stop and compare live source.");
const inline=entry.replace(importLine,()=>"const {profileStudioRoute,studioEntry}=(()=>{\n"+moduleSource.replaceAll("export function ","function ")+"\nreturn {profileStudioRoute,studioEntry};\n})();");
const output=process.argv[2];if(!output)throw Error("Provide the output path explicitly after verifying the active adapter.");
await writeFile(output,inline,{flag:"wx"});
