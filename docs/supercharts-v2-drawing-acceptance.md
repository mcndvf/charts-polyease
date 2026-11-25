# V2.0 绘图逐项验收记录（2026-11-25）

基准：原合同 §1/§3 E。以下是本项目独立实现及本地 Chrome 模拟输入创建、锚点保存结果；不宣称与外部专有实现数学、外观或体验完全一致。源代码定义在 drawing-catalog.mjs、drawing-shapes.mjs 和 KLineChart 原生覆盖层。

| 工具 ID | 显示名 | 创建和保存 | 事件图支持 |
|---|---|---|---|
| segment | 趋势线 | PASS | 入口支持（未逐项交互验收） |
| straightLine | 直线 | PASS | 时间图 |
| rayLine | 射线 | PASS | 时间图 |
| horizontalStraightLine | 水平线 | PASS | 入口支持（未逐项交互验收） |
| horizontalRayLine | 水平射线 | PASS | 时间图 |
| horizontalSegment | 水平线段 | PASS | 时间图 |
| verticalStraightLine | 垂直线 | PASS | 入口支持（未逐项交互验收） |
| verticalRayLine | 垂直射线 | PASS | 时间图 |
| verticalSegment | 垂直线段 | PASS | 时间图 |
| parallelStraightLine | 平行通道 | PASS | 时间图 |
| priceChannelLine | 价格通道 | PASS | 时间图 |
| priceLine | 价格标记 | PASS | 时间图 |
| fibonacciLine | 斐波那契回撤 | PASS | 时间图 |
| simpleAnnotation | 文字标注 | PASS | 时间图 |
| simpleTag | 价格标签 | PASS | 时间图 |
| PE_Rectangle | 矩形 | PASS | 入口支持（未逐项交互验收） |
| PE_Ellipse | 椭圆 | PASS | 入口支持（未逐项交互验收） |
| PE_Triangle | 三角形 | PASS | 入口支持（未逐项交互验收） |
| PE_PriceRange | 价格测量 | PASS | 入口支持（未逐项交互验收） |
| PE_TimeRange | 时间测量 | PASS | 入口支持（未逐项交互验收） |
| PE_DatePriceRange | 时间/价格测量 | PASS | 入口支持（未逐项交互验收） |
| PE_LongPlan | 多头交易计划 | PASS | 入口支持（未逐项交互验收） |
| PE_ShortPlan | 空头交易计划 | PASS | 入口支持（未逐项交互验收） |
| PE_FibExtension | 斐波那契扩展 | PASS | 入口支持（未逐项交互验收） |
| PE_VolumeProfile | 固定范围成交量轮廓（逐笔） | PASS | 入口支持（未逐项交互验收） |
| PE_InfoLine | 信息线 | PASS | 入口支持（未逐项交互验收） |
| PE_TrendAngle | 趋势角度（屏幕角） | PASS | 入口支持（未逐项交互验收） |
| PE_Crossline | 十字线标记 | PASS | 入口支持（未逐项交互验收） |
| PE_Regression | 线性回归通道 | PASS | 时间图 |
| PE_FlatChannel | 水平顶底通道 | PASS | 入口支持（未逐项交互验收） |
| PE_Disjoint | 非平行通道 | PASS | 入口支持（未逐项交互验收） |
| PE_Pitchfork | 安德鲁斯干草叉 | PASS | 入口支持（未逐项交互验收） |
| PE_InsideFork | 内侧干草叉 | PASS | 入口支持（未逐项交互验收） |
| PE_Schiff | Schiff 干草叉 | PASS | 入口支持（未逐项交互验收） |
| PE_ModSchiff | 修正 Schiff 干草叉 | PASS | 入口支持（未逐项交互验收） |
| PE_FibChannel | 斐波那契通道 | PASS | 入口支持（未逐项交互验收） |
| PE_FibTime | 斐波那契时间区间 | PASS | 入口支持（未逐项交互验收） |
| PE_FibFan | 斐波那契速度扇 | PASS | 入口支持（未逐项交互验收） |
| PE_FibTrendTime | 趋势斐波那契时间 | PASS | 入口支持（未逐项交互验收） |
| PE_FibCircles | 斐波那契圆 | PASS | 入口支持（未逐项交互验收） |
| PE_FibSpiral | 斐波那契螺旋 | PASS | 入口支持（未逐项交互验收） |
| PE_FibArcs | 斐波那契速度弧 | PASS | 入口支持（未逐项交互验收） |
| PE_FibWedge | 斐波那契楔形 | PASS | 入口支持（未逐项交互验收） |
| PE_Pitchfan | 干草叉扇 | PASS | 入口支持（未逐项交互验收） |
| PE_GannBox | 江恩箱 | PASS | 入口支持（未逐项交互验收） |
| PE_GannSquareFixed | 江恩固定正方形（屏幕比例） | PASS | 入口支持（未逐项交互验收） |
| PE_GannSquare | 江恩正方形 | PASS | 入口支持（未逐项交互验收） |
| PE_GannFan | 江恩扇（锚点比例） | PASS | 入口支持（未逐项交互验收） |
| PE_XABCD | XABCD 形态 | PASS | 入口支持（未逐项交互验收） |
| PE_Cypher | Cypher 形态 | PASS | 入口支持（未逐项交互验收） |
| PE_HeadShoulders | 头肩形态 | PASS | 入口支持（未逐项交互验收） |
| PE_ABCD | ABCD 形态 | PASS | 入口支持（未逐项交互验收） |
| PE_TrianglePattern | 三角形态 | PASS | 入口支持（未逐项交互验收） |
| PE_ThreeDrives | 三推进形态 | PASS | 入口支持（未逐项交互验收） |
| PE_ElliottImpulse | 艾略特推动浪 | PASS | 入口支持（未逐项交互验收） |
| PE_ElliottCorrective | 艾略特调整浪 | PASS | 入口支持（未逐项交互验收） |
| PE_ElliottTriangle | 艾略特三角调整浪 | PASS | 入口支持（未逐项交互验收） |
| PE_ElliottDouble | 艾略特双重调整浪 | PASS | 入口支持（未逐项交互验收） |
| PE_ElliottTriple | 艾略特三重调整浪 | PASS | 入口支持（未逐项交互验收） |
| PE_Cyclic | 周期线 | PASS | 入口支持（未逐项交互验收） |
| PE_TimeCycles | 时间周期弧 | PASS | 入口支持（未逐项交互验收） |
| PE_Sine | 正弦线 | PASS | 入口支持（未逐项交互验收） |
| PE_Forecast | 价格预测标注 | PASS | 入口支持（未逐项交互验收） |
| PE_BarsPattern | 历史柱形投影 | PASS | 时间图 |
| PE_Ghost | 虚拟路径标注 | PASS | 入口支持（未逐项交互验收） |
| PE_Sector | 扇形 | PASS | 入口支持（未逐项交互验收） |
| PE_AnchoredVWAP | 锚定 VWAP（实际逐笔） | PASS | 时间图 |
| PE_AnchoredProfile | 锚定成交量轮廓（逐笔） | PASS | 入口支持（未逐项交互验收） |
| PE_RotatedRect | 旋转矩形 | PASS | 入口支持（未逐项交互验收） |
| PE_Path | 路径（自由点） | PASS | 入口支持（未逐项交互验收） |
| PE_Circle | 圆 | PASS | 入口支持（未逐项交互验收） |
| PE_Polyline | 多段线（自由点） | PASS | 入口支持（未逐项交互验收） |
| PE_Arc | 圆弧 | PASS | 入口支持（未逐项交互验收） |
| PE_Curve | 贝塞尔曲线 | PASS | 入口支持（未逐项交互验收） |
| PE_DoubleCurve | 双贝塞尔曲线 | PASS | 入口支持（未逐项交互验收） |
| PE_Brush | 画笔 | PASS | 入口支持（未逐项交互验收） |
| PE_Highlighter | 高亮笔 | PASS | 入口支持（未逐项交互验收） |
| PE_Arrow | 箭头 | PASS | 入口支持（未逐项交互验收） |
| PE_ArrowMarker | 箭头标记 | PASS | 入口支持（未逐项交互验收） |
| PE_ArrowUp | 向上箭头 | PASS | 入口支持（未逐项交互验收） |
| PE_ArrowDown | 向下箭头 | PASS | 入口支持（未逐项交互验收） |
| PE_Note | 注释 | PASS | 入口支持（未逐项交互验收） |
| PE_PriceNote | 价格注释 | PASS | 入口支持（未逐项交互验收） |
| PE_Pin | 图钉 | PASS | 入口支持（未逐项交互验收） |
| PE_Callout | 标注框 | PASS | 入口支持（未逐项交互验收） |
| PE_Comment | 评论 | PASS | 入口支持（未逐项交互验收） |
| PE_Signpost | 路标 | PASS | 入口支持（未逐项交互验收） |
| PE_Table | 文字表格（分号分行） | PASS | 入口支持（未逐项交互验收） |
| PE_Icon | 图标文字 | PASS | 入口支持（未逐项交互验收） |

共 89/89 创建和保存通过。通用编辑、锁、隐藏、颜色、吸附配置、撤销/重做、清除、绘图同步及持久化由既有实际浏览器测试覆盖代表性工具；未完成全部工具逐项拖动、精确参数、每层级样式和指标子面板绘图验收。

官方目录涉及的图片、X 帖子/Ideas 嵌入、其他光标模式和全部管理工具等仍未覆盖或未逐项验收，不能以 89 个入口作为等价证明。

官方目录：https://www.tradingview.com/support/solutions/43000703396-drawing-tools-available-on-tradingview/
外部对照限制：https://www.tradingview.com/policies/ （本批未获取 TradingView 市场数据或专有实现）。
