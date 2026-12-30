// HE10 局部坐标（米）：x 沿作业面从东向西，y 从作业面向厅内，z 向上。
// 一层平面图给出长宽，LOD1 给出整栋高度。屋面分段据航片，门洞和雨棚尺寸据照片估算。
const HE10 = (() => {
  const id='772304630', length=52.5, depth=20, high=CampusLevels[id][3]-CampusLevels[id][2];
  const faces=[];
  function face(points,colour) {faces.push({points,colour:parseInt(colour,16)});}
  function box(x,y,z,w,d,h,top,front,side=front,back=side) {
    const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],e=[x,y+d,z];
    const roof=[a,b,c,e].map(([u,v])=>[u,v,z+h]);
    face([a,b,roof[1],roof[0]],front); face([b,c,roof[2],roof[1]],side);
    face([c,e,roof[3],roof[2]],back);face([e,a,roof[0],roof[3]],side);
    face(roof,top);face([a,e,c,b],side);
  }
  function frontPanel(x,z,w,h,colour,y=-.045) {
    face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],colour);
  }
  // 三段屋面单独收边，同一片主屋面上的锁边随建筑一起旋转。
  function roof(x,w,z,top,trim) {
    box(x,-.10,z-.22,w,depth+.20,.22,top,trim);
    for(let u=x+.55;u<x+w;u+=1.40) box(u,0,z,.16,depth,.07,'d2cfc3','c0bfb4','c0bfb4');
    box(x,-.10,z,.13,depth+.2,.15,trim,'b0afa1');
    box(x+w-.13,-.10,z,.13,depth+.2,.15,trim,'aeaea2');
  }
  // 实验厅的下墙围着真实空洞搭建。门洞内可以看到侧壁、顶面、门槛与后壁。
  const lintel=4.35, mainWidth=32.2, wingHeight=7.5;
  const bays=[[11.3,16.2,false],[18.0,23.5,true],[25.5,30.7,true],[35.0,40.3,false]];
  let stop=0;
  for(const [left,right,open] of bays) {
    box(stop,0,0,left-stop,depth,lintel,'716e62','73685c','817c6e');
    const inset=open?3.1:.38;
    box(left,inset,0,right-left,depth-inset,lintel, '847e70',open?'343a35':'58574e','605f54','817c6e');
    box(left,-.04,.02,right-left,inset+.05,.10,'888471','655f54');
    if(open) {
      box(left+.55,inset-.38,.18,right-left-1.2,.3,.92,'806641','5d523c');
      box(left+.8,inset-.43,1.15,1.15,.2,.26,'9d834d','685a41');
    } else {
      for(let z=.45;z<lintel;z+=.35) frontPanel(left,z,right-left,.055,'484a43',inset-.02);
    }
    stop=right;
  }
  box(stop,0,0,length-stop,depth,lintel,'81796c','766d5e');
  box(0,0,lintel,mainWidth,depth,high-lintel,'d7d3c5','ccc7b8','b0ad9f','bbb9ab');
  box(mainWidth,0,lintel,13.1,depth,wingHeight-lintel,'cdcabe','b8b6a8','aaa69b');
  box(45.3,0,lintel,7.2,depth,1.65,'bdbfb0','a29f90','99988a');
  roof(0,mainWidth,high,'d9d6c9','c6c5b9');
  roof(mainWidth,13.1,wingHeight,'c6c5ba','aeafa6');
  roof(45.3,7.2,6.0,'bcbcb0','aead9f');
  // 主厅高出西侧低屋，在相邻屋面留下连续阴影。
  face([[mainWidth,0,7.72],[mainWidth+2.0,0,7.72],[mainWidth+3,20,7.72],[mainWidth,20,7.72]],'a3a59a');
  // 高侧窗位于同一大厅上部，低窗只设在作业面东端。水平接缝比窗带更浅。
  for(let z=7.5;z<high-.4;z+=1.18) {
    frontPanel(0,z,mainWidth,.13,'c0bbaf');
    face([[-.025,0,z],[-.025,20,z],[-.025,20,z+.11],[-.025,0,z+.11]],'a7a597');
    face([[0,20.025,z],[mainWidth,20.025,z],[mainWidth,20.025,z+.11],[0,20.025,z+.11]],'b3b2a4');
  }
  // 实拍近侧山墙脚下的窄门和短雨遮。
  box(-.10,1.2,.05,.10,1.25,2.45,'9a9586','8d897b','8b897b');
  box(-.95,1.05,2.65,.95,1.65,.13,'a2aaa3','717b75');
  for(const [left,right,open] of bays) {
    box(left-.10,-.10,0,.14,.23,lintel,'969486','928b7d','5d6057');
    box(right-.03,-.10,0,.14,.23,lintel,'969486','7a796e','54594f');
    if(open) frontPanel(left+.20,lintel-.38,right-left-.4,.36,'414943',.12);
  }
  frontPanel(.5,high-3.7,mainWidth-1,1.42,'757e7b');
  for(let x=.65;x<mainWidth-.95;x+=1.48) frontPanel(x,high-2.02,1.27,1.17,'4c6269',-.075);
  for(let x=.6;x<10.25;x+=1.52) {
    frontPanel(x,2.9,1.50,1.45,'a8a89a');frontPanel(x+.095,3.01,1.31,1.21,'526466',-.075);
  }
  for(let x=7.5;x<mainWidth;x+=7.5) box(x,-.14,6.1,.13,.16,high-6.05,'d0cdbf','dad6c9','aaa697');
  // 正面的小字号建筑编号用像素字块绘制。
  const glyphs=['101101111101101','111100110100111','010110010010111','111101101101111'];
  glyphs.forEach((bits,k)=>{for(let i=0;i<bits.length;i++) if(bits[i]==='1')
    frontPanel(.55+(k*4+i%3)*.22,6.05+(4-Math.floor(i/3))*.23,.23,.24,'ece7d7',-.16);});
  // 雨棚一端略退，长边伸向室外。檐下的吊灯和肋条与棚板处在不同高度。
  const canopyZ=4.95, canopyDepth=6.1;
  box(.15,-canopyDepth,canopyZ,45.3,canopyDepth+.1,.34,'9ca8a5','727e80','737e7c');
  box(.16,-canopyDepth-.045,canopyZ+.22,45.28,.095,.10,'cad0c7','c2cbc4');
  for(let x=.5;x<45.3;x+=.64) {
    box(x,-canopyDepth+.18,canopyZ-.13,.10,canopyDepth-.4,.13,'9baba5','606e6d','596766');
  }
  for(let x=3;x<45;x+=7.5) box(x,-3.65,canopyZ-.23,1.55,.17,.12,'838e84','ceccb3','afa991');
  // 现场辨识物采用少量色块：钢材托架、氧化色型钢、浅色砌块。
  function stack(x,y,w,d,colour) {
    box(x,y,.02,w,d,.22,'817458','625640');
    for(let j=0;j<2;j++) for(let i=0;i<3;i++)
      box(x+i*w/3,y,.25+j*.36,w/3-.10,d,.32,colour,j?'bfbbaa':'9e9f91');
  }
  stack(2,-3.6,3.6,1.25,'d9d6c6'); stack(7,-4.6,2.2,1.15,'dedbcb');
  for(let x of [11,24.7,32.2]) {
    box(x,-2.8,.18,3.4,.85,.15,'816b53','68533e');
    for(let j=0;j<3;j++) box(x+.12,-2.77+j*.25,.34,3.15,.18,.20,'a57854','77553d');
  }
  box(5.5,-1.4,.28,3.75,.72,.13,'888d81','626b62');
  box(5.5,-1.4,1.55,3.75,.72,.13,'b2b6a7','69726b');
  for(let x of [5.52,9.06]) for(let y of [-1.4,-.80]) box(x,y,0,.11,.10,2.0,'b8b9aa','868f85');

  const toMap=(x,y)=>[-.851*x-.525*(y-depth),-.525*x+.851*(y-depth)];
  return pixelBuilding({id,faces,toMap,pivot:[25,8],anchorLatLng:[33.5998306,130.2261237]});
})();
