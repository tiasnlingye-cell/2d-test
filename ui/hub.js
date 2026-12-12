const hubData = STATION_DIALOGUES;
const titleScreen = document.querySelector('.stage');
const stationLobby = document.getElementById('lobby');
const stationLevel = document.getElementById('level');
const hubControls = document.getElementById('hub-controls');
const hallSettings = document.getElementById('hall-settings');
const settingsButton = document.getElementById('open-hall-settings');
const hubRoom = document.getElementById('hub-room');
const portalEntry = document.getElementById('portal-entry');
const warp = document.getElementById('portal-cinematic');
const transformButton = document.getElementById('transform');
const toTitleButton = document.getElementById('title-back');
const report = document.getElementById('report');
const hubToast = document.getElementById('hub-toast');
const hallActor = document.getElementById('hall-actor');
const hubCanvas = document.getElementById('lobby-hero');
const projectionHero = document.getElementById('projection-hero');
const dialogue = document.getElementById('dialogue');
const dialogueSpeaker = document.getElementById('dialogue-speaker');
const dialogueLine = document.getElementById('dialogue-line');
const nextLine = document.getElementById('dialogue-next');
const projection = document.getElementById('projection');
const inspectRoyalCrown = document.getElementById('inspect-royal-crown');
const royalCrownDetail = document.getElementById('royal-crown-detail');
const necklace = document.getElementById('necklace');
const necklaceDisplay = document.getElementById('necklace-show');
const necklaceAside = document.getElementById('necklace-aside');
const activeCharm = document.getElementById('active-charm');
const bedArea = document.getElementById('personal-bed');
const bedRest = document.getElementById('bed-rest');
const crownRelic = document.getElementById('crown-relic');
const relicButtons = [...document.querySelectorAll('[data-relic]')];

