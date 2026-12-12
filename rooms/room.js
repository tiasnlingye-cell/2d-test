function enterArea(room) {
  run.area = room;
  run.seen.add(room.id);
  run.projectiles.length = 0;
  run.effects.length = 0;
  run.particles.length = 0;
  if (!room.wave.length || run.cleared.has(room.id)) return;
  run.active = room;
  const spots = [
    [0.23, 0.24],
    [0.72, 0.23],
    [0.29, 0.74],
    [0.76, 0.72],
    [0.53, 0.52],
  ];
  const player = run.player;
  const ordered = spots
    .map(([rx, ry]) => ({ x: (room.x + room.w * rx) * TILE, y: (room.y + room.h * ry) * TILE }))
    .sort((a, b) => gap(b, player) - gap(a, player));
  const n = run.floor;
  run.enemies = room.wave.map((kind, i) => {
    const base = currentMap.enemies[kind] || ENEMIES[kind];
    const spec = {
      ...base,
      hp: Math.round(base.hp * (1 + n * 0.24)),
      speed: base.speed * (1 + n * 0.065),
      contact: base.contact + Math.floor(n / 3),
      ballSpeed: (base.ballSpeed || 203) * (1 + n * 0.075),
    };
    return {
      ...ordered[i],
      kind,
      spec,
      hp: spec.hp,
      radius: spec.radius,
      stun: 0,
      disabled: 0,
      hit: 0,
      spit: 0.84 + i * 0.25,
      phase: i * 1.7,
      dir: i % 2 ? -1 : 1,
    };
  });
  currentMap.enter?.(room);
  notify(room.label + ' · 清理敌人后开门', 1.8);
}
