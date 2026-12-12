// 商人、掉落、奖励箱和跨层交互。
function floorInteractions() {
  if (!run || run.ending || gamePaused || merchantOpen) return [];
  const options = [];
  if (!run.active) {
    options.push({
      type: 'shop',
      loc: run.plan.merchant,
      name: '与商人交易',
      target: '商人',
      range: 104,
      offset: 67,
      hitY: 28,
    });
    if (run.chest && !run.chest.open)
      options.push({
        type: 'chest',
        loc: run.chest,
        name: '打开金币奖励箱',
        target: '奖励箱',
        range: 83,
        offset: 48,
        hitY: 14,
      });
    if (run.chest?.open && hasNextFloor())
      options.push({
        type: 'next',
        loc: run.plan.exit,
        name: '前往第 ' + (run.floor + 2) + ' 关',
        target: '传送门',
        range: 92,
        offset: 38,
        hitY: 0,
      });
  }
  for (const drop of run.drops) {
    if (run.t >= drop.availableAt)
      options.push({
        type: 'drop',
        loc: drop,
        name: '拾取' + WEAPONS[drop.weapon.id].name,
        target: '掉落的武器',
        range: 68,
        hitY: 12,
      });
  }
  return options;
}

function floorInteraction(options = floorInteractions()) {
  return options
    .filter((action) => gap(run.player, action.loc) < action.range)
    .sort((a, b) => gap(run.player, a.loc) - gap(run.player, b.loc))[0];
}

function floorInteractionAt(point) {
  return floorInteractions().find(
    (action) => gap(point, { x: action.loc.x, y: action.loc.y - action.hitY }) < 34
  );
}

function useFloorInteraction(action = floorInteraction()) {
  if (!action || !run || gamePaused || merchantOpen || run.ending) return false;
  if (gap(run.player, action.loc) >= action.range) {
    notify('请先靠近' + action.target + '，再点击或按 E。', 2.5);
    return true;
  }
  if (action.type === 'shop') openMerchant();
  else if (action.type === 'drop') {
    if (!run.slot) {
      notify('1 为无武器状态，请切到 2 或 3 再拾取', 2.5);
      return true;
    }
    const dropIndex = run.drops.indexOf(action.loc);
    if (dropIndex < 0) return false;
    run.drops.splice(dropIndex, 1);
    equipWeapon(action.loc.weapon);
    notify('已拾取' + WEAPONS[action.loc.weapon.id].name, 1.7);
  } else if (action.type === 'chest') {
    if (run.chest.open) return true;
    run.chest.open = true;
    run.gold += run.chest.gold;
    particleBurst(run.chest.x, run.chest.y, '#ffdb82', 18);
    playSignal(false);
    if (!hasNextFloor()) finishRun(true);
    else notify('金币 +' + run.chest.gold + ' · 前方传送门已解锁', 3);
  } else if (action.type === 'next') beginFloor(run.floor + 1);
  saveWorld();
  updateHud();
  return true;
}