const crownFlight = document.getElementById('crown-flight');
const hallObjects = [...hubRoom.querySelectorAll('[data-object]')];
const hallSpawn = hallCellCenter([9,8]);
const hallKeys = new Set(['KeyA','KeyD','KeyS','KeyW','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
const hall = { ...hallSpawn, facing:1, spriteView:'front', phase:0, walking:false, route:[], arrival:null, keys:new Set(),
  time:0, frame:0, locked:false, toastTimer:0, timer:0, portalTimer:0 };
let activeForm = 'astronaut';
let heldRelic = null;
let comfortIndex = 0;
let conversation = null;
let voiceAudio = null;
let dialoguePortraits;

warp.firstElementChild.style.backgroundImage = getComputedStyle(document.querySelector('.art'), '::after').backgroundImage;

function drawHubHero() {
  const ctx = hubCanvas.getContext('2d');
  ctx.clearRect(0, 0, hubCanvas.width, hubCanvas.height);
  ellipse(ctx, '#06182293', 142, 242, 64, 10);
  paintWalker(ctx, activeForm, 142, 246, 195, hall.facing, hall.phase, hall.walking, hall.spriteView);
  if (activeForm === 'astronaut') {
    const bob = Math.sin(hall.time * .004) * 3;
    paintSprite(ctx, droneSheet, droneFrame, hall.facing === 1 ? 230 : 59, 211 + bob, 79);
  }
}

function renderForm(form) {
  activeForm = form;
  necklace.parentElement.dataset.form = form;
  document.getElementById('current-form').textContent = CHARACTERS[form].name;
  const character=CHARACTERS[form];
  document.getElementById('form-details').textContent = character.attackName+' · '+character.skillName;
  for (const button of relicButtons) {
    const key = button.dataset.relic;
    button.disabled = key === form || key === heldRelic;
    button.querySelector('canvas').hidden = button.disabled;
  }
  crownRelic.disabled = form === 'erin';
  crownRelic.lastElementChild.textContent = crownRelic.disabled ? '桂冠已同行' : '青叶桂冠';
  transformButton.setAttribute('aria-label', heldRelic ? '用' + hubData.relics[heldRelic].name + '变身' : '变身，快捷键 T');
  transformButton.classList.toggle('is-ready', Boolean(heldRelic));
  transformButton.disabled = !heldRelic;
  transformButton.lastElementChild.textContent = heldRelic ? '使用'+hubData.relics[heldRelic].name : '变身';
  activeCharm.replaceChildren();
  const charm=heldRelic || form;
  activeCharm.hidden = charm === 'astronaut';
  if (charm !== 'astronaut') {
    const mark = document.createElement('canvas');
    mark.className = 'relic-emblem carried-exhibit';
    mark.width = 32;
    mark.height = 29;
    paintHallProp(mark,charm==='erin' ? 'crown' : charm);
    activeCharm.append(mark);
  }
  drawHubHero();
}

function stopVoice() {
  if (voiceAudio) voiceAudio.pause();
  voiceAudio = null;
}

function speakLine(voice, index) {
  stopVoice();
  if (!voice || !soundEnabled) return;
  const recording = resolveVoice(voice + '-' + index);
  if (!recording) return;
  voiceAudio = new Audio(recording);
  voiceAudio.play().catch(() => {
    // Dialogue remains fully operable where media playback is restricted.
  });
}

function drawDialogueLine() {
  const { index, lines, speaker, voice } = conversation;
  dialogueSpeaker.textContent = speaker;
  dialogueLine.textContent = lines[index];
  nextLine.firstChild.textContent = index === lines.length - 1 ? '结束 ' : '继续 ';
  speakLine(voice, index);
}

function beginDialogue({ actor, speaker, lines, voice, source, after }) {
  if (conversation || stationLobby.hidden) return;
  stopHallWalking();
  conversation = { speaker:CHARACTERS[actor]?.name ?? speaker, lines, voice, source, after, index:0 };
  hubControls.inert = true;
  const portrait = dialoguePortraits.get(actor);
  projection.hidden = !portrait;
  if (portrait) {
    projection.dataset.form = actor;
    projectionHero.replaceChildren(portrait);
  }
  royalCrownDetail.hidden = true;
  inspectRoyalCrown.hidden = actor !== 'erin';
  inspectRoyalCrown.setAttribute('aria-expanded', 'false');
  drawDialogueLine();
  dialogue.hidden = false;
  nextLine.focus({ preventScroll:true });
}

function advanceDialogue() {
  if (!conversation) return;
  if (conversation.index + 1 < conversation.lines.length) {
    conversation.index++;
    drawDialogueLine();
    return;
  }
  const { source, after } = conversation;
  conversation = null;
  dialogue.hidden = true;
  projection.hidden = true;
  projectionHero.replaceChildren();
  necklaceDisplay.hidden = true;
  hubControls.inert = false;
  stopVoice();
  if (after) { after(); return; }
  (source?.disabled ? portalEntry : source)?.focus({ preventScroll:true });
}

function informHall(message, denied = false) {
  window.clearTimeout(hall.toastTimer);
  hubToast.hidden = false;
  hubToast.textContent = message;
  hubToast.classList.toggle('denied', denied);
  hall.toastTimer = window.setTimeout(() => { hubToast.hidden = true; }, 2600);
}

function goInHall(point,arrival=null) {
  if (hall.locked || conversation) return;
  stopHallWalking();
  hall.route=hallRoute(hall,point);
  hall.arrival=arrival;
}

function goToFixture(key,arrival) {
  goInHall(hallCellCenter(hallFixtures[key].approach),arrival);
}

function throughAnimation(button, callback, duration) {
  if (hall.locked || conversation) return;
  hall.locked = true;
  stopHallWalking();
  button.classList.add('taking');
  hall.timer = window.setTimeout(() => {
    button.classList.remove('taking');
    hall.locked = false;
    callback();
  }, duration);
}

function useRelic(form, source) {
  heldRelic = null;
  renderForm(form);
  const picked = hubData.relics[form];
  beginDialogue({ ...picked, source,
    lines: form === 'erin' ? hubData.princess.blessing : picked.lines,
    voice: form === 'erin' ? 'blessing' : form + '-blessing' });
}

function transformHeld() {
  if (hall.locked || conversation || stationLobby.hidden) return;
  if (!heldRelic) return;
  const form = heldRelic;
  throughAnimation(transformButton, () => useRelic(form, transformButton), 280);
}

dialogue.addEventListener('click', advanceDialogue);
inspectRoyalCrown.addEventListener('click', event => {
  event.stopPropagation();
  royalCrownDetail.hidden = !royalCrownDetail.hidden;
  inspectRoyalCrown.setAttribute('aria-expanded', String(!royalCrownDetail.hidden));
});
for (const button of hallObjects) {
  button.addEventListener('click', () => {
    const key=button.dataset.object;
    goToFixture(key,() => beginDialogue({ ...hubData.objects[key], source:button }));
  });
}
for (const button of relicButtons) {
  button.addEventListener('click', () => {
    goToFixture('cabinet',() => throughAnimation(button, () => {
      heldRelic = button.dataset.relic;
      renderForm(activeForm);
      transformButton.focus({preventScroll:true});
    },260));
  });
}

crownRelic.addEventListener('click', () => {
  if (hall.locked || conversation || activeForm==='erin') return;
  stopHallWalking();
  hall.locked=true;
  const room=hubRoom.getBoundingClientRect();
  const crown=crownRelic.querySelector('canvas').getBoundingClientRect();
  const startX=crown.left-room.left+crown.width/2;
  const startY=crown.top-room.top+crown.height/2;
  const endX=hall.x*room.width;
  const endY=hall.y*room.height-29;
  const lift=Math.min(64,room.height*.12);
  const place=(x,y,scale)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+scale+')';
  crownFlight.hidden=false;
  crownRelic.classList.add('sending');
  const flight=crownFlight.animate([
    { transform:place(startX,startY,.65),opacity:.85 },
    { transform:place((startX+endX)/2,(startY+endY)/2-lift,1),opacity:1 },
    { transform:place(endX,endY,.58),opacity:.9 }
  ],{duration:reducedMotion.matches ? 70 : 430,easing:'ease-in-out'});
  flight.onfinish=()=>{
    crownFlight.hidden=true;
    crownRelic.classList.remove('sending');
    hall.locked=false;
    useRelic('erin',crownRelic);
  };
});
transformButton.addEventListener('click', transformHeld);
bedRest.addEventListener('click', () => {
  goToFixture('bed',()=>{
    if (!['astronaut','erin'].includes(activeForm)) {
      informHall('被拒绝使用 · 这张床只认得太空人和精灵公主',true);
      return;
    }
    bedArea.classList.add('active-rest');
    throughAnimation(bedRest, () => {
      bedArea.classList.remove('active-rest');
      beginDialogue({ speaker:'自己的床', lines:[
        activeForm === 'erin' ? '公主替你拉好了被角，床头灯慢慢暗下去。' : '你在床沿坐下，让一直紧绷的肩膀松了一会儿。'
      ], source:bedRest });
    },480);
  });
});
necklace.addEventListener('click', () => {
  if (hall.locked || conversation) return;
  hall.locked = true;
  stopHallWalking();
  const index = comfortIndex++ % hubData.princess.comfort.length;
  const returning = activeForm !== 'astronaut';
  necklaceDisplay.hidden = false;
  necklaceAside.hidden = false;
  speakLine('prelude', 0);
  hubControls.inert = true;
  hall.timer = window.setTimeout(() => {
    necklaceAside.hidden = true;
    heldRelic = null;
    renderForm('astronaut');
    hall.locked = false;
    beginDialogue({ actor:hubData.princess.actor, lines:hubData.princess.comfort[index],
      voice:'comfort-' + index, source:necklace,
      after:returning ? () => beginDialogue({ ...hubData.astronaut,
        voice:'astronaut-return', source:necklace }) : null });
  }, 500);
});

function stopHallWalking() {
  hall.keys.clear();
  hall.route=[];
  hall.arrival=null;
  hall.walking = false;
}

function layoutHallActor() {
  hallActor.style.left = (hall.x * 100).toFixed(2) + '%';
  hallActor.style.top = (hall.y * 100).toFixed(2) + '%';
}

function walkInHall(dt) {
  const { width, height } = hubRoom.getBoundingClientRect();
  if (!width || !height || hall.locked || conversation) return;
  const keys=hall.keys;
  let dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  let dy=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  let target=hall.route[0];
  if (target) {
    dx=(target.x-hall.x)*width;
    dy=(target.y-hall.y)*height;
    if (Math.hypot(dx,dy)<2) {
      hall.x=target.x;
      hall.y=target.y;
      layoutHallActor();
      hall.route.shift();
      if (!hall.route.length) {
        const arrival=hall.arrival;
        stopHallWalking();
        arrival?.();
      }
      return;
    }
  }
  const rate=Math.hypot(dx,dy);
  hall.walking=false;
  if (!rate) return;
  const speed=Math.max(190,Math.min(460,width*.50));
  const stride=target ? Math.min(speed*dt,rate) : speed*dt;
  const x=hall.x+dx/rate*stride/width, y=hall.y+dy/rate*stride/height;
  if (hallCanStand(x,hall.y)) { hall.walking=x!==hall.x; hall.x=x; }
  if (hallCanStand(hall.x,y)) { hall.walking=hall.walking||y!==hall.y; hall.y=y; }
  if (!hall.walking) return;
  if (Math.abs(dx)>.15) hall.facing=Math.sign(dx);
  hall.spriteView=characterView(dx,dy);
  hall.phase=(hall.phase+dt*13)%24;
  layoutHallActor();
}

function stepHall(time) {
  if (stationLobby.hidden) return;
  const dt = Math.min(.05, Math.max(0, (time - hall.time) / 1000));
  hall.time = time;
  walkInHall(dt);
  drawHubHero();
  hall.frame = requestAnimationFrame(stepHall);
}

hubRoom.addEventListener('click', event => {
  if (hall.locked || conversation || event.target.closest('button, aside, .bed-area')) return;
  const rect = hubRoom.getBoundingClientRect();
  goInHall({x:(event.clientX-rect.left)/rect.width,y:(event.clientY-rect.top)/rect.height});
});
document.addEventListener('keydown', event => {
  if (stationLobby.hidden || atlas.open || avatarPicker.open || hallSettings.open) return;
  if (conversation) {
    if (event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) advanceDialogue();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const target = document.activeElement === nextLine && !inspectRoyalCrown.hidden ? inspectRoyalCrown : nextLine;
      target.focus();
    }
    return;
  }
  if (hall.locked) return;
  if (hallKeys.has(event.code)) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    hall.route=[];
    hall.arrival=null;
    hall.keys.add(event.code);
  } else if (event.code === 'KeyT' && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    transformHeld();
  }
});
document.addEventListener('keyup', event => hall.keys.delete(event.code));
window.addEventListener('blur', stopHallWalking);
settingsButton.addEventListener('click', () => {
  if (hall.locked || conversation) return;
  stopHallWalking();
  hallSettings.showModal();
});

