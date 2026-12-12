function fill(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
}

function ellipse(ctx, color, x, y, rx, ry) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawMap() {
  const ctx = miniContext;
  const width = miniCanvas.width;
  const height = miniCanvas.height;
  const scale = Math.min((width - 13) / (run.plan.width * TILE), (height - 8) / (run.plan.height * TILE));
  const x0 = (width - run.plan.width * TILE * scale) / 2;
  const y0 = (height - run.plan.height * TILE * scale) / 2;
  // 小地图上玩家位置与探索状态不变时，不重画整张图。
  const px = Math.round(x0 + run.player.x * scale - 1),
    py = Math.round(y0 + run.player.y * scale - 1);
  const last = run.plan.lastMini;
  if (
    last &&
    last.x === px &&
    last.y === py &&
    last.active === run.active &&
    last.seen === run.seen.size &&
    last.cleared === run.cleared.size
  )
    return;
  run.plan.lastMini = { x: px, y: py, active: run.active, seen: run.seen.size, cleared: run.cleared.size };
  ctx.clearRect(0, 0, width, height);
  for (const link of run.plan.links) {
    fill(
      ctx,
      '#3b606b',
      x0 + link.x * TILE * scale,
      y0 + link.y * TILE * scale,
      link.w * TILE * scale,
      link.h * TILE * scale
    );
  }
  for (const room of run.plan.rooms) {
    const x = x0 + room.x * TILE * scale;
    const y = y0 + room.y * TILE * scale;
    const w = room.w * TILE * scale;
    const h = room.h * TILE * scale;
    const color = run.active === room ? '#d88a8b' : run.cleared.has(room.id) ? '#68c6a5' : '#688f9d';
    fill(ctx, color, x, y, w, h);
    fill(ctx, run.seen.has(room.id) ? '#285159' : '#182b3b', x + 1, y + 1, w - 2, h - 2);
    if (currentMap.meta.rooms && currentMap.meta.locks.includes(room.id))
      fill(ctx, run.cleared.has(room.id) ? '#70ffaa' : room.color, x + w / 2 - 2, y + h / 2 - 2, 4, 4);
    if (room.id === 'rift')
      fill(ctx, finalUnlocked() ? '#bb9cfc' : '#b98c63', x + w / 2 - 2, y + h / 2 - 2, 4, 4);
  }
  fill(ctx, '#ffde83', px, py, 3, 3);
}
function renderStation() {
  const ctx = sceneContext;
  const ratio = view.ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.save();
  ctx.scale(view.zoom, view.zoom);
  ctx.translate(-view.x, -view.y);
  currentMap.draw(ctx);
  drawDoors(ctx);
  drawFloorObjects(ctx);
  const actors = [...run.enemies, run.player];
  if (run.companion) actors.push(run.companion);
  actors.sort((a, b) => a.y - b.y);
  for (const actor of actors) {
    if (actor === run.player) drawPlayer(ctx, actor);
    else if (actor === run.companion) drawCompanion(ctx, actor);
    else if (currentMap.sprites[actor.kind]) currentMap.sprites[actor.kind](ctx, actor);
    else if (ROBOTS[actor.kind]) drawRobot(ctx, actor);
    else drawSlime(ctx, actor);
  }
  drawEffects(ctx);
  ctx.restore();

  const focus = ctx.createRadialGradient(
    view.width * 0.5,
    view.height * 0.5,
    Math.min(view.width, view.height) * 0.16,
    view.width * 0.5,
    view.height * 0.5,
    Math.max(view.width, view.height) * 0.66
  );
  focus.addColorStop(0, '#060c1700');
  focus.addColorStop(1, '#060c1788');
  ctx.fillStyle = focus;
  ctx.fillRect(0, 0, view.width, view.height);
  if (run.flash > 0) {
    ctx.strokeStyle = 'rgba(249,103,113,' + run.flash * 2 + ')';
    ctx.lineWidth = 10;
    ctx.strokeRect(0, 0, view.width, view.height);
  }
  drawMap();
}
