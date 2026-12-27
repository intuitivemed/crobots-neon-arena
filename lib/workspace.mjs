import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { compile } from '../public/simulation.js';
const COOKIE='__Host-neon_session', AGE=7*24*60*60, MAX_ROBOTS=24;
const tokenPattern=/^neon_[A-Za-z0-9_-]{43}$/;
const idPattern=/^[0-9a-f]{64}$/;
const robotIdPattern=/^[0-9a-f-]{36}$/;
const keyId=key=>createHash('sha256').update(key,'utf8').digest('hex');
const accountPath=id=>`workspaces/${id}/library.json`;
function json(data,status=200,cookie){const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};if(cookie)headers['Set-Cookie']=cookie;return Response.json(data,{status,headers});}
const cookieFor=(value,age=AGE)=>`${COOKIE}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;
function getCookie(req){return (req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';}
function clean(robot){return {id:robot.id,name:robot.name,code:robot.code,description:robot.description,createdAt:robot.createdAt,updatedAt:robot.updatedAt};}
export function createWorkspaceHandler(store,sessionSecret){
 if(typeof sessionSecret!=='string'||sessionSecret.length<32)throw new Error('Workspace configuration unavailable');
 const secret=new TextEncoder().encode(sessionSecret);
 async function sign(id){return new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject(id).setIssuer('neon-league').setAudience('workspace').setIssuedAt().setExpirationTime('7d').sign(secret);}
 async function session(req){try{const {payload}=await jwtVerify(getCookie(req),secret,{algorithms:['HS256'],issuer:'neon-league',audience:'workspace'});return typeof payload.sub==='string'&&idPattern.test(payload.sub)?payload.sub:null;}catch{return null;}}
 const publicAccount=(account)=>({signedIn:true,displayName:account.displayName,robots:account.robots.map(clean),limit:MAX_ROBOTS});
 return async function handle(req){
  try{
   if(req.method==='GET'){
    const id=await session(req);if(!id)return json({signedIn:false});
    const record=await store.read(accountPath(id));if(!record)return json({signedIn:false},200,cookieFor('',0));
    return json(publicAccount(record.data));
   }
   if(req.method!=='POST')return json({error:'Method not allowed'},405);
   if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Same-origin request required'},403);
   if(!req.headers.get('content-type')?.includes('application/json'))return json({error:'JSON required'},415);
   if(Number(req.headers.get('content-length')||0)>100000)return json({error:'Request too large'},413);
   const raw=await req.text();if(raw.length>100000)return json({error:'Request too large'},413);
   let body;try{body=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
   if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Invalid request'},400);
   if(body.action==='create'){
    const displayName=typeof body.displayName==='string'?body.displayName.trim().slice(0,40):'';
    if(!displayName)return json({error:'Enter a display name'},400);
    const key='neon_'+randomBytes(32).toString('base64url'),id=keyId(key);
    const data={displayName,createdAt:new Date().toISOString(),robots:[]};
    await store.create(accountPath(id),data);
    return json({...publicAccount(data),accessKey:key},201,cookieFor(await sign(id)));
   }
   if(body.action==='signin'){
    if(typeof body.key!=='string'||!tokenPattern.test(body.key))return json({error:'Invalid access key'},401);
    const id=keyId(body.key),record=await store.read(accountPath(id));
    if(!record)return json({error:'Invalid access key'},401);
    return json(publicAccount(record.data),200,cookieFor(await sign(id)));
   }
   if(body.action==='logout')return json({signedIn:false},200,cookieFor('',0));
   const id=await session(req);if(!id)return json({error:'Sign in first'},401);
   const path=accountPath(id),record=await store.read(path);if(!record)return json({error:'Sign in first'},401);
   const data=record.data;
   if(body.action==='save'){
    const name=typeof body.name==='string'?body.name.trim():'';
    if(!name||name.length>18||typeof body.code!=='string'||!body.code.trim()||body.code.length>24000)return json({error:'Robot name must be 1–18 characters; code must be 1–24,000 characters.'},400);
    if(typeof body.description!=='string'||body.description.length>500)return json({error:'Description must be at most 500 characters.'},400);
    try{compile(body.code)}catch(err){return json({error:'Program did not compile: '+String(err.message||err).slice(0,200)},400)}
    let robot;
    if(body.id){if(typeof body.id!=='string'||!robotIdPattern.test(body.id))return json({error:'Invalid robot ID'},400);robot=data.robots.find(x=>x.id===body.id);if(!robot)return json({error:'Robot not found in your workspace'},404);}
    else{if(data.robots.length>=MAX_ROBOTS)return json({error:'Workspace limit reached. Export or delete an older robot first.'},409);robot={id:randomUUID(),createdAt:new Date().toISOString()};data.robots.push(robot);}
    Object.assign(robot,{name,code:body.code,description:body.description,updatedAt:new Date().toISOString()});
    await store.replace(path,data,record.etag);return json({...publicAccount(data),savedId:robot.id});
   }
   if(body.action==='delete'){
    if(typeof body.id!=='string'||!robotIdPattern.test(body.id))return json({error:'Invalid robot ID'},400);
    if(!data.robots.some(x=>x.id===body.id))return json({error:'Robot not found in your workspace'},404);
    data.robots=data.robots.filter(x=>x.id!==body.id);await store.replace(path,data,record.etag);return json(publicAccount(data));
   }
   if(body.action==='deleteWorkspace'){
    if(typeof body.key!=='string'||!tokenPattern.test(body.key)||keyId(body.key)!==id||body.confirm!==true)return json({error:'Enter your access key and confirm to delete this workspace.'},403);
    await store.remove(path,record.etag);return json({signedIn:false},200,cookieFor('',0));
   }
   return json({error:'Unknown action'},400);
  }catch(err){if(err?.name==='BlobPreconditionFailedError')return json({error:'Workspace changed in another tab. Reload your library and try again.'},409);return json({error:'Workspace service temporarily unavailable. Your local arena is still usable.'},503);}
 };
}
