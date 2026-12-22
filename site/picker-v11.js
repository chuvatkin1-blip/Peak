(() => {
  const dialog=document.createElement('dialog');
  dialog.id='exercisePicker';dialog.className='picker';
  dialog.setAttribute('aria-labelledby','pickerTitle');
  dialog.innerHTML=`
    <div class="picker-head"><div><div class="eyebrow">ТРЕНИРОВКА</div><h2 id="pickerTitle">Выбрать упражнения</h2></div>
      <button class="icon-button" id="pickerClose" aria-label="Закрыть">×</button></div>
    <div class="picker-search"><label for="pickerQuery">Поиск</label><input id="pickerQuery" type="search" placeholder="Например, жим или тяга" autocomplete="off"></div>
    <label for="pickerGroup">Мышечная группа</label><select id="pickerGroup"></select>
    <div id="pickerList" class="picker-list"></div>
    <div class="picker-foot"><span id="pickerCount" aria-live="polite"></span><button class="primary" id="pickerAdd">Добавить</button></div>`;
  document.body.append(dialog);
  const get=id=>document.getElementById(id);
  const groups={all:'Все группы',chest:'Грудь',back:'Спина',shoulders:'Плечи',biceps:'Бицепс',
    triceps:'Трицепс',legs:'Ноги',glutes:'Ягодицы',calves:'Икры',core:'Пресс',forearms:'Предплечья',other:'Другие мышцы'};
  for(const [id,label] of Object.entries(groups)){const o=document.createElement('option');o.value=id;o.textContent=label;get('pickerGroup').append(o);}
  let selected=new Map(),trigger=null;
  const norm=s=>String(s).toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  function draw(){
    const q=norm(get('pickerQuery').value), group=get('pickerGroup').value;
    const options=exerciseOptions.filter(x=>(group==='all'||x.group===group)&&norm(x.name+' '+x.equipment).includes(q));
    const list=get('pickerList');list.replaceChildren();
    function option(name,sub,item){
      const b=document.createElement('button');b.type='button';b.className='picker-option';b.setAttribute('aria-label',name);
      b.setAttribute('aria-pressed',String(selected.has(name)));
      const title=document.createElement('span'),small=document.createElement('small'),check=document.createElement('i');
      title.textContent=name;small.textContent=sub;check.textContent=selected.has(name)?'✓':'+';
      const text=document.createElement('span');text.append(title,small);b.append(text,check);
      b.onclick=()=>{selected.has(name)?selected.delete(name):selected.set(name,item);draw();};list.append(b);
    }
    for(const x of options)option(x.name,groups[x.group]+' · '+x.equipment,x);
    const custom=get('pickerQuery').value.trim().slice(0,100);
    if(custom&&!exerciseOptions.some(x=>norm(x.name)===norm(custom))){
      option('Своё упражнение «'+custom+'»',groups[group],{name:custom,group:group==='all'?'other':group});
    }
    if(!list.children.length){const p=document.createElement('p');p.className='empty';p.textContent='Нет упражнений по запросу. Можно ввести своё название.';list.append(p);}
    get('pickerCount').textContent=selected.size?'Выбрано · '+selected.size:'Выбери упражнения';
    get('pickerAdd').disabled=!selected.size;
  }
  window.openExercisePicker=function(group='all'){
    trigger=document.activeElement;selected=new Map();get('pickerQuery').value='';
    get('pickerGroup').value=Object.hasOwn(groups,group)?group:'all';draw();dialog.showModal();
  };
  get('pickerClose').onclick=()=>dialog.close();
  get('pickerQuery').oninput=draw;get('pickerGroup').onchange=draw;
  get('pickerAdd').onclick=()=>{
    for(const x of selected.values()){
      const e=addExercise(x.name,3,10,'');
      e.dataset.manualGroup=x.group||get('pickerGroup').value;
      if(e.dataset.manualGroup==='all')e.dataset.manualGroup='other';
    }
    window.regroupExercises?.();dialog.close();
  };
  dialog.addEventListener('close',()=>{if(trigger?.isConnected)trigger.focus();});
})();
