// 大厅进入、退出、设置和通知。地图传送由 portal/travel.js 负责。
function informHall(message, denied = false) {
  window.clearTimeout(hall.toastTimer);
  hubToast.hidden = false;
  hubToast.textContent = message;
  hubToast.classList.toggle('denied', denied);
  hall.toastTimer = window.setTimeout(() => {
    hubToast.hidden = true;
  }, 2600);
}

settingsButton.addEventListener('click', () => {
  if (hall.locked || conversation) return;
  stopHallWalking();
  hallSettings.showModal();
});

function showStationLobby(result = '') {
  stopStation();
  dialoguePortraits ??= new Map(
    Object.keys(CHARACTERS).map((actor) => {
      const image = new Image();
      image.alt = '';
      image.className = 'projection-hero';
      image.src = 'player/art/' + actor + '/portrait.webp';
      image.decode().catch(() => {});
      return [actor, image];
    })
  );
  titleScreen.hidden = true;
  stationLevel.hidden = true;
  stationLobby.hidden = false;
  hubControls.inert = false;
  hall.locked = false;
  stopHallWalking();
  Object.assign(hall, hallSpawn);
  hall.spriteView = 'front';
  layoutHallActor();
  report.textContent = result;
  report.hidden = !result;
  renderForm(activeForm);
  portalEntry.focus({ preventScroll: true });
  cancelAnimationFrame(hall.frame);
  hall.time = performance.now();
  hall.frame = requestAnimationFrame(stepHall);
}

function leaveToTitle() {
  if (hall.locked || conversation) return;
  stopHallWalking();
  cancelAnimationFrame(hall.frame);
  stopStation();
  stopVoice();
  stationLevel.hidden = true;
  stationLobby.hidden = true;
  titleScreen.hidden = false;
  returnToTitle();
}

toTitleButton.addEventListener('click', leaveToTitle);
