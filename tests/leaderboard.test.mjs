import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from '../netlify/lib/leaderboard.mjs';
class MemoryStore{
  map=new Map();version=0;
  async get(k){return structuredClone(this.map.get(k)?.data??null)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async set(k,data,opt={}){const old=this.map.get(k);if((opt.onlyIfNew&&old)||(opt.onlyIfMatch&&old?.etag!==opt.onlyIfMatch))return{modified:false};this.map.set(k,{data:structuredClone(data),etag:String(++this.version)});return{modified:true};}
  async setJSON(...a){return this.set(...a)}
}
const request=(path,data,origin='https://game.example')=>new Request('https://game.example/api/'+path,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(data)});
function fixture(){let now=1000000;const store=new MemoryStore(),handler=createHandler(()=>store,()=>now);return{handler,advance:n=>now+=n,store};}
async function token(h){const r=await h(request('runs',{}));assert.equal(r.status,201);return(await r.json()).token;}
const entry=(token,score=10,name='Tile Ace')=>({token,score,name,level:1,streak:score});
test('empty, submit, sort, no private fields',async()=>{const{handler:h,advance}=fixture();assert.deepEqual(await(await h(request('scores'))).json(),{scores:[]});const a=await token(h),b=await token(h);advance(20000);assert.equal((await h(request('scores',entry(a,10)))).status,201);assert.equal((await h(request('scores',entry(b,20,'Pro')))).status,201);assert.deepEqual((await(await h(request('scores'))).json()).scores,[{name:'Pro',score:20,level:1,streak:20},{name:'Tile Ace',score:10,level:1,streak:10}]);});
test('reject duplicate concurrent submissions and preserve concurrent distinct scores',async()=>{const{handler:h,advance}=fixture(),a=await token(h),b=await token(h);advance(20000);const results=await Promise.all([h(request('scores',entry(a))),h(request('scores',entry(a))),h(request('scores',entry(b,11)))]);assert.deepEqual(results.map(r=>r.status).sort(),[201,201,409]);assert.equal((await(await h(request('scores'))).json()).scores.length,2);});
test('validation, expiry, forged token, time plausibility, origin',async()=>{const{handler:h,advance}=fixture(),a=await token(h);assert.equal((await h(request('scores',entry(a,1000)))).status,400);assert.equal((await h(request('scores',entry(a,1,'<script>')))).status,400);assert.equal((await h(request('scores',{...entry(a,1),level:6}))).status,400);assert.equal((await h(request('scores',entry(a,1),'https://evil.example'))).status,403);assert.equal((await h(request('scores',entry(a+'x',1)))).status,409);advance(86400001);assert.equal((await h(request('scores',entry(a,1)))).status,409);});
test('ranking limited to 20 and retention bounded',async()=>{const{handler:h,advance,store}=fixture();const tokens=[];for(let i=0;i<105;i++)tokens.push(await token(h));advance(100000);for(let i=0;i<105;i++)assert.equal((await h(request('scores',entry(tokens[i],i)))).status,201);const board=(await(await h(request('scores'))).json()).scores;assert.equal(board.length,20);assert.equal(board[0].score,104);assert.equal((await store.get('board')).scores.length,100);});
