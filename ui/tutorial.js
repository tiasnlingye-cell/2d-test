const guide = document.getElementById('first-floor-guide');

function firstFloorObjective() {
  if(inFoundry()&&!run.ending)return foundryGoal();
  if(inForest()&&!run.ending)return forestGoal();
  if (run.floor!==0 || run.ending) return '';
  if (run.chest?.open) return '前往发光的传送门，进入第 2 关。';
  if (run.chest) return '区域 3/3 已清理。靠近金币奖励箱，点击或按 E 开箱。';

  const progress = run.cleared.size+'/3';
  if (run.active) return '清理'+run.active.label+'的敌人。已完成 '+progress+' 个区域。';
  if (run.cleared.size===2) return '前往传送室，清理最后一个区域，然后开箱。';
  if (run.cleared.has('cargo')) return '沿上方通道前往侧翼舱。已清理 '+progress+' 个区域。';
  if (!run.seen.has('cargo') && !run.weapons.some(Boolean)) {
    if (!run.slot) return '按 2 或 3 选择武器槽，也可点击底部的空槽。';
    return '靠近商人后点击交易，或按 E 购买武器。';
  }
  return '沿右侧通道进入中转室，开始清理本关的 3 个区域。';
}

function updateFirstFloorGuide() {
  const objective = firstFloorObjective();
  setText(guide.firstElementChild,inFoundry()?'废都目标':inForest()?'森林目标':'首关目标');
  guide.hidden = !objective;
  setText(guide.lastElementChild,objective);
  guide.classList.toggle('choose-slot',Boolean(!inAdventure() && objective && !run.seen.has('cargo') && !run.slot && !run.weapons.some(Boolean)));
}
