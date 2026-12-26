import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {openTwin} from './twin.mjs'
const twin=openTwin()
const port=18783
const host='127.0.0.1:'+port
setInterval(twin.sweep,30000).unref()
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
 if(req.headers.host!==host)return res.writeHead(403).end()
 if(req.method==='GET'&&['/','/app.mjs'].includes(req.url)){
  const html=req.url==='/'
  res.setHeader('Content-Type',(html?'text/html':'text/javascript')+'; charset=utf-8')
  return res.end(readFileSync(new URL(html?'index.html':'app.mjs',import.meta.url)))
 }
 if(req.method!=='POST'||req.url!=='/api'||req.headers['content-type']!=='application/json'||
   req.headers.origin!=='http://'+host)return res.writeHead(403).end()
 res.setHeader('Content-Type','application/json')
 try{
  let body=''
  for await(const chunk of req){body+=chunk;if(body.length>2048)throw Error('Too large')}
  res.end(JSON.stringify(twin.run(JSON.parse(body))))
 }catch(e){res.writeHead(400).end(JSON.stringify({error:e.message}))}
}).listen(port,'127.0.0.1',()=>console.log('http://'+host))
