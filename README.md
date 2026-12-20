# Haier 洗衣机 / 干衣机卡片 · Haier Laundry Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5?logo=homeassistantcommunitystore&logoColor=white)](https://hacs.xyz/docs/faq/custom_repositories/)

给 Home Assistant 的 [Haier 集成（banto6/haier）](https://github.com/banto6/haier) 用的洗衣机、干衣机卡片。单个 JS 文件，不依赖其他前端资源。

A Lovelace card for Haier washers and tumble dryers added through the [banto6/haier](https://github.com/banto6/haier) integration. English notes are [below](#english).

![预览 Preview](preview.png)

## 功能

- 数码屏倒计时（每秒走），下方显示进度百分比；开机待机时显示程序时长和"就绪"
- 机门外圈进度环：洗衣机蓝色、干衣机橙色、冷风阶段浅蓝、完成后绿色
- 滚筒动画：洗涤、漂洗有水，脱水高速转，烘干有暖光，暂停时动画停住
- 玻璃上显示当前阶段，右上角状态标签
- 信息框：程序、衣物重量、水温/转速（干衣机为温度/干燥程度）、预计完成时间、本次用水用电、提示信息
- 洗衣机洗完会自动关机，卡片会一直显示"已完成 · 记得取出衣服"，直到开过筒门（最长 12 小时）
- 干衣机没有可用的门传感器，完成状态保留 2 小时
- 按钮：开机、启动、暂停/继续、关机（会取消程序的操作需要二次确认）
- 自动查找实体，不用一个个填

## 安装

### Marketplace / HACS（自定义仓库）

1. 打开 **设置 → Marketplace**（2026.11 之前叫 HACS），右上角 **⋮ → 自定义仓库**
2. 仓库填 `https://github.com/kiruya1987/haier-laundry-card`，类别选 **Dashboard**（旧版叫 Lovelace / Plugin）
3. 搜索 **Haier Laundry Card**，安装，然后刷新浏览器

### 手动安装

1. 从 [Releases](https://github.com/kiruya1987/haier-laundry-card/releases/latest) 下载 `haier-laundry-card.js`，放到 `config/www/`
2. **设置 → 仪表盘 → ⋮ → 资源**，添加 `/local/haier-laundry-card.js?v=0.3.0`，类型选 **JavaScript 模块**
3. 刷新浏览器

## 用法

```yaml
type: custom:haier-laundry-card
appliance: washer        # washer 或 dryer
```

两台并排（sections 视图里每张默认占半列）：

```yaml
- type: custom:haier-laundry-card
  appliance: washer
- type: custom:haier-laundry-card
  appliance: dryer
```

### 实体怎么找到的

卡片按阶段传感器的后缀找实体：洗衣机找 `sensor.*_xi_di_jie_duan`（洗涤阶段），干衣机找 `sensor.*_cheng_xu_yun_xing_jie_dian`（程序运行节点）。前面那段就是前缀，其余实体都按 `前缀 + 后缀` 拼出来。

如果有多台同类机器，或者实体名不一样，用 `prefix` 指定前缀，例如实体是 `sensor.wo_jia_xi_yi_ji_xi_di_jie_duan`，就写：

```yaml
type: custom:haier-laundry-card
appliance: washer
prefix: wo_jia_xi_yi_ji
```

个别实体不同的话，用 `entities` 单独覆盖，键名见代码里的 `PRESETS`：

```yaml
entities:
  program: select.wo_jia_xi_yi_ji_cheng_xu_cun_chu_wei_zhi_bian_hao
```

找不到的实体会自动隐藏对应的行、图标或按钮。

### 选项

| 选项 | 说明 |
|---|---|
| `appliance` | `washer` 或 `dryer`（必填） |
| `name` | 标题，默认"洗衣机" / "干衣机" |
| `prefix` | 实体 ID 前缀，不填则自动查找 |
| `entities` | 单独覆盖某个实体 |
| `accent` | 主色，例如 `"#4fb3ff"` |
| `finish` | 机身颜色：`white`（默认）或 `graphite` |
| `rows` | 信息框显示哪些行：`program`、`weight`、`settings`、`time`、`usage`、`tip` |
| `weight_unit` | 衣物重量的单位，默认洗衣机显示"约 N kg"、干衣机显示"N 档" |
| `controls` | `false` 隐藏按钮 |
| `done_hold` | 完成状态保留多少分钟，默认洗衣机 720、干衣机 120 |
| `device_id` | 点击机身时跳转到这个设备的页面；不填则打开阶段实体的详情 |
| `always_animate` | `true` 时即使系统开了"减少动态效果"也保留动画 |

## 数据来源

- 剩余时间：洗衣机用 `当前剩余/预约时间小时 × 60 + 分钟`（小时传感器的单位标成了 min，实际是小时）；干衣机用 `剩余定时时间`
- 进度：`已运行 ÷ (已运行 + 剩余)`，开始时间从 HA 历史记录里取（最近 14 小时）。干衣机自动烘干时剩余时间会往回跳，进度环会跟着退一点
- 暂停：阶段在运行中且 `运行状态` 为"暂停"
- 程序名：`统一程序设定`
- 衣物重量：洗衣机用 `实测衣物重量`，称重完成后才有效（称重时会先跳到 5，卡片显示"称重中"）；干衣机用 `衣物重量`，实测是档位而不是公斤。机器关机后重量会清零，完成状态下显示的是完成那一刻的值（从历史记录取）

## 已知限制

- 在 XQG100-BLEU7KJ3U1 洗衣机和 GA100-STQ7KJ3U1 干衣机上测试过显示。别的型号实体可能不同，欢迎提 issue 附上实体列表
- 按钮通过 `select.*_yun_xing_zhuang_tai`（启动/暂停）和 `switch.*_kai_guan_ji_zhuang_tai`（开关机）控制，需要机器开启远程控制
- 预约状态只按实体名推断，还没有实测

---

## English

A washer / tumble-dryer card for Haier machines in the [banto6/haier](https://github.com/banto6/haier) integration. The card's text is in Chinese, as are the integration's entity states.

- Display with a per-second countdown and percentage, a progress ring round the door, and a drum animation for each phase: water while washing, fast spin, warm glow while drying.
- Info box with the programme, laundry weight, temperature and spin (dryer: temperature and dry level), finish time, water and energy used, and machine tips.
- The washer powers itself off about a minute after a cycle ends. The card keeps showing "finished" until the door is opened, for up to 12 hours. The dryer keeps "finished" for 2 hours.
- Buttons for power on, start, pause/resume and power off. Actions that cancel a cycle ask first.

**Install:** add `https://github.com/kiruya1987/haier-laundry-card` as a custom repository (type **Dashboard**) in Marketplace / HACS. Or copy `haier-laundry-card.js` to `config/www/` and add `/local/haier-laundry-card.js` as a JavaScript module resource.

**Use:**

```yaml
type: custom:haier-laundry-card
appliance: washer   # or dryer
```

Entities are found from the stage sensor: `sensor.*_xi_di_jie_duan` for the washer and `sensor.*_cheng_xu_yun_xing_jie_dian` for the dryer. Set `prefix` if you have several machines or different names, and `entities` to override single entities. The options table above lists the rest.

## 许可 License

MIT. 布局思路参考了 [spikey1965/ha-hon-appliance-card](https://github.com/spikey1965/ha-hon-appliance-card)，没有使用它的代码和图片。
The layout was inspired by spikey1965/ha-hon-appliance-card. No code or artwork was taken from it.

与海尔公司无关。Not affiliated with or endorsed by Haier.
