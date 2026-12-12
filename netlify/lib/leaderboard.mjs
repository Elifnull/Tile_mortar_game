import { randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
const TTL=86400000, MAX_USED=10000, KEEP=100;
const reply=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const err=(status,error)=>reply(status,{error});
const sign=(key,payload)=>createHmac('sha256',key).update(payload).digest('base64url');
async function secret(store){
  let key=await store.get('signing-key');
  if(key)return key;
  const proposed=randomBytes(32).toString('hex');
  const result=await store.set('signing-key',proposed,{onlyIfNew:true});
  key=result.modified?proposed:await store.get('signing-key');
  if(!key)throw Error('Signing key unavailable');
  return key;
}
function unpack(token,key,now){
  if(typeof token!=='string'||token.length>256)return null;
  const parts=token.split('.');if(parts.length!==2)return null;
  const [payload,sig]=parts,expected=sign(key,payload);
  if(!/^[A-Za-z0-9_-]{43}$/.test(sig)||!timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))return null;
  try{const p=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));return /^[a-f0-9]{32}$/.test(p.id)&&Number.isSafeInteger(p.t)&&p.t<=now&&now-p.t<=TTL?p:null;}catch{return null;}
}
async function body(req){
  if((req.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()!=='application/json')throw Object.assign(Error('JSON required'),{status:415});
  if(Number(req.headers.get('content-length'))>2048)throw Object.assign(Error('Request too large'),{status:413});
  const raw=await req.text();if(Buffer.byteLength(raw)>2048)throw Object.assign(Error('Request too large'),{status:413});
  let data;try{data=JSON.parse(raw)}catch{throw Object.assign(Error('Invalid JSON'),{status:400})}
  if(!data||typeof data!=='object'||Array.isArray(data))throw Object.assign(Error('Invalid request'),{status:400});return data;
}
export function createHandler(storeFactory,clock=Date.now){return async function handler(req){
  try{
    const url=new URL(req.url),path=url.pathname.replace(/\/$/,'');
    if(path!=='/api/runs'&&path!=='/api/scores')return err(404,'Not found');
    const store=storeFactory();
    if(req.method==='GET'&&path==='/api/scores'){
      const board=await store.get('board',{type:'json'});
      return reply(200,{scores:(board?.scores||[]).slice(0,20).map(({name,score,level,streak})=>({name,score,level,streak}))});
    }
    if(req.method!=='POST')return err(405,'Method not allowed');
    const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site');
    if((origin&&origin!==url.origin)||(site&&!['same-origin','none'].includes(site)))return err(403,'Origin not allowed');
    const data=await body(req),now=clock();
    if(path==='/api/runs'){
      const key=await secret(store),payload=Buffer.from(JSON.stringify({id:randomBytes(16).toString('hex'),t:now})).toString('base64url');
      return reply(201,{token:payload+'.'+sign(key,payload)});
    }
    const {score,level,streak}=data,name=typeof data.name==='string'?data.name.trim():'';
    if(!/^[\p{L}\p{N} _.-]{2,20}$/u.test(name))return err(400,'Invalid nickname');
    if(![score,level,streak].every(Number.isSafeInteger)||score<0||score>100000||level<1||level>6||streak<0||streak>score||score<40*(level-1))return err(400,'Invalid score');
    const token=unpack(data.token,await secret(store),now);if(!token)return err(409,'Run expired or invalid');
    if(score>Math.floor((now-token.t)/450)+4)return err(400,'Score exceeds time limit');
    // Single conditional write records both token use and ranking. No lost updates on concurrent submissions.
    for(let i=0;i<8;i++){
      const entry=await store.getWithMetadata('board',{type:'json'}),board=entry?.data||{scores:[],used:{}};
      if(Object.hasOwn(board.used,token.id))return err(409,'Run already submitted');
      const used=Object.fromEntries(Object.entries(board.used).filter(([,t])=>now-t<=TTL));
      if(Object.keys(used).length>=MAX_USED)return err(503,'Leaderboard busy. Try again later.');
      used[token.id]=token.t;
      const scores=[...board.scores,{id:token.id,name,score,level,streak,created:now}].sort((a,b)=>b.score-a.score||b.streak-a.streak||a.created-b.created||a.id.localeCompare(b.id)).slice(0,KEEP);
      const result=await store.setJSON('board',{scores,used},entry?{onlyIfMatch:entry.etag}:{onlyIfNew:true});
      if(result.modified)return reply(201,{ok:true});
      await new Promise(r=>setTimeout(r,15*(i+1)));
    }
    return err(503,'Leaderboard busy. Try again.');
  }catch(e){if(e.status)return err(e.status,e.message);console.error('Leaderboard storage failure',e.name);return err(503,'Online leaderboard temporarily unavailable.');}
};}
