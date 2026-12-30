const CampusAtlas = (() => {
// 鸟瞰绘图使用屏幕像素。建筑形体以原轮廓为准，高度与普通建筑立面为示意。
const styles = {
  teaching: ['#e3d9bd','#c1a889','#967c69'], research: ['#cdd4cf','#adaba3','#898e8a'],
  library: ['#b9c9aa','#b79d7f','#93806d'], dining: ['#d6b38a','#b78d6d','#996e56'],
  admin: ['#e7dbc6','#c6b093','#a48973'], dorm: ['#ddc7b4','#bd9d8a','#927b70'],
  sports: ['#b1c8bc','#95afa1','#778e86'], clinic: ['#d8e1db','#b3bfba','#8f9e9b'],
  other: ['#dbd4bd','#bdb49a','#9d937f'], outside: ['#e2dac9','#c9bea9','#b6ab99']
};
const library = ['#b8c58a','#c47e55','#aa684a'];
function path(ctx, ring, dy, reverse) {
  for (let i=0; i<ring.length; i++) {
    const p=ring[reverse ? ring.length-1-i : i];
    if (i) ctx.lineTo(p[0], p[1]-dy); else ctx.moveTo(p[0],p[1]-dy);
  }
  ctx.closePath();
}
function poly(ctx, pts, color) {
  ctx.fillStyle=color; ctx.beginPath(); path(ctx,pts,0,false); ctx.fill();
}
// 局部坐标以楼板为水平轴，纹样节距沿外环累计，弧墙上的相邻短边保持连续。
function wall(ctx,a,b,h,colors,profile,start,length,longFace,texture) {
  const dx=b[0]-a[0],dy=b[1]-a[1];
  if(length<.05 || Math.abs(dx)<.05) return;
  if(!profile?.motif) {
    poly(ctx,[a,b,[b[0],b[1]-h],[a[0],a[1]-h]],dx*dy>0 ? colors[2] : colors[1]);
    return;
  }
  ctx.save();
  ctx.transform(dx/length,dy/length,0,1,a[0],a[1]-h);
  ctx.beginPath(); ctx.rect(0,0,length,h); ctx.clip();
  const panel=(x,y,w,d,color)=>{
    ctx.fillStyle=color;
    ctx.fillRect(x,y*h,w,d*h);
  };
  panel(0,0,length,1,profile?.wall || colors[1]);
  if(profile?.motif && h>=3) {
    const {motif,wall:face,accent,rows}=profile;
    const spacing=Math.max(2.5,h/Math.max(1,rows)*1.25);
    const band=(y,d,c)=>panel(0,y,length,d,c);
    function bays(y,d,ratio,step=spacing,color=accent) {
      for(let x=-(start%step);x<length;x+=step) panel(x+step*(1-ratio)/2,y,step*ratio,d,color);
    }
    function floors(width,depth) {
      for(let n=0;n<rows;n++) bays((n+.17)/rows,depth/rows,width);
    }
    switch(motif) {
      case 'library':
        if(texture && h>=8) {
          const period=h*3.8, bandHeight=texture.height/4;
          for(let x=-(start%period);x<length;x+=period)
            ctx.drawImage(texture,0,bandHeight+1,texture.width,bandHeight-2,x,0,period,h);
        } else floors(.72,.38);
        break;
      case 'glass':
      case 'columns':
      case 'fins':
        band(.09,.87,accent);
        for(let i=1;i<rows;i++) band(i/rows,motif==='glass'?.018:.025,face);
        if(motif==='fins') {
          const step=spacing*(longFace?1.3:1.7);
          for(let x=-(start%step);x<length;x+=step) {
            panel(x,.07,step*.32,.92,face);
            panel(x+step*.32,.07,step*.18,.92,'rgba(27,37,40,.35)');
          }
        } else bays(.09,.87,motif==='columns'?.19:.09,spacing*1.3,face);
        break;
      case 'grid': floors(longFace?.77:.59,.68); break;
      case 'panels':
      case 'braced':
        bays(.03,.95,.055,h*.20,'#909798');
        if(motif==='braced') {
          band(0,.045,accent);band(.59,.04,accent);
          const w=Math.min(length*.32,h*.54);
          panel(0,.63,w,.37,'#6e7776');
          ctx.strokeStyle='#bcc3bf';ctx.lineWidth=Math.max(1,h*.035);
          ctx.beginPath();ctx.moveTo(0,h*.63);ctx.lineTo(w*.85,h);
          ctx.moveTo(w,h*.63);ctx.lineTo(w*.15,h);ctx.stroke();
        }
        break;
      case 'windows': floors(longFace?.54:.39,.47); break;
      case 'clinic': floors(.30,.47);break;
      case 'greenhouse':
        band(0,.32,accent); bays(0,.32,.10,h*.27,'#8e9c96');
        bays(.40,.50,.64,h*.72,'#786759');band(.61,.07,face);break;
      case 'ribbon': floors(longFace?.95:.63,.51); break;
      case 'balcony':
      case 'parking':
        for(let i=0;i<rows;i++) {
          band((i+.12)/rows,.59/rows,accent);
          bays((i+.12)/rows,.59/rows,.10,spacing*1.8,face);
          if(motif==='balcony') band((i+.56)/rows,.055/rows,'#d8d2be');
        }
        break;
      case 'timber':
      case 'eaves':
        band(.05,.16,'#51493d');band(.32,.53,accent);
        bays(.27,.64,.15,spacing*.56,face);band(.78,.05,face);break;
      case 'drum':
        band(.03,.17,'#5c5549');band(.3,.23,accent);bays(.32,.19,.24,spacing*.48,face);
        band(.65,.09,'#d2b59a');break;
      case 'shed':
      case 'shutters':
        band(0,motif==='shed'?.43:.19,accent);
        if(longFace && length>h*.9) {
          const width=Math.min(h*.8,length*.32);
          panel(length*.22,.56,width,.44,'#414847');
          if(motif==='shutters')panel(length*.63,.52,width,.48,'#d4be9d');
        }
        break;
      case 'canopy':
      case 'highbay':
        if(motif==='highbay') bays(.09,.09,.86,h*.36);
        if(longFace) {
          band(.49,.48,accent);bays(.67,.33,.52,h*.84,'#444944');
          band(.44,.09,'#797970');band(.44,.026,'#e0d9c6');
        }
        break;
      case 'upper':
        if(longFace) bays(.17,.36,.91);
        band(.80,.10,'#9b9786');break;
      case 'corner':
        {
          const width=length*(longFace?.51:.84),x=longFace ? length-width : 0;
          panel(x,0,width,.29,'#62635c');panel(x,.30,width,.33,accent);
          for(let i=0;i<5;i++) panel(x+i*width/5,.30,width*.025,.33,'#bbc8bc');
          panel(x,.64,width,.04,'#565b55');
        }
        break;
      case 'gable':
        if(longFace) {
          bays(.16,.31,.37,spacing*1.4);
          band(.65,.35,'#8c7e6c');
        } else {
          const w=length*.72, x=(length-w)*.5;
          ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x,h*.54);
          ctx.lineTo(length*.5,h*.25);ctx.lineTo(x+w,h*.54);ctx.lineTo(x+w,h);ctx.fill();
          panel(length*.49,.47,length*.018,.53,'#c0c4b6');
        }
        break;
      case 'tower':
        band(.7,.3,accent);panel(length*.77,.10,length*.09,.09,'#535c59');break;
      case 'vault':
        band(0,.52,accent);bays(.63,.28,.54,h*.58,'#68787b');break;
    }
  }
  if(dx*dy>0) panel(0,0,length,1,'rgba(45,47,42,.16)');
  ctx.restore();
}
function roofPath(ctx,item,h) {
  ctx.beginPath(); path(ctx,item.ring,h,false);
  for(const hole of item.holes) path(ctx,hole.ring,h,hole.reverse);
}
// 屋面细节使用楼体自身的长轴和短轴定位，转动观察方位时随楼体一起转动。
function roofDetails(ctx,item,pitch,motif) {
  let longest=0,ux=1,uy=0;
  for(let i=0,j=item.ring.length-1;i<item.ring.length;j=i++) {
    const a=item.ring[j],b=item.ring[i],dx=b[0]-a[0],dy=(b[1]-a[1])/pitch;
    const len=Math.hypot(dx,dy);
    if(len>longest){longest=len;ux=dx/len;uy=dy/len;}
  }
  const origin=item.ring[0], us=[],vs=[];
  for(const [x,y] of item.ring) {
    const dx=x-origin[0],dy=(y-origin[1])/pitch;
    us.push(dx*ux+dy*uy);vs.push(-dx*uy+dy*ux);
  }
  const u0=Math.min(...us),v0=Math.min(...vs),w=Math.max(...us)-u0,d=Math.max(...vs)-v0;
  function point(u,v,z=0){
    u=u0+w*u;v=v0+d*v;
    return [origin[0]+u*ux-v*uy,origin[1]+(u*uy+v*ux)*pitch-item.h-z];
  }
  function block(x,y,ww,dd,rise,top,side) {
    const a=point(x,y),b=point(x+ww,y),c=point(x+ww,y+dd),d=point(x,y+dd);
    const roof=[a,b,c,d].map(p=>[p[0],p[1]-rise]);
    for(let i=0;i<4;i++){
      const j=(i+1)%4,base=[a,b,c,d];
      poly(ctx,[base[i],base[j],roof[j],roof[i]],side);
    }
    poly(ctx,roof,top);
  }
  if(motif==='library') {
    poly(ctx,[point(.04,.27),point(.96,.27),point(.96,.36),point(.04,.36)],'#d9c9ae');
    poly(ctx,[point(.46,.03),point(.52,.03),point(.52,.92),point(.46,.92)],'#dacbb1');
    block(.19,.49,.25,.08,item.h*.12,'#bdc5ba','#526e71');
    block(.58,.46,.19,.09,item.h*.12,'#c4cac3','#587275');
  } else if(motif==='vault' || motif==='timber' || motif==='clinic') {
    const top=motif==='vault'?'#829095':'#857c6c',shade=motif==='vault'?'#64737a':'#655e53';
    poly(ctx,[point(-.1,0),point(1.1,0),point(1.1,.48),point(-.1,.48)],top);
    poly(ctx,[point(-.1,.48),point(1.1,.48),point(1.1,1),point(-.1,1)],shade);
  } else if(motif==='greenhouse') {
    block(.12,.13,.76,.68,item.h*.10,'#c9d6ca','#8a9c98');
    for(let i=1;i<8;i++) poly(ctx,[point(.12+i*.095,.13,item.h*.1),point(.13+i*.095,.13,item.h*.1),point(.13+i*.095,.81,item.h*.1),point(.12+i*.095,.81,item.h*.1)],'#9cafa9');
  } else if(motif==='tower') {
    block(.76,.28,.12,.35,item.h*.38,'#d7d4c5','#aaaa9f');
  } else if(motif==='stone' || motif==='chamber') {
    const positions=motif==='stone'?[[.14,.28],[.37,.7],[.56,.25],[.76,.56],[.89,.2]]:
      [[.12,.30],[.3,.26],[.5,.26],[.72,.26],[.12,.70],[.31,.73],[.51,.73],[.73,.73],[.84,.5]];
    for(const [u,v] of positions) poly(ctx,[point(u-.07,v),point(u-.04,v-.12),point(u+.06,v-.09),point(u+.09,v+.07),point(u,v+.12)],'#8b8677');
  }
}
function wallFace(a,b,ga,gb,h,contacts) {
  const bottom=(x,y,roofY)=>[x,Math.max(y,roofY)];
  const edge=[bottom(a[0],ga[1],a[1]-h)];
  if(contacts)for(const [x,y,f] of contacts)edge.push(bottom(x,y,a[1]+(b[1]-a[1])*f-h));
  return [...edge,[b[0],Math.max(b[1]-h,gb[1])],[b[0],b[1]-h],[a[0],a[1]-h]];
}
function building(ctx,item,fast,catColor,texture,pitch) {
  const b=item.b, ring=item.ring, h=item.h;
  const isLibrary=b.i==='770575330';
  const profile=b.x ? null : CampusFacades[b.i];
  const colors=isLibrary ? library : styles[b.x?'outside':b.cat] || styles.other;
  const baseRoof=profile?.motif ? profile.wall : colors[0];
  const side=(r,ground,sign,contacts)=>{
    let travelled=0;
    for(let i=0,j=r.length-1;i<r.length;j=i++) {
      // 朝向观察者的边：外环和中庭的可见面相反。
      const dx=r[i][0]-r[j][0], dy=r[i][1]-r[j][1];
      const length=Math.hypot(dx,dy/pitch);
      if(dx*sign>0) {
        const axis=item.axis, along=Math.abs(dx*axis[0]+dy/pitch*axis[1])>length*.76;
        const surface=wallFace(r[j],r[i],ground[j],ground[i],h,contacts?.[i]);
        ctx.save();ctx.beginPath();path(ctx,surface,0,false);ctx.clip();
        ctx.fillStyle=profile?.wall || colors[1];ctx.fill();
        wall(ctx,r[j],r[i],h,colors,profile,travelled,length,along,texture);
        ctx.restore();
      }
      travelled+=length;
    }
  };
  side(ring,item.ground,item.sign,item.contacts);
  for(const hole of item.holes){
    ctx.save();ctx.beginPath();path(ctx,hole.ring,h,false);ctx.clip();
    side(hole.ring,hole.ground,hole.wallSign,hole.contacts);
    ctx.restore();
  }
  roofPath(ctx,item,h);
  ctx.fillStyle=isLibrary ? library[0] : baseRoof; ctx.fill();
  if(profile?.motif && !isLibrary && profile.rows>0) {
    ctx.fillStyle='rgba(224,223,209,.58)';ctx.fill();
  }
  ctx.strokeStyle=b.n ? '#8b8976' : '#b8ae96';
  ctx.lineWidth=.65; if(!fast || b.n) ctx.stroke();
  if(fast || !b.n || item.width<12 || (h<3 && !['stone','chamber'].includes(profile?.motif))) return;
  ctx.save(); ctx.clip();
  const box=item.box;
  if(isLibrary && item.terrace && terrace.complete && terrace.naturalWidth){
    const t=item.terrace;ctx.transform(t.xx,t.xy,t.yx,t.yy,t.corner.x,t.corner.y);
    ctx.drawImage(terrace,0,0);
  } else if(b.i==='617112195') {
    const center=[(box.x0+box.x1)/2,(box.y0+box.y1)/2];
    const inner=ring.map(p=>[center[0]+.70*(p[0]-center[0]),center[1]+.70*(p[1]-center[1])-h]);
    poly(ctx,inner,'#a6aca0');
  } else if(['library','vault','timber','clinic','greenhouse','tower','stone','chamber'].includes(profile?.motif)) roofDetails(ctx,item,pitch,profile.motif);
  ctx.restore();
  if(catColor) {
    ctx.strokeStyle=catColor; ctx.globalAlpha=.32; ctx.lineWidth=.9;
    roofPath(ctx,item,h); ctx.stroke();
    ctx.globalAlpha=1;
  }
}
// 所有图层仍使用 Leaflet 经纬度；只在投影的最后一步旋转和压缩地面。
const base=L.CRS.EPSG3857;
const camera={angle:-24,pitch:.66,active:true};
const origin=base.latLngToPoint(L.latLng(33.6,130.218),0);
let cos,sin;
function setAngle(angle) {
  camera.angle=((angle%360)+360)%360;
  cos=Math.cos(angle*Math.PI/180); sin=Math.sin(angle*Math.PI/180);
}
setAngle(camera.angle);
const origin14=origin.multiplyBy(2**14);
function terrainLift(){
  return camera.study ? 0 : Math.sqrt(1-camera.pitch**2)/ItoTerrain.metres;
}
// 固定屏幕横坐标，沿视线回到地表。陡坡不收敛时用区间求交。
function groundXY(px,py){
  const x=px-origin14.x,y=(py-origin14.y)/camera.pitch;
  const u=origin14.x+x*cos+y*sin,v=origin14.y-x*sin+y*cos;
  const factor=terrainLift()/camera.pitch;
  if(!factor)return L.point(u,v);
  let d=0;
  const offset=d=>(ItoTerrain.elevation(u+sin*d,v+cos*d)-ItoTerrain.datum)*factor;
  for(let i=0;i<12;i++){
    const next=offset(d);
    if(Math.abs(next-d)<.000002)return L.point(u+sin*next,v+cos*next);
    d=next;
  }
  let lo=-45*factor,hi=230*factor;
  for(let k=0;k<26;k++){
    d=(lo+hi)/2;if(d<offset(d))lo=d;else hi=d;
  }
  return L.point(u+sin*d,v+cos*d);
}
function project14(p,height){
  const x=p.x-origin14.x,y=p.y-origin14.y;
  return L.point(origin14.x+x*cos-y*sin,origin14.y+(x*sin+y*cos)*camera.pitch
    -(height-ItoTerrain.datum)*terrainLift());
}
// 道路和建筑顶点在转动视角时复用墨卡托坐标与地面标高。
const groundPoints=new WeakMap();
const crs=Object.assign(Object.create(base),{
  latLngToPoint(ll,z) {
    if(!camera.active)return base.latLngToPoint(ll,z);
    let ground=groundPoints.get(ll);
    if(!ground || ground.lat!==ll.lat || ground.lng!==ll.lng){
      const p=base.latLngToPoint(ll,14);
      ground={p,height:ItoTerrain.elevation(p.x,p.y),lat:ll.lat,lng:ll.lng};
      groundPoints.set(ll,ground);
    }
    return project14(ground.p,ground.height).multiplyBy(2**(z-14));
  },
  pointToLatLng(p,z) {
    if(!camera.active)return base.pointToLatLng(p,z);
    const scale=2**(14-z);
    return base.pointToLatLng(groundXY(p.x*scale,p.y*scale),14);
  }
});
function corners(b) {return [b.getNorthWest(),b.getNorthEast(),b.getSouthEast(),b.getSouthWest()];}
function projectedBounds(map,b,z) {return L.bounds(corners(b).map(p=>map.project(p,z)));}
// 旋转后用四角包围盒处理视野、路线缩放与平移边界。
const MapView=L.Map.extend({
  getBounds() {
    const b=this.getPixelBounds();
    return L.latLngBounds([b.min,b.max,b.getTopRight(),b.getBottomLeft()].map(p=>this.unproject(p)));
  },
  getBoundsZoom(b,inside,padding) {
    if(!camera.active) return L.Map.prototype.getBoundsZoom.call(this,b,inside,padding);
    const z=this.getZoom()||0, box=projectedBounds(this,L.latLngBounds(b),z).getSize();
    const size=this.getSize().subtract(L.point(padding||[0,0]));
    const scale=(inside?Math.max:Math.min)(size.x/box.x,size.y/box.y);
    const zoom=this.getScaleZoom(scale,z),snap=this.options.zoomSnap;
    const snapped=snap?(inside?Math.ceil:Math.floor)(zoom/snap)*snap:zoom;
    return Math.min(this.getMaxZoom(),Math.max(this.getMinZoom(),snapped));
  },
  _getBoundsOffset(pixelBounds,b,z) {
    const q=projectedBounds(this,b,z),lo=q.min.subtract(pixelBounds.min),hi=q.max.subtract(pixelBounds.max);
    return L.point(this._rebound(lo.x,-hi.x),this._rebound(lo.y,-hi.y));
  }
});
const terrace=new Image();
terrace.src=document.currentScript.dataset.terrace || 'library-terrace.webp';
const texture=new Image();
texture.src=document.currentScript.dataset.texture || 'atlas-facades.jpg';
function area(r) {
  let a=0;
  for(let i=0,j=r.length-1;i<r.length;j=i++) a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];
  return a/2;
}
function contains(p,ring) {
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j];
    if((a[1]>p.y)!==(b[1]>p.y) && p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
  }
  return inside;
}
// 缓存每栋楼投影后的屋顶和墙面；拾取与绘图使用同一套几何与遮挡顺序。
const deckId='770575330', deckOccupants=new Set(['770575331','770575332','770575333']);
// 东区 DEM5A z15，在各轮廓点向外约 4 m 取样估计墙脚，避免平台与街道在同一像元内混合。
const libraryApproach=new Map([
  ['130.2262236,33.5981532',23.8],
  ['130.2262894,33.5980240',24.1],
  ['130.2263787,33.5979066',24.3],
  ['130.2265103,33.5977930',26.1],
  ['130.2266936,33.5976873',30.0],
  ['130.2268488,33.5976286',31.8],
  ['130.2270321,33.5975738',34.5],
  ['130.2271684,33.5975659',36.1],
  ['130.2273141,33.5975503',37.5],
  ['130.2273987,33.5975581',40.4],
  ['130.2267500,33.5992651',41.0],
  ['130.2265996,33.5991829',40.9],
  ['130.2264774,33.5990694',40.4],
  ['130.2263364,33.5989284',37.5],
  ['130.2262471,33.5987757',31.8],
  ['130.2262001,33.5986191',30.0],
  ['130.2261672,33.5984704',23.5],
  ['130.2261679,33.5984586',23.5],
  ['130.2261702,33.5984223',23.9],
  ['130.2261719,33.5983938',24.2],
  ['130.2261766,33.5983177',24.0],
]);
// 从西 1 号馆的底图轮廓按桥根两个角点分出连桥。二维底图仍用原始整栋多边形。
function westFootprints(feature) {
  const rings=feature.geometry.coordinates,outer=rings[0];
  const corner=(lng,lat)=>outer.findIndex(p=>Math.abs(p[0]-lng)<1e-7 && Math.abs(p[1]-lat)<1e-7);
  const a=corner(130.2197255,33.5964804),b=corner(130.2197283,33.5964294);
  if(a<0 || b<=a)return null;
  return {main:[[...outer.slice(0,a+1),...outer.slice(b)],...rings.slice(1)],
    bridge:[[...outer.slice(a,b+1),outer[a]]]};
}
// 桥面以西1馆9F、西2馆7F换算的两个楼面标高均值定位。栏杆和板厚为示意。
const bridgeDeck=(CampusLevels[10012235450][2]+8*(CampusLevels[10012235450][3]-CampusLevels[10012235450][2])/10
  +CampusLevels[10019151271][2]+6*(CampusLevels[10019151271][3]-CampusLevels[10019151271][2])/11)/2;
