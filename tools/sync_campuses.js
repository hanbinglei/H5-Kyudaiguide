// 从相邻的微信项目生成可公开的静态阅读副本。无需云开发凭据。
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const source=path.resolve(process.argv[2]||path.join(root,'../Kyudaiguide'));
const mini=name=>require(path.join(source,'miniprogram',name));
const {schools,groups}=mini('packageDirectory/catalog');
const titles=mini('data/reader-titles');
const {readingCopy,readerLink}=mini('data/guide-notes');
const bundled=mini('data/campus-articles'),extra=mini('data/campus-december');
const fp=mini('utils/article-version').fingerprintBlocks;
const reader=fs.readFileSync(path.join(source,'miniprogram/components/article-render/index.js'),'utf8');
const shortcuts=JSON.parse(reader.match(/const tasks=(\{[\s\S]*?\});/)[1]);
const questions=mini('utils/guide-questions'),targets=mini('utils/content-targets');
const articles=[],rows=[];
function original(campus,id){
  if(campus!=='ito'){
    const a=bundled.get(id);
    return {...a,blocks:extra.expand(a).blocks};
  }
  return require(['a','bc'].map(k=>path.join(source,'docs/content/priority-'+k+'-20261214',id+'.json')).find(f=>fs.existsSync(f)));
}
// 未在 H5 公开过的学期共享链接改用学校入口。
function publicLink(item){
  if(item.url?.includes('notepm.jp/sharing/')&&item.text.includes('行政指导与代办范围'))
    return {text:'九大国际学生中心 · 行政手续',url:'https://www.isc.kyushu-u.ac.jp/intlweb/student/visa'};
  return item;
}
function blocksFor(id,blocks){
  return blocks.flatMap(b=>{
    if(b.text?.includes('【筑紫食堂位置】'))return [{type:'paragraph',text:b.text.replace('见【筑紫食堂位置】','[筑紫食堂位置 · 校方地图](https://www.kyushu-u.ac.jp/f/65740/CHIKUSHI_Jp.pdf)')}];
    if(b.type==='collapse')return [{...b,blocks:blocksFor(id,b.blocks)}];
    if(b.type==='links')return [{...b,items:b.items.map(readerLink).map(publicLink)}];
    const copy=readingCopy(id,{...b,segments:[{content:b.text}]});
    const text=copy.readerText||copy.segments[0].readerText||copy.segments[0].content;
    const out=[text===b.text?b:{type:b.type,text}];
    if(text?.includes('防盗登记（800 円）')){
      out.push({type:'links',items:[{text:'福冈县防犯协会 · 登记费用及手续',url:'https://fukuboren.com/bicycle/faq/'}]});
      out.push({type:'notice',text:'伊都周边有同学可协助补胎、换内外胎、调刹车和上油。需要上门服务，可在微信小程序「交通」的自行车章节查看联系方式，事先确认价格与范围。'});
    }
    if(copy.note)out.push({type:'notice',text:copy.note[0]+' · '+copy.note[1]});
    if(copy.note||copy.sourceUrl)out.push({type:'links',items:[{text:copy.note?.[2]||'查看公告',url:copy.note?.[3]||copy.sourceUrl}]});
    return out;
  });
}
for(const [campus,list] of Object.entries(schools)){
  for(const [id,category,entries] of list){
    const a=original(campus,id),_id='campus-'+id;
    const blocks=blocksFor(id,a.blocks);
    const headings=blocks.filter(b=>['heading','subheading'].includes(b.type));
    assert.deepEqual(headings.map(b=>b.text),entries.map(e=>e[1]),id);
    const add=(key,raw,label,sec='',sub=false)=>rows.push({campus,id:_id,key,raw,label,sec,sub,category});
    if(category==='8')add('u','@intro','急救和中文就医口译电话');
    if(category==='12'&&['ito','chikushi'].includes(campus))add('v','@intro','急救、火警和报警电话');
    // 使用原题匹配带标题条件的题目，正文按阅读副本校验。
    const matched=questions.bind(targets.guide({_id:id,title:a.title,campusId:campus,blocks}));
    let group;
    headings.forEach((b,i)=>{
      const [key,raw]=entries[i];
      if(key)group=key;
      b.id='s-'+fp([raw]);
      b.text=titles[raw]||raw;
      add(group,raw,b.text,b.id,!key);
    });
    assert.equal(new Set(headings.map(b=>b.id)).size,headings.length);
    // 仅导出可在最终阅读副本中唯一定位的问题，省略后台判定和维护建议。
    const checks=matched.map(q=>({
      sec:rows.find(r=>r.id===_id&&r.raw===q.heading)?.sec||'',prompt:q.prompt
    }));
    // 旧版“当晚是否拿到钥匙”引用的经验段落已撤换，改问新版接待时间说明。
    if(id==='guide-entry'&&blocks[1]?.text?.includes('未确认就另备当晚住宿'))
      checks.unshift({sec:headings[0].id,prompt:'预计错过宿舍接待时间时，你知道要提前确认什么、如何安排当晚住宿吗？'});
    const quick=(shortcuts[id]||[]).map(([label,raw])=>{
      const target=rows.filter(r=>r.id===_id&&r.raw===raw);
      assert.equal(target.length,1,raw);
      return {label,sec:target[0].sec};
    });
    articles.push({_id,campus,category,title:a.title,summary:a.summary,updatedAt:'2026-12-26',blocks,checks,quick});
  }
}
const save=(f,data,prefix='')=>{
  const json=JSON.stringify(data);
  assert(!/cloud:\/\/|wxid_|openid|unionid|access_token|secretid|"wechat":/i.test(json),f);
  fs.writeFileSync(path.join(root,f),prefix+json+(prefix?';':'')+'\n');
};
const tasks=['certificate','residence','bank','scholarship'].map(id=>mini('utils/tasks').get(id)).map(({id,title,summary,intro,source,url,steps})=>({id,title,summary,intro,source,url,steps}));
const cal=mini('data/cunli');
const calendar={version:cal.version,sources:cal.sources,items:cal.items.filter(i=>i.id.startsWith('ito-'))};
save('guide/js/data-campuses.js',{groups,articles,rows,calendar,tasks},'window.CampusData=');
const food=mini('packageMap/utils/dining'),snapshot=mini('packageMap/data/dining');
const menus=food.all.map(shop=>{
  if(shop.links)return food.menu(snapshot,shop,'2026-12-14');
  const calendar={};
  for(const date of Object.keys(snapshot.hours[shop.id]||{})){
    const {schedule,closed,specials,groups,unknown}=food.menu(snapshot,shop,date);
    if(!unknown)calendar[date]={schedule,closed,specials,groups};
  }
  return {...shop,calendar};
});
const hours=mini('data/facility-hours');
save('guide/js/data-services.js',{menus,asOf:snapshot.asOf,pool:mini('packageMap/data/pool'),poolUrl:mini('packageMap/utils/pool').official,
  hours,holidays:mini('data/map-places').holidays},'window.CampusServices=');
