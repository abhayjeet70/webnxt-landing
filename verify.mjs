import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
 for(const width of [1440,800,390,320]){
 const page=await browser.newPage({viewport:{width,height:850},reducedMotion:width===390?'reduce':'no-preference'})
 page.on('pageerror',e=>console.log(e.message))
 await page.goto(server.resolvedUrls.local[0])
 await page.locator('.menu button').click(); await page.locator('#links a').first().click(); await page.waitForSelector('canvas',{timeout:10000})
 await page.evaluate(()=>document.fonts.ready)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 for(const [i,count] of [2,3,2,3].entries()){
 await page.locator('.tabs button').nth(i).click()
 const links=await page.locator('article a').evaluateAll(nodes=>nodes.map(n=>decodeURIComponent(n.href)))
 assert.equal(links.length,count)
 assert(links.every(l=>l.includes('wa.me/919203285340')&&l.includes('₹')))
 }
 await page.locator('summary').first().click()
 assert.equal(await page.locator('details[open]').count(),1)
 await page.locator('.controls button').last().click()
 assert.equal(await page.locator('.controls h3').innerText().then(t=>t.toLowerCase()),'kota london')
 await page.keyboard.press('ArrowLeft')
 await page.locator('.panel[data-offset="0"]').click()
 assert.equal(await page.locator('.viewer img').getAttribute('alt'),'Shree Sharda Events')
 await page.keyboard.press('Escape')
 await page.locator('.switch').click()
 assert.equal(await page.locator('.project').count(),6)
 await page.locator('.project').first().click()
 await page.keyboard.press('ArrowRight')
 assert.equal(await page.locator('.viewer img').getAttribute('alt'),'Kota London')
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('dialog[open]').count(),0)
 await page.locator('.project').last().scrollIntoViewIfNeeded()
 await page.waitForFunction(()=>Array.from(document.images).every(img=>img.naturalWidth>0),null,{timeout:5000})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log(width,'passed')
 await page.close()
 }
}finally{await browser.close();server.httpServer.close()}


