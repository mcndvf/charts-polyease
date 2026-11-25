# Supercharts 替代设计 V2.0
基准：2026-11-25；起点 d9b5036。目标为功能与可用性不低于 TradingView Supercharts，在可验证真实逐笔数据、可追溯计算及本地开放性方面争取超越。不是复制品牌或专有代码。现有交易系统、Alpha/Stability 分离、数据许可边界不变。60 FPS 单独保留原目标，不作为本轮首批上线的完成宣称。

## 1. 对标合同
参考官方帮助：
- https://www.tradingview.com/support/solutions/43000703407-chart-types-available-on-tradingview/
- https://www.tradingview.com/support/solutions/43000748166-how-to-configure-your-supercharts/
- https://www.tradingview.com/support/solutions/43000746975-tradingview-layouts-a-quick-guide/
- https://www.tradingview.com/support/solutions/43000543883-custom-chart-intervals-personalizing-your-analysis/
- https://www.tradingview.com/support/solutions/43000502284-understanding-renko-charts/
- https://www.tradingview.com/support/solutions/43000474007-understanding-range-charts/
- https://www.tradingview.com/support/solutions/43000502276-learn-using-point-and-figure-charts/
- https://www.tradingview.com/support/solutions/43000502273-introduction-to-line-break-charts/
- https://www.tradingview.com/support/solutions/43000709225-what-are-tick-based-intervals/
- https://www.tradingview.com/support/solutions/43000726164-volume-footprint-charts-a-complete-guide/
- https://www.tradingview.com/support/solutions/43000725590-time-price-opportunity-charts-explained/
- https://www.tradingview.com/support/solutions/43000745275-session-volume-profile-charts-explained/
- https://www.tradingview.com/support/solutions/43000703396-drawing-tools-available-on-tradingview/
- https://www.tradingview.com/support/solutions/43000692404-layouts-charts-drawings-indicators-and-their-interaction/

逐项验收，不以数量替代可用性：
| 功能族 | 必须覆盖 | 验收 |
|---|---|---|
| 时间图 | candles/hollow/bars/line/markers/step/area/HLC area/baseline/high-low/volume candles/columns | 同一实时工作区即时切换；OHLC、volume、hover 数值正确 |
| HA | 递归合成 OHLC、预热、缺口、形成中蜡烛 | 手算、前缀及增量/批量一致；显式合成标记 |
| Renko | fixed/ATR/percent、价格步长、反向阈值、投影、close/OHLC/真实逐笔源 | 同一明确源的独立 oracle；多砖跳跃、反向、重启、增量 |
| Range | tick size、固定范围、跳跃/投影、形成中柱 | 价格网格正确、数据覆盖可见 |
| Kagi/P&F/Line Break | 反转/突破规则、固定/ATR/percent 适用选项、形成中结构 | 柱/线身份及翻转独立校验 |
| Tick | 1/10/100/1000 笔及自定义合法数目 | 成交 ID 去重、排序、聚合守恒；断流不造数据 |
| Footprint | bid/ask/unknown、delta、POC、VAH/VAL、对角失衡、堆叠、session CVD、摘要及配置 | 逐级 volume 守恒；缺失与真实零区别；真实方向优先 |
| TPO/SVP | session/subperiod/timezone、初始平衡、POC/VA、分割合并、发展中及历史轮廓 | 可复算、跨会话归属、无伪造时段 |
| 交互 | 搜索、收藏、快捷键、工具栏、图表设置、缩放平移、十字线、跳转时间、数据窗口、全屏及响应式 | 真实浏览器操作，不只测试 DOM 存在 |
| 价格轴 | normal/log/percent/indexed100、左右/反转、多个独立轴、基准锚点 | 正反变换、绘图坐标、切换后恢复 |
| 图表比较 | 多市场叠加、独立轴/统一收益基准、不同交易时段 | 不跨市场补假值、明确基准 |
| 指标 | 搜索/收藏/参数/来源/样式/可见性/多实例/模板/拖动面板、现有37算法及 Pine | 原有指标不回归；按明确输入计算；外部对照不伪称 |
| 绘图 | 趋势线/射线/通道/斐波那契/几何/标注/测量/交易计划/音量轮廓等官方类别及适用工具逐项清单 | 创建、拖动、吸附、样式、锁定、隐藏、撤销重做、删除、同步及恢复 |
| 工作区 | 每 pane 独立类型与参数、具名布局、图表/指标模板、联动、保存恢复、跨浏览器冲突 | 旧布局无损迁移，本地和账户校验同一 schema |
| 历史与回放 | 历史分页、向左补载、时间/价格类型回放、暂停/步进/变速、真实历史覆盖 | 回放不见未来，数据源缺失可解释 |

