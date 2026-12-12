// 转场同时加载所选地图。资源失败时回到大厅，避免启动半初始化的战斗。
portalEntry.addEventListener('click', () => {
  if (!hall.locked && !conversation && !atlas.open) showWorlds();
});

async function travel(world, snapshot) {
  if (hall.locked || conversation) return;
  hall.locked = true;
  hubControls.inert = true;
  stopHallWalking();
  cancelAnimationFrame(hall.frame);
  warp.querySelector('p').textContent = '正在前往 · ' + worlds[world].title;
  warp.style.filter = worlds[world].filter || '';
  warp.hidden = false;
  playSignal(true);
  try {
    const animation = new Promise((resolve) => {
      hall.portalTimer = setTimeout(resolve, 2000);
    });
    await Promise.all([prepareMap(world), animation]);
    stationLobby.hidden = true;
    stationLevel.hidden = false;
    startStationLevel(snapshot?.form || activeForm, world, snapshot);
  } catch (error) {
    clearTimeout(hall.portalTimer);
    console.error(error);
    showStationLobby('进入失败，请检查地图文件与存档后重试');
  } finally {
    warp.hidden = true;
    hubControls.inert = false;
    hall.locked = false;
  }
}
