# 第一条 Habitat 记录也该有“刹车”：先校验它没偷偷变成评测

很多导航实验的第一条记录，最后只剩“环境能跑”或“reward 很低”。这两句话都没法回答：哪套配置？哪个场景？到底有没有 action？成功率和 SPL 是真的测出来，还是从 reset 的空白推断出来？

我给 [Habitat PointNav 首个 episode 复查路线](../roadmap/habitat-pointnav-reset-metric-review.md)补了一个小型离线校验器：

- `blocked` 时必须 `reset_calls: 0`、没有观测、`action_calls: 0`；
- `observed` 时才允许一次 reset 和脱敏的观测结构摘要；
- 强制把 navigation success、SPL、策略质量、benchmark result 写进 `not_claimed`；
- 固定 Lab/Sim 来源、配置 SHA-256 与渲染模式，让下一位复查者知道这条记录从哪来。

代码、合成 fixture 和 10 个验收测试在 [Habitat PointNav reset 证据记录校验器](../roadmap/habitat-pointnav-reset-record-validator.md)。这次实际跑的是合成 JSON 的 Node.js 离线校验，不是 Habitat 仿真：没有安装 Habitat、下载场景、执行 `reset()`/`step()`，更没有导航成功率或 SPL。

先把“没有发生什么”记准确，后面的 episode 结果才有地方落脚。
