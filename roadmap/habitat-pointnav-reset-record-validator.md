# Habitat PointNav reset 证据记录校验器

> 用 Node.js 离线核查一条 PointNav 的“零 action、一次 reset 或启动前阻塞”记录；它不是 Habitat 的安装脚本、仿真结果或导航评测。

[首个 episode 复查路线](habitat-pointnav-reset-metric-review.md)已经定义了 R0–R5：固定来源、配置、场景/episode、传感器、reset 观测和 metric 口径。本页把其中可公开、可复查的 JSON 边界做成了最小校验器。

## 何时使用

适合以下两种记录：

| 状态 | 允许的运行事实 | 校验器要求 |
| --- | --- | --- |
| `blocked` | 环境还没满足，未调用 reset | `reset_calls: 0`、空 observation、`action_calls: 0` |
| `observed` | 仅一次 reset，保存脱敏 observation 结构摘要 | `reset_calls: 1`、至少一个摘要、`action_calls: 0` |

它不接受“跑了几步看看”、随机 action 或键盘控制混进 reset 记录；这类动作应另建下一阶段记录。

## 工件与本地检查

- [校验器](../examples/habitat-pointnav-reset-evidence/validate-reset-record.mjs)
- [完全合成的 blocked/R0 fixture](../examples/habitat-pointnav-reset-evidence/fixtures/pointnav-reset.synthetic.json)
- [10 个验收测试](../examples/habitat-pointnav-reset-evidence/test.mjs)
- [运行说明](../examples/habitat-pointnav-reset-evidence/README.md)

在 Node.js 20+ 中可运行：

```bash
node examples/habitat-pointnav-reset-evidence/validate-reset-record.mjs \
  examples/habitat-pointnav-reset-evidence/fixtures/pointnav-reset.synthetic.json
node examples/habitat-pointnav-reset-evidence/test.mjs
```

本次仅对上面的合成 fixture 执行了离线校验与测试；输出 `VALID_RESET_EVIDENCE_RECORD` 和 `10 acceptance tests passed`。这不证明 Habitat-Sim/Habitat-Lab 已安装、场景数据可用、`reset()` 成功或 PointNav 得到任何度量。

## 防止“零 action”被误写成结果

校验器固定以下边界：

1. `config_sha256` 必须是小写 SHA-256；Lab 与 Sim 的来源字段不能省略。
2. `render_mode` 只能是 `headless` 或 `windowed`，避免把显示问题当任务结果。
3. `action_calls` 必须严格为 0；`blocked` 不能伪造 observation。
4. 所有记录都必须显式排除 `navigation_success`、`SPL`、`policy_quality`、`benchmark_result`。
5. 只有 `observed` 才允许一次 reset 的结构摘要；摘要应只含 key、dtype、shape、有限值检查等可脱敏信息。

官方 Quickstart 的 PointNav 交互示例本身需要 Habitat-Sim、Habitat-Lab、场景数据和 OpenCV，并在之后才调用 `env.step()`。因此“从未 action 的记录”不能推导成功率或 SPL；它只说明记录结构是否满足人工复查的前置条件。

## 下一步

真实环境准备好后，由操作者在本地生成一份 `observed` JSON，再先用本校验器检查结构，随后人工核对配置、场景、episode 和 observation 原始日志。只有完成单 episode 和明确的结束原因后，才另外记录 success、路径和 SPL；不要回填到这份 reset 记录里。

## 一手资料

- [Habitat-Lab Quickstart](https://aihabitat.org/docs/habitat-lab/quickstart.html)：PointNav 示例、依赖和 `reset()`/`step()` 顺序。
- [Habitat-Lab 官方仓库](https://github.com/facebookresearch/habitat-lab)：安装、数据下载与源码入口。

## 本次边界

运行的是完全合成的 JSON fixture 和离线 Node.js 测试。未安装 Habitat-Sim/Habitat-Lab、下载数据、创建环境、调用 `reset()`/`step()`、渲染、训练、评测、生成视频或控制硬件。
