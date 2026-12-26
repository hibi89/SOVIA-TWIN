import {DatabaseSync} from 'node:sqlite'
import {createHash,randomUUID} from 'node:crypto'
import {readFileSync,mkdirSync} from 'node:fs'

export const orders = {
 A:{units:3,price:20000,shipping:0},
 B:{units:4,price:10000,shipping:3000},
 C:{units:6,price:10000,shipping:0}
}
const cases = [
 ['Reported shortage','A',1,20000],['Two returned','A',2,40000],
 ['Already paid delivery','B',1,10000],['Exactly at threshold','C',1,10000],
 ['Below threshold','C',2,20000],['Full return','A',3,60000]
]
function requireOK(ok,message){if(!ok)throw Error(message)}
export function quote(shop,id,n,prior=0){
 requireOK(Object.hasOwn(orders,id)&&typeof id==='string','Unknown order')
 const {units,price,shipping}=orders[id]
 requireOK(Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(prior)&&prior>=0&&n<=units-prior,'Invalid quantity')
 const remaining=(units-prior-n)*price
 if(shop.delivery==='refund-delivery')return n*price+shipping
 return n*price-(shop.delivery==='reprice'&&!shipping&&remaining<50000?3000:0)
}
export function verify(shop,calc=quote){
 return cases.map(([label,id,n,expected])=>{
  const actual=calc(shop,id,n)
  return {label,id,n,expected,actual,pass:actual===expected}
 })
}
const hash=x=>createHash('sha256').update(x).digest('hex')
function source(){
 return readFileSync(new URL('./shop.json',import.meta.url),'utf8').trim()
}
export function openTwin({file,read=source,clock=Date.now,access=()=>true,calc=quote}={}){
 if(!file){mkdirSync('.twin',{recursive:true});file='.twin/local.sqlite'}
 const db=new DatabaseSync(file)
 db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY,data TEXT NOT NULL)')
 function save(r){
  db.prepare('INSERT OR REPLACE INTO runs VALUES(?,?)').run(r.id,JSON.stringify(r))
  return r
 }
 function get(id){
  const row=db.prepare('SELECT data FROM runs WHERE id=?').get(id)
  requireOK(row,'Unknown run')
  return JSON.parse(row.data)
 }
 function end(r,status){
  r.closedAt=clock()
  delete r.copies
  delete r.ticket
  return save({...r,status,cleaned:true})
 }
 function live(r){
  requireOK(!r.cleaned,'Review closed')
  let reason
  try{
   if(!access())reason='Access revoked'
   else if(hash(read())!==r.revision)reason='Source changed'
   else if(clock()>=r.expires)reason='Expired'
  }catch{reason='Source unavailable'}
  if(reason){end(r,reason);throw Error(reason)}
 }
 function resume(id,patch={delivery:'checkout'}){
  const r=get(id)
  live(r)
  requireOK(r.status==='checkpoint','Already resumed')
  try{
   requireOK(Object.keys(patch).length===1&&patch.delivery==='checkout','Out of scope')
   r.copies.proposal={...r.copies.original,...patch}
   r.checks=verify(r.copies.proposal,calc)
   requireOK(r.checks.every(c=>c.pass),'Regression')
   r.patch='shop.json /delivery: reprice → checkout'
   r.status='review'
   r.readyMs=clock()-r.started
   return save(r)
  }catch(e){end(r,'Verification failed');throw e}
 }
 function checkpoint(report){
  requireOK(access(),'Access revoked')
  requireOK(report==='refund-A-1','Unknown report')
  const src=read(),original=JSON.parse(src)
  requireOK(JSON.stringify(original)==='{"delivery":"reprice"}'&&calc(original,'A',1)===17000,'Cannot reproduce')
  const started=clock()
  return save({id:randomUUID(),started,expires:started+900000,status:'checkpoint',revision:hash(src),
   initial:17000,copies:{original},mode:'local fixture',modelCalls:0})
 }
 function compare(id,order,n,prior=0,sequence){
  const r=get(id)
  live(r)
  requireOK(r.status==='review','Not ready')
  const next=sequence??((r.sequence??0)+1)
  requireOK(Number.isSafeInteger(next)&&next>(r.sequence??0),'Superseded')
  r.sequence=next
  delete r.ticket
  delete r.result
  save(r)
  const before=calc(r.copies.original,order,n,prior)
  const after=calc(r.copies.proposal,order,n,prior)
  requireOK(Number.isSafeInteger(before)&&after===orders[order].price*n,'Incomplete pair')
  r.result={order,n,prior,before,after}
  r.ticket=randomUUID()
  return save(r)
 }
 function decide(id,ticket,action){
  const r=get(id)
  live(r)
  if(action==='discard')return end(r,'discarded')
  requireOK(action==='keep'&&r.ticket&&ticket===r.ticket&&r.status==='review','Compare again')
  return end(r,'saved locally')
 }
 function sweep(){
  for(const {data} of db.prepare('SELECT data FROM runs').all()){
   const r=JSON.parse(data)
   if(!r.cleaned)try{live(r)}catch{}
  }
 }
 function run({action,id,order,n,prior,ticket,report,sequence}){
  sweep()
  switch(action){
      case 'start':return resume(checkpoint(report).id)
   case 'recover':{
    const r=get(id)
    if(r.status==='checkpoint')return resume(id)
    live(r)
    return r
   }
   case 'log':return db.prepare('SELECT data FROM runs ORDER BY rowid DESC LIMIT 30').all().map(({data})=>{
    const {id,status,started,closedAt,result}=JSON.parse(data)
    return {id,status,started,closedAt,result}
   })
   case 'compare':return compare(id,order,n,prior,sequence)
   case 'keep':case 'discard':return decide(id,ticket,action)
   case 'status':return get(id)
   default:throw Error('Unknown action')
  }
 }
 return {checkpoint,resume,compare,decide,get,run,sweep,close:()=>db.close()}
}
