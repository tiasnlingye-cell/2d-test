function makeSheet(path,width,height) {
  const image=new Image();
  image.sourceW=width;
  image.sourceH=height;
  image.src=path;
  return image;
}
const droneSheet=makeSheet('player/art/drone.webp',157,217);
const droneFrame=[0,0,157,217];
const robotSheet=makeSheet('enemies/robots.webp',1536,1024);
const robotFrames = {
  scavenger: [71, 107, 340, 345],
  crusher: [493, 84, 516, 367],
  cutter: [1047, 49, 469, 415],
  gunner: [72, 577, 350, 384],
  scout: [507, 567, 415, 360],
  sentry: [982, 544, 540, 450]
};

function paintSprite(ctx, sheet, frame, x, bottom, height, facing = 1, rotation = 0) {
  if (!sheet.complete || !sheet.naturalWidth) return;
  const [sx, sy, sw, sh] = frame;
  const width = height * sw / sh;
  ctx.save();
  ctx.translate(x, bottom);
  ctx.rotate(rotation);
  ctx.scale(facing, 1);
  ctx.imageSmoothingEnabled = false;
  const rx=sheet.naturalWidth/sheet.sourceW, ry=sheet.naturalHeight/sheet.sourceH;
  ctx.drawImage(sheet,sx*rx,sy*ry,sw*rx,sh*ry,-width/2,-height,width,height);
  ctx.restore();
}

function paintForm(ctx, form, x, bottom, height) {
  paintWalker(ctx,form,x,bottom,height,1,0,false,'front');
}

function paintWalker(ctx, form, x, bottom, height, facing, phase, walking, view) {
  const cycle = form==='erin' && view==='side' && facing<0 ? erinLeftWalk : walkCycles[view];
  const frame = walking ? cycle[Math.floor(phase) % cycle.length] : idleCells[view];
  paintSprite(ctx, characterAtlases[form], frame, x, bottom, height, view === 'side' ? facing : 1);
}

function paintCombatPose(ctx,form,player,height) {
  const bottom=player.y+2;
  if (player.released <= 0) {
    paintWalker(ctx,form,player.x,bottom,height,player.facing,player.phase,player.moving,player.spriteView);
    if (run.slot && run.weapons[run.slot-1]) drawHeldWeapon(ctx,run.weapons[run.slot-1].id,player, false);
    return;
  }
  paintSprite(ctx,characterAtlases[form],attackCells[player.attackMotion],player.x,bottom,height,
    player.attackMotion===0 && player.attackFacing<0 ? -1 : 1);
  if (player.poseWeapon) drawHeldWeapon(ctx,player.poseWeapon,player,true);
}

function drawHeldWeapon(ctx,id,player,attacking) {
  const facing=attacking ? player.attackFacing : player.facing;
  const reach=attacking ? 20 : 13;
  paintSprite(ctx,lootSheet,weaponArt[id],player.x+facing*reach,player.y-(attacking ? 22 : 14),
    WEAPONS[id].rangeType==='近战' ? 31 : 20,facing);
}
