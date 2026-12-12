// F3 仅用于实机排查。复用战斗帧循环，关闭时不采样，不创建定时器。
const performancePanel = document.createElement('output');
performancePanel.id = 'performance-panel';
performancePanel.hidden = true;
performancePanel.setAttribute('aria-live','off');
document.getElementById('level').append(performancePanel);
let sampleStart = 0, sampledFrames = 0;

window.addEventListener('keydown', event => {
  if (!run || event.code !== 'F3' || event.ctrlKey || event.altKey || event.metaKey) return;
  event.preventDefault();
  if (event.repeat) return;
  performancePanel.hidden = !performancePanel.hidden;
  performancePanel.textContent = '采样中…';
  sampleStart = 0;
});

function samplePerformance(now) {
  if (!sampleStart) {
    sampleStart = now;
    sampledFrames = 0;
    return;
  }
  sampledFrames++;
  const elapsed = now - sampleStart;
  if (elapsed < 1000) return;
  const heap = performance.memory?.usedJSHeapSize;
  const rows = [
    currentMap.meta.title + ' · ' + Math.round(1000 * sampledFrames / elapsed) + ' FPS',
    '敌人 ' + run.enemies.length + ' · 弹体 ' + run.projectiles.length + ' · 粒子 ' + run.particles.length,
    '地图贴图 ' + Object.keys(currentMap.images).length,
  ];
  if (heap) rows.push('JS 堆约 ' + (heap / 1048576).toFixed(1) + ' MiB');
  performancePanel.textContent = rows.join('\n');
  sampleStart = now;
  sampledFrames = 0;
}
