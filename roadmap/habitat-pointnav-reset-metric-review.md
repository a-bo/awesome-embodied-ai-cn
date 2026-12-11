# Habitat PointNav 首个 episode 复查路线

> 目标：在开始比较导航策略、reward 或成功率前，先把 Habitat 的任务、场景、传感器、reset 观测与度量口径固定下来。
>
> 本文是可执行的复查路线，不是已完成的 Habitat 复现记录。本文发布时未安装 Habitat-Sim / Habitat-Lab、未下载场景数据、未运行 `reset()` 或 `step()`、未训练或评估策略。

## 适合谁

- 想从操作类仿真转向室内导航的开发者；
- 准备使用 Habitat-Lab 的 PointNav 配置，但还没有第一条可追查 episode 记录的人；
- 需要先核对场景数据、传感器和成功度量，再讨论策略优劣的研究者。

## 环境与硬件边界

Habitat 的官方 Quickstart 将平台区分为 Habitat-Sim（3D 仿真、传感器和场景数据）与 Habitat-Lab（任务、agent、训练和评测）。PointNav 示例要求 Habitat-Sim、Habitat-Lab 和相应场景数据都已安装/下载；官方交互示例还使用 `opencv-python` 展示 RGB 画面。

因此先记录下列信息，缺一项即停止，不把“能 import”当作任务可复现：

| 字段 | 为什么必须记录 | 不满足时的结论 |
| --- | --- | --- |
| `habitat-lab` / `habitat-sim` 的 commit 或已安装版本 | 配置与 API 的解释依赖版本 | `blocked: source_identity_missing` |
| Python、OS、GPU/驱动（若使用） | 复现入口和渲染路径会受环境影响 | `blocked: runtime_contract_missing` |
| PointNav 配置路径与完整配置副本 | 明确 action、sensor、episode 与测量项 | `blocked: config_not_pinned` |
| 场景/episode 数据集名称、版本或校验值 | 没有场景数据不能解释 reset 返回值 | `blocked: dataset_not_available` |
| headless 或窗口渲染模式 | 防止把显示失败误判为任务失败 | `blocked: render_mode_not_declared` |

不需要 GPU 才能写这份记录；但也不应从文档推断某套机器已经能启动仿真。实际安装与数据下载以官方安装说明及本地日志为准。

## 最小范围：一次 reset，不发 action

这一轮只回答“我创建的是哪个任务，以及第一次 reset 实际给了什么”，不回答“策略会不会导航成功”。

- 任务：PointNav；
- episode：从配置实际选出的单一 episode，记录其 ID；
- 允许：创建环境、调用一次 `reset()`、读取 observation/metrics；
- 不允许：调用 `env.step()`、键盘控制、随机动作、训练、benchmark、视频生成或成功率汇报；
- 通过不等于导航成功；通过只表示记录足以让下一位复查者理解这次 reset 的来源和接口。

## R0–R5 复查顺序

### R0：来源与配置身份

保存版本、仓库 commit（如从源码安装）、配置路径、配置文件 SHA-256，以及运行命令原文。配置路径不是“看起来像 PointNav”即可：它要能让复查者定位 task、dataset、simulator、agent、sensor、action 与 measurements。

**停止条件：** 未能固定配置或来源时，不创建“已验证 episode”的记录。

### R1：场景与 episode 身份

从环境实际加载结果或数据集元数据中记录：

- dataset / scene dataset 名称与版本；
- scene ID；
- episode ID；
- start position / rotation（若接口暴露）；
- goal 类型与目标摘要；
- 这条记录来自 reset 前的声明还是 reset 后的运行时返回。

不得用截图文件名、目录名或记忆补齐缺失的 episode 字段。

### R2：传感器与 action 契约

读取配置和实际 observation 后分别记录：

- 声明的 sensor key、类型、shape / dtype（如可得）；
- reset 返回的实际 key 集合；
- 缺失、额外或 shape/dtype 不一致的字段；
- action space 的声明，但保持 `action_calls: 0`。

PointNav Quickstart 展示了 `pointgoal_with_gps_compass` 与 RGB 观测；这只说明官方示例的一个配置，不应假定任意配置都包含它们。

### R3：一次 reset 的观测证据

