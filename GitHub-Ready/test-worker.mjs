import worker,{Room} from './worker.mjs'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
const room=new Room({storage:{sql:{exec(query,...args){
  const rows=db.prepare(query).all(...args)
  return {toArray:()=>rows}
}}}})
const env={ADMIN_SECRET:'test',ROOM:{idFromName:n=>n,get:()=>({fetch:(url,opts)=>room.fetch(new Request(url,opts))})}}
async function call(path,auth='',i=0){
  return (await worker.fetch(new Request('https://example.org/'+path,{method:'POST',headers:{Authorization:auth,'CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify({name:globalThis.santaNames[i],token:crypto.randomUUID(),ip:crypto.randomUUID()})}),env)).json()
}
const results=await Promise.all([call(''),call('','',1)])
assert.equal(results.filter(r=>r.recipient).length,1)
assert((await call('reset','Bearer wrong')).error)
assert((await call('')).error)
assert((await call('reset','Bearer test')).reset)
assert((await call('')).recipient)
console.log('Concurrent requests and admin reset passed')
const preflight=await worker.fetch(new Request('https://example.org/reset',{method:'OPTIONS'}),env)
assert.equal(preflight.status,204)
assert.equal(preflight.headers.get('Access-Control-Allow-Headers'),'Authorization')
