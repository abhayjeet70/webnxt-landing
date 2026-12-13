import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1'}})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1080,height:720},deviceScaleFactor:.48})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))})
 await p.goto(server.resolvedUrls.local[0])
 await p.waitForSelector('.guide',{timeout:60000})
 await p.locator('.audio').click()
 assert.equal(await p.locator('.audio').getAttribute('aria-pressed'),'true')
 await p.locator('.audio').click()
 await p.getByText('Skip intro').click()
 await p.waitForSelector('[data-stage="1"]',{timeout:60000})
 await p.mouse.wheel(0,620)
 await p.waitForTimeout(700)
 await p.locator('.toggle').click()
 await p.getByText('Career city',{exact:true}).click()
 await p.waitForSelector('[data-stage="5"]')
 await p.waitForTimeout(800)
 await p.mouse.move(490,355);await p.mouse.down();await p.mouse.move(600,355,{steps:4});await p.mouse.up()
 assert.deepEqual(errors,[])
 console.log('Normal motion, audio toggle, chapter jump and map drag passed')
 await p.close()
 const f=await b.newPage()
 await f.addInitScript(()=>{
  const orig=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:orig.call(this,type,...args)}
 })
 await f.goto(server.resolvedUrls.local[0])
 await f.locator('.fallback a').click()
 await f.waitForSelector('#offers')
 console.log('Story fallback passed')
}finally{await b.close();server.httpServer.close()}
