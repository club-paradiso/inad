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
test('module and stylesheet have content hashes and never boot the original desk',()=>{
  const files=readdirSync('dist/assets');assert.equal(files.length,2);
  for(const ext of ['css','js']){
    const file=files.find(f=>f.endsWith('.'+ext)),bytes=read('dist/assets/'+file);
    assert.equal(file,(ext==='js'?'app.':'style.')+digest(bytes).slice(0,12)+'.'+ext);
    assert.ok(html.includes('"assets/'+file+'"'));
    assert.doesNotMatch(bytes.toString(),/INAD_SAVE_BUNDLE|startOverlay|inad-meta-v54|\/api\/|https?:\/\/(?!www\.w3\.org)/);
    assert.ok(gzipSync(bytes).byteLength<(ext==='js'?35000:12000));
  }
  assert.match(html,/script type="module" src=/);
  assert.match(html,/rel="stylesheet" href=/);
  assert.doesNotMatch(html,/<script[^>]*>([^<]+)|https?:\/\//);
});
test('only local episode assets, complete and within budget',()=>{
  const art=readdirSync('dist/art');
  assert.deepEqual(art,readdirSync('src/night/art'));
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
  assert.doesNotMatch(read('dist/assets/'+readdirSync('dist/assets').find(x=>x.endsWith('.js'))).toString(),/INAD_LLM|DATA_GO_KR|innerHTML\s*=\s*location/);
});
