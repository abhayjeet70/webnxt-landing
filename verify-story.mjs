import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const root='clone-workspace/webnxt/',cycle=process.argv[2]||'1'
const dir=root+'06-qa/cycle-'+cycle+'/'
fs.mkdirSync(dir+'screenshots',{recursive:true})
const write=(file,out)=>fs.writeFileSync(file,JSON.stringify(out,null,2))
const load=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const assertions=[],actual={},errors=[]
const viewports=fs.existsSync(root+'00-config.json')?load(root+'00-config.json').viewports:{desktop:[1440,900],mobile:[390,844],tablet:[820,1024]}
try{
for(const [name,[width,height]] of Object.entries(viewports)){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:.42,reducedMotion:'reduce',hasTouch:name==='mobile'})
 page.setDefaultTimeout(45000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(0,400));console.log(errors.at(-1))}})
 const wait=ms=>page.waitForTimeout(ms)
 const snap=async label=>{
  await wait(440)
  await page.screenshot({path:dir+'screenshots/'+label+'--'+name+'.png'})
  console.log(name,label)
 }
 const stage=n=>page.locator('.journey[data-stage="'+n+'"]').waitFor()
 const click=sel=>page.locator(sel).click()
 const wheel=async d=>{await page.evaluate(deltaY=>window.dispatchEvent(new WheelEvent('wheel',{deltaY})),d*height);await wait(200)}
 await page.goto(server.resolvedUrls.local[0])
 await page.locator('.guide').waitFor()
 await snap('home')
 const base=root+'02-extraction/fragments/home--'+name
 if(fs.existsSync(base+'.computed.json')){
  const nodes=load(base+'.layout.json'),styles=load(base+'.computed.json')
  for(const [selector,tag,props] of [['html','html',['width','height','margin','padding','overflow','touchAction','display','position']],['.plane canvas','canvas',['width','height','margin','padding','display','position','pointerEvents','borderRadius','backgroundColor','overflow','objectFit','transform','opacity','visibility']]]){
   const i=nodes.findIndex(e=>e.tag===tag)
   if(i<0)continue
   const css=styles.find(s=>s.nodes.includes(i)).css
   const key=name+' '+selector
   actual[key]=await page.locator(selector).evaluate((el,props)=>Object.fromEntries(props.map(k=>[k,getComputedStyle(el)[k]])),props)
   for(const prop of props)assertions.push({selector:key,prop,expected:css[prop]})
  }
 }
 if(name==='tablet'){await page.close();continue}
 const center=[width/2,height/2]
 const guide=await page.locator('.guide').boundingBox()
 if(name==='desktop'){
  await page.mouse.move(guide.x+guide.width*.99,guide.y+guide.height*.5)
  await page.mouse.down()
  await page.evaluate(({x,y,width})=>{
   const plane=document.querySelector('.plane')
   for(let i=0;i<35;i++){
    const a=i*Math.PI/16
    plane.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:x+width/2+Math.cos(a)*width*.49,clientY:y+width/2+Math.sin(a)*width*.49}))
   }
  },guide)
  await page.mouse.up()
 }else await page.getByText('Skip intro').tap()
 await stage(1);await snap('tokens')
 await wheel(1.24);await snap('garden')
 await wheel(.6)
 async function hold(){
  await page.locator('.hold').waitFor()
  await page.mouse.move(...center)
  await page.mouse.down()
 }
 await hold();await wait(210);await page.mouse.up();await wait(480);await stage(1)
 await hold();await stage(2);await page.mouse.up();await snap('curtain')
 await wheel(.91);await snap('glass')
 await wheel(2);await stage(3);await snap('credits')
 await wheel(2.24);await snap('paper')
 await wheel(1.1);await snap('portal')
 await hold();await stage(4);await page.mouse.up()
 await wheel(1.04);await snap('city-intro')
 await wheel(3);await stage(5);await snap('city')
 await click('[aria-label="Zoom in"]');await click('[aria-label="Reset map"]')
 await page.mouse.click(...center)
 await page.locator('dialog[open]').waitFor()
 await snap('building')
 await click('.close')
 await click('.beta');await page.fill('.email input','test@example.com')
 await click('.email button:last-child');await page.fill('input[name=Name]','Sample')
 await click('.paper form button:last-child')
 assert.match(await page.locator('.paper form a').getAttribute('href'),/^mailto:/)
 await click('.close')
 await wheel(-.2);await stage(4)
 await click('.toggle');await snap('menu');await page.getByText('Why Zero',{exact:true}).click();await click('.close')
 await click('.orb');await page.locator('#offers').waitFor()
 await page.close()
}
assert.deepEqual(errors,[])
if(assertions.length){
 const path=root+'03-design-spec/assertions.json'
 write(path,assertions);write(dir+'clone-styles.json',actual)
 execFileSync(process.execPath,['.methodology/scripts/assert-styles.mjs','--assertions',path,'--clone-styles',dir+'clone-styles.json','--out',dir+'metrics.json'],{stdio:'inherit'})
}
}finally{await browser.close();server.httpServer.close()}
