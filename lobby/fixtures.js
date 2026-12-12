// 家具交互和展品绘制。扩展普通对话物件可复用 data-object。
for (const button of hallObjects) {
  button.addEventListener('click', () => {
    const key = button.dataset.object;
    goToFixture(key, () => beginDialogue({ ...hubData.objects[key], source: button }));
  });
}

bedRest.addEventListener('click', () => {
  goToFixture('bed', () => {
    if (!['astronaut', 'erin'].includes(activeForm)) {
      informHall('被拒绝使用 · 这张床只认得太空人和精灵公主', true);
      return;
    }
    bedArea.classList.add('active-rest');
    throughAnimation(
      bedRest,
      () => {
        bedArea.classList.remove('active-rest');
        beginDialogue({
          speaker: '自己的床',
          lines: [
            activeForm === 'erin'
              ? '公主替你拉好了被角，床头灯慢慢暗下去。'
              : '你在床沿坐下，让一直紧绷的肩膀松了一会儿。',
          ],
          source: bedRest,
        });
      },
      480
    );
  });
});

function redrawHallAssets() {
  const art = {
    'bed-sprite': 'bed',
    'crown-sprite': 'crown',
    'crown-flight': 'crown',
    'royal-crown-sprite': 'crown',
    'necklace-sprite': 'necklace',
    'cabinet-sprite': 'cabinet',
    'navigator-exhibit': 'navigator',
    'mechanic-exhibit': 'mechanic',
  };
  for (const [id, key] of Object.entries(art)) paintHallProp(document.getElementById(id), key);
  for (const button of hallObjects) paintHallProp(button.querySelector('canvas'), button.dataset.object);
  paintHallProp(portalEntry.querySelector('canvas'), 'portal');
  drawHubHero();
  if (!stationLobby.hidden) renderForm(activeForm);
}

for (const button of hallObjects) anchorHallProp(button, button.dataset.object);
anchorHallProp(portalEntry, 'portal');
anchorHallProp(crownRelic, 'crown');
anchorHallProp(bedArea, 'bed');
anchorHallProp(document.querySelector('.cabinet'), 'cabinet');
paintHallFloor();
for (const image of [...Object.values(hallImages), droneSheet, ...Object.values(characterAtlases)]) {
  image.addEventListener('load', redrawHallAssets);
}
redrawHallAssets();
