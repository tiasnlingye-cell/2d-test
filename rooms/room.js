function enterArea(room) {
  run.area=room;
  run.seen.add(room.id);
  run.projectiles.length=0;
  run.effects.length=0;
  run.particles.length=0;
  if (!room.wave.length || run.cleared.has(room.id)) return;
  run.active=room;
  const spots=[[.23,.24],[.72,.23],[.29,.74],[.76,.72],[.53,.52]];
  const player=run.player;
  const ordered=spots.map(([rx,ry])=>({ x:(room.x+room.w*rx)*TILE,y:(room.y+room.h*ry)*TILE }))
    .sort((a,b)=>gap(b,player)-gap(a,player));
  const n=run.floor;
  run.enemies=room.wave.map((kind,i)=>{
    const base=ENEMIES[kind];
    const spec={...base,hp:Math.round(base.hp*(1+n*.24)),speed:base.speed*(1+n*.065),
      contact:base.contact+Math.floor(n/3),ballSpeed:(base.ballSpeed || 203)*(1+n*.075) };
    return { ...ordered[i],kind,spec,hp:spec.hp,radius:spec.radius,stun:0,disabled:0,hit:0,
      spit:.84+i*.25,phase:i*1.7,dir:i%2 ? -1 : 1 };
  });
  run.roots=[];
  run.rootClock=1.5;
  if(inFoundry()){
    run.press=null;
    run.pressClock=1.3;
    run.vertical=false;
    if(room.id==='rift')Object.assign(run.enemies[0],{x:1120,y:320,spit:1.5});
  }
  if(inForest() && room.id==='rift')Object.assign(run.enemies[0],{x:1920,y:768,spit:2});
  notify(room.label+' · 清理敌人后开门',1.8);
}
