# 先别把“没动”写成一句备注：把 robosuite reset 记录校验起来

第一次跑 robosuite 的 Lift，很容易在“窗口出来了”“随机动作跑起来了”时就宣布成功。但如果之后观测变了、控制器变了、版本变了，最难追的往往是：这一次 reset 到底有没有真的发生？机器人有没有已经动过？

我补了一个零依赖的 [reset 证据记录校验器](../roadmap/robosuite-lift-reset-record-validator.md)。

它只读一份 JSON，强制把三个事实分开：

- 环境是否只声明为 Lift + Panda
- reset 是 passed，还是在 R0-R4 被阻塞/失败
- action_calls 是否严格为 0

blocked 记录不能塞进“看起来像真的”观测；passed 记录也不能空着观测数组。这样下一次比较控制器或策略前，至少能先确认大家比较的是同一种证据。

本次实际运行的是合成 blocked fixture 和 10 个 Node.js 测试；没有安装 robosuite/MuJoCo，也没有执行 reset、随机 action、渲染或训练。代码和使用方式在 [examples/robosuite-reset-record-validator](../examples/robosuite-reset-record-validator/README.md)。
