# 怎么改内容

这里维护原有 18 篇多语指南及专题。四校区中文阅读版另由 [同步脚本](../tools/sync_campuses.js) 从相邻小程序项目生成。普通读者和静态服务器无需小程序源码。

## 公开问答与专题

- [社区问答](https://hanbinglei.github.io/H5-Kyudaiguide/guide/?campus=ito&lang=zh#community) 展示 2026-12-30 核对的 14 个伊都话题、16 条公开回答。其他校区保留独立提问入口。网页通过原有 Google Apps Script 向编辑提交待审文字，用户必须主动同意审核后匿名公开。客户端无法确认后台收件。微信投稿、审核与积分仍在小程序内，两个后台不自动互写。
- 更新 content/community-public.json 前，核对 articles 中仍公开的热题。新回答需同时满足 type=answer、status=published、consentPublic=true。旧回答只使用小程序 legacy-public-answers 的已公开白名单，按原文校验、撤回状态和所属话题再次筛选。保留显示文字和公开站内索引，禁止导出账号、原始数据库 ID 和私密投稿。下架时同时去掉问答、对应译文和离线缓存，更新版本并重新发布。Git 历史和旧设备缓存不会自动消失。
- content/mini-specials.json 的《留学反诈》《落地后 30 天》《新伊都国風土記》取自正式库公开正文。guide/js/edition.js 按文章 ID 替换旧专题、补充置顶入口。原有 H5 专题、翻译对照和旧链接仍用于兼容。
- 依次运行 node tools/build_public_guide.js、node tools/build_reader_languages.js 和 bash tools/check-all.sh --quick。新校区正文和专题共 55 篇。每个语言包保留原有可对齐译文，新增词条从 content/reader-语言.json 取用，content/reader-terms.json 内的人工修订优先级最高，顺序为日、英、韩、西。首次补译使用本地 M2M100 1.2B，含机器翻译，金额、手续和安全信息需核对中文及官方资料。新增原文可先运行 node tools/build_reader_languages.js --extract 查看 docs/reader-input.json。更新相应字典和页面缓存版本后重建。
- python tools/test_public_guide.py 覆盖四校区、五语、提问、回答、举报和专题。加 --live 验证线上版，测试会拦截所有表单请求，不向正式后台发送测试消息。

## 四校区阅读版与地图

- 伊都取小程序 docs/content/priority-a-20261214 和 priority-bc-20261214 的 12 篇修订稿。其余校区取 campus-articles 和 campus-december 展开后的 36 篇。再应用 12 月 26 日的目录、节标题与阅读副本修订。日期代表本地整理批次，各条公告有独立期限。
- 目录按完整原题生成稳定锚点，原版 H5 的 ID 与旧锚点仍可访问。五种语言均优先使用当前四校区版本。旧版章节链接优先按原题和已核对的对应关系跳转，已移除的章节回到新版篇首。42 个快捷入口沿用小程序标题映射。114 个核对提示中，113 个匹配修订稿和原节标题，深夜领钥匙一题改为核对错过接待时间时的安排。网页沿用自愿纠错表单，不接入微信积分、投票和用户数据。
- 菜单、泳池和 48 项设施按日本时间读取本地快照。过期日历不推断开放状态。原始时刻表由 H5 维护，昭和特别表另从小程序导出，65 班的终点不算发车站。伊都以外三个校区的建筑及路网为基础覆盖。
- 从仓库根目录运行 node tools/sync_campuses.js ../Kyudaiguide 后，检查数据差异和公开范围，更新 guide/index.html 及 guide/sw.js 版本。再运行 node tools/build_guide_articles.js 和 python tools/build_offline.py。单文件只包含地图，指南的离线读取通过 Service Worker 实现。
- 伊都在线地图由 guide/js/map-pane.js 按需加载 KyudaiCampusMap。入口示例为 [日语检索 2304](https://hanbinglei.github.io/H5-Kyudaiguide/guide/?campus=ito&lang=ja#map?q=2304)。楼栋用 #map?focus=166556363。同源部署支持双向语言同步和另页打开当前路线。本地跨域预览通过网址传参，无法读取独立站内的选择。其他校区及伊都备用地图使用 h5-mvp/app.html。
- 安装 Playwright 和 Chromium 后，运行 python tools/test_map_integration.py 可用相邻 KyudaiCampusMap 仓库的 HEAD 模拟同源部署。加 --live 只读验证已发布站点，无需相邻工程。
- 无需相邻工程即可运行 node tools/test_campuses.js、node tools/test_map_routes.js、node tools/test_map_search.js 和 bash tools/check-all.sh --quick。已安装 Playwright 与 Chromium 时可运行 python tools/test_campuses_browser.py。本地浏览器回归不会提交反馈。

不需要装任何开发环境 —— 直接在 GitHub 网页上改就行。

---

## 一、改一句话 / 一个价格 / 一条链接

1. 打开对应文件（下表），点右上角铅笔 ✏️
2. 用浏览器的查找（Ctrl+F / ⌘F）搜到那句话，改掉
3. 页面底部填一句「改了什么」，选 **Create a new branch**，提交
4. 自动检查会跑（约 1 分钟）。**绿勾** = 没问题；**红叉** = 点进去看原因
5. 通知管理员合并

| 文件 | 内容 |
|---|---|
| `guide-entry.json` | 入境准备 |
| `guide-residence.json` | 在留手续 |
| `guide-housing.json` | 宿舍·租房 |
| `guide-bank.json` | 银行·汇款 |
| `guide-phone.json` | 手机·网络 |
| `guide-academic.json` | 学业·奖学金 |
| `guide-parttime.json` | 打工 |
| `guide-medical.json` | 医疗·保险 |
| `guide-transport.json` | 交通 |
| `guide-life.json` | 生活贴士 |
| `guide-shopping.json` | 购物 |
| `guide-emergency.json` | 应急联系 |
| `guide-antifraud.json` | 反诈必读（首页必读卡）|
| `guide-firstmonth.json` | 落地后 30 天：手续总表（首页必读卡）|

> 最后两篇不占 12 个分类的格子，而是排在首页顶上的**必读卡**。
> 谁在前谁在后由文件里的 `"pinOrder"` 决定（数字小的在前），**不看修改时间** ——
> 按修改时间排的话，去改一个错别字就会把首页第一张卡换掉。

## 二、几条必须守的规矩

**`"id"` 千万不要改。** 它是这段内容的身份证，日文/英文/韩文的译文靠它对上号。
改了 ID，那段的三国语言译文会全部失联。

**不要动 `{ } [ ] , "` 这些符号。** 只改引号**里面**的文字。
少一个逗号、多一个引号，自动检查会报错（不会弄坏网站，但你得回来改）。

**改了价格、日期、电话，请顺手更新 `claims.json`。** 见下面第四节。

**中文改了，译文不会自动跟着改。** 那一段会暂时显示中文，网站不会坏。
译文在 `../guide/js/articles-body-i18n.js`，按 `"id"` 找到对应条目改即可。

## 三、常见的几种内容长什么样

```jsonc
{ "id": "a1b2c3", "type": "paragraph", "text": "普通段落。" }

{ "id": "d4e5f6", "type": "notice",  "text": "📝 黄色提示框" }
{ "id": "g7h8i9", "type": "warning", "text": "⚠️ 红色警告框" }

{ "id": "j1k2l3", "type": "links", "items": [
    { "text": "显示出来的文字", "url": "https://官方页面地址" } ] }

{ "id": "m4n5o6", "type": "fee_table",
  "headers": ["项目", "金额"],
  "rows": [ ["试验手数料", "1,600 円"] ] }        // 每行的格子数必须和 headers 一样多
```

文字里还能用这些写法：

- `**加粗**`
- 电话直接写 `092-802-2228` —— 会自动变成可拨号的按钮
- 网址直接写 `https://...` —— 会自动变成可点的链接
- `见【交通】` —— 跳到另一篇指南（篇名要写对）
- `⬜待核对：……` —— **还没核实的事就这么标出来**，不要填一个猜的数字

> 最后一条尤其重要。宁可让读者看到「这条还没核实」，也不要给一个看起来确定、
> 实际是猜的数字 —— 学生会照着它去办事。

## 四、`claims.json`：记录「谁在什么时候真的核过」

写指南最容易犯的错**不是抄错数字，而是抄了一个曾经正确的数字**。
所以每条会随时间变化的说法（价格、税率、期限）都该在 `claims.json` 里有一条记录：

```jsonc
{
  "id": "taxi-fare-fukuoka",
  "article": "guide-transport", "block": "adf1b4",   // 指向具体哪一段
  "claim": "普通车起步 1.1km/600 円……",
  "sourceName": "福岡市タクシー協会 運賃表",
  "source": "https://www.taxi-fukcty.or.jp/charge/",
  "effective": "2026-07-01",     // 这个数字什么时候开始生效
  "verified": "2026-08-14",      // 谁在这天真的打开官网核对过；没核过就写 null
  "level": "verified",           // verified 已确认 / ambiguous 有歧义 / unverified 未核
  "recheck": "P1Y"               // 多久该复核一次（P1Y=一年，P6M=半年）
}
```

**`verified` 只在你真的打开官网、看到那个数字之后才填。**
把「看起来核过了」和「真的核过了」混在一起，比完全没核更危险 —— 因为没人会再去查一遍。

## 五、机器会自动帮你查的事

| 什么时候 | 查什么 |
|---|---|
| 每次提交 | 格式对不对、ID 有没有重复、表格行列数对不对、译文有没有指向不存在的段落 |
| 每次提交 | 台账里的记录还指不指得到内容、哪些已超复核周期、哪些含金额的段落还没登记 |
| **每周一** | 全部 80 多条外链是否还活着，**发现死链自动开 issue** |

机器查不了的是**数字本身对不对** —— 那只能靠人打开官网核对，然后更新 `claims.json`。

## 六、本地跑（可选，给开发者）

```bash
node tools/build_guide_articles.js   # content/ → 网站数据（改完内容必须跑）
node tools/check_body_i18n.js        # 译文校验
node tools/check_claims.js           # 台账体检
node tools/check_links.js            # 外链核查
```
