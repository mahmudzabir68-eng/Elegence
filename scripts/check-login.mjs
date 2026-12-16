import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({baseURL:'https://elegence.web.app'})
 page.on('pageerror',e=>console.log(e.message))
 page.on('response',r=>{if(r.status()>=400)console.log(new URL(r.url()).pathname,r.status())})
 const response=await page.goto('/admin')
 assert.equal(response.status(),200)
 await page.locator('#login').waitFor({timeout:20000})
 assert.equal(await page.locator('#manage').isVisible(),false)
 console.log(await page.locator('#status').innerText())
 const popupPromise=page.waitForEvent('popup')
 await page.locator('#login').click()
 const popup=await popupPromise
 try{
 await popup.waitForURL('https://accounts.google.com/**',{timeout:20000,waitUntil:'commit'})
 console.log('Google sign-in reached')
 }catch(err){
 console.log(await page.locator('#status').innerText())
 if(!popup.isClosed())console.log((await popup.locator('body').innerText()).slice(0,200))
 throw Error('Google sign-in not reached')
 }
 await popup.close()
 await page.goto('/catalogue')
 await page.waitForSelector('html[data-ready]')
 assert.equal(await page.locator('#notice').innerText(),'')
 console.log('Live products',await page.locator('article').count())
 const version=await page.evaluate(async()=>{const live=await import('/live.js');return (await live.readVersion(0)).tag})
 assert.ok(version)
 console.log('Browser database access verified')
}finally{await browser.close()}
