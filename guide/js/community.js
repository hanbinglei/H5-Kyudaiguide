// 网页展示审核后的公开快照。新投稿由微信小程序处理，私密反馈不作为回答。
window.Community=(()=>{
  'use strict';
  const source=window.GuidePublic.community;
  const ui={
    zh:['社区问答','全部','已有回答','待回答','提问或回答','打开微信扫一扫，或保存小程序码后用微信识别。在「搜索与反馈」中选择所在校区，查看热题、提问或回答。','同学经验仅供参考。签证、金额与宿舍规定请向学校或管理方核实。','查看相关指南','反馈问题','本校区暂时没有公开话题。','公开内容更新于','条回答','暂时没有公开回答。','原文','筛选问题','没有匹配的问题。','以下含机器翻译。'],
    ja:['コミュニティ Q&A','すべて','回答あり','未回答','質問・回答する','WeChat でコードを読み取り、ミニプログラムの「搜索与反馈」でキャンパスを選んで質問・回答してください。','学生の体験談です。ビザ・金額・寮の規則は大学や管理者にご確認ください。','関連ガイド','問題を報告','このキャンパスの公開質問はまだありません。','公開情報の更新日','件の回答','まだ回答はありません。','原文','質問を検索','一致する質問はありません。','機械翻訳を含みます。'],
    en:['Community Q&A','All','Answered','Unanswered','Ask or answer','Scan or save this code and open it in WeChat. Choose your campus under “搜索与反馈” to ask a question or reply.','Student experiences only. Confirm visa requirements, costs and residence rules with the university or housing office.','Related guide','Report an issue','No public questions for this campus yet.','Public posts as of','replies','No public answers yet.','Original','Filter questions','No matching questions.','Includes machine translation.'],
    ko:['커뮤니티 질문과 답변','전체','답변 있음','미답변','질문 또는 답변하기','위챗에서 코드를 스캔하거나 저장한 뒤 미니프로그램의 「搜索与反馈」에서 캠퍼스를 선택해 질문이나 답변을 남기세요.','학생들의 경험담입니다. 비자, 금액, 기숙사 규정은 학교나 관리실에 확인하세요.','관련 안내','문제 신고','이 캠퍼스에는 아직 공개 질문이 없습니다.','공개 글 업데이트','개 답변','아직 공개된 답변이 없습니다.','원문','질문 검색','일치하는 질문이 없습니다.','기계 번역이 포함됩니다.'],
    es:['Preguntas de la comunidad','Todas','Con respuesta','Sin respuesta','Preguntar o responder','Escanea o guarda el código y ábrelo en WeChat. Selecciona tu campus en «搜索与反馈» para preguntar o responder.','Son experiencias personales. Confirma los requisitos del visado, los importes y las normas de residencia con la universidad o la administración.','Guía relacionada','Avisar de un problema','Todavía no hay preguntas públicas para este campus.','Publicaciones al','respuestas','Sin respuestas públicas.','Original','Buscar preguntas','No hay coincidencias.','Incluye traducción automática.']
  };
  const contribution={
    zh:['我要提问','写回答','用微信参与','请勿填写姓名、联系方式或个人证件信息。稿件发给指南维护者审核，不会直接发布或获得微信积分。','我同意通过 Google 服务把这段文字发送给维护者，审核后可匿名公开。','提交审核','取消','已发出请求，无法确认收件或审核结果。','未能发送，请重试。','请写下问题或经验（5–500 字）'],
    ja:['質問する','回答を書く','WeChat で参加','氏名・連絡先・身分証情報は書かないでください。管理者が確認します。即時掲載やポイント付与はありません。','Google のサービスを通じた管理者への送信と審査後の匿名公開に同意します。','審査に送る','キャンセル','送信しました。受領と審査結果は確認できません。','送信できません。再試行してください。','質問や体験談（5～500 文字）'],
    en:['Ask a question','Write an answer','Join via WeChat','Leave out names, contact details and ID numbers. Editors review submissions. No instant posting or WeChat points.','I agree to send this text to the editors via Google services for possible anonymous publication after review.','Send for review','Cancel','Request sent. Receipt and review status cannot be confirmed.','Unable to send. Try again.','Question or experience (5–500 characters)'],
    ko:['질문하기','답변 쓰기','위챗으로 참여','이름, 연락처, 신분증 정보는 쓰지 마세요. 운영자가 검토하며 즉시 게시되거나 포인트가 지급되지 않습니다.','Google 서비스를 통한 운영자 전송과 검토 후 익명 공개에 동의합니다.','검토 요청','취소','전송을 요청했습니다. 수신 및 검토 여부는 확인할 수 없습니다.','보내지 못했습니다. 다시 시도하세요.','질문 또는 경험담 (5~500자)'],
    es:['Preguntar','Responder','Participar por WeChat','Omite nombres, datos de contacto y documentos. Hay revisión editorial, sin publicación inmediata ni puntos de WeChat.','Acepto enviar el texto al equipo editorial mediante servicios de Google para su posible publicación anónima tras la revisión.','Enviar a revisión','Cancelar','Solicitud enviada. No podemos confirmar la recepción ni la revisión.','No se pudo enviar. Inténtalo de nuevo.','Pregunta o experiencia (5–500 caracteres)']
  };
  // 网页稿件由维护者审阅，与微信账号、自动发布和积分分开。未勾选同意时不发送。
  function compose(button,topic){
    const c=contribution[GuideI18N.getLang()],school=campus;
    if(button.nextElementSibling?.classList.contains('qa-form'))return;
    const form=document.createElement('form');
    form.className='qa-form';
    const title=topic?topic.title:Campus.name();
    form.innerHTML='<label>'+esc(c[9])+'<textarea rows="4" minlength="5" maxlength="500" required></textarea></label>'+
      '<p>'+esc(c[3])+'</p><label><input type="checkbox" required> '+esc(c[4])+'</label>'+
      '<div class="qa-filters"><button type="submit">'+esc(c[5])+'</button><button type="button">'+esc(c[6])+'</button></div><p role="status"></p>';
    button.after(form);
    const input=form.querySelector('textarea'),submit=form.querySelector('[type=submit]'),cancel=form.querySelector('button[type=button]');
    cancel.onclick=()=>{form.remove();button.focus()};
    input.focus();
    form.onsubmit=async e=>{
      e.preventDefault();
      const value=input.value.trim();
      const status=form.querySelector('[role=status]');
      if(submit.disabled||!form.reportValidity())return;
      if(value.length<5){status.textContent=c[9];return}
      const kind='社区'+(topic?'回答':'提问')+' · '+school;
      const body=new URLSearchParams({
        _subject:Feedback.SUBJECT_TAG+' '+kind,type:kind,article:title,
        detail:'同意审核后匿名公开 · '+source.date+' · '+(topic?.key||'new')+'\n'+value,
        page:location.origin+location.pathname+'?campus='+school+'#community'
      });
      submit.disabled=cancel.disabled=true;
      try{
        await fetch(Feedback.ENDPOINT,{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',body});
        form.replaceChildren(status);status.textContent=c[7];
      }catch{status.textContent=c[8];submit.disabled=cancel.disabled=false}
    };
  }
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  let campus='',filter=1,query='',expanded=false;
  function render(search=''){
    const root=document.getElementById('community'),lang=GuideI18N.getLang(),t=ui[lang],tr=GuideEdition.term;
    if(campus!==Campus.school()){
      campus=Campus.school();filter=1;query='';expanded=false;
    }
    const questions=source.topics.filter(q=>q.campus===campus);
    const matches=(q,s)=>[q.title,q.detail,...q.answers].some(x=>norm(x+' '+tr(x)).includes(norm(s)));
    const rows=questions.filter(q=>matches(q,search));
    root.replaceChildren();
    if(search&&!rows.length)return;
    const wrap=document.createElement('details');
    wrap.className='qa-panel';
    wrap.open=!!search||expanded||location.hash==='#community';
    wrap.ontoggle=()=>{if(!search&&wrap.isConnected)expanded=wrap.open};
    const title=esc(t[0]),c=contribution[lang];
    wrap.innerHTML='<summary><span>'+title+'</span><small>'+esc(Campus.name())+' · '+rows.length+'</small></summary>'+
      '<div class="qa-body"><p class="qa-asof">'+esc(t[10])+' '+source.date+'</p>'+
      '<button type="button" data-ask>'+esc(c[0])+'</button><details class="qa-post"><summary>'+esc(c[2])+'</summary><p>'+esc(t[5])+'</p><img width="224" height="280" loading="lazy" src="icons/mini-community.png" alt="ito村留学指南针"></details>'+
      (rows.length?'<p>'+esc(t[6])+(lang==='zh'?'':' '+esc(t[16]))+'</p>':'')+
      (!search&&rows.length?'<input class="qa-query" type="search" placeholder="'+esc(t[14])+'" aria-label="'+esc(t[14])+'"><div class="qa-filters">'+[1,2,3].map(i=>'<button type="button" data-filter-qa="'+i+'">'+esc(t[i])+'</button>').join('')+'</div>':'')+
      '<div class="qa-list"></div></div>';
    root.append(wrap);
    const list=wrap.querySelector('.qa-list'),input=wrap.querySelector('input');
    function show(){
      const selected=rows.filter(q=>search||(matches(q,query)&&(filter===1||!!q.answers.length===(filter===2))));
      wrap.querySelectorAll('[data-filter-qa]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.filterQa)===filter)));
      list.innerHTML=selected.map(q=>{
        const raw=[q.title,q.detail,...q.answers].filter(Boolean);
        const original=lang==='zh'?'':'<details lang="zh"><summary>'+esc(t[13])+'</summary>'+raw.map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>';
        const answers=q.answers.map(s=>'<li>'+esc(tr(s))+'</li>').join('');
        const guide=CampusData.articles.concat(window.ARTICLES).find(a=>a._id===q.guide);
        return '<details class="qa-item"><summary>'+esc(tr(q.title))+' <small>'+q.answers.length+' '+esc(t[11])+'</small></summary>'+
          (q.detail?'<p>'+esc(tr(q.detail))+'</p>':'')+(answers?'<ol>'+answers+'</ol>':'<p>'+esc(t[12])+'</p>')+original+
          '<button type="button" data-answer="'+esc(q.key)+'">'+esc(c[1])+'</button><div class="qa-foot"><a href="#article/'+esc(q.guide)+'">'+esc(t[7])+' · '+esc(GuideI18N.articleField(guide,'title'))+' ›</a>'+
          '<button type="button" data-report-qa="'+esc(q.key)+'">'+esc(t[8])+'</button></div></details>';
      }).join('')||'<p role="status">'+esc(questions.length?t[15]:t[9])+'</p>';
    }
    if(input){input.value=query;input.oninput=()=>{query=input.value;show()}}
    wrap.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-ask'))compose(b);
      if(b.dataset.answer)compose(b,questions.find(q=>q.key===b.dataset.answer));
      if(b.dataset.filterQa){filter=Number(b.dataset.filterQa);show()}
      const q=questions.find(q=>q.key===b.dataset.reportQa);
      if(q)window.Feedback?.open('article',t[0]+' · '+q.title,'community-'+q.key);
    };
    show();
  }
  return {render};
})();
