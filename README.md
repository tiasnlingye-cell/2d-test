# 2d test · Abandoned Space Station v0.9.2
> **测试版 4 · 地图按需加载与代码分类**　请单独解压，打开 index.html。进入大厅后点击时空门选图。头像、音效、自定义语音和地图进度均与稳定版隔离。

- **机械废都**　从卸货港清理东西电站，回到中央枢纽向北挑战零号重工。废料仓可获 22 金币，维修库清场回满生命。传送带也会带动机器人，可引敌进入红色冲压区。首领进入过热后需斜向离开十字预警。独立地图文件位于 maps/foundry/。
- **修复**　首次进入荆棘浅滩与月之祭坛无需先清其他区域，兼容旧存档缺少的陷阱数据。放大大厅头像和操作文字。
- **永昼森林**　从营地向右到回音泉，上下两座祭坛都清理后，向东进入古树圣所。绕行外侧支路可赚额外金币。泉水可恢复一次生命。躲开红圈，利用石柱挡住飞弹。击败古树后按 E 开箱返回。
- **训练空间站**　保留原有五关和关间装备、金币继承。
- **存档**　清场、交易、暂停时自动保存。按 P 或 Esc，选择「保存并返回大厅」可切换地图。继续时恢复上次出战角色。战败可读上次存档，通关后可重开。存档在当前浏览器与站点本地，直接打开文件时浏览器可能按路径隔离或禁用存储。换电脑、换端口或移动游戏目录可能无法读取。
- **目录**　新增地图从 [地图接入指南](maps/README.md) 开始。按 F3 在战斗中查看帧率、敌人、弹体、粒子和地图贴图数量。部分浏览器还会显示估算的 JS 堆大小，不含所有图片、画布及显存。

