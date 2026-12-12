const worlds={
  forest:{title:'永昼森林',plan:forestPlan,description:'点亮日月双坛，唤醒古树守护者。',art:'maps/forest/glade.png'},
  foundry:{title:'机械废都',plan:foundryPlan,description:'恢复东西供电，挑战零号重工。',art:'maps/foundry/floor.png'},
  training:{title:'训练空间站',plan:makePlan,description:'原版五关 · 练习武器与角色技能。',art:'rooms/hangar.webp'}
};
const atlas=document.getElementById('worlds');
const worldKey=id=>'2d-test:beta:world:1:'+id;
const inFoundry=()=>run?.world==='foundry';
const inAdventure=()=>inForest()||inFoundry();
const inForest=()=>run?.world==='forest';
function readWorld(id){
  try{return JSON.parse(localStorage.getItem(worldKey(id))||'null')}catch{return null}
}
function storeWorld(data){
  try{localStorage.setItem(worldKey(run.world),JSON.stringify(data));return true}
  catch{notify('存档失败，请检查浏览器存储权限',5);return false}
}
function saveWorld(){
  if(!run||run.ending||!run.plan)return false;
  const {plan,character,area,active,cleared,seen,stock,effects,particles,...state}=run;
  return storeWorld({...state,area:area.id,active:active?.id,cleared:[...cleared],seen:[...seen],stock:[...stock]});
}
function restoreWorld(s){
  const plan=run.plan;
  Object.assign(run,s,{plan,area:plan.byId[s.area],active:plan.byId[s.active]||null,
    cleared:new Set(s.cleared),seen:new Set(s.seen),stock:new Set(s.stock)});
  if(!Array.isArray(run.roots))run.roots=[];
  run.player.invulnerable=1;
  moveCamera(true);
  updateHud();
}
function worldTitle(){
  return inAdventure()?worlds[run.world].title:'第 '+(run.floor+1)+' / '+TOTAL_FLOORS+' 关 · '+FLOOR_NAMES[run.floor];
}
function showWorlds(){
  stopHallWalking();
  const list=atlas.querySelector('.routes');
  list.replaceChildren();
  for(const [id,w] of Object.entries(worlds)){
    const save=readWorld(id),resume=save&&!save.won;
    const card=document.createElement('article');
    card.innerHTML='<div class="vista"></div><section><small></small><h2></h2><p></p><strong></strong><footer><button></button></footer></section>';
    card.querySelector('.vista').style.backgroundImage='url('+w.art+')';
    card.querySelector('small').textContent=id==='foundry'?'02  /  FOUNDRY':id==='forest'?'01  /  EVERGLOW':'00  /  TRAINING';
    card.querySelector('h2').textContent=w.title;
    card.querySelector('p').textContent=w.description;
    card.querySelector('strong').textContent=resume?CHARACTERS[save.form].name+' · '+(id!=='training'?'探索 '+save.seen.length+'/7':'第 '+(save.floor+1)+'/5 关')+' · '+save.gold+' 金币':save?.won?'已通关':'尚未探索';
    function launch(snapshot){
      atlas.close();
      travel(id,snapshot);
    }
    const start=card.querySelector('button');
    start.textContent=resume?'继续探索':'进入地图';
    start.onclick=()=>launch(resume?save:null);
    if(resume){
      const reset=document.createElement('button');
      reset.textContent='重新开始';
      reset.onclick=()=>{if(confirm('覆盖「'+w.title+'」的进度并重新开始？'))launch(null)};
      start.after(reset);
    }
    list.append(card);
  }
  atlas.showModal();
}
window.addEventListener('pagehide',saveWorld);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveWorld()});
document.getElementById('save-return').onclick=()=>{
  if(saveWorld())showStationLobby('已保存 · '+worlds[run.world].title);
};
