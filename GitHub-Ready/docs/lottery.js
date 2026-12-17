const gift=document.querySelector('svg')
const stage=document.createElement('div')
stage.className='stage'
stage.setAttribute('aria-hidden','true')
gift.before(stage)
stage.append(gift)
stage.insertAdjacentHTML('beforeend','<div class="machine"><div class="base"></div><div class="globe"><div class="rotor"></div></div><div class="winner">★</div></div>')
const rotor=stage.querySelector('.rotor')
const colors=[['#ff9585','#eb3728'],['#fff499','#ffb52b'],['#87dcc3','#147459'],['#ffffff','#f4dfbc']]
const balls=Array.from({length:18},(_,i)=>{
  const ball=document.createElement('div')
  ball.className='ball'
  ball.style.setProperty('--light',colors[i%4][0])
  ball.style.setProperty('--color',colors[i%4][1])
  rotor.append(ball)
  return ball
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let frame
function spin(){
  stage.className='stage rolling'
  const start=performance.now()
  function tick(now){
    const t=reduced.matches?0:(now-start)/1000
    const radius=rotor.clientWidth*.36
    const angle=t*3.8
    const s=Math.sin(angle),c=Math.cos(angle)
    balls.forEach((ball,i)=>{
      const y=(i+.5)/balls.length*2-1
      const r=Math.sqrt(1-y*y)
      const phase=i*2.4+t*2.7
      const x=r*Math.cos(phase),z=r*Math.sin(phase)
      ball.style.transform='translate3d('+radius*x+'px,'+radius*(y*c-z*s)+'px,'+radius*(z*c+y*s)+'px)'
    })
    if(!reduced.matches)frame=requestAnimationFrame(tick)
  }
  tick(start)
}
function stopSpin(won){
  cancelAnimationFrame(frame)
  stage.className=won?'stage won':'stage'
}

if(!reduced.matches){
  for(let i=0;i<28;i++){
    const spark=document.createElement('i')
    const angle=i*2*Math.PI/28
    const radius=i%2?105:145
    spark.className='spark'
    spark.style.backgroundColor=['#e04937','#e3a22b','#237456','#ff9775'][i%4]
    spark.style.setProperty('--dx',Math.round(Math.cos(angle)*radius)+'px')
    spark.style.setProperty('--dy',Math.round(Math.sin(angle)*radius*.85)+'px')
    spark.style.setProperty('--turn',(i%2?1:-1)*(120+i*13)+'deg')
    stage.append(spark)
  }
}
