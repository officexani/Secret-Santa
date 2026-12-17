const form=document.querySelector('form'), field=form.querySelector('input'), button=form.querySelector('button'), statusLine=document.querySelector('small')
const list=document.querySelector('#choices')
let active=-1
function closeList(){
  list.hidden=true
  active=-1
  field.setAttribute('aria-expanded','false')
  field.removeAttribute('aria-activedescendant')
}
function choose(name){
  field.value=name
  closeList()
}
function showList(){
  closeList()
  list.replaceChildren()
  const matches=participants.filter(name=>key(name).includes(key(field.value)))
  matches.forEach((name,i)=>{
    const option=document.createElement('div')
    option.id='person-'+i
    option.setAttribute('role','option')
    option.textContent=name
    option.onmousedown=e=>e.preventDefault()
    option.onclick=()=>choose(name)
    list.append(option)
  })
  if(!matches.length)list.append('No matching names')
  list.hidden=false
  list.scrollTop=0
  field.setAttribute('aria-expanded','true')
}
field.onfocus=field.onclick=field.oninput=showList
document.addEventListener('click',e=>{if(!e.target.closest('.picker'))closeList()})
field.addEventListener('keydown',e=>{if(e.key==='Tab')closeList()})
field.onkeydown=e=>{
  if(e.key==='Escape')return closeList()
  if(e.key==='Enter'&&!list.hidden && (active>=0||list.children.length===1)){
    e.preventDefault()
    return choose(list.children[Math.max(0,active)].textContent)
  }
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  if(list.hidden)showList()
  const n=list.children.length
  if(!n)return
  active=e.key==='ArrowDown'?(active+1)%n:(active<=0?n-1:active-1)
  Array.from(list.children).forEach((item,i)=>item.setAttribute('aria-selected',i===active))
  field.setAttribute('aria-activedescendant',list.children[active].id)
  list.children[active].scrollIntoView({block:'nearest'})
}
statusLine.textContent=ENDPOINT?'One draw per name, browser and public IP.':'Local preview · Draws saved on this browser only'
form.onsubmit=async event=>{
  event.preventDefault()
  if(button.disabled || !field.value.trim()) return
  if(!participants.some(n=>key(n)===key(field.value))){statusLine.textContent='Select your full name from the list.';field.focus();showList();return}
  closeList()
  resetButton.disabled=button.disabled=field.disabled=true
  spin()
  statusLine.textContent='Shuffling…'
  const delay=new Promise(resolve=>setTimeout(resolve,reduced.matches?0:2100))
  try {
    const name=field.value.trim()
    const id='santa-browser:'+ENDPOINT
    const token=localStorage.getItem(id)||crypto.randomUUID()
    localStorage.setItem(id,token)
    let result
    if(ENDPOINT){
      const response=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify({name,token}),signal:AbortSignal.timeout(20000)})
      result=await response.json()
    }else{

      const state=JSON.parse(localStorage.getItem('santaLockedPreview')||'{}')
      result=lockedDraw(participants,state,name,token,'preview')
      localStorage.setItem('santaLockedPreview',JSON.stringify(state))
    }
    if(result.error){statusLine.textContent=result.error;return}
    if(!result.recipient) throw Error()
    await delay
    stopSpin(true)
    if(!reduced.matches) await new Promise(resolve=>setTimeout(resolve,460))
    form.hidden=true
    document.querySelector('#hint').textContent='You’re buying a gift for'
    document.querySelector('output').textContent=result.recipient
    statusLine.textContent='Draw locked · Keep it secret!'
    const hide=document.createElement('button')
    hide.id='hideMatch'
    hide.textContent='Hide my match'
    hide.onclick=()=>location.reload()
    form.after(hide)
  }catch{
    statusLine.textContent='Couldn’t load your draw. Allow browser storage and retry in this browser.'
  }finally{
    resetButton.disabled=button.disabled=field.disabled=false
    stopSpin(form.hidden)
  }
}





const resetButton=document.querySelector('#reset')
const modal=document.querySelector('dialog')
const secret=document.querySelector('#secret')
const warning=document.querySelector('#resetError')
const confirmReset=document.querySelector('#confirmReset')
const cancelReset=document.querySelector('#cancelReset')
secret.hidden=!ENDPOINT
secret.required=!!ENDPOINT
if(!ENDPOINT)document.querySelector('#scope').textContent='This clears all preview pairs and locks in this browser. You can’t undo it.'
resetButton.onclick=()=>{
  closeList()
  warning.textContent=''
  modal.showModal()
}
cancelReset.onclick=()=>modal.close()
modal.onclose=()=>{secret.value=''}
modal.oncancel=e=>{if(confirmReset.disabled)e.preventDefault()}
document.querySelector('#resetForm').onsubmit=async e=>{
  e.preventDefault()
  if(confirmReset.disabled)return
  confirmReset.disabled=cancelReset.disabled=true
  warning.textContent=''
  try{
    if(ENDPOINT){
      const response=await fetch(ENDPOINT.replace(/\/$/,'')+'/reset',{
        method:'POST',headers:{Authorization:'Bearer '+secret.value},
        signal:AbortSignal.timeout(15000)
      })
      const result=await response.json()
      if(result.error==='Unauthorized'){
        warning.textContent='Incorrect organizer secret.'
        secret.select()
        return
      }
      if(!response.ok || result.reset!==true)throw Error()
    }else{
      localStorage.removeItem('santaLockedPreview')
    }
    modal.close()
    form.hidden=false
    field.value=''
    document.querySelector('output').textContent=''
    document.querySelector('#hint').textContent='Enter your name to draw a gift recipient.'
    document.querySelector('#hideMatch')?.remove()
    stopSpin(false)
    statusLine.textContent=ENDPOINT?'Everyone can draw again.':'Preview reset. You can draw again.'
  }catch{
    warning.textContent='Couldn’t confirm the reset. Check your connection.'
  }finally{
    confirmReset.disabled=cancelReset.disabled=false
  }
}


if(!ENDPOINT && globalThis.location?.hostname?.endsWith('.github.io')){
  button.disabled=resetButton.disabled=true
  statusLine.textContent='The organizer needs to connect the draw server before play opens.'
}
