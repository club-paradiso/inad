import {build} from 'esbuild';
import {cpSync,readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const folder='src/night';
const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,12);
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist/assets',{recursive:true});
cpSync(folder+'/art','dist/art',{recursive:true});
cpSync('src/assets/audio/hall-ambience.m4a','dist/hall.m4a');
cpSync('deploy/cloudflare/_headers','dist/_headers');
let html=readFileSync(folder+'/index.html','utf8').replace('../assets/audio/hall-ambience.m4a','hall.m4a').replace('<html','<!-- GENERATED FILE, DO NOT EDIT -->\n<html');
for(const [name,src,ext] of [['app','game.js','js'],['style','style.css','css']]){
  const result=await build({entryPoints:[folder+'/'+src],bundle:true,minify:true,format:'esm',write:false,
    external:['./art/*'],target:['safari15','chrome100','firefox110'],charset:'utf8'});
  const bytes=Buffer.from(result.outputFiles[0].text.replaceAll('./art/','../art/'));
  const path='assets/'+name+'.'+hash(bytes)+'.'+ext;
  writeFileSync('dist/'+path,bytes);
  html=html.replace('"'+src+'"','"'+path+'"');
}
// Keep assets relative to the page, including on static hosts under a prefix.
writeFileSync('dist/index.html',html);
writeFileSync('index.html',html);
