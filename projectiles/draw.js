const erinSpellSheet=makeSheet('player/art/erin/spell.webp',128,128);
const erinSpellFrame=[0,0,128,128];

function drawBeam(ctx, effect, phase) {
  const x = effect.x;
  const y = effect.y - 12;
  const dx = effect.endX - x;
  const dy = effect.endY - 12 - y;
  const length = Math.hypot(dx, dy) || 1;
  const alpha = (1 - phase) ** .7;
  ctx.save();
  ctx.globalAlpha = alpha * .22;
  ctx.strokeStyle = '#7ad8ff';
  ctx.lineWidth = 21;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = effect.color;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x, y);
  for (let i = 1; i < 18; i++) {
    const jitter = Math.sin(i * 4.5 + run.t * 100) * (effect.type === 'thrust' ? 0 : 7) * Math.sin(i / 18 * Math.PI);
    ctx.lineTo(x + dx * i / 18 - dy / length * jitter, y + dy * i / 18 + dx / length * jitter);
  }
  ctx.lineTo(x + dx, y + dy); ctx.stroke();
  ctx.strokeStyle = '#e8fcff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawEffects(ctx) {
  if (run.player.shield>0) {
    ctx.save();
    ctx.globalAlpha=Math.min(.82,run.player.shield*2.2);
    ctx.strokeStyle='#ffd392';
    ctx.lineWidth=2.5;
    ctx.setLineDash([14,7]);
    ctx.lineDashOffset=-run.t*45;
    ctx.beginPath();
    ctx.arc(run.player.x,run.player.y,magneticShieldRadius,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }
  for (const ball of run.projectiles) {
    const angle = Math.atan2(ball.vy, ball.vx);
    if (ball.style === 'orb') {
      ellipse(ctx, '#695294',ball.x,ball.y-9,10,10);
      ellipse(ctx, ball.color,ball.x,ball.y-9,7,7);
      continue;
    }
    if (ball.style === 'leaf') {
      paintSprite(ctx,erinSpellSheet,erinSpellFrame,ball.x,ball.y+5,28,1,angle);
      continue;
    }
    ctx.save();
    ctx.translate(ball.x, ball.y - 9);
    ctx.rotate(angle);
    if (ball.style==='star') {
      fill(ctx,'#566cae',-16,-1,17,3);
      fill(ctx,ball.color,-5,-3,12,6);
      fill(ctx,'#edf3ff',1,-1,8,2);
    } else {
      fill(ctx, ball.ally ? ball.color : '#ab663e', -11, -3, 17, 6);
      fill(ctx, ball.ally ? '#f2ffee' : ball.color, -4, -2, 11, 4);
    }
    ctx.restore();
  }
  for (const effect of run.effects) {
    const phase = effect.t / effect.duration;
    if (effect.type === 'beam' || effect.type === 'thrust') { drawBeam(ctx, effect, phase); continue; }
    if (effect.type === 'trail') { drawStepTrail(ctx,effect,phase); continue; }
    if (effect.type === 'arc') { drawArc(ctx,effect,phase); continue; }
    const radius = effect.radius * (1 - (1 - phase) ** 3);
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = effect.color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = (1 - phase) * .65;
    ctx.beginPath(); ctx.arc(effect.x, effect.y, Math.max(1, radius), 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha *= .16;
    ctx.fill();
    ctx.restore();
  }
  for (const p of run.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 4);
    fill(ctx, p.color, p.x, p.y - 12, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawStepTrail(ctx,effect,phase) {
  ctx.save();
  ctx.globalAlpha=(1-phase)*.8;
  ctx.strokeStyle=effect.color;
  ctx.lineWidth=4;
  ctx.setLineDash([9,6]);
  ctx.beginPath();
  ctx.moveTo(effect.x,effect.y-16);
  ctx.lineTo(effect.endX,effect.endY-16);
  ctx.stroke();
  ctx.restore();
}

function drawArc(ctx,effect,phase) {
  const reach=effect.radius*(.55+.45*phase), angle=effect.angle-.8+phase*.72;
  ctx.save();
  ctx.translate(effect.x,effect.y-7);
  ctx.strokeStyle=effect.color;
  ctx.globalAlpha=(1-phase)*.75;
  ctx.lineWidth=9;
  ctx.beginPath(); ctx.arc(0,0,reach,angle,angle+1.62); ctx.stroke();
  ctx.lineWidth=2;
  ctx.strokeStyle='#eefff4';
  ctx.stroke();
  ctx.restore();
}
