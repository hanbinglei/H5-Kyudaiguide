// 福冈市 PLATEAU 2024，伊都校区网格 50303117。轮廓坐标以锚点为原点，东、南为正，单位 m。
const CampusParts = {"165694557":{"mesh":"50303117","anchor":[33.59770204,130.22292535],"parts":[
    {"id":"bldg_03aa18c4-2e31-4780-af38-50bae7b41a4d","base":22.911,"roof":28.24781,"ring":[[-10.11,14.76],[16.27,-7.55],[13.87,-11.33],[-16.89,3.78],[-16.03,7.43],[-13.23,11.74]]},
    {"id":"bldg_036cab75-5a5f-44c8-9bd8-0e92081f1eb8","base":22.857,"roof":27.48033,"ring":[[-5.82,-17.09],[-10.07,-15.1],[-9.24,-13.34],[-9.39,-13.26],[-11.46,-11.52],[-13.23,-9.46],[-14.64,-7.15],[-15.67,-4.64],[-16.28,-2.0],[-16.45,0.7],[-16.2,3.41],[12.71,-10.79],[10.75,-12.65],[8.51,-14.18],[6.06,-15.31],[3.46,-16.05],[0.78,-16.35],[-1.92,-16.21],[-4.56,-15.64],[-5.06,-15.44]]},
    {"id":"bldg_253ac039-f87d-49cb-acc4-727afcaf238b","base":23.049,"roof":27.62144,"ring":[[3.73,16.74],[6.34,15.96],[8.8,14.75],[11.02,13.15],[12.95,11.21],[14.54,8.98],[15.76,6.52],[16.53,3.89],[16.89,1.17],[16.79,-1.57],[16.25,-4.26],[15.31,-6.74],[-9.29,14.08],[-6.94,15.47],[-4.38,16.45],[-1.71,16.99],[1.02,17.09]]}]},
  "166554960":{"mesh":"50303117","anchor":[33.59820137,130.21823947],"parts":[
    {"id":"bldg_de1c8255-7cde-41a8-a84e-c8a9a550839d","base":43.448,"roof":49.43695,"ring":[[1.12,-26.46],[-6.42,-24.07],[-6.89,-25.56],[-9.69,-24.67],[-9.27,-23.3],[-15.95,-21.19],[-5.28,12.78],[-6.24,13.09],[-4.6,18.3],[13.37,12.49]]},
    {"id":"bldg_06b49211-f219-461a-84b5-2fa7d2b8d493","base":43.628,"roof":47.73193,"ring":[[2.37,25.05],[2.14,24.35],[15.95,19.88],[13.56,12.42],[13.37,12.49],[-4.6,18.3],[-2.0,26.45]]}]}};
const CompoundBuildings = Object.fromEntries(Object.entries(CampusParts).map(([id,group])=>{
  const glass=id==='165694557', faces=[];
  const datum=Math.min(...group.parts.map(p=>p.base));
  function face(points,colour){faces.push({points,colour:parseInt(colour,16)});}
  for(const [index,part] of group.parts.entries()){
    const z0=part.base-datum,z1=part.roof-datum,h=z1-z0;
    const ring=part.ring;
    capFootprint(face,ring,z1,glass?['c6bda9','d4cdbd','d1c9b8'][index]:'b4ada0');
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      const quad=(u,v,lo,hi,color,offset=0)=>{
        const pt=(t,z)=>[a[0]+dx*t-dy/len*offset,a[1]+dy*t+dx/len*offset,z];
        face([pt(u,lo),pt(v,lo),pt(v,hi),pt(u,hi)],color);
      };
      // 轮廓按负有向面积环绕，左法线朝外。
      const bright=dy+dx*.55>0;
      quad(0,1,z0,z1,glass?'e3dfd0':bright?'a69c8d':'867e71');
      if(glass){
        quad(0,1,z0+.13,z1-.65,bright?'839995':'667d7c',.025);
        const bays=Math.max(1,Math.round(len/1.55));
        for(let j=0;j<bays;j++)quad(j/bays,Math.min(1,j/bays+.14/len),z0+.08,z1-.53,'d0cbbd',.05);
        quad(0,1,z1-.62,z1-.53,'aaa998',.055);
      }else if(len>5){
        quad(0,1,z0+h*.18,z0+h*.72,bright?'686b65':'595f5d',.025);
        const bays=Math.max(1,Math.round(len/2.8));
        for(let j=0;j<bays;j++)quad(j/bays,Math.min(1,j/bays+.21/len),z0+h*.16,z0+h*.76,'a79d8d',.05);
        quad(0,1,z1-.32,z1-.12,'d4c9b6',.05);
      }
    });
  }
  return [id,pixelBuilding({id,faces,anchorLatLng:group.anchor,toMap:(east,south)=>[east,south],pivot:[0,0]})];
}));
