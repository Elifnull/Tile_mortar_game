import { getStore } from '@netlify/blobs';
import { createHandler } from '../lib/leaderboard.mjs';
export default createHandler(()=>getStore({name:'tek-mortar-v17',consistency:'strong'}));
export const config={path:'/api/scores',rateLimit:{windowLimit:90,windowSize:60,aggregateBy:['ip','domain']}};
