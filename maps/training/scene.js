// 训练场静态地板仅在换层时重建；离开地图时释放离屏画布。
((map) => {
  let terrainLayer;
  let hullPattern;

  function drawHull(ctx) {
    if (!hullPattern) {
      const panel = document.createElement('canvas');
      panel.width = 192;
      panel.height = 144;
      const cell = panel.getContext('2d');
      fill(cell, '#0c1724', 0, 0, 192, 144);
      for (const [x, y, w, h] of [
        [3, 3, 122, 68],
        [129, 3, 60, 68],
        [3, 75, 60, 66],
        [67, 75, 122, 66],
      ]) {
        fill(cell, '#111f2c', x, y, w, h);
        fill(cell, '#182a37', x + 1, y + 1, w - 2, 2);
        fill(cell, '#142433', x + 2, y + h - 4, w - 4, 2);
        fill(cell, '#263440', x + 5, y + 6, 2, 2);
        fill(cell, '#263440', x + w - 7, y + 6, 2, 2);
      }
      hullPattern = ctx.createPattern(panel, 'repeat');
    }
    ctx.fillStyle = hullPattern;
    ctx.fillRect(view.x - 1, view.y - 1, view.width / view.zoom + 2, view.height / view.zoom + 2);
  }

  const tileAt = (x, y) => run.plan.tiles[y]?.[x];
  const fixtures = {
    dock: { kind: 'terminal', stations: [0.43, 0.66, 0.8] },
    cargo: { kind: 'cargo', stations: [0.36, 0.52, 0.77, 0.9] },
    lab: { kind: 'sample', stations: [0.37, 0.54, 0.71, 0.83] },
    reactor: { kind: 'terminal', stations: [0.34, 0.52, 0.74, 0.86] },
    observatory: { kind: 'sample', stations: [0.34, 0.61, 0.78] },
    coolant: { kind: 'vent', stations: [0.34, 0.5, 0.66, 0.82] },
    rift: { kind: 'terminal', stations: [0.41, 0.65, 0.83] },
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
          } else if (grain > 0.97) fill(ctx, '#1b2941', left + 10, top + 11, 2, 2);
          continue;
        }

        const border = !tileAt(x - 1, y) || !tileAt(x + 1, y) || !tileAt(x, y - 1) || !tileAt(x, y + 1);
        fill(ctx, '#0d1828', left, top, 32, 32);
        fill(ctx, tile.id ? (grain > 0.52 ? '#172b3b' : '#192e3d') : '#233947', left + 1, top + 1, 30, 30);
        fill(ctx, border ? '#2b4654' : '#223a49', left + 2, top + 2, 28, 2);
        if (border) {
          fill(ctx, '#3d5f69', left + 4, top + 25, 2, 2);
          fill(ctx, '#3d5f69', left + 26, top + 25, 2, 2);
        }
        if (grain > 0.9) {
          fill(ctx, '#101f2e', left + 8, top + 12, 16, 11);
          fill(ctx, '#2b4755', left + 10, top + 13, 12, 2);
          fill(ctx, '#2b4755', left + 10, top + 17, 12, 2);
        } else if (grain < 0.09) {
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
      terrainLayer.width = run.plan.width * TILE;
      terrainLayer.height = run.plan.height * TILE;
      drawTiles(terrainLayer.getContext('2d'));
    }
    const x = Math.max(0, Math.floor(view.x));
    const y = Math.max(0, Math.floor(view.y));
    const right = Math.min(run.plan.width * TILE, Math.ceil(view.x + view.width / view.zoom));
    const bottom = Math.min(run.plan.height * TILE, Math.ceil(view.y + view.height / view.zoom));
    if (right <= x || bottom <= y) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(terrainLayer, x, y, right - x, bottom - y, x, y, right - x, bottom - y);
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
    ctx.beginPath();
    ctx.rect(x + 2, y + 2, w - 4, h - 4);
    ctx.clip();
    const lamp = ctx.createRadialGradient(
      x + w * 0.59,
      y + h * 0.08,
      0,
      x + w * 0.59,
      y + h * 0.08,
      w * 0.71
    );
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
      if (
        x > view.x + view.width / view.zoom ||
        y > view.y + view.height / view.zoom ||
        x + w < view.x ||
        y + h < view.y
      )
        continue;
      drawRoomLighting(ctx, room, x, y, w, h);
      ctx.save();
      ctx.globalAlpha = 0.44;
      fill(ctx, room.color, x + 22, y + 20, w - 44, 2);
      fill(ctx, room.color, x + 22, y + h - 24, w - 44, 2);
      ctx.globalAlpha = 0.27;
      for (const top of [y + 36, y + h - 46]) {
        for (const left of [x + 36, x + w - 57]) {
          for (let n = 0; n < 3; n++) fill(ctx, room.color, left + 7 * n, top, 3, 9);
        }
      }
      ctx.restore();
      if (room.id !== 'rift') {
        const centerX = x + w * 0.52;
        const centerY = y + h * 0.54;
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.strokeStyle = room.color;
        ctx.globalAlpha = 0.15;
        ctx.lineWidth = 2;
        ctx.strokeRect(-75, -68, 150, 136);
        ctx.strokeRect(-66, -59, 132, 118);
        ctx.beginPath();
        ctx.moveTo(-90, 0);
        ctx.lineTo(-58, 0);
        ctx.moveTo(90, 0);
        ctx.lineTo(58, 0);
        ctx.moveTo(0, -80);
        ctx.lineTo(0, -48);
        ctx.moveTo(0, 80);
        ctx.lineTo(0, 48);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawRift(ctx) {
    const room = run.plan.byId.rift;
    if (!visibleCell(room)) return;
    const x = (room.x + room.w * 0.5) * TILE;
    const y = (room.y + room.h * 0.5) * TILE;
    const active = !run.cleared.has('rift');
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = active ? '#8258c8' : '#517f93';
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = 2;
    for (const radius of [47, 71, 89]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.63, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (active) {
      for (let i = 0; i < 10; i++) {
        const angle = run.t * 0.75 + (i / 10) * Math.PI * 2;
        const radius = 56 + 10 * Math.sin(run.t + i);
        fill(
          ctx,
          i % 2 ? '#a78aef' : '#94f3de',
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * 0.63,
          3,
          4
        );
      }
    }
    ctx.restore();
  }

  map.draw = (ctx) => {
    drawHull(ctx);
    drawTerrain(ctx);
    drawRoomMarkings(ctx);
    drawRift(ctx);
  };
  map.reset = () => {
    if (terrainLayer) terrainLayer.width = terrainLayer.height = 1;
    terrainLayer = null;
  };
  map.dispose = () => {
    map.reset();
    hullPattern = null;
  };
})(document.currentScript.runtime);
