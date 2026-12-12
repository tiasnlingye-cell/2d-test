// 单图快照。保留原键名；图片、静态布局、绘制缓存和瞬时特效不存档。
const worldKey = (id) => '2d-test:beta:world:1:' + id;
function readWorld(id) {
  try {
    return JSON.parse(localStorage.getItem(worldKey(id)) || 'null');
  } catch {
    return null;
  }
}
function storeWorld(data) {
  try {
    localStorage.setItem(worldKey(run.world), JSON.stringify(data));
    return true;
  } catch {
    notify('存档失败，请检查浏览器存储权限', 5);
    return false;
  }
}
function saveWorld() {
  if (!run || run.ending || !run.plan) return false;
  const { plan, character, area, active, cleared, seen, stock, effects, particles, ...state } = run;
  return storeWorld({
    ...state,
    area: area.id,
    active: active?.id,
    cleared: [...cleared],
    seen: [...seen],
    stock: [...stock],
  });
}
function restoreWorld(s) {
  const plan = run.plan;
  if (s.world !== run.world || !plan.byId[s.area] || (s.active && !plan.byId[s.active]))
    throw new Error('存档区域与地图不匹配');
  Object.assign(run, s, {
    plan,
    area: plan.byId[s.area],
    active: plan.byId[s.active] || null,
    cleared: new Set(s.cleared),
    seen: new Set(s.seen),
    stock: new Set(s.stock),
  });
  // 地图自行补齐旧版本缺失的机关字段，不重置已经开始的攻击。
  currentMap.restore?.();
  run.player.invulnerable = 1;
  moveCamera(true);
  updateHud();
}
window.addEventListener('pagehide', saveWorld);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveWorld();
});
document.getElementById('save-return').onclick = () => {
  if (saveWorld()) showStationLobby('已保存 · ' + worlds[run.world].title);
};
