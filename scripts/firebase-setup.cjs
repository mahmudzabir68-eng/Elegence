const auth=require('firebase-tools/lib/auth')
const {Client}=require('firebase-tools/lib/apiv2')
const {requireAuth}=require('firebase-tools/lib/requireAuth')
const project='gen-lang-client-0417244052'
const owner='islamzunaed120@gmail.com'
const options={project,nonInteractive:true}
const account=auth.selectAccount(owner,process.cwd())
if(account?.user.email!==owner)throw Error('Account missing')
auth.setActiveAccount(options,account)
const db=require('firebase-tools/lib/management/database')
const identity=new Client({urlPrefix:'https://identitytoolkit.googleapis.com',apiVersion:'v2',auth:true})
const path='/projects/'+project
async function main(){
await requireAuth(options)
const config=(await identity.get(path+'/config')).body
const domain='elegence.web.app'
if(process.argv.includes('--configure')&&!config.authorizedDomains.includes(domain)){
 await identity.patch(path+'/config',{authorizedDomains:[...config.authorizedDomains,domain]},{queryParams:{updateMask:'authorizedDomains'}})
}
console.log('Domain enabled:',(await identity.get(path+'/config')).body.authorizedDomains.includes(domain))
const providers=(await identity.get(path+'/defaultSupportedIdpConfigs')).body
console.log(providers.defaultSupportedIdpConfigs?.map(x=>[x.name,x.enabled]))
}
async function inspect(){
await requireAuth(options)
const instances=await db.listDatabaseInstances(project,'-')
if(process.argv.includes('--configure')&&!instances.length){
 console.log(await db.createInstance(project,project+'-default-rtdb','asia-southeast1',db.DatabaseInstanceType.DEFAULT_DATABASE))
}else console.log(instances)
}
Promise.allSettled([main(),inspect()]).then(rs=>rs.forEach(r=>{if(r.reason)console.log(r.reason.message,r.reason.original?.message)}))
