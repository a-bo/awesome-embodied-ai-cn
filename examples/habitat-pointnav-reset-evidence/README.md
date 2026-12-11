# Habitat PointNav reset evidence validator

Node.js 20+ 的零依赖离线结构校验器。它只检查一份已经由操作者整理的 JSON 记录；不会安装或 import Habitat，不会下载场景，不会创建环境，也不会调用 `reset()` 或 `step()`。

## 运行

```bash
node validate-reset-record.mjs fixtures/pointnav-reset.synthetic.json
node test.mjs
```

预期输出分别为 `VALID_RESET_EVIDENCE_RECORD` 和 `10 acceptance tests passed`。

## 约束

- 仅接受 `blocked` 或 `observed`，并固定 Habitat-Lab / Habitat-Sim 来源和配置 SHA-256；
- `action_calls` 必须为 0；
- `blocked` 记录必须有 `reset_calls: 0` 且没有 observation；
- `observed` 记录必须恰好有一次 reset 和至少一个 observation 摘要；
- 强制把 navigation success、SPL、policy quality 和 benchmark result 放在 `not_claimed` 中。

内置 fixture 完全合成，`synthetic-no-install` 不表示任何 Habitat 环境已安装或可用。