## 2. 统一架构
1. MarketData：canonical market identity + timestamp + closeTime + source + revision + data availability + completeness。原始成交与蜡烛不可变；共享订阅、缓存、分页及补缺。逐笔有交易ID、接收时间、交易所时间，真实主动方向与推断方向分开。禁止合成成交。
2. ChartSpec：pane 独立 chartType/scale/style/sourceMode/parameters。老布局默认为普通K线/普通轴；逐项校验、版本迁移、账户同步。运行中状态不进入持久化。
3. Transform：输入真实序列，输出绘图序列及 sourceRefs、algorithmVersion、confirmed/provisional、coverage、stable bar identity。时间序列可用时间索引；非时间图必须使用独立顺序ID（同毫秒可有多砖）。不得用虚构时间戳冒充市场时间。形成中图形更新不能修改已确认历史，修订须明确版本。ATR/percent 的取样及舍入公开。
4. Renderer：普通时间图尽量复用 KLineChart 9.8.12；无法支持变宽柱、非时间索引及 profile 时，用独立绘图层或经许可证确认的渲染引擎。共同实现坐标/缩放/命中检测/十字线/导航接口；不以静态 canvas 截图冒充。
5. AnalysisContext：raw trade/time bars 与 displayed synthetic series 明确区分。显示指标可选择显式来源；提醒、回放、撮合、导出必须记录来源、算法与快照。真实成交价格不使用合成 OHLC；未知交易深度不假定可成交。第一批 HA 显示禁用指标叠加（保留配置），研究/提醒仍用原始行情，直到显式输入契约与坐标映射验收。
6. Interaction：统一顶部标的、周期、类型、指标、比较、提醒、回放；左侧分组绘图，右侧自选/对象/数据窗口；每图类型菜单和参数入口；快捷键、触屏、可访问性。不要复制专有品牌资产。
7. Test/observability：版本化 fixtures（固定、缺口、相同时间、多次修订、断流、超范围）、独立算术 oracle、prefix/replay parity、实际浏览器验证、真实16路性能复测。无数据许可不声称公共分发或长历史覆盖。TradingView 外部数值基准需合法样本；独立算法通过与外部等价分别记录。

## 3. 实施顺序与验收门
A 主工作区基座：原生时间图、HA实时投影、价格轴、颜色、每 pane 设置和保存恢复；旧版布局及 raw research 不回归。未实现类型不可伪装成可用菜单。
B 完整时间图及导航：剩余时间图形，compare、历史分页、自定义周期/交易日历、指标管理；真实浏览器交互与数据对照。
C 非时间图：统一事件转换器，Renko/Range/Kagi/P&F/Line Break/Tick；正式逐笔源、确定性历史及投影、事件索引与绘图映射；不把单归档演示认定为完成。
D 专业结构图：Footprint/TPO/SVP 主图显示，价值区间、失衡、会话参数、精确方向及质量状态；历史覆盖与实时衔接。原表格保留为调试/证据工具。
E 完整工作区操作：按官方工具目录逐项建立覆盖清单、指标实例及模板、绘图编辑、布局命名/同步、快捷键和移动端；功能矩阵逐项通过。
F 最终验收：各类型实际切换、真实行情、绘图/指标/回放/保存恢复、断线重连、16图混合类型、性能（独立60 FPS目标）、外部合法数值对照。每项有证据/未验证原因；所有必要能力完成前不得宣布等价替代。

