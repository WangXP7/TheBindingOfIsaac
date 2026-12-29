# TEARFALL 泪渊 · 长夜远征 2.0

[直接试玩](https://wangxp7.github.io/TheBindingOfIsaac/nocturne/) · [初版存档](https://wangxp7.github.io/TheBindingOfIsaac/classic/) · [迭代记录](CHANGELOG.md)

![绯灯骑士与沉月圣堂](public/og.png)

铜钟在海底敲响了第十三次。带上提灯，去找那艘没有桨手的船。

这是一款可用键盘或触屏操作的单人俯视角动作游戏。选择一名旅人，将任意三道不同的法术带入战场。你可以用冰环争取几秒喘息，或让剑轮、双影与连锁闪电同时追击。初次游玩建议从「踏上旅途 → 长夜远征」开始。想体验随机地牢，点「经典下潜」。

## 五种模式

| 模式 | 规则 |
| --- | --- |
| 长夜远征 | 4 条航路 × 12 地点 × 每章 12 站。每章有独立开场与尾声，第 12 站迎战首领。章内选祝福或提升技能，下一章重整。 |
| 十二试炼 | 自选目标和环境，练习关卡机制。 |
| 每日星契 | 以出发时的 UTC 日期确定同一组挑战，无在线排行榜。 |
| 无尽深渊 | 连续保留祝福，难度逐步上升；战败重来。 |
| 经典三层 | 随机房间、八件可叠加遗物、三位守卫、同地图重试。击败守卫与召唤物后进入传送阵。 |

十二种目标包括逐波讨伐、守灯、按序点灯、占圈净化、拾取运送、精英悬赏、护送灵舟、躲避星雨、拆除祭坛、收集萤魂、追随月光与首领决斗。四条航路会改变目标顺序、守卫、地形、敌群与场上规则。576 站是不同的关卡配置，会复用机制与地区画面，并非 576 套独立美术。

## 操作与存档

- **键盘**：Enter / 空格打开航图。WASD 移动，按住方向键射击，组合可斜射。Q / E / 空格或 1 / 2 / 3 施法。Esc 或 P 暂停，M 静音，F 切换全屏（需浏览器支持）。
- **触屏**：左侧移动，右侧按住射击，滑动换向。移动射击时可同时点按技能。整备界面的「辅助瞄准」会在松开射击键时自动攻击。
- **成长**：在观星台消耗首通星辉，点亮三条路径的十二项天赋，可免费重置；另有各英雄、各目标战绩与十二枚勋章。
- **断点**：远征和无尽各保留一份本站开局，含待选祝福、生命、行囊和技能等级，不存逐帧战况。经典、试炼与每日不保存战斗断点。页面失焦自动暂停。
- **存储**：仅本浏览器 localStorage，非云存档。`tearfall.star.2`、`tearfall.armory.2`、`tearfall.voyage.2.*` 分别保存成长、配装和断点。存储受限时可能只在本页有效；离线与网页存档分开。避免多页同时游玩。检测到过期断点时，本页会停止覆写。

## 开发与打包

Node.js ≥ 22.13，本分支使用 pnpm 11.25。安装后可直接双击 `outputs/ascension/TEARFALL.html`，无需启动服务。浏览器需点击或按键才能播放声音。

```sh
pnpm install --frozen-lockfile
pnpm offline
pnpm svg
```

- `pnpm dev`：网页开发。`pnpm build`、`pnpm start`：vinext 生产构建与预览。`patches/` 用于 Windows 预览服务的路径兼容。
- `pnpm svg`：从实际绘图函数导出 319 个独立 SVG 至 `outputs/ascension/SVG/`。编号 0–3 表示帧，`gear-` 是装备层，`province-` 是地区浮雕。
- Phaser 3.90 负责战斗和物理，React 19 负责界面。使用 [代码绘制的 SVG](app/game/art) 和 [九幅 WebP 原画](public/scenes) 混合渲染；[原画与提示词](docs/art-direction.md)。第三方组件见 [许可说明](public/licenses.txt)。
- [Web Audio](app/game/sound.ts) 独立控制音效、配乐和静音，按环境切换 [四首原创配乐](public/audio)：《沉月》《逐猎之钟》《荧林白鹿》《黎明熔炉》。因网络故障播放失败时可点击重试。

## 验证与发布

使用 Windows Edge，或设置 `BROWSER_PATH` 指向 Chromium。运行浏览器测试前先生成离线包。截图写入 `outputs/ascension/qa/`。

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm run test:prod
pnpm run test:rules
pnpm run test:game
node tests/controls.mjs
node tests/tabs.mjs
node tests/gifts.mjs
node tests/edgecases.mjs
node tests/public.mjs
```

- `tests/keyboard-run.mjs DEEPS-14` 固定经典开局后只按键。`tests/chapter-run.mjs` 从全新资料进入远征，标准难度、游戏内辅助瞄准、读战况后键盘操作并点击选卡，不改伤害与位置。二者均可能阵亡，不作为确定性测试。
- `tests/stations.mjs`、`tests/play.mjs` 等使用本地测试指令验证结算、死亡、召唤、进门、三层通关等流程，不用来估算难度。调试接口只在本地文件或回环地址且显式指定 `?e2e=1` 时开启。
- 关卡逻辑模拟以固定移速和输出遍历 576 站，总计约 6.67 小时；不含完整战斗物理、真人反应和成长配装。一次标准首章浏览器自动实战为 6 分 7 秒。以上均不是玩家时长承诺。移动端为触屏模拟，商店发布前还需低端真机、长时稳定性和玩家平衡测试。
- `node build/pages.mjs --check` 只构建清单。`node tests/public.mjs` 在隔离浏览器预演真实子目录和音频。正式发布限已推送至 `feature/tearfall-2.0` 的干净源码，经 `node build/pages.mjs --publish` 快进 `gh-pages`；保留 `/nocturne/` 公网入口与 `/classic/` 旧版。`node tests/public.mjs --live` 对公网执行无拦截的桌面和触屏测试。
