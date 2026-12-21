import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
globalThis.crypto ||= webcrypto;
const {default:worker,oauthHeader,seal,unseal}=await import('../worker/worker.mjs');
const env={FATSECRET_CONSUMER_KEY:'key',FATSECRET_CONSUMER_SECRET:'secret',
  SESSION_KEY:'a-test-session-key-with-more-than-32-characters',APP_URL:'https://example.com/Peak/'};

test('OAuth 1.0 signature matches reference example',async()=>{
  const h=await oauthHeader('GET','http://photos.example.net/photos?file=vacation.jpg&size=original',
    {FATSECRET_CONSUMER_KEY:'dpf43f3p2l4k3l03',FATSECRET_CONSUMER_SECRET:'kd94hf93k423kf44'},
    'nnch734d00sl2jdk','pfkkdhi9sl3r4s00',{}, {nonce:'kllo9940pd9333jh',timestamp:'1191242096'});
  assert.ok(h.includes('oauth_signature="tR3%2BTy81lMeYAr%2FFid0kMTYa%2FWM%3D"'));
});
test('sealed sessions reject tampering and wrong purposes',async()=>{
  const token=await seal({token:'abc',secret:'xyz'},env,'diary-session',60);
  assert.deepEqual(await unseal(token,env,'diary-session'),{token:'abc',secret:'xyz'});
  await assert.rejects(unseal(token,env,'oauth-state'));
  await assert.rejects(unseal(token+'x',env,'diary-session'));
});
test('OAuth flow and diary request with mocked upstream',async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=async(url,options)=>{
    assert.ok(options.headers.Authorization.startsWith('OAuth '));
    if(String(url).includes('request_token')) return new Response('oauth_token=req&oauth_token_secret=rs&oauth_callback_confirmed=true');
    if(String(url).includes('access_token')) return new Response('oauth_token=access&oauth_token_secret=as');
    return Response.json({food_entries:{food_entry:[{food_entry_id:'1',calories:'100'}]}});
  };
  try {
    const start=await worker.fetch(new Request('https://worker.example/oauth/start'),env);
    assert.equal(start.status,302);
    const cookie=start.headers.get('Set-Cookie').split(';')[0];
    const callback=await worker.fetch(new Request('https://worker.example/oauth/callback?oauth_token=req&oauth_verifier=v',{headers:{Cookie:cookie}}),env);
    assert.equal(callback.status,302);
    const session=new URL(callback.headers.get('Location')).hash.slice('#peak_session='.length);
    const req=new Request('https://worker.example/v1/diary?date=2026-12-22',{headers:{Origin:'https://example.com',Authorization:'Bearer '+session}});
    const result=await worker.fetch(req,env);
    assert.equal(result.status,200);
    assert.equal((await result.json()).entries[0].calories,'100');
    assert.equal((await worker.fetch(new Request('https://worker.example/v1/diary?date=2026-12-22',{headers:{Origin:'https://evil.example'}}),env)).status,403);
  } finally {globalThis.fetch=original;}
});
