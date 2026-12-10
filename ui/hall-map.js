const hallPropNames=['bed','crown','necklace','cabinet','navigator','mechanic','terminal','planter','monitor','radio','portal'];
const hallImages=Object.fromEntries(hallPropNames.map(name=>{
  const image=new Image();
  image.src='rooms/hall/'+name+'.webp';
  return [name,image];
}));

function paintHallProp(canvas,key) {
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const image=hallImages[key];
  if (!image?.complete || !image.naturalWidth) return;
  const scale=Math.min((canvas.width-4)/image.naturalWidth,(canvas.height-3)/image.naturalHeight);
  const width=Math.round(image.naturalWidth*scale), height=Math.round(image.naturalHeight*scale);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,Math.round((canvas.width-width)/2),canvas.height-height-1,width,height);
}

function anchorHallProp(element,key) {
  const position=hallCellCenter(hallFixtures[key].cell);
  element.style.left=position.x*100+'%';
  element.style.top=position.y*100+'%';
}

function paintHallFloor() {
  const canvas=document.getElementById('hall-floor');
  const ctx=canvas.getContext('2d');
  const size=canvas.width/hallColumns;
  for (let y=0;y<hallRows;y++) for (let x=0;x<hallColumns;x++) {
    const l=x*size,t=y*size;
    const wall=x===0 || x===hallColumns-1 || y<2 || y===hallRows-1;
    const grain=hash(x+87,y+45);
    if (wall) {
      fill(ctx,'#0a131e',l,t,size,size);
      fill(ctx,'#172b38',l+2,t+2,size-4,size-5);
      fill(ctx,'#263c49',l+3,t+3,size-6,3);
      fill(ctx,'#10202b',l+4,t+size-8,size-8,3);
      if ((x+y)%3===1) {
        fill(ctx,'#203c45',l+8,t+13,16,8);
        fill(ctx,y===1 ? '#74baaa' : '#426c78',l+10,t+15,10,2);
      }
      continue;
    }
    const central=x>=8&&x<=11;
    fill(ctx,'#101d29',l,t,size,size);
    fill(ctx,central ? '#2e4850' : grain>.5 ? '#253944' : '#283c46',l+1,t+1,size-2,size-2);
    fill(ctx,central ? '#3c5d61' : '#314953',l+3,t+2,size-6,1);
    if (grain>.89) {
      for (let j=0;j<3;j++) fill(ctx,'#20323c',l+8,t+10+j*3,14,1);
    }
    if ((x===8||x===11) && y>2 && y<11) fill(ctx,'#64817c',l+(x===8?3:27),t+4,2,24);
  }
  for (const [col,row,w,h,color] of [[1.7,2.55,3.85,2.6,'#546052'],[14.6,3.38,3.72,2.35,'#55766e'],
    [4.5,7.5,2,1.2,'#46596d'],[13.5,7.55,2,1.15,'#645448']]) {
    const x=col*size,y=row*size;
    ctx.strokeStyle=color;
    ctx.lineWidth=2;
    ctx.strokeRect(x,y,w*size,h*size);
    fill(ctx,'#adc18d',x+4,y+4,4,2);
  }
  for (const x of [8,11]) {
    fill(ctx,'#354852',x*size+10,9*size+11,12,12);
    fill(ctx,'#70d3b0',x*size+14,9*size+15,4,4);
  }
}
