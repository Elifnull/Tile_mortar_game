import { getStore } from '@netlify/blobs';
import { createHandler } from '../lib/leaderboard.mjs';
export default createHandler(()=>getStore({name:'tek-mortar-v17',consistency:'strong'}));
export const config={path:'/api/runs',rateLimit:{windowLimit:30,windowSize:60,aggregateBy:['ip','domain']}};
