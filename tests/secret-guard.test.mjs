import test from "node:test";
import assert from "node:assert/strict";
import {inspectSecretFile} from "../scripts/secret-guard.mjs";
const inspect=(path,body="",publicAsset=false)=>inspectSecretFile(path,Buffer.from(body),{publicAsset});
test("private files stay out of Git and all public asset trees",()=>{
 for(const name of [".dev.vars",".dev.vars.production",".env",".env.local","wrangler.local.toml","private.pem","private.p12","credentials.json","id_ed25519"])
  assert.notEqual(inspect(name).length,0);
 for(const name of [".naser-public-credit-review/launch-artifacts/test.txt","reports/.chrome-preview-desktop/Default/Cache/data_0","Chrome/Default/Login Data","profile/Network/Cookies"])
  assert.notEqual(inspect(name).length,0);
 assert.deepEqual(inspect("public/preview.png"),[]);
 assert.deepEqual(inspect(".env.example"),[]);
 assert.notEqual(inspect(".env.example","",true).length,0);
});
test("high-confidence keys and unsafe assignments block builds; public identifiers do not",()=>{
 // Deliberately synthetic tokens, built in fragments so no literal credential sits in test code.
 assert.notEqual(inspect("src/worker.js","EAAA"+"x".repeat(40)).length,0);
 assert.notEqual(inspect("public/app.js","SQUARE_PRODUCTION_TOKEN = 'non-public-secret'",true).length,0);
 assert.deepEqual(inspect("public/app.js","TURNSTILE_SITE_KEY = 'public-site-key'",true),[]);
 assert.deepEqual(inspect("src/worker.js","const value = env.SQUARE_PRODUCTION_TOKEN;"),[]);
});
