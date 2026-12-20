const el = id => document.getElementById(id)
const board = el('board'), ctx = board.getContext('2d')
function box(c,x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
}

// Small bitmap lettering keeps the title crisp at phone sizes.
const letters = {
 M:[17,27,31,21,17,17,17], O:[14,17,17,17,17,17,14],
 S:[15,16,16,14,1,1,30], R:[30,17,17,30,20,18,17],
 U:[17,17,17,17,17,17,14], N:[17,25,25,21,19,19,17]
}
const logo=el('logo').getContext('2d')
for(const offset of [3,2,0]){
  Array.from('MOSS RUN').forEach((ch,i)=>letters[ch]?.forEach((row,y)=>{
    for(let x=0;x<5;x++) if(row & (16>>x))
      box(logo,9+i*12+x*2,1+y*2+offset,2,2,
        offset===3?'#081826':offset?'#306154':i<4?'#fff0bd':'#82edaa')
  }))
}
for(const x of [3,108]){
  box(logo,x,6,1,7,'#ffd465')
  box(logo,x-2,9,5,1,'#ffd465')
}

function forest(){
  const sky=el('woods'), c=sky.getContext('2d')
  const w=sky.width=Math.ceil(innerWidth/3), h=sky.height=Math.ceil(innerHeight/3)
  const g=c.createLinearGradient(0,0,0,h)
  ;['#10152c','#21455a','#448978'].forEach((s,i)=>g.addColorStop(i/2,s))
  box(c,0,0,w,h,g)
  let seed=123
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<w;i++) box(c,random()*w,random()*h*.68,1,1,'#abe2df88')
  if(innerWidth>850){
    for(let y=-13;y<=13;y++){
      const r=Math.round(Math.sqrt(169-y*y))
      box(c,w*.84-r,h*.19+y,r*2,1,'#fff1bb')
    }
  }
  ;['#235054','#15383e','#0c272e','#081923'].forEach((shade,k)=>{
    for(let x=-10;x<w+25;x+=6+k*4){
      const base=h*(.63+k*.14), size=h*(.08+random()*.2+k*.035)
      const top=base-size+(1-Math.abs(x/w-.5)*2)*h*.23
      box(c,x-2,top+size*.6,4,h,shade)
      for(let j=0;j<size;j+=2){
        const r=1+Math.floor(j*.15+(j%(size/4))*.35)
        box(c,x-r,top+j,r*2,3,shade)
      }
      box(c,x-12,top+size-4,25,h,shade)
    }
  })
  for(let i=0;i<w/7;i++) box(c,random()*w,h*(.57+random()*.43),1,1,'#ffd769')
}
forest()
addEventListener('resize',forest)

const maze=[
'###################',
'#*.......#.......*#',
'#.##.###.#.###.##.#',
'#....#.......#....#',
'###.##.##.##.##.###',
'#......#...#......#',
'#.####.#.#.#.####.#',
'#.................#',
'#.##.#.#####.#.##.#',
'#....#...F...#....#',
'###.##.#.#.#.##.###',
'#......#...#......#',
'#.####.#####.####.#',
'#*...............*#',
'###################']
const directions={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}
const foxSpeed=6, batSpeed=3.1
let fox,bats,items,points,hearts,state,freeze,wanted,delay
let record=0
try{ record=Number(localStorage.mossBest)||0 }catch{}
const music=el('sound')
let audio, muted=false
function beep(freq){
  if(muted || !window.AudioContext)return
  audio ??= new AudioContext()
  const osc=audio.createOscillator(), gain=audio.createGain()
  osc.frequency.value=freq
  gain.gain.value=.045
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime+.13)
}
music.onclick=()=>{
  muted=!muted
  music.textContent=muted?'×':'♫'
  beep(640)
}
function hud(){
  if(points>record){
    record=points
    try{localStorage.mossBest=record}catch{}
  }
  el('score').textContent=String(points).padStart(4,'0')
  el('best').textContent=String(record).padStart(4,'0')
  el('lives').textContent='♥'.repeat(hearts)+'♡'.repeat(3-hearts)
}
function mode(next){
  state=next
  el('action').textContent={ready:'▶ Start game',playing:'Ⅱ Pause',paused:'▶ Resume',lost:'▶ Try again',won:'▶ Play again',hit:'▶ Continue'}[state]
}
function actors(){
  const actor=(x,y)=>({x,y,dir:null,t:0})
  fox=actor(9,9)
  bats=[actor(3,3),actor(15,3),actor(9,13)]
  freeze=0
  delay=1
  wanted=null
}
function reset(){
  items=new Map()
  maze.forEach((row,y)=>Array.from(row).forEach((v,x)=>{
    if(v==='.'||v==='*')items.set(y*19+x,v)
  }))
  points=0
  hearts=3
  actors()
  hud()
  mode('ready')
}
function toggle(dir){
  if(state==='playing'&&!dir)return mode('paused')
  if(state==='won'||state==='lost')reset()
  if(state!=='playing'){
    mode('playing')
    beep(520)
  }
  wanted=dir||wanted||'left'
}
el('action').onclick=()=>toggle()
el('reset').onclick=reset
addEventListener('keydown',e=>{
  const key=e.key.toLowerCase()
  const dir=({a:'left',d:'right',w:'up',s:'down'})[key]||key.replace('arrow','')
  if(dir in directions || key===' '){
    e.preventDefault()
    if(!e.repeat)toggle(key===' '?null:dir)
  }
})
let touch
board.onpointerdown=e=>{
  board.setPointerCapture(e.pointerId)
  touch=[e.clientX,e.clientY]
}
board.onpointermove=e=>{
  if(!touch)return
  const dx=e.clientX-touch[0],dy=e.clientY-touch[1]
  if(Math.max(Math.abs(dx),Math.abs(dy))<12)return
  toggle(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))
  touch=[e.clientX,e.clientY]
}
board.onlostpointercapture=()=>touch=null
if(matchMedia('(pointer: coarse)').matches)el('hint').textContent='Swipe on the maze to move'
addEventListener('blur',()=>{if(state==='playing')mode('paused')})

