// 每项绑定地图轮廓 ID。色值、重复节距和高度均为导览绘图参数，非竣工测量值。
const CampusFacades = (() => {
  const archive = 'https://campus.kyushu-u.ac.jp/showcase/photo/';
  const works = 'https://shisetsu.jimu.kyushu-u.ac.jp/ippan/saikin/data/';
  const guide = 'https://www.kyushu-u.ac.jp/f/36789/ItoCampusGuidebook2019-JP.pdf#page=';
  const wood = 'https://www.kyushu-u.ac.jp/ja/topics/view/1216/';
  const entries = {};
  function add(id, source, motif, wall, accent, rows, height, note) {
    const url = source.startsWith('https:') ? source : source.endsWith('.pdf') ? works + source : archive + source + '.html';
    entries[id] = {url, motif, wall:'#'+wall, accent:'#'+accent, rows, height, note};
  }
  add(165694547, "center/c1", "glass", "b5b4a4", "486b76", 5, 24, "连续玻璃长墙，两端以浅色实墙收边。");
  add(165694554, "H20/ito_center2.pdf", "ribbon", "b5bbb4", "47666a", 5, 22, "长面层间线条突出，端部有整片蓝灰玻璃。");
  add(165694557, "center/bigorange", "columns", "ded7c6", "86756a", 1, 5, "低矮弧形体量，屋檐下是密排细柱和通高玻璃。");
  add(165694577, "center/fsfl", "ribbon", "c4beb1", "65717a", 6, 25, "旧比文・言文研究教育栋，弯曲的长面上是连续横窗，端头实墙较厚。");
  add(165694585, "center/sasf", "balcony", "dbcfad", "84745e", 3, 12, "运动场一侧是三层外廊和细栏杆，楼板水平伸出。");
  add(165699327, "center/international", "timber", "a16f53", "533f36", 2, 9, "深色坡顶和宽檐，暖褐色墙框沿阳台分格。");
  add(166553605, "west/ecocenter", "upper", "bd957d", "87796d", 1, 8, "端墙呈暖褐色，长面上部是一排高窗，下部为浅色服务墙面。");
  add(166554943, "west/sciencelibrary", "ribbon", "b3957c", "5c7272", 4, 17, "暖褐实体墙、长条玻璃和端部挑出的斜线屋檐。");
  add(166554944, "west/316", "shed", "907462", "c3bab0", 1, 9, "旧栋为暖灰下墙和浅灰上段，局部设备门；同中心分期建设。");
  add(166554953, "west/h_center", "canopy", "b9bcb3", "616e70", 1, 6, "低层浅灰实验楼，连续水平檐板下有退进的大开口。");
  add(166554957, "west/338", "fins", "e3e1d7", "68777c", 4, 18, "白色竖墙之间是深槽和暗色窗洞，端部留有较大实墙。");
  add(166554959, "west/326", "shed", "967e66", "e1d5bd", 1, 10, "高低体量相接，上段米白，下段棕色，近入口仅有少量开窗。");
  add(166554960, "west/304", "canopy", "ad8769", "675f52", 1, 7, "显微镜本馆为低矮长条，入口顶盖伸出，沿长边有连续遮棚。");
  add(166555793, "H21/ito_kagai2.pdf", "windows", "d5c1a0", "68635c", 2, 9, "校方竣工表记地上三层。浅色山墙，长边规则方窗，端部可见室外楼梯。");
  add(166556131, "west/bigdora", "columns", "c6ac87", "697c79", 2, 10, "弧形临广场立面以浅色细柱和二层连续玻璃围合。");
  add(166556363, "center/rs1", "ribbon", "e3dfd2", "71847e", 2, 9, "白色低层临广场展开，二层长窗下方是一层通透的店面。");
  add(166559478, "west/energycenter", "shutters", "b48d72", "dac3a6", 1, 8, "砖色横向长墙，两扇宽卷门之间有深色竖向玻璃带。");
  add(166559841, "west/inamori", "fins", "ece9df", "5e7779", 4, 16, "白色厚框围出深窗格，楼翼向树庭展开。");
  add(167423390, "west/west34", "grid", "bf9b7e", "655e54", 8, 31, "3、4号馆合册。暖色高楼按竖向分段，长面密排深窗格。");
  add(167423392, "west/west_lec", "grid", "ba956d", "4e656d", 3, 15, "黄褐外框、成组宽窗和底层较大的架空开口。");
  add(167428490, "west/306", "shed", "928671", "d2c7b4", 1, 10, "照片从楼间通道观察，低处有挑边，上部为浅色封闭墙。");
  add(221699862, "center/iicner", "fins", "b7c2bf", "596e74", 5, 19, "顺应道路的弧形玻璃长面，密排遮阳构件，中部有竖向玻璃分段。");
  add(222842348, "center/carbon", "ribbon", "dcdcd4", "75838b", 4, 16, "浅灰墙面和分层横窗围成弧形，底层局部架空。");
  add(222850489, "west/accelerator", "shed", "866855", "e5e0d2", 1, 11, "浅色上部实体盒叠在深棕基座上，端部体量逐级收退。");
  add(222850490, "west/331", "tower", "d5d0c0", "a6a59b", 1, 12, "低矮实验大厅旁有一座狭长浅色塔体，塔上只有少数小开口。");
  add(222850494, "west/newenergy", "fins", "eee9dc", "393e3c", 2, 10, "黑白相间的通高竖条和深色入口，上覆薄屋檐。");
  add(222850501, "west/333", "shed", "778078", "e1e0d4", 1, 11, "长条实验厅，上半部浅色且几乎封闭，下半部深灰，只开少量小窗。");
  add(223785628, "west/334", "windows", "bdad85", "495350", 1, 5, "单层黄褐实验小楼，平直深檐，正面方窗和深色门洞。");
  add(224604028, "west/330", "shed", "928a76", "d6d6c8", 1, 10, "浅色高盒叠在暖灰基座上，入口前有低檐。");
  add(225209468, "H21/ito_aguri.pdf", "grid", "c2beb4", "6e7370", 2, 9, "长边是浅色两层窗列和竖柱，入口端面为对比明显的红褐色。");
  add(329404792, "center/c3", "grid", "909b9d", "475c68", 5, 21, "深色框格包着规整玻璃开间，两翼玻璃面有明显转折。");
  add(494148473, guide + '11', "canopy", "ddd9c4", "67776a", 2, 12, "临广场面有深挑檐和两层玻璃，屋顶设绿化平台。");
  add(617112195, "center/shiiki", "drum", "ad8469", "5b5047", 2, 16, "讲堂圆周有深挑圆檐，檐下暗窗带与褐色实体墙交替。");
  add(617425205, wood, "timber", "c19a72", "796349", 1, 5, "生协购卖设施。临坡面以木板为主，中部为玻璃入口，浅坡屋面挑出，木柱落在店前平台上。混凝土台基随坡露出。");
  add(770575329, "center/kyousin", "balcony", "b99a87", "758085", 4, 16, "一端露出暖褐楼梯墙，沿道路的弯曲长面有浅色外廊。");
  add(770575330, "https://www.lib.kyushu-u.ac.jp/sites/default/files/central_library_top.jpg", "library", "bd7652", "374e53", 3, 18, "赭色弧墙上有分段横窗、深色突出窗盒，屋面是可步行的绿化平台。");
  add(770575331, guide + '12', "glass", "b8b9a9", "506563", 1, 6, "广场侧为大面积落地玻璃，上方是薄而宽的檐板。");
  add(770575334, "https://www.eng.kyushu-u.ac.jp/prospective/campus.html", "balcony", "c4beb2", "5a6668", 8, 31, "1号馆长翼折转，层层浅灰水平构件与有进深的窗列相接。");
  add(770575335, guide + '5', "grid", "d8d6cc", "53646b", 6, 25, "东区合影中可辨多层浅框与深窗，独立背面未确认。");
  add(772304630, "https://guides.lib.kyushu-u.ac.jp/architecture/architecture", "highbay", "ccc9bf", "645f58", 1, 11, "一层平面标注实验厅主体 52.50 × 20.00 m。高侧窗属于通高空间。按航片分出高厅、较低的西翼和作业雨棚。LOD1 顶底相差 11.0 m，作为高厅的建模参照。市模型属性记地上三层，校方此图仅展示一层。各段檐高、雨棚伸出与门洞深度按实拍估算。");
  add(772304631, "https://energy.arch.kyushu-u.ac.jp/img/pdf/25kengaku.pdf", "corner", "d1cec1", "677d7b", 1, 10, "浅灰实体墙前端突出一间高位玻璃转角实验室，上有深灰色顶箱。");
  add(772304633, "https://www.babykyushu.org/複製-調査室場所", "gable", "c3ad9d", "5c6057", 2, 8, "粉灰色平顶盒体，侧面二层窄竖窗；入口嵌有深灰山墙形构件。");
  add(772304639, "H26/kyosokan.pdf", "balcony", "b7ac93", "585a50", 9, 30, "两翼为连续横向阳台，端部弯折，深色竖向交通核分隔长面。");
  add(900234563, "H26/IMCE.pdf", "ribbon", "e1dad0", "756c62", 4, 18, "深褐基座上是白色体块和短横窗，端头以窄竖窗收边。");
  add(900234565, "H26/SWSE.pdf", "ribbon", "d1b79f", "6e7778", 2, 9, "浅色上墙配暖褐下层，长边成组横窗，端面实墙明显。");
  add(900234570, "H25/ERL.pdf", "fins", "c1a184", "646869", 3, 13, "外露竖向遮阳片与深窗交替，端头是暖色整片墙板。");
  add(900236665, "https://jirei.tlt.co.jp/pdf/L001kito.pdf", "columns", "e4ded0", "809393", 4, 16, "浅色通高列柱框住玻璃和层间横线，顶端白色横梁连续。");
  add(900252571, wood, "timber", "9f7957", "574938", 1, 5, "集会设施。主要空间朝坡下开连续玻璃户，外侧为木缘廊，主体上部屋面与低檐分层，端部为较封闭的木墙。");
  add(900410843, "center/watercenter", "upper", "ab876f", "6b827a", 1, 8, "低矮弧形褐色基座之上是连续高窗和薄屋檐。");
  add(900410844, "https://www.kyushu-u.ac.jp/ja/topics/view/1373/", "timber", "b39178", "51453d", 2, 9, "浅墙被深色框架分格，前方有红褐格栅，宽檐与迎宾馆呼应。");
  add(1388128319, "H20/ito_gym.pdf", "vault", "cdcfc6", "586169", 1, 16, "校方竣工记录为地上、地下各一层。深色厅顶在运动场一侧卷下，临路是较低的浅色附属体，入口有木平台。模型以 LOD1 顶底标高约束整体比例，檐口、平台及附属体高度按实拍估算。");
  add(1388128332, "art/qiao", "stone", "a5a394", "807e70", 0, 1.4, "绿地里疏密不一的自然石组。");
  add(1388128338, "west/h_station", "canopy", "c7cac0", "747d79", 1, 5, "低矮灰白罩棚横向展开，支承柱间有较大的开放空间。");
  add(1388137200, "https://fujiigallery.kyushu-u.ac.jp/about/", "upper", "d8cbb0", "738682", 1, 8, "浅色墙体上部退入一圈深框高窗，下层檐下空间较暗。");
  add(10012235222, guide + '10', "grid", "c39c53", "6c6d60", 6, 25, "稻穗色的弧形长墙布满深方格，中部切出玻璃入口。");
  add(10012235369, "center/domitory3", "balcony", "e6dfd1", "8d887d", 5, 18, "两翼白色阳台层层挑出，转角退进，庭院侧有外廊与楼梯。");
  add(10012235370, "center/domitory", "windows", "ded9c7", "7e7d70", 8, 28, "浅色板楼有密排小窗，底层由柱支起。");
  add(10012235371, "center/domitory2", "balcony", "d7d3c5", "66685d", 9, 31, "长面是深凹的连续阳台，短面为方窗格，屋顶上方留有开口框架。");
  add(10012235450, "H27/west1.pdf", "grid", "c7b5a1", "60727a", 10, 35, "多段楼翼错开，端部是竖向玻璃面，长面为密排浅色框格。");
  add(10019151271, "west/west2", "grid", "b68470", "635d57", 9, 33, "砖红色框带分割成排深窗，端部有较高实墙。");
  add(10019151272, "west/west34", "grid", "ad896f", "655d52", 8, 31, "3、4号馆合册。长面分翼，棕色窗间墙贯穿多层，下方可见架空开口。");
  add(10019151273, "west/spra", "glass", "b5b1a6", "586d77", 3, 14, "玻璃盒体由浅色框架托起，底层退进，外侧可见斜跑楼梯。");
  add(100012599, "H21/ito_ｐarking.pdf", "parking", "cecabe", "535951", 4, 12, "多层停车平台露出深色通风开口，端部楼梯墙封闭。");
  add(166554948, "west/310", "upper", "d5d5ca", "676d66", 1, 10, "浅色高墙把灰色腰带和低窗压在下方，转角延续横向色带。");
  add(166554951, "west/323", "shed", "a0886e", "e5d9bd", 1, 10, "棕墙与浅色高墙两段分明，入口上方有浅色短雨棚。");
  add(166554954, "west/318", "shed", "596161", "737c79", 1, 8, "HY20 是深灰高低体量相接的实验楼，黑色大门洞十分醒目。");
  add(166554955, "west/317", "shed", "60696a", "bfc4bc", 1, 7, "HY21 有灰色高墙、零星小窗和较低的附属入口。");
  add(167428484, "west/305", "canopy", "928671", "605b51", 1, 8, "褐灰实体墙的长边伸出薄檐，下方是较暗的作业带。");
  add(900417885, "west/324", "shed", "ad9071", "dfd4b8", 1, 10, "窄长棕色高厅配浅色上墙和小雨棚，短边高而少窗。");
  add(900417886, "west/325", "shutters", "9a816b", "cfc4b2", 1, 9, "土褐色墙面有少量低窗，大门靠端部，有室外楼梯。");
  add(222850629, "https://www.kyushu-u.ac.jp/f/35049/19_01_31_03.pdf", "upper", "b4b6ac", "687a7b", 1, 8, "诊疗所正面是一条宽二层横窗，一层玻璃入口由细柱和水平檐板遮蔽。");
  add(772333507, "https://www.agr.kyushu-u.ac.jp/bre/2018_22.pdf#page=53", "shed", "797970", "c8c7be", 1, 8, "AG22 的低前厅颜色较深，后侧浅色体量更高，长边开小窗。原图为黑白照，采用中性色。");
  add(1388137272, "https://isgs.kyushu-u.ac.jp/~qa3rc/newsletter/newsletter16.pdf", "chamber", "c7b38f", "97896e", 0, 0.8, "石室平面呈长条形，浅埋于草地，两侧露石围合出通道和后室。");
  add(900436139, guide + '13', "lawn", "abb78a", "819476", 0, 0.2, "露天活动场地，按草地区域绘制。");
  add(166554942, guide + '11', "eaves", "947557", "4b5047", 1, 5, "食堂正面是暖色照明下的低层暗窗和深檐，采用导览册所示外观。");
  // 原名与归属仍有疑问的轮廓保留查证记录，渲染时仅画体量。
  const map = 'https://www.kyushu-u.ac.jp/ja/campus/ito/';
  function pending(ids, url, note) {
    for (const id of ids) entries[id] = {url, note};
  }
  pending([166553607,166553608], 'https://kup.or.jp/about/accessmap/', '出版会确认学生支援设施即公共4号馆，但地图有两个同名轮廓，二期照片暂不能分配到各栋。');
  pending([166554946,166556132,222850493], map, '已按公共馆编号核对位置，未能把外观照对应到这一栋。');
  pending([166554947,166554949,166554950], archive+'west/322.html', '竣工档案和地图使用不同的实验楼名，相邻设施的窗门暂不移用。');
  pending([166554952], archive+'west/336.html', '档案采用旧中心名，尚缺改名和楼号之间的对应依据。');
  pending([900413738], 'https://rcs.kyushu-u.ac.jp/access/', '中心确认地址为 EN40。材料工学部门栋与相邻实验栋在市模型中连成一个体量，分翼外观和屋面仍待核实。');
  pending([166554945], archive+'west/326.html', '同名中心有多个轮廓，尚不能把附栋与主体的照片分开。');
  pending([900426430], archive+'west/macroscape.html', 'HVEM 有独立设备栋和本馆，尚缺附栋逐面对应。');
  pending([224604023], archive+'west/308.html', '所查照片展示实验室内部，尚不能据此画外墙。');
  add(900234564, 'https://www.jrias.or.jp/201612_SYUNINSYA_NAKAJIMA.pdf', 'ribbon', 'c4c4b9', '797c77', 4, 17, 'CE31 的浅色体块中央有一列窄窗，下层有水平窗带。照片为黑白，树木遮住部分墙面。');
  pending([224604022], 'https://ri2t.kyushu-u.ac.jp/access/', '路线照片中研究楼位于其他建筑之后，墙面细节难以辨认。');
  pending([225209493,772333520,1388144045,225209469], guide+'13', '体育设施资料有场地全景和室内照片，未找到可单独对应此轮廓的外墙。');
  add(770575332, 'https://www.suzuyo.co.jp/news/notice/2026042801.html', 'panels', 'aaaead', '8c9293', 1, 7, '2026年命名照片中，Ⅰ厅前景为平直的灰色竖缝金属板，照片左侧高层属于另一栋楼。');
  add(770575333, 'https://www.suzuyo.co.jp/news/notice/2026042801.html', 'braced', 'c2c7cb', '5e686b', 1, 9, 'Ⅱ厅的浅色金属上层由深色边框收口，底层退进，转角可见斜支柱。');
  pending([772304632], 'https://www.kyushu-u.ac.jp/f/61061/%E6%95%99%E5%93%A1%E3%83%8F%E3%83%B3%E3%83%89%E3%83%96%E3%83%83%E3%82%AF2025_%E5%85%A8%E3%83%9A%E3%83%BC%E3%82%B8.pdf#page=154', '校图编号 IS10。现按市模型相应位置的一层低楼画体量，门窗位置尚待核实。');
  pending([772333505], 'https://ag.kyushu-u.ac.jp/campus_life/post_226/index.html', '农学部配置图标注 AG11。市模型相应位置记录地上两层，开口与内部分层未核实。');
  add(772333504, 'https://www.seikan.kyushu-u.ac.jp/', 'greenhouse', '977860', 'c3d2c8', 2, 11, 'AG10 为方形楼体，棕色下墙用粗框分格，顶层是明亮的玻璃栽培空间。');
  add(772304634, 'https://www.kyushu-u.ac.jp/f/35356/Kyudaikoho114.pdf#page=16', 'clinic', 'e0c59f', '8d8171', 2, 9, '浅暖色实体墙搭配稀疏的小窗，一侧有较高的山墙，入口是较低的坡顶。');
  pending([494148475], 'https://campus.kyushu-u.ac.jp/ito_info/seikatsu.html', '校园计划室将店铺归入理学部 Big Leaf。底图另有独立小轮廓，其与店铺的关系及实际屋面待核实。');
  pending([222850491,1388121365], map, '底图标有后勤用途，未找到具名外观照片。');
  // 校方分栋资料优先于 CityGML 的层数属性。地下层和塔屋另记，不添加等高的地上窗带。
  const dorm='https://www.kyushu-u.ac.jp/ja/education/life/dormitory/';
  const schoolFloors={
    617425205:[1,'木造平屋，建筑面积 588 ㎡',wood],900252571:[1,'木造平屋，建筑面积 376 ㎡',wood],
    100012599:[4, '停车场 3 层 4 段'],165694547:[6,'',works+'H20/ito_center1.pdf'],165694554:[4],
    165699327:[3],166553605:[2],166554943:[3,'地下 1 层，扩建后','https://www.kyushu-u.ac.jp/ja/topics/view/609/'],
    166554953:[1],166555793:[3],166556131:[3],166559478:[2],166559841:[4,'地下 1 层，另有塔屋 1 层'],
    167423390:[9,'地下 1 层，西 3、4 号馆合册'],167423392:[3],221699862:[4,'地下 1 层'],225209468:[2],
    10012235222:[8,'校方建设计划与市模型层数一致','https://www.kyushu-u.ac.jp/ja/topics/view/17'],
    329404792:[6],617112195:[4,'最高高度 20.25 m','https://shiiki-hall.kyushu-u.ac.jp/aboutus/'],
    772304639:[9,'主栋；家族栋另为 6 层',dorm],900234563:[5],900234565:[2],900234570:[3],900410843:[2,'地下 1 层'],
    1388128319:[1,'地下 1 层'],1388128338:[1],10012235369:[5,'',dorm],10012235370:[10,'',dorm],
    10012235371:[10,'',dorm],10012235450:[10,'另有塔屋 2 层'],10019151271:[11,'地下 1 层'],
    10019151272:[9,'地下 1 层，西 3、4 号馆合册'],10019151273:[3,'地下 1 层']
  };
  for(const [id,[above,note,url]] of Object.entries(schoolFloors)) {
    const entry=entries[id];
    entry.school={above,note,url:url || entry.url};
    entry.rows=above;
  }
  for(const [id,[mesh,gmlId,base,roof,attribute,floors,iou]] of Object.entries(CampusLevels)) {
    if(!entries[id])continue;
    entries[id].height=roof-base;
    entries[id].heightSource={mesh,gmlId,base,roof,attribute,floors,iou};
  }
  // 西区 3、4 号馆在市模型中是同一建筑，工学部确认西 2 馆 8F 与两馆 7F 平接。
  const west34={mesh:'50303117',gmlId:'bldg_d4450de0-668f-493e-b68b-8a5d2f2f7d5f',
    base:49.159,roof:91.59132,attribute:54.4,floors:9,scope:'西 3、4 号馆共用的 LOD1 代表标高'};
  const west5={mesh:'50303117',gmlId:'bldg_979994dc-0956-494d-942e-392c45454ae8',
    base:54.305,roof:92.05608,attribute:44.8,floors:8,scope:'西 5 号馆主体参考，市模型与校图边缘有出入'};
  for(const [id,src] of [[167423390,west34],[10019151272,west34],[10012235222,west5]]){
    entries[id].heightSource=src;entries[id].height=src.roof-src.base;
  }
  // 校图确认位置后做双向空间核对。这些轮廓保留参考级别，独立于一对一匹配表。
  const sharedEN={mesh:'50303117',gmlId:'bldg_05dac260-624b-4b81-84d9-e869b9b349f8',
    base:49.502,roof:60.68213,attribute:12.6,floors:1,scope:'EN40 与相邻实验栋共用一个 LOD1；此为整体屋面参照'};
  const references={
    772304632:{mesh:'50303128',gmlId:'bldg_a439f2f3-4183-4158-b11f-9552dd88c8a5',
      base:40.341,roof:45.401,attribute:5.1,floors:1,scope:'IS10 与市模型双向唯一相交，轮廓约 73% 重合（以底图轮廓面积计）'},
    772333505:{mesh:'50303116',gmlId:'bldg_618b92e1-2d9d-45c1-b97a-051d274dce25',
      base:62.8,roof:71.64249,attribute:17,floors:2,scope:'AG11 与市模型双向唯一相交，轮廓约 79% 重合（以底图轮廓面积计）'},
    167428490:sharedEN,900413738:sharedEN
  };
  for(const [id,src] of Object.entries(references)){
    entries[id].heightSource=src;entries[id].height=src.roof-src.base;
  }
  return entries;
})();
