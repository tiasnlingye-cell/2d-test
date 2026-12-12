// 只绘制当前镜头内的地形，登记本地图专用角色画法。
((map) => {
  const { ground: groveArt, boss: elderArt } = map.images;
  function drawGrove(ctx) {
    const plan = run.plan;
    fill(ctx, '#0a2124', view.x - 2, view.y - 2, view.width / view.zoom + 5, view.height / view.zoom + 5);
    drawCanopy(ctx);
    for (const l of plan.links) {
      if (!visibleCell(l)) continue;
      const x = l.x * 32,
        y = l.y * 32,
        w = l.w * 32,
        h = l.h * 32;
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      const long = Math.max(w, h);
      if (w === h) ctx.rotate(Math.PI / 2);
      fill(ctx, '#2d231c', -long / 2, -64, long, 128);
      for (let i = -long / 2; i < long / 2; i += 16) {
        fill(ctx, hash(x + i, y) > 0.5 ? '#896747' : '#755641', i, -62, 15, 124);
        fill(ctx, '#b98c56', i, -62, 2, 124);
        fill(ctx, '#483936', i + 7, -44 + hash(i, x) * 50, 2, 29);
        for (const sign of [-1, 1]) fill(ctx, '#312528', i + 6, sign * 48, 4, 4);
      }
      for (const sign of [-1, 1]) {
        fill(ctx, '#484237', -long / 2, sign * 58 - 3, long, 7);
        fill(ctx, '#bd9957', -long / 2, sign * 58 - 4, long, 2);
        for (let i = -long / 2 + 10; i < long / 2; i += 48) {
          fill(ctx, '#493c27', i - 7, sign * 58 - 12, 14, 20);
          fill(ctx, '#ffe195', i - 5, sign * 58 - 11, 10, 7);
        }
      }
      ctx.restore();
      if (!run.active && [l.a, l.b].includes(run.area.id)) {
        const target = plan.byId[run.area.id === l.b ? l.a : l.b];
        const label = target.label;
        fill(ctx, '#092526e6', x + w / 2 - 39, y + h / 2 - 14, 78, 27);
        ctx.save();
        ctx.fillStyle = target.color;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + w / 2, y + h / 2 + 5);
        ctx.restore();
      }
    }
    for (const room of plan.rooms) {
      const x = room.x * 32,
        y = room.y * 32,
        w = room.w * 32,
        h = room.h * 32;
      if (!visibleCell(room)) continue;
      if (groveArt.naturalWidth) ctx.drawImage(groveArt, x, y, w, h);
      fill(ctx, room.id === 'lab' || room.id === 'south' ? '#12356e55' : '#06262330', x, y, w, h);
      if (room.id === 'spring' || ['cargo', 'lab'].includes(room.id)) {
        const lit = room.id === 'spring' ? !run.healed : run.cleared.has(room.id);
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = lit ? room.color : '#44392c';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(x + w / 2, y + h / 2, 32 + i * 6 + 2 * Math.sin(run.t * 3 + i), 0, Math.PI * 2);
          ctx.stroke();
        }
        if (lit) ellipse(ctx, room.color + '66', x + w / 2, y + h / 2, 40, 40);
      }
      for (let i = 0; i < 24; i++)
        fill(
          ctx,
          '#fff8afbb',
          x + hash(i, room.x) * w + 7 * Math.sin(i + run.t),
          y + ((hash(i, room.y) * h + run.t * 8) % h),
          3,
          3
        );
    }
    for (const { x, y } of plan.pillars) {
      if (!visibleRect(x - 32, y - 60, 64, 88)) continue;
      ellipse(ctx, '#12252b99', x, y + 9, 32, 14);
      for (const [w, b, t, c] of [
        [48, 14, 12, '#263b38'],
        [40, 6, 52, '#435650'],
        [30, 4, 50, '#778568'],
        [46, -40, 11, '#334934'],
        [50, -48, 9, '#80ae49'],
        [28, -54, 5, '#cae978'],
      ])
        fill(ctx, c, x - w / 2, y + b - t, w, t);
      fill(ctx, '#ffdc74', x - 2, y - 33, 4, 21);
      fill(ctx, '#fff1ae', x - 6, y - 27, 12, 6);
    }
    for (const root of run.roots || []) {
      if (root.life < 0) continue;
      ellipse(ctx, '#f0373866', root.x, root.y, 42, 42);
      ctx.strokeStyle = '#ffb191';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(root.x, root.y, 42, 0, 7);
      ctx.stroke();
      if (root.hit)
        for (let i = -2; i <= 2; i++)
          fill(ctx, '#ffbb5c', root.x + i * 13, root.y - 42 + Math.abs(i) * 9, 8, 48 - Math.abs(i) * 9);
    }
  }
  function drawElder(ctx, e) {
    ellipse(ctx, '#102222aa', e.x, e.y + 26, 81, 25);
    if (elderArt.naturalWidth)
      ctx.drawImage(elderArt, e.x - 93, e.y - 135 + 4 * Math.sin(run.t * 3), 186, 180);
    if (e.hit > 0) ellipse(ctx, '#fff2ac77', e.x, e.y - 24, 36, 36);
    fill(ctx, '#251f29', e.x - 93, e.y - 164, 186, 26);
    fill(ctx, '#fc925c', e.x - 90, e.y - 146, (180 * e.hp) / e.spec.hp, 5);
    ctx.save();
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#fff0ac';
    ctx.textAlign = 'center';
    ctx.fillText('古树守护者 · ' + (e.hp > 48 ? '苏醒' : '狂怒') + '  ' + Math.ceil(e.hp), e.x, e.y - 150);
    ctx.restore();
  }

  let canopy;
  function drawCanopy(ctx) {
    if (!canopy && groveArt.naturalWidth) {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 512;
      const c = tile.getContext('2d');
      c.fillStyle = '#0b2423';
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 100; i++) {
        const x = 512 * hash(i, 3),
          y = 512 * hash(i, 6),
          r = 48 + hash(i, 4) * 47;
        for (const dx of [-512, 0, 512])
          for (const dy of [-512, 0, 512]) {
            c.save();
            c.translate(x + dx, y + dy);
            c.rotate(i);
            c.beginPath();
            c.arc(0, 0, r, 0, 7);
            c.clip();
            c.drawImage(groveArt, i % 2 ? 1324 : 0, 0, 212, 212, -r, -r, r * 2, r * 2);
            c.restore();
          }
      }
      c.fillStyle = '#031c21af';
      c.fillRect(0, 0, 512, 512);
      canopy = ctx.createPattern(tile, 'repeat');
    }
    if (canopy)
      fill(ctx, canopy, view.x - 2, view.y - 2, view.width / view.zoom + 5, view.height / view.zoom + 5);
  }

  map.draw = drawGrove;
  map.sprites.elder = drawElder;
  map.dispose = () => {
    canopy = null;
  };
})(document.currentScript.runtime);
