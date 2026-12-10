const commands = { keys: new Set(), stickX: 0, stickY: 0, canvasAttack: false, buttonAttack: false };
const cursor = { x: 0, y: 0, active: false };
window.addEventListener('keyup', event => commands.keys.delete(event.code));
function resetInput() {
  commands.keys.clear();
  commands.canvasAttack=commands.buttonAttack=false;
  clearStick();
}
window.addEventListener('blur',resetInput);

function positionAim(event) {
  const rect = sceneCanvas.getBoundingClientRect();
  cursor.x = event.clientX - rect.left;
  cursor.y = event.clientY - rect.top;
  cursor.active = true;
}

sceneCanvas.addEventListener('pointermove', positionAim);
sceneCanvas.addEventListener('pointerdown', event => {
  if (!run || gamePaused || merchantOpen || event.button!==0) return;
  positionAim(event);
  const target=worldPoint(cursor.x,cursor.y);
  const action=floorInteractionAt(target);
  if (action && useFloorInteraction(action)) return;
  sceneCanvas.setPointerCapture(event.pointerId);
  commands.canvasAttack = true;
  attack(true);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  sceneCanvas.addEventListener(name, () => { commands.canvasAttack = false; });
  attackButton.addEventListener(name, () => { commands.buttonAttack = false; });
}
attackButton.addEventListener('pointerdown', event => {
  if (!run || event.button !== 0) return;
  attackButton.setPointerCapture(event.pointerId);
  commands.buttonAttack = true;
  attack();
});
attackButton.addEventListener('click', event => { if (event.detail === 0) attack(); });
skillButton.addEventListener('click', () => castSkill());

let stickPointer = null;
function steer(event) {
  const rect = joystick.getBoundingClientRect();
  const dx = event.clientX - rect.left - rect.width / 2;
  const dy = event.clientY - rect.top - rect.height / 2;
  const length = Math.max(38, Math.hypot(dx, dy));
  commands.stickX = dx / length;
  commands.stickY = dy / length;
  joystick.firstElementChild.style.transform = 'translate(' + commands.stickX * 30 + 'px,' + commands.stickY * 30 + 'px)';
}
function clearStick() {
  stickPointer = null;
  commands.stickX = commands.stickY = 0;
  joystick.firstElementChild.style.transform = '';
}
joystick.addEventListener('pointerdown', event => {
  if (stickPointer !== null) return;
  stickPointer = event.pointerId;
  joystick.setPointerCapture(stickPointer);
  steer(event);
});
joystick.addEventListener('pointermove', event => { if (event.pointerId === stickPointer) steer(event); });
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  joystick.addEventListener(name, event => { if (event.pointerId === stickPointer) clearStick(); });
}


const moveKeys=new Set(['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
window.addEventListener('keydown',event=>{
  if(!run || event.ctrlKey || event.metaKey || event.altKey) return;
  if (merchantOpen && (event.code==='Escape' || event.code==='KeyE')) {
    event.preventDefault();
    if(!event.repeat) closeMerchant();
    return;
  }
  const slot=/^(?:Digit|Numpad)([123])$/.exec(event.code);
  if (slot) {
    event.preventDefault();
    if(!event.repeat) chooseSlot(Number(slot[1])-1);
    return;
  }
  if (merchantOpen) return;
  if (event.code==='KeyP' || event.code==='Escape') {
    event.preventDefault();
    if(!event.repeat)setGamePaused(!gamePaused);
    return;
  }
  if (gamePaused) return;
  if (event.code==='KeyE') {
    event.preventDefault();
    if(!event.repeat) useFloorInteraction();
  } else if(moveKeys.has(event.code) || event.code==='KeyJ' || event.code==='KeyK') {
    event.preventDefault();
    commands.keys.add(event.code);
    if(!event.repeat && event.code==='KeyK') castSkill(true);
    if(!event.repeat && event.code==='KeyJ') attack();
  }
});
