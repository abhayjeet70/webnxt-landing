import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {launchStatus,offers,money,price} from './config.mjs'
for(const [date,state] of [['2026-12-13T18:29:59Z','before'],['2026-12-13T18:30:00Z','today'],['2026-12-14T18:29:59Z','today'],['2026-12-14T18:30:00Z','live']]){
 assert.equal(launchStatus(Date.parse(date)),state)
}
assert.deepEqual(Object.values(offers).flat().map(([,n])=>price(n)),[5600,8400,14000,18900,21000,17500,28000,10500,17500,28000])
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
mkdirSync('qa',{recursive:true})
try{
 for(const width of [360,390,430,768,1024,1440,1920]){
 const height=width<500?810:width===768?1024:width===1920?1080:900
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:.65,reducedMotion:width===430?'reduce':'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(10000)
 if(width===360)await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args)}
 })
 await page.goto(server.resolvedUrls.local[0])
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(1850)
 const shot=part=>page.screenshot({path:'qa/'+part+'-'+width+'.png'})
 await shot('hero')
 if(width===360||width===430)assert(await page.locator('.object svg').isVisible())
 else await page.waitForSelector('canvas')
 assert(await page.locator('.actions a').first().evaluate(a=>a.getBoundingClientRect().bottom<=innerHeight+2),'CTA below fold at '+width)
 assert.match(await page.locator('.promo').innerText(),/30%/)
 if(width<=940){
  await page.locator('.hamburger').click()
  await page.locator('.mobileMenu a[href="#services"]').click()
  assert.equal(await page.locator('dialog[open]').count(),0)
 }
 await page.locator('.navcta').click()
 await page.waitForURL('**/#offers')
 await page.locator('.discount a').click()
 await page.waitForURL('**/#packages')
 await page.waitForTimeout(850)
 const jump=id=>page.evaluate(id=>document.querySelector(id).scrollIntoView({behavior:'instant'}),id)
 for(const [i,list] of Object.values(offers).entries()){
  await page.locator('.tabs button').nth(i).click()
  const rows=page.locator('article')
  assert.equal(await rows.count(),list.length)
  for(const [j,[name,n,detail]] of list.entries()){
   const row=rows.nth(j)
   assert.equal(await row.locator('p').innerText(),detail)
   assert.equal(await row.locator('del').innerText(),money(n))
   assert.equal(await row.locator('strong').innerText(),money(price(n)))
   const url=new URL(await row.locator('a').getAttribute('href'))
   assert.equal(url.pathname,'/919203285340')
   assert(url.searchParams.get('text').includes(name+' at '+money(price(n))))
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width)
 }
 await jump('.listing');await page.waitForTimeout(490);await shot('prices')
 await jump('#work');await page.waitForTimeout(800)
 const project=page.locator('.controls h3')
 const first=await project.innerText()
 await page.locator('.controls button').last().click()
 await page.waitForTimeout(750)
 assert.notEqual(await project.innerText(),first)
 await page.locator('.panel[data-current=true]').click()
 await page.waitForSelector('dialog[open]')
 await page.keyboard.press('Escape')
 await page.locator('.switch').click()
 assert.equal(await page.locator('.project').count(),12)
 await page.locator('.project').first().click()
 await page.keyboard.press('ArrowRight')
 assert.equal(await page.locator('.viewer img').getAttribute('alt'),'Kota London')
 await page.keyboard.press('Escape')
 await jump('#faq')
 await page.locator('summary').first().click()
 assert.equal(await page.locator('details[open]').count(),1)
 assert.equal(await page.locator('a[href^="tel:"]').getAttribute('href'),'tel:+919203285340')
 assert.equal(await page.locator('a[href^="mailto:"]').getAttribute('href'),'mailto:support@webnxt.co')
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await page.close()
 }
}finally{await browser.close();server.httpServer.close()}
