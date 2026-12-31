// Supplement to provider checks: avoid bundling even literal public keys in new clients.
import {readFileSync,readdirSync,lstatSync} from 'node:fs';
import {join,relative} from 'node:path';
const literal=/\b(?:[a-z0-9_]*?(?:api_?key|public_?key|site_?key|publishable_?key|private_?key|secret_?key|access_?token|bot_?token))["']?\s*[:=]\s*["'`][A-Za-z0-9\/.+_-]{7,}/i;
function inspect(root,p=root){
 const s=lstatSync(p);
 if(s.isSymbolicLink())throw Error('Unexpected symlink');
 if(s.isDirectory()){for(const name of readdirSync(p))inspect(root,join(p,name));return}
 if(!/\.(?:css|[cm]?js|html?|json|svg|webmanifest|ts|tsx|jsx|map)$/.test(p))return;
 const str=readFileSync(p,'utf8');
 if(literal.test(str)||/-----BEGIN (?:RSA |EC )?(?:PUBLIC|PRIVATE) KEY-----|\bpk_(?:live|test)_[a-z0-9]{12,}/i.test(str))throw Error('Embedded key in '+relative(root,p));
}
if(process.argv.length<3)throw Error('Pass the public build directories to review');
for(const path of process.argv.slice(2))inspect(path);
console.log('PASS literal client key checks');
