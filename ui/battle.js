const sceneCanvas=document.getElementById('station-view');
const miniCanvas=document.getElementById('station-map');
const sceneContext=sceneCanvas.getContext('2d');
const miniContext=miniCanvas.getContext('2d');
const mission=document.getElementById('mission-status');
const hpBars=document.getElementById('health');
const hpValue=document.getElementById('health-value');
const roomLabel=document.getElementById('room-label');
const roomCount=document.getElementById('room-count');
const floorLabel=document.getElementById('floor-label');
const manaValue=document.getElementById('mana-value');
const manaBar=document.getElementById('mana-bar');
const goldCount=document.getElementById('gold-count');
const skillButton=document.getElementById('skill');
const attackButton=document.getElementById('attack');
const cooldownLabel=document.getElementById('cooldown');
const interactButton=document.getElementById('interact');
const worldPrompts=document.getElementById('world-prompts');
const promptButtons=[...worldPrompts.querySelectorAll('button')];
const joystick=document.getElementById('stick');
const pauseButton=document.getElementById('pause-button');
const pausePanel=document.getElementById('pause-panel');
const resumeButton=document.getElementById('resume-game');
const pauseProgress=document.getElementById('pause-progress');
const merchantPanel=document.getElementById('merchant-panel');
const merchantFloor=document.getElementById('merchant-floor');
const merchantGold=document.getElementById('merchant-gold');
const merchantList=document.getElementById('merchant-list');
const merchantNote=document.getElementById('merchant-note');
const merchantClose=document.getElementById('merchant-close');
const slots=[...document.querySelectorAll('[data-slot]')];
const shopSlots=[...document.querySelectorAll('[data-shop-slot]')];
const battleControls=[sceneCanvas,worldPrompts,document.querySelector('.control-layer'),document.querySelector('.inventory'),pauseButton];
let slotSignature='';

function setText(el, text) { if (el.textContent!==text) el.textContent=text; }

function resetBattleUI(character) {
  slotSignature='';
  setText(mission,'');
  hpBars.replaceChildren(...Array.from({length:character.hp},()=>document.createElement('span')));
  hpValue.textContent='';
  skillButton.hidden=!character.skillName;
  if (character.skillName) {
    skillButton.querySelector('strong').textContent=character.skillName;
    skillButton.setAttribute('aria-label',character.skillName+'，快捷键 K');
  }
  closeBattleOverlays();
}

function closeBattleOverlays() {
  pausePanel.hidden=merchantPanel.hidden=true;
  pauseButton.setAttribute('aria-expanded','false');
  battleControls.forEach(control=>{control.inert=false;});
}

function updateHud() {
  if (!run) return;
  const p=run.player;
  setText(floorLabel,'第 '+(run.floor+1)+' / '+TOTAL_FLOORS+' 关 · '+FLOOR_NAMES[run.floor]);
  setText(roomLabel,run.area.label);
  const hp=p.hp+'/'+run.character.hp;
  if (hpValue.textContent!==hp) {
    hpValue.textContent=hp;
    for (let i=0;i<hpBars.children.length;i++) hpBars.children[i].classList.toggle('full',i<p.hp);
  }
  const mana=Math.floor(p.mana);
  const manaText=mana+'/'+p.maxMana;
  if (manaValue.textContent!==manaText) {
    manaValue.textContent=manaText;
    manaBar.style.width=(mana/p.maxMana)*100+'%';
  }
  setText(goldCount,run.gold+' 金币');
  setText(roomCount,'区域 '+run.cleared.size+' / '+(run.plan.rooms.length-1));
  const cooldown=Math.ceil(p.skill);
  const remaining=cooldown ? cooldown+'s' : '';
  if (cooldownLabel.textContent!==remaining) {
    cooldownLabel.textContent=remaining;
    skillButton.classList.toggle('cooling',cooldown>0);
    skillButton.setAttribute('aria-disabled',String(cooldown>0));
  }
  const options=floorInteractions();
  updateWorldPrompts(options);
  updateFirstFloorGuide();
  const action=floorInteraction(options);
  interactButton.hidden=!action;
  if (action) setText(interactButton.querySelector('strong'),action.name);
  const signature=[run.slot,...run.weapons.map(w=>w ? w.id+':'+w.ammo+':'+(w.reload>0) : ''),lootSheet.complete].join('|');
  if (slotSignature===signature) return;
  slotSignature=signature;
  for (const [i,button] of slots.entries()) {
    button.setAttribute('aria-pressed',String(run.slot===i));
    if (!i) continue;
    const instance=run.weapons[i-1], spec=instance && WEAPONS[instance.id];
    button.querySelector('b').textContent=spec?.name || '空槽';
    button.querySelector('small').textContent=spec?.magazine ? (instance.reload>0 ? '换弹' : ''+instance.ammo) : '';
    const art=button.querySelector('canvas');
    art.hidden=!instance;
    if (instance) paintLoot(art,instance.id);
  }
}

