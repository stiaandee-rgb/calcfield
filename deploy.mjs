import {cp,mkdir,rm,access,readdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),dir=new URL('dist/',root);
const build=spawnSync(process.execPath,[fileURLToPath(new URL('scripts/build.mjs',root))],{cwd:fileURLToPath(root),stdio:'inherit',env:process.env});
if(build.status!==0)process.exit(build.status??1);
// Recreate output from an allowlist: never publish owner tools, config, tests or research.
await rm(dir,{recursive:true,force:true});await mkdir(dir,{recursive:true});
for(const file of ['index.html','404.html','about.html','privacy.html','my-tools.html','embed-tools.html','robots.txt','_headers','assets','tools','categories','embed']){
 await cp(new URL(file,root),new URL(file,dir),{recursive:true});
}
for(const file of ['sitemap.xml','ads.txt']){
 try{await access(new URL(file,root))}catch{continue}
 await cp(new URL(file,root),new URL(file,dir));
}
console.log('Public dist/ generated. Owner center, configuration and research excluded.');
