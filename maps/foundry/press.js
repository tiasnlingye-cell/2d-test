// 本图首领与机关更新。由战斗主循环调用，禁止另起计时器或动画循环。
((map) => {
  map.enemies.zero = {
    hp: 120,
    radius: 55,
    speed: 0,
    contact: 2,
    spits: true,
    guard: true,
    fireRate: 2.1,
    ballSpeed: 190,
    color: '#ff9660',
  };
  function foundryTick(dt) {
    const room = run.active;
    if (!room) return;
    const p = run.player,
      boss = run.enemies.find((e) => e.kind === 'zero');
    const hot = boss && boss.hp <= boss.spec.hp / 2;
    const actors = [p, ...run.enemies];
    for (const belt of room.belts) {
      for (const a of actors) {
        if (a === boss || a.x < belt.x || a.x > belt.x + belt.w || a.y < belt.y || a.y > belt.y + belt.h)
          continue;
        moveActor(a, belt.dir * (hot ? 112 : 76) * dt, 0, room);
      }
    }
    if ((run.pressClock -= dt) <= 0) {
      run.vertical = !run.vertical;
      const v = { x: p.x - 39, y: room.y * 32, w: 78, h: room.h * 32 };
      const h = { x: room.x * 32, y: p.y - 39, w: room.w * 32, h: 78 };
      run.press = { time: 1.18, zones: hot ? [v, h] : [run.vertical ? v : h] };
      run.pressClock = hot ? 2.25 : 3.15;
    }
    const press = run.press;
    if (!press) return;
    press.time -= dt;
    if (press.time <= 0.26 && !press.hit) {
      press.hit = true;
      for (const a of actors) {
        if (
          a === boss ||
          !press.zones.some((z) => a.x >= z.x && a.x <= z.x + z.w && a.y >= z.y && a.y <= z.y + z.h)
        )
          continue;
        if (a === p) hurtPlayer(2, { x: p.x + 1, y: p.y });
        else dealDamage(a, 6, 0.6);
      }
    }
    if (press.time <= 0) run.press = null;
  }

  map.tick = foundryTick;
})(document.currentScript.runtime);
