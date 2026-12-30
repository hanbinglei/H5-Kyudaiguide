// 用实际发布数据和页面检索函数做回归。界面点击另在浏览器验证。
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const mapDir = path.resolve(__dirname, '../h5-mvp');
const html = fs.readFileSync(path.join(mapDir, 'app.html'), 'utf8');
function section(start, end) {
  const i = html.indexOf(start), j = html.indexOf(end, i);
  assert.ok(i >= 0 && j > i, '页面模块不存在：' + start);
  return html.slice(i,j);
}
const read = name => JSON.parse(fs.readFileSync(path.join(mapDir, 'data', name), 'utf8'));
const { offices, elsewhere } = read('offices.json');
// 虚构教师仅在测试上下文使用；以真实地图中的两个建筑验证坐标和路由按钮。
const sampleOffice = {
  id:'fixture-1', name:'例野 葵', reading:'レイノ アオイ', english:'Aoi Reino', department:'Fixture A',
  buildingId:String(offices[0].building), floor:'3', room:'', kind:'office',
  sources:[{url:'https://example.org/a?x=1&y=2', label:'A & B'}]
};
const sampleContact = {...sampleOffice, id:'fixture-2', name:'例野 光', reading:'れいの ひかる',
  english:'Reino Hikari', department:'Fixture B', buildingId:String(offices.find(o=>o.building!==offices[0].building).building),
  floor:'', room:'B-07', kind:'contact'};
const facultyFixtures = [sampleOffice, sampleContact, {...sampleOffice,id:'fixture-missing',buildingId:'missing'}];
const sampleUnlocated = {id:'fixture-u', name:'例野 綾', reading:'レイノ アヤ', english:'Reino Aya',
  department:'Fixture C', profile:'https://example.org/profile/u'};
const unlocatedFixtures = [sampleUnlocated, {...sampleUnlocated,id:'fixture-homonym',name:sampleContact.name},
  {...sampleUnlocated,id:sampleOffice.id,name:sampleOffice.name}];
const ctx = vm.createContext({
  offices, elsewhere, facultyOffices:facultyFixtures, facultyUnlocated:unlocatedFixtures,
  classrooms: read('classrooms.json'), buildings: read('osm-buildings.geojson').features,
  annotations: read('annotations-claude.json'),
  facilities: read('facilities.json').filter(f=>!/^off_parking_\d+$/.test(f.id)).concat(read('parking-areas.json')),
  pois: read('poi-points.json'), MLON: 92720, MLAT: 111320,
  map: {getCenter: () => ({lng:130.2185,lat:33.5955})}
});
vm.runInContext([
  fs.readFileSync(path.join(mapDir,'js/place-search.js'),'utf8'),
  section('const I18N =', 'let lang ='), section('const CATS =','const $ ='),
  section('function nameOf(f)', 'function styleOf(f)'), section('function distM(', 'function setCategory('),
  section('function norm(s)', 'const resultsDiv'),
  section('const busEsc =','/** 东京时间'), section('function roomFloor(room)', 'function roomExtraName(room)'),
  section('function routeButtons(', 'function openFeaturePopup('),
  section('function gotoResult(r)', '/* ================= 语言切换'),
  "let lang='zh'; const T=k=>I18N[lang][k]; buildPlaceSearch();"
].join('\n'),ctx);

const cases = [
  ['2304','room','2304'], ['２３Ｏ４','room','2304'], ['西二３０５教室','room','305'], ['salle 2304','room','2304'],
  ['कक्षा 2304','room','2304'], ['강의실2304','room','2304'], ['A101','room','A-101'],
  ['W2-3O5','room','305'], ['Center 2 room 2304','room','2304'],
  ...['留学棵','国際部留学課','liuxueke','internatonal office','bureau international','국제학생처',
    'oficina internacional','अंतरराष्ट्रीय छात्र कार्यालय'].map(q=>[q,'office','off-intl-ryugaku']),
  ['祈祷室','office','off-intl-multiroom'], ['在学证明','office','off-cert-0'],
  ...['中央图书官','中央圖書館','Central Libary','bibliothèque centrale','중앙도서관'].map(q=>[q,'building','Central Library']),
  ['といれ','category','toilet'], ['厕所在哪','category','toilet'], ['where is the nearest restroom','category','toilet'],
  ['食唐','category','eat'], ['cafetria','category','eat'], ['学校里哪里能取钱','category','atm'],
  ['TSUTYA','facility','TSUTAYA'], ['ロ一ソン','facility','ローソン']
];
for(const [q,kind,id] of cases) test('首位：'+q,()=>{
  const [hit]=ctx.searchAll(q);
  assert.equal(hit?.kind,kind);
  const value=hit.obj;
  const key=kind==='building'?ctx.annotations[value.properties.id]?.name_en:
    kind==='facility'?value.name:value.code||value.id||value;
  assert.equal(key,id);
});

