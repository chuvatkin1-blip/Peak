const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const root=path.join(__dirname,'..','site');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const main=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
for(const id of ['workerUrl','saveWorker','connectFs','syncFs','disconnectFs']) ids.add(id);
const elements=new Map(),storage=new Map();
const canvas=new Proxy({}, {get:()=>()=>{},set:()=>true});
function element(id='') {
  if(id && elements.has(id)) return elements.get(id);
  const e={id,value:'',textContent:'',innerHTML:'',style:{},dataset:{},
    classList:{toggle(){},add(){},remove(){}},
    querySelector(){return element();},querySelectorAll(){return [];},
    append(){},prepend(){},appendChild(){},insertBefore(){},after(){},remove(){},click(){},getContext(){return canvas;}};
  e.parentElement=e;
  if(id) elements.set(id,e);
  return e;
}
const document={getElementById:id=>ids.has(id)?element(id):null,createElement:()=>element(),querySelectorAll:()=>[]};
const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const sandbox=vm.createContext({document,localStorage,navigator:{},location:{protocol:'http:',hash:'',pathname:'/',search:''},
  URL,URLSearchParams,Date,Blob,console,alert(){},confirm:()=>true,setInterval,clearInterval});
vm.runInContext(main,sandbox,{filename:'index.html'});
vm.runInContext("data.foods.push({id:1,date:todayKey(),name:'Рис',kcal:100,protein:2,fat:1,carbs:20});persist();renderNutrition();",sandbox);
assert.equal(element('nKcal').textContent,100);
assert.equal(JSON.parse(storage.get('irontrack')).foods.length,1);
vm.runInContext("data=normalizeData({workouts:[{date:'2026-01-01',name:'A',exercises:[{name:'B',sets:[{weight:50,reps:8}]}]}],measures:[]});persist();",sandbox);
assert.equal(element('totalWorkouts').textContent,1);
assert.equal(element('totalSets').textContent,1);
vm.runInContext(fs.readFileSync(path.join(root,'free-bridge.js'),'utf8'),sandbox,{filename:'free-bridge.js'});
new vm.Script(fs.readFileSync(path.join(root,'sw.js'),'utf8'));
for(const icon of JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8')).icons)
  assert.ok(fs.existsSync(path.join(root,icon.src)));
console.log('Site initialization, storage, nutrition, workout restore, bridge and assets passed.');
