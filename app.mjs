const el=id=>document.getElementById(id)
const currency=n=>'₩'+n.toLocaleString('en-US')
const choices=[...document.querySelectorAll('[data-id]')]
const shops={A:[3,20000,0],B:[4,10000,3000],C:[6,10000,0]}
let order='A',prior=0,n=1,run,ticket,seq=0,timer
async function api(data){
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(25000)})
 const r=await res.json()
 if(!res.ok)throw Error(r.error)
 return r
}
function lock(disabled){
 for(const b of [...choices,el('scan'),el('prev'),el('next'),el('minus'),el('plus'),el('discard')])b.disabled=disabled
 el('keep').disabled=true
}
function clear(){
 el('stamp').hidden=true
 ticket=null
 el('keep').disabled=true
 for(const x of ['before','after','fee','fixed','original','proposed','cost','amount'])el(x).textContent='—'
 document.querySelectorAll('.value').forEach(e=>e.textContent='—')
}
function finish(text){
 sessionStorage.removeItem('active')
 seq++
 clearTimeout(timer)
 lock(true)
 el('again').hidden=false
 el('message').textContent=text
 el('why').textContent='No money moved. Your store is unchanged.'
}
function fail(e){clear();el('lead').textContent='Paused';el('amount').textContent='Retry below';finish(e.message)}
async function compare(){
 const key=++seq
 clear()
 const [total,price,delivery]=shops[order]
 const units=total-prior
 const idx=run.evidence.rows.findIndex(x=>x.order===order&&x.prior===prior&&x.n===n)
 el('scan').value=idx+1
 el('scan').setAttribute('aria-valuetext','Order '+order+', '+prior+' previous, '+n+' returning')
 const pos=String(idx+1).padStart(2,'0')
 el('index').textContent=pos+' / '+run.evidence.rows.length
 el('case').textContent='CASE '+pos+'　 /　 NIGHT SHIFT'
 el('letter').textContent=order
 el('prev').disabled=idx===0
 el('next').disabled=idx===run.evidence.rows.length-1
 for(const [i,bar] of [...el('dots').children].entries())bar.classList.toggle('active',i===idx)
 choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===order))
 el('qty').textContent=n+' of '+units
 el('minus').disabled=n===1
 el('plus').disabled=n===units
 el('context').textContent=currency(price)+' each · '+(delivery?currency(delivery)+' shipping paid':'Free delivery')
  el('info').textContent=total+' purchased · '+prior+' previously returned · '+units+' eligible'
 el('message').textContent='Comparing…'
 el('why').textContent=''
 try{
  const r=await api({action:'compare',id:run.id,order,n,prior,sequence:key})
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
  el('lead').textContent=diff?'The missing':'Full refund'
  el('amount').textContent=currency(diff||after)
  el('original').textContent=currency(before)
  el('proposed').textContent=currency(after)
  el('cost').textContent=el('fee').textContent
  el('stamp').textContent=diff?'SHORT':'MATCH'
  el('stamp').className=diff?'short':'match'
  el('stamp').hidden=false
  el('fixed').textContent=currency(0)
  el('message').textContent=diff?currency(diff)+' more back to the customer':'Same refund in both shops'
  el('why').textContent=delivery?'The original delivery charge stays paid.':currency((units-n)*price)+' retained '+(diff?'falls below':'meets')+' the ₩50,000 threshold.'
  ticket=r.ticket
  el('keep').disabled=false
 }catch(e){if(key===seq)fail(e)}
}
const dialog=document.querySelector('dialog')
function add(type,text){
 const node=document.createElement(type)
 node.textContent=text
 el('proof').append(node)
 return node
}
function open(title){
 el('proof').replaceChildren()
 el('title').textContent=title
 dialog.showModal()
}
el('close').onclick=()=>dialog.close()
el('history').onclick=async()=>{
 open('Review log')
 try{
  const rows=await api({action:'log'})
  if(!rows.length)add('p','No decisions yet.')
  for(const r of rows){
   const result=r.result
   add('div',new Date(r.closedAt??r.started).toLocaleString()+' · '+r.status+(result?' · '+result.order+' × '+result.n+' · '+result.prior+' prior · '+currency(result.after):''))
  }
 }catch(e){add('p',e.message)}
}
el('trace').onclick=()=>{
 const {rows,revision,observed,hypotheses}=run.evidence
 open('The missing ₩3,000')
 add('p','The shop recalculated shipping after a return. The original checkout promised free delivery. That promise should survive a return.')
 add('h3','01  /  Three rules tested')
 const names=['Recalculate delivery','Refund delivery as well','Keep the checkout fee']
 hypotheses.forEach((h,i)=>{
  const rule=add('div',names[i]+' · '+h.misses+' / '+rows.length+' mismatches')
  const badge=document.createElement('b')
  badge.textContent=['SHORT','OVER','PASS'][i]
  rule.className='rule'
  rule.append(badge)
 })
 add('p','Order B rules out the second fix. It would return ₩13,000 on a ₩10,000 item, including shipping the buyer already paid.')
 const counter=add('button','Try the paid-delivery order →')
 counter.onclick=()=>{dialog.close();if(!el('scan').disabled){order='B';prior=0;n=1;compare();window.scrollTo(0,0)}}
 counter.disabled=el('scan').disabled
 add('h3','02  /  One change')
 add('div',run.patch)
 add('p','Orange marks a short refund in the original shop. Each bar is a possible combination of order, past returns and current quantity, not a real customer.')
 add('h3','03  /  Independent checks')
 for(const c of run.checks)add('div',c.label+' · '+c.id+' × '+c.n+' · '+currency(c.actual)+(c.pass?' ✓':' ✕'))
 add('h3','04  /  Evidence')
 add('p','Two Fly Sprite forks · checkpoint v1 · synthetic cases. Captured '+new Date(observed).toUTCString()+'. This screen replays the captured results against a fresh calculation.')
 add('p','Rule search only. No model, payment, tax, coupon or live store.')
 const link=add('a','View checkout '+revision.slice(0,8)+' ↗')
 link.href='https://github.com/hibi89/SOVIA-TWIN/tree/'+revision
 link.target='_blank';link.rel='noopener'
 add('p','Review '+run.id)
 const btn=add('button','Show all '+rows.length+' paired results')
 btn.onclick=()=>{
  btn.remove()
  for(const x of rows)add('div',x.order+' · '+x.prior+' prior · '+x.n+' returned · '+currency(x.before)+' → '+currency(x.after))
 }
}
async function start(){
 clearTimeout(timer)
 clear()
 lock(true)
 el('trace').disabled=true
 el('again').hidden=true
 el('message').textContent='Checking the source…'
 el('why').textContent=''
 el('dots').replaceChildren()
 el('finding').textContent='…'
 try{
  const id=sessionStorage.getItem('active')
  if(id){
   try{run=await api({action:'recover',id})}
   catch(e){
    if(!['Unknown run','Review closed'].includes(e.message))throw e
    run=await api({action:'start',report:'refund-A-1'})
   }
  }else run=await api({action:'start',report:'refund-A-1'})
  sessionStorage.setItem('active',run.id)
  seq=Math.max(seq,run.sequence??0)
  order=run.result?.order??'A';n=run.result?.n??1;prior=run.result?.prior??0
  timer=setTimeout(()=>fail(Error('Review expired')),Math.max(0,run.expires-Date.now()))
  const rows=run.evidence.rows
  const count=rows.filter(x=>x.before!==x.after).length
  const misses=rows.filter(x=>x.after!==shops[x.order][1]*x.n).length
  const num=document.createElement('em')
  num.textContent=count
  el('finding').replaceChildren(num,' → '+misses)
  for(const row of rows){
   const bar=document.createElement('span')
   if(row.before!==row.after)bar.classList.add('loss')
   el('dots').append(bar)
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    bar.animate([{opacity:.12,transform:'scaleY(.22)'},{opacity:1,transform:'none'}],
     {duration:170,delay:28*(el('dots').childElementCount-1),fill:'backwards'})
   }
  }
  el('mode').textContent=run.remote?'SPRITE · SOURCE VERIFIED':'LOCAL · FLY REPLAY'
  el('trace').disabled=false
  lock(false)
  await compare()
 }catch(e){el('finding').textContent='—';fail(e)}
}
el('scan').oninput=()=>{
 const selected=run.evidence.rows[Number(el('scan').value)-1]
 order=selected.order;n=selected.n;prior=selected.prior
 compare()
}
choices.forEach(b=>b.onclick=()=>{order=b.dataset.id;prior=0;n=1;compare()})
el('minus').onclick=()=>{n--;compare()}
el('plus').onclick=()=>{n++;compare()}
for(const action of ['keep','discard'])el(action).onclick=async()=>{
 seq++
 lock(true)
 try{const r=await api({action,id:run.id,ticket});finish('Proposal '+r.status)}
 catch(e){fail(e)}
}
el('investigate').onclick=()=>{
 el('replay').focus({preventScroll:true})
 document.querySelector('.desk').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
for(const [id,step] of [['prev',-1],['next',1]]) el(id).onclick=()=>{
 el('scan').valueAsNumber+=step
 el('scan').oninput()
}
el('again').onclick=start
start()
