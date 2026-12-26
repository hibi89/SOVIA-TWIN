import {pinned,diagnose,trials,policy} from './agent.mjs'
import {readFileSync,writeFileSync} from 'node:fs'

import {isDeepStrictEqual as same} from 'node:util'
export function audit({source,original,proposal}){
 if(source.revision!==pinned||source.policy!==policy||!same(source.shop,{delivery:'reprice'}))throw Error('Source mismatch')
 const plan=diagnose(source.report,source.shop)
 if(!same(plan.patch,source.patch)||!same(plan.hypotheses,source.hypotheses))throw Error('Plan mismatch')
 const variants={original:source.shop,proposal:plan.patch}
 for(const [action,side] of Object.entries({original,proposal})){
  if(side.revision!==pinned||side.action!==action||!same(side.variant,variants[action])||
    !same(side.rows,trials(variants[action])))throw Error('Different or missing fork results')
 }
 const rows=original.rows.map(({order,prior,n,actual:before},i)=>{
  const after=proposal.rows[i].actual
  const amount={A:20000,B:10000,C:10000}[order]*n
  if(after!==amount||!Number.isSafeInteger(before))throw Error('Independent replay failed')
  return {order,prior,n,before,after}
 })
 if(rows.length!==37||!rows.some(x=>x.before!==x.after))throw Error('Incomplete evidence')
 return {observed:source.observed,revision:pinned,policy,rows,hypotheses:plan.hypotheses}
}
if(import.meta.main){
 const files=Object.fromEntries(['original','proposal','source'].map(k=>[k,JSON.parse(readFileSync('.twin/'+k+'.json','utf8').replace(/^\uFEFF/,''))]))
 const evidence=audit(files)
 console.log(evidence.rows.length,evidence.rows.filter(row=>row.before!==row.after).length)
 writeFileSync('receipt.json',JSON.stringify(files,null,2)+'\n')
}
