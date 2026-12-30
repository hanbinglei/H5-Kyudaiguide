// 坐标均为 z14 全球墨卡托像素。高度、道路、站点与地形绘制共用这一个投影。
const ItoTerrain=(()=>{
  const {x,y,w,h}=ItoDEM, bytes=Uint8Array.from(atob(ItoDEM.data),v=>v.charCodeAt(0));
  const grid=new Int16Array(bytes.buffer), metres=40075016.686*Math.cos(33.6*Math.PI/180)/2**22;
  const datum=40;
  function elevation(u,v){
    u=Math.max(0,Math.min(w-1.00001,u-x));v=Math.max(0,Math.min(h-1.00001,v-y));
    const i=Math.floor(u),j=Math.floor(v),p=j*w+i,dx=u-i,dy=v-j;
    return ((grid[p]*(1-dx)+grid[p+1]*dx)*(1-dy)+(grid[p+w]*(1-dx)+grid[p+w+1]*dx)*dy)*.1;
  }
  const texture=new Image(),mips=[];
  texture.src=document.currentScript.dataset.land || 'terrain.webp';
  function addTo(map,atlas){
    const Tiles=L.GridLayer.extend({
      createTile(coord){
        const canvas=document.createElement('canvas');
        const size=128;canvas.width=canvas.height=size;
        if(atlas.camera.study || !mips.length)return canvas;
        const zoom=coord.z,scale=2**(14-zoom),left=coord.x*256*scale,top=coord.y*256*scale;
        if(!atlas.camera.active){
          const span=256*scale*4;
          canvas.getContext('2d').drawImage(texture,(left-x)*4,(top-y)*4,span,span,0,0,size,size);
          return canvas;
        }
        const step=2*scale, stride=8;
        const mip=mips[Math.max(0,Math.min(mips.length-1,Math.floor(Math.log2(step*4))))];
        const ctx=canvas.getContext('2d'),img=ctx.createImageData(size,size),dest=img.data;
        function line(row){
          const points=[];
          for(let col=0;col<=size;col+=stride)points.push(atlas.groundXY(left+(col+.5)*step,top+(row+.5)*step));
          return points;
        }
        let north=line(0);
        for(let row=0;row<size;row+=stride){
          const south=line(row+stride);
          for(let col=0;col<size;col+=stride){
            const k=col/stride,a=north[k],b=north[k+1],c=south[k],d=south[k+1];
            for(let j=0;j<stride;j++){
              const t=j/stride;
              let u=a.x+(c.x-a.x)*t,v=a.y+(c.y-a.y)*t;
              const du=(b.x+(d.x-b.x)*t-u)/stride,dv=(b.y+(d.y-b.y)*t-v)/stride;
              let pos=((row+j)*size+col)*4;
              for(let i=0;i<stride;i++,pos+=4,u+=du,v+=dv){
                const tx=Math.floor((u-x)*mip.scale),ty=Math.floor((v-y)*mip.scale);
                if(tx<0 || ty<0 || tx>=mip.w || ty>=mip.h)continue;
                const q=(ty*mip.w+tx)*4;
                dest[pos]=mip.rgba[q];dest[pos+1]=mip.rgba[q+1];dest[pos+2]=mip.rgba[q+2];dest[pos+3]=255;
              }
            }
          }
          north=south;
        }
        ctx.putImageData(img,0,0);
        return canvas;
      }
    });
    const tiles=new Tiles({pane:'tilePane',keepBuffer:0,noWrap:true,updateWhenIdle:true,minZoom:0,maxZoom:21}).addTo(map);
    function ready(){
      let source=texture;
      for(let i=0;i<6;i++){
        const canvas=document.createElement('canvas');
        canvas.width=Math.ceil(texture.width/2**i);canvas.height=Math.ceil(texture.height/2**i);
        const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,canvas.width,canvas.height);
        mips.push({w:canvas.width,h:canvas.height,scale:4/2**i,rgba:ctx.getImageData(0,0,canvas.width,canvas.height).data});source=canvas;
      }
      map.getContainer().classList.add('terrain-ready');tiles.redraw();
    }
    if(texture.complete && texture.naturalWidth)ready();else texture.addEventListener('load',ready,{once:true});
    return tiles;
  }
  return {elevation,metres,datum,addTo};
})();
