// 目标文案由当前地图提供，公共层只更新界面。
const guide = document.getElementById('first-floor-guide');
function updateFirstFloorGuide() {
  const objective = run.ending ? '' : currentMap.goal();
  setText(guide.firstElementChild, currentMap.meta.guide);
  guide.hidden = !objective;
  setText(guide.lastElementChild, objective);
  guide.classList.toggle('choose-slot', Boolean(objective && currentMap.highlightSlot?.()));
}
