const SIMULATION_STEP = 1 / 120;
let run = null;
let lastFrame = 0;
let frameHandle = 0;
let simulationDebt = 0;
let gamePaused = false;
let merchantOpen = false;

// 加载成功后创建会话，静态地图资源保存在 currentMap，不进入存档。
function startStationLevel(form, world, snapshot = null) {
  if (run || currentMap?.id !== world) throw new Error('地图未就绪或会话尚未释放');
  const character = CHARACTERS[form];
  run = {
    world,
    character,
    form,
    gold: 22,
    slot: 0,
    weapons: [null, null],
    t: 0,
    result: '',
    player: {
      hp: character.hp,
      radius: 11,
      facing: 1,
      spriteView: 'front',
      attackFacing: 1,
      attackMotion: 0,
      phase: 0,
      mana: 36,
      maxMana: 36,
    },
    companion: character.drone ? { facing: 1 } : null,
  };
  gamePaused = merchantOpen = false;
  resetBattleUI(character);
  resetInput();
  cursor.active = false;
  resizeStation();
  beginFloor(snapshot?.floor || 0);
  if (snapshot) restoreWorld(snapshot);
  saveWorld();
  resumeClock();
}

function notify(message, seconds) {
  mission.textContent = message;
  run.messageUntil = run.t + seconds;
}

function simulateStation(dt) {
  run.t += dt;
  run.flash = Math.max(0, run.flash - dt);
  if (run.t > run.messageUntil && mission.textContent) mission.textContent = '';
  if (run.ending > 0) {
    run.ending -= dt;
    if (run.ending <= 0) {
      showStationLobby(run.result);
      return;
    }
  } else {
    updateWeapons(dt);
    movePlayer(dt);
    currentMap.tick?.(dt);
    if (!run.ending) updateEnemies(dt);
    if (!run.ending) updateProjectiles(dt);
    run.enemies = run.enemies.filter((enemy) => enemy.hp > 0);
    if (!run.ending && run.active && !run.enemies.length) completeArea();
  }
  run.effects = run.effects.filter((effect) => (effect.t += dt) <= effect.duration);
  run.particles = run.particles.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    return (p.life -= dt) > 0;
  });
}

function stepStation(now) {
  if (!run || gamePaused || merchantOpen) return;
  const elapsed = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  simulationDebt += elapsed;
  while (run && simulationDebt >= SIMULATION_STEP) {
    simulateStation(SIMULATION_STEP);
    simulationDebt -= SIMULATION_STEP;
  }
  if (!run) return;
  moveCamera(false, elapsed);
  renderStation();
  if (!performancePanel.hidden) samplePerformance(now);
  updateHud();
  frameHandle = requestAnimationFrame(stepStation);
}

function resumeClock() {
  sampleStart = 0;
  cancelAnimationFrame(frameHandle);
  lastFrame = performance.now();
  simulationDebt = 0;
  frameHandle = requestAnimationFrame(stepStation);
}

function stopStation() {
  performancePanel.hidden = true;
  cancelAnimationFrame(frameHandle);
  run = null;
  releaseMap();
  gamePaused = merchantOpen = false;
  resetInput();
  closeBattleOverlays();
}
