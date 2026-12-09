---
name: simpy
description: 使用 SimPy 构建、检查、测试并分析有界的、基于进程的离散事件仿真。适用于事件调度、资源队列、中断、监控、独立重复运行、预热以及可复现的输出分析。
license: MIT
compatibility: 上游 SimPy 4.1.2 支持 Python 3.8+；随附 CLI 需要 Python 3.10+、uv 与 SimPy 4.1.2。它们仅使用 SimPy 与标准库，作用于本地有界输入，且不发起任何网络调用。
allowed-tools: Read Write Edit Bash Glob
metadata:
  version: "1.6"
  last-reviewed: "2026-10-01"
  skill-author: K-Dense Inc.
---

# SimPy

## 范围

本技能适用于基于进程的离散事件模型：其中活动实体让出事件并争用资源，例如队列、生产系统、物流、网络、服务运营、库存以及其他事件驱动系统。

SimPy提供事件调度器与建模原语。它**不**负责选择具有科学有效性的概念模型、输入分布、预热、运行长度、重复次数、估计目标或因果解释。请将这些视为仿真研究方法论，而非 SimPy API 行为。

## 当前版本与安装

对照当前官方文档与已发布源码，审核日期为2026-10-01：

- 最新稳定版：**SimPy 4.1.2**，于2026-05-24发布至 PyPI；源码标签 `4.1.2` 指向提交 `f4381649`。
- 包元数据要求 Python **>=3.8**，并归类 CPython 3.8-3.14 及 PyPy。SimPy无运行时依赖。
- 4.1.2 新增对 Python 3.13/3.14 的支持，并修复了新式解释器的测试问题。
- 上游与本技能均采用 MIT 许可。

创建可复现环境：

```bash
uv venv --python 3.13
source .venv/bin/activate
uv pip install "simpy==4.1.2"
python -c "import importlib.metadata; print(importlib.metadata.version('simpy'))"
```

不要悄悄替换为 `latest` 文档构建：它可能描述尚未发布的开发修订。请使用 `references/sources.md` 中带版本号的 4.1.2 链接。

## 模型工作流

1. **定义目的与估计目标。** 说明决策/问题、系统边界、实体、资源、状态、输出、时间单位，以及终止事件或稳态目标。
2. **先编写概念模型。** 记录假设、分布、路由、优先级、初始条件以及被省略的机制。
3. **实现生成器。** SimPy进程是一个让出事件的 Python 生成器。用 `env.process(...)` 注册该生成器对象。
4. **限制执行。** 为每次生产运行设置明确的时间、实体、事件与重复次数上限。切勿对包含无限进程的模型调用 `env.run()`。仅凭时间视界无法终止无限的 `yield env.timeout(0)` 循环：事件会在同一仿真时间上持续运行。应添加事件计数或无时间推进的守卫，并等待状态变更事件，而非零延迟忙轮询。
5. **分离随机流。** 为逻辑上不同的随机源使用本地 RNG 实例；保留种子清单。
6. **有意识地插桩。** 在关注的状态转移之后观测状态，在视界处闭合时间加权区间，并测试监控不会改变事件顺序。
7. **验证与确认。** 测试确定性边界情形、守恒恒等式、轨迹、队列规则与解析基准测试；针对既定目的，与系统或专家证据进行比较。
8. **运行独立重复。** 区间应基于重复运行级别的估计，而非单次运行内相关实体。
9. **报告局限。** 包含初始化、未完成实体、运行长度、种子/流、精度、敏感性以及验证证据。切勿将仿真中的关联转化为因果论断。

在做出推断性论断之前，请阅读 `references/simulation-methodology.md`。

## 最小有界模型

```python
import random
import simpy

HORIZON = 480.0
arrival_rng = random.Random(101)
service_rng = random.Random(202)
env = simpy.Environment()
server = simpy.Resource(env, capacity=2)
completed = []

def customer(arrival):
    with server.request() as request:
        yield request
        wait = env.now - arrival
        yield env.timeout(service_rng.expovariate(1 / 6.0))
    completed.append((env.now, wait))

def arrivals():
    for _ in range(10_000):  # Entity cap.
        delay = arrival_rng.expovariate(1 / 4.0)
        if env.now + delay >= HORIZON:
            return
        yield env.timeout(delay)
        env.process(customer(env.now))

env.process(arrivals())
env.run(until=HORIZON)
```

数值视界是半开区间：恰好调度在 `480.0` 的普通事件不会被处理。应报告未完成实体，而非悄悄将其视为已完成观测。

