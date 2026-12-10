const TILE = 32;
const TOTAL_FLOORS = 5;
const FLOOR_NAMES = ['货运甲板','检修环廊','应急路网','深层换流室','时空核心'];
const WAVE_SETS = [
  [['scavenger','moss','gunner'], ['cutter','amber'], ['crusher','moss','scout']],
  [['scavenger','gunner','amber'], ['cutter','scout','moss'], ['sentry','scavenger']],
  [['crusher','cutter','gunner'], ['scout','scout','violet'], ['sentry','crusher','moss']],
  [['cutter','crusher','amber','moss'], ['gunner','scout','violet'], ['sentry','scavenger','gunner']],
  [['crusher','cutter','gunner','scout'], ['violet','amber','scout'], ['sentry','crusher','scavenger']]
];

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const gap = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const inside = (x, y, r, margin = 0) =>
  x >= r.x*TILE+margin && y >= r.y*TILE+margin &&
  x < (r.x+r.w)*TILE-margin && y < (r.y+r.h)*TILE-margin;
const hash = (x, y) => (((Math.imul(x + 43, 78161) ^ Math.imul(y + 19, 9007)) >>> 0) % 101) / 101;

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
    return tilt ? { ...item, x:y, y:x, w:item.h, h:item.w } : { ...item, x, y };
  }
  function point(x,y) {
    const mappedX = (reverse ? baseWidth-x : x)*TILE;
    const mappedY = (flipY ? baseHeight-y : y)*TILE;
    return tilt ? {x:mappedY,y:mappedX} : {x:mappedX,y:mappedY};
  }
  const rooms = [
    { id:'dock', label:'登陆舱', x:2, y:12, w:10,h:10, color:'#67e2bb', wave:[] },
    { id:'cargo', label:'中转室', x:15, y:11, w:11,h:13, color:'#edab67', wave:WAVE_SETS[index][0] },
    { id:'lab', label:'侧翼舱', x:16, y:1, w:9,h:8, color:'#70b5e8', wave:WAVE_SETS[index][1] },
    { id:'rift', label:index===TOTAL_FLOORS-1 ? '裂隙核心' : '传送室',x:30,y:12,w:12+depth,h:12,color:'#ac92f3',wave:WAVE_SETS[index][2] }
  ].map(orient);
  const links = [
    { a:'dock',b:'cargo',x:12,y:15,w:3,h:4 },
    { a:'cargo',b:'lab',x:18,y:9,w:4,h:2 },
    { a:'cargo',b:'rift',x:26,y:15,w:4,h:4 }
  ].map(orient);
  const tiles=Array.from({length:height},()=>Array(width));
  for(const cell of [...rooms,...links]) {
    for (let y=cell.y;y<cell.y+cell.h;y++)
      for (let x=cell.x;x<cell.x+cell.w;x++) tiles[y][x]=cell;
  }
  return { rooms, links, tiles, width, height,
    byId:Object.fromEntries(rooms.map(room=>[room.id,room])),
    gate:orient({x:29,y:15,w:.6,h:4}),
    spawn:point(6.5,17), merchant:point(8.3,15.2),
    reward:point(34+depth*.3,18), exit:point(39.5+depth*.5,18) };
}

function floorAt(x,y) {
  if (x < 0 || y < 0 || !run) return false;
  return Boolean(run.plan.tiles[Math.floor(y/TILE)]?.[Math.floor(x/TILE)]);
}

function finalUnlocked() {
  return run.cleared.has('cargo') && run.cleared.has('lab');
}

function canOccupy(x, y, radius = 0, arena = null) {
  if (arena && !inside(x,y,arena,radius+4)) return false;
  if (!finalUnlocked() && inside(x,y,run.plan.gate,-radius)) return false;
  const edge=radius*.72;
  return floorAt(x-edge,y-edge) && floorAt(x+edge,y-edge) &&
    floorAt(x-edge,y+edge) && floorAt(x+edge,y+edge);
}

function moveActor(actor, dx, dy, arena) {
  if (canOccupy(actor.x+dx,actor.y,actor.radius,arena)) actor.x += dx;
  if (canOccupy(actor.x,actor.y+dy,actor.radius,arena)) actor.y += dy;
}
