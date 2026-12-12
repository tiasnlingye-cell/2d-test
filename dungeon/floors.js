// 公共层负责开局、清场和结算。地图差异交给 rules.js。
function beginFloor(index) {
  const plan = currentMap.plan(index);
  plan.combatCount = plan.rooms.filter((r) => r.wave.length).length;
  run.plan = plan;
  run.floor = index;
  run.active = null;
  run.area = plan.byId.dock;
  run.cleared = new Set();
  run.seen = new Set(['dock']);
  run.enemies = [];
  run.projectiles = [];
  run.effects = [];
  run.particles = [];
  run.drops = [];
  run.stock = new Set(Object.keys(WEAPONS));
  run.chest = null;
  run.ending = 0;
  run.flash = 0;
  currentMap.reset?.();
  const p = run.player;
  Object.assign(p, plan.spawn, {
    moving: false,
    spriteView: 'front',
    shot: 0,
    skill: 0,
    shield: 0,
    released: 0,
    invulnerable: 0.45,
    poseWeapon: null,
    mana: index === 0 ? p.maxMana : Math.min(p.maxMana, p.mana + 10),
  });
  if (index > 0) p.hp = Math.min(run.character.hp, p.hp + 2);
  if (run.companion) Object.assign(run.companion, { x: p.x - 24, y: p.y + 8, firing: 0 });
  moveCamera(true);
  if (index) notify('第 ' + (index + 1) + ' 关 · 出生地商人可购武器', 3.3);
  updateHud();
}

function finishRun(won) {
  if (run.ending) return;
  run.result = currentMap.result(won);
  if (won) storeWorld({ won: true });
  run.ending = won ? 1.2 : 1;
  run.projectiles.length = 0;
  if (won) run.effects.push({ ...run.plan.exit, radius: 180, t: 0, duration: 1, color: '#b192ff' });
  notify(won ? '裂隙已关闭，正在返回大厅' : '生命耗尽，正在返回大厅', 3);
}

function completeArea() {
  const room = run.active;
  run.cleared.add(room.id);
  currentMap.cleared?.(room);
  run.active = null;
  run.projectiles.length = 0;
  const recovered = run.player.hp < run.character.hp;
  run.player.hp = Math.min(run.character.hp, run.player.hp + run.character.recovery);
  if (recovered) particleBurst(run.player.x, run.player.y, '#acfcc8', 11);
  playSignal(false);
  if (room.id === 'rift') {
    run.chest = { ...run.plan.reward, open: false, gold: 24 + run.floor * 7 };
    notify('奖励箱已出现，靠近按 E 开启', 3.2);
  } else {
    currentMap.reward(room, recovered);
  }
  saveWorld();
}
