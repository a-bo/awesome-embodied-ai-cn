# MuJoCo 接触与初始状态复查路线

> 在解释策略、reward 或“抓取失败”之前，先把初始状态、碰撞对和接触数据固定下来。本路线是离线审查清单，不等同于已经运行 MuJoCo。

## 适合谁

- 正在用 MuJoCo / MJCF 排查机械臂、物体或地面接触的学习者
- 接到一段 rollout、日志或截图，但无法确认初始模型和接触语义的工程师
- 想把“看起来穿模/没有接触”变成可复查问题的人

需要能读取项目中的 MJCF、模型版本和一次由操作者导出的状态/日志；不要求 GPU 或硬件。首次检查应在隔离的本地仿真副本中完成，**不要把控制输出接到真实执行器**。

## 先明确边界

MuJoCo 的 `mjModel` 是已编译的模型描述，`mjData` 承载随状态与前向计算变化的数据；接触数量和接触条目属于后者。故一张静态 XML 或一帧渲染图都不能单独证明“某对物体发生过接触”。

本路线只组织人工导入的模型文本、版本信息和一次记录；它不安装 MuJoCo、不加载模型、不调用 `mj_step`、不生成控制量，也不判断策略成功。

## 最小记录：C0

在调查开始前建立一份只追加的记录，避免把不同模型或不同 reset 的证据混在一起：

```json
{
  "review_id": "mjc_contact_review_20261127_01",
  "model_source": {
    "relative_path": "assets/task.xml",
    "revision": "human-supplied-git-sha-or-archive-id",
    "mjcf_sha256": "<lowercase-64-hex>"
  },
  "runtime_claim": {
    "mujoco_version": "operator-recorded",
    "binding": "native-c / python / unknown",
    "executed_this_review": false
  },
  "initial_state": {
    "source": "keyframe / explicit-qpos / unknown",
    "seed": "operator-recorded-or-null",
    "qpos_sha256": "<lowercase-64-hex-or-null>",
    "qvel_sha256": "<lowercase-64-hex-or-null>"
  },
  "observation": {
    "kind": "static-model-review / exported-contact-log / screenshot",
    "source_time": null,
    "evidence_id": "E01"
  }
}
```

`executed_this_review: false` 是诚实边界：它表示本轮只整理或检查了导入材料，不能写成“复现了接触”。

## C0–C5 复查顺序

### C0：身份与版本

保存 MJCF 相对路径、内容摘要、仓库/压缩包版本和操作者声称的 MuJoCo/绑定版本。版本未知时，结论只能是“待复现”，不要借用其他机器的行为解释本次记录。

### C1：初始状态来源

逐项确认状态来自 keyframe、显式 `qpos`/`qvel` 还是不明来源。记录 reset seed（如有）与状态摘要；不要把“默认 XML pose”当作已经执行过 `mj_resetData` 或 `mj_forward` 的证据。

### C2：候选碰撞对

从模型配置人工列出候选 geom 对，并注明：

| 字段 | 必填问题 |
| --- | --- |
| `geom_a` / `geom_b` | 两端是否是实际 geom 名称，而不是 body/site 名称？ |
| `contype` / `conaffinity` | 两端的位掩码组合是否允许候选碰撞？ |
| `margin` / `gap` | 这轮是在看接触还是近距离接触？ |
| exclude/pair | 是否有显式排除或覆盖规则？ |

若名称、位掩码或显式 pair/exclude 未核对，停止把“没有 contact”归因给控制器。

### C3：接触观测

只有操作者导出的运行时记录可以回答某一时刻的接触数和接触条目。对每个观测至少保留：

```json
{
  "evidence_id": "E02",
  "time": "operator-recorded",
  "ncon": "operator-recorded",
  "contacts": [
    {
      "geom1": "operator-recorded-id-or-name",
      "geom2": "operator-recorded-id-or-name",
      "distance": "operator-recorded",
      "frame": "operator-recorded-or-not-exported"
    }
  ],
  "origin": "human-exported-log",
  "redacted": false
}
```

没有 `ncon` 和 contact 归属时，截图最多是视觉线索；它不能替代接触日志。

### C4：前向计算与时间线

将“模型已加载”“已设置状态”“已做前向计算”“已 step”分开记。初始状态检查通常需要调用方完成相应前向计算以填充派生数据，但本路线不要求也没有执行该调用。若日志没有命令、时间和模型摘要，只能标为 `unknown`，不能补成 `no_contact`。

### C5：可发布结论

可使用的结论仅限：

- `blocked_model_identity`：模型或版本未固定；
- `blocked_initial_state`：初态来源、seed 或状态摘要不足；
- `candidate_pair_unreviewed`：碰撞过滤尚未审阅；
- `contact_observed_in_imported_log`：导入日志中有可回查接触条目；
- `no_claim`：缺少运行时观测。

不得从 C0–C2 推出“物体一定接触”“策略失败”或“物理参数正确”。

## 停止条件与验收

出现以下任一情况就暂停扩大调查：模型摘要不匹配、状态来源不明、候选碰撞对没有明确 geom 映射、不同 reset 被混入同一日志、或记录含 API token/私有路径。先做脱敏和分桶，再继续。

完成一轮人工复查的最低验收是：

1. C0 记录能唯一指向一个模型材料与版本声明；
2. C1 至少说明状态来源，未知项明确标 `unknown`；
3. C2 对目标几何对给出过滤/覆盖检查清单；
4. C3 把静态线索与导出的运行时接触记录分开；
5. 结论使用上述受限状态，且未声称运行、复现或真实控制。

## 后续可做什么

在获得明确授权的隔离环境中，可再实现一个**只读**导入校验器：检查记录字段、摘要形式和跨模型混用；它仍不应加载不可信模型、执行控制或替代物理复现。

## 一手资料

- [MuJoCo 官方仓库](https://github.com/google-deepmind/mujoco)：安装入口、源码与版本发布。
- [MuJoCo 官方计算章节](https://mujoco.readthedocs.io/en/stable/computation/)：模型、数据、接触与计算语义。
- [MuJoCo 官方 API 数据类型](https://mujoco.readthedocs.io/en/stable/APIreference/APItypes.html#mjdata)：`mjData` 与运行时接触相关字段。
- [MuJoCo 官方 XML 参考](https://mujoco.readthedocs.io/en/stable/XMLreference.html)：geom、接触过滤与 pair/exclude 配置。
