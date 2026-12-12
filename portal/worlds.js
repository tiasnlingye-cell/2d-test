// 时空门只展示目录和存档摘要。关闭后移除卡片及其快照引用。
const atlas = document.getElementById('worlds');
function showWorlds() {
  stopHallWalking();
  const list = atlas.querySelector('.routes');
  list.replaceChildren();
  for (const [id, w] of Object.entries(worlds)) {
    const save = readWorld(id),
      resume = save && !save.won;
    const card = document.createElement('article');
    card.innerHTML =
      '<div class="vista"></div><section><small></small><h2></h2><p></p><strong></strong><footer><button></button></footer></section>';
    card.querySelector('.vista').style.backgroundImage = 'url(' + w.preview + ')';
    card.querySelector('small').textContent = w.code;
    card.querySelector('h2').textContent = w.title;
    card.querySelector('p').textContent = w.description;
    card.querySelector('strong').textContent = resume
      ? CHARACTERS[save.form].name +
        ' · ' +
        (w.rooms
          ? '探索 ' + save.seen.length + '/' + w.rooms
          : '第 ' + (save.floor + 1) + '/' + w.floors + ' 关') +
        ' · ' +
        save.gold +
        ' 金币'
      : save?.won
        ? '已通关'
        : '尚未探索';
    function launch(snapshot) {
      atlas.close();
      travel(id, snapshot);
    }
    const start = card.querySelector('button');
    start.textContent = resume ? '继续探索' : '进入地图';
    start.onclick = () => launch(resume ? save : null);
    if (resume) {
      const reset = document.createElement('button');
      reset.textContent = '重新开始';
      reset.onclick = () => {
        if (confirm('覆盖「' + w.title + '」的进度并重新开始？')) launch(null);
      };
      start.after(reset);
    }
    list.append(card);
  }
  atlas.querySelector('header small').textContent =
    'RIFT   /   ' + String(list.childElementCount).padStart(2, '0');
  atlas.showModal();
}

atlas.addEventListener('close', () => atlas.querySelector('.routes').replaceChildren());
