function clearAttackDistance(origin,aim,reach,radius=0) {
  let length=0;
  for (let distance=5; distance<=reach+4; distance+=5) {
    if (!canOccupy(origin.x+aim.x*distance,origin.y+aim.y*distance,radius,run.active)) break;
    length=Math.min(reach,distance);
  }
  return length;
}

function spawnShot(origin,aim,shot) {
  run.projectiles.push({x:origin.x+aim.x*12,y:origin.y+aim.y*12,
    vx:aim.x*shot.speed,vy:aim.y*shot.speed,life:shot.range/shot.speed,
    ally:true,r:shot.r,owner:shot.owner,color:shot.color,style:shot.style,
    damage:shot.damage});
  particleBurst(origin.x+aim.x*12,origin.y+aim.y*12,shot.color,4);
}

function updateProjectiles(dt) {
  for (const ball of run.projectiles) {
    ball.x+=ball.vx*dt;
    ball.y+=ball.vy*dt;
    ball.life-=dt;
    if (ball.life<=0 || !canOccupy(ball.x,ball.y,0,run.active)) { ball.life=0; continue; }
    if (ball.ally) {
      const enemy=run.enemies.find(unit=>unit.hp>0 && gap(ball,unit)<unit.radius+ball.r);
      if (enemy) { dealDamage(enemy,ball.damage); ball.life=0; }
    } else if (run.player.shield>0 && gap(ball,run.player)<magneticShieldRadius) {
      particleBurst(ball.x,ball.y,'#ffce7d',4);
      ball.life=0;
    } else if (gap(ball,run.player)<run.player.radius+ball.r) {
      hurtPlayer(1,ball);
      ball.life=0;
    }
  }
  run.projectiles=run.projectiles.filter(ball=>ball.life>0);
}

function particleBurst(x,y,color,count) {
  for (let i=0;i<count;i++) {
    const angle=Math.random()*Math.PI*2;
    const speed=24+Math.random()*90;
    run.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      life:.24+Math.random()*.26,color,size:2+Math.random()*3});
  }
}
