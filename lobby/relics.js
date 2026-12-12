// 角色形态、信物获取和变身演出。新增信物在这里绑定。
function drawHubHero() {
  const ctx = hubCanvas.getContext('2d');
  ctx.clearRect(0, 0, hubCanvas.width, hubCanvas.height);
  ellipse(ctx, '#06182293', 142, 242, 64, 10);
  paintWalker(ctx, activeForm, 142, 246, 195, hall.facing, hall.phase, hall.walking, hall.spriteView);
  if (activeForm === 'astronaut') {
    const bob = Math.sin(hall.time * 0.004) * 3;
    paintSprite(ctx, droneSheet, droneFrame, hall.facing === 1 ? 230 : 59, 211 + bob, 79);
  }
}

function renderForm(form) {
  activeForm = form;
  necklace.parentElement.dataset.form = form;
  document.getElementById('current-form').textContent = CHARACTERS[form].name;
  const character = CHARACTERS[form];
  document.getElementById('form-details').textContent = character.attackName + ' · ' + character.skillName;
  for (const button of relicButtons) {
    const key = button.dataset.relic;
    button.disabled = key === form || key === heldRelic;
    button.querySelector('canvas').hidden = button.disabled;
  }
  crownRelic.disabled = form === 'erin';
  crownRelic.lastElementChild.textContent = crownRelic.disabled ? '桂冠已同行' : '青叶桂冠';
  transformButton.setAttribute(
    'aria-label',
    heldRelic ? '用' + hubData.relics[heldRelic].name + '变身' : '变身，快捷键 T'
  );
  transformButton.classList.toggle('is-ready', Boolean(heldRelic));
  transformButton.disabled = !heldRelic;
  transformButton.lastElementChild.textContent = heldRelic ? '使用' + hubData.relics[heldRelic].name : '变身';
  activeCharm.replaceChildren();
  const charm = heldRelic || form;
  activeCharm.hidden = charm === 'astronaut';
  if (charm !== 'astronaut') {
    const mark = document.createElement('canvas');
    mark.className = 'relic-emblem carried-exhibit';
    mark.width = 32;
    mark.height = 29;
    paintHallProp(mark, charm === 'erin' ? 'crown' : charm);
    activeCharm.append(mark);
  }
  drawHubHero();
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
  beginDialogue({
    ...picked,
    source,
    lines: form === 'erin' ? hubData.princess.blessing : picked.lines,
    voice: form === 'erin' ? 'blessing' : form + '-blessing',
  });
}

function transformHeld() {
  if (hall.locked || conversation || stationLobby.hidden) return;
  if (!heldRelic) return;
  const form = heldRelic;
  throughAnimation(transformButton, () => useRelic(form, transformButton), 280);
}

for (const button of relicButtons) {
  button.addEventListener('click', () => {
    goToFixture('cabinet', () =>
      throughAnimation(
        button,
        () => {
          heldRelic = button.dataset.relic;
          renderForm(activeForm);
          transformButton.focus({ preventScroll: true });
        },
        260
      )
    );
  });
}

crownRelic.addEventListener('click', () => {
  if (hall.locked || conversation || activeForm === 'erin') return;
  stopHallWalking();
  hall.locked = true;
  const room = hubRoom.getBoundingClientRect();
  const crown = crownRelic.querySelector('canvas').getBoundingClientRect();
  const startX = crown.left - room.left + crown.width / 2;
  const startY = crown.top - room.top + crown.height / 2;
  const endX = hall.x * room.width;
  const endY = hall.y * room.height - 29;
  const lift = Math.min(64, room.height * 0.12);
  const place = (x, y, scale) =>
    'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(' + scale + ')';
  crownFlight.hidden = false;
  crownRelic.classList.add('sending');
  const flight = crownFlight.animate(
    [
      { transform: place(startX, startY, 0.65), opacity: 0.85 },
      { transform: place((startX + endX) / 2, (startY + endY) / 2 - lift, 1), opacity: 1 },
      { transform: place(endX, endY, 0.58), opacity: 0.9 },
    ],
    { duration: reducedMotion.matches ? 70 : 430, easing: 'ease-in-out' }
  );
  flight.onfinish = () => {
    crownFlight.hidden = true;
    crownRelic.classList.remove('sending');
    hall.locked = false;
    useRelic('erin', crownRelic);
  };
});
transformButton.addEventListener('click', transformHeld);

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
    beginDialogue({
      actor: hubData.princess.actor,
      lines: hubData.princess.comfort[index],
      voice: 'comfort-' + index,
      source: necklace,
      after: returning
        ? () => beginDialogue({ ...hubData.astronaut, voice: 'astronaut-return', source: necklace })
        : null,
    });
  }, 500);
});
