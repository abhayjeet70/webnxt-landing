import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try {
 for(const width of [1440,800,390,320]){
 const page=await browser.newPage({viewport:{width,height:850},reducedMotion:width===390?'reduce':'no-preference'})
 page.on('pageerror',e=>console.log(e.message))
 await page.goto(server.resolvedUrls.local[0])
 await page.locator('.studioVisual').scrollIntoViewIfNeeded(); await page.waitForSelector('.studioVisual .rendered canvas',{timeout:20000})
 await page.locator('.menu button').click(); await page.locator('#links a').first().click(); await page.waitForSelector('canvas',{timeout:10000})
 await page.evaluate(()=>document.fonts.ready)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 for(const [i,count] of [2,3,2,3,2].entries()){
 await page.locator('.tabs button').nth(i).click()
 const links=await page.locator('.offersBoostCard a').evaluateAll(nodes=>nodes.map(n=>decodeURIComponent(n.href)))
 assert.equal(links.length,count)
 assert(links.every(l=>l.includes('wa.me/919203285340')&&l.includes('₹')))
 }
 assert.deepEqual(await page.locator('.offersBoostPrice').allInnerTexts().then(t=>t.map(x=>x.match(/₹[\d,]+/)[0])),['₹10,499','₹17,499'])
 await page.locator('summary').first().click()
 assert.equal(await page.locator('details[open]').count(),1)
 await page.locator('.ticks button').nth(1).click()
 await page.waitForSelector('.stage .rendered canvas',{timeout:20000})
 assert.match(await page.locator('.controls h3').innerText(),/shree sharda events/i)
 await page.keyboard.press('ArrowLeft')
 await page.locator('.panel[data-offset="0"]').click()
 assert.equal(await page.locator('.viewer img').getAttribute('alt'),'Sanctuary Architects')
 await page.keyboard.press('Escape')
 await page.locator('.switch').click()
 for(const [i,count] of [3,30,6,2,3].entries()){
 await page.locator('.workTabs button').nth(i).click()
 assert.equal(await page.locator('.project').count(),count)
 assert(await page.evaluate(()=>Promise.all([...document.querySelectorAll('.project img')].map(img=>{img.loading='eager';return img.decode()})).then(()=>true)))
 }
 await page.locator('.workTabs button').nth(1).click()
 await page.locator('.project').first().click()
 await page.keyboard.press('ArrowRight')
 assert.equal(await page.locator('.viewer img').getAttribute('alt'),'Shree Sharda Events')
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('dialog[open]').count(),0)
 await page.locator('.project').last().scrollIntoViewIfNeeded()
 await page.waitForFunction(()=>Array.from(document.images).every(img=>img.naturalWidth>0),null,{timeout:5000})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log(width,'passed')
 await page.close()
 }
 const fallback=await browser.newPage()
 await fallback.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(name,...args){
   return name.startsWith('webgl')?null:get.call(this,name,...args)
  }
 })
 await fallback.goto(server.resolvedUrls.local[0])
 await fallback.locator('.panel[data-offset="0"]').click()
 assert.equal(await fallback.locator('dialog[open]').count(),1)
 assert.equal(await fallback.locator('.world.rendered').count(),0)
 assert(await fallback.locator('.studioVisual img').first().isVisible())
 console.log('Fallback passed')
}finally{await browser.close();server.httpServer.close()}



