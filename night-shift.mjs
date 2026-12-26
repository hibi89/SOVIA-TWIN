// One bounded run. The local Fly CLI orchestrates, the agent runs on a Sprite.
// No branch changes, merges, payment calls or recurring tasks.
import {spawnSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {mkdirSync,existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {audit} from './evidence.mjs'
import {pinned} from './agent.mjs'
const {TWIN_ORG:org,TWIN_GATEWAY:gateway,FLYCTL:fly='flyctl'}=process.env
const coordinator='sovia-twin-morning'
if(process.argv[2]!=='--run'||!org||!/^http:\/\/sprite\.internal\/v1\/gateway\/custom_api\/[\w-]+$/.test(gateway)){
 console.log('Use --run with TWIN_ORG and TWIN_GATEWAY. See docs/RUN.md for resource use and prerequisites.')
 process.exit(process.argv[2]==='--run'?1:0)
}
function cli(args){
 const result=spawnSync(fly,['sprites',...args],{encoding:'utf8',timeout:90000,env:{...process.env,FLY_NO_PROMPT:'1'}})
 if(result.status!==0)throw Error('Fly '+args[0]+' failed. Check permissions, limits and the journal before retrying.')
 return result.stdout.trim()
}
function exec(name,...args){
 return cli(['exec','-o',org,'-s',name,'--no-port-forward','--',...args])
}
function list(){
 return JSON.parse(cli(['list','-o',org,'--json'])).sprites
}
const root='.twin/shift'
mkdirSync(root,{recursive:true})
const journal=root+'/journal.json'
function read(file){return JSON.parse(readFileSync(file,'utf8'))}
const run=existsSync(journal)?read(journal):{org,id:randomUUID().slice(0,10),sides:{}}
if(run.org!==org||!/^([a-f0-9]{8}-[a-f0-9])$/.test(run.id))throw Error('Wrong journal')
function save(){
 writeFileSync(journal+'.tmp',JSON.stringify(run,null,2))
 renameSync(journal+'.tmp',journal)
}
const owner=list().find(s=>s.name===coordinator)
if(!owner||run.owner&&run.owner!==owner.id)throw Error('Coordinator identity changed')
run.owner=owner.id
save()
function fetchReport(){
 const r=JSON.parse(exec(coordinator,'env','TWIN_GATEWAY='+gateway,'node','agent.mjs','intake'))
 if(r.revision!==pinned)throw Error('Stale checkout')
 return r
}
if(!run.complete){
 const source=fetchReport()
 if(!run.checkpoint){
  const output=cli(['checkpoint','create','-o',org,'-s',coordinator,'--json'])
  run.checkpoint=JSON.parse(output.slice(output.indexOf('{'))).checkpoint
  save()
 }
 if(!/^v[0-9]+$/.test(run.checkpoint))throw Error('Missing checkpoint')
 const receipt={source}
 for(const action of ['original','proposal']){
  const name='twin-case-'+run.id+'-'+action
  const side=run.sides[action]??={name}
  save()
  if(side.name!==name)throw Error('Invalid fork name')
  let live=list().find(x=>x.name===name)
  if(!live&&!side.requested){
   side.requested=true
   save()
   cli(['fork','-o',org,coordinator,'--checkpoint',run.checkpoint,'--name',name])
   live=list().find(x=>x.name===name)
  }
  if(!live||side.id&&live.id!==side.id)throw Error('Fork unavailable. Reconcile by name before retrying.')
  side.id=live.id
  save()
  cli(['spend-limit','set','-o',org,name,'0.15'])
  const blocked=exec(name,'curl','-sS','-o','/dev/null','-w','%{http_code}',gateway+'/commits/store/checkout')
  if(blocked!=='403')throw Error('Fork connector isolation not proven')
  receipt[action]=JSON.parse(exec(name,'node','agent.mjs',action))
  side.done=true
  save()
 }
 const result=audit(receipt)
 fetchReport()
 writeFileSync(root+'/receipt.json',JSON.stringify(receipt,null,2))
 run.complete=true
 save()
 console.log('Verified '+result.rows.length+' paired inputs. See .twin/shift/receipt.json')
}
audit(read(root+'/receipt.json'))
for(const action of ['original','proposal']){
 const side=run.sides[action]
 const name='twin-case-'+run.id+'-'+action
 if(side.name!==name||side.cleaned)continue
 const live=list().find(x=>x.name===name)
 if(live){
  if(live.id!==side.id||!side.done)throw Error('Refusing cleanup of a different resource')
  cli(['destroy','-o',org,name,'--wait','--yes'])
 }
 side.cleaned=true
 save()
}
console.log('Completed run. Temporary forks retired. Coordinator and checkpoint retained.')
