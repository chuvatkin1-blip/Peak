// Local machine illustrations and workout history controls.
(() => {
  const machines=[
    ['chest','Жим от груди','chest-press','Настрой сиденье так, чтобы рукояти были на уровне середины груди.','Выжми рукояти вперёд и плавно верни их.'],
    ['chest','Жим на наклонной','incline-press','Настрой спинку и высоту сиденья под верх груди.','Выжми рукояти вверх по дуге, сохраняя опору спины.'],
    ['chest','Жим на нижнюю часть груди','decline-press','Установи рукояти на уровне нижней части груди.','Выжми вперёд и вниз по траектории рычагов.'],
    ['chest','Бабочка · сведения','pec-deck','Настрой сиденье, локти держи на уровне груди.','Сведи руки перед собой и медленно разведи.'],
    ['back','Верхняя тяга','lat-pulldown','Зафиксируй бёдра под валиками и возьмись за рукоять.','Тяни рукоять к верхней части груди без рывка.'],
    ['back','Горизонтальная тяга блока','seated-row','Сядь устойчиво, возьми рукоять и выпрями спину.','Подтяни рукоять к поясу, затем плавно выпрями руки.'],
    ['back','Рычажная тяга · хаммер','low-row-plate','Настрой грудную опору и возьмись за рукояти.','Потяни локти назад, сохраняя грудь на опоре.'],
    ['back','Пуловер в тренажёре','pullover','Настрой сиденье и положение опор для рук.','Опусти рычаг по дуге и медленно вернись.'],
    ['back','Гравитрон','assisted-pullup','Выбери противовес и поставь колени на платформу.','Подтянись без раскачивания и плавно опустись.'],
    ['shoulders','Жим плеч в тренажёре','shoulder-press','Настрой сиденье под уровень плеч.','Выжми рукояти вверх без резкого разгибания локтей.'],
    ['shoulders','Обратная бабочка','rear-delt','Сядь лицом к опоре, настрой рукояти на уровне плеч.','Разведи руки назад и медленно верни их.'],
    ['shoulders','Махи в тренажёре','abductor','Настрой сиденье и расположи руки на опорах.','Подними руки в стороны без рывка.'],
    ['biceps','Сгибание рук в тренажёре','biceps-machine','Настрой сиденье так, чтобы локти совпали с осью рычага.','Согни руки и плавно опусти рукоять.'],
    ['triceps','Разгибание рук в тренажёре','triceps-machine','Настрой опору и положение локтей.','Разогни руки по траектории рычага и вернись.'],
    ['triceps','Разгибание на верхнем блоке','cable-crossover','Закрепи рукоять на верхнем блоке.','Прижми локти к корпусу и разогни руки.'],
    ['biceps','Сгибание на нижнем блоке','seated-row','Установи рукоять на нижний блок.','Согни руки, удерживая локти возле корпуса.'],
    ['legs','Разгибание ног','leg-extension','Совмести колено с осью тренажёра, валик расположи над стопой.','Разогни ноги без рывка и плавно опусти.'],
    ['legs','Сгибание ног сидя','leg-curl','Настрой спинку, ось колена и фиксаторы.','Согни ноги и медленно верни валик.'],
    ['legs','Жим ногами','leg-press','Упрись стопами в платформу и прижми таз к спинке.','Согни колени в комфортной амплитуде и выжми платформу.'],
    ['legs','Гакк-присед','hack-squat','Расположи плечи под подушками и стопы на платформе.','Опустись контролируемо и выпрями ноги.'],
    ['legs','Присед в Смите','smith','Установи страховочные упоры и выбери положение стоп.','Присядь с контролем и встань по направляющим.'],
    ['legs','Присед в силовой раме','power-rack','Настрой страховочные упоры под свою глубину.','Присядь и встань, сохраняя устойчивость.'],
    ['calves','Подъёмы на носки стоя','calf-raise','Настрой плечевые упоры и поставь стопы на платформу.','Поднимись на носки и плавно опусти пятки.'],
    ['glutes','Ягодичный мост в тренажёре','hip-thrust','Настрой опору и зафиксируй пояс на тазу.','Подними таз без переразгибания поясницы.'],
    ['glutes','Отведение бёдер','abductor','Сядь и прижми наружную сторону бёдер к упорам.','Разведи колени и плавно верни их.'],
    ['glutes','Приведение бёдер','adductor','Расположи внутреннюю сторону бёдер у упоров.','Сведи колени без рывка и медленно отпусти.'],
    ['glutes','Разгибание бедра в тренажёре','glute-kickback','Зафиксируй корпус и поставь стопу на опору.','Отведи ногу назад без разворота таза.'],
    ['core','Гиперэкстензия','hyperextension','Настрой опору чуть ниже сгиба таза.','Наклонись в тазобедренном суставе и вернись до прямой линии.'],
    ['core','Скручивания в тренажёре','ab-crunch','Настрой сиденье и возьмись за рукояти.','Скрути корпус с выдохом и плавно вернись.'],
    ['chest','Кроссовер','cable-crossover','Установи блоки и возьмись за рукояти.','Сведи руки перед грудью без рывка.']
  ];
  const machineMap=new Map();
  for(const [group,name,art,setup,move] of machines){
    const id=exerciseCatalog.length;
    const e={id,group,name,search:name,equipment:'Тренажёр',steps:[setup,move],tip:'Подбери умеренный вес и проверь настройку перед подходом.',art};
    exerciseCatalog.push(e);machineMap.set(id,e);
  }
  let mode='machines';
  const init=initCatalog;
  initCatalog=function(){
    init();
    if(!document.getElementById('catalogMode')){
      const bar=document.createElement('div');bar.id='catalogMode';bar.className='catalog-mode';
      bar.innerHTML='<button data-mode="machines">Тренажёры</button><button data-mode="all">Все упражнения</button>';
      document.getElementById('muscleFilters').before(bar);
      bar.querySelectorAll('button').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;renderCatalog();});
      renderCatalog();
    }
  };
  activeMuscle='all';
  renderCatalog=function(){
    const list=$('catalogList');if(!list)return;
    document.querySelectorAll('#catalogMode button').forEach(b=>b.classList.toggle('selected',b.dataset.mode===mode));
    const q=$('catalogSearch').value.trim().toLowerCase();
    const items=exerciseCatalog.filter(e=>(mode==='all'||e.art)&&(activeMuscle==='all'||e.group===activeMuscle)&&(!q||(e.name+' '+e.search+' '+e.equipment).toLowerCase().includes(q)));
    list.innerHTML=items.map(e=>`<button class="catalog-tile" onclick="openExercise(${e.id})">
      ${e.art?`<img loading="lazy" src="./machines/${e.art}.svg" alt="">`:'<span class="tile-placeholder">PEAK</span>'}
      <span><b>${escapeHtml(e.name)}</b><small>${muscleGroups.find(g=>g.id===e.group).label} · ${e.equipment}</small></span><i>›</i></button>`).join('')||'<div class="empty">Ничего не найдено.</div>';
  };
  const oldOpen=openExercise;
  openExercise=function(id){
    const e=machineMap.get(id);
    if(!e)return oldOpen(id);
    selectedCatalogExercise=e;
    $('exerciseDetail').style.display='block';$('detailName').textContent=e.name;
    $('detailTags').innerHTML=`<span class="tag">${muscleGroups.find(g=>g.id===e.group).label}</span><span class="tag">Тренажёр</span>`;
    $('detailImages').className='exercise-visual single';
    $('detailImages').innerHTML=`<img src="./machines/${e.art}.svg" alt="Схема тренажёра">`;
    $('detailImageNote').textContent='Условная схема типа тренажёра. Конструкция конкретной модели может отличаться.';
    $('detailInstructions').innerHTML=e.steps.map(t=>`<li>${escapeHtml(t)}</li>`).join('');
    $('detailTip').textContent=e.tip;
    $('exerciseDetail').scrollIntoView({behavior:'smooth',block:'start'});
  };
  let editing=null;
  const oldLoad=loadPlan;
  function finishEdit(){
    editing=null;
    const banner=$('editBanner');if(banner)banner.remove();
    const save=document.querySelector('[onclick="saveWorkout()"]');if(save)save.textContent='Сохранить тренировку';
  }
  loadPlan=function(day){finishEdit();oldLoad(day);};
  function editWorkout(i){
    const w=data.workouts[i];if(!w)return;
    finishEdit();editing=w;
    $('exerciseList').innerHTML='';$('workoutName').value=w.name;
    $('planHint').textContent='Редактирование сохранённой тренировки';
    for(const e of w.exercises){
      const sets=normalizedSets(e);
      addExercise(e.name,Math.max(1,sets.length),10,0);
      const last=$('exerciseList').lastElementChild;
      [...last.querySelectorAll('.set-row')].forEach((row,j)=>{
        row.querySelector('.set-reps').value=sets[j]?.reps||10;
        row.querySelector('.set-weight').value=sets[j]?.weight||0;
      });
    }
    const banner=document.createElement('div');banner.id='editBanner';banner.className='edit-banner';
    banner.innerHTML='<span>Редактирование записи</span><button class="secondary small">Отмена</button>';
    banner.querySelector('button').onclick=()=>loadPlan($('planDay').value);
    $('exerciseList').before(banner);
    document.querySelector('[onclick="saveWorkout()"]').textContent='Сохранить изменения';
    showPage('workout');window.scrollTo(0,0);
  }
  function deleteWorkout(i){
    if(!data.workouts[i]||!confirm('Удалить эту тренировку из истории?'))return;
    const old=data.workouts.splice(i,1)[0];
    if(!persist())data.workouts.splice(i,0,old);
  }
  saveWorkout=function(){
    const exercises=[...document.querySelectorAll('#exerciseList .exercise')].map(e=>{
      const sets=[...e.querySelectorAll('.set-row')].map(r=>({reps:Math.max(1,Number(r.querySelector('.set-reps').value)||1),weight:Math.max(0,Number(r.querySelector('.set-weight').value)||0)}));
      return {name:e.querySelector('.exname').value.trim(),sets,reps:sets[0]?.reps||0,weight:sets[0]?.weight||0};
    }).filter(e=>e.name&&e.sets.length);
    if(!exercises.length){alert('Добавь хотя бы одно упражнение с подходом.');return;}
    const record={id:editing?.id||Date.now(),date:editing?.date||new Date().toISOString(),name:$('workoutName').value.trim()||'Тренировка',exercises};
    const index=editing?data.workouts.indexOf(editing):-1;
    const before=data.workouts.slice();
    if(index>=0)data.workouts[index]=record;else data.workouts.unshift(record);
    if(!persist()){data.workouts=before;return;}
    finishEdit();showPage('progress');
  };
  const oldRender=render;
  render=function(){
    oldRender();
    $('history').querySelectorAll('.logitem').forEach((item,i)=>{
      const actions=document.createElement('div');actions.className='history-actions';
      actions.innerHTML='<button class="secondary small">Изменить</button><button class="secondary small danger">Удалить</button>';
      const buttons=actions.querySelectorAll('button');buttons[0].onclick=()=>editWorkout(i);buttons[1].onclick=()=>deleteWorkout(i);
      item.append(actions);
    });
  };
  render();
})();
