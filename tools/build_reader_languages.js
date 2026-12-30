// 无网络。仅复用中文原文完全相同的译文；新译文保存在独立词典，按正文的语言加载。
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
global.window=global;
for(const f of ['data-campuses','data-articles','articles-i18n','articles-body-i18n','data-public'])require('../guide/js/'+f);
const langs=['ja','en','ko','es'],units=new Set(),reused={},terms=new Set();
const sources=[...CampusData.articles,...GuidePublic.specials];
const old=new Map(ARTICLES.map(a=>[a._id,a]));
const fields=['text','title','desc','summary','items','headers','rows'];
const local=s=>typeof s==='string'&&/[\u3400-\u9fff]/.test(s);
function memo(zh,tr,lang){
  if(Array.isArray(zh)&&Array.isArray(tr)&&zh.length===tr.length)zh.forEach((v,i)=>memo(v,tr[i],lang));
  else if(zh&&tr&&typeof zh==='object'&&typeof tr==='object'){
    for(const k of fields)memo(zh[k],tr[k],lang);
  }else if(local(zh)&&typeof tr==='string'&&tr.trim()&&tr!==zh)reused[lang][zh]=tr;
}
function walk(blocks,cb){
  for(const b of blocks){cb(b);if(b.blocks)walk(b.blocks,cb)}
}
function transform(v,tr){
  if(typeof v==='string')return tr(v);
  if(Array.isArray(v))return v.map(x=>transform(x,tr));
  if(!v||typeof v!=='object')return v;
  const out={...v};delete out.emphasis;
  for(const k of fields)if(v[k])out[k]=transform(v[k],tr);
  return out;
}
for(const lang of langs){
  reused[lang]=Object.create(null);
  for(const a of ARTICLES){
    walk(a.blocks,b=>memo(b,ARTICLES_BODY_I18N[a._id]?.[lang]?.[b.id],lang));
    for(const k of ['title','summary'])memo(a[k],ARTICLES_I18N[a._id]?.[k]?.[lang],lang);
  }
}
const add=s=>{if(local(s))units.add(s);return s};
const term=s=>{if(local(s))terms.add(add(s))};
for(const a of sources){
  add(a.title);add(a.summary);
  walk(a.blocks,b=>transform(b,add));
  for(const t of a.quick||[])term(t.label);
  for(const t of a.checks||[])term(t.prompt);
}
for(const item of CampusData.rows)term(item.label);
for(const [name,labels] of CampusData.groups){term(name);Object.values(labels).forEach(term)}
for(const t of CampusData.tasks){[t.title,t.intro,t.summary,t.source,...t.steps.map(s=>s[1])].forEach(term)}
for(const q of GuidePublic.community.topics)[q.title,q.detail,...q.answers].forEach(term);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
if(process.argv.includes('--extract')){
  const todo=Object.fromEntries(langs.map(l=>[l,[...units].filter(s=>!reused[l][s])]));
  fs.writeFileSync('docs/reader-input.json',JSON.stringify(todo));
  console.log('units',units.size,'new',todo.en.length,'characters',todo.en.join('').length);process.exit(0);
}
const overrides=read('content/reader-terms.json');
const needed=s=>s.match(/\d+/g)?.sort().join(',')||'';
for(const lang of langs){
  const input=read('content/reader-'+lang+'.json');
  const dict=Object.assign(Object.create(null),input,reused[lang]);
  for(const [s,line] of Object.entries(overrides))if(line[langs.indexOf(lang)])dict[s]=line[langs.indexOf(lang)];
  const tr=s=>{
    if(!local(s))return s;
    assert(Object.hasOwn(dict,s)&&dict[s],lang+' missing '+s);
    const v=dict[s];
    if(reused[lang][s]===v)return v;
    // 万元按目标语言换算；这些数值在对照词典内手工校订，不能直接删除“万”。
    if(/\d\s*万/.test(s)){
      assert(Object.hasOwn(overrides,s)&&!/mill[ií]|billion|억/i.test(v),lang+' unit '+s);
      for(const m of s.matchAll(/(\d+(?:\.\d+)?)\s*万/g)){
        const n=Math.round(Number(m[1])*10000);
        assert(v.replace(/[,. ]/g,'').includes(String(n))||v.includes(m[1]+'万')||v.includes(m[1]+'만'),lang+' amount '+s);
      }
    }else if(!Object.hasOwn(overrides,s)||!/(百元|[一两]万)/.test(s))assert.equal(needed(s),needed(v),lang+' numbers '+s+' '+v);
    for(const token of s.match(/https?:\/\/[^\s)）]+|【[^】]+】|[\w.+-]+@[\w.-]+/g)||[])assert(v.includes(token),lang+' missing '+token);
    return v;
  };
  const body={},nav={};
  for(const a of sources){
    const data={};let n=0;
    walk(a.blocks,b=>{
      const id=b.id||'reader-'+n;
      n++;assert(!data[id],a._id+' duplicate '+id);
      data[id]=transform(Object.fromEntries(fields.filter(k=>b[k]).map(k=>[k,b[k]])),tr);
    });
    body[a._id]=data;
    nav[a._id]={title:tr(a.title),summary:tr(a.summary)};
  }
  // 原有 H5 独立专题保留专门编写的译文和段落锚点。
  for(const [id,a] of old)if(!body[id]&&Number(a.category)>12)body[id]=ARTICLES_BODY_I18N[id][lang];
  const glossary=Object.fromEntries([...terms].map(s=>[s,tr(s)]));
  const payload='GuideEdition.install('+JSON.stringify(lang)+','+JSON.stringify({body,nav,glossary})+');\n';
  const target='guide/js/reader-'+lang+'.js';
  if(process.argv.includes('--check'))assert(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n')===payload,target);
  else fs.writeFileSync(target,payload);
  console.log(lang,Object.keys(body).length,'articles',units.size,'strings',Object.keys(glossary).length,'terms');
}
