# 别先问 reward：robosuite 的第一份证据应该是 reset

第一次打开 robosuite 时，最容易犯的错不是环境没起来，而是把“窗口出现了”或“随机动作在动”当成了可复现结果。

我补了一条 [robosuite 首个 Lift reset 复查路线](../roadmap/robosuite-lift-reset-review.md)：先固定 robosuite/MuJoCo/Python 来源、任务与机器人、渲染和观测配置；只调用一次 `reset()`，保存实际返回的观测 key、dtype、shape 与有限值检查，并把 `env.step()` 次数明确记为 0。

这样，下一步再讨论 controller、相机、seed、单次 action 或训练时，至少不会把不同环境、不同观测契约混在一起。

适合刚进入 MuJoCo 操作任务、准备做 robosuite 复现或策略实验的人。路线也明确区分了：官方安装测试中的 `demo_random_action` 会发送随机动作，不能拿来证明“零动作 reset”已通过。

本次只核验 robosuite 官方 README、安装、基础用法和 demo 文档；未安装 robosuite/MuJoCo，未执行 reset、渲染、随机动作、训练或硬件控制。
