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
  const groups=[['all','Все группы'],['chest','Грудь'],['back','Спина'],['shoulders','Плечи'],['biceps','Бицепс'],['triceps','Трицепс'],['legs','Ноги'],['glutes','Ягодицы'],['calves','Икры'],['core','Пресс']];
  const labels=Object.fromEntries(groups);
  for(const [id,label] of groups){const o=document.createElement('option');o.value=id;o.textContent=label;get('pickerGroup').append(o);}
  let selected=new Map(),trigger=null;
  const norm=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  function draw(){
    const q=norm(get('pickerQuery').value), group=get('pickerGroup').value;
    const options=exerciseOptions.filter(x=>(group==='all'||x.group===group)&&norm(x.name+' '+x.equipment).includes(q));
    const list=get('pickerList');list.replaceChildren();
    for(const x of options){
      const b=document.createElement('button');b.type='button';b.className='picker-option';b.setAttribute('aria-label',x.name);
      b.setAttribute('aria-pressed',String(selected.has(x.name)));
      const title=document.createElement('span'),sub=document.createElement('small'),check=document.createElement('i');
      title.textContent=x.name;sub.textContent=labels[x.group]+' · '+x.equipment;check.textContent=selected.has(x.name)?'✓':'+';
      const text=document.createElement('span');text.append(title,sub);b.append(text,check);
      b.onclick=()=>{selected.has(x.name)?selected.delete(x.name):selected.set(x.name,x);draw();};list.append(b);
    }
    const custom=get('pickerQuery').value.trim().slice(0,100);
    if(custom&&!exerciseOptions.some(x=>norm(x.name)===norm(custom))){
      const b=document.createElement('button');b.className='picker-option custom-option';
      b.textContent=(selected.has(custom)?'✓ ':'＋ ')+'Своё упражнение «'+custom+'»';
      b.setAttribute('aria-pressed',String(selected.has(custom)));
      b.onclick=()=>{selected.has(custom)?selected.delete(custom):selected.set(custom,{name:custom});draw();};list.append(b);
    }
    if(!list.children.length){const p=document.createElement('p');p.className='empty';p.textContent='Ничего не найдено. Измени запрос или добавь своё упражнение.';list.append(p);}
    get('pickerCount').textContent=selected.size?'Выбрано · '+selected.size:'Выбери упражнения';
    get('pickerAdd').disabled=!selected.size;
  }
  window.openExercisePicker=function(){
    trigger=document.activeElement;selected=new Map();get('pickerQuery').value='';get('pickerGroup').value='all';draw();
    dialog.showModal();
  };
  get('pickerClose').onclick=()=>dialog.close();
  get('pickerQuery').oninput=draw;get('pickerGroup').onchange=draw;
  get('pickerAdd').onclick=()=>{
    for(const x of selected.values())addExercise(x.name,3,10,'');
    dialog.close();
  };
  dialog.addEventListener('close',()=>trigger?.focus());
})();
