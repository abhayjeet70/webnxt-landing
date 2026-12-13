import fs from 'node:fs'
import {chromium} from 'playwright-core'
const root='clone-workspace/webnxt/'
const write=(path,result)=>fs.writeFileSync(root+path,typeof result==='string'?result:JSON.stringify(result,null,2))
for(const dir of ['01-recon/screenshots','02-extraction/fragments','03-design','04-architecture','05-build','06-qa'])fs.mkdirSync(root+dir,{recursive:true})
const target_url='https://activetheory.net/'
const viewports={desktop:[1440,900],mobile:[390,844],tablet:[820,1024]}
write('00-config.json',{target_url,viewports,pages:['home','work','contact'],scope:'interactive',stack:'React, Three.js, GSAP'})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const views=[]
try{
for(const [size,[width,height]] of Object.entries(viewports)){
 const p=await b.newPage({viewport:{width,height},isMobile:size==='mobile',hasTouch:size==='mobile',deviceScaleFactor:.6})
 async function capture(id){
  const key=id+'--'+size
  const data=await p.evaluate(()=>{
   const nodes=[...document.body.querySelectorAll('*')].filter(el=>!['script','style','path'].includes(el.localName))
   const styles={},elements=[]
   for(const n of [document.documentElement,document.body,...nodes]){
    const s=getComputedStyle(n),rect=n.getBoundingClientRect()
    const css=Object.fromEntries(['position','display','top','left','width','height','transform','zIndex','fontFamily','fontWeight','fontSize','lineHeight','letterSpacing','textTransform','backgroundColor','color','padding','margin','borderRadius','opacity','visibility','overflow','pointerEvents','transition','animation','objectFit','cursor','touchAction'].map(k=>[k,s[k]]))
    const k=JSON.stringify(css)
    if(!styles[k])styles[k]={css,nodes:[]}
    styles[k].nodes.push(elements.length)
    elements.push({tag:n.localName,cls:n.getAttribute('class'),text:n.children.length===0?n.textContent.slice(0,64):'',rect:rect.toJSON()})
   }
   const dom=document.body.cloneNode(true)
   dom.querySelectorAll('script,style,svg,img,video').forEach(n=>n.remove())
   return {styles:Object.values(styles),elements,dom:dom.outerHTML.slice(0,180000),url:location.href,txt:document.body.innerText.slice(0,250),fonts:[...document.fonts].map(f=>f.family),rules:[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].filter(r=>r.type!==5&&!r.cssText.includes('url(')).map(r=>r.cssText)}catch{return []}})}
  })
  const path='02-extraction/fragments/'+key
  write(path+'.computed.json',data.styles);write(path+'.layout.json',data.elements);write(path+'.dom.html',data.dom)
  write('02-extraction/fonts.json',data.fonts);write('02-extraction/all-styles.json',data.rules)
  const screenshot='01-recon/screenshots/'+key+'.png'
  await p.screenshot({path:root+screenshot,timeout:25000})
  views.push({key,url:data.url,screenshot,captured:true})
  write('01-recon/interaction-map.json',{views,unreached:['Zero scenes unavailable at reference URL']})
  console.log(key,data.url,data.txt.slice(0,100),data.elements.filter(e=>e.tag==='canvas'||e.tag==='button').slice(0,3).map(e=>e.cls))
 }
 await p.goto(target_url,{waitUntil:'domcontentloaded',timeout:60000})
 await p.waitForTimeout(1800);await capture('loading')
 await p.waitForTimeout(8000);await capture('home')
 await p.mouse.move(width*.45,height*.35);await p.mouse.wheel(0,820);await p.waitForTimeout(2400);await capture('scroll')
 for(const route of ['work','contact']){
  await p.goto(target_url+route,{waitUntil:'domcontentloaded',timeout:50000})
  await p.waitForTimeout(7500);await capture(route)
 }
 await p.close()
}
}finally{
write('01-recon/sitemap.json',{routes:[...new Set(views.map(v=>v.url))]})
write('01-recon/recon.json',{views,viewports})
write('02-extraction/STATES-MANIFEST.md',views.map(v=>'- [x] '+v.key+' screenshot and CSSOM').join('\n')+'\n- [ ] Zero flow unavailable at target URL')
await b.close()
}
