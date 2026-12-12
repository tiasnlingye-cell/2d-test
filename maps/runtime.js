// 运行期只持有一个地图实例。脚本以普通 script 加载，兼容离线 file://。
// 地图私有函数通过闭包绑定到实例，不向全局写入首领、场景或缓存。
let currentMap = null;

function loadMapScript(map, name) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.runtime = map;
    script.src = 'maps/' + map.id + '/' + name + '.js';
    function finish(error) {
      script.remove();
      script.runtime = script.onload = script.onerror = null;
      if (error) reject(error);
      else resolve();
    }
    script.onload = () => finish();
    script.onerror = () => finish(new Error('无法加载 ' + script.src));
    document.head.append(script);
  });
}

async function prepareMap(id) {
  if (currentMap) throw new Error('请先退出当前地图');
  const meta = worlds[id];
  const map = { id, meta, images: {}, enemies: {}, sprites: {} };
  currentMap = map;
  try {
    await Promise.all(
      Object.entries(meta.images).map(async ([key, path]) => {
        const image = new Image();
        map.images[key] = image;
        image.src = path;
        await image.decode();
      })
    );
    for (const name of meta.scripts) await loadMapScript(map, name);
    for (const hook of ['plan', 'draw', 'goal', 'result', 'reward']) {
      if (typeof map[hook] !== 'function') throw new Error(id + ' 缺少接口 ' + hook);
    }
  } catch (error) {
    releaseMap();
    throw error;
  }
}

function releaseMap() {
  if (!currentMap) return;
  const map = currentMap;
  currentMap = null;
  map.dispose?.();
  // 解除强引用，图片由浏览器回收，避免重设 src 导致额外加载。
  map.images = {};
  // 释放战斗画布的像素缓冲。下次进图由 resizeStation 按窗口重新分配。
  sceneCanvas.width = sceneCanvas.height = 1;
}

function worldTitle() {
  return currentMap.heading?.() ?? currentMap.meta.title;
}

function hasNextFloor() {
  return run.floor + 1 < currentMap.meta.floors;
}
