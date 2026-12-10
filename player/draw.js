function drawPlayer(ctx, player) {
  const height = 59;
  ellipse(ctx, '#06111dd8', player.x, player.y + 1, 16, 6);
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 17) % 2) ctx.globalAlpha = .46;
  paintCombatPose(ctx, run.form, player, height);
  ctx.globalAlpha = 1;
}

function drawCompanion(ctx, companion) {
  const { x, y } = companion;
  const float = 8 + Math.sin(run.t * 5.5) * 3;
  ellipse(ctx, '#081321a0', x, y + 2, 13, 4);
  paintSprite(ctx, droneSheet, droneFrame, x, y - float, 32, companion.facing);
  if (companion.firing > 0) {
    const alpha = Math.min(1, companion.firing * 7);
    ctx.globalAlpha = alpha;
    fill(ctx, '#adf6ff', x + companion.facing * 7 - 2, y - float - 16, 5, 4);
    ctx.globalAlpha = 1;
  }
}
