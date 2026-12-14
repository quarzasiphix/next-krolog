import test from 'node:test'
import assert from 'node:assert/strict'
import { synchronize } from '../../workers/obituary-projection/sync.mjs'

const site='nekrolog-lodz', slug='fictional-notice', id='abc123'
const source='https://api.ksiegai.pl/v1/public/obituaries/'+site+'/'+slug+'/klepsydra/12345678-1234-1234-1234-123456789abc.svg'
const item={id,slug,name:'Fictional Notice',ceremony:{date:'2026-12-15'},updated_at:'2026-12-14T12:00:00Z'}
const detail={...item, person:{first_name:'Fictional',last_name:'Notice'},burial:{},texts:{},presentation:{},business:{},robots:{index:true},klepsydra:{url:source}}
const path=site+'/snapshot.json'
function bucket() {
  const map=new Map();let sequence=0
  return {map, async get(k){const o=map.get(k);return o?{etag:o.etag,json:async()=>JSON.parse(o.data)}:null},
    async head(k){return map.has(k)?{}:null},
    async put(k,data,options){const old=map.get(k);if(options?.onlyIf?.etagMatches&&old?.etag!==options.onlyIf.etagMatches)return null;if(options?.onlyIf?.etagDoesNotMatch==='*'&&old)return null;const etag=String(++sequence);map.set(k,{data,etag});return {etag}},
    async delete(ks){for(const k of ks)map.delete(k)}}
}
const response=(data,meta={})=>Response.json({data,meta})
function upstream({items=[item], indexed=true, fail=false}={}) {
  const calls=[]
  return {calls, fetch:async url=>{
    calls.push(url)
    if(fail)return new Response('failure',{status:503})
    if(url.endsWith('.svg'))return new Response('<svg xmlns="http://www.w3.org/2000/svg"/>',{headers:{'content-type':'image/svg+xml'}})
    if(url.includes('?'))return response(items,{next_cursor:null})
    if(url.endsWith('/sitemap'))return response(indexed?items.map(i=>({slug:i.slug,url:'https://nekrolog-lodz.com/nekrologi-lodz/'+i.slug,lastmod:i.updated_at})):[])
    return response(detail)
  }}
}
test('first sync copies SVG once; unchanged sync does not call item or image; withdrawal removes reference and bytes',async()=>{
  const b=bucket(), u=upstream()
  const a=await synchronize(b,u.fetch,1000);assert.equal(a.status,'ok');assert.equal(a.count,1)
  const snap=JSON.parse(b.map.get(path).data), key=snap.records[0].mediaKey
  assert.ok(b.map.has(key));assert.match(snap.records[0].detail.klepsydra.url,/^https:\/\/nekrolog-lodz\.com\/nekrolog-media\//)
  const same=upstream();await synchronize(b,same.fetch,1500);assert.equal(same.calls.length,2)
  const unchanged=upstream({indexed:false});await synchronize(b,unchanged.fetch,2000)
  assert.equal(unchanged.calls.length,4);assert.equal(JSON.parse(b.map.get(path).data).records[0].detail.robots.index,false)
  const down=upstream({fail:true});await assert.rejects(synchronize(b,down.fetch,3000));assert.equal(JSON.parse(b.map.get(path).data).checkedAt,2000)
  const withdrawn=upstream({items:[]});await synchronize(b,withdrawn.fetch,4000)
  const removed=JSON.parse(b.map.get(path).data);assert.deepEqual(removed.gone,[slug]);assert.deepEqual(removed.records,[]);assert.ok(!b.map.has(key))
})
test('concurrent source changes never replace a complete snapshot',async()=>{
  const b=bucket(),u=upstream();await synchronize(b,u.fetch,1000)
  let n=0
  const changed=async url=>url.includes('?')&&++n===2?response([],{next_cursor:null}):upstream({indexed:false}).fetch(url)
  await assert.rejects(synchronize(b,changed,2000))
  assert.equal(JSON.parse(b.map.get(path).data).checkedAt,1000)
})

test('republishing after withdrawal recreates the private image rather than referencing deleted bytes',async()=>{
  const b=bucket();await synchronize(b,upstream().fetch,1000)
  const key=JSON.parse(b.map.get(path).data).records[0].mediaKey
  await synchronize(b,upstream({items:[]}).fetch,2000);assert.ok(!b.map.has(key))
  const republished=upstream();await synchronize(b,republished.fetch,3000)
  assert.ok(b.map.has(key));assert.equal(JSON.parse(b.map.get(path).data).gone.length,0)
})
