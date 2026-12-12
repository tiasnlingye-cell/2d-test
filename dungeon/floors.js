function beginFloor(index) {
  const plan=worlds[run.world].plan(index);
  run.plan=plan;
  run.floor=index;
  run.active=null;
  run.area=plan.byId.dock;
  run.cleared=new Set();
  run.seen=new Set(['dock']);
  run.enemies=[];
  run.projectiles=[];
  run.effects=[];
  run.particles=[];
  run.drops=[];
  run.roots=[];
  run.stock=new Set(Object.keys(WEAPONS));
  run.chest=null;
  run.ending=0;
  run.flash=0;
  terrainLayer=null;
  const p=run.player;
  Object.assign(p,plan.spawn,{ moving:false,spriteView:"front",shot:0,skill:0,shield:0,released:0,invulnerable:.45,poseWeapon:null,
    mana:index===0 ? p.maxMana : Math.min(p.maxMana,p.mana+10) });
  if (index>0) p.hp=Math.min(run.character.hp,p.hp+2);
  if (run.companion) Object.assign(run.companion,{ x:p.x-24,y:p.y+8,firing:0 });
  moveCamera(true);
  if (index) notify('第 '+(index+1)+' 关 · 出生地商人可购武器',3.3);
  updateHud();
}

function finishRun(won) {
  if (run.ending) return;
  run.result=won
    ? '已完成 5 关 · 关闭裂隙 · 剩余 '+run.gold+' 金币'
    : '第 '+(run.floor+1)+' 关探索中断 · 可从存档继续';
  if(inFoundry())run.result=won?'机械废都 · 零号重工停机':'探索中断 · 可从上次存档继续';
  if(inForest())run.result=won?'永昼森林 · 古树重获新生':'探索中断 · 可从上次存档继续';
  if(won)storeWorld({won:true});
  run.ending=won ? 1.2 : 1;
  run.projectiles.length=0;
  if (won) run.effects.push({ ...run.plan.exit,radius:180,t:0,duration:1,color:'#b192ff' });
  notify(won ? '裂隙已关闭，正在返回大厅' : '生命耗尽，正在返回大厅',3);
}

function completeArea() {
  const room=run.active;
  run.cleared.add(room.id);
  run.roots=[];
  run.active=null;
  run.projectiles.length=0;
  const recovered=run.player.hp<run.character.hp;
  run.player.hp=Math.min(run.character.hp,run.player.hp+run.character.recovery);
  if (recovered) particleBurst(run.player.x,run.player.y,'#acfcc8',11);
  playSignal(false);
  if (room.id==='rift') {
    run.chest={ ...run.plan.reward, open:false, gold:24+run.floor*7 };
    notify('奖励箱已出现，靠近按 E 开启',3.2);
  } else if(inFoundry()){
    run.press=null;
    const gold=room.id==='scrap'?22:8;
    run.gold+=gold;
    if(room.id==='repair')run.player.hp=run.character.hp;
    notify(room.label+' · 金币 +'+gold+(room.id==='repair'?' · 生命恢复':finalUnlocked()?' · 熔炉已开启':''),2.6);
  } else if(inForest()){
    run.gold+=8;
    notify(room.label+' · 金币 +8'+(finalUnlocked()?' · 圣所已开启':''),2.4);
  } else {
    notify(finalUnlocked() ? '通向传送室的闸门已开启' : '区域已清理'+(recovered ? ' · 回复 1 点生命' : ''),2.4);
  }
  saveWorld();
}

function floorInteractions() {
  if (!run || run.ending || gamePaused || merchantOpen) return [];
  const options=[];
  if (!run.active) {
    options.push({ type:'shop', loc:run.plan.merchant, name:'与商人交易', target:'商人', range:104, offset:67, hitY:28 });
    if (run.chest && !run.chest.open) options.push({
      type:'chest', loc:run.chest, name:'打开金币奖励箱', target:'奖励箱', range:83, offset:48, hitY:14
    });
    if (run.chest?.open && run.floor<TOTAL_FLOORS-1) options.push({
      type:'next', loc:run.plan.exit, name:'前往第 '+(run.floor+2)+' 关', target:'传送门', range:92, offset:38, hitY:0
    });
  }
  for (const drop of run.drops) {
    if (run.t>=drop.availableAt) options.push({
      type:'drop',loc:drop,name:'拾取'+WEAPONS[drop.weapon.id].name,target:'掉落的武器',range:68,hitY:12
    });
  }
  return options;
}

function floorInteraction(options=floorInteractions()) {
  return options.filter(action=>gap(run.player,action.loc)<action.range)
    .sort((a,b)=>gap(run.player,a.loc)-gap(run.player,b.loc))[0];
}

function floorInteractionAt(point) {
  return floorInteractions().find(action=>gap(point,{x:action.loc.x,y:action.loc.y-action.hitY})<34);
}

function useFloorInteraction(action=floorInteraction()) {
  if (!action || !run || gamePaused || merchantOpen || run.ending) return false;
  if (gap(run.player,action.loc)>=action.range) {
    notify('请先靠近'+action.target+'，再点击或按 E。',2.5);
    return true;
  }
  if (action.type==='shop') openMerchant();
  else if (action.type==='drop') {
    if (!run.slot) { notify('1 为无武器状态，请切到 2 或 3 再拾取',2.5); return true; }
    const dropIndex=run.drops.indexOf(action.loc);
    if (dropIndex<0) return false;
    run.drops.splice(dropIndex,1);
    equipWeapon(action.loc.weapon);
    notify('已拾取'+WEAPONS[action.loc.weapon.id].name,1.7);
  } else if (action.type==='chest') {
    if (run.chest.open) return true;
    run.chest.open=true;
    run.gold+=run.chest.gold;
    particleBurst(run.chest.x,run.chest.y,'#ffdb82',18);
    playSignal(false);
    if (inAdventure() || run.floor===TOTAL_FLOORS-1) finishRun(true);
    else notify('金币 +'+run.chest.gold+' · 前方传送门已解锁',3);
  } else if (action.type==='next') beginFloor(run.floor+1);
  saveWorld();
  updateHud();
  return true;
}