>
> [稳定版下载](https://github.com/tiasnlingye-cell/2d-test/releases/tag/v0.9.2) · 测试改动提交到 `develop`，正式发布前请恢复稳定版的存储键和标题。
Unzip the archive and open `index.html` in a browser. This build is plain HTML, JavaScript and Canvas — textures, sound packs and scripts all ship inside the archive. To move it to another computer, copy the whole unzipped folder.
## Controls
| Action | Input |
| --- | --- |
| Move | WASD or arrow keys |
| Move and interact in the hall | Left-click the floor, a keepsake or an object |
| Basic attack | J, or click the battle view; tap "Attack" on touch screens |
| Character skill | K, or the matching skill button on touch screens |
| Select attack slot | 1 for no weapon; 2 and 3 for the two weapon slots |
| Trade, pick up, open chests, use portals | Press E when close, or click the interact button |
| Pause and check progress | P, Esc, or the pause button |
## Avatars and transformation
The elf princess's portrait art, avatar, battle frames and Leaf-Feather Missile textures come from original artwork supplied by the user.
Click "Avatar" in the top-right corner of the hall to choose between the default question mark and the elf princess. The choice is stored in the current browser and is kept through transformations.
Click the Verdant Laurel anywhere in the hall and it flies to the player, transforming you into the elf princess on the spot. Click the Cruise Emblem or the Old Work Badge in the display case on the right and the player walks around the furniture to pick it up, then press T or click the transform button to use it. Each transformation shows the matching portrait; press Space or click to advance line by line. Click the pendant you carry to turn back into the astronaut.
Dialogue boxes show the speaker's portrait. When you turn back with the pendant, the elf princess and astronaut portraits switch as each of them speaks.
| Form | Unarmed basic attack | Skill |
| --- | --- | --- |
| Astronaut | Escort-drone shots | Overload Current — a straight-line burst that damages and briefly stuns enemies |
| Elf princess | Leaf-Feather Missile | Time-Seam Pulse — slows nearby enemies and clears enemy bullets around you |
| Cruise navigator | Star-Mark Rapid Fire | Star-Trail Blink — a short blink that damages enemies along the path |
| Maintenance engineer | Piston Fist | Mag-Pressure Barrier — knocks back nearby enemies and briefly blocks enemy bullets |
## Weapons and stages
The camera follows the player and pulls back while you explore, then zooms in and frames the current room when combat starts. Stage 1 shows the current objective at the top of the screen. You can pick slot 2 or 3 first and spend your starting gold at the merchant, or walk straight into the transit room and start fighting. Clear the three areas, open the chest, then step into the portal to move on. The merchant, reward chest and portal can all be clicked directly, or used with E when you are close.
You start with 22 gold. The merchant near each stage entrance stocks four weapons, one of each. Press 2 or 3 first, then trade or pick up. If both slots are full, the new weapon replaces the equipped one and the old weapon drops at your feet with its remaining ammo. In state `1` you cannot pick up or buy anything.
| Weapon | Type | Behaviour |
| --- | --- | --- |
| Phantasmal Scythe | Magic melee | Wide sweeping arc, costs 7 mana |
| Grimoire | Magic ranged | Fires magic bolts, costs 6 mana |
| Spear | Physical melee | Straight thrust |
| Pistol | Physical ranged | 6-round magazine, reloads automatically when empty |
Mana regenerates over time. Clear each area, win the final fight, open the chest for gold, then take the portal. Weapons and gold carry over between stages. Opening the chest on stage 5 returns you to the hall automatically. "Back to title" in the pause menu ends the run and returns to the title screen.
## Voice packs travel with the game
1. Open "Voice Studio" from "Settings" in the idle hall, then locate entries by character and line type.
2. Click "Generate voice pack", then download `voice-pack.js`.
3. Put the downloaded file into the game's `voice/` folder, overwriting the file of the same name. Reopen the game to load it. In browsers that allow writing to the directory, the UI also offers a direct save option.
4. Copy or zip the whole game folder and send it to another computer — the voice data travels with `voice/voice-pack.js`. If you only import in the browser, edits stay as a draft in that browser.
## Project layout
| Folder | Contents |
| --- | --- |
| `player/` | Movement, damage, skills, character config and atlas reading |
| `player/art/` | Per-character dialogue portraits and battle atlases |
| `avatars/` | Default question mark, elf princess avatar and the avatar list |
| `weapons/` | Weapon config, attack logic, equipment and magazines, plus weapon and chest textures |
| `projectiles/` | Projectiles, hit detection, lifetime and effect drawing |
| `enemies/` | Slimes, abandoned robots, behaviour and textures |
| `rooms/` | Room templates, walls and room combat; only the current battle room's enemies spawn |
| `rooms/hall/` | Hall collision mesh, keepsakes and interactable object textures |
| `dungeon/` | Five-stage progress, merchant, drops, rewards and stage transitions |
| `ui/` | Title, hall, controls, mana bar, equipment bar, pause and minimap |
| `voice/` | Line index, voice studio and the transferable `voice-pack.js` |




# 2d test · 废弃空间站 v0.9.2

解压 ZIP 后，用浏览器打开 `index.html`。这个版本采用 HTML、JavaScript 和 Canvas，贴图、声音包与脚本都在压缩包里。移动到其他电脑时，请复制整个解压后的文件夹。

## 操作

| 操作 | 按键 |
| --- | --- |
| 移动 | WASD 或方向键 |
| 大厅移动、互动 | 左键点击地面、信物或物件 |
| 普通攻击 | J 或点击战斗画面，触屏可按「攻击」 |
| 角色技能 | K，触屏可按对应技能按钮 |
| 选择攻击槽 | 1 无武器，2 和 3 各对应一个武器槽 |
| 交易、拾取、开箱、使用传送门 | 靠近后按 E，或点击互动按钮 |
| 暂停和查看进度 | P、Esc 或暂停按钮 |

## 头像和变身

精灵公主的立绘、头像、实战帧和叶羽飞弹贴图来自用户提供的原图。

在大厅右上角点击「头像」，可选择默认问号或精灵公主。头像选择会记在当前浏览器里，变身时也会保留。

在大厅任意位置点击青叶桂冠，它会飞到玩家身边，直接变身为精灵公主。点击右侧展柜里的巡航徽记或旧工牌，会自动绕开家具走过去拾取，再按 T 或点击变身按钮使用。每次变身都会显示对应立绘，按空格或点击逐句推进。点击随身项链可以复原太空人。

对话框显示说话人的立绘。用项链复原时，精灵公主和太空人的立绘会随发言切换。

| 形态 | 无武器普攻 | 技能 |
| --- | --- | --- |
| 太空人 | 伴飞机射击 | 过载电流，沿直线对敌造成伤害与短暂瘫痪 |
| 精灵公主 | 叶羽飞弹 | 时缝脉冲，减速近身敌人并清除附近敌弹 |
| 巡航领航员 | 星标快射 | 星轨闪移，短距离闪移并伤及沿途敌人 |
| 维修工程师 | 活塞拳 | 磁压屏障，冲击附近敌人并暂时挡住敌弹 |

## 武器和关卡

跑图时镜头跟随玩家并拉远，战斗开始后放大并框住当前房间。第 1 关在画面上方显示当前目标。可以先选 2 或 3 号槽，用开局金币向商人买武器，也可以直接进入中转室开始战斗。清理三个区域、开箱后，靠近传送门进入下一关。商人、奖励箱和传送门都可以直接点击提示，也可在靠近后按 E。

开局有 22 金币。每关起点附近的商人备有四种武器，每种一把。按 2 或 3 后即可交易或拾取。两槽已满时，新武器替换当前装备，旧武器落在脚边并保留剩余弹药。`1` 状态无法拾取或购买。

| 武器 | 分类 | 用法 |
| --- | --- | --- |
| 幻化镰刀 | 魔法近战 | 扇形挥扫，消耗 7 蓝 |
| 魔法书 | 魔法远程 | 发射魔法弹，消耗 6 蓝 |
| 长枪 | 物理近战 | 直线突刺 |
| 手枪 | 物理远程 | 6 发弹匣，打空后自动换弹 |

蓝量会随时间恢复。清理各区域后通过最后一场战斗，开箱领取金币，再走传送门。携带的武器与金币跨关保留。第 5 关开箱后自动回大厅。暂停菜单里的「返回主界面」退出本轮并回到标题画面。

## 语音随游戏转发

1. 从待机大厅的「设置」打开「语音编译区」，按人物和台词类型定位对应条目。
2. 点击「生成语音包」，再下载 `voice-pack.js`。
3. 将下载的文件放进游戏目录的 `voice/`，覆盖同名文件。重新打开游戏即可读取。界面也会在支持目录写入的浏览器中提供直接保存选项。
4. 把整个游戏文件夹复制或压缩后发给其他电脑，语音会随 `voice/voice-pack.js` 一起过去。只在浏览器里导入时，编辑仍作为当前浏览器的草稿保留。

## 工程目录

| 目录 | 内容 |
| --- | --- |
| `player/` | 移动、受伤、技能、角色配置与图集读法 |
| `player/art/` | 按角色独立保存对话立绘与实战图集 |
| `avatars/` | 默认问号、精灵公主头像和可选头像清单 |
| `weapons/` | 武器配置、攻击逻辑、装备和弹匣，以及武器与宝箱贴图 |
| `projectiles/` | 投射物、命中、寿命与特效绘制 |
| `enemies/` | 史莱姆、废弃机器人、行为与贴图 |
| `lobby/` | 大厅状态、移动、对话、家具、信物和进出流程 |
| `portal/` | 地图卡片、预览小图、传送演出和加载失败处理 |
| `saves/` | 旧版本兼容、地图存档和恢复 |
| `maps/` | 地图登记、资源管理及各地图自己的布局、规则与美术 |
| `rooms/` | 房间模板、墙体与房间战斗，只生成当前战斗房的敌人 |
| `rooms/hall/` | 大厅碰撞网格、信物与可交互物件贴图 |
| `dungeon/` | 五关进度、商人、掉落、奖励与关卡切换 |
| `ui/` | 标题、大厅、操作、蓝条、装备栏、暂停与小地图 |
| `voice/` | 台词索引、语音编译区和可转发的 `voice-pack.js` |
