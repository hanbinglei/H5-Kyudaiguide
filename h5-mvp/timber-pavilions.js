// 两座木造平屋。由原位轮廓生成面，在校园和近景共用同一模型。尺寸单位为米。
const TimberPavilions=(()=>{
  const models={},specs={
    617425205:{title:'皎皎舍',axis:[.333,.943],glass:false},
    900252571:{title:'亭亭舍',axis:[.6593,.7519],glass:true}
  };
  function get(id,vertices){
    if(!specs[id] || models[id])return models[id];
    const {title,axis:[c,s],glass}=specs[id],crs=L.CRS.EPSG3857;
    const points=vertices.map(ll=>crs.latLngToPoint(ll,14)),origin=L.bounds(points).getCenter();
    const anchor=crs.pointToLatLng(origin,14),metres=ItoTerrain.metres;
    const toMap=(u,v)=>[u*c+v*s,u*s-v*c];
    const ring=points.map(p=>toMap((p.x-origin.x)*metres,(p.y-origin.y)*metres));
    const bounds=L.bounds(ring),lo=bounds.min,hi=bounds.max;
    const mid=(lo.y+hi.y)/2,base=CampusLevels[id][2],top=CampusLevels[id][3]-base;
    const ground=(u,v)=>{
      const [x,y]=toMap(u,v);
      return ItoTerrain.elevation(origin.x+x/metres,origin.y+y/metres)-base;
    };
    const deck=Math.min(top-2.8,Math.max(...ring.map(p=>ground(...p)))+.05);
    const faces=[],face=(pts,col)=>faces.push({points:pts,colour:parseInt(col,16)});
    const cap=(outline,z,color)=>capFootprint(face,outline,z,color);
    // 正 v 朝坡下。灰色台基随地面收边，上部平台和使用层水平。
    const inset=(outline,du,dv)=>outline.map(([u,v])=>[
      u+(u-(lo.x+hi.x)/2)*(-du/(hi.x-lo.x)),v+(v-mid)*(-dv/(hi.y-lo.y))]);
    const terrace=inset(ring,.55,.55),core=inset(ring,1.9,3.5);
    const eave=top-(glass?1.35:.46);
    function panel(a,b,z0,z1,color){
      face([[...a,z0],[...b,z0],[...b,z1],[...a,z1]],color);
    }
    function post(u,v,z0,z1,w,color){
      const corners=[[u-w,v-w],[u+w,v-w],[u+w,v+w],[u-w,v+w]];
      corners.forEach((a,i)=>panel(a,corners[(i+1)%4],z0,z1,color));
    }
    terrace.forEach((a,i)=>{
      const b=terrace[(i+1)%terrace.length];
      face([[...a,ground(...a)],[...b,ground(...b)],[...b,deck],[...a,deck]],b[0]>a[0]?'aeaea0':'94968a');
    });
    cap(terrace,deck,'bca887');
    core.forEach((a,i)=>{
      const b=core[(i+1)%core.length],du=b[0]-a[0],dv=b[1]-a[1],length=Math.hypot(du,dv);
      const front=(a[1]+b[1])/2>mid && Math.abs(du)>Math.abs(dv) && length>5;
      const at=(t,off)=>[a[0]+du*t,a[1]+dv*t+off];
      panel(a,b,deck,eave,front?'b29a7c':'a89073');
      if(!front)return;
      const bays=Math.max(2,Math.round(length/(glass?1.7:3)));
      for(let j=0;j<bays;j++){
        const u=(j+.5)/bays;
        if(glass || Math.abs(u-.5)<.13){
          panel(at((j+.07)/bays,.035),at((j+.93)/bays,.035),deck+.12,eave-.22,j%3===1?'656f69':'535e5a');
          panel(at((j+.07)/bays,.045),at((j+.93)/bays,.045),eave-.75,eave-.68,'a5977d');
        }else{
          panel(at((j+.08)/bays,.025),at((j+.92)/bays,.025),deck+.12,eave-.28,j%2?'b6a086':'ad957a');
        }
        const [x,y]=at(j/bays,1);
        post(x,y,deck,eave,.07,'987953');
      }
      panel(at(0,1),at(1,1),eave-.18,eave,'917a5a');
      panel(at(0,.055),at(1,.055),deck+.05,deck+.14,'83796b');
    });
    // 合作社实拍可辨皎皎舍的浅坡长檐，亭亭舍的主屋面高出前廊。
    function roof(outline,height,slope){
      const z=v=>height-(v-lo.y)*slope;
      outline.forEach((a,i)=>{
        const b=outline[(i+1)%outline.length];
        face([[...a,z(a[1])-.15],[...b,z(b[1])-.15],[...b,z(b[1])],[...a,z(a[1])]],'646862');
      });
      capFootprint((pts,col)=>face(pts.map(([u,v])=>[u,v,z(v)]),col),outline,0,'a3a59c');
      capFootprint((pts,col)=>face(pts.map(([u,v])=>[u,v,z(v)-.15]),col),outline,0,'ab9170');
    }
    roof(ring,glass?eave+.4:top,glass?.022:.017);
    if(glass){
      const main=core.filter(p=>p[1]>mid),u0=Math.min(...main.map(p=>p[0])),u1=Math.max(...main.map(p=>p[0]));
      const upper=[[u0,lo.y+.7],[u1,lo.y+.7],[u1,hi.y-2.5],[u0,hi.y-2.5]];
      upper.forEach((a,i)=>{
        const b=upper[(i+1)%4],z=v=>top-(v-lo.y-.7)*.045-.14;
        face([[...a,eave+.1],[...b,eave+.1],[...b,z(b[1])],[...a,z(a[1])]],'6b7068');
        if(i===2){
          const n=Math.ceil((u1-u0)/1.8);
          for(let j=0;j<=n;j++)post(u0+(u1-u0)*j/n,a[1],eave+.1,z(a[1]),.055,'a18c73');
        }
      });
      roof(upper,top+.7*.045,.045);
    }
    const model=pixelBuilding({id,faces,toMap,pivot:[0,0],anchorLatLng:[anchor.lat,anchor.lng],distance:90,density:8});
    models[id]={...model,title,base};return models[id];
  }
  return {models,get};
})();
