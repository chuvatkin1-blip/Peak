const enc = new TextEncoder();
const dec = new TextDecoder();
const requestToken = 'https://authentication.fatsecret.com/oauth/request_token';
const accessToken = 'https://authentication.fatsecret.com/oauth/access_token';
const diary = 'https://platform.fatsecret.com/rest/food-entries/v2';
const pct = s => encodeURIComponent(String(s)).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const b64 = bytes => btoa(Array.from(bytes, x => String.fromCharCode(x)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
const random = () => b64(crypto.getRandomValues(new Uint8Array(18)));

export async function oauthHeader(method, url, env, token = '', secret = '', extra = {}, fixed = {}) {
  const u = new URL(url);
  const oauth = {
    oauth_consumer_key: env.FATSECRET_CONSUMER_KEY,
    oauth_nonce: fixed.nonce || random(),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: fixed.timestamp || String(Math.floor(Date.now()/1000)),
    oauth_version: '1.0', ...extra
  };
  if (token) oauth.oauth_token = token;
  const pairs = [...u.searchParams.entries(), ...Object.entries(oauth)]
    .map(([k,v]) => [pct(k),pct(v)])
    .sort((a,b) => a[0]<b[0]?-1:a[0]>b[0]?1:a[1]<b[1]?-1:a[1]>b[1]?1:0);
  const normalized = pairs.map(([k,v]) => k+'='+v).join('&');
  const base = [method.toUpperCase(),pct(u.origin+u.pathname),pct(normalized)].join('&');
  const key = await crypto.subtle.importKey('raw',enc.encode(pct(env.FATSECRET_CONSUMER_SECRET)+'&'+pct(secret)),{name:'HMAC',hash:'SHA-1'},false,['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(base)));
  oauth.oauth_signature = btoa(Array.from(sig,x=>String.fromCharCode(x)).join(''));
  return 'OAuth '+Object.entries(oauth).map(([k,v])=>pct(k)+'="'+pct(v)+'"').join(', ');
}
async function keyFor(env) {
  if (!env.SESSION_KEY || env.SESSION_KEY.length < 32) throw Error('configuration');
  const hash = await crypto.subtle.digest('SHA-256',enc.encode(env.SESSION_KEY));
  return crypto.subtle.importKey('raw',hash,'AES-GCM',false,['encrypt','decrypt']);
}
export async function seal(value, env, purpose, ttl) {
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const payload=enc.encode(JSON.stringify({value,exp:Math.floor(Date.now()/1000)+ttl}));
  const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(purpose)},await keyFor(env),payload));
  return b64(iv)+'.'+b64(ciphertext);
}
export async function unseal(blob, env, purpose) {
  if (typeof blob!=='string' || blob.length>4000) throw Error('invalid session');
  const parts=blob.split('.');
  if(parts.length!==2) throw Error('invalid session');
  const payload=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(parts[0]),additionalData:enc.encode(purpose)},await keyFor(env),unb64(parts[1]));
  const obj=JSON.parse(dec.decode(payload));
  if(!obj.exp || obj.exp<Math.floor(Date.now()/1000)) throw Error('expired');
  return obj.value;
}
function appUrl(env) {
  const u=new URL(env.APP_URL);
  if(u.protocol!=='https:' || u.username || u.password || u.search || u.hash) throw Error('configuration');
  return u.href;
}
function response(body,status=200,headers={}) {
  return new Response(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
}
function json(body,status,headers) {
  return response(JSON.stringify(body),status,{'Content-Type':'application/json; charset=utf-8',...headers});
}
async function signedFetch(method,url,env,token='',secret='',extra={}) {
  const authorization=await oauthHeader(method,url,env,token,secret,extra);
  const params=authorization.slice(6).split(', ').map(p=>p.replace(/="([^"]*)"$/,'=$1')).join('&');
  const target=method==='GET'?url+(url.includes('?')?'&':'?')+params:url;
  const options=method==='POST'?{method,headers:{'Content-Type':'application/x-www-form-urlencoded',Accept:'application/json, application/x-www-form-urlencoded'},body:params,redirect:'manual'}:{method,headers:{Accept:'application/json, application/x-www-form-urlencoded'},redirect:'manual'};
  const r=await fetch(target,options);
  if(!r.ok) throw Error('upstream');
  return r;
}
function cookie(value,age) {
  return '__Host-peak_oauth='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
}
function parseToken(text) {
  const p=new URLSearchParams(text), token=p.get('oauth_token'), secret=p.get('oauth_token_secret');
  if(!token || !secret) throw Error('upstream');
  return {token,secret};
}
export default {
  async fetch(req,env) {
    const url=new URL(req.url);
    try {
      const target=appUrl(env), origin=new URL(target).origin;
      if(!env.FATSECRET_CONSUMER_KEY || !env.FATSECRET_CONSUMER_SECRET || !env.SESSION_KEY) throw Error('configuration');
      const cors={'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Authorization','Access-Control-Max-Age':'600'};
      if(url.pathname==='/oauth/start' && req.method==='GET') {
        const r=await signedFetch('POST',requestToken,env,'','',{oauth_callback:new URL(target).origin+'/oauth/callback'});
        const t=parseToken(await r.text());
        const state=await seal(t,env,'oauth-state',600);
        return response(null,302,{Location:'https://authentication.fatsecret.com/oauth/authorize?oauth_token='+pct(t.token),'Set-Cookie':cookie(state,600),'Referrer-Policy':'no-referrer'});
      }
      if(url.pathname==='/oauth/callback' && req.method==='GET') {
        const raw=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('__Host-peak_oauth='));
        if(!raw) throw Error('invalid session');
        const state=await unseal(raw.slice('__Host-peak_oauth='.length),env,'oauth-state');
        const verifier=url.searchParams.get('oauth_verifier');
        if(!verifier || url.searchParams.get('oauth_token')!==state.token) throw Error('invalid session');
        const r=await signedFetch('GET',accessToken,env,state.token,state.secret,{oauth_verifier:verifier});
        const access=parseToken(await r.text());
        const session=await seal(access,env,'diary-session',30*86400);
        return response(null,302,{Location:target+'#peak_session='+encodeURIComponent(session),'Set-Cookie':cookie('',0),'Referrer-Policy':'no-referrer'});
      }
      if(url.pathname==='/v1/health') {
        const healthCors={'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600'};
        if(req.headers.get('Origin') && req.headers.get('Origin')!==origin) return json({error:'origin'},403);
        if(req.method==='OPTIONS') return response(null,204,healthCors);
        const auth=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
        if(!env.HEALTH_SYNC_TOKEN || auth.length<32 || auth!==env.HEALTH_SYNC_TOKEN) return json({error:'unauthorized'},401,healthCors);
        if(!env.HEALTH_SYNC) return json({error:'storage_not_configured'},503,healthCors);
        const validDate=d=>/^\\d{4}-\\d{2}-\\d{2}$/.test(d||'') && Number.isFinite(Date.parse(d+'T00:00:00Z')) && new Date(Date.parse(d+'T00:00:00Z')).toISOString().slice(0,10)===d;
        if(req.method==='GET') {
          const date=url.searchParams.get('date');
          if(!validDate(date)) return json({error:'date'},400,healthCors);
          const record=await env.HEALTH_SYNC.get(date,'json');
          return json({record:record||null},200,healthCors);
        }
        if(req.method==='POST') {
          const length=Number(req.headers.get('Content-Length')||0);
          if(length>4096) return json({error:'too_large'},413,healthCors);
          let body; try {body=await req.json();} catch {return json({error:'json'},400,healthCors);}
          if(!body || !validDate(body.date)) return json({error:'date'},400,healthCors);
          const record={date:body.date};
          for(const key of ['active','resting','steps','sleepHours']) {
            const v=body[key];
            if(v===null || v===undefined || v==='') continue;
            if(typeof v!=='number' || !Number.isFinite(v) || v<0) return json({error:'value'},400,healthCors);
            if(key==='sleepHours' && v>24) return json({error:'sleep'},400,healthCors);
            if(key==='steps' && !Number.isInteger(v)) return json({error:'steps'},400,healthCors);
            record[key]=v;
          }
          if(record.active===undefined || record.resting===undefined || record.steps===undefined) return json({error:'missing_fields'},400,healthCors);
          record.total=record.active+record.resting;
          record.updatedAt=new Date().toISOString();
          await env.HEALTH_SYNC.put(body.date,JSON.stringify(record),{expirationTtl:60*60*24*400});
          return json({ok:true,record},200,healthCors);
        }
        return json({error:'method'},405,healthCors);
      }
      if(url.pathname==='/v1/diary') {
        if(req.headers.get('Origin')!==origin) return json({error:'origin'},403);
        if(req.method==='OPTIONS') return response(null,204,cors);
        if(req.method!=='GET') return json({error:'method'},405,cors);
        const auth=req.headers.get('Authorization')||'';
        let session;
        try { session=await unseal(auth.replace(/^Bearer /,''),env,'diary-session'); }
        catch {return json({error:'session'},401,cors);}
        const date=url.searchParams.get('date');
        if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')) return json({error:'date'},400,cors);
        const ms=Date.parse(date+'T00:00:00Z');
        if(!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10)!==date) return json({error:'date'},400,cors);
        const upstream=new URL(diary);
        upstream.searchParams.set('date',String(Math.floor(ms/86400000)));
        upstream.searchParams.set('format','json');
        const r=await signedFetch('GET',upstream.href,env,session.token,session.secret);
        const body=await r.json();
        if(body.error) return json({error:'fatsecret',code:body.error.code},502,cors);
        const entries=body.food_entries?.food_entry||[];
        return json({entries:Array.isArray(entries)?entries:[entries]},200,cors);
      }
      return response('PEAK FatSecret service',404);
    } catch {
      let cors={};
      try {const origin=new URL(appUrl(env)).origin;if(req.headers.get('Origin')===origin) cors={'Access-Control-Allow-Origin':origin,'Vary':'Origin'};} catch {}
      return json({error:'Не удалось выполнить запрос. Проверьте настройку сервера и повторите вход.'},502,cors);
    }
  }
};
