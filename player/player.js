function hurtPlayer(amount,source) {
  const p=run.player;
  if (p.invulnerable>0 || run.ending) return;
  p.hp=Math.max(0,p.hp-amount);
  p.invulnerable=.95;
  run.flash=.24;
  const length=gap(p,source)||1;
  moveActor(p,(p.x-source.x)/length*21,(p.y-source.y)/length*21,run.active);
  particleBurst(p.x,p.y,'#ff988a',10);
  if (!p.hp) finishRun(false);
}

function aimFrom(origin,useCursor,range=300) {
  let aim=useCursor && cursor.active ? worldPoint(cursor.x,cursor.y) : null;
  if (!aim) aim=run.enemies.reduce((best,enemy)=>
    enemy.hp>0 && gap(origin,enemy)<(best ? gap(origin,best) : range) ? enemy : best,null);
  if (!aim || gap(origin,aim)<.5) return {x:run.player.facing,y:0};
  const angle=Math.atan2(aim.y-origin.y,aim.x-origin.x);
  return {x:Math.cos(angle),y:Math.sin(angle)};
}

function attackPose(aim, weapon=null) {
  const p=run.player;
  p.attackFacing=Math.abs(aim.x)>.13 ? Math.sign(aim.x) : p.facing;
  p.attackMotion=p.moving ? (p.facing>0 ? 1 : 2) : 0;
  p.poseWeapon=weapon;
  p.released=.15;
}

function attack(useCursor=false) {
  if (!run || gamePaused || merchantOpen || run.ending || run.player.shot>0) return;
  const p=run.player;
  if (run.slot) {
    const item=run.weapons[run.slot-1];
    if (item) weaponAttack(item,useCursor);
    else { p.shot=.28; notify('武器槽为空，按 1 切回无武器攻击',1.3); }
    return;
  }
  const origin=run.companion || p;
  const aim=aimFrom(origin,useCursor);
  p.shot=run.character.shotDelay;
  attackPose(aim);
  run.character.primary(origin,aim);
}

function castSkill(useCursor=false) {
  if (!run || gamePaused || merchantOpen || run.ending || run.player.skill>0) return;
  const p=run.player;
  const origin=run.companion || p;
  const aim=aimFrom(origin,useCursor,390);
  p.skill=run.character.skillDelay;
  attackPose(aim);
  p.released=.26;
  run.character.skill(origin,aim);
  playSignal(false);
}

function moveCompanion(dt) {
  const companion=run.companion;
  if (!companion) return;
  const p=run.player;
  const x=p.x-p.facing*33,y=p.y+10;
  const target=canOccupy(x,y,6,run.active) ? {x,y} : p;
  const blend=canOccupy(companion.x,companion.y,3,run.active) ? 1-Math.exp(-10*dt) : 1;
  companion.x+=(target.x-companion.x)*blend;
  companion.y+=(target.y-companion.y)*blend;
  companion.firing=Math.max(0,companion.firing-dt);
}

function movePlayer(dt) {
  const p=run.player,keys=commands.keys;
  const dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+commands.stickX;
  const dy=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))+commands.stickY;
  const rate=Math.hypot(dx,dy);
  p.moving=false;
  if (rate>.07) {
    const before={x:p.x,y:p.y};
    const stride=run.character.speed*dt/Math.max(1,rate);
    moveActor(p,dx*stride,dy*stride,run.active);
    p.moving=gap(p,before)>.05;
    if (p.moving) {
      p.phase=(p.phase+dt*13)%24;
      p.spriteView=characterView(dx,dy);
    }
    if (Math.abs(dx)>.12) p.facing=Math.sign(dx);
  }
  const crossed=run.plan.rooms.find(room=>inside(p.x,p.y,room,27));
  if (crossed && crossed!==run.area) enterArea(crossed);
  p.shot=Math.max(0,p.shot-dt);
  p.skill=Math.max(0,p.skill-dt);
  p.shield=Math.max(0,p.shield-dt);
  p.released=Math.max(0,p.released-dt);
  p.invulnerable=Math.max(0,p.invulnerable-dt);
  p.mana=Math.min(p.maxMana,p.mana+dt*4.4);
  moveCompanion(dt);
  if (commands.canvasAttack || commands.buttonAttack || keys.has('KeyJ')) attack(commands.canvasAttack);
}
