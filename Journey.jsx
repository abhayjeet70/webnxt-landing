import React,{useEffect,useRef,useState} from 'react'
import {gsap} from 'gsap'
import {soundtrack} from './audio'
import './journey.css'

const lengths=[175,250,325,368,50]
const starts=lengths.map((_,i)=>lengths.slice(0,i).reduce((a,b)=>a+b,0))
const stats=[
 ['50%','drop in graduate hiring at big tech companies'],
 ['Worst since 1988','The hardest it’s been to land a first job in 37 years.'],
 ['73%','who land in the wrong first job are still stuck ten years later.'],
 ['25%','of jobless Americans have a degree.'],
 ['70%','of graduates aren’t working in their field.']
]
function Titles({stage,p}){
 let label='',word='',place='center'
 if(stage===1){
  if(p<.19){word='College';label='would';place='north'}
  else if(p<.4){word='You';label='land';place='south'}
  else if(p<.89){word='Job'}
 }
 if(stage===2){
  if(p<.12)word='But.'
  else if(p<.3){word='Bullsh*t';label='That’s'}
  else if(p<.85){[word,label]=stats[Math.floor((p-.3)/.11)]||stats[4];place='stat'}
 }
 if(stage===3){
  const beat=[.15,.32,.45,.56,.65,.74,.83,.91,.95].findIndex(end=>p<end)
  word=['University sells','Paper','but companies','want someone','who can do the','Job','See the disconnect?','And that’s why','we had to'][beat]
  place=['west','center','north','south','north','center','center','north','south'][beat]
 }
 if(stage===4){
  const beat=[.19,.39,.56,.72,.92].findIndex(end=>p<end)
  word=['Introducing','Zero','Real projects','Real skills','Careers'][beat]
  label=['','','from companies','that employers need','the world’s most in-demand'][beat]
  if(beat===1)place='chrome'
 }
 if(!word)return null
 return <div className={'storyTitle '+place} key={word}>
  {stage===2&&place==='stat'&&<small>Story figures · unverified</small>}
  {label&&place!=='stat'&&stage!==1&&<span>{label}</span>}
  <em>{word}</em>
  {label&&(place==='stat'||stage===1)&&<span>{label}</span>}
 </div>
}
function Scale({stage,p,onGo}){
 const pos=starts[stage-1]+p*lengths[stage-1]
 return <nav className="scale" aria-label="Story chapters">
  <div style={{transform:'translateX('+(-pos*1.2)+'px)'}}>
   {starts.map((start,i)=><button key={i} style={{left:start*1.2}} onClick={()=>onGo(i+1)} aria-current={stage===i+1}>{-100+i*25} BZ</button>)}
  </div>
 </nav>
}
const chapters=['The promise','The numbers','Paper','Introducing Zero','Career city']
function Join({initial,back}){
 const [ready,draft]=useState('')
 return <form onChange={()=>draft("")} onSubmit={e=>{
  e.preventDefault()
  const data=new FormData(e.currentTarget)
  draft('mailto:support@webnxt.co?subject=Webnxt%20beta%20enquiry&body='+encodeURIComponent(Array.from(data,([k,v])=>k+' — '+v).join('\n')))
 }}>
  <h2>Join the beta</h2><p>Prepare an enquiry for Webnxt. Review it in your email app before sending.</p>
  <label>Email<input type="email" name="Email" required defaultValue={initial}/></label>
  <label>Name<input name="Name" autoComplete="name" required/></label>
  <div className="row"><label>Age<input type="number" min="1" max="120" name="Age"/></label><label>City<input name="City"/></label></div>
  <label>Education<select name="Education"><option>I’m in university</option><option>I’m a graduate</option><option>Other</option></select></label>
  <label>University<input name="University"/></label>
  <label>What else should we know about your beta application?<textarea maxLength="700" name="Notes"/></label>
  <div className="row"><button type="button" onClick={back}>Back</button>
  {ready?<a className="glass" href={ready}>Open email draft ↗</a>:<button className="glass">Prepare email →</button>}</div>
 </form>
}
function Counter({xp}){
 const ref=useRef()
 useEffect(()=>{
  const tween=gsap.to(ref.current,{innerText:xp,duration:1,snap:{innerText:1},ease:'power2.out'})
  return ()=>tween.kill()
 },[xp])
 return <div className="xp glass"><b key={xp}>✦</b> <span ref={ref}>0</span> XP</div>
}
export default function Journey(){
 const canvas=useRef(),api=useRef(),modal=useRef(),cursor=useRef(),stroke=useRef(),holder=useRef()
 const [phase,setPhase]=useState('loading'),[count,setCount]=useState(0)
 const [stage,setStage]=useState(0),[p,setP]=useState(0),[xp,setXP]=useState(0)
 const [panel,show]=useState(''),[audio,sound]=useState(false),[location,select]=useState(null)
 const [email,setEmail]=useState(''),[gate,setGate]=useState(false)
 const [s]=useState(()=>({stage:0,p:0,t:0,mx:0,my:0,x:0,y:0,rise:0,burst:0,velocity:0,hold:0,
  reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,music:soundtrack(),passed:new Set(),drag:null}))
 const map=()=>api.current?.map()
 function award(value){
  if(value>s.xp||!s.xp){s.xp=value;setXP(value);s.music.play('award')}
 }
 function go(next,at=0){
  show('');s.drag=null;s.busy=false;s.holding=false
  gsap.killTweensOf(s)
  Object.assign(s,{stage:next,p:at,hold:0,velocity:0,burst:0,rise:1})
  setGate(false);setStage(next);setP(at);setPhase(next?'story':'draw')
  api.current?.clear()
  if(next)award(next*100)
  s.music.play('scene',next)
 }
 function unlock(){
  if(s.busy||phase!=='draw')return
  s.busy=true;s.drag=null
  s.music.play('shatter')
  gsap.to(s,{burst:1,duration:s.reduced?.05:.87,onComplete:()=>{
   award(100);setPhase('reward')
   gsap.to(s,{duration:s.reduced?.25:1.4,onComplete:()=>{
    setPhase('title')
    gsap.to(s,{duration:s.reduced?.45:2.1,onComplete:()=>go(1)})
   }})
  }})
 }
 function beginHold(){
  if(s.busy||!gate||s.holding)return
  s.holding=true;s.music.play('hold',s.stage)
  const sync=()=>holder.current?.style.setProperty('--fill',s.hold)
  gsap.to(s,{hold:1,duration:stage===3?1.5:3,ease:'none',overwrite:true,onUpdate:sync,onComplete:()=>{
   s.busy=true;s.holding=false;s.passed.add(stage)
   s.music.play(stage===1?'shatter':'award')
   setPhase('flash')
   gsap.to(s,{duration:.52,onComplete:()=>go(stage+1)})
  }})
 }
 function cancelHold(){
  if(!s.holding)return
  s.holding=false;s.music.release()
  gsap.to(s,{hold:0,duration:.3,ease:'power2.out',overwrite:true,onUpdate:()=>holder.current?.style.setProperty('--fill',s.hold)})
 }
 function scrub(d){
  if(phase!=='story'||s.busy||s.holding||panel)return
  if(stage===5&&d>0){map()?.zoom(1.08);return}
  if((stage===5||s.p<=0)&&d<0&&stage>1){
   if(performance.now()<(s.lock||0))return
   s.lock=performance.now()+450;go(stage-1,.93);return
  }
  if(s.stage!==stage)return
  const value=Math.max(0,Math.min(1,s.p+d/(innerHeight*lengths[stage-1]/100)))
  s.p=value;s.velocity=Math.min(2,Math.abs(d)/70)
  gsap.to(s,{velocity:0,duration:.48,overwrite:'auto'})
  setP(value)
  if(value<.9)setGate(false)
  if(value>=.95&&(stage===1||stage===3)&&!s.passed.has(stage)){setGate(true);return}
  if(value>=.99&&stage<5){s.lock=performance.now()+550;go(stage+1)}
 }
 useEffect(()=>{
  let alive=true
  const progress={n:0}
  const loader=gsap.to(progress,{n:99,duration:s.reduced?.25:2.3,ease:'power2.out',onUpdate:()=>setCount(Math.floor(progress.n))})
  import('./engine').then(({engine})=>{
   if(!alive)return
   api.current=engine(canvas.current,s)
   loader.then(()=>{
    if(!alive||s.stage)return
    gsap.to(s,{rise:1,duration:s.reduced?.05:1.12,ease:'power3.out',onStart:()=>setPhase('draw')})
   })
  }).catch(e=>{console.warn('3D unavailable',e);if(alive)setPhase('fallback')})
  return ()=>{alive=false;loader.kill();gsap.killTweensOf(s);api.current?.dispose();s.music.stop()}
 },[])
 useEffect(()=>{
  if(['letters','why','join','landmark'].includes(panel)){
   if(!modal.current.open)modal.current.showModal()
  }else modal.current.close()
 },[panel])
 useEffect(()=>{
  function wheel(e){
   if(panel||phase!=='story')return
   e.preventDefault()
   scrub(e.deltaY*(e.deltaMode===1?24:1))
  }
  function keys(e){
   if(e.key==='Escape'){show('');cancelHold();return}
   if(panel||/INPUT|TEXTAREA|BUTTON|SELECT|A/.test(e.target.tagName))return
   if(e.key==='Enter'&&phase==='draw')unlock()
   if(['ArrowDown','ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();scrub(innerHeight*.31)}
   if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))scrub(-innerHeight*.31)
  }
  window.addEventListener('wheel',wheel,{passive:false})
  window.addEventListener('keydown',keys)
  return ()=>{window.removeEventListener('wheel',wheel);window.removeEventListener('keydown',keys)}
 })
 function down(e){
  if(s.busy||panel||!['draw','story'].includes(phase)){if(panel==='menu')show('');return}
  e.currentTarget.setPointerCapture(e.pointerId)
  s.drag={x:e.clientX,y:e.clientY,distance:0,sectors:new Set()}
  if(phase==='draw')api.current.clear()
 }
 function move(e){
  const {clientX:x,clientY:y}=e
  s.mx=x/innerWidth*2-1;s.my=1-y/innerHeight*2
  if(cursor.current)cursor.current.style.transform='translate3d('+x+'px,'+y+'px,0)'
  const drag=s.drag
  if(!drag){
   if(stage===5)map()?.hover(s.mx,s.my)
   return
  }
  const dx=x-drag.x,dy=y-drag.y
  drag.distance+=Math.hypot(dx,dy)
  if(phase==='draw'){
   api.current.melt([drag.x,drag.y],[x,y])
   const rx=x-innerWidth/2,ry=y-innerHeight/2
   const r=Math.hypot(rx,ry)/(stroke.current.offsetWidth/2)
   if(r>.48&&r<1.58)drag.sectors.add(Math.round(Math.atan2(ry,rx)*12/Math.PI))
   stroke.current.style.setProperty('--done',Math.min(1,drag.sectors.size/20))
   if(drag.sectors.size>=20)unlock()
  }else if(stage===5)map()?.pan(dx/innerWidth,dy/innerHeight)
  else scrub(-dy*2.1)
  drag.x=x;drag.y=y
 }
 function up(e){
  if(s.drag&&stage===5&&s.drag.distance<8&&e.type==='pointerup'){
   const name=map()?.pick(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
   if(name){select({name,image:api.current.photo()});show('landmark')}
  }
  s.drag=null
 }
 const dark=stage===2||stage===3||phase==='loading'||phase==='draw'
 return <div className={'journey '+(dark?'night':'day')+' '+phase} data-stage={stage} onPointerMove={move}
 onClickCapture={()=>s.music.play('click')}>
  <div className="plane" onPointerDown={down} onPointerUp={up} onPointerCancel={up}>
   <canvas ref={canvas} aria-hidden="true"/>
  </div>
  <h1 className="sr">Webnxt — Zero, an interactive career story</h1>
  {phase==='loading'&&<div className="loader">{count===99?<img src="/webnxtlogo.png" alt="Webnxt"/>:count}</div>}
  {phase==='fallback'&&<div className="message">3D is unavailable on this device. <a href="#offers">Explore Webnxt offers →</a></div>}
  {phase==='draw'&&<div className="guide" ref={stroke}>
   <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="98"/><circle className="demo" cx="100" cy="100" r="98" pathLength="1"/><circle className="trail" cx="100" cy="100" r="98" pathLength="1"/><circle cx="169" cy="31" r="3" fill="white"/></svg>
   <strong>Draw a zero</strong><span>⌄</span>
  </div>}
  {phase==='reward'&&<div className="message"><b>✦</b>+ 100 XP</div>}
  {phase==='title'&&<div className="message">You <em>Believed</em></div>}
  {phase==='story'&&<Titles stage={stage} p={p}/>}
  {phase==='flash'&&<div className="flash"/>}
  {!['loading','fallback'].includes(phase)&&<>
   <button className="glass round audio" aria-pressed={audio} aria-label="Toggle audio" onClick={()=>{s.music.enable(!audio);sound(!audio)}}>
    <svg viewBox="0 0 30 20"><path d="M1 10Q5 -6 10 10T20 10T29 10"/>{!audio&&<path d="M6 1L24 19"/>}</svg>
   </button>
   {stage?<Scale stage={stage} p={p} onGo={go}/>:<img className="word" src="/webnxtlogo.png" alt="Webnxt"/>}
   <Counter xp={xp}/>
   {stage===5&&<>
    <div className="mapActions">
     <button className="glass round" aria-label="Zoom in" onClick={()=>map()?.zoom(1.25)}>+</button>
     <button className="glass round" aria-label="Zoom out" onClick={()=>map()?.zoom(.8)}>−</button>
     <button className="glass round" aria-label="Reset map" onClick={()=>map()?.reset()}>⟲</button>
    </div>
    <div className="arrowPad">{[['←',.1,0],['→',-.1,0],['↑',0,.1],['↓',0,-.1]].map(([arrow,x,y])=><button className="glass" key={arrow} aria-label={'Pan '+arrow} onClick={()=>map()?.pan(x,y)}>{arrow}</button>)}</div>
    <button className="joystick glass" aria-label="Pan map with arrow keys or drag" onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
     onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))map()?.pan(e.movementX/150,e.movementY/150)}}
     onKeyDown={e=>map()?.pan(({ArrowRight:.1,ArrowLeft:-.1})[e.key]||0,({ArrowUp:-.1,ArrowDown:.1})[e.key]||0)}>✥</button>
   </>}
   {gate&&phase==='story'&&<button className="hold" ref={holder} aria-label="Hold to continue"
    onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);beginHold()}}
    onPointerUp={cancelHold} onPointerCancel={cancelHold} onBlur={cancelHold}
    onKeyDown={e=>{if([' ','Enter'].includes(e.key))beginHold()}} onKeyUp={cancelHold}>
    <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" pathLength="1"/></svg><span>Tap<br/>Hold</span>
   </button>}
   <div className="dock">
    {panel==='menu'&&<div className="menuGlass glass">
     <button onClick={()=>go(0)}>Home</button><button onClick={()=>show('letters')}>Letters</button>
     <button onClick={()=>show('why')}>Why Zero</button>
     {chapters.map((title,i)=><button key={title} onClick={()=>go(i+1)}>{title}</button>)}
     <a href="#offers">Opening offers ↗</a>
    </div>}
    {!panel&&<div className="notice glass">
     {phase==='draw'?<>Trace the ring <button onClick={unlock}>Skip intro</button></>:<>Beta is open to everyone. <button onClick={()=>show('join')}>Start now</button></>}
    </div>}
    {panel==='email'?<form className="row glass email" onSubmit={e=>{e.preventDefault();show('join')}}>
     <button type="button" aria-label="Back" onClick={()=>show('')}>←</button>
     <input aria-label="Email" autoFocus type="email" placeholder="enter your email" required value={email} onChange={e=>setEmail(e.target.value)}/>
     <button>Join Beta</button>
    </form>:<div className="row">
     <a className="orb glass round" aria-label="Opening offers" href="#offers"/>
     <button className="beta glass" onClick={()=>show('email')}>Join Beta</button>
     <button className="glass round toggle" aria-expanded={panel==='menu'} aria-label="Menu" onClick={()=>show(panel==='menu'?'':'menu')}>{panel==='menu'?'×':'='}</button>
    </div>}
   </div>
   {!stage&&<a className="direct" href="#offers">Webnxt · 30% off ↗</a>}
   {stage>0&&!panel&&!gate&&<div className="hint">{stage===5?'Drag to pan · Select a building':'Scroll to explore ↓'}</div>}
  </>}
  <dialog ref={modal} onCancel={()=>show('')} onClick={e=>{if(e.target===modal.current)show('')}}>
   <div className="paper">
    <button className="close" aria-label="Close" onClick={()=>show('')}>×</button>
    {panel==='join'&&<Join initial={email} back={()=>show('email')}/>}
    {panel==='landmark'&&location&&<><img src={location.image} alt="Career city"/><h2>{location.name}</h2><p>Imagine a brief for this landmark. What would make its first screen worth a second look?</p><small>Concept project · Independent of the brands shown</small><button className="glass" onClick={()=>show('join')}>Join</button></>}
    {panel==='why'&&<><h2>Why Zero?</h2><p>Every portfolio starts empty. The first project turns a claim about what you can do into something another person can try.</p><p>Follow the story from the promise of a first job to a city of imagined briefs. Draw, scroll and hold to move between chapters.</p><button className="glass" onClick={()=>go(1)}>Start the story</button></>}
    {panel==='letters'&&<><h2>Letters</h2><h3>To the first-time builder</h3><p>Pick one thing someone struggles to do online. Build a smaller, clearer way to do it. Put it in their hands and watch where they pause. That pause is your next brief.</p><h3>To the business owner</h3><p>Give your visitors one clear next step. A booking, an order or a conversation is a stronger first goal than a long list of features.</p><a href="#offers">Explore Webnxt packages ↗</a></>}
   </div>
  </dialog>
  <div className="finger" ref={cursor} aria-hidden="true"><svg viewBox="0 0 42 46"><path d="M11 23V6a3 3 0 0 1 6 0v13V4a3 3 0 0 1 6 0v15V7a3 3 0 0 1 6 0v15V12a3 3 0 0 1 6 0v16q0 15-13 15-8 0-14-10l-6-9q-2-6 4-5Z"/></svg></div>
 </div>
}
