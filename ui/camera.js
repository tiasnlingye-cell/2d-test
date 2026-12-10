const view = { width:1, height:1, ratio:1, zoom:1, x:0, y:0 };

function resizeStation() {
  const { clientWidth:width, clientHeight:height } = sceneCanvas;
  if (!width || !height) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  sceneCanvas.width = Math.round(width * ratio);
  sceneCanvas.height = Math.round(height * ratio);
  Object.assign(view,{width,height,ratio});
  if (run?.plan) {
    moveCamera(true);
    renderStation();
    updateWorldPrompts();
  }
}

function moveCamera(snap = false, dt = 1 / 60) {
  const { width, height } = view;
  const player = run.player;
  const room = run.area;
  const fighting = Boolean(run.active);
  const compact = width <= 700;
  const top = Math.min(height*.29,compact ? 180 : 76);
  const bottom = Math.min(height*.20,compact ? 124 : 70);
  const side = compact ? 15 : 48;
  const combatZoom = clamp(Math.min(
    (width-side*2)/(room.w*TILE+24),
    (height-top-bottom)/(room.h*TILE+30)
  ),.38,2.6);
  const targetZoom = fighting ? combatZoom : Math.max(.35,Math.min(combatZoom*.74,
    (width-side*2)/(compact ? 490 : 930),(height-top-bottom)/610));
  const blend = snap ? 1 : 1-Math.exp(-7*dt);
  const zoom = view.zoom + (targetZoom-view.zoom)*blend;

  const focusX = fighting ? (room.x+room.w/2)*TILE : player.x;
  const focusY = fighting ? (room.y+room.h/2)*TILE : player.y;
  const goalX = focusX-width/2/zoom;
  const goalY = focusY-(top+(height-top-bottom)/2)/zoom;
  view.zoom = zoom;
  view.x += (goalX-view.x)*blend;
  view.y += (goalY-view.y)*blend;

  // The player stays in view even while the camera catches up at a doorway.
  const edge = 34;
  view.x = clamp(view.x,player.x-(width-edge)/zoom,player.x-edge/zoom);
  view.y = clamp(view.y,player.y-(height-bottom)/zoom,player.y-top/zoom);
}

function worldPoint(x,y) {
  return {x:view.x+x/view.zoom,y:view.y+y/view.zoom};
}

window.addEventListener('resize',resizeStation);
