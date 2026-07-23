# TEARFALL 泪渊

一款使用 Phaser 3.90 与 React/Vinext 构建的俯视角肉鸽地牢网页游戏。

## 玩法

- `WASD` 移动，方向键发射泪弹，`P` 暂停。
- 清除房间内全部敌人后开启房门。
- 三层种子化随机地牢，每层包含普通房与 Boss 房。
- Fly、Charger、Shooter 三类普通敌人。
- Boss 会冲撞、发射环形弹幕并召唤小怪。
- 随机道具改变生命、攻击、射速、移速、射程及角色外观。
- 支持移动端虚拟摇杆与四向射击按钮。

角色、敌人、道具、房间、粒子和界面装饰均由代码绘制，不使用原作素材。

## 本地运行

需要 Node.js 22.13 或更高版本，以及 pnpm。

```bash
pnpm install
pnpm dev
```

生产构建与测试：

```bash
pnpm build
node --test tests/rendered-html.test.mjs
```
