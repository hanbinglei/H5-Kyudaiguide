// 手势中的底图按地面切平面变换，可见楼体逐帧按新朝向重画。松手后用正式地形投影校准全部图层。
function installMapCamera(map,atlas,renderer,getBuildings,clearHover){
  const root=map.getContainer(),pane=map.getPane('mapPane');
  const stage=document.createElement('div');stage.className='atlas-stage';
  pane.before(stage);stage.appendChild(pane);
  const compass=document.getElementById('atlas-turn'),hint=document.getElementById('camera-hint');
  const canvas=document.createElement('canvas');canvas.className='atlas-preview';
  const ctx=canvas.getContext('2d'),rad=Math.PI/180,homePitch=.66;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const delta=a=>((a+180)%360+360)%360-180;
  const enabled=()=>atlas.camera.active && !atlas.camera.study;
  let gesture=null,frame=0,blockClick=0,touchDrain=false,restoreDrag=false,hintTimer=0;
  function indicator(angle,pitch){
    // 屏幕上的北向也受俯仰投影影响。
    const direction=Math.atan2(Math.sin(angle*rad),Math.cos(angle*rad)*pitch)/rad;
    compass.firstElementChild.style.transform='rotate('+direction+'deg)';
  }
  function sync(){
    indicator(atlas.camera.angle,atlas.camera.pitch);
    if(atlas.camera.active)map.touchZoom.disable();else map.touchZoom.enable();
    compass.hidden=!atlas.camera.active;
    if(compass.hidden)hint.hidden=true;
  }
  function point(e){
    const r=root.getBoundingClientRect();return L.point(e.clientX-r.left,e.clientY-r.top);
  }
  function begin(kind,p){
    map.stop();clearHover();hint.hidden=true;
    const angle=atlas.camera.angle,pitch=atlas.camera.pitch,z=map.getZoom();
    gesture={kind,start:p,screen:p,geo:map.containerPointToLatLng(p),angle,pitch,z,
      startAngle:angle,startPitch:pitch,startZoom:z,baseAngle:angle,basePitch:pitch,
      baseScreen:p,layers:getBuildings(),moved:false};
  }
  function commit(g,final){
    const zoom=clamp(Math.round(g.z),map.getMinZoom(),map.getMaxZoom());
    const changed=Math.abs(delta(atlas.camera.angle-g.angle))>.0001 || atlas.camera.pitch!==g.pitch ||
      map.getZoom()!==zoom || map.latLngToContainerPoint(g.geo).distanceTo(g.screen)>1;
    atlas.setAngle(g.angle);atlas.camera.pitch=g.pitch;
    const centre=map.unproject(map.project(g.geo,zoom).add(map.getSize().divideBy(2)).subtract(g.screen),zoom);
    stage.style.transform='';root.classList.remove('atlas-gesture');canvas.remove();
    if(changed)map._resetView(centre,zoom,true);
    if(final && map.options.maxBounds)map.panInsideBounds(map.options.maxBounds,{animate:false});
    indicator(g.angle,g.pitch);
    g.baseAngle=g.angle;g.basePitch=g.pitch;g.baseScreen=map.latLngToContainerPoint(g.geo);
  }
  function paint(){
    frame=0;
    const g=gesture;if(!g || !g.moved)return;
    const k=2**(g.z-map.getZoom()),turn=delta(g.angle-g.baseAngle)*rad,size=map.getSize();
    // 过大的变换会移出原底图覆盖范围，补一次真实地形后继续拖动。
    if(Math.abs(turn)>.64 || k>1.85 || k<.56 || g.baseScreen.distanceTo(g.screen)>Math.min(size.x,size.y)*.35){
      commit(g,false);return;
    }
    const co=Math.cos(turn),si=Math.sin(turn),p=g.pitch,base=g.basePitch;
    const a=k*co,b=k*p*si,c=-k*si/base,d=k*p*co/base;
    const matrix=new DOMMatrix([a,b,c,d,g.screen.x-a*g.baseScreen.x-c*g.baseScreen.y,
      g.screen.y-b*g.baseScreen.x-d*g.baseScreen.y]);
    stage.style.transform=matrix.toString();
    root.classList.add('atlas-gesture');
    if(renderer._container){
      if(!canvas.isConnected)renderer._container.before(canvas);
      if(canvas.width!==size.x)canvas.width=size.x;
      if(canvas.height!==size.y)canvas.height=size.y;
      const offset=map.layerPointToContainerPoint([0,0]);
      canvas.style.transform='translate('+(-offset.x)+'px,'+(-offset.y)+'px) '+matrix.inverse().toString();
      ctx.clearRect(0,0,size.x,size.y);
      const old=atlas.camera.angle,oldPitch=atlas.camera.pitch;
      try{
        atlas.setAngle(g.angle);atlas.camera.pitch=g.pitch;
        renderer.drawGesture(ctx,g.geo,g.screen,k,size,g.layers);
      }finally{atlas.setAngle(old);atlas.camera.pitch=oldPitch;}
    }
    indicator(g.angle,g.pitch);
  }
  function schedule(){
    gesture.moved=true;
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function finish(){
    cancelAnimationFrame(frame);frame=0;
    const g=gesture;gesture=null;
    if(g?.moved){commit(g,true);blockClick=performance.now()+250;}
    if(restoreDrag){map.dragging.enable();restoreDrag=false;}
  }
  function useEvent(e){e.preventDefault();e.stopImmediatePropagation();}
  function mouseStart(e){
    if(!enabled() || gesture || !((e.button===2)||(e.button===0&&e.ctrlKey)))return;
    if(e.target.closest('.leaflet-popup,.leaflet-control'))return;
    useEvent(e);begin('mouse',point(e));
  }
  function orbit(dx,dy){
    const g=gesture;if(!g.moved && Math.hypot(dx,dy)<3)return;
    g.angle=g.startAngle+dx*.5;
    g.pitch=Math.sin(clamp(Math.asin(g.startPitch)/rad+dy*.22,25,76)*rad);
    schedule();
  }
  root.addEventListener('pointerdown',()=>{if(!gesture&&!touchDrain)blockClick=0;},true);
  root.addEventListener('mousedown',mouseStart,true);
  root.addEventListener('contextmenu',e=>{if(enabled() && !e.target.closest('.leaflet-popup,.leaflet-control'))useEvent(e);},true);
  window.addEventListener('mousemove',e=>{
    const g=gesture;if(g?.kind!=='mouse')return;
    const v=point(e).subtract(g.start);
    useEvent(e);orbit(v.x,v.y);
  },true);
  window.addEventListener('mouseup',e=>{
    if(gesture?.kind==='mouse'){useEvent(e);finish();}
  },true);
  root.addEventListener('click',e=>{if(performance.now()<blockClick)useEvent(e);},true);

  function pair(touches){
    const a=point(touches[0]),b=point(touches[1]),v=b.subtract(a);
    return {mid:a.add(b).divideBy(2),length:Math.max(1,a.distanceTo(b)),angle:Math.atan2(v.y,v.x)/rad};
  }
  const capture={capture:true,passive:false};
  root.addEventListener('touchstart',e=>{
    if(!enabled() || e.target.closest('.leaflet-popup,.leaflet-control'))return;
    if(touchDrain){useEvent(e);return;}
    if(gesture?.kind==='touch'){useEvent(e);return;}
    if(e.touches.length!==2 || gesture)return;
    useEvent(e);restoreDrag=map.dragging.enabled();map.dragging.disable();
    const v=pair(e.touches);begin('touch',v.mid);
    Object.assign(gesture,{last:v.angle,twist:0,length:v.length,mode:null});
  },capture);
  root.addEventListener('touchmove',e=>{
    if(touchDrain){useEvent(e);return;}
    const g=gesture;if(g?.kind!=='touch')return;
    useEvent(e);if(e.touches.length!==2)return;
    const v=pair(e.touches),shift=v.mid.subtract(g.start),ratio=v.length/g.length;
    g.twist+=delta(v.angle-g.last);g.last=v.angle;
    if(!g.mode){
      if(Math.abs(g.twist)>4 || Math.abs(Math.log2(ratio))>.065)g.mode='orbit';
      else if(Math.abs(shift.y)>10 && Math.abs(shift.y)>Math.abs(shift.x)*1.5)g.mode='tilt';
      else if(Math.abs(shift.x)>10)g.mode='orbit';else return;
    }
    if(g.mode==='tilt'){
      g.pitch=Math.sin(clamp(Math.asin(g.startPitch)/rad+shift.y*.24,25,76)*rad);
    }else{
      g.angle=g.startAngle+g.twist;
      g.z=clamp(g.startZoom+Math.log2(ratio),map.getMinZoom(),map.getMaxZoom());g.screen=v.mid;
    }
    schedule();
  },capture);
  function touchEnd(e){
    if(gesture?.kind!=='touch' && !touchDrain)return;
    useEvent(e);if(e.touches.length>=2 && e.type!=='touchcancel')return;
    touchDrain=e.touches.length>0;finish();
  }
  root.addEventListener('touchend',touchEnd,capture);
  root.addEventListener('touchcancel',touchEnd,capture);
  window.addEventListener('blur',()=>{touchDrain=false;finish();});
  map.on('resize',finish);

  function step(angle,pitch){
    if(!enabled())return;
    finish();begin('key',map.getSize().divideBy(2));
    gesture.angle=angle;gesture.pitch=pitch;gesture.moved=true;finish();
  }
  let compassDragged=false;
  compass.onpointerdown=e=>{
    if(!enabled() || !e.isPrimary || e.button!==0 || gesture)return;
    compassDragged=false;begin('compass',map.getSize().divideBy(2));
    gesture.pointer=point(e);compass.setPointerCapture(e.pointerId);
  };
  compass.onpointermove=e=>{
    if(!e.isPrimary || gesture?.kind!=='compass')return;
    const v=point(e).subtract(gesture.pointer);orbit(v.x,v.y);
    compassDragged=gesture.moved;
  };
  compass.onlostpointercapture=()=>{if(gesture?.kind==='compass')finish();};
  compass.onclick=e=>{
    if(!compassDragged || e.detail===0)step(0,homePitch);
    compassDragged=false;
  };
  compass.onkeydown=e=>{
    const cam=atlas.camera;
    if(e.key==='Home'){e.preventDefault();step(0,homePitch);}
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();const degrees=Math.asin(cam.pitch)/rad;
      step(cam.angle+(e.key==='ArrowRight'?15:e.key==='ArrowLeft'?-15:0),
        Math.sin(clamp(degrees+(e.key==='ArrowUp'?5:e.key==='ArrowDown'?-5:0),25,76)*rad));
    }
  };
  function setLanguage(lang){
    const help={
      zh:['点按回正，拖动指南针转动视角','右键或 Ctrl＋拖动可左右旋转、上下调俯仰','双指转动或捏合缩放，双指上下滑动调俯仰'],
      ja:['北向きと傾きを戻す','右ドラッグまたは Ctrl＋ドラッグで回転・傾斜','2本指で回転・ズーム、上下にスライドして傾斜'],
      en:['Reset north and tilt','Right-drag or Ctrl-drag to rotate and tilt','Twist to rotate, pinch to zoom, slide two fingers vertically to tilt']
    };
    const [reset,mouse,touch]=help[lang]||help.en;
    hint.textContent=matchMedia('(pointer: coarse)').matches?touch:mouse;
    compass.title=reset+' · '+hint.textContent;compass.setAttribute('aria-label',reset);
    clearTimeout(hintTimer);
    let show=true;try{show=!sessionStorage.getItem('ito-camera-hint');sessionStorage.setItem('ito-camera-hint','1');}catch{}
    hint.hidden=!show || !enabled();hintTimer=setTimeout(()=>{hint.hidden=true;},6500);
  }
  sync();return {sync,setLanguage,finish};
}
