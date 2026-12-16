import {test,expect} from '@playwright/test'
const baseURL='http://127.0.0.1:3185'
test.use({baseURL})
test('COD stock contention, ownership and replay',async({request,playwright})=>{
 const other=await playwright.request.newContext({baseURL})
 const draft={items:[{id:6,qty:2}],city:'Dhaka',area:'Uttara',method:'Cash on delivery',assembly:false}
 const key=crypto.randomUUID()
 const call=(action:string,changes={},client=request)=>client.post('/api/preview',{headers:{origin:baseURL},data:{action,key,...draft,...changes}})
 const quote=await call('quote')
 expect(quote.status()).toBe(200)
 const expected=(await quote.json()).total*100
 expect((await call('order',{expected:1})).status()).toBe(409)
 expect((await call('order',{expected,method:'Card'})).status()).toBe(422)
 const keys=[key,crypto.randomUUID()]
 const attempts=await Promise.all(keys.map(k=>call('order',{expected,key:k})))
 const winner=keys[attempts.findIndex(r=>r.ok())]
 try{
 expect(attempts.map(r=>r.status()).sort()).toEqual([200,409])
 expect((await call('order',{expected,key:winner})).status()).toBe(200)
 expect((await call('cancel',{key:winner},other)).status()).toBe(403)
 expect((await call('quote')).status()).toBe(409)
 }finally{
 for(const k of keys)await call('cancel',{key:k})
 await other.dispose()
 }
 expect((await call('cancel',{key:winner})).status()).toBe(200)
 expect((await call('quote')).status()).toBe(200)
 expect((await call('quote',{items:[{id:6,qty:3}]})).status()).toBe(409)
})