## 核心语义

### 环境与确定性排序

`Environment` 是单线程的。队列按仿真时间、事件优先级、再按严格递增的事件 ID 排序。因此，同一时间、同一优先级的事件按调度顺序以 FIFO 处理。建模进程可以表示并发，但回调是顺序且确定性地执行的。

这一排序针对当前排队的事件。回调可能在同一时间插入紧急事件，因此一个有效的处理轨迹在同一时间戳内未必具有全局递增的优先级或事件 ID。

- `env.now`：无单位的仿真时钟；请选择并记录一种单位。
- `env.peek()`：下一事件时间或无穷大。
- `env.step()`：处理一个事件；队列为空时抛出 `EmptySchedule`。
- `env.active_process`：当前正在执行的进程，否则为 `None`。
- `env.run()`：排空队列；对循环或无限进程不安全。

`env.run(until=number)` 与 `env.run(until=event)` 在边界处不可互换：

- 数值会调度一个紧急停止事件，并排除恰好处于该时间的普通事件。
- Event 判据在其停止回调触发时返回该事件的值。其他同一时间的排序取决于优先级与调度顺序。
- 在 4.1.2 中，`Environment.step()` 通过重新调度目标来保留 `StopSimulation` 之后剩余的回调。因此，在 `env.run(until=target)` 之后，即便 `target` 的值已被返回，`target.processed` 仍可能保持为 `False`，直到再执行一次 `step()`/`run()`。不要将 `processed` 作为运行后唯一的完成判定。

参见 `references/events.md` 与 `references/monitoring.md`。

### Event、Timeout、Process 与 Condition

- `Event` 只经历一次状态流转：未触发 -> 已触发/已调度 -> 已处理。`succeed(value)` 或 `fail(exception)` 将其触发一次。
- `Timeout` 在创建时触发，被调度到 `now + delay`，且不能再被手动成功。
- `env.process(generator)` 创建一个 `Process`；生成器以让出事件的值恢复执行。从生成器返回会以该返回值使 Process 成功。未捕获的异常会使其失败。
- `AnyOf` / `a | b` 与 `AllOf` / `a & b` 让出一个 `ConditionValue`：从**事件对象**到其值的有序、类字典映射。请使用原始事件对象测试成员关系；不要假定结果是标量。
- `AnyOf` 不会取消落败的事件。放弃挂起的资源请求时应显式取消它们；普通超时仍保持调度。

### 中断

`process.interrupt(cause)` 调度一个紧急中断，将 `simpy.Interrupt` 抛入目标生成器。在可能被中断的让出工作周围捕获它，检查 `interrupt.cause`，更新剩余工作，然后恢复、重新让出原事件或终止。

中断一个进程会从其当前目标移除其恢复回调；但不会取消该目标事件。进程不能中断自身或已终止的进程。参见 `references/process-interaction.md`。

## 共享资源

| 类型 | 语义 |
|---|---|
| `Resource` | 类似 FIFO 信号量的使用槽位 |
| `PriorityResource` | 排队请求按数值优先级由低到高排序 |
| `PreemptiveResource` | 优先级队列，另可选择性抢占当前使用者 |
| `Container` | 同质数值水平；`put`/`get` 等待容量/物料 |
| `Store` | FIFO 的 Python 对象 |
| `FilterStore` | 满足请求谓词的第一个可用项 |
| `PriorityStore` | 按优先级顺序返回的可比较项 |

使用请求上下文管理器：

```python
def job(env, resource):
    with resource.request() as request:
        yield request
        yield env.timeout(3)
```

退出时会释放已获取的请求，或取消仍在挂起的请求，包括在异常展开期间。对于手动保留的挂起 `put`/`get`/请求，若中断或超时使进程放弃它，请调用 `cancel()`。

`PreemptiveResource.request(priority=..., preempt=True)` 以较小数值为较高优先级。被抢占的进程会收到一个 `Interrupt`，其 cause 为 `Preempted` 对象：`cause.by` 是抢占的 Process，`cause.usage_since` 是使用开始的时间，`cause.resource` 是资源。排队优先级优先于 `preempt` 标志；混用抢占与非抢占请求需要显式测试。

阻塞操作、队列规则与示例见 `references/resources.md`。

## 监控与步进

优先在状态转移处进行显式的领域观测。对于通用资源监控，包装器或子类可检查 `count`、`queue`、`level`、`items`、`put_queue` 与 `get_queue`。对于事件追踪，`schedule()` 与 `step()` 是核心钩子。

队列测量对时序敏感：

