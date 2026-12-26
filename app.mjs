const el=id=>document.getElementById(id)
const currency=n=>'₩'+n.toLocaleString('en-US')
const choices=[...document.querySelectorAll('[data-id]')]
const shops={A:[3,20000,0],B:[4,10000,3000],C:[6,10000,0]}
let order='A',n=1,run,ticket,seq=0,timer
async function api(data){
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(5000)})
 const r=await res.json()
 if(!res.ok)throw Error(r.error)
 return r
}
function lock(disabled){
 for(const b of [...choices,el('minus'),el('plus'),el('discard')])b.disabled=disabled
 el('keep').disabled=true
}
function clear(){
 ticket=null
 el('keep').disabled=true
 for(const x of ['before','after','fee','fixed'])el(x).textContent='—'
 document.querySelectorAll('.value').forEach(e=>e.textContent='—')
}
function finish(text){
 seq++
 clearTimeout(timer)
 lock(true)
 el('again').hidden=false
 el('message').textContent=text
 el('why').textContent='No money moved. Your store is unchanged.'
}
function fail(e){clear();finish(e.message)}
async function compare(){
 const key=++seq
 clear()
 const [units,price,delivery]=shops[order]
 choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===order))
 el('qty').textContent=n+' of '+units
 el('minus').disabled=n===1
 el('plus').disabled=n===units
 el('context').textContent=currency(price)+' each · '+(delivery?currency(delivery)+' shipping paid':'Free delivery')
 el('message').textContent='Comparing…'
 el('why').textContent=''
 try{
  const r=await api({action:'compare',id:run.id,order,n,sequence:key})
  if(key!==seq)return
  const {before,after}=r.result
  const diff=after-before
  for(const x of ['before','after']){
   el(x).textContent=currency(r.result[x])
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el(x).animate([{transform:'translateY(5px)',opacity:.5},{transform:'none',opacity:1}],180)
  }
  document.querySelectorAll('.value').forEach(e=>e.textContent=currency(price*n))
  el('fee').textContent=diff?'−'+currency(diff):currency(0)
  el('fee').classList.toggle('bad',!!diff)
  el('fixed').textContent=currency(0)
  el('message').textContent=diff?currency(diff)+' more back to the customer':'Same refund in both shops'
  el('why').textContent=delivery?'The original delivery charge stays paid.':currency((units-n)*price)+' retained '+(diff?'falls below':'meets')+' the ₩50,000 threshold.'
  ticket=r.ticket
  el('keep').disabled=false
 }catch(e){if(key===seq)fail(e)}
}
async function start(){
 clear()
 lock(true)
 el('again').hidden=true
 el('proof').replaceChildren()
 el('summary').textContent='Checking…'
 try{
  run=await api({action:'start',report:'refund-A-1'})
  timer=setTimeout(()=>fail(Error('Review expired')),Math.max(0,run.expires-Date.now()))
  el('summary').textContent=run.checks.length+' checks passed · Inspect the proposed change'
  for(const text of [run.patch,...run.checks.map(c=>c.label+' · Order '+c.id+' × '+c.n+' · Expected '+currency(c.expected)+' · Got '+currency(c.actual)), 'Source '+run.revision+' · Run '+run.id]){
   const div=document.createElement('div');div.textContent=text;el('proof').append(div)
  }
  lock(false)
  await compare()
 }catch(e){fail(e)}
}
choices.forEach(b=>b.onclick=()=>{order=b.dataset.id;n=1;compare()})
el('minus').onclick=()=>{n--;compare()}
el('plus').onclick=()=>{n++;compare()}
for(const action of ['keep','discard'])el(action).onclick=async()=>{
 seq++
 lock(true)
 try{const r=await api({action,id:run.id,ticket});finish('Proposal '+r.status)}
 catch(e){fail(e)}
}
el('again').onclick=start
start()