## 4. 超越方向（属于本次目标）
TradingView Footprint 已支持可用交易所/供应商报告的逐笔主动方向（官方 Footprint 指南），真实主动方向本身仅为对等目标；精确数据版本、可审计原始输入和结果、确定性复算与用户任务对照才是待证明的优势；显式源与合成价格隔离；本地自托管及可导出工作区。每项必须通过对照验收才称超越。无需采购额外数据就能做的内部工作优先；数据权利、历史覆盖与外部对照仍如实记录。

## 5. 发布
使用当前 release 分支，增量交付；先本地测试、浏览器、生产测试、源包校验。只修改 charts 服务与文件，不动现有 polyease 主站、交易/钱包策略。每批验收更新本文件状态；整体等价是最终门，不因阶段交付而关闭。

## 6. A1 实施证据（本批）
首页 7 种可操作显示模式：普通、空心、OHLC、折线、末价标记折线、面积、Heikin Ashi。末价标记使用 KLineChart 自带 area.point，不等同完整逐点标记。每 pane 配置普通/对数/百分比轴、左右轴、反转及涨跌/线色；工作区 schema 向后兼容，账户校验接受并拒绝无效字段。HA 由原始有界行情窗口确定性派生，行情推送更新，缺口重新播种；窗口滚动重新播种，不声称无限历史稳定种子。HA 的指标暂隐藏（设置保留），原始研究/提醒不变。未完成：HA 显式指标输入、真实绘图坐标全面验收、indexed100、逐点标记、扩展时间图及后续 B–F 门。此批不是完整 Supercharts 替代。
测试：189 项单元/集成通过；本地 Chrome 使用固定 500 根合成行情及模拟 WS（实际 KLineChart 实例，只在测试路由捕获实例），7种模式、HA 当前柱更新、双图独立、布局保存/重载、对数左轴/反转、主题切换，JS 错误0。首次测试误用 init 读取现有实例产生新实例，修正测试观测方法后通过。未将本地合成行情测试冒称公网真实行情测试。


## 7. 本次实现及验收记录（基于 a39e9f8，2026-11-25）
原 A–F 门及 60 FPS 标准不变。本批是内部增量，不是完整等价替代。
- A/B：主工作区共 13 种时间显示（含 HA、逐点标记、阶梯、HLC 面积、视口中点基线、高低价、成交量变宽蜡烛和价格柱形）。扩展绘制层保留原 OHLCV 与时间坐标。历史按 500 根向前补载，扩展窗口最多 5000 根，UTC 跳转定位；保留既有数据缺口。真实浏览器固定合成样本测试验证全部 13 类型实际绘制、原行情输入、HA 当前柱更新、500→1000 根及历史定位。未完成 indexed100、HA 显式指标输入、基线任意参数、完整多市场比较、交易日历和自定义周期。
- C：Tick、Renko、Range、Kagi、P&F、Line Break 已接入实时主图；固定箱/反转观察段，不代表 ATR/百分比或完整历史。逐笔 ID 去重、同毫秒多结构、确认/形成中、迟到/冲突/容量及断流披露，独立事件索引。真实逐笔入口为 recentTrades + WS，断流后新建观察段，不声称覆盖连续。浏览器验证 6 类事件图切换、Renko 绘图、逐笔步进及快照恢复。可导入哈希校验的既有本地 v1 观察归档或新快照。历史覆盖/重连跨段锚定/完整源选项仍未验收。
- D：Footprint/TPO/SVP 接入主图，真实主动买卖与未知方向分开；价格分箱、POC/VA、失衡、TPO 子时段、初始平衡和 CVD 计算；原始引用、算法版本、观察段修订及 SHA-256 导出可核对。未知方向存在时完整 Delta 不给确定值。会话为固定 UTC 偏移，不声称 DST 交易日历、分割/合并或长历史衔接完成。三类显示用固定合成逐笔样本完成浏览器切换，真实行情 16 图测试包含 Footprint/TPO。
- E：A/B/C/D/独立分组标的、周期、光标、范围联动，旧布局默认 A；15 个 KLineChart 原生绘图入口，编辑、样式、锁定、隐藏、撤销重做及删除；事件图支持趋势线、水平线、垂直线，独立 eventId 锚定。浏览器验证分组标的联动、保留独立周期、保存重载、实际水平线及管理操作。其余绘图逐项覆盖、同标的绘图同步、指标实例/模板、具名布局、移动端完整体验未验收。
- F：npm test 197/197 通过。两组 Chrome 模拟输入浏览器验收 JS 错误 0。另在本地账户服务前台 Chrome、1440×900、未模拟网络、Hyperliquid 真实行情下 16 图混合运行 10 秒：16 路 candle 更新，SOL/HYPE 两个逐笔订阅有更新，16 次 candleSnapshot 和 2 次 recentTrades 均 HTTP 200，JS 错误 0、请求失败 0；48.42 FPS，帧间隔 P95 33.4ms，60 FPS 未达标。部分固定箱图在该短窗口未产生结构，不能当作实际形态验证。未完成公网新版本测试、完整操作延迟/重连/真实长历史和外部合法数值/双产品任务对照。
- 可复跑浏览器脚本：tools/acceptance/supercharts-time-browser.cjs、supercharts-observed-browser.cjs、supercharts-mixed-live.cjs。在仓库根目录运行，PLAYWRIGHT_MODULE 指向已安装的 playwright-core，CHROME_EXECUTABLE 指向本机 Chrome。前两组使用模拟数据；第三组真实网络，性能数值随硬件/市场变化。
- 发布状态：本批仅本地代码及验收记录，未完成生产发布及源包验证，A1 原发布状态不变。A–F 整体未通过，不声明功能或体验已超越 TradingView。

