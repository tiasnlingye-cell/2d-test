const WEAPONS = {
  scythe: { name:'幻化镰刀', rangeType:'近战', damageType:'魔法', style:'arc',
    price:18, damage:6, cooldown:.62, reach:102, cost:7, color:'#85ffd3', note:'扇形挥扫 · 消耗 7 蓝' },
  book: { name:'魔法书', rangeType:'远程', damageType:'魔法', style:'orb',
    price:20, damage:5, cooldown:.44, reach:340, speed:430, cost:6, color:'#c3a6ff', note:'射出魔法弹 · 消耗 6 蓝' },
  spear: { name:'长枪', rangeType:'近战', damageType:'物理', style:'thrust',
    price:16, damage:5, cooldown:.48, reach:145, cost:0, color:'#ffe1a1', note:'窄范围直线突刺' },
  pistol: { name:'手枪', rangeType:'远程', damageType:'物理', style:'bullet',
    price:17, damage:4, cooldown:.29, reach:355, speed:720, cost:0, magazine:6, reload:1.05, color:'#ffd47e', note:'6 发弹匣 · 打空自动换弹' }
};
const weaponArt = {
  'scythe':[16, 8, 128, 144],
  'book':[178, 8, 124, 144],
  'spear':[329, 8, 141, 144],
  'pistol':[8, 185, 144, 110],
  'chest':[168, 184, 144, 111],
  'chest-open':[328, 173, 144, 133]
};
const lootSheet = makeSheet('weapons/loot.webp',480,320);

function paintLoot(canvas, key) {
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const frame=weaponArt[key];
  if (!frame) return;
  paintSprite(ctx,lootSheet,frame,canvas.width/2,canvas.height-1,
    Math.min(canvas.height-2,(canvas.width-2)*frame[3]/frame[2]));
}

function makeWeapon(id) {
  return { id, ammo:WEAPONS[id].magazine || 0, ready:0, reload:0 };
}

function chooseSlot(slot) {
  if (!run || run.ending || (gamePaused && !merchantOpen)) return;
  run.slot=slot;
  const learningToShop=run.floor===0 && !run.seen.has('cargo') && !run.weapons.some(Boolean);
  if (!merchantOpen && !learningToShop && slot>0 && !run.weapons[slot-1])
    notify('选择了空槽 '+(slot+1)+'，可购买或拾取武器',1.2);
  updateHud();
  if (merchantOpen) refreshMerchant();
}

function equipWeapon(instance) {
  if (!run.slot) return false;
  const selected=run.slot-1;
  const slot=run.weapons[selected] ? run.weapons.findIndex(item=>!item) : selected;
  const target=slot === -1 ? selected : slot;
  const displaced=run.weapons[target];
  run.weapons[target]=instance;
  run.slot=target+1;
  if (displaced) {
    run.drops.push({ x:run.player.x,y:run.player.y, weapon:displaced, availableAt:run.t+.38 });
  }
  return true;
}

function updateWeapons(dt) {
  for (const item of [...run.weapons,...run.drops.map(drop=>drop.weapon)]) {
    if (!item) continue;
    item.ready=Math.max(0,item.ready-dt);
    if (item.reload > 0 && (item.reload=Math.max(0,item.reload-dt)) === 0) item.ammo=WEAPONS[item.id].magazine;
  }
}

function weaponAttack(item,useCursor) {
  const weapon=WEAPONS[item.id], player=run.player;
  if (item.ready > 0 || item.reload > 0) return;
  if (player.mana < weapon.cost) { notify('蓝量不足，稍等片刻恢复',1); player.shot=.25; return; }
  const aim=aimFrom(player,useCursor,weapon.reach+25);
  player.mana -= weapon.cost;
  item.ready=weapon.cooldown;
  if (weapon.magazine && --item.ammo === 0) item.reload=weapon.reload;
  attackPose(aim,item.id);
  if (weapon.style === 'orb' || weapon.style === 'bullet') {
    spawnShot(player, aim, { speed:weapon.speed, range:weapon.reach, color:weapon.color,
      r:weapon.style === 'orb' ? 7 : 4, damage:weapon.damage, owner:item.id, style:weapon.style });
    return;
  }
  const wallRange=clearAttackDistance(player,aim,weapon.reach);
  const angle=Math.atan2(aim.y,aim.x);
  run.effects.push({type:weapon.style,x:player.x,y:player.y,
    endX:player.x+aim.x*wallRange,endY:player.y+aim.y*wallRange,angle,
    radius:weapon.reach,t:0,duration:.24,color:weapon.color});
  for (const enemy of run.enemies) {
    const dx=enemy.x-player.x, dy=enemy.y-player.y;
    const along=dx*aim.x+dy*aim.y;
    const across=Math.abs(dx*aim.y-dy*aim.x);
    const length=Math.hypot(dx,dy);
    const hits=weapon.style === 'arc'
      ? length < weapon.reach+enemy.radius && along >= length*.18 &&
        clearAttackDistance(player,{x:dx/Math.max(1,length),y:dy/Math.max(1,length)},length) >= length-enemy.radius
      : along > 0 && along <= wallRange+enemy.radius && across < 13+enemy.radius;
    if (hits) dealDamage(enemy,weapon.damage);
  }
}
