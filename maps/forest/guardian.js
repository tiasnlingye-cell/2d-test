// 本图首领与机关更新。由战斗主循环调用，禁止另起计时器或动画循环。
((map) => {
  map.enemies.elder = { hp: 96, speed: 0, radius: 53, contact: 2, color: '#ffc45e' };
  function forestTick(dt) {
    const r = run,
      p = r.player;
    if (!r.active) {
      if (!r.healed && gap(p, { x: 1056, y: 768 }) < 46 && p.hp < r.character.hp) {
        r.healed = true;
        p.hp = r.character.hp;
        particleBurst(p.x, p.y, '#6effeb', 26);
        notify('回音泉 · 生命恢复，泉水已耗尽', 2);
      }
      return;
    }
    const boss = r.enemies.find((e) => e.kind === 'elder');
    if (!boss && !['south', 'lab'].includes(r.active.id)) return;
    const rage = boss && boss.hp <= boss.spec.hp / 2;
    if (boss && !boss.disabled && (boss.spit -= dt) <= 0) {
      const n = rage ? 14 : 9;
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n + r.t;
        r.projectiles.push({
          x: boss.x,
          y: boss.y,
          vx: 155 * Math.cos(a),
          vy: 155 * Math.sin(a),
          life: 3,
          ally: false,
          r: 6,
          color: '#ffbe55',
        });
      }
      boss.spit = rage ? 2 : 2.9;
    }
    if ((r.rootClock -= dt) <= 0) {
      r.roots = (rage ? [-83, 0, 83] : [0]).map((dx) => ({ x: p.x + dx, y: p.y, life: 1.12 }));
      r.rootClock = rage ? 1.8 : 2.9;
    }
    for (const root of r.roots) {
      root.life -= dt;
      if (root.life < 0.28 && !root.hit) {
        root.hit = true;
        particleBurst(root.x, root.y, '#ffc777', 15);
        if (gap(p, root) < 42) hurtPlayer(1, root);
      }
    }
  }

  map.tick = forestTick;
})(document.currentScript.runtime);
