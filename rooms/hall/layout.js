const hallColumns=20;
const hallRows=12;

const hallFixtures={
  bed:{cell:[3,3.7],approach:[3,5],bounds:[2,3,3,4]},
  crown:{cell:[4.6,3.9],bounds:[4,4,4,4]},
  portal:{cell:[9.5,2.35],bounds:[9,2,10,2]},
  cabinet:{cell:[16,4.9],approach:[16,6],bounds:[15,4,17,5]},
  terminal:{cell:[6,3.95],approach:[6,5],bounds:[6,4,6,4]},
  planter:{cell:[13,3.95],approach:[13,5],bounds:[13,4,13,4]},
  monitor:{cell:[5,8.2],approach:[5,7],bounds:[5,8,5,8]},
  radio:{cell:[14,8.2],approach:[14,7],bounds:[14,8,14,8]}
};

function hallCellCenter([column,row]) {
  return {x:(column+.5)/hallColumns,y:(row+.5)/hallRows};
}

function hallWalkableCell(x,y) {
  if (x<1 || x>=hallColumns-1 || y<2 || y>=hallRows-1) return false;
  return !Object.values(hallFixtures).some(({bounds:[a,b,c,d]})=>x>=a && x<=c && y>=b && y<=d);
}

function hallCellAt(x,y) {
  return [Math.floor(x*hallColumns),Math.floor(y*hallRows)];
}

function hallCanStand(x,y) {
  const insetX=.17/hallColumns, insetY=.17/hallRows;
  return [[-insetX,-insetY],[insetX,-insetY],[-insetX,insetY],[insetX,insetY]]
    .every(([a,b])=>hallWalkableCell(...hallCellAt(x+a,y+b)));
}

function hallRoute(from,target) {
  const start=hallCellAt(from.x,from.y);
  const cellKey=([x,y])=>y*hallColumns+x;
  const startKey=cellKey(start);
  const visited=new Map([[startKey,null]]);
  const queue=[start];
  let best=start;
  let bestDistance=Infinity;
  for (let i=0;i<queue.length;i++) {
    const cell=queue[i];
    const point=hallCellCenter(cell);
    const distance=Math.hypot((target.x-point.x)*hallColumns,(target.y-point.y)*hallRows);
    if (distance<bestDistance) { best=cell; bestDistance=distance; }
    const [x,y]=cell;
    for (const next of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
      const key=cellKey(next);
      if (visited.has(key) || !hallWalkableCell(...next)) continue;
      queue.push(next);
      visited.set(key,cell);
    }
  }
  const route=[];
  let current=best;
  while (cellKey(current)!==startKey) {
    route.push(hallCellCenter(current));
    current=visited.get(cellKey(current));
  }
  // Start at the tile center before going around a prop's corner.
  route.push(hallCellCenter(start));
  return route.reverse();
}
