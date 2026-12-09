# 第一条 Habitat PointNav 记录，先别急着问成功率

PointNav 的第一份可复查结果，不该是一句“环境跑起来了”，也不该立刻是一张轨迹图。

我这次为仓库补了一条 [Habitat PointNav 首个 episode 复查路线](../roadmap/habitat-pointnav-reset-metric-review.md)。它把第一轮范围收窄到一次 `reset()`：固定版本、配置、场景/episode、传感器与 measurement 的口径，并要求 `action_calls: 0`。

为什么要这么做？

- 同一份“导航失败”可能来自场景数据没装好、配置换了 sensor、headless 渲染路径不同，或者真的来自策略；
- PointNav 的 `success`、SPL 等指标只有在完整 episode 的证据链里才有解释空间；
- 截图和目录名都不能替代一次实际 reset 的 observation 摘要。

路线给出 R0–R5：先锁定来源和配置，再区分声明的 sensor 与 reset 实际返回的 key/shape/dtype；最后只允许写 `measurement_declared_not_evaluated`、`measurement_not_available` 或 `blocked_before_runtime`，不把“还没跑”伪装成“指标为 0”。

适合准备从机械臂操作仿真转向室内导航的人。完成这一页并不表示 Habitat 已运行或导航已成功：本次只核验 Habitat 的官方资料，未安装 Habitat-Sim / Habitat-Lab、下载数据、执行 `reset()`/`step()`、训练或评测。

一份能说明“现在还不知道什么”的记录，才配得上后续的策略对比。