import {build} from 'esbuild';
import {cpSync,readFileSync,readdirSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const folder='src/night';
const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,12);
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist/assets',{recursive:true});
cpSync(folder+'/art','dist/art',{recursive:true});
cpSync('src/assets/audio/hall-ambience.m4a','dist/hall.m4a');
cpSync('deploy/cloudflare/_headers','dist/_headers');
let html=readFileSync(folder+'/index.html','utf8').replace('../assets/audio/hall-ambience.m4a','hall.m4a').replace('<html','<!-- GENERATED FILE, DO NOT EDIT -->\n<html');
async function bundle(name,src,ext,define={}){
  const result=await build({entryPoints:[folder+'/'+src],bundle:true,minify:true,format:'esm',write:false,define,
    external:['./art/*'],target:['safari15','chrome100','firefox110'],charset:'utf8'});
  const bytes=Buffer.from(result.outputFiles[0].text.replaceAll('./art/','../art/'));
  const file=name+'.'+hash(bytes)+'.'+ext;
  writeFileSync('dist/assets/'+file,bytes);
  return file;
}
// The week is a set of separate files, fetched when the player gets there. The entry bundle only
// knows their names, so finishing the short episode never downloads the rest.
const later={week:'./'+await bundle('night-week','ui/week.js','js')};
for(const file of readdirSync(folder+'/cases').filter(f=>/^(night[1-7]|archive|morning|overtime)\.js$/.test(f)).sort()){
  const name=file.slice(0,-3);
  later[name]='./'+await bundle('night-'+name.replace('night',''),'cases/'+file,'js');
}
for(const [name,src,ext] of [['app','game.js','js'],['style','style.css','css']]){
  const file=await bundle(name,src,ext,ext==='js'?{NIGHT_FILES:JSON.stringify(later)}:{});
  html=html.replace('"'+src+'"','"assets/'+file+'"');
}
// Keep assets relative to the page, including on static hosts under a prefix.
writeFileSync('dist/index.html',html);
writeFileSync('index.html',html);
