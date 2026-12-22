import {dispatch,reply,read,write} from './store'
const path='staging/workspace.json'
export const load=()=>read<{rev:number,data:unknown}>(path,{rev:0,data:null})
export default dispatch({
 async GET(){return reply((await load()).value)},
 async POST(req){
 if(!req.headers.get('content-type')?.includes('application/json'))return reply({},415)
 const body=await req.text()
 if(Buffer.byteLength(body)>1600000)return reply({},413)
 const {rev,data}=JSON.parse(body)
 if(!Number.isInteger(rev)||rev<0||typeof data?.brand!=='string'||!['cards','products','research','ideas','metrics','notes'].every(k=>Array.isArray(data?.[k])))return reply({},400)
 const {value,etag}=await load()
 if(value.rev!==rev||!await write(path,{rev:rev+1,data},etag))return reply({},409)
 return reply({rev:rev+1})
 }
})