test('教室逐条按房号检索；同号必须保留所在楼',()=>{
  const cache=new Map();
  for(const room of ctx.classrooms) {
    if(!cache.has(room.code))cache.set(room.code,ctx.searchAll(room.code));
    assert.ok(cache.get(room.code).some(r=>r.exact && r.obj===room),room.name_ja);
  }
});
test('办公室逐条按正式名称检索并检查建筑引用',()=>{
  const ids=new Set(ctx.buildings.map(f=>f.properties.id));
  for(const o of offices) {
    assert.ok(ctx.searchAll(o.name_ja).some(r=>r.exact && r.obj===o),o.id);
    assert.ok(ids.has(o.building),o.id);
  }
});
test('所有收录设施都能通过类别定位，有名字的也可按名称检索',()=>{
  const reachable=vm.runInContext('new Set(Object.keys(CATS).flatMap(k=>catItems(k).map(r=>r.obj)))',ctx);
  for(const f of ctx.facilities) {
    assert.ok(reachable.has(f) && Number.isFinite(f.lat) && Number.isFinite(f.lon),f.id);
    const name=f.name||f.name_en;
    if(name) {
      // AED 的英文名是宿主建筑名，搜索时必须带上 AED 才能与建筑本身区分。
      const q=f.type==='aed'?'AED '+name:name;
      assert.ok(ctx.searchAll(q).some(r=>r.obj===f),f.id+' '+q);
    }
  }
});
test('复合查询按距指定地标的直线距离排序',()=>{
  for(const q of ['中央图书馆附近的厕所','toilets near Central Library']){
    const hits=ctx.searchAll(q);
    assert.ok(hits.length>1);
    assert.ok(hits.every((r,i)=>r.obj.type==='toilets' && r.near && (!i || r.d>=hits[i-1].d)));
  }
});
test('陌生输入不会当作准确命中；浏览建议来自真实地点',()=>{
  assert.equal(ctx.searchAll('🛸xyz9087abc').length,0);
  const places=vm.runInContext('suggestedPlaces',ctx);
  assert.ok(places.some(r=>r.kind==='room') && places.some(r=>r.kind==='office') && places.some(r=>r.kind==='facility'));
});

test('按教师全名、倒序英文、假名和带称谓的姓氏查找，忽略无对应楼栋的记录',()=>{
  for (const q of ['例野葵','Aoi Reino','Reino, Aoi','レイノ アオイ','れいのあおい','Prof. Aoi Reino']) {
    assert.equal(ctx.searchAll(q)[0].obj, sampleOffice, q);
  }
  for (const q of ['例野老师','例野先生の研究室','例野教授的办公室','例野准教授','Reino 교수님','Dr.Reino','Professeur Reino','Profesor Reino','डॉ. Reino','れいの','ﾚｲﾉ','Reino']) {
    const hits = ctx.searchAll(q).filter(r=>r.kind==='faculty');
    assert.deepEqual(Array.from(hits,r=>r.obj.id),['fixture-1','fixture-2'],q);
  }
});

test('七语结果和弹窗分别标注两类地点，独立显示楼层、房号和可打开的来源',()=>{
  const hits = ctx.searchAll('例野').filter(r=>r.kind==='faculty');
  for (const lang of ['zh','ja','en','ko','hi','es','fr']) {
    const dict = vm.runInContext(`lang='${lang}'; I18N[lang]`,ctx);
    assert.ok(dict.facultyOffice && dict.facultyContact && dict.facultySource && dict.facultyRoom && dict.facultyPick);
    assert.ok(dict.facultyUnverified && dict.facultyProfile);
    assert.notEqual(dict.facultyOffice,dict.facultyContact);
    for (const hit of hits) {
      const personal = hit.obj.kind==='office';
      const details = ctx.facultyDetails(hit);
      assert.ok(details.includes(personal ? dict.facultyOffice : dict.facultyContact));
      assert.equal(details.includes(dict.floorPattern.replace('{n}','3')),personal);
      assert.equal(details.includes(dict.facultyRoom+' B-07'),!personal);
      assert.ok(!details.includes(dict.floorUnknown));
      assert.ok(details.includes(hit.obj.department) && details.includes(ctx.nameOf(hit.building)));
      const source = ctx.facultySources(hit.obj);
      assert.match(source,/href="https:\/\/example.org\/a\?x=1&amp;y=2"/);
      assert.ok(source.includes(dict.facultySource) && source.includes('A &amp; B'));
    }
  }
  vm.runInContext("lang='zh'",ctx);
});

