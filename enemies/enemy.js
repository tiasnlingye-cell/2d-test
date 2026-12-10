const SLIMES = {
  moss: { hp: 4, speed: 91, radius: 13, tint: ['#104136','#288c64','#52d183','#b3ffb3'], contact: 1 },
  amber: { hp: 5, speed: 72, radius: 14, tint: ['#593721','#bb673e','#f0aa53','#ffdfa1'], contact: 1, spits: true },
  violet: { hp: 9, speed: 62, radius: 19, tint: ['#392851','#6e50a4','#a480e1','#edc2ff'], contact: 1 },
  guardian: { hp: 24, speed: 66, radius: 28, tint: ['#472754','#9750a9','#ce78de','#ffc2ff'], contact: 2, spits: true, guard: true }
};

const ROBOTS = {
  scavenger: { name:'锈爪拾荒机', hp: 5, speed: 114, radius: 16, height: 34, contact: 1, color:'#ffc16c' },
  crusher: { name:'履带破拆机', hp: 10, speed: 65, radius: 22, height: 46, contact: 2, color:'#dee697', charge:true },
  cutter: { name:'断片切割机', hp: 7, speed: 86, radius: 18, height: 48, contact: 1, color:'#c3e8ac', charge:true },
  gunner: { name:'裂管炮台', hp: 6, speed: 64, radius: 17, height: 41, contact: 1,
    color:'#ffb371', spits:true, fireRate:2.2, ballSpeed:230 },
  scout: { name:'断翼侦察机', hp: 6, speed: 95, radius: 17, height: 36, contact: 1,
    color:'#76e7ef', spits:true, fireRate:1.8, ballSpeed:210, hover:true },
  sentry: { name:'残响哨卫', hp: 25, speed: 73, radius: 29, height: 68, contact: 2,
    color:'#f8a8fa', spits:true, guard:true, fireRate:1.55, ballSpeed:210 }
};
const ENEMIES = { ...SLIMES, ...ROBOTS };

function dealDamage(enemy, damage, slow = 0) {
  if (enemy.hp <= 0) return;
  enemy.hp -= damage;
  enemy.hit = .12;
  enemy.stun = Math.max(enemy.stun, slow);
  particleBurst(enemy.x, enemy.y, enemy.spec.color || enemy.spec.tint[3], enemy.hp > 0 ? 5 : 19);
}

function updateEnemies(dt) {
  const player = run.player;
  for (const enemy of run.enemies) {
    if (enemy.hp <= 0) continue;
    enemy.hit -= dt;
    enemy.stun = Math.max(0, enemy.stun - dt);
    enemy.disabled = Math.max(0, enemy.disabled - dt);
    if (enemy.disabled > 0) continue;
    enemy.phase += dt * (enemy.stun ? 3 : 7);
    const distance = gap(player, enemy) || 1;
    let dx = (player.x - enemy.x) / distance;
    let dy = (player.y - enemy.y) / distance;
    let speed = enemy.spec.speed * (enemy.stun > 0 ? .29 : 1);
    if (enemy.spec.charge) speed *= Math.sin(enemy.phase * .55) > .72 ? 1.62 : .78;

    if (enemy.spec.spits) {
      enemy.spit -= dt * (enemy.stun ? .45 : 1);
      if (enemy.spit <= 0 && distance < 355 && !run.ending) {
        const angle = Math.atan2(dy, dx);
        const spread = enemy.spec.guard ? [-.24, 0, .24] : [0];
        const ballSpeed = enemy.spec.ballSpeed || 203;
        for (const extra of spread) {
          run.projectiles.push({ x: enemy.x, y: enemy.y, vx: Math.cos(angle + extra) * ballSpeed,
            vy: Math.sin(angle + extra) * ballSpeed, life: 1.9, ally: false, r: 5,
            color: enemy.spec.color || enemy.spec.tint[3] });
        }
        enemy.spit = enemy.spec.fireRate || 2.0;
      }
      if (distance < 100 && !enemy.spec.guard) { dx *= -.75; dy *= -.75; }
      else if (distance < 192 && !enemy.spec.guard) speed *= .29;
    }

    if (distance < player.radius + enemy.radius + 4) hurtPlayer(enemy.spec.contact, enemy);
    if (run.ending) return;
    for (const peer of run.enemies) {
      if (peer === enemy || peer.hp <= 0) continue;
      const spacing = gap(enemy, peer);
      const want = enemy.radius + peer.radius;
      if (spacing < want && spacing > .01) {
        const repulsion = (want - spacing) / want;
        dx += (enemy.x - peer.x) / spacing * repulsion;
        dy += (enemy.y - peer.y) / spacing * repulsion;
      }
    }
    const sidestep = Math.sin(enemy.phase * .44) * .25 * enemy.dir;
    moveActor(enemy, (dx - dy * sidestep) * speed * dt, (dy + dx * sidestep) * speed * dt, run.active);
    if (Math.abs(dx) > .13) enemy.facing = Math.sign(dx);
  }
}
