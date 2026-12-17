function key(name) {
  return name.trim().replace(/\s+/g,' ').toLowerCase()
}
function draw(names, state, name, token) {
  const keys = names.map(key)
  if (names.length < 2 || new Set(keys).size !== names.length)
    return {error:'The organizer needs to provide at least two distinct names and remove duplicates.'}
  const i = keys.indexOf(key(name))
  if (i < 0) return {error:'Name not found. Check the spelling and try again.'}
  if (!state.order) {
    state.order = names.map((_,i)=>i)
    // Sattolo shuffle creates a single cycle without fixed points.
    for(let j=names.length-1;j>0;j--){
      const k=Math.floor(Math.random()*j)
      ;[state.order[j],state.order[k]]=[state.order[k],state.order[j]]
    }
    state.claims = {}
    state.keys = keys
  }
  if(JSON.stringify(keys)!==JSON.stringify(state.keys))
    return {error:'The list changed. Ask the organizer to restore it or reset the round.'}
  if(state.claims[i] && state.claims[i]!==token)
    return {error:'Already drawn. Use the original browser to see your match.'}
  state.claims[i]=token
  return {recipient:names[state.order[i]]}
}
function lockedDraw(names,state,name,token,ip){
  if(!ip)return {error:'Cannot verify your network.'}
  state.networks ||= {}
  const i=names.findIndex(n=>key(name)===key(n))
  if((state.networks[ip]!==undefined && state.networks[ip]!==i) ||
    Object.entries(state.claims||{}).some(([j,t])=>t===token && Number(j)!==i))
    return {error:'This network or browser has already played this round.'}
  const result=draw(names,state,name,token)
  if(result.recipient)state.networks[ip]=i
  return result
}
globalThis.santaDraw=lockedDraw
