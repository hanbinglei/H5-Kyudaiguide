// 其他校区只使用本校区的底图、路网和设施，伊都专用数据不回退。
const CampusMaps=(()=>{
  const names={ito:'伊都 · Ito',hospital:'病院 · Hospital',ohashi:'大橋 · Ohashi',chikushi:'筑紫 · Chikushi'};
  const params=new URLSearchParams(location.search);
  const key=params.get('campus');
  const id=Object.hasOwn(names,key)?key:'ito';
  const ito=id==='ito';
  function picker(){
    if(window.parent!==window)return;
    const el=document.createElement('select');
    el.setAttribute('aria-label','校区 / Campus');
    el.id='map-campus';
    el.style.cssText='position:fixed;bottom:27px;left:10px;z-index:950;max-width:138px;color:#492038;background:white;border:1px solid #dbcdd1;padding:7px;border-radius:9px';
    for(const [k,name] of Object.entries(names))el.add(new Option(name,k,false,k===id));
    el.onchange=()=>{
      const url=new URL(location.href);url.searchParams.set('campus',el.value);
      for(const k of ['q','focus','model','view','lat','lon'])url.searchParams.delete(k);
      location.assign(url);
    };
    document.body.append(el);
  }
  function convert(pack){
    if(pack.meta.campusId!==id)throw Error('校区数据不一致');
    const ann={};
    const features=pack.buildings.map(b=>{
      if(b.n||b.label||b.ja)ann[b.i]={name_zh:b.label||b.n,name_ja:b.ja||b.n,name_en:b.en,
        aliases:b.al||[],cat:b.cat,tier:1,num:b.officialNumber,note:b.annotationNote,source:b.officialSource};
      return {type:'Feature',properties:{id:b.i,name:b.n||'',name_ja:b.ja||'',name_en:b.en||''},
        geometry:{type:'Polygon',coordinates:[b.p,...(b.h||[])]}};
    });
    const base=Object.entries(pack.base).flatMap(([layer,rows])=>rows.map(row=>({
      type:'Feature',properties:{_layer:layer,highway:row.h||'',natural:layer==='water'?'water':''},
      geometry:(row.p||row).map(([lon,lat])=>({lon,lat}))
    })));
    const facilities=pack.fac.map(f=>({id:f.id,type:f.t,lon:f.c[0],lat:f.c[1],name:f.n,
      name_ja:f.ja,name_zh:f.zh||f.n,name_en:f.en,aliases:f.al,building:f.bid,floor:f.fl,
      checked:f.checked,sources:f.src,notes:{zh:f.note||''}}));
    return {'osm-buildings':{type:'FeatureCollection',features},'annotations-claude':ann,
      'route-graph':pack.graph,facilities,basemap:{type:'FeatureCollection',features:base},
      'campus-boundary':{features:[{geometry:{type:'MultiPolygon',coordinates:pack.boundary.map(p=>[p])}}]}};
  }
  function service(osmId,facility,ann){
    const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
    const link=(s)=>s&&/^https?:\/\//.test(s.url)?'<a target="_blank" rel="noopener" href="'+esc(s.url)+'">'+esc(s.label||s.name)+' ↗</a>':'';
    const today=new Date(Date.now()+32400000).toISOString().slice(0,10);
    const match=(bs,fs)=>bs?.includes(String(osmId))||(facility&&fs?.includes(facility.id));
    const data=window.CampusServices;
    if(!data)return '';
    let html=esc(ann?.note)+link(ann?.source);
    for(const m of data.menus.filter(m=>m.campus===id&&match([m.bid],[m.fid]))){
      const day=m.calendar?.[today];
      html+='<div>'+esc(m.name)+' · '+esc(day?.schedule||'时间待确认')+'</div>';
    }
    if(ito&&facility?.id==='indoor-gym-pool'){
      const slot=data.pool.months.find(m=>m.month===today.slice(0,7))?.days[Number(today.slice(8))-1];
      html+=esc(today+' · '+(slot==='closed'?'休馆':slot||'未收录'))+' '+link({name:'泳池公告',url:data.poolUrl});
    }
    for(const h of data.hours.entries.filter(h=>(h.campusId||'ito')===id&&match(h.buildings,h.facilities))){
      const info=window.evaluateFacility(h,Date.now());
      html+='<details><summary>'+esc(h.name)+' · '+esc(info.status)+'</summary>'+
        esc(info.lines.map(s=>s.time).join(' / '))+' '+esc(info.note)+' '+info.sources.map(link).join(' ')+'</details>';
    }
    return html?'<div style="max-height:140px;overflow:auto;font-size:12px;line-height:1.7">'+html+'</div>':'';
  }
  return {id,ito,convert,picker,service};
})();

// 只在公告覆盖的服务日覆盖指定线路。终点不计发车，保留区间车的实际目的地。
const ShowaSpecial=(()=>{
  const index=new Map();
  const normalize=s=>s.replace(/（(?:福岡県|福岡市|福岡市西区|バス)）$/,'');
  function init(data){
    index.clear();
    if(!data)return;
    for(const dir of ['campus','town'])for(const [code,stops] of data[dir]){
      const id=(code[0]==='1'?'shusenji':'yokohama-nishi')+'-'+dir;
      for(const [name,at] of stops.slice(0,-1)){
        const key=id+'@'+normalize(name);
        if(!index.has(key))index.set(key,[]);
        index.get(key).push({at,code,dest:stops.at(-1)[0]});
      }
    }
  }
  function rows(line,name,iso){
    if(!index.size||iso<'2026-12-30'||iso>'2027-01-03'||!/^(gakuen|shusenji|yokohama-nishi)-(campus|town)$/.test(line.id))return null;
    return index.get(line.id+'@'+normalize(name))||[];
  }
  function apply(board,dir,line,trips,t){
    if(!board.special){
      board.special=true;
      board.sources.unshift({label:'昭和 12/30–1/3',url:'https://www.showa-bus.jp/2026/12/17/newyear_202526/'},
        {label:'PDF',url:'https://www.showa-bus.jp/wp-content/uploads/2026/12/3_14_kyudai_newyearholidayseason2_20261230-.pdf'});
    }
    for(const x of trips){
      board.listed[dir]=true;
      if(!board[dir+'Dest'].includes(x.dest))board[dir+'Dest'].push(x.dest);
      if(x.at>=t.min)board[dir].push({...x,line});
    }
  }
  return {init,rows,apply};
})();