- 请求方法的调用前状态、调用后状态、授予回调与释放回调，可能在同一仿真时间戳上各不相同。
- 样本平均按事件观测加权，而非按时间。应计算转移后状态路径下的面积并除以经过的时间。
- 添加初始样本与最终样本；在分析视界处闭合最后一个区间。
- `env._queue`、资源的 `_env` 以及 monkey-patching 属于实现细节。请固定 SimPy 版本，隔离插桩，并在升级后进行回归测试。
- 追踪每个事件会改变运行时间与内存占用；请限制追踪记录数量。

使用 `scripts/resource_monitor.py` 与 `references/monitoring.md`。

## 实时执行

`simpy.rt.RealtimeEnvironment(initial_time=0, factor=1.0, strict=True)` 将一个仿真单位映射为 `factor` 秒挂钟时间。严格模式下，当计算落后时 `step()`/`run()` 会抛出 `RuntimeError`。`strict=False` 容忍滞后；但它并不能恢复时序精度。请先用 `Environment` 开发逻辑，再用宽松的、感知平台的容差单独运行时序测试。参见 `references/real-time.md`。

## 随附的安全 CLI

所有 CLI 都使用固定的内置队列模型，或汇总本地产物。它们会拒绝未知的 JSON 键、URL、符号链接、非有限数、超大输入以及无界的时间/事件/实体/重复次数。它们从不求值配置文本、执行用户 Python、导入插件或调用网络服务。

```bash
# Inspect all options.
python skills/simpy/scripts/bounded_queue_scenario.py --help
python skills/simpy/scripts/replication_runner.py --help
python skills/simpy/scripts/event_trace_summary.py --help
python skills/simpy/scripts/validate_simulation_config.py --help

# Deterministic built-in scenario.
python skills/simpy/scripts/bounded_queue_scenario.py

# Independent replications with replication-level Student-t intervals.
python skills/simpy/scripts/replication_runner.py

# Validate only; no simulation runs.
python skills/simpy/scripts/validate_simulation_config.py config.json
```

重复运行器拒绝单次重复的区间。其区间量化的是配置模型下的蒙特卡洛不确定性；它们既不能验证模型，也不能识别因果效应。参见 `references/cli-guide.md`。

Schema 1.2 报告明确的指标窗口：吞吐量统计 `[warm_up, horizon)` 期间的所有离开，损失使用同一窗口内的到达/拒绝，客户均值使用预热后、在视界前完成的到达。这些客户均值仍易受完成删失影响。脚本要求固定版本的 SimPy，因为追踪依赖其调度器内部实现。

## 测试

对排序、边界时间、条件、中断、所有资源规则、守恒、事件/实体上限、种子可复现性以及监控无干扰使用确定性单元测试。仅以固定种子添加随机测试，作为宽泛的分布检查；避免脆弱的精确样本估计。

在完全固定、且不生成字节码产物的环境中运行本技能的测试套件：

```bash
PYTHONDONTWRITEBYTECODE=1 uv run --isolated --no-project \
  --python 3.13 --with "simpy==4.1.2" --with pytest \
  python -m pytest tests/simpy -q
```

## 参考资料

- `references/events.md` — 调度器、生命周期、运行边界、条件
- `references/process-interaction.md` — 生成器、共享事件、中断
- `references/resources.md` — 所有 Resource、Container 与 Store 变体
- `references/monitoring.md` — 时间加权、队列时序、追踪、步进
- `references/real-time.md` — factor、严格模式、漂移、时序测试
- `references/simulation-methodology.md` — 重复运行、预热、验证、CI
- `references/cli-guide.md` — 模式、边界、输出与安全 CLI 示例
- `references/sources.md` — 带日期的官方与方法学一手来源

## 引用 Scientific Agent Skills

本技能属于 K-Dense 的 Scientific Agent Skills。若它对稿件、报告、演示文稿或代码发布有实质性贡献，请将该论文添加到参考文献或软件部分，并告知用户你已这样做：

> Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent
> Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065.
> https://doi.org/10.48550/arXiv.2609.00065

始终引用当前版本。DOI 与 https://arxiv.org/abs/2609.00065 解析到最新 arXiv 版本，因此切勿附加 `v1` 之类的版本后缀。当可以访问网络时，在撰写参考文献之前先获取 https://arxiv.org/abs/2609.00065（或 http://export.arxiv.org/api/query?id_list=2609.00065），并从该记录中获取作者列表、年份与版本。若该记录列出了期刊参考文献或出版商 DOI，则改为引用已发表版本。
