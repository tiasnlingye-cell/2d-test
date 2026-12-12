const TILE = 32;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const inside = (x, y, r, margin = 0) =>
  x >= r.x * TILE + margin &&
  y >= r.y * TILE + margin &&
  x < (r.x + r.w) * TILE - margin &&
  y < (r.y + r.h) * TILE - margin;
const hash = (x, y) => (((Math.imul(x + 43, 78161) ^ Math.imul(y + 19, 9007)) >>> 0) % 101) / 101;

// 镜头裁剪只影响绘制，不改变碰撞或存档。cell 为格子单位，rect 为世界像素。
function visibleRect(x, y, w, h) {
  return (
    x + w >= view.x &&
    y + h >= view.y &&
    x <= view.x + view.width / view.zoom &&
    y <= view.y + view.height / view.zoom
  );
}
function visibleCell(r) {
  return visibleRect(r.x * TILE, r.y * TILE, r.w * TILE, r.h * TILE);
}

function floorAt(x, y) {
  if (x < 0 || y < 0 || !run) return false;
  return Boolean(run.plan.tiles[Math.floor(y / TILE)]?.[Math.floor(x / TILE)]);
}

function finalUnlocked() {
  return currentMap.meta.locks.every((id) => run.cleared.has(id));
}

function canOccupy(x, y, radius = 0, arena = null) {
  if (arena && !inside(x, y, arena, radius + 4)) return false;
  if (!finalUnlocked() && inside(x, y, run.plan.gate, -radius)) return false;
  if (run.plan.pillars?.some((p) => Math.abs(x - p.x) < 21 + radius && Math.abs(y - p.y) < 15 + radius))
    return false;
  const edge = radius * 0.72;
  return (
    floorAt(x - edge, y - edge) &&
    floorAt(x + edge, y - edge) &&
    floorAt(x - edge, y + edge) &&
    floorAt(x + edge, y + edge)
  );
}

function moveActor(actor, dx, dy, arena) {
  if (canOccupy(actor.x + dx, actor.y, actor.radius, arena)) actor.x += dx;
  if (canOccupy(actor.x, actor.y + dy, actor.radius, arena)) actor.y += dy;
}
