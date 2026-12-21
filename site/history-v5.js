(() => {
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
      const last=addExercise(e.name,Math.max(1,sets.length),10,0);
      if(e.muscleGroup)last.dataset.manualGroup=e.muscleGroup;
      [...last.querySelectorAll('.set-row')].forEach((row,j)=>{
        row.querySelector('.set-reps').value=sets[j]?.reps||10;
        row.querySelector('.set-weight').value=sets[j]?.weight||0;
      });
    }
    window.regroupExercises?.();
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
      return {name:e.querySelector('.exname').value.trim(),muscleGroup:e.dataset.manualGroup||'',sets,reps:sets[0]?.reps||0,weight:sets[0]?.weight||0};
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
