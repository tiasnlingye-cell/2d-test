// 区域和通道放在这里；机关与奖励另见同目录 rules.js。
((map) => {
  function foundryPlan() {
    const rooms = [],
      links = [],
      belts = [];
    function bay(id, label, x, y, w, h, wave = [], color = '#eab370') {
      rooms.push({ id, label, x, y, w, h, wave, color });
    }
    bay('dock', '卸货港', 26, 40, 18, 12);
    bay('cargo', '西区电站', 2, 40, 18, 12, ['scavenger', 'gunner', 'cutter']);
    bay('lab', '东区电站', 50, 40, 18, 12, ['crusher', 'scout', 'scavenger']);
    bay('scrap', '废料仓', 2, 22, 18, 12, ['gunner', 'scout', 'cutter']);
    bay('repair', '维修库', 50, 22, 18, 12, ['sentry', 'scavenger']);
    bay('hub', '中央枢纽', 26, 22, 18, 12, [], '#7febe6');
    bay('rift', '核心熔炉', 23, 2, 24, 16, ['zero'], '#ff8768');
    for (const [a, b, x, y, w, h] of [
      ['cargo', 'dock', 20, 44, 6, 4],
      ['dock', 'lab', 44, 44, 6, 4],
      ['scrap', 'hub', 20, 26, 6, 4],
      ['hub', 'repair', 44, 26, 6, 4],
      ['scrap', 'cargo', 9, 34, 4, 6],
      ['hub', 'dock', 33, 34, 4, 6],
      ['repair', 'lab', 57, 34, 4, 6],
      ['rift', 'hub', 33, 18, 4, 4],
    ])
      links.push({ a, b, x, y, w, h });
    const tiles = Array.from({ length: 54 }, () => Array(70));
    for (const cell of [...rooms, ...links])
      for (let y = cell.y; y < cell.y + cell.h; y++) tiles[y].fill(cell, cell.x, cell.x + cell.w);
    for (const r of rooms.filter((r) => r.wave.length)) {
      r.belts = [];
      for (const dir of [-1, 1])
        r.belts.push({
          x: r.x * 32 + 32,
          y: (r.y + r.h / 2) * 32 + dir * 73 - 22,
          w: r.w * 32 - 64,
          h: 44,
          dir,
        });
      belts.push(...r.belts);
    }
    return {
      rooms,
      links,
      tiles,
      belts,
      width: 70,
      height: 54,
      byId: Object.fromEntries(rooms.map((r) => [r.id, r])),
      gate: { x: 33, y: 19, w: 4, h: 0.6 },
      spawn: { x: 1120, y: 1472 },
      merchant: { x: 1208, y: 1436 },
      reward: { x: 1120, y: 320 },
      exit: { x: 1120, y: 320 },
    };
  }
  map.plan = foundryPlan;
})(document.currentScript.runtime);
