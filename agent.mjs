import {orders,quote} from './twin.mjs'
import {readFileSync,writeFileSync} from 'node:fs'

export const pinned='d569b1b04504c273779d006591bc6b0d1a59521a'
export const policy='delivery-at-checkout/v1'
export function trials(shop){
 const rows=[]
 for(const [order,{units,price}] of Object.entries(orders)){
  for(let prior=0;prior<units;prior++)for(let n=1;n<=units-prior;n++){
   const actual=quote(shop,order,n,prior)
   rows.push({order,prior,n,actual,expected:n*price})
  }
 }
 return rows
}
export function diagnose(report,shop){
 if(!report||Object.keys(report).sort().join()!=='currency,kind,order,quantity,received'||report.kind!=='refund'||report.currency!=='KRW'||!Number.isSafeInteger(report.received))throw Error('Unsupported report')
 const {order,quantity,received}=report
 if(quote(shop,order,quantity)!==received)throw Error('Unreproduced')
 const loss=orders[order].price*quantity-received
 if(loss<=0)throw Error('No underpayment')
 const hypotheses=['reprice','refund-delivery','checkout'].map(delivery=>{
  const rows=trials({delivery})
  return {delivery,misses:rows.filter(x=>x.actual!==x.expected).length,
   examples:rows.filter(x=>x.actual!==x.expected).slice(0,1)}
 })
 const valid=hypotheses.filter(h=>h.misses===0)
 if(valid.length!==1||valid[0].delivery!=='checkout')throw Error('Needs investigation')
 return {loss,hypotheses,patch:{delivery:valid[0].delivery},policy}
}
export async function intake(base,request=fetch){
 if(!/^http:\/\/sprite\.internal\/v1\/gateway\/custom_api\/[\w-]+$/.test(base))throw Error('Missing Sprite gateway')
 async function read(path){
  const r=await request(base+'/'+path,{redirect:'error',signal:AbortSignal.timeout(9000),headers:{'User-Agent':'TWIN-public-report'}})
  if(!r.ok)throw Error('Connector unavailable '+r.status)
  const payload=await r.json()
  if(path.startsWith('commits/')){
   if(payload.sha!==pinned)throw Error('Source changed')
   return payload.sha
  }
  if(payload.encoding!=='base64'||!Number.isInteger(payload.size)||payload.size>1024)throw Error('Invalid file')
  return JSON.parse(Buffer.from(payload.content,'base64').toString())
 }
 await read('commits/store/checkout')
 const [report,shop]=await Promise.all(['report.json','shop.json'].map(name=>read('contents/'+name+'?ref='+pinned)))
 if(JSON.stringify(shop)!=='{"delivery":"reprice"}')throw Error('Unknown checkout')
 return {report,shop,...diagnose(report,shop),revision:pinned,observed:new Date().toISOString()}
}
if(import.meta.main){
 const action=process.argv[2]
 if(action==='intake'){
  const result=await intake(process.env.TWIN_GATEWAY)
  writeFileSync('source.json',JSON.stringify(result))
  writeFileSync('shop.json',JSON.stringify(result.shop))
  console.log(JSON.stringify(result))
 }else if(action==='original'||action==='proposal'){
  const source=JSON.parse(readFileSync('source.json'))
  const shop=JSON.parse(readFileSync('shop.json'))
  if(source.revision!==pinned||JSON.stringify(shop)!==JSON.stringify(source.shop))throw Error('Unexpected checkpoint')
  const plan=diagnose(source.report,shop)
  const variant=action==='proposal'?plan.patch:shop
  const result={revision:pinned,action,variant,rows:trials(variant)}
  writeFileSync('variant.json',JSON.stringify(variant))
  console.log(JSON.stringify(result))
 }else throw Error('Use intake, original or proposal')
}