调用一次 `reset()` 后，保存一份可脱敏的结构摘要而不是整包图像或场景资产：

```json
{
  "record_id": "habitat_pointnav_reset_<date>_<episode>",
  "status": "observed_or_blocked",
  "source": {
    "habitat_lab_revision": "<commit-or-version>",
    "habitat_sim_revision": "<commit-or-version>",
    "config_sha256": "<sha256>",
    "dataset_id": "<declared-or-observed>"
  },
  "episode": {
    "scene_id": "<observed-or-null>",
    "episode_id": "<observed-or-null>"
  },
  "runtime": {
    "render_mode": "headless|windowed",
    "reset_calls": 1,
    "action_calls": 0
  },
  "observation_summary": [
    {"key": "rgb", "dtype": "<observed>", "shape": ["<observed>"], "finite_check": "not_applicable|passed|failed"},
    {"key": "pointgoal_with_gps_compass", "dtype": "<observed>", "shape": ["<observed>"], "finite_check": "passed|failed"}
  ],
  "claims": ["reset_observation_only"],
  "not_claimed": ["navigation_success", "SPL", "policy_quality", "benchmark_result"]
}
```

示例字段名只是结构约束，尖括号不是可填入真实值的默认值。没有本地实际输出时应写 `blocked` 或 `null`，而不是照抄示例。

### R4：度量口径检查

在执行任何 action 前，列出配置声明的 measurement 名称及其可用性。导航常见的成功或路径效率指标只能在实际 episode 完成后解释；官方文档对 SPL 的定义也要求成功和路径长度信息。

因此本轮接受的结论只有：

- `measurement_declared_not_evaluated`；
- `measurement_not_available`；
- `blocked_before_runtime`。

本轮禁止写“成功率为 0”“SPL 为 0”或“策略失败”：没有完整 episode 时这些说法没有证据基础。

### R5：人工关闭检查

人工逐项确认后才把记录标为 `reset_review_complete`：

- R0 的版本和配置可定位；
- R1 的场景/episode 不靠猜测；
- R2 声明与实际 observation 的差异被记录；
- R3 的 `reset_calls === 1` 且 `action_calls === 0`；
- R4 未把声明的 metric 当作已得到的评测结果；
- 记录未包含数据集、场景资产、密钥或本地绝对路径等不应公开内容。

任何一项不满足，保留 `blocked`，不要靠补叙让它“看起来完成”。

## 下一步如何扩展

只有 R0–R5 有真实记录后，才按顺序扩展：

1. 单一、人工选择的 action，单独记录输入动作和 observation 变化；
2. 完整单 episode，分别记录结束原因、success 和路径相关数据；
3. 多 episode 评测，固定评测集、种子、版本和聚合方法；
4. 训练或策略比较，附上超参数、checkpoint 来源和未纳入比较的失败运行。

每一步都要新增运行证据，不能用本路线的 zero-action reset 记录替代。

## 离线记录校验

本路线的可公开 JSON 边界现在可由 [Habitat PointNav reset 证据记录校验器](habitat-pointnav-reset-record-validator.md)检查。它只接受 `blocked` 或一次-reset 的 `observed` 记录，固定 `action_calls: 0`，并强制把 success、SPL、策略质量与 benchmark 放在未声明项中；仅其合成 fixture 已实际运行。

## 一手资料

- [Habitat-Lab Quickstart](https://aihabitat.org/docs/habitat-lab/quickstart.html)：PointNav、依赖与交互示例。
- [Habitat-Lab Documentation](https://aihabitat.org/docs/)：任务、环境、传感器和 API 的入口。
- [Habitat-Lab 的 SPL 度量定义](https://aihabitat.org/docs/habitat-lab/classes.html)：确认成功与路径效率的口径。
- [Habitat-Lab 官方仓库](https://github.com/facebookresearch/habitat-lab)：安装与源码入口。

## 本次核验与边界

已核验以上 Habitat 官方文档和官方仓库入口，并据此整理任务、数据、传感器、action 与 metric 的复查边界。

本文未安装 Habitat-Sim / Habitat-Lab，未下载数据集，未创建环境，未调用 `reset()` 或 `step()`，未启动渲染、训练、评测、生成视频或控制硬件。