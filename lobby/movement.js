// 大厅寻路、移动和键盘操作。布局碰撞在 rooms/hall/layout.js。
function goInHall(point, arrival = null) {
  if (hall.locked || conversation) return;
  stopHallWalking();
  hall.route = hallRoute(hall, point);
  hall.arrival = arrival;
}

function goToFixture(key, arrival) {
  goInHall(hallCellCenter(hallFixtures[key].approach), arrival);
}

function stopHallWalking() {
  hall.keys.clear();
  hall.route = [];
  hall.arrival = null;
  hall.walking = false;
}

function layoutHallActor() {
  hallActor.style.left = (hall.x * 100).toFixed(2) + '%';
  hallActor.style.top = (hall.y * 100).toFixed(2) + '%';
}

function walkInHall(dt) {
  const { width, height } = hubRoom.getBoundingClientRect();
  if (!width || !height || hall.locked || conversation) return;
  const keys = hall.keys;
  let dx =
    Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'));
  let dy =
    Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'));
  let target = hall.route[0];
  if (target) {
    dx = (target.x - hall.x) * width;
    dy = (target.y - hall.y) * height;
    if (Math.hypot(dx, dy) < 2) {
      hall.x = target.x;
      hall.y = target.y;
      layoutHallActor();
      hall.route.shift();
      if (!hall.route.length) {
        const arrival = hall.arrival;
        stopHallWalking();
        arrival?.();
      }
      return;
    }
  }
  const rate = Math.hypot(dx, dy);
  hall.walking = false;
  if (!rate) return;
  const speed = Math.max(190, Math.min(460, width * 0.5));
  const stride = target ? Math.min(speed * dt, rate) : speed * dt;
  const x = hall.x + ((dx / rate) * stride) / width,
    y = hall.y + ((dy / rate) * stride) / height;
  if (hallCanStand(x, hall.y)) {
    hall.walking = x !== hall.x;
    hall.x = x;
  }
  if (hallCanStand(hall.x, y)) {
    hall.walking = hall.walking || y !== hall.y;
    hall.y = y;
  }
  if (!hall.walking) return;
  if (Math.abs(dx) > 0.15) hall.facing = Math.sign(dx);
  hall.spriteView = characterView(dx, dy);
  hall.phase = (hall.phase + dt * 13) % 24;
  layoutHallActor();
}

function stepHall(time) {
  if (stationLobby.hidden) return;
  const dt = Math.min(0.05, Math.max(0, (time - hall.time) / 1000));
  hall.time = time;
  walkInHall(dt);
  drawHubHero();
  hall.frame = requestAnimationFrame(stepHall);
}

hubRoom.addEventListener('click', (event) => {
  if (hall.locked || conversation || event.target.closest('button, aside, .bed-area')) return;
  const rect = hubRoom.getBoundingClientRect();
  goInHall({ x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height });
});
document.addEventListener('keydown', (event) => {
  if (stationLobby.hidden || atlas.open || avatarPicker.open || hallSettings.open) return;
  if (conversation) {
    if (event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) advanceDialogue();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const target =
        document.activeElement === nextLine && !inspectRoyalCrown.hidden ? inspectRoyalCrown : nextLine;
      target.focus();
    }
    return;
  }
  if (hall.locked) return;
  if (hallKeys.has(event.code)) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    hall.route = [];
    hall.arrival = null;
    hall.keys.add(event.code);
  } else if (event.code === 'KeyT' && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    transformHeld();
  }
});
document.addEventListener('keyup', (event) => hall.keys.delete(event.code));
window.addEventListener('blur', stopHallWalking);
