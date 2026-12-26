import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {openTwin} from './twin.mjs'
import {intake,diagnose} from './agent.mjs'
import {audit} from './evidence.mjs'
const raw=JSON.parse(readFileSync(new URL('receipt.json',import.meta.url)))
const evidence=audit(raw)
const remote=!!process.env.TWIN_GATEWAY
const studio=!remote&&process.argv.includes('--studio')
const port=remote?8080:studio?18785:18784
const host=remote?process.env.TWIN_HOST:'127.0.0.1:'+port
if(!host)throw Error('Set TWIN_HOST')
const origin=(remote?'https://':'http://')+host
const db=openTwin({file:studio?':memory:':undefined})
const assets={
 '/shops.png':['shops.png','image/png'],
 '/Anton-Regular.ttf':['Anton-Regular.ttf','font/ttf'],
 '/':['index.html','text/html'],'/style.css':['style.css','text/css'],'/night.svg':['night.svg','image/svg+xml'],'/app.mjs':['app.mjs','text/javascript']}
setInterval(db.sweep,30000).unref()
async function refresh(){
 if(!remote)return diagnose(raw.source.report,raw.source.shop)
 const live=await intake(process.env.TWIN_GATEWAY)
 if(JSON.stringify(live.report)!==JSON.stringify(raw.source.report)||live.revision!==evidence.revision)throw Error('Report changed')
 return live
}
const invalidated=new Set()
async function dispatch(data){
 if(data.action==='log')return db.run(data)
 if(!['start','compare','keep','discard','recover'].includes(data.action))throw Error('Unknown request')
 if(data.action!=='start'&&invalidated.has(data.id))throw Error('Source unavailable. Run again.')
 let plan
 if(['start','keep','recover'].includes(data.action)){
  try{plan=await refresh()}catch(e){
   if(data.id){invalidated.add(data.id);try{db.run({action:'discard',id:data.id})}catch{}}
   throw Error('Could not verify the source. Run again.')
  }
 }
 let r
 if(data.action==='start'){
  if(data.report!=='refund-A-1')throw Error('Unknown report')
  const checkpoint=db.checkpoint(data.report)
  r=db.resume(checkpoint.id,plan.patch)
 }else r=db.run(data)
 if(data.action==='compare'){
  const match=evidence.rows.find(x=>x.order===data.order&&x.n===data.n&&x.prior===(data.prior??0))
  if(!match||match.before!==r.result.before||match.after!==r.result.after){
   db.run({action:'discard',id:r.id})
   throw Error('Does not match the fork evidence')
  }
 }
 return {...r,evidence:['start','recover'].includes(data.action)?evidence:undefined,remote}
}
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
 res.setHeader('X-Content-Type-Options','nosniff')
 if(!remote&&req.headers.host!==host)return res.writeHead(403).end()
 if(req.method==='GET'&&Object.hasOwn(assets,req.url)){
  const [name,type]=assets[req.url]
  res.setHeader('Content-Type',type+'; charset=utf-8')
  return res.end(readFileSync(new URL(name,import.meta.url)))
 }
 if(req.method!=='POST'||req.url!=='/api'||req.headers['content-type']!=='application/json'||
   req.headers.origin!==origin)return res.writeHead(403).end()
 res.setHeader('Content-Type','application/json')
 try{
  let body=''
  for await(const chunk of req){body+=chunk;if(body.length>2048)throw Error('Too large')}
  res.end(JSON.stringify(await dispatch(JSON.parse(body))))
 }catch(e){res.writeHead(400).end(JSON.stringify({error:e.message}))}
}).listen(port,remote?'0.0.0.0':'127.0.0.1',()=>console.log(origin))
