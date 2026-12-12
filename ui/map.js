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
  const scale = Math.min((width-13)/(run.plan.width*TILE),(height-8)/(run.plan.height*TILE));
  const x0 = (width - (run.plan.width*TILE) * scale) / 2;
  const y0 = (height - (run.plan.height*TILE) * scale) / 2;
  ctx.clearRect(0, 0, width, height);
  for (const link of run.plan.links) {
    fill(ctx, '#3b606b', x0 + link.x * TILE * scale, y0 + link.y * TILE * scale,
      link.w * TILE * scale, link.h * TILE * scale);
  }
  for (const room of run.plan.rooms) {
    const x = x0 + room.x * TILE * scale;
    const y = y0 + room.y * TILE * scale;
    const w = room.w * TILE * scale;
    const h = room.h * TILE * scale;
    const color = run.active === room ? '#d88a8b' : run.cleared.has(room.id) ? '#68c6a5' : '#688f9d';
    fill(ctx, color, x, y, w, h);
    fill(ctx, run.seen.has(room.id) ? '#285159' : '#182b3b', x + 1, y + 1, w - 2, h - 2);
    if(inAdventure() && ['cargo','lab'].includes(room.id))fill(ctx,run.cleared.has(room.id)?'#70ffaa':room.color,x+w/2-2,y+h/2-2,4,4);
    if (room.id === 'rift') fill(ctx, finalUnlocked() ? '#bb9cfc' : '#b98c63', x + w / 2 - 2, y + h / 2 - 2, 4, 4);
  }
  fill(ctx, '#ffde83', x0 + run.player.x * scale - 1, y0 + run.player.y * scale - 1, 3, 3);
}
function renderStation() {
  const ctx = sceneContext;
  const ratio = view.ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.save();
  ctx.scale(view.zoom, view.zoom);
  ctx.translate(-view.x, -view.y);
  if(inFoundry())drawFoundry(ctx);
  else if(inForest())drawGrove(ctx);
  else {
  drawHull(ctx);
  drawTerrain(ctx);
  drawRoomMarkings(ctx);
  drawRift(ctx);
  }
  drawDoors(ctx);
  drawFloorObjects(ctx);
  const actors = [...run.enemies, run.player];
  if (run.companion) actors.push(run.companion);
  actors.sort((a, b) => a.y - b.y);
  for (const actor of actors) {
    if (actor === run.player) drawPlayer(ctx, actor);
    else if (actor === run.companion) drawCompanion(ctx, actor);
    else if(actor.kind==="zero")drawZero(ctx,actor);
    else if(actor.kind==="elder")drawElder(ctx,actor);
    else if (ROBOTS[actor.kind]) drawRobot(ctx, actor);
    else drawSlime(ctx, actor);
  }
  drawEffects(ctx);
  ctx.restore();

  const focus = ctx.createRadialGradient(view.width * .5, view.height * .5, Math.min(view.width, view.height) * .16,
    view.width * .5, view.height * .5, Math.max(view.width, view.height) * .66);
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
