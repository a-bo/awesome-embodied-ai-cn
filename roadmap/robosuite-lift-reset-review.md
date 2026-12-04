# robosuite 首个 Lift reset 复查路线

> 目标不是先得到 reward，也不是先跑随机动作；而是在第一次调用 `reset()` 后，留下足以判断“这到底是哪一个环境、看到的是什么、是否尚未动作”的最小证据。

## 适合谁

- 想从 MuJoCo 操作任务进入机器人学习、但不想把“能打开窗口”误当作复现成功的人
- 准备使用 robosuite 的 `Lift`、`Panda` 等标准任务做策略、示范或观测实验的开发者
- 需要为后续训练、采集或控制器比较先固定环境身份的学生与工程师

本文是一个**零策略、零训练、零硬件**的首个 reset 复查路线。它不替代安全评估，也不证明控制器、奖励函数或策略有效。

## 先理解边界

robosuite 是基于 MuJoCo 的机器人学习仿真框架，提供标准化操作任务、机器人与控制器组合。[官方 README](https://github.com/ARISE-Initiative/robosuite) 当前将其描述为模块化仿真与 benchmark 框架；官方基础用法中，`reset()` 用于初始化环境，`step(action)` 才接收动作并推进仿真。

所以本路线把首个结果限定为：

```text
已创建指定环境 + 已完成一次 reset + 已记录观测契约 + 未调用 env.step()
```

它不能推出“机器人会抓取”“控制器正确”“reward 合理”或“训练可复现”。

## 环境与硬件要求

| 项目 | 本路线要求 | 说明 |
| --- | --- | --- |
| 操作系统 | 官方优先支持 macOS 或 Linux | Windows 有单独的官方排障说明，不把它混入本路线 |
| Python | Python 3 虚拟环境 | 官方安装页建议隔离环境 |
| 物理引擎 | MuJoCo | robosuite 基础安装依赖 MuJoCo 与 NumPy |
| 显示器 | 可选 | `has_renderer=True` 用于人工查看；无界面记录可关闭它 |
| GPU | 不要求 | 首次 reset 不训练也不做离屏批量渲染 |
| 真实机器人、相机、手柄 | 不需要 | 不连接硬件，不进行遥操作或动作下发 |

在目标机器上重新核对安装方式与版本兼容性：[官方安装说明](https://github.com/ARISE-Initiative/robosuite/blob/master/docs/installation.md)。macOS 若使用默认 `mjviewer`，官方说明要求用 `mjpython` 启动；不要把渲染器报错误记为任务或策略失败。

## R0–R4：首个 reset 的复查顺序

### R0：固定来源，不猜版本

记录：

- robosuite 的安装来源（PyPI 或 commit/tag）
- MuJoCo 版本与 Python 版本
- 操作系统、渲染模式（屏幕 / 无界面）
- 任务 `Lift`、机器人 `Panda` 与控制器配置的实际值

若缺其中任一项，结果只能写为“环境身份不完整”，不能与其他机器、视频或训练曲线比较。

### R1：固定环境契约

首次仅选择一个标准任务和一个机器人。官方基础示例也以 `suite.make(...)` 创建环境，并由 `has_renderer`、`has_offscreen_renderer`、`use_camera_obs` 等参数决定观测和渲染边界。

建议在记录中显式保存：

```json
{
  "environment": "Lift",
  "robots": ["Panda"],
  "has_renderer": false,
  "has_offscreen_renderer": false,
  "use_camera_obs": false,
  "controller_config_source": "record exact file or default selection",
  "seed_status": "not_set | recorded",
  "action_calls": 0
}
```

这不是通用的 robosuite 配置 schema；它只是复查首个 reset 时不可省略的最小字段。

### R2：只调用 reset，不调用 step

下面是**待在本机执行的模板**，不是本次已经运行过的命令：

```python
import robosuite as suite

env = suite.make(
    env_name="Lift",
    robots="Panda",
    has_renderer=False,
    has_offscreen_renderer=False,
    use_camera_obs=False,
)
obs = env.reset()

print("observation keys:", sorted(obs.keys()))
print("action calls: 0")
env.close()
```

官方示例将 `obs` 描述为由名称到数组组成的有序观测；本路线只记录实际返回的 key、dtype、shape 和有限值检查结果。不要预先写死“必然有哪些 key”，也不要把空、缺失或异常观测静默替换成零。

### R3：保存观测契约，而不是截图结论

每个观测项至少记录：

| 字段 | 为什么要保存 |
| --- | --- |
| key | 说明策略或后处理实际能读到什么 |
| dtype 与 shape | 阻止不同传感器/模式的数据被当作同一输入 |
| 有限值检查 | 区分有效数值、NaN/Inf 与未检查 |
| 可选摘要（min/max/前几个值） | 便于排查，但不替代原始可复查证据 |
| 采集时刻与 R0 来源 | 避免跨版本、跨配置混用 |

若随后开启相机或离屏渲染，必须另存相机名、分辨率、渲染器和 `use_camera_obs` 值；不能把 RGB 截图与状态观测混成同一“初始状态”。

### R4：把“没有动作”变成可审查结论

通过条件应同时满足：

- `suite.make` 的任务/机器人/渲染参数已保存；
- `env.reset()` 返回的实际观测 key、dtype、shape 已保存；
- `env.step()` 调用次数为 0；
- 没有随机动作、控制器测试、遥操作、训练或 reward 结论；
- 异常时保留错误文本、来源版本和停止位置，不补写成功记录。

失败或中止也有价值：依赖导入失败、MuJoCo/渲染初始化失败、环境构建失败、观测不符合预期时，应停在对应 R 节点。不要改用 `demo_random_action.py` 来“验证 reset”；官方 demo 的目的就是按动作空间施加随机动作，已越过本路线边界。

## 最小复现记录

建议保存为一个可提交但不含隐私路径/令牌的 JSON：

```json
{
  "record_id": "robosuite_lift_reset_<UTC timestamp>",
  "source": {
    "robosuite_ref": "<tag or commit>",
    "mujoco_version": "<observed>",
    "python_version": "<observed>"
  },
  "contract": {
    "environment": "Lift",
    "robots": ["Panda"],
    "renderer": "none",
    "use_camera_obs": false
  },
  "reset": {
    "attempted": true,
    "outcome": "passed | blocked | failed",
    "observation_items": [
      {"key": "<observed>", "dtype": "<observed>", "shape": ["<observed>"], "finite_check": "passed | failed | not_checked"}
    ],
    "action_calls": 0
  },
  "claim_boundary": "reset evidence only; no policy, reward, rollout, training, or hardware claim"
}
```

## 离线记录检查

若已经把本机结果导出为 JSON，可用 [robosuite reset 证据记录校验器](robosuite-lift-reset-record-validator.md) 检查任务、机器人、R0–R4 停止节点、观测分支与 `action_calls: 0` 是否自洽。该工具只检查结构，不能代替真实环境日志。

## 下一步如何升级，而不跳步

1. 首先重复 R0–R4，并显式设置/记录 seed；比较两次 reset 的差异，不能只看窗口截图。
2. 再单独建立“单次受限 action”记录：控制器、action 向量、调用次数、停止条件与状态变化分开保存。
3. 需要图像观测时，单独记录相机、分辨率和离屏渲染配置。
4. 进入示范采集、随机动作或策略 rollout 前，采用单独的任务成功与安全边界；它们不是首个 reset 的自然结论。

## 一手资料与限制

- [robosuite 官方 README](https://github.com/ARISE-Initiative/robosuite)：框架定位、v1.5 更新和功能范围。
- [官方安装说明](https://github.com/ARISE-Initiative/robosuite/blob/master/docs/installation.md)：支持平台、MuJoCo 依赖、安装与随机动作 demo 的安装测试。
- [官方基础用法](https://github.com/ARISE-Initiative/robosuite/blob/master/docs/basicusage.md)：`suite.make`、`reset()`、`step(action)`、渲染与观测参数。
- [官方 demo 说明](https://github.com/ARISE-Initiative/robosuite/blob/master/docs/demos.md)：随机动作、控制器、观测与渲染 demo 的目的及边界。

本次只核验一手文档与源码说明，**没有**安装 robosuite/MuJoCo、运行 `reset()`、启动渲染、执行随机 action、训练策略、生成视频或连接真实硬件。上面的代码和记录仅为可执行的复查模板；真实结果必须以本机日志和记录为准。