## 8. 继续实施记录（基于 fd6f344，2026-11-25）
原合同 A–F、外部对照与 60 FPS 验收目标不变。本次继续补齐内部能力，不宣称整体等价通过。
- A/B：新增 Indexed100 显式正价格基准、基线价格/视口位置参数、HA 原始或显示序列指标输入；原始研究和提醒仍用真实源。HA 当前柱增量与批量计算对照通过。市场比较支持最多四个比较市场、精确 UTC 对齐、不补假值、共同收益基准或独立价格子面板；缺基准不绘制。独立轴子面板不等于主图多个独立轴。自定义 2–1440 分钟为真实 1m 聚合，已结束不完整桶不生成，形成中仅连续前缀，原研究/提醒明确使用 1m；不声称完整非加密交易日历覆盖。Indexed100 显示指数刻度，十字线及绘图坐标保留真实价格。
- C：新增百分比箱（观察段第一笔价格确定）及 ATR 箱（首段连续已结束观察桶预热后确定），段内冻结，不以后续行情重写确认图形；不是 TradingView 动态 ATR 等价证明。逐笔记录接收时间，断流/重连新段独立，页面内最多保留八个前段供选择；绘图以段锚点隔离。快照含原始输入和选中输出的哈希及复算验证，旧原始快照仍兼容。完整长历史、close/OHLC 等其他事件输入方式和外部算法对照仍缺。
- D：会话使用 IANA 时区，DST 23/25 小时日测试通过，支持参数化会话分割/1–7 日合并（互斥），TPO 时段字母显示。验证真实观察成交量守恒，不把缺失交易时段补成真实成交。仍不声称交易所完整长历史及所有市场交易日历覆盖。
- E：具名布局、图表/指标模板及共享账户 schema；指标多实例、来源、颜色、显示/隐藏、主图/子面板。新增矩形、椭圆、三角形、价格/时间/时间价格测量、长短仓交易计划标注、斐波那契扩展，时间图绘图入口共 24（15 原生+9 自定义），事件图 12；交易计划不下单。显式同市场同组兼容图同步，确认后覆盖目标绘图。浏览器验证矩形双点创建及同步、既有水平线编辑/撤销重做。增加市场搜索、全屏及 Alt+S/F/G、移动端自选抽屉与多图纵向滚动、时间回放播放/暂停/变速。未完成官方绘图目录全量覆盖（含音量轮廓工具）、所有工具逐项交互、指标收藏及主工作区 Pine 完整接入等原合同项目。
- F：本批真实 16 图混合网络复测（本地前台 Chrome、1440×900、10 秒，先于最后绘图增量）：16 路 K 线及 SOL/HYPE 两路逐笔收到数据，16 次 candleSnapshot、2 次 recentTrades 均 HTTP 200，JS 错误与失败请求均为 0。49.29 FPS，P95 帧间隔 33.4ms；上批 48.42 FPS，未达到 60 FPS。固定合成样本浏览器验证与真实网络测量分开记录。未完成完整历史、外部合法数值/任务对照及性能目标，正式发布与源包校验未执行。
- 本批全部改动仅 Charts；未修改交易、钱包、主站。最终门仍 PARTIAL PASS。
- 最终回归：npm test 213/213 通过；time、observed、workspace 三套真实 Chrome 合成输入测试全部退出 0，覆盖 13+9 图形切换、矩形/水平线操作及同步、历史分页、重连隔离、原始/HA 双 SMA、Indexed100 刻度、布局及模板恢复、比较计算、7m 聚合、时间回放、390×844 移动端自选抽屉及四图纵向滚动。绘图草稿命中拦截问题修复后重新通过。浏览器测试没有替代外部合法真实数值对照。