// 同步纯计算逻辑，便于离线判断每日例外、复核期限与最后点单时刻。
const originalHours=fs.readFileSync(path.join(source,'miniprogram/utils/facility-hours.js'),'utf8').replaceAll('\r\n','\n');
const calc=originalHours.slice(originalHours.indexOf('const LAST_ORDER_NOTICE'),originalHours.indexOf('module.exports'));
assert(calc.includes('function evaluate(')&&!calc.includes('require('));
fs.writeFileSync(path.join(root,'guide/js/facility-hours.js'),
  '// 由 tools/sync_campuses.js 生成。\nwindow.evaluateFacility=(()=>{\nconst {hours:DATA,holidays}=window.CampusServices;\n'+calc+'return evaluate;\n})();\n');
const maps=mini('packageMap/utils/mapdata');
for(const c of Object.keys(schools).filter(k=>k!=='ito')){
  const {boundary,buildings,base,graph,fac,meta}=maps.forCampus(c);
  assert.equal(meta.campusId,c);
  save('h5-mvp/data/'+c+'.json',{boundary,buildings,base,graph,fac,meta});
}
save('h5-mvp/data/showa-newyear.json',mini('packageMap/data/showa-newyear'));
console.log({articles:articles.length,rows:rows.length,checks:articles.reduce((n,a)=>n+a.checks.length,0),hours:hours.entries.length,shops:menus.length});
