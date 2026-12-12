// 新层与清场用 reset，首次进战斗用 enter，读档只用 restore。
((map) => {
  map.reset = () => {
    run.roots = [];
    run.rootClock = 1.5;
  };
  map.enter = (room) => {
    map.reset();
    if (room.id === 'rift') Object.assign(run.enemies[0], { x: 1920, y: 768, spit: 2 });
  };
  map.restore = () => {
    if (!Array.isArray(run.roots)) run.roots = [];
    if (!Number.isFinite(run.rootClock)) run.rootClock = 1.5;
  };
  map.reward = (room) => {
    run.gold += 8;
    notify(room.label + ' · 金币 +8' + (finalUnlocked() ? ' · 圣所已开启' : ''), 2.4);
  };
  map.result = (won) => (won ? '永昼森林 · 古树重获新生' : '探索中断 · 可从上次存档继续');
  map.cleared = map.reset;

  function forestGoal() {
    if (run.chest) return '靠近树心宝箱，按 E 领取奖励并返回大厅';
    if (run.active?.id === 'rift') return '避开红圈，石柱能挡住飞来的种子';
    if (run.active) return '清理' + run.area.label + ' · 注意脚下的红圈';
    if (finalUnlocked() && run.area.id === 'spring') return '向东 → 古树圣所';
    if (finalUnlocked() && run.area.id === 'dock') return '向右穿过回音泉，进入古树圣所';
    const sun = run.cleared.has('cargo'),
      moon = run.cleared.has('lab');
    if (run.area.id === 'north' || run.area.id === 'south') return '向右前往祭坛，或原路返回营地';
    if (run.area.id === 'cargo' || run.area.id === 'lab')
      return '向' + (run.area.id === 'cargo' ? '下' : '上') + '返回回音泉';
    return (
      (run.area.id === 'dock' ? '向右到回音泉 · ' : '') +
      (sun ? '向下点亮月坛' : moon ? '向上点亮日坛' : '向上点亮日坛，向下点亮月坛')
    );
  }
  map.goal = forestGoal;
})(document.currentScript.runtime);
