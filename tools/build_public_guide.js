// 已公开专题及社区摘录与微信账号、反馈、草稿分开维护。只读取审核过的公开副本。
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const community=require('../content/community-public.json');
const specials=require('../content/mini-specials.json');
const ids={
  'guide-firstmonth':['125163','7404c3','ca70c6','41022a','dcdc27','bca906','973bb1','082061','644b54'],
  'guide-antifraud':['094ae5','fraud2','fraud3','fraud4','fraud5','fraud6','short5','tech','2f22d1','3743ca','3e86de','717d03','help'],
  'guide-ito':['intro','weather','district','history']
};
for(const a of specials){
  let n=0;
  for(const b of a.blocks)if(b.type==='heading')b.id=ids[a._id][n++];
  assert.equal(n,ids[a._id].length);
}
assert.equal(specials.length,Object.keys(ids).length);
assert.equal(new Set(community.topics.map(t=>t.key)).size,community.topics.length);
for(const t of community.topics){
  assert.deepEqual(Object.keys(t).sort(),['answers','campus','detail','guide','key','title']);
  assert(/^[a-z-]+$/.test(t.key)&&['ito','hospital','chikushi','ohashi'].includes(t.campus));
  for(const str of [t.title,t.detail,...t.answers]){
    assert.equal(typeof str,'string');
    assert(!/https?:|[\w.+-]+@[\w.-]+|(?:\d[ \-]*){9}|wxid_|[a-f0-9]{24}|微信号/i.test(str));
  }
}
const json=JSON.stringify({specials,community});
assert(!/cloud:\/\/|openid|access_token|unionid|wxid_/i.test(json));
const file=path.join(root,'guide/js/data-public.js');
const data='window.GuidePublic='+json+';\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),data);
else fs.writeFileSync(file,data);
console.log('公开专题',specials.length,'公开问题',community.topics.length,'匿名回答',community.topics.reduce((n,q)=>n+q.answers.length,0));
