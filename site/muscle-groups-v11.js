(() => {
  const groups={chest:'Грудь',back:'Спина',shoulders:'Плечи',biceps:'Бицепс',triceps:'Трицепс',
    legs:'Ноги',glutes:'Ягодицы',calves:'Икры',core:'Пресс',forearms:'Предплечья',other:'Другие мышцы'};
  window.peakMuscleGroups=groups;
  const norm=s=>String(s||'').toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  const known=new Map(exerciseOptions.map(e=>[norm(e.name),e.group]));
  const rules=[
    ['forearms',/кист|предплеч/],['shoulders',/дельт|плеч|махи|обратная бабочка/],
    ['triceps',/трицепс|разгибание рук|французский жим/],
    ['biceps',/бицепс|сгибание рук|молотков/],
    ['calves',/икр|носки|носков/],['glutes',/ягодиц|хип-траст|отведение ноги|разгибание бедра/],
    ['legs',/ног|присед|румынская тяга|становая тяга|выпад|гакк|смита/],
    ['core',/пресс|скручив|планка|паллоф|коленей|гиперэкстенз/],
    ['chest',/груд|бабочка|сведение рук|жим гантелей лежа|жим штанги лежа|наклонной скамье|отжимания/],
    ['back',/тяга|пуловер|подтягив|хамер|гравитрон|спин/]
  ];
  function infer(name){
    const n=norm(name);
    return known.get(n)||rules.find(([,re])=>re.test(n))?.[0]||'other';
  }
  function regroup(){
    const list=$('exerciseList');if(!list)return;
    const exercises=[...list.children].filter(e=>e.classList.contains('exercise'));
    [...list.querySelectorAll('.muscle-heading')].forEach(e=>e.remove());
    const buckets=new Map(Object.keys(groups).map(g=>[g,[]]));
    for(const e of exercises){
      const group=Object.hasOwn(groups,e.dataset.manualGroup)?e.dataset.manualGroup:infer(e.querySelector('.exname')?.value);
      e.dataset.muscle=group;
      const chooser=e.querySelector('.muscle-choice');if(chooser)chooser.value=group;
      buckets.get(group).push(e);
    }
    const fragment=document.createDocumentFragment();
    for(const [group,items] of buckets){
      const heading=document.createElement('div');heading.className='muscle-heading';
      const title=document.createElement('h3');title.textContent=groups[group];
      const count=document.createElement('span');count.className='muscle-count';count.textContent=items.length;
      const button=document.createElement('button');button.type='button';button.className='secondary small group-add';
      button.textContent='＋ Упражнение';button.setAttribute('aria-label','Добавить упражнение: '+groups[group]);
      button.onclick=()=>window.openExercisePicker(group);
      heading.append(title,count,button);fragment.append(heading,...items);
    }
    list.append(fragment);
  }
  function prepare(e){
    if(!e||e.querySelector('.muscle-choice'))return e;
    const input=e.querySelector('.exname');
    const select=document.createElement('select');select.className='muscle-choice';select.setAttribute('aria-label','Мышечная группа упражнения');
    for(const [id,label] of Object.entries(groups)){
      const option=document.createElement('option');option.value=id;option.textContent=label;select.append(option);
    }
    input.after(select);
    select.value=Object.hasOwn(groups,e.dataset.manualGroup)?e.dataset.manualGroup:infer(input.value);
    select.onchange=()=>{e.dataset.manualGroup=select.value;regroup();};
    input.addEventListener('change',()=>{if(!e.dataset.manualGroup)regroup();});
    e.querySelector('.remove-ex').onclick=()=>{e.remove();regroup();};
    return e;
  }
  const original=addExercise;
  addExercise=function(...args){const e=prepare(original(...args));regroup();return e;};
  [...$('exerciseList').children].filter(e=>e.classList.contains('exercise')).forEach(prepare);
  const previousLoad=loadPlan;
  loadPlan=function(...args){const result=previousLoad(...args);regroup();return result;};
  window.regroupExercises=regroup;
  regroup();
})();
