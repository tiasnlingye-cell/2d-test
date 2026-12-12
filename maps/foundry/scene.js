// 只绘制当前镜头内的地形，登记本地图专用角色画法。
((map) => {
  const { ground: factoryFloor, boss: zeroSprite } = map.images;
  function drawFoundry(ctx) {
    const { x, y, width, height, zoom } = view;
    fill(ctx, '#0c101a', x - 1, y - 1, width / zoom + 3, height / zoom + 3);
    for (let i = Math.floor(x / 88) * 88; i < x + width / zoom; i += 88) {
      fill(ctx, '#1b2430', i, y - 1, 15, height / zoom + 3);
      fill(ctx, '#623927', i + 3, y - 1, 2, height / zoom + 3);
      for (let j = Math.floor(y / 80) * 80; j < y + height / zoom; j += 80) {
        fill(ctx, '#28303a', i - 2, j, 19, 8);
        fill(ctx, '#151c27', i + 23, j, 57, 71);
        if (hash(i, j) > 0.66) fill(ctx, '#e46732', i + 32, j + 12, 22, 3);
      }
    }
    for (const l of run.plan.links) {
      if (!visibleCell(l)) continue;
      const x = l.x * 32,
        y = l.y * 32,
        w = l.w * 32,
        h = l.h * 32;
      fill(ctx, '#614935', x, y, w, h);
      for (let i = 0; i < w; i += 32)
        for (let j = 0; j < h; j += 32) {
          fill(ctx, '#35404c', x + i + 1, y + j + 1, 30, 30);
          fill(ctx, '#5a6773', x + i + 2, y + j + 2, 28, 3);
        }
      if (!run.active && [l.a, l.b].includes(run.area.id)) {
        const dest = run.plan.byId[l.a === run.area.id ? l.b : l.a];
        fill(ctx, '#101c28', x + w / 2 - 39, y + h / 2 - 14, 78, 28);
        ctx.save();
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = dest.color;
        ctx.fillText(dest.label, x + w / 2, y + h / 2 + 5);
        ctx.restore();
      }
    }
    for (const r of run.plan.rooms) {
      if (!visibleCell(r)) continue;
      if (factoryFloor.naturalWidth) ctx.drawImage(factoryFloor, r.x * 32, r.y * 32, r.w * 32, r.h * 32);
      if (['cargo', 'lab', 'hub'].includes(r.id)) {
        const cx = (r.x + r.w / 2) * 32,
          cy = r.y * 32 + 44;
        for (const [i, id] of ['cargo', 'lab'].entries()) {
          fill(ctx, '#0f1624', cx - 46 + i * 48, cy, 44, 14);
          fill(ctx, run.cleared.has(id) ? '#74ffe2' : '#ff8848', cx - 42 + i * 48, cy + 4, 36, 6);
        }
      }
    }
    for (const b of run.plan.belts) {
      if (!visibleRect(b.x, b.y, b.w, b.h)) continue;
      fill(ctx, '#101720', b.x, b.y, b.w, b.h);
      for (let k = 0; k < b.w - 32; k += 32) {
        const a = b.x + k + 16 + b.dir * (((run.t * 76) % 32) - 16);
        fill(ctx, '#414957', a, b.y + 4, 29, b.h - 8);
        for (let i = -3; i <= 3; i++)
          fill(ctx, '#f9b64c', a + 13 + b.dir * (6 - Math.abs(i) * 4), b.y + 20 + i * 4, 6, 4);
      }
    }
    if (run.active && run.press)
      for (const z of run.press.zones) {
        ctx.save();
        ctx.strokeStyle = '#ffab75';
        ctx.lineWidth = 3;
        fill(ctx, run.press.hit ? '#ffe9a7d9' : '#ff412852', z.x, z.y, z.w, z.h);
        ctx.strokeRect(z.x, z.y, z.w, z.h);
        const f = clamp((run.press.time - 0.26) / 0.92, 0, 1);
        if (z.w > z.h) fill(ctx, '#ff4435', z.x, z.y + z.h * f, z.w, 4);
        else fill(ctx, '#ff4435', z.x + z.w * f, z.y, 4, z.h);
        ctx.restore();
      }
  }
  function drawZero(ctx, e) {
    const hot = e.hp <= e.spec.hp / 2;
    ellipse(ctx, '#0c1018a6', e.x, e.y + 16, 94, 30);
    if (zeroSprite.naturalWidth)
      ctx.drawImage(zeroSprite, e.x - 110, e.y - 108 + 3 * Math.sin(run.t * 5), 220, 147);
    if (e.hit > 0) ellipse(ctx, '#fff9c577', e.x, e.y - 33, 21, 21);
    fill(ctx, '#111421', e.x - 105, e.y - 150, 210, 31);
    fill(ctx, hot ? '#ff6358' : '#ffb857', e.x - 101, e.y - 128, (202 * e.hp) / e.spec.hp, 6);
    ctx.save();
    ctx.fillStyle = '#ffdfa4';
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('零号重工 · ' + (hot ? '过热' : '运转') + '  ' + Math.ceil(e.hp), e.x, e.y - 134);
    ctx.restore();
  }

  map.draw = drawFoundry;
  map.sprites.zero = drawZero;
})(document.currentScript.runtime);
