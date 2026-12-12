# 地图接入指南

## 要改什么，去哪里找

| 需求 | 文件 | 边界 |
| --- | --- | --- |
| 增加世界、改变卡片顺序或预览图 | `maps/catalog.js` | 目录仅保存数据，图片写路径 |
| 地图进入和退出、按需加载 | `maps/runtime.js` | 同一时间只持有一张地图 |
| 新房间、出生点、连接、怪物组合 | `maps/<id>/plan.js` | 坐标以格为单位，出生点和物件用世界像素，每格 32 像素 |
| 机关、首领数值与攻击 | 同目录独立脚本，如 `press.js` | 只注册本图的敌人及逻辑 |
| 目标、奖励、进场和恢复 | 同目录 `rules.js` | 地图专属状态必须有初始值和旧档默认值 |
| 地形、机关外观和首领贴图 | 同目录 `scene.js` | 只绘制，不在绘制时扣血、推进时间或创建敌人 |
| 多地图复用的角色、敌人、道具 | `player/`、`enemies/`、`weapons/` | 共用美术只放一份。需要机器人时在 images 登记 robots |
| 房间战斗、地图结算、拾取 | `rooms/room.js`、`dungeon/floors.js`、`dungeon/interactions.js` | 不按地图名写条件分支 |
| 选图、传送、存档 | `portal/worlds.js`、`portal/travel.js`、`saves/world.js` | 目录 id 同时是存档标识，发布后不要随意改名 |

## 接入第四张地图

1. 在 `maps/` 下建立独立目录。参考 `foundry/` 的结构，在目录中放原图与脚本。选图卡片用小尺寸实机场景预览，放入 `portal/previews/`。
2. 在 `catalog.js` 登记同名 id。单层冒险填区域数 rooms，多层训练填 floors。locks 列出打开终点的前置区域。脚本按 scripts 列表顺序执行，不用再往 index.html 追加地图脚本。
3. 每个脚本采用下面的闭包形式。仅使用实例属性共享数据，文件内部的函数名可以复用。

```js
((map) => {
  // 这里登记本文件负责的接口。房间布局由 plan.js 提供。
  map.plan = buildPlan;
  function buildPlan(index) { /* 返回布局，结构见 forest/plan.js */ }
})(document.currentScript.runtime);
```

现有公共流程约定出生房为 dock、终点为 rift。布局需提供 rooms、links、tiles、byId、width、height、spawn、merchant、gate、reward 和 exit。房间 wave 为空代表非战斗区。共用门和宝箱由公共层绘制。

## 加载与退出顺序

- 选图时只读目录、预览图和存档概要。进入时加载 images 并执行该地图脚本。必需接口为 plan、draw、goal、reward、result。
- 建层时调用 plan(index) 和可选的 reset()。继续存档时先还原原有房间和敌人，再调用 restore()，不要重复生成敌人。存放在 run 中的专属字段应能序列化，缓存、图片和函数放在 map 或闭包中。
- 首次进入战斗时调用 enter(room)。tick(dt) 使用公共模拟时钟，draw(ctx) 使用公共绘制循环。不要另开定时器、动画循环或全局事件监听。新首领写入 map.enemies 和 map.sprites。
- 清场时调用 cleared(room)，普通区域再调用 reward(room, recovered)。终点会生成奖励箱，最后一关开箱后由 result(won) 返回结算文案。
- 退出时先停止主循环，再调用 dispose() 释放本图额外缓存。图片由公共层解除引用，浏览器决定实际释放时间。角色、界面、通用音效及大厅等公共资源独立管理。

## 自测

- 从新档直接进入每个机关区域，然后暂停保存、换图、恢复并完成结算。
- 检查浏览器网络请求。打开选图不应加载地图原图，森林不应请求废都脚本和机器人图。
- 地形使用 visibleCell，世界像素物件使用 visibleRect。离屏不绘制，战斗规则仍按当前房间运行。
- F3 查看运行数据。切图后的缓存占用和 JS 堆大小不能当作整机内存。