## 9. 内部功能继续实施（基于 020f8fd，2026-11-25）
范围仅限原合同内部功能；不降低原验收门、不改交易策略、不执行公网发布。
- A/B：新增主图多市场独立轴模式，使用可见区间真实比较市场价格到像素的独立映射，不改变原主图价格轴；Indexed100 数据窗口显示原价与指数，绘图保持原价坐标。独立轴正反映射、指数正反映射及实际浏览器叠加/十字线已验证。现有市场范围仍为 Hyperliquid；其他交易所完整交易日历及跨时段真实数据验收未完成。
- C：Renko、Range、Kagi、P&F、Line Break 支持已结束蜡烛 close、显式 O-H-L-C / O-L-H-C 投影及已有真实逐笔源。投影源为蜡烛阶段引用及独立结构ID，不构造交易ID/成交量/成交路径事实；缺口分段，固定/百分比/ATR 在适用类型按明确段内规则。收盘投影浏览器验证499根、证据、前缀回放、哈希导出及导入复算。其他模式有计算测试，未逐模式全面浏览器/外部等价验收；历史窗口变化可重新投影。
- D/E：固定范围成交量轮廓绘图基于当前实际观察逐笔、显式分箱宽度、POC/VAH/VAL，缺失历史不分摊蜡烛量；时间图工具25种，新增轮廓通过浏览器两笔成交、总量5及绘图保存测试。仍未完成官方全量工具逐项覆盖/全部编辑交互。
- E：指标搜索/收藏接入主工作区并保存在共享schema。Pine 工作区支持保存/移除脚本、原始或显示数据、数值曲线主图/子面板及执行报告，复用原隔离 Worker，最多2000根连续已结束输入、现有周期/语法约束，5秒执行截止。仅本机账户服务提供 Worker（不通过可信反代公开），原CSP保持网络/子Worker禁止。策略/告警仍为本地模拟，不发订单/通知；计算结果为本页冻结报告，布局重建或刷新后需重新运行，未宣称任意Pine或实时自动更新支持。浏览器实际验证 SMA(3)=106、未结束柱无输出、源码保存、CSP及严格策略单笔模拟成交；高级策略和历史告警入口复用旧执行器，未逐项重测。
- 验收：npm test 217/217；既有 time、observed、workspace 三套 Chrome 测试及新增 internal 浏览器测试均退出0（模拟输入；新增套件最后一轮验证含Pine策略及成交量轮廓）。本轮未复测真实16路性能，不更新上一轮49.29 FPS记录。外部历史/授权/数值和体验对照及公网发布非本轮执行范围。全量工具及跨交易所交易日历、Pine实时/全部交互验收等内部部分尚未关闭，整体仍 PARTIAL PASS。
