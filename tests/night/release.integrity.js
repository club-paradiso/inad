import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const read=p=>readFileSync(p);
const digest=b=>createHash('sha256').update(b).digest('hex');
const html=read('dist/index.html').toString();
test('generated release shell and archival v6.1 bytes',()=>{
  assert.equal(read('index.html').toString(),html);
  assert.ok(html.length<4000);
  assert.match(html,/GENERATED FILE, DO NOT EDIT/);
  assert.match(html,/<title>INAD — Night Shift<\/title>/);
  assert.equal(digest(read('legacy/v6.1/INAD_Article12_v6_1_KR.html')),'53bee5c1a4fe72a78f5e42eca1f3de0e11623e5d2ded752e995116c742a3a812');
});
const later=['week','1','2','3','4','5','6','7','archive'];
const forbidden=/INAD_SAVE_BUNDLE|startOverlay|inad-meta-v54|\/api\/|https?:\/\/(?!www\.w3\.org)/;
test('module and stylesheet have content hashes and never boot the original desk',()=>{
  const files=readdirSync('dist/assets').filter(f=>!f.startsWith('night-'));assert.equal(files.length,2);
  for(const ext of ['css','js']){
    const file=files.find(f=>f.endsWith('.'+ext)),bytes=read('dist/assets/'+file);
    assert.equal(file,(ext==='js'?'app.':'style.')+digest(bytes).slice(0,12)+'.'+ext);
    assert.ok(html.includes('"assets/'+file+'"'));
    assert.doesNotMatch(bytes.toString(),forbidden);
    assert.ok(gzipSync(bytes).byteLength<(ext==='js'?35000:12000));
  }
  assert.match(html,/script type="module" src=/);
  assert.match(html,/rel="stylesheet" href=/);
  assert.doesNotMatch(html,/<script[^>]*>([^<]+)|https?:\/\//);
});
test('the week arrives in hashed parts, one night at a time, and the first download gives nothing away',()=>{
  const files=readdirSync('dist/assets').filter(f=>f.startsWith('night-'));
  assert.equal(files.length,later.length);
  const app=read('dist/assets/'+readdirSync('dist/assets').find(f=>f.startsWith('app.'))).toString();
  let total=0;
  for(const name of later){
    const file=files.find(f=>f.startsWith('night-'+name+'.')), bytes=read('dist/assets/'+file);
    assert.equal(file,'night-'+name+'.'+digest(bytes).slice(0,12)+'.js');
    assert.ok(app.includes('./'+file),'the entry knows where '+name+' is');
    assert.ok(!html.includes(file),'nothing of the week is loaded up front');
    assert.doesNotMatch(bytes.toString(),forbidden);
    const size=gzipSync(bytes).byteLength;total+=size;
    assert.ok(size<({week:9000,archive:4000}[name]||26000),name+' is '+size);
  }
  assert.ok(total<150000,'the whole week is '+total);
  for(const secret of ['두 번째 퇴근','교대 완료','수하물 기생체','인영 복제체'])assert.ok(!app.includes(secret),secret);
});
test('only local episode assets, complete and within budget',()=>{
  const pictures=root=>readdirSync(root,{withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.name);
  const art=pictures('dist/art');
  assert.deepEqual(art,pictures('src/night/art'));
  assert.ok(art.includes('hall.webp')&&art.includes('gate.webp'));
  let total=0;
  for(const name of art){
    const data=read('dist/art/'+name);
    if(name.endsWith('.webp'))assert.equal(data.toString('ascii',8,12),'WEBP');
    total+=data.length;
  }
  assert.ok(total<1900000);assert.ok(read('dist/art/hall.webp').length<350000);
});
test('headers and server-side keys remain outside client code',()=>{
  assert.deepEqual(read('dist/_headers'),read('deploy/cloudflare/_headers'));
  const rules=read('dist/_headers').toString();
  for(const {key,value} of JSON.parse(read('vercel.json')).headers[0].headers){
    assert.ok(rules.includes(key+': '+value));
  }
  assert.match(rules,/script-src 'self'; connect-src 'self'/);
  assert.match(rules,/frame-ancestors 'none'/);
  assert.match(rules,/max-age=31536000, immutable/);
  assert.match(rules,/\/assets\/night-\*/);
  assert.match(read('vercel.json').toString(),/night-\.\*/);
  assert.doesNotMatch(read('dist/assets/'+readdirSync('dist/assets').find(x=>x.startsWith('app.')&&x.endsWith('.js'))).toString(),/INAD_LLM|DATA_GO_KR|innerHTML\s*=\s*location/);
});
