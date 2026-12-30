// 伊都直接使用独立站。仅在同源时调用已加载页面的公开接口，本地预览也能通过 URL 打开。
window.GuideMap=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  let frame=$('mapFrame');
  const picker=$('mapSchool'), mode=$('mapVersion'), external=$('mapExternal');
  const guide=window.GuideI18N;
  // 上一版离线缓存可能把旧脚本配给新页面。只在旧地图入口等待更新时重新载入。
  if(!Campus.schools&&navigator.serviceWorker?.controller){
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(/^#map(?:\?|$)/.test(location.hash))location.reload();
    },{once:true});
  }
  const maps={
    zh:['另页打开','备用地图','返回独立地图','跨年巴士 · 备用地图','地图加载失败，请重试或另页打开。','重试'],
    ja:['別画面で開く','予備の地図','通常の地図へ','年末年始バス · 予備の地図','地図を読み込めません。再試行するか別画面で開いてください。','再試行'],
    en:['Open map','Backup map','Main map','Holiday buses · Backup','Map unavailable. Retry or open in a new tab.','Retry'],
    ko:['새 탭에서 열기','예비 지도','기본 지도','연말연시 버스 · 예비 지도','지도를 불러올 수 없습니다. 다시 시도하거나 새 탭에서 여세요.','다시 시도'],
    es:['Abrir aparte','Mapa alternativo','Mapa principal','Bus festivo · Alternativo','No se cargó el mapa. Vuelve a intentarlo o ábrelo en otra pestaña.','Reintentar']
  };
  let school='',backup=false,pending=null,last={},language='',timer,attempt=0;
  const standalone=()=>school==='ito'&&!backup;
  const words=()=>maps[guide.getLang()]||maps.en;
  function address(){
    const url=new URL(standalone()?frame.dataset.itoSrc:frame.dataset.src,document.baseURI);
    if(!standalone())url.searchParams.set('campus',school);
    url.searchParams.set('lang',language||guide.getLang());
    for(const [key,value] of Object.entries(last))if(value)url.searchParams.set(key,value);
    return url;
  }
  function relabel(){
    const w=words();
    const today=new Date(Date.now()+32400000).toISOString().slice(0,10);
    const holiday=today>='2026-12-30'&&today<='2027-01-03';
    picker.hidden=!Campus.schools;
    if(Campus.schools){
      picker.replaceChildren(...Campus.schools().map(([value,label])=>new Option(label,value,false,value===school)));
      picker.setAttribute('aria-label',Campus.schoolLabel());
    }
    mode.hidden=school!=='ito';
    mode.textContent=backup?w[2]:holiday?w[3]:w[1];
    mode.setAttribute('aria-pressed',String(backup));
    external.textContent=w[0]+' ↗';
    // 切回地图或译文加载完成也会刷新工具栏，保留当前路线的分享链接。
    updateExternal();
    $('mapFailureText').textContent=w[4];
    $('mapRetry').textContent=w[5];
    frame.title=Campus.name()+' · '+guide.t('mapTitle');
  }
  // 切换校区时丢弃旧子页面，避免 about:blank 的异步导航覆盖新地址。
  function detach(){
    if(!frame.hasAttribute('src'))return;
    const next=frame.cloneNode(false);
    next.removeAttribute('src');
    frame.replaceWith(next);
    frame=next;
  }
  function reset(){
    clearTimeout(timer);attempt++;
    detach();
    $('mapFailure').hidden=true;
    last={};pending=null;language=guide.getLang();
  }
  function select(){
    if(school!==Campus.school()){
      school=Campus.school();backup=false;reset();
    }
    relabel();
  }
  function load(){
    clearTimeout(timer);
    const serial=++attempt;
    detach();
    $('mapFailure').hidden=true;
    let ready=false;
    const fail=()=>{
      if(serial!==attempt||ready)return;
      $('mapFailure').hidden=false;
    };
    frame.onload=()=>{
      if(serial!==attempt||!frame.hasAttribute('src'))return;
      // 跨域预览不能读子页面。线上两站同源，可进一步验证脚本和核心地点数据。
      let doc;
      try{doc=frame.contentDocument}catch{}
      if(doc?.URL==='about:blank')return;
      if(!doc){
        if(address().origin===location.origin)fail();
        else {ready=true;clearTimeout(timer)}
        return;
      }
      const win=frame.contentWindow;
      const sel=doc.querySelector('#langswitch');
      if(!sel||typeof win.searchCampusMap!=='function'){fail();return}
      win.setMapLanguage?.(language);
      sel.addEventListener('change',()=>{
        if(serial!==attempt)return;
        language=sel.value;
        // 地图额外提供的语言仅留在地图中，避免把指南切换成不支持的语言。
        if(guide.LANGS.includes(language)&&language!==guide.getLang()){
          $('langSwitch').value=language;
          $('langSwitch').dispatchEvent(new Event('change'));
        }
        relabel();
      });
      const loading=doc.querySelector('#dataload');
      const deadline=Date.now()+25000;
      function inspect(){
        if(serial!==attempt||ready)return;
        if(loading?.classList.contains('failed')){fail();return}
        if(!loading?.isConnected||loading.classList.contains('gone')){
          ready=true;clearTimeout(timer);$('mapFailure').hidden=true;
        }else if(Date.now()>deadline)fail();
        else timer=setTimeout(inspect,250);
      }
      clearTimeout(timer);inspect();
    };
    frame.onerror=fail;
    timer=setTimeout(fail,25000);
    frame.src=address().href;
    relabel();
  }
  function mount(){
    select();
    const request=pending;pending=null;
    if(request)last=request;
    if(!frame.hasAttribute('src')){load();return}
    if(!request)return;
    // 再次检索时尽可能保留已设定的起点、终点和当前视角。
    try{
      if(request.q&&frame.contentWindow.searchCampusMap?.(request.q)){
        external.href=address().href;
        return;
      }
    }catch{}
    load();
  }
  function setLanguage(){
    const next=guide.getLang();
    if(next===language){relabel();return}
    language=next;relabel();
    if(!frame.hasAttribute('src'))return;
    try{
      if(frame.contentWindow.setMapLanguage){frame.contentWindow.setMapLanguage(next);return}
    }catch{}
    load();
  }
  function updateExternal(){
    const url=address();
    try{
      const live=new URL(frame.contentWindow.location.href);
      if(live.origin===url.origin&&live.pathname===url.pathname){
        if(live.searchParams.has('place')||live.searchParams.has('from')&&live.searchParams.has('to')){
          url.searchParams.delete('q');url.searchParams.delete('focus');
          for(const key of ['place','from','to','via'])if(live.searchParams.has(key))url.searchParams.set(key,live.searchParams.get(key));
        }else{
          const q=frame.contentDocument.querySelector('#q')?.value.trim();
          if(q){url.searchParams.delete('focus');url.searchParams.set('q',q)}
        }
      }
    }catch{}
    external.href=url.href;
  }
  // 与独立地图的 osm-buildings.geojson 对应。只标文章明确提及的楼栋，不能拿楼栋代替同名车站。
  const dorms=[['10012235370','D1'],['10012235371','D2'],['10012235369','D3'],['772304639','伊都協奏館']];
  const central=['770575330','中央図書館'],sand=['166556363','Big Sand'];
  const buildings={
    'guide-entry':dorms,'guide-housing':dorms,
    'guide-academic':[central,['166554943','理系図書館'],sand],
    'guide-newcomer':[['617112195','椎木講堂'],central],
    'guide-firstmonth':[sand]
  };
  function articleLinks(art,header,open){
    if(Campus.school()!=='ito')return;
    const places=buildings[art._id.replace(/^campus-/,'')];
    if(!places)return;
    const row=document.createElement('div');
    row.className='article-map-links';
    row.textContent=guide.t('mapTitle');
    for(const [focus,label] of places){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.dataset.focus=focus;
      button.onclick=()=>open({focus});
      row.append(button);
    }
    header.append(row);
  }
  function init(changeCampus){
    select();
    picker.onchange=()=>{changeCampus(picker.value);mount()};
    mode.onclick=()=>{backup=!backup;load()};
    $('mapRetry').onclick=load;
    external.onfocus=external.onpointerdown=external.onclick=updateExternal;
  }
  return {init,select,mount,setLanguage,articleLinks,request:target=>{select();pending=target}};
})();