test('全校未定位教师仅匹配全名，保留同名异人，按 ID 排除已定位的重复记录',()=>{
  for (const q of ['例野 綾','例野綾先生','れいのあや','Prof. Aya Reino','REINO AYA']) {
    const hits = ctx.searchAll(q);
    assert.ok(hits.every(r=>r.kind==='unlocated' && r.exact && !r.building),q);
    assert.ok(hits.some(r=>r.obj===sampleUnlocated),q);
  }
  for (const q of ['例野','例野教授','Reino','れいの','綾','Reino Ay','Reino Ayaa','Fixture C','中央图书馆']) {
    assert.ok(!ctx.searchAll(q).some(r=>r.kind==='unlocated'),q);
  }
  assert.deepEqual(Array.from(ctx.searchAll('例野光'),r=>r.obj.id),[sampleContact.id,'fixture-homonym']);
  assert.ok(!ctx.searchAll('例野葵').some(r=>r.kind==='unlocated'));
});

test('来源别名、假名和新旧汉字含简体可匹配，错字只标为相近，共用接待处独立标注',()=>{
  const shared = {...sampleContact, id:'fixture-shared', shared:true, name:'SUN LINJING', english:'Sun Linjing',
    aliases:['孫琳浄','ソン リンジン']};
  const office = {...sampleOffice, name:'廣田 知良', aliases:['王健']};
  ctx.facultyOffices=[office,shared];
  try {
    ctx.indexFaculty();
    for (const [q,p] of [['广田知良',office],['広田知良',office],['王健',office],['孙琳净',shared],['そんりんじん',shared]]) {
      assert.ok(ctx.searchAll(q).some(r=>r.obj===p && r.exact && !r.fuzzy),q);
    }
    assert.ok(ctx.searchAll('孙琳').some(r=>r.obj===shared && !r.exact));
    assert.ok(ctx.searchAll('孫林浄').some(r=>r.obj===shared && !r.exact && r.fuzzy));
    const hit=ctx.searchAll('孫琳浄')[0];
    for (const lang of ['zh','ja','en','ko','hi','es','fr']) {
      const dict=vm.runInContext(`lang='${lang}'; I18N[lang]`,ctx);
      assert.ok(dict.facultyShared && dict.facultyShared!==dict.facultyContact && dict.facultyShared!==dict.facultyOffice);
      assert.ok(ctx.facultyDetails(hit).includes(dict.facultyShared));
    }
  } finally {
    ctx.facultyOffices=facultyFixtures;
    ctx.indexFaculty(); vm.runInContext("lang='zh'",ctx);
  }
});

