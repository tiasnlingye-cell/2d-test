// 区域和通道放在这里；机关与奖励另见同目录 rules.js。
((map) => {
  function forestPlan() {
    const rooms = [],
      links = [],
      pillars = [];
    function grove(id, label, x, y, w, h, wave, color) {
      rooms.push({ id, label, x, y, w, h, wave, color });
      if (id !== 'dock' && id !== 'spring') {
        for (const sign of [-1, 1]) {
          pillars.push({ x: (x + w / 2 + sign * 3) * 32, y: (y + h / 2 + sign * 1.2) * 32 });
        }
      }
    }
    grove('dock', '晨露营地', 2, 18, 16, 12, [], '#8fdead');
    grove('north', '白花小径', 2, 2, 16, 12, ['moss', 'amber', 'moss'], '#ffe3ad');
    grove('cargo', '日之祭坛', 24, 2, 18, 12, ['violet', 'amber', 'moss'], '#ffd783');
    grove('south', '荆棘浅滩', 2, 34, 16, 12, ['violet', 'moss'], '#61e7da');
    grove('lab', '月之祭坛', 24, 34, 18, 12, ['amber', 'violet', 'amber'], '#74deff');
    grove('spring', '回音泉', 24, 18, 18, 12, [], '#abffcc');
    grove('rift', '古树圣所', 48, 16, 24, 16, ['elder'], '#ffd581');
    function path(a, b, x, y, w, h) {
      links.push({ a, b, x, y, w, h });
    }
    for (const [a, b, x] of [
      ['north', 'dock', 8],
      ['dock', 'south', 8],
      ['cargo', 'spring', 31],
      ['spring', 'lab', 31],
    ]) {
      path(a, b, x, rooms.find((r) => r.id === a).y + 12, 4, 4);
    }
    path('north', 'cargo', 18, 6, 6, 4);
    path('south', 'lab', 18, 38, 6, 4);
    path('dock', 'spring', 18, 22, 6, 4);
    path('spring', 'rift', 42, 22, 6, 4);
    const tiles = Array.from({ length: 48 }, () => Array(74));
    for (const cell of [...rooms, ...links])
      for (let y = cell.y; y < cell.y + cell.h; y++) tiles[y].fill(cell, cell.x, cell.x + cell.w);
    return {
      rooms,
      links,
      tiles,
      pillars,
      width: 74,
      height: 48,
      byId: Object.fromEntries(rooms.map((r) => [r.id, r])),
      gate: { x: 46, y: 22, w: 0.6, h: 4 },
      spawn: { x: 288, y: 768 },
      merchant: { x: 386, y: 746 },
      reward: { x: 1920, y: 768 },
      exit: { x: 2100, y: 768 },
    };
  }

  map.plan = forestPlan;
})(document.currentScript.runtime);
