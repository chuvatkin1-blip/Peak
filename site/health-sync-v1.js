(() => {
  const settings=document.getElementById('settings');
  if(!settings) return;
  const card=document.createElement('section');
  card.className='card';
  card.innerHTML=`
    <div class="row"><h2 style="margin:0">Apple Health</h2><span class="pill">СИНХРОНИЗАЦИЯ</span></div>
    <p class="note">Автоматический импорт активности и шагов из iPhone. Сон можно добавить после настройки и проверки фаз сна. Данные поступают через персональную автоматизацию iOS и сохраняются на сервере PEAK.</p>
    <label for="peakHealthToken">Ключ синхронизации</label>
    <input id="peakHealthToken" type="password" autocomplete="off" placeholder="Вставь ключ из настройки сервера">
    <button class="secondary wide" id="peakHealthSave" style="margin-top:9px">Сохранить ключ</button>
    <button class="primary wide" id="peakHealthLoad" style="margin-top:8px">Загрузить данные за сегодня</button>
    <p class="note" id="peakHealthStatus" role="status">Автозагрузка выполняется при открытии PEAK, если ключ сохранён.</p>`;
  settings.prepend(card);
  const tokenKey='peak-health-sync-token';
  const worker=()=>localStorage.getItem('peak-worker-url')||'https://peak-fatsecret.chuvatkin1.workers.dev';
  const token=()=>localStorage.getItem(tokenKey)||'';
  const input=card.querySelector('#peakHealthToken');
  const status=card.querySelector('#peakHealthStatus');
  input.value=token();
  card.querySelector('#peakHealthSave').onclick=()=>{
    const value=input.value.trim();
    if(value.length<32){status.textContent='Ключ должен содержать не менее 32 символов.';return;}
    localStorage.setItem(tokenKey,value);status.textContent='Ключ сохранён на этом устройстве.';
    sync();
  };
  async function sync(){
    if(!token()){status.textContent='Добавь ключ синхронизации в настройках PEAK.';return;}
    status.textContent='Получение данных Apple Health…';
    try{
      const date=todayKey();
      const response=await fetch(worker()+'/v1/health?date='+encodeURIComponent(date),{
        headers:{Authorization:'Bearer '+token()},cache:'no-store'
      });
      if(!response.ok) throw Error(response.status===401?'Неверный ключ синхронизации.':response.status===503?'На сервере не настроено хранилище Apple Health.':'Сервер вернул ошибку.');
      const body=await response.json();
      if(body.record){
        data.healthDays=data.healthDays||{};
        const r=body.record;
        data.healthDays[date]={total:r.total,active:r.active,resting:r.resting,steps:r.steps,sleepHours:r.sleepHours??null};
        if(!persist()) throw Error('Не удалось сохранить данные на устройстве.');
        if(typeof renderNutrition==='function') renderNutrition();
        status.textContent='Обновлено: '+new Date(r.updatedAt||Date.now()).toLocaleString('ru-RU')+'.';
      }else status.textContent='За сегодня пока нет данных. Проверь запуск автоматизации iOS.';
    }catch(e){status.textContent=e.message||'Не удалось получить данные.';}
  }
  card.querySelector('#peakHealthLoad').onclick=sync;
  if(token()) sync();
})();