function updateWorldPrompts(options=floorInteractions()) {
  for (const button of promptButtons) {
    const action=options.find(option=>option.type===button.dataset.action);
    if (!action) { button.hidden=true; continue; }
    const x=(action.loc.x-view.x)*view.zoom;
    const y=(action.loc.y-action.offset-view.y)*view.zoom;
    button.hidden=x<55 || x>view.width-55 || y<36 || y>view.height-74;
    if (button.hidden) continue;
    button.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
    button.classList.toggle('in-reach',gap(run.player,action.loc)<action.range);
    setText(button,action.name);
  }
}

function setGamePaused(paused) {
  if (!run || merchantOpen || gamePaused===paused) return;
  gamePaused=paused;
  pausePanel.hidden=!paused;
  battleControls.forEach(control=>{control.inert=paused;});
  pauseButton.setAttribute('aria-expanded',String(paused));
  resetInput();
  if (paused) {
    cancelAnimationFrame(frameHandle);
    setText(pauseProgress,'第 '+(run.floor+1)+' / '+TOTAL_FLOORS+' 关 · '+FLOOR_NAMES[run.floor]+
      ' · 本关已清 '+run.cleared.size+' / '+(run.plan.rooms.length-1)+' · '+run.gold+' 金币');
    resumeButton.focus({preventScroll:true});
  } else { resumeClock(); pauseButton.focus({preventScroll:true}); }
}

function refreshMerchant() {
  if (!run || !merchantOpen) return;
  setText(merchantFloor,'第 '+(run.floor+1)+' 关 · '+FLOOR_NAMES[run.floor]);
  setText(merchantGold,run.gold+' 金币');
  for (const button of shopSlots) button.setAttribute('aria-pressed',String(run.slot===Number(button.dataset.shopSlot)));
  const rows=Object.entries(WEAPONS).map(([id,spec])=>{
    const row=document.createElement('div');
    row.className='merchant-row';
    const icon=document.createElement('canvas');
    icon.width=38;icon.height=37;
    icon.setAttribute('aria-hidden','true');
    paintLoot(icon,id);
    const copy=document.createElement('div');
    const name=document.createElement('b');
    name.textContent=spec.name;
    const detail=document.createElement('small');
    detail.textContent=spec.rangeType+' · '+spec.damageType+' · '+spec.note;
    copy.append(name,detail);
    const button=document.createElement('button');
    button.className='merchant-buy';
    button.type='button';
    const available=run.stock.has(id);
    button.textContent=available ? spec.price+' 金币' : '已售出';
    button.disabled=!available;
    button.setAttribute('aria-label',available ? '购买'+spec.name+'，'+spec.price+'金币' : spec.name+'已售出');
    button.addEventListener('click',()=>buyWeapon(id));
    row.append(icon,copy,button);
    return row;
  });
  merchantList.replaceChildren(...rows);
}

function buyWeapon(id) {
  if (!run?.stock.has(id) || !merchantOpen) return;
  if (!run.slot) { setText(merchantNote,'1 是无武器状态，无法购买武器。请先选 2 或 3 号槽。'); return; }
  const spec=WEAPONS[id];
  if (run.gold<spec.price) { setText(merchantNote,'金币不足。'); return; }
  if (!equipWeapon(makeWeapon(id))) return;
  run.gold-=spec.price;
  run.stock.delete(id);
  setText(merchantNote,'已购买'+spec.name+'，装入 '+(run.slot+1)+' 号槽。');
  refreshMerchant();
  updateHud();
}

function openMerchant() {
  if (!run || merchantOpen || gamePaused) return;
  merchantOpen=true;
  cancelAnimationFrame(frameHandle);
  resetInput();
  battleControls.forEach(control=>{control.inert=true;});
  merchantPanel.hidden=false;
  setText(merchantNote,'1 是徒手。交易前先选 2 或 3 号武器槽，再用金币购买。');
  refreshMerchant();
  merchantClose.focus({preventScroll:true});
}

function closeMerchant() {
  if (!merchantOpen) return;
  merchantOpen=false;
  merchantPanel.hidden=true;
  battleControls.forEach(control=>{control.inert=false;});
  resumeClock();
  pauseButton.focus({preventScroll:true});
}

slots.forEach(button=>button.addEventListener('click',()=>chooseSlot(Number(button.dataset.slot))));
shopSlots.forEach(button=>button.addEventListener('click',()=>chooseSlot(Number(button.dataset.shopSlot))));
pauseButton.addEventListener('click',()=>setGamePaused(true));
resumeButton.addEventListener('click',()=>setGamePaused(false));
merchantClose.addEventListener('click',closeMerchant);
document.getElementById('pause-title').addEventListener('click',()=>leaveToTitle());
interactButton.addEventListener('click',()=>useFloorInteraction());
for (const button of promptButtons) {
  button.addEventListener('click',()=>useFloorInteraction(floorInteractions().find(action=>action.type===button.dataset.action)));
}
lootSheet.addEventListener('load',()=>{slotSignature='';if(run)updateHud();if(merchantOpen)refreshMerchant();});
