let terrainLayer;
let hullPattern;

function drawHull(ctx) {
  if (!hullPattern) {
    const panel = document.createElement('canvas');
    panel.width=192;
    panel.height=144;
    const cell=panel.getContext('2d');
    fill(cell,'#0c1724',0,0,192,144);
    for (const [x,y,w,h] of [[3,3,122,68],[129,3,60,68],[3,75,60,66],[67,75,122,66]]) {
      fill(cell,'#111f2c',x,y,w,h);
      fill(cell,'#182a37',x+1,y+1,w-2,2);
      fill(cell,'#142433',x+2,y+h-4,w-4,2);
      fill(cell,'#263440',x+5,y+6,2,2);
      fill(cell,'#263440',x+w-7,y+6,2,2);
    }
    hullPattern=ctx.createPattern(panel,'repeat');
  }
  ctx.fillStyle=hullPattern;
  ctx.fillRect(view.x-1,view.y-1,view.width/view.zoom+2,view.height/view.zoom+2);
}

const tileAt = (x,y) => run.plan.tiles[y]?.[x];
const fixtures = {
  dock: { kind: 'terminal', stations: [.43, .66, .8] },
  cargo: { kind: 'cargo', stations: [.36, .52, .77, .9] },
  lab: { kind: 'sample', stations: [.37, .54, .71, .83] },
  reactor: { kind: 'terminal', stations: [.34, .52, .74, .86] },
  observatory: { kind: 'sample', stations: [.34, .61, .78] },
  coolant: { kind: 'vent', stations: [.34, .5, .66, .82] },
  rift: { kind: 'terminal', stations: [.41, .65, .83] }
};
function drawTiles(ctx) {
  for (let y = 0; y < run.plan.height; y++) {
    for (let x = 0; x < run.plan.width; x++) {
      const left = x * TILE;
      const top = y * TILE;
      const tile = tileAt(x, y);
      const grain = hash(x, y);
      if (!tile) {
        if (tileAt(x, y + 1)) {
          fill(ctx, '#0d1727', left, top + 9, 32, 24);
          fill(ctx, '#172943', left, top + 10, 32, 5);
          fill(ctx, '#213d50', left + 1, top + 16, 30, 5);
          fill(ctx, '#0a1423', left + 2, top + 22, 28, 8);
          fill(ctx, '#416873', left + 1, top + 30, 31, 2);
          if (x % 5 === 2) {
            fill(ctx, '#31635d', left + 9, top + 20, 13, 6);
            fill(ctx, '#80dfc2', left + 11, top + 21, 9, 2);
          }
        } else if (tileAt(x, y - 1)) {
          fill(ctx, '#101f34', left, top, 32, 10);
          fill(ctx, '#355864', left, top, 32, 2);
        } else if (tileAt(x + 1, y)) {
          fill(ctx, '#14253a', left + 23, top, 9, 32);
          fill(ctx, '#395c67', left + 30, top, 2, 32);
        } else if (tileAt(x - 1, y)) {
          fill(ctx, '#111f33', left, top, 9, 32);
          fill(ctx, '#34535d', left, top, 2, 32);
        } else if (grain > .97) fill(ctx, '#1b2941', left + 10, top + 11, 2, 2);
        continue;
      }

      const border = !tileAt(x - 1, y) || !tileAt(x + 1, y) || !tileAt(x, y - 1) || !tileAt(x, y + 1);
      fill(ctx, '#0d1828', left, top, 32, 32);
      fill(ctx, tile.id ? (grain > .52 ? '#172b3b' : '#192e3d') : '#233947', left + 1, top + 1, 30, 30);
      fill(ctx, border ? '#2b4654' : '#223a49', left + 2, top + 2, 28, 2);
      if (border) {
        fill(ctx, '#3d5f69', left + 4, top + 25, 2, 2);
        fill(ctx, '#3d5f69', left + 26, top + 25, 2, 2);
      }
      if (grain > .9) {
        fill(ctx, '#101f2e', left + 8, top + 12, 16, 11);
        fill(ctx, '#2b4755', left + 10, top + 13, 12, 2);
        fill(ctx, '#2b4755', left + 10, top + 17, 12, 2);
      } else if (grain < .09) {
        fill(ctx, '#101e2d', left + 2, top + 9, 16, 2);
        fill(ctx, '#101e2d', left + 12, top + 10, 2, 11);
        fill(ctx, '#101e2d', left + 13, top + 19, 12, 2);
      }
      if (!tile.id && (x + y) % 3 === 0) {
        fill(ctx, '#5a6465', left + 11, top + 13, 10, 2);
        fill(ctx, '#52a495', left + 13, top + 14, 6, 2);
      }
    }
  }
}

