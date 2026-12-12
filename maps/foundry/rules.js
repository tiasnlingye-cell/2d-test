// 新层与清场用 reset，首次进战斗用 enter，读档只用 restore。
((map) => {
  map.reset = () => {
    run.press = null;
    run.pressClock = 1.3;
    run.vertical = false;
  };
  map.enter = (room) => {
    map.reset();
    if (room.id === 'rift') Object.assign(run.enemies[0], { x: 1120, y: 320, spit: 1.5 });
  };
  map.restore = () => {
    if (!Number.isFinite(run.pressClock)) map.reset();
    if (!Array.isArray(run.press?.zones)) run.press = null;
  };
  map.reward = (room) => {
    const gold = room.id === 'scrap' ? 22 : 8;
    run.gold += gold;
    if (room.id === 'repair') run.player.hp = run.character.hp;
    notify(
      room.label +
        ' · 金币 +' +
        gold +
        (room.id === 'repair' ? ' · 生命恢复' : finalUnlocked() ? ' · 熔炉已开启' : ''),
      2.6
    );
  };
  map.result = (won) => (won ? '机械废都 · 零号重工停机' : '探索中断 · 可从上次存档继续');
  map.cleared = map.reset;

  function foundryGoal() {
    if (run.chest) return '靠近熔炉宝箱，按 E 开箱返回';
    if (run.active?.id === 'rift') return '零号重工 · 躲开红带，半血后注意十字冲压';
    if (run.active) return '避开红带 · 引机器人进入冲压区';
    if (finalUnlocked()) return '经中央枢纽向北进入核心熔炉';
    if (run.area.id === 'hub') return '向下返回卸货港，两侧电站恢复供电';
    return (
      (run.cleared.has('cargo')
        ? '前往东区电站'
        : run.cleared.has('lab')
          ? '前往西区电站'
          : '清理卸货港左右两座电站') + ' · 上层支路可补给'
    );
  }
  map.goal = foundryGoal;
})(document.currentScript.runtime);