// 桥面标高为估算值（米）。端点来自步道与建筑共用的 OSM 节点。
const bridgeProfiles={
  // 中央区三跨均有独立的 PLATEAU 屋面。1－2 号馆按校方 30 m 通行层，
  // Big Sand 东侧沿用同层估算，西侧参考 West 1 号馆底标高。桥面宽度为示意。
  1388121576:{deck:30,cover:CampusLevels[1388121576][3]-30,deckWidth:4.5,
    ends:[[130.2233855,33.5973264],[130.2235026,33.597036]],
    name_zh:'Center 1－2号馆连廊',name_ja:'センター1・2号館渡り廊下',name_en:'Center 1–2 walkway'},
  1388121668:{deck:30,cover:CampusLevels[1388121668][3]-30,
    name_zh:'Center 2号馆－Big Sand 连廊',name_ja:'センター2号館・ビッグさんど連絡通路',name_en:'Center 2 – Big Sand walkway'},
  1388121573:{deck:CampusLevels[10012235450][2],cover:CampusLevels[1388121573][3]-CampusLevels[10012235450][2],
    name_zh:'Big Sand－West 1号馆连廊',name_ja:'ビッグさんど・ウエスト1号館連絡通路',name_en:'Big Sand – West 1 walkway'},
  1388121449:{deck:44.4,ends:[[130.2207063,33.5962267],[130.2207127,33.5961164]],
    name_zh:'西1号馆－Big Leaf 连桥',name_ja:'ウエスト1号館・ビッグリーフ連絡通路',name_en:'West 1 – Big Leaf walkway'},
  1388121673:{deck:27,cover:3.3,ends:[[130.2244001,33.597278],[130.2250094,33.5974527]],
    name_zh:'九大 Gate Bridge',name_ja:'九大ゲートブリッジ',name_en:'Kyudai Gate Bridge',
    piers:[[.14,.27],[.86,.73]]},
  1388137366:{deck:33.5,cover:3.3,ends:[[130.2253076,33.5979567],[130.2261702,33.5984223]],
    name_zh:'东区连络桥',name_ja:'イーストゾーン連絡橋',name_en:'East Zone connecting bridge',
    bend:[130.2257302,33.5980923],piers:[[.37,.37],[.74,.74]]}
};
function isBridgePath(f){
  if(f.properties.highway!=='footway' || f.geometry.length<2)return false;
  const matches=(p,q)=>p.lon===q[0] && p.lat===q[1];
  const a=f.geometry[0],b=f.geometry.at(-1);
  return Object.values(bridgeProfiles).some(({ends})=>ends &&
    ((matches(a,ends[0])&&matches(b,ends[1]))||(matches(a,ends[1])&&matches(b,ends[0]))));
}
// 桥板、栏杆、顶棚和桥墩共用投影几何，桥跨下方的空隙也保留在悬浮拾取中。
function bridgeMesh(t,profile,scale,at){
  const faces=[],slab=.55,unit=t.h/(slab+(profile.cover||1));
  const up=(p,m)=>[p[0],p[1]-m*unit];
  const face=(pts,color)=>faces.push({pts,color});
  const line=(a,b,color,width)=>faces.push({pts:[a,b],color,width:Math.max(.6,width)});
  if(profile.piers){
    const asPoint=q=>base.latLngToPoint(L.latLng(q[1],q[0]),14);
    const [a,b]=profile.ends.map(asPoint),k=profile.bend && asPoint(profile.bend);
    const lerp=(v,w,r)=>v.add(w.subtract(v).multiplyBy(r));
    const cut=k && a.distanceTo(k)/(a.distanceTo(k)+k.distanceTo(b));
    const axis=r=>!k ? lerp(a,b,r) : r<cut ? lerp(a,k,r/cut) : lerp(k,b,(r-cut)/(1-cut));
    for(const [toe,head] of profile.piers){
      const p=axis(toe),foot=at(p,ItoTerrain.elevation(p.x,p.y)),top=at(axis(head),profile.deck-slab);
      line([foot.x,foot.y],[top.x,top.y],'#939287',1.05*scale/ItoTerrain.metres);
    }
  }
  let deckRing=t.ring;
  if(profile.deckWidth){
    const [a,b]=profile.ends.map(([lon,lat])=>base.latLngToPoint(L.latLng(lat,lon),14));
    const d=b.subtract(a),normal=L.point(-d.y,d.x).multiplyBy(profile.deckWidth/(2*ItoTerrain.metres*a.distanceTo(b)));
    deckRing=[a.add(normal),b.add(normal),b.subtract(normal),a.subtract(normal)].map(p=>{
      const q=at(p,profile.deck-slab);return [q.x,q.y];
    });
  }
  const deckSign=-Math.sign(area(deckRing));
  const sides=front=>{
    for(let i=0,j=deckRing.length-1;i<deckRing.length;j=i++){
      const a=deckRing[j],b=deckRing[i],dx=b[0]-a[0],dy=b[1]-a[1];
      if((dx*deckSign>0)!==front)continue;
      if(front)face([a,b,up(b,slab),up(a,slab)],'#8c8d82');
      line(up(a,slab+1),up(b,slab+1),'#818779',.14*unit);
      const length=Math.hypot(dx,dy/camera.pitch)*ItoTerrain.metres/scale;
      const n=Math.max(1,Math.ceil(length/(profile.cover?4:2)));
      for(let j=0;j<n;j++){
        const p=[a[0]+dx*j/n,a[1]+dy*j/n];
        line(up(p,slab),up(p,slab+(profile.cover||1)),'#909587',.16*unit);
      }
    }
  };
  sides(false);face(deckRing.map(p=>up(p,slab)),'#d2cbbc');sides(true);
  if(profile.cover){
    const top=slab+profile.cover;
    for(let i=0,j=t.ring.length-1;i<t.ring.length;j=i++){
      const a=t.ring[j],b=t.ring[i];
      if((b[0]-a[0])*t.sign>0)face([up(a,top-.17),up(b,top-.17),up(b,top),up(a,top)],'#898d83');
    }
    face(t.ring.map(p=>up(p,top)),'#cecfc3');
  }
  return faces;
}
function drawBridge(ctx,mesh){
  ctx.save();
  for(const {pts,color,width} of mesh){
    if(!width){poly(ctx,pts,color);continue;}
    ctx.beginPath();ctx.moveTo(...pts[0]);ctx.lineTo(...pts[1]);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  ctx.restore();
}
// 约每个 DEM 格宽采样一次。按外墙长度求地坪分位数，避免折点密集的一翼主导整栋楼。
function wallGrades(ring){
  const lengths=ring.map((p,i)=>p.distanceTo(ring[(i+1)%ring.length]));
  const perimeter=lengths.reduce((sum,len)=>sum+len,0);
  const count=Math.max(4,Math.ceil(perimeter*ItoTerrain.metres/4)),values=[];
  let edge=0,start=0;
  for(let i=0;i<count;i++){
    const dist=perimeter*(i+.5)/count;
    while(edge<ring.length-1 && start+lengths[edge]<dist)start+=lengths[edge++];
    const a=ring[edge],b=ring[(edge+1)%ring.length],t=lengths[edge]?(dist-start)/lengths[edge]:0;
    values.push(ItoTerrain.elevation(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t));
  }
  return values.sort((a,b)=>a-b);
}
// 独立棚顶只画屋面、边梁和落地柱，梁下通行空间也用于拾取。
function canopyMesh(t,scale){
  const mesh=[],top=t.ring.map(p=>[p[0],p[1]-t.h]),unit=scale/ItoTerrain.metres;
  const edge=Math.max(.45,.16*unit);
  for(let i=0;i<top.length;i++){
    const a=top[i],b=top[(i+1)%top.length],g=t.ground[i];
    if(a[1]+edge<g[1])mesh.push({pts:[[a[0],a[1]+edge],g],width:Math.max(.65,.13*unit),color:'#9b998b'});
    mesh.push({pts:[a,b,[b[0],b[1]+edge],[a[0],a[1]+edge]],color:'#999586'});
  }
  mesh.push({pts:top,color:'#d8d2bd'});
  return mesh;
}
function attach(layer,meta) {
  layer.atlasBuilding=meta;
  // 从原始地理轮廓求长轴，不受旋转后像素取整影响。
  const geographicRings=meta.mainRings || layer.getLatLngs();
  const vertices=geographicRings[0];
  let ux=1,uy=0,longest=0;
  if(CampusFacades[meta.i]?.motif) for(let i=0,j=vertices.length-1;i<vertices.length;j=i++) {
    const a=base.project(vertices[j]),b=base.project(vertices[i]);
    const dx=b.x-a.x,dy=a.y-b.y,len=Math.hypot(dx,dy);
    if(len>longest){ux=dx/len;uy=dy/len;longest=len;}
  }
  const pavilion=TimberPavilions.get(meta.i,vertices);
  const footprint=geographicRings.map(r=>r.map(ll=>base.latLngToPoint(ll,14)));
  layer.atlasFootBounds=L.bounds(footprint[0]);
  const approach=footprint[0].map((p,i)=>{
    const ll=vertices[i];
    return (meta.i===deckId ? libraryApproach.get(ll.lng.toFixed(7)+','+ll.lat.toFixed(7)) : undefined)
      ?? ItoTerrain.elevation(p.x,p.y);
  });
  const heights=[...approach].sort((a,b)=>a-b);
  const survey=CampusFacades[meta.i],parts=CampusParts[meta.i];
  // 图书馆西侧临低地，屋顶是可步行平台。邻接讲堂与屋顶广场的 DEM 高程约为 41 m。
  const span=meta.bridge ? {deck:bridgeDeck} : bridgeProfiles[meta.i];
  const city=CampusLevels[meta.i],type=layer.feature.properties.building;
  const platform=deckOccupants.has(meta.i),librarySite=meta.i===deckId;
  const ordinary=!span && !librarySite && !meta.x && !['stone','lawn','chamber'].includes(survey?.motif);
  const samples=ordinary ? wallGrades(footprint[0]) : heights;
  const quantile=q=>samples[Math.floor((samples.length-1)*q)];
  const sourceBase=survey?.heightSource?.base ?? city?.[2] ?? (parts && Math.min(...parts.parts.map(p=>p.base)));
  const baseLevel=span ? span.deck-.55 : sourceBase ?? (librarySite ? heights[0] : platform ? 41 : quantile(.5));
  // 无实测匹配的低层体块参考校内同类实测屋顶到地面的中位高差。
  const fallback=type==='public'?4.5:type==='roof'?2:type==='university'?4:2.8;
  const estimated=ordinary && !city && !survey?.height && !parts;
  const roof=span ? span.deck+(span.cover||1) : librarySite ? 41 : city?.[3] ??
    (parts ? Math.max(...parts.parts.map(p=>p.roof)) : baseLevel+(survey?.height ?? (meta.x?5:fallback)));
  // 通常用外墙较低一侧的地坪作为地上窗带起点；坡上继续遮挡，坡下露出素墙。
  // 体育馆的独立模型自带地下层与入口平台；多段体量保留各自的绝对标高。
  const ref=platform ? 41 : quantile(.2);
  const floor=platform ? 41 : ordinary && !parts && meta.i!==Gym.id && roof>ref ? Math.max(baseLevel,ref) : baseLevel;
  layer.atlasLevels={floor,roof,low:Math.min(heights[0],samples[0]),high:Math.max(heights.at(-1),samples.at(-1)),estimated};
  const siteHeights=footprint.map((r,k)=>r.map((p,i)=>platform ? 41 : k===0 ? approach[i] : ItoTerrain.elevation(p.x,p.y)));
  // 长墙两端可能同高而中段遇到台地。只保留偏离直线超过 0.2 m 的边的采样。
  const breaks=ordinary && !platform && type!=='roof' && !parts && meta.i!==Gym.id && meta.i!==HE10.id
    ? footprint.map((r,k)=>r.map((b,i)=>{
      const j=(i+r.length-1)%r.length,a=r[j],za=siteHeights[k][j],zb=siteHeights[k][i];
      const n=Math.ceil(a.distanceTo(b)*ItoTerrain.metres/8),points=[];
      let curved=false;
      for(let m=1;m<n;m++){
        const f=m/n,p=a.add(b.subtract(a).multiplyBy(f)),z=ItoTerrain.elevation(p.x,p.y);
        if(Math.abs(z-(za+(zb-za)*f))>.2)curved=true;
        points.push({p,z,f});
      }
      return curved ? points : null;
    })) : null;
  const original=layer._project,flatHit=layer._containsPoint;
  layer._project=function() {
    original.call(this);
    this.atlasItem=null;
    if(!camera.active || !this._rings.length || !this._pxBounds) return;
    const map=this._map,scale=2**(map.getZoom()-14),origin=map.getPixelOrigin();
    const at=(p,height)=>project14(p,height).multiplyBy(scale).subtract(origin);
    const grounds=meta.x && !meta.mainRings ? this._rings.map(r=>r.map(p=>[p.x,p.y])) :
      footprint.map((r,k)=>r.map((p,i)=>{
        const q=at(p,siteHeights[k][i]);this._pxBounds.extend(q);return [q.x,q.y];
      }));
    const contacts=breaks?.map(r=>r.map(edge=>edge?.map(({p,z,f})=>{
      const q=at(p,z);this._pxBounds.extend(q);return [q.x,q.y,f];
    })));
    const rings=footprint.map(r=>r.map(p=>{const q=at(p,floor);return [q.x,q.y];})),ring=rings[0];
    const bb=this._pxBounds,h=(roof-floor)*scale*Math.sqrt(1-camera.pitch**2)/ItoTerrain.metres;
    const xy=L.bounds(ring.map(p=>L.point(p)));
    const box={x0:xy.min.x,y0:xy.min.y,x1:xy.max.x,y1:xy.max.y};
    bb.extend([box.x0,box.y0-h-2]);bb.extend([box.x1,box.y1+2]);
    const sign=-Math.sign(area(ring));
    const holes=rings.slice(1).map((r,i)=>{
      // 天井朝内，正面判定与相同绕向的外墙相反。绘图和拾取共用此符号。
      const wallSign=Math.sign(area(r));
      return {ring:r,ground:grounds[i+1],contacts:contacts?.[i+1],reverse:wallSign===-sign,wallSign};
    });
    this.atlasItem={b:meta,ring,ground:grounds[0],contacts:contacts?.[0],holes,sign,h,box,width:box.x1-box.x0,axis:[ux*cos-uy*sin,ux*sin+uy*cos],
      depth:box.y1+(floor-ItoTerrain.datum)*terrainLift()*scale};
    if(span || (ordinary && type==='roof')){
      // 独立连廊的平面轮廓也用来画地表投影，桥下仍可透视和拾取。
      if(span && !meta.bridge)this.atlasItem.bridgeShade=grounds[0];
      const mesh=span ? (this.atlasItem.bridgeMesh=bridgeMesh(this.atlasItem,span,scale,at))
        : (this.atlasItem.canopy=canopyMesh(this.atlasItem,scale));
      for(const {pts,width=0} of mesh)for(const [x,y] of pts){
        bb.extend([x-width,y-width]);bb.extend([x+width,y+width]);
      }
    }
    if(meta.i===deckId && !camera.study){
      const corner=at(L.point(57830349/16,26897772/16),roof);
      this.atlasItem.terrace={corner,xx:cos*scale/16,xy:sin*camera.pitch*scale/16,yx:-sin*scale/16,yy:cos*camera.pitch*scale/16};
    }
    const detail=meta.i===Gym.id ? (camera.cityReference ? Gym.lod1 : Gym) : meta.i===HE10.id ? HE10 : pavilion || CompoundBuildings[meta.i];
    if(detail && (!camera.study || camera.study===meta.i)) {
      const verticalScale=!camera.study && meta.i===HE10.id ? (roof-floor)/(roof-baseLevel) : 1;
      const model=detail.placement(this._map,camera.angle,camera.pitch,Boolean(camera.study),verticalScale);
      const anchor=base.latLngToPoint(L.latLng(detail.anchorLatLng),14);
      model.y+=(ItoTerrain.elevation(anchor.x,anchor.y)-(pavilion?.base ?? floor))*terrainLift()*scale;
      this.atlasItem.detail=detail;
      this.atlasItem.model=model;
      bb.extend([model.x,model.y]);
      bb.extend([model.x+model.img.canvas.width*model.scale,model.y+model.img.canvas.height*model.scale]);
    }
  };
  layer._containsPoint=function(p) {
    const t=this.atlasItem;
    if(!t) return !meta.bridge && flatHit.call(this,p);
    if(!this._pxBounds.contains(p)) return false;
    if(t.model) return t.detail.hit(t.model,p);
    const mesh=t.bridgeMesh || t.canopy;
    if(mesh)return mesh.some(({pts,width})=>width
      ? L.LineUtil.pointToSegmentDistance(p,L.point(pts[0]),L.point(pts[1]))<=width/2
      : contains(p,pts));
    const surface=t.h;
    const roof=L.point(p.x,p.y+surface);
    if(contains(roof,t.ring) && !t.holes.some(h=>contains(roof,h.ring))) return true;
    for(let i=0,j=t.ring.length-1;i<t.ring.length;j=i++){
      const a=t.ring[j],b=t.ring[i];
      if((b[0]-a[0])*t.sign>0 && contains(p,wallFace(a,b,t.ground[j],t.ground[i],surface,t.contacts?.[i]))) return true;
    }
    for(const hole of t.holes){
      if(!contains(roof,hole.ring))continue;
      for(let i=0,j=hole.ring.length-1;i<hole.ring.length;j=i++){
        const a=hole.ring[j],b=hole.ring[i];
        if((b[0]-a[0])*hole.wallSign>0 && contains(p,wallFace(a,b,hole.ground[j],hole.ground[i],surface,hole.contacts?.[i])))return true;
      }
    }
    return false;
  };
}
// 在同一屏幕横坐标比较两栋楼的地面轮廓。把楼面投影还原到同一标高后，
// 较大的纵坐标在前。仅在横截面能明确分开两个体量时约束绘制顺序。
function footprintOrder(a,b) {
  const left=Math.max(a.box.x0,b.box.x0),right=Math.min(a.box.x1,b.box.x1);
  if(right<=left)return 0;
  function span(t,x){
    let low=Infinity,high=-Infinity;
    const offset=t.depth-t.box.y1,r=t.ring;
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const p=r[j],q=r[i];
      if((p[0]>x)===(q[0]>x))continue;
      const y=p[1]+offset+(x-p[0])*(q[1]-p[1])/(q[0]-p[0]);
      low=Math.min(low,y);high=Math.max(high,y);
    }
    return [low,high];
  }
  let order=0;
  for(const f of [.5,.125,.875]){
    const x=left+(right-left)*f,[al,ah]=span(a,x),[bl,bh]=span(b,x);
    if(al>ah || bl>bh)continue;
    // 共边的桥端和外墙在相同标高应当重合，抵消屏幕坐标换算的浮点误差。
    const gapA=al-bh,gapB=bl-ah;
    const sign=Math.max(gapA,gapB)<-1e-6 ? 0 : Math.sign(gapA-gapB);
    if(!sign || (order && order!==sign))return 0;
    order=sign;
  }
  return order;
}
function orderBuildings(layers,view) {
  const depth=p=>camera.study && p.layer.atlasItem?.model ? Infinity : p.layer.atlasItem?.depth ?? Infinity;
  layers.sort((a,b)=>depth(a)-depth(b));
  if(!camera.study){
    const candidates=layers.filter(({layer:l})=>l.atlasItem?.ring && !l.atlasItem.b.bridge &&
      l.atlasItem.b.i!==deckId && (!view || view.intersects(l._pxBounds)));
    candidates.sort((a,b)=>a.layer._pxBounds.min.x-b.layer._pxBounds.min.x);
    const behind=new Map();
    for(let i=0;i<candidates.length;i++){
      const a=candidates[i],bounds=a.layer._pxBounds;
      for(let j=i+1;j<candidates.length;j++){
        const b=candidates[j],bb=b.layer._pxBounds;
        if(bb.min.x>bounds.max.x)break;
        if(!bounds.intersects(bb))continue;
        const sign=footprintOrder(a.layer.atlasItem,b.layer.atlasItem);
        if(!sign)continue;
        const front=sign>0?a:b,back=sign>0?b:a;
        if(!behind.has(front))behind.set(front,[]);
        behind.get(front).push(back);
      }
    }
    const seen=new Set(),ordered=[];
    function visit(node){
      if(seen.has(node))return;
      seen.add(node);
      for(const back of behind.get(node)||[])visit(back);
      ordered.push(node);
    }
    layers.forEach(visit);
    for(let i=0;i<layers.length;i++)layers[i]=ordered[i];
  }
  const parent=layers.findIndex(p=>p.layer.atlasItem?.b?.i===deckId);
  const child=layers.findIndex(p=>deckOccupants.has(p.layer.atlasItem?.b?.i));
  if(child>=0 && parent>child)layers.splice(child,0,layers.splice(parent,1)[0]);
}
function drawBridgeShades(ctx,layers,view){
  for(const {layer} of layers){
    const shade=layer.atlasItem?.bridgeShade;
    if(shade && view.intersects(layer._pxBounds))poly(ctx,shade,'rgba(76,70,58,.14)');
  }
}
function groundExtent(map,visible){
    const origin=map.getPixelOrigin(),scale=2**(14-map.getZoom());
    const extent=L.bounds([visible.min,visible.max,visible.getBottomLeft(),visible.getTopRight()].map(p=>{
      const q=p.add(origin).multiplyBy(scale);return groundXY(q.x,q.y);
    }));
    // 给高楼的屋顶与坡脚留余量。临时投影不改动正式画布的拾取边界。
    extent.min=extent.min.subtract([30,30]);extent.max=extent.max.add([30,30]);
    return extent;
}
const Renderer=L.Canvas.extend({
  drawGesture(ctx,anchor,screen,k,size,layers) {
    const map=this._map,origin=map.getPixelOrigin();
    const projected=map.project(anchor,map.getZoom());
    const min=projected.subtract(origin).subtract(screen.divideBy(k)),max=min.add(size.divideBy(k));
    const visible=L.bounds(min,max),extent=groundExtent(map,visible);
    const draw=this.woodland.visible(visible,extent);
    for(const layer of layers){
      if(!extent.intersects(layer.atlasFootBounds))continue;
      const preview=Object.create(layer);
      preview._project();
      if(preview.atlasItem && visible.intersects(preview._pxBounds))draw.push({layer:preview});
    }
    orderBuildings(draw,visible);
    ctx.save();ctx.scale(k,k);ctx.translate(-min.x,-min.y);
    if(!camera.study)drawBridgeShades(ctx,draw,visible);
    for(const {layer} of draw)this._drawBuilding(ctx,layer.atlasItem,layer.options?.color);
    ctx.restore();
  },
  setHoverGroup(group) {
    if(this._hoverGroup===group)return;
    for(const layers of [this._hoverGroup,group]){
      if(layers)for(const layer of layers)this._requestRedraw(layer);
    }
    this._hoverGroup=group;
  },
  _fillStroke(ctx,layer) {
    L.Canvas.prototype._fillStroke.call(this,ctx,layer);
    if(!camera.active && this._hoverGroup?.includes(layer)){
      ctx.save();ctx.fillStyle='rgba(255,178,58,.5)';ctx.fill('evenodd');
      ctx.strokeStyle='#ad7628';ctx.lineWidth=2;ctx.stroke();ctx.restore();
    }
  },
  _draw() {
    if(!camera.active || !this.woodland)return L.Canvas.prototype._draw.call(this);
    const map=this._map,view=this._bounds,origin=map.getPixelOrigin();
    const key=[map.getZoom(),origin.x,origin.y,view.min.x,view.min.y,view.max.x,view.max.y,
      camera.angle,camera.pitch,camera.study].join('|');
    if(key!==this._treeKey){
      this._treeItems=this.woodland.visible(view,groundExtent(map,view));
      this._treeKey=key;
    }
    const layers=this._treeItems.slice();
    for(let p=this._drawFirst;p;p=p.next)layers.push(p);
    orderBuildings(layers,view);
    // Leaflet 的拾取链只包含建筑；画布仍将可见树木与建筑按同一顺序交错绘制。
    const buildings=layers.filter(p=>!p.layer.atlasItem?.tree);
    buildings.forEach((p,i)=>{p.prev=buildings[i-1];p.next=buildings[i+1];});
    this._drawFirst=buildings[0];this._drawLast=buildings.at(-1);
    const ctx=this._ctx,dirty=this._redrawBounds;
    ctx.save();this._drawing=true;
    try{
      if(dirty){
        const size=dirty.getSize();ctx.beginPath();ctx.rect(dirty.min.x,dirty.min.y,size.x,size.y);ctx.clip();
      }
      if(!camera.study)drawBridgeShades(ctx,layers,dirty||view);
      for(const {layer} of layers){
        const tree=layer.atlasItem?.tree;
        if(tree){
          if(!dirty || (tree.x<=dirty.max.x && tree.y<=dirty.max.y &&
            tree.x+tree.img.canvas.width*tree.scale>=dirty.min.x && tree.y+tree.img.canvas.height*tree.scale>=dirty.min.y))
            CampusWoodland.draw(ctx,tree);
        }else if(!dirty || layer._pxBounds?.intersects(dirty))layer._updatePath();
      }
    }finally{this._drawing=false;ctx.restore();}
  },
  _updatePoly(layer,closed) {
    const t=layer.atlasItem;
    if(!camera.active && layer.atlasBuilding?.bridge)return;
    if(!camera.active||!t) return L.Canvas.prototype._updatePoly.call(this,layer,closed);
    if(!this._drawing || !this._bounds.intersects(layer._pxBounds)) return;
    if(!camera.study && this._hoverGroup?.includes(layer)){
      // 只给本栋绘制出来的像素着色，透明中庭、挑檐空隙及后续前景的遮挡都保留。
      const bb=layer._pxBounds,view=this._bounds;
      const x=Math.max(view.min.x,Math.floor(bb.min.x)-2),y=Math.max(view.min.y,Math.floor(bb.min.y)-2);
      const w=Math.min(view.max.x,Math.ceil(bb.max.x)+2)-x,h=Math.min(view.max.y,Math.ceil(bb.max.y)+2)-y;
      if(w<=0 || h<=0)return;
      const scale=this._ctx.getTransform().a,canvas=this._tintCanvas??=document.createElement('canvas');
      const pw=Math.ceil(w*scale),ph=Math.ceil(h*scale);
      if(canvas.width!==pw)canvas.width=pw;
      if(canvas.height!==ph)canvas.height=ph;
      const buf=canvas.getContext('2d');
      buf.setTransform(scale,0,0,scale,-x*scale,-y*scale);buf.clearRect(x,y,w,h);
      this._drawBuilding(buf,t,layer.options.color);
      buf.save();buf.globalCompositeOperation='source-atop';buf.fillStyle='rgba(255,178,58,.46)';
      buf.fillRect(x,y,w,h);buf.restore();
      this._ctx.drawImage(canvas,x,y,pw/scale,ph/scale);
      return;
    }
    this._drawBuilding(this._ctx,t,layer.options.color);
  },
  _drawBuilding(ctx,t,color) {
    if(t.tree)return CampusWoodland.draw(ctx,t.tree);
    if(t.model)return t.detail.draw(ctx,t.model);
    if(camera.study) {
      roofPath(ctx,t,0);ctx.fillStyle='#d8d3c3';ctx.fill();
      ctx.strokeStyle='#b9b7a7';ctx.lineWidth=.7;ctx.stroke();return;
    }
    if(t.bridgeMesh || t.canopy)return drawBridge(ctx,t.bridgeMesh || t.canopy);
    building(ctx,t,false,t.b.n && !t.b.x && color,
      texture.complete && texture.naturalWidth ? texture : null,camera.pitch);
  }
});
return {camera,setAngle,crs,groundXY,MapView,Renderer,attach,project14,westFootprints,bridgeProfiles,isBridgePath,contains,projectedBounds,texture};
})();
