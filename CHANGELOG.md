# 泪渊 · 更新记录

**固定试玩地址**：[TEARFALL /nocturne/](https://wangxp7.github.io/TheBindingOfIsaac/nocturne/) · [2.0 源码](https://github.com/WangXP7/TheBindingOfIsaac/tree/feature/tearfall-2.0)

## 2.0 · 01　固定发布入口

- 从 `fb18e7d` 创建 2.0 研发分支，每个大改独立提交、验证并推送。源码提交与对外发布分开，尚未集成的功能不会直接影响玩家。
- `node build/pages.mjs --check` 生成静态清单；`--publish` 校验源码分支和远端提交后，向 `gh-pages` 追加提交。固定项目路径，保留首页、旧版快照及其他目录，不强推。
- 初次上线时以 `429f2cd` 保存 [1.0 独立快照](https://wangxp7.github.io/TheBindingOfIsaac/classic/)。发布清单 `nocturne/release.json` 给出源码提交、版本及每个资源的指纹。
- 验证：静态打包预演完成。1.0 公网基线在 Edge 桌面、390×844 触屏模拟均能开局、操作、暂停；Web Audio 输出有信号，静音、恢复正常。
