import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const width of [1440,800,390,320]){
 const page=await browser.newPage({viewport:{width,height:850},reducedMotion:width===390?'reduce':'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 if(width===320)await page.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(name,...args){return name.startsWith('webgl')?null:get.call(this,name,...args)}
 })
 await page.goto(server.resolvedUrls.local[0])
 assert.match(await page.locator('h1').innerText(),/30%/)
 if(width>=800)await page.waitForSelector('.metal canvas')
 await page.locator('.actions a').first().click()
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.brand')).opacity>.98)
 for(const [i,n] of [2,3,2,3].entries()){
  await page.locator('.tabs button').nth(i).click()
  const links=await page.locator('article a').evaluateAll(nodes=>nodes.map(n=>decodeURIComponent(n.href)))
  assert.equal(links.length,n)
  assert(links.every(l=>l.includes('wa.me/919203285340')&&l.includes('₹')))
 }
 await page.evaluate(()=>document.querySelector('#work').scrollIntoView({behavior:'instant'}))
 await page.waitForTimeout(800)
 if(width!==390){
  await page.evaluate(()=>scrollBy({top:670,behavior:'instant'}))
  await page.waitForTimeout(800)
  assert.notEqual(await page.locator('.controls h3').innerText(),'Shree Sharda Events')
 }
 const title=await page.locator('.controls h3').innerText()
 await page.locator('.controls button').last().click()
 assert.notEqual(await page.locator('.controls h3').innerText(),title)
 await page.waitForTimeout(750)
 await page.locator('.panel[data-current=true]').click()
 assert.equal(await page.locator('dialog[open]').count(),1)
 await page.keyboard.press('Escape')
 await page.locator('.switch').click()
 assert.equal(await page.locator('.project').count(),12)
 await page.locator('.project').first().click()
 await page.keyboard.press('ArrowRight')
 assert.equal(await page.locator('.viewer img').getAttribute('alt'),'Kota London')
 await page.keyboard.press('Escape')
 await page.locator('summary').first().click()
 assert.equal(await page.locator('details[open]').count(),1)
 assert(await page.evaluate(()=>Array.from(document.images).every(img=>img.naturalWidth>0)&&document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await page.close()
 }
}finally{await browser.close();server.httpServer.close()}
