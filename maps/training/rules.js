// 训练关专属教学、清场提示和结算。
((map) => {
  function firstFloorObjective() {
    if (run.floor !== 0 || run.ending) return '';
    if (run.chest?.open) return '前往发光的传送门，进入第 2 关。';
    if (run.chest) return '区域 3/3 已清理。靠近金币奖励箱，点击或按 E 开箱。';

    const progress = run.cleared.size + '/3';
    if (run.active) return '清理' + run.active.label + '的敌人。已完成 ' + progress + ' 个区域。';
    if (run.cleared.size === 2) return '前往传送室，清理最后一个区域，然后开箱。';
    if (run.cleared.has('cargo')) return '沿上方通道前往侧翼舱。已清理 ' + progress + ' 个区域。';
    if (!run.seen.has('cargo') && !run.weapons.some(Boolean)) {
      if (!run.slot) return '按 2 或 3 选择武器槽，也可点击底部的空槽。';
      return '靠近商人后点击交易，或按 E 购买武器。';
    }
    return '沿右侧通道进入中转室，开始清理本关的 3 个区域。';
  }

  map.goal = firstFloorObjective;
  map.highlightSlot = () => !run.seen.has('cargo') && !run.slot && !run.weapons.some(Boolean);
  map.reward = (room, recovered) => {
    notify(
      finalUnlocked() ? '通向传送室的闸门已开启' : '区域已清理' + (recovered ? ' · 回复 1 点生命' : ''),
      2.4
    );
  };
  map.result = (won) =>
    won
      ? '已完成 ' + map.meta.floors + ' 关 · 关闭裂隙 · 剩余 ' + run.gold + ' 金币'
      : '第 ' + (run.floor + 1) + ' 关探索中断 · 可从存档继续';
})(document.currentScript.runtime);