function position(a){
  const [dx,dy]=directions[a.dir]||[0,0]
  return [a.x+dx*a.t,a.y+dy*a.t]
}
function advance(a,dt){
  if(!a.t){
    const open=Object.keys(directions).filter(d=>{
      const [dx,dy]=directions[d]
      return maze[a.y+dy][a.x+dx]!=='#'
    })
    if(a===fox){
      if(open.includes(wanted))a.dir=wanted
      if(!open.includes(a.dir))return
    }else{
      const options=open.filter(d=>open.length===1||d!==a.back)
      const distance=d=>Math.abs(a.x+directions[d][0]-fox.x)+Math.abs(a.y+directions[d][1]-fox.y)
      if(Math.random()<.65)a.dir=options.sort((a,b)=>distance(a)-distance(b))[0]
      else a.dir=options[Math.floor(Math.random()*options.length)]
      a.back=({left:'right',right:'left',up:'down',down:'up'})[a.dir]
    }
  }
  a.t+=dt*(a===fox?foxSpeed:batSpeed)
  if(a.t<1)return
  a.x+=directions[a.dir][0]
  a.y+=directions[a.dir][1]
  a.t=0
  if(a!==fox)return
  const key=a.y*19+a.x, item=items.get(key)
  if(!items.delete(key))return
  if(item==='*')freeze=5
  points+=item==='*'?50:10
  beep(item==='*'?1200:740+points%130)
  hud()
  if(!items.size)mode('won')
}
function update(dt){
  advance(fox,dt)
  freeze=Math.max(0,freeze-dt)
  delay-=dt
  if(freeze||delay>0||state==='won')return
  for(const bat of bats){
    advance(bat,dt)
    const [x,y]=position(bat),[u,v]=position(fox)
    if(Math.hypot(x-u,y-v)<.7){
      hearts--
      beep(130)
      actors()
      hud()
      mode(hearts?'hit':'lost')
      break
    }
  }
}

const foxPixels=[
 'o.......o',
 'or.....ro',
 'oorrrrroo',
 'oroooooro',
 'oo#ooo#oo',
 'wwoooooww',
 '.ww###ww.',
 '..wwwww..',
 '..r...r..']
const batPixels=[
 '...p...p...',
 'p..ppppp..p',
 'pp.ppppp.pp',
 'pppvpppvppp',
 '.pp#wpw#pp.',
 '.vpppppppv.',
 '...vwwwv...',
 '....vvv....']
function sprite(a,pattern,time){
  const [x,y]=position(a)
  const palette={o:'#ffad41',r:'#f16523',w:'#fff3cf','#':'#171228',p:freeze?'#60dbea':'#bd84ff',v:freeze?'#3196be':'#753fcc'}
  const flap=a!==fox && Math.sin(time/110+x)>0
  pattern.forEach((row,j)=>Array.from(row).forEach((pixel,i)=>{
    if(pixel==='.')return
    const wing=flap&&(i<3||i>7)
    box(ctx,x*30+15+(i-row.length/2)*3,y*30+2+j*3+(wing?5:0),3,3,palette[pixel])
  }))
}
function draw(time){
  box(ctx,0,0,570,450,'#11192a')
  maze.forEach((row,y)=>Array.from(row).forEach((tile,x)=>{
    const X=x*30,Y=y*30
    if(tile==='#'){
      const top=maze[y-1]?.[x]!=='#', bottom=maze[y+1]?.[x]!=='#'
      box(ctx,X,Y,30,30,'#173f40')
      box(ctx,X,Y,30,bottom?22:30,'#256453')
      if(top){
        box(ctx,X,Y,30,8,'#419567')
        box(ctx,X,Y,30,3,'#76ca81')
        box(ctx,X+(x*13+y*7)%24,Y+7,5,4,'#419567')
      }
      box(ctx,X+(x*7+y*13)%22,Y+14,5,3,'#30785d')
    }
    const item=items.get(y*19+x)
    if(item==='.'){
      box(ctx,X+10,Y+10,10,10,'#ffd45d18')
      box(ctx,X+12,Y+12,6,6,'#ffdc79')
    }else if(item==='*'){
      for(let j=-3;j<=3;j++){
        const r=10-2*Math.abs(j)
        box(ctx,X+15-r,Y+14+j*3,2*r,3,'#47e7ed')
      }
      box(ctx,X+12,Y+10,4,7,'white')
    }
  }))
  bats.forEach(b=>sprite(b,batPixels,time))
  sprite(fox,foxPixels,time)
  if(freeze)box(ctx,0,446,570*freeze/5,4,'#5ff')
  const message={paused:'Paused',hit:'Ouch! Life lost',won:'Forest cleared!',lost:'Game over'}[state]
  if(message){
    box(ctx,0,0,570,450,'#07121abb')
    ctx.font='bold 36px monospace'
    ctx.textAlign='center'
    ctx.fillStyle='#fff0bc'
    ctx.fillText(message,285,236)
  }
}
reset()
let last=0,elapsed=0
function frame(time){
  elapsed+=Math.min((time-last)/1000,.08)
  last=time
  while(elapsed>=1/120){
    if(state==='playing')update(1/120)
    elapsed-=1/120
  }
  draw(time)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
