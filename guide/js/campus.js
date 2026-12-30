// 校区、办事目录和生活服务共用一份选择。所有个人勾选只保存在本机。
window.Campus=(()=>{
'use strict';
const $=id=>document.getElementById(id);
const data=window.CampusData,services=window.CampusServices;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words={
  zh:['伊都','病院','大桥','筑紫','按事查找','食堂菜单','设施时间','办事清单','校区','最新中文指南','地图','泳池','显示全部','报警','急救・火警','福冈急救咨询'],
  ja:['伊都','病院','大橋','筑紫','目的別','学食','利用時間','手続き','キャンパス','最新版（中国語）','地図','プール','すべて','警察','救急・火事','福岡の救急相談'],
  en:['Ito','Hospital','Ohashi','Chikushi','By task','Dining','Hours','Checklist','Campus','Latest guide in Chinese','Map','Pool','View all','Police','Ambulance / fire','Fukuoka medical advice'],
  es:['Ito','Hospital','Ohashi','Chikushi','Por tema','Comedor','Horarios','Tareas','Campus','Última guía en chino','Mapa','Piscina','Ver todo','Policía','Ambulancia / bomberos','Consulta médica en Fukuoka'],
  ko:['이토','병원','오하시','지쿠시','주제별','학식','이용 시간','할 일','캠퍼스','최신 중국어 가이드','지도','수영장','전체','경찰','구급・화재','후쿠오카 응급 상담']
};
const keys=['ito','hospital','ohashi','chikushi'];
const lang=()=>GuideI18N.getLang(),w=i=>(words[lang()]||words.en)[i];
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
function save(k,v){try{localStorage.setItem(k,v)}catch{return false}return true}
const initial=new URLSearchParams(location.search).get('campus')||get('kg_school');
let school=keys.includes(initial)?initial:'ito',panel='',group=0,filter='',date=today();
function today(){return new Date(Date.now()+32400000).toISOString().slice(0,10)}
function select(id){
  if(!keys.includes(id))return;
  school=id;save('kg_school',id);panel='';group=0;filter='';
  const url=new URL(location.href);
  if(url.searchParams.has('campus')){url.searchParams.set('campus',id);history.replaceState(null,'',url)}
  const f=$('mapFrame');
  const src=new URL(f.dataset.src,document.baseURI);src.searchParams.set('campus',id);
  if(f.src&&new URL(f.src).searchParams.get('campus')!==id)f.removeAttribute('src');
  f.dataset.src=src.href;
}
function articles(){return data.articles.filter(a=>a.campus===school)}
function active(base){
  const list=articles();
  if(school!=='ito')return list;
  return lang()==='zh'?list.concat(base.filter(a=>Number(a.category)>12)):base;
}
const link=(url,text)=>/^https?:\/\//.test(url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(text)+' ↗</a>':'';
const button=(action,id,label,selected)=>'<button type="button" data-'+action+'="'+esc(id)+'" aria-pressed="'+!!selected+'">'+esc(label)+'</button>';
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·•、？?，,（）()｜|–-]/g,'');
const synonyms=['自行车保险 单车保险 自転車保険','防盗登记 防犯登録 买自行车','续签 续在留 在留更新 在留期限','学生卡 学生证','校网 校园网 wifi','省钱 优惠','学费减免 授業料免除','搬家 改地址 改住址','自行车 单车','报警 警察 110','急救 救护车 119','兼职 打工','手机卡 sim','校邮 学校邮箱','健身 训练室'].map(s=>s.split(' '));
function directory(q=''){
  const needle=norm(q),terms=synonyms.find(s=>s.includes(needle))||[needle];
  const matches=text=>terms.some(t=>norm(text).includes(t));
  const rows=data.rows.filter(r=>r.campus===school);
  return data.groups.map(([name,labels],i)=>{
    if(!needle&&group!==i)return '';
    return Object.entries(labels).map(([key,title])=>{
      if(!needle&&filter&&key!==filter)return '';
      const list=rows.filter(r=>r.key===key&&((!r.sub&&(!needle||matches(title+name)))||
        (needle&&matches(r.label+' '+r.raw+' '+(r.label.includes('自行车')?'自行车保险':'')))));
      if(!list.length)return '';
      return '<h4>'+esc(title)+'</h4>'+list.map(r=>'<a class="cp-row" href="#article/'+r.id+(r.sec?'?sec='+r.sec:'')+'"><span>'+esc(r.label)+'</span><small>'+esc(GuideI18N.catName(r.category))+' ›</small></a>').join('');
    }).join('');
  }).join('');
}
function directoryPanel(){
  const labels=data.groups[group][1];
  return '<div class="cp-groups">'+data.groups.map(([name],i)=>button('group',i,name,group===i)).join('')+'</div>'+
    '<div class="cp-filters">'+Object.entries(labels).filter(([key])=>data.rows.some(r=>r.campus===school&&r.key===key)).map(([key,v])=>button('filter',key,v,key===filter)).join('')+'</div>'+directory();
}
function emergency(q){
  if(!/^(?:110|119|#?7119|0924710099|报警|警察|火警|火灾|消防|救护车|急救|救急|救急車|火事|救命|紧急|应急|緊急|求助|急救咨询|急病咨询|emergency|ambulance|police|fire)(?:电话|号码|連絡先|電話|求助|联系|联系方式|联系人|打几号|打什么电话|是多少)?$/.test(norm(q)))return '';
  return '<aside class="cp-emergency"><a href="tel:119">'+w(14)+' <b>119</b></a><a href="tel:110">'+w(13)+' <b>110</b></a><a href="tel:%237119">'+w(15)+' <b>#7119</b> · 24h</a><a href="tel:0924710099">092-471-0099</a>'+link('https://www.pref.fukuoka.lg.jp/contents/fukuokaqq.html','福岡県')+'</aside>';
}
const dateField=()=>'<div class="cp-date"><input type="date" aria-label="JST" value="'+date+'"> JST '+button('today','',today(),today()===date)+'</div>';
const coop='https://www.coop.kyushu-u.ac.jp/';
function dining(){
  const shops=services.menus.filter(m=>m.campus===school);
  return dateField()+'<p>菜单快照 · '+new Date(services.asOf+32400000).toISOString().slice(0,10)+'　'+link(coop+'menu-monthly/','生协月菜单')+'　'+link(coop+'schedule/','营业日历')+'</p>'+
    (shops.length?'':'<p>本校区暂无菜单。可查「设施时间」中的校区食堂及出处。</p>')+shops.map(shop=>{
      const day=shop.calendar?.[date],ref=shop.reference;
      const groups=ref?(date<='2027-03-15'?shop.groups:[]):day?.groups||[];
      const food=(day?.specials||[]).map(s=>({title:s.label,items:s.dishes})).concat(groups);
      const lines=food.map(g=>'<h4>'+esc(g.title)+'</h4>'+g.items.map(d=>'<div class="cp-row"><span>'+esc(d.value)+'<small> '+esc(d.zh)+'</small></span>'+esc(d.price)+'</div>').join('')).join('');
      return '<details><summary>'+esc(shop.name)+' · '+esc(ref?'参考菜单':day?.schedule||'当日未收录')+'</summary>'+esc(shop.zone)+
        (ref?'<p>常设资料，不代表当日供应。'+esc(shop.note)+'</p>':'')+(lines||'<p>'+(day?.closed?'休业':'请查店方当日公告')+'</p>')+
        (shop.links||[]).map(([t,u])=>link(u,t)).join(' ')+button('map',shop.bid||shop.name,w(10))+'</details>';
    }).join('');
}
function hours(){
  const pool=school==='ito'?services.pool.months.find(m=>m.month===date.slice(0,7)):null;
  const slot=pool?.days[Number(date.slice(8))-1];
  const now=date===today()?Date.now():Date.parse(date+'T12:00:00+09:00');
  return dateField()+(school==='ito'?'<p><strong>'+w(11)+' · '+esc(slot==='closed'?'休馆':slot||'未收录')+'</strong>　'+link(services.poolUrl,'体育设施')+'</p>':'')+
    '<p>日本时间 · 临时变更请查原公告。'+link(coop+'schedule/','生协营业日历')+'</p>'+
    services.hours.entries.filter(h=>(h.campusId||'ito')===school).map(h=>{
      const info=evaluateFacility(h,now);
      const spans=info.lines.map(s=>[s.time,s.cutoff,s.close].filter(Boolean).join(' ')).join(' / ');
      const status=date===today()||!spans?info.status:spans;
      return '<details><summary>'+esc(h.name)+'<small> · '+esc(status)+'</small></summary><p>'+esc(info.period)+' · '+esc(info.checked)+'</p>'+
        '<p>'+esc(spans||info.fallback)+'</p><p style="white-space:pre-line">'+esc(info.regularText)+'</p>'+
        '<p>'+esc(info.note)+'</p>'+info.sources.map(s=>link(s.url,s.name)).join(' ')+
        (h.buildings?.length?button('map',h.buildings[0],w(10)):'')+'</details>';
    }).join('');
}
function tasks(){
  return '<p>仅保存在当前浏览器 · '+w(keys.indexOf(school))+'</p>'+data.tasks.map(t=>{
    const a=articles().find(a=>a.category===({certificate:'6',residence:'2',bank:'4',scholarship:'6'})[t.id]);
    return '<h4>'+esc(t.title)+'</h4><p>'+esc(t.intro||t.summary)+'</p>'+t.steps.map(([id,s])=>{
      const key='kg_task_'+school+'_'+t.id+'_'+id;
      return '<label><input type="checkbox" data-task="'+key+'" '+(get(key)==='1'?'checked':'')+'>'+esc(s)+'</label>';
    }).join('')+link(t.url,t.source)+' <a href="#article/'+a._id+'">'+esc(a.title)+' ›</a>';
  }).join('');
}
function render(search=''){
  const el=$('campusTools');
  const screens={4:directoryPanel,5:dining,6:hours,7:tasks};
  const rows=search?directory(search):'';
  const extra=search?emergency(search)+(rows?'<details open><summary>'+w(4)+'</summary>'+rows+'</details>':''):panel?screens[panel]():'';
  el.innerHTML='<div class="cp-tabs" role="group" aria-label="'+w(8)+'">'+keys.map((k,i)=>button('school',k,w(i),k===school)).join('')+'</div>'+
    '<div class="cp-actions">'+[4,5,6,7].map(i=>button('panel',i,w(i),!search&&panel===String(i))).join('')+'</div>'+
    (extra?'<section class="cp-box" lang="zh">'+(lang()==='zh'?'':'<small>'+w(9)+'</small>')+extra+'</section>':'');
}
function init(refresh,openMap){
  select(school);
  const root=$('campusTools');
  root.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if(d.school){select(d.school);refresh();return}
    if(d.map){openMap(d.map);return}
    if(d.panel){panel=panel===d.panel&&!$('searchInput').value?'':d.panel;$('searchInput').value='';refresh();return}
    if(d.group){group=+d.group;filter=''}
    if(d.filter)filter=filter===d.filter?'':d.filter;
    if('today' in d)date=today();
    render();
  };
  root.onchange=e=>{
    const el=e.target;
    if(el.type==='date'&&el.value){date=el.value;render()}
    if(el.dataset.task&&!save(el.dataset.task,el.checked?'1':'0'))el.parentNode.append(' · 无法保存');
  };
}
let toTop=false;
function takeTop(){const result=toTop;toTop=false;return result}
function showDining(){
  toTop=true;
  panel='5';$('searchInput').value='';date=today();
  location.hash='guide';

}
function supplement(art){
  const latest=data.articles.find(a=>a._id==='campus-'+art._id);
  if(latest)return '<a class="cp-latest" href="#article/'+latest._id+'">'+w(9)+' · 2026-12-26 ›</a>';
  const translated=art.campus==='ito'&&lang()!=='zh'
    ?'<a class="cp-latest" href="#article/'+art._id.slice(7)+'">'+esc(GuideI18N.UI[lang()].self)+' · '+esc(GuideI18N.catName(art.category))+' ›</a>':'';
  const quick=art.quick?.length?'<div class="cp-quick">'+art.quick.map(t=>'<a href="#article/'+art._id+'?sec='+t.sec+'">'+esc(t.label)+'</a>').join('')+'</div>':'';
  if(!art.checks?.length)return translated+quick;
  return translated+quick+'<details class="cp-review"><summary>帮忙核对 · '+art.checks.length+'</summary><p>选择问题可回看原节。有出入可点「纠错」补充说明，网页不会自动提交答案。</p>'+
    art.checks.map((q,i)=>'<div class="cp-row"><a href="#article/'+art._id+'?sec='+q.sec+'">'+esc(q.prompt)+' ›</a><button type="button" data-review="'+i+'">纠错</button></div>').join('')+'</details>';
}
// 旧版深链及翻译保持可用，中文时间线优先指向核对后的章节。
const targets={
  '92d7fe':'s-b66e1472b-17','0785ee':'s-bf799f4a1-20','72f94d':'s-b2041626f-13',
  '9bc5f2':'s-ba6ec8cb8-13','8e952c':'s-bc35e09b4-16','9fb1a4':'s-b9d10aa1f-18',
  '57ee3f':'s-bb273b6ff-11','a955e0':'s-b879590b2-14','397485':'s-bc0d03360-14',
  '1240ad':'s-b0affd9c6-19','d27e01':'s-b016e8d00-17','40a340':'s-b40bc93a0-19',
  m7card0:'s-b7d4faa7e-16'
};
function newcomer(it){
  const sec=targets[it.sec];
  if(lang()==='zh'&&sec&&data.rows.some(r=>r.id==='campus-'+it.ref&&r.sec===sec))
    return '#article/campus-'+it.ref+'?sec='+sec;
  return '#article/'+encodeURIComponent(it.ref)+(it.sec?'?sec='+encodeURIComponent(it.sec):'');
}
const events={
  'ito-origami-2509':['Student origami exhibition','학생 종이접기 전시','Exposición de origami estudiantil'],
  'ito-qir-2506':['QIR 20th anniversary exhibition','QIR 20주년 전시','Exposición del 20.º aniversario de QIR'],
  'ito-isred-2489':['International Symposium on Social Robots and Ethical Design','사회 로봇과 윤리적 설계 국제 심포지엄','Simposio sobre robots sociales y diseño ético'],
  'ito-qst-2493':['Qst Lounge #9 · Traces in a rock layer','Qst Lounge #9 · 지층에 남은 흔적','Qst Lounge n.º 9 · Huellas en un estrato'],
  'ito-agri-2500':['Smart agriculture symposium','스마트 농업 심포지엄','Simposio de agricultura inteligente'],
  'ito-eu-2508':['Jean Monnet symposium · EU autonomy','장 모네 심포지엄 · EU의 자율성','Simposio Jean Monnet · Autonomía de la UE'],
  'ito-imi-2498':['Mathematics for Innovation admissions briefing','수리혁신 대학원 입학 설명회','Sesión de admisión de Matemáticas para la Innovación']
};
function eventName(it,l){
  const names=it.id?.startsWith('ito-gallery-talk-')?['Autumn exhibition gallery talk','가을 전시 해설','Visita guiada a la exposición de otoño']:events[it.id];
  return names?.[['en','ko','es'].indexOf(l)];
}
return {init,render,select,active,articles,supplement,showDining,takeTop,newcomer,eventName,school:()=>school,name:()=>w(keys.indexOf(school))};
})();
