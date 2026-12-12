// 共用门、商人和掉落物。地图地表统一放在 maps/<id>/scene.js。
function door(ctx, gate, color) {
  const x = gate.x * TILE;
  const y = gate.y * TILE;
  const w = gate.w * TILE;
  const h = gate.h * TILE;
  fill(ctx, '#221c2b', x, y, w, h);
  fill(ctx, color, x + 2, y + 2, w - 4, h - 4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 2, y + 2, w - 4, h - 4);
  ctx.clip();
  ctx.strokeStyle = '#1a202f';
  ctx.lineWidth = 4;
  for (let offset = -h; offset < w + h; offset += 12) {
    ctx.beginPath();
    ctx.moveTo(x + offset, y + h);
    ctx.lineTo(x + offset + h, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDoors(ctx) {
  if (!finalUnlocked() && visibleCell(run.plan.gate)) door(ctx, run.plan.gate, '#bf8960');
  if (!run.active) return;
  for (const link of run.plan.links) {
    const room = run.active;
    if (link.a !== room.id && link.b !== room.id) continue;
    const other = run.plan.byId[link.a === room.id ? link.b : link.a];
    const horizontal = room.x + room.w <= other.x || other.x + other.w <= room.x;
    const gate = horizontal
      ? { x: (room.x < other.x ? room.x + room.w : room.x) - 0.21, y: link.y, w: 0.42, h: link.h }
      : { x: link.x, y: (room.y < other.y ? room.y + room.h : room.y) - 0.21, w: link.w, h: 0.42 };
    door(ctx, gate, '#c37877');
  }
}

function drawFloorObjects(ctx) {
  const vendor = run.plan.merchant;
  if (!run.active && visibleRect(vendor.x - 40, vendor.y - 60, 80, 70)) {
    ellipse(ctx, '#071823a3', vendor.x, vendor.y + 1, 19, 5);
    paintForm(ctx, 'mechanic', vendor.x, vendor.y + 1, 57);
  }
  for (const drop of run.drops) {
    if (!visibleRect(drop.x - 40, drop.y - 42, 80, 52)) continue;
    ellipse(ctx, '#4d5a539c', drop.x, drop.y + 2, 17, 6);
    const key = drop.weapon.id;
    paintSprite(ctx, lootSheet, weaponArt[key], drop.x, drop.y, 32);
  }
  if (run.chest && visibleRect(run.chest.x - 55, run.chest.y - 53, 110, 65)) {
    const { x, y, open } = run.chest;
    ellipse(ctx, '#6e4b267a', x, y + 1, 25, 8);
    paintSprite(ctx, lootSheet, weaponArt[open ? 'chest-open' : 'chest'], x, y + 2, open ? 49 : 34);
  }
  if (run.chest?.open && hasNextFloor()) {
    const { x, y } = run.plan.exit;
    const pulse = Math.sin(run.t * 5) * 0.13 + 0.55;
    ctx.save();
    ctx.globalAlpha = pulse;
    ellipse(ctx, '#6c6bd5', x, y, 33, 19);
    ellipse(ctx, '#a493ff', x, y, 22, 13);
    ctx.restore();
  }
}
