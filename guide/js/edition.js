// 四校区统一使用当前中文阅读副本。按语言加载与本批正文配套的译文，保留区块 ID。
window.GuideEdition=(()=>{
  'use strict';
  const {specials}=window.GuidePublic,loaded={},loading={};
  // 旧版离线缓存不认识社区路由。仅在旧页面没有渲染入口且缓存已换代时刷新一次。
  if(navigator.serviceWorker?.controller){
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(location.hash==='#community'&&!document.querySelector('.qa-panel'))location.reload();
    },{once:true});
  }
  const version=new URL(document.currentScript.src).searchParams.get('v')||'';
  for(const a of specials){
    const prev=window.ARTICLES.find(b=>b._id===a._id);
    if(prev)Object.assign(prev,a);
    else window.ARTICLES.push({...a,category:'14',isPinned:true,pinOrder:30});
    delete window.ARTICLES_I18N[a._id];
  }
  const updated=[...CampusData.articles,...specials];
  for(const a of updated){
    let n=0;
    function assign(b){
      if(!b.id)b.id='reader-'+n;
      n++;(b.blocks||[]).forEach(assign);
    }
    a.blocks.forEach(assign);
  }
  // 同题名优先匹配。改题后只能用已核对的章序，已撤换的小节回到新版篇首。
  const oldSections={
    entry:{5:7,6:8,11:0,12:1},residence:{0:2,1:0,4:5,10:11,13:14},
    housing:{0:2,1:3,3:0,4:5,11:12,12:13},bank:{0:1,4:5},phone:{0:1,8:6,9:0},
    academic:{1:2,8:9,10:11},parttime:{0:0,1:1,2:2},medical:{0:1,1:2,2:3,3:0,4:0,5:0,6:0,7:0,8:0},
    transport:{0:6,1:3,4:5,8:4},life:{0:13,1:0,7:3,10:12,11:5,12:0,13:13,14:14},
    shopping:{0:2,6:11,8:10,10:12,11:1},emergency:{0:0,2:2,3:2,6:5,7:3,8:6}
  };
  function resolve(art,sec,heading){
    const id='campus-'+art._id;
    const latest=CampusData.articles.find(a=>a._id===id);
    if(!latest)return {art,sec,heading};
    const rows=CampusData.rows.filter(r=>r.id===id&&r.sec);
    const b=art.blocks.find(b=>sec?b.id===sec:heading&&b.text===heading);
    let row=rows.find(r=>r.sec===sec||(b&&r.raw===b.text));
    if(!row&&b?.type==='heading'){
      const index=art.blocks.filter(t=>t.type==='heading').indexOf(b);
      const next=oldSections[art._id.replace('guide-','')]?.[index];
      row=rows.filter(r=>!r.sub)[next];
    }
    return {art:latest,sec:row?.sec||'',heading};
  }
  const current=()=>GuideI18N.getLang();
  function install(lang,{body,nav,glossary}){
    const table=window.ARTICLES_BODY_I18N||={};
    for(const [id,blocks] of Object.entries(body))(table[id]||={})[lang]=blocks;
    for(const [id,fields] of Object.entries(nav)){
      const row=window.ARTICLES_I18N[id]||={};
      for(const [key,val] of Object.entries(fields))(row[key]||={})[lang]=val;
    }
    loaded[lang]=glossary;
  }
  function load(callback){
    const lang=current();
    if(lang==='zh'||loaded[lang])return callback(false);
    if(loading[lang]){loading[lang].push(callback);return}
    loading[lang]=[callback];
    const script=document.createElement('script');
    script.src='js/reader-'+lang+'.js?v='+encodeURIComponent(version);
    script.onload=script.onerror=()=>{
      const jobs=loading[lang];delete loading[lang];
      if(lang===current())for(const job of jobs)job(!!loaded[lang]);
      script.remove();
    };
    document.head.appendChild(script);
  }
  function term(s){return loaded[current()]?.[s]||s}
  const note={
    en:'Includes machine translation. Check dates, fees and requirements against the Chinese text and official notices.',
    ja:'機械翻訳を含みます。日程・料金・手続きは中国語原文と公式案内をご確認ください。',
    ko:'기계 번역이 포함되어 있습니다. 일정, 요금, 절차는 중국어 원문과 공식 공지를 확인하세요.',
    es:'Incluye traducción automática. Confirma fechas, precios y requisitos en el original chino y los avisos oficiales.'
  };
  function original(art,header){
    if(current()==='zh'||!updated.some(a=>a._id===art._id))return;
    const box=document.createElement('details');
    box.className='cp-latest';box.lang='zh';
    const summary=document.createElement('summary');
    summary.textContent='中文原文 · '+art.title;
    const notice=document.createElement('div');
    notice.lang=current();notice.textContent=note[current()];
    box.append(summary);
    box.addEventListener('toggle',()=>{
      if(!box.open||box.childElementCount>1)return;
      const body=document.createElement('div');
      body.className='article-body';
      body.innerHTML=GuideRender.renderBlocks(art.blocks,null);
      // 原文作对照，不复制章节锚点或生成无响应的文章按钮。
      body.querySelectorAll('[id]').forEach(b=>b.removeAttribute('id'));
      body.querySelectorAll('button').forEach(b=>b.replaceWith(b.textContent));
      box.append(body);
    });
    header.append(notice,box);
  }
  return {install,load,term,original,resolve};
})();
