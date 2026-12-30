function pixelBuilding({id,faces,toMap,pivot,anchorLatLng,density=6,distance=105}) {
  // 正交投影后用深度缓冲逐像素遮挡，同一套面用于地图和近景。固定采样密度避免缩放时纹理变糊。

  let cached;
  function sprite(angle,pitch,near,verticalScale=1) {
    if(cached && cached.angle===angle && cached.pitch===pitch && cached.near===near && cached.verticalScale===verticalScale) return cached;
    const turn=angle*Math.PI/180,c=Math.cos(turn),s=Math.sin(turn),up=Math.sqrt(1-pitch*pitch);
    function axes(x,y) {
      const [east,south]=toMap(x,y);
      const across=east*c-south*s,toward=east*s+south*c;
      return [across,toward];
    }
    const [pivotX,pivotY]=axes(...pivot);
    function project([x,y,z]) {
      z*=verticalScale;
      const [across,toward]=axes(x,y),dist=(toward-pivotY)*up+z*pitch;
      // 近景用透视投影；降低观察点即可看到檐底。地图总览仍与地理底图共用正交投影。
      const k=near?distance/(distance-dist):1;
      return [(pivotX+(across-pivotX)*k)*density,(pivotY*pitch+((toward-pivotY)*pitch-z*up)*k)*density,near?k:dist];
    }
    const projected=faces.map(f=>({p:f.points.map(project),colour:f.colour}));
    const points=projected.flatMap(f=>f.p);
    const minX=Math.floor(Math.min(...points.map(p=>p[0])))-1,minY=Math.floor(Math.min(...points.map(p=>p[1])))-1;
    const width=Math.ceil(Math.max(...points.map(p=>p[0])))-minX+2,height=Math.ceil(Math.max(...points.map(p=>p[1])))-minY+2;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(width,height),zbuf=new Float32Array(width*height).fill(-Infinity);
    function triangle(a,b,c,color) {
      const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
      if(Math.abs(det)<.001)return;
      const x0=Math.floor(Math.min(a[0],b[0],c[0])),x1=Math.ceil(Math.max(a[0],b[0],c[0]));
      const y0=Math.floor(Math.min(a[1],b[1],c[1])),y1=Math.ceil(Math.max(a[1],b[1],c[1]));
      for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++) {
        const vx=x+.5-a[0],vy=y+.5-a[1],u=(vx*ey-vy*ex)/det,v=(dx*vy-dy*vx)/det;
        if(u<0 || v<0 || u+v>1.00001)continue;
        const pos=(y-minY)*width+x-minX,z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);
        if(z<zbuf[pos]-.00001)continue;
        zbuf[pos]=z;const i=pos*4;
        pixels.data[i]=color>>16;pixels.data[i+1]=(color>>8)&255;pixels.data[i+2]=color&255;pixels.data[i+3]=255;
      }
    }
    for(const {p,colour} of projected){triangle(p[0],p[1],p[2],colour);if(p.length===4)triangle(p[0],p[2],p[3],colour);}
    ctx.putImageData(pixels,0,0);
    cached={canvas,pixels:pixels.data,minX,minY,density,angle,pitch,near,verticalScale};return cached;
  }
  function placement(map,angle,pitch,near,verticalScale=1) {
    const img=sprite(angle,pitch,near,verticalScale),anchor=map.latLngToLayerPoint(anchorLatLng);
    const scale=L.CRS.EPSG3857.scale(map.getZoom())/(40075016.686*Math.cos(33.6*Math.PI/180))/density;
    return {img,scale,x:anchor.x+img.minX*scale,y:anchor.y+img.minY*scale};
  }
  function draw(ctx,place) {
    const {img,scale,x,y}=place;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(img.canvas,x,y,img.canvas.width*scale,img.canvas.height*scale);ctx.restore();
  }
  function hit(place,p) {
    const {img,scale,x,y}=place,u=Math.floor((p.x-x)/scale),v=Math.floor((p.y-y)/scale);
    return u>=0 && v>=0 && u<img.canvas.width && v<img.canvas.height && img.pixels[(v*img.canvas.width+u)*4+3]>0;
  }
  return {id,placement,draw,hit,sprite,anchorLatLng};
}

// 沿各边取截带，覆盖凹多边形以及入口的折角。
function capFootprint(face,ring,z,color) {
  const cuts=[...new Set(ring.map(p=>p[0]))].sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
    const left=cuts[i-1],right=cuts[i],middle=(left+right)/2;
    const ys=[];
    ring.forEach((a,k)=>{
      const b=ring[(k+1)%ring.length];
      if(middle<=Math.min(a[0],b[0]) || middle>=Math.max(a[0],b[0]))return;
      const at=x=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
      ys.push([at(left),at(right)]);
    });
    ys.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
    for(let j=0;j<ys.length;j+=2)face([[left,ys[j][0],z],[right,ys[j][1],z],
      [right,ys[j+1][1],z],[left,ys[j+1][0],z]],color);
  }
}
