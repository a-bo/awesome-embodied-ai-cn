# robosuite reset evidence record validator

一个零依赖 Node.js 20+ 校验器，用于检查 robosuite Lift + Panda 首次 reset 的记录结构，而不是运行仿真。

## 它检查什么

- 固定任务为 Lift、机器人为 Panda
- 保存 robosuite、MuJoCo、Python 的来源字段
- action_calls 必须严格为 0
- passed 必须有实际观测项；blocked / failed 不能伪造观测，必须保存停止节点与原因
- 禁止额外顶层字段，防止把 reward 或 rollout 结论混进 reset 记录
- 必须保留“仅 reset 证据”的声明边界

## 运行

    node validate-reset-record.mjs fixtures/lift-reset.synthetic.json
    node test/test.mjs

当前 fixture 是合成的 blocked 记录，不代表已安装 robosuite/MuJoCo 或执行过 env.reset()。校验通过只说明 JSON 满足结构约束。

详细边界见：[robosuite reset 证据记录校验器](../../roadmap/robosuite-lift-reset-record-validator.md)。
