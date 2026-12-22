(() => {
  const configKey='peak-worker-url', sessionKey='peak-fatsecret-session';
  const defaultWorker='https://peak-fatsecret.chuvatkin1.workers.dev';
  const status=document.getElementById('fatsecretStatus');
  const settings=document.getElementById('settings');
  const card=document.createElement('div');
  card.className='card';
  card.innerHTML='<h2>Сервер FatSecret</h2><p class="note">Укажи адрес настроенного Cloudflare Worker. Ключи API хранятся на сервере.</p><label>Адрес HTTPS</label><input id="workerUrl" type="url" placeholder="https://peak-api.example.workers.dev"><button class="secondary wide" style="margin-top:10px" id="saveWorker">Сохранить адрес</button>';
  settings.prepend(card);
  const input=document.getElementById('workerUrl');
  input.value=localStorage.getItem(configKey)||defaultWorker;
  const controls=document.createElement('div');
  controls.innerHTML='<button class="primary wide" id="connectFs">Подключить FatSecret</button><button class="secondary wide" style="margin-top:8px" id="syncFs">Загрузить питание за сегодня</button><button class="secondary wide" style="margin-top:8px" id="disconnectFs">Отключить</button>';
  status.parentElement.parentElement.append(controls);
  const worker=()=>localStorage.getItem(configKey)||defaultWorker;
  const session=()=>localStorage.getItem(sessionKey)||'';
  function update(message) {
    status.textContent=message||(session()?'Аккаунт подключён':worker()?'Готово к подключению':'Сервер пока не настроен');
    document.getElementById('syncFs').disabled=!session();
    document.getElementById('disconnectFs').style.display=session()?'':'none';
  }
  document.getElementById('saveWorker').onclick=()=>{
    try {
      const u=new URL(input.value.trim());
      if(u.protocol!=='https:' || u.username || u.password || u.search || u.hash || u.pathname!=='/') throw Error();
      if(worker()!==u.origin) localStorage.removeItem(sessionKey);
      localStorage.setItem(configKey,u.origin); input.value=u.origin; update('Адрес сохранён');
    } catch {update('Укажи полный HTTPS-адрес сервера без пути');}
  };
  document.getElementById('connectFs').onclick=()=>{
    if(!worker()) {showPage('settings'); return;}
    location.assign(worker()+'/oauth/start');
  };
  document.getElementById('disconnectFs').onclick=()=>{
    localStorage.removeItem(sessionKey); update('Аккаунт отключён');
  };
  const number=v=>v==null||v===''?null:Number.isFinite(Number(v))?Math.max(0,Number(v)):null;
  document.getElementById('syncFs').onclick=async()=>{
    if(!worker() || !session()) return;
    update('Загрузка…');
    try {
      const r=await fetch(worker()+'/v1/diary?date='+todayKey(),{headers:{Authorization:'Bearer '+session()},cache:'no-store'});
      if(r.status===401) {localStorage.removeItem(sessionKey);update('Войди в FatSecret заново');return;}
      if(!r.ok) throw Error();
      const body=await r.json();
      if(!Array.isArray(body.entries)) throw Error();
      const date=todayKey(), stamp=Date.now();
      const foods=body.entries.map((e,i)=>({
        id:stamp+i, date, name:String(e.food_entry_description||e.food_entry_name||'Продукт'),
        kcal:number(e.calories)||0, protein:number(e.protein)||0, fat:number(e.fat)||0, carbs:number(e.carbohydrate)||0,
        fiber:number(e.fiber), sodium:number(e.sodium), calcium:number(e.calcium), iron:number(e.iron),
        potassium:number(e.potassium), vitaminC:number(e.vitamin_c), source:'fatsecret'
      }));
      data.foods=data.foods.filter(f=>!(f.date===date && f.source==='fatsecret')).concat(foods);
      if(!persist()) throw Error();
      renderNutrition(); update('Загружено записей: '+foods.length);
    } catch {update('Не удалось загрузить дневник. Проверь сервер и соединение.');}
  };
  const fragment=new URLSearchParams(location.hash.slice(1));
  if(fragment.has('peak_session')) {
    const token=fragment.get('peak_session');
    history.replaceState(null,'',location.pathname+location.search);
    if(worker() && token && token.length<4000) localStorage.setItem(sessionKey,token);
  }
  update();
  if('serviceWorker' in navigator && location.protocol==='https:') {
    navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }
})();
