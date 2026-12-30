/* 地点检索与界面无关。每条记录分别保存名称、别名、限定信息，不跨字段拼接匹配。 */
const PlaceSearch = (() => {
  const variants = Object.fromEntries(Array.from('圖書館廁學課務處證發機諮詢總國際醫療藥電腦體育樓號藝術門車場賣郵幣銀證図厕衛所').map((c,i) =>
    [c, Array.from('图书馆厕学课务处证发机咨询总国际医疗药电脑体育楼号艺术门车场卖邮币银证图厕卫所')[i]]));
  function normalize(value) {
    return String(value ?? '').normalize('NFKC').toLowerCase()
      .replace(/([ァ-ヶぁ-ゖ])一(?=[ァ-ヶぁ-ゖ])/g,'$1ー')
      .replace(/\p{Script=Latin}/gu, ch => ch.normalize('NFD').replace(/\p{M}/gu,''))
      .replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0)-96))
      .replace(/\p{Script=Han}/gu, ch => variants[ch] || ch)
      .replace(/[^\p{L}\p{M}\p{N}]/gu, '');
  }
  // 相邻字符互换计一次；只对长度接近、存在公共片段的字段计算。
  function distance(a,b,limit) {
    let prev=Array.from({length:b.length+1},(_,i)=>i), prior=prev;
    for(let i=1;i<=a.length;i++) {
      const row=[i];
      for(let j=1;j<=b.length;j++) {
        row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
        if(i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1])
          row[j]=Math.min(row[j],prior[j-2]+1);
      }
      if(Math.min(...row)>limit) return limit+1;
      prior=prev; prev=row;
    }
    return prev[b.length];
  }
  function fields(values) {
    return [...new Set(values.map(normalize).filter(Boolean))];
  }
  function create(records, tieBreak = () => 0) {
    const exact = new Map();
    const docs = records.map((r,i)=>{
      for(const term of fields(r.exact || [])) {
        if(!exact.has(term)) exact.set(term,[]);
        exact.get(term).push(i);
      }
      return {kind:r.kind,obj:r.obj, names:fields(r.names), aliases:fields(r.aliases||[]), context:fields(r.context||[])};
    });
    return function search(raw) {
      const q=normalize(raw);
      if(!q || q.length>128) return [];
      const tokens = fields(raw.split(/[\s/・-]+/u));
      const exactIds=new Set(exact.get(q));
      const memo=new Map();
      const parts=new Set(Array.from({length:q.length-1},(_,i)=>q.slice(i,i+2)));
      function similarity(s) {
        if(memo.has(s)) return memo.get(s);
        let score=0;
        if(s===q) score=125;
        else if(s.includes(q)) score=78+Math.round(22*q.length/s.length)+(s.startsWith(q)?3:0);
        else if(q.length>=2 && s.length>=2 && q.length<=64) {
          const max=q.length>=7?2:1;
          const short=q.length<=4;
          const shared=short ? Array.from(q).some(ch=>s.includes(ch)) : [...parts].some(g=>s.includes(g));
          if(shared && Math.abs(s.length-q.length)<=max) {
            const edits=distance(q,s,max);
            if(edits<=max) score=87-5*edits+Math.min(q.length,9);
          }
          // 长名称中漏/错一个字时也应有候选；要求查询和字段有充分的双向覆盖。
          if(!score && q.length>=4 && s.length<=2*q.length && s.length>=q.length/2) {
            let common=0;
            for(const gram of parts) if(s.includes(gram)) common++;
            const coverage=common/Math.max(parts.size,s.length-1);
            if(coverage>=0.48) score=48+Math.round(26*coverage);
          }
        }
        const match={score, fuzzy: score>0 && !s.includes(q)};
        memo.set(s,match); return match;
      }
      const hits=[];
      for(let i=0;i<docs.length;i++) {
        const d=docs[i];
        let best=exactIds.has(i)?132:0, fuzzy=false;
        function consider(list,penalty) {
          for(const s of list) {
            const m=similarity(s);
            if(m.score-penalty>best){best=m.score-penalty;fuzzy=m.fuzzy;}
          }
        }
        consider(d.names,0); consider(d.aliases,3);
        // 楼名、科室等信息可帮助组合查询，但不应盖过该地点自己的名称。
        if(tokens.length>=2 && tokens.length<=10 && best<106) {
          const all=[...d.names,...d.aliases,...d.context];
          const oneField=[...d.names,...d.aliases].some(s=>tokens.every(t=>s.includes(t)));
          if(oneField || (tokens.every(t=>all.some(s=>s.includes(t))) && tokens.some(t=>d.names.includes(t) || d.aliases.includes(t)))) {
            best=106; fuzzy=false;
          }
        }
        if(best>0) hits.push({kind:d.kind,obj:d.obj,score:best,fuzzy,exact:best>=122});
      }
      return hits.sort((a,b)=>b.score-a.score || Number(a.fuzzy)-Number(b.fuzzy)
        || Number(b.kind==='facility')-Number(a.kind==='facility') || tieBreak(a,b)).slice(0,30);
    };
  }
  return {normalize,create,distance};
})();
