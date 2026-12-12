// 训练关房间布局、翻转方式与每层敌群。
((map) => {
  const TOTAL_FLOORS = map.meta.floors;
  const FLOOR_NAMES = ['货运甲板', '检修环廊', '应急路网', '深层换流室', '时空核心'];
  const WAVE_SETS = [
    [
      ['scavenger', 'moss', 'gunner'],
      ['cutter', 'amber'],
      ['crusher', 'moss', 'scout'],
    ],
    [
      ['scavenger', 'gunner', 'amber'],
      ['cutter', 'scout', 'moss'],
      ['sentry', 'scavenger'],
    ],
    [
      ['crusher', 'cutter', 'gunner'],
      ['scout', 'scout', 'violet'],
      ['sentry', 'crusher', 'moss'],
    ],
    [
      ['cutter', 'crusher', 'amber', 'moss'],
      ['gunner', 'scout', 'violet'],
      ['sentry', 'scavenger', 'gunner'],
    ],
    [
      ['crusher', 'cutter', 'gunner', 'scout'],
      ['violet', 'amber', 'scout'],
      ['sentry', 'crusher', 'scavenger'],
    ],
  ];

  function makePlan(index) {
    const flipY = index === 1 || index === 3;
    const tilt = index === 2 || index === 3;
    const reverse = index === 4;
    const depth = index === 4 ? 2 : index % 2;
    const baseWidth = 45 + depth;
    const baseHeight = 28;
    const width = tilt ? baseHeight : baseWidth;
    const height = tilt ? baseWidth : baseHeight;
    function orient(item) {
      const x = reverse ? baseWidth - item.x - item.w : item.x;
      const y = flipY ? baseHeight - item.y - item.h : item.y;
      return tilt ? { ...item, x: y, y: x, w: item.h, h: item.w } : { ...item, x, y };
    }
    function point(x, y) {
      const mappedX = (reverse ? baseWidth - x : x) * TILE;
      const mappedY = (flipY ? baseHeight - y : y) * TILE;
      return tilt ? { x: mappedY, y: mappedX } : { x: mappedX, y: mappedY };
    }
    const rooms = [
      { id: 'dock', label: '登陆舱', x: 2, y: 12, w: 10, h: 10, color: '#67e2bb', wave: [] },
      {
        id: 'cargo',
        label: '中转室',
        x: 15,
        y: 11,
        w: 11,
        h: 13,
        color: '#edab67',
        wave: WAVE_SETS[index][0],
      },
      { id: 'lab', label: '侧翼舱', x: 16, y: 1, w: 9, h: 8, color: '#70b5e8', wave: WAVE_SETS[index][1] },
      {
        id: 'rift',
        label: index === TOTAL_FLOORS - 1 ? '裂隙核心' : '传送室',
        x: 30,
        y: 12,
        w: 12 + depth,
        h: 12,
        color: '#ac92f3',
        wave: WAVE_SETS[index][2],
      },
    ].map(orient);
    const links = [
      { a: 'dock', b: 'cargo', x: 12, y: 15, w: 3, h: 4 },
      { a: 'cargo', b: 'lab', x: 18, y: 9, w: 4, h: 2 },
      { a: 'cargo', b: 'rift', x: 26, y: 15, w: 4, h: 4 },
    ].map(orient);
    const tiles = Array.from({ length: height }, () => Array(width));
    for (const cell of [...rooms, ...links]) {
      for (let y = cell.y; y < cell.y + cell.h; y++)
        for (let x = cell.x; x < cell.x + cell.w; x++) tiles[y][x] = cell;
    }
    return {
      rooms,
      links,
      tiles,
      width,
      height,
      byId: Object.fromEntries(rooms.map((room) => [room.id, room])),
      gate: orient({ x: 29, y: 15, w: 0.6, h: 4 }),
      spawn: point(6.5, 17),
      merchant: point(8.3, 15.2),
      reward: point(34 + depth * 0.3, 18),
      exit: point(39.5 + depth * 0.5, 18),
    };
  }

  map.plan = makePlan;
  map.heading = () => '第 ' + (run.floor + 1) + ' / ' + TOTAL_FLOORS + ' 关 · ' + FLOOR_NAMES[run.floor];
})(document.currentScript.runtime);
