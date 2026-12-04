import {test} from 'node:test';
import assert from 'node:assert/strict';
// The production adapter is native ESM; keep the same shared tracking handler under test.
const {createProductionServer}=await import('../../server/production.mjs');

test('production adapter preserves validation and never fabricates tracking data',async()=>{
  const server=createProductionServer();await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  const address=server.address();assert.ok(address&&typeof address!=='string');const origin=`http://127.0.0.1:${address.port}`;
  try{
    const health=await fetch(origin+'/healthz');assert.equal(health.status,200);assert.deepEqual(await health.json(),{status:'ok'});
    const missing=await fetch(origin+'/missing');assert.equal(missing.status,404);
    const get=await fetch(origin+'/api/tracking');assert.equal(get.status,405);assert.equal(get.headers.get('allow'),'POST');
    const invalid=await fetch(origin+'/api/tracking',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"trackingNumber":""}'});assert.equal(invalid.status,422);
    const unconfigured=await fetch(origin+'/api/tracking',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"trackingNumber":"WOW-check"}'});assert.equal(unconfigured.status,503);assert.equal((await unconfigured.json()).error.code,'NOT_CONFIGURED');assert.equal(unconfigured.headers.get('cache-control'),'no-store');
    const large=await fetch(origin+'/api/tracking',{method:'POST',headers:{'Content-Type':'application/json'},body:'a'.repeat(5000)});assert.equal(large.status,413);assert.equal((await large.json()).error.code,'INVALID_INPUT');
  }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()))}
});
