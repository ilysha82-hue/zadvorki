import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';
import { CELL, COLS, ROWS, WIDTH, DEPTH, centers, footprint, covers, canPlace, position } from './layout.js';

const $=id=>document.getElementById(id);
const goods=[['house','Дом',400,'🏠'],['garage','Гараж',260,'🚗'],['bed','Овощная грядка',60,'🥬'],['carrots','Морковь',65,'🥕'],['berries','Ягодная грядка',75,'🍓'],['flowers','Клумба',45,'🌷'],['tree','Яблоня',120,'🌳'],['pine','Ель',110,'🌲'],['birch','Берёза',105,'🌿'],['bench','Скамейка',80,'🪑'],['well','Колодец',160,'🪣'],['greenhouse','Теплица',240,'🌱'],['shed','Сарай',200,'🏡']];
const roofs=['#357d91','#686d27','#b4442b','#253e78'];
const doors=['#345c50','#a04d35','#3c5b88','#72523d'];
const shutters=['#386b77','#668347','#a75a41','#e6d6a5'];
const roofTypes=[['gable','Двускатная'],['hip','Вальмовая'],['flat','Плоская']];
const defaults=()=>({door:doors[0],shutters:shutters[0],roofType:'gable'});
const initial=()=>({money:2400,selected:5,plots:centers.map((_,i)=>({owned:i===5,roof:roofs[i%4],fence:'wood',gate:'wood',items:[],...defaults()}))});
// A new map uses its own save slot; the previous prototype save remains intact.
let state=initial();try{const s=JSON.parse(localStorage.getItem('zadvorki-v2'));if(s&&s.plots?.length===12&&Number.isFinite(s.money)&&s.plots.every(p=>Array.isArray(p.items)&&roofs.includes(p.roof))&&Number.isInteger(s.selected)&&s.selected>=0&&s.selected<12)state=s;state.plots.forEach(p=>Object.assign(p,{...defaults(),gate:'wood'},p));}catch{}
let selected=null,rotation=0,erase=false,gridOn=true;
const scene=new THREE.Scene();scene.background=new THREE.Color('#90aa78');
const renderer=new THREE.WebGLRenderer({canvas:$('scene'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
const camera=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,.1,180);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableRotate=false;controls.enableDamping=true;controls.minDistance=18;controls.maxDistance=145;controls.mouseButtons={LEFT:null,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN};controls.target.set(0,0,1);camera.position.set(22,76,80);controls.update();
scene.add(new THREE.HemisphereLight('#fdf4d5','#4a6b45',1.8));const sun=new THREE.DirectionalLight('#fff0c8',2.5);sun.position.set(-30,60,-25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,far:160});sun.shadow.normalBias=.04;scene.add(sun);
const mats=new Map();function mat(color){if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.85}));return mats.get(color);}
function box(g,x,y,z,w,h,d,c){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function ball(g,x,y,z,r,c,detail=1){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,detail),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function cylinder(g,x,y,z,r,h,c,n=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,n),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function roof(g,x,y,z,w,d,c){const shape=new THREE.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,w*.34);shape.lineTo(w/2,0);shape.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),mat(c));m.position.set(x,y,z-d/2);m.castShadow=true;g.add(m);for(let i=0;i<12;i++){const xx=-w/2+(i+.5)*w/12;for(const side of [-1,1]){const tile=box(g,x+xx,y+(w/2-Math.abs(xx))*.68+.035,z+side*d*.24,w/12-.025,.065,d*.48-.025,c);tile.rotation.z=xx<0?Math.atan(.68):-Math.atan(.68);}}}
function tree(g,x,z,fruit=false){cylinder(g,x,.8,z,.16,1.6,'#86603b');ball(g,x,2,z,1.0,'#6eab31');ball(g,x-.5,1.8,z+.15,.67,'#82b839');ball(g,x+.45,2.1,z,.7,'#96c543');if(fruit)for(let k=0;k<6;k++){let a=k*2.4;ball(g,x+Math.cos(a)*.78,1.9+(k%2)*.4,z+Math.sin(a)*.7,.12,'#dc6546',0);}}
function flowers(g,x,z){box(g,x,.12,z,1.35,.24,1.05,'#987142');box(g,x,.25,z,1.2,.05,.9,'#654633');for(let i=0;i<6;i++){let xx=x+(i%3-1)*.35,zz=z+(Math.floor(i/3)-.5)*.4;cylinder(g,xx,.4,zz,.035,.35,'#527c35');ball(g,xx,.61,zz,.18,i%2?'#f4b4bd':'#f3d16b',0);}}
function house(g,plot){
  const h=new THREE.Group();g.add(h);
  box(h,0,1.1,0,3.8,2.2,2.8,'#e7d5ad');box(h,0,.15,0,4,.3,3,'#b5a27e');
  if(plot.roofType==='flat'){
    box(h,0,2.34,0,4.35,.2,3.4,plot.roof);
    for(const z of [-1.6,1.6])box(h,0,2.48,z,4.35,.22,.12,'#e5d6b7');
  }else if(plot.roofType==='hip'){
    const geometry=new THREE.CylinderGeometry(.42,2.82,1.05,4,1);geometry.rotateY(Math.PI/4);
    const m=new THREE.Mesh(geometry,mat(plot.roof));m.scale.set(1.48,1,.95);m.position.y=2.7;m.castShadow=true;h.add(m);
  }else roof(h,0,2.25,0,4.35,3.4,plot.roof);
  box(h,0,.75,1.44,.68,1.5,.1,plot.door);ball(h,.21,.76,1.52,.045,'#ddb65b',0);
  for(const x of [-1.22,1.22]){
    box(h,x,1.15,1.44,.8,.9,.13,'#fff0c8');box(h,x,1.15,1.53,.61,.7,.04,'#d7aa69');
    box(h,x,1.15,1.57,.055,.72,.04,'#fff4cf');box(h,x,1.15,1.57,.64,.06,.04,'#fff4cf');
    for(const side of [-1,1])box(h,x+side*.5,1.15,1.48,.19,.86,.09,plot.shutters);
  }
  box(h,0,.15,1.9,1.1,.3,.65,'#d8cbb1');box(h,0,.07,2.22,1.3,.14,.3,'#e7d8ba');
  if(plot.roofType!=='flat')roof(h,0,1.95,1.55,1.15,.85,'#e5d6b7');
  box(h,1.1,2.8,-.4,.4,1.15,.45,'#bd9970');
}
function conifer(g){cylinder(g,0,.7,0,.14,1.4,'#6e5031');for(let y of [.9,1.45,2]){const cone=new THREE.Mesh(new THREE.ConeGeometry(1.05-(y-.9)*.3,1.35,7),mat('#286c40'));cone.position.y=y+.5;cone.castShadow=true;g.add(cone);}}
function birch(g){cylinder(g,0,1.1,0,.13,2.2,'#e9dfc4');for(let y of [.55,1.1,1.65])box(g,0,y,.13,.22,.07,.02,'#5c644e');ball(g,0,2.25,0,.9,'#73a848');ball(g,-.45,2.1,.2,.6,'#89b657');}
function garage(g){box(g,0,.85,0,2.7,1.7,2.55,'#d0b98f');roof(g,0,1.7,0,3.1,2.9,'#636d55');box(g,0,.8,1.3,1.9,1.45,.09,'#707e73');for(let y of [.35,.7,1.05,1.4])box(g,0,y,1.36,1.7,.035,.02,'#aab5a8');}
function gate(g,style){
  const z=DEPTH/2;
  if(style==='arch'){
    for(const x of [-.8,.8])box(g,x,1,z,.17,2,.17,'#d0ad76');
    const curve=new THREE.Mesh(new THREE.TorusGeometry(.8,.09,5,12,Math.PI),mat('#d0ad76'));curve.rotation.z=0;curve.position.set(0,2,z);g.add(curve);
  }
  for(const x of [-.43,.43]){
    box(g,x,.55,z,.72,1.1,.09,style==='iron'?'#465852':'#ad784d');
    for(const dx of [-.23,0,.23])box(g,x+dx,.65,z+.06,.055,.85,.05,style==='iron'?'#d4c291':'#dcad6d');
  }
  ball(g,0,.65,z+.13,.06,'#e7c669',0);
}
function lawnDetails(g,index){
  const hash=n=>{const v=Math.sin(n*127.1+index*311.7)*43758.5453;return v-Math.floor(v);};
  for(let n=0;n<46;n++){
    const x=-WIDTH/2+.5+hash(n*2+1)*(WIDTH-1);
    const z=-DEPTH/2+.5+hash(n*2+2)*(DEPTH-1);
    const tuft=new THREE.Mesh(new THREE.ConeGeometry(.06+(n%3)*.013,.11,3),mat(n%3===0?'#81b64f':'#568e38'));
    tuft.position.set(x,.12,z);g.add(tuft);
  }
}
box(scene,0,-.3,0,140,.5,130,'#5f8844');
for(const z of [-12,12,36]){box(scene,0,-.01,z,80,.12,3.2,'#85858a');for(let x=-38;x<40;x+=3)box(scene,x,.06,z,1.15,.015,.065,'#e2dfcd');for(const s of [-1,1]){box(scene,0,.07,z+s*1.95,80,.22,.7,'#d6cebb');for(let x=-40;x<40;x+=.8)box(scene,x,.185,z+s*1.95,.016,.005,.68,'#bdb9ac');}for(let x=-25;x<30;x+=11)cylinder(scene,x,.065,z+.6,.3,.015,'#626773',24);}
const world=new THREE.Group();scene.add(world);const grids=new THREE.Group();scene.add(grids);
function fence(g,style){
  const c=style==='stone'?'#a7ac91':'#cfa970';
  for(let side=0;side<4;side++){
    const vertical=side<2,len=vertical?DEPTH:WIDTH;
    for(let t=-len/2;t<=len/2;t+=.42){
      if(side===3&&Math.abs(t)<.85)continue;
      const x=vertical?(side===0?-WIDTH/2:WIDTH/2):t,z=vertical?t:(side===2?-DEPTH/2:DEPTH/2);
      if(style==='hedge')box(g,x,.4,z,vertical?.35:.46,.8,vertical?.46:.35,'#739b35');
      else box(g,x,.35,z,vertical?.15:.26,.7,vertical?.26:.15,c);
    }
    if(style==='wood')for(const y of [.22,.52]){
      if(side===3){for(const sign of [-1,1])box(g,sign*(WIDTH/4+.4),y,DEPTH/2,WIDTH/2-.8,.08,.12,c);}
      else box(g,vertical?(side===0?-WIDTH/2:WIDTH/2):0,y,vertical?0:-DEPTH/2,vertical?.12:WIDTH,.08,vertical?DEPTH:.12,c);
    }
  }
  for(const x of [-WIDTH/2,WIDTH/2])for(const z of [-DEPTH/2,DEPTH/2])box(g,x,.48,z,.25,.96,.25,'#e1c48b');
}
function object(type,plot=state.plots[state.selected]){const g=new THREE.Group();switch(type){case 'house':house(g,plot);break;case 'garage':garage(g);break;case 'tree':tree(g,0,0,true);break;case 'pine':conifer(g);break;case 'birch':birch(g);break;case 'flowers':flowers(g,0,0);break;case 'carrots':case 'berries':case 'bed':box(g,0,.12,0,1.35,.24,1.1,'#947044');box(g,0,.25,0,1.2,.04,.96,'#634934');for(let x of [-.4,0,.4])for(let z of [-.28,.28]){ball(g,x,.36,z,.18,type==='berries'?'#3f8149':'#529245',0);ball(g,x+.1,.4,z,.13,type==='carrots'?'#eb8b38':type==='berries'?'#c9494c':'#87b64b',0);}break;case 'bench':for(let x of [-.5,.5])box(g,x,.3,0,.1,.6,.6,'#546355');for(let z of [-.22,0,.22])box(g,0,.6,z,1.4,.09,.16,'#c5955f');for(let y of [.8,1.02])box(g,0,y,-.29,1.4,.16,.08,'#c5955f');break;case 'well':cylinder(g,0,.38,0,.5,.75,'#b7b7a0',12);cylinder(g,0,.77,0,.37,.025,'#4e6864',16);for(let x of [-.53,.53])box(g,x,1,0,.1,1.8,.1,'#977049');roof(g,0,1.8,0,1.5,1.1,'#9e653c');break;case 'shed':box(g,0,.65,0,1.3,1.3,1.2,'#b79667');roof(g,0,1.3,0,1.6,1.5,'#72847b');box(g,0,.53,.62,.65,1.05,.05,'#816c4e');break;case 'greenhouse':{const glass=new THREE.MeshStandardMaterial({color:'#b8e4d4',transparent:true,opacity:.48,roughness:.15});const m=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.1,1.35),glass);m.position.y=.6;g.add(m);for(let x of [-.69,0,.69]){for(let z of [-.69,.69])box(g,x,.65,z,.045,1.3,.045,'#ecedcf');box(g,x,1.25,0,.045,.045,1.4,'#ecedcf');}box(g,0,.07,0,1.5,.14,1.5,'#c3ba9a');roof(g,0,1.28,0,1.5,1.45,'#a4cdb9');break;}}if(!['house','garage','tree','pine','birch'].includes(type))g.scale.setScalar(.75);return g;}
function disposeGroup(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Array.from(mats.values()).includes(o.material))o.material.dispose();});g.clear();}
function rebuild(){
  disposeGroup(world);disposeGroup(grids);
  state.plots.forEach((p,i)=>{
    const center=centers[i],g=new THREE.Group();g.position.set(center.x,0,center.z);world.add(g);
    box(g,0,-.035,0,WIDTH-.1,.12,DEPTH-.1,i===state.selected?'#71aa45':'#5d973b');lawnDetails(g,i);fence(g,p.fence);gate(g,p.gate);
    p.items.forEach(it=>{const obj=object(it.type,p),pos=position(it);if(it.type==='house')obj.userData.housePlot=i;obj.position.set(pos.x,.04,pos.z);obj.rotation.y=it.r*Math.PI/2;g.add(obj);});
    if(i===state.selected){
      for(let x=0;x<COLS;x++)for(let z=0;z<ROWS;z++){
        const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(CELL-.045,CELL-.045)),new THREE.LineBasicMaterial({color:'#f5f5bf',transparent:true,opacity:.47}));
        const pos=position({type:'bed',x,z,r:0});outline.rotation.x=-Math.PI/2;outline.position.set(center.x+pos.x,.04,center.z+pos.z);grids.add(outline);
      }
      const border=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(WIDTH,DEPTH)),new THREE.LineBasicMaterial({color:'#fff3ae'}));border.rotation.x=-Math.PI/2;border.position.set(center.x,.1,center.z);world.add(border);
    }
  });grids.visible=gridOn;
}
const avatar=new THREE.Group();scene.add(avatar);
ball(avatar,0,1.22,0,.28,'#edc3a2',1);cylinder(avatar,0,.67,0,.23,.7,'#3b6480');
for(const x of [-.13,.13])box(avatar,x,.22,0,.13,.44,.17,'#394950');
ball(avatar,0,1.48,-.04,.28,'#524233',1);avatar.position.set(centers[5].x,0,centers[5].z+DEPTH/2+1.5);
let walkTarget=avatar.position.clone(),walking=false;
let ghost=null;function setGhost(){if(ghost){scene.remove(ghost);disposeGroup(ghost);}ghost=selected?object(selected):null;if(ghost){ghost.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.6;m.castShadow=false;}});ghost.visible=false;scene.add(ghost);}}
function save(){try{localStorage.setItem('zadvorki-v2',JSON.stringify(state));$('saved').textContent='✓ Сохранено на этом устройстве';}catch{$('saved').textContent='Не удалось сохранить прогресс';}}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),2300);}
function ui(){const p=state.plots[state.selected];$('money').textContent=state.money.toLocaleString('ru');$('plotTitle').textContent=`Участок № ${state.selected+1}`;$('plotInfo').textContent=`Улица ${Math.floor(state.selected/4)+1} · ${COLS} × ${ROWS} клеток · ${p.owned?'Ваш участок':'Свободен'}`;$('buy').hidden=p.owned;$('fences').innerHTML='';[['wood','Штакетник'],['hedge','Изгородь'],['stone','Камень']].forEach(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.className=p.fence===v?'active':'';b.onclick=()=>{if(!p.owned)return toast('Сначала купите этот участок');p.fence=v;rebuild();ui();save();};$('fences').append(b);});$('gates').innerHTML='';[['wood','Дерево'],['iron','Металл'],['arch','Арка']].forEach(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.className=p.gate===v?'active':'';b.onclick=()=>{if(!p.owned)return toast('Сначала купите этот участок');p.gate=v;rebuild();ui();save();};$('gates').append(b);});document.querySelectorAll('.item').forEach(b=>b.classList.toggle('active',b.dataset.type===selected));$('erase').classList.toggle('active',erase);$('cancel').classList.toggle('active',!erase&&!selected);$('hint').textContent=erase?'Нажмите на предмет, чтобы убрать его · возврат 50%':selected?`${footprint(selected,rotation).join(' × ')} клеток · R — повернуть · Esc — отменить`:'Нажмите на дом для настройки; на землю — чтобы идти';}
function openHouse(){
  const p=state.plots[state.selected];$('houseTitle').textContent=`Дом на участке № ${state.selected+1}`;
  for(const [id,key,values] of [['houseRoofs','roof',roofs],['houseDoors','door',doors],['houseShutters','shutters',shutters]]){
    const root=$(id);root.innerHTML='';values.forEach(c=>{const b=document.createElement('button');b.className='swatch'+(p[key]===c?' active':'');b.style.background=c;b.dataset.value=c;b.ariaLabel=`${key}: ${c}`;b.onclick=()=>{p[key]=c;rebuild();save();openHouseControls();};root.append(b);});
  }
  openHouseControls();$('houseDialog').showModal();
}
function openHouseControls(){const p=state.plots[state.selected];$('roofTypes').innerHTML='';roofTypes.forEach(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.className=p.roofType===v?'active':'';b.onclick=()=>{p.roofType=v;rebuild();save();openHouseControls();};$('roofTypes').append(b);});for(const [id,key] of [['houseRoofs','roof'],['houseDoors','door'],['houseShutters','shutters']])for(const b of $(id).children)b.classList.toggle('active',b.dataset.value===p[key]);}
$('closeHouse').onclick=()=>$('houseDialog').close();
goods.forEach(([type,name,cost,icon])=>{const b=document.createElement('button');b.className='item';b.dataset.type=type;b.innerHTML=`<span class="icon">${icon}</span><span><b>${name}</b><small>${cost} ☀</small></span>`;b.onclick=()=>{selected=type;erase=false;setGhost();ui();};$('catalog').append(b);});
$('buy').onclick=()=>{const p=state.plots[state.selected];if(p.owned)return;if(state.money<500)return toast('Недостаточно монет');state.money-=500;p.owned=true;save();ui();toast('Теперь это ваш участок!');};
$('grid').onclick=()=>{gridOn=!gridOn;grids.visible=gridOn;$('grid').classList.toggle('active',gridOn);};$('erase').onclick=()=>{erase=!erase;selected=null;setGhost();ui();};$('cancel').onclick=()=>{selected=null;erase=false;setGhost();ui();};$('help').onclick=()=>$('guide').showModal();$('closeHelp').onclick=()=>$('guide').close();
function zoom(f){camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update();}$('zoomIn').onclick=()=>zoom(.85);$('zoomOut').onclick=()=>zoom(1.15);$('home').onclick=()=>{controls.target.set(0,0,1);camera.position.set(22,76,80);controls.update();};
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),point=new THREE.Vector3();
function hit(e){
  ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),camera);
  if(!ray.ray.intersectPlane(plane,point))return null;
  const i=centers.findIndex(c=>Math.abs(point.x-c.x)<WIDTH/2&&Math.abs(point.z-c.z)<DEPTH/2);
  if(i<0)return null;
  return {i,x:Math.floor((point.x-centers[i].x+COLS*CELL/2)/CELL),z:Math.floor((point.z-centers[i].z+ROWS*CELL/2)/CELL)};
}
let hover=null;
function updateGhost(){
  if(!ghost)return;
  const h=hover;ghost.visible=!!(h&&h.i===state.selected&&h.x>=0&&h.x<COLS&&h.z>=0&&h.z<ROWS);
  if(!ghost.visible)return;
  const item={type:selected,x:h.x,z:h.z,r:rotation},pos=position(item),p=state.plots[h.i];
  ghost.position.set(centers[h.i].x+pos.x,.06,centers[h.i].z+pos.z);ghost.rotation.y=rotation*Math.PI/2;
  const valid=p.owned&&canPlace(p.items,item)&&state.money>=goods.find(g=>g[0]===selected)[2];
  ghost.traverse(o=>{if(o.isMesh)o.material.emissive.set(valid?'#174b12':'#a82716');});
}
renderer.domElement.addEventListener('pointermove',e=>{hover=hit(e);updateGhost();});
renderer.domElement.addEventListener('pointerleave',()=>{hover=null;updateGhost();});
renderer.domElement.addEventListener('click',e=>{
  if(!erase){
    ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),camera);
    for(const result of ray.intersectObjects(world.children,true)){
      let node=result.object;while(node&&!Number.isInteger(node.userData.housePlot))node=node.parent;
      if(node&&node.userData.housePlot===state.selected&&state.plots[state.selected].owned){openHouse();return;}
    }
  }
  const h=hit(e);if(!h){if(!selected&&!erase){ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),camera);if(ray.ray.intersectPlane(plane,point)){walkTarget.set(point.x,0,point.z);walking=true;}}return;}
  if(h.i!==state.selected){state.selected=h.i;rebuild();setGhost();ui();save();if(!selected&&!erase){walkTarget.set(point.x,0,point.z);walking=true;}return;}
  if(!selected&&!erase){const houseItem=state.plots[h.i].items.find(it=>it.type==='house'&&covers(it,h.x,h.z));if(houseItem&&state.plots[h.i].owned){openHouse();return;}walkTarget.set(point.x,0,point.z);walking=true;return;}
  const p=state.plots[h.i];if(!p.owned)return toast('Сначала купите этот участок');
  if(h.x<0||h.x>=COLS||h.z<0||h.z>=ROWS)return toast('Выберите клетку внутри участка');
  const n=p.items.findIndex(it=>covers(it,h.x,h.z));
  if(erase){if(n<0)return;const [it]=p.items.splice(n,1);state.money+=Math.floor(goods.find(g=>g[0]===it.type)[2]/2);}
  else{
    const item={type:selected,x:h.x,z:h.z,r:rotation};
    if(item.type==='house'&&p.items.some(it=>it.type==='house'))return toast('На участке уже есть дом');
    if(!canPlace(p.items,item))return toast('Нужно больше свободного места: предметы не должны пересекаться');
    const cost=goods.find(g=>g[0]===selected)[2];if(state.money<cost)return toast('Недостаточно монет');
    state.money-=cost;p.items.push(item);
  }
  rebuild();updateGhost();ui();save();
});
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'||e.key.toLowerCase()==='к'){rotation=(rotation+1)%4;updateGhost();ui();}if(e.key==='Escape'){$('cancel').click();$('houseDialog').close();}});
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}addEventListener('resize',resize);resize();rebuild();ui();renderer.setAnimationLoop(()=>{controls.update();if(walking){const delta=walkTarget.clone().sub(avatar.position);if(delta.length()<.05){walking=false;}else{avatar.rotation.y=Math.atan2(delta.x,delta.z);avatar.position.addScaledVector(delta.normalize(),Math.min(.075,delta.length()));avatar.position.y=Math.abs(Math.sin(performance.now()*.012))*.045;}}renderer.render(scene,camera);});
