# robosuite reset 证据记录校验器：先证明没动作，再比较观测

> 这个工具不创建环境、不导入 robosuite，也不调用 MuJoCo。它只离线检查一份人工导出的 JSON 是否足以支持“这是一次零 action 的 reset 记录”。

## 适合谁

- 已按 [Lift reset 复查路线](robosuite-lift-reset-review.md) 准备记录，想先检查字段是否完整的人
- 需要区分“环境没启动”“reset 已返回观测”和“已经施加 action”的实验维护者
- 希望把失败或阻塞也保存为可审查证据，而不是把它们改写成成功的人

## 运行条件与边界

- Node.js 20+；不需要 robosuite、MuJoCo、GPU、显示器或真实机器人。
- 工具读取一个 JSON；不会安装依赖、读取系统环境、打开仿真、调用 suite.make、env.reset() 或 env.step()。
- 它验证记录格式，不会证明 JSON 中的版本、观测或停止原因真实发生过。

## 最小命令

    node examples/robosuite-reset-record-validator/validate-reset-record.mjs examples/robosuite-reset-record-validator/fixtures/lift-reset.synthetic.json
    node examples/robosuite-reset-record-validator/test/test.mjs

仓库提交的 fixture 是 blocked / R0 的合成样例：环境根本没有启动，因而没有观测项，也没有 action。正确输出形如：

    VALID_RESET_EVIDENCE_RECORD robosuite_lift_reset_synthetic_20261204 / blocked / action_calls=0

这不是仿真成功证据。

## 记录分支

| reset 结果 | 必需内容 | 校验器拒绝什么 |
| --- | --- | --- |
| passed | attempted: true、至少一项实际观测的 key/dtype/shape/finite_check | 空观测、非整数 shape、未知 finite 状态 |
| blocked / failed | stopped_at: R0-R4、原因、空观测数组 | 伪造观测、缺停止节点或原因 |
| 任意结果 | Lift、Panda、来源字段、action_calls: 0、边界声明 | 其它任务/机器人、action 调用、reward/rollout 混入 |

尤其不要把官方 demo_random_action.py 的输出填进这份记录；它会调用 action，已不满足首个 reset 的零动作边界。

## 验收项

本次发布的离线测试覆盖 10 项：有效的 blocked 与 passed 记录、非对象输入、额外字段、非 Lift 任务、非 Panda 机器人、非零 action、阻塞记录伪造观测、无效停止节点、passed 记录缺观测等。

本次在本地只运行了合成 fixture 和这 10 个 Node.js 测试。没有安装 robosuite/MuJoCo，没有运行 reset、随机动作、渲染、训练、视频或硬件控制。

## 一手资料

- [robosuite 官方 README](https://github.com/ARISE-Initiative/robosuite)
- [官方基础用法](https://github.com/ARISE-Initiative/robosuite/blob/master/docs/basicusage.md)：环境创建、reset()、step(action) 与观测边界。
- [官方 demo 说明](https://github.com/ARISE-Initiative/robosuite/blob/master/docs/demos.md)：随机 action demo 的用途。

真实通过记录应同时附目标机器的日志、版本来源和原始观测证据；本工具不替代这些证据。
