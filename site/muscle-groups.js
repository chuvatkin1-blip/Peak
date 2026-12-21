(() => {
  const groups={chest:'Грудь',back:'Спина',shoulders:'Плечи',biceps:'Бицепс',triceps:'Трицепс',
    legs:'Ноги',glutes:'Ягодицы',calves:'Икры',core:'Пресс',forearms:'Предплечья',other:'Другие упражнения'};
  const norm=s=>String(s||'').toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  const known=new Map(exerciseOptions.map(e=>[norm(e.name),e.group]));
  const rules=[
    ['forearms',/кист|предплеч/],['shoulders',/дельт|плеч|махи|обратная бабочка/],
    ['triceps',/трицепс|разгибание рук|французский жим/],
    ['biceps',/бицепс|сгибание рук|молотков/],
    ['calves',/икр|носки|носков/],['glutes',/ягодиц|хип-траст|отведение ноги|разгибание бедра/],
    ['legs',/ног|присед|румынская тяга|становая тяга|выпад|гакк|смита/],
    ['core',/пресс|скручив|планка|паллоф|коленей|гиперэкстенз/],
    ['chest',/груд|бабочка|сведение рук|жим гантелей лёжа|жим штанги лёжа|наклонной скамье|отжимания/],
    ['back',/тяга|пуловер|подтягив|хамер|гравитрон|спин/]
  ];
  function infer(name){
    const n=norm(name);
    if(n==='обратная бабочка')return 'shoulders';
    if(known.has(n))return known.get(n);
    return rules.find(([,re])=>re.test(n))?.[0]||'other';
  }
  function regroup(){
    const list=$('exerciseList');if(!list)return;
    const exercises=[...list.children].filter(e=>e.classList.contains('exercise'));
    [...list.querySelectorAll('.muscle-heading')].forEach(e=>e.remove());
    const buckets=new Map();
    for(const e of exercises){
      const name=e.querySelector('.exname')?.value||'';
      const group=Object.hasOwn(groups,e.dataset.manualGroup)?e.dataset.manualGroup:infer(name);
      e.dataset.muscle=group;
      const chooser=e.querySelector('.muscle-choice');
      if(chooser){chooser.hidden=group!=='other'&&!e.dataset.manualGroup;chooser.value=group;}
      if(!buckets.has(group))buckets.set(group,[]);
      buckets.get(group).push(e);
    }
    const fragment=document.createDocumentFragment();
    for(const [group,items] of buckets){
      const heading=document.createElement('h3');heading.className='muscle-heading';heading.textContent=groups[group];
      fragment.append(heading,...items);
    }
    list.append(fragment);
  }
  function prepare(e){
    if(!e)return e;
    const input=e.querySelector('.exname');
    const select=document.createElement('select');select.className='muscle-choice';select.setAttribute('aria-label','Мышечная группа упражнения');
    for(const [id,label] of Object.entries(groups)){
      const option=document.createElement('option');option.value=id;option.textContent=label;select.append(option);
    }
    select.hidden=true;input.after(select);
    select.onchange=()=>{e.dataset.manualGroup=select.value;regroup();};
    input.addEventListener('change',()=>{delete e.dataset.manualGroup;regroup();});
    e.querySelector('.remove-ex').onclick=()=>{e.remove();regroup();};
    return e;
  }
  const original=addExercise;
  addExercise=function(...args){const e=prepare(original(...args));regroup();return e;};
  [...$('exerciseList').children].filter(e=>e.classList.contains('exercise')).forEach(prepare);
  window.regroupExercises=regroup;
  regroup();
})();
