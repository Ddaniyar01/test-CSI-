import { cp, rm, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
await rm(dist, {recursive:true, force:true});
await mkdir(dist, {recursive:true});
for (const name of ['index.html', 'src']) await cp(new URL(name, root), new URL(name, dist), {recursive:true});
await cp(new URL('public/', root), dist, {recursive:true});
console.log('Built', fileURLToPath(dist));
