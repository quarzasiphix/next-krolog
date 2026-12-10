import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePublicObituary,renderObituaryHtml,fetchPublicObituary} from '../functions/_lib/obituaryHtml.mjs';

const fixture = {meta:{schema:'obituary@1'},data:{id:'fixture-1',slug:'test-example',canonical_url:'https://example.com/nekrologi-lodz/test-example',revision:1,robots:{index:false},person:{display_name:'TEST <script>alert(1)</script>',death_date:'2026-12-08',age_text:'w wieku 85 lat'},ceremony:{date:'2026-12-14',time:'11:00',location:'Kaplica testowa'},burial:{cemetery:'Cmentarz testowy',cemetery_address:'ul. Testowa 1'},texts:{body:'Tekst & treść'},business:{name:'Zakład testowy'},internal_notes:'PRIVATE_SENTINEL'}};
const args = {apiOrigin:'https://api.example.com',siteKey:'test-site',slug:'test-example'};

test('allowlisted public fields, escaped HTML, separate locations',()=>{
  const notice=parsePublicObituary(fixture);
  const html=renderObituaryHtml(notice);
  assert.equal(notice.indexable,false);
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('Tekst &amp; treść'));
  assert.ok(html.includes('Kaplica testowa'));
  assert.ok(html.includes('Cmentarz testowy'));
  assert.ok(html.includes('14 grudnia 2026'));
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('PRIVATE_SENTINEL'));
  assert.ok(!JSON.stringify(notice).includes('PRIVATE_SENTINEL'));
});
test('reject invalid schema, date, and unsafe canonical',()=>{
  for(const payload of [
    {...fixture,meta:{schema:'wrong'}},
    {...fixture,data:{...fixture.data,person:{...fixture.data.person,death_date:'2026-02-31'}}},
    {...fixture,data:{...fixture.data,canonical_url:'javascript:alert(1)'}},
  ]) assert.throws(()=>parsePublicObituary(payload));
});
test('distinguish withdrawal, unknown and outage; no fallback to fake data',async()=>{
  for(const [status,kind] of [[410,'withdrawn'],[404,'not_found'],[500,'unavailable'],[429,'unavailable']]){
    assert.equal((await fetchPublicObituary({...args,fetcher:async()=>({status})})).kind,kind);
  }
  assert.equal((await fetchPublicObituary({...args,fetcher:async()=>{throw Error('offline')}})).kind,'unavailable');
  assert.equal((await fetchPublicObituary({...args,fetcher:async()=>({status:200,json:async()=>({})})})).kind,'unavailable');
});
test('successful GET and invalid identifiers',async()=>{
  const result=await fetchPublicObituary({...args,fetcher:async(url,init)=>{
    assert.equal(url.href,'https://api.example.com/v1/public/obituaries/test-site/test-example');
    assert.equal(init.redirect,'error');
    return {status:200,json:async()=>fixture};
  }});
  assert.equal(result.kind,'ok');
  assert.equal((await fetchPublicObituary({...args,slug:'../x',fetcher:async()=>{throw Error('must not fetch')}})).kind,'not_found');
});
