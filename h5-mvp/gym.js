// 综合体育馆。局部水平坐标以米计，x 朝运动场，y 沿馆体长边。
// 外环为 PLATEAU 网格 50303117 的 LOD0 地面轮廓。弯折位置参考国土地理院航片。
const Gym = (() => {
  const id='1388128319', levels=CampusLevels[id], height=levels[3]-levels[2];
  const outline=[[32.01,-12.92],[29.25,-13.73],[26.46,-14.31],[25.17,-14.45],[24.83,-12.54],[23.43,-12.61],[22.03,-12.65],[20.62,-12.62],[19.22,-12.54],[17.83,-12.42],[16.23,-12.14],[15.81,-14.19],[15.08,-14.09],[12.3,-13.41],[9.6,-12.51],[6.98,-11.35],[4.47,-9.98],[2.09,-8.4],[-.13,-6.61],[-2.2,-4.64],[-4.08,-2.49],[-5.78,-.19],[-7.25,2.26],[-8.52,4.83],[-9.56,7.5],[-10.35,10.24],[.39,13.6],[1.82,37.62],[10.19,37.47],[10.46,39.59],[15.14,39.49],[15.37,44.87],[54.62,43.57],[52.04,-.74],[34.41,-.2],[34.35,-.66],[39.93,-8.96],[37.24,-10.61],[34.67,-11.88]];
  const settings={id,pivot:[22,13],anchorLatLng:[33.59552136,130.22258073],
    toMap:(x,y)=>[.891*x-.454*y,.454*x+.891*y],density:5,distance:145};
  const faces=[];
  function face(points,colour){faces.push({points,colour:parseInt(colour,16)});}
  function wall(a,b,z0,z1,col){
    face([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],col);
  }
  function shell(ring,z,top,light,shade){
    capFootprint(face,ring,z,top);
    ring.forEach((a,k)=>{
      const b=ring[(k+1)%ring.length];
      wall(a,b,0,z,b[0]-a[0]>b[1]-a[1]?light:shade);
    });
  }
  shell(outline,height,'c5cec9','9bacaa','849895');
  const lod1=pixelBuilding({...settings,faces:faces.splice(0)});

  // 校方竣工资料为地上、地下各一层，白色附属体、木平台及厅顶局部标高按照片比例估算。
  const plinth=6.2;
  shell(outline,plinth,'c9c8bb','dfded4','c3c6bf');
  const deck=[[34.4,-.25],[52.05,-.74],[54.94,-15.43],[35.13,-17.06],[41.65,-8.10]];
  shell(deck,4.1,'ba8b69','b6afa1','a59f95');
  for(let k=0;k<outline.length;k++){
    const a=outline[k],b=outline[(k+1)%outline.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(k<11 || k>24 || len<1.8)continue;
    // 白墙转弯处的小开口和混凝土竖缝。
    const pt=t=>[a[0]+(b[0]-a[0])*t-(b[1]-a[1])*.015,a[1]+(b[1]-a[1])*t+(b[0]-a[0])*.015];
    wall(pt(.05),pt(.10),.2,plinth,'afb4af');
    if(k%2===0)wall(pt(.28),pt(.78),2.65,4.35,'677b78');
  }
  // 截面朝运动场一侧卷下。纵向端面跟随西南角的退台。
  const section=[[0,17.8,37.4],[8.5,18.9,37.4],[8.55,18.91,39.6],[13.1,19.5,39.6],
    [13.15,19.51,44.8],[27,21.45,44.3],[35,height,44],[40,22.03,43.9],
    [44,20.9,43.8],[47,18.65,43.7],[49,15.4,43.6],[50.3,11.1,43.6],[50.7,6.3,43.6]];
  const roof=['8a8b84','8a8b84','8a8b84','8a8b84','8b8c85','91928b','96978e','90938f','808885','6b7777','526167','3e5058'];
  const xyz=(x,y,z)=>[x+.056*y,y,z];
  const first=section[0];
  for(let j=1;j<section.length;j++){
    const [a,za,ya]=section[j-1],[b,zb,yb]=section[j];
    const A=xyz(a,0,za),B=xyz(b,0,zb),C=xyz(b,yb,zb),D=xyz(a,ya,za);
    face([A,B,C,D],roof[j-1]);
    face([xyz(a,0,plinth),xyz(b,0,plinth),B,A],'36424a');
    face([xyz(a,ya,plinth),xyz(b,yb,plinth),C,D],'414a50');
    face([xyz(a,-.18,za-.27),xyz(b,-.18,zb-.27),xyz(b,-.18,zb),xyz(a,-.18,za)],'cac3a7');
    face([xyz(a,ya+.12,za-.27),xyz(b,yb+.12,zb-.27),C,D],'b4ae94');
    for(let y=1.2;y<Math.min(ya,yb)-.3;y+=3.45)
      face([xyz(a,y,za+.025),xyz(b,y,zb+.025),xyz(b,y+.19,zb+.025),xyz(a,y+.19,za+.025)],'747c79');
  }
  const [x,z,y]=first;
  face([xyz(x,0,plinth),xyz(x,y,plinth),xyz(x,y,z),xyz(x,0,z)],'454f55');
  // 入口的橙色门、上部窗带及窗台位于平台后方。
  wall([22,-.14],[40,-.14],4.12,9.3,'d7d6cb');
  wall([22,-.17],[39.7,-.17],7.2,8.75,'839b9b');
  for(let u=22;u<40;u+=1.9)wall([u,-.19],[u+.12,-.19],7.2,8.75,'c0c8be');
  for(const u of [33,36.2])wall([u,-.20],[u+1.8,-.20],4.13,6.65,'c77732');
  // 平台背后的浅色门厅与外挑窗台。
  const entry=[[32,-.05],[45,-.20],[44.7,-4.4],[34.2,-6.5]];
  shell(entry,8.5,'d4d2c5','dbdacd','c2c4bd');
  const post=(x,y,z,w,d,h,col)=>{
    const ring=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]];
    capFootprint(face,ring,z+h,col);
    ring.forEach((a,j)=>wall(a,ring[(j+1)%4],z,z+h,col));
  };
  for(const x of [35.1,38.2,41.4]){
    const y=-6.5+(x-34.2)*2.1/10.5;
    wall([x,y-.11],[x+1.75,y+.25],4.13,6.55,x<37?'c87532':'607573');
  }
  // 运动场侧下层白墙按竣工照的柱间节奏收进。
  for(let v=1;v<42;v+=4.6){
    const u=52.04+v*.058;
    wall([u+.10,v],[u+.29,v+3.3],1.1,3.75,'748780');
    post(u-.22,v-.15,.1,.48,.30,5.93,'d5d7cf');
  }
  return {...pixelBuilding({...settings,faces}),lod1};
})();