function drawTerrain(ctx) {
  if (!terrainLayer) {
    terrainLayer = document.createElement('canvas');
    terrainLayer.width = (run.plan.width*TILE);
    terrainLayer.height = (run.plan.height*TILE);
    drawTiles(terrainLayer.getContext('2d'));
  }
  const x = Math.max(0, Math.floor(view.x));
  const y = Math.max(0, Math.floor(view.y));
  const right = Math.min((run.plan.width*TILE), Math.ceil(view.x + view.width / view.zoom));
  const bottom = Math.min((run.plan.height*TILE), Math.ceil(view.y + view.height / view.zoom));
  if (right <= x || bottom <= y) return;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(terrainLayer, x,y,right-x,bottom-y, x,y,right-x,bottom-y);
}

function drawFixture(ctx, x, y, color, kind) {
  const wide = kind === 'cargo' || kind === 'vent';
  const w = wide ? 51 : 38;
  fill(ctx, '#0a1524', x - w / 2 - 3, y - 6, w + 6, 38);
  fill(ctx, '#263e51', x - w / 2, y - 5, w, 26);
  fill(ctx, '#3e5968', x - w / 2 + 2, y - 4, w - 4, 4);
  fill(ctx, '#121d2d', x - w / 2, y + 21, w, 8);
  if (kind === 'cargo') {
    for (let i = -2; i <= 2; i++) {
      fill(ctx, '#526376', x + i * 9 - 2, y + 1, 4, 17);
    }
    fill(ctx, color, x + 9, y + 5, 7, 2);
  } else if (kind === 'sample') {
    fill(ctx, '#13283d', x - 13, y - 1, 26, 19);
    fill(ctx, color, x - 9, y + 3, 18, 11);
    fill(ctx, '#153542', x - 3, y + 4, 9, 9);
    fill(ctx, '#d7ffec', x - 6, y + 3, 4, 6);
  } else if (kind === 'vent') {
    for (let i = 0; i < 4; i++) fill(ctx, '#0d2435', x - 19, y + i * 5, 38, 2);
    fill(ctx, color, x - 15, y + 19, 30, 1);
  } else {
    fill(ctx, '#091926', x - 13, y, 26, 13);
    fill(ctx, color, x - 10, y + 2, 20, 8);
    fill(ctx, '#38616c', x - 7, y + 5, 10, 2);
    fill(ctx, '#aaffdf', x - 10, y + 17, 3, 2);
    fill(ctx, '#d99858', x - 4, y + 17, 3, 2);
  }
}

function drawRoomLighting(ctx, room, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 2, y + 2, w - 4, h - 4); ctx.clip();
  const lamp = ctx.createRadialGradient(x + w * .59, y + h * .08, 0, x + w * .59, y + h * .08, w * .71);
  lamp.addColorStop(0, room.color + '22');
  lamp.addColorStop(1, room.color + '00');
  ctx.fillStyle = lamp;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  const { kind, stations } = fixtures[room.id];
  for (const spot of stations) drawFixture(ctx, x + w * spot, y - 8, room.color, kind);
}

function drawRoomMarkings(ctx) {
  for (const room of run.plan.rooms) {
    const x = room.x * TILE;
    const y = room.y * TILE;
    const w = room.w * TILE;
    const h = room.h * TILE;
    if (x > view.x + view.width / view.zoom || y > view.y + view.height / view.zoom ||
        x + w < view.x || y + h < view.y) continue;
    drawRoomLighting(ctx, room, x, y, w, h);
    ctx.save();
    ctx.globalAlpha = .44;
    fill(ctx, room.color, x + 22, y + 20, w - 44, 2);
    fill(ctx, room.color, x + 22, y + h - 24, w - 44, 2);
    ctx.globalAlpha = .27;
    for (const top of [y + 36, y + h - 46]) {
      for (const left of [x + 36, x + w - 57]) {
        for (let n = 0; n < 3; n++) fill(ctx, room.color, left + 7 * n, top, 3, 9);
      }
    }
    ctx.restore();
    if (room.id !== 'rift') {
      const centerX = x + w * .52;
      const centerY = y + h * .54;
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.strokeStyle = room.color;
      ctx.globalAlpha = .15;
      ctx.lineWidth = 2;
      ctx.strokeRect(-75, -68, 150, 136);
      ctx.strokeRect(-66, -59, 132, 118);
      ctx.beginPath();
      ctx.moveTo(-90, 0); ctx.lineTo(-58, 0);
      ctx.moveTo(90, 0); ctx.lineTo(58, 0);
      ctx.moveTo(0, -80); ctx.lineTo(0, -48);
      ctx.moveTo(0, 80); ctx.lineTo(0, 48);
      ctx.stroke();
      ctx.restore();
    }

  }
}

