(() => {
  const panel=document.createElement('section');
  panel.className='card health-panel';panel.id='healthBalance';
  panel.innerHTML=`
    <div class="row"><div><div class="health-eyebrow">ДНЕВНОЙ БАЛАНС</div><h2>Питание и расход</h2></div>
      <input id="healthDate" type="date" aria-label="Дата сводки"></div>
    <div class="health-delta" id="healthDelta">—</div>
    <p class="muted" id="healthStatus" aria-live="polite"></p>
    <div class="metric-grid"><div class="metric"><small>Съедено</small><strong id="healthEaten">—</strong><em>ккал</em></div>
    <div class="metric"><small>Общий расход</small><strong id="healthBurned">—</strong><em>ккал</em></div>
    <div class="metric"><small>Активная энергия</small><strong id="healthActive">—</strong><em>ккал</em></div>
    <div class="metric"><small>Шаги</small><strong id="healthSteps">—</strong><em>шагов</em></div>
    <div class="metric"><small>Сон</small><strong id="healthSleep">—</strong><em>часов</em></div></div>
    <details class="health-details"><summary>Внести данные из «Здоровья»</summary>
      <p class="muted">Укажи общий расход за выбранный день. Это активная энергия плюс энергия покоя. Шаги и сон можно оставить пустыми.</p>
      <div class="field-pair">
        <div><label for="hTotal">Общий расход, ккал</label><input id="hTotal" type="number" min="0" inputmode="decimal" placeholder="Например, 2800"></div>
        <div><label for="hActive">Активная энергия, ккал</label><input id="hActive" type="number" min="0" inputmode="decimal"></div>
        <div><label for="hRest">Энергия покоя, ккал</label><input id="hRest" type="number" min="0" inputmode="decimal"></div>
        <div><label for="hSteps">Шаги</label><input id="hSteps" type="number" min="0" inputmode="numeric"></div>
        <div><label for="hSleep">Сон, часов</label><input id="hSleep" type="number" min="0" max="24" step="0.1" inputmode="decimal"></div>
      </div>
      <button class="primary wide" id="hSave" style="margin-top:12px">Сохранить за выбранный день</button>
    </details>
    <details class="health-details"><summary>Импорт через «Команды»</summary>
      <p class="muted">Настрой команду один раз на iPhone. Она скопирует сводку в буфер, затем вставь её здесь. Данные сохраняются на этом устройстве.</p>
      <ol class="muted">
        <li>В «Командах» создай команду. Через «Найти образцы здоровья» получи активную энергию и энергию покоя за сегодня. Для каждого типа сложи значения через «Вычислить статистику» → «Сумма».</li>
        <li>При необходимости так же получи шаги. Проверь суммы в «Здоровье», если данные пишут несколько устройств.</li>
        <li>Добавь действие «Текст» с JSON ниже. Вместо примеров вставь переменные результатов, дату отформатируй как yyyy-MM-dd. Не добавляй единицы измерения к числам.</li>
        <li>Добавь «Скопировать в буфер обмена». Запусти команду, вернись в PEAK и нажми «Прочитать буфер».</li>
      </ol>
      <pre class="health-code">{"type":"peak-health-v1","date":"2026-12-22","active":600,"resting":2200,"steps":8500}</pre>
      <p class="muted">Можно добавить поле sleepHours с длительностью сна в часах. Если показателя нет, удали его из JSON.</p>
      <button class="secondary wide" id="hClipboard">Прочитать буфер</button>
      <label for="hJson">Или вставь JSON вручную</label><textarea id="hJson" rows="3" placeholder="Данные команды"></textarea>
      <button class="secondary wide" id="hImport">Импортировать</button>
    </details>
    <p id="hMessage" class="muted" role="status"></p>
    <details class="health-details"><summary>История баланса</summary><div id="healthHistory"></div></details>
    <p class="health-foot">Баланс = съеденные калории − общий расход. До конца дня и при неполном дневнике результат предварительный.</p>`;
  $('nutrition').querySelector('.card').before(panel);
  const el=id=>$(id);
  const msg=s=>{el('hMessage').textContent=s;};
  const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
  const number=v=>v===null||v===undefined||v===''?null:(Number.isFinite(Number(v))&&Number(v)>=0?Number(v):NaN);
  const format=n=>n==null?'—':Math.round(n).toLocaleString('ru-RU');
  const getDays=()=>data.healthDays||(data.healthDays={});
  const foodSum=date=>{const f=data.foods.filter(x=>x.date===date);return f.length?f.reduce((s,x)=>s+(Number(x.kcal)||0),0):null;};
  const total=r=>r?.total??(r?.active!=null&&r?.resting!=null?r.active+r.resting:null);
  function delta(e,t){return e==null||t==null?null:Math.round(e-t);}
  function renderHealth(){
    const date=el('healthDate').value||todayKey(),r=getDays()[date]||{},e=foodSum(date),t=total(r),d=delta(e,t);
    el('healthEaten').textContent=format(e);el('healthBurned').textContent=format(t);
    el('healthActive').textContent=format(r.active);el('healthSteps').textContent=format(r.steps);
    el('healthSleep').textContent=r.sleepHours==null?'—':Number(r.sleepHours).toLocaleString('ru-RU',{maximumFractionDigits:1});
    el('healthDelta').textContent=d==null?'—':(d>0?'+':d<0?'−':'')+format(Math.abs(d))+' ккал';
    el('healthDelta').dataset.kind=d==null?'empty':d>0?'plus':d<0?'minus':'zero';
    el('healthStatus').textContent=d==null?'Для баланса нужны записи питания и общий расход.':d>0?'Предварительный профицит':d<0?'Предварительный дефицит':'Предварительное равновесие';
    const dates=[...new Set([...Object.keys(getDays()),...data.foods.map(f=>f.date)])].filter(validDate).sort().reverse();
    const history=el('healthHistory');history.replaceChildren();
    if(!dates.length){history.textContent='Пока нет записей.';return;}
    for(const day of dates){
      const diff=delta(foodSum(day),total(getDays()[day]||{}));
      const b=document.createElement('button');b.className='secondary wide health-day';b.type='button';
      b.textContent=day+' · '+(diff==null?'нет полного баланса':(diff>0?'+':diff<0?'−':'')+format(Math.abs(diff))+' ккал');
      b.onclick=()=>{el('healthDate').value=day;fill();renderHealth();};history.append(b);
    }
  }
  function fill(){
    const r=getDays()[el('healthDate').value]||{};
    for(const [id,k] of [['hTotal','total'],['hActive','active'],['hRest','resting'],['hSteps','steps'],['hSleep','sleepHours']])el(id).value=r[k]??'';
  }
  function save(raw){
    const date=raw.date;if(!validDate(date))throw Error('Проверь дату в формате yyyy-MM-dd.');
    const r={};for(const k of ['total','active','resting','steps','sleepHours']){
      r[k]=number(raw[k]);if(Number.isNaN(r[k]))throw Error('Проверь числовые значения.');
    }
    if(r.sleepHours!=null&&r.sleepHours>24)throw Error('Сон должен быть от 0 до 24 часов.');
    if(r.total==null&&(r.active==null||r.resting==null))throw Error('Укажи общий расход или обе части энергии.');
    if(r.total!=null&&r.active!=null&&r.active>r.total)throw Error('Активная энергия больше общего расхода.');
    if(r.total!=null&&r.active!=null&&r.resting!=null&&Math.abs(r.total-r.active-r.resting)>2)throw Error('Общий расход не совпадает с суммой частей.');
    if(r.total==null)r.total=r.active+r.resting;
    const days=getDays(),old=days[date];days[date]=r;
    if(!persist()){if(old)days[date]=old;else delete days[date];throw Error('Не удалось сохранить данные.');}
    el('healthDate').value=date;fill();renderHealth();msg('Данные сохранены за '+date+'.');
  }
  function importJson(){
    try{const raw=JSON.parse(el('hJson').value);if(raw.type!=='peak-health-v1')throw Error('Это не сводка PEAK.');save(raw);el('hJson').value='';}
    catch(e){msg(e.message||'Не удалось прочитать данные.');}
  }
  el('healthDate').value=todayKey();el('healthDate').onchange=()=>{if(!validDate(el('healthDate').value))el('healthDate').value=todayKey();fill();renderHealth();};
  el('hTotal').oninput=()=>{el('hActive').value='';el('hRest').value='';};
  for(const id of ['hActive','hRest'])el(id).oninput=()=>{el('hTotal').value='';};
  el('hSave').onclick=()=>{try{save({date:el('healthDate').value,total:el('hTotal').value,active:el('hActive').value,resting:el('hRest').value,steps:el('hSteps').value,sleepHours:el('hSleep').value});}catch(e){msg(e.message);}};
  el('hImport').onclick=importJson;
  el('hClipboard').onclick=async()=>{try{el('hJson').value=await navigator.clipboard.readText();importJson();}catch{msg('Вставь текст в поле вручную.');}};
  const previousRender=render;render=function(...args){const result=previousRender(...args);renderHealth();return result;};
  const previousNutrition=renderNutrition;renderNutrition=function(...args){const result=previousNutrition(...args);renderHealth();return result;};
  fill();renderHealth();
})();
