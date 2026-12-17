import './docs/config.js'
import './docs/game.js'
const reply=data=>Response.json(data,{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}})
export default {
  async fetch(request,env){
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Authorization'}})
    if(request.method!=='POST')return reply({error:'POST required.'})
    const room=env.ROOM.get(env.ROOM.idFromName('santa'))
    if(new URL(request.url).pathname==='/reset'){
      if(!env.ADMIN_SECRET || request.headers.get('Authorization')!=='Bearer '+env.ADMIN_SECRET)
        return reply({error:'Unauthorized'})
      return room.fetch('https://internal/reset',{method:'POST'})
    }
    const ip=request.headers.get('CF-Connecting-IP')
    if(!ip || !env.ADMIN_SECRET)return reply({error:'Network verification unavailable.'})
    const data=await request.json().catch(()=>null)
    if(typeof data?.name!=='string'||data.name.length>100||typeof data.token!=='string'||!/^[a-f0-9-]{36}$/.test(data.token))
      return reply({error:'Invalid request.'})
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(env.ADMIN_SECRET+'|'+ip))
    return room.fetch('https://internal/play',{method:'POST',body:JSON.stringify({name:data.name,token:data.token,network:btoa(String.fromCharCode(...new Uint8Array(hash)))})})
  }
}
export class Room {
  constructor(ctx){this.sql=ctx.storage.sql
    this.sql.exec('CREATE TABLE IF NOT EXISTS game(id INTEGER PRIMARY KEY, data TEXT)')
  }
  async fetch(request){
    if(new URL(request.url).pathname==='/reset'){
      this.sql.exec('DELETE FROM game')
      return reply({reset:true})
    }
    const {name,token,network}=await request.json()
    // No awaits between reading and writing the shared round.
    const state=JSON.parse(this.sql.exec('SELECT data FROM game WHERE id=1').toArray()[0]?.data||'{}')
    const result=globalThis.santaDraw(globalThis.santaNames,state,name,token,network)
    if(result.recipient)this.sql.exec('INSERT OR REPLACE INTO game VALUES(1,?)',JSON.stringify(state))
    return reply(result)
  }
}


