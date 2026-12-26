import test from 'node:test'
import assert from 'node:assert/strict'
import {openTwin,quote} from './twin.mjs'
import {randomUUID} from 'node:crypto'
import {unlinkSync} from 'node:fs'
const start={action:'start',report:'refund-A-1'}
function setup(t,opts={}){
 const api=openTwin({file:':memory:',...opts})
 t.after(api.close)
 return {...api,id:api.run(start).id}
}
for(const [i,order,n,before,after] of [[1,'A',1,17000,20000],[2,'A',2,37000,40000],[3,'B',1,10000,10000],[4,'C',1,10000,10000],[15,'C',2,17000,20000]]){
 test('F'+i+' paired quotes',t=>{
  const a=setup(t)
  const r=a.compare(a.id,order,n)
  assert.deepEqual(r.result,{order,n,prior:0,before,after})
  assert.equal(a.decide(a.id,r.ticket,'keep').status,'saved locally')
  assert.throws(()=>a.decide(a.id,r.ticket,'keep'))
 })
}
test('F05/F06 invalid input clears stale decision',t=>{
 const a=setup(t)
 for(const [n,prior] of [[0],[1.1],[4],[2,2],['1'],[1,-1]]){
  const {ticket}=a.compare(a.id,'A',1)
  assert.throws(()=>a.compare(a.id,'A',n,prior))
  assert.throws(()=>a.decide(a.id,ticket,'keep'))
 }
})
test('F07 out of order request',t=>{
 const a=setup(t)
 const {ticket}=a.compare(a.id,'A',2,0,3)
 assert.throws(()=>a.compare(a.id,'A',1,0,2),/Superseded/)
 assert.equal(a.decide(a.id,ticket,'keep').result.n,2)
})
test('F08 missing result',t=>{
 let down=false
 const a=setup(t,{calc:(s,...args)=>down&&s.delivery==='checkout'?null:quote(s,...args)})
 const {ticket}=a.compare(a.id,'A',1)
 down=true
 assert.throws(()=>a.compare(a.id,'A',2))
 assert.throws(()=>a.decide(a.id,ticket,'keep'))
})
test('F09 revision changed',t=>{
 let src='{"delivery":"reprice"}'
 const a=setup(t,{read:()=>src})
 const {ticket}=a.compare(a.id,'A',1)
 src+=' '
 assert.throws(()=>a.decide(a.id,ticket,'keep'),/Source changed/)
})
test('F10 restart from local checkpoint',()=>{
 const file=randomUUID()+'.sqlite'
 const a=openTwin({file})
 const {id}=a.checkpoint(start.report)
 a.close()
 const b=openTwin({file})
 try{
  assert.equal(b.resume(id).id,id)
  assert.throws(()=>b.resume(id))
  assert.equal(b.compare(id,'A',1).result.after,20000)
 }finally{b.close();unlinkSync(file)}
})
test('F11 disallow policy changes',t=>{
 const a=setup(t)
 const r=a.checkpoint(start.report)
 assert.throws(()=>a.resume(r.id,{delivery:'checkout',tests:[]}),/scope/)
 assert.throws(()=>a.run({...start,report:'arbitrary input'}))
})
test('F12 detects a regression on paid shipping',t=>{
 const a=openTwin({file:':memory:',calc:(s,id,...rest)=>id==='B'&&s.delivery==='checkout'?13000:quote(s,id,...rest)})
 t.after(a.close)
 assert.throws(()=>a.run(start),/Regression/)
})
test('F13 simulated access loss',t=>{
 let allowed=true
 const a=setup(t,{access:()=>allowed})
 const {ticket}=a.compare(a.id,'B',1)
 allowed=false
 assert.throws(()=>a.run(start))
 assert.throws(()=>a.decide(a.id,ticket,'keep'))
 assert.equal(a.get(a.id).cleaned,true)
})
test('F14 expiry and discard',t=>{
 let time=0
 const a=setup(t,{clock:()=>time})
 const other=a.run(start)
 assert.equal(a.decide(other.id,null,'discard').cleaned,true)
 time=900000
 a.sweep()
 assert.equal(a.get(a.id).status,'Expired')
 assert.equal(a.get(a.id).copies,undefined)
})
