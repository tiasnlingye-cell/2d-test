function droneAttack(origin, aim) {
  origin.firing=.18;
  if (Math.abs(aim.x)>.13) origin.facing=Math.sign(aim.x);
  spawnShot(origin,aim,{speed:520,range:285,r:5,damage:2,owner:'drone',color:'#8edfff'});
}

function droneSurge(origin, aim) {
  const reach=clearAttackDistance(origin,aim,368);
  const endX=origin.x+aim.x*reach, endY=origin.y+aim.y*reach;
  origin.firing=.42;
  if (Math.abs(aim.x)>.13) origin.facing=Math.sign(aim.x);
  run.effects.push({type:'beam',x:origin.x,y:origin.y,endX,endY,t:0,duration:.39,color:'#90deff'});
  for (const enemy of run.enemies) {
    const dx=enemy.x-origin.x,dy=enemy.y-origin.y;
    const along=dx*aim.x+dy*aim.y;
    if (along>=0 && along<=reach && Math.abs(dx*aim.y-dy*aim.x)<13+enemy.radius) {
      dealDamage(enemy,5);
      enemy.disabled=.85;
    }
  }
  particleBurst(endX,endY,'#9cf0ff',12);
}

function leafAttack(origin, aim) {
  spawnShot(origin,aim,{speed:485,range:288,r:6,damage:2,owner:'erin',style:'leaf',color:'#84f9a6'});
}

function leafPulse(origin) {
  run.effects.push({x:origin.x,y:origin.y,radius:164,t:0,duration:.54,color:'#a3ffde'});
  for (const enemy of run.enemies) if (gap(origin,enemy)<164+enemy.radius) dealDamage(enemy,5,2.1);
  run.projectiles=run.projectiles.filter(ball=>ball.ally || gap(origin,ball)>164);
  particleBurst(origin.x,origin.y,'#aeffdc',21);
}

function navigatorAttack(origin, aim) {
  spawnShot(origin,aim,{speed:685,range:314,r:4,damage:2,owner:'navigator',style:'star',color:'#a9bdff'});
}

function navigatorStep(player, aim) {
  const origin={x:player.x,y:player.y};
  const distance=clearAttackDistance(player,aim,125,player.radius);
  player.x+=aim.x*distance;
  player.y+=aim.y*distance;
  player.invulnerable=Math.max(player.invulnerable,.42);
  run.effects.push({
    type:'trail',...origin,endX:player.x,endY:player.y,t:0,duration:.36,color:'#adb7ff'
  });
  for (const enemy of run.enemies) {
    const dx=enemy.x-origin.x,dy=enemy.y-origin.y;
    const along=dx*aim.x+dy*aim.y;
    if (along>0 && along<distance && Math.abs(dx*aim.y-dy*aim.x)<18+enemy.radius) dealDamage(enemy,4);
  }
  particleBurst(player.x,player.y,'#c7d8ff',15);
}

function mechanicStrike(origin, aim) {
  const reach=96;
  const angle=Math.atan2(aim.y,aim.x);
  run.effects.push({type:'arc',x:origin.x,y:origin.y,radius:reach,angle,t:0,duration:.20,color:'#ffad71'});
  for (const enemy of run.enemies) {
    const dx=enemy.x-origin.x,dy=enemy.y-origin.y;
    const distance=gap(enemy,origin);
    if (distance<1 || distance>reach+enemy.radius || dx*aim.x+dy*aim.y<distance*.57) continue;
    if (clearAttackDistance(origin,{x:dx/distance,y:dy/distance},distance)>=distance-enemy.radius) {
      dealDamage(enemy,4,.45);
    }
  }
}

const magneticShieldRadius=96;
function mechanicShield(player) {
  player.shield=2.3;
  run.effects.push({x:player.x,y:player.y,radius:magneticShieldRadius,t:0,duration:.31,color:'#ffd17e'});
  for (const enemy of run.enemies) if (gap(player,enemy)<magneticShieldRadius+enemy.radius) dealDamage(enemy,3,1.2);
  particleBurst(player.x,player.y,'#ffca89',16);
}