function door(ctx, gate, color) {
  const x = gate.x * TILE;
  const y = gate.y * TILE;
  const w = gate.w * TILE;
  const h = gate.h * TILE;
  fill(ctx, '#221c2b', x, y, w, h);
  fill(ctx, color, x + 2, y + 2, w - 4, h - 4);
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 2, y + 2, w - 4, h - 4); ctx.clip();
  ctx.strokeStyle = '#1a202f';
  ctx.lineWidth = 4;
  for (let offset = -h; offset < w + h; offset += 12) {
    ctx.beginPath();
    ctx.moveTo(x + offset, y + h);
    ctx.lineTo(x + offset + h, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDoors(ctx) {
  if (!finalUnlocked()) door(ctx, run.plan.gate, '#bf8960');
  if (!run.active) return;
  for (const link of run.plan.links) {
    const room = run.active;
    if (link.a !== room.id && link.b !== room.id) continue;
    const other = run.plan.byId[link.a === room.id ? link.b : link.a];
    const horizontal = room.x + room.w <= other.x || other.x + other.w <= room.x;
    const gate = horizontal
      ? { x: (room.x < other.x ? room.x + room.w : room.x) - .21, y: link.y, w: .42, h: link.h }
      : { x: link.x, y: (room.y < other.y ? room.y + room.h : room.y) - .21, w: link.w, h: .42 };
    door(ctx, gate, '#c37877');
  }
}

function drawRift(ctx) {
  const room = run.plan.byId.rift;
  const x = (room.x + room.w * .5) * TILE;
  const y = (room.y + room.h * .5) * TILE;
  const active = !run.cleared.has('rift');
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = active ? '#8258c8' : '#517f93';
  ctx.globalAlpha = .58;
  ctx.lineWidth = 2;
  for (const radius of [47, 71, 89]) {
    ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * .63, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (active) {
    for (let i = 0; i < 10; i++) {
      const angle = run.t * .75 + i / 10 * Math.PI * 2;
      const radius = 56 + 10 * Math.sin(run.t + i);
      fill(ctx, i % 2 ? '#a78aef' : '#94f3de', Math.cos(angle) * radius, Math.sin(angle) * radius * .63, 3, 4);
    }
  }
  ctx.restore();
}

function drawFloorObjects(ctx) {
  const vendor=run.plan.merchant;
  ellipse(ctx,'#071823a3',vendor.x,vendor.y+1,19,5);
  if (!run.active || run.area.id==='dock') {
    paintForm(ctx,'mechanic',vendor.x,vendor.y+1,57);
  }
  for (const drop of run.drops) {
    ellipse(ctx,'#4d5a539c',drop.x,drop.y+2,17,6);
    const key=drop.weapon.id;
    paintSprite(ctx,lootSheet,weaponArt[key],drop.x,drop.y,32);
  }
  if (run.chest) {
    const {x,y,open}=run.chest;
    ellipse(ctx,'#6e4b267a',x,y+1,25,8);
    paintSprite(ctx,lootSheet,weaponArt[open ? 'chest-open' : 'chest'],x,y+2,open ? 49 : 34);
  }
  if (run.chest?.open && run.floor<TOTAL_FLOORS-1) {
    const {x,y}=run.plan.exit;
    const pulse=Math.sin(run.t*5)*.13+.55;
    ctx.save();
    ctx.globalAlpha=pulse;
    ellipse(ctx,'#6c6bd5',x,y,33,19);
    ellipse(ctx,'#a493ff',x,y,22,13);
    ctx.restore();
  }
}