test('输入同姓先显示选择列表，点第二人打开对应弹窗并只向该建筑传递路线坐标',()=>{
  const callbacks = [], views = [];
  let input, popupContent, popupPoint;
  const results = { style:{}, querySelectorAll:()=>callbacks.map((_,i)=>({
    dataset:{i:String(i)}, addEventListener:(_,fn)=>{callbacks[i]=fn;}
  })) };
  callbacks.push(null,null);
  const query = {value:'例野教授',addEventListener:(_,fn)=>{input=fn;},blur(){}};
  ctx.$ = id => id==='results' ? results : query;
  ctx.activeCat = null;
  ctx.adjIndex = {};
  ctx.map.setView = point=>views.push(Array.from(point));
  ctx.L = {popup:()=>({setLatLng(p){popupPoint=Array.from(p);return this;},
    setContent(fn){popupContent=fn;return this;},openOn(){}})};
  vm.runInContext(section('const resultsDiv =', 'const CAMPUS_TEXT'),ctx);
  input();
  assert.equal(views.length,0);
  assert.match(results.innerHTML,/请选择要查找的教师/);
  assert.match(results.innerHTML,/教师办公室/);
  assert.match(results.innerHTML,/公开联系地点/);
  assert.match(results.innerHTML,/href="https:\/\/example.org/);
  callbacks[1]();
  const building = ctx.buildings.find(b=>String(b.properties.id)===sampleContact.buildingId);
  const [lon,lat] = ctx.centroidOf(building);
  assert.deepEqual(views,[[lat,lon]]);
  assert.deepEqual(popupPoint,[lat,lon]);
  const content = popupContent();
  for (const s of ['例野 光','公开联系地点','B-07','室外路线到建筑附近','A &amp; B',`setRoute('to', ${lon}, ${lat}, -1, 1)`])
    assert.ok(content.includes(s),s);
  assert.ok(!content.includes('教师办公室'));
});

test('导航保留教师房号，改起点仍显示，改终点或清除后移除',()=>{
  const route=vm.createContext({
    map:{closePopup(){}}, facultyOffices:facultyFixtures, buildings:ctx.buildings,
    facultyAddress:ctx.facultyAddress, facultyLocationType:ctx.facultyLocationType,
    busEsc:vm.runInContext('busEsc',ctx), classrooms:[], myPos:null, routeRevision:0,
    routeLine:null, routeMarks:[], drawRoute(){}, showPendingRoute(){}, setBarPart(){}
  });
  vm.runInContext([
    section('let routeFrom =', 'function showRouteDisclaimer('),
    section('function roomRouteHeader()', 'function drawRoute('),
    section('function clearRoute(reset)', '/* ================= 搜索')
  ].join('\n'),route);
  route.doSetRoute('to',130.22,33.60,-1,1);
  assert.match(route.roomRouteHeader(),/例野 光.*B-07.*公开联系地点/);
  route.doSetRoute('from',130.21,33.59);
  assert.match(route.roomRouteHeader(),/B-07/);
  route.doSetRoute('to',130.23,33.59);
  assert.equal(route.roomRouteHeader(),'');
  route.doSetRoute('to',130.22,33.60,-1,0);
  route.clearRoute(true);
  assert.equal(route.roomRouteHeader(),'');
});

// 发布所需的两份名单须同时存在，以实际数据检查建筑引用和姓名检索。
test('公开问询窗口与教师地点分开，异体字、假名和姓名倒序可用',()=>{
  ctx.facultyOffices=read('faculty-offices.json');
  ctx.facultyUnlocated=read('faculty-unlocated.json');
  try {
    ctx.indexFaculty();
    for (const p of ctx.facultyUnlocated.filter(p=>p.deskId)) {
      const hit=ctx.findFaculty(p.name).find(r=>r.obj===p);
      assert.equal(hit.kind,'unlocated');
      assert.ok(!hit.building && hit.desk?.id===p.deskId && hit.desk.source[0]);
      assert.ok(ctx.deskSources(hit).includes(p.roster));
    }
    for (const q of ['松尾老师','松尾真太朗的办公室','まつおしんたろう','Shintaro Matsuo','松尾真太郎']) {
      const hit=ctx.searchAll(q).find(r=>r.obj?.id==='100017530');
      assert.equal(hit.kind,'unlocated',q);
      assert.equal(hit.desk.room,'E-A-328',q);
      assert.equal(hit.fuzzy,q==='松尾真太郎');
      assert.match(ctx.deskSources(hit),/post-laboratory\/380/);
    }
    assert.ok(!ctx.searchAll('松尾和典').some(r=>r.desk));
    for (const q of ['黒瀬武史','黒瀨武史','黑濑武史','Takefumi Kurose']) {
      const exact=ctx.searchAll(q).filter(r=>r.exact && r.kind==='faculty');
      assert.equal(exact.length,1,q);
      assert.equal(exact[0].obj.room,'A-334');
    }
    for (const lang of ['zh','ja','en','ko','hi','es','fr']) {
      const dict=vm.runInContext(`lang='${lang}'; I18N[lang]`,ctx);
      const hit=ctx.searchAll('高野和良')[0];
      assert.ok(dict.planMatch && ctx.facultyDetails(hit).includes(dict.planMatch));
      assert.ok(dict.inquiryOnly && ctx.deskAddress(ctx.searchAll('松尾真太朗')[0].desk).includes(dict.inquiryOnly));
    }
  } finally {
    ctx.facultyOffices=facultyFixtures; ctx.facultyUnlocated=unlocatedFixtures;
    ctx.indexFaculty(); vm.runInContext("lang='zh'",ctx);
  }
});

test('正式教师名单可逐条关联楼栋、显示来源并通过姓名查询',()=>{
  const people = read('faculty-offices.json');
  assert.ok(Array.isArray(people) && people.length > 0);
  ctx.facultyOffices = people;
  try {
    ctx.indexFaculty();
    for (const p of people) {
      const hit = ctx.findFaculty(p.name).find(r=>r.exact && r.obj===p);
      assert.ok(hit, p.id);
      assert.equal(String(hit.building.properties.id),p.buildingId);
      assert.match(ctx.facultySources(p),/href="https?:\/\//,p.id);
      for (const alias of p.aliases || []) {
        assert.ok(ctx.findFaculty(alias).some(r=>r.exact && r.obj===p),alias);
      }
    }
  } finally {
    ctx.facultyOffices = facultyFixtures;
    ctx.indexFaculty();
  }
});

test('正式未定位全校名录的全名索引保留每条校方档案',()=>{
  const people = read('faculty-unlocated.json');
  assert.ok(Array.isArray(people) && people.length>0);
  ctx.facultyUnlocated=people;
  try {
    ctx.indexFaculty();
    for (const p of people) {
      assert.ok(ctx.findFaculty(p.name).some(r=>r.obj===p && r.kind==='unlocated' && r.exact),p.id);
      assert.match(p.profile,/^https?:\/\//,p.id);
    }
  } finally {
    ctx.facultyUnlocated=unlocatedFixtures; ctx.indexFaculty();
  }
});
