// 对公开快照进行离线回归，不依赖小程序源码。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {test}=require('node:test');
const read=f=>fs.readFileSync(f,'utf8');
const ctx=vm.createContext({window:{},document:{addEventListener(){}},URLSearchParams,location:{search:''}});
for(const f of ['data-campuses','data-services','facility-hours','render'])vm.runInContext(read('guide/js/'+f+'.js'),ctx);
const {CampusData:d,CampusServices:s,GuideRender:r,evaluateFacility}=ctx.window;
for(const [campus,count,sub] of [['ito',122,76],['hospital',54,21],['ohashi',49,21],['chikushi',53,21]]){
  test(campus+' · 目录与正文逐节对应',()=>{
    const articles=d.articles.filter(a=>a.campus===campus);
    const rows=d.rows.filter(a=>a.campus===campus);
    assert.equal(articles.length,12);
    assert.equal(new Set(articles.map(a=>a.category)).size,12);
    assert.equal(rows.filter(b=>b.sec&&!b.sub).length,count);
    assert.equal(rows.filter(b=>b.sub).length,sub);
    for(const a of articles){
      const html=r.renderBlocks(a.blocks,null);
      assert(!html.includes('[object Object]'));
      const links=rows.filter(x=>x.id===a._id&&x.sec);
      assert.equal(links.length,(html.match(/<h[23] /g)||[]).length);
      for(const row of links){
        assert.equal(html.split('data-blk="'+row.sec+'"').length,2,row.label);
        assert(a.blocks.some(b=>b.id===row.sec&&b.text===row.label));
      }
      for(const q of a.quick)assert(links.some(l=>l.sec===q.sec));
      for(const q of a.checks)assert(!q.sec||links.some(l=>l.sec===q.sec));
      if(a.category==='12')assert(html.includes('119')&&html.includes('110'));
    }
    if(campus!=='ito'){
      const pack=require('../h5-mvp/data/'+campus+'.json');
      assert.equal(pack.meta.campusId,campus);
      for(const [a,b,w] of pack.graph.edges)assert(pack.graph.nodes[a]&&pack.graph.nodes[b]&&w>0);
    }
  });
}
test('阅读修订、旧链和资料有效期',()=>{
  const text=id=>JSON.stringify(d.articles.find(a=>a._id==='campus-guide-'+id).blocks);
  assert.match(text('transport'),/防盗登记（800 円）/);
  assert.match(text('transport'),/3 月 31 日停售/);
  assert.match(text('housing'),/新赴日国费生在 4 月/);
  assert.match(text('life'),/2027 年 1 月起调整/);
  assert.doesNotMatch(JSON.stringify(d),/通常也能先拿钥匙入住|防盗登记（600 円）|shokudoubu\.html|wxid_|cloud:\/\//);
  assert.equal(d.articles.flatMap(a=>a.quick).length,42);
  assert.equal(d.articles.flatMap(a=>a.checks).length,114);
  assert.equal(s.hours.entries.length,48);
  for(const e of s.hours.entries)assert(evaluateFacility(e,Date.parse('2030-03-01')).expired,e.id);
  assert.equal(s.menus.length,12);
  assert.equal(s.pool.months.find(m=>m.month==='2026-12').days[29],'closed');
  assert.equal(d.tasks.length,4);
  assert.equal(d.calendar.items.length,9);
});
test('昭和特别表按方向和站名逐班核对，不外推到其他服务日和其他线路',()=>{
  const html=read('h5-mvp/app.html');
  vm.runInContext(read('h5-mvp/js/campuses.js')+'\nthis.special=ShowaSpecial;',ctx);
  vm.runInContext(html.slice(html.indexOf('function stationBoard('),html.indexOf('function scheduledVehicles(')),ctx);
  const data=require('../h5-mvp/data/showa-newyear.json');
  const lines=require('../h5-mvp/data/bus-schedule.json').lines;
  const {routes}=require('../h5-mvp/data/bus-routes.json');
  ctx.special.init(data);
  let trips=0,calls=0;
  for(const dir of ['campus','town'])for(const [code,stops] of data[dir]){
    trips++;
    const id=(code.startsWith('1')?'shusenji':'yokohama-nishi')+'-'+dir;
    const line=lines.find(l=>l.id===id);
    for(const [name,at] of stops.slice(0,-1)){
      calls++;
      for(const iso of ['2026-12-30','2027-01-03']){
        const b=ctx.stationBoard(routes,[line],name,{iso,min:at},[{iso,dayType:'weekday',shift:0}],()=>id);
        assert(b.special&&b[dir].some(x=>x.code===code&&x.at===at&&x.dest===stops.at(-1)[0]),id+' '+name+' '+at);
      }
    }
  }
  assert.equal(trips,65);
  assert.equal(calls,1083);
  for(const iso of ['2026-12-29','2027-01-04','2027-12-30'])assert.equal(ctx.special.rows(lines[0],'九大学研都市駅',iso),null);
  for(const l of lines.slice(6))assert.equal(ctx.special.rows(l,'九大学研都市駅','2026-12-31'),null);
  assert.equal(ctx.special.rows(lines[0],'九大学研都市駅','2026-12-31').length,0);
  assert(ctx.special.rows(lines.find(l=>l.id==='shusenji-campus'),'九大学研都市駅','2026-12-31').some(t=>t.at===1370&&t.code==='1H'));
});
