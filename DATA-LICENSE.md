# 数据许可说明

本仓库的**代码**按 [MIT](LICENSE) 许可。仓库内的**数据**各依其来源许可，另行约束——
fork 或再分发时请分别遵守下列条款。

| 数据 | 来源 | 许可 / 条件 |
|------|------|------|
| 建筑轮廓 / 步行路网 / 设施点 | OpenStreetMap | **ODbL 1.0**：使用须署名「© OpenStreetMap contributors」，对衍生数据库同等开放 |
| `h5-mvp/data/*`（osm-buildings / route-graph / facilities / basemap 等）| 基于 OSM 的衍生 | 含 OSM 衍生数据，**受 ODbL 约束** |
| 站牌节点与顺序 `bus-platforms.json` | © OpenStreetMap contributors，数据内附关系编号与快照日期 | ODbL 1.0 |
| 巴士时刻表 `bus-schedule.json` | 昭和バス等运营方的时刻表 | 事实性信息；须注明来源与抓取日（`fetched`），改点以官网为准 |
| 校内接驳 `aimo-*.json` | aimo 循環便官方時刻表（R8.4 时点）+ OSM `network=aimo` 站点 | 时刻为事实性信息，以 app 为准；站点坐标为 OSM 衍生，**受 ODbL 约束** |
| 法定祝日 `jp-holidays.json` | 内阁府「国民の祝日」 | 公开数据 |
| 办公室 `offices.json` + 草案 | 九大各官网人工整理 | 事实性信息，每条带出处 / 置信度 |
| 教师姓名及地点 `faculty-offices.json`、`faculty-unlocated.json` | 九大研究者名录、授课系统、院系手册及教师与研究室公开页面 | 逐条保留地点依据或身份链接，详见[核查说明](data/faculty-directory-20261107/核查说明.md)。原网页及图纸权利归各权利人 |
| 建筑三语标注 `annotations-claude.json` / 教室 `classrooms.json` | 官方講義室页 + 人工标注 | 名称为事实信息；专有名词未机器翻译 |
| **官方地图 PDF / 图片** | 九州大学 | **版权归九大，不含在本仓库**，请自备（见 [README](README.md#数据源自备）) |

## 要点

- **代码 MIT，数据 ODbL（OSM 部分）** —— 两者许可不同，再分发时都要满足。
- 官方地图 PDF/图片是配准的输入源，**从未随仓库分发**；仓库里的 `h5-mvp/data/` 是从中
  提取的地理数据（点位/编号），已脱离原图版式。
- 时刻表等第三方事实数据会随时间失真，脚本可再生（带 `fetched` 日期）——请勿当权威源，
  以各官网为准。

## 四校区补充资料

病院、大桥、筑紫的底图、设施点及步行路网来自 © OpenStreetMap contributors，适用 [ODbL 1.0](https://www.openstreetmap.org/copyright)。校方建筑编号、设施时间及菜单等资料随记录保留出处。伊都地形与树冠参考国土地理院地理院地图及航片、国土交通省 PLATEAU 福冈市数据，详见地图署名。昭和巴士年末年始特别表依据 [运营方公告](https://www.showa-bus.jp/2026/12/17/newyear_202526/) 整理，仅用于公告指定日期。
