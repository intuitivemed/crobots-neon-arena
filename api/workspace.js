import { get, put, del } from '@vercel/blob';
import { createWorkspaceHandler } from '../lib/workspace.mjs';
const store={
 async read(path){const r=await get(path,{access:'private',useCache:false});if(!r||r.statusCode!==200)return null;return {data:await new Response(r.stream).json(),etag:r.blob.etag};},
 async create(path,data){return put(path,JSON.stringify(data),{access:'private',addRandomSuffix:false,contentType:'application/json',cacheControlMaxAge:60});},
 async replace(path,data,etag){return put(path,JSON.stringify(data),{access:'private',addRandomSuffix:false,allowOverwrite:true,ifMatch:etag,contentType:'application/json',cacheControlMaxAge:60});},
 async remove(path,etag){return del(path,{ifMatch:etag});}
};
export default {async fetch(req){try{return await createWorkspaceHandler(store,process.env.LEAGUE_SESSION_SECRET)(req);}catch{return Response.json({error:'Workspace configuration unavailable'},{status:503,headers:{'Cache-Control':'no-store'}});}}};
