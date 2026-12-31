import { useEffect, useRef } from "react";
import * as THREE from "three";

export type SceneStatus = "loading" | "ready" | "unavailable";
type Props = { animated: boolean; paths: boolean; zoom: boolean; onStatus: (status: SceneStatus) => void };
const vertex = `varying vec2 vUV; varying vec3 vN; varying vec3 vP;
void main(){vUV=uv; vN=normalize(mat3(modelMatrix)*normal); vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

export default function OrbitalScene({ animated, paths, zoom, onStatus }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const state = useRef({animated,paths,zoom});
  const wake=useRef<()=>void>(()=>{});
  useEffect(()=>{state.current={animated,paths,zoom};wake.current()},[animated,paths,zoom]);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    onStatus("loading");
    const mobile = window.matchMedia("(any-pointer: coarse)").matches || window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({antialias:!mobile,alpha:false,powerPreference:mobile?"default":"low-power",preserveDrawingBuffer:false}); }
    catch { onStatus("unavailable"); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,mobile?1:1.5));
    renderer.setClearColor(0x02070d);
    renderer.domElement.setAttribute("aria-hidden","true");
    element.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(39,1,.1,100);
    camera.position.set(0,.35,8.5);
    const sun = new THREE.Vector3(-3.2,1.6,2.1).normalize();
    const system = new THREE.Group(); scene.add(system);
    const globe = new THREE.Group(); globe.rotation.z=.16; globe.rotation.y=-Math.PI/2; system.add(globe);
    const textures: THREE.Texture[] = [];
    let alive = true, loaded = 0, failed = false, dirty = true, ready = false;
    const loader = new THREE.TextureLoader();
    const load = (name:string, color=false) => {
      const t=loader.load("/visuals/earth/earth-"+name+"-2048.jpg",()=>{
        if(!alive)return;
        loaded++; dirty=true; wake.current();
      },undefined,()=>{if(!alive)return;failed=true;delete element.dataset.ready;onStatus("unavailable");});
      if(color)t.colorSpace=THREE.SRGBColorSpace;
      t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()); textures.push(t); return t;
    };
    const day=load("day",true), night=load("night",true), clouds=load("clouds"), spec=load("specular");
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1.63,mobile?48:96,mobile?32:64),new THREE.ShaderMaterial({
      uniforms:{dayMap:{value:day},nightMap:{value:night},specMap:{value:spec},sun:{value:sun}},
      vertexShader:vertex, fragmentShader:`uniform sampler2D dayMap,nightMap,specMap; uniform vec3 sun; varying vec2 vUV; varying vec3 vN,vP;
      void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP); float s=dot(n,sun); float d=smoothstep(-.14,.20,s);
      vec3 map=texture2D(dayMap,vUV).rgb; vec3 night=texture2D(nightMap,vUV).rgb;
      float shine=pow(max(dot(reflect(-sun,n),v),0.),32.)*texture2D(specMap,vUV).r*max(s,0.);
      vec3 color=mix(map*.035+night*1.25,map*(.24+max(s,0.)*1.30)+shine*.20,d);
      float rim=pow(1.-max(dot(n,v),0.),3.8); color+=vec3(.02,.14,.35)*rim*(.1+.65*d);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
      }`
    })); globe.add(earth);
    const cloudLayer=new THREE.Mesh(new THREE.SphereGeometry(1.65,mobile?48:96,mobile?32:64),new THREE.ShaderMaterial({
      uniforms:{cloudMap:{value:clouds},sun:{value:sun}},vertexShader:vertex,transparent:true,depthWrite:false,
      fragmentShader:`uniform sampler2D cloudMap; uniform vec3 sun; varying vec2 vUV; varying vec3 vN,vP;
      void main(){float c=texture2D(cloudMap,vUV).r; float s=dot(normalize(vN),sun); float daylight=smoothstep(-.2,.25,s);
      gl_FragColor=vec4(vec3(.12,.17,.25)+vec3(.72,.76,.76)*daylight,pow(c,1.5)*.8*(.15+.85*daylight));
      #include <colorspace_fragment>
      }`
    }));globe.add(cloudLayer);
    const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.685,mobile?40:80,mobile?28:48),new THREE.ShaderMaterial({
      uniforms:{sun:{value:sun}},vertexShader:vertex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      fragmentShader:`uniform vec3 sun; varying vec3 vN,vP;void main(){vec3 n=normalize(vN);float rim=pow(1.-clamp(dot(n,normalize(cameraPosition-vP)),0.,1.),5.);float lit=smoothstep(-.2,.6,dot(n,sun));gl_FragColor=vec4(.10,.43,.85,rim*(.10+.55*lit));}`
    })); globe.add(atmosphere);
    let seed=412;
    const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const stars:number[]=[], colors:number[]=[];
    for(let i=0;i<(mobile?350:850);i++){stars.push((rand()-.5)*68,(rand()-.5)*68,-11-rand()*32);const b=.18+rand()*.65;colors.push(b*.83,b*.92,b);}
    const starGeo=new THREE.BufferGeometry();starGeo.setAttribute("position",new THREE.Float32BufferAttribute(stars,3));starGeo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
    scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({size:.045,vertexColors:true,transparent:true,opacity:.8,sizeAttenuation:true})));
    scene.add(new THREE.HemisphereLight(0xb9d6ff,0x151825,1.65));
    const key=new THREE.DirectionalLight(0xfff0d7,3.8);key.position.copy(sun.clone().multiplyScalar(7));scene.add(key);
    const alloy=new THREE.MeshStandardMaterial({color:0xc9d2d9,metalness:.6,roughness:.36});
    const foilCanvas=document.createElement("canvas");foilCanvas.width=256;foilCanvas.height=256;
    const foil=foilCanvas.getContext("2d")!;foil.fillStyle="#b78a38";foil.fillRect(0,0,256,256);
    for(let i=0;i<180;i++){const x=rand()*256,y=rand()*256;foil.beginPath();foil.moveTo(x,y);foil.lineTo(x+rand()*55-22,y+rand()*40-20);foil.lineTo(x+rand()*30,y+rand()*40);foil.closePath();foil.fillStyle=rand()>.5?"#f7d28d45":"#51331352";foil.fill();}
    const foilTexture=new THREE.CanvasTexture(foilCanvas);foilTexture.colorSpace=THREE.SRGBColorSpace;textures.push(foilTexture);
    const gold=new THREE.MeshStandardMaterial({map:foilTexture,color:0xffe6b2,metalness:.36,roughness:.46});
    const dark=new THREE.MeshStandardMaterial({color:0x263344,metalness:.4,roughness:.55});
    const ceramic=new THREE.MeshStandardMaterial({color:0xe9e9df,roughness:.56});
    const cellCanvas=document.createElement("canvas");cellCanvas.width=768;cellCanvas.height=192;
    const ctx=cellCanvas.getContext("2d")!;
    ctx.fillStyle="#a8a9a0";ctx.fillRect(0,0,768,192);
    for(let x=0;x<16;x++)for(let y=0;y<4;y++){
      const g=ctx.createLinearGradient(x*48,y*48,x*48+48,y*48+48);g.addColorStop(0,"#294b86");g.addColorStop(.52,"#10234c");g.addColorStop(1,"#42639a");
      ctx.fillStyle=g;ctx.fillRect(x*48+2,y*48+2,44,44);
      ctx.strokeStyle="#9bb6de70";ctx.lineWidth=.6;for(let j=1;j<5;j++){ctx.beginPath();ctx.moveTo(x*48+j*8,y*48+2);ctx.lineTo(x*48+j*8,y*48+46);ctx.stroke();}
    }
    const panelTexture=new THREE.CanvasTexture(cellCanvas);panelTexture.colorSpace=THREE.SRGBColorSpace;textures.push(panelTexture);
    const panelMat=new THREE.MeshStandardMaterial({map:panelTexture,metalness:.35,roughness:.4,side:THREE.DoubleSide});
    function satellite(){
      const model=new THREE.Group();
      const mesh=(g:THREE.BufferGeometry,m:THREE.Material,x=0,y=0,z=0)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);model.add(a);return a;};
      mesh(new THREE.BoxGeometry(.37,.33,.32),gold);
      mesh(new THREE.BoxGeometry(.39,.035,.35),alloy,0,.177,0);
      mesh(new THREE.BoxGeometry(.39,.035,.35),alloy,0,-.177,0);
      for(const s of [-1,1]){
        mesh(new THREE.BoxGeometry(.025,.31,.34),alloy,s*.19,0,0);
        mesh(new THREE.BoxGeometry(.18,.06,.07),alloy,s*.27,0,0);
        mesh(new THREE.BoxGeometry(.69,.23,.025),dark,s*.68,0,0);
        mesh(new THREE.PlaneGeometry(.68,.22),panelMat,s*.68,0,.015);
        const back=mesh(new THREE.PlaneGeometry(.68,.22),panelMat,s*.68,0,-.015);back.rotation.y=Math.PI;
        for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.008,.23,.035),alloy,s*.68+(i-1)*.23,0,0);
        mesh(new THREE.BoxGeometry(.018,.28,.018),alloy,s*.13,.19,-.12);
      }
      mesh(new THREE.CylinderGeometry(.065,.065,.09,16),dark,0,0,.20).rotation.x=Math.PI/2;
      const dish=mesh(new THREE.SphereGeometry(.15,32,14,0,Math.PI*2,0,Math.PI*.31),ceramic,0,0,.19);
      dish.rotation.x=-Math.PI/2; dish.material.side=THREE.DoubleSide;
      mesh(new THREE.CylinderGeometry(.013,.013,.17,12),alloy,0,0,.33).rotation.x=Math.PI/2;
      mesh(new THREE.SphereGeometry(.032,14,8),gold,0,0,.41);
      mesh(new THREE.BoxGeometry(.22,.18,.015),dark,0,0,-.167);
      for(let i=0;i<5;i++)mesh(new THREE.BoxGeometry(.24,.012,.02),alloy,0,-.06+i*.03,-.182);
      return model;
    }
    const orbiters:{sat:THREE.Group;ring:THREE.LineLoop;radius:number;phase:number;speed:number}[]=[];
    const setup=[
      {rot:[.94,.18,-.34],radius:2.33,phase:2.35,speed:.095,scale:.82},
      {rot:[1.15,.85,.66],radius:2.54,phase:.18,speed:.075,scale:.60},
      {rot:[.40,-.1,-.60],radius:2.17,phase:4.10,speed:.055,scale:.41}
    ];
    for(const o of setup){
      const orbit=new THREE.Group();orbit.rotation.set(o.rot[0],o.rot[1],o.rot[2]);system.add(orbit);
      const points=Array.from({length:192},(_,i)=>new THREE.Vector3(Math.cos(i*Math.PI/96)*o.radius,0,Math.sin(i*Math.PI/96)*o.radius));
      const ring=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x779bb2,transparent:true,opacity:.29}));orbit.add(ring);
      const sat=satellite();sat.scale.setScalar(o.scale);orbit.add(sat);orbiters.push({sat,ring,radius:o.radius,phase:o.phase,speed:o.speed});
    }
    const resize=()=>{const w=element.clientWidth,h=element.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true;wake.current();};
    const ro=new ResizeObserver(resize);ro.observe(element);resize();
    let visible=true;const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true;wake.current();},{rootMargin:"50px"});io.observe(element);
    let pointer: number | null=null, lastX=0,lastY=0,yaw=0,pitch=0, horizontal=false;
    const down=(e:PointerEvent)=>{
      if(!e.isPrimary || (e.pointerType==="mouse" && e.button!==0) || !ready)return;
      pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;horizontal=e.pointerType!=="touch";
      // pan-y in CSS preserves normal vertical scrolling and pinch zoom.
      try{element.setPointerCapture(e.pointerId);}catch{/* pointer may already be released */}
    };
    const move=(e:PointerEvent)=>{
      if(pointer!==e.pointerId)return;
      const dx=e.clientX-lastX,dy=e.clientY-lastY;
      if(e.pointerType==="touch"&&!horizontal){
        if(Math.abs(dx)<5 || Math.abs(dx)<Math.abs(dy))return;
        horizontal=true;
      }
      yaw+=dx*(e.pointerType==="touch"?.012:.006);
      if(e.pointerType!=="touch")pitch=THREE.MathUtils.clamp(pitch+dy*.005,-.7,.7);
      lastX=e.clientX;lastY=e.clientY;dirty=true;wake.current();
    };
    const up=(e:PointerEvent)=>{if(pointer===e.pointerId){pointer=null;horizontal=false;}};
    element.addEventListener("pointerdown",down);element.addEventListener("pointermove",move);element.addEventListener("pointerup",up);element.addEventListener("pointercancel",up);element.addEventListener("lostpointercapture",up);
    let frame=0,last=0,elapsed=0,previous={...state.current};
    const schedule=()=>{if(!frame&&alive&&visible&&!document.hidden&&!failed&&loaded>=4)frame=requestAnimationFrame(render);};
    const render=(now:number)=>{
      frame=0;
      if(!visible||document.hidden||failed||loaded<4)return;
      if(now-last<33){schedule();return;}
      const dt=Math.min((now-last)/1000,.065);last=now;
      const {animated,paths,zoom}=state.current;
      if(previous.paths!==paths||previous.zoom!==zoom||previous.animated!==animated)dirty=true;
      previous={animated,paths,zoom};
      if(!visible||document.hidden||failed||loaded<4)return;
      if(!animated&&!dirty)return;
      if(animated){elapsed+=dt;globe.rotation.y+=dt*.095;cloudLayer.rotation.y+=dt*.014;}
      system.rotation.y=yaw;system.rotation.x=pitch;
      const scroll=animated?Math.min(window.scrollY/800,1):0;
      camera.position.z=(zoom?6.5:8.5)*Math.max(1,1/camera.aspect);camera.position.y=.35+scroll*.24;camera.lookAt(0,0,0);
      for(const o of orbiters){const a=o.phase+elapsed*o.speed;o.ring.visible=paths;o.sat.position.set(Math.cos(a)*o.radius,0,Math.sin(a)*o.radius);o.sat.quaternion.copy(o.sat.parent!.quaternion.clone().invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.25,.36+Math.sin(a)*.25,a*.3))));}
      try{renderer.render(scene,camera);}catch{failed=true;delete element.dataset.ready;onStatus("unavailable");return;}
      element.dataset.ready="true";if(!ready){ready=true;onStatus("ready");}dirty=false;
      if(animated)schedule();
    };
    wake.current=()=>{dirty=true;schedule();};
    const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else{last=0;wake.current();}};
    document.addEventListener("visibilitychange",visibility);
    wake.current();
    const onLost=(event:Event)=>{event.preventDefault();delete element.dataset.ready;failed=true;onStatus("unavailable");};renderer.domElement.addEventListener("webglcontextlost",onLost);
    return()=>{alive=false;wake.current=()=>{};document.removeEventListener("visibilitychange",visibility);cancelAnimationFrame(frame);io.disconnect();ro.disconnect();element.removeEventListener("pointerdown",down);element.removeEventListener("pointermove",move);element.removeEventListener("pointerup",up);element.removeEventListener("pointercancel",up);element.removeEventListener("lostpointercapture",up);renderer.domElement.removeEventListener("webglcontextlost",onLost);scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line||o instanceof THREE.Points){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();delete element.dataset.ready;};
  },[onStatus]);
  return <div ref={host} className="orbital-render" aria-hidden="true"/>;
}
