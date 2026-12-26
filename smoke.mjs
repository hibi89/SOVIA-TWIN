// Run inside the coordinator to check the private HTTP service and connector.
import assert from 'node:assert/strict'
const origin=process.env.TWIN_HOST?'https://'+process.env.TWIN_HOST:'http://127.0.0.1:18784'
const endpoint='http://127.0.0.1:'+(process.env.TWIN_HOST?'8080':'18784')+'/api'
async function call(payload){
 const res=await fetch(endpoint,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(payload)})
 const data=await res.json()
 if(!res.ok)throw Error(data.error)
 return data
}
const start=await call({action:'start',report:'refund-A-1'})
assert.equal(start.remote,!!process.env.TWIN_HOST)
const id=start.id
let ticket
for(const row of start.evidence.rows){
 const {order,n,prior}=row
 const r=await call({action:'compare',id,order,n,prior})
 assert.deepEqual(r.result,row)
 ticket=r.ticket
}
assert.equal(start.evidence.rows.length,37)
assert.equal((await call({action:'recover',id})).ticket,ticket)
assert.equal((await call({action:'keep',id,ticket})).cleaned,true)
await assert.rejects(call({action:'keep',id,ticket}))
const second=await call({action:'start',report:'refund-A-1'})
assert.equal((await call({action:'discard',id:second.id})).cleaned,true)
console.log(JSON.stringify({remote:start.remote,cases:37,revision:start.evidence.revision,recovered:true,replayDenied:true,discarded:true}))