function showStationLobby(result = '') {
  stopStation();
  dialoguePortraits ??= new Map(Object.keys(CHARACTERS).map(actor => {
    const image = new Image();
    image.alt = '';
    image.className = 'projection-hero';
    image.src = 'player/art/' + actor + '/portrait.webp';
    image.decode().catch(() => {});
    return [actor,image];
  }));
  titleScreen.hidden = true;
  stationLevel.hidden = true;
  stationLobby.hidden = false;
  hubControls.inert = false;
  hall.locked = false;
  stopHallWalking();
  Object.assign(hall,hallSpawn);
  hall.spriteView = 'front';
  layoutHallActor();
  report.textContent = result;
  report.hidden = !result;
  renderForm(activeForm);
  portalEntry.focus({ preventScroll:true });
  cancelAnimationFrame(hall.frame);
  hall.time = performance.now();
  hall.frame = requestAnimationFrame(stepHall);
}

function leaveToTitle() {
  if (hall.locked || conversation) return;
  stopHallWalking();
  cancelAnimationFrame(hall.frame);
  stopStation();
  stopVoice();
  stationLevel.hidden = true;
  stationLobby.hidden = true;
  titleScreen.hidden = false;
  returnToTitle();
}

portalEntry.addEventListener('click', () => {if(!hall.locked && !conversation && !atlas.open)showWorlds()});
function travel(world,snapshot){
  if (hall.locked || conversation) return;
  hall.locked = true;
  hubControls.inert = true;
  stopHallWalking();
  warp.querySelector('p').textContent='正在前往 · '+worlds[world].title;
  warp.style.filter=world==='forest'?'hue-rotate(-105deg)':world==='foundry'?'hue-rotate(140deg)':'';
  warp.hidden = false;
  playSignal(true);
  hall.portalTimer = window.setTimeout(() => {
    warp.hidden = true;
    stationLobby.hidden = true;
    hubControls.inert = false;
    hall.locked = false;
    cancelAnimationFrame(hall.frame);
    stationLevel.hidden = false;
    startStationLevel(snapshot?.form||activeForm,world,snapshot);
  }, 2000);
}
toTitleButton.addEventListener('click', leaveToTitle);

function redrawHallAssets() {
  const art={
    'bed-sprite':'bed','crown-sprite':'crown','crown-flight':'crown',
    'royal-crown-sprite':'crown','necklace-sprite':'necklace','cabinet-sprite':'cabinet',
    'navigator-exhibit':'navigator','mechanic-exhibit':'mechanic'
  };
  for (const [id,key] of Object.entries(art)) paintHallProp(document.getElementById(id),key);
  for (const button of hallObjects) paintHallProp(button.querySelector('canvas'),button.dataset.object);
  paintHallProp(portalEntry.querySelector('canvas'),'portal');
  drawHubHero();
  if (!stationLobby.hidden) renderForm(activeForm);
}

for (const button of hallObjects) anchorHallProp(button,button.dataset.object);
anchorHallProp(portalEntry,'portal');
anchorHallProp(crownRelic,'crown');
anchorHallProp(bedArea,'bed');
anchorHallProp(document.querySelector('.cabinet'),'cabinet');
paintHallFloor();
for (const image of [...Object.values(hallImages),droneSheet,...Object.values(characterAtlases)]) {
  image.addEventListener('load',redrawHallAssets);
}
redrawHallAssets();
