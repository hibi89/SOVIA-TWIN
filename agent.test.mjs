import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {audit} from './evidence.mjs'
import {diagnose,intake,pinned,trials} from './agent.mjs'
const receipt=JSON.parse(readFileSync(new URL('receipt.json',import.meta.url)))
const {report,shop}=receipt.source
test('three hypotheses and one accepted rule',()=>{
 const result=diagnose(report,shop)
 assert.deepEqual(result.hypotheses.map(h=>h.misses),[26,10,0])
 assert.equal(result.loss,3000)
 assert.equal(trials(result.patch).length,37)
})
test('ignore no-op and reject arbitrary actions',()=>{
 for(const r of [{...report,command:'run'},{...report,received:1},{...report,order:'B',received:10000},{...report,quantity:-1}]){
  assert.throws(()=>diagnose(r,shop))
 }
})
test('evidence matches both forks',()=>{
 const {rows}=audit(receipt)
 assert.equal(rows.length,37)
 assert.equal(new Set(rows.map(r=>[r.order,r.n,r.prior].join())).size,37)
})
test('reject missing rows and mixed versions',()=>{
 for(const change of [r=>r.original.rows.pop(),r=>r.proposal.revision='old',r=>r.source.patch.delivery='wrong',r=>r.original.rows[1].actual=42]){
  const copy=structuredClone(receipt);change(copy);assert.throws(()=>audit(copy))
 }
})
test('strict connector intake and no fallback',async()=>{
 const base='http://sprite.internal/v1/gateway/custom_api/test'
 const respond=data=>new Response(JSON.stringify(data))
 const files=[]
 const req=async(url,options)=>{
  assert.equal(options.redirect,'error')
  if(url===base+'/commits/store/checkout')return respond({sha:pinned})
  assert.ok(url.endsWith('?ref='+pinned))
  files.push(url)
  const bytes=Buffer.from(JSON.stringify(url.includes('report.json')?report:shop))
  return respond({encoding:'base64',size:bytes.length,content:bytes.toString('base64')})
 }
 assert.equal((await intake(base,req)).loss,3000)
 assert.equal(files.length,2)
 await assert.rejects(intake(base,async()=>respond({sha:'new'})),/changed/)
 await assert.rejects(intake(base,async()=>new Response('',{status:403})),/403/)
 await assert.rejects(intake('https://example.org',req),/gateway/)
})
