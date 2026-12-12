const robotFrames = {
  scavenger: [71, 107, 340, 345],
  crusher: [493, 84, 516, 367],
  cutter: [1047, 49, 469, 415],
  gunner: [72, 577, 350, 384],
  scout: [507, 567, 415, 360],
  sentry: [982, 544, 540, 450]
};

const slimePixels = [
  '......oooo......',
  '....oohhhhoo....',
  '...ohhhhhhhho...',
  '..ohhwwhhhhmmo..',
  '..ohwhhhhhmmmo..',
  '.ohhhhehmmehmo.',
  '.ohmmmemmmemmo.',
  '.ommmmmmmmmmmo.',
  '.ommmmmmmmbbbo.',
  '..obbbbbbbbbo..',
  '...ooooooooo...'
];
function drawSlime(ctx, enemy) {
  const { x, y, spec } = enemy;
  const r = enemy.radius;
  const stride = Math.sin(enemy.phase);
  const width = r * 2.12 * (1 - stride * .085);
  const height = r * 1.55 * (1 + stride * .12);
  const blockX = width / 16;
  const blockY = height / slimePixels.length;
  const startX = x - width / 2;
  const startY = y - height - Math.max(0, stride) * r * .12;
  const [outline, shadow, body, shine] = spec.tint;
  const palette = { o:'#090f1b', b:shadow, m:body, h:enemy.hit > 0 ? '#fff1df' : body, w:shine, e:outline };
  ellipse(ctx, '#081321be', x, y + 1, r * .9, r * .26);
  slimePixels.forEach((row, sy) => {
    [...row.padEnd(16, '.')].forEach((pixel, sx) => {
      if (palette[pixel]) fill(ctx, palette[pixel], startX + sx * blockX, startY + sy * blockY, blockX, blockY);
    });
  });
  if (enemy.hp < spec.hp || spec.guard) {
    fill(ctx, '#191a30', x - r, startY - 7, r * 2, 3);
    fill(ctx, shine, x - r, startY - 7, r * 2 * enemy.hp / spec.hp, 3);
  }
  if (enemy.stun > 0) {
    fill(ctx, '#8bfee1', x - r * .65, startY - 10, 3, 3);
    fill(ctx, '#aedcfa', x + r * .55, startY - 8, 3, 3);
  }
}

function drawRobot(ctx, enemy) {
  const { x, y, spec } = enemy;
  const hover = spec.hover || spec.guard ? 5 + Math.sin(enemy.phase) * 3 : Math.sin(enemy.phase) * 1.25;
  const lean = enemy.disabled > 0 ? 0 : Math.sin(enemy.phase * 1.4) * (spec.charge ? .055 : .025);
  ellipse(ctx, '#08111cc9', x, y + 2, enemy.radius * .95, enemy.radius * .3);
  ctx.globalAlpha = enemy.hit > 0 ? .74 : 1;
  paintSprite(ctx, currentMap.images.robots, robotFrames[enemy.kind], x, y - hover, spec.height, enemy.facing || 1, lean);
  ctx.globalAlpha = 1;
  if (enemy.hp < spec.hp || spec.guard) {
    fill(ctx, '#211c31', x - enemy.radius, y - spec.height - hover - 8, enemy.radius * 2, 3);
    fill(ctx, spec.color, x - enemy.radius, y - spec.height - hover - 8, enemy.radius * 2 * enemy.hp / spec.hp, 3);
  }
  if (enemy.disabled > 0) {
    const offset = Math.sin(run.t * 27) * 5;
    fill(ctx, '#83eaff', x - 15 + offset, y - spec.height - 12, 6, 3);
    fill(ctx, '#d6f7ff', x + 9 - offset, y - spec.height - 16, 5, 3);
  }
}
